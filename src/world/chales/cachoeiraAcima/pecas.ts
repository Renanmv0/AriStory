import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../../palette';
import { sorteio } from '../../texturasDeChao';
import { arbusto, tingir } from '../floresta';
import { geoPedra, pintada } from '../kit';

/**
 * AS PEÇAS EM QUE SE PISA (e as que se pega) na Cachoeira Acima. Toda peça de pisar tem o TOPO em `y = 0`, que é a altura
 * do pé; o resto dela mora na água. São só geometria, com a cor nos vértices: quem desenha é um lote por peça.
 */
const PASSO = 1.3, C = (h: number): THREE.Color => new THREE.Color(h);

/** o TRONCO de `casas` casas, deitado no X: a casca em sulcos, os anéis nas pontas, o musgo no lombo e um toco de galho */
export function geoTronco(casas: number, podre = false): THREE.BufferGeometry {
  const L = casas * PASSO - 0.12, R = 0.33, N = 12, S = Math.max(4, casas * 4), rnd = sorteio(casas * 17 + (podre ? 5 : 1)), pos: number[] = [], partes: THREE.BufferGeometry[] = [];
  const casca = C(podre ? P.subidaPodre : P.subidaTronco), claro = C(podre ? P.subidaPodreClaro : P.subidaTroncoClaro), escura = C(P.casaca), musgo = C(P.musgo), musgoClaro = C(P.musgoClaro);
  const ponto = (i: number, j: number): [number, number, number] => { const t = i / S, a = (j / N) * Math.PI * 2, sulco = j % 2 ? 0.955 : 1.02, boca = i === 0 || i === S ? 1.03 : 1, torto = podre ? Math.sin(t * 9 + casas) * 0.022 : Math.sin(t * 4 + casas) * 0.012, r = R * sulco * boca * (1 + Math.sin(t * 13 + j) * 0.012); return [(t - 0.5) * L, Math.sin(a) * r - R * 0.97 + torto, Math.cos(a) * r]; };
  for (let i = 0; i < S; i++) for (let j = 0; j < N; j++) { const a = ponto(i, j), b = ponto(i + 1, j), c = ponto(i + 1, j + 1), d = ponto(i, j + 1); pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const n = g.attributes.normal, tons = Array.from({ length: 61 }, rnd);
  // a cor corre no comprido (uma faixa por sulco, com manchas largas): por triângulo, a casca virava tábua xadrez
  partes.push(tingir(g, (p, f, c) => {
    const quad = Math.floor(f / 2), j = quad % N, q = tons[(j * 7 + Math.floor(Math.floor(quad / N) / 3) * 5) % 61], alto = n.getY(f * 3), luz = Math.max(0, alto);
    c.copy(casca).lerp(j % 2 ? escura : claro, 0.16 + q * 0.2).lerp(claro, luz * luz * 0.42).lerp(escura, alto < 0.25 ? 0.42 - alto * 0.5 : 0);
    if (alto > 0.62 && Math.sin(p.x * 2.1 + casas) + Math.sin(p.x * 5.3) * 0.4 > (podre ? 0.1 : 0.86)) c.lerp(musgo, 0.72).lerp(musgoClaro, 0.2 + q * 0.4);
  }));
  for (const l of [-1, 1]) for (const [r, cor, sai] of [[R * 0.97, podre ? P.subidaPodreClaro : P.subidaTroncoCorte, 0.004], [R * 0.66, podre ? P.subidaPodre : P.subidaTroncoClaro, 0.01], [R * 0.52, podre ? P.subidaPodreClaro : P.subidaTroncoCorte, 0.016], [R * 0.2, podre ? P.casaca : P.subidaTronco, 0.022]] as const) partes.push(pintada(new THREE.CircleGeometry(r, N).rotateY(l * Math.PI / 2).translate(l * (L / 2 + sai), -R * 0.97, 0), cor));
  if (podre) { // as rachaduras escuras, o furo de pica-pau e os cogumelinhos: dá para ver de longe que ele não aguenta
    for (let i = 0; i < casas * 2; i++) { const x = (i + 0.5) / (casas * 2) * L - L / 2, z = (rnd() - 0.5) * 0.24; const f = new THREE.BufferGeometry(), a = 0.16 + rnd() * 0.1; f.setAttribute('position', new THREE.Float32BufferAttribute([x - a, 0.012, z, x, 0.02, z + 0.04, x + a, 0.012, z + 0.02, x - a, 0.012, z, x + a, 0.012, z + 0.02, x, 0.02, z - 0.03], 3)); f.computeVertexNormals(); partes.push(pintada(f, P.casaca)); }
    for (let i = 0; i < casas; i++) { const x = (i - (casas - 1) / 2) * PASSO + 0.44; for (const [dx, dz, e] of [[0, 0.26, 1], [0.1, 0.3, 0.7]] as const) partes.push(pintada(new THREE.CylinderGeometry(0.02, 0.026, 0.12 * e, 5).translate(x + dx, -0.03, dz), P.cogumeloPe), pintada(new THREE.SphereGeometry(0.075 * e, 8, 4, 0, 6.283, 0, 1.5).translate(x + dx, 0.02 * e, dz), P.cogumeloCaramelo)); }
  } else partes.push(tingir(new THREE.CylinderGeometry(0.05, 0.075, 0.26, 6).rotateX(1.1).translate(L * 0.31, -0.14, 0.34), (_p, _f, c) => c.copy(casca)), pintada(new THREE.CircleGeometry(0.05, 6).rotateX(-0.47).translate(L * 0.31, -0.08, 0.458), P.subidaTroncoCorte));
  return mergeGeometries(partes);
}

/** a NINFEIA de pisar: a folha com a fenda, a borda virada e os veios; `flor` abre uma flor no canto */
export function geoNinfeia(flor: boolean): THREE.BufferGeometry {
  const N = 22, R = 0.6, pos: number[] = [], partes: THREE.BufferGeometry[] = [], a0 = 0.62, a1 = Math.PI * 2 - 0.02, verde = C(P.subidaNinfeia), clara = C(P.subidaNinfeiaClara), funda = C(P.leafDark);
  const aro = (k: number, i: number): [number, number, number] => { const a = a0 + (a1 - a0) * (i / N), r = R * k * (1 + Math.sin(a * 5) * 0.018); return [Math.cos(a) * r, k > 0.99 ? 0.075 : k > 0.9 ? -0.004 : -0.018 + Math.sin(a * 9) * 0.004, Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) for (const [k0, k1] of [[0, 0.5], [0.5, 0.92], [0.92, 1]] as const) { const a = aro(k0, i), b = aro(k1, i), c = aro(k1, i + 1), d = aro(k0, i + 1); if (k0) pos.push(...a, ...c, ...b, ...a, ...d, ...c); else pos.push(...a, ...c, ...b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  partes.push(tingir(g, (p, _f, c) => { const a = Math.atan2(p.z, p.x), d = Math.hypot(p.x, p.z) / R; c.copy(verde).lerp(clara, Math.max(0, Math.cos(a * 11)) * 0.45 * d + (d > 0.95 ? 0.6 : 0)); }));
  // a barriga: um pires que fecha por baixo (a folha não é papel)
  partes.push(tingir(new THREE.CylinderGeometry(R * 0.95, R * 0.7, 0.1, 18, 1, true).translate(0, -0.06, 0), (_p, _f, c) => c.copy(funda)));
  if (flor) { const x = Math.cos(0.3) * 0.5, z = Math.sin(0.3) * 0.5; for (const [n, r, alto, cor] of [[7, 0.16, 0.05, P.subidaNinfeiaFlor], [5, 0.1, 0.11, P.ninfeiaBranca]] as const) for (let i = 0; i < n; i++) partes.push(pintada(new THREE.SphereGeometry(r * 0.55, 6, 4).scale(0.55, 0.3, 1).translate(0, 0, r * 0.7).rotateX(-0.7 - alto * 3).rotateY((i / n) * 6.283 + alto * 9).translate(x, 0.05 + alto * 0.4, z), cor)); partes.push(pintada(new THREE.SphereGeometry(0.05, 6, 5).translate(x, 0.13, z), P.subidaEscama)); }
  return mergeGeometries(partes.map((q) => (q.index ? q.toNonIndexed() : q)));
}

/** o PEDREGULHO que fecha a casa, e a MOITA: dois jeitos de dizer "por aqui não" */
export const geoPedregulho = (s: number): THREE.BufferGeometry => geoPedra(0.62, s, { achata: 0.98, musgo: 0.62 }).translate(0, 0.32, 0);
export const geoMoita = (): THREE.BufferGeometry => arbusto(8.1, [P.leafDark, P.leafMid, P.leafLight]).scale(0.92, 1.08, 0.86);

/** o COGUMELO DE PULAR: o chapéu vermelho de pintas, gordo e baixo, com o topo a 48 cm */
export function geoCogumelo(): THREE.BufferGeometry {
  const partes = [pintada(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 10, 1, true).translate(0, 0.13, 0), P.cogumeloPe), pintada(new THREE.SphereGeometry(0.52, 16, 7, 0, 6.283, 0, 1.6).scale(1, 0.56, 1).translate(0, 0.2, 0), P.cogumeloVermelho), pintada(new THREE.CircleGeometry(0.5, 16).rotateX(Math.PI / 2).translate(0, 0.21, 0), P.cogumeloPe)];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, f = i ? 0.42 + (i % 3) * 0.36 : 0, n = new THREE.Vector3(Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)); partes.push(pintada(new THREE.SphereGeometry(0.06 + (i % 2) * 0.025, 7, 5).scale(1, 0.4, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone().setY(n.y * 1.7).normalize())).translate(n.x * 0.52, 0.2 + n.y * 0.291, n.z * 0.52), 0xffffff)); }
  return mergeGeometries(partes);
}

