import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { nevoa, tintaDeLuz } from '../../core/materials';
import type { Vento } from '../../core/shaders';
import { folhasSecas, troncoCaido } from '../acampamento';
import { arvore } from '../arvores';
import { fundirComoFundo } from '../fundir';
import { sorteio } from '../texturasDeChao';
import { PINTADA, geoPedra, pintada, v3 } from './kit';
import { BARRANCO, CASA, CHALES, LIMITES, LUGARES, RODA_DA_SORTE, VIP, noVovo, doRio, noVip } from './planta';
import { noEstacionamento } from './estacionamentoDeTerra';
import { noPocoDaSubida } from './pocoDaSubidaPlanta';
import { PESQUEIRO } from './pesqueiro';
import { LAMPIOES, TRILHA, naFrente } from './trilhas';
import { CAIXINHA } from './pedidoDoDiaPlanta';

/**
 * A FLORESTA em volta dos chalés: pinheiro alto fechando o fundo, bétula de casca branca, arbusto, samambaia,
 * cogumelo, flor do mato balançando, tronco caído com musgo, pedra — e, só para as câmeras de cena, a mata que some
 * na distância e as montanhas de pico nevado.
 *
 * Duas regras de lugar: ÁRVORE ALTA só no fundo (`−X` e `−Z`) e bem para lá da divisa do lado da câmera (uma de 9 m
 * esconde 13 m de chão atrás dela); e tudo pergunta à mesma conta o que está livre (o rio, a trilha, os chalés).
 *
 * Tudo é LOTE por pedaço do mapa: o que está fora da tela não é desenhado.
 */

type Tinta = (p: THREE.Vector3, face: number, c: THREE.Color) => void;
const C = (h: number): THREE.Color => new THREE.Color(h);
/** sem índice nem UV, com a cor de cada vértice */
export function tingir(g0: THREE.BufferGeometry, t: Tinta): THREE.BufferGeometry {
  const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, a = new Float32Array(p.count * 3), q = v3(0, 0, 0), c = new THREE.Color();
  if (g.attributes.uv) g.deleteAttribute('uv');
  if (!g.attributes.normal) g.computeVertexNormals();
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); t(q, Math.floor(i / 3), c); a.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const daLista = (pos: number[]): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };

// ================================================================== as espécies (só a geometria)

/** o PINHEIRO ALTO: ~9 m, o tronco à mostra embaixo e as saias em estrela caindo, a ponta clara e a barriga escura */
export function pinheiroAlto(semente: number, alto = 9, raio = 1.9, saias = 8): THREE.BufferGeometry {
  const rnd = sorteio(Math.floor(semente * 811) + 7), partes: THREE.BufferGeometry[] = [];
  const casca = C(P.casaca), cascaEscura = C(P.chaleToraEscura), fundo = C(P.pinheiroAltoFundo), meio = C(P.pinheiroAltoMeio), claro = C(P.pinheiroAltoClaro);
  partes.push(tingir(new THREE.CylinderGeometry(0.05, 0.24, alto * 0.94, 7, 3, true).translate(0, alto * 0.47, 0), (_p, f, c) => c.copy(casca).lerp(cascaEscura, (f % 3) * 0.3)));
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + rnd(); partes.push(tingir(new THREE.ConeGeometry(0.1, 0.55, 4).rotateZ(-1.15).translate(0.24, 0.08, 0).rotateY(a), (_p, _f, c) => c.copy(cascaEscura))); }
  for (let j = 0; j < saias; j++) {
    const k = j / (saias - 1), y = alto * (0.17 + k * 0.74), r = raio * (1 - Math.pow(k, 1.15) * 0.84) * (0.92 + rnd() * 0.16), cai = r * 0.42, topo = y + alto * 0.17 * (1 - k * 0.35), n = j > saias - 3 ? 7 : 9, giro = rnd() * 6, pos: number[] = [], dentro: number[] = [];
    const ponta = (i: number): [number, number, number] => { const a = giro + (i / (n * 2)) * Math.PI * 2, fora = i % 2 === 0, R = r * (fora ? 0.95 + ((i * 37) % 7) * 0.02 : 0.66); return [Math.sin(a) * R, y - (fora ? cai : cai * 0.42), Math.cos(a) * R]; };
    for (let i = 0; i < n * 2; i++) { const a = ponta(i), b = ponta((i + 1) % (n * 2)); pos.push(0, topo, 0, ...a, ...b); dentro.push(0, y + cai * 0.3, 0, ...b, ...a); }
    partes.push(tingir(daLista(pos), (p, f, c) => { const d = Math.hypot(p.x, p.z) / r; c.copy(fundo).lerp(meio, Math.min(1, d * 1.5)).lerp(claro, Math.max(0, d - 0.62) * 1.6 + (f % 5) * 0.05 + k * 0.12); }));
    partes.push(tingir(daLista(dentro), (_p, _f, c) => c.copy(fundo).multiplyScalar(0.82)));
  }
  return mergeGeometries(partes);
}
/** o pinheiro de LONGE: três cones, para a mata que só a câmera de cena vê */
function pinheiroDeLonge(): THREE.BufferGeometry {
  const fundo = C(P.pinheiroAltoFundo), claro = C(P.pinheiroAltoMeio);
  return mergeGeometries([[0.26, 1.9, 4.2], [0.5, 1.45, 3.6], [0.74, 0.95, 3.0]].map(([y, r, h]) => tingir(new THREE.ConeGeometry(r, h, 7, 1, true).translate(0, 9 * y + h * 0.32, 0), (p, f, c) => c.copy(fundo).lerp(claro, 0.35 + (f % 3) * 0.14 + p.y * 0.035))));
}

