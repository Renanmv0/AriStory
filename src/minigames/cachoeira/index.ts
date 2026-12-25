/**
 * ================================================= CACHOEIRA ACIMA: as regras (sem three)
 *
 * A dupla sobe uma escada de quedas pulando de degrau em degrau: um toque, um pulo. Atrás vem a espuma, que nunca para.
 * Quem joga é um; o outro vem atrás pelo mesmo caminho, e é a REDE: caiu na água, ele joga a boia (uma vez; o coração e o
 * abraço devolvem). Mas ele também pode ficar PENDURADO (um tronco podre aguenta um, e não dois): dá para voltar e puxar, e
 * o abraço para o tempo e empurra a espuma; ou seguir sem rede, e ele volta mais adiante com outra boia. Ninguém se
 * machuca: quem cai desce de escorregador.
 *
 * O que muda de uma subida para a outra: as fileiras (`fileiras.ts`, por semente), a lontra que desce assobiando, o
 * cogumelo que joga para cima, o sapo no ombro que pesca os prêmios com a língua, as escamas que chamam a CARPA DOURADA, e o
 * portão dos 50 m, onde a carpa vira dragão (a lenda do Longmen).
 *
 * `scripts/cachoeira.mjs` sobe milhares de vezes sem navegador e mede: nunca há beco, quem presta atenção sobe mais, e a
 * partida dura o que uma partida deve durar.
 */
import { BEIRA, COLUNAS, COMECINHO, FILA_DOS_PATOS, Gerador, PASSO, PORTAO_A_CADA, SALTO_DO_COGUMELO, VOLTA_DOS_PATOS, aperto, colunaDe, faltaParaMergulhar, firme, sorteio, xDaColuna, xDaPlataforma, type Coisa, type Fileira, type Plataforma, type TipoDeCoisa } from './fileiras';

export * from './fileiras';

export type Direcao = 'cima' | 'baixo' | 'esquerda' | 'direita';
/** onde alguém pisa: na laje (`u` é o x) ou numa plataforma (`u` é o quanto do meio dela) */
export interface Apoio { r: number; plat: Plataforma | null; u: number }
export type Estado = 'pe' | 'pulo' | 'agua' | 'boia' | 'voo' | 'lontra' | 'pendurado' | 'puxa' | 'fora';

export interface Pessoa {
  em: Apoio;
  /** de onde pulou (o lugar no mundo naquela hora) */
  de: { r: number; x: number };
  k: number;
  dura: number;
  alto: number;
  estado: Estado;
  /** há quanto tempo está assim */
  t: number;
  olha: Direcao;
  /** a cabeçada na pedra: conta para baixo */
  bate: number;
}

export type Aviso =
  | { tipo: 'pulo' | 'pousou'; quem: 'eu' | 'par'; em: Apoio; embalo: number }
  | { tipo: 'bateu'; em: 'pedra' | 'patos' | 'borda'; r: number; x: number }
  | { tipo: 'pegou'; coisa: Coisa; lingua: boolean }
  | { tipo: 'rachou' | 'quebrou' | 'afundou'; plat: Plataforma }
  | { tipo: 'cogumelo'; r: number; x: number; quem: 'eu' | 'par' }
  | { tipo: 'quack'; r: number; x: number }
  | { tipo: 'lontraAvisa' | 'lontraPegou'; x: number; r: number }
  | { tipo: 'tibum'; quem: 'eu' | 'par'; r: number; x: number; motivo: Motivo }
  | { tipo: 'boia' | 'salvo' | 'pendurado' | 'puxando' | 'abraco' | 'parFoi' | 'parVoltou'; r: number; x: number }
  | { tipo: 'carpa' | 'dragao'; de: number; para: number }
  | { tipo: 'pousouDoVoo'; quem: 'carpa' | 'dragao' }
  | { tipo: 'portao' | 'recorde' | 'metros'; r: number }
  | { tipo: 'embalo'; quantos: number }
  | { tipo: 'sapoFoi' }
  | { tipo: 'acabou'; motivo: Motivo };
export type Motivo = 'agua' | 'espuma' | 'beira' | 'quebrou';

export interface Voo { tipo: 'carpa' | 'dragao'; de: { r: number; x: number }; /** de onde sai o parceiro */ deParceiro: { r: number; x: number }; para: Apoio; parceiro: Apoio; t: number; dura: number; lado: number }
export interface Lontra { x: number; r: number; avisa: number; pegou: boolean }

export const PULO = { dura: 0.17, alto: 0.62 } as const;
export const ESCAMAS_DA_CARPA = 5;
const CARPA_SOBE = 10, DRAGAO_SOBE = 13, RACHA = 1.3, CANSA = 3.2, ATRAS = 9;
/** o tempo do abraço: o mundo inteiro para */
export const ABRACO = 0.85;
/** a boia: o susto, o voo dela, e a puxada até a laje */
export const RESGATE = { boia: 0.5, puxa: 0.95, fim: 1.45 } as const;
const limite = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

export interface Contas { cogumelos: number; carpas: number; abracos: number; lontras: number; escamas: number; patos: number; embalo: number; semBoia: number; tartarugas: number; ninfeias: number }

