import './noEscuro.css';
import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import { ANDAR, DURA_A_BOLHA, MARCOS, NoEscuro, PREMIO_DO_ESCURO, missaoDoEscuro, type AvisoDoEscuro, type Direcao, type MissaoDoEscuro, type Pedra } from '../../../minigames/cachoeiraNoEscuro';
import { JEITOS_NO_ESCURO, PilotoNoEscuro } from '../../../minigames/cachoeiraNoEscuro/piloto';
import { hoje } from '../../../minigames/rodaDagua';
import { PALETTE as P } from '../../../palette';
import { mostrarKoisinhas, retratoDaKoisinha } from '../../../ui/cartaoDaSorte';
import { PlacarDaCachoeira, type Resultado } from '../../../ui/placarDaCachoeira';
import { retratoDoChaveiro } from '../../../world/chaveiros';
import { DEGRAU } from '../../../world/chales/cachoeiraAcima/medidas';
import { GritoNoAr } from '../../../world/natal/faixaDaTorcida';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { ritmoDoAeroporto } from '../../aeroporto/ajudantes';
import { diaDoOfuro } from '../../chales/ofuro/guardada';
import { CHEGOU_AO_FIM, DESCIDAS, MISSAO_DO_ESCURO, RECORDE_DO_ESCURO, missaoDoEscuroFeita } from './guardada';
import { CorposNoEscuro } from './corpos';
import { PalcoDoEscuro, noAndar } from './palco';

/**
 * A DESCIDA: a partida da Cachoeira no Escuro na tela (`docs/O-AVESSO.md`, §11). As regras são as de `minigames/cachoeiraNoEscuro`; aqui
 * elas viram luz, corpo, som e placar. O outro vai na frente acendendo as pedras, e cada passo dele é uma nota: seguir a trilha é
 * repetir a melodia. Acabou a luz, os dois dormem e uma bolha os leva para cima enquanto a conta aparece.
 *
 * Os gritos são PROVISÓRIOS (meus, até o Renan mandar os dele).
 */
export const depuracaoDoEscuro = { jogo: null as NoEscuro | null, palco: null as PalcoDoEscuro | null, descida: null as Descida | null, piloto: null as keyof typeof JEITOS_NO_ESCURO | null, semente: 0, /** começa a partida nesta fundura (só o teste) */ comeca: 0, /** a tela não anda sozinha: o teste dá os passos */ parado: false, fase: '' as string, partidas: 0 };
const limite = THREE.MathUtils.clamp, suave = (k: number): number => { const q = limite(k, 0, 1); return q * q * (3 - 2 * q); }, GIRO: Record<Direcao, number> = { baixo: 0, cima: Math.PI, esquerda: -Math.PI / 2, direita: Math.PI / 2 };
const ANDARES = ['As raízes acesas', 'A biblioteca de bolhas', 'O quarto das nuvens', 'Um pedaço de céu'] as const, CHAMA = ['AQUI!', 'PSIU!', 'VEM!', 'POR AQUI!'] as const, BONITO = ['OLHA ISSO!', 'QUE LINDO!', 'POR AQUI É\nMAIS BONITO'] as const;
type Fase = 'fora' | 'descendo' | 'dormindo' | 'conta';

export class Descida {
  readonly palco = new PalcoDoEscuro(); readonly corpos: CorposNoEscuro; private readonly foco = new THREE.Object3D(); private readonly gritos = [new GritoNoAr(P.avessoLanterna), new GritoNoAr(P.avessoAcesoRosa)];
  private j = new NoEscuro(1); private piloto: PilotoNoEscuro | null = null; private placar: PlacarDaCachoeira | null = null; fase: Fase = 'fora';
  /** onde a câmera olha, em fileiras */ fundo = 0; private xis = 0; private perto = 1; private vaiPerto = 1; private treme = 0; private t = 0; private naFase = 0; private gritou = -9; private vezDaAgua = 0; private vezDeChamar = 0; private aceso = 0; private crescia = 0; private sobeAgora = 0;
  private readonly onde: [Pedra | null, Pedra | null] = [null, null]; private terminou: (() => void) | null = null;
  private missao: MissaoDoEscuro; private jaFeita = false; private fezAMissao = false; private pagas = 0; private missaoSaiu = false; private aprendeu = { passos: 0, caiu: false, riu: false, luz: false };
  private readonly a = new THREE.Vector3(); private readonly olho = new THREE.Vector3(); private readonly mira = new THREE.Vector3(); private readonly l = { x: 0, d: 0, y: 0 }; private readonly depois: Array<{ quando: number; f: () => void }> = [];

