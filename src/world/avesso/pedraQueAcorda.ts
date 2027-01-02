import * as THREE from 'three';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { PINTADA, pintada } from '../chales/kit';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote } from '../../core/materials';

/** ============================ O QUE ACONTECE NA PEDRA DA FONTE (`docs/O-AVESSO.md`, §9), no quadro da fonte: o olho que pisca, as rachaduras acesas */
const V = THREE.Vector3;
export class PedraQueAcorda {
  readonly group = new THREE.Group(); /** 0 o olho pintado na pedra, 1 um olho de verdade */ olho = 0; /** 0 a 1: a pálpebra de pedra fechando */ palpebra = 0; /** quanto das rachaduras já correu */ racha = 0; /** a luz de dentro */ luz = 0; private readonly olhos: Array<{ vivo: THREE.Group; lida: THREE.Mesh }> = []; private readonly riscos: THREE.Mesh[] = []; private readonly halo: THREE.InstancedMesh; private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color();
  constructor() {
    for (const s of [-1, 1]) { const g = new THREE.Group(), vivo = new THREE.Group(), bola = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 12).scale(1, 1, 0.42), toon(P.koiTraco, { glow: 0.2 })), pupila = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 10).scale(1, 1, 0.4), toon(P.koiOlho)), brilho = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), flat(0xffffff)), lida = new THREE.Mesh(new THREE.SphereGeometry(0.056, 18, 12).scale(1, 1, 0.5), toon(P.chalePedra)); pupila.position.set(0, 0, s * 0.012); brilho.position.set(0.011, 0.013, s * 0.026); vivo.add(bola, pupila, brilho); g.add(vivo, lida); g.position.set(0.224, 1.448, s * 0.124); g.rotation.set(-s * 0.1, s * 0.42, 0); this.group.add(g); this.olhos.push({ vivo, lida }); }
    const fio = flat(P.koiVermelhaClara); for (const s of [-1, 1]) for (const ps of [[[0.2, 1.5], [0.1, 1.36], [0.14, 1.24], [0.0, 1.12], [0.03, 0.98], [-0.08, 0.86]], [[0.12, 1.3], [0.24, 1.22], [0.2, 1.12]], [[0.0, 1.12], [-0.14, 1.08], [-0.18, 0.98]], [[-0.04, 0.92], [0.06, 0.8], [0.0, 0.68]]] as const) { const c = new THREE.CatmullRomCurve3(ps.map(([x, y], i) => new V(x, y, s * (0.17 - Math.abs(y - 1.15) * 0.13 + (i % 2) * 0.012))), false, 'catmullrom', 0.05), q = new THREE.Mesh(new THREE.TubeGeometry(c, 22, 0.0085, 5), fio); this.group.add(q); this.riscos.push(q); }
    this.halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.koiVermelhaClara, 1, 0.5), 1); this.halo.frustumCulled = false; this.group.add(this.halo); this.group.traverse((o) => { o.userData.semSombra = true; }); this.group.name = 'pedra-que-acorda'; this.update();
  }
  update(): void {
    for (const { vivo, lida } of this.olhos) { vivo.visible = this.olho > 0.5; lida.visible = this.palpebra > 0.04; lida.scale.y = Math.max(0.05, this.palpebra); lida.position.y = 0.05 * (1 - this.palpebra); } for (const r of this.riscos) { r.visible = this.racha > 0.01; r.geometry.setDrawRange(0, Math.floor(22 * Math.min(1, this.racha)) * 30); } this.halo.visible = this.luz > 0.01; const e = 1.2 + this.luz * 2.2; this.halo.setMatrixAt(0, this.m.makeScale(e, e, e).setPosition(0.04, 1.15, 0)); this.halo.setColorAt(0, this.c.setScalar(this.luz * 0.85)); this.halo.instanceMatrix.needsUpdate = this.halo.instanceColor!.needsUpdate = true;
  }
}
/** o DÉCIMO SEXTO da roda: pequeno, recém-plantado, com a terra ainda remexida em volta e a marca dos dedos de quem apertou */
export function cogumeloReplantado(): THREE.Group {
  const g = new THREE.Group(), q: THREE.BufferGeometry[] = [pintada(new THREE.LatheGeometry([[0.0001, 0], [0.058, 0], [0.05, 0.05], [0.04, 0.12], [0.046, 0.17], [0.0001, 0.18]].map(([a, b]) => new THREE.Vector2(a, b)), 16), P.koiCreme), pintada(new THREE.SphereGeometry(0.115, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1).translate(0, 0.155, 0), P.cogumeloVermelho), pintada(new THREE.CircleGeometry(0.114, 20).rotateX(Math.PI / 2).translate(0, 0.157, 0), P.koiCreme)];
  for (const [a, b, r] of [[0.3, 0.5, 0.024], [1.7, 0.7, 0.019], [3.1, 0.45, 0.026], [4.4, 0.75, 0.02], [5.5, 0.3, 0.017], [0, 1.45, 0.022]] as const) q.push(pintada(new THREE.SphereGeometry(r, 9, 7).scale(1, 0.5, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), new V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)))).translate(Math.cos(a) * Math.cos(b) * 0.113, 0.155 + Math.sin(b) * 0.108, Math.sin(a) * Math.cos(b) * 0.113), 0xffffff));
  const terra = new THREE.SphereGeometry(0.17, 20, 8).scale(1, 0.26, 1), p = terra.getAttribute('position'); for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) * (1 + 0.24 * Math.sin(a * 5)) + 0.004 * Math.sin(a * 13)); } terra.computeVertexNormals(); q.push(pintada(terra, P.agulhasSecas)); for (let i = 0; i < 7; i++) q.push(pintada(new THREE.DodecahedronGeometry(0.018 + (i % 3) * 0.006).translate(Math.cos(i * 0.95) * (0.18 + (i % 2) * 0.05), 0.012, Math.sin(i * 0.95) * (0.18 + (i % 2) * 0.05)), P.agulhasSecas));
  const m = new THREE.Mesh(mergeGeometries(q.map((x) => (x.index ? x.toNonIndexed() : x))), PINTADA()); m.castShadow = m.receiveShadow = true; g.add(m); g.name = 'o-decimo-sexto'; return g;
}
/** PEGADAS molhadas, de um pé só de cada vez, pelo caminho `ps`: aparecem conforme se anda por elas */
export class Pegadas {
  readonly malha: THREE.InstancedMesh; readonly pontos: Array<{ x: number; z: number }> = []; private vistas = 0; private k = 0;
  constructor(ps: ReadonlyArray<readonly [number, number]>, piso: (x: number, z: number) => number) {
    const pe = new THREE.Shape(); pe.absellipse(0, 0.055, 0.052, 0.075, 0, Math.PI * 2, false, 0); const calc = new THREE.Shape(); calc.absellipse(0, -0.07, 0.04, 0.048, 0, Math.PI * 2, false, 0); const geo = mergeGeometries([new THREE.ShapeGeometry(pe, 8), new THREE.ShapeGeometry(calc, 8)]).rotateX(-Math.PI / 2); const c = new THREE.CatmullRomCurve3(ps.map(([x, z]) => new V(x, 0, z)), false, 'centripetal'), L = c.getLength(), n = Math.floor(L / 0.52), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new V(0, 1, 0), t = new V(), p = new V();
    this.malha = new THREE.InstancedMesh(geo, flat(P.pegadaMolhada, 0.42, true), n); this.malha.frustumCulled = false; this.malha.renderOrder = 5; this.malha.userData.semSombra = true; this.malha.name = 'pegadas-molhadas'; for (let i = 0; i < n; i++) { c.getPointAt((i + 0.5) / n, p); c.getTangentAt((i + 0.5) / n, t); const s = i % 2 ? 1 : -1, x = p.x - t.z * 0.13 * s, z = p.z + t.x * 0.13 * s; this.pontos.push({ x, z }); Q.setFromAxisAngle(Y, Math.atan2(-t.x, -t.z) - s * 0.1); this.malha.setMatrixAt(i, M.compose(new V(x, Math.max(0, piso(x, z)) + 0.022, z), Q, new V(1, 1, 1))); } this.malha.count = 0;
  }
  /** vão aparecendo um pouco à frente de quem segue; devolve quantas nasceram agora */
  seguir(x: number, z: number, dt: number): number { const P0 = this.pontos; let perto = 0, d = 1e9; for (let i = Math.max(0, this.vistas - 30); i < Math.min(P0.length, this.vistas + 6); i++) { const q = Math.hypot(P0[i].x - x, P0[i].z - z); if (q < d) { d = q; perto = i; } } const quer = d < 6 ? Math.min(P0.length, perto + 13) : this.vistas; this.k = Math.min(quer, Math.max(this.k, this.vistas) + dt * 9); const n = Math.floor(this.k), novas = Math.max(0, n - this.vistas); this.vistas = Math.max(this.vistas, n); this.malha.count = this.vistas; return novas; }
  /** já aparecem até o ponto mais perto de (x, z) */
  ate(x: number, z: number): void { let m = 0, d = 1e9; this.pontos.forEach((q, i) => { const k = Math.hypot(q.x - x, q.z - z); if (k <= d) { d = k; m = i; } }); this.vistas = m + 1; this.k = m + 1; this.malha.count = m + 1; }
  get ultima(): { x: number; z: number } { return this.pontos[Math.max(0, this.vistas - 1)]; }
}
