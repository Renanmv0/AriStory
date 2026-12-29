import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import { ESPERA, HOSPEDES, MAIOR, NOMES, NUVEM, Ofuro, TINA, type AvisoDoOfuro } from '../../../minigames/ofuro';
import { PREMIO_DA_MISSAO, missaoDoOfuro, type MissaoDoOfuro } from '../../../minigames/ofuro/missoes';
import { JEITOS, PilotoDoOfuro } from '../../../minigames/ofuro/piloto';
import { hoje } from '../../../minigames/rodaDagua';
import { PALETTE as P } from '../../../palette';
import { PlacarDoOfuro, type ResultadoDoOfuro } from '../../../ui/placarDoOfuro';
import { CenarioDoOfuro, VIDRO } from '../../../world/chales/ofuro/cenario';
import { GritoNoAr } from '../../../world/natal/faixaDaTorcida';
import { Particulas } from '../../../world/particulas';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { ritmoDoAeroporto } from '../../aeroporto/ajudantes';
import { DuplaDoOfuro } from './dupla';
import { HospedesNaTela } from './hospedes';

/**
 * A PARTIDA do Ofurô Lotado na tela. As regras e a física são as de `minigames/ofuro` (sem three); aqui elas viram câmera, dedo,
 * som, coração e placar.
 *
 * COMO SE JOGA: a nuvem vai para onde o dedo (ou o mouse) está e solta quando ele levanta; no teclado, ← → e espaço. Nada tem
 * hora certa. A TINA FICA GUARDADA: quem sai no meio (ou fecha a página) encontra tudo do jeito que deixou.
 *
 * Os gritos são PROVISÓRIOS (meus, até o Renan mandar os dele).
 */
export const RECORDE = 'ofuro.recorde', PARTIDAS = 'ofuro.partidas', MISSAO_FEITA = 'ofuro.missao', CONHECE = 'ofuro.maior';
export const depuracaoDoOfuro = { jogo: null as Ofuro | null, partida: null as Partida | null, piloto: null as keyof typeof JEITOS | null, semente: 0, /** a tela não anda sozinha: o teste dá os passos */ parado: false, /** começa com esta tina (o texto de `guardar`) */ tina: '', fase: '' as string };
const limite = THREE.MathUtils.clamp, SEGUIDOS = ['', '', 'DUPLO!', 'TRIPLO!', 'QUÁDRUPLO!', 'ABRAÇAÇO!'], PASSO = 1 / 60;
/** a voz de quem chega (só de quem tem uma) */
const VOZ: Partial<Record<(typeof HOSPEDES)[number], Parameters<GameAPI['som']>[0]>> = { patinho: 'piado', pelusa: 'miado', pibble: 'pibbleFeliz', gatito: 'miado', walter: 'latido', cookie: 'cornetaDoCookie' };
const ONDE_GUARDA = (): string => `aristory.ofuro-no-meio${/[?&]aeroporto/.test(location.search) ? '.teste' : ''}`;
interface TinaGuardada { tina: string; pagas: number; recorde: number; dia: number }

type Fase = 'fora' | 'jogando' | 'transbordando' | 'conta';

export class Partida {
  readonly cenario = new CenarioDoOfuro();
  readonly hospedes = new HospedesNaTela();
  readonly dupla: DuplaDoOfuro;
  private readonly gotas = new Particulas(360, 0.35, 1, 6);
  private readonly foco = new THREE.Object3D();
  private readonly gritos = [new GritoNoAr(P.ofuroCordaVermelha), new GritoNoAr(P.ofuroSerra2)];
  private vezDoGrito = 0;
  private j = new Ofuro(1);
  private piloto: PilotoDoOfuro | null = null;
  private placar: PlacarDoOfuro | null = null;
  fase: Fase = 'fora';
  private sobra = 0; private t = 0; private naFase = 0; private treme = 0;
  /** para onde a nuvem vai, e o que o dedo está fazendo */
  private alvo = 0; private veloc = 0; private dedo: number | null = null; private largura = 4; private toque = false;
  private batendo = false; private falou = -9;
  private missao: MissaoDoOfuro; private jaFeita = false; private fezAMissao = false; private pagas = 0; private recorde = 0; private conhecia = -1; private aprendeu = 9;
  private terminou: ((sai: boolean) => void) | null = null; private indoEmbora: number[] = [];
  private readonly olho = new THREE.Vector3(); private readonly mira = new THREE.Vector3();
  private readonly depois: Array<{ quando: number; f: () => void }> = [];