  constructor(w: WorldBuilder, private readonly g: GameAPI) {
    w.root.add(this.palco.raiz, this.foco, ...this.gritos.map((q) => q.sprite)); this.corpos = new CorposNoEscuro(g, w.root); this.missao = missaoDoEscuro(hoje()); depuracaoDoEscuro.palco = this.palco; depuracaoDoEscuro.descida = this;
    w.onUpdate((dt) => { if (this.fase !== 'fora' && !depuracaoDoEscuro.parado) this.quadro(Math.min(0.05, dt) * ritmoDoAeroporto.vezes); });
  }

  // ================================================================== uma partida atrás da outra
  async jogar(): Promise<{ metros: number; koisinhas: number }> {
    const g = this.g; mostrarKoisinhas(null); g.lockPlayer(true); document.body.classList.add('subindo', 'no-escuro'); this.placar = new PlacarDaCachoeira({ classe: 'no-escuro', moeda: retratoDaKoisinha, um: 'koisinha', dois: 'koisinhas', luz: () => retratoDoChaveiro('cogumelo-raro') }); this.corpos.montar(); g.focusCamera(this.foco); g.gestosNaCena(true, 'baixo');
    let melhor = 0, juntou = 0; this.aprendeu.passos = g.stat(DESCIDAS) ? 9 : 0; const saindo = (): void => { if (this.fase === 'descendo') this.guardarORecorde(); }; addEventListener('pagehide', saindo);
    for (;;) { this.preparar(); await new Promise<void>((pronto) => { this.terminou = pronto; }); melhor = Math.max(melhor, this.j.metros); const r = this.fecharAConta(); juntou += this.pagas; if (!await this.placar.fim(r)) break; g.som('ondaDaSubida'); await this.placar.onda(); }
    removeEventListener('pagehide', saindo); g.gestosNaCena(false); this.placar.fechar(); this.placar = null; document.body.classList.remove('subindo', 'no-escuro'); this.mudar('fora'); this.corpos.soltar(); g.focusCamera(null); g.luzDoCeu(null); return { metros: melhor, koisinhas: juntou };
  }
  preparar(): void {
    const D = depuracaoDoEscuro, g = this.g, semente = D.semente || 1 + Math.floor(Math.random() * 1e6), recorde = g.stat(RECORDE_DO_ESCURO), j = this.j = D.jogo = new NoEscuro(semente, recorde); if (D.comeca) j.comecarEm(D.comeca); this.piloto = D.piloto ? new PilotoNoEscuro(j, JEITOS_NO_ESCURO[D.piloto], semente) : null;
    this.palco.esquecer(); this.corpos.recomecar(); this.jaFeita = missaoDoEscuroFeita(g); this.fezAMissao = false; this.pagas = 0; this.missaoSaiu = false; this.depois.length = 0; this.onde[0] = this.onde[1] = null; this.fundo = j.eu.em.d + this.adiante() * 0.4; this.xis = 0; this.perto = this.vaiPerto = 0.82; this.treme = this.aceso = this.sobeAgora = 0; this.crescia = 1; this.mudar('descendo'); D.partidas++; g.bump(DESCIDAS);
    this.placar?.aMissao(this.jaFeita ? null : this.missao.texto); this.placar?.dizer(this.comoSeJoga()); this.palco.pintar(this.fundo, (l) => g.luzDoCeu(l), true); this.corpos.quadro(j, 0.1, true); this.quadro(0);
  }
  private mudar(f: Fase): void { this.fase = f; this.naFase = 0; depuracaoDoEscuro.fase = f; }
  private toque(): boolean { return matchMedia('(pointer: coarse)').matches; }
  /** o que se aprende jogando: o pulo para baixo, seguir a luz, e o lado */
  private comoSeJoga(): string | null { const n = this.aprendeu.passos, ele = this.g.companionName(); return n < 2 ? `${this.toque() ? 'Toque para descer' : '↓ ou espaço: descer'} atrás das pegadas ${ele === 'Ari' || ele === 'Renan' ? 'do' : 'de'} ${ele}` : n < 5 ? (this.toque() ? 'Arraste o dedo para ir de lado (ou subir)' : '← e → vão de lado, ↑ volta') : null; }
  private some(f: () => void, s: number): void { this.depois.push({ quando: this.t + s, f }); }
  private ensina(texto: string, s = 3): void { this.placar?.dizer(texto); this.some(() => this.placar?.dizer(null), s); }