// ================================================================== o que se pega

/** a ESCAMA DOURADA: um leque de carpa com os frisos, em pé (~42 cm) */
export function geoEscama(): THREE.BufferGeometry {
  const s = new THREE.Shape(); s.moveTo(0, -0.2); s.bezierCurveTo(-0.16, -0.12, -0.24, 0.02, -0.2, 0.12); s.bezierCurveTo(-0.14, 0.23, 0.14, 0.23, 0.2, 0.12); s.bezierCurveTo(0.24, 0.02, 0.16, -0.12, 0, -0.2);
  const partes = [pintada(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -0.025), P.subidaEscama)];
  for (const z of [-1, 1]) for (const [r, cor] of [[0.15, P.subidaEscamaClara], [0.09, P.subidaEscamaFunda]] as const) partes.push(pintada(new THREE.TorusGeometry(r, 0.012, 5, 12, Math.PI * 0.8).rotateZ(Math.PI * 0.1).translate(0, -0.02, z * 0.047), cor));
  return mergeGeometries(partes.map((q) => (q.index ? q.toNonIndexed() : q)));
}
/** a FICHA de madeira da roda da sorte: a rodela com a casca e o coração (~46 cm, em pé) */
export function geoFicha(): THREE.BufferGeometry {
  const partes = [pintada(new THREE.CylinderGeometry(0.23, 0.23, 0.075, 18, 1, true).rotateX(Math.PI / 2), P.casaca)], cor = new THREE.Shape(); cor.moveTo(0, -0.12); cor.bezierCurveTo(-0.2, 0.02, -0.12, 0.15, 0, 0.055); cor.bezierCurveTo(0.12, 0.15, 0.2, 0.02, 0, -0.12);
  for (const z of [-1, 1]) partes.push(...([[0.212, P.subidaTroncoCorte, 0.038], [0.155, P.subidaTroncoClaro, 0.04], [0.142, P.subidaTroncoCorte, 0.042]] as const).map(([r, c, d]) => pintada(z > 0 ? new THREE.CircleGeometry(r, 18).translate(0, 0, d) : new THREE.CircleGeometry(r, 18).rotateY(Math.PI).translate(0, 0, -d), c)), pintada(new THREE.ExtrudeGeometry(cor, { depth: 0.012, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, 0.042).rotateY(z > 0 ? 0 : Math.PI), P.chalePortaVermelha));
  return mergeGeometries(partes.map((q) => (q.index ? q.toNonIndexed() : q)));
}
/** a BOIA que o outro joga: o anel vermelho e branco (~95 cm) */
export function geoBoia(): THREE.BufferGeometry {
  return mergeGeometries(Array.from({ length: 8 }, (_, i) => pintada(new THREE.TorusGeometry(0.42, 0.125, 9, 5, Math.PI / 4).rotateZ(i * Math.PI / 4).rotateX(Math.PI / 2), i % 2 ? 0xffffff : P.cogumeloVermelho)));
}
/** a BANDEIRINHA do recorde: o mastro de bambu e o pano com a escama. A base em `y = 0` */
export function geoBandeira(): { mastro: THREE.BufferGeometry; pano: THREE.BufferGeometry } {
  const mastro = mergeGeometries([pintada(new THREE.CylinderGeometry(0.028, 0.035, 2.1, 7).translate(0, 1.05, 0), P.subidaBambuClaro), pintada(new THREE.SphereGeometry(0.06, 8, 6).translate(0, 2.13, 0), P.subidaEscama), ...[0.5, 1.1, 1.6].map((y) => pintada(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 7).translate(0, y, 0), P.subidaBambu))]);
  const pano = new THREE.PlaneGeometry(0.95, 0.6, 9, 3).translate(0.5, 1.75, 0); return { mastro, pano };
}
