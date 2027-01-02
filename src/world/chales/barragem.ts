import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { aguaQueCai, type Obstaculo } from '../../core/aguaDoRio';
import { toon } from '../../core/materials';
import { Lote } from '../lojaDeRoupas';
import { sorteio } from '../texturasDeChao';
import { PINTADA, geoPedra, pintada, v3 } from './kit';
import { BARRAGEM, NIVEL, S, arcoDaBarragem, naAgua, noRio } from './planta';

/**
 * A BARRAGEM DOS CASTORES: um dique em arco (a barriga contra a correnteza), de barro e pedra por dentro e coberto de
 * galho roído, com três bicas por onde o rio escapa para o nível de baixo; e a TOCA, o iglu de gravetos no meio do
 * remanso. Os galhos são um lote só: a casca na cor da cópia, as duas pontas claras de dente de castor.
 */

/** o galho roído: `y` de 0 a 1 (a escala dá o comprimento), raio 1 (idem); as pontas em lasca, claras */
function geoGalho(): THREE.BufferGeometry {
  const casca = new THREE.CylinderGeometry(0.86, 1, 0.9, 6, 1, true).translate(0, 0.5, 0), cor = (g: THREE.BufferGeometry, r: number, gg: number, b: number): THREE.BufferGeometry => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); q.computeVertexNormals(); const n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([r, gg, b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; };
  return mergeGeometries([cor(casca, 0.82, 0.82, 0.82), cor(new THREE.ConeGeometry(0.9, 0.07, 6, 1, true).translate(0, 0.985, 0), 2.1, 2.3, 2.5), cor(new THREE.ConeGeometry(1.04, 0.07, 6, 1, true).rotateX(Math.PI).translate(0, 0.015, 0), 2.0, 2.2, 2.4)]);
}
const TONS = [P.gravetoCinza, P.gravetoMarrom, P.casaca, P.gravetoCinza, P.casacaClara];
/** um galho de `a` até `b` no lote */
function galho(l: Lote, a: THREE.Vector3, b: THREE.Vector3, r: number, cor: number): void {
  const d = b.clone().sub(a), L = d.length(); l.por(null, a, new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()), v3(r, L, r), cor);
}

/** as bicas: [lado, meia largura] */
export const BICAS: ReadonlyArray<readonly [number, number]> = [[-3.6, 0.75], [0.4, 1.15], [4.5, 0.7]];
const naBica = (l: number): number => Math.max(0, ...BICAS.map(([c, m]) => 1 - THREE.MathUtils.smoothstep(Math.abs(l - c), m * 0.75, m * 1.25)));

/** a TOCA no remanso: onde ela fica no quadro do rio */
export const TOCA = { s: S.barragem - 6.4, l: 4.0, raio: 1.55 } as const;
export const OBSTACULOS_DA_BARRAGEM: Obstaculo[] = [{ s: TOCA.s, l: TOCA.l, r: TOCA.raio, esteira: 0.12 }];

