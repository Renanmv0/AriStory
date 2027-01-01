import * as THREE from 'three';
import { RENAN } from '../../../characters/cast';
import type { Vento } from '../../../core/shaders';
import type { GameAPI } from '../../../core/types';
import { ANDAR } from '../../../minigames/cachoeiraNoEscuro';
import { PALETTE as P } from '../../../palette';
import { mostrarKoisinhas } from '../../../ui/cartaoDaSorte';
import { doAvesso } from '../../../world/avesso/cores';
import { PocoDaSubida } from '../../../world/chales/pocoDaSubida';
import { POCO, doPocoDaSubida } from '../../../world/chales/pocoDaSubidaPlanta';
import { repintar } from '../../../world/halloween/repintar';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio } from '../../aeroporto/ajudantes';
import { OLHAR, T } from '../../chales/cachoeira/noPe';
import { CENA_DO_ESCURO } from '../fase';
import { RECORDE_DO_ESCURO } from './guardada';

/**
 * O ALTO DA CACHOEIRA NO ESCURO, na Villa Koisa (`docs/O-AVESSO.md`, §11): o morrinho da Cachoeira Acima com a água subindo, a pedra
 * da carpa de ponta-cabeça (de lá, o dragão desce e vira carpa), o "Descer no escuro", a conversa da primeira vez e as da volta.
 *
 * Quem guia é quem acompanha: as falas saem trocadas quando a dupla troca. Todas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export const JA_DESCEU = 'avesso:no-escuro', VIRAM_O_ESCURO = 'avesso:no-escuro-visto', FALOU_DA_CIDADE = 'avesso:cidade-la-embaixo';
/** quem volta do minigame (não vai para o save: recarregar não repete a conversa) */
export const voltaDoEscuro = { metros: -1 };
const D = POCO.dupla, Q = POCO.pedra, dx = Math.sin(Q.giro), dz = Math.cos(Q.giro), emPe = (): boolean => innerWidth / innerHeight < 0.8, no = (x: number, y: number, z: number): THREE.Vector3 => { const [a, b] = doPocoDaSubida(x, z); return new THREE.Vector3(a, y, b); };