  constructor(w: WorldBuilder, private readonly g: GameAPI) {
    w.root.add(this.cenario.grupo, this.hospedes.grupo, this.gotas.malha, this.foco, ...this.gritos.map((q) => q.sprite)); this.gotas.malha.castShadow = false; this.dupla = new DuplaDoOfuro(g, w.root); this.missao = missaoDoOfuro(hoje()); this.foco.position.set(0, 1.4, 0); depuracaoDoOfuro.partida = this;
    w.onUpdate((dt) => { if (this.fase !== 'fora' && !depuracaoDoOfuro.parado) this.quadro(Math.min(0.05, dt) * ritmoDoAeroporto.vezes); });
  }
  private dia(): number { return Number(hoje().replace(/-/g, '')); }

  // ================================================================== do começo ao "chega por hoje"

  async jogar(): Promise<{ pontos: number; maior: number }> {
    const g = this.g; this.toque = matchMedia('(pointer: coarse)').matches; g.lockPlayer(true); document.body.classList.add('no-ofuro'); this.placar = new PlacarDoOfuro(() => this.rabada(), () => this.sair(), this.toque); this.dupla.montar(); g.focusCamera(this.foco); let pontos = 0, maior = 0; this.aprendeu = g.stat(PARTIDAS) ? 9 : 0;
    // (no dedo quem manda são os eventos de TOQUE, e não os de ponteiro: segurar parado para mirar é um toque longo, e o Safari
    // cancela o ponteiro no meio dele — ver `core/Input.ts`)
    const ouvidos: Array<[string, (e: never) => void]> = [['pointerdown', (e: PointerEvent) => this.mouse(e, 'desce')], ['pointermove', (e: PointerEvent) => this.mouse(e, 'anda')], ['pointerup', (e: PointerEvent) => this.mouse(e, 'sobe')], ['touchstart', (e: TouchEvent) => this.encostou(e)], ['touchmove', (e: TouchEvent) => this.arrastou(e)], ['touchend', (e: TouchEvent) => this.levantou(e)], ['touchcancel', (e: TouchEvent) => { if (this.oDedo(e)) this.dedo = null; }], ['pagehide', () => this.guardarATina()], ['visibilitychange', () => { if (document.hidden) this.guardarATina(); }]];
    for (const [q, f] of ouvidos) (q === 'visibilitychange' ? document : window).addEventListener(q, f as EventListener);
    let guardada = this.tinaGuardada();
    for (;;) {
      this.preparar(guardada); guardada = null; const foi = await new Promise<boolean>((pronto) => { this.terminou = pronto; }); pontos = Math.max(pontos, this.j.pontos); maior = Math.max(maior, this.j.maior);
      if (foi) break; const outra = await this.placar.fim(this.fecharAConta()); if (!outra) break; g.som('ploft');
    }
    for (const [q, f] of ouvidos) (q === 'visibilitychange' ? document : window).removeEventListener(q, f as EventListener);
    this.placar.fechar(); this.placar = null; document.body.classList.remove('no-ofuro'); this.mudar('fora'); this.dupla.soltar(); g.focusCamera(null); return { pontos, maior };
  }