export class Barragem {
  readonly group = new THREE.Group();
  constructor(tempo: { value: number }) {
    const g = this.group, galhos = new Lote(geoGalho(), toon(0xffffff, { corPorVertice: true })), rnd = sorteio(2626), meia = noRio(S.barragem).meia + 1.5;
    g.name = 'barragem';
    /** o ponto do dique: `l` de lado, `d` rio abaixo do eixo, `y` a altura */
    const em = (l: number, d: number, y: number): THREE.Vector3 => { const p = naAgua(S.barragem + arcoDaBarragem(l) + d, l); return v3(p.x, y, p.z); };
    const topo = (l: number): number => BARRAGEM.topo - naBica(l) * 0.8 + Math.sin(l * 2.3) * 0.05;
    // ---- o miolo de barro: uma fita grossa com a cor nos vértices
    const perfil = [[-1.45, NIVEL.alto - 0.5], [-0.95, NIVEL.alto - 0.02], [-0.42, -0.12], [0, 0], [0.4, -0.14], [0.85, -0.62], [1.35, NIVEL.baixo - 0.1], [1.7, NIVEL.baixo - 0.7]] as const, N = 40, pos: number[] = [], cor: number[] = [], idx: number[] = [], k = new THREE.Color(), barro = new THREE.Color(P.barroDaBarragem), seco = new THREE.Color(P.margemTerra), limo = new THREE.Color(P.musgo);
    for (let i = 0; i <= N; i++) { const l = -meia + (i / N) * meia * 2; perfil.forEach(([d, y], j) => { const alto = j >= 1 && j <= 4 ? topo(l) + y * 0.9 : y, q = em(l, d + Math.sin(l * 3.1 + j) * 0.09, j >= 1 && j <= 4 ? Math.max(alto, NIVEL.alto - 0.3) + Math.sin(l * 5 + j * 2) * 0.03 : j === 5 ? y - naBica(l) * 0.55 : j === 4 ? y - naBica(l) * 0.2 : y); pos.push(q.x, q.y, q.z); k.copy(barro).lerp(j > 1 && j < 5 ? seco : limo, (Math.sin(l * 4 + j * 3) * 0.5 + 0.5) * 0.45); cor.push(k.r, k.g, k.b); }); }
    const M = perfil.length; for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + 1, c = a + M, d = c + 1; idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); geo.setIndex(idx); const chapado = geo.toNonIndexed(); chapado.computeVertexNormals();
    const dique = new THREE.Mesh(chapado, toon(0xffffff, { corPorVertice: true, doubleSide: true })); g.add(dique);
    // ---- os galhos: os deitados no alto, os que escoram a frente e os que ficam de pé, tortos, espetados
    const sorteia = (): number => TONS[Math.floor(rnd() * TONS.length)];
    for (let i = 0; i < 120; i++) { const l = -meia + 0.5 + rnd() * (meia * 2 - 1), d = (rnd() - 0.5) * 1.5, L = 0.6 + rnd() * 1.1, a = (rnd() - 0.5) * 0.9; if (naBica(l) > 0.4 && rnd() < 0.85) continue; const y = topo(l) - Math.abs(d) * 0.35 + 0.05 + rnd() * 0.16; galho(galhos, em(l - Math.cos(a) * L / 2, d - Math.sin(a) * L / 2, y + (rnd() - 0.5) * 0.14), em(l + Math.cos(a) * L / 2, d + Math.sin(a) * L / 2, y + (rnd() - 0.5) * 0.2), 0.036 + rnd() * 0.034, sorteia()); }
    for (let i = 0; i < 110; i++) { const l = -meia + 0.7 + rnd() * (meia * 2 - 1.4); if (naBica(l) > 0.5) continue; const t = (rnd() - 0.5) * 0.9; galho(galhos, em(l + t, 1.35 + rnd() * 0.5, NIVEL.baixo - 0.15), em(l, 0.05 + rnd() * 0.35, topo(l) + 0.06 + rnd() * 0.24), 0.034 + rnd() * 0.032, sorteia()); }
    for (let i = 0; i < 70; i++) { const l = -meia + 0.7 + rnd() * (meia * 2 - 1.4); if (naBica(l) > 0.6) continue; galho(galhos, em(l + (rnd() - 0.5) * 0.7, -1.4 - rnd() * 0.3, NIVEL.alto - 0.3), em(l, -0.2, topo(l) + 0.05 + rnd() * 0.22), 0.03 + rnd() * 0.03, sorteia()); }
    // ---- a toca: o iglu de galho com o barro por baixo e o respiro no alto
    const t = naAgua(TOCA.s, TOCA.l), R = TOCA.raio, dome = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), pd = dome.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pd.count; i++) { const x = pd.getX(i), y = pd.getY(i), z = pd.getZ(i), q = 1 + Math.sin(x * 7 + z * 5) * 0.05; pd.setXYZ(i, x * R * 0.88 * q, y * 1.18 * q, z * R * 0.88 * q); } dome.computeVertexNormals();
    const miolo = new THREE.Mesh(pintada(dome, P.barroDaBarragem), PINTADA()); miolo.position.set(t.x, NIVEL.alto - 0.1, t.z); g.add(miolo);
    for (let i = 0; i < 150; i++) {
      const a = rnd() * 6.283, e = Math.pow(rnd(), 0.8) * 1.3, ro = R * Math.cos(e * 0.98) * 1.0, y = Math.sin(e) * 1.2, tor = (rnd() - 0.5) * 1.7, L = 0.5 + rnd() * 0.75, c = v3(t.x + Math.sin(a) * ro, NIVEL.alto - 0.06 + y, t.z + Math.cos(a) * ro);
      // (deitado na casca: a mistura do sentido da volta com o de subir)
      const volta = v3(Math.cos(a), 0, -Math.sin(a)), acima = v3(-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)), d = volta.multiplyScalar(Math.cos(tor)).addScaledVector(acima, Math.sin(tor)).normalize();
      galho(galhos, c.clone().addScaledVector(d, -L / 2), c.clone().addScaledVector(d, L / 2), 0.034 + rnd() * 0.034, sorteia());
    }
    for (let i = 0; i < 5; i++) { const a = i * 1.26; galho(galhos, v3(t.x + Math.cos(a) * 0.18, NIVEL.alto + 0.95, t.z + Math.sin(a) * 0.18), v3(t.x + Math.cos(a) * 0.09, NIVEL.alto + 1.45 + (i % 3) * 0.12, t.z + Math.sin(a) * 0.09), 0.036, sorteia()); }
    galhos.montar(g);
    // ---- as bicas: três panos caindo do alto para o rio de baixo
    const mat = aguaQueCai(tempo, { agua: P.rioMeio, crista: P.rioCrista, espuma: P.rioEspuma }, 0.2);
    for (const [c, m] of BICAS) {
      const pf = [[-0.75, NIVEL.alto + 0.025, 1.1], [-0.2, NIVEL.alto + 0.035, 1.0], [0.35, NIVEL.alto - 0.02, 0.96], [0.72, NIVEL.alto - 0.13, 0.98], [1.04, NIVEL.alto - 0.33, 1.02], [1.32, NIVEL.baixo - 0.05, 1.1]] as const, C = 8, p2: number[] = [], q2: number[] = [], i2: number[] = []; let anda = 0; const total = 1.6;
      pf.forEach(([d, y, abre], j) => { if (j) anda += Math.hypot(d - pf[j - 1][0], y - pf[j - 1][1]); for (let i = 0; i <= C; i++) { const u = (i / C) * 2 - 1, l = c + u * m * abre, q = em(l, d, y); p2.push(q.x, q.y, q.z); q2.push(c + u * m, Math.max(0, anda - 0.9), total, m * abre * (1 - Math.abs(u))); } });
      for (let j = 0; j < pf.length - 1; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i; i2.push(a, a + C + 1, a + 1, a + 1, a + C + 1, a + C + 2); }
      const gq = new THREE.BufferGeometry(); gq.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); gq.setAttribute('aQueda', new THREE.Float32BufferAttribute(q2, 4)); gq.setIndex(i2); gq.computeVertexNormals();
      const me = new THREE.Mesh(gq, mat); me.userData.semSombra = true; g.add(me);
    }
    // ---- as pedras das duas pontas, onde o dique encosta na margem
    const pedras: THREE.BufferGeometry[] = []; for (const s of [-1, 1]) for (const [dl, d, r] of [[0.1, 0.2, 0.5], [-0.5, 1.2, 0.42], [-0.3, -1.1, 0.44], [0.6, 0.9, 0.34], [-1.2, 1.7, 0.36]] as const) { const q = em(s * (meia + dl), d, 0); pedras.push(geoPedra(r, r * 31 + s * 3 + d, { achata: 0.75, musgo: 0.55 }).translate(q.x, -0.18, q.z)); }
    g.add(new THREE.Mesh(mergeGeometries(pedras), PINTADA()));
  }
}

