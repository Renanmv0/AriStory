import * as THREE from 'three';
import { nadar } from '../../core/aguaDoRio';
import { acesoPorVertice, pinturaAcesa, toon } from '../../core/materials';
import type { Vento } from '../../core/shaders';
import { PALETTE as P } from '../../palette';
import { Forja, naCasca, type P3, type Pinta } from '../chaveiros/forja';
import { fundir, juntarCores } from '../fundir';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { Lote, quina } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { novaTextura, sorteio } from '../texturasDeChao';
import { tabua, tora, v3 } from './kit';

/**
 * OS AQUÁRIOS DO SEU AQUINO: o aquário-parede atrás da mesa dele, as duas colunas (a dos cavalos-marinhos e a das
 * águas-vivas) e os bichos que moram neles.
 *
 * O peixe de aquário é visto DE LADO (o do rio, em `peixes.ts`, é visto de cima): rabo e nadadeira em pé, olho na lateral.
 * Cada espécie é um lote; quem ondula o corpo é o material (`nadar`), e o passeio de cada um é uma CONTA do relógio
 * (duas ondas de seno por eixo), então ninguém precisa lembrar de nada nem bate no vidro. Com `comida` ligada, todos
 * sobem para o alto, onde os flocos caem.
 */
export type EspecieDeAquario = 'palhaco' | 'cirurgiao' | 'borboleta' | 'neon' | 'disco' | 'baiacu' | 'arraia';

/** a nadadeira em pé: `pontos` no plano (para trás, para cima) */
const aba = (pontos: ReadonlyArray<readonly [number, number]>): THREE.Shape => { const c = new THREE.SplineCurve([...pontos, pontos[0]].map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.Shape(c.getPoints(pontos.length * 3)); };
/** o corpo: um ovo com as voltas ao longo do comprido (a listra sai de régua) */
function ovo(f: Forja, r: P3, cor: Pinta, afina: number, gomos: number, voltas: number): void {
  const g = new THREE.SphereGeometry(1, gomos, voltas).rotateX(Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z < 0 ? 1 - afina * Math.pow(-z, 1.6) : 1 - 0.1 * z * z; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); }
  g.computeVertexNormals(); f.peca(g, cor, [0, 0, 0], undefined, r);
}
const EM_PE: P3 = [0, Math.PI / 2, 0]; // (o `x` do desenho vai para o rabo)
function olhos(f: Forja, r: P3, ax: number, ay: number, tam: number, branco = true): void {
  for (const s of [-1, 1]) { const q = naCasca([0, 0, 0], r, s * ax, ay, -0.01); if (branco) f.bola(0xffffff, [tam * 1.35, tam * 1.35, tam * 0.55], q.onde, q.giro, 12); const o = naCasca([0, 0, 0], r, s * ax, ay, tam * 0.2); f.bola(P.peixeOlho, [tam, tam * 1.08, tam * 0.5], o.onde, o.giro, 12); const b = naCasca([0, 0, 0], r, s * ax - s * 0.05, ay + 0.1, tam * 0.62); f.bola(0xffffff, [tam * 0.34, tam * 0.34, tam * 0.2], b.onde, b.giro, 6); }
}

