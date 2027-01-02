import './ofuroVazio.css';
import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import { ESPERA, NUVEM, OfuroVazio, TINA, type AvisoDoVazio } from '../../../minigames/ofuroVazio';
import { PREMIO_DA_MISSAO_DE_LA, missaoDoVazio, type MissaoDoVazio } from '../../../minigames/ofuroVazio/missoes';
import { JEITOS_DO_VAZIO, PilotoDoVazio } from '../../../minigames/ofuroVazio/piloto';
import { HOSPEDES } from '../../../minigames/ofuro';
import { hoje } from '../../../minigames/rodaDagua';
import { PALETTE as P } from '../../../palette';
import { mostrarKoisinhas, retratoDaKoisinha } from '../../../ui/cartaoDaSorte';
import { abrirMenuDaTina, quantoDaMissao } from '../../../ui/menuDoOfuro';
import { PlacarDoOfuro, type CartaoDoFim } from '../../../ui/placarDoOfuro';
import { doAvesso } from '../../../world/avesso/cores';
import { geoKoisinha } from '../../../world/avesso/koisinha';
import { CenarioDoVazio, TETO, retratoDoAvesso, tintaDoAvesso } from '../../../world/avesso/ofuroVazio';
import { VIDRO } from '../../../world/chales/ofuro/cenario';
import { repintar } from '../../../world/halloween/repintar';
import { GritoNoAr } from '../../../world/natal/faixaDaTorcida';
import { Particulas } from '../../../world/particulas';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { ritmoDoAeroporto } from '../../aeroporto/ajudantes';
import { DedoNaTina } from '../../chales/ofuro/dedo';
import { DuplaDoOfuro } from '../../chales/ofuro/dupla';
import { diaDoOfuro } from '../../chales/ofuro/guardada';
import { HospedesNaTela } from '../../chales/ofuro/hospedes';
import { JA_TOCOU } from '../../../minigames/ofuroVazio/marca';
import { MISSAO_FEITA, PARTIDAS, RECORDE, esquecerVazio, guardarVazio, menuDoVazio, missaoFeitaHoje, tinas, vazioGuardado, type VazioGuardado } from './guardada';

/**
 * A PARTIDA do Ofurô Vazio na tela (`docs/O-AVESSO.md`, §11): o Ofurô Lotado de ponta-cabeça. As regras são as de `minigames/ofuroVazio`;
 * a mão, os hóspedes, a dupla e o placar são os do Lotado, com a tinta de lá. Como a física mora dentro da tina VIRADA, o `x` da tela é
 * o contrário do `x` dela (`naTela`).
 *
 * Sem contagem e sem bronca: quem sai no meio encontra a tina como deixou, e quando escorre a dupla fica com tudo o que juntou.
 *
 * Os gritos são PROVISÓRIOS (meus, até o Renan mandar os dele).
 */
export const depuracaoDoVazio = { jogo: null as OfuroVazio | null, partida: null as PartidaVazia | null, piloto: null as keyof typeof JEITOS_DO_VAZIO | null, semente: 0, /** a tela não anda sozinha: o teste dá os passos */ parado: false, /** começa com esta tina */ tina: '', fase: '' as string };
const limite = THREE.MathUtils.clamp, suave = (k: number): number => { const q = limite(k, 0, 1); return q * q * (3 - 2 * q); }, SEGUIDOS = ['', '', 'DUPLO!', 'TRIPLO!', 'QUÁDRUPLO!', 'DESABRAÇO!'], PASSO = 1 / 60;
const VOZ: Partial<Record<(typeof HOSPEDES)[number], Parameters<GameAPI['som']>[0]>> = { patinho: 'piado', pelusa: 'miado', pibble: 'pibbleFeliz', gatito: 'miado', walter: 'latido' };
/** quanto a tina sobe para sair do quadro, e em quanto tempo a outra desce */
const FORA = 11, DESCE = 1.15;

type Fase = 'fora' | 'jogando' | 'menu' | 'escorrendo' | 'conta';