export class Cachoeira {
  readonly gera: Gerador;
  /** o tempo do mundo (para no abraço), e o relógio de verdade */
  t = 0;
  relogio = 0;
  readonly eu: Pessoa;
  readonly par: Pessoa;
  /** a linha da espuma, em fileiras */
  espuma = -7;
  maior = 0;
  escamas = 0;
  fichas = 0;
  rede = true;
  /** segundos de sapo que restam */
  ima = 0;
  voo: Voo | null = null;
  readonly lontras: Lontra[] = [];
  acabou = false;
  motivo: Motivo | null = null;
  comecou = false;
  embalo = 0;
  /** o outro foi levado: volta quando quem joga chegar nesta altura */
  voltaEm = 0;
  readonly avisos: Aviso[] = [];
  readonly contas: Contas = { cogumelos: 0, carpas: 0, abracos: 0, lontras: 0, escamas: 0, patos: 0, embalo: 0, semBoia: 0, tartarugas: 0, ninfeias: 0 };

  private readonly sorte: () => number;
  private pedido: Direcao | null = null;
  private rastro: Array<{ em: Apoio; quando: number }> = [];
  private pausa = 0;
  private paradoHa = 0;
  private tentaDeNovo = 0;
  private proximaLontra = 5;
  private espumaEspera = 0;
  private caiuDe: { r: number; x: number } = { r: 0, x: 0 };
  private salvarPara: Apoio | null = null;
  private readonly mexidas = new Set<Plataforma>();
  private inicioSemBoia = 0;

  /** `ensina`: a primeira subida, com o comecinho que explica uma coisa de cada vez */
  constructor(semente: number, readonly recorde = 0, readonly ensina = false) {
    this.gera = new Gerador(semente, ensina); this.sorte = sorteio(semente * 31 + 7); this.gera.em(24);
    const pessoa = (c: number): Pessoa => ({ em: { r: 0, plat: null, u: xDaColuna(c) }, de: { r: 0, x: xDaColuna(c) }, k: 1, dura: PULO.dura, alto: 0, estado: 'pe', t: 0, olha: 'cima', bate: 0 });
    this.eu = pessoa(3); this.par = pessoa(2);
  }

  // ------------------------------------------------------------------ perguntas

  x(em: Apoio, t = this.t): number { return em.plat ? xDaPlataforma(em.plat, t) + em.u : em.u; }
  /** o lugar de alguém agora: de lado, em fileiras (com fração) e quanto está no ar */
  lugar(p: Pessoa, alvo = { x: 0, r: 0, y: 0 }): { x: number; r: number; y: number } {
    if (p.estado === 'voo' && this.voo) return this.lugarDoVoo(p === this.eu ? 0 : 1, alvo);
    const x = this.x(p.em);
    if (p.estado === 'pulo' || p.estado === 'lontra' || p.estado === 'puxa' || p.estado === 'boia') {
      const k = limite(p.k, 0, 1); alvo.x = p.de.x + (x - p.de.x) * k; alvo.r = p.de.r + (p.em.r - p.de.r) * k; alvo.y = p.alto * 4 * k * (1 - k); return alvo;
    }
    alvo.x = x; alvo.r = p.em.r; alvo.y = 0; return alvo;
  }
  /** quem vai atrás na carpa vem um tanto depois na mesma curva */
  private lugarDoVoo(atras: number, alvo: { x: number; r: number; y: number }): { x: number; r: number; y: number } {
    const v = this.voo!, k = limite(atras ? (v.t / v.dura - 0.05) / 0.95 : v.t / v.dura, 0, 1), s = k * k * (3 - 2 * k), de = atras ? v.deParceiro : v.de, r = de.r + (v.para.r - de.r) * s, fim = this.x(atras ? v.parceiro : v.para);
    alvo.x = de.x + (fim - de.x) * s + Math.sin(k * Math.PI * (v.tipo === 'dragao' ? 4 : 2)) * v.lado * (v.tipo === 'dragao' ? 2.4 : 1.7) * Math.sin(k * Math.PI);
    alvo.r = r; alvo.y = Math.sin(k * Math.PI) * (v.tipo === 'dragao' ? 3.4 : 2.1); return alvo;
  }
  /** os dois no mesmo lugar (acabaram de se abraçar): quem desenha afasta um do outro */
  get colados(): boolean { return this.eu.em.plat === this.par.em.plat && this.eu.em.r === this.par.em.r && Math.abs(this.eu.em.u - this.par.em.u) < 0.1; }
  get metros(): number { return this.maior; }
  get parado(): boolean { return this.pausa > 0; }
  /** ainda no comecinho: a espuma espera, e cair não custa a boia */
  get noComecinho(): boolean { return this.ensina && this.maior < COMECINHO; }
  /** há quanto tempo quem joga está no mesmo lugar, sem pular */
  get esperando(): number { return this.eu.estado === 'pe' ? this.paradoHa : 0; }
  /** já tem um pulo guardado, à espera de o de agora acabar */
  get temPedido(): boolean { return this.pedido !== null; }

  // ------------------------------------------------------------------ o comando

  /** um toque. Um pedido fica guardado enquanto o pulo de agora não acaba */
  pedir(d: Direcao): void { if (!this.acabou) this.pedido = d; }

  // ------------------------------------------------------------------ o quadro

  passo(dt: number): void { for (let resta = Math.min(dt, 0.1); resta > 1e-6; resta -= 1 / 60) this.quadro(Math.min(resta, 1 / 60)); }