function moldar(e: EspecieDeAquario): THREE.BufferGeometry {
  const f = new Forja(false);
  switch (e) {
    case 'palhaco': { // três faixas brancas debruadas de escuro
      const r: P3 = [0.34, 0.5, 0.9], faixa = (z: number): number => { for (const [m, l] of [[0.44, 0.13], [-0.06, 0.15], [-0.62, 0.09]] as const) { const d = Math.abs(z - m); if (d < l) return 0xffffff; if (d < l + 0.055) return P.peixeOlho; } return P.peixePalhaco; };
      ovo(f, r, (_x, _y, z) => faixa(z), 0.55, 16, 34); f.chapa((_x, _y, z) => (z < -1.28 ? P.peixeOlho : P.peixePalhaco), aba([[0, 0.12], [0.3, 0.4], [0.56, 0.36], [0.6, 0], [0.56, -0.36], [0.3, -0.4], [0, -0.12]]), 0.06, 0.02, [0, 0, -0.76], EM_PE);
      f.chapa((_x, y) => (y > 0.7 ? P.peixeOlho : P.peixePalhaco), aba([[-0.42, 0], [-0.3, 0.3], [0.02, 0.2], [0.26, 0.32], [0.5, 0.04], [0, -0.08]]), 0.06, 0.02, [0, 0.42, -0.04], EM_PE); f.chapa(P.peixePalhaco, aba([[-0.1, 0], [0.16, -0.3], [0.4, -0.24], [0.34, 0.04]]), 0.05, 0.018, [0, -0.38, -0.1], EM_PE);
      for (const s of [-1, 1]) f.chapa((_x, _y, z) => (z < -0.24 ? P.peixeOlho : P.peixePalhaco), aba([[0, 0.08], [0.26, 0.2], [0.42, 0.02], [0.28, -0.18], [0, -0.08]]), 0.045, 0.016, [s * 0.32, -0.08, 0.12], [0, Math.PI / 2 - s * 0.7, 0]); olhos(f, r, 0.95, 0.24, 0.085); break;
    }
    case 'cirurgiao': { // azul com o desenho escuro no lombo e o rabo amarelo
      const r: P3 = [0.24, 0.6, 0.86]; ovo(f, r, (_x, y, z) => (y > 0.26 - Math.max(0, z - 0.2) * 0.5 && z < 0.56 && z > -0.72 || (z < -0.2 && Math.abs(y) < 0.1 && z > -0.7) ? P.peixeListra : P.peixeCirurgiao), 0.58, 16, 26);
      f.chapa((_x, y, z) => (Math.abs(y) > 0.26 && z < -1.0 ? P.peixeOlho : P.peixeCirurgiaoCauda), aba([[0, 0.08], [0.42, 0.44], [0.6, 0.42], [0.36, 0], [0.6, -0.42], [0.42, -0.44], [0, -0.08]]), 0.05, 0.018, [0, 0, -0.74], EM_PE); f.chapa(P.peixeListra, aba([[-0.5, -0.02], [-0.3, 0.2], [0.3, 0.24], [0.62, 0.1], [0.6, -0.06]]), 0.05, 0.018, [0, 0.5, 0.02], EM_PE); f.chapa(P.peixeListra, aba([[-0.36, 0.02], [-0.1, -0.18], [0.4, -0.22], [0.6, -0.04]]), 0.05, 0.018, [0, -0.5, 0.0], EM_PE);
      for (const s of [-1, 1]) f.chapa(P.peixeCirurgiaoCauda, aba([[0, 0.06], [0.3, 0.16], [0.36, -0.06], [0, -0.08]]), 0.04, 0.014, [s * 0.22, -0.1, 0.24], [0, Math.PI / 2 - s * 0.6, 0]); olhos(f, r, 1.0, 0.26, 0.08); break;
    }
    case 'borboleta': { // o disco amarelo de bico, com a máscara no olho
      const r: P3 = [0.17, 0.66, 0.68]; ovo(f, r, (_x, y, z) => (z < -0.52 ? 0xffffff : Math.abs(z - 0.3 - y * 0.06) < 0.11 ? P.peixeOlho : Math.hypot(z + 0.3, y - 0.36) < 0.13 ? P.peixeOlho : z > 0.42 ? 0xffffff : P.peixeBorboleta), 0.5, 16, 28); f.torno(0xffffff, [[0.0001, 0.3], [0.05, 0.28], [0.13, 0]], 10, [0, -0.05, 0.58], [Math.PI / 2, 0, 0]);
      f.chapa(P.peixeBorboleta, aba([[-0.42, 0], [-0.14, 0.3], [0.36, 0.5], [0.66, 0.2], [0.5, -0.1]]), 0.05, 0.018, [0, 0.46, 0.04], EM_PE); f.chapa(P.peixeBorboleta, aba([[-0.3, 0], [0.1, -0.24], [0.5, -0.36], [0.62, -0.08], [0.4, 0.1]]), 0.05, 0.018, [0, -0.48, 0.0], EM_PE); f.chapa(P.peixeBorboleta, aba([[0, 0.12], [0.3, 0.28], [0.36, 0], [0.3, -0.28], [0, -0.12]]), 0.045, 0.016, [0, 0, -0.62], EM_PE); olhos(f, r, 1.1, 0.1, 0.075); break;
    }
    case 'neon': { // o risquinho aceso
      const r: P3 = [0.2, 0.28, 0.9]; ovo(f, r, (_x, y, z) => (y > 0.0 && y < 0.17 ? P.peixeNeon : y <= 0 && z < 0.1 ? P.peixeNeonCauda : y >= 0.17 ? P.peixeCirurgiao : P.peixeLambari), 0.5, 8, 8); f.chapa(P.peixeNeonCauda, aba([[0, 0.06], [0.34, 0.26], [0.22, 0], [0.34, -0.26], [0, -0.06]]), 0.04, 0, [0, 0, -0.78], EM_PE); olhos(f, r, 0.9, 0.2, 0.1, false); break;
    }
    case 'disco': { // o prato: redondo, laranja, de riscos turquesa
      const r: P3 = [0.18, 0.82, 0.8]; ovo(f, r, (_x, y, z) => (Math.sin((z + Math.sin(y * 5) * 0.09) * 17) > 0.52 ? P.peixeDiscoRisco : P.peixeDisco), 0.34, 18, 40); f.chapa(P.peixeDiscoRisco, aba([[-0.3, 0], [0, 0.18], [0.5, 0.2], [0.76, -0.1], [0.5, -0.16]]), 0.05, 0.018, [0, 0.74, 0.02], EM_PE); f.chapa(P.peixeDiscoRisco, aba([[-0.3, 0], [0, -0.18], [0.5, -0.2], [0.76, 0.1], [0.5, 0.16]]), 0.05, 0.018, [0, -0.74, 0.02], EM_PE); f.chapa(P.peixeDisco, aba([[0, 0.13], [0.3, 0.3], [0.4, 0], [0.3, -0.3], [0, -0.13]]), 0.05, 0.018, [0, 0, -0.72], EM_PE);
      for (const s of [-1, 1]) f.chapa(P.peixeDiscoRisco, aba([[0, 0.06], [0.28, 0.12], [0.3, -0.06], [0, -0.06]]), 0.035, 0.012, [s * 0.17, -0.06, 0.2], [0, Math.PI / 2 - s * 0.6, 0]); olhos(f, r, 1.12, 0.16, 0.095); break;
    }
    case 'baiacu': { // a bola espantada
      const r: P3 = [0.66, 0.64, 0.74]; ovo(f, r, (x, y, z) => (y < -0.12 ? 0xffffff : Math.sin(x * 11) * Math.sin(z * 11 + 1) > 0.52 ? P.peixeBaiacuPinta : P.peixeBaiacu), 0.22, 30, 26); f.chapa(P.peixeBaiacuPinta, aba([[0, 0.1], [0.28, 0.24], [0.34, 0], [0.28, -0.24], [0, -0.1]]), 0.06, 0.02, [0, 0.02, -0.7], EM_PE); f.chapa(P.peixeBaiacuPinta, aba([[-0.1, 0], [0.08, 0.26], [0.28, 0.2], [0.2, -0.04]]), 0.05, 0.018, [0, 0.52, -0.36], EM_PE);
      for (let i = 0; i < 26; i++) { const q = naCasca([0, 0, 0], r, i * 2.4, -0.7 + (i / 26) * 1.7, -0.02); f.torno(0xffffff, [[0.026, 0], [0.0001, 0.12]], 5, q.onde, [q.giro[0] + Math.PI / 2, q.giro[1], q.giro[2]]); }
      for (const s of [-1, 1]) f.chapa(P.peixeBaiacuPinta, aba([[0, 0.08], [0.24, 0.18], [0.3, -0.04], [0.18, -0.16], [0, -0.08]]), 0.045, 0.016, [s * 0.62, -0.04, 0.02], [0, Math.PI / 2 - s * 0.9, 0]); f.peca(new THREE.TorusGeometry(0.1, 0.05, 8, 14), P.peixeBoca, [0, -0.06, 0.73]); olhos(f, r, 0.62, 0.36, 0.13); break;
    }
    case 'arraia': { // o losango que voa, de rabo comprido
      const g = new THREE.SphereGeometry(1, 30, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = Math.abs(x); p.setZ(i, z * (1 - k * 0.62) - k * k * 0.24); p.setY(i, p.getY(i) * (1 - k * 0.72)); } g.computeVertexNormals();
      f.peca(g, (x, y, z) => (y < -0.02 ? P.peixeArraiaBarriga : Math.sin(x * 9) * Math.cos(z * 10) > 0.6 ? P.peixeArraiaBarriga : P.peixeArraia), [0, 0, 0.1], undefined, [1.15, 0.2, 0.86]); f.tubo(P.peixeArraia, [[0, 0.02, -0.6], [0, 0.03, -1.2], [0, 0.0, -1.9]], 0.05, 10, 6, 0.014);
      for (const s of [-1, 1]) { f.bola(P.peixeArraia, [0.1, 0.08, 0.12], [s * 0.2, 0.17, 0.52], undefined, 12); f.bola(P.peixeOlho, [0.05, 0.05, 0.05], [s * 0.26, 0.2, 0.58], undefined, 10); f.bola(P.peixeOlho, [0.024, 0.01, 0.024], [s * 0.12, -0.185, 0.56], undefined, 8); } break;
    }
  }
  return f.geometria();
}
const geos = new Map<EspecieDeAquario, THREE.BufferGeometry>();
const geo = (e: EspecieDeAquario): THREE.BufferGeometry => { let g = geos.get(e); if (!g) { g = moldar(e); geos.set(e, g); } return g.clone(); };

