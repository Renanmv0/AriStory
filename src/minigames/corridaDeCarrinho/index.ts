import type { Bounds, Collider } from '../../core/types';
import { circuloEncosta } from '../../world/collision';

/**
 * ===================================== A CORRIDA DE CARRINHO DE MALA, as regras (sem three)
 *
 * Três voltas pelo saguão do aeroporto contra o Bento e o Beto (o Renan aceitou a ideia em 2026-12-22: "deixe engraçado e
 * divertido"): da fila dos carrinhos até o globo, a volta nele, e a chegada na fila. A pista é uma curva fechada; tudo o que
 * mora nela é posto por `naPista(s, l)`: `s` é o quanto se andou e `l` o lado (positivo é a esquerda de quem corre, o lado de
 * dentro). Aqui moram a pista, a conta das voltas de quem joga (`Contador`) e o carrinho dos dois porquinhos (`Rival`), que
 * o `scripts/corridaDeCarrinho.mjs` corre centenas de vezes sem navegador.
 */
export const VOLTAS = 3;
/** a linha da chegada passa no primeiro ponto; depois a pista vira para o globo (`−X`), dá a volta nele e volta pelo lado do 14-Bis */
export const PONTOS: ReadonlyArray<readonly [number, number]> = [
  [17.6, 4.7], [17.1, 3.1], [15.4, 2.55], [12.8, 2.6], [10.2, 3.2], [7.4, 3.7], [4.2, 2.6], [0.6, 0.9], [-3.0, -0.4], [-6.2, -0.2], [-8.3, 1.3], [-8.8, 3.6], [-7.6, 5.9],
  [-4.8, 7.0], [-1.0, 7.0], [2.6, 7.0], [6.2, 7.3], [9.6, 7.5], [12.8, 6.95], [15.2, 6.45], [17.0, 6.1],
];
/** o corpo do carrinho e de quem empurra, a partir do MEIO do carrinho (quem empurra vem atrás): os mesmos círculos do motor */
export const CORPO: ReadonlyArray<{ d: number; r: number }> = [{ d: -0.95, r: 0.36 }, { d: -0.17, r: 0.33 }, { d: 0.24, r: 0.33 }];

export interface Ponto { x: number; z: number; /** para onde a pista aponta */ giro: number; tx: number; tz: number }
const PASSO = 0.25;

export class Pista {
  readonly total: number;
  private readonly p: Ponto[] = [];
  /** quanto dá para ir para cada lado sem encostar em nada, em cada pedacinho (`[esquerda, direita]`) */
  private readonly folgas: Array<[number, number]> = [];

