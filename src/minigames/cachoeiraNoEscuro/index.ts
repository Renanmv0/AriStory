/**
 * ================================================= A CACHOEIRA NO ESCURO: as regras (sem three)
 *
 * A Cachoeira Acima do avesso (`docs/O-AVESSO.md`, §11). A água SOBE e os dois descem. Está escuro, e quem sabe o caminho é O OUTRO: ele
 * vai na frente, e cada pedra em que ele pisa acende e vai se apagando. Quem joga segue as pegadas de luz. De cá o parceiro é a rede;
 * de lá é o guia. Ele para, espera, chama, e quando a trilha se apaga ele volta para acender de novo.
 *
 * Não há pressa atrás de ninguém. O que se gasta é a LUZ do chaveiro: ela míngua devagar enquanto se anda no escuro, e volta a cada
 * pedra acesa em que se pisa (mais quanto mais quente a pegada), a cada vaga-lume e a cada descanso. No descanso ela não gasta. Pisar
 * onde não há pedra é cair na água que sobe: ela devolve os dois ao último descanso. Acabou a luz, dá soninho: os dois dormem, e uma
 * bolha os leva de volta para cima. Ninguém se machuca, e o que se juntou fica.
 *
 * `scripts/noEscuro.mjs` desce milhares de vezes sem navegador e mede.
 */
import { sorteio } from '../cachoeira/fileiras';
import { ANDAR, BOLHA_DESCE, COLUNAS, Cavador, PASSO, fundura, xDaColuna, xDaPedra, type CoisaNoEscuro, type Linha, type Pedra } from './trilha';

export * from './trilha';
export type Direcao = 'cima' | 'baixo' | 'esquerda' | 'direita';
/** onde alguém pisa: na pedra, ou (`pedra` nula) no patamar, no `x` dado */
export interface Apoio { d: number; pedra: Pedra | null; x: number }
export type Estado = 'pe' | 'pulo' | 'agua' | 'boing' | 'bolha' | 'sono';
export interface Pessoa { em: Apoio; de: { d: number; x: number }; k: number; dura: number; alto: number; estado: Estado; t: number; olha: Direcao; /** a cabeçada na beira */ bate: number }
export type AvisoDoEscuro =
  | { tipo: 'pulo' | 'pousou'; quem: 'eu' | 'par'; em: Apoio; quente: number }
  | { tipo: 'bateu'; d: number; x: number }
  | { tipo: 'pegou'; coisa: CoisaNoEscuro; pedra: Pedra }
  | { tipo: 'riu' | 'agua' | 'devolveu' | 'chama' | 'voltou' | 'bonito'; d: number; x: number }
  | { tipo: 'bolha' | 'andar'; d: number; andar: number }
  | { tipo: 'patamar' | 'metros' | 'recorde'; d: number }
  | { tipo: 'pouca' | 'acabou' };

export const PULO = { dura: 0.19, alto: 0.6 } as const;
/** a água que sobe: o mergulho, e a carona até o descanso */
export const AGUA = { mergulho: 0.35, leva: 1.05 } as const;
export const DURA_A_BOLHA = 3.6;
/** a luz do chaveiro */
export const LUZ = { gasta: 0.027, gastaMais: 0.03, pegada: 0.019, lume: 0.18, descanso: 0.22, menos: 0.1, molhou: 0.2, pouca: 0.28 } as const;
const PERTO = 0.72;
const limite = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export interface ContasDoEscuro { lumes: number; koisinhas: number; risadas: number; molhadas: number; caronas: number; andares: number; seco: number; quentes: number }

export class NoEscuro {
  readonly cava: Cavador;
  t = 0; readonly eu: Pessoa; readonly par: Pessoa;
  luz = 1; maior = 0; koisinhas = 0; comecou = false; acabou = false;
  /** em que passo da trilha cada um está */
  noPasso = 0; dele = 0;
  /** o guia: indo na frente, ou voltando para acender de novo */
  indo: 'vai' | 'volta' = 'vai';
  /** esperando quem joga, e há quanto tempo */
  espera = 0;
  bolha: { de: number; para: number; t: number } | null = null;
  readonly avisos: AvisoDoEscuro[] = [];
  readonly contas: ContasDoEscuro = { lumes: 0, koisinhas: 0, risadas: 0, molhadas: 0, caronas: 0, andares: 0, seco: 0, quentes: 0 };
  private readonly sorte: () => number; private pedido: Direcao | null = null; private descanso = 0; private ultimoPatamar = 1; private desdeSeco = 0; private chamou = 0; private avisouPouca = false; private readonly acesas = new Set<Pedra>(); private readonly descansados = new Set<number>([0, 1]); private caiu = { d: 0, x: 0 };

