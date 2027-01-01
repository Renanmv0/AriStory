import * as THREE from 'three';
import { brilhoEmLote, flat } from '../../core/materials';
import { PALETTE as P } from '../../palette';

/** A PÉROLA do final (`docs/O-AVESSO.md`, §9): a bolinha quente que aparece no bolso, e o risco de luz que ela deixa quando sobe. */
const N = 16; let bola: THREE.SphereGeometry | null = null;
export class Perola {
  readonly group = new THREE.Group(); readonly rastro: THREE.InstancedMesh; readonly p = new THREE.Vector3(); tam = 1; luz = 1; private readonly corpo: THREE.Mesh; private readonly halo: THREE.InstancedMesh; private readonly fila: Array<{ p: THREE.Vector3; t: number }> = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), t: 9 })); private t = 0; private solta = 0; private qual = 0; private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color();
  constructor() {
    bola ??= new THREE.SphereGeometry(0.052, 20, 14); this.corpo = new THREE.Mesh(bola, flat(P.koiPerola)); const lote = (n: number, f: number): THREE.InstancedMesh => { const l = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.koiLuaLuz, f), n); l.frustumCulled = false; for (let i = 0; i < n; i++) { l.setMatrixAt(i, this.m.makeScale(0, 0, 0)); l.setColorAt(i, this.c.setScalar(1)); } return l; };
    this.halo = lote(1, 0.85); this.rastro = lote(N, 0.7); this.group.add(this.corpo, this.halo, this.rastro); this.group.traverse((o) => { o.userData.semSombra = true; }); this.group.name = 'perola'; this.group.visible = false;
  }
  update(dt: number): void {
    if (!this.group.visible) return; this.t += dt; const s = this.tam; this.corpo.position.copy(this.p); this.corpo.scale.setScalar(s); const h = s * (0.5 + 0.06 * Math.sin(this.t * 4)) * this.luz; this.halo.setMatrixAt(0, this.m.makeScale(h, h, h).setPosition(this.p)); this.halo.instanceMatrix.needsUpdate = true;
    if ((this.solta -= dt) < 0) { this.solta = 0.05; const q = this.fila[this.qual++ % N]; q.p.copy(this.p); q.t = 0; }
    this.fila.forEach((q, i) => { q.t += dt; const k = q.t / 0.8, e = k < 1 ? s * 0.26 * (1 - k) : 0; this.rastro.setMatrixAt(i, this.m.makeScale(e, e, e).setPosition(q.p.x, q.p.y - q.t * 0.05 * s, q.p.z)); this.rastro.setColorAt(i, this.c.setScalar(Math.max(0, 1 - k) * this.luz)); }); this.rastro.instanceMatrix.needsUpdate = this.rastro.instanceColor!.needsUpdate = true;
  }
  sumir(): void { this.group.visible = false; for (const q of this.fila) q.t = 9; }
}
