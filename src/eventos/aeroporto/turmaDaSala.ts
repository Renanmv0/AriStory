import * as THREE from 'three';
import type { Agatha } from '../../entities/bichos/aeroporto/Agatha';
import type { VisitanteDaPortaria } from '../../entities/bichos/VisitanteDaPortaria';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir } from '../../world/fundir';
import { posto } from '../../world/aeroporto/postoDaAgatha';
import type { CameraDePerto, Relogio } from './ajudantes';
import { A, AGATHA, conversa, emRoda, PREGUICA, prosaDePerto, R, type Prosa } from './prosa';
import { dePosto } from './turmaDoSaguao';

/**
 * ================================ QUEM ESTÁ NA SALA DE EMBARQUE
 *
 * A Agatha na segurança, em cima do caixote de inspeção, e a Dona Preguiça vendo os aviões na vidraça com o Tiquinho de
 * patinhas no vidro (pedido do Renan). As falas são provisórias (minhas); o Tiquinho não fala, como na portaria.
 */
export interface TurmaDaSala { agatha: Agatha; tiquinho: VisitanteDaPortaria }

export function montarTurmaDaSala(w: WorldBuilder, t: Relogio, cam: CameraDePerto, l: { arco: { x: number; z: number }; vidraca: number; passou: () => boolean; olharFora: (sim: boolean) => void }, sombra: (x: number, z: number, lx: number, lz: number, giro?: number) => void): TurmaDaSala {
  // ============================================================ a Agatha
  const AX = l.arco.x - 1.55, AZ = l.arco.z + 1.75, AG = 1.0, ALTO = posto.alto; w.add(fundir(w.place(posto.montar(), AX, 0, AZ, AG))); w.blockCircle(AX, AZ, 0.44); sombra(AX, AZ, 1.4, 1.4);
  const agatha = dePosto<Agatha>(w, 'agatha', AX, AZ, AG, ALTO);
  let ronda = 0; w.onUpdate((dt) => { if (agatha.conversando || w.game.emCameraDeCena()) return; ronda += dt; const c = ronda % 15; agatha.tarefa = c < 9 ? 'esperar' : 'investigar'; if (ronda > 31) { ronda = 0; agatha.girarACabeca(); } });
  const comAAgatha: Prosa = { bicho: agatha, x: AX, z: AZ, rosto: 0.93 + ALTO, giro: AG, frente: -0.12, longe: 1.3, lado: 1, recuo: 2.85 };
  const prosas = emRoda('viagem:conheceu-a-agatha', async () => {
    const g = w.game; await conversa(g, [[A, 'Oi! Obrigado por deixar a arepa…'], [AGATHA, 'Não diga nada.']]); agatha.tarefa = 'investigar'; await t.esperar(1.0);
    await conversa(g, [[AGATHA, 'Dois cartões na mesma mão. Ombro encostado no ombro. E olheira de quem acordou antes do despertador.']]); agatha.tarefa = 'deduzir';
    await conversa(g, [[AGATHA, 'Um de vocês não dormiu de tão animado.'], [R, 'Foi ele.'], [A, 'Foi ele.']]); agatha.tarefa = 'apontar'; agatha.pista.set(0.24, 0.8, 0.36); await conversa(g, [[AGATHA, 'Elementar, bebitos. Foram os dois.']]);
    g.unlock({ id: 'viagem-agatha', title: 'Elementar, bebitos', place: 'Sala de embarque', note: 'A detetive da segurança descobriu que ninguém dormiu na véspera.', icon: '🔍' });
  }, [
    async () => { const g = w.game; agatha.tarefa = 'esperar'; await conversa(g, [[R, 'A senhora nunca se vira pra olhar pra trás?'], [AGATHA, 'Eu não preciso.']]); agatha.girarACabeca(); g.som('folhear'); await t.esperar(2.8); await conversa(g, [[A, '…'], [A, 'Faz de novo?']]); agatha.girarACabeca(); await t.esperar(2.8); await conversa(g, [[AGATHA, 'E tem um senhor de chapéu esquecendo o casaco no banco quatro.']]); },
    async () => { const g = w.game; agatha.tarefa = 'investigar'; await conversa(g, [[A, 'O que a senhora viu nas nossas malas?'], [AGATHA, 'Um gato zangado na frente da amarela. E um FRÁGIL na cinza, que não tem nada de frágil dentro.']]); agatha.tarefa = 'deduzir'; await conversa(g, [[R, 'Tem sim.'], [AGATHA, 'Tem. Mas está do lado de fora, segurando a alça.']]); },
    async () => { const g = w.game; agatha.tarefa = 'deduzir'; await conversa(g, [[R, 'Qual foi o caso mais difícil?'], [AGATHA, 'O do pinguim com sete geladeiras de isopor.'], [A, 'O que tinha dentro?']]); agatha.tarefa = 'espanto'; await conversa(g, [[AGATHA, 'Pinguins.']]); },
  ]);
  const falar = w.interact({ id: 'sala:agatha', x: AX - 0.75, z: AZ + 0.85, radius: 1.35, label: 'Falar com a Agatha', icon: '🔍', highlight: agatha.group, onInteract: async (g) => { await prosaDePerto(g, cam, comAAgatha, () => prosas(g)); } });
  w.onUpdate(() => { falar.enabled = l.passou(); });

  // ============================================================ a Dona Preguiça e o Tiquinho
  const PX = -17.9, PZ = l.vidraca + 1.05, PG = Math.PI - 0.12; const avo = dePosto<VisitanteDaPortaria>(w, 'preguica', PX, PZ, PG); w.blockCircle(PX, PZ, 0.3); sombra(PX, PZ, 0.95, 0.9);
  const tiquinho = dePosto<VisitanteDaPortaria>(w, 'tiquinho', PX + 0.62, l.vidraca + 0.165, Math.PI, 0.446);
  let pula = 3; w.onUpdate((dt) => { pula -= dt; if (pula < -1.6) pula = 5 + ((PX * pula) % 3); tiquinho.empolgado = pula < 0; });
  const comAAvo: Prosa = { bicho: avo, x: PX, z: PZ, rosto: 0.62, giro: PG, frente: -Math.PI / 2 + 0.18, longe: 1.0, lado: 1, recuo: 3.1 };
  const vista = async (): Promise<void> => { l.olharFora(true); await cam.ir({ de: new THREE.Vector3(PX + 0.35, 1.35, PZ + 2.2), para: new THREE.Vector3(PX + 1.3, 0.9, l.vidraca - 3), fov: 52 }, 1.4); };
  const prosasDela = emRoda('viagem:conheceu-a-preguica', async () => {
    const g = w.game; await conversa(g, [[PREGUICA, 'Ah, meu bem… no meu tempo… o avião era…'], [R, '…'], [R, 'Era?'], [PREGUICA, 'Hã? Ah. Prateado. Com cortininha.'], [A, 'A senhora viajava muito?'], [PREGUICA, 'A vida inteira. Eu fui a primeira aeromoça daqui.'], [A, 'A PRIMEIRA?'], [PREGUICA, 'Servia o café bem devagarinho. Chegava frio. Mas chegava.']]);
    await vista(); tiquinho.empolgado = true; await conversa(g, [[R, 'E o Tiquinho?'], [PREGUICA, 'Esse quer ser piloto. Não fala nada… mas olha as patinhas no vidro.'], [A, 'Ele está abraçando o avião.']]);
    g.unlock({ id: 'viagem-preguica', title: 'A primeira aeromoça', place: 'Sala de embarque', note: 'Ela hoje só vem ver os aviões subirem, com o Tiquinho grudado no vidro.', icon: '🦥' });
  }, [
    async () => { const g = w.game; await conversa(g, [[A, 'A senhora vai viajar hoje?'], [PREGUICA, 'Eu não, meu bem. Eu vim acenar.'], [PREGUICA, 'Quem está lá em cima gosta… de saber que tem alguém embaixo.'], [R, 'Acena pra gente?'], [PREGUICA, 'Já comecei. Até vocês subirem… dá tempo.']]); },
    async () => { const g = w.game; await vista(); await conversa(g, [[A, 'Tiquinho, qual é o seu preferido?'], ['Tiquinho', '…!'], [R, 'O do coração no rabo. Bom gosto.'], [PREGUICA, 'Ele guardou o nariz… no vidro. Todo dia tem um novo.']]); },
    async () => { const g = w.game; await conversa(g, [[PREGUICA, 'O segredo da turbulência… é…'], [A, '…'], [A, 'Ela dormiu?'], [R, 'Acho que esse é o segredo.']]); },
  ]);
  w.interact({ id: 'sala:preguica', x: PX - 0.2, z: PZ + 0.95, radius: 1.2, label: 'Falar com a Dona Preguiça', icon: '🦥', priority: 1, highlight: avo.group, onInteract: async (g) => { await prosaDePerto(g, cam, comAAvo, () => prosasDela(g)); l.olharFora(false); } });
  return { agatha, tiquinho };
}
