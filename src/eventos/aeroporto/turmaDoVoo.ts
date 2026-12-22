import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { Amalia } from '../../entities/bichos/aeroporto/Amalia';
import type { Clotilde } from '../../entities/bichos/aeroporto/Clotilde';
import type { Ramon } from '../../entities/bichos/aeroporto/Ramon';
import type { Themba } from '../../entities/bichos/aeroporto/Themba';
import type { VisitanteDaPortaria } from '../../entities/bichos/VisitanteDaPortaria';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir } from '../../world/fundir';
import { CABINE as C } from '../../world/aeroporto/cabineDoAviao';
import { CabineDoRamon, LOCUCAO } from '../../world/aeroporto/cabineDoRamon';
import { COCKPIT as K } from '../../world/aeroporto/cockpit';
import type { ForaDoAviao } from '../../world/aeroporto/foraDoAviao';
import { por } from '../../world/moveisDaBoutique';
import { VOANDO } from '../ViagemDosBebitos';
import type { CameraDePerto, Relogio } from './ajudantes';
import { A, AMALIA, BENTO, BETO, CLOTILDE, conversa, emRoda, prosaDePerto, R, RAMON, THEMBA, type Prosa } from './prosa';
import { radioDoAeroporto } from './radioDoRamon';
import { dePosto } from './turmaDoSaguao';

/**
 * ================================ QUEM LEVA OS DOIS ATÉ O CÉU
 *
 * O Ramón no alto-falante da sala, a Amália na porta do avião, e, lá dentro, o Comandante Themba e a Clotilde: um
 * avestruz e uma galinha, as duas aves que não voam. Foi a dupla de pilotos que o Renan pediu; a história deles (a foto
 * do painel e a promessa) e todas as falas são provisórias (minhas).
 */
export const CONHECEU_O_RAMON = 'viagem:conheceu-o-ramon', CONHECEU_A_AMALIA = 'viagem:conheceu-a-amalia', CONHECEU_OS_PILOTOS = 'viagem:conheceu-os-pilotos', SOUBE_DA_PROMESSA = 'viagem:soube-da-promessa', JA_VOOU = 'viagem:ja-voou', VIU_O_OVO = 'viagem:viu-o-ovo';
const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