  // ================================================================== a conta
  /** cada koisinha entra no save no instante em que é ganha: quem fecha o jogo no meio leva tudo */
  private pagar(): void {
    const j = this.j, p = j.premio(), g = this.g; if (!this.jaFeita && !this.fezAMissao && this.missao.quanto(j) >= this.missao.meta) { this.fezAMissao = true; g.bump(MISSAO_DO_ESCURO, diaDoOfuro() - g.stat(MISSAO_DO_ESCURO)); this.placar?.aMissao(this.missao.texto, true); g.som('acertou'); this.some(() => this.placar?.aMissao(null), 2.6); }
    const devidas = p.caminho + p.fundura + p.recorde + (this.fezAMissao ? PREMIO_DO_ESCURO : 0); if (devidas > this.pagas) { g.ganharKoisinhas(devidas - this.pagas); this.pagas = devidas; this.guardarORecorde(); }
  }
  private guardarORecorde(): void { const m = this.j.metros, antes = this.g.stat(RECORDE_DO_ESCURO); if (m > antes && m >= 5) this.g.bump(RECORDE_DO_ESCURO, m - antes); }
  private fecharAConta(): Resultado {
    const g = this.g, j = this.j, antes = j.recorde, p = j.premio(), bateu = j.metros > antes && j.metros >= 5, M = this.missao, fichas: Array<{ quantas: number; porque: string }> = []; this.pagar(); this.guardarORecorde(); g.setFlag(CHEGOU_AO_FIM); if (p.caminho) fichas.push({ quantas: p.caminho, porque: 'no caminho' }); for (const m of MARCOS) if (j.metros >= m) fichas.push({ quantas: 1, porque: `${m} metros` }); if (p.recorde) fichas.push({ quantas: 1, porque: 'recorde' }); if (p.consolo) { g.ganharKoisinhas(1); this.pagas++; fichas.push({ quantas: 1, porque: 'pelo cochilo' }); } const agora = this.fezAMissao; if (agora) { fichas.push({ quantas: PREMIO_DO_ESCURO, porque: 'missão' }); this.jaFeita = true; }
    g.som(bateu ? 'surpresa' : 'moedinhas'); const falta = antes - j.metros, marco = MARCOS.find((m) => m > j.metros), quase = !bateu && falta >= 0 && falta <= 12 ? (falta ? `Faltaram ${falta + 1} m para o recorde` : 'Empatou com o recorde!') : marco && marco - j.metros <= 8 ? `Faltaram ${marco - j.metros} m para mais uma koisinha` : '';
    return { metros: j.metros, recorde: Math.max(antes, j.metros), bateu, fichas, naBolsa: g.avesso().koisinhas, missao: { texto: M.texto, feita: this.jaFeita, agora, quanto: this.jaFeita ? `${PREMIO_DO_ESCURO} koisinhas` : `${Math.min(M.meta, M.quanto(j))} de ${M.meta}` }, quase };
  }