/** uma copa de tufos amassados cobertos de folhinhas (a bétula e o arbusto) */
export function copa(tufos: ReadonlyArray<readonly [number, number, number, number]>, folhas: number, tam: number, cores: readonly [number, number, number], semente: number): THREE.BufferGeometry[] {
  const rnd = sorteio(Math.floor(semente * 617) + 11), [fundo, meio, claro] = cores.map(C), partes: THREE.BufferGeometry[] = [];
  const baixo = Math.min(...tufos.map(([r, , y]) => y - r)), cima = Math.max(...tufos.map(([r, , y]) => y + r)), tom = (y: number, c: THREE.Color, extra = 0): void => { const k = (y - baixo) / (cima - baixo) + extra; if (k < 0.5) c.copy(fundo).lerp(meio, Math.max(0, k) * 2); else c.copy(meio).lerp(claro, Math.min(1, (k - 0.5) * 2)); };
  const pos: number[] = [];
  for (const [r, x, y, z] of tufos) {
    const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), d = p.getZ(i), k = 1 + (Math.sin(a * 9.1 / r + semente) * Math.cos(d * 7.7 / r + b * 5 / r)) * 0.13; n.setXYZ(i, a / r, b / r, d / r); p.setXYZ(i, a * k + x, (b < 0 ? b * 0.74 : b * 0.94) * k + y, d * k + z); }
    partes.push(tingir(g, (q, f, c) => tom(q.y, c, ((f * 7) % 5) * 0.025 - 0.1)));
    // as folhinhas pela espiral, com a ponta levantando: são elas que recortam a borda
    const quantas = Math.round(folhas * (r * r) / tufos.reduce((s, t) => s + t[0] * t[0], 0)), nor = v3(0, 0, 0), ao = v3(0, 0, 0), lado = v3(0, 0, 0), o = v3(0, 0, 0);
    for (let i = 0; i < quantas; i++) {
      const h = 1 - ((i + 0.5) / quantas) * 1.72, a = i * 2.39996 + semente, s = Math.sqrt(Math.max(0, 1 - h * h));
      nor.set(Math.cos(a) * s, h, Math.sin(a) * s); o.copy(nor).multiplyScalar(r * 0.97).add(v3(x, y, z)); if (nor.y < 0) o.y = y + (o.y - y) * 0.74;
      ao.set(rnd() - 0.5, -0.35 - rnd() * 0.5, rnd() - 0.5).addScaledVector(nor, 0.65).normalize(); lado.crossVectors(nor, ao).normalize(); const t = tam * (0.75 + rnd() * 0.5);
      const A = o.clone().addScaledVector(ao, t * 0.45).addScaledVector(lado, t * 0.33), B = o.clone().addScaledVector(ao, t * 0.45).addScaledVector(lado, -t * 0.33), D = o.clone().addScaledVector(ao, t).addScaledVector(nor, t * 0.16), M = o.clone().addScaledVector(ao, t * 0.45).addScaledVector(nor, -t * 0.08);
      pos.push(...o.toArray(), ...M.toArray(), ...A.toArray(), ...A.toArray(), ...M.toArray(), ...D.toArray(), ...o.toArray(), ...B.toArray(), ...M.toArray(), ...M.toArray(), ...B.toArray(), ...D.toArray());
    }
  }
  const sorte = Array.from({ length: 97 }, rnd);
  partes.push(tingir(daLista(pos), (q, f, c) => tom(q.y, c, 0.02 + sorte[Math.floor(f / 4) % 97] * 0.34)));
  return partes;
}

/** a BÉTULA: dois troncos brancos e finos com os riscos, a copa clara e arejada (~5 m) */
export function betula(semente: number): THREE.BufferGeometry {
  const rnd = sorteio(Math.floor(semente * 431) + 3), partes: THREE.BufferGeometry[] = [], branca = C(P.betulaBranca), risco = C(P.betulaRisco);
  const tronco = (x1: number, z1: number, h: number, r: number): void => {
    const curva = new THREE.CatmullRomCurve3([v3(x1 * 0.12, -0.05, z1 * 0.12), v3(x1 * 0.35, h * 0.35, z1 * 0.3), v3(x1 * 0.75, h * 0.7, z1 * 0.8), v3(x1, h, z1)]);
    const g = new THREE.TubeGeometry(curva, 7, r, 6), p = g.attributes.position as THREE.BufferAttribute, q = v3(0, 0, 0), k = v3(0, 0, 0);
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 7) / 7; curva.getPointAt(t, k); q.fromBufferAttribute(p, i).sub(k).multiplyScalar(1.25 - t * 0.75).add(k); p.setXYZ(i, q.x, q.y, q.z); }
    g.computeVertexNormals(); partes.push(tingir(g, (_v, f, c) => c.copy(branca).lerp(risco, f % 6 === 0 ? 0.16 : 0)));
    for (let i = 0; i < 9; i++) { const t = 0.05 + (i / 9) * 0.72 + rnd() * 0.05; curva.getPointAt(t, k); const a = rnd() * 6.28, R = r * (1.25 - t * 0.75) + 0.004; partes.push(tingir(new THREE.PlaneGeometry(0.07 + rnd() * 0.07, 0.022 + rnd() * 0.026).translate(0, 0, R).rotateY(a).translate(k.x, k.y, k.z), (_v, _f, c) => c.copy(risco))); }
  };
  tronco(0.35, 0.1, 4.1, 0.1); tronco(-0.45, -0.2, 3.5, 0.075);
  partes.push(...copa([[0.85, 0.35, 4.3, 0.1], [0.7, -0.5, 3.75, -0.25], [0.62, 0.95, 3.6, 0.3], [0.6, -0.1, 3.4, 0.6], [0.55, 0.3, 3.3, -0.65], [0.5, -0.95, 3.3, 0.25], [0.5, 0.15, 5.0, 0]], 210, 0.24, [P.leafMid, P.betulaFolha, P.betulaFolhaClara], semente));
  return mergeGeometries(partes);
}
/** o ARBUSTO da mata (~90 cm) */
export const arbusto = (semente: number, cores: readonly [number, number, number]): THREE.BufferGeometry => mergeGeometries(copa([[0.42, 0, 0.42, 0], [0.34, 0.42, 0.3, 0.12], [0.32, -0.38, 0.3, 0.16], [0.3, 0.06, 0.28, 0.42], [0.3, -0.05, 0.3, -0.36]], 120, 0.16, cores, semente));