  private quadro(dt: number): void {
    if (this.acabou) return;
    this.relogio += dt; this.eu.t += dt; this.par.t += dt; this.eu.bate = Math.max(0, this.eu.bate - dt);
    if (this.pausa > 0) { this.pausa -= dt; this.par.k = limite(this.par.t / (ABRACO * 0.55), 0, 1); if (this.pausa <= 0) this.abracou(); return; }
    this.t += dt; const topo = Math.max(this.eu.em.r, this.maior) + 22; this.gera.em(topo);
    this.apoiosCansam(dt); this.patosAndam(dt); this.lontrasDescem(dt);
    this.euAndo(dt); if (this.acabou || this.pausa > 0) return;
    this.eleAnda(dt); this.sapoPesca(dt); this.espumaSobe(dt);
  }

  // ------------------------------------------------------------------ quem joga

  private euAndo(dt: number): void {
    const eu = this.eu;
    if (eu.estado === 'voo') { this.voando(dt); return; }
    if (eu.estado === 'agua' || eu.estado === 'boia') { this.salvando(); return; }
    if (eu.estado === 'lontra') { eu.k += dt / eu.dura; if (eu.k >= 1) { eu.k = 1; eu.estado = 'pe'; eu.t = 0; this.paradoHa = 0; this.pegarNoLugar(eu); } return; }
    if (eu.estado === 'pulo') { eu.k += dt / eu.dura; if (eu.k >= 1) this.pousei(); }
    if (this.eu.estado !== 'pe') return;
    this.paradoHa += dt; if (this.paradoHa > 0.5) this.embalo = 0;
    const p = eu.em.plat;
    if (p && !firme(p, this.t)) { this.cair(p.quebrou ? 'quebrou' : 'agua'); return; }
    if (p && Math.abs(this.x(eu.em)) > BEIRA) { this.cair('beira'); return; }
    if (this.pedido) { const d = this.pedido; this.pedido = null; this.pular(d); }
  }

  private pular(d: Direcao): void {
    const eu = this.eu, r = eu.em.r, x = this.x(eu.em); eu.olha = d; this.comecou = true;
    // a mão para quem está pendurado
    if (this.par.estado === 'pendurado') {
      const px = this.par.em.u, perto = Math.abs(px - x);
      if ((d === 'baixo' && this.par.em.r === r - 1 && perto < PASSO * 1.5) || ((d === 'esquerda' || d === 'direita') && this.par.em.r === r && perto < PASSO * 1.7 && Math.sign(px - x) === (d === 'direita' ? 1 : -1))) { this.puxar(); return; }
    }
    const q = this.alvoDoPulo(eu.em, d, this.t); if (q.bate) { this.bater(q.bate, q.em.r, q.em.u); return; }
    const alvo = q.em;
    this.rastro.push({ em: { ...eu.em }, quando: this.t }); if (this.rastro.length > 12) this.rastro.shift();
    eu.de = { r, x }; eu.em = alvo; eu.k = 0; eu.dura = PULO.dura; eu.alto = PULO.alto; eu.estado = 'pulo'; eu.t = 0;
    if (d === 'cima') { this.embalo = this.paradoHa < 0.34 ? this.embalo + 1 : 1; this.contas.embalo = Math.max(this.contas.embalo, this.embalo); if (this.embalo > 0 && this.embalo % 10 === 0) { this.avisos.push({ tipo: 'embalo', quantos: this.embalo }); this.ganharEscama(); } }
    this.paradoHa = 0; this.avisos.push({ tipo: 'pulo', quem: 'eu', em: eu.em, embalo: this.embalo });
  }

  /** onde cai um pulo dado de `em` no instante `t`: a regra que a partida e o robô dividem */
  alvoDoPulo(em: Apoio, d: Direcao, t: number): { em: Apoio; bate: 'pedra' | 'patos' | 'borda' | null; molha: boolean } {
    const r = em.r, x = this.x(em, t), depois = t + PULO.dura, para = d === 'cima' ? r + 1 : d === 'baixo' ? r - 1 : r, lado = d === 'direita' ? 1 : d === 'esquerda' ? -1 : 0;
    if (para < 0) return { em, bate: 'borda', molha: false };
    const f = this.gera.em(para);
    if (f.tipo === 'pedra') {
      const c = lado ? colunaDe(x) + lado : this.colunaAberta(f, x); if (c < 0 || c >= COLUNAS) return { em: { r, plat: null, u: x }, bate: 'borda', molha: false };
      const alvo = { r: para, plat: null, u: xDaColuna(c) }; return { em: alvo, bate: f.fechadas[c] ? 'pedra' : this.temPato(f, alvo.u, depois - this.t) ? 'patos' : null, molha: false };
    }
    const p = em.plat; let alvo: Apoio | null;
    if (lado && p) { const casa = Math.round(em.u / PASSO + (p.casas - 1) / 2) + lado; alvo = casa >= 0 && casa < p.casas ? { r, plat: p, u: (casa - (p.casas - 1) / 2) * PASSO } : this.achar(f, x + lado * PASSO + p.v * PULO.dura, depois, p); }
    else alvo = this.achar(f, x + lado * PASSO, depois);
    // para o vazio também se pula: é água
    return { em: alvo ?? { r: para, plat: null, u: limite(x + lado * PASSO, -BEIRA, BEIRA) }, bate: null, molha: !alvo };
  }

  private bater(em: 'pedra' | 'patos' | 'borda', r: number, x: number): void {
    this.eu.bate = 0.16; this.embalo = 0; if (em === 'patos') this.reclamar(this.gera.em(r)); this.avisos.push({ tipo: 'bateu', em, r, x });
  }