  // ================================================================== o quadro
  quadro(dt: number): void {
    const j = this.j, C = this.corpos; this.t += dt; this.naFase += dt;
    if (this.fase === 'descendo') { this.comandos(); this.piloto?.passo(); j.passo(dt); this.ouvir(); } else { j.passo(dt); j.eu.t += dt; j.par.t += dt; this.g.gesto(); }
    if (j.acabou) this.dormir(dt); C.oi = j.comecou || j.acabou ? 0 : 1; C.quadro(j, dt); this.aBolha(dt); this.aceso += ((j.acabou ? 0.45 : 1) - this.aceso) * (1 - Math.exp(-dt * (j.acabou ? 1.4 : 3))); this.olhar(dt); this.palco.pintar(Math.max(0, j.lugar(j.eu, this.l).d), (l) => this.g.luzDoCeu(l)); this.palco.quadro(j, this.fundo - this.adiante() - (this.corpos.sobe * 0.8) / DEGRAU.alto, dt, C.onde[0], C.onde[1], this.aceso); for (const q of this.gritos) q.update(dt);
    if (this.fase === 'descendo') this.contar(); this.vezDaAgua -= dt; if (this.vezDaAgua <= 0) { this.vezDaAgua = 1.6; this.g.som('aguaDaSubida', 1); }
    for (let i = this.depois.length - 1; i >= 0; i--) if (this.t >= this.depois[i].quando) { const f = this.depois[i].f; this.depois.splice(i, 1); f(); }
  }
  private comandos(): void { if (this.g.emDialogo()) return; const d = this.g.gesto(); if (d) this.j.pedir(d); }
  private contar(): void {
    const j = this.j, m = j.metros, falta = j.recorde - m; this.pagar(); this.placar?.mostrar(m, 0, true, this.pagas); this.placar?.luz(j.luz, j.luz > this.crescia + 0.1); this.crescia = j.luz; if (j.comecou && !this.missaoSaiu && j.t > 3) { this.missaoSaiu = true; if (!this.fezAMissao) this.placar?.aMissao(null); }
    const marco = MARCOS.find((q) => q > m); this.placar?.alvo(j.recorde > 4 && falta >= 0 && falta <= 20 ? (falta ? `recorde a ${falta} m` : 'igual ao recorde!') : j.recorde > 4 && falta < 0 && falta > -12 ? 'recorde novo!' : marco ? `koisinha aos ${marco} m` : `recorde: ${Math.max(j.recorde, m)} m`);
  }

