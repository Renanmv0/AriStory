import * as THREE from 'three';
import { flat } from '../../../core/materials';
import { BEIRA, type Cachoeira, type Direcao, type TipoDeFileira } from '../../../minigames/cachoeira';
import { PALETTE as P } from '../../../palette';
import { noDegrau } from '../../../world/chales/cachoeiraAcima/medidas';
import type { Palco } from './palco';

/**
 * APRENDER A SUBIR. O Renan jogou no celular e só achou o "para cima": parado numa pedra com água na frente, não sabia que
 * dava para ir de lado, nem que era para esperar. Agora a primeira subida tem um comecinho que ensina uma coisa de cada vez
 * (as fileiras em `COMECINHO`), e a ajuda volta sempre que alguém que ainda sobe pouco fica parado sem saber o que fazer.
 *
 * O ANEL mostra onde cai o pulo para cima AGORA: dourado se dá para pisar, vermelho se é água. Some para quem já pegou o jeito.
 */
export const APRENDEU = 'chales:aprendeu-a-subir';
/** quem já passou daqui não precisa mais do anel nem da ajuda */
const JA_SABE = 25;
export interface Ajuda { texto: string; aperte: readonly Direcao[] }

const NA_FRENTE: Record<Exclude<TipoDeFileira, 'pedra' | 'ninfeia'>, string> = { tronco: 'um tronco passar', tartaruga: 'uma tartaruga passar', capivara: 'uma capivara passar' };
const LADOS = ['esquerda', 'direita'] as const, CIMA = ['cima'] as const, NADA = [] as const;

export class Aprender {
  readonly grupo = new THREE.Group();
  private readonly bom = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.52, 30).rotateX(-Math.PI / 2), flat(P.subidaEscama, 0.92, true));
  private readonly ruim = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 30).rotateX(-Math.PI / 2), flat(P.cogumeloVermelho, 0.85, true));
  private t = 0;
  constructor() { this.grupo.name = 'onde-cai-o-pulo'; for (const m of [this.bom, this.ruim]) { m.renderOrder = 8; m.userData.semSombra = true; this.grupo.add(m); } this.grupo.visible = false; }

  novato(j: Cachoeira): boolean { return j.ensina ? j.maior < JA_SABE : Math.max(j.recorde, j.maior) < JA_SABE; }

  /** o que fazer agora, em uma frase (`null`: não precisa de ajuda) */
  oQueFazer(j: Cachoeira, toque: boolean): Ajuda | null {
    const eu = j.eu; if (eu.estado !== 'pe' || (!j.noComecinho && (!this.novato(j) || (j.comecou && j.esperando < 1.8)))) return null;
    const r = eu.em.r, frente = j.gera.em(r + 1), pulo = j.alvoDoPulo(eu.em, 'cima', j.t), setas = toque ? 'com as setas' : 'com ← e →';
    if (r === 0 && !j.comecou) return { texto: toque ? 'Toque na tela para pular para cima' : '↑ ou espaço: pular para cima', aperte: CIMA };
    if (pulo.bate === 'pedra') return { texto: `Pedra na frente! Vá para o lado ${setas}`, aperte: LADOS };
    if (pulo.bate === 'patos') return { texto: 'Deixe a família de patos passar', aperte: NADA };
    if (!pulo.molha) {
      if (eu.em.plat) return { texto: eu.em.plat.tipo === 'ninfeia' ? 'A folha cansa: pule de novo!' : 'Ele anda! Pule antes de chegar na beira', aperte: CIMA };
      return { texto: frente.tipo === 'ninfeia' ? 'Agora sim: pule na folha!' : frente.tipo === 'pedra' ? (toque ? 'Toque para subir' : '↑ para subir') : 'Agora: pule em cima!', aperte: CIMA };
    }
    if (frente.tipo === 'ninfeia') {
      const x = j.x(eu.em); let perto = 99; for (const p of frente.plats) if (Math.abs(p.x0 - x) < Math.abs(perto)) perto = p.x0 - x;
      return { texto: `Só água na frente! Vá para o lado ${setas}, até a folha`, aperte: [perto < 0 ? 'esquerda' : 'direita'] };
    }
    return { texto: `Só água na frente! Espere ${NA_FRENTE[frente.tipo as keyof typeof NA_FRENTE] ?? 'um tronco passar'}`, aperte: NADA };
  }

  /** o anel no lugar onde o pulo para cima cairia */
  quadro(j: Cachoeira, palco: Palco, dt: number, vale: boolean): void {
    this.t += dt; const g = this.grupo; g.visible = vale && j.eu.estado === 'pe' && !j.voo && this.novato(j); if (!g.visible) return;
    const q = j.alvoDoPulo(j.eu.em, 'cima', j.t); if (q.bate) { g.visible = false; return; }
    const x = Math.max(-BEIRA, Math.min(BEIRA, j.x(q.em))); noDegrau(q.em.r, x, q.em.plat ? 0.16 + palco.afunda(q.em.plat, j.t) + (q.em.plat.tipo === 'ninfeia' ? 0.1 : 0) : 0.05, g.position);
    this.bom.visible = !q.molha; this.ruim.visible = q.molha; g.scale.setScalar(1 + Math.sin(this.t * 6) * 0.06);
  }
}