  /** a coluna em que se cai vindo de baixo (ou de cima): a mais perto, e a vizinha se aquela está fechada por um triz */
  private colunaAberta(f: Fileira, x: number): number {
    const c = colunaDe(x), sobra = x - xDaColuna(c), outra = c + (sobra > 0 ? 1 : -1);
    return f.fechadas[c] && Math.abs(sobra) > PASSO * 0.24 && outra >= 0 && outra < COLUNAS && !f.fechadas[outra] ? outra : c;
  }
  /** a plataforma debaixo de `x` no instante `t`, com uma folga de quem pula com fé */
  private achar(f: Fileira, x: number, t: number, menos: Plataforma | null = null, folga = 0.42): Apoio | null {
    let melhor: Apoio | null = null, d = Infinity;
    for (const p of f.plats) {
      if (p === menos || !firme(p, t)) continue; const px = xDaPlataforma(p, t), fora = Math.abs(x - px) - p.casas * PASSO / 2;
      if (fora > folga || fora > d) continue;
      let casa = limite(Math.round((x - px) / PASSO + (p.casas - 1) / 2), 0, p.casas - 1); const u = (q: number): number => (q - (p.casas - 1) / 2) * PASSO;
      // (a casa que já entrou debaixo das pedras da beira não vale: cai na de dentro, se houver)
      if (Math.abs(px + u(casa)) > BEIRA - 0.12) casa -= Math.sign(px); if (casa < 0 || casa >= p.casas || Math.abs(px + u(casa)) > BEIRA - 0.12 || Math.abs(px + u(casa) - x) > PASSO) continue;
      d = fora; melhor = { r: f.r, plat: p, u: u(casa) };
    }
    return melhor;
  }

  private pousei(): void {
    const eu = this.eu, f = this.gera.em(eu.em.r); eu.k = 1; eu.t = 0;
    if (f.tipo !== 'pedra' && (!eu.em.plat || !firme(eu.em.plat, this.t))) { this.cair('agua'); return; }
    eu.estado = 'pe'; this.avisos.push({ tipo: 'pousou', quem: 'eu', em: eu.em, embalo: this.embalo }); this.pisou(eu); this.pegarNoLugar(eu); this.altura(eu.em.r);
    if (f.tipo === 'pedra' && f.cogumelo >= 0 && f.cogumelo === colunaDe(eu.em.u)) { this.cogumelo(eu, 'eu'); return; }
    if (f.portao && f.r === this.maior && !this.passados.has(f.r)) { this.passados.add(f.r); this.avisos.push({ tipo: 'portao', r: f.r }); this.voar('dragao'); }
  }
  private readonly passados = new Set<number>();

  private altura(r: number): void {
    if (r <= this.maior) return;
    for (let q = this.maior + 1; q <= r; q++) { if (MARCOS.includes(q)) this.avisos.push({ tipo: 'metros', r: q }); if (this.recorde > 4 && q === this.recorde + 1) this.avisos.push({ tipo: 'recorde', r: q }); }
    this.maior = r; this.contas.semBoia = Math.max(this.contas.semBoia, r - this.inicioSemBoia);
  }

  private pisou(p: Pessoa): void {
    const q = p.em.plat; if (!q) return; this.mexidas.add(q);
    if (p === this.eu) { if (q.tipo === 'tartaruga') this.contas.tartarugas++; if (q.tipo === 'ninfeia') this.contas.ninfeias++; }
    if (!q.podre) return;
    // o tronco podre aguenta um, mas não dois
    if (q.racha === null) { q.racha = 0; this.avisos.push({ tipo: 'rachou', plat: q }); } else if (p === this.par) q.racha = Math.max(q.racha, RACHA - 0.32);
  }

  private pegarNoLugar(p: Pessoa): void {
    const c = p.em.plat ? -1 : colunaDe(p.em.u), casa = p.em.plat ? Math.round(p.em.u / PASSO + (p.em.plat.casas - 1) / 2) : 0;
    for (const o of this.gera.coisas) if (!o.pegaram && o.r === p.em.r && (o.plat ? o.plat === p.em.plat && o.casa === casa : !p.em.plat && o.coluna === c)) this.pegar(o, false);
  }
  private pegar(o: Coisa, lingua: boolean): void {
    o.pegaram = true; this.avisos.push({ tipo: 'pegou', coisa: o, lingua });
    const faz: Record<TipoDeCoisa, () => void> = { ficha: () => { this.fichas++; }, escama: () => this.ganharEscama(), coracao: () => { this.rede = true; }, sapo: () => { this.ima = 12; } }; faz[o.tipo]();
  }
  private ganharEscama(): void { this.escamas++; this.contas.escamas++; }

  private cogumelo(p: Pessoa, quem: 'eu' | 'par'): void {
    const r = p.em.r + SALTO_DO_COGUMELO, x = this.x(p.em); if (quem === 'eu') { this.contas.cogumelos++; this.rastro.push({ em: { ...p.em }, quando: this.t }); }
    p.de = { r: p.em.r, x }; p.em = { r, plat: null, u: p.em.u }; p.k = 0; p.dura = 0.68; p.alto = 2.1; p.estado = 'pulo'; p.t = 0; p.olha = 'cima'; this.avisos.push({ tipo: 'cogumelo', r: p.de.r, x, quem });
  }

  // ------------------------------------------------------------------ cair, e a boia

