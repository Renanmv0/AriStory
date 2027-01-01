import * as THREE from 'three';
import { POSE_NEUTRA, type PoseLivre } from '../../characters/poseLivre';
import type { GameAPI } from '../../core/types';
import type { Cogumelinhos } from '../../entities/bichos/avesso/Cogumelinhos';
import { Aquininho, DoutorNemesio } from '../../entities/bichos/avesso/DoutorNemesio';
import type { TarefaDoAquino } from '../../entities/bichos/chales/Aquino';
import { PILHA, type TanqueDoAquininho } from '../../world/avesso/escritorio';
import { GABINETE as G } from '../../world/chales/casaGrandePorDentro';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, conversa, suave, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { ASSINADO, CONHECEU_O_DOUTOR, procurando, voltou } from './fase';

/**
 * O QUE SE FAZ NO ESCRITÓRIO DO DOUTOR NEMÉSIO (`docs/O-AVESSO.md`, §7 e §8): a audiência com ele, que dá curiosidades FALSAS com a maior certeza;
 * o Aquininho, que dá as verdadeiras de urso e ninguém escuta; o cogumelo IMPORTANTE em cima dos papéis, que só sai dali para quem disser
 * que não quer; a maquete em que tem alguém; os retratos dos ursos.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele). As curiosidades do Aquininho são todas VERDADE.
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), emPe = (): boolean => innerWidth / innerHeight < 0.8;
const N = DoutorNemesio.voz.nome, Q = Aquininho.voz.nome, D = G.dono, M = G.mesa;
type Passo = readonly [string, string, TarefaDoAquino?];
/** as falsas, ditas com certeza */
const FALSAS: readonly string[] = ['Urso é um boato.', 'A água foi inventada em março.', 'Todo peixe tem um tio em Bauru.', 'A chuva é o céu devolvendo.', 'O mar só é salgado de segunda a sexta.', 'A lua é um peixe que não pagou o aluguel.', 'Quem pisca primeiro é mais velho.', 'O peixe-espada já foi faca. Estudou.'];
/** as verdadeiras, que ninguém anota */
const VERDADES: readonly string[] = ['O urso-polar tem a pele preta, por baixo do pelo.', 'O panda passa umas doze horas por dia comendo bambu.', 'O urso-de-óculos é o único urso da América do Sul.', 'O coala não é urso. É marsupial.', 'O filhote de panda nasce pesando uns cem gramas.', 'O urso-malaio é o menor urso que existe. E tem a maior língua.'];