/** a FLOR DO MATO: quatro hastes com a flor de cinco pétalas (a cor da cópia tinge a flor; a haste fica verde-oliva) */
export function florDoMato(semente: number): THREE.BufferGeometry {
  const rnd = sorteio(semente * 97 + 1), partes: THREE.BufferGeometry[] = [], verde = C(P.leafMid), miolo = C(0xffe9a8), branca = C(0xffffff);
  for (let k = 0; k < 4; k++) {
    const x = (rnd() - 0.5) * 0.34, z = (rnd() - 0.5) * 0.34, h = 0.22 + rnd() * 0.2, r = 0.055 + rnd() * 0.022, giro = rnd() * 6, tomba = 0.35 + rnd() * 0.4;
    partes.push(tingir(daLista([x - 0.008, 0, z, x + 0.008, 0, z, x, h, z, x, 0, z - 0.008, x, 0, z + 0.008, x, h, z]), (_p, _f, c) => c.copy(verde)));
    const a0 = rnd() * 6, l = 0.13; partes.push(tingir(daLista([x, 0.02, z, x + Math.cos(a0) * l + 0.02, 0.1, z + Math.sin(a0) * l, x + Math.cos(a0 + 0.4) * l * 0.7, 0.06, z + Math.sin(a0 + 0.4) * l * 0.7]), (_p, _f, c) => c.copy(verde)));
    const petalas: number[] = []; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, b = 0.5; petalas.push(0, 0, 0, Math.cos(a + b) * r * 0.75, 0.012, Math.sin(a + b) * r * 0.75, Math.cos(a) * r * 1.35, 0.004, Math.sin(a) * r * 1.35, 0, 0, 0, Math.cos(a) * r * 1.35, 0.004, Math.sin(a) * r * 1.35, Math.cos(a - b) * r * 0.75, 0.012, Math.sin(a - b) * r * 0.75); }
    const flor = mergeGeometries([tingir(daLista(petalas), (_p, f, c) => c.copy(branca).multiplyScalar(f % 2 ? 0.93 : 1)), tingir(new THREE.CircleGeometry(r * 0.36, 5).rotateX(-Math.PI / 2).translate(0, 0.016, 0), (_p, _f, c) => c.copy(miolo))]);
    partes.push(flor.rotateX(tomba).rotateY(giro).translate(x, h, z));
  }
  return mergeGeometries(partes);
}
/** o tufo de CAPIM: seis folhas em leque, dobradas no meio */
/** a SAMAMBAIA da serra: oito folhas em arco, cada uma um pente de folíolos que encurta até a ponta e clareia nela */
export function samambaia(semente: number): THREE.BufferGeometry {
  const rnd = sorteio(semente * 53 + 9), partes: THREE.BufferGeometry[] = [], escura = C(P.samambaia), clara = C(P.betulaFolhaClara), FOLHAS = 8, PARES = 9;
  for (let k = 0; k < FOLHAS; k++) {
    const a = (k / FOLHAS) * 6.283 + rnd() * 0.5, L = 0.5 + rnd() * 0.2, alto = 0.3 + rnd() * 0.14, sx = Math.sin(a), cz = Math.cos(a), pos: number[] = [], quanto: number[] = [];
    // a nervura: sobe, dobra e pende
    const em = (t: number): [number, number, number] => { const r = L * (t * 0.95 + t * t * 0.1), y = 0.03 + alto * Math.sin(Math.min(1, t * 1.02) * 2.35); return [sx * r, y, cz * r]; };
    for (let i = 0; i < PARES; i++) for (const lado of [-1, 1]) {
      const t = 0.12 + (i / PARES) * 0.84, comp = 0.15 * Math.sin(Math.min(1, t * 1.25 + 0.16) * Math.PI * 0.92) + 0.022, [x, y, z] = em(t), [x2, y2, z2] = em(Math.min(1, t + 0.085)), px = cz * lado, pz = -sx * lado, ponta: [number, number, number] = [x + (x2 - x) * 1.1 + px * comp, y - comp * 0.32, z + (z2 - z) * 1.1 + pz * comp];
      pos.push(...(lado > 0 ? [x, y, z, ...ponta, x2, y2, z2] : [x, y, z, x2, y2, z2, ...ponta])); quanto.push(t);
    }
    partes.push(tingir(daLista(pos), (_v, f, c) => c.copy(escura).lerp(clara, 0.12 + (quanto[f] ?? 0.5) * 0.5)));
  }
  return mergeGeometries(partes);
}
export function capim(): THREE.BufferGeometry {
  const rnd = sorteio(77), pos: number[] = [];
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + rnd() * 0.5, d = 0.2 + rnd() * 0.5, h = 0.2 + rnd() * 0.17, w = 0.024, x = Math.sin(a), z = Math.cos(a), t: [number, number, number] = [x * h * d * 1.4, h, z * h * d * 1.4], m: [number, number, number] = [x * 0.012, 0, z * 0.012]; pos.push(-z * w, 0, x * w, ...m, ...t, ...m, z * w, 0, -x * w, ...t); }
  return daLista(pos);
}
/** o COGUMELO: o chapéu, o pé e as pintas (o vermelho) ou a borda clara (o caramelo) */
export function cogumelo(vermelho: boolean): THREE.BufferGeometry {
  const cor = vermelho ? P.cogumeloVermelho : P.cogumeloCaramelo, partes = [
    pintada(new THREE.CylinderGeometry(0.022, 0.034, 0.12, 6, 1, true).translate(0, 0.06, 0), P.chaleCogumeloPe), pintada(new THREE.SphereGeometry(0.085, 10, 4, 0, Math.PI * 2, 0, Math.PI * 0.46).scale(1, vermelho ? 0.92 : 0.66, 1).translate(0, 0.108, 0), cor), pintada(new THREE.CircleGeometry(0.083, 10).rotateX(Math.PI / 2).translate(0, 0.117, 0), P.chaleCogumeloPe)];
  if (vermelho) for (let i = 0; i < 7; i++) { const a = i * 2.4, f = i === 0 ? 0 : 0.35 + (i % 3) * 0.32, n = v3(Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)); partes.push(pintada(new THREE.CircleGeometry(0.014 + (i % 2) * 0.005, 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), n)).translate(n.x * 0.0875, 0.108 + n.y * 0.082, n.z * 0.0875), P.betulaBranca)); }
  return mergeGeometries(partes);
}

