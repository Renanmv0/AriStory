import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../../palette';
import { DEGRAU, naConta } from '../../chales/cachoeiraAcima/medidas';
import { tingir } from '../../chales/floresta';
import { pintada } from '../../chales/kit';

/**
 * AS PEÇAS DA CACHOEIRA NO ESCURO (`docs/O-AVESSO.md`, §11): a pedra de pisar de cada andar (o pé de raiz cortado, o livro fechado, a
 * almofada e a estrela), o descanso, a que ri, as pegadas de luz e o portal redondo por onde a bolha desce. Tudo com a cor no vértice e
 * o piso em `y = 0`, para caber em lote.
 */
const C = (h: number): THREE.Color => new THREE.Color(h), girada = (perfil: ReadonlyArray<readonly [number, number]>, gomos = 22): THREE.LatheGeometry => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), gomos);
const semUv = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const q = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(a)) q.deleteAttribute(a); return q; };
const junta = (...g: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(g.map(semUv));
export type Andar = 0 | 1 | 2 | 3;

// ------------------------------------------------------------------ as pedras de pisar

/** o pé de RAIZ serrado: os anéis claros em cima, a casca, e três raízes que entram na água */
function raiz(): THREE.BufferGeometry {
  const clara = C(P.escuroAnel), casca = C(P.escuroRaizClara), funda = C(P.escuroRaiz), partes: THREE.BufferGeometry[] = [];
  const toco = girada([[0.52, -0.34], [0.535, -0.16], [0.52, -0.045], [0.475, 0], [0.43, 0.004], [0.34, 0], [0.33, 0], [0.2, 0.004], [0.19, 0.004], [0.0001, 0.006]], 20), p = toco.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 3 + 1) * 0.045 + Math.sin(a * 5) * 0.025; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } toco.computeVertexNormals();
  partes.push(tingir(toco, (q, f, c) => { const r = Math.hypot(q.x, q.z); if (q.y < -0.02) c.copy(casca).lerp(funda, Math.min(1, -q.y * 2.4) + (f % 3) * 0.08); else c.copy(clara).lerp(casca, r > 0.455 ? 0.9 : Math.sin(r * 46) * 0.16 + 0.12); }));
  for (const [a, l] of [[0.5, 0.42], [2.5, 0.36], [4.4, 0.4]] as const) { const x = Math.cos(a), z = Math.sin(a), g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x * 0.42, -0.1, z * 0.42), new THREE.Vector3(x * (0.42 + l * 0.7), -0.04, z * (0.42 + l * 0.7)), new THREE.Vector3(x * (0.45 + l), -0.42, z * (0.45 + l))), 7, 0.075, 6); partes.push(tingir(g, (_q, f, c) => c.copy(casca).lerp(funda, (f % 4) * 0.14))); }
  return junta(...partes);
}
/** o LIVRO fechado, deitado: as capas com as quinas de ouro, as folhas entre elas e a lombada redonda. A cor da capa vem na cópia */
function livro(): THREE.BufferGeometry {
  const L = 0.56, F = 0.46, capa = (y: number): THREE.BufferGeometry => { const s = new THREE.Shape(), r = 0.07; s.moveTo(-L, -F); s.lineTo(L - r, -F); s.quadraticCurveTo(L, -F, L, -F + r); s.lineTo(L, F - r); s.quadraticCurveTo(L, F, L - r, F); s.lineTo(-L, F); return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 4 }).rotateX(-Math.PI / 2).translate(0, y, 0); };
  const branco = 0xffffff, partes = [pintada(capa(-0.047), branco), pintada(capa(-0.27), branco), tingir(new THREE.BoxGeometry(L * 2 - 0.1, 0.19, F * 2 - 0.1, 1, 6, 1).translate(0, -0.148, 0), (_q, f, c) => c.copy(C(P.escuroPagina)).multiplyScalar(0.86 + (f % 5) * 0.035)), pintada(new THREE.CylinderGeometry(0.14, 0.14, F * 2 + 0.02, 10, 1, false, Math.PI, Math.PI).rotateX(Math.PI / 2).translate(-L + 0.02, -0.14, 0), branco)];
  for (const x of [L - 0.085, -L + 0.07]) for (const z of [-F + 0.085, F - 0.085]) partes.push(pintada(new THREE.CylinderGeometry(0.075, 0.075, 0.016, 3).rotateY(x > 0 ? (z > 0 ? 2.36 : 0.79) : z > 0 ? -2.36 : -0.79).translate(x, 0.008, z), P.escuroOuro));
  const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.085 : 0.19; if (i) e.lineTo(Math.sin(a) * r, Math.cos(a) * r); else e.moveTo(0, r); } partes.push(pintada(new THREE.ExtrudeGeometry(e, { depth: 0.012, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0.03, 0.002, 0), P.escuroOuro));
  return junta(...partes);
}
/** a ALMOFADA: estufada no meio, as quatro pontas puxadas, o debrum e o botão */
function almofada(): THREE.BufferGeometry {
  const N = 14, g = new THREE.SphereGeometry(1, N * 2, N), p = g.attributes.position, clara = C(P.escuroFronha), listra = C(P.escuroListra); for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const y = p.getY(i), r = Math.hypot(x, z) || 1, a = Math.atan2(z, x), q = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 3.4) + Math.pow(Math.abs(Math.sin(a)), 3.4), 1 / 3.4), ponta = Math.pow(Math.abs(Math.sin(2 * a)), 3); x *= q * (0.53 + ponta * 0.05); z *= q * (0.5 + ponta * 0.05); const alto = Math.sign(y) * Math.pow(Math.abs(y), 0.8) * 0.165 * (1 - ponta * r * r * 0.45), cava = y > 0 ? Math.exp(-(x * x + z * z) / 0.008) * 0.07 : 0; p.setXYZ(i, x, alto - 0.165 - cava, z); } g.computeVertexNormals();
  return junta(tingir(g, (q, _f, c) => c.copy(clara).lerp(listra, Math.sin(q.x * 21) > 0.35 ? 0.72 : q.y < -0.2 ? 0.35 : 0)), pintada(new THREE.SphereGeometry(0.045, 8, 6).scale(1, 0.6, 1).translate(0, -0.035, 0), P.escuroNuvemFunda));
}
/** a ESTRELA gorda, de pontas redondas */
function estrela(): THREE.BufferGeometry {
  const s = new THREE.Shape(), pts: Array<[number, number]> = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.4 : 0.64; pts.push([Math.sin(a) * r, Math.cos(a) * r]); } pts.forEach(([a, b], i) => { const [c, d] = pts[(i + 1) % 10], [e, f] = pts[(i + 9) % 10]; if (!i) s.moveTo((a + e) / 2, (b + f) / 2); s.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2); });
  const clara = C(P.escuroEstrela), funda = C(P.escuroEstrelaFunda), g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 3, curveSegments: 5 }).rotateX(-Math.PI / 2).translate(0, -0.17, 0);
  return junta(tingir(g, (q, _f, c) => c.copy(clara).lerp(funda, q.y < -0.06 ? 0.75 : Math.hypot(q.x, q.z) < 0.24 ? -0.12 : 0.05)));
}
export const pedrasDosAndares = (): readonly THREE.BufferGeometry[] => [raiz(), livro(), almofada(), estrela()];
/** a cor da cópia: o livro troca de capa, as outras ficam como nasceram */
export function corDaPedra(andar: Andar, n: number, alvo: THREE.Color): THREE.Color { return andar === 1 ? alvo.setHex([P.escuroCapaA, P.escuroCapaB, P.escuroCapaC, P.escuroCapaD][n % 4]) : alvo.setScalar(1); }

