import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { NOME_DO_RESORT, RESORT } from '../../world/chales/nome';
import type { Cockpit } from '../../world/aeroporto/cockpit';
import type { ForaDoAviao } from '../../world/aeroporto/foraDoAviao';
import { CENA_DO_AEROPORTINHO, CHEGARAM_NA_CIDADEZINHA, DESTINO_VISTO, LA_NO_DESTINO, VOANDO } from '../ViagemDosBebitos';
import { suave, type CameraDePerto, type Relogio } from './ajudantes';
import { A, AMALIA, CLOTILDE, conversa, R, THEMBA } from './prosa';
import { CabineEmServico } from './partidaDoVoo';
import { TOMADAS } from './tomadasDoVoo';
import { JA_VOOU, type TurmaDoVoo } from './turmaDoVoo';

/**
 * ================================ A DECOLAGEM (e o pouso: na ida, no aeroportinho de lá; na volta, no aeroporto grande)
 *
 * Um relógio só, o do jogo: a Amália mostra as saídas, os dois de mão dada na fileira 12, os pilotos ligam o avião botão
 * por botão (`partidaDoVoo.ts`), o corredor recua, o comandante some embaixo do painel e a Clotilde lembra a promessa;
 * aí vêm as manetes, a corrida, o trem recolhendo e a nuvem furada. Quem anda é o mundo (`ForaDoAviao`): a pista passa,
 * desce e inclina. Na primeira vez a cena é inteira; nas outras, a mesma, sem falas e depressa. As falas são provisórias
 * (minhas). `desde` começa no meio (é como o teste fotografa um pedaço).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
export { TOMADAS };

export interface Palco { w: WorldBuilder; t: Relogio; cam: CameraDePerto; fora: ForaDoAviao; turma: TurmaDoVoo; cockpit: Cockpit; sentar(g: GameAPI): void; porta(k: number): void }

/** a lente das tomadas de fora: no celular em pé ela abre, para o avião caber inteiro */
const LENTE = (): number => (innerWidth / innerHeight < 0.8 ? 84 : 50);

/** esconde o interior (as peças, a turma e a dupla) para a tomada de FORA */
function porFora(p: Palco, sim: boolean): void {
  if (p.fora.inteiro.visible === sim) return;
  p.fora.mostrarPorFora(sim); const fica = new Set(p.fora.partes);
  for (const o of p.w.root.children) { if (fica.has(o)) continue; if (sim) { o.userData.antesDaTomada = o.visible; o.visible = false; } else if (o.userData.antesDaTomada !== undefined) { o.visible = o.userData.antesDaTomada as boolean; delete o.userData.antesDaTomada; } }
}

export type Pedaco = 'inicio' | 'partida' | 'motores' | 'patio' | 'pista' | 'corrida' | 'subida' | 'nuvens';
const ORDEM: readonly Pedaco[] = ['inicio', 'partida', 'motores', 'patio', 'pista', 'corrida', 'subida', 'nuvens'];

