import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flat, luzNoChao, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';

/**
 * A CARPA DO CÉU (`docs/O-AVESSO.md`, §6 e §9): a carpa preta gigante que nada em roda, sozinha, numa meia lua; a outra metade da roda está
 * vazia. O desenho é o da imagem que o Renan mandou: o corpo num arco, as escamas de traço claro, o rabo de véu. O corpo já é a curva do
 * nado: quem gira é a roda inteira, e no shader o rabo ondula, da cabeça para a ponta.
 *
 * O quadro é o da roda (o meio dela em 0, o corpo no plano `XY`, raio ~0,55); quem usa põe a escala. Uma malha só.
 */
const R = 0.37, ABRE = 2.5, V = THREE.Vector3;
const noArco = (k: number, d = 0, z = 0): THREE.Vector3 => { const a = 0.42 + k * ABRE, r = R + d + 0.2 * Math.max(0, k - 0.12) * k + 0.06 * Math.sin(Math.min(1, k) * 3.1); return new V(Math.cos(a) * r, Math.sin(a) * r, z); };
const larg = (k: number): number => 0.275 * Math.pow(Math.sin(Math.min(1, k * 1.9 + 0.16) * Math.PI / 2), 0.8) * Math.pow(Math.max(0, 1 - k), 0.62) * (1 - 0.25 * k) + 0.012;
export interface CoresDaCarpa { corpo: number; clara: number; traco: number }
export const CARPA_PRETA: CoresDaCarpa = { corpo: P.koiNoite, clara: P.koiNoiteClara, traco: P.koiTraco };