  constructor(semente: number, readonly recorde = 0) {
    this.cava = new Cavador(semente); this.cava.em(26); this.sorte = sorteio(semente * 7 + 1);
    const pessoa = (d: number, c: number): Pessoa => ({ em: { d, pedra: null, x: xDaColuna(c) }, de: { d, x: xDaColuna(c) }, k: 1, dura: PULO.dura, alto: 0, estado: 'pe', t: 0, olha: 'baixo', bate: 0 }); this.eu = pessoa(0, 3); this.par = pessoa(0, 4);
  }

  // ------------------------------------------------------------------ perguntas
  x(em: Apoio, t = this.t): number { return em.pedra ? xDaPedra(em.pedra, t) : em.x; }
  lugar(p: Pessoa, alvo = { x: 0, d: 0, y: 0 }): { x: number; d: number; y: number } {
    const x = this.x(p.em); if (p.estado === 'bolha' && this.bolha) { const b = this.bolha, k = limite(b.t / DURA_A_BOLHA, 0, 1), s = k * k * (3 - 2 * k); alvo.x = p.de.x + (x - p.de.x) * s; alvo.d = b.de + (b.para - b.de) * s; alvo.y = Math.sin(k * Math.PI) * 1.9; return alvo; }
    if (p.estado === 'pe' || p.estado === 'sono') { alvo.x = x; alvo.d = p.em.d; alvo.y = 0; return alvo; }
    const k = limite(p.k, 0, 1), s = p.estado === 'agua' ? k * k * (3 - 2 * k) : k; alvo.x = p.de.x + (x - p.de.x) * s; alvo.d = p.de.d + (p.em.d - p.de.d) * s; alvo.y = p.estado === 'agua' ? 0 : p.alto * 4 * k * (1 - k); return alvo;
  }
  get metros(): number { return this.maior; }
  get andar(): number { return Math.floor(this.maior / ANDAR); }
  /** até onde a luz da cintura alcança, em metros: cheia, mostra as pedras em volta; no fim, só a dos pés */
  get alcance(): number { return 0.85 + 1.25 * limite(this.luz * 1.35, 0, 1); }
  /** quantas pedras o guia anda na frente */
  adiante(d: number): number { return 3 + Math.round(fundura(d) * 3); }
  /** em quantos segundos a pegada dele se apaga */
  apaga(d: number): number { return 7.5 - fundura(d) * 3.3; }
  /** a pedra debaixo de `x`, naquela fileira e naquele instante */
  achar(d: number, x: number, t = this.t, menos: Pedra | null = null): Pedra | null { let m: Pedra | null = null, q = PERTO; for (const p of this.cava.em(d).pedras) { const e = Math.abs(xDaPedra(p, t) - x); if (p !== menos && e < q) { q = e; m = p; } } return m; }
  /** onde cai um pulo dado de `em`: a regra que a partida, o guia e os robôs dividem (`molha`: não há nada lá) */
  alvoDoPulo(em: Apoio, q: Direcao, t = this.t): { em: Apoio; bate: boolean; molha: boolean } {
    const x = this.x(em, t), lado = q === 'direita' ? 1 : q === 'esquerda' ? -1 : 0, d = q === 'baixo' ? em.d + 1 : q === 'cima' ? em.d - 1 : em.d, borda = xDaColuna(COLUNAS - 1) + 0.3, X = x + lado * PASSO; if (d < 0 || Math.abs(X) > borda) return { em, bate: true, molha: false };
    const L = this.cava.em(d); if (L.patamar) { const c = Math.round(X / PASSO + (COLUNAS - 1) / 2); return { em: { d, pedra: null, x: xDaColuna(limite(c, 0, COLUNAS - 1)) }, bate: false, molha: false }; }
    const p = this.achar(d, X, t + PULO.dura, lado ? em.pedra : null); return p ? { em: { d, pedra: p, x: 0 }, bate: false, molha: false } : { em: { d, pedra: null, x: limite(X, -borda, borda) }, bate: false, molha: true };
  }