export class PartidaVazia {
  readonly cenario = new CenarioDoVazio(); readonly hospedes = new HospedesNaTela({ pinta: tintaDoAvesso, moeda: geoKoisinha(), virado: true }); readonly dupla: DuplaDoOfuro;
  private readonly gotas = new Particulas(360, 0.35, 1, 6); private readonly foco = new THREE.Object3D();
  private readonly gritos = [new GritoNoAr(P.avessoAcesoRosa), new GritoNoAr(P.avessoAcesoAzul)]; private vezDoGrito = 0;
  private j = new OfuroVazio(1, true); private piloto: PilotoDoVazio | null = null; private placar: PlacarDoOfuro | null = null; fase: Fase = 'fora';
  private sobra = 0; private t = 0; private naFase = 0; private treme = 0; private largura = 4; private descendo = 9; private troca = 9;
  private readonly mao: DedoNaTina; private batendo = false; private falou = -9;
  private missao: MissaoDoVazio; private jaFeita = false; private fezAMissao = false; private pagas = 0; private recorde = 0; private aprendeu = 9;
  private terminou: ((sai: boolean) => void) | null = null; private indoEmbora: number[] = []; private quantosEram = 0;
  private readonly olho = new THREE.Vector3(); private readonly mira = new THREE.Vector3(); private readonly depois: Array<{ quando: number; f: () => void }> = [];

  constructor(w: WorldBuilder, private readonly g: GameAPI) {
    this.mao = new DedoNaTina(g, { lado: -1, largura: () => this.largura, prende: (x) => (this.j.hospedes.length ? this.j.prende(x) : x), jogando: () => this.fase === 'jogando', temRobo: () => !!this.piloto, soltar: (x) => this.soltar(x), rabada: () => this.rabada(), guardar: () => this.guardarATina() });
    w.root.add(this.cenario.grupo, this.foco, ...this.gritos.map((q) => q.sprite)); this.cenario.virado.add(this.hospedes.grupo, this.gotas.malha); this.gotas.malha.castShadow = false; this.dupla = new DuplaDoOfuro(g, w.root, (c) => repintar(c, doAvesso)); this.missao = missaoDoVazio(hoje()); this.foco.position.set(0, 1.4, 0); depuracaoDoVazio.partida = this;
    w.onUpdate((dt) => { if (this.fase !== 'fora' && !depuracaoDoVazio.parado) this.quadro(Math.min(0.05, dt) * ritmoDoAeroporto.vezes); });
  }

  // ================================================================== do começo ao "chega por hoje"

  async jogar(): Promise<{ tinas: number; koisinhas: number }> {
    const g = this.g; mostrarKoisinhas(null); g.lockPlayer(true); document.body.classList.add('no-ofuro', 'no-vazio'); this.placar = new PlacarDoOfuro(() => this.rabada(), () => void this.abrirOMenu(), this.mao.toque, { classe: 'do-avesso', retrato: retratoDoAvesso, moeda: retratoDaKoisinha, quantos: 8, vira: -1, rabo: 'Rabada!' }); this.dupla.montar(); g.focusCamera(this.foco); let melhor = 0, koisinhas = 0; this.aprendeu = g.stat(PARTIDAS) ? 9 : 0;
    this.mao.ligar(); let guardada = vazioGuardado();
    for (;;) {
      this.preparar(guardada); guardada = null; const antes = this.pagas, foi = await new Promise<boolean>((pronto) => { this.terminou = pronto; }); melhor = Math.max(melhor, this.j.tinas); const conta = foi ? null : this.fecharAConta(); koisinhas += this.pagas - antes;
      if (!conta || !await this.placar.cartao(conta)) break; g.som('ploft');
    }
    this.mao.desligar(); this.placar.fechar(); this.placar = null; document.body.classList.remove('no-ofuro', 'no-vazio'); this.mudar('fora'); this.dupla.soltar(); g.focusCamera(null); return { tinas: melhor, koisinhas };
  }