/** a geometria inteira, com a cor no vértice e o `aK` (0 no nariz, 1 no fim do rabo) de que a onda precisa */
export function geoDaCarpa({ corpo, clara, traco }: CoresDaCarpa): THREE.BufferGeometry {
  const partes: THREE.BufferGeometry[] = [], cor = new THREE.Color();
  const junta = (g: THREE.BufferGeometry, c: number, k: number | ((i: number) => number), m?: THREE.Matrix4): void => {
    if (m) g.applyMatrix4(m); g.deleteAttribute('uv'); if (!g.getAttribute('normal')) g.computeVertexNormals(); const n = g.getAttribute('position').count, a = new Float32Array(n * 3), q = new Float32Array(n); cor.setHex(c);
    for (let i = 0; i < n; i++) { cor.toArray(a, i * 3); q[i] = typeof k === 'number' ? k : k(i); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aK', new THREE.BufferAttribute(q, 1)); partes.push(g);
  };
  const malha = (pos: number[], ix: number[]): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  { const N = 60, M = 20, pos: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { const k = i / N, w = larg(k); for (let j = 0; j <= M; j++) { const q = (j / M) * Math.PI * 2, v = noArco(k, Math.cos(q) * w, Math.sin(q) * w * 0.62); pos.push(v.x, v.y, v.z); if (i < N && j < M) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } } } junta(malha(pos, ix), corpo, (i) => Math.floor(i / (M + 1)) / N); }
  junta(new THREE.SphereGeometry(1, 20, 14), corpo, 0, new THREE.Matrix4().compose(noArco(0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.55)), new V(larg(0), larg(0) * 0.95, larg(0) * 0.62)));
  const pele = (k: number, d: number): THREE.Vector3 => { const w = larg(k), z = w * 0.62 * Math.sqrt(Math.max(0, 1 - (d / w) ** 2)); return noArco(k, d, z * 1.02 + 0.004); };
  const tubo = (ps: THREE.Vector3[], r: number, k: number): void => junta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), 10, r, 5), traco, k);
  for (let f = 0; f < 11; f++) { const k = 0.3 + f * 0.052, w = larg(k) * 0.84, q = Math.max(1, Math.round(w / 0.05)); for (let e = 0; e < q; e++) { const d = -w + ((e + (f % 2 ? 0.5 : 0.18)) / q) * 2 * w, l = (w / q) * 0.82; if (Math.abs(d) + l > w) continue; tubo([0, 0.25, 0.5, 0.75, 1].map((t) => pele(k + Math.sin(t * Math.PI) * 0.034, d - l + 2 * l * t)), 0.0056, k); } }
  tubo([-0.8, -0.4, 0, 0.4, 0.8].map((t) => pele(0.235 + 0.035 * (1 - t * t), t * larg(0.24))), 0.0075, 0.24); // a guelra
  const O = pele(0.1, 0.035), bola = (r: number, c: number, dx: number, dy: number, dz: number, e = 0.022): void => junta(new THREE.SphereGeometry(1, 16, 12), c, 0.1, new THREE.Matrix4().makeScale(r, r, e).setPosition(O.x + dx, O.y + dy, O.z + dz));
  bola(0.05, traco, 0, 0, 0); bola(0.035, P.koiOlho, 0, 0, 0.012); bola(0.012, 0xffffff, 0.012, 0.012, 0.03); { const b = pele(0.145, -0.065); junta(new THREE.SphereGeometry(1, 12, 8), P.koiBochecha, 0.14, new THREE.Matrix4().makeScale(0.034, 0.024, 0.012).setPosition(b)); }
  // as nadadeiras e o rabo de véu: fitas que afinam e seguem a curva, cada uma com três nervuras
  const veu = (k0: number, d0: number, comp: number, abre: number, l0: number, z: number, c: number, dir: number): void => {
    const A: number[] = [], I: number[] = [], n = 18, fim = (t: number): number => Math.min(1.25, k0 + comp * t); for (let i = 0; i <= n; i++) { const t = i / n, c0 = d0 + dir * abre * Math.pow(t, 1.3), w = l0 * Math.sin(Math.min(1, t * 1.5 + 0.18) * Math.PI / 2) * Math.pow(1 - t, 0.75); for (const s of [-1, 0, 1]) { const v = noArco(k0 + comp * t, c0 + s * w, z + (s === 0 ? 0.014 : 0) + Math.sin(t * 5) * 0.014); A.push(v.x, v.y, v.z); } if (i < n) for (const s of [0, 1]) { const a = i * 3 + s, b = a + 3; I.push(a, a + 1, b, b, a + 1, b + 1); } }
    junta(malha(A, I), c, (i) => fim(Math.floor(i / 3) / n));
    for (const s of [-0.5, 0.1, 0.55]) tubo([0.12, 0.35, 0.55, 0.8].map((t) => noArco(k0 + comp * t, d0 + dir * abre * Math.pow(t, 1.3) + s * l0 * Math.pow(1 - t, 0.75), z + 0.022 + Math.sin(t * 5) * 0.014)), 0.0042, fim(0.45));
  };
  veu(0.82, 0, 0.62, 0.1, 0.11, 0, corpo, 1); veu(0.84, 0.01, 0.42, 0.02, 0.07, -0.03, clara, 1); veu(0.3, larg(0.3) * 0.8, 0.5, 0.06, 0.07, 0, corpo, 1); veu(0.27, -larg(0.3) * 0.7, 0.26, 0.13, 0.05, 0.05, clara, -1); veu(0.6, -larg(0.6) * 0.7, 0.2, 0.07, 0.035, 0.02, clara, -1);
  return mergeGeometries(partes.map((g) => (g.index ? g.toNonIndexed() : g)));
}