  // ------------------------------------------------------------------ o quadro
  pedir(q: Direcao): void { if (!this.acabou) this.pedido = q; }
  passo(dt: number): void { for (let resta = Math.min(dt, 0.1); resta > 1e-6; resta -= 1 / 60) this.quadro(Math.min(resta, 1 / 60)); }
  private quadro(dt: number): void {
    this.t += dt; this.eu.t += dt; this.par.t += dt; this.eu.bate = Math.max(0, this.eu.bate - dt); this.cava.em(Math.max(this.maior, this.eu.em.d) + 26);
    for (const p of this.acesas) { p.luz -= dt / p.dura; p.riu = Math.max(0, p.riu - dt); if (p.luz <= 0) { p.luz = 0; if (p.riu <= 0) this.acesas.delete(p); } }
    if (this.acabou) return; if (this.bolha) { this.naBolha(dt); return; }
    this.euAndo(dt); if (this.acabou || this.bolha) return; this.eleGuia(dt); this.gastar(dt);
  }

  // ------------------------------------------------------------------ quem joga
  private euAndo(dt: number): void {
    const eu = this.eu;
    if (eu.estado === 'agua') { const t = eu.t; if (t < AGUA.mergulho) { eu.k = 0; return; } eu.k = (t - AGUA.mergulho) / AGUA.leva; if (eu.k >= 1) { this.parar(eu); this.avisos.push({ tipo: 'devolveu', d: eu.em.d, x: eu.em.x }); } return; }
    if (eu.estado === 'pulo' || eu.estado === 'boing') { eu.k += dt / eu.dura; if (eu.k < 1) return; this.pousei(); }
    if (eu.estado !== 'pe' || this.bolha) return; if (this.pedido) { const q = this.pedido; this.pedido = null; this.pular(q); }
  }
  private parar(p: Pessoa): void { p.estado = 'pe'; p.k = 1; p.t = 0; }
  private saltar(p: Pessoa, em: Apoio, dura: number = PULO.dura, alto: number = PULO.alto, estado: Estado = 'pulo'): void { const l = this.lugar(p), x = this.x(em); p.olha = em.d > l.d + 0.5 ? 'baixo' : em.d < l.d - 0.5 ? 'cima' : x > l.x ? 'direita' : 'esquerda'; p.de = { d: l.d, x: l.x }; p.em = em; p.k = 0; p.dura = dura; p.alto = alto; p.estado = estado; p.t = 0; }
  private pular(q: Direcao): void {
    const eu = this.eu, a = this.alvoDoPulo(eu.em, q); this.comecou = true; if (a.bate) { eu.olha = q; eu.bate = 0.16; this.avisos.push({ tipo: 'bateu', d: eu.em.d, x: this.x(eu.em) }); return; }
    this.saltar(eu, a.em); eu.olha = q; this.avisos.push({ tipo: 'pulo', quem: 'eu', em: a.em, quente: 0 });
  }
  private pousei(): void {
    const eu = this.eu, L = this.cava.em(eu.em.d), p = eu.em.pedra; if (!L.patamar && !p) { this.cair(); return; }
    this.parar(eu); this.altura(eu.em.d); if (L.patamar) { this.noPatamar(L); return; }
    if (p!.tipo === 'falsa') { this.rir(p!); return; }
    const quente = p!.dele ? p!.luz : 0; if (quente > 0.02) { this.luz = Math.min(1, this.luz + LUZ.pegada * (0.45 + quente)); if (quente > 0.6) this.contas.quentes++; } this.avisos.push({ tipo: 'pousou', quem: 'eu', em: eu.em, quente });
    if (p!.tipo === 'anda') this.contas.caronas++; if (p!.coisa) this.pegar(p!); if (p!.luz < 0.4) this.acender(p!, 2.6, false, 0.4); this.ondeNaTrilha();
  }
  private pegar(p: Pedra): void { const coisa = p.coisa!; p.coisa = null; if (coisa === 'koisinha') { this.koisinhas++; this.contas.koisinhas++; } else { this.contas.lumes++; this.luz = Math.min(1, this.luz + LUZ.lume); } this.avisos.push({ tipo: 'pegou', coisa, pedra: p }); }
  /** em que passo da trilha quem joga está (fora dela, fica valendo o último) */
  private ondeNaTrilha(): void { const e = this.eu.em, T = this.cava.trilha; for (let i = Math.max(0, this.noPasso - 14); i < Math.min(T.length, this.noPasso + 16); i++) { const q = T[i]; if (q.d === e.d && (e.pedra ? q.pedra === e.pedra : !q.pedra)) { this.noPasso = i; return; } } }
  private altura(d: number): void { if (d <= this.maior) return; for (let q = this.maior + 1; q <= d; q++) { if (MARCOS.includes(q)) this.avisos.push({ tipo: 'metros', d: q }); if (this.recorde > 4 && q === this.recorde + 1) this.avisos.push({ tipo: 'recorde', d: q }); } this.maior = d; this.contas.seco = Math.max(this.contas.seco, d - this.desdeSeco); }
  private noPatamar(L: Linha): void {
    const novo = !this.descansados.has(L.d); this.ultimoPatamar = L.d; this.ondeNaTrilha(); this.avisos.push({ tipo: 'pousou', quem: 'eu', em: this.eu.em, quente: 1 });
    if (novo) { this.descansados.add(L.d); this.luz = Math.min(1, this.luz + LUZ.descanso - LUZ.menos * fundura(L.d)); this.avisos.push({ tipo: 'patamar', d: L.d }); if (L.bolha) this.entrarNaBolha(L.d); }
  }
  /** a pedra era um cogumelinho: ele ri e joga para cima, de volta */
  private rir(p: Pedra): void {
    const eu = this.eu; p.riu = 1.6; this.acesas.add(p); this.contas.risadas++; this.avisos.push({ tipo: 'riu', d: p.d, x: xDaPedra(p, this.t) }); const volta = this.firmeAcima(p.d, this.x(eu.em)); this.saltar(eu, volta, 0.62, 1.9, 'boing'); eu.olha = 'baixo'; this.pedido = null;
  }
  /** a última pedra da trilha acima de `d` (ou o patamar) */
  private firmeAcima(d: number, x: number): Apoio { const T = this.cava.trilha; for (let i = Math.min(T.length - 1, this.noPasso + 6); i >= 0; i--) { const q = T[i]; if (q.d < d && q.pedra?.tipo !== 'anda') return q.pedra ? { d: q.d, pedra: q.pedra, x: 0 } : { d: q.d, pedra: null, x: xDaColuna(q.c) }; } return { d: 0, pedra: null, x }; }
  private cair(): void {
    const eu = this.eu, x = this.x(eu.em), d = eu.em.d; this.caiu = { d, x }; this.contas.molhadas++; this.luz -= LUZ.molhou; this.avisos.push({ tipo: 'agua', d, x }); this.pedido = null; const p = this.ultimoPatamar, c = this.cava.trilha.find((q) => q.d === p)!.c; this.desdeSeco = this.maior;
    eu.de = { d, x }; eu.em = { d: p, pedra: null, x: xDaColuna(c) }; eu.k = 0; eu.estado = 'agua'; eu.t = 0; eu.olha = 'baixo'; this.noPasso = this.cava.trilha.findIndex((q) => q.d === p);
    // o guia larga tudo e vai esperar lá em cima
    this.dele = this.noPasso; this.indo = 'vai'; this.saltar(this.par, { d: p, pedra: null, x: xDaColuna(c < 3 ? c + 1 : c - 1) }, AGUA.mergulho + AGUA.leva * 0.8, 2.2); this.descanso = 0.9; this.avisos.push({ tipo: 'voltou', d: p, x: 0 });
  }

