import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Cockpit } from '../../world/aeroporto/cockpit';
import type { ForaDoAviao } from '../../world/aeroporto/foraDoAviao';
import { VOANDO } from '../ViagemDosBebitos';
import { suave, type CameraDePerto, type Relogio } from './ajudantes';
import { A, AMALIA, CLOTILDE, conversa, R, THEMBA } from './prosa';
import { TOMADAS } from './tomadasDoVoo';
import { JA_VOOU, type TurmaDoVoo } from './turmaDoVoo';

/**
 * ================================ A DECOLAGEM (e o pouso, enquanto o destino é surpresa)
 *
 * Um relógio só, o do jogo: a Amália mostra as saídas, os dois de mão dada na fileira 12, o comandante com a cabeça
 * embaixo do painel, a Clotilde lembrando a promessa, e o avião indo. Quem anda é o mundo (`ForaDoAviao`): a pista
 * passa, desce e inclina. As falas são provisórias (minhas).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
export { TOMADAS };

export interface Palco { w: WorldBuilder; t: Relogio; cam: CameraDePerto; fora: ForaDoAviao; turma: TurmaDoVoo; cockpit: Cockpit; sentar(g: GameAPI): void; porta(k: number): void }

/** a lente das tomadas de fora: no celular em pé ela abre, para o avião caber inteiro */
const LENTE = (): number => (innerWidth / innerHeight < 0.8 ? 84 : 50);

/** esconde o interior (as peças, a turma e a dupla) para a tomada de FORA */
function porFora(p: Palco, sim: boolean): void {
  p.fora.mostrarPorFora(sim); const fica = new Set(p.fora.partes);
  for (const o of p.w.root.children) { if (fica.has(o)) continue; if (sim) { o.userData.antesDaTomada = o.visible; o.visible = false; } else if (o.userData.antesDaTomada !== undefined) { o.visible = o.userData.antesDaTomada as boolean; delete o.userData.antesDaTomada; } }
}

export async function decolar(g: GameAPI, p: Palco): Promise<void> {
  const { t, cam, fora, turma, cockpit } = p, { amalia, themba, clotilde } = turma; const primeira = !g.flag(JA_VOOU); g.lockPlayer(true); amalia.conversando = themba.conversando = clotilde.conversando = true;
  // ---- as instruções, no corredor
  g.som('plimDoCinto'); amalia.group.position.set(5.0, 0, 0); amalia.group.rotation.y = -Math.PI / 2; amalia.encarar(0, 0); await cam.ir(TOMADAS.corredor, 1.4);
  if (primeira) {
    amalia.tarefa = 'saidas'; await conversa(g, [[AMALIA, 'Senhores bebitos, a vossa atenção. Há saídas à frente, saídas atrás… e o meu colo, em caso de saudades.']]);
    amalia.tarefa = 'cinto'; await conversa(g, [[AMALIA, 'O cinto aperta-se assim. Aperta-se, não se estrangula. Ari.'], [A, 'Desculpa.']]);
  }
  await cam.ir(TOMADAS.dois, 1.2); g.som('clique'); amalia.group.position.set(7.48, 0, -1.42); amalia.group.rotation.y = 0.85; amalia.encarar(9, 0.2); amalia.tarefa = 'esperar'; p.porta(0); g.som('portaDoBebito');
  await conversa(g, primeira ? [[A, 'Fechou a porta. Agora é de verdade.'], [R, 'Está com medo?'], [A, 'Não. Um pouquinho. Me dá a mão.'], [R, 'Já estava dada.']] : [[A, 'De novo!'], [R, 'De novo.']]);
  // ---- os pilotos: ele some embaixo do painel, e ela lembra
  await g.escurecerTela(true); fora.ir('pista'); await cam.ir(TOMADAS.pilotos, 0.02); themba.tarefa = 'enfiar'; clotilde.tarefa = 'lista'; await g.escurecerTela(false);
  if (primeira) {
    await conversa(g, [[CLOTILDE, 'Motor um: ligado. Motor dois: ligado. Comandante…'], [CLOTILDE, 'Comandante?'], [THEMBA, '(debaixo do painel) Eu não estou aqui.']]); clotilde.tarefa = 'comovida';
    await conversa(g, [[THEMBA, '(debaixo do painel) E se eles tiverem razão, Clotilde? E se avestruz não voa?'], [CLOTILDE, 'Avestruz não voa mesmo, não.']]); await cam.ir(TOMADAS.ela, 0.9);
    await conversa(g, [[CLOTILDE, 'Nem galinha. É por isso que a gente trouxe um avião.']]); themba.tarefa = 'chorar'; await t.esperar(0.9); await cam.ir(TOMADAS.pilotos, 0.8); clotilde.tarefa = 'apontar'; await conversa(g, [[CLOTILDE, 'Um: voar. Dois: juntos. Manete, comandante.']]); themba.tarefa = 'orgulho'; await conversa(g, [[THEMBA, '…Sim, senhora.']]);
  }
  themba.tarefa = clotilde.tarefa = 'pilotar'; g.som('turbina'); await t.durante(1.3, (k) => { cockpit.manetes.rotation.z = 0.5 - suave(k) * 1.0; fora.velocidade = suave(k) * 9; });
  // ---- a corrida: os dois, a janela, e o avião por fora saindo do chão
  await cam.ir(TOMADAS.dois, 0.02); g.som('turbina'); await t.durante(1.6, (k) => { fora.velocidade = 9 + k * 15; }); await cam.tremer(1.2, 0.7); await cam.ir(TOMADAS.janela, 0.9); g.som('turbina'); await t.durante(1.8, (k) => { fora.velocidade = 24 + k * 20; }); if (primeira) await conversa(g, [[A, 'Vai vai vai vai vai—']]);
  porFora(p, true); await cam.ir({ de: V(27, -0.9, 19), para: V(5, 0.9, 0), fov: 50, fovEmPe: LENTE(), fixa: true }, 0.02); g.som('turbina');
  const olho = V(27, -0.9, 19); await t.durante(4.6, (k) => { const q = suave(Math.max(0, (k - 0.22) / 0.78)); fora.velocidade = 44 + k * 10; fora.nariz = suave(Math.min(1, Math.max(0, (k - 0.18) / 0.4))) * 0.2; fora.altura = q * q * 17; g.setCameraOmbro(olho, V(5, 0.9 + fora.altura * 0.92, 0), LENTE()); });
  porFora(p, false); await cam.ir(TOMADAS.janela, 0.02); g.som('ventoDaCabine'); await t.durante(2.0, (k) => { fora.altura = 17 + k * 16; });
  // ---- as nuvens
  await g.escurecerTela(true); fora.ir('voo'); fora.velocidade = 20; await cam.ir(TOMADAS.pilotos, 0.02); themba.tarefa = 'orgulho'; await g.escurecerTela(false); g.trocarMusica('nas-nuvens');
  if (primeira) {
    await t.esperar(0.8); await cam.ir(TOMADAS.ele, 1.6); await conversa(g, [[THEMBA, '…'], [THEMBA, 'Hoje nós voamos.']]); clotilde.tarefa = 'comovida'; themba.tarefa = 'chorar'; await cam.ir(TOMADAS.ela, 1.2); await conversa(g, [[CLOTILDE, 'Hoje nós voamos.']]); await cam.ir(TOMADAS.pilotos, 1.0); await conversa(g, [[CLOTILDE, '…Agora senta direito, comandante. Cinto.']]); g.soltarCoracoes(2); await cam.ir(TOMADAS.dois, 1.2);
    await conversa(g, [[A, 'Renan. A gente está em cima das nuvens.'], [R, 'Faz tempo que eu estou.'], [A, 'Brega.'], [R, 'Muito.'], [A, 'Fala de novo.']]); g.unlock({ id: 'viagem-decolagem', title: 'Hoje nós voamos', place: 'Nas nuvens', note: 'Duas aves que não voam e dois bebitos de mãos dadas.', icon: '☁️' });
  } else await t.esperar(1.4);
  g.setFlag(JA_VOOU); g.setFlag(VOANDO); await g.escurecerTela(true); g.setSitting(false); g.setCameraOmbro(null); g.goTo('dentro-do-aviao', 'poltrona'); await g.escurecerTela(false);
}