/** o DESCANSO: a fileira inteira de pedras do andar, encostadas, em cima de uma viga */
export function descansos(): readonly THREE.BufferGeometry[] {
  const vigas = [P.escuroRaiz, P.escuroEstante, P.escuroNuvemFunda, P.escuroEstrelaFunda], corA = new THREE.Color(); return pedrasDosAndares().map((g, a) => {
    const partes: THREE.BufferGeometry[] = [semUv(pintada(new THREE.BoxGeometry(10.5, 0.3, 1.0, 8, 1, 1).translate(0, -0.24, 0), vigas[a]))];
    for (let c = -1; c < 8; c++) { const q = g.clone().scale(1.19, 0.9, 1.22); if (a !== 2) q.rotateY(a === 1 ? (c % 2 ? 0.03 : Math.PI - 0.02) : naConta(c, 31) * 6.28); q.translate((c - 3) * 1.3, 0.008 * (c % 2), 0); corDaPedra(a as Andar, c + 1, corA); const k = q.attributes.color; for (let i = 0; i < k.count; i++) k.setXYZ(i, k.getX(i) * corA.r, k.getY(i) * corA.g, k.getZ(i) * corA.b); partes.push(q); } return mergeGeometries(partes);
  });
}

// ------------------------------------------------------------------ a que ri, e as pegadas

