import * as THREE from 'three';
import { pose, type PoseLivre } from '../../characters/poseLivre';
import type { GameAPI } from '../../core/types';
import { SUBIDA } from '../../minigames/pescaria';
import { POCO_DO_PESQUEIRO as Q, TOPO_DO_PESQUEIRO, doPoco, noPesqueiro } from '../../world/chales/pesqueiro';
import { NIVEL } from '../../world/chales/planta';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Tomada } from '../aeroporto/ajudantes';

/**
 * A BEIRA DO PESQUEIRO: o que as duas pescarias (a Sem Anzol, de cá, e a que Dança, da Villa Koisa) dividem. As tomadas de câmera, onde
 * ficam o balde e o pote, e os dois sentados no tablado, um com a vara e o outro ajudando.
 */
const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
// ---------------------------------------------------------------- as tomadas (no quadro do poço: a câmera olha os dois de frente, por cima da água)
export const TOMADAS = {
  chegada: { de: doPoco(2.6, 2.4, 1.9), para: doPoco(-2.3, 0.1, 0.55), fov: 44, fovEmPe: 58 },
  poco: { de: doPoco(3.35, 0.75, 4.75), para: doPoco(-0.95, 0.0, -0.05), fov: 48 },
  pocoEmPe: { de: doPoco(4.4, 0.35, 6.7), para: doPoco(-0.25, 0.0, -0.3), fov: 51, fixa: true },
  prosa: { de: doPoco(1.1, 1.55, 1.2), para: doPoco(-2.2, 0.0, 0.62), fov: 46, fovEmPe: 62 },
} satisfies Record<string, Tomada>;

export const NO_FUNDO = NIVEL.alto - 0.33, MOSTRA = doPoco(-1.42, 0.04, 0.32), BALDE = ((): THREE.Vector3 => { const [x, z] = noPesqueiro(0.42, -1.03); return v3(x, 0.34, z); })(), POTE = ((): THREE.Vector3 => { const [x, z] = noPesqueiro(0.36, 1.02); return v3(x, 0.32, z); })();
export const GIRO = Math.atan2(Q.nx, Q.nz);
/** a ficha e a moedinha vão deitadas no nariz, com a face para cima: de pé, vistas de cima, seriam um risco */
export const DEITADA = -1.15;
/**
 * SENTADOS NA BEIRA: a perna do chibi é reta, sem joelho, então quem senta para dentro do tablado enfia a perna na tábua (foi
 * assim na primeira versão, e o Renan viu na foto). O quadril fica quase em cima da borda, alto como quem está na almofada,
 * e a coxa sai por cima dela. A conta, com o quadril a `NA_BEIRA` da borda e `QUADRIL` acima do tampo: a borda fica a
 * `QUADRIL·sen(coxa) − NA_BEIRA·cos(coxa)` do meio da perna, e isso tem que passar da grossura dela (~8 cm) no ponto mais
 * baixo do balanço. O `scripts/pescariaCena.mjs` mede.
 */
const NA_BEIRA = 0.15, QUADRIL = 0.165, COXA = 1.2, BALANCO = 0.09;
export const emPe = (): boolean => innerWidth / innerHeight < 0.8;
const limita = THREE.MathUtils.clamp, chegar = (x: number, y: number, k: number): number => x + (y - x) * k;