  private preparar(guardada: VazioGuardado | null): void {
    const D = depuracaoDoVazio, g = this.g, semente = D.semente || 1 + Math.floor(Math.random() * 1e6), de = guardada ? OfuroVazio.abrir(guardada.tina) : D.tina ? OfuroVazio.abrir(D.tina) : null; this.j = D.jogo = de ?? new OfuroVazio(semente); this.piloto = D.piloto ? new PilotoDoVazio(this.j, JEITOS_DO_VAZIO[D.piloto], semente) : null;
    this.recorde = de && guardada ? guardada.recorde : g.stat(RECORDE); this.pagas = de && guardada ? guardada.pagas : 0; this.jaFeita = missaoFeitaHoje(g); this.fezAMissao = false; this.batendo = false; this.indoEmbora = []; this.hospedes.limpar(); this.depois.length = 0; this.sobra = 0; this.hospedes.naNuvem.x = 0; this.mao.zerar(); this.dupla.aperto = 0; this.descendo = de ? DESCE : 0; this.troca = 9; this.placar?.zerar(this.j.hospedes.length); this.mudar('jogando');
    if (!de) g.bump(PARTIDAS); this.placar?.aMissao(this.jaFeita ? null : this.missao.texto); this.some(() => this.placar?.aMissao(null), 5); if (guardada && de) { this.placar?.dizer('A tina ficou do jeito que vocês deixaram'); this.some(() => this.ensinar(), 3); } else this.ensinar(); this.quadro(0);
  }
  private mudar(f: Fase): void { this.fase = f; this.naFase = 0; depuracaoDoVazio.fase = f; }
  /** o que se aprende jogando: soltar (e ele sobe), que dois iguais encolhem, e a rabada */
  private ensinar(): void { const a = this.aprendeu; this.placar?.dizer(a < 2 ? (this.mao.toque ? 'Arraste o dedo e solte: ele sobe' : 'Mova o mouse e clique: ele sobe') : a < 5 ? 'Encoste num igual: eles viram um menor' : a < 7 ? 'Dois patinhos somem!' : null); }
  private some(f: () => void, s: number): void { this.depois.push({ quando: this.t + s, f }); }

  // ================================================================== guardar, pagar e a conta