/** a pilha de GRAVETOS prontos que os castores guardam (na beira), e o graveto solto da missão */
export function gravetoSolto(semente = 1): THREE.Group {
  const g = new THREE.Group(), l = new Lote(geoGalho(), toon(0xffffff, { corPorVertice: true })), r = sorteio(semente * 77 + 3);
  for (let i = 0; i < 3; i++) { const a = r() * 0.8 + i * 0.5, L = 0.62 + r() * 0.2; galho(l, v3(-Math.cos(a) * L / 2, 0.05 + i * 0.045, -Math.sin(a) * L / 2), v3(Math.cos(a) * L / 2, 0.06 + i * 0.05, Math.sin(a) * L / 2), 0.04, TONS[(i + semente) % 5]); }
  l.montar(g); g.name = 'graveto-solto'; return g;
}
export function pilhaDeGravetos(quantos = 15, semente = 5): THREE.Group {
  const g = new THREE.Group(), l = new Lote(geoGalho(), toon(0xffffff, { corPorVertice: true })), r = sorteio(semente * 91);
  for (let i = 0; i < quantos; i++) { const fila = i < 7 ? 0 : i < 12 ? 1 : 2, n = i - (fila === 0 ? 0 : fila === 1 ? 7 : 12), z = (n - (fila === 0 ? 3 : fila === 1 ? 2 : 1)) * 0.15 + (r() - 0.5) * 0.04, L = 1.1 + r() * 0.35, t = (r() - 0.5) * 0.14; galho(l, v3(-L / 2, 0.07 + fila * 0.12, z - t), v3(L / 2, 0.07 + fila * 0.12, z + t), 0.058 + r() * 0.016, TONS[Math.floor(r() * 5)]); }
  l.montar(g); g.userData.peca = 'pilha-de-gravetos'; return g;
}

