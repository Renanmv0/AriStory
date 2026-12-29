import { Fisica, TINA, type Bola } from './fisica';

/**
 * O OFURÔ LOTADO (`docs/CHALES.md`), as regras, sem three: solta-se um hóspede por vez dentro do ofurô; dois IGUAIS que se
 * encostam se ABRAÇAM e viram o próximo da fila, um tamanho maior. A tina é uma só: quando alguém fica para fora da borda, a
 * água transborda e a partida acaba. Molde: o Suika Game, com três coisas daqui: a água de verdade (ela sobe conforme lota),
 * a RABADA do Seu Toco, que sacode tudo quando a dupla mais precisa, e os hóspedes que chegam com uma FICHA na cabeça.
 */
export { TINA } from './fisica';
export const HOSPEDES = ['patinho', 'gravetinho', 'pelusa', 'josefina', 'pibble', 'noel', 'gatito', 'walter', 'capy', 'cookie', 'aquino'] as const;
export type QuemEntra = (typeof HOSPEDES)[number];
export const NOMES: Readonly<Record<QuemEntra, string>> = { patinho: 'Patinho', gravetinho: 'Gravetinho', pelusa: 'Pelusa', josefina: 'Josefina', pibble: 'Pibble', noel: 'Noel', gatito: 'Gatito', walter: 'Walter', capy: 'Capy', cookie: 'Cookie', aquino: 'Seu Aquino' };
export const MAIOR = HOSPEDES.length - 1;
export const RAIOS: readonly number[] = [0.2, 0.265, 0.34, 0.42, 0.51, 0.61, 0.72, 0.84, 0.95, 1.08, 1.23];
/** quem pode vir na nuvem (os cinco menores), e o peso de cada um no sorteio */
const NA_NUVEM = [4, 4, 4, 3, 2.4] as const;
/** de que altura a nuvem solta, quanto ela espera para trazer o próximo, e quanto alguém aguenta para fora */
export const NUVEM = TINA.alto + 0.95, ESPERA = 0.7, AGUENTA = 2.4;
/** `seguidos` conta os abraços que UM hóspede só puxou: soltar outro começa a conta de novo (soltar correndo não rende sequência) */
/** a rabada: começa com uma, ganha outra a cada tantos abraços, e guarda no máximo duas */
export const RABADAS = { comeca: 1, aCada: 18, guarda: 2 } as const;

export interface Hospede extends Bola { ficha: boolean; /** há quanto tempo está para fora da borda */ fora: number; nasceu: number }
export type AvisoDoOfuro =
  | { tipo: 'soltou'; b: Hospede }
  | { tipo: 'agua'; b: Hospede; forca: number }
  | { tipo: 'bateu'; b: Hospede; forca: number }
  | { tipo: 'abraco'; de: readonly [Foto, Foto]; b: Hospede | null; n: number; x: number; y: number; seguidos: number; pontos: number; ficha: boolean }
  | { tipo: 'estreia'; n: number }
  | { tipo: 'rabada'; lado: number } | { tipo: 'ganhouRabada' }
  | { tipo: 'quaseFora' } | { tipo: 'transbordou' };
export interface Foto { id: number; n: number; x: number; y: number; a: number; r: number }

