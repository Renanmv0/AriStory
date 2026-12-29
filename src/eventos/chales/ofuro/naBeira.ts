import * as THREE from 'three';
import type { GameAPI } from '../../../core/types';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { abrirMenuDoOfuro } from '../../../ui/menuDoOfuro';
import { mostrarBolsa, mostrarBolsaUmPouco } from '../../../ui/cartaoDaSorte';
import { NOME_DO_RESORT } from '../../../world/chales/nome';
import { OfuroLotadoNaMata } from '../../../world/chales/ofuro/naMata';
import { LUGARES } from '../../../world/chales/planta';
import { esquecerTina, paraOMenu } from './guardada';
import { CENA_DO_OFURO } from '../../ViagemDosBebitos';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../../aeroporto/ajudantes';

/**
 * A TINA DO OFURÔ LOTADO na cena dos chalés (`docs/CHALES.md`), atrás do ofurô: o "Encher o ofurô", a conversa da primeira vez, e
 * o que os dois dizem quando voltam. Só a primeira vez tem conversa antes; depois é direto o MENU (`ui/menuDoOfuro.ts`), com a missão do dia.
 *
 * As falas são todas PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export const JA_ENCHEU = 'chales:ofuro-lotado', JA_EXPLICARAM = 'chales:ofuro-lotado-visto', FALOU_DO_URSO = 'chales:ofuro-lotado-urso';
/** quem volta do minigame (a cena dele avisa aqui; não vai para o save: recarregar a página não repete a conversa) */
export const voltaDoOfuro = { pontos: -1, maior: 0 };

const L = LUGARES.lotado, c = Math.cos(L.giro), s = Math.sin(L.giro);
/** do quadro da tina (o `+Z` é a frente de vidro) para o mundo */
export const naTina = (x: number, z: number): [number, number] => [L.x + c * x + s * z, L.z - s * x + c * z];
const v = (x: number, y: number, z: number): THREE.Vector3 => { const [a, b] = naTina(x, z); return new THREE.Vector3(a, y, b); };
const [EX, EZ] = naTina(-1.04, 1.55), [RX, RZ] = naTina(0.92, 1.72), DE_COSTAS = L.giro + Math.PI;
const T: Record<string, Tomada> = {
  // de frente, um de cada lado: a tina inteira com quem está de molho (no celular em pé, de mais longe, por cima do ofurô)
  chega: { de: v(0.55, 1.6, 5.3), para: v(0.12, 0.96, 0.3), fov: 38, fixa: true }, chegaEmPe: { de: v(0.35, 2.5, 7.6), para: v(-0.06, 0.86, 0.6), fov: 47, fixa: true },
  volta: { de: v(0.5, 1.5, 6.1), para: v(0.0, 0.98, 1.3), fov: 34, fixa: true }, voltaEmPe: { de: v(0.35, 2.2, 8.6), para: v(-0.05, 0.86, 1.4), fov: 40, fixa: true },
};