  private guardarATina(): void { if (this.fase !== 'jogando') return; if (this.j.acabou || (!this.j.soltos && !this.j.tinas)) esquecerVazio(); else guardarVazio({ tina: this.j.guardar(), pagas: this.pagas - (this.fezAMissao ? PREMIO_DA_MISSAO_DE_LA : 0), recorde: this.recorde, dia: diaDoOfuro() }); }
  async abrirOMenu(): Promise<void> {
    if (this.fase !== 'jogando' || this.batendo) return; this.guardarATina(); this.mao.dedo = null; this.mudar('menu'); this.g.som('clique'); const q = await abrirMenuDaTina(menuDoVazio(this.g, { j: this.j, recorde: this.recorde })); this.mudar('jogando'); this.g.som('clique'); if (q === 'sair') this.sair();
  }
  sair(): void { if (this.fase !== 'jogando') return; this.guardarATina(); this.guardarORecorde(); this.mudar('conta'); const f = this.terminou; this.terminou = null; f?.(true); }
  /** cada koisinha entra no save no instante em que é ganha */
  private pagar(): void {
    const j = this.j, p = j.premio(this.recorde); if (!this.jaFeita && !this.fezAMissao && this.missao.quanto(j) >= this.missao.meta) { this.fezAMissao = true; this.g.bump(MISSAO_FEITA, diaDoOfuro() - this.g.stat(MISSAO_FEITA)); this.placar?.aMissao(this.missao.texto, true); this.g.som('acertou'); this.some(() => this.placar?.aMissao(null), 3); }
    const devidas = p.total + (this.fezAMissao ? PREMIO_DA_MISSAO_DE_LA : 0); if (devidas > this.pagas) { this.g.ganharKoisinhas(devidas - this.pagas); this.pagas = devidas; this.guardarORecorde(); }
  }
  private guardarORecorde(): void { const g = this.g; if (this.j.tinas > g.stat(RECORDE)) g.bump(RECORDE, this.j.tinas - g.stat(RECORDE)); }
  private fecharAConta(): CartaoDoFim {
    const g = this.g, j = this.j; g.setFlag(JA_TOCOU); this.pagar(); this.guardarORecorde(); esquecerVazio(); const p = j.premio(this.recorde), bateu = j.tinas > this.recorde, ganhos: Array<{ quantas: number; porque: string }> = [];
    if (p.tinas) ganhos.push({ quantas: p.tinas, porque: p.tinas > 1 ? 'tinas vazias' : 'tina vazia' }); if (p.cabeca) ganhos.push({ quantas: p.cabeca, porque: p.cabeca > 1 ? 'nas testas' : 'na testa' }); if (p.recorde) ganhos.push({ quantas: 1, porque: 'recorde' }); if (this.fezAMissao) ganhos.push({ quantas: PREMIO_DA_MISSAO_DE_LA, porque: 'missão' }); if (!ganhos.length) { g.ganharKoisinhas(1); this.pagas++; ganhos.push({ quantas: 1, porque: 'pelo banho' }); }
    const agora = this.fezAMissao, quanto = Math.min(this.missao.meta, this.missao.quanto(j)), n = g.avesso().koisinhas; if (agora) this.jaFeita = true; g.som(bateu ? 'surpresa' : 'moedinhas');
    return { retrato: retratoDoAvesso(0), legenda: j.contas.pofs ? `${j.contas.pofs * 2} patinhos foram embora` : 'Nenhum patinho foi embora', numero: String(j.tinas), unidade: j.tinas === 1 ? 'tina vazia' : 'tinas vazias', recorde: { novo: bateu, texto: bateu ? 'Recorde novo!' : `O recorde é ${tinas(Math.max(this.recorde, j.tinas))}` }, ganhos, naBolsa: `Na bolsa: ${n} ${n === 1 ? 'koisinha' : 'koisinhas'}`, missao: { texto: this.missao.texto, feita: this.jaFeita, agora, quanto: this.jaFeita ? `${PREMIO_DA_MISSAO_DE_LA} koisinhas` : `${quanto} de ${this.missao.meta}` } };
  }

  // ================================================================== soltar e a rabada

  private get pronta(): boolean { return this.cenario.voo < 0.25 && this.j.entreTinas <= 0 && this.j.hospedes.length > 0; }
  private soltar(x: number): void { if (this.batendo || !this.pronta) return; const N = this.hospedes.naNuvem; if (this.j.soltar(x)) { N.x = this.j.prende(x, this.j.hospedes[this.j.hospedes.length - 1].n); this.aprendeu++; if (this.aprendeu < 8) this.ensinar(); } }
  rabada(): void { if (this.fase !== 'jogando' || this.batendo || !this.j.balancos || !this.pronta) return; this.batendo = true; this.dupla.bater(() => { this.batendo = false; if (this.fase === 'jogando') this.j.balancar(); }); }

  // ================================================================== o quadro