/** A QUE RI: a pedra que é o chapéu de um cogumelinho agachado. As pintas e a boca; os olhos abertos são outro lote */
export function aQueRi(): { corpo: THREE.BufferGeometry; olho: THREE.BufferGeometry } {
  const rosa = C(P.avessoChapeuRosa), clara = C(P.avessoAcesoRosa), chapeu = girada([[0.42, -0.3], [0.56, -0.24], [0.585, -0.17], [0.54, -0.08], [0.42, -0.02], [0.24, 0.012], [0.0001, 0.02]], 24), partes = [tingir(chapeu, (q, _f, c) => c.copy(rosa).lerp(clara, Math.max(0, q.y * 3 + 0.5)))];
  for (const [x, z, r] of [[0.16, -0.18, 0.1], [-0.24, -0.1, 0.085], [0.3, 0.08, 0.06], [-0.05, -0.38, 0.06], [-0.36, 0.14, 0.05]] as const) partes.push(pintada(new THREE.SphereGeometry(r, 10, 6).scale(1, 0.26, 1).translate(x, 0.016 - (x * x + z * z) * 0.34, z), P.avessoLamela));
  const boca = new THREE.TorusGeometry(0.085, 0.016, 5, 12, Math.PI).rotateZ(Math.PI).rotateX(-0.75).translate(0, -0.085, 0.5); partes.push(pintada(boca, P.koiOlho)); for (const l of [-1, 1]) partes.push(pintada(new THREE.SphereGeometry(0.05, 8, 5).scale(1, 0.5, 1).translate(l * 0.27, -0.095, 0.415), P.koiBochecha));
  return { corpo: junta(...partes), olho: junta(pintada(new THREE.SphereGeometry(0.048, 9, 7).scale(0.85, 1.15, 0.6), P.koiOlho), pintada(new THREE.SphereGeometry(0.016, 6, 5).translate(0.014, 0.022, 0.026), 0xffffff)) };
}
/** UM PAR DE PEGADAS, deitado: a sola e o salto de cada pé, com a ponta para baixo da cachoeira (+Z) */
export function parDePegadas(): THREE.BufferGeometry {
  const um = (x: number): THREE.BufferGeometry[] => { const s = new THREE.Shape(); s.absellipse(0, 0, 0.082, 0.118, 0, Math.PI * 2); const t = new THREE.Shape(); t.absellipse(0, 0, 0.062, 0.058, 0, Math.PI * 2); return [new THREE.ShapeGeometry(s, 8).rotateX(-Math.PI / 2).translate(x, 0, 0.06), new THREE.ShapeGeometry(t, 7).rotateX(-Math.PI / 2).translate(x, 0, -0.13)]; }; return mergeGeometries([...um(-0.125), ...um(0.125)].map((g) => { g.deleteAttribute('uv'); return g; }));
}
/** o PORTAL redondo entre um andar e o outro: dois aros de tronco trançados, e as doze luzinhas (que são do palco) */
export const PORTAL = { raio: 2.15, alto: 1.55, luzes: 12 } as const;
export function portalRedondo(): THREE.BufferGeometry {
  const R = PORTAL.raio, clara = C(P.escuroRaizClara), funda = C(P.escuroRaiz), corda = (fase: number): THREE.BufferGeometry => { const pts = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, k = a * 7 + fase; return new THREE.Vector3(Math.cos(a) * (R + Math.cos(k) * 0.12), Math.sin(a) * (R + Math.cos(k) * 0.12), Math.sin(k) * 0.12); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, 0.105, 7, true); };
  return junta(...[0, Math.PI].map((f, i) => tingir(corda(f), (_q, n, c) => c.copy(i ? clara : funda).lerp(i ? funda : clara, 0.2 + (n % 3) * 0.1)))).translate(0, PORTAL.alto, 0);
}
/** o vaga-lume de perto: o corpinho, as asas e a barriga acesa */
export function vagaLume(): THREE.BufferGeometry { return junta(pintada(new THREE.SphereGeometry(0.07, 9, 7).scale(0.8, 0.8, 1).translate(0, 0, 0.06), P.escuroPreto), pintada(new THREE.SphereGeometry(0.1, 10, 8).scale(0.85, 0.85, 1.15).translate(0, -0.01, -0.07), P.escuroLume), ...[-1, 1].map((l) => pintada(new THREE.SphereGeometry(0.1, 8, 5).scale(0.6, 0.12, 1).rotateZ(l * 0.5).translate(l * 0.08, 0.08, -0.03), P.avessoRioEspuma))); }
export const MEIA = DEGRAU.meia;