// ================================================================== onde cada coisa pode ficar

const N_PORTA = CHALES.map((c) => naFrente(c, 4.4));
/** quanto (x, z) está longe de construção, lugar de ficar e porta (negativo: em cima) */
function longeDasCoisas(x: number, z: number): number {
  let d = Infinity;
  for (const c of CHALES) d = Math.min(d, Math.hypot(x - c.x - Math.sin(c.giro) * 0.8, z - c.z - Math.cos(c.giro) * 0.8) - 4.1);
  for (const [px, pz] of N_PORTA) d = Math.min(d, Math.hypot(x - px, z - pz) - 1.7);
  d = Math.min(d, Math.max(Math.abs(x - CASA.x) - CASA.fora - 0.7, Math.abs(z - CASA.z) - CASA.fundo - 0.9));
  for (const [q, r] of [[LUGARES.fogueira, 3.4], [LUGARES.ofuro, 2.2], [LUGARES.rede, 2.3], [LUGARES.portico, 3.6], [LUGARES.prainha, 2.4], [LUGARES.roendo, 2.6], [LUGARES.mirante, 1.6], [LUGARES.mural, 2.9], [ANEL, 3.9]] as const) d = Math.min(d, Math.hypot(x - q.x, z - q.z) - r);
  for (const [lx, lz] of LAMPIOES) d = Math.min(d, Math.hypot(x - lx, z - lz) - 0.4);
  const Q = PESQUEIRO, dx = x - Q.x, dz = z - Q.z, a = dx * Q.ux + dz * Q.uz, b = dz * Q.ux - dx * Q.uz; d = Math.min(d, Math.max(a - Q.fora - 0.5, Math.abs(b) - Q.largura / 2 - 1.0));
  if (x > 11 && z < -8) { const [a, b] = noVip(x, z); d = Math.min(d, Math.max(Math.abs(a - 1.6) - 6.3, Math.abs(b - 1.6) - 6.4)); }
  const D = RODA_DA_SORTE.deque; for (const [X, Z] of [[x, z], noVovo(x, z)]) d = Math.min(d, Math.max(Math.abs(X - (D.x0 + D.x1) / 2) - (D.x1 - D.x0) / 2 - 0.5, Math.abs(Z - (D.z0 + D.z1) / 2) - (D.z1 - D.z0) / 2 - 0.5));
  return d;
}
/** livre para planta: fora do rio, da trilha e das construções, com `folga` */
export function livreNaMata(x: number, z: number, folga = 0.3): boolean {
  return TRILHA(x, z) > folga + 0.35 && longeDasCoisas(x, z) > folga && doRio(x, z).fora > BARRANCO + folga - 0.2;
}
/** a pedra da cachoeira: nada nasce em cima dela */
const naCachoeira = (x: number, z: number, m = 0): boolean => z < -28.5 + m && z > -47 && x > -13.5 - m && x < 20 + m;
const dentro = (x: number, z: number, m = 0): boolean => x > LIMITES.x0 - m && x < LIMITES.x1 + m && z > LIMITES.z0 - m && z < LIMITES.z1 + m;

/** um cogumelo da roda, com a altura que ele tem no lote (a casca acesa veste ele) */
export interface CogumeloDaRoda extends PostoNaMata { alto: number }
export interface PostoNaMata { x: number; z: number; e: number; giro: number; tipo: number }

/** sorteia até `quantos` pontos na caixa, a `min` um do outro, onde `pode` deixar */
function espalhar(semente: number, quantos: number, [x0, z0, x1, z1]: readonly [number, number, number, number], min: number, pode: (x: number, z: number) => boolean, ja: PostoNaMata[] = [], tamanhos: readonly [number, number] = [0.85, 1.25]): PostoNaMata[] {
  const rnd = sorteio(semente), lista: PostoNaMata[] = [];
  for (let i = 0; i < quantos * 14 && lista.length < quantos; i++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), e = tamanhos[0] + rnd() * (tamanhos[1] - tamanhos[0]), giro = rnd() * 6.28, tipo = rnd();
    if (!pode(x, z) || lista.some((q) => Math.hypot(q.x - x, q.z - z) < min) || ja.some((q) => Math.hypot(q.x - x, q.z - z) < min * 0.8)) continue;
    lista.push({ x, z, e, giro, tipo });
  }
  // (o que cairia em cima das carpas de pano, da fonte e da tina do Ofurô Lotado é sorteado, e só não nasce: o resto da mata não anda)
  return lista.filter((q) => Math.hypot(q.x - LUGARES.carpas.x, q.z - LUGARES.carpas.z) > 0.75 && Math.hypot(q.x - LUGARES.fonte.x, q.z - LUGARES.fonte.z) > 1.75 && Math.hypot(q.x - LUGARES.lotado.x - 0.4, q.z - LUGARES.lotado.z - 0.5) > 1.95 && Math.hypot(q.x - CAIXINHA.x, q.z - CAIXINHA.z) > 0.8 && !noPocoDaSubida(q.x, q.z, 0.15));
}

