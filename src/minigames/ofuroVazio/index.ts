import { AGUENTA, HOSPEDES, NUVEM, RAIOS, TINA, sorteio, type Foto, type Hospede } from '../ofuro';
import { Fisica, type Bola } from '../ofuro/fisica';

/**
 * O OFURÔ VAZIO (`docs/O-AVESSO.md`, §11), as regras, sem three: o Ofurô Lotado do lado de lá. A tina está de PONTA-CABEÇA e já
 * começa lotada; o serviço é ESVAZIAR.
 *
 * - quem se solta FLUTUA para cima e encosta no fundo (que é o teto);
 * - dois IGUAIS se abraçam e viram um MENOR. Dois patinhos fazem *pof* e vão embora;
 * - a nuvem só oferece quem ainda está na tina: se o último de um tamanho some, quem está nela muda de ideia. Por isso sempre dá;
 * - tina vazia, vem outra mais cheia. Se alguém fica para fora da borda, todo mundo escorre, e a dupla fica com tudo o que ganhou.
 *
 * A FÍSICA é a mesma do outro, sem mudar uma linha: aqui o `y` cresce para o fundo da tina, e quem desenha é que vira a tela.
 */
export { AGUENTA, NUVEM, RAIOS, TINA, HOSPEDES };
/** quanto a nuvem espera para trazer o próximo */
export const ESPERA = 0.85;
export const BALANCOS = { comeca: 1, porTina: 1, guarda: 2 } as const;
export type AvisoDoVazio =
  | { tipo: 'soltou'; b: Hospede } | { tipo: 'agua'; b: Hospede; forca: number } | { tipo: 'bateu'; b: Hospede; forca: number }
  | { tipo: 'encolheu'; de: readonly [Foto, Foto]; b: Hospede | null; n: number; x: number; y: number; seguidos: number; koisinha: boolean }
  | { tipo: 'mudouDeIdeia'; qual: 'naVez' | 'proximo'; era: number } | { tipo: 'balanco'; lado: number }
  | { tipo: 'vazia'; tinas: number } | { tipo: 'tina'; tinas: number } | { tipo: 'quaseFora' } | { tipo: 'escorreu' };

/** quão cheia vem a tina número `k` (de 0 em diante), em metros quadrados de hóspede, e de que tamanhos */
export const daTina = (k: number): { area: number; de: number; ate: number } => ({ area: Math.min(9.9, 7.2 + k * 0.36), de: k < 1 ? 2 : 3, ate: Math.min(7, 5 + Math.floor(k / 3)) });
/** o que cada coisa vale */
export const VALE = { tina: 1, naCabeca: 1, recorde: 1 } as const;

export class OfuroVazio {
  readonly f = new Fisica(); readonly avisos: AvisoDoVazio[] = [];
  naVez = 0; proximo = 0; t = 0; espera = 0; soltos = 0; seguidos = 0; acabou = false; balancos: number = BALANCOS.comeca;
  /** as tinas esvaziadas, e a folga entre uma e outra (a cena troca a tina) */
  tinas = 0; entreTinas = 0; /** a tina chega dormindo: ninguém se abraça até o primeiro entrar e acordar todo mundo */ dormindo = true;
  readonly contas = { koisinhas: 0, abracos: 0, pofs: 0, sequencia: 0, balancos: 0, grandes: 0 };
  private readonly sorte: () => number; private avisou = -9; private repetiu = 0;

  constructor(readonly semente: number, vazia = false) { this.sorte = sorteio(semente); if (!vazia) this.encher(); }
  get hospedes(): Hospede[] { return this.f.bolas as Hospede[]; }
  /** os tamanhos que ainda estão na tina */
  get tamanhos(): number[] { return [...new Set(this.hospedes.map((b) => b.n))]; }