  /** do quadro da tina virada para o da tela */
  private naTela(x: number, y: number): [number, number] { return [-x, TETO + this.cenario.voo - y]; }
  quadro(dt: number): void {
    const j = this.j, N = this.hospedes.naNuvem, C = this.cenario; this.t += dt; this.naFase += dt; this.descendo += dt; this.troca += dt; this.sobra = Math.min(0.1, this.sobra + dt);
    if (this.fase === 'jogando') this.mao.teclas(dt); while (this.sobra >= PASSO) { this.sobra -= PASSO; if (this.fase === 'jogando' && this.pronta) this.piloto?.passo(PASSO); if (this.fase !== 'menu' && this.fase !== 'fora') j.passo(PASSO); this.ouvir(); }
    if (this.piloto) this.mao.alvo = this.piloto.x;
    // a tina vazia se solta e vai embora para cima; a outra desce de lá, dormindo
    const k = 2.6 - j.entreTinas; C.voo = j.entreTinas > 0 ? FORA * Math.pow(limite((k - 1.15) / 1.3, 0, 1), 2.2) : this.descendo < DESCE ? FORA * (1 - suave(this.descendo / DESCE)) * (1 - this.descendo / DESCE * 0.4) : 0;
    const antes = N.x, chega = 1 - j.espera / ESPERA, tem = j.hospedes.length > 0 && this.pronta && this.fase !== 'escorrendo' && this.fase !== 'conta'; N.some = !tem; if (tem) N.x += (j.prende(this.mao.alvo) - N.x) * (1 - Math.exp(-dt * 26)); N.chega = Math.min(limite((chega - 0.35) / 0.65, 0, 1), limite(Math.abs(this.troca - 0.16) / 0.16, 0, 1)); N.tomba += (limite((antes - N.x) * 6, -0.45, 0.45) - N.tomba) * (1 - Math.exp(-dt * 9));
    const cai = this.fase === 'jogando' && tem && j.espera <= 0 && !this.batendo ? j.ondeCai(N.x) : null; this.hospedes.quadro(j, dt, cai && { x: N.x, y: cai.y, igual: cai.em?.n === j.naVez });
    const agua = j.f.agua; C.quadro(dt, (x) => agua.em(x), limite(agua.agito() * 0.7, 0, 1), j.aperto); this.dupla.aperto = this.fase === 'jogando' ? j.aperto : 0; this.dupla.nuvem = -N.x; this.dupla.quadro(dt); this.gotas.update(dt); for (const q of this.gritos) q.update(dt); this.olhar(dt);
    if (this.fase === 'jogando') { this.pagar(); this.contar(dt); } else if (this.fase === 'escorrendo') this.todosPraFora();
    for (let i = this.depois.length - 1; i >= 0; i--) if (this.t >= this.depois[i].quando) { const f = this.depois[i].f; this.depois.splice(i, 1); f(); }
  }
  private contar(dt: number): void {
    const j = this.j, m = this.missao, feita = this.jaFeita || this.fezAMissao, n = j.hospedes.length; this.placar?.mostrar(dt, { pontos: n, fichas: this.pagas, proximo: j.proximo, temFicha: false, rabadas: j.balancos - (this.batendo ? 1 : 0), conhece: 7, naVez: j.naVez }); this.placar?.naPlaca(quantoDaMissao({ tem: Math.min(m.meta, m.quanto(j)), meta: m.meta, feita }), feita);
    this.placar?.alvo(`na tina · ${!j.tinas ? 'nenhuma vazia' : j.tinas === 1 ? '1 vazia' : `${j.tinas} vazias`}`);
  }
  /** de frente, de lente comprida, um tico de baixo: a tina inteira, e a nuvem e os dois embaixo dela */
  private olhar(dt: number): void {
    const a = innerWidth / innerHeight, emPe = a < 0.8, alto = emPe ? Math.max(5.15 / a, 9.2) : 8.35, topo = emPe ? TETO + 0.35 + (132 / innerHeight) * alto : 7.52, meio = topo - alto / 2, D = 30, fov = THREE.MathUtils.radToDeg(2 * Math.atan(alto / 2 / D)); this.largura = alto * a; this.treme = Math.max(0, this.treme - dt * 2.2); const tr = this.treme * this.treme * 0.12;
    this.mira.set(Math.sin(this.t * 47) * tr, meio + Math.sin(this.t * 39) * tr * 0.7, 0); this.olho.set(this.mira.x, this.mira.y - 0.5, D); this.g.setCameraOmbro(this.olho, this.mira, fov); this.g.nevoaAte(D + 60, D + 200);
  }

  // ================================================================== o que aconteceu

