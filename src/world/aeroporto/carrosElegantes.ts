import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { polido, toon } from '../../core/materials';
import { fundir } from '../fundir';
import { hex, por, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { caixa, haste, pronta, rolo } from './kit';
import { brasaoDaWMB } from './mesaDoCeo';
import { escrever } from './texturasDoAeroporto';

/**
 * ============================================ OS CARROS DO ESTACIONAMENTO PREMIUM
 *
 * Dois tipos de carro, os dois com a frente em `+Z` e o chão em `y = 0`:
 *
 *  - `carroElegante(cor, tipo)`: o carro dos outros, comprido e baixo. A lataria é UMA pele
 *    costurada por fatias (a largura, a soleira, o ombro e o capô de cada ponto do
 *    comprimento), a cabine é outra, de vidro escuro com o teto na cor do carro, e a luz é
 *    um risco de ponta a ponta, na frente e atrás;
 *  - `BanheiraDoCeo`: o carro do Pibble. É uma banheira.
 */

const V = THREE.Vector3;
const semSombra = <T extends THREE.Object3D>(o: T): T => { o.userData.semSombra = true; return o; };

/** uma fatia: `z`, meia largura, soleira, ombro e o alto do meio */
type Fatia = readonly [number, number, number, number, number];

/** costura as fatias: cada uma vira meia volta de pontos, espelhada, e as duas pontas fecham em leque */
function costurar(fatias: readonly Fatia[], volta: (f: Fatia) => ReadonlyArray<readonly [number, number]>, celula?: (i: number, j: number, n: number) => boolean): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  let n = 0;
  fatias.forEach((f) => {
    const meia = volta(f), inteira = [...meia.map(([x, y]) => [x, y] as const), ...[...meia].reverse().slice(1).map(([x, y]) => [-x, y] as const)];
    n = inteira.length;
    for (const [x, y] of inteira) pos.push(x, y, f[0]);
  });
  const L = fatias.length;
  for (let i = 0; i < L - 1; i++) for (let j = 0; j < n - 1; j++) {
    if (celula && !celula(i, j, n)) continue;
    const a = i * n + j, b = a + 1, c = a + n, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  if (!celula) for (const [i, vira] of [[0, false], [L - 1, true]] as const) {
    const meio = pos.length / 3, f = fatias[i];
    pos.push(0, (f[2] + f[4]) / 2, f[0]);
    for (let j = 0; j < n - 1; j++) { const a = i * n + j; if (vira) idx.push(meio, a + 1, a); else idx.push(meio, a, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (de dentro para fora: a primeira célula do lado direito tem que olhar para `+X`)
  const nn = g.attributes.normal, pp = g.attributes.position;
  let soma = 0;
  for (let i = 0; i < pp.count; i++) soma += Math.sign(pp.getX(i)) * nn.getX(i);
  if (soma < 0) { const k = g.index!; for (let i = 0; i < k.count; i += 3) { const t = k.getX(i + 1); k.setX(i + 1, k.getX(i + 2)); k.setX(i + 2, t); } g.computeVertexNormals(); }
  return g;
}

const lataria = (f: Fatia): ReadonlyArray<readonly [number, number]> => {
  const [, w, baixo, ombro, alto] = f, h = ombro - baixo;
  return [[0, baixo], [w * 0.8, baixo], [w * 0.955, baixo + h * 0.12], [w, baixo + h * 0.42], [w * 0.985, baixo + h * 0.74], [w * 0.93, ombro - h * 0.03], [w * 0.8, ombro + (alto - ombro) * 0.55], [w * 0.45, alto - 0.004], [0, alto]];
};
const cabine = (f: Fatia): ReadonlyArray<readonly [number, number]> => {
  const [, w, baixo, , alto] = f, h = alto - baixo;
  return [[w, baixo], [w * 0.965, baixo + h * 0.42], [w * 0.86, baixo + h * 0.82], [w * 0.7, alto - h * 0.045], [w * 0.35, alto], [0, alto + h * 0.008]];
};

export type TipoDeCarro = 'seda' | 'cupe' | 'suv';
export const CARRO_ELEGANTE = { comprimento: 4.7, largura: 1.92 } as const;

const FORMAS: Record<TipoDeCarro, { corpo: Fatia[]; vidro: Fatia[]; teto: [number, number]; roda: number }> = {
  seda: {
    corpo: [[-2.34, 0.62, 0.42, 0.8, 0.82], [-2.24, 0.8, 0.31, 0.88, 0.92], [-1.95, 0.9, 0.24, 0.92, 0.99], [-1.45, 0.94, 0.2, 0.92, 1.0], [-0.7, 0.955, 0.19, 0.9, 0.98], [0.3, 0.955, 0.19, 0.88, 0.96], [1.05, 0.95, 0.19, 0.86, 0.95], [1.55, 0.935, 0.2, 0.83, 0.91], [1.95, 0.89, 0.23, 0.77, 0.83], [2.2, 0.79, 0.28, 0.69, 0.73], [2.34, 0.62, 0.36, 0.6, 0.62]],
    vidro: [[-1.86, 0.55, 0.9, 0, 1.0], [-1.45, 0.69, 0.9, 0, 1.17], [-0.95, 0.755, 0.9, 0, 1.33], [-0.4, 0.775, 0.89, 0, 1.415], [0.1, 0.77, 0.88, 0, 1.42], [0.5, 0.755, 0.87, 0, 1.35], [0.95, 0.72, 0.87, 0, 1.13], [1.32, 0.65, 0.86, 0, 0.93]],
    teto: [1, 4], roda: 0.35,
  },
  cupe: {
    corpo: [[-2.2, 0.6, 0.42, 0.78, 0.8], [-2.1, 0.8, 0.3, 0.87, 0.92], [-1.8, 0.92, 0.22, 0.91, 0.99], [-1.3, 0.965, 0.18, 0.9, 0.98], [-0.6, 0.95, 0.17, 0.85, 0.93], [0.3, 0.945, 0.17, 0.82, 0.9], [1.05, 0.955, 0.17, 0.82, 0.89], [1.55, 0.95, 0.18, 0.79, 0.85], [1.95, 0.89, 0.21, 0.71, 0.76], [2.2, 0.76, 0.26, 0.61, 0.64], [2.32, 0.58, 0.33, 0.52, 0.54]],
    vidro: [[-1.72, 0.5, 0.88, 0, 0.98], [-1.25, 0.66, 0.88, 0, 1.13], [-0.75, 0.73, 0.86, 0, 1.24], [-0.3, 0.745, 0.85, 0, 1.275], [0.1, 0.735, 0.84, 0, 1.22], [0.55, 0.7, 0.83, 0, 1.04], [0.95, 0.62, 0.82, 0, 0.87]],
    teto: [2, 3], roda: 0.36,
  },
  suv: {
    corpo: [[-2.28, 0.66, 0.46, 0.98, 1.0], [-2.18, 0.84, 0.34, 1.06, 1.1], [-1.9, 0.94, 0.28, 1.09, 1.14], [-1.4, 0.975, 0.24, 1.09, 1.15], [-0.6, 0.985, 0.23, 1.07, 1.13], [0.4, 0.985, 0.23, 1.05, 1.12], [1.1, 0.98, 0.23, 1.03, 1.12], [1.6, 0.965, 0.25, 1.0, 1.08], [2.0, 0.92, 0.28, 0.94, 1.0], [2.22, 0.82, 0.33, 0.85, 0.89], [2.34, 0.66, 0.42, 0.75, 0.77]],
    vidro: [[-2.0, 0.66, 1.08, 0, 1.2], [-1.75, 0.76, 1.08, 0, 1.55], [-1.2, 0.81, 1.07, 0, 1.7], [-0.4, 0.82, 1.06, 0, 1.745], [0.2, 0.81, 1.05, 0, 1.72], [0.6, 0.79, 1.04, 0, 1.58], [1.0, 0.75, 1.04, 0, 1.3], [1.34, 0.68, 1.03, 0, 1.08]],
    teto: [1, 5], roda: 0.4,
  },
};

/** a meia largura e as alturas da lataria num `z` qualquer */
function fatiaEm(l: readonly Fatia[], z: number): Fatia {
  let i = 0;
  while (i < l.length - 2 && l[i + 1][0] < z) i++;
  const a = l[i], b = l[i + 1], k = THREE.MathUtils.clamp((z - a[0]) / (b[0] - a[0]), 0, 1);
  return a.map((v, j) => v + (b[j] - v) * k) as unknown as Fatia;
}

/** a roda de liga: o pneu, o aro de dez raios em par e o miolo. `lados` são as faces que se veem (num carro fechado, só a de fora) */
function rodaDeLiga(r: number, l: number, aro: number = P.aeroAluminio, lados: readonly number[] = [-1, 1], g0 = 24): THREE.Group {
  const g = new THREE.Group();
  por(g, torneado([[r * 0.7, -l / 2], [r * 0.93, -l / 2], [r, -l * 0.34], [r, l * 0.34], [r * 0.93, l / 2], [r * 0.7, l / 2]], g0).rotateZ(-Math.PI / 2), P.aeroPreto);
  por(g, new THREE.CylinderGeometry(r * 0.71, r * 0.71, l * 0.6, g0 - 4).rotateZ(Math.PI / 2), P.aeroCourino);
  const raios: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 10; i++) { const a = Math.floor(i / 2) * Math.PI * 2 / 5 + (i % 2 ? 0.17 : -0.17); raios.push(new THREE.BoxGeometry(0.03, r * 0.62, r * 0.09).translate(0, r * 0.36, 0).rotateX(a)); }
  for (const s of lados) for (const raio of raios) por(g, raio.clone().translate(s * l * 0.36, 0, 0), aro);
  for (const s of lados) por(g, new THREE.TorusGeometry(r * 0.69, r * 0.045, 6, g0).rotateY(Math.PI / 2).translate(s * l * 0.42, 0, 0), aro);
  por(g, new THREE.CylinderGeometry(r * 0.15, r * 0.15, l * 0.86, 12).rotateZ(Math.PI / 2), aro);
  return g;
}

function placaDoCarro(texto: string): THREE.CanvasTexture {
  return texturaDePlaca(`aero-placa-do-carro:${texto}`, 320, 104, (c, w, h) => {
    c.fillStyle = '#f7f8f8'; c.fillRect(0, 0, w, h); c.fillStyle = hex(P.aeroMarca); c.fillRect(0, 0, w, 22);
    c.strokeStyle = hex(P.aeroGrafite); c.lineWidth = 5; c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = hex(P.aeroPreto); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, texto, w / 2, 64, 62, w - 30, 900);
  });
}

/** `longe` é o mesmo carro sem as frestas, as maçanetas e os gomos que a 25 m ninguém vê (o fim da avenida) */
export function carroElegante(cor: number, tipo: TipoDeCarro = 'seda', placa = 'WMB-4B4', longe = false): THREE.Group {
  const g = new THREE.Group(), F = FORMAS[tipo], tinta = polido(cor, { brilho: 0.34 }), vidro = polido(P.aeroCourino, { brilho: 0.62 });
  por(g, costurar(F.corpo, lataria), tinta);
  // a cabine: o vidro inteiro e, um fio por cima, a chapa do teto
  por(g, costurar(F.vidro, cabine), vidro);
  const teto = costurar(F.vidro.map(([z, w, b, o, a]) => [z, w * 1.012, b, o, a + 0.012] as const), cabine, (i, j, n) => i >= F.teto[0] && i < F.teto[1] && j >= 2 && j < n - 3);
  por(g, teto, tinta);
  // as colunas e o friso da cintura
  const friso: THREE.Vector3[] = [], friso2: THREE.Vector3[] = [];
  for (const [z, w, b] of F.vidro) { friso.push(new V(w + 0.012, b + 0.03, z)); friso2.push(new V(-w - 0.012, b + 0.03, z)); }
  for (const l of [friso, friso2]) por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), longe ? 9 : 20, 0.012, longe ? 3 : 4), P.aeroAluminio);
  const meio = F.vidro[Math.floor(F.vidro.length / 2)];
  for (const s of [-1, 1]) for (const dz of [-0.62, 0.02]) {
    const f = fatiaEm(F.vidro, meio[0] + dz), c = cabine(f);
    por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.slice(0, 4).map(([x, y]) => new V(s * (x + 0.006), y + 0.004, f[0]))), longe ? 3 : 7, 0.017, longe ? 3 : 5), P.aeroPreto);
  }
  // as portas: a fresta, a maçaneta e o retrovisor
  for (const s of [-1, 1]) {
    if (!longe) for (const z of [0.72, meio[0] - 0.36, meio[0] - 1.12]) {
      const f = fatiaEm(F.corpo, z), p = lataria(f).slice(2, 6).map(([x, y]) => new V(s * (x + 0.001), y, z));
      por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 10, 0.0065, 4), P.aeroPreto);
    }
    if (!longe) for (const z of [meio[0] - 0.2, meio[0] - 0.94]) { const f = fatiaEm(F.corpo, z); por(g, caixa(0.02, 0.024, 0.17, 0.009, 1), P.aeroAluminio, s * (f[1] * 0.99), f[3] - 0.13, z); }
    const fr = fatiaEm(F.vidro, 0.86);
    const r = por(g, new THREE.SphereGeometry(0.085, longe ? 8 : 14, longe ? 6 : 10), tinta, s * (fr[1] + 0.19), fr[2] + 0.12, 0.84); r.scale.set(1.15, 0.72, 0.85);
    por(g, caixa(0.14, 0.022, 0.05, 0.008, 1), P.aeroPreto, s * (fr[1] + 0.08), fr[2] + 0.07, 0.84);
    // a saia escura embaixo das portas
    por(g, caixa(0.05, 0.07, 1.9, 0.02, 1), P.aeroPreto, s * 0.905, F.corpo[5][2] + 0.035, -0.08);
  }
  // as rodas, com a caixa escura atrás
  const pneu = 0.23;
  for (const z of [-1.42, 1.42]) for (const s of [-1, 1]) {
    // (a caixa acompanha a lataria, que estreita para as pontas: em pé e reta, metade dela entrava na chapa)
    const w = fatiaEm(F.corpo, z)[1], [dn, dp] = [-0.4, 0.4].map((d) => fatiaEm(F.corpo, z + d)[1]);
    const arco = por(g, new THREE.CircleGeometry(F.roda + 0.075, 28, -0.36, Math.PI + 0.72), P.aeroPreto, s * (Math.max(w, (dn + dp) / 2) + 0.012), F.roda, z);
    arco.rotation.y = s * (Math.PI / 2 + Math.atan((dn - dp) / 0.8) * -1);
    const r = rodaDeLiga(F.roda, pneu, P.aeroAluminio, [s], longe ? 14 : 24);
    r.position.set(s * (w - pneu / 2 + 0.045), F.roda, z);
    g.add(r);
  }
  // a luz é um risco: branco na frente, vermelho atrás, acompanhando a curva da ponta
  const risco = (frente: boolean): THREE.BufferGeometry => {
    const pts: THREE.Vector3[] = [], l = F.corpo, A = frente ? l[l.length - 1] : l[0], B = frente ? l[l.length - 2] : l[1], y = frente ? (B[3] + A[3]) / 2 - 0.02 : A[3] - 0.03;
    for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1, x = u * B[1] * 0.93, k = Math.max(0, (Math.abs(x) - A[1] * 0.92) / (B[1] - A[1] * 0.92)); pts.push(new V(x, y, (frente ? 1 : -1) * (Math.abs(A[0]) + 0.012 - k * k * (Math.abs(A[0]) - Math.abs(B[0]) + 0.05)))); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), longe ? 14 : 28, 0.02, longe ? 3 : 5);
  };
  semSombra(por(g, risco(true), toon(0xffffff, { glow: 0.85 }))).name = 'farol-do-carro';
  semSombra(por(g, risco(false), toon(P.aeroLuzVermelha, { glow: 0.85 }))).name = 'lanterna-do-carro';
  const pf = F.corpo[F.corpo.length - 1], pt = F.corpo[0];
  por(g, caixa(1.05, 0.16, 0.08, 0.035, 1), P.aeroPreto, 0, pf[2] + 0.03, pf[0] - 0.03);
  por(g, caixa(1.15, 0.13, 0.08, 0.03, 1), P.aeroPreto, 0, pt[2] + 0.0, pt[0] + 0.018);
  for (const [z, y, k] of [[pf[0] + 0.018, pf[2] + 0.05, 0], [pt[0] - 0.012, pt[2] + 0.17, 1]] as const) { const t = semSombra(por(g, new THREE.PlaneGeometry(0.4, 0.13), toon(0xffffff, { mapa: placaDoCarro(placa) }), 0, y, z)); t.rotation.y = k * Math.PI; }
  g.userData.peca = 'carro-elegante';
  return fundir(g);
}