/** o que o jogo diz para os corpos: `lado` é onde a cestinha está (em metros, rio abaixo), `vazia` quanto falta para ela voltar à água */
export interface NaAgua { lado: number; vazia: number; jogando: boolean }
export class DuplaNaBeira {
  readonly bancos: readonly THREE.Object3D[]; readonly punho = new THREE.Object3D(); readonly quemPesca = pose({ noAr: 1, sobe: QUADRIL }); readonly quemAjuda = pose({ noAr: 1, sobe: QUADRIL });
  ergue = 0; estica = 0; /** segundos vibrando, e pedindo calma */ vibra = 0; calma = 0; /** 0 a 1: o embalo da música (só na que dança) */ embalo = 0; compasso = 0;
  constructor(w: WorldBuilder) { this.bancos = [0.46, -0.46].map((v) => { const q = new THREE.Object3D(), p = doPoco(-Q.adiante - NA_BEIRA, v, TOPO_DO_PESQUEIRO); q.position.copy(p); q.rotation.y = GIRO; w.root.add(q); return q; }); }
  quadro(dt: number, s: number, j: NaAgua): void {
    const k = 1 - Math.exp(-dt * 8), sub = j.vazia > 0 ? 1 - j.vazia / SUBIDA : -1;
    this.ergue += ((sub >= 0 && sub < 0.68 ? 1 : 0) - this.ergue) * k; this.estica += ((sub > 0.26 && sub < 0.66 ? 1 : 0) - this.estica) * k; this.vibra = Math.max(0, this.vibra - dt); this.calma = Math.max(0, this.calma - dt);
    const { ergue, estica } = this, lado = limita(j.lado * 0.2, -0.45, 0.45), p = this.quemPesca, q = this.quemAjuda, E = this.embalo, onda = Math.sin(this.compasso * Math.PI) * E;
    const olha = (c: PoseLivre, v: number, baixo: number): void => { c.cabeca.torce = chegar(c.cabeca.torce, v, k); c.cabeca.frente = chegar(c.cabeca.frente, baixo + Math.sin(s * 1.1 + v) * 0.012, k); };
    olha(p, -(lado - 0.12), j.jogando ? 0.27 - ergue * 0.34 : 0.04); olha(q, -(lado + 0.12), j.jogando ? 0.27 - ergue * 0.34 : 0.04);
    // a mão da vara vai um tico para o lado da cestinha, e sobe quando ela sobe
    p.bracoD.frente = chegar(p.bracoD.frente, 1.2 + ergue * 0.42, k); p.bracoD.abre = chegar(p.bracoD.abre, -0.05 + lado * 0.35, k); p.bracoE.frente = chegar(p.bracoE.frente, 1.1 + ergue * 0.42, k); p.bracoE.abre = chegar(p.bracoE.abre, -0.36, k); p.tronco.frente = chegar(p.tronco.frente, 0.09 - ergue * 0.14, k); p.tronco.torce = chegar(p.tronco.torce, -lado * 0.3, k);
    // quem ajuda: a mão no colo; pega o que veio; pede calma; vibra; e, na que dança, bate palminha no compasso
    const vivas = this.vibra > 0 ? 1 : 0, psiu = this.calma > 0 ? 1 : 0, palma = E * (1 - estica) * (1 - vivas), bate = Math.abs(Math.sin(this.compasso * Math.PI)) * 0.22; q.bracoE.frente = chegar(q.bracoE.frente, 0.42 + estica * 0.9 + vivas * 2.1 + palma * 0.62, k); q.bracoE.abre = chegar(q.bracoE.abre, 0.04 + vivas * 0.4 - palma * (0.36 - bate), k); q.bracoD.frente = chegar(q.bracoD.frente, 0.42 + estica * 1.02 + vivas * 2.1 + palma * 0.62 + psiu * 1.0 + psiu * Math.sin(s * 11) * 0.16, k); q.bracoD.abre = chegar(q.bracoD.abre, 0.04 + vivas * 0.4 - estica * 0.16 + psiu * 0.2 - palma * (0.36 - bate), k);
    q.tronco.frente = chegar(q.tronco.frente, 0.09 + estica * 0.16 - vivas * 0.12, k); q.tronco.torce = chegar(q.tronco.torce, -lado * 0.2, k);
    // o embalo: os dois para o mesmo lado, a cabeça um tico depois
    p.tronco.lado = chegar(p.tronco.lado, onda * 0.1, k); q.tronco.lado = chegar(q.tronco.lado, onda * 0.13, k); p.cabeca.lado = chegar(p.cabeca.lado, onda * 0.09, k); q.cabeca.lado = chegar(q.cabeca.lado, onda * 0.12, k);
    // o pé brincando na água
    for (const [c, f] of [[p, 0], [q, 1.9]] as const) { c.pernaE.frente = COXA + Math.sin(s * 1.5 + f) * BALANCO; c.pernaD.frente = COXA - Math.sin(s * 1.5 + f) * BALANCO; c.pernaE.abre = c.pernaD.abre = 0.05; }
  }
  sentar(g: GameAPI): void { g.ridePlayer(this.bancos[0], v3(0, 0, 0), 1, 0); g.rideCompanion(this.bancos[1], v3(0, 0, 0), 1, 0); g.poseLivreNaCena('jogador', this.quemPesca); g.poseLivreNaCena('parceiro', this.quemAjuda); g.segurarNaCena(g.playerId(), this.punho, 'none'); }
  levantar(g: GameAPI): void { g.segurarNaCena(g.playerId(), null); g.poseLivreNaCena('jogador', null); g.poseLivreNaCena('parceiro', null); const [x, z] = noPesqueiro(1.5, -0.45), [X, Z] = noPesqueiro(1.7, 0.5); g.releasePlayer(x, z, GIRO); g.releaseCompanion(X, Z, GIRO); g.lockPlayer(true); }
}
