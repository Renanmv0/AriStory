import type { GameAPI } from '../../core/types';
import { FICHA_DO_SENHOR_GRAVETO } from '../../entities/bichos/chales/Castor';
import { naRecepcao } from '../../world/chales/recepcao';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';
import { FALOU_COM_O_GRAVETO, curiosos, naRoda, osQueFaltam, procurando, type Teimoso } from './fase';
import type { Moradores } from './osMoradores';

/**
 * A RECEPÇÃO DE LÁ (`docs/O-AVESSO.md`, §7): a placa escrita certo, o sininho que toca antes de alguém tocar, e o SENHOR GRAVETO, que pergunta o
 * motivo da SAÍDA. É ele que explica a roda (quem chama, espanta; quem olha, planta) e é por ele que se sai quando ela está incompleta:
 * piscando, os dois juntos. Ninguém fica preso na Villa Koisa.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele), menos as que já estavam no plano.
 */
const G = FICHA_DO_SENHOR_GRAVETO.nome;
const ONDE: Readonly<Record<Teimoso, readonly string[]>> = { timido: ['Um está na ponte. Não gosta de ser visto.', 'Recomenda-se ir embora.'], dorminhoco: ['Um dorme do outro lado do rio. Há escuro demais ali.', 'Recomenda-se apagar.'], importante: ['Um está na mesa do Doutor. É importante.', 'Recomenda-se não querer.'], medroso: ['Um está no alto da água. Não desce.', 'Recomenda-se sentar.'] };

export function naRecepcaoDoAvesso(w: WorldBuilder, { cam, t, moradores }: { cam: CameraDePerto; t: Relogio; moradores: Moradores }): { update(): void } {
  const gr = moradores.graveto, c = gr.castor, a = naRecepcao(-0.5, 0, 1.25), b = naRecepcao(0.55, 0, 1.25), S = naRecepcao(0, 0, -0.5), olha = (q: { x: number; z: number }): number => Math.atan2(S.x - q.x, S.z - q.z); let vez = 0;
  const larga = { de: naRecepcao(2.7, 1.95, 2.9), para: naRecepcao(0.05, 0.95, 0.35), fov: 46, fovEmPe: 56 }, nele = { de: naRecepcao(0.3, 1.4, 0.95), para: naRecepcao(0.0, 0.8, -0.5), fov: 46, fovEmPe: 58, fixa: true }, neles = { de: naRecepcao(1.6, 1.6, -1.5), para: naRecepcao(-0.1, 1.05, 1.3), fov: 46, fovEmPe: 60, fixa: true };
  const diz = async (g: GameAPI, falas: readonly Fala[]): Promise<void> => { let ultima = ''; for (const [q, x] of falas) { const onde = q === G ? 'ele' : 'eles'; if (onde !== ultima) { cam.cortar(onde === 'ele' ? nele : neles); ultima = onde; } c.falando = q === G; await g.say([x], q); } c.falando = false; };
  const sair = async (g: GameAPI, fica: readonly Fala[]): Promise<boolean> => {
    cam.cortar(nele); c.tarefa = 'lista'; const q = await g.ask('Motivo da saída?', ['Voltar pra casa, piscando', 'Ficar mais um pouco'], G); if (q !== 0) { await diz(g, fica); return false; }
    await diz(g, [[G, 'Anotado. Os dois juntos. No três.'], [R, 'A gente só pisca?'], [G, 'É o que todos fazem. Ninguém repara.'], [G, 'Três.']]); gr.posto(); g.goTo('chales', 'da-roda', 'pisca'); return true;
  };
  const it = w.interact({ id: 'avesso:recepcao', x: a.x, z: a.z, radius: 1.4, label: 'Tocar o sininho', icon: '🛎️', onInteract: async (g) => {
    const n = vez++, primeira = !g.flag(FALOU_COM_O_GRAVETO), anda = procurando(g); g.lockPlayer(true); g.releasePlayer(a.x, a.z, olha(a)); g.releaseCompanion(b.x, b.z, olha(b)); g.lockPlayer(true); g.holdCompanion(S.x, S.z); g.som('sininhoDaCalha', 2); await cam.ir(larga, 1.3); let foi = false;
    if (primeira) {
      await diz(g, [[R, 'Eu ainda não toquei.'], [A, 'Então toca, que aí fica certo.'], [R, 'E a placa tá escrita certo.'], [A, 'RECEPÇÃO. Com cê-cedilha.'], [R, 'Que medo.']]); c.tarefa = 'pasta'; await t.esperar(0.3); await diz(g, [[G, 'Boa noite. Motivo da saída?'], [R, 'A gente acabou de chegar.'], [G, 'É o que todos respondem. Em seguida saem.'], [A, 'Gravetinho?'], [G, 'Senhor Graveto.']]); g.setFlag(FALOU_COM_O_GRAVETO);
      g.unlock({ id: 'avesso-graveto', title: 'Motivo da saída?', place: '???', note: 'O Gravetinho daqui cresceu, mas só por dentro. Fala com ponto final.', icon: '💼' });
      if (anda) { await diz(g, [[R, 'A roda de cogumelo fugiu.'], [G, 'Consta.'], [A, 'Como a gente traz de volta?'], [G, 'Não se traz. Quem chama, espanta. Quem olha, planta.']]); c.tarefa = 'lista'; await diz(g, [[G, 'Deem as costas. Andem. Passem pela roda. Dez virão, de curiosidade.'], [R, 'E os outros?'], [G, 'Teimosos. Um na ponte. Um debaixo de um lampião. Um na mesa do Doutor. Um no alto da água.'], [A, 'E se a gente cansar?'], [G, 'Falem comigo. Também se sai piscando.']]); }
    } else if (anda) {
      const falta = osQueFaltam(g), k = naRoda(g), cs = 10 - curiosos(g); c.tarefa = 'lista'; await diz(g, [[G, `Na roda, ${k}. Fora dela, ${15 - k}.`]]); if (k >= 14) await diz(g, [[G, 'Olhem a roda de perto.'], [G, 'Depois me chamem. Ou não chamem. Eu vou.']]); else if (falta.length && (n % 2 === 0 || !cs)) await diz(g, ONDE[falta[Math.floor(n / 2) % falta.length]].map((x): Fala => [G, x])); else await diz(g, [[G, 'Os curiosos dormem perto dos chalés. Deem as costas e andem.'], [A, 'De costas a gente não vê se eles tão vindo.'], [G, 'Exato.']]);
    } else await diz(g, ([[[G, 'Motivo da saída?'], [A, 'A gente tá passeando.'], [G, 'Não consta essa opção. Vou pôr "outros".']], [[R, 'Tocou antes de novo.'], [G, 'Os senhores é que demoram.']], [[A, 'O senhor já brincou de barquinho?'], [G, 'Uma vez.'], [G, '…'], [G, 'Está guardado.']]] as ReadonlyArray<readonly Fala[]>)[n % 3]);
    if (anda && !primeira) foi = await sair(g, [[G, 'Como preferirem. Volto a perguntar.']]); if (foi) return; gr.posto(); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  } });
  return { update() { it.label = w.game.flag(FALOU_COM_O_GRAVETO) ? 'Falar com o Senhor Graveto' : 'Tocar o sininho'; it.icon = w.game.flag(FALOU_COM_O_GRAVETO) ? '💼' : '🛎️'; } };
}
