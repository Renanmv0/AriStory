import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, flat, luzNoChao, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';

/**
 * O ALMOFADÃO: o cogumelo gordo que fica do lado da roda de lá, e em que os dois caem sentados. O chapéu é de mola: afunda no peso,
 * volta, e solta um bafo de pó de luz. (`afundar(força)` dá o tranco; o resto é a mola.)
 */
const pinta = (g: THREE.BufferGeometry, f: (y: number) => THREE.Color): THREE.BufferGeometry => { const q = g.index ? g.toNonIndexed() : g, p = q.getAttribute('position'), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) f(p.getY(i)).toArray(a, i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; };
const girado = (p: ReadonlyArray<readonly [number, number]>, n: number): THREE.LatheGeometry => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);
export class Almofadao {
  readonly group = new THREE.Group(); private readonly chapeu = new THREE.Group(); private readonly po: THREE.InstancedMesh; private readonly graos: Array<{ p: THREE.Vector3; v: THREE.Vector3; t: number; s: number }> = []; private x = 0; private vx = 0; private t = 0; private readonly m = new THREE.Matrix4();
  /** o alto do chapéu (onde se senta), sem peso */ static readonly TOPO = 1.34; static readonly RAIO = 1.5;
  constructor() {
    const c = new THREE.Color(), pe = new THREE.Color(P.avessoPe), ch = new THREE.Color(P.avessoChapeuRosa), claro = new THREE.Color(P.avessoLamela), g = this.group; g.name = 'almofadao'; this.chapeu.name = 'chapeu-de-mola'; this.chapeu.position.y = 0.55;
    const talo = new THREE.Mesh(pinta(girado([[0.0001, -0.05], [0.72, -0.05], [0.66, 0.08], [0.5, 0.3], [0.46, 0.55], [0.5, 0.8]], 28), (y) => c.copy(pe).multiplyScalar(0.55 + Math.max(0, y) * 0.55)), toon(0xffffff, { corPorVertice: true })); talo.castShadow = talo.receiveShadow = true;
    const partes = [pinta(girado([[1.38, 0.0], [1.5, 0.05], [1.52, 0.16], [1.42, 0.36], [1.2, 0.56], [0.86, 0.71], [0.45, 0.78], [0.0001, 0.8]], 44), (y) => c.copy(ch).lerp(claro, 0.35 * (1 - THREE.MathUtils.smoothstep(y, 0.02, 0.3))))], Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < 21; i++) { const a = i * 2.4, k = (i + 1) / 21, r = 1.38 * Math.sqrt(k), y = 0.8 - Math.pow(r / 1.52, 2.6) * 0.62, n = new THREE.Vector3(Math.cos(a) * r * 0.9, 1.05 - r * 0.25, Math.sin(a) * r * 0.9).normalize(), e = 0.085 + ((i * 7) % 4) * 0.022; partes.push(pinta(new THREE.SphereGeometry(1, 12, 7).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), Q.setFromUnitVectors(Z, n), new THREE.Vector3(e, e, e * 0.3))), () => c.copy(claro))); }
    const copa = new THREE.Mesh(mergeGeometries(partes), toon(0xffffff, { corPorVertice: true })); copa.castShadow = copa.receiveShadow = true;
    const N = 72, pos: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, b = i % 2 ? 0.05 : 0; pos.push(Math.cos(a) * 0.44, 0.24, Math.sin(a) * 0.44, Math.cos(a) * 1.4, 0.01 + b, Math.sin(a) * 1.4); if (i < N) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); l.setIndex(ix); const lam = new THREE.Mesh(l, flat(P.avessoAcesoRosa)); this.chapeu.add(copa, lam);
    const luz = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), luzNoChao(P.avessoAcesoRosa, 0.4)); luz.position.y = 0.035; luz.renderOrder = 3; this.po = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.9), 90); this.po.frustumCulled = false; this.po.renderOrder = 7;
    for (let i = 0; i < 90; i++) { this.graos.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), t: 1, s: 1 }); this.po.setColorAt(i, c.setHex([P.avessoAcesoRosa, P.avessoAceso, P.avessoEstrela][i % 3])); } for (const o of [lam, luz, this.po]) o.userData.semSombra = true; g.add(talo, this.chapeu, luz, this.po); this.update(0);
  }
  /** onde está o assento agora (o chapéu afundado desce) */
  get topo(): number { return Almofadao.TOPO - this.x * 0.62; }
  afundar(v: number): void { this.vx += v; }
  /** o bafo: um anel de pó de luz pela beira do chapéu */
  bafo(forca = 1): void { this.graos.forEach((g, i) => { const a = (i / 90) * Math.PI * 2 + Math.random() * 0.2, f = (1.1 + Math.random() * 1.7) * forca; g.p.set(Math.cos(a) * 1.35, 0.62 + Math.random() * 0.3, Math.sin(a) * 1.35); g.v.set(Math.cos(a) * f, 0.5 + Math.random() * 1.5 * forca, Math.sin(a) * f); g.t = 0; g.s = 1.1 + Math.random() * 1.6; }); }
  update(dt: number): void {
    this.t += dt; for (let r = dt; r > 0; r -= 1 / 120) { const h = Math.min(r, 1 / 120); this.vx += (-150 * this.x - 7.5 * this.vx) * h; this.x += this.vx * h; } const a = THREE.MathUtils.clamp(this.x, -0.35, 0.62), q = Math.sin(this.t * 1.1) * 0.012; this.chapeu.scale.set(1 + a * 0.3 - q, 1 - a * 0.78 + q, 1 + a * 0.3 - q);
    this.graos.forEach((g, i) => { if (g.t >= 1) { this.po.setMatrixAt(i, this.m.makeScale(0.0001, 0.0001, 0.0001)); return; } g.t += dt / g.s; const f = Math.exp(-dt * 1.7); g.v.multiplyScalar(f); g.v.y -= dt * 0.35; g.p.addScaledVector(g.v, dt); const e = 0.3 * Math.sin(Math.min(1, g.t + 0.08) * Math.PI) + 0.0001; this.po.setMatrixAt(i, this.m.makeScale(e, e, e).setPosition(g.p)); }); this.po.instanceMatrix.needsUpdate = true;
  }
}