/** um peixe só, em pé no retrato (o teste) */
export function peixeDeAquario(e: EspecieDeAquario): THREE.Mesh { const g = geo(e); g.setAttribute('aNado', new THREE.InstancedBufferAttribute(new Float32Array([0, 0]), 2)); return new THREE.Mesh(g, toon(0xffffff, { corPorVertice: true, doubleSide: true })); }

export interface Moradores { especie: EspecieDeAquario; quantos: number; tam: number; /** a altura em que passeiam (0 no chão, 1 no alto) */ de: number; ate: number; pressa: number; /** o cardume que anda junto */ junto?: boolean }

const giroDe = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** OS PEIXES de um tanque de `l` × `a` × `f` metros (o chão em `y = 0`, o meio em `x = z = 0`) */
export class Cardumes {
  readonly group = new THREE.Group();
  /** 0 passeando, 1 todo mundo lá em cima, comendo */
  comida = 0;
  private quer = 0; private t = 0;
  private readonly lotes: Array<{ m: THREE.InstancedMesh; nado: THREE.InstancedBufferAttribute; k: Moradores; onde: Float32Array; giro: Float32Array; fase: Float32Array }> = [];
  private readonly M = new THREE.Matrix4(); private readonly Q = new THREE.Quaternion(); private readonly E = new THREE.Euler(0, 0, 0, 'YXZ'); private readonly S = new THREE.Vector3(); private readonly V = new THREE.Vector3();