  private preparar(guardada: TinaGuardada | null): void {
    const D = depuracaoDoOfuro, g = this.g, semente = D.semente || 1 + Math.floor(Math.random() * 1e6), de = guardada ? Ofuro.abrir(guardada.tina) : D.tina ? Ofuro.abrir(D.tina) : null; this.j = D.jogo = de ?? new Ofuro(semente); this.piloto = D.piloto ? new PilotoDoOfuro(this.j, JEITOS[D.piloto], semente) : null;
    this.recorde = de && guardada ? guardada.recorde : g.stat(RECORDE); this.pagas = de && guardada ? guardada.pagas : 0; this.jaFeita = g.stat(MISSAO_FEITA) === this.dia(); this.fezAMissao = false; this.conhecia = g.stat(CONHECE) - 1; this.batendo = false; this.indoEmbora = []; this.hospedes.limpar(); this.hospedes.naNuvem.some = false; this.depois.length = 0; this.sobra = 0; this.alvo = this.hospedes.naNuvem.x = 0; this.veloc = 0; this.dedo = null; this.dupla.aperto = 0; this.placar?.zerar(); this.mudar('jogando');
    if (!de) g.bump(PARTIDAS); this.placar?.aMissao(this.jaFeita ? null : this.missao.texto); this.some(() => this.placar?.aMissao(null), 5); if (guardada && de) { this.placar?.dizer('A tina ficou do jeito que vocês deixaram'); this.some(() => this.ensinar(), 3); } else this.ensinar(); this.quadro(0);
  }
  private mudar(f: Fase): void { this.fase = f; this.naFase = 0; depuracaoDoOfuro.fase = f; }
  /** as três coisas que se aprende jogando: soltar, juntar dois iguais, e a rabada */
  private ensinar(): void {
    const a = this.aprendeu; this.placar?.dizer(a < 3 ? (this.toque ? 'Arraste o dedo e solte' : 'Mova o mouse e clique') : a < 5 ? 'Dois iguais se abraçam e viram outro' : null);
  }
  private some(f: () => void, s: number): void { this.depois.push({ quando: this.t + s, f }); }

  // ================================================================== a tina guardada

  private tinaGuardada(): TinaGuardada | null { try { const d = JSON.parse(localStorage.getItem(ONDE_GUARDA()) ?? 'null') as TinaGuardada | null; return d && typeof d.tina === 'string' && Number.isFinite(d.pagas) && Number.isFinite(d.recorde) ? d : null; } catch { return null; } }
  private guardarATina(): void {
    if (this.fase !== 'jogando') return; try { if (this.j.acabou || this.j.soltos < 1) localStorage.removeItem(ONDE_GUARDA()); else localStorage.setItem(ONDE_GUARDA(), JSON.stringify({ tina: this.j.guardar(), pagas: this.pagas - (this.fezAMissao ? PREMIO_DA_MISSAO : 0), recorde: this.recorde, dia: this.dia() } satisfies TinaGuardada)); } catch { /* sem lugar para guardar: a partida só não continua depois */ }
  }
  private esquecerATina(): void { try { localStorage.removeItem(ONDE_GUARDA()); } catch { /* nada a fazer */ } }
  /** sair no meio: a tina fica guardada */
  sair(): void { if (this.fase !== 'jogando') return; this.guardarATina(); this.guardarORecorde(); this.mudar('conta'); const f = this.terminou; this.terminou = null; f?.(true); }

  // ================================================================== a conta

  /** PAGA NA HORA: cada ficha entra no save no instante em que é ganha; quem fecha o jogo no meio leva tudo o que já ganhou */
  private pagar(): void {
    const j = this.j, p = j.premio(this.recorde); if (!this.jaFeita && !this.fezAMissao && this.missao.quanto(j) >= this.missao.meta) { this.fezAMissao = true; this.g.bump(MISSAO_FEITA, this.dia() - this.g.stat(MISSAO_FEITA)); this.placar?.aMissao(this.missao.texto, true); this.g.som('acertou'); this.some(() => this.placar?.aMissao(null), 3); }
    const devidas = p.total + (this.fezAMissao ? PREMIO_DA_MISSAO : 0); if (devidas > this.pagas) { this.g.ganharFichas(devidas - this.pagas); this.pagas = devidas; this.guardarORecorde(); }
  }
  private guardarORecorde(): void { const g = this.g, j = this.j; if (j.pontos > g.stat(RECORDE)) g.bump(RECORDE, j.pontos - g.stat(RECORDE)); if (j.maior + 1 > g.stat(CONHECE)) g.bump(CONHECE, j.maior + 1 - g.stat(CONHECE)); }