  private cair(motivo: Motivo): void {
    const eu = this.eu, l = this.lugar(eu), x = limite(l.x, -BEIRA, BEIRA), r = l.r; this.avisos.push({ tipo: 'tibum', quem: 'eu', r, x, motivo }); this.embalo = 0; this.pedido = null; this.caiuDe = { r, x };
    const alguem = this.par.estado === 'pe' || this.par.estado === 'pulo'; eu.em = { r, plat: null, u: x }; eu.estado = 'agua'; eu.t = 0;
    if (!this.noComecinho && (!this.rede || !alguem)) { this.acabou = true; this.motivo = motivo; this.avisos.push({ tipo: 'acabou', motivo }); return; }
    this.rede = this.noComecinho; this.inicioSemBoia = this.maior; const laje = this.lajeAte(Math.floor(r + 0.01)), f = this.gera.em(laje), c = this.livrePerto(f, x)!;
    this.salvarPara = { r: laje, plat: null, u: xDaColuna(c) }; this.espumaEspera = RESGATE.fim + 0.8; this.espuma = Math.min(this.espuma, laje - 4.5); this.rastro = [];
    // quem salva vai para a laje, e é de lá que ele joga a boia
    const v = this.livrePerto(f, x, c) ?? c; this.saltar(this.par, { r: laje, plat: null, u: xDaColuna(v) }); this.avisos.push({ tipo: 'boia', r, x });
  }
  private salvando(): void {
    const eu = this.eu, t = eu.t;
    if (eu.estado === 'agua') { if (t < RESGATE.puxa) return; eu.de = { ...this.caiuDe }; eu.em = this.salvarPara!; eu.estado = 'boia'; eu.t = 0; eu.k = 0; eu.dura = RESGATE.fim - RESGATE.puxa; eu.alto = 1.1; return; }
    eu.k = limite(t / eu.dura, 0, 1); if (eu.k < 1) return;
    eu.estado = 'pe'; eu.t = 0; this.paradoHa = 0; this.avisos.push({ tipo: 'salvo', r: eu.em.r, x: eu.em.u }); this.pegarNoLugar(eu);
  }
  /** a última laje até `r` (inclusive) */
  private lajeAte(r: number): number { for (let q = r; q > 0; q--) if (this.gera.em(q).tipo === 'pedra') return q; return 0; }
  private livrePerto(f: Fileira, x: number, menos = -1): number | null {
    let melhor: number | null = null, d = Infinity; for (let c = 0; c < COLUNAS; c++) if (!f.fechadas[c] && c !== menos && c !== f.cogumelo) { const q = Math.abs(xDaColuna(c) - x); if (q < d) { d = q; melhor = c; } } return melhor;
  }

  // ------------------------------------------------------------------ quem vem atrás

  private saltar(p: Pessoa, em: Apoio): void {
    const x = p.estado === 'pulo' ? this.lugar(p).x : this.x(p.em), r = p.estado === 'pulo' ? this.lugar(p).r : p.em.r, /* (o tamanho do salto, em fileiras: o de lado conta também) */ d = Math.max(1, Math.hypot(em.r - r, (this.x(em) - x) / 1.6));
    p.olha = em.r > r ? 'cima' : em.r < r ? 'baixo' : this.x(em) > x ? 'direita' : 'esquerda'; p.de = { r, x }; p.em = em; p.k = 0; p.dura = Math.min(1.1, 0.17 + (d - 1) * 0.11); p.alto = PULO.alto + (d - 1) * 0.24; p.estado = 'pulo'; p.t = 0;
    this.avisos.push({ tipo: 'pulo', quem: 'par', em, embalo: 0 });
  }
  /** aquele lugar ainda serve quando ele chegar lá? */
  private serve(em: Apoio): boolean {
    const t = this.t + 0.25; if (!em.plat) return true;
    return firme(em.plat, t) && faltaParaMergulhar(em.plat, this.t) > 0.3 && Math.abs(this.x(em, t)) < BEIRA - 0.25;
  }
  /** um lugar do lado de quem joga */
  private doLado(): Apoio | null {
    const e = this.eu.em; if (this.eu.estado !== 'pe') return null;
    if (!e.plat) {
      const f = this.gera.em(e.r), c = colunaDe(e.u), l = this.x(this.par.em) < e.u ? -1 : 1;
      for (const q of [c + l, c - l]) if (q >= 0 && q < COLUNAS && !f.fechadas[q] && q !== f.cogumelo && !this.temPato(f, xDaColuna(q), 0.2)) return { r: e.r, plat: null, u: xDaColuna(q) }; return null;
    }
    const p = e.plat, casa = Math.round(e.u / PASSO + (p.casas - 1) / 2);
    for (const q of [casa - Math.sign(p.v || 1), casa + Math.sign(p.v || 1)]) if (q >= 0 && q < p.casas) { const em = { r: e.r, plat: p, u: (q - (p.casas - 1) / 2) * PASSO }; if (this.serve(em) && !p.podre) return em; } return null;
  }