  constructor(private readonly l: number, private readonly a: number, private readonly f: number, lista: readonly Moradores[]) {
    this.group.name = 'cardumes';
    for (const k of lista) {
      const g = geo(k.especie), nado = new THREE.InstancedBufferAttribute(new Float32Array(k.quantos * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aNado', nado);
      const m = new THREE.InstancedMesh(g, nadar(), k.quantos); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.name = `aquario-${k.especie}`; m.frustumCulled = false; m.userData.semSombra = true; this.group.add(m);
      this.lotes.push({ m, nado, k, onde: new Float32Array(k.quantos * 3), giro: new Float32Array(k.quantos), fase: new Float32Array(k.quantos) });
    }
    this.update(0); for (const L of this.lotes) for (let i = 0; i < L.k.quantos; i++) L.giro[i] = i % 2 ? Math.PI / 2 : -Math.PI / 2; this.update(1 / 60);
  }
  alimentar(sim: boolean): void { this.quer = sim ? 1 : 0; }
  private passeio(k: Moradores, i: number, n: number, t: number, o: THREE.Vector3): THREE.Vector3 {
    const c = k.junto ? 0 : i, s = n * 2.3 + c * 1.93, w = k.pressa * (0.2 + ((c * 7 + n) % 5) * 0.022), folga = Math.max(0.1, this.l / 2 - k.tam * 1.2), y = k.de + (k.ate - k.de) * (0.5 + 0.5 * Math.sin(t * w * 0.83 + s * 1.7));
    o.set(folga * (Math.sin(t * w + s) * 0.86 + Math.sin(t * w * 2.3 + s * 2.1) * 0.14), this.a * y, (this.f / 2 - k.tam * 0.5) * 0.86 * Math.sin(t * w * 1.37 + s * 0.7));
    if (k.junto) { const a = i * 2.4, r = Math.sqrt(i / k.quantos) * 0.42; o.x += Math.cos(a) * r + Math.sin(t * 0.9 + i) * 0.03; o.y += Math.sin(a) * r * 0.42 + Math.sin(t * 1.3 + i * 1.7) * 0.02; o.z += Math.sin(a * 1.7) * this.f * 0.16; o.x = Math.max(-folga, Math.min(folga, o.x)); }
    return o;
  }
  update(dt: number): void {
    this.t += dt; this.comida += (this.quer - this.comida) * (1 - Math.exp(-dt * 1.6)); const { M, Q, E, S, V } = this, t = this.t, c = this.comida;
    this.lotes.forEach((L, n) => {
      for (let i = 0; i < L.k.quantos; i++) {
        const k = L.k, j = i * 3; this.passeio(k, i, n, t, V);
        if (c > 0.001) { const s = i * 2.4 + n * 1.3, x = Math.sin(s * 3.1) * this.l * 0.3 + Math.sin(t * 1.7 + s) * 0.14, y = this.a * (0.86 - (i % 4) * 0.05 - n * 0.035) + Math.abs(Math.sin(t * 3.1 + s)) * 0.06; V.x += (x - V.x) * c; V.y += (y - V.y) * c; V.z += (Math.cos(s * 2.3) * this.f * 0.26 - V.z) * c; }
        const vx = V.x - L.onde[j], vy = V.y - L.onde[j + 1], vz = V.z - L.onde[j + 2], v = dt > 0 ? Math.hypot(vx, vy, vz) / dt : 0; L.onde[j] = V.x; L.onde[j + 1] = V.y; L.onde[j + 2] = V.z;
        if (v > 0.015 && v < 9) L.giro[i] += giroDe(Math.atan2(vx, vz) - L.giro[i]) * (1 - Math.exp(-dt * 3.4));
        L.fase[i] += dt * (2.4 + Math.min(3, v) * 9); const raia = k.especie === 'arraia', sobe = v > 0.015 && dt > 0 ? Math.max(-0.6, Math.min(0.6, (vy / dt) * 0.7)) : 0;
        Q.setFromEuler(E.set(-sobe - (raia ? 0 : c * 0.35), L.giro[i], raia ? Math.sin(t * 1.4) * 0.22 : 0)); M.compose(V, Q, S.setScalar(k.tam)); L.m.setMatrixAt(i, M); L.nado.setXY(i, L.fase[i] + i, raia ? 0.03 : 0.09 + Math.min(0.2, v * 0.22));
      }
      L.m.instanceMatrix.needsUpdate = true; L.nado.needsUpdate = true;
    });
  }
}

/** AS BOLHAS: colunas que sobem balançando, num lote */
export class Bolhas {
  readonly malha: THREE.InstancedMesh; private t = 0; private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly p = new THREE.Vector3(); private readonly s = new THREE.Vector3();
  constructor(private readonly fontes: ReadonlyArray<readonly [number, number, number]>, private readonly alto: number, private readonly porFonte = 9, private readonly tam = 0.03) {
    this.malha = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), toon(P.aquarioLuz, { opacity: 0.62, glow: 0.5 }), fontes.length * porFonte); this.malha.name = 'bolhas'; this.malha.frustumCulled = false; this.malha.userData.semSombra = true; this.malha.renderOrder = 3; this.update(0);
  }
  update(dt: number): void {
    this.t += dt; let n = 0; for (const [i, [x, y, z]] of this.fontes.entries()) for (let j = 0; j < this.porFonte; j++) { const k = (this.t * (0.2 + (i % 3) * 0.02) + j / this.porFonte + i * 0.37) % 1, w = this.t * 2.2 + j * 1.9 + i; this.p.set(x + Math.sin(w + k * 7) * 0.035 * (0.4 + k), y + k * (this.alto - y), z + Math.cos(w * 0.8) * 0.02); const e = this.tam * (0.45 + ((j * 5) % 7) * 0.11) * Math.min(1, k * 9) * (k > 0.96 ? (1 - k) * 25 : 1) * (0.8 + k * 0.5); this.malha.setMatrixAt(n++, this.m.compose(this.p, this.q, this.s.setScalar(Math.max(0.0001, e)))); }
    this.malha.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================== o aquário-parede

/** o fundo pintado: a luz que desce em raios, o recife ao longe e as bolhas */
function recife(): THREE.CanvasTexture {
  const t = novaTextura('aquario-recife', 1, (c, s) => {
    const k = new THREE.Color(), css = (hex: number, l = 0): string => `#${k.set(hex).offsetHSL(0, 0, l).getHexString()}`, rnd = sorteio(1409), g = c.createLinearGradient(0, 0, 0, s); g.addColorStop(0, css(P.aquarioLuz)); g.addColorStop(0.14, css(P.aquarioClaro)); g.addColorStop(0.5, css(P.aquarioMeio)); g.addColorStop(1, css(P.aquarioFundo)); c.fillStyle = g; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 9; i++) { const x = s * (0.02 + i * 0.12 + rnd() * 0.05), w = s * (0.02 + rnd() * 0.045), q = c.createLinearGradient(0, 0, 0, s * 0.85); q.addColorStop(0, 'rgba(255,255,255,0.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w * 2.4 - s * 0.12, s * 0.9); c.lineTo(x - w - s * 0.12, s * 0.9); c.fill(); }
    for (const [y, a, l] of [[0.74, 0.2, 0.05], [0.86, 0.17, -0.02]] as const) { c.fillStyle = css(P.aquarioFundo, l); c.beginPath(); c.moveTo(0, s); for (let i = 0; i <= 26; i++) c.lineTo((s * i) / 26, s * (y - a * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.3 + y * 9))) * (0.55 + rnd() * 0.45))); c.lineTo(s, s); c.fill(); for (let i = 0; i < 9; i++) { const x = rnd() * s, h = s * (0.1 + rnd() * 0.16); c.strokeStyle = css(P.aquarioFundo, l + 0.03); c.lineWidth = s * 0.011; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, s * y); c.bezierCurveTo(x + s * 0.03, s * y - h * 0.4, x - s * 0.03, s * y - h * 0.7, x + s * 0.012, s * y - h); c.stroke(); } }
    c.fillStyle = 'rgba(210,251,242,0.4)'; for (let i = 0; i < 44; i++) { c.beginPath(); c.arc(rnd() * s, rnd() * s, s * (0.0018 + rnd() * 0.005), 0, 7); c.fill(); }
  }, 1024); t.repeat.set(1, 1); return t;
}

/** um coral: `galho` (tubos que se dividem), `leque`, `cerebro` ou `tubos` */
function coral(g: THREE.Object3D, tipo: 'galho' | 'cerebro' | 'tubos' | 'anemona', cor: number, x: number, y: number, z: number, k: number, semente: number): void {
  const rnd = sorteio(semente), claro = new THREE.Color(cor).lerp(new THREE.Color(0xffffff), 0.42).getHex();
  if (tipo === 'cerebro') { const q = new THREE.SphereGeometry(1, 26, 16), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const e = 1 + Math.sin(p.getX(i) * 11 + Math.sin(p.getZ(i) * 7) * 2) * 0.055; p.setXYZ(i, p.getX(i) * e, p.getY(i) * e * 0.72, p.getZ(i) * e); } q.computeVertexNormals(); por(g, q, cor, x, y, z).scale.setScalar(0.24 * k); return; }
  if (tipo === 'tubos') { for (let i = 0; i < 6; i++) { const a = i * 2.4, r = 0.07 * Math.sqrt(i) * k, h = (0.42 - i * 0.045) * k; por(g, torneado([[0.03, 0], [0.042, 0.8], [0.056, 1], [0.034, 0.97], [0.026, 0.6]].map(([b, c]) => [b * k, c * h] as const), 12), i % 2 ? cor : claro, x + Math.cos(a) * r, y, z + Math.sin(a) * r).rotation.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16); } return; }
  if (tipo === 'anemona') { por(g, torneado([[0.0001, 0], [0.12 * k, 0], [0.1 * k, 0.1 * k], [0.13 * k, 0.15 * k], [0.0001, 0.15 * k]], 16), cor, x, y, z); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 0.12 * k, h = (0.17 + rnd() * 0.06) * k, b = v3(x + Math.cos(a) * r, y + 0.13 * k, z + Math.sin(a) * r), e = v3(b.x + Math.cos(a) * r * 0.9, b.y + h, b.z + Math.sin(a) * r * 0.9); tora(g, b, e, 0.013 * k, claro, { gomos: 5, semPontas: true }); por(g, new THREE.SphereGeometry(0.02 * k, 6, 5), cor, e.x, e.y, e.z); } return; }
  const ramo = (a: THREE.Vector3, d: THREE.Vector3, l: number, r: number, n: number): void => { const b = a.clone().addScaledVector(d, l); por(g, new THREE.CylinderGeometry(r * 0.8, r, l, 7, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d)), cor, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); por(g, new THREE.SphereGeometry(r * (n ? 0.84 : 1.05), 7, 5), n ? cor : claro, b.x, b.y, b.z); if (n) for (const s of [-1, 1]) ramo(b, d.clone().add(v3(s * (0.42 + rnd() * 0.25), 0.1, (rnd() - 0.5) * 0.5)).normalize(), l * 0.74, r * 0.78, n - 1); };
  for (let i = 0; i < 2; i++) ramo(v3(x + (i - 0.5) * 0.08 * k, y - 0.02, z), v3((i - 0.5) * 0.8, 1, 0).normalize(), 0.17 * k, 0.03 * k, 3);
}