// ============================================================================================ o Ramón
export function montarORamon(w: WorldBuilder, t: Relogio, cam: CameraDePerto, x: number, z: number, sombra: (x: number, z: number, lx: number, lz: number, giro?: number) => void): { ramon: Ramon; cabine: CabineDoRamon } {
  const cabine = new CabineDoRamon(); w.add(fundir(w.place(cabine.group, x, 0, z))); w.onUpdate((dt) => cabine.update(dt)); w.blockBox(x, z - 0.1, LOCUCAO.meiaX + 0.04, 0.86); sombra(x, z, 3.3, 2.5);
  const RZ = z + LOCUCAO.tras, ramon = dePosto<Ramon>(w, 'ramon', x, RZ, 0, LOCUCAO.alto);
  const com: Prosa = { bicho: ramon, x, z: RZ, rosto: 1.24, giro: 0, frente: 0.1, longe: 1.75, lado: 1, dupla: [[x - 0.5, z + 1.55], [x + 0.55, z + 1.6]], tomada: { de: [x + 2.35, 1.95, z + 3.35], para: [x + 0.02, 1.08, z + 0.35], fov: 46 } };
  const primeira = async (): Promise<void> => {
    const g = w.game; cabine.noAr = true; ramon.tarefa = 'narrar'; await conversa(g, [[RAMON, '¡Atención! Eles entram. De mãos dadas. Ninguém pediu para eles pararem… e eles PARARAM.'], [A, 'É com a gente?'], [RAMON, 'Ele pergunta se é com ele! ¡Qué momento!']]);
    ramon.tarefa = 'galantear'; await conversa(g, [[RAMON, 'Ramón. A voz deste aeroporto. O coração, também.'], [R, 'Você narra os voos como se fosse novela?'], [RAMON, 'Como SE FOSSE?']]);
    ramon.tarefa = 'desmaiar'; await t.esperar(1.0); await conversa(g, [[RAMON, 'O voo 67 está atrasado, senhor. Vinte minutos. Há uma mulher no portão com flores na mão. Isso não é um aviso. Isso é o capítulo final.'], [A, 'Meu Deus. E ela consegue?'], [RAMON, 'Não percam a próxima chamada.'], [A, 'NÃO!']]);
    ramon.tarefa = 'cochichar'; await conversa(g, [[RAMON, 'Entre nós… as flores são pra mãe dela. Mas ninguém fica no portão por um capítulo de mãe.'], [R, 'Eu ficaria.'], [RAMON, '…Vou reescrever.']]); cabine.noAr = false;
    g.unlock({ id: 'viagem-ramon', title: '¡Atención!', place: 'Sala de embarque', note: 'O Ramón narra os voos como novela. O 67 está no capítulo final há uma semana.', icon: '🦜' });
  };
  const outras = emRoda(CONHECEU_O_RAMON, primeira, [
    async () => { const g = w.game; ramon.tarefa = 'apontar'; await conversa(g, [[RAMON, 'Vocês sabem quem é o vilão desta história?'], [R, 'O atraso?'], [RAMON, 'A ESCALA.'], [A, 'Eu sempre desconfiei da escala.']]); },
    async () => { const g = w.game; ramon.tarefa = 'cochichar'; await conversa(g, [[RAMON, 'A Dona Filó me manda um café por dia. Sem bilhete. Sem nada.'], [A, 'Ela é gentil.'], [RAMON, 'Ela é gentil COM ESPUMINHA.'], [R, 'Isso é amor.'], [RAMON, 'Isso é o capítulo 212.']]); },
    async () => { const g = w.game; ramon.tarefa = 'tocar'; cabine.tocando = true; g.som('avisoDoAeroporto'); await t.esperar(1.6); cabine.tocando = false; ramon.tarefa = 'galantear'; await conversa(g, [[A, 'É VOCÊ que faz o bim-bom?!'], [RAMON, 'Doze anos de conservatório.'], [R, 'São três notas.'], [RAMON, 'As três com sentimento.']]); },
  ]);
  const microfone = async (g: GameAPI): Promise<void> => {
    const q = await g.ask('O microfone está ligado. O que dizer pro aeroporto inteiro?', ['Declarar amor', 'Agradecer a turma', 'Imitar o Ramón']); cabine.noAr = cabine.tocando = true; ramon.tarefa = 'tocar'; g.som('avisoDoAeroporto'); await t.esperar(1.5); cabine.tocando = false; ramon.tarefa = 'esperar';
    if (q === 0) { await conversa(g, [[R, 'Atenção, passageiro Ari, do voo A+R 1212.'], [A, 'Que é isso.'], [R, 'O senhor esqueceu uma coisa comigo.'], [A, 'O quê?'], [R, 'Você.'], [A, 'RENAN. O aeroporto inteiro ouviu.']]); ramon.tarefa = 'desmaiar'; g.soltarCoracoes(6); g.som('beijo'); await conversa(g, [[RAMON, 'Doze anos… Doze anos esperando ESSA cena.']]); g.unlock({ id: 'viagem-microfone', title: 'Passageiro Ari', place: 'Sala de embarque', note: 'Declaração no alto-falante. O saguão ouviu, a pista ouviu, o Ramón desmaiou.', icon: '🎙️' }); }
    else if (q === 1) { await conversa(g, [[A, 'Oi, aeroporto! Tião, você pega mala como ninguém. Dona Filó, o café estava lindo. Agatha…'], [R, 'Agatha, ela já sabe.'], [A, 'É. Ela já sabe.']]); ramon.tarefa = 'cochichar'; await conversa(g, [[RAMON, 'O tatu virou bola. Dá pra ouvir ele rolando daqui.']]); }
    else { await conversa(g, [[A, '¡ATENCIÓN! O meu namorado foi comprar uma água… e VOLTOU COM DUAS.'], [R, 'Uma era pra você.'], [A, 'UMA. ERA. PRA. MIM.']]); ramon.tarefa = 'galantear'; await conversa(g, [[RAMON, 'Pausa perfeita. Quem te ensinou?'], [A, 'Minha tia. Contando fofoca.']]); }
    cabine.noAr = false;
  };
  w.interact({
    id: 'sala:ramon', x, z: z + 1.65, radius: 1.35, label: 'Falar com o Ramón', icon: '🦜', highlight: ramon.group, priority: 1,
    onInteract: async (g) => {
      const conhece = g.flag(CONHECEU_O_RAMON); const i = conhece ? await g.ask('O Ramón ajeita o bigode.', ['Prosear', 'Pegar o microfone', 'Deixar ele trabalhar']) : 0; if (i === 2) return;
      await prosaDePerto(g, cam, com, () => i === 1 ? microfone(g) : outras(g)); ramon.tarefa = 'esperar'; cabine.noAr = cabine.tocando = false;
    },
  });
  radioDoAeroporto(w, 'sala', { ramon, cabine }); return { ramon, cabine };
}