// ================================================================== a floresta montada

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), PV = v3(0, 0, 0), SV = v3(1, 1, 1), COR = new THREE.Color();
/** um lote de cópias em pé no chão; `cor` tinge cada uma */
/** quanto a cópia `i` de um lote é mais alta ou mais baixa que as outras */
const esticada = (i: number): number => 0.93 + ((i * 13) % 7) * 0.024;
function lote(geo: THREE.BufferGeometry, mat: THREE.Material, lista: readonly PostoNaMata[], cor?: (p: PostoNaMata, i: number) => number, y = 0, semSombra = false): THREE.InstancedMesh | null {
  if (!lista.length) return null;
  const m = new THREE.InstancedMesh(geo, mat, lista.length);
  lista.forEach((p, i) => { Q.setFromEuler(E.set(0, p.giro, 0)); M.compose(PV.set(p.x, y, p.z), Q, SV.set(p.e, p.e * esticada(i), p.e)); m.setMatrixAt(i, M); m.setColorAt(i, COR.setHex(cor ? cor(p, i) : 0xffffff)); });
  m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.castShadow = !semSombra; m.receiveShadow = true;
  if (semSombra) m.userData.semSombra = true;
  return m;
}
/** separa por pedaço do mapa (o que está fora da tela não se desenha) */
function porPedaco(lista: readonly PostoNaMata[], lado = 26): PostoNaMata[][] {
  const mapa = new Map<string, PostoNaMata[]>();
  for (const p of lista) { const k = `${Math.floor(p.x / lado)}|${Math.floor(p.z / lado)}`; const l = mapa.get(k); if (l) l.push(p); else mapa.set(k, [p]); }
  return [...mapa.values()];
}

export interface FlorestaPronta { /** os quinze da roda, na ordem da volta (a luz deles: `rodaDeCogumelos.ts`) */ anelDeCogumelos: readonly CogumeloDaRoda[]; /** (a Villa Koisa) os da roda somem: criaram perna */ mostrarOAnel(sim: boolean): void; /** o que vai para o mundo */ grupo: THREE.Group; /** só para as câmeras de cena: a mata que some, as montanhas */ longe: THREE.Group; /** onde tem tronco no caminho de quem anda: [x, z, raio] */ troncos: ReadonlyArray<readonly [number, number, number]>; /** os troncos caídos de sentar: [x, z, giro, comprimento] */ bancos: ReadonlyArray<readonly [number, number, number, number]> }

/** os TRONCOS CAÍDOS, à mão: [x, z, giro, comprimento, raio] */
export const TRONCOS_CAIDOS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [-19.4, 22.6, 0.4, 3.0, 0.27], [-24.4, 0.6, -0.5, 2.4, 0.22], [-19.8, -13.4, 0.9, 3.4, 0.3], [18.6, 6.2, -0.35, 2.6, 0.24], [24.6, 8.4, 0.55, 2.8, 0.25], [10.4, 13.4, 1.0, 2.2, 0.2], [14.9, -20.6, 0.8, 2.6, 0.26], [-13.2, 28.6, -0.25, 2.6, 0.24], [24.0, 19.0, 0.5, 2.6, 0.23],
];

