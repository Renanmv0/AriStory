import * as THREE from 'three';
import { pose } from '../../characters/poseLivre';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';

/**
 * A DUPLA ANDANDO SOZINHA numa cena (descer a escada do avião, ir até o táxi, entrar pelo portão): o motor não tem "andar
 * até" para quem joga, então cada um vai numa âncora que a cena leva pelo caminho, com a passada na pose livre. A altura é
 * a da conta `piso` (o degrau). No fim, `soltar` devolve os dois ao chão.
 */
export type PontoDoCaminho = readonly [number, number];
type Quem = 'jogador' | 'parceiro';

export class Andarilhos {
  private readonly ancoras: Record<Quem, THREE.Object3D> = { jogador: new THREE.Object3D(), parceiro: new THREE.Object3D() };
  private readonly fase: Record<Quem, number> = { jogador: 0, parceiro: 1.3 };
  private readonly balanco: Record<Quem, number> = { jogador: 0, parceiro: 0 };
  private readonly antes: Record<Quem, THREE.Vector3> = { jogador: new THREE.Vector3(), parceiro: new THREE.Vector3() };
  private readonly giro: Record<Quem, number> = { jogador: 0, parceiro: 0 };
  private montados = false;
  constructor(w: WorldBuilder, private readonly g: GameAPI, private readonly piso: (x: number, z: number) => number = () => 0) { w.root.add(this.ancoras.jogador, this.ancoras.parceiro); }

  montar(): void {
    if (this.montados) return; this.montados = true; const zero = new THREE.Vector3(); this.g.lockPlayer(true); this.g.ridePlayer(this.ancoras.jogador, zero, 1, 0); this.g.rideCompanion(this.ancoras.parceiro, zero, 1, 0);
  }
  /** põe um deles num ponto, virado para `giro` (sem andar) */
  por(quem: Quem, x: number, z: number, giro: number): void { this.montar(); const a = this.ancoras[quem]; a.position.set(x, this.piso(x, z), z); a.rotation.y = this.giro[quem] = giro; this.antes[quem].copy(a.position); this.balanco[quem] = 0; this.posar(quem, 0); }
  /** leva um deles para o ponto deste quadro: a passada sai do quanto ele andou, e o corpo vira para onde vai (ou para `olha`) */
  levar(quem: Quem, x: number, z: number, dt: number, olha?: number): void {
    const a = this.ancoras[quem], b = this.antes[quem], dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz), y = this.piso(x, z);
    a.position.set(x, a.position.y + (y - a.position.y) * (1 - Math.exp(-dt * 16)), z); b.copy(a.position); this.fase[quem] += d * 5.2; const v = dt > 0 ? d / dt : 0; this.balanco[quem] += (Math.min(1, v / 1.1) - this.balanco[quem]) * (1 - Math.exp(-dt * 10));
    const alvo = olha ?? (d > 1e-4 ? Math.atan2(dx, dz) : this.giro[quem]); let da = alvo - this.giro[quem]; da = Math.atan2(Math.sin(da), Math.cos(da)); this.giro[quem] += da * (1 - Math.exp(-dt * 9)); a.rotation.y = this.giro[quem]; this.posar(quem, this.balanco[quem]);
  }
  private posar(quem: Quem, k: number): void { const s = Math.sin(this.fase[quem]) * k; this.g.poseLivreNaCena(quem, pose({ tronco: { frente: 0.05 * k, lado: Math.sin(this.fase[quem]) * 0.025 * k }, pernaE: { frente: s * 0.55 }, pernaD: { frente: -s * 0.55 }, bracoE: { frente: -s * 0.5, abre: 0.1 }, bracoD: { frente: s * 0.5, abre: 0.1 }, sobe: Math.abs(Math.cos(this.fase[quem])) * 0.025 * k })); }
  onde(quem: Quem): THREE.Vector3 { return this.ancoras[quem].position; }
  /** devolve os dois ao chão, onde estão (o jogador continua travado) */
  soltar(eu?: PontoDoCaminho, par?: PontoDoCaminho, olham?: PontoDoCaminho): void {
    if (!this.montados) return; this.montados = false; const { g } = this, a = eu ?? [this.ancoras.jogador.position.x, this.ancoras.jogador.position.z], b = par ?? [this.ancoras.parceiro.position.x, this.ancoras.parceiro.position.z], giro = (p: PontoDoCaminho, q: Quem): number => (olham ? Math.atan2(olham[0] - p[0], olham[1] - p[1]) : this.giro[q]);
    g.poseLivreNaCena('jogador', null); g.poseLivreNaCena('parceiro', null); g.releasePlayer(a[0], a[1], giro(a, 'jogador')); g.releaseCompanion(b[0], b[1], giro(b, 'parceiro')); g.lockPlayer(true); if (olham) g.holdCompanion(olham[0], olham[1]);
  }
}

/** um ponto a `k` (0 a 1) do comprimento de um caminho quebrado, com as esquinas arredondadas */
export function noCaminho(pontos: readonly PontoDoCaminho[]): { ponto(k: number): PontoDoCaminho; comprimento: number } {
  const c = new THREE.CatmullRomCurve3(pontos.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), v = new THREE.Vector3(); return { comprimento: c.getLength(), ponto: (k) => { c.getPointAt(Math.max(0, Math.min(1, k)), v); return [v.x, v.z]; } };
}