  private fecharAConta(): ResultadoDoOfuro {
    const g = this.g, j = this.j; this.pagar(); this.guardarORecorde(); this.esquecerATina(); const p = j.premio(this.recorde), bateu = j.pontos > this.recorde, fichas: Array<{ quantas: number; porque: string }> = [];
    if (p.cabeca) fichas.push({ quantas: p.cabeca, porque: p.cabeca > 1 ? 'nas cabeças' : 'na cabeça' }); if (p.estreias) fichas.push({ quantas: p.estreias, porque: p.estreias > 1 ? 'hóspedes grandes' : 'Gatito chegou' }); if (p.ursos) fichas.push({ quantas: p.ursos, porque: 'ursos abraçados' }); if (p.recorde) fichas.push({ quantas: 1, porque: 'recorde' }); if (this.fezAMissao) fichas.push({ quantas: PREMIO_DA_MISSAO, porque: 'missão' }); if (!fichas.length) { g.ganharFichas(1); fichas.push({ quantas: 1, porque: 'pelo banho' }); }
    const agora = this.fezAMissao; if (agora) this.jaFeita = true; const falta = this.recorde - j.pontos, quanto = Math.min(this.missao.meta, this.missao.quanto(j)); g.som(bateu ? 'surpresa' : 'moedinhas');
    return { pontos: j.pontos, recorde: Math.max(this.recorde, j.pontos), bateu, maior: j.maior, estreou: j.maior > this.conhecia && j.maior > 3, fichas, naBolsa: g.roda().fichas, missao: { texto: this.missao.texto, feita: this.jaFeita, agora, quanto: this.jaFeita ? `${PREMIO_DA_MISSAO} fichas` : `${quanto} de ${this.missao.meta}` }, quase: !bateu && falta >= 0 && falta < Math.max(60, this.recorde * 0.12) ? `Faltaram ${falta + 1} pontos para o recorde` : '' };
  }

  // ================================================================== o dedo, o mouse e as teclas

  private noMundo(clientX: number): number { return (clientX / innerWidth - 0.5) * this.largura; }
  private vale(e: Event): boolean { return this.fase === 'jogando' && !this.piloto && e.target instanceof HTMLCanvasElement && !this.g.emDialogo(); }
  private mouse(e: PointerEvent, oQue: 'desce' | 'anda' | 'sobe'): void {
    if (e.pointerType === 'touch') return; if (oQue === 'sobe') { if (this.dedo !== -1) return; this.dedo = null; if (this.fase === 'jogando') this.soltar(this.alvo); return; }
    if (!this.vale(e) || (oQue === 'desce' && e.button > 0)) return; this.alvo = this.noMundo(e.clientX); this.veloc = 0; if (oQue === 'desce') this.dedo = -1;
  }
  private oDedo(e: TouchEvent): Touch | undefined { return this.dedo === null ? undefined : [...e.changedTouches].find((t) => t.identifier === this.dedo); }
  private encostou(e: TouchEvent): void { if (this.dedo !== null || !this.vale(e)) return; const t = e.changedTouches[0]; this.dedo = t.identifier; this.alvo = this.noMundo(t.clientX); }
  private arrastou(e: TouchEvent): void { const t = this.oDedo(e); if (t) this.alvo = this.noMundo(t.clientX); }
  private levantou(e: TouchEvent): void { const t = this.oDedo(e); if (!t) return; this.dedo = null; if (this.fase === 'jogando' && !this.piloto) { this.alvo = this.noMundo(t.clientX); this.soltar(this.alvo); } }
  private soltar(x: number): void { if (this.batendo) return; const N = this.hospedes.naNuvem; if (this.j.soltar(x)) { N.x = this.j.prende(x, this.j.hospedes[this.j.hospedes.length - 1].n); this.aprendeu++; if (this.aprendeu < 8) this.ensinar(); } }
  private teclas(dt: number): void {
    const g = this.g; if (g.emDialogo()) return; /* (o manche cru: chega com o jogador travado; com o dedo na tela quem manda é o dedo) */ const d = this.dedo === null ? g.olharLivre().x : 0; if (d) { this.veloc += (d * 4.6 - this.veloc) * (1 - Math.exp(-dt * 9)); this.alvo = this.j.prende(this.alvo + this.veloc * dt); } else this.veloc = 0;
    for (const t of ['Space', 'Enter', 'KeyE', 'ArrowDown', 'KeyS']) if (g.keyPressed(t, true)) { this.soltar(this.alvo); break; } if (g.keyPressed('KeyF', true)) this.rabada();
  }
  /** o Seu Toco vira, ergue o rabo, e a tina sacode quando ele bate */
  rabada(): void { if (this.fase !== 'jogando' || this.batendo || !this.j.rabadas || !this.j.hospedes.length) return; this.batendo = true; this.dupla.bater(() => { this.batendo = false; if (this.fase === 'jogando') this.j.rabada(); }); }

