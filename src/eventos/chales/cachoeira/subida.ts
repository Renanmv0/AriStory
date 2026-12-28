import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { GameAPI } from '../../../core/types';
import { ABRACO, BEIRA, Cachoeira, MARCOS, PORTAO_A_CADA, PREMIO_DA_MISSAO, missaoDoDia, xDaPlataforma, type Aviso, type Direcao, type Missao, type Motivo } from '../../../minigames/cachoeira';
import { JEITOS, Piloto } from '../../../minigames/cachoeira/piloto';
import { hoje } from '../../../minigames/rodaDagua';
import { PALETTE as P } from '../../../palette';
import { PlacarDaCachoeira, type Resultado } from '../../../ui/placarDaCachoeira';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { DEGRAU, noDegrau } from '../../../world/chales/cachoeiraAcima/medidas';
import { BandeiraDoRecorde, PortaoDoDragao } from '../../../world/chales/cachoeiraAcima/portao';
import { CarpaDourada, Dragao } from '../../../world/chales/cachoeiraAcima/voadores';
import { GritoNoAr } from '../../../world/natal/faixaDaTorcida';
import { ritmoDoAeroporto } from '../../aeroporto/ajudantes';
import { ALTURA_DA_PISTA, ALTURA_DO_AQUINO, ALTURA_DO_GRAVETINHO, Cameos, PISTA_NA_CACHOEIRA } from './cameos';
import { Corpos, ondeAnda } from './corpos';
import { Palco } from './palco';

/**
 * A SUBIDA: a partida da Cachoeira Acima na tela. As regras são as de `minigames/cachoeira` (sem three), e aqui elas viram
 * câmera, corpo, som, grito e placar. Uma partida emenda na outra: caiu, os dois descem de escorregador até o pé da
 * cachoeira enquanto a conta aparece, e "De novo!" começa outra na hora.
 *
 * Os gritos são PROVISÓRIOS (meus, até o Renan mandar os dele).
 */
export const RECORDE = 'cachoeira.recorde', SUBIDAS = 'cachoeira.subidas', MISSAO_FEITA = 'cachoeira.missao';
export const depuracaoDaSubida = {
  jogo: null as Cachoeira | null, palco: null as Palco | null, subida: null as Subida | null, piloto: null as keyof typeof JEITOS | null, semente: 0, /** começa a partida nesta fileira (só o teste) */ comeca: 0, /** a tela não anda sozinha: o teste dá os passos */ parado: false, fase: '' as string, partidas: 0,
};
const limite = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, suave = (k: number): number => { const q = limite(k, 0, 1); return q * q * (3 - 2 * q); };
const v3 = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
const NOVO_PULO: Record<Direcao, 1> = { cima: 1, baixo: 1, esquerda: 1, direita: 1 };
const PISO = { pedra: 0, tronco: 1, ninfeia: 2, tartaruga: 3, capivara: 4 } as const;
const CAIU: Record<Motivo, string> = { agua: 'TIBUM!', espuma: 'A ESPUMA!', beira: 'EI, VOLTA!', quebrou: 'CREC!' };

type Fase = 'fora' | 'subindo' | 'caindo' | 'conta';

export class Subida {
  readonly palco = new Palco();
  readonly corpos: Corpos;
  readonly carpa = new CarpaDourada();
  readonly dragao = new Dragao();
  readonly portao = new PortaoDoDragao();
  readonly bandeira = new BandeiraDoRecorde();
  readonly cameos = new Cameos();
  private disseram = 0;
  /** o foco da câmera: o sol e a sombra vão com ele */
  private readonly foco = new THREE.Object3D();
  private readonly grito = new GritoNoAr(P.cogumeloVermelho);
  private readonly lingua: THREE.Mesh;
  private j = new Cachoeira(1, 0);
  private piloto: Piloto | null = null;
  private placar: PlacarDaCachoeira | null = null;
  fase: Fase = 'fora';
  /** onde a câmera está, em fileiras */
  alto = 0;
  private xis = 0;
  private aperto = 1;
  private tomba = 0;
  private readonly vai = { aperto: 1, tomba: 0 };
  private lado = 0;
  private treme = 0;
  private t = 0;
  private naFase = 0;
  private gritou = -9;
  private vezDaAgua = 0;
  private linguada = { t: 9, p: v3() };
  private sapoVivo = 0;
  /** o que o bicho que levou os dois faz depois de os deixar */
  private despedida: { tipo: 'carpa' | 'dragao'; t: number; p: THREE.Vector3; v: THREE.Vector3 } | null = null;
  private queda: { de: number; x: readonly [number, number]; dura: number; chegou?: boolean } | null = null;
  private pousoDoVoo: { deles: readonly [THREE.Vector3, THREE.Vector3] } | null = null;
  private terminou: (() => void) | null = null;
  private missao: Missao;
  private jaFeita = false;
  /** as fichas desta partida que já estão no save, e se a missão do dia saiu nela */
  private pagas = 0;
  private fezAMissao = false;
  private missaoAvisada = false;
  private missaoSaiu = false;
  private aprendeu = { pulos: 0, lados: 0, resgate: false, espuma: false };
  private readonly a = v3();
  private readonly b = v3();
  private readonly c = v3();
  private readonly olho = v3();
  private readonly mira = v3();
  private readonly l = { x: 0, r: 0, y: 0 };
  private readonly montados = [{ p: v3(), q: Math.PI, tomba: 0 }, { p: v3(), q: Math.PI, tomba: 0 }];
  private readonly descendo = [{ p: v3(), giro: 0, festa: 1 }, { p: v3(), giro: 0, festa: 1 }];