export function sorteio(semente: number): () => number { let s = semente >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Ofuro {
  readonly f = new Fisica();
  readonly avisos: AvisoDoOfuro[] = [];
  /** quem está na nuvem agora, e quem vem depois */
  naVez: number; proximo: number; naVezTemFicha = false; proximoTemFicha = false;
  pontos = 0; t = 0; maior = 0; espera = 0; soltos = 0; abracos = 0; seguidos = 0; acabou = false; rabadas: number = RABADAS.comeca;
  readonly contas = { fichas: 0, porNivel: new Array<number>(MAIOR + 2).fill(0), sequencia: 0, rabadas: 0, ursos: 0 };
  /** (soltar correndo não chama ficha mais depressa: entre uma e outra passa um tempo) */
  private fichaDepoisDe = 0;
  private avisou = -9; private readonly sorte: () => number; private proximaFicha: number;

  constructor(readonly semente: number) { this.sorte = sorteio(semente); this.naVez = 0; this.proximo = this.sortear(0); this.proximaFicha = 9 + Math.floor(this.sorte() * 6); }
  get hospedes(): Hospede[] { return this.f.bolas as Hospede[]; }

  /** os primeiros são pequenos, para ninguém começar atrapalhado; depois, nunca o mesmo mais de três vezes */
  private repetiu = 0;
  private sortear(soltos: number): number {
    const ate = soltos < 2 ? 2 : soltos < 5 ? 3 : NA_NUVEM.length; let soma = 0; for (let i = 0; i < ate; i++) soma += NA_NUVEM[i]; let q = this.sorte() * soma, n = 0; for (; n < ate - 1; n++) { q -= NA_NUVEM[n]; if (q < 0) break; }
    if (n === this.proximo) { if (++this.repetiu >= 3) { this.repetiu = 0; n = (n + 1) % ate; } } else this.repetiu = 0; return n;
  }
  /** até onde a nuvem vai com quem está nela */
  prende(x: number, n = this.naVez): number { const m = TINA.meia - RAIOS[n] - 0.01; return Math.max(-m, Math.min(m, x)); }

  soltar(x: number): boolean {
    if (this.acabou || this.espera > 0) return false; const n = this.naVez, b = this.por(n, this.prende(x), NUVEM, this.naVezTemFicha); b.vy = -1.2; b.a = (this.sorte() - 0.5) * 0.25;
    this.soltos++; this.seguidos = 0; this.espera = ESPERA; this.naVez = this.proximo; this.naVezTemFicha = this.proximoTemFicha; this.proximo = this.sortear(this.soltos); this.proximoTemFicha = false;
    if (this.soltos >= this.proximaFicha && this.t >= this.fichaDepoisDe) { this.proximoTemFicha = true; this.fichaDepoisDe = this.t + 38; this.proximaFicha = this.soltos + 24 + Math.floor(this.sorte() * 10); }
    this.avisos.push({ tipo: 'soltou', b }); return true;
  }
  private por(n: number, x: number, y: number, ficha: boolean, comeca?: number): Hospede { const b = this.f.nova(n, x, y, RAIOS[n], comeca) as Hospede; b.ficha = ficha; b.fora = 0; b.nasceu = this.t; return b; }

  /** a rabada do Seu Toco: uma onda que sacode a tina inteira */
  rabada(lado = this.contas.rabadas % 2 ? -1 : 1): boolean { if (this.acabou || !this.rabadas || !this.hospedes.length) return false; this.rabadas--; this.contas.rabadas++; this.f.onda(lado); this.avisos.push({ tipo: 'rabada', lado }); return true; }

  passo(dt: number): void {
    this.t += dt; if (this.espera > 0) this.espera = Math.max(0, this.espera - dt); const antes = new Map(this.hospedes.map((b) => [b, b.dentro])); this.f.passo(dt);
    this.f.agua.passo(dt, Math.min(TINA.alto - 0.16, 0.42 + this.f.area() * 0.245));
    for (const b of this.hospedes) if ((antes.get(b) ?? 1) < 0.02 && b.dentro >= 0.02 && b.vy < -1) this.avisos.push({ tipo: 'agua', b, forca: -b.vy * b.r });
    if (this.acabou) return; const foram = new Set<Bola>();
    for (const e of this.f.encontros) { if (e.b && e.a.n === e.b.n) { if (!foram.has(e.a) && !foram.has(e.b)) { foram.add(e.a); foram.add(e.b); this.abracar(e.a as Hospede, e.b as Hospede); } } else if (e.forca > 2.2) this.avisos.push({ tipo: 'bateu', b: e.a as Hospede, forca: e.forca }); }
    this.quemSobrou(dt);
  }

  private abracar(a: Hospede, b: Hospede): void {
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, n = a.n + 1, foto = (q: Hospede): Foto => ({ id: q.id, n: q.n, x: q.x, y: q.y, a: q.a, r: q.r }), de = [foto(a), foto(b)] as const; this.f.tirar(a); this.f.tirar(b);
    this.seguidos = this.seguidos + 1; this.abracos++; this.contas.sequencia = Math.max(this.contas.sequencia, this.seguidos); const urso = n > MAIOR, pontos = (urso ? 100 : (n * (n + 1)) / 2) * Math.min(3, 1 + (this.seguidos - 1) * 0.25); this.pontos += Math.round(pontos); this.contas.porNivel[n]++;
    const ficha = a.ficha || b.ficha; if (ficha) this.contas.fichas++; let novo: Hospede | null = null;
    if (urso) { this.contas.ursos++; this.f.agua.tranco(x, 1, 6); }
    else { const m = TINA.meia - RAIOS[n]; novo = this.por(n, Math.max(-m, Math.min(m, x)), Math.max(a.r * 0.9, y), false, a.r * 0.82); novo.vx = (a.vx + b.vx) / 2; novo.vy = (a.vy + b.vy) / 2 + 0.6; novo.a = (a.a + b.a) / 2; novo.w = (a.w + b.w) / 2; novo.encostou = true; novo.dentro = 1; }
    this.avisos.push({ tipo: 'abraco', de, b: novo, n: Math.min(n, MAIOR), x, y, seguidos: this.seguidos, pontos: Math.round(pontos), ficha });
    if (!urso && n > this.maior) { this.maior = n; this.avisos.push({ tipo: 'estreia', n }); }
    if (this.abracos % RABADAS.aCada === 0 && this.rabadas < RABADAS.guarda) { this.rabadas++; this.avisos.push({ tipo: 'ganhouRabada' }); }
  }

  /** alguém para fora da borda: avisa, e se não der para caber em `AGUENTA` segundos a água transborda */
  private quemSobrou(dt: number): void {
    for (const b of this.hospedes) {
      const fora = b.encostou && this.t - b.nasceu > 0.8 && b.y + b.r * 0.35 > TINA.alto; if (fora) b.fora += dt; else b.fora = Math.max(0, b.fora - dt * 2.5);
      if (b.fora > 0.35 && this.t - this.avisou > 2.5) { this.avisou = this.t; this.avisos.push({ tipo: 'quaseFora' }); } if (b.fora > AGUENTA) { this.acabou = true; this.avisos.push({ tipo: 'transbordou' }); return; }
    }
  }
  /** de 0 (folgado) a 1 (vai transbordar agora) */
  get aperto(): number { let k = 0; for (const b of this.hospedes) k = Math.max(k, b.fora / AGUENTA); return k; }
  /** onde quem está na nuvem encostaria primeiro se caísse em `x` */
  ondeCai(x: number, n = this.naVez): { y: number; em: Hospede | null } {
    const r = RAIOS[n]; let y = r, em: Hospede | null = null; for (const b of this.hospedes) { const dx = b.x - x, R = r + b.r; if (Math.abs(dx) >= R) continue; const t = b.y + Math.sqrt(R * R - dx * dx); if (t > y && b.y < NUVEM - 0.2) { y = t; em = b; } } return { y, em };
  }

  // ------------------------------------------------------------------ o que rende

  /** as fichas da partida: as que vieram na cabeça de alguém, uma por hóspede grande que estreou, as dos ursos e a do recorde */
  premio(recorde: number): { cabeca: number; estreias: number; ursos: number; recorde: number; total: number } {
    const estreias = ESTREIAS_QUE_VALEM.filter((n) => this.maior >= n).length, ursos = this.contas.ursos * 2, r = recorde > 0 && this.pontos > recorde ? 1 : 0; return { cabeca: this.contas.fichas, estreias, ursos, recorde: r, total: this.contas.fichas + estreias + ursos + r };
  }

  // ------------------------------------------------------------------ guardar a tina no meio (o celular tocou, a página fechou)

  guardar(): string { const c = (x: number): number => Math.round(x * 1000) / 1000; return JSON.stringify({ s: Math.floor(this.sorte() * 1e9), b: this.hospedes.map((b) => [b.n, c(b.x), c(b.y), c(b.a), b.ficha ? 1 : 0]), v: [this.naVez, this.proximo, +this.naVezTemFicha, +this.proximoTemFicha], p: this.pontos, m: this.maior, o: this.soltos, a: this.abracos, r: this.rabadas, c: this.contas, f: this.proximaFicha }); }
  static abrir(texto: string): Ofuro | null {
    try {
      const d = JSON.parse(texto), j = new Ofuro(d.s); for (const [n, x, y, a, f] of d.b as number[][]) { if (!(n >= 0 && n <= MAIOR && Number.isFinite(x + y + a))) return null; const b = j.por(n, x, y, !!f); b.a = a; b.encostou = true; b.dentro = 1; }
      [j.naVez, j.proximo] = d.v; j.naVezTemFicha = !!d.v[2]; j.proximoTemFicha = !!d.v[3]; j.pontos = d.p; j.maior = d.m; j.soltos = d.o; j.abracos = d.a; j.rabadas = d.r; Object.assign(j.contas, d.c); j.proximaFicha = d.f; j.f.agua.nivel = Math.min(TINA.alto - 0.16, 0.42 + j.f.area() * 0.245); return Number.isFinite(j.pontos + j.naVez + j.proximo) ? j : null;
    } catch { return null; }
  }
}
/** os hóspedes cuja estreia na partida vale uma ficha */
export const ESTREIAS_QUE_VALEM: readonly number[] = [6, 7, 8, 9, 10];
