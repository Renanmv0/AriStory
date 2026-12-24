import * as THREE from 'three';
import type { Vento } from '../../core/shaders';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../WorldBuilder';
import { beiraTorta, cascalho, mancha, type Caixa, type Distancia } from '../caminhos';
import { pintarCom, terraBatida } from '../chales/trilhas';
import { fundirComoFundo } from '../fundir';
import { macia, por, torneado } from '../moveisDaBoutique';
import { capins, lavandas, margaridas } from '../plantasDeJardim';
import { sorteio, tapeteDeGrama } from '../texturasDeChao';
import { bosque, plaquinhaDaTorre } from './campo';
import { madeiraDaEstacao } from './estacao';

/**
 * A ESTRADINHA DE TERRA do aeroportinho até os chalés: um azulejo de `VOLTA` metros que se repete para sempre (o táxi roda
 * enquanto a conversa durar, e volta ao começo do azulejo sem ninguém ver). A piada mora aí: a placa é mesmo a mesma placa.
 * A pista é uma conta (`eixo(z)`), periódica; tudo o que mora na beira é posto por ela.
 */
export const VOLTA = 162, MEIA = 2.0, PLACAS: readonly number[] = [22, 62.5, 103, 143.5];
const W = (Math.PI * 2) / VOLTA;
export const eixo = (z: number): number => 2.7 * Math.sin(W * z) + 1.15 * Math.sin(2 * W * z + 0.8);
export const rumo = (z: number): number => Math.atan(2.7 * W * Math.cos(W * z) + 2.3 * W * Math.cos(2 * W * z + 0.8));
/** o ponto a `l` metros do meio da pista (`+l` é a esquerda de quem vai) */
export const naBeira = (z: number, l: number): [number, number] => { const a = rumo(z); return [eixo(z) + Math.cos(a) * l, z - Math.sin(a) * l]; };

