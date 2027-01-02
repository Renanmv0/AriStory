/**
 * O PINTOR DO MAPA DO BEBITO (`mapaDoBebito.ts`): o papel, o rio, os quarteirões, as matinhas, as estradas, a rosa dos ventos e as
 * marcas das dobras, tudo num canvas do tamanho da folha. Aqui moram também as CONTAS do mapa — onde fica cada lugar e o caminho
 * de um ao outro —, porque a estrada pintada, o marca-texto e o carrinho andam na mesma linha.
 *
 * As estradas saem todas de uma rotatória: qualquer viagem é a estrada de um lugar, a volta na rotatória e a estrada do outro.
 */
import type { DestinoDeCarro } from '../eventos/bebitoMobile/rota';
import type { LugarDoMapa } from '../eventos/viagemRapida';

export interface Ponto { x: number; y: number }
/** a folha na tela: larga (computador, celular deitado) ou em pé */
export interface Folha {
  largura: number; altura: number;
  /** onde o mapa é desenhado, dentro da folha (o resto é a barra da legenda) */
  mapa: { x: number; y: number; w: number; h: number };
  emPe: boolean;
  /** o tamanho das figurinhas dos lugares */
  figura: number;
  /** em quantas partes a folha dobra */
  dobras: number;
  /** os que já têm estrada, e os que ainda são só uma trilha pontilhada */
  lugares: readonly DestinoDeCarro[]; trilhas: readonly DestinoDeCarro[];
  /** o postal da Villa Koi está colado na folha (`eventos/viagemRapida.ts`) */
  postal?: boolean;
}

// em fração do mapa: [x, y, o quanto a estrada entorta]
type Planta = { trevo: readonly [number, number]; rosa: readonly [number, number] } & Record<LugarDoMapa, readonly [number, number, number]>;
const LARGA: Planta = { trevo: [0.41, 0.53], casa: [0.155, 0.72, -0.16], parque: [0.2, 0.29, 0.2], escola: [0.525, 0.235, 0.14], clube: [0.62, 0.74, 0.2], aeroporto: [0.86, 0.27, 0.2], koi: [0.875, 0.775, 0], rosa: [0.9, 0.82] };
const EM_PE: Planta = { trevo: [0.52, 0.5], casa: [0.34, 0.865, 0.14], parque: [0.755, 0.655, 0.14], escola: [0.27, 0.335, 0.16], clube: [0.235, 0.59, -0.1], aeroporto: [0.665, 0.155, 0.2], koi: [0.78, 0.405, 0], rosa: [0.86, 0.92] };
const planta = (f: Folha): Planta => f.emPe ? EM_PE : LARGA;
export const noMapa = (f: Folha, [x, y]: readonly number[]): Ponto => ({ x: f.mapa.x + x * f.mapa.w, y: f.mapa.y + y * f.mapa.h });
export const lugarNoMapa = (f: Folha, l: LugarDoMapa): Ponto => noMapa(f, planta(f)[l]);
const raioDoTrevo = (f: Folha): number => Math.max(11, f.figura * 0.085);
export const larguraDaEstrada = (f: Folha): number => Math.max(8, f.figura * 0.058);