export function floresta(vento: Vento): FlorestaPronta {
  const grupo = new THREE.Group(), longe = new THREE.Group(), troncos: Array<[number, number, number]> = [];
  grupo.name = 'floresta'; longe.name = 'mata-de-longe';
  const poe = (m: THREE.Object3D | null): void => { if (m) grupo.add(m); };
  const naAgua = (x: number, z: number, f: number): boolean => doRio(x, z).fora < f;
  // ---------------------------------------------- os pinheiros altos: o paredão do fundo, os cantos e a divisa de cá
  const fundo = (x: number, z: number): boolean => TRILHA(x, z) > 2.2 && (x < -31.4 || z < -30.2 || (x < -15 && z < -20.5 && x + z < -39.5) || (x > 15.5 && z < -24.5)) && !naCachoeira(x, z, 1.5) && !naAgua(x, z, 3.4) && (!dentro(x, z) || livreNaMata(x, z, 0.8));
  const altos = [
    ...espalhar(101, 92, [-47, -47, 46, 40], 2.7, (x, z) => fundo(x, z) && z < 36, [], [0.78, 1.2]),
    ...espalhar(102, 46, [38, -30, 56, 52], 3.0, (x, z) => (x > 40.5 || z > 43) && !naAgua(x, z, 4.5), [], [0.7, 1.05]),
    ...espalhar(106, 34, [-34, -66, 44, -47], 3.0, (x, z) => Math.abs(x - 3.2) > 1 || z < -52, [], [0.85, 1.2]),
    ...espalhar(103, 40, [-46, 42, 44, 56], 3.0, (x, z) => !naAgua(x, z, 4.5), [], [0.7, 1.05]),
  ];
  // (o estacionamento de terra: o sorteio é o de sempre, e o que cai nele, ou entre ele e a câmera, não entra no mundo)
  const fora = (folga: number, alto = 0) => (p: PostoNaMata): boolean => !noEstacionamento(p.x, p.z, folga, alto) && !noPocoDaSubida(p.x, p.z, folga, alto), altosDeVerdade = [...altos.filter(fora(1.7, 13)), ...espalhar(107, 74, [-80, -10, -46.5, 50], 2.9, (x, z) => !noEstacionamento(x, z, 2.4, 13), [], [0.8, 1.2])];
  // (e o mato do lado de fora da cerca dele)
  const naVolta = (a: number, b: number) => (x: number, z: number): boolean => x < LIMITES.x0 - 1.5 && !noEstacionamento(x, z, a) && noEstacionamento(x, z, b);
  const tonsDePinheiro = [0xffffff, 0xeef6ea, 0xe2f0ec, 0xfff6e2, 0xf2f8e6];
  const geoA = pinheiroAlto(1), geoB = pinheiroAlto(2.3, 9.8, 1.6, 9), pintado = PINTADA();
  for (const parte of porPedaco(altosDeVerdade, 30)) for (const [g, f] of [[geoA, (p: PostoNaMata) => p.tipo < 0.56], [geoB, (p: PostoNaMata) => p.tipo >= 0.56]] as const) poe(lote(g, pintado, parte.filter(f), (p) => tonsDePinheiro[Math.floor(p.tipo * 97) % 5]));
  for (const p of altosDeVerdade) if (dentro(p.x, p.z, 1)) troncos.push([p.x, p.z, 0.42 * p.e]);
  // ---------------------------------------------- as bétulas e as árvores de folha: baixas, em lugar escolhido
  const aMao: ReadonlyArray<readonly [number, number, number, 'b' | 'r' | 'f']> = [
    [-13.8, 12.6, 1.0, 'b'], [-12.6, 14.0, 0.82, 'b'], [-29.2, 0.4, 1.15, 'b'], [-30.2, 13.4, 1.05, 'b'], [-20.6, -8.8, 0.95, 'b'], [27.6, 8.9, 1.05, 'b'], [29.0, 10.6, 0.85, 'b'], [14.6, -24.0, 0.9, 'b'], [30.8, -8.2, 1.0, 'b'], [32.4, 27.0, 1.0, 'b'], [19.6, 31.6, 0.86, 'b'], [-17.6, 31.0, 1.0, 'b'], [-4.0, 30.6, 0.95, 'b'], [19.6, 10.6, 0.8, 'b'],
    [-31.8, 27.6, 1.15, 'r'], [-24.4, 30.6, 0.95, 'f'], [-12.0, -14.4, 1.0, 'r'], [-15.8, -13.2, 0.85, 'f'], [30.7, -5.4, 0.9, 'f'], [14.6, -17.4, 0.8, 'r'], [25.4, 16.2, 1.0, 'r'], [22.6, 15.4, 0.95, 'f'], [-30.4, -4.4, 1.0, 'r'], [-11.2, -20.6, 1.1, 'r'], [-14.6, -24.4, 1.15, 'f'],
  ];
  const beirada = espalhar(104, 34, [-46, 33.5, 40, 42], 3.0, (x, z) => (z > 37 || x < -31.5) && !naAgua(x, z, 3.4), [], [0.8, 1.1]).concat(espalhar(105, 20, [34.5, -28, 40, 44], 3.0, (x, z) => !naAgua(x, z, 3.4), [], [0.8, 1.1]));
  const porTipo = { b: [] as PostoNaMata[], r: [] as PostoNaMata[], f: [] as PostoNaMata[] };
  aMao.forEach(([x, z, e, t], i) => { if (noEstacionamento(x, z, 1.2, 8) || noPocoDaSubida(x, z, 1.2, 8)) return; porTipo[t].push({ x, z, e, giro: i * 1.7, tipo: (i * 0.37) % 1 }); troncos.push([x, z, 0.34 * e]); });
  beirada.filter(fora(1.4, 9)).forEach((p) => porTipo[p.tipo < 0.5 ? 'b' : p.tipo < 0.82 ? 'r' : 'f'].push(p));
  const daArvore = (t: 'redonda' | 'florida', s: number): THREE.BufferGeometry => { let g: THREE.BufferGeometry | null = null; arvore(t, 1, s).traverse((o) => { if (o instanceof THREE.Mesh && !g) g = o.geometry as THREE.BufferGeometry; }); return g!; };
  for (const [t, geo] of [['b', betula(1)], ['r', daArvore('redonda', 0.31)], ['f', daArvore('florida', 0.62)]] as const) for (const parte of porPedaco(porTipo[t], 34)) poe(lote(geo, pintado, parte));
  // ---------------------------------------------- os arbustos: na beira do mato e na divisa de cá
  const naDivisa = (x: number, z: number): boolean => { if (TRILHA(x, z) < 0.9) return false; const f = Math.max(LIMITES.x0 - x, x - LIMITES.x1, LIMITES.z0 - z, z - LIMITES.z1); return f > 0.4 && f < 4.6 && !naCachoeira(x, z, 1) && !naAgua(x, z, 2.3); };
  const arbustos = [...espalhar(201, 130, [-36, -34, 36, 38], 1.35, naDivisa, altos, [0.95, 1.7]), ...espalhar(202, 46, [LIMITES.x0, LIMITES.z0, LIMITES.x1, LIMITES.z1], 2.6, (x, z) => livreNaMata(x, z, 0.45) && (TRILHA(x, z) < 3.4 || longeDasCoisas(x, z) < 1.6), altos, [0.6, 0.95])];
  const verdes: ReadonlyArray<readonly [number, number, number]> = [[P.pinheiroAltoMeio, P.leafMid, P.leafLight], [P.leafDark, P.pinheiroAltoClaro, P.betulaFolha]];
  const moitas = [...arbustos.filter(fora(0.9, 3)), ...espalhar(207, 34, [-66, 8, -31, 38], 1.9, naVolta(1.7, 6), altosDeVerdade, [0.7, 1.35])]; verdes.forEach((v, i) => { const geo = arbusto(i + 1.4, v); for (const parte of porPedaco(moitas.filter((p) => (p.tipo < 0.5 ? 0 : 1) === i), 30)) poe(lote(geo, pintado, parte)); });
  for (const p of moitas) if (dentro(p.x, p.z, 0.5) && p.e > 0.6) troncos.push([p.x, p.z, 0.5 * p.e]);
  // ---------------------------------------------- as samambaias, os cogumelos, o capim e as flores
  const samb = espalhar(301, 84, [-34, -30.5, 33, 35], 1.5, (x, z) => (dentro(x, z) ? livreNaMata(x, z, 0.25) : naDivisa(x, z)) && !naCachoeira(x, z), arbustos, [1.15, 1.9]);
  const geoSamb = [samambaia(1), samambaia(2)];
  for (const parte of porPedaco([...samb.filter(fora(0.45)), ...espalhar(307, 26, [-62, 8, -31, 36], 1.6, naVolta(1.3, 5), moitas, [1.1, 1.8])], 34)) geoSamb.forEach((geo, i) => poe(lote(geo, vento.material(0xffffff, { corPorVertice: true }), parte.filter((_p, n) => n % 2 === i), undefined, 0.01)));
  const rnd = sorteio(303), cogs: PostoNaMata[] = [], pes = espalhar(302, 26, [LIMITES.x0, LIMITES.z0, LIMITES.x1, LIMITES.z1], 3.2, (x, z) => livreNaMata(x, z, 0.2));
  for (const p of pes) for (let i = 0; i < 4 + p.tipo * 4; i++) { const a = rnd() * 6.28, d = 0.12 + rnd() * 0.34; cogs.push({ x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, e: 0.75 + rnd() * 1.25, giro: rnd() * 6, tipo: p.tipo }); }
  // o anel de cogumelos no canto escondido da mata
  for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2; cogs.push({ x: ANEL.x + Math.cos(a) * ANEL.r * (0.96 + rnd() * 0.08), z: ANEL.z + Math.sin(a) * ANEL.r * (0.96 + rnd() * 0.08), e: 1.35 + rnd() * 0.9, giro: rnd() * 6, tipo: i % 3 === 2 ? 0.9 : 0.1 }); }
  const lotesDeCogumelo = [true, false].map((verm) => { const l = lote(cogumelo(verm), pintado, cogs.filter((p) => (p.tipo < 0.55) === verm), undefined, -0.01)!; poe(l); return { l, todos: l.count, doAnel: cogs.slice(-15).filter((p) => (p.tipo < 0.55) === verm).length }; });
  const flores = espalhar(401, 620, [LIMITES.x0 - 1, LIMITES.z0, LIMITES.x1 + 2, LIMITES.z1 + 3], 0.45, (x, z) => { if (!livreNaMata(x, z, 0)) return false; const q = Math.sin(x * 0.42 + 1.3) * Math.cos(z * 0.37 - 0.6) + Math.sin((x + z) * 0.21) * 0.5; return q > 0.12; }, [], [1.15, 1.95]);
  const coresDeFlor = [P.florDaMataRosa, P.florDaMataLilas, P.florDaMataBranca, P.florDaMataAmarela, P.florDaMataAzul];
  const corDaMoita = (p: PostoNaMata): number => { const k = Math.floor((Math.sin(p.x * 0.33 + 4) + Math.cos(p.z * 0.29)) * 1.7 + 5); return coresDeFlor[(k + (p.tipo > 0.78 ? 2 : 0)) % 5]; };
  const geoFlor = [florDoMato(1), florDoMato(2)];
  for (const parte of porPedaco([...flores.filter(fora(0.1)), ...espalhar(407, 170, [-66, 6, -31, 38], 0.5, (x, z) => naVolta(0.9, 6.5)(x, z) && Math.sin(x * 0.55) * Math.cos(z * 0.5) + Math.sin((x - z) * 0.3) * 0.5 > 0, [], [1.1, 1.8])], 32)) geoFlor.forEach((g, i) => poe(lote(g, vento.material(0xffffff, { corPorVertice: true }), parte.filter((_p, n) => n % 2 === i), corDaMoita, 0, true)));
  const tufos = espalhar(402, 2100, [LIMITES.x0 - 2, LIMITES.z0, LIMITES.x1 + 3, LIMITES.z1 + 4], 0.3, (x, z) => doRio(x, z).fora > BARRANCO - 0.7 && !naCachoeira(x, z) && TRILHA(x, z) > 0.5 && longeDasCoisas(x, z) > -0.1, [], [0.9, 1.9]);
  const verdesDoCapim = [P.leafMid, P.leafLight, P.gramaDaSerra, P.grassDark, P.betulaFolha], geoCapim = capim();
  for (const parte of porPedaco([...tufos.filter(fora(0.1)), ...espalhar(408, 620, [-68, 4, -31, 40], 0.42, naVolta(0.45, 8.5), [], [0.9, 1.8])], 32)) poe(lote(geoCapim, vento.material(0xffffff), parte, (p) => verdesDoCapim[Math.floor(p.tipo * 5) % 5], -0.02, true));
  // ---------------------------------------------- as pedras, os troncos caídos e a folha seca
  const parado = new THREE.Group(), pedras: THREE.BufferGeometry[] = [];
  const nasPedras = [...espalhar(501, 44, [-33, -30, 33, 35], 3.0, (x, z) => (dentro(x, z) ? livreNaMata(x, z, 0.5) : naDivisa(x, z)), arbustos, [0.26, 0.62])];
  nasPedras.forEach((p, i) => { if (noEstacionamento(p.x, p.z, 0.8) || noPocoDaSubida(p.x, p.z, 0.8)) return; pedras.push(geoPedra(p.e, i * 1.31, { achata: 0.68, musgo: 0.55 }).translate(p.x, p.e * 0.3, p.z)); if (i % 2) pedras.push(geoPedra(p.e * 0.5, i * 2.7, { achata: 0.7, musgo: 0.45 }).translate(p.x + p.e * 1.15, p.e * 0.14, p.z + p.e * 0.4)); if (dentro(p.x, p.z) && p.e > 0.34) troncos.push([p.x, p.z, p.e * 0.95]); });
  parado.add(new THREE.Mesh(mergeGeometries(pedras), pintado));
  for (const [x, z, giro, comp, r] of TRONCOS_CAIDOS) { const t = troncoCaido(comp, r); t.position.set(x, 0, z); t.rotation.y = giro; parado.add(t); }
  parado.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
  poe(fundirComoFundo(parado));
  poe(folhasSecas(260, (s) => { const x = LIMITES.x0 + s() * 60, z = LIMITES.z0 + s() * 60; return livreNaMata(x, z, -0.3) ? [x, z] : null; }, 9));
  // ---------------------------------------------- a sombra mole da mata: o chão escurece embaixo das árvores, num lote
  const manchas = [...altosDeVerdade.filter((p) => dentro(p.x, p.z, 9)).map((p) => ({ ...p, e: p.e * 7.4 })), ...[...porTipo.b, ...porTipo.r, ...porTipo.f].filter((p) => dentro(p.x, p.z, 7)).map((p) => ({ ...p, e: p.e * 5.2 })), ...moitas.map((p) => ({ ...p, e: p.e * 2.6 })), ...CHALES.map((c) => ({ x: c.x, z: c.z, e: 11, giro: 0, tipo: 0 })), { x: VIP.x, z: VIP.z, e: 14, giro: 0, tipo: 0 }, { x: VIP.x + 4.6, z: VIP.z - 1.6, e: 12, giro: 0, tipo: 0 }, { x: CASA.x - 6.8, z: CASA.z, e: 15, giro: 0, tipo: 0 }, { x: CASA.x + 6.8, z: CASA.z, e: 15, giro: 0, tipo: 0 }];
  const sombra = lote(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), tintaDeLuz(P.sombraDaMata, 0.5), manchas, undefined, 0.006, true);
  if (sombra) { sombra.receiveShadow = false; sombra.renderOrder = 2; poe(sombra); }
  const agulhas = lote(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), nevoa(P.agulhasSecas, 0.42), altosDeVerdade.filter((p) => dentro(p.x, p.z, 9)).map((p) => ({ ...p, e: p.e * 5.4 })), undefined, 0.004, true);
  if (agulhas) { agulhas.receiveShadow = false; agulhas.renderOrder = 1; poe(agulhas); }
  // ---------------------------------------------- longe: a mata que some e as montanhas (só nas câmeras de cena)
  const anel: PostoNaMata[] = [], r2 = sorteio(606);
  for (let i = 0; i < 420; i++) { const a = r2() * 6.283, d = 56 + Math.pow(r2(), 0.8) * 74, x = Math.sin(a) * d, z = Math.cos(a) * d; if (!naAgua(x, z, 7)) anel.push({ x, z, e: 1.0 + r2() * 0.75, giro: r2() * 6, tipo: r2() }); }
  const geoLonge = pinheiroDeLonge(); for (const parte of porPedaco(anel, 75)) { const l = lote(geoLonge, pintado, parte, (p) => tonsDePinheiro[Math.floor(p.tipo * 5)], -0.4, true); if (l) { l.receiveShadow = false; longe.add(l); } }
  longe.add(montanhas());
  return { grupo, longe, troncos, mostrarOAnel: (sim) => { for (const q of lotesDeCogumelo) q.l.count = sim ? q.todos : q.todos - q.doAnel; }, anelDeCogumelos: cogs.slice(-15).map((p) => ({ ...p, alto: esticada(cogs.filter((q) => (q.tipo < 0.55) === (p.tipo < 0.55)).indexOf(p)) })), bancos: TRONCOS_CAIDOS.map(([x, z, g, c]) => [x, z, g, c] as const) };
}