  // ================================================================== o quadro

  quadro(dt: number): void {
    const j = this.j, N = this.hospedes.naNuvem; this.t += dt; this.naFase += dt; this.sobra = Math.min(0.1, this.sobra + dt);
    if (this.fase === 'jogando') this.teclas(dt); while (this.sobra >= PASSO) { this.sobra -= PASSO; if (this.fase === 'jogando') this.piloto?.passo(PASSO); if (this.fase === 'jogando' || this.fase === 'transbordando' || this.fase === 'conta') j.passo(PASSO); this.ouvir(); }
    if (this.piloto) this.alvo = this.piloto.x;
    if (this.piloto) this.alvo = this.piloto.x;
    const antes = N.x, chega = 1 - j.espera / ESPERA; N.x += (j.prende(this.alvo) - N.x) * (1 - Math.exp(-dt * 26)); N.chega = limite((chega - 0.35) / 0.65, 0, 1); N.tomba += (limite((antes - N.x) * 6, -0.45, 0.45) - N.tomba) * (1 - Math.exp(-dt * 9));
    const cai = this.fase === 'jogando' && j.espera <= 0 && !this.batendo ? j.ondeCai(N.x) : null; this.hospedes.quadro(j, dt, cai && { x: N.x, y: cai.y, igual: cai.em?.n === j.naVez });
    const agua = j.f.agua; this.cenario.quadro(dt, (x) => agua.em(x), limite(agua.agito() * 0.7, 0, 1), j.aperto); this.dupla.aperto = this.fase === 'jogando' ? j.aperto : 0; this.dupla.nuvem = N.x; this.dupla.quadro(dt); this.gotas.update(dt); for (const q of this.gritos) q.update(dt); this.olhar(dt);
    if (this.fase === 'jogando') { this.pagar(); this.contar(dt); } else if (this.fase === 'transbordando') this.todosPraFora();
    for (let i = this.depois.length - 1; i >= 0; i--) if (this.t >= this.depois[i].quando) { const f = this.depois[i].f; this.depois.splice(i, 1); f(); }
  }
  private contar(dt: number): void {
    const j = this.j, falta = this.recorde - j.pontos; this.placar?.mostrar(dt, { pontos: j.pontos, fichas: this.pagas, proximo: j.proximo, temFicha: j.proximoTemFicha, rabadas: j.rabadas - (this.batendo ? 1 : 0), conhece: Math.max(4, this.conhecia, j.maior), naVez: j.naVez });
    this.placar?.alvo(!this.recorde ? 'pontos' : falta < 0 ? 'recorde novo!' : falta < Math.max(60, this.recorde * 0.15) ? `faltam ${falta + 1} pro recorde` : `recorde: ${this.recorde.toLocaleString('pt-BR')}`);
  }

  /** a câmera de frente, de lente comprida: a tina inteira cabe sempre, com lugar para o placar em cima */
  private olhar(dt: number): void {
    const a = innerWidth / innerHeight, emPe = a < 0.8, alto = emPe ? Math.max(5.15 / a, 9.2) : 7.95, topo = emPe ? NUVEM + 0.72 + (132 / innerHeight) * alto : 7.1, meio = topo - alto / 2, D = 30, fov = THREE.MathUtils.radToDeg(2 * Math.atan(alto / 2 / D)); this.largura = alto * a; this.treme = Math.max(0, this.treme - dt * 2.2); const tr = this.treme * this.treme * 0.12;
    this.mira.set(Math.sin(this.t * 47) * tr, meio + Math.sin(this.t * 39) * tr * 0.7, 0); this.olho.set(this.mira.x, this.mira.y + 2.5, D); this.g.setCameraOmbro(this.olho, this.mira, fov); this.g.nevoaAte(D + 60, D + 200);
  }