/** a estrada de um lugar, da rotatória até a porta dele */
function estrada(f: Folha, l: DestinoDeCarro): Ponto[] {
  const o = noMapa(f, planta(f).trevo), p = lugarNoMapa(f, l), b = { x: p.x, y: p.y + f.figura * 0.2 }, dx = b.x - o.x, dy = b.y - o.y, k = planta(f)[l][2];
  const c1 = { x: o.x + dx * 0.34 - dy * k, y: o.y + dy * 0.34 + dx * k }, c2 = { x: o.x + dx * 0.7 + dy * k * 0.7, y: o.y + dy * 0.7 - dx * k * 0.7 }, r: Ponto[] = [];
  for (let i = 0; i <= 48; i++) { const t = i / 48, u = 1 - t, a = u * u * u, q = 3 * u * u * t, s = 3 * u * t * t, z = t * t * t; r.push({ x: a * o.x + q * c1.x + s * c2.x + z * b.x, y: a * o.y + q * c1.y + s * c2.y + z * b.y }); }
  return r;
}
/** o voo do aeroporto até o postal: um arco por cima do papel, da esquerda ou da direita conforme onde ele está colado */
export function vooAteOPostal(f: Folha): Ponto[] {
  const a = lugarNoMapa(f, 'aeroporto'), b = lugarNoMapa(f, 'koi'), lado = f.emPe ? 0.62 : -0.62, c = { x: (a.x + b.x) / 2 + f.figura * lado, y: (a.y + b.y) / 2 }, r: Ponto[] = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; r.push({ x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }); }
  return r;
}
/** o caminho inteiro de um lugar ao outro, com a volta na rotatória pelo lado certo (o da direita); `voo` é de onde até onde ele é de avião */
export function caminhoDoMapa(f: Folha, de: LugarDoMapa, para: LugarDoMapa): { pontos: Ponto[]; voo: readonly [number, number] | null } {
  if (de !== 'koi' && para !== 'koi') return { pontos: caminho(f, de, para), voo: null };
  const ar = vooAteOPostal(f), outro = de === 'koi' ? para as DestinoDeCarro : de as DestinoDeCarro, chao = outro === 'aeroporto' ? [] : caminho(f, outro, 'aeroporto'), tudo = [...chao, ...ar];
  return de === 'koi' ? { pontos: tudo.reverse(), voo: [0, ar.length - 1] } : { pontos: tudo, voo: [chao.length, tudo.length - 1] };
}
export function caminho(f: Folha, de: DestinoDeCarro, para: DestinoDeCarro): Ponto[] {
  const o = noMapa(f, planta(f).trevo), r = raioDoTrevo(f), fora = (p: Ponto): boolean => Math.hypot(p.x - o.x, p.y - o.y) > r, ida = estrada(f, de).filter(fora).reverse(), volta = estrada(f, para).filter(fora);
  const ang = (p: Ponto): number => Math.atan2(p.y - o.y, p.x - o.x), a0 = ang(ida[ida.length - 1]); let a1 = ang(volta[0]); while (a1 > a0) a1 -= Math.PI * 2;
  const n = Math.max(2, Math.ceil((a0 - a1) / 0.2)), arco: Ponto[] = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; arco.push({ x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r }); }
  return [...ida, ...arco, ...volta];
}

const T = { papel: '#f5ead0', folha: '#f8f0da', borda: '#bfa77a', bordaClara: '#fbf5e4', rua: '#fffaf0', ruaBeira: '#e3d3ae', quadra: '#efe0bd', estrada: '#fff7e2', beira: '#c2a269', meio: '#dcbf86', mato: '#d3e2ae', mato2: '#c3d797', matoBeira: '#b0c682', copa: '#8fb46b', copa2: '#7aa35a', tronco: '#9b7a50', agua: '#b3dbe6', aguaBeira: '#8dc3d2', onda: '#dff2f6', tinta: '#7d6a4d', verso: '#e9dcbc' } as const;
const sorteio = (s: number) => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;