/** o anel de cogumelos, no canto do fundo (um lugar para achar) */
export const ANEL = { x: -21.6, z: -23.6, r: 1.25 } as const;

/** as MONTANHAS: três fileiras de picos, a de trás mais clara e com neve; uma malha */
function montanhas(): THREE.Mesh {
  const rnd = sorteio(909), partes: THREE.BufferGeometry[] = [], neve = C(P.serraNeve);
  for (const [d, n, alto, largo, cor] of [[150, 17, 26, 34, P.serraPerto], [190, 15, 48, 46, P.serraMeio], [232, 13, 78, 62, P.serraLonge]] as const) for (let i = 0; i < n; i++) {
    const a = ((i + rnd() * 0.6) / n) * Math.PI * 2, h = alto * (0.68 + rnd() * 0.6), r = largo * (0.8 + rnd() * 0.4), g = new THREE.ConeGeometry(r, h, 7, 4, true), p = g.attributes.position as THREE.BufferAttribute, base = C(cor), k = rnd() * 9;
    for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), t = Math.atan2(x, z), f = 1 + Math.sin(t * 3 + k) * 0.13 + Math.sin(t * 5 + y * 0.12 + k) * 0.12; p.setXYZ(j, x * f, y + Math.sin(t * 4 + k) * h * 0.03, z * f); }
    const q = g.toNonIndexed(); q.computeVertexNormals();
    partes.push(tingir(q, (v, f, c) => { const alt = v.y / h + 0.5; c.copy(base).multiplyScalar(0.96 + (f % 4) * 0.025); if (d > 160 && alt > 0.68 + ((f * 5) % 3) * 0.05) c.lerp(neve, 0.9); }).translate(Math.sin(a) * d, h / 2 - 5, Math.cos(a) * d));
  }
  const m = new THREE.Mesh(mergeGeometries(partes), PINTADA());
  m.userData.semSombra = true; m.frustumCulled = false; m.name = 'montanhas';
  return m;
}