  constructor(pontos: ReadonlyArray<readonly [number, number]> = PONTOS) {
    const N = pontos.length, denso: Array<[number, number]> = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < 24; k++) {
      const [a, b, c, d] = [-1, 0, 1, 2].map((q) => pontos[(i + q + N) % N]), t = k / 24, m = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      denso.push([m(0), m(1)]);
    }
    const acum = [0]; for (let i = 0; i < denso.length; i++) { const a = denso[i], b = denso[(i + 1) % denso.length]; acum.push(acum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    this.total = acum[denso.length]; const n = Math.round(this.total / PASSO); let j = 0;
    const xz: Array<[number, number]> = []; for (let i = 0; i < n; i++) { const s = i / n * this.total; while (acum[j + 1] < s) j++; const k = (s - acum[j]) / (acum[j + 1] - acum[j]), a = denso[j], b = denso[(j + 1) % denso.length]; xz.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    for (let i = 0; i < n; i++) { const a = xz[(i - 1 + n) % n], b = xz[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / d, tz = (b[1] - a[1]) / d; this.p.push({ x: xz[i][0], z: xz[i][1], tx, tz, giro: Math.atan2(tx, tz) }); this.folgas.push([1.2, 1.2]); }
  }

  /** mede a folga de cada lado contra os móveis de verdade (até 1,5 m), com 12 cm de respiro */
  medir(colisores: readonly Collider[], limites: Bounds, teto = 1.5): this {
    this.p.forEach((_, i) => { for (const q of [0, 1] as const) { const s = i / this.p.length * this.total, sinal = q ? -1 : 1; let l = 0; while (l < teto && this.cabe(s, sinal * (l + 0.1), colisores, limites)) l += 0.1; this.folgas[i][q] = l; } });
    // quem corre não muda de lado de estalo: a folga de um pedaço é a menor dos vizinhos (1 m para cada lado)
    const cru = this.folgas.map((f) => [...f] as [number, number]), n = cru.length; cru.forEach((_, i) => { for (const q of [0, 1] as const) { let m = 9; for (let k = -4; k <= 4; k++) m = Math.min(m, cru[(i + k + n) % n][q]); this.folgas[i][q] = m; } });
    return this;
  }
  /** o carrinho inteiro cabe em `(s, l)`? */
  cabe(s: number, l: number, colisores: readonly Collider[], b: Bounds, respiro = 0.12): boolean {
    const a = this.naPista(s, l); return CORPO.every(({ d, r }) => { const x = a.x + a.tx * d, z = a.z + a.tz * d, f = r + respiro; return x - f > b.minX && x + f < b.maxX && z - f > b.minZ && z + f < b.maxZ && !circuloEncosta(x, z, f, colisores); });
  }
  private indice(s: number): number { const n = this.p.length; return ((Math.round(s / this.total * n) % n) + n) % n; }
  em(s: number): Ponto {
    const n = this.p.length, u = ((s / this.total) % 1 + 1) % 1 * n, i = Math.floor(u) % n, k = u - Math.floor(u), a = this.p[i], b = this.p[(i + 1) % n]; let tx = a.tx + (b.tx - a.tx) * k, tz = a.tz + (b.tz - a.tz) * k; const d = Math.hypot(tx, tz); tx /= d; tz /= d;
    return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, tx, tz, giro: Math.atan2(tx, tz) };
  }
  /** quanto se anda NO CHÃO para cada metro de pista estando em `l` (por fora da curva a volta é mais comprida) */
  esticado(s: number, l: number): number { const a = this.em(s - 0.4), b = this.em(s + 0.4), k = Math.atan2(Math.sin(b.giro - a.giro), Math.cos(b.giro - a.giro)) / 0.8; return Math.max(0.35, 1 - l * k); }
  naPista(s: number, l: number): Ponto { const a = this.em(s); return { ...a, x: a.x + a.tz * l, z: a.z - a.tx * l }; }
  /** até onde dá para ir para o lado de `l` (com o sinal dele) */
  folga(s: number, l: number): number { return this.folgas[this.indice(s)][l > 0 ? 0 : 1]; }
  prender(s: number, l: number): number { return Math.max(-this.folga(s, -1), Math.min(this.folga(s, 1), l)); }
  /** o pedaço da pista mais perto de `(x, z)`, procurando só entre `s0 − antes` e `s0 + depois` */
  projetar(x: number, z: number, s0: number, antes = 4, depois = 5): { s: number; l: number; longe: number } {
    let melhor = { s: s0, l: 0, longe: Infinity }; for (let s = s0 - antes; s <= s0 + depois; s += PASSO) { const a = this.em(s), d = Math.hypot(x - a.x, z - a.z); if (d < melhor.longe) melhor = { s, l: (x - a.x) * a.tz - (z - a.z) * a.tx, longe: d }; }
    // entre duas amostras, o quanto passou ao longo da pista
    const a = this.em(melhor.s), mais = (x - a.x) * a.tx + (z - a.z) * a.tz; melhor.s += Math.max(-PASSO / 2, Math.min(PASSO / 2, mais)); return melhor;
  }
}

/** quem joga anda por onde quiser: a conta só avança passando perto da pista, na ordem (cortar o globo não vale volta) */
export class Contador {
  s: number; l = 0; perdido = false;
  constructor(private readonly pista: Pista, s: number) { this.s = s; }
  passo(x: number, z: number): void { const p = this.pista.projetar(x, z, this.s); this.perdido = p.longe > 4.2; if (this.perdido) return; this.s = p.s; this.l = p.l; }
  get volta(): number { return Math.max(1, Math.min(VOLTAS, Math.floor(this.s / this.pista.total) + 1)); }
}

/** o que faz os dois pararem: a espuma (rodopio), a troca de turno, e a barriga do Pibble */
export type Parada = 'espuma' | 'troca' | 'barriga';
export interface QuemJoga { s: number; /** o meio do carrinho e para onde aponta */ x: number; z: number; giro: number; l: number }

export class Rival {
  s: number; l: number; v = 0; giro: number; x = 0; z = 0;
  /** parado por quê, e quanto falta */
  parada: Parada | null = null; falta = 0; preso = 0;
  /** passou a bandeirada: solta o carrinho e vai parando, sem tranco */
  acabou = false;
  private readonly paradas: Array<{ s: number; tipo: Parada; dura: number; l?: number }>;
  constructor(private readonly pista: Pista, s: number, l: number, private readonly folego = 1, marcas: { espuma: number; troca: number; barriga: number; /** de que lado da pista param para coçar a barriga (do lado do Pibble, sem subir nele) */ aoLado?: number }) {
    this.s = s; this.l = l; const a = pista.naPista(s, l); this.giro = a.giro; this.x = a.x; this.z = a.z; const T = pista.total;
    this.paradas = [{ s: marcas.espuma, tipo: 'espuma', dura: 1.3 }, { s: T + marcas.troca, tipo: 'troca', dura: 1.7 }, { s: 2 * T + marcas.barriga, tipo: 'barriga', dura: 2.4, l: marcas.aoLado }];
  }
  /** para onde ele quer ir: atrás corre mais, na frente se distrai (e no fim da última volta vai no que tem) */
  private querer(eles: number): number {
    if (this.parada || this.acabou) return 0; const T = this.pista.total * VOLTAS, atras = eles - this.s; if (T - this.s < 12) return 4.55 * this.folego;
    return Math.max(3.3, Math.min(5.8, 4.55 + atras * 0.14)) * this.folego;
  }
  /** encosta em quem joga, estando em `(x, z, giro)`? */
  private bate(a: { x: number; z: number; giro: number }, q: QuemJoga, sobra = 0.06): boolean {
    const s = Math.sin(a.giro), c = Math.cos(a.giro), t = Math.sin(q.giro), k = Math.cos(q.giro);
    return CORPO.some((m) => CORPO.some((n) => Math.hypot(a.x + s * m.d - q.x - t * n.d, a.z + c * m.d - q.z - k * n.d) < m.r + n.r + sobra));
  }
  passo(dt: number, q: QuemJoga): Parada | 'andou' | null {
    let aviso: Parada | 'andou' | null = null;
    if (this.parada) { this.falta -= dt; if (this.falta <= 0) { this.parada = null; aviso = 'andou'; } }
    const px = this.paradas[0]; if (!this.parada && !this.acabou && px && this.s >= px.s) { this.paradas.shift(); this.parada = px.tipo; this.falta = px.dura; aviso = px.tipo; }
    const alvo = this.querer(q.s); this.v += Math.max(-(this.parada ? 11 : 8) * dt, Math.min(4.5 * dt, alvo - this.v));
    // o lado: a linha de dentro nas curvas; com quem joga na frente, o lado que tem mais espaço
    let lado = Math.sin(this.s * 0.21) * 0.5; const adiante = q.s - this.s; if (this.parada) lado = this.l; else if (adiante > 0.3 && adiante < 4.2) { const d = this.pista.folga(this.s + 1.5, 1) - q.l, e = this.pista.folga(this.s + 1.5, -1) + q.l; lado = Math.abs(d - e) < 0.35 ? q.l + (this.l >= q.l ? 1.05 : -1.05) : d > e ? q.l + 1.05 : q.l - 1.05; }
    const vem = this.paradas[0]; if (!this.parada && vem?.l !== undefined && vem.s - this.s < 8) lado = vem.l;
    lado = this.pista.prender(this.s + 0.6, lado); const giraMais = Math.max(-1, Math.min(1, (lado - this.l) * 2.6)) * Math.min(1, this.v / 2) * 1.5; let l = this.pista.prender(this.s, this.l + giraMais * dt), s = this.s + this.v * dt / this.pista.esticado(this.s, this.l);
    const por = (s1: number, l1: number): { x: number; z: number; giro: number } => { const a = this.pista.naPista(s1, l1); return { x: a.x, z: a.z, giro: a.giro + Math.atan2(l1 - this.l, Math.max(0.02, s1 - this.s)) * 0.5 }; };
    const antes = { x: this.x, z: this.z, giro: this.giro }; let a = por(s, l); this.preso = Math.max(0, this.preso - dt);
    // na frente ele segue na dele (quem vem atrás é que desvia, ou bate); atrás ou do lado, não passa por cima
    if (this.bate(a, q)) { // encostou: segura o passo e escapa para o lado de fora de quem joga, até desenroscar
      const foge = this.pista.prender(this.s, this.l + (this.l >= q.l ? 1.6 : -1.6) * dt), reto = por(s, foge); l = foge; if (!this.bate(reto, q) || this.s > q.s + 0.6) a = reto; else { s = this.s; a = por(s, foge); a.giro = antes.giro; this.v *= Math.exp(-6 * dt); this.preso = 0.4; }
    }
    this.s = s; this.l = l; this.x = a.x; this.z = a.z; const vira = Math.atan2(Math.sin(a.giro - this.giro), Math.cos(a.giro - this.giro)); this.giro += vira * (1 - Math.exp(-9 * dt));
    return aviso;
  }
}