/** a onda do nado, no shader: o corpo joga para fora e para dentro da roda, cada vez mais perto do rabo */
function nadando(base: THREE.Material, tempo: { value: number }, chave: string): THREE.Material {
  const m = base.clone(); m.onBeforeCompile = (s) => { s.uniforms.uNado = tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK;\nuniform float uNado;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { float q = aK * aK; vec2 fora = normalize(position.xy + vec2(1e-5)); transformed.xy += fora * sin(aK * 5.2 - uNado * 2.1) * 0.05 * q; transformed.z += cos(aK * 4.1 - uNado * 1.7) * 0.03 * q; }`); }; m.customProgramCacheKey = () => chave; return m;
}

const semNevoa = <T extends THREE.Material & { fog: boolean }>(m: T): T => { const c = m.clone() as T; c.fog = false; return c; };

export class CarpaDoCeu {
  /** a do céu: a roda de luz e a carpa nela (o `+Z` olha para quem vê) */
  readonly group = new THREE.Group();
  /** a SOMBRA dela, deitada, que passa devagar por cima do resort */
  readonly sombra: THREE.Mesh;
  private readonly roda = new THREE.Group(); private readonly tempo = { value: 0 };
  constructor() {
    const geo = geoDaCarpa(CARPA_PRETA), corpo = toon(0xffffff, { corPorVertice: true, doubleSide: true, glow: 0.001 }).clone(); corpo.fog = false;
    const carpa = new THREE.Mesh(geo, nadando(corpo, this.tempo, 'carpa-do-ceu')); carpa.name = 'carpa-preta'; carpa.frustumCulled = false; this.roda.add(carpa); this.group.add(this.roda); this.group.name = 'ceu-da-carpa';
    // a lua que falta: a claridade redonda e o aro, aceso do lado dela e apagado do lado vazio
    const claro = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), semNevoa(luzNoChao(P.avessoLua, 0.62))); claro.position.z = -0.35; claro.renderOrder = -2; const miolo = new THREE.Group(); miolo.position.z = -0.3; // (meia lua: o lado dela aceso, com a beira gorda; o outro, só o vulto)
    const meia = new THREE.Shape(); meia.absarc(0, 0, 0.5, -Math.PI / 2, Math.PI / 2, false); meia.absellipse(0, 0, 0.15, 0.5, Math.PI / 2, Math.PI * 1.5, false, 0); for (const [geo, f] of [[new THREE.ShapeGeometry(meia, 48), 0.5], [new THREE.CircleGeometry(0.5, 64), 0.1]] as const) { const q = new THREE.Mesh(geo, semNevoa(flat(P.avessoLua, f))); q.renderOrder = -1; miolo.add(q); } miolo.rotation.z = 1.55; this.roda.add(miolo); this.group.add(claro); this.group.traverse((o) => { o.userData.semSombra = true; o.castShadow = false; });
    const sombra = flat(P.avessoSombra, 0.3).clone(); sombra.depthWrite = false; sombra.side = THREE.DoubleSide; this.sombra = new THREE.Mesh(sombraDaCarpa(), nadando(sombra, this.tempo, 'sombra-da-carpa')); this.sombra.name = 'sombra-da-carpa'; this.sombra.userData.semSombra = true; this.sombra.renderOrder = 4; this.sombra.frustumCulled = false;
  }
  update(dt: number): void { this.tempo.value += dt; this.roda.rotation.z -= dt * 0.11; this.sombra.rotation.set(-Math.PI / 2, 0, this.roda.rotation.z); }
}
/** a silhueta chapada (só o corpo e os véus, sem nada por cima de nada: a transparência não pode somar) */
function sombraDaCarpa(): THREE.BufferGeometry {
  const pos: number[] = [], ix: number[] = [], k: number[] = [], N = 70; for (let i = 0; i <= N; i++) { const q = (i / N) * 1.4, w = q < 0.97 ? Math.max(larg(q), 0.05 * (q > 0.8 ? 1 : 0)) : 0.085 * Math.pow(Math.max(0, 1.4 - q) / 0.43, 0.8) * (1 + 0.5 * Math.sin((q - 0.97) * 7)); for (const s of [-1, 1]) { const v = noArco(q, s * w + (q > 0.97 ? (q - 0.97) * 0.18 : 0)); pos.push(v.x, v.y, 0); k.push(q); } if (i < N) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(ix); return g;
}