  private eleAnda(dt: number): void {
    const par = this.par, eu = this.eu;
    if (par.estado === 'fora') { if (eu.estado === 'pe' && !eu.em.plat && eu.em.r >= this.voltaEm) { const em = this.doLado(); if (em) { par.em = { r: eu.em.r - 7, plat: null, u: 0 }; par.estado = 'pe'; this.saltar(par, em); par.dura = 0.95; par.alto = 3.2; this.rede = true; this.rastro = []; this.avisos.push({ tipo: 'parVoltou', r: em.r, x: em.u }); } } return; }
    if (par.estado === 'voo' || par.estado === 'puxa') return;
    if (par.estado === 'pendurado') { if (this.espuma > par.em.r - 0.4 || eu.em.r - par.em.r > 12) { this.avisos.push({ tipo: 'parFoi', r: par.em.r, x: par.em.u }); par.estado = 'fora'; par.t = 0; this.voltaEm = this.maior + 10; this.rede = false; } return; }
    if (par.estado === 'lontra' || par.estado === 'pulo') {
      par.k += dt / par.dura; if (par.k < 1) return; par.k = 1; par.t = 0; const f = this.gera.em(par.em.r);
      if (par.em.plat && !firme(par.em.plat, this.t)) { this.pendurar(); return; }
      par.estado = 'pe'; this.avisos.push({ tipo: 'pousou', quem: 'par', em: par.em, embalo: 0 }); this.pisou(par); this.pegarNoLugar(par);
      if (!par.em.plat && f.cogumelo >= 0 && f.cogumelo === colunaDe(par.em.u) && this.rastro.length) { this.rastro = this.rastro.filter((q) => q.em.r > f.r); this.cogumelo(par, 'par'); return; }
    }
    // ------ de pé: segue o rastro de quem joga
    const p = par.em.plat;
    if (p && !firme(p, this.t)) { this.pendurar(); return; }
    const aperta = p !== null && (Math.abs(this.x(par.em)) > BEIRA - 0.5 || faltaParaMergulhar(p, this.t) < 0.5 || p.cansa > 0.82);
    this.tentaDeNovo -= dt; if (this.tentaDeNovo > 0 && !aperta) return;
    const longe = eu.em.r - par.em.r;
    while (this.rastro.length) {
      const q = this.rastro[0]; if (this.t < q.quando + (this.rastro.length > 1 ? 0.06 : 0.15) && !aperta) return;
      if (!this.serve(q.em) || Math.abs(q.em.r - par.em.r) > 4 || (this.rastro.length > 3 && this.rastro[1].em.r - par.em.r <= 2)) { this.rastro.shift(); continue; }
      if (!q.em.plat && this.temPato(this.gera.em(q.em.r), q.em.u, 0.2)) { this.tentaDeNovo = 0.12; return; }
      this.rastro.shift(); this.saltar(par, { ...q.em }); return;
    }
    const juntos = par.em.r === eu.em.r && par.em.plat === eu.em.plat && Math.abs(par.em.u - eu.em.u) < PASSO * 1.2;
    if (!juntos && eu.estado === 'pe' && longe <= 4 && (aperta || this.paradoHa > 0.42)) { const em = this.doLado(); if (em) { this.saltar(par, em); return; } this.tentaDeNovo = 0.1; }
    else if (longe > 4 && eu.estado === 'pe') { const em = this.doLado(); if (em) this.saltar(par, em); }
    if (p && Math.abs(this.x(par.em)) > BEIRA) this.pendurar();
  }

  private pendurar(): void {
    if (this.noComecinho) { const r = this.lajeAte(this.par.em.r), c = this.livrePerto(this.gera.em(r), limite(this.x(this.par.em), -BEIRA, BEIRA)) ?? 0; this.rastro = []; this.saltar(this.par, { r, plat: null, u: xDaColuna(c) }); return; }
    const par = this.par, x = limite(this.x(par.em), -(BEIRA - 0.6), BEIRA - 0.6); par.em = { r: par.em.r, plat: null, u: x }; par.estado = 'pendurado'; par.t = 0; par.k = 1; this.rastro = []; this.avisos.push({ tipo: 'tibum', quem: 'par', r: par.em.r, x, motivo: 'agua' }, { tipo: 'pendurado', r: par.em.r, x });
  }
  private puxar(): void {
    const par = this.par; par.de = { r: par.em.r, x: par.em.u }; par.em = { ...this.eu.em }; par.k = 0; par.alto = 0.5; par.estado = 'puxa'; par.t = 0; this.eu.t = 0; this.pausa = ABRACO; this.paradoHa = 0; this.avisos.push({ tipo: 'puxando', r: par.de.r, x: par.de.x });
  }
  private abracou(): void {
    this.pausa = 0; this.par.estado = 'pe'; this.par.k = 1; this.par.t = 0; this.rede = true; this.espuma -= 3; this.espumaEspera = Math.max(this.espumaEspera, 0.6); this.contas.abracos++; this.rastro = []; this.pedido = null;
    this.avisos.push({ tipo: 'abraco', r: this.eu.em.r, x: this.x(this.eu.em) });
  }

  // ------------------------------------------------------------------ a carpa e o dragão