/** a fita de alga: 1 m, afinando para a ponta, com a ondinha */
function fitaDeAlga(l: number): THREE.BufferGeometry { const g = new THREE.PlaneGeometry(l, 1, 2, 9).translate(0, 0.5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * y * 0.8) + Math.sin(y * 9) * 0.035); p.setZ(i, Math.cos(y * 7) * 0.03); } g.computeVertexNormals(); return g; }

/** as medidas do aquário-parede: o vidro, e onde ele começa e acaba na altura */
export const PAREDAO = { l: 6.2, y0: 0.62, y1: 2.72, fundo: 1.0 } as const;

/**
 * O AQUÁRIO-PAREDE. O quadro: a face do vidro em `z = 0`, olhando para `+Z`; o tanque vai para trás (`fundo`). `leve` é a
 * versão que se vê de fora da casa, pela vidraça: os mesmos peixes, sem o rodapé de madeira nem as luzes do chão.
 */
export class AquarioParede {
  readonly group = new THREE.Group(); readonly peixes: Cardumes; private readonly bolhas: Bolhas; private readonly flocos: THREE.InstancedMesh; private t = 0; private cai = 0;
  private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly e = new THREE.Euler(); private readonly p = new THREE.Vector3(); private readonly s = new THREE.Vector3();
  constructor(vento: Vento, leve = false) {
    const g = this.group, { l, y0, y1, fundo: F } = PAREDAO, a = y1 - y0, X = l / 2; g.userData.peca = 'aquario-parede';
    const fixo = new THREE.Group(); fixo.name = 'casco'; g.add(fixo);
    // ---- por dentro: o recife pintado, os lados, a areia ondulada, as pedras e os corais
    const f = por(g, new THREE.PlaneGeometry(l, a), pinturaAcesa(recife()), 0, y0 + a / 2, -F); f.userData.semSombra = true; f.name = 'recife';
    for (const s of [-1, 1]) por(fixo, new THREE.PlaneGeometry(F, a).rotateY(-s * Math.PI / 2), toon(P.aquarioMeio, { glow: 0.3 }), s * X, y0 + a / 2, -F / 2);
    const areia = new THREE.PlaneGeometry(l, F, 46, 10).rotateX(-Math.PI / 2), pa = areia.attributes.position, chao = (x: number, z: number): number => y0 + 0.09 + Math.sin(x * 1.9 + 0.6) * 0.045 + Math.sin(x * 4.7 + z * 5) * 0.014 - z * 0.05; for (let i = 0; i < pa.count; i++) pa.setY(i, pa.getZ(i) > F / 2 - 0.02 ? y0 - 0.1 : chao(pa.getX(i), pa.getZ(i) - F / 2)); areia.computeVertexNormals(); por(fixo, areia, P.aquarioAreia, 0, 0, -F / 2);
    const rnd = sorteio(313), pedra = (x: number, z: number, r: number): void => { const k = new THREE.IcosahedronGeometry(1, 2), p = k.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + Math.sin(p.getX(i) * 3.1 + r * 40) * Math.cos(p.getY(i) * 2.7 + p.getZ(i) * 3.3) * 0.16; p.setXYZ(i, p.getX(i) * n, p.getY(i) * n * 0.74, p.getZ(i) * n * 0.8); } k.computeVertexNormals(); por(fixo, k, rnd() < 0.5 ? P.aquarioPedra : new THREE.Color(P.aquarioPedra).lerp(new THREE.Color(0xffffff), 0.16).getHex(), x, chao(x, z) + r * 0.2, z).scale.setScalar(r); };
    for (const [x, z, r] of [[-2.55, -0.55, 0.36], [-2.05, -0.7, 0.26], [-2.85, -0.3, 0.2], [0.55, -0.72, 0.3], [0.95, -0.55, 0.22], [2.5, -0.6, 0.4], [2.05, -0.4, 0.22], [2.88, -0.3, 0.2], [-0.8, -0.5, 0.15]] as const) pedra(x, z, r);
    for (const [k, cor, x, z, t] of ([['galho', P.coralRosa, -2.45, -0.5, 1.25], ['cerebro', P.coralLaranja, -1.75, -0.42, 0.9], ['tubos', P.coralRoxo, -2.88, -0.52, 1.0], ['anemona', P.coralRosa, 0.72, -0.42, 1.2], ['galho', P.coralAmarelo, 0.42, -0.72, 0.95], ['cerebro', P.coralRoxo, 1.25, -0.6, 0.75], ['galho', P.coralLaranja, 2.62, -0.52, 1.35], ['tubos', P.coralRosa, 2.1, -0.62, 1.05], ['cerebro', P.coralAmarelo, 2.86, -0.3, 0.55], ['tubos', P.coralLaranja, -0.62, -0.68, 0.75]] as const).filter((_, i) => !leve || i < 3 || i === 6)) coral(fixo, k, cor, x, chao(x, z) + (k === 'galho' ? 0.18 : 0.02), z, t, Math.floor(x * 100 + 700));
    // o arco de pedra por onde eles passam, e o baú com a tampa entreaberta
    por(fixo, new THREE.TorusGeometry(0.3, 0.085, 8, 18, Math.PI), P.aquarioPedra, -0.05, chao(0, -0.5) - 0.02, -0.52).scale.set(1.15, 1.1, 1); const bx = 1.68, by = chao(1.68, -0.3); por(fixo, quina(0.34, 0.17, 0.2, 0.02), P.gabineteLambriClaro, bx, by + 0.08, -0.32); const tampa = por(fixo, new THREE.CylinderGeometry(0.1, 0.1, 0.34, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), P.gabineteLambriClaro, bx, by + 0.2, -0.38); tampa.rotation.x = -0.5; for (const s of [-1, 1]) por(fixo, quina(0.03, 0.19, 0.215, 0.008), P.ursaoOuro, bx + s * 0.11, by + 0.085, -0.32); for (let i = 0; i < 9; i++) por(fixo, new THREE.CylinderGeometry(0.026, 0.026, 0.01, 10), P.ursaoOuro, bx - 0.12 + rnd() * 0.24, by + 0.17 + rnd() * 0.02, -0.29 + rnd() * 0.08).rotation.set(rnd(), 0, rnd());
    // as algas, que balançam (um lote)
    const fita = fitaDeAlga(0.09);
    const algas = new Lote(fita, vento.material(0xffffff)), q = new THREE.Quaternion(); for (const [x, z, n, h] of [[-1.35, -0.75, 7, 1.15], [-2.95, -0.75, 6, 1.4], [1.55, -0.8, 6, 1.0], [2.95, -0.8, 6, 1.35], [0.0, -0.85, 5, 0.75]] as const) for (let i = 0; i < n; i++) { const u = x + (rnd() - 0.5) * 0.42, w = z + (rnd() - 0.5) * 0.14; if (Math.abs(u) > X - 0.05) continue; algas.por(null, v3(u, chao(u, w) - 0.03, w), q.clone().setFromAxisAngle(v3(0, 1, 0), rnd() * 3), v3(1, h * (0.6 + rnd() * 0.45), 1), rnd() < 0.5 ? P.algaClara : P.algaFunda); } algas.montar(g);
    // ---- a moldura: o vigote de cedro com o friso de latão, o filete aceso e o vidro
    const e = 0.2; for (const s of [-1, 1]) tabua(fixo, e, a + e * 2 - 0.03, 0.27, P.gabineteLambri, s * (X + e / 2 - 0.02), y0 + a / 2, 0.0); for (const [y, s] of [[y1 + e / 2 - 0.02, 1], [y0 - e / 2 + 0.02, -1]] as const) { tabua(fixo, l + 0.02, e, 0.25, P.gabineteLambri, 0, y, 0.0); por(fixo, new THREE.BoxGeometry(l - 0.02, 0.022, 0.03), P.ursaoOuro, 0, y - s * 0.085, 0.115); } for (const s of [-1, 1]) por(fixo, new THREE.BoxGeometry(0.022, a - 0.02, 0.03), P.ursaoOuro, s * (X - 0.03), y0 + a / 2, 0.117);
    por(fixo, new THREE.BoxGeometry(l - 0.1, 0.03, 0.07), toon(P.aquarioLuz, { glow: 0.95 }), 0, y1 - 0.04, -0.12);
    // a superfície, vista de baixo do alto da moldura, e o vidro com os dois reflexos
    const v = por(g, new THREE.PlaneGeometry(l, a), toon(P.aquarioClaro, { opacity: 0.1 }), 0, y0 + a / 2, -0.03); v.name = 'vidro-do-aquario'; v.userData.semSombra = true; v.renderOrder = 4;
    for (const [x, w] of [[-2.3, 0.34], [-1.82, 0.12], [1.5, 0.22]] as const) { const h = new THREE.Shape([[x, 0], [x + w, 0], [x + w + 0.62, a - 0.02], [x + 0.62, a - 0.02]].map(([b, c]) => new THREE.Vector2(b, c))); const r = por(g, new THREE.ShapeGeometry(h), toon(0xffffff, { opacity: 0.075, glow: 1 }), 0, y0 + 0.01, -0.02); r.userData.semSombra = true; r.renderOrder = 5; }
    fundir(juntarCores(fixo));
    // ---- os moradores
    this.peixes = new Cardumes(l - 0.16, a - 0.12, F - 0.14, [
      { especie: 'palhaco', quantos: leve ? 3 : 5, tam: 0.17, de: 0.2, ate: 0.46, pressa: 1.5 }, { especie: 'cirurgiao', quantos: leve ? 3 : 4, tam: 0.21, de: 0.42, ate: 0.86, pressa: 1.7 }, { especie: 'borboleta', quantos: leve ? 3 : 4, tam: 0.19, de: 0.32, ate: 0.8, pressa: 1.2 },
      { especie: 'neon', quantos: leve ? 12 : 22, tam: 0.075, de: 0.4, ate: 0.8, pressa: 1.9, junto: true }, ...(leve ? [] : [{ especie: 'disco', quantos: 2, tam: 0.2, de: 0.45, ate: 0.75, pressa: 0.9 }, { especie: 'baiacu', quantos: 1, tam: 0.19, de: 0.3, ate: 0.66, pressa: 0.75 }] as const), { especie: 'arraia', quantos: 1, tam: 0.34, de: 0.5, ate: 0.88, pressa: 1.05 },
    ]); this.peixes.group.position.set(0, y0 + 0.06, -F / 2 - 0.02); g.add(this.peixes.group);
    this.bolhas = new Bolhas([[-1.05, y0 + 0.15, -0.5], [1.7, y0 + 0.28, -0.4], [2.35, y0 + 0.2, -0.7]], y1 - 0.06, leve ? 6 : 10); g.add(this.bolhas.malha);
    this.flocos = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 5), toon(P.coralLaranja, { doubleSide: true, glow: 0.2 }), 34); this.flocos.name = 'flocos'; this.flocos.visible = false; this.flocos.frustumCulled = false; this.flocos.userData.semSombra = true; g.add(this.flocos);
    // a luz da água na sala: o clarão no chão e o ar azulado na frente do vidro
    if (!leve) for (const [x, r, k] of [[-1.7, 2.6, 0.2], [1.7, 2.6, 0.2]] as const) { const z = pocaDeLuz(r, P.aquarioClaro, k); z.position.set(x, 0.03, 1.5); g.add(z); }
    const h = haloDeLampada(leve ? 4.4 : 5.2, P.aquarioClaro, leve ? 0.3 : 0.16); h.position.set(0, y0 + a / 2, 0.3); g.add(h);
  }
  /** a comida cai no alto por `s` segundos, e todo mundo sobe */
  alimentar(s = 7): void { this.cai = s; this.flocos.visible = true; this.peixes.alimentar(true); }
  update(dt: number): void {
    this.t += dt; this.peixes.update(dt); this.bolhas.update(dt); if (!this.flocos.visible) return;
    this.cai -= dt; if (this.cai < 1.6) this.peixes.alimentar(false); if (this.cai <= 0) { this.flocos.visible = false; return; }
    const { l, y1 } = PAREDAO; for (let i = 0; i < 34; i++) { const k = (this.t * 0.16 + i * 0.137) % 1, x = Math.sin(i * 7.7) * l * 0.36 + Math.sin(this.t * 1.3 + i) * 0.05, e = 0.022 * Math.min(1, this.cai) * (k > 0.8 ? (1 - k) * 5 : 1); this.flocos.setMatrixAt(i, this.m.compose(this.p.set(x, y1 - 0.08 - k * 0.7, -0.5 + Math.cos(i * 3.3) * 0.26), this.q.setFromEuler(this.e.set(this.t * 2 + i, i, this.t + i)), this.s.setScalar(Math.max(0.0001, e)))); } this.flocos.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================== as colunas

export const COLUNA = { raio: 0.46, alto: 2.35, base: 0.42 } as const;
/** o casco da coluna: a base e o chapéu de madeira com latão, a areia e a planta; o vidro e a água são duas cascas */
function casco(g: THREE.Group): void {
  const { raio: R, alto: H, base: B } = COLUNA, c = new THREE.Group(); c.name = 'casco'; g.add(c);
  por(c, torneado([[0.0001, 0], [R + 0.13, 0], [R + 0.13, 0.1], [R + 0.05, 0.15], [R + 0.03, B - 0.1], [R + 0.1, B - 0.03], [R + 0.1, B], [0.0001, B]], 34), P.gabineteLambri); por(c, new THREE.TorusGeometry(R + 0.085, 0.018, 6, 38).rotateX(Math.PI / 2), P.ursaoOuro, 0, B + 0.005, 0); por(c, torneado([[0.0001, 0], [R + 0.08, 0], [R + 0.1, 0.06], [R - 0.04, 0.2], [0.12, 0.27], [0.0001, 0.3]], 34), P.gabineteLambri, 0, H, 0); por(c, new THREE.TorusGeometry(R + 0.07, 0.018, 6, 38).rotateX(Math.PI / 2), P.ursaoOuro, 0, H - 0.005, 0); por(c, new THREE.SphereGeometry(0.055, 12, 9), P.ursaoOuro, 0, H + 0.33, 0); por(c, new THREE.CircleGeometry(R - 0.03, 26).rotateX(Math.PI / 2), toon(P.aquarioLuz, { glow: 0.95 }), 0, H - 0.012, 0);
  por(c, torneado([[R - 0.02, 0], [R - 0.02, 0.02], [R * 0.5, 0.08], [0.0001, 0.1]], 26), P.aquarioAreia, 0, B, 0); fundir(juntarCores(c));
  // a água: a casca do FUNDO opaca e virada para dentro (é nela que o bicho se recorta), e um véu na frente
  const fundo = new THREE.CylinderGeometry(R - 0.015, R - 0.015, H - B, 32, 5, true).scale(-1, 1, 1), pf = fundo.attributes.position, cf = new Float32Array(pf.count * 3), k = new THREE.Color(), k2 = new THREE.Color(P.aquarioClaro); for (let i = 0; i < pf.count; i++) { k.set(P.aquarioFundo).lerp(k2, pf.getY(i) / (H - B) + 0.5); cf.set([k.r, k.g, k.b], i * 3); } fundo.setAttribute('color', new THREE.BufferAttribute(cf, 3)); const fu = por(g, fundo, acesoPorVertice(), 0, (H + B) / 2, 0); fu.name = 'fundo-da-coluna'; fu.userData.semSombra = true;
  const agua = por(g, new THREE.CylinderGeometry(R - 0.02, R - 0.02, H - B, 32, 1, true), toon(P.aquarioClaro, { opacity: 0.12, glow: 0.35 }), 0, (H + B) / 2, 0); agua.name = 'agua-da-coluna'; agua.userData.semSombra = true; agua.renderOrder = 4;
  for (const [a, w, o] of [[0.95, 0.12, 0.3], [0.68, 0.04, 0.22]] as const) { const r = por(g, new THREE.CylinderGeometry(R, R, H - B - 0.2, 4, 1, true, a - w, w * 2), toon(0xffffff, { opacity: o, glow: 1 }), 0, (H + B) / 2, 0); r.userData.semSombra = true; r.renderOrder = 5; }
  const h = haloDeLampada(2.6, P.aquarioClaro, 0.26); h.position.set(0, (H + B) / 2, 0); g.add(h); const p = pocaDeLuz(1.5, P.aquarioClaro, 0.3); p.position.y = 0.03; g.add(p);
}

/** a coluna dos CAVALOS-MARINHOS: o casal que dança de rabo dado, em volta de uma alga */
export class ColunaDosCavalos {
  readonly group = new THREE.Group(); private readonly par: THREE.Group[] = []; private readonly bolhas: Bolhas; private t = 0;
  constructor(vento: Vento) {
    const g = this.group; g.userData.peca = 'coluna-dos-cavalos'; casco(g); const B = COLUNA.base;
    const fita = fitaDeAlga(0.075), algas = new Lote(fita, vento.material(0xffffff)), q = new THREE.Quaternion(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.08 + (i % 3) * 0.09; algas.por(null, v3(Math.cos(a) * r, B + 0.05, Math.sin(a) * r), q.clone().setFromAxisAngle(v3(0, 1, 0), a), v3(1, 0.7 + (i % 4) * 0.24, 1), i % 2 ? P.algaClara : P.algaFunda); } algas.montar(g);
    for (const s of [-1, 1]) {
      const f = new Forja(false), cor = s > 0 ? P.cavaloMarinho : P.coralRosa, crista = s > 0 ? P.cavaloMarinhoCrista : P.coralRoxo, claro = P.nemesioBarriga;
      f.rolo((_x, y) => (Math.sin(y * 62) > 0.55 ? crista : cor), [[0, 0.34, 0.05], [0, 0.22, -0.035], [0, 0.06, -0.02], [0, -0.1, 0.035], [0, -0.24, 0.0], [0, -0.34, 0.05], [0, -0.36, 0.12], [0, -0.3, 0.15], [0, -0.27, 0.11]], 0.06, 0.016, 34, 12); f.bola((_x, _y, z) => (z > 0.05 ? claro : cor), [0.068, 0.125, 0.085], [0, 0.06, 0.02], undefined, 18); f.bola(cor, [0.068, 0.07, 0.085], [0, 0.375, 0.07], undefined, 18); f.rolo(cor, [[0, 0.37, 0.13], [0, 0.35, 0.21], [0, 0.345, 0.25]], 0.024, 0.026, 6, 10);
      for (let i = 0; i < 5; i++) f.bola(crista, [0.012, 0.03 - Math.abs(i - 1.5) * 0.004, 0.018], [0, 0.445 - i * 0.034, 0.05 - i * 0.03], [-0.5 - i * 0.25, 0, 0], 8); f.chapa(crista, aba([[0, 0.05], [0.09, 0.07], [0.12, 0], [0.09, -0.06], [0, -0.05]]), 0.012, 0.004, [0, 0.06, -0.06], EM_PE);
      for (const d of [-1, 1]) { f.bola(0xffffff, [0.02, 0.022, 0.012], [d * 0.058, 0.385, 0.095], [0, d * 1.1, 0], 10); f.bola(P.peixeOlho, [0.014, 0.017, 0.012], [d * 0.066, 0.385, 0.1], [0, d * 1.1, 0], 10); f.bola(P.peixeBlush, [0.014, 0.009, 0.006], [d * 0.058, 0.35, 0.115], [0, d * 1.0, 0], 8); }
      const c = new THREE.Group(); c.name = `cavalo-${s}`; const m = por(c, f.geometria(), toon(0xffffff, { corPorVertice: true, doubleSide: true })); m.userData.semSombra = true; c.scale.setScalar(1.18); g.add(c); this.par.push(c);
    }
    this.bolhas = new Bolhas([[0.24, B + 0.06, -0.16]], COLUNA.alto - 0.06, 8, 0.024); g.add(this.bolhas.malha); this.update(0);
  }
  update(dt: number): void { this.t += dt; const t = this.t, r = 0.17 + Math.sin(t * 0.43) * 0.025, a = t * 0.34; this.par.forEach((c, i) => { const s = i ? 1 : -1, b = a + (i ? Math.PI : 0); c.position.set(Math.cos(b) * r, 1.36 + Math.sin(t * 0.62) * 0.2 + s * Math.sin(t * 0.9) * 0.035, Math.sin(b) * r); c.rotation.set(Math.sin(t * 1.1 + i) * 0.06, Math.atan2(-Math.cos(b), -Math.sin(b)) + s * 0.25, Math.sin(t * 1.3 + i * 2) * 0.05); }); this.bolhas.update(dt); }
}

/** a coluna das ÁGUAS-VIVAS (que não são peixe: moram aqui de favor) */
export class ColunaDasAguasVivas {
  readonly group = new THREE.Group(); private readonly sinos: THREE.InstancedMesh; private readonly fios: THREE.InstancedMesh; private t = 0; private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly e = new THREE.Euler(); private readonly p = new THREE.Vector3(); private readonly s = new THREE.Vector3();
  constructor() {
    const g = this.group, N = 5; g.userData.peca = 'coluna-das-aguas-vivas'; casco(g);
    this.sinos = new THREE.InstancedMesh(torneado([[0.98, -0.1], [1, 0], [0.92, 0.34], [0.66, 0.66], [0.32, 0.84], [0.0001, 0.88]], 22), toon(P.aguaViva, { opacity: 0.8, glow: 0.42, doubleSide: true }), N);
    const f = new Forja(false); for (let i = 0; i < 9; i++) { const a = i * 0.698, r = 0.78; f.tubo(P.aguaVivaLuz, [[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r * 0.9, -0.9, Math.sin(a) * r * 0.9], [Math.cos(a + 0.3) * r * 0.7, -1.7, Math.sin(a + 0.3) * r * 0.7], [Math.cos(a) * r * 0.8, -2.5, Math.sin(a) * r * 0.8]], 0.05, 12, 5, 0.016); } for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; f.rolo(P.aguaViva, [[Math.cos(a) * 0.22, 0.4, Math.sin(a) * 0.22], [Math.cos(a) * 0.3, -0.5, Math.sin(a) * 0.3], [Math.cos(a + 0.5) * 0.2, -1.3, Math.sin(a + 0.5) * 0.2]], 0.13, 0.05, 12, 8); }
    this.fios = new THREE.InstancedMesh(f.geometria(), toon(0xffffff, { corPorVertice: true, glow: 0.16 }), N); for (const x of [this.sinos, this.fios]) { x.frustumCulled = false; x.userData.semSombra = true; g.add(x); } this.sinos.renderOrder = 3; this.update(0);
  }
  update(dt: number): void { this.t += dt; const t = this.t; for (let i = 0; i < 5; i++) { const b = t * (1.5 + i * 0.13) + i * 1.9, a = Math.sin(b), k = 0.11 + (i % 3) * 0.022, y = 0.92 + ((i * 0.27 + t * 0.016) % 1) * 1.12 + Math.sin(b - 0.7) * 0.035, x = Math.cos(i * 2.4 + t * 0.07) * 0.2, z = Math.sin(i * 2.4 + t * 0.07) * 0.2, some = Math.min(1, (y - 0.86) * 6, (2.12 - y) * 6); this.q.setFromEuler(this.e.set(Math.sin(t * 0.5 + i) * 0.16, 0, Math.cos(t * 0.43 + i) * 0.16)); const w = k * Math.max(0.0001, some); this.sinos.setMatrixAt(i, this.m.compose(this.p.set(x, y, z), this.q, this.s.set(w * (1 - a * 0.13), w * (1 + a * 0.16), w * (1 - a * 0.13)))); this.fios.setMatrixAt(i, this.m.compose(this.p, this.q, this.s.set(w * (1 - a * 0.1), w * (0.92 + Math.sin(b - 1.2) * 0.1), w * (1 - a * 0.1)))); } this.sinos.instanceMatrix.needsUpdate = this.fios.instanceMatrix.needsUpdate = true; }
}