// ============================================================================================ a Amália, na porta
export function montarAAmaliaNaPorta(w: WorldBuilder, t: Relogio, cam: CameraDePerto, x: number, z: number): { amalia: Amalia; receber(g: GameAPI): Promise<void> } {
  const giro = Math.PI / 2 - 0.25, amalia = dePosto<Amalia>(w, 'amalia', x, z, giro); w.blockCircle(x, z, 0.26); let u = 0; w.onUpdate((dt) => { if (amalia.conversando) return; u += dt; amalia.tarefa = u % 9 < 2.4 ? 'acenar' : 'esperar'; });
  const com: Prosa = { bicho: amalia, x, z, rosto: 1.25, giro, frente: Math.PI / 2 - 0.15, longe: 1.2, lado: -1, recuo: 2.9 };
  const prosas = emRoda(CONHECEU_A_AMALIA, async () => {
    const g = w.game; amalia.tarefa = 'acenar'; await conversa(g, [[AMALIA, 'Ora, os meus bebitos! Que crescidos que eles estão!'], [R, 'A gente se conhece?'], [AMALIA, 'Agora já. Amália, a vossa comissária. Eu entrego bebés há trinta anos; nunca perdi nenhum.'], [A, 'A gente tem quase trinta.'], [AMALIA, 'Pois. São dos grandinhos.']]);
    amalia.tarefa = 'cochichar'; await conversa(g, [[AMALIA, 'Comeram bem? Levam casaquinho? Já foram à casa de banho?'], [A, 'Eu tomei banho em casa.'], [AMALIA, '…'], [R, 'Banheiro, Ari. É banheiro.'], [A, 'AH. Também já.']]);
    amalia.tarefa = 'emocionada'; await conversa(g, [[AMALIA, 'Foi a Dona Preguiça que me ensinou tudo. A primeira de todas. "Devagarinho, Amália. Ninguém chora se for devagarinho."'], [R, 'Ela está lá na vidraça, acenando.'], [AMALIA, 'Eu sei, filho. Todos os dias eu lhe aceno de volta.']]);
    g.unlock({ id: 'viagem-amalia', title: 'Dos grandinhos', place: 'O corredor do avião', note: 'A cegonha que leva os passageiros como quem leva bebés.', icon: '🍼' });
  }, [
    async () => { const g = w.game; amalia.tarefa = 'cinto'; await conversa(g, [[AMALIA, 'Portem-se bem, dêem as mãos, e nada de debruçar.'], [A, 'Nem um pouquinho?'], [AMALIA, 'Um pouquinho pode. Mas eu seguro na camisola.'], [R, 'Camisola é camiseta.'], [A, 'Eu estava imaginando outra coisa.']]); },
    async () => { const g = w.game; amalia.tarefa = 'apontar'; await conversa(g, [[A, 'É verdade que a senhora traz os bebês no bico?'], [AMALIA, 'Isso era antigamente. Hoje vai tudo com cartão de embarque.']]); },
  ]);
  const receber = async (g: GameAPI): Promise<void> => { await prosaDePerto(g, cam, com, () => prosas(g)); void t; amalia.tarefa = 'esperar'; };
  w.interact({ id: 'corredor:amalia', x: x + 0.95, z: z - 0.1, radius: 1.0, label: 'Falar com a Amália', icon: '🍼', highlight: amalia.group, onInteract: receber });
  return { amalia, receber };
}

