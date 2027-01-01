import * as THREE from 'three';
import { pose, type PoseLivre } from '../../../characters/poseLivre';
import type { GameAPI } from '../../../core/types';
import { Castor, FICHA_DO_TOCO } from '../../../entities/bichos/chales/Castor';
import { BEIRA, CHAO_DE_BAIXO, CHAO_DE_CIMA } from '../../../world/chales/ofuro/cenario';

/**
 * QUEM TORCE no Ofurô Lotado: os dois ao lado da tina (no celular em pé, no deque de baixo, na frente dela) e o Seu Toco, dono
 * da rabada. Eles olham para a nuvem, pulam no abraço, comemoram a estreia e põem as mãos no rosto quando a água vai transbordar.
 */
const mistura = (k: number, dt: number): number => 1 - Math.exp(-k * dt), limite = THREE.MathUtils.clamp;
const Y_CIMA = CHAO_DE_CIMA - 0.17, LUGARES = {
  deitado: { dupla: [[-4.5, Y_CIMA, 0.95, 0.75], [-3.35, Y_CIMA, 1.35, 0.5]], toco: [3.35, Y_CIMA, 1.1, -0.45] },
  emPe: { dupla: [[-1.12, CHAO_DE_BAIXO, BEIRA + 1.35, 0.35], [-0.16, CHAO_DE_BAIXO, BEIRA + 1.5, -0.1]], toco: [1.35, CHAO_DE_BAIXO, BEIRA + 1.3, -0.35] },
} as const;

export class DuplaDoOfuro {
  readonly toco = new Castor({ minX: 0, maxX: 0, minZ: 0, maxZ: 0 }, FICHA_DO_TOCO);
  private readonly gente: ReadonlyArray<{ quem: 'jogador' | 'parceiro'; ancora: THREE.Object3D; p: PoseLivre }>;
  private t = 0; private pulo = 9; private forca = 0; private festa = 0; private medo = 0; private emPe: boolean | null = null; private rabo = 9;
  /** o aperto da tina (0 a 1), e para onde a nuvem está */
  aperto = 0; nuvem = 0;

  constructor(private readonly g: GameAPI, raiz: THREE.Object3D, /** (do lado de lá) a tinta do Seu Toco */ pinta?: (castor: THREE.Object3D) => void) {
    this.gente = (['jogador', 'parceiro'] as const).map((quem) => { const ancora = new THREE.Object3D(); raiz.add(ancora); return { quem, ancora, p: pose({}) }; });
    pinta?.(this.toco.group); raiz.add(this.toco.group); this.toco.entrarEmServico(); this.toco.group.scale.multiplyScalar(1.12);
  }
  montar(): void { const g = this.g; g.ridePlayer(this.gente[0].ancora, new THREE.Vector3(), 1, 0); g.rideCompanion(this.gente[1].ancora, new THREE.Vector3(), 1, 0); for (const q of this.gente) g.poseLivreNaCena(q.quem, q.p); }
  soltar(): void { for (const q of this.gente) this.g.poseLivreNaCena(q.quem, null); }
  /** um pulinho (0 a 1), e uma comemoração de `s` segundos */
  pular(forca: number): void { if (this.pulo > 0.4 || forca > this.forca) { this.pulo = 0; this.forca = forca; } }
  comemorar(s: number): void { this.festa = Math.max(this.festa, s); this.toco.tarefa = 'feliz'; }
  /** o Seu Toco vira de costas para a tina e bate o rabo */
  bater(aoBater: () => void): void { this.rabo = 0; this.toco.tarefa = 'esperar'; this.toco.aoBater = () => { this.toco.aoBater = null; aoBater(); }; this.toco.baterORabo(); }

  quadro(dt: number): void {
    const t = this.t += dt, emPe = innerWidth / innerHeight < 0.8, L = emPe ? LUGARES.emPe : LUGARES.deitado; this.pulo += dt; this.festa = Math.max(0, this.festa - dt); this.rabo += dt; this.medo += ((this.aperto > 0.14 ? limite(0.5 + this.aperto, 0, 1) : 0) - this.medo) * mistura(7, dt);
    const F = limite(this.festa * 3, 0, 1), M = this.medo * (1 - F);
    this.gente.forEach((q, i) => {
      const [x, y, z, giro] = L.dupla[i], p = q.p, T = t + i * 1.63, k = mistura(13, dt), v = (de: number, para: number): number => de + (para - de) * k, a = (this.pulo - i * 0.07) / 0.42, arco = a > 0 && a < 1 ? Math.sin(a * Math.PI) : 0, salta = Math.max(arco * this.forca, F * Math.abs(Math.sin(T * 7.4)) * 0.8);
      const olha = limite((this.nuvem - x) * 0.09, -0.35, 0.35), alto = emPe ? -0.1 : -0.16, treme = M * Math.sin(T * 23) * 0.035;
      q.ancora.position.set(x, y, z); p.tronco.frente = v(p.tronco.frente, 0.02 + M * 0.12 - salta * 0.05); p.tronco.lado = v(p.tronco.lado, Math.sin(T * 1.7) * 0.03 * (1 - M) + F * Math.sin(T * 7.4) * 0.07); p.tronco.torce = v(p.tronco.torce, 0);
      p.cabeca.frente = v(p.cabeca.frente, alto * (1 - F) - 0.05 * M); p.cabeca.torce = v(p.cabeca.torce, olha * (1 - F) + treme * 2); p.cabeca.lado = v(p.cabeca.lado, Math.sin(T * 1.1) * 0.04);
      // o descanso, os braços para o alto e as mãos no rosto
      const ri = Math.max(F, arco * this.forca); for (const [b, s] of [[p.bracoE, -1], [p.bracoD, 1]] as const) { const solto = Math.sin(T * 1.7 + (s > 0 ? 1 : 0)) * 0.05; b.frente = v(b.frente, solto + ri * 2.45 + M * 2.05); b.abre = v(b.abre, 0.19 + ri * (0.45 + Math.sin(T * 13 + s) * 0.18) - M * 0.02); b.torce = v(b.torce, -M * 0.32); }
      p.pernaE.frente = v(p.pernaE.frente, salta * 0.35); p.pernaD.frente = v(p.pernaD.frente, -salta * 0.35); p.pernaE.abre = p.pernaD.abre = v(p.pernaE.abre, 0.05 + M * 0.03); p.olhos = F > 0.5 || (T * 0.27) % 1 > 0.97 ? 1 : 0; p.sobe = salta * 0.24;
      this.g.moverNaCena(q.quem, 0, 0, 0, giro);
    });
    const [x, y, z, giro] = L.toco, c = this.toco, deCostas = this.rabo < 0.75 ? 1 : 0, alvo = giro + deCostas * (emPe ? 2.6 : 2.15); if (this.emPe !== emPe) { this.emPe = emPe; c.group.rotation.y = giro; }
    c.group.position.set(x, y, z); c.group.rotation.y += (alvo - c.group.rotation.y) * mistura(16, dt); c.tarefa = this.festa > 0 ? 'feliz' : deCostas ? 'esperar' : this.aperto > 0.2 ? 'grande' : this.rabo < 1.7 ? 'continencia' : 'esperar'; c.update(dt);
  }
}