export async function decolar(g: GameAPI, p: Palco, desde: Pedaco = 'inicio'): Promise<void> {
  const { t, cam, fora, turma, cockpit } = p, { amalia, themba, clotilde } = turma; const primeira = !g.flag(JA_VOOU), faz = (q: Pedaco): boolean => ORDEM.indexOf(q) >= ORDEM.indexOf(desde), dentro = (sim: boolean): void => porFora(p, sim); g.lockPlayer(true); amalia.conversando = themba.conversando = clotilde.conversando = true;
  const cabine = new CabineEmServico(g, p); p.w.root.userData.cabineEmServico = cabine; if (desde !== 'inicio') { p.sentar(g); p.porta(0); amalia.group.position.set(7.48, 0, -1.42); } if (!faz('motores')) { cockpit.deUmaVez(true); cockpit.telas.estado.lista = []; cockpit.empurrar(0); cockpit.comandos.trem.rotation.z = 0.5; fora.flape = 1; fora.motores[0] = fora.motores[1] = 0.42; cabine.medir(); }
  // ---- as instruções, no corredor
  if (faz('inicio')) {
    g.som('plimDoCinto'); amalia.group.position.set(5.0, 0, 0); amalia.group.rotation.y = -Math.PI / 2; amalia.encarar(0, 0); await cam.ir(TOMADAS.corredor, 1.4);
    if (primeira) {
      amalia.tarefa = 'saidas'; await conversa(g, [[AMALIA, 'Senhores bebitos, a vossa atenção. Há saídas à frente, saídas atrás… e o meu colo, em caso de saudades.']]);
      amalia.tarefa = 'cinto'; await conversa(g, [[AMALIA, 'O cinto aperta-se assim. Aperta-se, não se estrangula. Ari.'], [A, 'Desculpa.']]);
    }
    await cam.ir(TOMADAS.dois, 1.2); g.som('clique'); amalia.group.position.set(7.48, 0, -1.42); amalia.group.rotation.y = 0.85; amalia.encarar(9, 0.2); amalia.tarefa = 'esperar'; p.porta(0); g.som('portaDoBebito');
    await conversa(g, primeira ? [[A, 'Fechou a porta. Agora é de verdade.'], [R, 'Está com medo?'], [A, 'Não. Um pouquinho. Me dá a mão.'], [R, 'Já estava dada.']] : [[A, 'De novo!'], [R, 'De novo.']]);
  }
  // ---- a partida: o painel apagado, e os dois ligando tudo
  if (faz('motores')) { await g.escurecerTela(true); cockpit.deUmaVez(false); cam.cortar(TOMADAS.tras); await g.escurecerTela(false); await cabine.partida(primeira, dentro, desde === 'motores'); }
  if (faz('patio') && (primeira || desde === 'patio')) { await g.escurecerTela(true); void g.escurecerTela(false); await cabine.sairDoPortao(dentro); }
  // ---- na cabeceira da pista: ele some embaixo do painel, e ela lembra
  await g.escurecerTela(true); porFora(p, false); fora.taxi = fora.recuo = 0; fora.ir('pista'); cam.cortar(TOMADAS.tras); themba.tarefa = primeira ? 'orgulho' : 'pilotar'; clotilde.tarefa = 'lista'; await g.escurecerTela(false);
  if (primeira && faz('pista')) {
    const calmo = cabine.item('COMANDANTE: calmo?'); await t.esperar(0.9); await conversa(g, [[CLOTILDE, 'Pista livre. Falta um item.']]); themba.tarefa = 'enfiar'; g.som('ploc'); await cam.ir(TOMADAS.pilotos, 0.9);
    await conversa(g, [[CLOTILDE, 'Item trinta e oito. Comandante: calmo?'], [CLOTILDE, 'Comandante?'], [THEMBA, '(debaixo do painel) Eu não estou aqui.']]); clotilde.tarefa = 'comovida';
    await conversa(g, [[THEMBA, '(debaixo do painel) E se eles tiverem razão, Clotilde? E se avestruz não voa?'], [CLOTILDE, 'Avestruz não voa mesmo, não.']]); await cam.ir(TOMADAS.ela, 0.9);
    await conversa(g, [[CLOTILDE, 'Nem galinha. É por isso que a gente trouxe um avião.']]); themba.tarefa = 'chorar'; await t.esperar(0.9); await cam.ir(TOMADAS.pilotos, 0.8); clotilde.tarefa = 'apontar'; await conversa(g, [[CLOTILDE, 'Um: voar. Dois: juntos. Manete, comandante.']]); themba.tarefa = 'orgulho'; await conversa(g, [[THEMBA, '…Sim, senhora.']]); calmo(); g.som('plimDoCinto');
  }
  // ---- as manetes, os dois juntos, e a corrida
  if (faz('corrida')) {
    cam.cortar(TOMADAS.manetes); await cabine.forcaTotal(primeira); let v = fora.velocidade; const correr = (s: number, ate: number): Promise<void> => { const de = v; v = ate; return t.durante(s, (k) => { fora.velocidade = de + (ate - de) * k; cabine.medir(); }); };
    cam.cortar(TOMADAS.tras); g.som('turbina'); void correr(3.4, 26); cabine.ela('Oitenta nós!', 1.3); void cam.tremer(3.3, 0.45); await t.esperar(1.5); if (primeira) cabine.ele('NÓS!', 1.3); await t.esperar(1.95);
    cam.cortar(TOMADAS.dois); g.som('turbina'); void correr(1.6, 32); await cam.tremer(1.5, 0.75); cam.cortar(TOMADAS.janela); g.som('turbina'); await correr(1.6, 40); if (primeira) await conversa(g, [[A, 'Vai vai vai vai vai—']]);
    cam.cortar(TOMADAS.tras); void correr(2.4, 44); void cam.tremer(2.3, 0.7); cabine.ela('Cento e quarenta!', 1.0); await t.esperar(1.0); themba.olhosFechados = true; cabine.ela('AGORA, comandante!', 1.3); await t.esperar(0.35); void cabine.manche(0, 1, 0.9); await t.durante(1.1, (k) => { fora.nariz = suave(k) * 0.12; cabine.medir(); });
  }
  if (faz('subida')) {
    if (!faz('corrida')) fora.velocidade = 44; porFora(p, true); fora.altura = fora.nariz = 0; cam.cortar({ de: V(27, -0.9, 19), para: V(5, 0.9, 0), fov: 50, fovEmPe: LENTE(), fixa: true }); g.som('turbina');
    const olho = V(27, -0.9, 19); await t.durante(4.4, (k) => { const q = suave(Math.max(0, (k - 0.22) / 0.78)); fora.velocidade = 44 + k * 10; fora.nariz = suave(Math.min(1, Math.max(0, (k - 0.18) / 0.4))) * 0.2; fora.altura = q * q * 17; g.setCameraOmbro(olho, V(5, 0.9 + fora.altura * 0.92, 0), LENTE()); });
    // ---- o trem: a alavanca de rodinha, e as três pernas dobrando
    porFora(p, false); cabine.medir(); cam.cortar(TOMADAS.trem); void cabine.manche(0, 0.35, 0.8); if (primeira) cabine.ela('Trem!', 1.0); await cabine.recolherOTrem(); porFora(p, true); g.som('tremRecolhendo'); const fov = innerWidth / innerHeight < 0.8 ? 74 : 50;
    cam.cortar({ de: V(11, 12, 15), para: V(1.5, 18, 0), fov: 50, fovEmPe: 74, fixa: true }); await t.durante(2.9, (k) => { fora.altura = 18 + k * 9; fora.nariz = 0.2; fora.trem = 1 - suave(Math.min(1, k * 1.5)); fora.flape = 1 - k; g.setCameraOmbro(V(11 - k * 3, fora.altura - 6 + k, 15 - k * 1.5), V(1.5, fora.altura - 0.3, 0), fov); });
    porFora(p, false); cam.cortar(TOMADAS.janela); g.som('ventoDaCabine'); void cabine.voltarAoAssento(); await t.durante(1.8, (k) => { fora.altura = 27 + k * 14; cabine.medir(); }); if (primeira) { cam.cortar(TOMADAS.pilotos); clotilde.tarefa = 'apontar'; await conversa(g, [[CLOTILDE, 'Comandante. Pode abrir os olhos.'], [THEMBA, 'Ainda não. E se for só um morro?']]); }
  }
  // ---- a nuvem: branco na frente do vidro, e o outro lado
  cam.cortar(TOMADAS.ceu); clotilde.tarefa = themba.tarefa = 'pilotar'; g.som('furaNuvem'); const e = cockpit.telas.estado; if (fora.lugar === 'pista' && fora.altura < 20) { fora.altura = 40; fora.velocidade = 54; } fora.nariz = 0.16; const h0 = fora.altura; void cam.tremer(1.7, 0.6); await t.durante(1.7, (k) => { fora.altura = h0 + k * 20; fora.nublar(suave(k)); cabine.medir(); }); fora.ir('voo'); fora.velocidade = 26; g.trocarMusica('nas-nuvens');
  const sobe = (k: number): void => { const q = suave(k); fora.altura = -11.4 * (1 - q); fora.nublar(1 - suave(Math.min(1, k * 1.7))); e.altura = 800 + q * 8200; e.velocidade = 172 + q * 278; e.nariz = 0.16 * (1 - q); }; sobe(0); void cabine.manche(0, 0, 2.4); await t.durante(3.4, sobe); fora.nublar(0); fora.velocidade = 20;
  if (primeira) {
    await cam.ir(TOMADAS.pilotos, 1.0); await t.esperar(0.4); themba.olhosFechados = false; themba.tarefa = 'orgulho'; await t.esperar(0.7); await cam.ir(TOMADAS.ele, 1.3); await conversa(g, [[THEMBA, '…'], [THEMBA, 'Hoje nós voamos.']]); clotilde.tarefa = 'comovida'; themba.tarefa = 'chorar'; await cam.ir(TOMADAS.ela, 1.2); await conversa(g, [[CLOTILDE, 'Hoje nós voamos.']]);
    clotilde.tarefa = 'lista'; for (let i = 0; i < 3; i++) { g.som('rabisco'); await t.esperar(0.16); } cabine.item('VOAR')(); await conversa(g, [[CLOTILDE, 'Item um. Riscado.']]); await cam.ir(TOMADAS.pilotos, 1.0); await conversa(g, [[CLOTILDE, '…Agora senta direito, comandante. Cinto.']]); g.soltarCoracoes(2); await cam.ir(TOMADAS.dois, 1.2);
    await conversa(g, [[A, 'Renan. A gente está em cima das nuvens.'], [R, 'Faz tempo que eu estou.'], [A, 'Brega.'], [R, 'Muito.'], [A, 'Fala de novo.']]); g.unlock({ id: 'viagem-decolagem', title: 'Hoje nós voamos', place: 'Nas nuvens', note: 'Duas aves que não voam e dois bebitos de mãos dadas.', icon: '☁️' });
  } else { themba.olhosFechados = false; await t.esperar(0.8); }
  g.setFlag(JA_VOOU); g.setFlag(VOANDO); await g.escurecerTela(true); g.setSitting(false); g.setCameraOmbro(null); g.goTo('dentro-do-aviao', 'poltrona'); await g.wait(1.4); g.toast('Quando quiserem pousar, falem com os pilotos', '🛬');
}