/** a beira torta que morre nas emendas: o azulejo casa com ele mesmo */
function semEmenda(lisa: Distancia, semente: number, largo: number, miudo: number): Distancia {
  const torta = beiraTorta(lisa, semente, largo, miudo); return (x, z) => { const d = Math.min(z, VOLTA - z) / 7, k = d <= 0 ? 0 : d >= 1 ? 1 : d * d * (3 - 2 * d), a = lisa(x, z); return a + (torta(x, z) - a) * k; };
}
function pintarOChao(w: WorldBuilder): void {
  const pista = (l: number, m: number): Distancia => (x, z) => Math.abs((x - eixo(z)) * Math.cos(rumo(z)) - l) - m, CX: Caixa = { x0: -7, z0: 0, x1: 7, z1: VOLTA };
  const camadas: Array<[number, THREE.CanvasTexture, THREE.BufferGeometry]> = [
    [P.pistaCapimClaro, cascalho(), mancha(semEmenda(pista(0, MEIA + 0.3), 91, 0.35, 0.12), CX)], [P.pistaDeTerraClara, terraBatida(2.7), mancha(semEmenda(pista(0, MEIA), 92, 0.3, 0.1), CX)],
    [P.pistaDeTerra, terraBatida(2.7), mancha(semEmenda(pista(-0.82, 0.3), 93, 0.14, 0.06), CX)], [P.pistaDeTerra, terraBatida(2.7), mancha(semEmenda(pista(0.82, 0.3), 94, 0.14, 0.06), CX)], [P.pistaCapim, tapeteDeGrama(9), mancha(semEmenda(pista(0, 0.22), 95, 0.3, 0.12), CX)],
  ];
  for (const [cor, mapa, geo] of camadas) for (const k of [-1, 0, 1]) { const d = w.patch(0, 0, 1, 1, cor, 0, 0.01, mapa); if (k === -1) pintarCom(d, geo); else { d.geometry.dispose(); d.geometry = geo; } geo.computeBoundingSphere(); d.position.z += k * VOLTA; }
}
/** a cerca de fazenda: o mourão torto e as duas tábuas, pela beira toda */
function cercaDeFazenda(l: number): THREE.Group {
  const g = new THREE.Group(), n = Math.round(VOLTA / 2.7), r = sorteio(Math.round(l * 10) + 200), mm: THREE.Matrix4[] = [], mt: THREE.Matrix4[] = [], q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) { const z = (i * VOLTA) / n, [x0, z0] = naBeira(z, l), [x1, z1] = naBeira(((i + 1) * VOLTA) / n, l), L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); mm.push(new THREE.Matrix4().compose(new THREE.Vector3(x0, 0, z0), q.setFromEuler(e.set((r() - 0.5) * 0.12, r() * 3, (r() - 0.5) * 0.12)), new THREE.Vector3(1, 0.92 + r() * 0.16, 1))); for (const y of [0.42, 0.78]) mt.push(new THREE.Matrix4().compose(new THREE.Vector3((x0 + x1) / 2, y + (r() - 0.5) * 0.05, (z0 + z1) / 2), q.setFromEuler(e.set((r() - 0.5) * 0.03, a, 0, 'YXZ')), new THREE.Vector3(1, 1, L + 0.1))); }
  for (const [geo, cor, ms] of [[new THREE.CylinderGeometry(0.055, 0.075, 1.05, 9).translate(0, 0.52, 0), P.estacaoMadeira, mm], [new THREE.BoxGeometry(0.035, 0.1, 1), P.estacaoMadeiraClara, mt]] as const) { const li = new THREE.InstancedMesh(geo, madeiraDaEstacao(cor), ms.length); ms.forEach((m, i) => li.setMatrixAt(i, m)); li.computeBoundingSphere(); g.add(li); } return g;
}
/** um rolo de feno, com a espiral na ponta */
function feno(): THREE.Group { const g = new THREE.Group(); por(g, new THREE.CylinderGeometry(0.72, 0.72, 1.15, 26).rotateX(Math.PI / 2), P.feno, 0, 0.7, 0); for (const s of [-1, 1]) for (const r of [0.18, 0.36, 0.54, 0.69]) por(g, new THREE.TorusGeometry(r, 0.028, 6, 26), P.fenoEscuro, 0, 0.7, s * 0.576); for (const z of [-0.3, 0.3]) por(g, new THREE.TorusGeometry(0.722, 0.016, 5, 30), P.fenoEscuro, 0, 0.7, z); return g; }
/** a BARRAQUINHA de laranja sem ninguém: o toldo, as caixas e o potinho das moedas */
function barraquinha(): THREE.Group {
  const g = new THREE.Group(), md = madeiraDaEstacao(P.estacaoMadeira), cl = madeiraDaEstacao(P.estacaoMadeiraClara), r = sorteio(77); for (const x of [-1.05, 1.05]) for (const z of [-0.5, 0.5]) por(g, macia(0.09, z > 0 ? 1.95 : 2.25, 0.09, 0.02), md, x, (z > 0 ? 1.95 : 2.25) / 2, z);
  por(g, macia(2.3, 0.07, 0.8, 0.02), cl, 0, 0.92, 0.15); por(g, macia(2.2, 0.55, 0.05, 0.02), cl, 0, 0.6, 0.5); for (let i = 0; i < 8; i++) { const t = por(g, macia(0.31, 0.035, 1.5, 0.012), i % 2 ? P.pneuBranco : P.birutaListra, -1.085 + i * 0.31, 2.13, 0.05); t.rotation.x = 0.29; }
  for (const x of [-0.62, 0.35]) { for (const z of [-0.12, 0.4]) por(g, macia(0.62, 0.16, 0.025, 0.008), md, x, 1.04, z); for (const s of [-1, 1]) por(g, macia(0.025, 0.16, 0.52, 0.008), md, x + s * 0.31, 1.04, 0.14); for (let i = 0; i < 12; i++) por(g, new THREE.SphereGeometry(0.082, 14, 10), i % 5 ? P.laranjaDaEstrada : P.feno, x - 0.21 + (i % 4) * 0.14 + r() * 0.02, 1.08 + (i % 3 === 1 ? 0.07 : 0), -0.02 + Math.floor(i / 4) * 0.15); }
  por(g, torneado([[0, 0], [0.075, 0], [0.085, 0.14], [0.07, 0.17], [0, 0.17]], 14), P.estacaoVidro, 0.92, 0.955, 0.25); const p = plaquinhaDaTorre('laranjas', ['LARANJA', 'pague o que achar'], 1.25); p.position.set(0, -0.36, 0.5); g.add(p); return g;
}