export function noEscritorio(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio; doutor: DoutorNemesio; tanque: TanqueDoAquininho; turma: Cogumelinhos }): { update(dt: number): void } {
  const { cam, t, doutor, tanque, turma } = o, g0 = w.game, ele = tanque.ele, cog = turma.todos[0], ALTO = M.topo + 0.014 + PILHA.alto;
  const T = {
    sala: { de: V(4.7, 2.75, 4.1), para: V(0.95, 1.35, -1.6), fov: 46, fovEmPe: 66 },
    doutor: { de: V(0.35, 1.55, 0.1), para: V(1.2, 1.78, -2.78), fov: 50, fovEmPe: 58, fixa: true },
    get dupla(): Tomada { return emPe() ? { de: V(3.7, 1.9, -0.75), para: V(1.25, 1.0, 1.5), fov: 64, fixa: true } : { de: V(0.95, 2.0, -1.9), para: V(1.2, 1.0, 1.5), fov: 44, fixa: true }; },
    tanque: { de: V(2.0, 1.62, -0.55), para: V(2.15, 1.3, -1.72), fov: 32, fovEmPe: 42 },
    mesa: { de: V(-0.35, 1.72, -0.15), para: V(1.45, 1.5, -2.2), fov: 44, fovEmPe: 60 },
    cogumelo: { de: V(0.35, 1.55, -0.35), para: V(0.98, 1.33, -1.66), fov: 30, fovEmPe: 40 },
  } satisfies Record<string, Tomada>;

  // ---- o cogumelo importante: plantado em cima dos papéis, enquanto ninguém assinou
  const estaLa = (): boolean => procurando(g0) && !g0.flag(ASSINADO) && !voltou(g0, 'importante'); turma.assumir(cog); cog.noAlto = true; cog.y = ALTO; cog.giro = 0.3; if (!estaLa()) cog.modo = 'some';

  // ---- quem fala mexe a boca, e a câmera vai em quem fala
  let bocas = 0, ocupado = false; const diz = async (g: GameAPI, quem: string, texto: string, tarefa?: TarefaDoAquino): Promise<void> => {
    if (tarefa) doutor.tarefa = tarefa; const vez = ++bocas; doutor.falando = quem === N; ele.falando = quem === Q; if (quem === Q) ele.carimbando = false; void t.esperar(0.5 + texto.length * 0.045).then(() => { if (vez === bocas) doutor.falando = ele.falando = false; }); await g.say([texto], quem); doutor.falando = ele.falando = false; ele.carimbando = true;
  };
  const cena = async (g: GameAPI, falas: readonly Passo[]): Promise<void> => { let ultima = ''; for (const [q, x, tarefa] of falas) { const onde = q === N ? 'doutor' : q === Q ? 'tanque' : 'dupla'; if (onde !== ultima) { cam.cortar(T[onde]); ultima = onde; } await diz(g, q, x, tarefa); } };
  const curiosidade = async (g: GameAPI, i: number): Promise<void> => { cam.cortar(T.doutor); doutor.empolgado = true; g.som('gota'); void t.esperar(1.2).then(() => { doutor.empolgado = false; }); await diz(g, N, `Curiosidade: ${FALSAS[i % FALSAS.length][0].toLowerCase()}${FALSAS[i % FALSAS.length].slice(1)}`, 'serio'); doutor.empolgado = false; };
  const verdade = async (g: GameAPI, i: number): Promise<void> => { cam.cortar(T.tanque); await diz(g, Q, VERDADES[i % VERDADES.length]); };
  const entra = async (g: GameAPI): Promise<void> => { ocupado = true; g.lockPlayer(true); g.releasePlayer(0.72, 1.55, Math.PI - 0.1); g.releaseCompanion(1.72, 1.6, Math.PI + 0.1); g.lockPlayer(true); g.holdCompanion(D.x, D.z); doutor.soltarAsMaos(); await aoPosto(); doutor.encarar(D.x, 6); };
  const sai = async (g: GameAPI): Promise<void> => { doutor.tarefa = 'mesa'; await cam.voltar(); ocupado = false; g.freeCompanion(); g.lockPlayer(false); };
  /** ele volta para trás da mesa (se estava no meio do passeio, termina de chegar) */
  const aoPosto = async (): Promise<void> => { if (Math.hypot(doutor.x - D.x, doutor.z - D.z) > 0.12) await doutor.irPara(D.x, D.z, 0.9); };

  // ------------------------------------------------------------ a primeira audiência
  const conhecer = async (g: GameAPI): Promise<void> => {
    await entra(g); void cam.ir(T.sala, 1.5); await t.esperar(1.5);
    await cena(g, [[R, 'Ari.'], [A, 'Eu vi.'], [R, 'A cabeça dele é um aquário.'], [A, 'E o peixe é o Nemésio.']]);
    await cena(g, [[N, 'DOUTOR Nemésio.', 'mesa'], [N, 'Sentem. Não. Levantem. Já estão de pé? Ótimo. Eu mandei.', 'serio'], [N, 'Sou o dono disto tudo. Do rio até o outro rio.', 'animado'], [R, 'É o mesmo rio.'], [N, 'É o que ELE diz.', 'serio']]);
    await curiosidade(g, 0); await cena(g, [[A, 'Mas eu conheço um urso.'], [N, 'Impressão sua.', 'pensar']]); cam.cortar(T.tanque); g.som('carimboMolhado'); await t.esperar(0.9);
    await cena(g, [[Q, 'Protocolado. Próximo.'], [A, 'SEU AQUINO?!'], [Q, 'Aquininho. Secretário.'], [R, 'Ele cabe na minha mão.']]); await verdade(g, 0);
    await cena(g, [[N, 'Não existe urso, Aquininho.', 'serio'], [Q, 'Perfeitamente, doutor.'], [R, '…A gente não devia rir.'], [A, 'Eu não tô rindo. Eu tô segurando.']]);
    g.setFlag(CONHECEU_O_DOUTOR); g.unlock({ id: 'avesso-doutor', title: 'O doutor e o secretário', place: '???', note: 'Um peixe de terno que não acredita em urso. E um urso de dois palmos que não discute.', icon: '🎩' });
  };

  // ------------------------------------------------------------ o cogumelo: aqui se pede ao contrário
  let pediu = 0; const oCogumelo = async (g: GameAPI): Promise<void> => {
    cam.cortar(T.cogumelo); turma.gesto(cog, 'espia'); await t.esperar(0.9); await cena(g, pediu ? [[A, 'Doutor. O cogumelo.'], [N, 'O MEU cogumelo.', 'mesa']] : [[A, 'Doutor, e esse cogumelo em cima dos papéis?'], [N, 'É meu. Serve de peso.', 'mesa'], [N, 'É importantíssimo.', 'serio']]);
    for (;;) {
      cam.cortar(T.dupla); const q = await g.ask('O que a gente diz?', ['Doutor, a gente queria o cogumelo.', 'Doutor, a gente NÃO quer o cogumelo.', 'Agora não']);
      if (q === 2 || q < 0) { await cena(g, [[N, 'Melhor assim. Ou pior.', 'pensar']]); return; }
      if (q === 0) { pediu++; cam.cortar(T.doutor); doutor.tarefa = 'serio'; g.som('carimboMolhado'); await diz(g, N, 'Indeferido.'); cam.cortar(T.tanque); await t.esperar(0.3); await diz(g, Q, pediu > 1 ? 'Ao contrário, rapazes. Ao CONTRÁRIO.' : 'Com licença. Aqui, quem quer diz que não quer.'); continue; }
      break;
    }
    doutor.empolgado = true; void t.esperar(1.2).then(() => { doutor.empolgado = false; }); await cena(g, [[N, 'Não QUEREM?!', 'animado'], [N, 'Pois vão levar.', 'serio'], [N, 'Assine aqui.', 'chave'], [R, 'A gente não quer mesmo.'], [N, 'DUAS vias!', 'animado']]);
    // o carimbo, e o cogumelo se levanta, ofendido, e pula da mesa para a fila
    cam.cortar(T.mesa); g.som('carimboMolhado'); tanque.carimbou(); await t.esperar(0.5); cog.quer.pe = 1; cog.quer.olho = 1; await t.esperar(0.6); turma.gesto(cog, 'espia'); await t.esperar(1.0); g.setFlag(ASSINADO); const x0 = cog.x, z0 = cog.z, z1 = M.z + M.f / 2 + 0.55; g.som('molaDeCogumelo', 1); cog.quer.encara = 0;
    await t.durante(0.75, (k) => { cog.x = x0 + (1.2 - x0) * k; cog.z = z0 + (z1 - z0) * k; cog.y = ALTO * (1 - k * k) + Math.sin(k * Math.PI) * 0.4; }); cog.y = 0; g.som('cogumeloPlantou'); cog.noAlto = false;
    cam.cortar(T.dupla); await conversa(g, [[A, 'Ele veio.'], [R, 'A gente ganhou uma coisa dizendo que não queria.'], [A, 'Anota essa.']]); turma.correr(cog, G.porta.x, G.fundo - 0.3, 3.2, () => { cog.modo = 'some'; });
  };

  // ------------------------------------------------------------ a audiência de sempre
  const PROSA: ReadonlyArray<readonly Passo[]> = [[[R, 'Doutor, o que o senhor faz o dia inteiro?'], [N, 'Mando.', 'serio'], [A, 'Em quem?'], [N, 'No Aquininho. E no rio. O rio não obedece, mas eu mando.', 'mesa']], [[A, 'O senhor anda e a água balança.'], [N, 'É por isso que eu paro. Um homem que não para derrama.', 'pensar'], [R, 'O senhor é um peixe.'], [N, 'Um PEIXE que não para derrama.', 'serio']], [[R, 'E quem mora no último chalé?'], [N, 'Ninguém.', 'serio'], [A, 'Mas é aqui que é ao contrário.'], [N, '…', 'pensar'], [N, 'A audiência acabou.', 'serio']]]; let prosa = 0;
  w.interact({ id: 'escritorio:doutor', x: 1.2, z: G.poltronaZ + 1.05, radius: 1.3, label: 'Falar com o Doutor', icon: '🎩', priority: 1, onInteract: async (g) => {
    if (!g.flag(CONHECEU_O_DOUTOR)) { await conhecer(g); if (estaLa()) await oCogumelo(g); await sai(g); return; }
    await entra(g); await cam.ir(T.sala, 1.2); if (estaLa()) { await oCogumelo(g); await sai(g); return; }
    const n = prosa++; await cena(g, PROSA[n % PROSA.length]); if (n % PROSA.length !== 2) { await curiosidade(g, n + 1); await verdade(g, n + 1); await cena(g, [[N, 'Ninguém perguntou, Aquininho.', 'serio'], [A, 'Eu ia perguntar.']]); } await sai(g);
  } });

  // ------------------------------------------------------------ o Aquininho, de perto
  const DELE: ReadonlyArray<readonly Passo[]> = [[[A, 'O senhor tá bem aí dentro?'], [Q, 'O papel chega seco. Eu devolvo molhado. É um serviço.']], [[R, 'O que o senhor carimba?'], [Q, 'Tudo. O que não precisa, duas vezes.']], [[A, 'O senhor é igualzinho um urso que a gente conhece.'], [Q, 'Urso é um boato.'], [Q, '…É o que ele gosta de ouvir.']]]; let dele = 0;
  w.interact({ id: 'escritorio:aquininho', x: 3.1, z: -0.72, radius: 0.95, label: 'Falar com o Aquininho', icon: '🐻', priority: 2, onInteract: async (g) => {
    ocupado = true; g.lockPlayer(true); g.releasePlayer(3.15, -1.5, -0.95); g.releaseCompanion(3.35, -0.35, -1.3); g.lockPlayer(true); g.holdCompanion(2.3, -0.5); const perto = emPe() ? { de: V(1.3, 1.95, 1.5), para: V(2.55, 1.2, -1.2), fov: 56, fixa: true } : { de: V(1.5, 1.72, 0.55), para: V(2.62, 1.2, -1.35), fov: 36, fixa: true }; await cam.ir(perto, 1.3);
    for (const [q, x] of DELE[dele % DELE.length]) { cam.cortar(q === Q ? T.tanque : perto); await diz(g, q, x); } await verdade(g, dele + 2); cam.cortar(perto); await conversa(g, dele++ ? [[R, 'Isso é verdade?'], [A, 'É. Eu acho que aqui só ele sabe as coisas.']] : [[A, 'Ele sabe tudo de urso.'], [R, 'Tem um motivo, bebito.']]); await sai(g);
  } });

  // ------------------------------------------------------------ a maquete: tem alguém nela
  const Mq = G.maquete, mini = new THREE.Group(); mini.position.set(Mq.x - 0.32, Mq.topo + 0.055, Mq.z + 0.32); mini.rotation.y = 0.8; mini.scale.setScalar(0.085); w.root.add(mini); let sosias: Array<ReturnType<GameAPI['sosiaNaCena']>> = [], acena = -1;
  const miniaturas = (): void => { if (sosias.length) return; sosias = (['jogador', 'parceiro'] as const).map((q, i) => { const s = g0.sosiaNaCena(q); s.grupo.position.set(i ? 0.5 : -0.5, 0, 0); mini.add(s.grupo); return s; }); }; w.aoDesmontar(() => { for (const s of sosias) s.dispose(); });
  let viu = 0; w.interact({ id: 'escritorio:maquete', x: Mq.x - 1.75, z: Mq.z + 0.1, radius: 1.1, label: 'Não olhar a maquete', icon: '🏘️', onInteract: async (g) => {
    ocupado = true; g.lockPlayer(true); g.releasePlayer(Mq.x - 1.65, Mq.z + 0.35, 1.45); g.releaseCompanion(Mq.x - 1.62, Mq.z - 0.5, 1.5); g.lockPlayer(true); g.holdCompanion(Mq.x, Mq.z); await cam.ir({ de: V(Mq.x + 0.55, 2.3, Mq.z + 2.0), para: V(Mq.x - 0.5, 0.95, Mq.z + 0.05), fov: 48, fovEmPe: 62 }, 1.3);
    await conversa(g, viu ? [[A, 'Eles ainda tão lá.'], [R, 'A gente ainda tá lá.']] : [[R, 'É o lugar inteirinho.'], [A, 'Tem gente na maquete.']]); await cam.ir({ de: V(mini.position.x + 0.36, mini.position.y + 0.27, mini.position.z + 0.42), para: V(mini.position.x, mini.position.y + 0.075, mini.position.z), fov: 30 }, 1.3); await t.esperar(0.4);
    if (!viu) await conversa(g, [[R, 'Somos nós.']]); g.comemorar('jogador'); acena = 0; await t.esperar(1.9); await conversa(g, viu ? [[R, 'Acenaram primeiro.']] : [[A, 'Acena.'], [R, 'Eles acenaram primeiro.'], [A, 'Que educados.']]); viu++; await sai(g);
  } });

  // ------------------------------------------------------------ os antepassados
  let retratos = 0; w.interact({ id: 'escritorio:retratos', x: -G.meia + 1.75, z: 1.2, radius: 1.25, label: 'Ver os retratos', icon: '🖼️', onInteract: async (g) => {
    ocupado = true; g.lockPlayer(true); const x = -G.meia + 2.3, z = 1.5, f = -1.75, k = 0.45; g.releasePlayer(x - Math.cos(f) * k, z + Math.sin(f) * k, f); g.releaseCompanion(x + Math.cos(f) * k, z - Math.sin(f) * k, f); g.lockPlayer(true); g.holdCompanion(x - 3, z - 0.5); await cam.ir({ de: V(0.35, 2.35, 3.1), para: V(-G.meia, 2.2, 0.55), fov: 52, fovEmPe: 72, fixa: true }, 1.4);
    await conversa(g, ([[[A, 'Aqui os antepassados são ursos.'], [R, 'Na casa de um peixe que não acredita em urso.'], [A, 'Ele deve achar que é tudo primo dele.'], [R, 'Com essa orelha?']], [[R, 'O bebê de touquinha é o Seu Aquino?'], [A, 'Fala "Aquininho". Ele tá ouvindo.']]] as ReadonlyArray<readonly Fala[]>)[retratos++ % 2]); await sai(g);
  } });

  // ------------------------------------------------------------ de serviço: ele anda um pouco, para, e espera a água sossegar
  let troca = 3, qual = 0, batida = 0; const IDA: ReadonlyArray<readonly [number, TarefaDoAquino]> = [[D.x - 1.25, 'pensar'], [D.x, 'mesa'], [D.x + 1.1, 'costas'], [D.x, 'serio']]; ele.aoCarimbar = () => { tanque.carimbou(); const p = g0.playerPosition(); if (!g0.emCameraDeCena() && Math.hypot(p.x - G.nemesio.x, p.z - G.nemesio.z) < 4.5 && batida++ % 2 === 0) g0.som('carimboMolhado'); };
  return { update(dt) {
    miniaturas(); for (const s of sosias) s.update(dt); if (acena >= 0) { acena += dt; const k = Math.min(1, acena / 1.9), q = suave(Math.min(1, k / 0.2, (1 - k) / 0.2)); for (const s of sosias) s.pose(k >= 1 ? null : { ...ACENO(q, acena) }); if (k >= 1) acena = -1; }
    if (ocupado || (troca -= dt) > 0) return; const [x, tarefa] = IDA[qual++ % IDA.length]; troca = 8; doutor.tarefa = 'mesa'; void doutor.irPara(x, D.z, 0.62).then(() => { if (!ocupado) { doutor.tarefa = tarefa; doutor.encarar(tarefa === 'costas' ? x : x + 0.4, tarefa === 'costas' ? -9 : 6); } });
  } };
}
const ACENO = (q: number, s: number): PoseLivre => ({ ...POSE_NEUTRA, bracoD: { frente: 0.25 * q, abre: 2.3 * q + Math.sin(s * 11) * 0.3 * q, torce: 0 }, cabeca: { frente: -0.18 * q, lado: 0.1 * q, torce: 0 } });