  private voar(tipo: 'carpa' | 'dragao'): void {
    const eu = this.eu, par = this.par, r = eu.em.r, portao = Math.ceil((r + 0.5) / PORTAO_A_CADA) * PORTAO_A_CADA, quer = r + (tipo === 'carpa' ? CARPA_SOBE : DRAGAO_SOBE);
    let ate = tipo === 'carpa' && portao <= quer + 4 ? portao : quer; while (this.gera.em(ate).tipo !== 'pedra' || this.gera.em(ate).patos) ate++;
    const f = this.gera.em(ate), c = this.livrePerto(f, 0)!, c2 = this.livrePerto(f, xDaColuna(c), c) ?? c;
    const dele = par.estado === 'fora' ? { r: r - 7, x: 0 } : this.lugar(par);
    this.voo = { tipo, de: { r, x: this.x(eu.em) }, deParceiro: { r: dele.r, x: dele.x }, para: { r: ate, plat: null, u: xDaColuna(c) }, parceiro: { r: ate, plat: null, u: xDaColuna(c2) }, t: 0, dura: tipo === 'carpa' ? 2.7 : 5.2, lado: this.x(eu.em) > 0 ? -1 : 1 };
    eu.estado = 'voo'; eu.t = 0; this.pedido = null; this.rastro = []; if (par.estado === 'fora') this.rede = true; par.estado = 'voo'; par.t = 0; if (tipo === 'carpa') { this.contas.carpas++; this.escamas -= ESCAMAS_DA_CARPA; }
    this.avisos.push({ tipo, de: r, para: ate });
  }
  private readonly aqui = { x: 0, r: 0, y: 0 };
  private voando(dt: number): void {
    const v = this.voo!; v.t += dt; const l = this.lugar(this.eu, this.aqui); this.altura(Math.floor(l.r + 0.001));
    for (const o of this.gera.coisas) if (!o.pegaram && Math.abs(o.r - l.r) < 1.1 && Math.abs(this.xDaCoisa(o) - l.x) < 1.5 && o.tipo !== 'sapo') this.pegar(o, true);
    this.espuma = Math.max(this.espuma, l.r - ATRAS - 1.5);
    if (v.t < v.dura) return;
    this.eu.em = v.para; this.par.em = v.parceiro; for (const p of [this.eu, this.par]) { p.estado = 'pe'; p.k = 1; p.t = 0; p.olha = 'cima'; } this.voo = null; this.paradoHa = 0; this.espuma = Math.min(this.espuma, v.para.r - 6); this.espumaEspera = 1.4; this.altura(v.para.r); this.avisos.push({ tipo: 'pousouDoVoo', quem: v.tipo }); this.pousei();
  }
  xDaCoisa(o: Coisa, t = this.t): number { return o.plat ? xDaPlataforma(o.plat, t) + (o.casa - (o.plat.casas - 1) / 2) * PASSO : xDaColuna(o.coluna); }

  // ------------------------------------------------------------------ o mundo

  private apoiosCansam(dt: number): void {
    for (const p of this.mexidas) {
      const em = [this.eu, this.par].some((q) => q.em.plat === p && (q.estado === 'pe' || q.estado === 'puxa')); let vivo = em;
      if (p.podre && p.racha !== null && !p.quebrou) { vivo = true; p.racha += dt; if (p.racha >= RACHA) { p.quebrou = true; this.avisos.push({ tipo: 'quebrou', plat: p }); } }
      if (p.tipo === 'ninfeia') {
        if (p.noFundo > 0) { p.noFundo -= dt; vivo = true; if (p.noFundo <= 0) p.cansa = 0.5; }
        else if (em) { p.cansa += dt / CANSA; if (p.cansa >= 1) { p.noFundo = 1.8; this.avisos.push({ tipo: 'afundou', plat: p }); } }
        else if (p.cansa > 0) { p.cansa = Math.max(0, p.cansa - dt / 1.4); vivo = true; }
      }
      if (!vivo) this.mexidas.delete(p);
    }
  }

  temPato(f: Fileira, x: number, daqui: number): boolean {
    const q = f.patos; if (!q) return false; const s = Math.sign(q.v), base = q.x + (q.reclama > 0 ? 0 : q.v * daqui);
    for (let i = 0; i < q.quantos; i++) if (Math.abs(base - s * i * FILA_DOS_PATOS - x) < 0.62) return true; return false;
  }
  private patosAndam(dt: number): void {
    const de = Math.max(0, Math.floor(this.espuma) - 2);
    for (let r = de; r <= this.eu.em.r + 18; r++) {
      const f = this.gera.em(r), q = f.patos; if (!q) continue; const s = Math.sign(q.v);
      const alguem = [this.eu, this.par].some((p) => p.estado === 'pe' && !p.em.plat && p.em.r === r && (p.em.u - q.x) * s > 0.1 && (p.em.u - q.x) * s < 1.05);
      if (alguem) this.reclamar(f); if (q.reclama > 0) { q.reclama -= dt; continue; }
      q.avisou = false; q.x += q.v * dt; if (Math.abs(q.x) > VOLTA_DOS_PATOS / 2 + q.quantos * FILA_DOS_PATOS) q.x = -s * VOLTA_DOS_PATOS / 2;
    }
  }
  private reclamar(f: Fileira): void { const q = f.patos; if (!q) return; q.reclama = 0.35; if (!q.avisou) { q.avisou = true; this.contas.patos++; this.avisos.push({ tipo: 'quack', r: f.r, x: q.x }); } }