  // ------------------------------------------------------------------ o guia
  private acender(p: Pedra, dura: number, dele: boolean, luz = 1): void { p.luz = luz; p.dura = dura; p.dele = dele; this.acesas.add(p); }
  /** a trilha entre os dois já se apagou em algum ponto? */
  private apagou(): boolean { const T = this.cava.trilha; for (let i = this.noPasso + 1; i < Math.min(this.dele, this.noPasso + 4); i++) { const p = T[i].pedra; if (p && p.luz < 0.1) return true; } return false; }
  private eleGuia(dt: number): void {
    const par = this.par, T = this.cava.trilha; if (par.estado === 'pulo') {
      par.k += dt / par.dura; if (par.k < 1) return; this.parar(par); const p = par.em.pedra; if (p) this.acender(p, this.apaga(p.d), true); this.avisos.push({ tipo: 'pousou', quem: 'par', em: par.em, quente: 1 }); const q = T[this.dele]; if (q.bonito && !T[this.dele - 1].bonito && this.indo === 'vai') this.avisos.push({ tipo: 'bonito', d: q.d, x: this.x(par.em) }); return;
    }
    const aqui = T[this.dele], colado = this.noPasso >= this.dele; this.descanso -= dt; if (this.eu.estado === 'agua' || this.eu.estado === 'boing') return;
    if (this.indo === 'volta') { if (this.dele <= this.noPasso + 1) { this.indo = 'vai'; this.descanso = 0.12; } else if (this.descanso <= 0) this.ir(this.dele - 1, 0.1); return; }
    if (this.apagou() && this.dele > this.noPasso + 1) { this.indo = 'volta'; this.descanso = 0.1; this.avisos.push({ tipo: 'voltou', d: aqui.d, x: this.x(par.em) }); return; }
    if (this.dele < this.noPasso) { this.ir(this.noPasso + 1, 0.1); return; }
    if (!this.comecou && this.dele >= 1) { this.espera += dt; return; }
    if (this.dele - this.noPasso >= this.adiante(aqui.d)) { this.espera += dt; if (this.espera > 1.6 && this.t - this.chamou > 3.2) { this.chamou = this.t; this.avisos.push({ tipo: 'chama', d: aqui.d, x: this.x(par.em) }); } return; }
    this.espera = 0; if (this.descanso > 0 && !colado) return; if (this.cava.em(aqui.d).bolha) return;
    this.ir(this.dele + 1, 0.2 - fundura(aqui.d) * 0.07);
  }
  /** o pulo do guia para o passo `i`; na pedra que anda ele espera ela chegar */
  private ir(i: number, depois: number): void {
    const T = this.cava.trilha, q = T[i], de = T[this.dele], t = this.t + PULO.dura; if (!q) return; /* (no patamar ele sai de onde a trilha sai, e não de onde parou) */ const x = de.pedra ? this.x(this.par.em) : xDaColuna(de.c); let em: Apoio;
    if (q.pedra) { const X = xDaPedra(q.pedra, t); if (Math.abs(i - this.dele) === 1 && Math.abs(X - x) > (q.d === de.d ? PASSO + 0.4 : 0.6)) return; em = { d: q.d, pedra: q.pedra, x: 0 }; } else { const c = xDaColuna(q.c); if (de.pedra?.tipo === 'anda' && Math.abs(c - x) > 0.7) return; em = { d: q.d, pedra: null, x: c }; }
    this.dele = i; this.saltar(this.par, em, PULO.dura + 0.03); this.descanso = depois; this.avisos.push({ tipo: 'pulo', quem: 'par', em, quente: 1 });
  }