export function naBeiraDoOfuroLotado(w: WorldBuilder, { cam, t }: { cam: CameraDePerto; t: Relogio }): { update(dt: number): void; tina: OfuroLotadoNaMata } {
  const tina = new OfuroLotadoNaMata(), g0 = w.game; tina.group.position.set(L.x, 0, L.z); tina.group.rotation.y = L.giro; w.root.add(tina.group); let voltou = false, tempo = 0, perto = false;
  const posicionar = (g: GameAPI, eu: number, dele: number): void => { g.releasePlayer(EX, EZ, eu); g.releaseCompanion(RX, RZ, dele); g.holdCompanion(RX + Math.sin(dele) * 3, RZ + Math.cos(dele) * 3); g.lockPlayer(true); };

  const [ix, iz] = naTina(0, 1.7), encher = w.interact({
    id: 'chales:ofuro-lotado', x: ix, z: iz, radius: 1.45, label: 'Encher o ofurô', icon: '🛁',
    onInteract: async (g) => {
      mostrarBolsa(null);
      const primeira = !g.flag(JA_ENCHEU) && !g.flag(JA_EXPLICARAM); if (primeira) {
        g.lockPlayer(true); const chega = cam.ir(innerWidth / innerHeight < 0.8 ? T.chegaEmPe : T.chega, 1.3); posicionar(g, DE_COSTAS - 0.75, DE_COSTAS + 0.75); await chega; tina.oi(); g.som('ploft');
        await conversa(g, [[A, 'Bebito. Esse ofurô tem um Walter.'], [R, 'Tem um Walter, um Gatito, um Noel…'], [A, 'Tá escrito LOTADO.'], [R, 'E embaixo: cabe mais um.'], [A, 'Cabe ONDE?'], [R, 'Olha aqueles dois patinhos. Se eles se encostarem, eles se abraçam.'], [A, 'E daí?'], [R, 'Abraçado ocupa menos.'], [A, 'Essa é a melhor física que eu já ouvi. Bora encher.']]); g.setFlag(JA_EXPLICARAM);
      }
      g.lockPlayer(true); g.som('confirma'); const quer = await abrirMenuDoOfuro(paraOMenu(g, null));
      if (quer === 'sair') { g.som('clique'); if (primeira) { await cam.voltar(0.9); g.freeCompanion(); } g.lockPlayer(false); return; }
      if (quer === 'nova') esquecerTina(); g.som('caiNoOfuro', 7); g.goTo(CENA_DO_OFURO);
    },
  });

  /** de volta à mata: cada conversa uma vez só */
  async function naVolta(g: GameAPI, pontos: number, maior: number): Promise<void> {
    const falas: Fala[] = [], depois: Array<() => void> = [];
    if (!g.flag(JA_ENCHEU)) {
      falas.push([A, 'De novo.'], [R, 'A gente nem se secou.'], [A, 'A gente nem ENTROU, bebito. Só coube bicho.'], [R, 'Amanhã a gente reserva.'], [A, 'De novo HOJE.']);
      depois.push(() => { g.setFlag(JA_ENCHEU); g.unlock({ id: 'chales-ofuro-lotado', title: 'Cabe mais um', place: NOME_DO_RESORT, note: `Fizemos ${pontos.toLocaleString('pt-BR')} pontos enfiando bicho num ofurô. Dois iguais se encostam, se abraçam e viram outro maior. O Ari disse que é física.`, icon: '🛁' }); });
    }
    if (maior >= 10 && !g.flag(FALOU_DO_URSO)) {
      falas.push([R, 'O Seu Aquino entrou no ofurô.'], [A, 'E a água saiu.'], [R, 'De terno, bebito. Ele entrou de TERNO.']);
      depois.push(() => { g.setFlag(FALOU_DO_URSO); g.unlock({ id: 'chales-ofuro-urso', title: 'De terno no ofurô', place: NOME_DO_RESORT, note: 'Juntamos bicho até caber o Seu Aquino. Ele entrou de terno e o Nemésio ficou na cabeça dele, para não molhar os papéis.', icon: '🐻' }); });
    }
    if (!falas.length) return; posicionar(g, L.giro + 0.6, L.giro - 0.6); await cam.ir(innerWidth / innerHeight < 0.8 ? T.voltaEmPe : T.volta, 1.1); await t.esperar(0.2); await conversa(g, falas); for (const f of depois) f(); await cam.voltar(1.0); g.freeCompanion(); g.lockPlayer(false);
  }

  return {
    tina,
    update(dt) {
      const p = g0.playerPosition(), d = Math.hypot(p.x - L.x, p.z - L.z); tempo += dt; if (d < 26 || g0.emCameraDeCena()) tina.update(dt); if (d < 2.6 !== perto) { perto = d < 2.6; if (perto && tempo > 1) tina.oi(); }
      if (!voltou && voltaDoOfuro.pontos >= 0 && tempo > 0.35) { voltou = true; const { pontos, maior } = voltaDoOfuro; voltaDoOfuro.pontos = -1; encher.enabled = false; void naVolta(g0, pontos, maior).then(() => { encher.enabled = true; mostrarBolsaUmPouco(g0.roda()); }); }
    },
  };
}
/** onde os dois aparecem quando voltam do minigame */
export const DE_VOLTA_DO_OFURO = { x: EX, z: EZ, facing: L.giro + 0.6 } as const;