  // ================================================================== o que aconteceu
  private gritar(qual: 0 | 1, texto: string, p: THREE.Vector3, s = 1.1, tamanho = 1.8, sempre = false): void { if (!sempre && this.t - this.gritou < 0.7) return; this.gritou = this.t; const q = this.gritos[qual], ate = innerWidth / innerHeight < 0.8 ? 2.4 : 4; q.tamanho = tamanho; q.sprite.position.set(limite(p.x, -ate, ate), p.y + 2.05, p.z + 0.3); q.sprite.userData.altura = p.y + 2.0; q.gritar(texto, s); }
  private ouvir(): void { for (const a of this.j.avisos.splice(0)) this.acontece(a); }
  private acontece(a: AvisoDoEscuro): void {
    const g = this.g, j = this.j, pal = this.palco, C = this.corpos;
    switch (a.tipo) {
      case 'pulo': { const i = a.quem === 'eu' ? 0 : 1, de = this.onde[i]; if (de) pal.virar(de, GIRO[(i ? j.par : j.eu).olha]); g.som('puloDaSubida', i ? 40 : 1); break; }
      case 'pousou': {
        const i = a.quem === 'eu' ? 0 : 1, x = j.x(a.em), p = a.em.pedra, onde = noAndar(a.em.d, x, 0, this.a); this.onde[i] = p; if (p) { pal.afundar(p); pal.virar(p, GIRO[(i ? j.par : j.eu).olha]); pal.marola(onde, 0.95); pal.respingo(onde, i ? 3 : 5, 0.55); }
        if (i) g.som('pegadaDeLuz', j.dele % 16); else { const quente = a.quente > 0.02; g.som('pegadaDeLuz', quente ? 100 + (j.noPasso % 16) : 200); if (quente && p) pal.faiscas(onde.setY(onde.y + 0.15), 4 + Math.round(a.quente * 9), [P.escuroPegada, P.escuroMinha, P.avessoLanterna], 0.55 + a.quente * 0.4); if (this.aprendeu.passos < 9) { this.aprendeu.passos++; this.placar?.dizer(this.comoSeJoga()); } } break;
      }
      case 'bateu': g.som('cabecada'); break;
      case 'pegou': { const onde = noAndar(a.pedra.d, j.x(j.eu.em), 0.7, this.a); if (a.coisa === 'koisinha') { g.som('koisinha'); pal.faiscas(onde, 22, [P.avessoRioCrista, P.avessoAcesoRosa, 0xffffff], 1.1); this.gritar(1, 'KOISINHA!', onde, 1.1, 1.9, true); } else { g.som('vagaLume', j.contas.lumes); pal.faiscas(onde, 18, [P.escuroLume, P.avessoLanterna], 1.2); } break; }
      case 'riu': { const onde = noAndar(a.d, a.x, 0, this.a); g.som('pedraRi', j.contas.risadas); pal.marola(onde, 1.3); pal.respingo(onde, 12, 0.9); pal.faiscas(onde.setY(onde.y + 0.3), 12, [P.avessoAcesoRosa, 0xffffff]); this.gritar(1, 'HIHIHI!', onde, 1.2, 1.9, true); if (!this.aprendeu.riu && this.aprendeu.passos < 30) { this.aprendeu.riu = true; this.ensina('A rosa não é pedra. Ela ri.'); } break; }
      case 'agua': { const onde = noAndar(a.d, a.x, 0, this.a); g.som('aguaSobe'); pal.marola(onde, 1.8); pal.respingo(onde, 30, 1.3); this.treme = 0.4; this.gritar(1, 'BLUB!', onde, 1.0, 1.9, true); if (!this.aprendeu.caiu) { this.aprendeu.caiu = true; this.ensina('A água sobe, e leva vocês até o último descanso'); } break; }
      case 'devolveu': { const onde = noAndar(a.d, a.x, 0, this.a); g.som('ploc'); pal.respingo(onde, 14, 0.9); pal.marola(onde, 1.3); break; }
      case 'chama': C.chama = 0; g.som('chamaNoEscuro', this.vezDeChamar); this.gritar(0, CHAMA[this.vezDeChamar++ % CHAMA.length], noAndar(a.d, a.x, 0, this.a), 1.2, 1.7); break;
      case 'voltou': if (j.eu.estado !== 'agua') this.gritar(0, 'ESPERA AÍ!', noAndar(a.d, a.x, 0, this.a), 0.9, 1.7); break;
      case 'bonito': C.bonito = 0; this.gritar(0, BONITO[this.vezDeChamar++ % BONITO.length], noAndar(a.d, a.x, 0, this.a), 1.3, 1.8); break;
      case 'patamar': g.som('constelacao'); pal.faiscas(noAndar(a.d, j.x(j.eu.em), 0.6, this.a), 14, [P.avessoAceso, P.avessoRioEspuma], 0.9); break;
      case 'bolha': pal.festa = 1; g.som('bolhaDeAndar'); this.some(() => this.ensina(ANDARES[Math.floor(a.d / ANDAR) % 4], 2.6), 1.5); break;
      case 'andar': pal.faiscas(noAndar(a.d, 0, 1, this.a), 40, [P.avessoRioCrista, P.avessoRioEspuma, P.avessoAcesoAzul], 1.9); pal.festa = 1; break;
      case 'metros': g.som('fichaDaSubida'); if (!j.bolha) this.gritar(1, `${a.d} METROS!`, noAndar(a.d, 0, 0, this.a), 1.3, 2.1, true); break;
      case 'recorde': g.som('acertou'); pal.faiscas(noAndar(a.d, 0, 1.2, this.a), 50, [P.escuroPegada, P.avessoAcesoRosa, P.avessoAcesoAzul], 2); if (!j.bolha) this.gritar(1, 'RECORDE!', noAndar(a.d, 0, 0, this.a), 1.4, 2.2, true); break;
      case 'pouca': g.som('quaseTransborda'); if (!this.aprendeu.luz) { this.aprendeu.luz = true; this.ensina('A luz tá acabando: pegadas quentes e vaga-lumes acendem'); } break;
      case 'acabou': this.mudar('dormindo'); this.depois.length = 0; this.placar?.dizer(null); this.placar?.aMissao(null); this.placar?.luz(0, false); g.som('soninho'); this.gritar(1, 'DEU SONINHO…', noAndar(j.eu.em.d, j.x(j.eu.em), 0, this.a), 1.5, 2, true); break;
    }
  }