/** POUSAR: indo, a cena passa para o aeroportinho (`eventos/aeroportinho/chegadaDoAviao.ts`); voltando, é no aeroporto grande */
export async function pousar(g: GameAPI, p: Palco): Promise<void> {
  const { t, cam, fora, turma } = p, { themba, clotilde } = turma; g.lockPlayer(true); g.releasePlayer(8.2, -0.32, Math.PI / 2); g.releaseCompanion(8.12, 0.36, Math.PI / 2); g.lockPlayer(true); g.holdCompanion(12, 0.3); themba.conversando = clotilde.conversando = true; await cam.ir(TOMADAS.pilotos, 1.2); clotilde.tarefa = 'apontar';
  if (!g.flag(LA_NO_DESTINO)) {
    if (!g.flag(CHEGARAM_NA_CIDADEZINHA)) {
      await conversa(g, g.flag(DESTINO_VISTO) ? [[R, `Já dá pra ver ${RESORT.artigo} ${NOME_DO_RESORT} daí?`], [CLOTILDE, `Item um do plano de voo: “${NOME_DO_RESORT}”. Item dois: “pista de terra”.`]] : [[R, 'Pra onde a gente está indo, afinal?'], [CLOTILDE, 'Item um do plano de voo: “surpresa”. Item dois: “pista de terra”.']]); themba.tarefa = 'orgulho'; await conversa(g, [[THEMBA, 'Terra? Eu sou um avestruz, meus amigos. Terra é a minha especialidade.'], [A, 'E tem alguém esperando a gente lá embaixo?']]); clotilde.tarefa = 'lista'; await conversa(g, [[CLOTILDE, 'No rádio ninguém respondeu ainda. Cintos.']]);
    } else await conversa(g, [[CLOTILDE, 'Aeroportinho à vista. Três cabritas na pista, como manda o manual.'], [THEMBA, 'Desta vez serão só dois quiques. Palavra de comandante.']]);
    await g.escurecerTela(true); g.setCameraOmbro(null); g.goTo(CENA_DO_AEROPORTINHO, 'aviao'); return;
  }
  await conversa(g, [[CLOTILDE, 'Aeroporto grande à frente. Pista de asfalto. Que luxo.'], [R, 'Já estou com saudade da de terra.'], [THEMBA, 'Eu também, meu amigo. Eu também.']]); themba.tarefa = 'discursar'; await conversa(g, [[THEMBA, 'Pousar, meus amigos, é o céu dizendo até logo.']]);
  await g.escurecerTela(true); p.sentar(g); fora.ir('pista'); fora.velocidade = 40; fora.nariz = 0.09; fora.altura = 16; porFora(p, true); const olho = V(24, -0.6, 21); g.setCameraOmbro(olho, V(4, 1 + 16 * 0.92, 0), LENTE()); await g.escurecerTela(false); g.som('turbina');
  await t.durante(4.0, (k) => { fora.altura = 16 * Math.pow(1 - suave(k), 1.4); fora.nariz = 0.09 * (1 - suave(Math.max(0, (k - 0.75) / 0.25))); fora.velocidade = 40 - k * 8; g.setCameraOmbro(olho, V(4, 1 + fora.altura * 0.92, 0), LENTE()); }); g.som('freadaDoBebito'); await t.durante(1.2, (k) => { fora.velocidade = 32 - k * 16; });
  g.setFlag(VOANDO, false); g.setFlag(LA_NO_DESTINO, false); await g.escurecerTela(true); porFora(p, false); g.setSitting(false); g.setCameraOmbro(null); g.goTo('dentro-do-aviao', 'poltrona'); g.toast('De volta ao aeroporto grande', '🛬');
}