  // ------------------------------------------------------------------ a bolha entre um andar e o outro
  private entrarNaBolha(d: number): void {
    const eu = this.eu, par = this.par, para = d + BOLHA_DESCE, T = this.cava.trilha, i = T.findIndex((q) => q.d === para), c = T[i].c; this.bolha = { de: d, para, t: 0 }; for (const p of [eu, par]) { const l = this.lugar(p); p.de = { d, x: l.x }; p.estado = 'bolha'; p.t = 0; } eu.em = { d: para, pedra: null, x: xDaColuna(c) }; par.em = { d: para, pedra: null, x: xDaColuna(c < 3 ? c + 1 : c - 1) };
    this.noPasso = this.dele = i; this.indo = 'vai'; this.pedido = null; this.contas.andares++; this.avisos.push({ tipo: 'bolha', d, andar: d / ANDAR });
  }
  private naBolha(dt: number): void {
    const b = this.bolha!; b.t += dt; this.altura(Math.floor(this.lugar(this.eu).d + 0.001)); if (b.t < DURA_A_BOLHA) return; this.bolha = null; for (const p of [this.eu, this.par]) { this.parar(p); p.olha = 'baixo'; } this.ultimoPatamar = b.para; for (let q = b.de; q <= b.para; q++) this.descansados.add(q); this.luz = Math.min(1, this.luz + 0.3); this.descanso = 0.3; this.avisos.push({ tipo: 'andar', d: b.para, andar: b.de / ANDAR });
  }

