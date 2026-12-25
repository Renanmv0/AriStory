import * as THREE from 'three';
import type { Capy } from '../../../entities/bichos/Capy';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { CorreiaDoCapy, MALA_DO_CAPY, malaDoCapy, type MalaDoCapy } from '../../../world/aeroporto/coisasDoCapy';
import type { Relogio } from '../ajudantes';

export const C = 'Capy', PATO = 'Pato de borracha';
export const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
/** onde a laranja pousa, a partir do pé dele: o alto da cabeça, um palmo à frente */
export const COCURUTO = { y: 0.566, frente: 0.23 } as const;

/** o pulo em arco do Capy (de serviço): do lugar em que ele está até `ate` */
export async function pular(t: Relogio, capy: Capy, ate: THREE.Vector3, s = 0.45, arco = 0.42): Promise<void> {
  const p = capy.group.position, de = p.clone(); await t.durante(s, (k) => { p.lerpVectors(de, ate, k); p.y = de.y + (ate.y - de.y) * k + arco * 4 * k * (1 - k); }); p.copy(ate);
}

/**
 * A MALA NA CORREIA: ela vai atrás dele, deitada nas quatro rodinhas, com a argola virada para quem puxa. `solta` é ela parada
 * num canto; `atar` põe a correia do lombo até a argola.
 */
export class MalaPuxada {
  readonly mala: MalaDoCapy; private readonly correia = new CorreiaDoCapy(); private atada = false; private readonly a = new THREE.Vector3(); private readonly b = new THREE.Vector3();
  constructor(w: WorldBuilder, private readonly capy: Capy) { this.mala = malaDoCapy(); w.add(this.mala.group); w.root.add(this.correia.mesh); }
  por(x: number, z: number, giro = 0): void { this.mala.group.position.set(x, 0, z); this.mala.group.rotation.y = giro; }
  atar(sim = true): void { this.atada = sim; this.correia.mesh.visible = sim; }
  /** já atrás dele, sem ninguém ver ela chegando */
  atras(): void { const c = this.capy.group, a = c.rotation.y; this.por(c.position.x - Math.sin(a) * 0.86, c.position.z - Math.cos(a) * 0.86, a - Math.PI / 2); this.atar(); this.update(); }
  esconder(): void { this.atar(false); this.mala.group.visible = false; }
  update(): void {
    if (!this.atada) return;
    const c = this.capy.group, m = this.mala.group, dx = c.position.x - m.position.x, dz = c.position.z - m.position.z, d = Math.hypot(dx, dz) || 1;
    // puxada pela corda: só anda quando estica (e é assim que ela faz a curva por dentro)
    if (d > 0.86) { const k = (d - 0.86) / d; m.position.x += dx * k; m.position.z += dz * k; } m.rotation.y = Math.atan2(dx, dz) - Math.PI / 2;
    this.a.set(-0, 0.37, -0.12).applyAxisAngle(THREE.Object3D.DEFAULT_UP, c.rotation.y).add(c.position); this.b.set(...MALA_DO_CAPY.argola).applyAxisAngle(THREE.Object3D.DEFAULT_UP, m.rotation.y).add(m.position); this.correia.esticar(this.a, this.b);
  }
}
