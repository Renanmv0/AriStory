import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { Filo } from '../../entities/bichos/aeroporto/Filo';
import type { Tiao } from '../../entities/bichos/aeroporto/Tiao';
import { travesseiroDePescoco } from '../../entities/bichos/aeroporto/trajesDeViagem';
import type { Bicho } from '../../entities/bichos/Bicho';
import { PALETTE as P } from '../../palette';
import { fundir } from '../../world/fundir';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { VisitanteDaPortaria } from '../../entities/bichos/VisitanteDaPortaria';
import { malinhaDoBento, malinhaDoBeto } from '../../world/aeroporto/malasDaTurma';
import { CHECKIN_FEITO, EMBARCADOS, MALAS_DESPACHADAS } from '../ViagemDosBebitos';
import type { CameraDePerto, Relogio } from './ajudantes';
import { ELENCO } from './elenco';
import { A, BENTO, BETO, COALA, conversa, emRoda, FILO, prosaDePerto, R, TIAO, type Prosa } from './prosa';

/**
 * ================================ QUEM TRABALHA E QUEM PASSA PELO SAGUÃO
 *
 * O Tião no despacho, a Dona Filó atrás do balcão do café, o coala vendendo travesseiro na frente da lojinha, e o Bento
 * e o Beto de turistas perto da porta (docs/VIAGEM-DOS-BEBITOS.md). As falas são provisórias (minhas).
 */
export interface TurmaDoSaguao {
  tiao: Tiao; filo: Filo;
  /** o elogio: ele tapa a cara, vira bolinha, sobe na esteira, some pela cortina e volta rolando do outro lado */
  elogiarOTiao(g: GameAPI): Promise<void>;
  /** a Filó faz o pedido (0 café, 1 pão de queijo, 2 arepa) */
  servir(g: GameAPI, qual: number, falas: () => Promise<void>): Promise<void>;
  prosearComAFilo(g: GameAPI): Promise<void>;
  coala: VisitanteDaPortaria;
  /** o Bento e o Beto, enquanto estão no saguão (depois de embarcarem, `null`) */
  gemeos: GemeosNoSaguao | null;
}
export interface GemeosNoSaguao {
  bento: VisitanteDaPortaria; beto: VisitanteDaPortaria;
  /** saem do posto (o corpo e a conversa) e voltam para ele */
  sair(): void; voltar(): void;
  /** o que a conversa com eles oferece antes do papo (a corrida) */
  convite: { rotulo: string; fazer: (g: GameAPI) => Promise<void> } | null;
}

/** um bicho de posto: a área é menor que um passo, e quem manda nele é a cena */
export function dePosto<T extends Bicho>(w: WorldBuilder, id: string, x: number, z: number, giro: number, y = 0): T {
  const b = ELENCO[id]({ minX: x - 0.05, maxX: x + 0.05, minZ: z - 0.05, maxZ: z + 0.05 }) as T; w.add(b.group); b.entrarEmServico();
  b.group.position.set(x, y, z); b.group.rotation.y = giro; b.encarar(x + Math.sin(giro) * 5, z + Math.cos(giro) * 5); w.onUpdate((dt) => b.update(dt)); return b;
}

export interface LugaresDoSaguao { despacho: { x: number; z: number; esteira: number; lona: number }; cafe: { x: number; z: number }; banca: { x: number; z: number } }