/** o alto do dique em `l`, onde um castor pisa */
export const alturaDoDique = (l: number): number => BARRAGEM.topo - naBica(l) * 0.8 + 0.1;

/** o CORAÇÃO DE GRAVETOS que a família põe em cima da barragem quando ela fica pronta: em pé, de frente para `+Z`, com ~1 m */
export function coracaoDeGravetos(): THREE.Group {
  const g = new THREE.Group(), l = new Lote(geoGalho(), toon(0xffffff, { corPorVertice: true })), r = sorteio(1508), N = 22;
  const em = (t: number): [number, number] => [0.03 * 16 * Math.sin(t) ** 3, 0.62 + 0.03 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
  for (const volta of [0, 1]) for (let i = 0; i < N; i++) {
    const [x, y] = em((i / N) * Math.PI * 2), [x2, y2] = em(((i + 1.7) / N) * Math.PI * 2), z = (volta - 0.5) * 0.07 + (r() - 0.5) * 0.04;
    galho(l, v3(x + (r() - 0.5) * 0.05, y + (r() - 0.5) * 0.05, z), v3(x2, y2, z + (r() - 0.5) * 0.05), 0.026 + r() * 0.012, TONS[(i + volta * 2) % 5]);
  }
  galho(l, v3(-0.07, -0.3, 0.02), v3(-0.02, 0.2, 0), 0.04, P.gravetoMarrom); galho(l, v3(0.1, -0.3, -0.03), v3(0.03, 0.2, 0), 0.036, P.casaca);
  l.montar(g); g.name = 'coracao-de-gravetos'; return g;
}
/** o maço de `n` gravetos em pé, na mão de quem catou */
export function macoDeGravetos(n: number): THREE.Group {
  const g = new THREE.Group(), l = new Lote(geoGalho(), toon(0xffffff, { corPorVertice: true })), r = sorteio(77);
  for (let i = 0; i < n * 2; i++) { const a = i * 2.4, d = 0.028 * Math.sqrt(i), L = 0.24 + r() * 0.08; galho(l, v3(Math.cos(a) * d, -L, Math.sin(a) * d), v3(Math.cos(a) * d * 2.3, L + 0.06, Math.sin(a) * d * 2.3), 0.02 + r() * 0.006, TONS[i % 5]); }
  l.montar(g); return g;
}