// ============================================================================================ dentro do avião
export interface TurmaDoVoo { amalia: Amalia; themba: Themba; clotilde: Clotilde; bento: VisitanteDaPortaria; beto: VisitanteDaPortaria; noAr(): boolean; pousar: { fazer: (g: GameAPI) => Promise<void> }; pedir: { depois: (() => void) | null } }

/** onde a Amália fica: na porta (no chão) e na copa do fundo (voando) */
const NA_PORTA = { x: 7.48, z: -1.42, giro: 0.85 }, NA_COPA = { x: -4.7, z: 0.95, giro: 0.9 };

export function montarTurmaDoVoo(w: WorldBuilder, t: Relogio, cam: CameraDePerto, fora: ForaDoAviao): TurmaDoVoo {
  const noAr = (): boolean => w.game.flag(VOANDO);
  const p = K.poltrona, L = Math.PI / 2;
  // sentados: o quadril no assento
  const themba = dePosto<Themba>(w, 'themba', p.x - 0.06, -p.z, L, p.assento + 0.05 - 0.62), clotilde = dePosto<Clotilde>(w, 'clotilde', p.x - 0.02, p.z, L, p.assento + K.listas + 0.02 - 0.12); themba.sentado = clotilde.sentado = true; themba.tarefa = clotilde.tarefa = 'pilotar';
  const onde = noAr() ? NA_COPA : NA_PORTA, amalia = dePosto<Amalia>(w, 'amalia', onde.x, onde.z, onde.giro); w.blockCircle(onde.x, onde.z, 0.28); if (noAr()) amalia.tarefa = 'bandeja';
  let vez = 0; w.onUpdate((dt) => {
    const calmo = !w.game.emCameraDeCena(); vez += dt;
    if (calmo && !themba.conversando) themba.tarefa = 'pilotar'; if (calmo && !clotilde.conversando) clotilde.tarefa = vez % 14 < 9 ? 'pilotar' : 'lista'; if (calmo && !amalia.conversando) amalia.tarefa = noAr() ? 'bandeja' : vez % 10 < 2.6 ? 'acenar' : 'esperar';
  });
  // ---- o Bento e o Beto na fileira 13, de cinto
  const F = C.fileiras[3], gemeo = (id: 'bento' | 'beto', z: number): VisitanteDaPortaria => { const b = dePosto<VisitanteDaPortaria>(w, id, F + 0.02, z, L); b.sentado = true; const q = b.group.getObjectByName('perna-0')?.position.y ?? 0.2; b.group.position.y = C.assento + 0.05 - q; return b; };
  const bento = gemeo('bento', -C.lugares[0]), beto = gemeo('beto', -C.lugares[1]);
  const frase = { x: F, z: -C.lugares[0] }; const comOsGemeos: Prosa = { bicho: bento, x: frase.x, z: frase.z, rosto: 1.05, giro: L, frente: 0, lado: 1, dupla: [[F + 0.55, 0.05], [F - 0.4, 0.1]], tomada: { de: [F + 2.05, 2.15, 1.3], para: [F + 0.0, 0.98, -0.95], fov: 50 } };
  const gemeos = emRoda('viagem:gemeos-a-bordo', async () => {
    const g = w.game; await conversa(g, [[BENTO, 'Vocês estão na fileira doze. A gente, na treze.'], [R, 'Você conseguiu dormir com essa informação?'], [BENTO, 'Eu pedi pra trocar. A moça disse que treze é o número preferido do comandante.'], [BETO, 'E a mala não fechou o bagageiro.'], [BENTO, 'Ela está FORA do bagageiro, Beto.'], [BETO, 'Tá com vista.']]);
  }, [
    async () => { const g = w.game; await conversa(g, noAr() ? [[BENTO, 'Altitude de cruzeiro às dez e onze. Estava previsto dez e doze.'], [A, 'E agora?'], [BENTO, 'Agora eu tenho um minuto livre. Não sei o que fazer.'], [BETO, 'Olha a nuvem, Bento.'], [BENTO, '…'], [BENTO, 'É boa.']] : [[BETO, 'Eu trouxe a boia no colo.'], [A, 'Cheia?'], [BETO, 'Murcha ela fica triste.']]); },
    async () => { const g = w.game; await conversa(g, [[BENTO, 'Li o cartão de segurança quatro vezes.'], [R, 'E?'], [BENTO, 'Manda ler abraçado. Eu li abraçado na pasta.']]); },
  ]);
  w.interact({ id: 'aviao:gemeos', x: F, z: -0.2, radius: 0.72, label: 'Falar com o Bento e o Beto', icon: '🐷', highlight: bento.group, onInteract: async (g) => { beto.encarar(F + 0.6, 0.4); await prosaDePerto(g, cam, comOsGemeos, () => gemeos(g)); bento.encarar(F + 5, frase.z); beto.encarar(F + 5, -C.lugares[1]); } });

  // ============================================================ os pilotos
  const juntos = async (g: GameAPI, corpo: () => Promise<void>): Promise<void> => {
    g.lockPlayer(true); g.releasePlayer(8.2, -0.32, L); g.releaseCompanion(8.12, 0.36, L); g.lockPlayer(true); g.holdCompanion(12, 0.3); themba.conversando = clotilde.conversando = true;
    try { await cam.ir({ de: v3(11.55, 1.95, 1.55), para: v3(8.95, 1.16, -0.05), fov: 50 }); await corpo(); } finally { themba.conversando = clotilde.conversando = false; themba.tarefa = clotilde.tarefa = 'pilotar'; await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); }
  };
  const nele = (fov = 38): Promise<void> => cam.ir({ de: v3(11.0, 1.72, 0.3), para: v3(9.25, 1.34, -0.8), fov }, 0.8), nela = (fov = 34): Promise<void> => cam.ir({ de: v3(11.0, 1.66, 0.05), para: v3(9.25, 1.2, 0.82), fov }, 0.8), nosQuatro = (s = 0.8): Promise<void> => cam.ir({ de: v3(11.55, 1.95, 1.55), para: v3(8.95, 1.16, -0.05), fov: 50 }, s), naFoto = (): Promise<void> => cam.ir({ de: v3(9.18, 1.5, 0.12), para: v3(K.foto.x, K.foto.y + 0.06, 0), fov: 34 }, 1.1);
  const apresentar = async (g: GameAPI): Promise<void> => {
    await conversa(g, [[CLOTILDE, 'Item quarenta e um: visita. Dois. Sem sapato sujo.']]); await nele(); themba.tarefa = 'orgulho'; await conversa(g, [[THEMBA, 'Bem-vindos à minha cabine. Comandante Themba. Vinte e seis anos de céu… no coração.'], [A, 'Vinte e seis anos voando?'], [THEMBA, 'No coração.']]);
    await nela(); clotilde.tarefa = 'lista'; await conversa(g, [[CLOTILDE, 'É o primeiro voo da gente.'], [R, 'O primeiro… do dia?'], [CLOTILDE, 'O primeiro.']]); await nosQuatro(); await conversa(g, [[A, '…'], [R, '…'], [A, 'Que honra!'], [R, 'Era isso que eu ia dizer. Quase isso.']]);
    clotilde.tarefa = 'apontar'; await conversa(g, [[CLOTILDE, 'Fiquem tranquilos. Eu tenho lista pra tudo. Tenho até lista das listas.']]); g.setFlag(CONHECEU_OS_PILOTOS);
  };
  const promessa = async (g: GameAPI): Promise<void> => {
    await conversa(g, [[A, 'Que foto é essa no painel?']]); await naFoto(); await t.esperar(0.5); await conversa(g, [[THEMBA, 'Eu tinha seis anos. O avião passou, e eu disse: um dia eu vou lá.']]); await nele(); themba.tarefa = 'chorar';
    await conversa(g, [[THEMBA, 'Todo mundo riu. "Avestruz não voa, Themba."']]); await nela(); clotilde.tarefa = 'esperar'; await conversa(g, [[CLOTILDE, 'Eu não ri.'], [CLOTILDE, 'De mim eles também riam. Galinha voa até o poleiro, e olhe lá.']]); clotilde.tarefa = 'lista'; await conversa(g, [[CLOTILDE, 'Aí eu fiz a primeira lista da minha vida. Só tinha dois itens.']]);
    await naFoto(); await conversa(g, [[R, '"Um: voar. Dois: juntos."']]); await nosQuatro(1.0); themba.tarefa = 'orgulho'; clotilde.tarefa = 'comovida'; await conversa(g, [[THEMBA, 'Ela guardou o papel. Trinta anos.'], [CLOTILDE, 'Tá na pasta. Letra P, de pendente.'], [A, 'Hoje a senhora risca.'], [CLOTILDE, '…Hoje eu risco.']]);
    g.setFlag(SOUBE_DA_PROMESSA); g.unlock({ id: 'viagem-pilotos', title: 'Voar. Juntos.', place: 'A cabine dos pilotos', note: 'Um avestruz, uma galinha e uma lista de dois itens guardada há trinta anos.', icon: '🐣' });
  };
  const noChao = emRoda('viagem:painel', async () => {
    const g = w.game; await nele(); themba.tarefa = 'discursar'; await conversa(g, [[THEMBA, 'O céu, meus amigos, não é um lugar. O céu é uma PERGUNTA. E as asas são—']]); await nela(); clotilde.tarefa = 'bronca'; g.som('cacarejo'); await conversa(g, [[CLOTILDE, 'Sonha depois, comandante. Cinto.'], [THEMBA, 'Sim, senhora.']]); await nosQuatro();
  }, [
    async () => { const g = w.game; await nele(); await conversa(g, [[A, 'O senhor está nervoso?'], [THEMBA, 'EU? Eu sou uma ave de rapina.']]); clotilde.tarefa = 'esperar'; await nosQuatro(); await conversa(g, [[CLOTILDE, 'O senhor é um avestruz, comandante.']]); themba.tarefa = 'enfiar'; g.som('ploc'); await t.esperar(1.2); await conversa(g, [[R, 'Ele enfiou a cabeça embaixo do painel.'], [CLOTILDE, 'Item doze. Ele sai sozinho.']]); },
    async () => { const g = w.game; await nela(); clotilde.tarefa = 'lista'; await conversa(g, [[CLOTILDE, 'Portas: fechadas. Cintos: abraçados. Comandante: calmo, com interrogação.'], [R, 'A senhora está sentada em cima de quê?'], [CLOTILDE, 'Três listas telefônicas. Anhembi, Bofete e Botucatu.'], [A, 'E a de Botucatu ajuda?'], [CLOTILDE, 'É a que mais ajuda.']]); },
  ]);
  // o ovo, no colo da Clotilde: aparece na turbulência
  const ovo = new THREE.Group(); ovo.name = 'ovo-da-clotilde'; por(ovo, new THREE.LatheGeometry(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI; return new THREE.Vector2(Math.sin(a) * 0.075 * (1 - 0.14 * Math.cos(Math.PI - a)), -Math.cos(a) * 0.1); }), 24), 0xfff1dc); ovo.position.set(p.x + 0.17, p.assento + K.listas + 0.12, p.z - 0.2); ovo.rotation.z = 0.35; w.add(ovo); ovo.visible = w.game.flag(VIU_O_OVO);
  const turbulencia = async (g: GameAPI): Promise<void> => {
    await nele(); themba.tarefa = 'discursar'; await conversa(g, [[THEMBA, 'Olhem isso. Nuvens. Por CIMA. Eu passei a vida inteira olhando a parte de baixo delas.'], [A, 'A parte de cima é mais bonita.'], [THEMBA, 'A parte de cima é igual. É que agora eu sei.']]);
    await nosQuatro(0.9); g.som('plimDoCinto'); clotilde.tarefa = 'espanto'; themba.tarefa = 'pilotar'; const y0 = fora.altura; g.som('turbina'); await cam.tremer(1.9, 1, (q) => { fora.altura = y0 + q * 0.5; }); themba.tarefa = 'enfiar';
    await conversa(g, [[CLOTILDE, 'Turbulência! Item cinquenta e—']]); g.som('cacarejo'); await cam.tremer(1.7, 1.5, (q) => { fora.altura = y0 + q * 0.8; }); fora.altura = y0; g.som('ovo'); ovo.visible = true; g.setFlag(VIU_O_OVO); await t.esperar(0.7);
    clotilde.tarefa = 'disfarcar'; await cam.ir({ de: v3(10.55, 1.72, -0.1), para: v3(p.x + 0.1, 1.02, p.z - 0.06), fov: 36 }, 0.7); await conversa(g, [[R, '…'], [A, 'Clotilde. Isso é um ovo?'], [CLOTILDE, 'Que ovo?']]); await nosQuatro(); clotilde.tarefa = 'lista'; await conversa(g, [[CLOTILDE, 'Item cinquenta e oito: ovo. Eventual.'], [THEMBA, 'Já passou?'], [CLOTILDE, 'Já passou, comandante. Pode tirar a cabeça.']]); themba.tarefa = 'orgulho';
    await conversa(g, [[THEMBA, 'Eu estava conferindo os fios.'], [R, 'Claro.']]); g.unlock({ id: 'viagem-ovo', title: 'Item 58', place: 'Nas nuvens', note: 'Turbulência leve, com ovo.', icon: '🥚' });
  };
  const voando = emRoda(VIU_O_OVO, () => turbulencia(w.game), [
    async () => { const g = w.game; await nela(); clotilde.tarefa = 'comovida'; await conversa(g, [[A, 'A senhora riscou?'], [CLOTILDE, 'O um eu risquei na subida.'], [R, 'E o dois?'], [CLOTILDE, 'O dois eu não vou riscar, não. O dois eu quero deixar aberto.']]); await nosQuatro(); },
    async () => { const g = w.game; await nele(); themba.tarefa = 'voar'; await conversa(g, [[THEMBA, 'Olhem. SEM as mãos.']]); clotilde.tarefa = 'bronca'; g.som('cacarejo'); await nosQuatro(); await conversa(g, [[CLOTILDE, 'COM as mãos, comandante.'], [THEMBA, 'Com as mãos.']]); },
    async () => { const g = w.game; await nela(); clotilde.tarefa = 'apontar'; await conversa(g, [[R, 'E o ovo?'], [CLOTILDE, 'Vai no assento extra. Já fiz o cartão de embarque.'], [A, 'Janela?'], [CLOTILDE, 'Uai. Claro que janela.']]); await nosQuatro(); },
  ]);
  const pousar: TurmaDoVoo['pousar'] = { fazer: async () => {} };
  w.interact({
    id: 'aviao:pilotos', x: 8.05, z: 0, radius: 0.85, label: 'Falar com os pilotos', icon: '👩‍✈️', highlight: themba.group, priority: 1,
    onInteract: async (g) => {
      if (noAr()) { const i = await g.ask('O Comandante Themba e a Clotilde estão pilotando.', ['Prosear', 'Pedir pra voltar (o destino ainda é surpresa)', 'Deixar eles pilotarem']); if (i === 2) return; if (i === 1) { await pousar.fazer(g); return; } await juntos(g, () => voando(g)); return; }
      if (!g.flag(CONHECEU_OS_PILOTOS)) { await juntos(g, () => apresentar(g)); return; }
      const i = g.flag(SOUBE_DA_PROMESSA) ? await g.ask('A cabine cheira a café e milho.', ['Prosear', 'Ver a foto de novo', 'Deixar eles trabalharem']) : 1; if (i === 2) return;
      await juntos(g, async () => { if (i === 0) await noChao(g); else if (g.flag(SOUBE_DA_PROMESSA)) { await naFoto(); await conversa(g, [[A, 'Olha o tamanhinho dela.'], [R, 'Olha o olho dele. É o mesmo.']]); await nosQuatro(); } else await promessa(g); });
    },
  });

  // ============================================================ a Amália
  const comEla: Prosa = noAr() ? { bicho: amalia, x: NA_COPA.x, z: NA_COPA.z, rosto: 1.25, giro: NA_COPA.giro, frente: L, longe: 1.15, lado: -1, dupla: [[-3.45, 0.28], [-2.7, 0.0]], tomada: { de: [-3.0, 1.85, 3.5], para: [-4.0, 1.02, 0.55], fov: 48 } } : { bicho: amalia, x: NA_PORTA.x, z: NA_PORTA.z, rosto: 1.25, giro: NA_PORTA.giro, frente: -L, longe: 1.1, lado: 1, dupla: [[6.45, -0.95], [5.8, -0.55]], tomada: { de: [7.0, 1.9, 1.85], para: [6.75, 1.05, -1.1], fov: 52 } };
  const pedir: TurmaDoVoo['pedir'] = { depois: null };
  const conversas = emRoda(noAr() ? 'viagem:rebucado' : 'viagem:amalia-a-bordo', async () => {
    const g = w.game;
    if (noAr()) {
      amalia.tarefa = 'bandeja'; await conversa(g, [[AMALIA, 'Rebuçado?'], [A, 'Re… o quê?'], [AMALIA, 'Rebuçado, filho. Para os ouvidos.'], [A, 'Põe no OUVIDO?!'], [R, 'É bala, Ari. Bala de chupar.'], [AMALIA, 'Isso. Que horror, "bala". Rebuçado.']]); g.som('pegar'); await conversa(g, [[A, 'Rebuçado. Rebuçado. Que palavra gostosa.'], [R, 'Combina com você.']]); amalia.tarefa = 'emocionada'; await conversa(g, [[AMALIA, 'Ai, que me fogem as lágrimas para dentro da bandeja.']]); g.soltarCoracoes(3);
      g.unlock({ id: 'viagem-rebucado', title: 'Rebuçado', place: 'Nas nuvens', note: 'Não é para pôr no ouvido.', icon: '🍬' });
    } else { amalia.tarefa = 'apontar'; await conversa(g, [[AMALIA, 'Fila doze, os dois do lado esquerdo. O menino à janela, o outro ao pé dele.'], [R, 'Ao pé dele?'], [AMALIA, 'Ao lado, filho. Ao pé é ao lado.'], [A, 'Eu quero ficar ao pé de você.'], [R, 'Pronto. Agora vai ser assim pra sempre.']]); }
  }, noAr() ? [
    async () => { const g = w.game; amalia.tarefa = 'bandeja'; await conversa(g, [[R, 'O que tem no carrinho?'], [AMALIA, 'Sumo, café, e pastéis de nata. Acabadinhos de aquecer.'], [A, 'Dois.'], [AMALIA, 'Um para cada um?'], [A, 'Dois pra mim. Ele escolhe os dele.']]); g.som('nhac'); await conversa(g, [[R, 'Quente! Quente! Vale a pena.']]); g.unlock({ id: 'viagem-nata', title: 'Quatro natas', place: 'Nas nuvens', note: 'Dois pra cada um. Ele jura que foi um.', icon: '🥮' }); },
    async () => { const g = w.game; amalia.tarefa = 'manta'; await conversa(g, [[AMALIA, 'Mantinha. E não me digam que não têm frio, que eu bem vejo.'], [A, 'A gente divide uma.'], [AMALIA, 'Eu trouxe só uma, filho.'], [R, 'De propósito?'], [AMALIA, 'Trinta anos disto.']]); },
    async () => { const g = w.game; amalia.tarefa = 'cochichar'; await conversa(g, [[AMALIA, 'O comandante já chorou?'], [R, 'Um pouquinho.'], [AMALIA, 'Ainda bem. Voa muito melhor depois.']]); },
  ] : [
    async () => { const g = w.game; amalia.tarefa = 'cinto'; await conversa(g, [[A, 'A senhora já mostrou isso quantas vezes?'], [AMALIA, 'Onze mil. E ainda há quem aperte o cinto do vizinho.'], [R, 'Ari.'], [A, 'Eu gosto do clique.']]); },
    async () => { const g = w.game; amalia.tarefa = 'saidas'; await conversa(g, [[AMALIA, 'Há saídas à frente, saídas atrás… e, em caso de saudades, o meu colo.'], [A, 'Isso está no cartão?'], [AMALIA, 'Página três.']]); },
  ]);
  const naAmalia = noAr() ? { x: -3.45, z: 0.15 } : { x: 6.75, z: -0.55 };
  w.interact({ id: 'aviao:amalia', x: naAmalia.x, z: naAmalia.z, radius: 0.85, label: noAr() ? 'Pedir alguma coisa à Amália' : 'Falar com a Amália', icon: '🍼', highlight: amalia.group, onInteract: async (g) => { await prosaDePerto(g, cam, comEla, () => conversas(g)); pedir.depois?.(); } });
  return { amalia, themba, clotilde, bento, beto, noAr, pousar, pedir };
}