  // ------------------------------------------------------------------ a tina cheia
  private por(n: number, x: number, y: number, comeca?: number): Hospede { const b = this.f.nova(n, x, y, RAIOS[n], comeca) as Hospede; b.ficha = false; b.fora = 0; b.nasceu = this.t; return b; }
  /** enche a tina: sorteia quem vem, deixa a física assentar e fica com a arrumação em que menos iguais se encostam */
  private encher(): void {
    const { area, de, ate } = daTina(this.tinas), quem: number[] = []; for (let s = 0; s < area; ) { const n = Math.min(ate, de + Math.floor(Math.pow(this.sorte(), 0.9) * (ate - de + 1))); quem.push(n); s += Math.PI * RAIOS[n] * RAIOS[n]; }
    let melhor: Array<[number, number, number, number]> = [], menos = 99;
    for (let v = 0; v < 14 && menos > 0; v++) {
      const q = new Fisica(), fila = [...quem].sort(() => this.sorte() - 0.5); let alto = 0.5; for (const n of fila) { const r = RAIOS[n], m = TINA.meia - r - 0.02; q.nova(n, (this.sorte() * 2 - 1) * m, (alto += r * 0.9), r); alto += r * 0.5; } for (const b of q.bolas) b.encostou = true; for (let i = 0; i < 260; i++) { q.agua.passo(1 / 60, 2.6); q.passo(1 / 60); }
      let iguais = 0; const B = q.bolas; B.forEach((a, i) => { iguais += Math.max(0, a.y + a.r - 3.75) * 8; for (const b of B.slice(i + 1)) if (a.n === b.n && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + 0.05) iguais++; }); if (iguais < menos) { menos = iguais; melhor = B.map((b) => [b.n, b.x, b.y, b.a]); }
    }
    this.f.bolas.length = 0; for (const [n, x, y, a] of melhor) { const b = this.por(n, x, y); b.a = a; b.encostou = true; b.dentro = 1; }
    // a koisinha: uma tina sim, duas não, na cabeça de um dos maiores
    const H = [...this.hospedes].sort((a, b) => b.n - a.n); if (this.tinas % 3 === 1) H[Math.floor(this.sorte() * Math.min(4, H.length))].ficha = true;
    this.dormindo = true; this.f.agua.nivel = this.alvoDaAgua(); this.naVez = this.sortear(); this.proximo = this.sortear();
  }
  private alvoDaAgua(): number { return Math.min(TINA.alto - 0.2, 1.5 + this.f.area() * 0.2); }

  // ------------------------------------------------------------------ a nuvem
  /** os tamanhos que têm um igual ao alcance agora: soltando no lugar certo, abraça */
  private naFrente(todos: readonly number[]): number[] { return todos.filter((n) => { const m = TINA.meia - RAIOS[n] - 0.01; for (let i = 0; i <= 24; i++) if (this.ondeCai(-m + (i / 12) * m, n).em?.n === n) return true; return false; }); }
  private sortear(): number {
    const todos = this.tamanhos; if (!todos.length) return 0; const frente = this.naFrente(todos), de = frente.length && this.sorte() < Math.max(0.32, 0.95 - this.tinas * 0.08) ? frente : todos; let n = de[Math.floor(this.sorte() * de.length)];
    if (n === this.naVez && todos.length > 1) { if (++this.repetiu >= 2) { this.repetiu = 0; const outros = todos.filter((q) => q !== n); n = outros[Math.floor(this.sorte() * outros.length)]; } } else this.repetiu = 0; return n;
  }
  prende(x: number, n = this.naVez): number { const m = TINA.meia - RAIOS[n] - 0.01; return Math.max(-m, Math.min(m, x)); }
  soltar(x: number): boolean {
    if (this.acabou || this.espera > 0 || this.entreTinas > 0 || !this.hospedes.length) return false; const b = this.por(this.naVez, this.prende(x), NUVEM); b.vy = -1.2; b.a = (this.sorte() - 0.5) * 0.25; this.dormindo = false;
    this.soltos++; this.seguidos = 0; this.espera = ESPERA; this.naVez = this.proximo; this.proximo = this.sortear(); this.avisos.push({ tipo: 'soltou', b }); return true;
  }
  /** ninguém na nuvem sem par lá em cima: quem ficou sozinho muda de ideia */
  private conferir(): void {
    const T = this.tamanhos; if (!T.length) return; if (!T.includes(this.naVez)) { const era = this.naVez; if (T.includes(this.proximo)) { this.naVez = this.proximo; this.proximo = this.sortear(); } else this.naVez = this.sortear(); this.avisos.push({ tipo: 'mudouDeIdeia', qual: 'naVez', era }); }
    if (!T.includes(this.proximo)) { const era = this.proximo; this.proximo = this.sortear(); this.avisos.push({ tipo: 'mudouDeIdeia', qual: 'proximo', era }); }
  }
  /** puxar a cordinha: a tina inteira balança */
  balancar(lado = this.contas.balancos % 2 ? -1 : 1): boolean { if (this.acabou || !this.balancos || this.entreTinas > 0 || !this.hospedes.length) return false; this.balancos--; this.contas.balancos++; this.f.onda(lado); this.avisos.push({ tipo: 'balanco', lado }); return true; }