export function montarTurmaDoSaguao(w: WorldBuilder, t: Relogio, cam: CameraDePerto, l: LugaresDoSaguao, sombra: (x: number, z: number, lx: number, lz: number, giro?: number) => void): TurmaDoSaguao {
  // ============================================================ o Tião
  const DE = l.despacho, TX = DE.x - 1.42, TZ = DE.z + 0.35, TG = 0.75; const tiao = dePosto<Tiao>(w, 'tiao', TX, TZ, TG); w.blockCircle(TX, TZ, 0.3); sombra(TX, TZ, 0.9, 0.8);
  const comOTiao: Prosa = { bicho: tiao, x: TX, z: TZ, rosto: 0.95, giro: TG, frente: 0.1, longe: 1.2, lado: -1 };
  let elogios = 0;
  const elogiarOTiao = async (g: GameAPI): Promise<void> => {
    await conversa(g, elogios++ === 0 ? [[A, 'Tião, eu nunca vi ninguém tratar mala assim. Você é incrível.']] : [[R, 'Tião, você é o melhor cuidador de malas do mundo.']]);
    tiao.tarefa = 'vergonha'; await t.esperar(1.1); await conversa(g, [[TIAO, 'Que é isso… eu só… é o meu… ai, meu Deus.']]);
    tiao.virarBola(true); g.som('nhac'); await t.esperar(0.7); await conversa(g, [[R, 'Ele virou bolinha.'], [A, 'De VERGONHA!']]);
    // sobe na esteira num pulinho e vai embora com ela
    const p = tiao.group.position, a = p.clone(), topo = new THREE.Vector3(DE.esteira, DE.lona, DE.z + 0.55); tiao.group.rotation.y = Math.PI / 2;
    await t.durante(0.75, (k, dt) => { p.lerpVectors(a, topo, k); p.y = topo.y * k + Math.sin(k * Math.PI) * 0.34; tiao.rolar(dt * 1.4); }); g.som('quicar'); tiao.group.rotation.y = Math.PI;
    await t.durante(2.0, (k, dt) => { p.z = topo.z - k * 2.15; tiao.rolar(dt * 0.35); }); tiao.group.visible = false; g.som('porta');
    await conversa(g, [[R, 'Ele… se despachou?'], [A, 'TIÃO!']]); await t.esperar(0.5);
    // volta rolando do outro lado, a toda
    const de = new THREE.Vector3(TX - 4.2, 0, TZ + 0.75), b = new THREE.Vector3(TX, 0, TZ); tiao.group.visible = true; tiao.group.rotation.y = Math.PI / 2; g.som('folhear');
    await t.durante(1.7, (k, dt) => { const q = 1 - (1 - k) ** 2; p.lerpVectors(de, b, q); tiao.rolar(dt * 4.2 * 2 * (1 - k) / 1.7); }); g.som('quicar'); tiao.group.rotation.y = TG; tiao.virarBola(false); tiao.tarefa = 'orgulho'; await t.esperar(0.8);
    await conversa(g, [[TIAO, 'Dei a volta… no aeroporto… todinho.'], [A, 'E chegou inteiro!'], [TIAO, 'Mala boa… é mala… bem tratada.']]); tiao.tarefa = 'esperar';
    g.unlock({ id: 'viagem-tiao', title: 'O tatu que se despachou', place: 'Aeroporto', note: 'Um elogio, uma bolinha e a esteira levou.', icon: '🧳' });
  };
  const falarComOTiao = emRoda('viagem:conheceu-o-tiao', async () => {
    const g = w.game; tiao.tarefa = 'acenar'; await conversa(g, [[TIAO, 'Pode encostar. Com jeitinho. Com jeitinho!']]); tiao.tarefa = 'orgulho';
    await conversa(g, [[TIAO, 'Eu sou o Tião. Quem cuida das malas aqui sou eu.']]);
    if (g.flag(MALAS_DESPACHADAS)) { await conversa(g, [[A, 'As nossas acabaram de ir. Elas estão bem?'], [TIAO, 'Estão ótimas. A amarela já fez amizade com uma sanfona.']]); } else { await conversa(g, [[R, 'São só duas.'], [TIAO, 'Só? Essa amarela aí veio emocionada desde a rua.'], [A, 'Ela é sensível.']]); tiao.tarefa = 'esperar'; await conversa(g, [[TIAO, g.flag(CHECKIN_FEITO) ? 'Pode trazer pra esteira. A gente se despede direito.' : 'Agora, sem etiqueta eu não embarco ninguém. Primeiro o totem amarelo, depois a despedida.']]); }
    tiao.tarefa = 'esperar'; await conversa(g, [[TIAO, 'Mala boa é mala bem tratada.']]);
  }, [
    async () => { await conversa(w.game, [[R, 'Já caiu alguma mala da sua esteira?'], [TIAO, 'Uma. Em 2009.'], [TIAO, 'Eu ainda ligo pra ela no Natal.']]); },
    async () => { await conversa(w.game, w.game.flag(MALAS_DESPACHADAS) ? [[A, 'E a mala do Renan?'], [TIAO, 'Dormiu. Roncou um pouquinho. Eu cobri com uma lona.'], [R, 'Puxou a mim.']] : [[A, 'Você conversa com todas?'], [TIAO, 'Com todas. As de rodinha falam mais.']]); },
  ]);
  w.interact({
    id: 'aeroporto:tiao', x: TX - 0.1, z: TZ + 1.25, radius: 1.05, label: 'Falar com o Tião', icon: '🧳', priority: 2, highlight: tiao.group,
    onInteract: async (g) => { await prosaDePerto(g, cam, comOTiao, async () => { const novo = !g.flag('viagem:conheceu-o-tiao'); if (novo) { await falarComOTiao(g); return; } const i = await g.ask('O que dizer pro Tião?', ['Perguntar das malas', 'Elogiar o trabalho dele', 'Tchau, Tião']); if (i === 0) await falarComOTiao(g); else if (i === 1) await elogiarOTiao(g); else { tiao.tarefa = 'acenar'; await conversa(g, [[TIAO, 'Vão com Deus. E com jeitinho.']]); tiao.tarefa = 'esperar'; } }); },
  });

  // ============================================================ a Dona Filó, em cima de um estrado atrás do balcão
  const FX = l.cafe.x + 0.92, FZ = l.cafe.z - 0.2; const filo = dePosto<Filo>(w, 'filo', FX, FZ, Math.PI / 2, 0.32); sombra(FX, FZ, 0.9, 1.1);
  // de longe ela coa, ajeita o balcão e olha o movimento
  let ronda = 0; w.onUpdate((dt) => { if (filo.conversando || w.game.emCameraDeCena()) return; ronda += dt; const c = ronda % 17; filo.tarefa = c < 7 ? 'coar' : c < 12 ? 'esperar' : 'maosNaCintura'; });
  const comAFilo: Prosa = { bicho: filo, x: FX, z: FZ, rosto: 1.58, giro: Math.PI / 2, frente: Math.PI / 2, lado: -1, vira: 1.9, dupla: [[l.cafe.x + 2.5, l.cafe.z + 0.5], [l.cafe.x + 3.3, l.cafe.z + 0.62]], tomada: { de: [l.cafe.x + 2.1, 2.1, l.cafe.z + 3.75], para: [l.cafe.x + 2.0, 1.12, l.cafe.z], fov: 46, emPe: [-0.12, 0] } };
  const prosas = emRoda('viagem:conheceu-a-filo', async () => {
    const g = w.game; filo.tarefa = 'acenar'; await conversa(g, [[FILO, 'Ô, gente! Chega mais. Cês tão com pressa?'], [R, 'O nosso voo é daqui a pouco.']]); filo.tarefa = 'maosNaCintura'; await conversa(g, [[FILO, 'Uai. Avião espera. Café esfria.'], [A, 'Gostei dela.']]);
    filo.tarefa = 'coar'; g.som('despejar'); await t.esperar(2.0); await conversa(g, [[FILO, 'Cês vão viajar juntinhos?'], [A, 'Juntinhos.']]);
    filo.tarefa = 'chorar'; await t.esperar(0.8); await conversa(g, [[FILO, 'Ai, eu não aguento despedida…'], [R, 'Mas ninguém está se despedindo, Dona Filó. A gente vai junto!'], [FILO, 'Eu tô me despedindo, uai. De vocês.'], [A, 'A gente volta pra contar tudo.']]);
    filo.tarefa = 'mandarBeijo'; g.som('beijo'); await conversa(g, [[FILO, 'Então eu guardo café.']]); g.unlock({ id: 'viagem-filo', title: 'Avião espera, café esfria', place: 'Aeroporto', note: 'A Dona Filó chorou na despedida de quem ela tinha acabado de conhecer.', icon: '☕' });
  }, [
    async () => { filo.tarefa = 'maosNaCintura'; await conversa(w.game, [[FILO, 'Ontem um casal se despediu bem aí onde cês tão. Eu chorei mais que eles.'], [A, 'E eles voltaram?']]); filo.tarefa = 'chorar'; await conversa(w.game, [[FILO, 'Voltaram hoje cedo. Chorei de novo.']]); },
    async () => { filo.tarefa = 'coar'; await conversa(w.game, [[FILO, 'Sabe quanto tempo leva um café bem coado?'], [R, 'Quanto?'], [FILO, 'O tempo de uma prosa boa.'], [A, 'Então capricha na demora.']]); },
    async () => { filo.tarefa = 'esperar'; await conversa(w.game, [[A, 'A senhora já andou de avião?'], [FILO, 'Eu não. Alguém tem que ficar com a chaleira.']]); },
  ]);
  const servir: TurmaDoSaguao['servir'] = async (g, qual, falas) => {
    await prosaDePerto(g, cam, comAFilo, async () => {
      if (qual === 0) { filo.tarefa = 'coar'; g.som('despejar'); await t.esperar(2.4); filo.tarefa = 'esperar'; await conversa(g, [[FILO, 'Sopra antes. Tá pelando.']]); } else { filo.tarefa = 'tirarDoForno'; await t.esperar(1.0); g.som('nhac'); await conversa(g, [[FILO, qual === 1 ? 'Esse acabou de sair. Escuta… tá até cantando.' : 'Arepa eu aprendi com uma ursa que passou por aqui. Chorei na partida dela também.']]); }
      filo.tarefa = 'maosNaCintura'; await falas();
    });
  };
  const prosearComAFilo = async (g: GameAPI): Promise<void> => { await prosaDePerto(g, cam, comAFilo, () => prosas(g)); };

  // ============================================================ o coala dos travesseiros
  const CX = l.banca.x + 1.5, CZ = l.banca.z + 2.5, CG = 1.15; const coala = dePosto<VisitanteDaPortaria>(w, 'coala', CX, CZ, CG); w.blockCircle(CX, CZ, 0.32); sombra(CX, CZ, 1.0, 1.0);
  const comOCoala: Prosa = { bicho: coala, x: CX, z: CZ, rosto: 0.66, giro: CG, frente: 1.15, lado: 1, recuo: 3.0 };
  const naNuca = [travesseiroDePescoco(P.sonecaMenta, 0.17, 0.075), travesseiroDePescoco(P.sonecaAmarelo, 0.17, 0.075)]; let vestidos = false; const v = new THREE.Vector3();
  for (const n of naNuca) { n.visible = false; w.add(fundir(n)); }
  w.onUpdate(() => { naNuca.forEach((n, i) => { n.visible = vestidos; if (!vestidos) return; const q = i ? 'parceiro' : 'jogador'; v.copy(w.game.cabecaDe(q)); n.position.set(v.x, v.y - 0.3, v.z); n.rotation.y = i ? w.game.companionFacing() : w.game.playerFacing(); }); });
  let provas = 0;
  w.interact({
    id: 'aeroporto:pescoco', x: CX + 1.1, z: CZ - 0.2, radius: 1.35, label: 'Ver os travesseiros de pescoço', icon: '😴', highlight: coala.group,
    onInteract: async (g) => {
      await prosaDePerto(g, cam, comOCoala, async () => {
        if (provas++ === 0) await conversa(g, [[A, 'Oi! Você está vendendo?'], [COALA, '…hã? Ah. Oi. Travesseiro de pescoço. Testado por mim.'], [R, 'Testado como?'], [COALA, 'Dormindo.']]); else await conversa(g, [[COALA, '…hã? Ah. Vocês de novo. Ou eu sonhei a outra vez.']]);
        if (await g.ask('Experimentar os travesseiros?', ['Experimentar', 'Deixar ele dormir']) !== 0) { await conversa(g, [[A, 'Shh. Ele está trabalhando.']]); return; }
        vestidos = true; g.som('ploc'); await t.esperar(0.7);
        await conversa(g, [[A, 'Eu nunca mais tiro isso.'], [R, 'Você dorme no meu ombro de qualquer jeito.'], [A, 'Então compra um pro seu ombro.'], [R, 'Tá bom. Quanto custa?'], [COALA, 'Zzz…'], [R, 'Ele dormiu.'], [A, 'No meio da venda!']]);
        vestidos = false; g.som('ploc'); await conversa(g, [[R, 'Devolve devagarinho.'], [A, 'É o melhor vendedor que eu já vi. Eu fiquei com sono.']]);
        g.unlock({ id: 'viagem-coala', title: 'Testado por ele', place: 'Aeroporto', note: 'O vendedor de travesseiros dormiu antes de dizer o preço.', icon: '😴' });
      });
    },
  });

  // ============================================================ o Bento e o Beto, turistas (até embarcarem: depois estão na fileira 13)
  let nosDois: GemeosNoSaguao | null = null;
  if (!w.game.flag(EMBARCADOS)) {
  const BX = 4.1, BZ = 8.7; const bento = dePosto<VisitanteDaPortaria>(w, 'bento', BX - 0.55, BZ, 0.5), beto = dePosto<VisitanteDaPortaria>(w, 'beto', BX + 0.55, BZ - 0.1, 0.2);
  w.blockBox(BX, BZ - 0.05, 0.85, 0.3); const corpos = w.colliders[w.colliders.length - 1]; w.add(fundir(w.place(malinhaDoBento(), BX - 1.12, 0, BZ - 0.12, 0.3))); w.add(fundir(w.place(malinhaDoBeto(), BX + 1.2, 0, BZ - 0.22, -0.35))); w.blockCircle(BX - 1.12, BZ - 0.12, 0.24); w.blockCircle(BX + 1.2, BZ - 0.2, 0.28);
  for (const x of [-1.12, -0.55, 0.55, 1.2]) sombra(BX + x, BZ - 0.1, 0.8, 0.75);
  const comOsGemeos: Prosa = { bicho: bento, x: BX - 0.55, z: BZ, rosto: 0.62, giro: 0.5, frente: -Math.PI / 2 + 0.12, longe: 1.35, lado: 1, dupla: [[BX - 1.85, BZ + 0.4], [BX - 2.62, BZ + 0.3]], tomada: { de: [BX - 1.0, 1.4, BZ + 3.75], para: [BX - 1.1, 0.62, BZ], fov: 48, emPe: [0.62, 0] } };
  const gemeos = emRoda('viagem:conheceu-os-gemeos', async () => {
    const g = w.game; await conversa(g, [[BENTO, 'Boa tarde. Vocês chegaram com quantas horas de antecedência?'], [R, 'Duas.'], [BENTO, 'Duas. Certo. Tudo nos conformes. Quase.'], [BETO, 'Relaxa. A gente chegou ontem.'], [A, 'ONTEM?'], [BENTO, 'É o recomendado.'], [BETO, 'Recomendado por ele.'], [R, 'E pra onde vocês vão?'], [BENTO, 'Praia. Está na planilha.'], [BETO, 'Ele fez uma planilha pra descansar.'], [BENTO, 'Das nove às nove e quinze: descanso livre.'], [A, 'Que delícia. E às nove e dezesseis?'], [BENTO, 'Conferir o descanso.']]);
    g.unlock({ id: 'viagem-gemeos', title: 'Planilha de descansar', place: 'Aeroporto', note: 'O Bento e o Beto foram pra praia. Um deles com cronograma.', icon: '🐷' });
  }, [
    async () => { const g = w.game; await conversa(g, [[A, 'Beto, a sua mala está aberta.'], [BETO, 'Não tá aberta. Tá respirando.'], [BENTO, 'Tem uma boia CHEIA amarrada nela.'], [BETO, 'Vai que o voo tem piscina.']]); },
    async () => { const g = w.game; await conversa(g, [[BENTO, 'Posso registrar? É a foto número 214.'], [R, 'Mas vocês nem viajaram!'], [BETO, 'Ele já tem foto até do estacionamento.']]); g.som('fotoFlash'); await t.esperar(1.3); await conversa(g, [[BENTO, 'Ficou ótima. Tudo nos conformes.'], [A, 'Eu pisquei.'], [BENTO, 'Foto número 215, então.']]); },
    async () => { const g = w.game; await conversa(g, [[BENTO, 'Conferi o portão onze vezes.'], [BETO, 'Doze. Uma foi dormindo.'], [R, 'E mudou?'], [BENTO, 'Nenhuma. Por isso que é bom conferir.']]); },
  ]);
  const papo = w.interact({
    id: 'aeroporto:gemeos', x: BX - 0.1, z: BZ + 1.05, radius: 1.35, label: 'Falar com o Bento e o Beto', icon: '🐷', highlight: bento.group,
    onInteract: async (g) => {
      const convite = nosDois?.convite ?? null; let correr = false; beto.encarar(BX - 1.6, BZ + 1.4);
      await prosaDePerto(g, cam, comOsGemeos, async () => {
        if (convite && g.flag('viagem:conheceu-os-gemeos')) { const q = await g.ask('Bento e Beto', [convite.rotulo, 'Conversar', 'Tchau, gente']); if (q === 2) return; if (q === 0) { correr = true; return; } }
        await gemeos(g);
      });
      beto.encarar(BX + 1.5, BZ + 5); if (correr) await convite!.fazer(g);
    },
  });
  const aoPosto = (b: VisitanteDaPortaria, x: number, z: number, giro: number): void => { w.root.attach(b.group); b.cena = null; b.sentado = false; b.entrarEmServico(); b.group.position.set(x, 0, z); b.group.rotation.set(0, giro, 0); b.group.scale.set(1, 1, 1); b.encarar(x + Math.sin(giro) * 5, z + Math.cos(giro) * 5); };
  nosDois = { bento, beto, convite: null,
    sair: () => { const i = w.colliders.indexOf(corpos); if (i >= 0) w.colliders.splice(i, 1); papo.enabled = false; for (const b of [bento, beto]) b.pararDeEncarar(); },
    voltar: () => { if (!w.colliders.includes(corpos)) w.colliders.push(corpos); papo.enabled = true; aoPosto(bento, BX - 0.55, BZ, 0.5); aoPosto(beto, BX + 0.55, BZ - 0.1, 0.2); } };
  }
  return { tiao, filo, elogiarOTiao, servir, prosearComAFilo, coala, gemeos: nosDois };
}