/** o LUMINOSO do táxi, para pousar no teto (a base em `y = 0`, a frente em `+Z`) */
export function luminosoDeTaxi(): THREE.Group {
  const g = new THREE.Group(), mapa = texturaDePlaca('aero-luminoso-de-taxi', 384, 128, (c, w, h) => {
    c.fillStyle = '#fff8dc'; c.fillRect(0, 0, w, h); c.fillStyle = hex(P.aeroPreto); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, 'TÁXI', w / 2, h * 0.56, 96, w - 40, 900);
  });
  por(g, caixa(0.5, 0.05, 0.2, 0.02, 1), P.aeroPreto, 0, 0.02, 0);
  por(g, caixa(0.62, 0.2, 0.2, 0.05, 3), toon(0xfff8dc, { glow: 0.35 }), 0, 0.14, 0);
  for (const k of [0, 1]) semSombra(por(g, new THREE.PlaneGeometry(0.5, 0.166), toon(0xffffff, { mapa }), 0, 0.14, k ? -0.102 : 0.102)).rotation.y = k * Math.PI;
  return g;
}

// ================================================================== o carro do CEO

/**
 * A BANHEIRA DO CEO: o conversível do Pibble. Uma banheira de louça de pés de garra (os pés seguram os eixos), com quatro
 * rodas de faixa branca, a grade de radiador de carro caro, dois faróis de latão, o cano do chuveiro fazendo as vezes de capota
 * e o PATINHO DE BORRACHA no lugar da estatueta do capô — que também é a buzina (`apertar()`).
 */