/** o papel: a cor, as manchas largas e o grão */
export function pintarPapel(c: CanvasRenderingContext2D, w: number, h: number, verso = false): void {
  const rnd = sorteio(verso ? 77 : 41); c.fillStyle = verso ? T.verso : T.papel; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { const x = rnd() * w, y = rnd() * h, r = (0.12 + rnd() * 0.25) * Math.max(w, h), g = c.createRadialGradient(x, y, 0, x, y, r), k = rnd() < 0.5 ? '255, 252, 240' : '196, 160, 96'; g.addColorStop(0, `rgba(${k}, 0.13)`); g.addColorStop(1, `rgba(${k}, 0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const n = Math.min(9000, w * h / 70); for (let i = 0; i < n; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(120, 90, 45, 0.07)' : 'rgba(255, 255, 255, 0.22)'; c.fillRect(rnd() * w, rnd() * h, 1.3, 1.3); }
}

export function pintarOMapa(c: CanvasRenderingContext2D, f: Folha): void {
  const { largura: W, altura: H, mapa: m } = f, rnd = sorteio(2026), P = (x: number, y: number): Ponto => noMapa(f, [x, y]), passo = f.figura / 9;
  pintarPapel(c, W, H); c.lineJoin = c.lineCap = 'round';
  c.save(); c.beginPath(); c.roundRect(m.x, m.y, m.w, m.h, 4); c.clip(); c.fillStyle = T.folha; c.fillRect(m.x, m.y, m.w, m.h);

  // ---- a mancha de borda torta (matinha, lago)
  const mancha = (x: number, y: number, rx: number, ry: number): void => { const o = P(x, y), n = 22, a = rnd() * 6, b = rnd() * 6, q: Ponto[] = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, r = 1 + Math.sin(t * 3 + a) * 0.09 + Math.sin(t * 5 + b) * 0.06; q.push({ x: o.x + Math.cos(t) * rx * m.w * r, y: o.y + Math.sin(t) * ry * m.h * r }); } curva(c, q, true); };
  const matinha = (x: number, y: number, rx: number, ry: number, cor: string = T.mato): void => { mancha(x, y, rx, ry); c.fillStyle = cor; c.fill(); c.strokeStyle = T.matoBeira; c.lineWidth = 1.2; c.stroke(); };

  // ---- os quarteirões, por baixo de tudo
  c.save(); const q = passo * 2.5, meio = P(0.5, 0.5); c.translate(meio.x, meio.y); c.rotate(-0.16); const longe = Math.hypot(m.w, m.h) / 2;
  for (let y = -longe; y < longe; y += q * 0.78) for (let x = -longe; x < longe; x += q * 1.3) { const w = q * 1.3 - passo * 0.42, h = q * 0.78 - passo * 0.42; c.fillStyle = rnd() < 0.12 ? T.mato : T.quadra; c.globalAlpha = 0.55 + rnd() * 0.3; c.beginPath(); c.roundRect(x, y, w, h, 3); c.fill(); }
  c.restore(); c.globalAlpha = 1;

  // ---- o verde de cada canto
  const verde: ReadonlyArray<readonly [number, number, number, number, string?]> = f.emPe
    ? [[0.8, 0.65, 0.3, 0.12], [0.2, 0.335, 0.26, 0.1], [0.68, 0.16, 0.36, 0.15, T.mato2], [0.22, 0.59, 0.28, 0.1, T.mato2], [0.32, 0.89, 0.34, 0.11], [0.88, 0.92, 0.2, 0.1, T.mato2], [0.06, 0.1, 0.22, 0.12], [0.93, 0.4, 0.12, 0.1]]
    : [[0.19, 0.27, 0.2, 0.26], [0.14, 0.78, 0.16, 0.22], [0.53, 0.2, 0.15, 0.2], [0.64, 0.78, 0.16, 0.22, T.mato2], [0.88, 0.24, 0.17, 0.3, T.mato2], [0.93, 0.82, 0.15, 0.24], [0.36, 0.02, 0.07, 0.1, T.mato2], [0.74, 0.5, 0.05, 0.08], [0.43, 0.95, 0.06, 0.1]];
  for (const [x, y, rx, ry, cor] of verde) matinha(x, y, rx, ry, cor);

  // ---- o rio, com a beira e as ondinhas
  const rio = (f.emPe ? [[-0.06, 0.76], [0.14, 0.735], [0.36, 0.74], [0.52, 0.76], [0.66, 0.8], [0.84, 0.795], [1.06, 0.75]] : [[-0.04, 0.5], [0.07, 0.485], [0.17, 0.515], [0.25, 0.6], [0.3, 0.72], [0.31, 0.86], [0.37, 1.06]]).map(([x, y]) => P(x, y)), largo = passo * 1.15;
  for (const [cor, w] of [[T.aguaBeira, largo + 3], [T.agua, largo]] as const) { curva(c, rio, false); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); }
  c.strokeStyle = T.onda; c.lineWidth = 1.6; for (let i = 0; i < rio.length - 1; i++) for (const t of [0.2, 0.55, 0.85]) { const x = rio[i].x + (rio[i + 1].x - rio[i].x) * t + (rnd() - 0.5) * largo * 0.3, y = rio[i].y + (rio[i + 1].y - rio[i].y) * t + (rnd() - 0.5) * largo * 0.3, s = passo * 0.24; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s / 2, y - s * 0.7, x, y); c.quadraticCurveTo(x + s / 2, y + s * 0.7, x + s, y); c.stroke(); }

  // ---- as ruas miúdas e, por cima, as estradas de verdade (onde passa o rio, vira ponte)
  const ruas = f.emPe ? [[[-0.02, 0.22], [0.3, 0.24], [0.5, 0.2]], [[1.02, 0.52], [0.78, 0.5], [0.6, 0.46]], [[0.02, 0.48], [0.26, 0.47], [0.44, 0.5]], [[0.62, 1.02], [0.6, 0.9], [0.68, 0.84], [1.02, 0.86]]] : [[[0.33, -0.02], [0.35, 0.2], [0.4, 0.5]], [[1.02, 0.6], [0.8, 0.58], [0.6, 0.5]], [[0.44, 1.02], [0.46, 0.8], [0.43, 0.58]], [[-0.02, 0.56], [0.03, 0.62], [0.02, 0.9]], [[0.72, -0.02], [0.7, 0.2], [0.68, 0.52]]];
  for (const [cor, w] of [[T.ruaBeira, passo * 0.34 + 1.6], [T.rua, passo * 0.34]] as const) for (const r of ruas) { curva(c, r.map(([x, y]) => P(x, y)), false); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); }
  const L = larguraDaEstrada(f), o = noMapa(f, planta(f).trevo), R = raioDoTrevo(f), vias = f.lugares.map((l) => estrada(f, l));
  c.strokeStyle = T.tinta; c.globalAlpha = 0.55; c.lineWidth = Math.max(2, L * 0.24); c.setLineDash([0.1, L * 0.8]); for (const l of f.trilhas) { linha(c, estrada(f, l)); c.stroke(); } c.setLineDash([]); c.globalAlpha = 1;
  const roda = (): void => { c.beginPath(); c.arc(o.x, o.y, R, 0, Math.PI * 2); };
  for (const [cor, w] of [[T.beira, L + 2.6], [T.estrada, L]] as const) { c.strokeStyle = cor; c.lineWidth = w; for (const v of vias) { linha(c, v); c.stroke(); } roda(); c.stroke(); }
  c.strokeStyle = T.meio; c.lineWidth = 1.3; c.setLineDash([L * 0.5, L * 0.5]); for (const v of vias) { linha(c, v.slice(8)); c.stroke(); } c.setLineDash([]);
  roda(); c.fillStyle = T.mato2; c.save(); c.beginPath(); c.arc(o.x, o.y, R - L / 2 - 1, 0, Math.PI * 2); c.fill(); c.strokeStyle = T.beira; c.lineWidth = 1.2; c.stroke(); c.restore();

  // ---- as arvorezinhas, longe das estradas e da água
  const copa = (x: number, y: number, s: number): void => { c.fillStyle = T.tronco; c.fillRect(x - s * 0.09, y - s * 0.3, s * 0.18, s * 0.42); if (rnd() < 0.4) { c.beginPath(); c.moveTo(x, y - s * 1.35); c.lineTo(x + s * 0.42, y - s * 0.2); c.lineTo(x - s * 0.42, y - s * 0.2); c.closePath(); } else { c.beginPath(); c.arc(x, y - s * 0.68, s * 0.44, 0, Math.PI * 2); } c.fillStyle = rnd() < 0.5 ? T.copa : T.copa2; c.fill(); };
  const longeDe = (x: number, y: number, d: number): boolean => Math.hypot(x - o.x, y - o.y) > R + d && vias.every((v) => v.every((p) => Math.hypot(p.x - x, p.y - y) > d)) && rio.every((p) => Math.hypot(p.x - x, p.y - y) > largo + d * 0.4);
  const pes: Array<[number, number, number]> = [[o.x, o.y + R * 0.3, R * 0.75]]; for (const [x, y, rx, ry] of verde) for (let i = 0; i < 15; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.95, p = P(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r); if (longeDe(p.x, p.y, passo * 0.8)) pes.push([p.x, p.y, passo * (0.6 + rnd() * 0.3)]); }
  pes.sort((a, b) => a[1] - b[1]).forEach((p) => copa(...p));

  // ---- a linha tracejada do avião até o postal (que fica colado por cima da rosa dos ventos)
  if (f.postal) { c.strokeStyle = '#5b8fc4'; c.lineWidth = Math.max(2, L * 0.26); c.setLineDash([L * 0.7, L * 0.62]); linha(c, vooAteOPostal(f)); c.stroke(); c.setLineDash([]); }

  // ---- a rosa dos ventos
  const z = noMapa(f, planta(f).rosa), s = f.postal && !f.emPe ? 0 : f.figura * 0.2; c.save(); c.translate(z.x, z.y); c.fillStyle = 'rgba(250, 243, 224, 0.86)'; c.strokeStyle = T.tinta; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, s * 1.06, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, s * 0.93, 0, 7); c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1;
  for (const [n, r] of [[4, 0.52], [0, 0.84]] as const) for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + n * Math.PI / 16); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, -s * r); c.lineTo(d * s * 0.15, -s * 0.15); c.lineTo(0, 0); c.closePath(); c.fillStyle = d < 0 ? (i === 0 && !n ? '#d8566f' : T.tinta) : T.bordaClara; c.fill(); c.lineWidth = 0.8; c.stroke(); } c.restore(); } c.restore();
  c.restore();

  // ---- a moldura de escala: um tracinho sim, um não
  const g = Math.max(4, f.figura * 0.024); c.lineWidth = 1; c.strokeStyle = T.borda; c.strokeRect(m.x - g, m.y - g, m.w + g * 2, m.h + g * 2);
  const regua = (x: number, y: number, comp: number, deitada: boolean): void => { const n = Math.round(comp / (f.figura * 0.24)), t = comp / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? T.bordaClara : T.borda; c.fillRect(deitada ? x + i * t : x, deitada ? y : y + i * t, deitada ? t : g, deitada ? g : t); } };
  regua(m.x, m.y - g, m.w, true); regua(m.x, m.y + m.h, m.w, true); regua(m.x - g, m.y, m.h, false); regua(m.x + m.w, m.y, m.h, false); c.strokeRect(m.x, m.y, m.w, m.h);

  // ---- as dobras: um lado na luz e o outro na sombra, o vinco gasto, e as beiras da folha
  const vinco = (x: number, y: number, emPe: boolean): void => { const v = 16, d = emPe ? c.createLinearGradient(x - v, 0, x + v, 0) : c.createLinearGradient(0, y - v, 0, y + v); d.addColorStop(0, 'rgba(110, 80, 35, 0)'); d.addColorStop(0.47, 'rgba(110, 80, 35, 0.16)'); d.addColorStop(0.5, 'rgba(255, 253, 244, 0.7)'); d.addColorStop(0.56, 'rgba(255, 253, 244, 0.3)'); d.addColorStop(1, 'rgba(255, 253, 244, 0)'); c.fillStyle = d; c.fillRect(emPe ? x - v : 0, emPe ? 0 : y - v, emPe ? v * 2 : W, emPe ? H : v * 2); };
  for (let i = 0; i < f.dobras; i += 2) { c.fillStyle = 'rgba(120, 86, 36, 0.045)'; c.fillRect(i * W / f.dobras, 0, W / f.dobras, H); }
  for (let i = 1; i < f.dobras; i++) vinco(i * W / f.dobras, 0, true); vinco(0, H / 2, false);
  for (let i = 1; i < f.dobras; i++) { const x = i * W / f.dobras, d = c.createRadialGradient(x, H / 2, 0, x, H / 2, 9); d.addColorStop(0, 'rgba(255, 253, 244, 0.95)'); d.addColorStop(1, 'rgba(255, 253, 244, 0)'); c.fillStyle = d; c.fillRect(x - 9, H / 2 - 9, 18, 18); }
}
const linha = (c: CanvasRenderingContext2D, q: readonly Ponto[]): void => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); };
/** passa macio pelos pontos (pelos meios de cada trecho) */
function curva(c: CanvasRenderingContext2D, q: readonly Ponto[], fechada: boolean): void {
  const n = q.length, meio = (a: Ponto, b: Ponto): Ponto => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); c.beginPath();
  if (fechada) { const i = meio(q[n - 1], q[0]); c.moveTo(i.x, i.y); for (let k = 0; k < n; k++) { const p = meio(q[k], q[(k + 1) % n]); c.quadraticCurveTo(q[k].x, q[k].y, p.x, p.y); } c.closePath(); return; }
  c.moveTo(q[0].x, q[0].y); for (let k = 1; k < n - 1; k++) { const p = k === n - 2 ? q[n - 1] : meio(q[k], q[k + 1]); c.quadraticCurveTo(q[k].x, q[k].y, p.x, p.y); } if (n === 2) c.lineTo(q[1].x, q[1].y);
}