  /** um grito no ar, em coordenadas da tela (nunca em cima do outro) */
  private gritar(texto: string, x: number, y: number, s = 1.1, tamanho = 1.6): void { const q = this.gritos[this.vezDoGrito++ % 2], o = this.gritos.find((k) => k !== q)!, m = Math.max(0.2, Math.min(1.35, this.largura / 2 - tamanho * 0.62)); q.tamanho = tamanho; q.sprite.position.set(limite(x, -m, m), limite(y, 1.0, 5.6), VIDRO + 1); if (o.sprite.visible && Math.abs(o.sprite.position.y - q.sprite.position.y) < 0.8 && Math.abs(o.sprite.position.x - q.sprite.position.x) < 2.2) q.sprite.position.y = o.sprite.position.y > 2 ? o.sprite.position.y - 0.95 : o.sprite.position.y + 0.95; q.sprite.userData.altura = q.sprite.position.y; q.gritar(texto, s); }
  private gritarNaTina(texto: string, x: number, y: number, s?: number, tamanho?: number): void { const [a, b] = this.naTela(x, y); this.gritar(texto, a, b, s, tamanho); }
  /** (dentro da tina virada: os pingos saem para baixo e caem para cima) */
  private respinga(x: number, y: number, quantas: number, forca: number, cor: number = P.avessoRioEspuma): void { for (let i = 0; i < quantas; i++) { const a = (Math.random() - 0.5) * 2.4; this.gotas.emitir({ x: x + (Math.random() - 0.5) * 0.3 * forca, y, z: 0.5 + Math.random() * 0.5, vx: Math.sin(a) * forca * 1.5, vy: Math.cos(a) * (1.4 + Math.random() * 1.8) * forca, vz: Math.random() * 0.4, gravidade: 9, vida: 0.5 + Math.random() * 0.4, tamanho: 0.03 + Math.random() * 0.035, cor }); } }
  private ouvir(): void { for (const a of this.j.avisos.splice(0)) this.acontece(a); }