  constructor(w: WorldBuilder, private readonly g: GameAPI) {
    w.root.add(this.palco.raiz, this.foco, this.carpa.grupo, this.dragao.grupo, this.portao.grupo, this.bandeira.grupo, this.cameos.grupo, this.grito.sprite); this.carpa.grupo.visible = this.dragao.grupo.visible = false; this.corpos = new Corpos(g, w.root); this.missao = missaoDoDia(hoje());
    this.lingua = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1, 6).translate(0, 0.5, 0), toon(P.subidaLingua)); this.lingua.visible = false; w.root.add(this.lingua); depuracaoDaSubida.palco = this.palco; depuracaoDaSubida.subida = this;
    w.onUpdate((dt) => { if (this.fase !== 'fora' && !depuracaoDaSubida.parado) this.quadro(Math.min(0.05, dt) * ritmoDoAeroporto.vezes); });
  }

  // ================================================================== uma partida inteira (com quantas revanches quiserem)

  /** joga até a dupla dizer que chega por hoje; devolve a maior altura */
  async jogar(aprendendo: boolean): Promise<number> {
    const g = this.g; g.lockPlayer(true); document.body.classList.add('subindo'); this.placar = new PlacarDaCachoeira(); this.corpos.montar(); g.focusCamera(this.foco); g.gestosNaCena(true); let melhor = 0; this.aprendeu.pulos = aprendendo ? 0 : 9; this.aprendeu.lados = aprendendo ? 0 : 9;
    this.jaFeita = g.stat(MISSAO_FEITA) === this.diaDeHoje(); const saindo = (): void => { if (this.fase === 'subindo') this.guardarORecorde(); }; addEventListener('pagehide', saindo);
    for (;;) {
      this.preparar(); await new Promise<void>((pronto) => { this.terminou = pronto; }); melhor = Math.max(melhor, this.j.metros);
      const r = this.fecharAConta(), outra = await this.placar.fim(r); if (!outra) break; g.som('ondaDaSubida'); await this.placar.onda();
    }
    removeEventListener('pagehide', saindo); g.gestosNaCena(false); this.placar.fechar(); this.placar = null; document.body.classList.remove('subindo'); this.fase = 'fora'; depuracaoDaSubida.fase = 'fora'; this.corpos.soltar(); g.focusCamera(null); g.luzDoCeu(null); return melhor;
  }
  private diaDeHoje(): number { return Number(hoje().replace(/-/g, '')); }

  /** a partida nova, já na tela e parada esperando o primeiro toque */
  preparar(): void {
    const D = depuracaoDaSubida, semente = D.semente || 1 + Math.floor(Math.random() * 1e6), recorde = this.g.stat(RECORDE), j = this.j = D.jogo = new Cachoeira(semente, recorde); this.piloto = D.piloto ? new Piloto(j, JEITOS[D.piloto], semente) : null;
    if (D.comeca) this.pular(D.comeca);
    this.corpos.descida = this.corpos.montaria = null; this.corpos.oi = 1; this.queda = null; this.despedida = null; this.pousoDoVoo = null; this.carpa.grupo.visible = this.dragao.grupo.visible = false; this.pagas = 0; this.fezAMissao = false; this.missaoAvisada = this.jaFeita; this.missaoSaiu = false; this.sapoVivo = 0; this.lingua.visible = false; this.disseram = 0;
    this.alto = j.eu.em.r + this.adiante(); this.xis = 0; this.aperto = this.vai.aperto = 1; this.tomba = this.vai.tomba = this.lado = this.treme = 0; this.mudar('subindo'); D.partidas++; this.g.bump(SUBIDAS); this.bandeira.em(recorde > 4 ? recorde : null);
    this.placar?.aMissao(this.jaFeita ? null : this.missao.texto); this.placar?.dizer(this.comoSeJoga()); this.palco.zonas.pintar(this.g, this.alto, true); this.pintarAgua(); this.quadro(0); this.corpos.quadro(j, this.palco, 0.5);
  }
  /** (teste) põe a dupla numa laje lá em cima */
  private pular(r: number): void { const j = this.j; j.gera.em(r + 24); while (j.gera.em(r).tipo !== 'pedra' || j.gera.em(r).patos) r++; const f = j.gera.em(r), livres = f.fechadas.map((x, i) => (x || i === f.cogumelo ? -1 : i)).filter((i) => i >= 0).sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3)), x = (c: number): number => (c - 3) * 1.3; j.eu.em = { r, plat: null, u: x(livres[0]) }; j.par.em = { r, plat: null, u: x(livres[1] ?? livres[0]) }; j.maior = r; j.espuma = r - 7; }
  private mudar(f: Fase): void { this.fase = f; this.naFase = 0; depuracaoDaSubida.fase = f; }
  private toque(): boolean { return matchMedia('(pointer: coarse)').matches; }
  private comoSeJoga(): string | null { if (this.aprendeu.pulos < 4) return this.toque() ? 'Toque para pular para cima' : '↑ ou espaço: pular para cima'; if (this.aprendeu.lados < 2) return this.toque() ? 'Arraste o dedo para pular de lado' : '← e →: pular de lado'; return null; }

  // ================================================================== a conta do fim

  /**
   * PAGA NA HORA: cada ficha (a do caminho, a da altura, a do recorde, as da missão) entra no save no instante em que é ganha.
   * Quem fecha o jogo no meio da subida leva tudo o que já tinha ganhado.
   */
  private pagar(): void {
    const j = this.j, p = j.premio(); if (!this.jaFeita && !this.fezAMissao && this.missao.quanto(j) >= this.missao.meta) { this.fezAMissao = true; this.g.bump(MISSAO_FEITA, this.diaDeHoje() - this.g.stat(MISSAO_FEITA)); }
    const devidas = p.caminho + p.altura + p.recorde + (this.fezAMissao ? PREMIO_DA_MISSAO : 0); if (devidas <= this.pagas) return;
    this.g.ganharFichas(devidas - this.pagas); this.pagas = devidas; this.guardarORecorde();
  }
  private guardarORecorde(): void { const m = this.j.metros, antes = this.g.stat(RECORDE); if (m > antes && m >= 5) this.g.bump(RECORDE, m - antes); }

  private fecharAConta(): Resultado {
    const g = this.g, j = this.j, antes = j.recorde, p = j.premio(), bateu = j.metros > antes && j.metros >= 5, quanto = Math.min(this.missao.meta, this.missao.quanto(j)), fichas: Array<{ quantas: number; porque: string }> = []; this.pagar(); this.guardarORecorde(); const agora = this.fezAMissao;
    if (p.caminho) fichas.push({ quantas: p.caminho, porque: 'no caminho' }); MARCOS.filter((m) => j.metros >= m).forEach((m) => fichas.push({ quantas: 1, porque: `${m} metros` })); if (p.recorde) fichas.push({ quantas: 1, porque: 'recorde' }); if (p.consolo) fichas.push({ quantas: 1, porque: 'pela coragem' }); if (agora) fichas.push({ quantas: PREMIO_DA_MISSAO, porque: 'missão' });
    // (só a da coragem espera o fim: as outras já entraram na bolsa na hora em que foram ganhas)
    if (p.consolo) g.ganharFichas(p.consolo); if (agora) this.jaFeita = true;
    if (bateu) g.som('surpresa'); else if (fichas.length) g.som('moedinhas');
    const falta = antes - j.metros, marco = MARCOS.find((m) => m > j.metros), quase = !bateu && falta >= 0 && falta <= 12 ? (falta ? `Faltaram ${falta + 1} m para o recorde` : 'Empatou com o recorde!') : marco && marco - j.metros <= 8 ? `Faltaram ${marco - j.metros} m para mais uma ficha` : '';
    return { metros: j.metros, recorde: Math.max(antes, j.metros), bateu, fichas, naBolsa: g.roda().fichas, missao: { texto: this.missao.texto, feita: this.jaFeita, agora, quanto: this.jaFeita ? `${PREMIO_DA_MISSAO} fichas` : `${quanto} de ${this.missao.meta}` }, quase };
  }

  // ================================================================== o quadro

  quadro(dt: number): void {
    const j = this.j; this.t += dt; this.naFase += dt;
    if (this.fase === 'subindo') { this.comandos(); this.piloto?.passo(); j.passo(dt); this.ouvir(); if (j.acabou && this.fase === 'subindo') this.cair(); } else { j.t += dt; j.eu.t += dt; j.par.t += dt; this.g.gesto(); }
    if (this.fase === 'caindo' || this.fase === 'conta') this.descer(dt);
    this.voar(dt); this.olhar(dt); if (this.palco.zonas.pintar(this.g, this.alto)) this.pintarAgua(); this.palco.desenhar(j, this.alto - 2, dt); this.corpos.oi = j.comecou || this.fase !== 'subindo' ? 0 : 1; if (this.fase === 'conta') this.corpos.oi = 1; this.corpos.quadro(j, this.palco, dt); this.oQueVaiComEles(dt);
    this.portao.tique(dt); this.bandeira.tique(dt); const g50 = Math.max(PORTAO_A_CADA, Math.round((this.alto + 4) / PORTAO_A_CADA) * PORTAO_A_CADA); this.portao.em(Math.abs(g50 - this.alto) < 26 ? g50 : null); this.grito.update(dt); this.cameos.quadro(this.alto - this.adiante(), dt);
    if (this.fase === 'subindo') { this.contar(); this.quemTorce(); } this.barulhoDaAgua(dt);
  }
  private pintarAgua(): void { const z = this.palco.zonas; this.palco.agua.cores(z.agua); }

  private comandos(): void {
    if (this.g.emDialogo()) return; const d = this.g.gesto(); if (!d) return; this.j.pedir(d); const q = this.aprendeu; if (NOVO_PULO[d]) { if (d === 'cima') q.pulos++; else q.lados++; this.placar?.dizer(this.comoSeJoga()); }
  }
  /** quem está na beira grita quando os dois passam (uma vez por partida); a pista ninguém comenta na hora */
  private quemTorce(): void {
    const r = this.j.eu.em.r, d = this.disseram; if (d < 1 && r >= ALTURA_DO_GRAVETINHO - 1) { this.disseram = 1; if (r < ALTURA_DO_GRAVETINHO + 3) this.gritar('VAI, VAI, VAI!', ALTURA_DO_GRAVETINHO + 0.4, -4.4, 1.5, 2, true, this.largo()); }
    else if (d < 2 && r >= ALTURA_DO_AQUINO - 1) { this.disseram = 2; if (r < ALTURA_DO_AQUINO + 3) this.gritar('BRAVO! BRAVO!', ALTURA_DO_AQUINO + 1.4, 4.2, 1.6, 2.2, true, this.largo()); }
    else if (d < 3 && r >= ALTURA_DA_PISTA + 1) { this.disseram = 3; if (!this.g.flag(PISTA_NA_CACHOEIRA)) this.g.setFlag(PISTA_NA_CACHOEIRA); }
  }
  private contar(): void {
    const j = this.j, m = j.metros, falta = j.recorde - m; this.pagar(); this.placar?.mostrar(m, j.escamas, j.rede, this.pagas); if (j.comecou && !this.missaoSaiu && j.relogio > 2.6) { this.missaoSaiu = true; if (!this.missaoAvisada) this.placar?.aMissao(null); }
    const marco = MARCOS.find((q) => q > m); this.placar?.alvo(j.recorde > 4 && falta >= 0 && falta <= 20 ? (falta ? `recorde a ${falta} m` : 'igual ao recorde!') : j.recorde > 4 && falta < 0 && falta > -12 ? 'recorde novo!' : marco ? `ficha aos ${marco} m` : `recorde: ${Math.max(j.recorde, m)} m`);
    if (!this.missaoAvisada && this.missao.quanto(j) >= this.missao.meta) { this.missaoAvisada = true; this.placar?.aMissao(this.missao.texto, true); this.g.som('acertou'); this.some(() => this.placar?.aMissao(null), 2.6); }
    // quem está aprendendo: a espuma, uma vez
    if (!this.aprendeu.espuma && this.aprendeu.pulos < 9 && j.comecou && j.eu.em.r - j.espuma < 4.5 && j.eu.estado === 'pe') { this.aprendeu.espuma = true; this.placar?.dizer('A espuma sobe sem parar!'); this.some(() => this.placar?.dizer(null), 2.4); }
    for (let i = this.depois.length - 1; i >= 0; i--) if (this.t >= this.depois[i].quando) { const f = this.depois[i].f; this.depois.splice(i, 1); f(); }
  }
  private readonly depois: Array<{ quando: number; f: () => void }> = [];
  private some(f: () => void, s: number): void { this.depois.push({ quando: this.t + s, f }); }

  /** a água é o fundo do som; quanto mais perto a espuma, mais grossa */
  private barulhoDaAgua(dt: number): void {
    this.vezDaAgua -= dt; if (this.vezDaAgua > 0) return; const j = this.j, perto = this.fase === 'subindo' && j.comecou ? limite(1 - (j.eu.em.r - j.espuma - 1.5) / 5, 0, 1) : 0; this.vezDaAgua = 1.5; this.g.som('aguaDaSubida', Math.round(perto * 10)); if (perto > 0.55) this.treme = Math.max(this.treme, 0.25 * perto);
  }

  // ================================================================== o que aconteceu

  private gritar(texto: string, r: number, x: number, s = 1.1, tamanho = 1.9, sempre = false, ate = 2.6): void {
    if (!sempre && this.t - this.gritou < 0.7) return; this.gritou = this.t; noDegrau(r, limite(x, -ate, ate), 0, this.a); this.grito.tamanho = tamanho; this.grito.sprite.position.set(this.a.x, this.a.y + 2.15, this.a.z + 0.2); this.grito.sprite.userData.altura = this.a.y + 2.1; this.grito.gritar(texto, s);
  }
  private ouvir(): void { for (const a of this.j.avisos.splice(0)) this.acontece(a); }

  private acontece(a: Aviso): void {
    const g = this.g, j = this.j, pal = this.palco;
    switch (a.tipo) {
      case 'pulo': g.som('puloDaSubida', a.quem === 'eu' ? Math.min(12, a.embalo) : 40); break;
      case 'pousou': {
        const p = a.em.plat, x = j.x(a.em), r = a.em.r; if (p) { pal.pisou(p); pal.marola(r, x, p.tipo === 'ninfeia' ? 1.2 : 0.95); pal.respingo(r, x, a.quem === 'eu' ? 5 : 3, 0.55); } else if (a.quem === 'eu') pal.respingo(r, x, 2, 0.3, P.subidaLajeClara);
        g.som('pisoDaSubida', PISO[p ? p.tipo : 'pedra'] + (a.quem === 'eu' ? 0 : 10)); break;
      }
      case 'bateu': if (a.em === 'patos') { g.som('pato'); this.gritar('QUÁ!', a.r, a.x); } else { g.som('cabecada'); if (a.em === 'pedra') { this.palco.festa(noDegrau(a.r, a.x, 0.5, this.a), 6, [P.subidaLuz, 0xffffff]); this.treme = Math.max(this.treme, 0.35); } } break;
      case 'pegou': {
        const o = a.coisa, x = j.xDaCoisa(o), onde = noDegrau(o.r, x, 0.55, this.a); if (a.lingua && j.ima > 0 && !j.voo) { this.linguada.t = 0; this.linguada.p.copy(onde); g.som('linguaDoSapo'); }
        if (o.tipo === 'ficha') { g.som('fichaDaSubida'); pal.festa(onde, 22, [P.subidaTroncoCorte, P.raioDourado, P.cogumeloVermelho]); this.gritar('FICHA!', o.r, x, 1.2, 2.1, true); }
        else if (o.tipo === 'escama') { g.som('escamaDourada', j.escamas); pal.festa(onde, 9, [P.subidaEscama, P.subidaEscamaClara]); } else if (o.tipo === 'coracao') { g.som('coracao'); pal.festa(onde, 14, [P.cogumeloVermelho, 0xffffff]); this.gritar('BOIA NOVA!', o.r, x, 1.1); } else { g.som('sapoNoOmbro'); this.gritar('CROAC!', o.r, x, 1.1); } break;
      }
      case 'rachou': g.som('troncoRacha', 1); break;
      case 'quebrou': g.som('troncoRacha', 2); pal.lascas(a.plat.r, xDaPlataforma(a.plat, j.t), a.plat.casas); break;
      case 'afundou': g.som('ploc'); pal.marola(a.plat.r, xDaPlataforma(a.plat, j.t), 1.2); break;
      case 'cogumelo': pal.pulouNoCogumelo(a.r); g.som('boing', a.quem === 'eu' ? 0 : 1); if (a.quem === 'eu') { pal.festa(noDegrau(a.r, a.x, 0.5, this.a), 12, [P.cogumeloVermelho, 0xffffff]); this.gritar('BOING!', a.r + 1, a.x, 0.9); } break;
      case 'quack': g.som('pato'); this.gritar('QUÁ-QUÁ!', a.r, limite(a.x, -3, 3), 0.9, 1.6); break;
      case 'lontraAvisa': g.som('assobio'); this.gritar('SAI DA FRENTE!', j.eu.em.r + 5, a.x, 1.1, 2.2, true); break;
      case 'lontraPegou': g.som('escorregou'); this.gritar('UHUUUU!', a.r, a.x, 1.1, 2, true); break;
      case 'tibum':
        pal.marola(a.r, a.x, 1.7); pal.respingo(a.r, a.x, 26, 1.15); g.som(a.quem === 'eu' ? 'tibum' : 'ploft'); this.treme = 0.5; if (a.quem === 'eu') this.gritar(CAIU[a.motivo], a.r, a.x, 1.0, 2.1, true);
        else { this.gritar('ME PUXA!', a.r, a.x, 1.6, 2.2, true); if (!this.aprendeu.resgate) { this.aprendeu.resgate = true; const n = g.companionName(); this.placar?.dizer(this.toque() ? `Volte para puxar ${n === 'Ari' || n === 'Renan' ? `o ${n}` : n}, ou siga sem ele!` : `Volte (↓) para puxar o ${n}, ou siga sem ele!`); this.some(() => this.placar?.dizer(null), 3.2); } } break;
      case 'boia': g.som('lancar'); break;
      case 'salvo': g.som('peixePula'); pal.respingo(a.r, a.x, 10, 0.8); this.gritar('PEGUEI VOCÊ!', a.r, a.x, 1.2, 2, true); break;
      case 'pendurado': break;
      case 'puxando': g.som('sentar'); this.placar?.dizer(null); break;
      case 'abraco': g.som('beijo'); g.soltarCoracoes(); pal.festa(noDegrau(a.r, a.x, 1.2, this.a), 14, [P.cogumeloVermelho, P.subidaCerejeira]); break;
      case 'parFoi': g.som('apitoDeQueda'); pal.respingo(a.r, a.x, 14, 0.9); this.gritar('VAI SEM MIM!', a.r + 1, a.x, 1.5, 2.1, true); break;
      case 'parVoltou': g.som('peixePula'); this.gritar('VOLTEI!', a.r, a.x, 1.2, 2, true); break;
      case 'carpa': case 'dragao': {
        const dr = a.tipo === 'dragao'; if (dr && !this.g.flag('chales:dragao')) this.g.setFlag('chales:dragao'); g.som(dr ? 'dragaoAcorda' : 'carpaDourada'); this.pousoDoVoo = { deles: [this.corpos.onde[0].clone(), this.corpos.onde[1].clone()] }; pal.festa(noDegrau(a.de, 0, 0.6, this.a), dr ? 70 : 36, [P.subidaEscama, P.subidaEscamaClara, 0xffffff]); pal.respingo(a.de, 0, 30, 1.5); this.despedida = null;
        this.gritar(dr ? 'UM DRAGÃO!!!' : 'SEGURA!', a.de + 1.5, 0, 1.6, 2.6, true); if (dr) this.treme = 1; break;
      }
      case 'pousouDoVoo': g.som('ploft'); this.pousoDoVoo = null; break;
      case 'portao': g.som('sino'); break;
      case 'recorde': g.som('acertou'); pal.festa(noDegrau(a.r, -4, 1.8, this.a), 50); pal.festa(noDegrau(a.r, 3, 1.4, this.a), 40); if (!j.voo) this.gritar('RECORDE!', a.r, 0, 1.4, 2.4, true); break;
      case 'metros': g.som('fichaDaSubida'); if (!j.voo) this.gritar(`${a.r} METROS!`, a.r, 0, 1.2, 2.2, true); break;
      case 'embalo': g.som('embalo', a.quantos); pal.festa(this.corpos.onde[0], 16, [P.subidaLuz, 0xffffff, P.rioRaso]); this.gritar(`${a.quantos} SEGUIDOS!`, j.eu.em.r, j.x(j.eu.em), 0.9, 1.8); break;
      case 'sapoFoi': g.som('ploc'); this.sapoVivo = -0.6; break;
      case 'acabou': break;
    }
  }

  // ================================================================== a carpa, o dragão, a boia e o sapo

  /** a carona: os dois montados no bicho, que anda pela curva da regra; e a despedida dele */
  private voar(dt: number): void {
    const j = this.j, v = j.voo, C = this.carpa.grupo, D = this.dragao;
    if (v) {
      const k = v.t / v.dura, dr = v.tipo === 'dragao', l = j.lugar(j.eu, this.l), p = noDegrau(l.r, l.x, l.y + 0.35, this.a), virou = dr ? suave((v.t - 0.55) / 0.55) : 0;
      // a direção: um tico adiante na mesma curva
      const t = v.t; v.t = Math.min(v.dura, t + 0.05); const f = j.lugar(j.eu, this.l); noDegrau(f.r, f.x, f.y + 0.35, this.b); v.t = t; const rumo = this.b.sub(p); if (rumo.lengthSq() < 1e-6) rumo.set(0, 0.5, -1); rumo.normalize();
      const nasce = suave(v.t / 0.35); C.visible = virou < 1; if (C.visible) { C.position.copy(p).y -= (1 - nasce) * 1.6; this.c.copy(C.position).add(rumo); C.lookAt(this.c); this.lado += (limite(-rumo.x * 1.1, -0.6, 0.6) - this.lado) * (1 - Math.exp(-dt * 8)); C.rotateZ(this.lado); C.scale.setScalar((1 - virou * 0.7) * (0.7 + nasce * 0.3)); this.carpa.tique(dt); }
      if (dr) { if (!D.grupo.visible) { D.nascer(p, this.c.set(0, -0.5, 1).normalize()); D.grupo.visible = true; } D.voar(p, dt, Math.max(0.02, virou)); if (virou > 0.05 && virou < 0.95) this.palco.festa(p, 3, [P.subidaEscama, P.subidaDragaoClaro, 0xffffff]); }
      // os dois no lombo: sobem num pulinho, e descem num pulinho no lugar de cada um
      const sobe = suave(v.t / 0.4), desce = suave((v.t - v.dura + 0.42) / 0.42), giro = Math.atan2(rumo.x, rumo.z);
      for (let i = 0; i < 2; i++) {
        const m = this.montados[i], banco = this.b; if (dr && virou > 0.02) { D.no((1.25 + i * 0.85) * Math.max(0.25, virou), banco); banco.y += 0.36; } if (!dr || virou < 1) { this.c.set(0, 0.5, 0.42 - i * 0.78).applyQuaternion(C.quaternion).add(C.position); if (dr && virou > 0.02) banco.lerpVectors(this.c, banco, virou); else banco.copy(this.c); }
        const de = this.pousoDoVoo?.deles[i] ?? banco, para = noDegrau(v.para.r, j.x(i ? v.parceiro : v.para), 0, this.c); m.p.copy(de).lerp(banco, sobe); m.p.y += Math.sin(sobe * Math.PI) * 0.5; if (desce > 0) { m.p.lerp(para, desce); m.p.y += Math.sin(desce * Math.PI) * 0.6; } m.q = desce > 0.6 ? Math.PI : giro; m.tomba = -this.lado * 0.5;
      }
      this.corpos.montaria = k < 1 ? this.montados : null; if (dt && Math.random() < dt * 60) this.palco.confete.emitir({ x: p.x + (Math.random() - 0.5), y: p.y, z: p.z + 0.6, vy: 0.4, gravidade: 0.6, vida: 0.9, tamanho: 0.03 + Math.random() * 0.04, cor: Math.random() < 0.6 ? P.subidaEscama : P.subidaEscamaClara });
      if (!this.despedida || this.despedida.t === 0) this.despedida = { tipo: v.tipo, t: 0, p: (this.despedida?.p ?? v3()).copy(p), v: (this.despedida?.v ?? v3()).copy(rumo) }; return;
    }
    this.corpos.montaria = null; const q = this.despedida; if (!q) { return; }
    // depois de os deixar: a carpa mergulha de volta; o dragão vai embora pelo céu
    q.t += dt; if (q.tipo === 'carpa') { const k = q.t / 0.8; q.p.x += dt * 2.6; q.p.y += dt * (2.2 - k * 9); q.p.z += dt * 0.6; C.visible = k < 1; C.position.copy(q.p); this.c.copy(q.p).add(this.b.set(1, 1 - k * 3, 0.2)); C.lookAt(this.c); this.carpa.tique(dt); if (k >= 1) { this.palco.respingo(j.eu.em.r - 1, limite(q.p.x, -4, 4), 18, 1.1); this.g.som('peixePula'); this.despedida = null; } return; }
    const k = q.t / 2.6; q.p.x += dt * (Math.sin(q.t * 2.2) * 5 - q.t * 1.5); q.p.y += dt * (3 + q.t * 5); q.p.z -= dt * (5 + q.t * 3); D.voar(q.p, dt, 1); if (k >= 1) { D.grupo.visible = false; this.despedida = null; }
  }

  private oQueVaiComEles(dt: number): void {
    const j = this.j, g = this.g, eu = this.corpos.onde[0], par = this.corpos.onde[1], pal = this.palco;
    if (this.fase === 'subindo' && ondeAnda(j, par, eu, this.a)) pal.boia(this.a.x, this.a.y + (j.eu.estado === 'boia' ? 0.12 : -0.35), this.a.z, this.t * 3, Math.sin(this.t * 9) * 0.1);
    if (this.queda) for (const o of this.corpos.onde) pal.boia(o.x, o.y + 0.1, o.z, this.t * 2, -0.1);
    // o sapo no cocuruto, e a língua dele
    this.sapoVivo = j.ima > 0 ? Math.min(1, this.sapoVivo + dt * 4) : Math.max(this.sapoVivo - dt * 3, 0); this.linguada.t += dt; const q = this.linguada; this.lingua.visible = false;
    if (this.sapoVivo > 0 && this.fase === 'subindo') { const c = g.cabecaDe('jogador'), y = c.y + 0.42 + (1 - this.sapoVivo) * 0.5; pal.sapo(c.x, y, c.z, j.eu.em.r % 2 ? 0.2 : -0.15, q.t < 0.2 ? -0.2 : 0); if (q.t < 0.22) { this.b.set(c.x, y + 0.1, c.z + 0.1); this.c.copy(q.p).sub(this.b); const L = this.c.length(); this.lingua.visible = true; this.lingua.position.copy(this.b); this.lingua.scale.set(1, L * Math.sin((q.t / 0.22) * Math.PI), 1); this.lingua.quaternion.setFromUnitVectors(this.a.set(0, 1, 0), this.c.normalize()); } }
  }

  // ================================================================== caiu: o escorregador até o pé

  private cair(): void { this.mudar('caindo'); this.placar?.dizer(null); this.placar?.aMissao(null); this.depois.length = 0; this.g.som('escorregou'); }
  private descer(dt: number): void {
    const j = this.j;
    if (!this.queda) { if (this.naFase < 0.42) return; const o = this.corpos.onde, de = Math.max(o[0].y, j.eu.em.r * DEGRAU.alto) / DEGRAU.alto; this.queda = { de: Math.max(1.5, de), x: [o[0].x, j.par.estado === 'fora' ? -o[0].x : o[1].x], dura: limite(1.0 + de * 0.02, 1.2, 3.0) }; this.corpos.descida = this.descendo; j.par.estado = j.par.estado === 'fora' ? 'pe' : j.par.estado; }
    const q = this.queda, k = limite((this.naFase - 0.42) / q.dura, 0, 1), s = k * k * (1.6 - 0.6 * k), r = lerp(q.de, -1.12, Math.min(1, s)); j.espuma = Math.min(j.espuma, r - 7 * (1 - k * 0.4));
    for (let i = 0; i < 2; i++) { const m = this.descendo[i], atras = i ? 1.15 * Math.min(1, k * 5) * (1 - k) : 0, x = lerp(q.x[i], i ? -0.75 : 0.75, suave(k * 1.4)) + Math.sin(k * 14 + i * 2) * 0.55 * (1 - k); m.p.set(x, (r + atras) * DEGRAU.alto + 0.1 - 0.2 * suave((k - 0.85) / 0.15) + Math.sin(this.t * 1.7 + i) * 0.03 * k + Math.abs(Math.sin(k * 40 + i)) * 0.12 * (1 - k), -(r + atras) * DEGRAU.fundo + 0.15); m.giro = Math.sin(k * 14 + i) * 0.35 * (1 - k) + (i ? 0.45 : -0.45) * suave((k - 0.8) / 0.2); m.festa = 1 - suave((k - 0.8) / 0.2); }
    if (k >= 1 && !q.chegou) { q.chegou = true; this.g.som('ploft'); for (const m of this.descendo) { this.palco.respingo(-1, m.p.x, 12, 1); this.palco.marola(-1, m.p.x, 1.6); } }
    if (k < 1 && dt) this.palco.respingo(r, this.descendo[0].p.x, 2, 0.7);
    if (this.fase === 'caindo' && this.naFase > 0.42 + Math.min(1.15, q.dura)) { this.mudar('conta'); this.naFase = 0.42 + Math.min(1.15, q.dura); this.terminou?.(); this.terminou = null; }
  }

  // ================================================================== a câmera

  /** até onde um grito cabe de lado sem sair da tela */
  private largo(): number { return innerWidth / innerHeight < 0.8 ? 3.9 : 5; }
  private adiante(): number { return innerWidth / innerHeight < 0.8 ? 2.7 : 1.5; }
  private olhar(dt: number): void {
    const j = this.j, emPe = innerWidth / innerHeight < 0.8, fov = emPe ? 46 : 38, q = this.fase === 'subindo' ? j.lugar(j.eu, this.l) : null, onde = this.queda ? this.descendo[0].p : null;
    const alvo = (onde ? onde.y / DEGRAU.alto : q!?.r ?? j.eu.em.r) + this.adiante(), k = 1 - Math.exp(-dt * (this.queda ? 11 : j.voo ? 9 : alvo > this.alto ? 5.5 : 3.2)); this.alto += (alvo - this.alto) * k; const x = onde ? onde.x : q?.x ?? this.corpos.onde[0].x; this.xis += (limite(x, -3, 3) * (emPe ? 0.12 : 0.34) - this.xis) * (1 - Math.exp(-dt * 4));
    const dr = j.voo?.tipo === 'dragao', caiu = j.eu.estado === 'agua' || j.parado; const v = this.vai, e = (k: number): number => 1 - Math.exp(-dt * k); /* (dois filtros em fila: a lente começa e para devagar) */ v.aperto += ((dr ? 1.22 : j.voo ? 1.08 : caiu ? 0.84 : 1) - v.aperto) * e(5); this.aperto += (v.aperto - this.aperto) * e(5); v.tomba += ((dr ? 1 : 0) - v.tomba) * e(3); this.tomba += (v.tomba - this.tomba) * e(3); this.treme = Math.max(0, this.treme - dt * 1.6);
    const meio = Math.tan(THREE.MathUtils.degToRad(fov / 2)), longe = (emPe ? Math.min(32, 5.5 / (meio * Math.max(0.4, innerWidth / innerHeight))) : 22) * this.aperto, sobe = lerp(0.68, 0.42, this.tomba), vira = (emPe ? 0.05 : 0.1) + Math.sin(this.t * 0.5) * 0.3 * this.tomba, tr = this.treme * this.treme * 0.1;
    noDegrau(this.alto, this.xis, 0.55, this.mira); this.foco.position.copy(this.mira); this.olho.set(Math.sin(vira) * Math.cos(sobe), Math.sin(sobe), Math.cos(vira) * Math.cos(sobe)).multiplyScalar(longe).add(this.mira); if (tr) { this.olho.x += Math.sin(this.t * 43) * tr; this.olho.y += Math.sin(this.t * 34) * tr; }
    this.g.setCameraOmbro(this.olho, this.mira, fov); this.g.nevoaAte(longe + 9, longe + 34);
  }
}
/** quanto o abraço dura (quem escreve o corpo e quem escreve a cena usam o mesmo) */
export const DURA_O_ABRACO = ABRACO; export const NA_BEIRA = BEIRA;
