import * as THREE from 'three';
import { ARI } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir } from '../../world/fundir';
import { etiquetaDeBagagem, mala, MALA, type DonoDaMala } from '../../world/aeroporto/malas';
import { PALETTE as P } from '../../palette';
import { CHECKIN_FEITO, MALAS_DESPACHADAS } from '../ViagemDosBebitos';

/**
 * AS MALAS ROLANDO DO LADO DOS DOIS: cada um com a sua (a do Ari é a do Ari, seja quem for
 * que se controla). A mala fica do lado direito, um passo atrás, e chega um tico depois de
 * quem puxa — inclina um pouco andando e fica em pé parada. A cena pode pegar uma ou as
 * duas (`soltar`) para uma coreografia e devolver (`pegar`).
 */
export class MalasNaMao {
  readonly pecas: Record<DonoDaMala, THREE.Group>;
  readonly etiquetas: Record<DonoDaMala, THREE.Group>;
  private readonly soltas = new Set<DonoDaMala>();
  private readonly giro: Record<DonoDaMala, number> = { ari: 0, renan: 0 };
  private primeira = true;
  constructor(private readonly w: WorldBuilder) {
    const nova = (d: DonoDaMala): THREE.Group => { const m = fundir(mala(d)); w.add(m); m.rotation.order = 'YXZ'; return m; };
    this.pecas = { ari: nova('ari'), renan: nova('renan') };
    const et = (d: DonoDaMala): THREE.Group => { const e = etiquetaDeBagagem(d === 'ari' ? P.aeroCoral : P.malaDoRenanQuina); e.position.set(-0.05, MALA.alto + 0.005, MALA.fundura / 2 + 0.028); e.rotation.z = -0.22; this.pecas[d].add(e); return e; };
    this.etiquetas = { ari: et('ari'), renan: et('renan') };
    w.onUpdate((dt) => this.update(dt));
  }
  get comEles(): boolean { return !this.w.game.flag(MALAS_DESPACHADAS); }
  soltar(d: DonoDaMala): THREE.Group { this.soltas.add(d); return this.pecas[d]; }
  pegar(d?: DonoDaMala): void { if (d) this.soltas.delete(d); else this.soltas.clear(); this.primeira = true; }
  private alvo(g: GameAPI, d: DonoDaMala): { x: number; z: number; a: number } {
    const jogadorEAri = g.playerName() === ARI.name;
    const eu = (d === 'ari') === jogadorEAri;
    const p = eu ? g.playerPosition() : g.companionPosition(), a = eu ? g.playerFacing() : g.companionFacing();
    // de frente para +Z a direita de quem anda é o −X: o lado é (−cos a, sen a)
    return { x: p.x - Math.cos(a) * 0.5 - Math.sin(a) * 0.16, z: p.z + Math.sin(a) * 0.5 - Math.cos(a) * 0.16, a };
  }
  private update(dt: number): void {
    const g = this.w.game;
    for (const d of ['ari', 'renan'] as const) {
      const m = this.pecas[d];
      this.etiquetas[d].visible = g.flag(CHECKIN_FEITO);
      if (this.soltas.has(d)) continue;
      m.visible = this.comEles;
      if (!m.visible) continue;
      const t = this.alvo(g, d);
      const longe = Math.hypot(t.x - m.position.x, t.z - m.position.z);
      if (this.primeira || longe > 4) { m.position.set(t.x, 0, t.z); this.giro[d] = t.a; } else { const k = 1 - Math.exp(-11 * dt); m.position.x += (t.x - m.position.x) * k; m.position.z += (t.z - m.position.z) * k; m.position.y = 0; }
      let da = t.a - this.giro[d]; da = Math.atan2(Math.sin(da), Math.cos(da)); this.giro[d] += da * (1 - Math.exp(-9 * dt));
      const inclina = Math.min(0.24, longe * 0.9);
      m.rotation.set(-inclina, this.giro[d], 0);
      m.scale.setScalar(1);
    }
    this.primeira = false;
  }
}