  private acontece(a: AvisoDoVazio): void {
    const g = this.g, j = this.j, H = this.hospedes, agua = j.f.agua;
    switch (a.tipo) {
      case 'soltou': g.som('sopro'); break;
      case 'agua': { const y = agua.em(a.b.x); g.som('caiNoOfuro', a.b.n); this.respinga(a.b.x, y, 8 + a.b.n * 3, limite(0.45 + a.forca * 0.16, 0.5, 1.7)); H.marola(a.b.x, y, 0.3 + a.b.r); break; }
      case 'bateu': if (this.t - this.falou > 0.09) { this.falou = this.t; g.som('encostaNoOfuro', a.b.n); } break;
      case 'encolheu': {
        const era = a.de[0].n, k = era / 8, pof = !a.b; this.aprendeu = Math.max(this.aprendeu, pof ? 7 : 5); if (this.aprendeu < 8) this.ensinar(); H.coracao(a.x, a.y + 0.1, 4 + Math.round(k * 7), 0.75 + k * 0.6, [P.avessoAcesoRosa, P.avessoAceso, P.avessoAcesoAzul]); H.ri(j, a.x, a.y, 0.5 + k); this.dupla.pular(0.35 + Math.min(0.65, k * 0.6 + a.seguidos * 0.1)); this.placar?.bateNosPontos(); agua.tranco(a.x, 0.25 + k * 0.4, 0.7 + k * 1.4);
        if (pof) { g.som('encolheu', 20 + Math.min(4, a.seguidos)); for (const f of a.de) H.sai(f); this.respinga(a.x, a.y, 16, 1, P.avessoAceso); this.gritarNaTina('POF!', a.x, a.y + 0.3, 0.9, 1.3); } else { H.abraca(a.de[0], a.de[1], a.b, a.x, a.y); g.som('encolheu', a.n + 100 * Math.min(6, a.seguidos)); const voz = VOZ[HOSPEDES[a.n]]; if (voz && Math.random() < 0.3) this.some(() => g.som(voz), 0.16); if (era > 5) this.treme = Math.max(this.treme, 0.4); }
        if (a.seguidos > 1) this.gritarNaTina(SEGUIDOS[Math.min(5, a.seguidos)], a.x, a.y + 0.35, 1, 1.3 + a.seguidos * 0.12); if (a.koisinha) { this.gritarNaTina('KOISINHA!', a.x, a.y + 0.9, 1.3, 1.9); g.som('koisinha'); H.coracao(a.x, a.y + 0.3, 9, 0.8, [P.koisinhaCoracao, P.koisinha]); } break;
      }
      case 'mudouDeIdeia': if (a.qual === 'naVez') { this.troca = 0; g.som('cochicho'); } break;
      case 'balanco': g.som('rabadaNoOfuro'); g.bump('vazio.usouRabada'); this.treme = 1; this.cenario.empurrar(-a.lado * 0.55); for (let i = 0; i < 7; i++) { const x = -1.8 + i * 0.6; this.respinga(x, agua.em(x), 7, 1.3); } this.gritar('SPLASH!', -a.lado * 0.8, 2.3, 1, 1.9); for (const b of j.hospedes) H.sente(b.id, 'susto', 0.55); break;
      case 'vazia': this.gritar('VAZIA!', 0, 4.2, 1.7, 3); this.dupla.comemorar(2.2); this.guardarORecorde(); g.som('surpresa'); this.some(() => g.som('tinaFoiEmbora'), 1.1); for (let i = 0; i < 9; i++) this.respinga(-1.9 + i * 0.47, agua.em(0), 6, 1.2, P.avessoBruma); this.mao.dedo = null; break;
      case 'tina': g.setFlag(JA_TOCOU); this.descendo = 0; g.som('caiNoOfuro', 7); if (a.tinas === 1) this.placar?.dizer('Essa já veio cheia também'); if (a.tinas === 1) this.some(() => this.ensinar(), 2.6); break;
      case 'quaseFora': g.som('quaseTransborda'); if (j.balancos && g.stat('vazio.usouRabada') < 2) { this.placar?.dizer(this.mao.toque ? 'Tá escorrendo! Use a rabada' : 'Tá escorrendo! F: rabada'); this.some(() => this.ensinar(), 2.6); } break;
      case 'escorreu': this.escorrer(); break;
    }
  }
  /** passou da borda: todo mundo escorre para fora, um por um, e vai embora boiando no céu */
  private escorrer(): void {
    this.mudar('escorrendo'); this.pagar(); this.guardarORecorde(); esquecerVazio(); const j = this.j; this.g.som('transbordou'); this.treme = 0.9; this.placar?.dizer(null); this.placar?.aMissao(null); this.gritar('ESCORREU!', 0, 1.9, 1.9, 2.7); this.dupla.comemorar(2.4); j.f.agua.tranco(0, 1.4, 7); for (let i = 0; i < 9; i++) this.respinga(-1.9 + i * 0.47, TINA.alto, 11, 1.4);
    this.indoEmbora = [...j.hospedes].sort((a, b) => b.y - a.y).map((b) => b.id); this.quantosEram = this.indoEmbora.length;
  }
  private todosPraFora(): void {
    const j = this.j, fila = this.indoEmbora, cada = limite(1.7 / Math.max(1, this.quantosEram), 0.035, 0.16); while (fila.length && this.naFase - 0.75 > (this.quantosEram - fila.length) * cada) { const id = fila.shift()!, b = j.hospedes.find((q) => q.id === id); if (b) { this.hospedes.sai(b); j.f.tirar(b); this.g.som('caiNoOfuro', b.n); this.respinga(b.x, j.f.agua.em(b.x), 5, 0.8); } }
    if (!fila.length && this.naFase > 2.3) { this.mudar('conta'); const f = this.terminou; this.terminou = null; f?.(false); }
  }
  /** (para o teste) onde o dedo tem que estar para a nuvem ir a `x` da física */
  noDedo(x: number): number { return innerWidth * (0.5 - x / this.largura); }
  static readonly alturaDaNuvem = TETO - NUVEM;
}