  /** a lontra desce de barriga, assobiando antes: quem estiver na coluna vai junto até a laje de baixo */
  private lontrasDescem(dt: number): void {
    const eu = this.eu, alto = eu.em.r;
    if (alto >= 21 && !this.voo && eu.estado !== 'agua' && eu.estado !== 'boia') { this.proximaLontra -= dt; if (this.proximaLontra <= 0) { this.proximaLontra = 5.5 + this.sorte() * 6 - aperto(alto) * 2.5; const c = limite(colunaDe(this.x(eu.em)) + (this.sorte() < 0.55 ? 0 : this.sorte() < 0.5 ? 1 : -1), 0, COLUNAS - 1), x = xDaColuna(c); this.lontras.push({ x, r: alto + 13, avisa: 1.15, pegou: false }); this.avisos.push({ tipo: 'lontraAvisa', x, r: alto }); } }
    for (let i = this.lontras.length - 1; i >= 0; i--) {
      const l = this.lontras[i]; if (l.avisa > 0) { l.avisa -= dt; continue; }
      l.r -= dt * 12.5; if (l.r < alto - 12) { this.lontras.splice(i, 1); continue; }
      if (l.pegou || this.voo || (eu.estado !== 'pe' && eu.estado !== 'pulo')) continue; const q = this.lugar(eu, this.aqui);
      if (Math.abs(q.x - l.x) < 0.6 && Math.abs(q.r - l.r) < 0.55 && q.y < 1.1) this.carona(l);
    }
  }
  private carona(l: Lontra): void {
    const eu = this.eu, par = this.par, de = this.lugar(eu), laje = this.lajeAte(Math.max(0, Math.round(de.r) - 3)), f = this.gera.em(laje), c = this.livrePerto(f, l.x)!, dura = 0.28 + (de.r - laje) * 0.085; l.pegou = true;
    this.contas.lontras++; this.embalo = 0; this.pedido = null; this.rastro = []; eu.de = { r: de.r, x: de.x }; eu.em = { r: laje, plat: null, u: xDaColuna(c) }; eu.k = 0; eu.dura = dura; eu.alto = 0.35; eu.estado = 'lontra'; eu.t = 0;
    if (par.estado === 'pe' || par.estado === 'pulo') { const v = this.livrePerto(f, l.x, c) ?? c; this.saltar(par, { r: laje, plat: null, u: xDaColuna(v) }); par.dura = dura + 0.12; }
    this.espuma = Math.min(this.espuma, laje - 3); this.espumaEspera = Math.max(this.espumaEspera, dura + 0.3); this.avisos.push({ tipo: 'lontraPegou', x: l.x, r: de.r });
  }

  private sapoPesca(dt: number): void {
    if (this.escamas >= ESCAMAS_DA_CARPA && !this.voo && this.eu.estado === 'pe' && this.eu.t > 0.05) { this.voar('carpa'); return; }
    if (this.ima <= 0) return; this.ima -= dt; if (this.ima <= 0) { this.ima = 0; this.avisos.push({ tipo: 'sapoFoi' }); return; }
    if (this.eu.estado !== 'pe' && this.eu.estado !== 'pulo') return; const q = this.lugar(this.eu, this.aqui);
    for (const o of this.gera.coisas) if (!o.pegaram && Math.abs(o.r - q.r) <= 2.4 && Math.abs(this.xDaCoisa(o) - q.x) < 2.8 && Math.abs(this.xDaCoisa(o)) < BEIRA && o.tipo !== 'sapo') { this.pegar(o, true); return; }
  }

  private espumaSobe(dt: number): void {
    if (!this.comecou || this.voo || this.noComecinho) return;
    if (this.espumaEspera > 0) this.espumaEspera -= dt; else this.espuma += dt * (0.5 + 0.62 * Math.min(1, this.maior / 95) + (this.maior > 100 ? Math.min(0.35, (this.maior - 100) / 300) : 0));
    this.espuma = Math.max(this.espuma, this.maior - ATRAS);
    const eu = this.eu; if ((eu.estado === 'pe' || eu.estado === 'pulo') && this.espuma > this.lugar(eu, this.aqui).r - 0.15) this.cair('espuma');
  }

  // ------------------------------------------------------------------ o que rende

  /** as fichas da subida: as do caminho, as da altura (`MARCOS`) e uma pelo recorde; quem tentou de verdade nunca volta de mão vazia */
  premio(): { caminho: number; altura: number; recorde: number; consolo: number; total: number } {
    const altura = MARCOS.filter((m) => this.maior >= m).length, recorde = this.maior > this.recorde && this.maior >= 12 ? 1 : 0, soma = this.fichas + altura + recorde, consolo = soma === 0 && this.relogio > 18 ? 1 : 0;
    return { caminho: this.fichas, altura, recorde, consolo, total: soma + consolo };
  }
}
/** as alturas que valem uma ficha cada */
export const MARCOS: readonly number[] = [25, 50, 100, 150, 200, 300];

// ------------------------------------------------------------------ a missão do dia

export interface Missao { id: string; texto: string; meta: number; quanto: (j: Cachoeira) => number }
const MISSOES: readonly Missao[] = [
  { id: 'cogumelo', texto: 'Pular em 2 cogumelos', meta: 2, quanto: (j) => j.contas.cogumelos },
  { id: 'carpa', texto: 'Pegar carona na carpa dourada', meta: 1, quanto: (j) => j.contas.carpas },
  { id: 'altura', texto: 'Chegar aos 35 metros', meta: 35, quanto: (j) => j.metros },
  { id: 'escamas', texto: 'Juntar 7 escamas douradas', meta: 7, quanto: (j) => j.contas.escamas },
  { id: 'embalo', texto: 'Dar 8 pulos sem parar', meta: 8, quanto: (j) => j.contas.embalo },
  { id: 'patos', texto: 'Ouvir a bronca de 2 famílias de patos', meta: 2, quanto: (j) => j.contas.patos },
  { id: 'boia', texto: 'Subir 25 metros sem usar a boia', meta: 25, quanto: (j) => j.contas.semBoia },
  { id: 'tartaruga', texto: 'Pisar em 6 tartarugas', meta: 6, quanto: (j) => j.contas.tartarugas },
];
export const PREMIO_DA_MISSAO = 2;
/** a mesma missão o dia inteiro, para os dois */
export function missaoDoDia(dia: string): Missao { let h = 7; for (const c of dia) h = (h * 33 + c.charCodeAt(0)) >>> 0; return MISSOES[Math.floor(sorteio(h)() * MISSOES.length)]; }