export interface Estradinha { /** onde estão as placas (o `z` do azulejo) */ placas: readonly number[]; update(dt: number, z: number): void }
export function montarAEstradinha(w: WorldBuilder, vento: Vento): Estradinha {
  pintarOChao(w); const r = sorteio(1212), azulejo = new THREE.Group(), pes: Array<readonly [number, number, number, 'redonda' | 'florida' | 'pinheiro']> = [];
  // as árvores: poucas no começo da beira, e mais fechadas no fundo; pinheiros aparecendo do lado do rio
  for (let i = 0; i < 34; i++) { const l = (i % 2 ? 1 : -1) * (i % 3 ? 14 + r() * 20 : 6.8 + r() * 3), [x, z] = naBeira(3 + (i / 34) * (VOLTA - 6) + r() * 3, l); pes.push([x, z, 0.95 + r() * 0.5, r() < 0.2 ? 'florida' : r() < 0.3 ? 'pinheiro' : 'redonda']); }
  /** em terços do azulejo: o que está atrás da câmera não se desenha */
  const terco = (z: number, k: number): boolean => Math.min(2, Math.floor((z / VOLTA) * 3)) === k; for (let k = 0; k < 3; k++) azulejo.add(bosque(pes.filter((p) => !(p[0] > 4 && Math.abs(p[1] - 84) < 5) && terco(p[1], k))));
  const parado = new THREE.Group(), pousar = (o: THREE.Object3D, z: number, l: number, giro: number): void => { const [x, zz] = naBeira(z, l); o.position.set(x, 0, zz); o.rotation.y = rumo(z) + giro; parado.add(o); };
  for (const z of PLACAS) { const p = plaquinhaDaTorre('chales', ['CHALÉS', 'logo ali'], 1.3); p.scale.setScalar(1.15); pousar(p, z, -3.05, Math.PI + 0.25); const [x, zz] = naBeira(z - 0.35, -2.55), o = new THREE.Group(); por(o, new THREE.SphereGeometry(0.095, 16, 12), P.laranjaDaEstrada, 0, 0.09, 0); por(o, new THREE.SphereGeometry(0.02, 8, 6), P.leafDark, 0.03, 0.175, 0); o.position.set(x, 0, zz); parado.add(o); }
  pousar(barraquinha(), 84, 4.0, -Math.PI / 2); for (const [z, l, g] of [[34, 8.5, 0.4], [36.2, 9.6, 1.3], [38, 8.1, 0.1], [118, -9, 0.7], [120.4, -8.2, 2.1], [150, 8.8, 0.9]] as const) pousar(feno(), z, l, g);
  azulejo.add(fundirComoFundo(parado), cercaDeFazenda(-4.7), cercaDeFazenda(5.6));
  const tufos = (n: number, l0: number, l1: number, e: number, s: number): Array<{ x: number; z: number; escala: number; semente: number }> => Array.from({ length: n }, (_, i) => { const lado = i % 2 ? 1 : -1, [x, z] = naBeira(1.5 + (i / n) * (VOLTA - 3) + r(), lado * (l0 + r() * (l1 - l0))); return { x, z, escala: e + r() * 0.3, semente: i * 2.7 + s }; }).filter((p) => !(p.x > eixo(p.z) && Math.abs(p.z - 84) < 3));
  const cs = tufos(22, 3.0, 4.2, 0.45, 3), ls = tufos(30, 2.9, 3.9, 0.7, 40), ms = tufos(20, 2.7, 6, 0.8, 90).map((p) => ({ ...p, raio: 0.6, quantas: 9 })); for (let k = 0; k < 3; k++) { const q = (p: { z: number }): boolean => terco(p.z, k); azulejo.add(capins(cs.filter(q), vento), lavandas(ls.filter(q), vento), margaridas(ms.filter(q), vento)); }
  azulejo.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; }); w.add(azulejo); const copias = [-1, 1].map((k) => { const c = azulejo.clone(); c.position.z = k * VOLTA; w.add(c); return c; });
  return { placas: PLACAS, update: (_dt, z) => { copias[0].visible = z < 40; } };
}