  // ================================================================== o que aconteceu

  private gritar(texto: string, x: number, y: number, s = 1.1, tamanho = 1.6): void { const q = this.gritos[this.vezDoGrito++ % this.gritos.length]; q.tamanho = tamanho; const m = Math.max(0.2, Math.min(1.35, this.largura / 2 - tamanho * 0.62)); q.sprite.position.set(limite(x, -m, m), limite(y, 0.6, 5.0), VIDRO + 1); const o = this.gritos.find((k) => k !== q)!; if (o.sprite.visible && Math.abs(o.sprite.position.y - q.sprite.position.y) < 0.8 && Math.abs(o.sprite.position.x - q.sprite.position.x) < 2.2) q.sprite.position.y = o.sprite.position.y > 1.6 ? o.sprite.position.y - 0.95 : o.sprite.position.y + 0.95; q.sprite.userData.altura = q.sprite.position.y; q.gritar(texto, s); }
  private respinga(x: number, y: number, quantas: number, forca: number, cor: number = P.ofuroEspuma): void { for (let i = 0; i < quantas; i++) { const a = (Math.random() - 0.5) * 2.4; this.gotas.emitir({ x: x + (Math.random() - 0.5) * 0.3 * forca, y, z: 0.5 + Math.random() * 0.5, vx: Math.sin(a) * forca * 1.5, vy: Math.cos(a) * (1.4 + Math.random() * 1.8) * forca, vz: Math.random() * 0.4, gravidade: 9, vida: 0.5 + Math.random() * 0.4, tamanho: 0.03 + Math.random() * 0.035, cor }); } }
  private ouvir(): void { for (const a of this.j.avisos.splice(0)) this.acontece(a); }