  // ------------------------------------------------------------------ o passo
  passo(dt: number): void {
    this.t += dt; this.espera = Math.max(0, this.espera - dt); if (this.entreTinas > 0 && !this.acabou) { this.entreTinas -= dt; if (this.entreTinas <= 0) { this.entreTinas = 0; this.encher(); this.avisos.push({ tipo: 'tina', tinas: this.tinas }); } }
    const antes = new Map(this.hospedes.map((b) => [b, b.dentro])); this.f.passo(dt); this.f.agua.passo(dt, this.alvoDaAgua()); for (const b of this.hospedes) if ((antes.get(b) ?? 1) < 0.02 && b.dentro >= 0.02 && b.vy < -1) this.avisos.push({ tipo: 'agua', b, forca: -b.vy * b.r }); if (this.acabou) return;
    const foram = new Set<Bola>(); let mudou = false; for (const e of this.f.encontros) { if (e.b && e.a.n === e.b.n) { if (!this.dormindo && !foram.has(e.a) && !foram.has(e.b)) { foram.add(e.a); foram.add(e.b); this.encolher(e.a as Hospede, e.b as Hospede); mudou = true; } } else if (e.forca > 2.2) this.avisos.push({ tipo: 'bateu', b: e.a as Hospede, forca: e.forca }); } if (mudou) this.conferir();
    if (!this.hospedes.length && this.entreTinas <= 0) { this.tinas++; this.balancos = Math.min(BALANCOS.guarda, this.balancos + BALANCOS.porTina); this.entreTinas = 2.6; this.avisos.push({ tipo: 'vazia', tinas: this.tinas }); return; }
    for (const b of this.hospedes) { const fora = b.encostou && this.t - b.nasceu > 0.8 && b.y + b.r * 0.35 > TINA.alto; if (fora) b.fora += dt; else b.fora = Math.max(0, b.fora - dt * 2.5); if (b.fora > 0.35 && this.t - this.avisou > 2.5) { this.avisou = this.t; this.avisos.push({ tipo: 'quaseFora' }); } if (b.fora > AGUENTA) { this.acabou = true; this.avisos.push({ tipo: 'escorreu' }); return; } }
  }
  private encolher(a: Hospede, b: Hospede): void {
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, foto = (q: Hospede): Foto => ({ id: q.id, n: q.n, x: q.x, y: q.y, a: q.a, r: q.r }), de = [foto(a), foto(b)] as const, n = a.n - 1, C = this.contas; this.f.tirar(a); this.f.tirar(b); this.seguidos++; C.abracos++; C.sequencia = Math.max(C.sequencia, this.seguidos); if (a.n >= 5) C.grandes++;
    const k = +a.ficha + +b.ficha; C.koisinhas += k; let novo: Hospede | null = null; if (n < 0) { C.pofs++; this.f.agua.tranco(x, 0.5, 2.5); } else { novo = this.por(n, x, y, a.r * 1.06); novo.vx = (a.vx + b.vx) / 2; novo.vy = (a.vy + b.vy) / 2; novo.a = (a.a + b.a) / 2; novo.w = (a.w + b.w) / 2; novo.encostou = true; novo.dentro = 1; }
    this.avisos.push({ tipo: 'encolheu', de, b: novo, n, x, y, seguidos: this.seguidos, koisinha: k > 0 });
  }
  get aperto(): number { let k = 0; for (const b of this.hospedes) k = Math.max(k, b.fora / AGUENTA); return k; }
  ondeCai(x: number, n = this.naVez): { y: number; em: Hospede | null } { const r = RAIOS[n]; let y = r, em: Hospede | null = null; for (const b of this.hospedes) { const dx = b.x - x, R = r + b.r; if (Math.abs(dx) >= R) continue; const t = b.y + Math.sqrt(R * R - dx * dx); if (t > y && b.y < NUVEM - 0.2) { y = t; em = b; } } return { y, em }; }

  /** as koisinhas da partida: uma por tina vazia, as das cabeças, e a do recorde */
  premio(recorde: number): { tinas: number; cabeca: number; recorde: number; total: number } { const tinas = this.tinas * VALE.tina, cabeca = this.contas.koisinhas * VALE.naCabeca, r = recorde > 0 && this.tinas > recorde ? VALE.recorde : 0; return { tinas, cabeca, recorde: r, total: tinas + cabeca + r }; }

  // ------------------------------------------------------------------ guardar no meio
  guardar(): string { const c = (x: number): number => Math.round(x * 1000) / 1000; return JSON.stringify({ s: Math.floor(this.sorte() * 1e9), b: this.hospedes.map((b) => [b.n, c(b.x), c(b.y), c(b.a), b.ficha ? 1 : 0]), v: [this.naVez, this.proximo], k: this.tinas, d: +this.dormindo, o: this.soltos, r: this.balancos, c: this.contas }); }
  static abrir(texto: string): OfuroVazio | null {
    try {
      const d = JSON.parse(texto), j = new OfuroVazio(d.s, true); for (const [n, x, y, a, f] of d.b as number[][]) { if (!(n >= 0 && n < RAIOS.length && Number.isFinite(x + y + a))) return null; const b = j.por(n, x, y); b.a = a; b.ficha = !!f; b.encostou = true; b.dentro = 1; }
      [j.naVez, j.proximo] = d.v; j.tinas = d.k; j.dormindo = !!d.d; j.soltos = d.o; j.balancos = d.r; Object.assign(j.contas, d.c); if (!j.hospedes.length) j.encher(); j.f.agua.nivel = j.alvoDaAgua(); return Number.isFinite(j.naVez + j.proximo + j.tinas + j.balancos) ? j : null;
    } catch { return null; }
  }
}