export class BanheiraDoCeo {
  readonly group = new THREE.Group();
  readonly patinho = new THREE.Group();
  private readonly espuma: THREE.InstancedMesh;
  private readonly lugares: Array<{ x: number; y: number; z: number; e: number }> = [];
  private aperto = 0;
  private t = 0;
  private readonly m = new THREE.Matrix4();
  private readonly p = new V();
  private readonly s = new V();
  private readonly q = new THREE.Quaternion();
  static readonly TAMANHO = { comprimento: 3.9, largura: 2.05 } as const;

  constructor() {
    const g = this.group, ouro = P.ceoOuro, louca = P.ceoLouca, corpo = new THREE.Group();
    const BASE = 0.36, LX = 0.92, LZ = 1.62;
    /** a banheira de costas altas: a beira sobe para trás */
    const sobe = (z: number): number => { const k = Math.max(0, -z / LZ + 0.1); return k * k * 0.34; };
    const bac = torneado([[0.001, 0], [0.5, 0], [0.69, 0.05], [0.84, 0.28], [0.9, 0.52], [0.99, 0.56], [1.0, 0.6], [0.98, 0.645], [0.9, 0.655], [0.84, 0.6], [0.78, 0.3], [0.6, 0.09], [0.001, 0.07]], 60);
    bac.scale(LX, 1, LZ);
    const pos = bac.attributes.position;
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0.24) pos.setY(i, pos.getY(i) + sobe(pos.getZ(i)) * Math.min(1, (pos.getY(i) - 0.24) / 0.3));
    bac.computeVertexNormals();
    por(corpo, bac, polido(louca, { brilho: 0.4 }), 0, BASE, 0);
    // o friso de latão que dá a volta, embaixo da beira
    const volta: THREE.Vector3[] = [];
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, z = Math.sin(a) * LZ * 0.9; volta.push(new V(Math.cos(a) * LX * 0.9, BASE + 0.45 + sobe(z) * 0.72, z)); }
    por(corpo, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(volta, true), 90, 0.022, 7, true), ouro);
    // os eixos, os pés de garra e as rodas de faixa branca, cada uma com o para-lama verde-azulado
    for (const [z, r] of [[1.12, 0.33], [-1.12, 0.39]] as const) {
      rolo(corpo, ouro, 0.035, 1.75, 'x', 0, r, z, 12);
      for (const s of [-1, 1]) {
        const roda = rodaDeLiga(r, 0.18, ouro);
        roda.position.set(s * 0.93, r, z);
        corpo.add(roda);
        for (const k of [-1, 1]) por(corpo, new THREE.RingGeometry(r * 0.74, r * 0.9, 34), 0xffffff, s * 0.93 + k * 0.0915, r, z).rotation.y = k * Math.PI / 2;
        por(corpo, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(s * 0.52, BASE + 0.12, z), new V(s * 0.66, BASE + 0.02, z), new V(s * 0.72, r + 0.03, z)]), 10, 0.05, 8), ouro);
        const para = new THREE.TorusGeometry(r + 0.09, 0.11, 9, 26, Math.PI * 1.02).scale(1, 1, 1.05).rotateY(Math.PI / 2);
        const q = para.attributes.position;
        for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setX(i, x * 1.25); }
        para.computeVertexNormals();
        por(corpo, para, polido(P.aeroMarca, { brilho: 0.4 }), s * 0.93, r, z);
      }
    }
    // os estribos, ligando um para-lama no outro
    for (const s of [-1, 1]) { por(corpo, caixa(0.26, 0.05, 1.25, 0.02, 2), P.aeroMarca, s * 0.93, 0.3, 0.02); for (let i = 0; i < 4; i++) por(corpo, new THREE.BoxGeometry(0.16, 0.012, 0.03), ouro, s * 0.93, 0.33, -0.3 + i * 0.2); }
    // a cara: a grade de templo, os dois faróis e o para-choque
    por(corpo, caixa(0.6, 0.56, 0.16, 0.05, 3), ouro, 0, 0.64, 1.7);
    por(corpo, caixa(0.48, 0.44, 0.05, 0.02, 1), P.aeroPreto, 0, 0.63, 1.77);
    for (let i = 0; i < 7; i++) por(corpo, caixa(0.022, 0.42, 0.03, 0.008, 1), P.aeroAluminio, -0.195 + i * 0.065, 0.63, 1.792);
    for (const s of [-1, 1]) {
      por(corpo, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(s * 0.22, 0.5, 1.62), new V(s * 0.46, 0.55, 1.62), new V(s * 0.53, 0.68, 1.6)]), 10, 0.026, 7), ouro);
      por(corpo, torneado([[0.001, -0.15], [0.07, -0.13], [0.135, -0.03], [0.15, 0.05], [0.135, 0.07], [0.12, 0.05], [0.001, 0.05]], 26).rotateX(Math.PI / 2), ouro, s * 0.53, 0.78, 1.62);
      semSombra(por(corpo, new THREE.CircleGeometry(0.122, 26), toon(P.aeroLuzQuente, { glow: 0.7 }), s * 0.53, 0.78, 1.676));
    }
    for (const [z, l] of [[1.98, 1.7], [-1.94, 1.6]] as const) { por(corpo, new THREE.CapsuleGeometry(0.05, l, 6, 14).rotateZ(Math.PI / 2), P.aeroAluminio, 0, 0.36, z); for (const s of [-1, 1]) por(corpo, caixa(0.05, 0.05, 0.42, 0.015, 1), P.aeroAluminio, s * 0.42, 0.36, z - Math.sign(z) * 0.2); }
    for (const [z, giro] of [[2.04, 0], [-2.0, Math.PI]] as const) { const t = semSombra(por(corpo, new THREE.PlaneGeometry(0.46, 0.15), toon(0xffffff, { mapa: placaDoCarro('BELLY-1') }), 0, 0.37, z)); t.rotation.y = giro; }
    for (const s of [-1, 1]) semSombra(por(corpo, new THREE.SphereGeometry(0.055, 14, 10), toon(P.aeroLuzVermelha, { glow: 0.6 }), s * 0.5, 0.62, -1.56));
    // o volante, a água e o cano do chuveiro, que sai de trás e se debruça por cima
    const vol = new THREE.Group();
    vol.position.set(-0.3, BASE + 0.72, 0.62); vol.rotation.x = -0.95;
    por(vol, new THREE.TorusGeometry(0.2, 0.021, 9, 34), P.ceoMogno); por(vol, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16).rotateX(Math.PI / 2), ouro);
    for (const a of [0.4, Math.PI - 0.4, -Math.PI / 2]) { const r = por(vol, new THREE.BoxGeometry(0.18, 0.02, 0.012), ouro, Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0); r.rotation.z = a; }
    haste(vol, ouro, 0.02, 0.36, 0, 0, 0, 10).rotation.x = Math.PI / 2;
    corpo.add(vol);
    const agua = semSombra(por(corpo, new THREE.CircleGeometry(0.83, 44).rotateX(-Math.PI / 2), polido(P.aeroTelaClara, { brilho: 0.55 }), 0, BASE + 0.5, 0));
    agua.scale.set(LX, 1, LZ);
    const cano = (pts: ReadonlyArray<readonly [number, number, number]>, r = 0.03): void => { por(corpo, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((a) => new V(...a))), 50, r, 9), ouro); };
    cano([[0.42, 0.5, -1.62], [0.42, 1.2, -1.72], [0.42, 1.86, -1.62], [0.36, 2.2, -1.2], [0.16, 2.28, -0.66], [0, 2.2, -0.34], [0, 2.06, -0.24]]);
    cano([[-0.42, 0.5, -1.62], [-0.42, 1.2, -1.72], [-0.42, 1.86, -1.62], [-0.36, 2.2, -1.2], [-0.16, 2.28, -0.66], [0, 2.2, -0.34]]);
    por(corpo, torneado([[0.001, 0], [0.2, 0], [0.215, 0.03], [0.08, 0.09], [0.035, 0.16], [0.001, 0.16]], 30), ouro, 0, 1.93, -0.22);
    for (const s of [-1, 1]) { por(corpo, new THREE.SphereGeometry(0.05, 14, 10), s < 0 ? P.aeroCoral : P.aeroTelaClara, s * 0.42, 1.36, -1.64); rolo(corpo, ouro, 0.018, 0.1, 'z', s * 0.42, 1.36, -1.68, 8); }
    // a toalha da empresa pendurada na beira, e o brasão nas duas "portas"
    const toalha = new THREE.Group();
    toalha.position.set(0.93, BASE + 0.66, -0.62);
    por(toalha, caixa(0.05, 0.62, 0.56, 0.022, 2), P.aeroCoral, 0.055, -0.3, 0); por(toalha, caixa(0.2, 0.05, 0.56, 0.022, 2), P.aeroCoral, -0.03, 0.01, 0);
    for (const y of [-0.5, -0.55]) por(toalha, new THREE.BoxGeometry(0.054, 0.018, 0.562), 0xffffff, 0.055, y, 0);
    corpo.add(toalha);
    for (const s of [-1, 1]) { const b = semSombra(por(corpo, new THREE.CircleGeometry(0.21, 36), toon(0xffffff, { mapa: brasaoDaWMB() }), s * 0.812, BASE + 0.27, 0.16)); b.rotation.set(0, s * Math.PI / 2, 0); b.rotateX(0.24); }
    corpo.userData.peca = 'banheira-do-ceo';
    g.add(fundir(corpo));
    // a espuma: o monte lá dentro e o que escorreu pela beira
    const r = sorteio(1508), N = 96;
    this.espuma = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), toon(P.espumaDeSabao), N);
    this.espuma.name = 'espuma-da-banheira';
    for (let i = 0; i < N; i++) {
      const a = r() * 6.283, fora = i > N - 14, d = fora ? 0.97 : Math.sqrt(r()) * 0.74, x = Math.cos(a) * d * LX, z = Math.sin(a) * d * LZ;
      this.lugares.push({ x: fora ? x * 1.0 : x, y: fora ? BASE + 0.62 + sobe(z) - r() * 0.22 : BASE + 0.5 + (0.75 - d) * 0.16 * r(), z, e: (fora ? 0.045 : 0.075) + r() * 0.07 });
    }
    g.add(this.espuma);
    // o patinho no bico: a estatueta do capô, e a buzina
    const am = P.aeroPlaca, d = this.patinho, mole = new THREE.Group();
    por(mole, new THREE.SphereGeometry(0.17, 24, 16), am, 0, 0.13, 0).scale.set(0.88, 0.76, 1.12);
    por(mole, new THREE.SphereGeometry(0.115, 20, 14), am, 0, 0.31, 0.08);
    por(mole, new THREE.ConeGeometry(0.06, 0.13, 14).rotateX(-Math.PI / 2 + 0.7), am, 0, 0.21, -0.18);
    por(mole, new THREE.SphereGeometry(0.052, 14, 9), P.aeroCoral, 0, 0.295, 0.2).scale.set(1.15, 0.42, 1);
    for (const s of [-1, 1]) { por(mole, new THREE.SphereGeometry(0.018, 10, 8), P.aeroPreto, s * 0.052, 0.345, 0.172); const asinha = por(mole, new THREE.SphereGeometry(0.085, 14, 10), am, s * 0.142, 0.155, -0.02); asinha.scale.set(0.32, 0.6, 1); }
    por(mole, new THREE.ConeGeometry(0.035, 0.1, 4).rotateX(Math.PI), P.aeroCoral, 0, 0.19, 0.178); por(mole, new THREE.SphereGeometry(0.018, 8, 6), P.aeroCoral, 0, 0.235, 0.165);
    d.name = 'patinho-da-buzina';
    d.position.set(0, BASE + 0.63, 1.5);
    d.add(pronta(mole, 'patinho-de-borracha'));
    g.add(d);
    g.userData.peca = 'carro-do-ceo';
    this.update(0);
  }

  /** aperta o patinho: ele amassa e volta */
  apertar(): void { this.aperto = 1; }

  update(dt: number): void {
    this.t += dt;
    this.aperto = Math.max(0, this.aperto - dt * 2.4);
    const k = this.aperto, a = k > 0.55 ? Math.sin((1 - k) / 0.45 * Math.PI / 2) : Math.sin(k / 0.55 * Math.PI / 2) * Math.cos((0.55 - k) * 16) ;
    this.patinho.scale.set(1 + a * 0.2, 1 - a * 0.42, 1 + a * 0.2);
    this.lugares.forEach((l, i) => {
      const e = l.e * (1 + Math.sin(this.t * 1.7 + i * 1.3) * 0.05);
      this.m.compose(this.p.set(l.x, l.y, l.z), this.q, this.s.set(e, e * 0.86, e));
      this.espuma.setMatrixAt(i, this.m);
    });
    this.espuma.instanceMatrix.needsUpdate = true;
  }
}