  private acontece(a: AvisoDoOfuro): void {
    const g = this.g, j = this.j, H = this.hospedes, agua = j.f.agua;
    switch (a.tipo) {
      case 'soltou': g.som('sopro'); break;
      case 'agua': { const f = limite(0.45 + a.forca * 0.16, 0.5, 1.7), y = agua.em(a.b.x); g.som('caiNoOfuro', a.b.n); this.respinga(a.b.x, y, 8 + a.b.n * 3, f); H.marola(a.b.x, y, 0.3 + a.b.r); break; }
      case 'bateu': if (this.t - this.falou > 0.09) { this.falou = this.t; g.som('encostaNoOfuro', a.b.n); } break;
      case 'abraco': {
        const k = a.n / MAIOR; H.abraca(a.de[0], a.de[1], a.b, a.x, a.y); H.coracao(a.x, a.y + 0.1, 4 + Math.round(k * 8), 0.75 + k * 0.7); H.ri(j, a.x, a.y, 0.5 + k); g.som('abracoNoOfuro', a.n + 100 * Math.min(6, a.seguidos)); this.dupla.pular(0.35 + Math.min(0.65, k * 0.6 + a.seguidos * 0.1)); this.aprendeu = Math.max(this.aprendeu, 5); if (this.aprendeu < 8) this.ensinar();
        const y = agua.em(a.x); if (a.y > y - 1) this.respinga(a.x, y, 5 + a.n * 2, 0.5 + k * 0.7); agua.tranco(a.x, 0.3 + k * 0.5, 0.8 + k * 1.6); if (a.n >= 6) this.treme = Math.max(this.treme, 0.35 + k * 0.4); this.placar?.bateNosPontos();
        const voz = a.b ? VOZ[HOSPEDES[a.n]] : undefined; if (voz && (a.n > 3 || Math.random() < 0.4)) this.some(() => g.som(voz), 0.16);
        if (!a.b) { this.gritar('ABRAÇO DE URSO!', a.x, a.y + 0.5, 2.2, 2.6); this.respinga(a.x, y, 60, 1.7); H.coracao(a.x, a.y, 24, 1.6); this.treme = 1; this.dupla.comemorar(3); g.som('surpresa'); } else if (a.seguidos > 1) this.gritar(SEGUIDOS[Math.min(5, a.seguidos)], a.x, a.y + 0.35, 1, 1.3 + a.seguidos * 0.12);
        if (a.ficha) { this.gritar('FICHA!', a.x, a.y + 0.9, 1.3, 1.7); g.som('fichaDaSubida'); H.coracao(a.x, a.y + 0.3, 9, 0.8, [P.ofuroSol, P.hinokiClaro]); } break;
      }
      case 'estreia': if (a.n < 4) break; this.gritar(`${NOMES[HOSPEDES[a.n]].toLocaleUpperCase('pt-BR')}!`, 0, 4.4, 1.7, 2 + a.n * 0.06); this.dupla.comemorar(1 + a.n * 0.12); this.guardarORecorde(); if (a.n > 5) g.som('surpresa'); if (HOSPEDES[a.n] === 'pibble' && a.n > this.conhecia) this.some(() => g.som('washMyBelly'), 0.5); break;
      case 'rabada': g.som('rabadaNoOfuro'); this.treme = 1; for (let i = 0; i < 7; i++) { const x = -1.8 + i * 0.6; this.respinga(x, agua.em(x), 7, 1.3); } this.gritar('SPLASH!', a.lado * 0.8, 4.2, 1, 1.9); for (const b of j.hospedes) H.sente(b.id, 'susto', 0.55); break;
      case 'ganhouRabada': g.som('raboNoBarro'); this.dupla.toco.tarefa = 'feliz'; this.placar?.dizer(this.toque ? 'O Seu Toco ganhou fôlego: tem rabada!' : 'O Seu Toco ganhou fôlego: tem rabada (F)!'); this.some(() => this.ensinar(), 2.6); break;
      case 'quaseFora': g.som('quaseTransborda'); if (j.rabadas && this.g.stat('ofuro.usouRabada') < 2) { this.placar?.dizer(this.toque ? 'Tá transbordando! Use a rabada' : 'Tá transbordando! F: rabada'); this.some(() => this.ensinar(), 2.6); } break;
      case 'transbordou': this.transbordar(); break;
    }
    if (a.tipo === 'rabada') g.bump('ofuro.usouRabada');
  }

  /** a água passa da borda, e todo mundo pula para fora, um por um, rindo */
  private transbordar(): void {
    this.mudar('transbordando'); this.pagar(); this.guardarORecorde(); this.esquecerATina(); this.g.som('transbordou'); this.treme = 0.9; this.hospedes.naNuvem.some = true; this.placar?.dizer(null); this.placar?.aMissao(null); this.gritar('TRANSBORDOU!', 0, 4.7, 1.9, 2.7); this.dupla.comemorar(2.4); const j = this.j; j.f.agua.tranco(0, 1.4, 7); for (let i = 0; i < 9; i++) this.respinga(-1.9 + i * 0.47, TINA.alto, 11, 1.4);
    this.indoEmbora = [...j.hospedes].sort((a, b) => b.y - a.y).map((b) => b.id);
  }
  private todosPraFora(): void {
    const j = this.j, fila = this.indoEmbora, cada = limite(1.7 / Math.max(1, fila.length + j.hospedes.length), 0.035, 0.16); if (this.naFase > 0.75 && fila.length) { while (fila.length && this.naFase - 0.75 > (this.quantosEram - fila.length) * cada) { const id = fila.shift()!, b = j.hospedes.find((q) => q.id === id); if (b) { this.hospedes.sai(b); j.f.tirar(b); this.g.som('caiNoOfuro', b.n); this.respinga(b.x, j.f.agua.em(b.x), 5, 0.8); } } } else if (this.naFase <= 0.75) this.quantosEram = fila.length;
    if (!fila.length && this.naFase > 1.5) { this.mudar('conta'); const f = this.terminou; this.terminou = null; f?.(false); }
  }
  private quantosEram = 0;
}