export function naBeiraDoEscuro(w: WorldBuilder, { cam, t, vento }: { cam: CameraDePerto; t: Relogio; vento: Vento }): { update(dt: number): void } {
  const poco = new PocoDaSubida(vento), g0 = w.game; repintar(poco.group, doAvesso); poco.aguaDeCor({ raso: new THREE.Color(P.avessoRioRaso), meio: new THREE.Color(P.avessoRioMeio), fundo: new THREE.Color(P.avessoRioFundo), crista: new THREE.Color(P.avessoRioCrista) }); poco.pedra.getObjectByName('gravura')!.rotation.z = Math.PI; poco.recorde(g0.stat(RECORDE_DO_ESCURO), '-'); poco.update(9000); w.root.add(poco.group); let leu = 0, voltou = false, tempo = 0;
  const posicionar = (g: GameAPI, x: number, z: number, giro: number, dele: readonly [number, number, number]): void => { g.releasePlayer(x, z, giro); g.releaseCompanion(...dele); g.holdCompanion(dele[0] + Math.sin(dele[2]) * 3, dele[1] + Math.cos(dele[2]) * 3); g.lockPlayer(true); };
  /** [quem joga, quem guia] */
  const nos = (g: GameAPI): readonly [typeof A, typeof R] => (g.companionName() === RENAN.name ? [A, R] : [R, A]);

  const descer = w.interact({
    id: 'avesso:cachoeira-no-escuro', x: D.x + 0.2, z: D.z + 0.1, radius: 1.7, label: 'Descer no escuro', icon: '👣',
    onInteract: async (g) => {
      mostrarKoisinhas(null); g.lockPlayer(true); if (!g.flag(VIRAM_O_ESCURO)) {
        const [eu, ele] = nos(g), chega = cam.ir(emPe() ? T.quedaEmPe : T.queda, 1.3); posicionar(g, D.x - 0.1, D.z, OLHAR, [D.x + 0.45, D.z + 0.85, OLHAR]); await chega;
        await conversa(g, [[eu, 'A água tá subindo.'], [ele, 'Então pra descer a gente vai contra.'], [eu, 'Tá tudo escuro lá embaixo.'], [ele, 'Eu vou na frente. Onde eu piso acende, olha.'], [eu, 'E se você pisar errado?'], [ele, 'Aí acende errado.'], [eu, '…Tá. Mas me espera.'], [ele, 'Sempre.']]); g.setFlag(VIRAM_O_ESCURO);
      }
      g.lockPlayer(true); g.som('bolhaDeAndar'); g.goTo(CENA_DO_ESCURO);
    },
  });
  const DA_PEDRA: ReadonlyArray<readonly Fala[]> = [
    [[A, 'A pedra tá de cabeça pra baixo.'], [R, 'Aqui o dragão desce a cachoeira e vira carpa.'], [A, 'Que desperdício.'], [R, 'Vai ver ele cansou de ser dragão.'], [A, 'Deve dar trabalho mesmo.']],
    [[R, 'A carpa tá com uma cara ótima.'], [A, 'Ela não paga aluguel de nuvem.']],
  ];
  w.interact({
    id: 'avesso:pedra-da-carpa', x: Q.x + dx * 1.25, z: Q.z + dz * 1.25, radius: 1.15, label: 'Olhar a pedra', icon: '🪨', highlight: poco.pedra, priority: 1,
    onInteract: async (g) => {
      g.lockPlayer(true); const estreita = emPe(), vai = cam.ir(estreita ? T.pedraEmPe : T.pedra, 1.1), lado = (k: number, f: number): [number, number] => [Q.x + dx * f + dz * k, Q.z + dz * f - dx * k], [ax, az] = estreita ? [Q.x + 1.4, Q.z + 1.62] : lado(-1.35, 1.0), [bx, bz] = estreita ? [Q.x + 2.13, Q.z - 0.25] : lado(2.15, 1.25);
      g.releasePlayer(ax, az, Math.atan2(Q.x - ax, Q.z - az)); g.releaseCompanion(bx, bz, Math.atan2(Q.x - bx, Q.z - bz)); g.holdCompanion(Q.x, Q.z); g.lockPlayer(true); await vai; await conversa(g, DA_PEDRA[leu++ % DA_PEDRA.length]); await cam.voltar(0.9); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  async function naVolta(g: GameAPI, metros: number): Promise<void> {
    const [eu, ele] = nos(g), assuntos: Array<{ falas: readonly Fala[]; depois: () => void }> = [];
    if (!g.flag(JA_DESCEU)) assuntos.push({
      falas: [[eu, 'Eu dormi.'], [ele, 'A gente dormiu.'], [eu, 'E quem trouxe a gente de volta?'], [ele, 'Uma bolha. Bem educada.'], [eu, 'Você parou pra me esperar todas as vezes.'], [ele, 'Ué. Sem você eu ia fazer o quê lá embaixo?']],
      depois: () => { g.setFlag(JA_DESCEU); g.unlock({ id: 'avesso-no-escuro', title: 'Eu vou na frente', place: '???', note: `Descemos ${metros} ${metros === 1 ? 'metro' : 'metros'} no escuro, um acendendo o caminho e o outro vindo atrás. Quando a luz acabou, deu sono. Acordamos aqui em cima.`, icon: '👣' }); },
    });
    if (metros >= ANDAR * 3 && !g.flag(FALOU_DA_CIDADE)) assuntos.push({ falas: [[A, 'Tinha uma cidade lá embaixo, bem longe.'], [R, 'Era a nossa.'], [A, 'A gente tava em cima dela?'], [R, 'Dava pra ver a luz da sala. Eu esqueci acesa.']], depois: () => g.setFlag(FALOU_DA_CIDADE) });
    if (!assuntos.length) return;
    posicionar(g, D.x, D.z, 1.6, [D.x + 0.3, D.z - 1.05, 0.95]); await cam.ir({ de: no(4.4, 1.6, 1.9), para: new THREE.Vector3(D.x + 0.1, 0.95, D.z - 0.42), fov: 42, fovEmPe: 50 }, 1.1); await t.esperar(0.2); for (const a of assuntos) { await conversa(g, a.falas); a.depois(); } await cam.voltar(1.0); g.freeCompanion(); g.lockPlayer(false);
  }
  return {
    update(dt) {
      const p = g0.playerPosition(), longe = Math.hypot(p.x - POCO.x, p.z - POCO.z); tempo += dt; if (longe < 34 || g0.emCameraDeCena()) poco.update(-dt);
      if (!voltou && voltaDoEscuro.metros >= 0 && tempo > 0.35) { voltou = true; const m = voltaDoEscuro.metros; voltaDoEscuro.metros = -1; descer.enabled = false; void naVolta(g0, m).then(() => { descer.enabled = true; mostrarKoisinhas(g0.avesso().koisinhas, 4); }); }
    },
  };
}
export const DE_VOLTA_DO_ESCURO = { x: D.x, z: D.z, facing: 0.95 } as const;