/** VOLTAR: o pouso no mesmo aeroporto, por enquanto */
export async function pousar(g: GameAPI, p: Palco): Promise<void> {
  const { t, cam, fora, turma } = p, { themba, clotilde } = turma; g.lockPlayer(true); g.releasePlayer(8.2, -0.32, Math.PI / 2); g.releaseCompanion(8.12, 0.36, Math.PI / 2); g.lockPlayer(true); g.holdCompanion(12, 0.3); themba.conversando = clotilde.conversando = true; await cam.ir(TOMADAS.pilotos, 1.2); clotilde.tarefa = 'apontar';
  await conversa(g, [[CLOTILDE, 'Voltar? O destino de vocês ainda está em branco na minha lista.'], [R, 'A gente ainda está escolhendo.'], [CLOTILDE, 'Pois eu deixo o lápis apontado.']]); themba.tarefa = 'discursar'; await conversa(g, [[THEMBA, 'Pousar, meus amigos, é o céu dizendo até logo.']]);
  await g.escurecerTela(true); p.sentar(g); fora.ir('pista'); fora.velocidade = 40; fora.nariz = 0.09; fora.altura = 16; porFora(p, true); const olho = V(24, -0.6, 21); g.setCameraOmbro(olho, V(4, 1 + 16 * 0.92, 0), LENTE()); await g.escurecerTela(false); g.som('turbina');
  await t.durante(4.0, (k) => { fora.altura = 16 * Math.pow(1 - suave(k), 1.4); fora.nariz = 0.09 * (1 - suave(Math.max(0, (k - 0.75) / 0.25))); fora.velocidade = 40 - k * 8; g.setCameraOmbro(olho, V(4, 1 + fora.altura * 0.92, 0), LENTE()); }); g.som('freadaDoBebito'); await t.durante(1.2, (k) => { fora.velocidade = 32 - k * 16; });
  g.setFlag(VOANDO, false); await g.escurecerTela(true); porFora(p, false); g.setSitting(false); g.setCameraOmbro(null); g.goTo('dentro-do-aviao', 'poltrona'); await g.escurecerTela(false); g.toast('De volta ao aeroporto. O destino continua surpresa!', '🌎');
}
