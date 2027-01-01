import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import { mostrarKoisinhas } from '../../../ui/cartaoDaSorte';
import { abrirMenuDaTina } from '../../../ui/menuDoOfuro';
import { OfuroVazioNaMata } from '../../../world/avesso/vazioNaMata';
import { LUGARES } from '../../../world/chales/planta';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../../aeroporto/ajudantes';
import { naTina } from '../../chales/ofuro/naBeira';
import { CENA_DO_VAZIO } from '../fase';
import { esquecerVazio, menuDoVazio } from './guardada';

/**
 * A TINA DE PONTA-CABEÇA na Villa Koisa (`docs/O-AVESSO.md`, §11), no lugar do Ofurô Lotado: o "Esvaziar o ofurô", a conversa da primeira
 * vez e a da volta. Depois da primeira é direto o menu.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export const JA_ESVAZIOU = 'avesso:ofuro-vazio', VIRAM_A_TINA = 'avesso:ofuro-vazio-visto';
/** quem volta do minigame (não vai para o save: recarregar não repete a conversa) */
export const voltaDoVazio = { tinas: -1, koisinhas: 0 };
const L = LUGARES.lotado, v = (x: number, y: number, z: number): THREE.Vector3 => { const [a, b] = naTina(x, z); return new THREE.Vector3(a, y, b); };
const [EX, EZ] = naTina(-1.04, 1.62), [RX, RZ] = naTina(0.92, 1.78), DE_COSTAS = L.giro + Math.PI;
const T: Record<string, Tomada> = { chega: { de: v(0.55, 1.35, 5.7), para: v(0.12, 1.45, 0.3), fov: 40, fixa: true }, chegaEmPe: { de: v(0.35, 1.9, 8.2), para: v(-0.02, 1.4, 0.6), fov: 46, fixa: true } };

export function naBeiraDoVazio(w: WorldBuilder, { cam, t }: { cam: CameraDePerto; t: Relogio }): { update(dt: number): void } {
  const tina = new OfuroVazioNaMata(), g0 = w.game; tina.group.position.set(L.x, 0, L.z); tina.group.rotation.y = L.giro; w.root.add(tina.group); let voltou = false, tempo = 0, perto = false;
  const posicionar = (g: GameAPI, eu: number, dele: number): void => { g.releasePlayer(EX, EZ, eu); g.releaseCompanion(RX, RZ, dele); g.holdCompanion(RX + Math.sin(dele) * 3, RZ + Math.cos(dele) * 3); g.lockPlayer(true); }, tomada = (): Tomada => (innerWidth / innerHeight < 0.8 ? T.chegaEmPe : T.chega);
  const [ix, iz] = naTina(0, 1.75), esvaziar = w.interact({
    id: 'avesso:ofuro-vazio', x: ix, z: iz, radius: 1.45, label: 'Esvaziar o ofurô', icon: '🛁',
    onInteract: async (g) => {
      const primeira = !g.flag(VIRAM_A_TINA); if (primeira) {
        g.lockPlayer(true); const chega = cam.ir(tomada(), 1.3); posicionar(g, DE_COSTAS - 0.75, DE_COSTAS + 0.75); await chega; tina.oi(); g.som('ploft');
        await conversa(g, [[R, 'O ofurô tá de cabeça pra baixo.'], [A, 'E cheio.'], [R, 'Por que a água não cai?'], [A, 'Deixa quieto. Vai que ela lembra.'], [R, 'A placa diz VAZIO.'], [A, 'E embaixo: é mentira.'], [R, 'Olha aqueles dois. Se abraçaram e viraram um menor.'], [A, 'Abraço que encolhe. Ninguém me avisou.'], [R, 'Tem uma koisinha na testa daquele grandão.'], [A, 'Então bora tirar todo mundo daí.']]); g.setFlag(VIRAM_A_TINA);
      }
      g.lockPlayer(true); g.som('confirma'); const quer = await abrirMenuDaTina(menuDoVazio(g, null)); if (quer === 'sair') { g.som('clique'); if (primeira) { await cam.voltar(0.9); g.freeCompanion(); } g.lockPlayer(false); return; }
      if (quer === 'nova') esquecerVazio(); g.som('caiNoOfuro', 7); g.goTo(CENA_DO_VAZIO);
    },
  });

  async function naVolta(g: GameAPI): Promise<void> {
    const { tinas } = voltaDoVazio, falas: Fala[] = !tinas ? [[A, 'A gente não esvaziou nenhuma.'], [R, 'Mas a placa já dizia.']] : [[A, 'A gente esvaziou.'], [R, 'E desceu outra cheia.'], [A, 'De onde?'], [R, 'De cima.'], [A, 'Quem é que enche, bebito?'], [R, 'Não olha pra cima.']];
    posicionar(g, L.giro + 0.6, L.giro - 0.6); await cam.ir(innerWidth / innerHeight < 0.8 ? { ...T.chegaEmPe, de: v(0.3, 2.3, 9.4), para: v(-0.04, 1.2, 1.2), fov: 50 } : { ...T.chega, para: v(0, 1.2, 1.2) }, 1.1); await t.esperar(0.2); await conversa(g, falas); if (tinas) { g.setFlag(JA_ESVAZIOU); g.unlock({ id: 'avesso-ofuro-vazio', title: 'Vazio (é mentira)', place: '???', note: 'Um ofurô de cabeça pra baixo, cheio até a boca. A gente foi tirando um por um, no abraço, até não sobrar ninguém. Aí desceu outro.', icon: '🛁' }); } await cam.voltar(1.0); g.freeCompanion(); g.lockPlayer(false);
  }
  return {
    update(dt) {
      const p = g0.playerPosition(), d = Math.hypot(p.x - L.x, p.z - L.z); tempo += dt; if (d < 26 || g0.emCameraDeCena()) tina.update(dt); if (d < 2.7 !== perto) { perto = d < 2.7; if (perto && tempo > 1) tina.oi(); }
      if (!voltou && voltaDoVazio.tinas >= 0 && tempo > 0.35) { voltou = true; const fim = (): void => { voltaDoVazio.tinas = -1; esvaziar.enabled = true; mostrarKoisinhas(g0.avesso().koisinhas, 4); }; if (g0.flag(JA_ESVAZIOU)) fim(); else { esvaziar.enabled = false; void naVolta(g0).then(fim); } }
    },
  };
}
export const DE_VOLTA_DO_VAZIO = { x: EX, z: EZ, facing: L.giro + 0.6 } as const;