  // ================================================================== a bolha e o sono
  private aBolha(dt: number): void {
    const j = this.j, B = this.palco.bolha, [a, b] = this.corpos.onde; let k = 0, r = 1; if (j.bolha) { k = suave((j.bolha.t - 0.12) / 0.5); if (j.bolha.t > DURA_A_BOLHA - 0.12) k = 1 + (j.bolha.t - DURA_A_BOLHA + 0.12) * 2; } else if (j.acabou) { k = suave((this.corpos.sono - 0.62) / 0.3); r = 0.92; }
    B.visible = k > 0.02; if (!B.visible) return; const s = r * k, m = Math.sin(this.t * 3.1) * 0.025; B.scale.set(s * (1 + m), s * (1 - m), s * (1 + m * 0.6)); B.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + (j.acabou ? 0.62 : 0.86), (a.z + b.z) / 2); B.rotation.y += dt * 0.3; if (Math.random() < dt * 9) this.palco.faiscas(this.a.copy(B.position).add(this.olho.clone().sub(B.position).normalize().multiplyScalar(0.6)).setY(B.position.y - 1.2), 1, [P.avessoRioCrista], 0.3);
  }
  /** sentam, dormem encostados, e a bolha os leva para cima devagar; a conta chega quando eles já dormem */
  private dormir(dt: number): void { const C = this.corpos; C.sono = Math.min(1, C.sono + dt / 3.0); if (C.sono > 0.84) { this.sobeAgora = Math.min(0.62, this.sobeAgora + dt * 0.5); if (C.sobe < 7) C.sobe += this.sobeAgora * dt; else C.sobe = 7 + Math.sin(this.t) * 0.06; } if (this.fase === 'dormindo' && this.naFase > 3.3) { this.mudar('conta'); this.terminou?.(); this.terminou = null; } }

  // ================================================================== a câmera
  private adiante(): number { return innerWidth / innerHeight < 0.8 ? 2.2 : 1.35; }
  private olhar(dt: number): void {
    const j = this.j, emPe = innerWidth / innerHeight < 0.8, fov = emPe ? 46 : 38, q = j.lugar(j.eu, this.l), e = (k: number): number => 1 - Math.exp(-dt * k), dorme = j.acabou, alvo = dorme ? q.d + 0.6 : q.d + (j.comecou ? this.adiante() : this.adiante() * 0.55); this.fundo += (alvo - this.fundo) * e(j.eu.estado === 'agua' || j.bolha ? 7 : dorme ? 1.5 : 5); this.xis += (limite(q.x, -3, 3) * (dorme ? 1 : emPe ? 0.3 : 0.36) + (dorme && !emPe ? 2.7 * suave((this.naFase - 0.6) / 1.8) : 0) - this.xis) * e(4);
    this.vaiPerto += ((dorme ? 0.66 : j.bolha ? 1.12 : j.comecou ? 1 : 0.82) - this.vaiPerto) * e(3); this.perto += (this.vaiPerto - this.perto) * e(3); this.treme = Math.max(0, this.treme - dt * 1.6);
    const meio = Math.tan(THREE.MathUtils.degToRad(fov / 2)), longe = (emPe ? Math.min(32, 5.8 / (meio * Math.max(0.4, innerWidth / innerHeight))) : 20) * this.perto, sobe = 0.7, vira = (emPe ? 0.04 : 0.09) + Math.sin(this.t * 0.16) * 0.025, tr = this.treme * this.treme * 0.1; noAndar(this.fundo, this.xis, 0.5, this.mira); this.foco.position.copy(this.mira); this.mira.y += dorme ? this.corpos.sobe * 0.8 + 0.3 - (emPe ? 2.3 * suave((this.naFase - 0.6) / 1.8) : 0) : 0;
    this.olho.set(Math.sin(vira) * Math.cos(sobe), Math.sin(sobe), Math.cos(vira) * Math.cos(sobe)).multiplyScalar(longe).add(this.mira); if (tr) { this.olho.x += Math.sin(this.t * 43) * tr; this.olho.y += Math.sin(this.t * 34) * tr; } this.g.setCameraOmbro(this.olho, this.mira, fov); this.g.nevoaAte(longe + 4, longe + 24);
  }
}
/** (o tamanho de um degrau, para quem mede de fora) */
export const DEGRAU_DO_ESCURO = DEGRAU;