  // ------------------------------------------------------------------ a luz
  private gastar(dt: number): void {
    const L = this.cava.em(this.eu.em.d); if (this.comecou && !L.patamar && this.eu.estado !== 'agua') this.luz -= dt * (LUZ.gasta + LUZ.gastaMais * (fundura(this.eu.em.d) + Math.max(0, (this.eu.em.d - 90) / 90))); if (this.luz > LUZ.pouca + 0.1) this.avisouPouca = false; else if (this.luz < LUZ.pouca && !this.avisouPouca) { this.avisouPouca = true; this.avisos.push({ tipo: 'pouca' }); }
    // (o sono só vem em pé: ninguém dorme no meio do pulo nem dentro d'água)
    if (this.luz <= 0) { this.luz = 0; if (this.eu.estado === 'pe') { this.acabou = true; this.eu.estado = this.par.estado = 'sono'; this.eu.t = this.par.t = 0; this.avisos.push({ tipo: 'acabou' }); } }
  }
  /** (só o teste e as fotos) começa no primeiro descanso a partir de `d` */
  comecarEm(d: number): void {
    this.cava.em(d + 30); const T = this.cava.trilha, i = T.findIndex((q) => q.d >= d && !q.pedra && !this.cava.em(q.d).bolha), q = T[i]; this.eu.em = { d: q.d, pedra: null, x: xDaColuna(q.c) }; this.par.em = { d: q.d, pedra: null, x: xDaColuna(q.c < 3 ? q.c + 1 : q.c - 1) }; this.noPasso = this.dele = i; this.maior = this.ultimoPatamar = this.desdeSeco = q.d; this.descansados.add(q.d);
  }
  premio(): { caminho: number; fundura: number; recorde: number; consolo: number; total: number } {
    const f = MARCOS.filter((m) => this.maior >= m).length, recorde = this.maior > this.recorde && this.maior >= 12 ? 1 : 0, soma = this.koisinhas + f + recorde, consolo = soma === 0 && this.t > 18 ? 1 : 0; return { caminho: this.koisinhas, fundura: f, recorde, consolo, total: soma + consolo };
  }
  /** (quem desenha) onde a água pegou quem caiu */
  get ondeCaiu(): { d: number; x: number } { return this.caiu; }
  /** (não usado pela regra: um número à toa para o jeito do guia) */
  capricho(): number { return this.sorte(); }
}
/** as funduras que valem uma koisinha cada */
export const MARCOS: readonly number[] = [20, 40, 70, 100, 140, 190, 250];

// ------------------------------------------------------------------ a missão do dia
export interface MissaoDoEscuro { id: string; texto: string; nao: string; meta: number; quanto: (j: NoEscuro) => number }
const MISSOES: readonly MissaoDoEscuro[] = [
  { id: 'fundo', texto: 'Descer 50 metros', nao: 'Não descer 50 metros', meta: 50, quanto: (j) => j.metros }, { id: 'lumes', texto: 'Pegar 4 vaga-lumes', nao: 'Não pegar 4 vaga-lumes', meta: 4, quanto: (j) => j.contas.lumes },
  { id: 'seco', texto: 'Descer 25 metros sem se molhar', nao: 'Não descer 25 metros secos', meta: 25, quanto: (j) => j.contas.seco }, { id: 'rir', texto: 'Pisar em 3 pedras que riem', nao: 'Não pisar nas pedras que riem (3)', meta: 3, quanto: (j) => j.contas.risadas },
  { id: 'carona', texto: 'Pegar carona em 5 pedras que andam', nao: 'Não pegar carona em 5 pedras que andam', meta: 5, quanto: (j) => j.contas.caronas }, { id: 'andar', texto: 'Trocar de andar na bolha', nao: 'Não entrar na bolha', meta: 1, quanto: (j) => j.contas.andares },
  { id: 'quentes', texto: 'Pisar em 15 pegadas bem acesas', nao: 'Não pisar em 15 pegadas bem acesas', meta: 15, quanto: (j) => j.contas.quentes },
];
export const PREMIO_DO_ESCURO = 2;
export function missaoDoEscuro(dia: string): MissaoDoEscuro { let h = 91; for (const c of dia) h = (h * 33 + c.charCodeAt(0)) >>> 0; return MISSOES[Math.floor(sorteio(h)() * MISSOES.length)]; }
