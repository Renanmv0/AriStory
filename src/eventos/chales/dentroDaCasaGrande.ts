import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { Aquino, type TarefaDoAquino } from '../../entities/bichos/chales/Aquino';
import type { AquarioParede } from '../../world/chales/aquarios';
import { GABINETE as G, chaveDoCoracao } from '../../world/chales/casaGrandePorDentro';
import type { Nemesio } from '../../world/chales/peixeSecretario';
import { Nemesio as PeixeSecretario } from '../../world/chales/peixeSecretario';
import { roupoesNoCorpo } from './roupoes';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { CONHECEU_O_DONO, TEM_A_CHAVE_DO_CORACAO, VIP_LIBERADO, temPremioParaMostrar } from './acesso';
import { NOME_NA_FALA, conversaDoPedido, pedidoDeHoje, rotuloDe, vezDe } from './pedidoDoDia/estado';
import type { Morador } from './pedidoDoDia/pedidos';
import { coisaDoPedido } from '../../world/chales/pedidoDoDia';
import { naPalma } from './pedidoDoDia/noResort';
import { CURIOSIDADES } from './curiosidades';
import { NOME_DO_RESORT, RESORT } from '../../world/chales/nome';

/**
 * O QUE SE FAZ NA CASA GRANDE: a audiência com o Seu Aquino (a chave do chalé do coração, os parabéns do Chalé VIP, a prosa de
 * condomínio e a de peixe), o Nemésio e as curiosidades, a comida do aquário, os cavalos-marinhos, as águas-vivas, a galeria,
 * a vigia e a maquete. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), emPe = (): boolean => innerWidth / innerHeight < 0.8;
const U = Aquino.voz.nome, N = PeixeSecretario.voz.nome, LUGAR = NOME_DO_RESORT, D = G.dono, M = G.mesa;
type Passo = Fala | readonly [string, string, TarefaDoAquino];

/** as tomadas da audiência */
const T = {
  sala: { de: V(4.7, 2.75, 4.1), para: V(0.95, 1.35, -1.6), fov: 46, fovEmPe: 66 },
  urso: { de: V(0.35, 1.5, -0.05), para: V(1.22, 1.72, -2.78), fov: 50, fovEmPe: 58, fixa: true },
  /** (no celular em pé, de lado: de frente, os dois só cabem com a câmera dentro da cabeça do urso) */
  get dupla(): Tomada { return emPe() ? { de: V(3.9, 1.85, -0.95), para: V(1.34, 1.02, 0.62), fov: 66, fixa: true } : { de: V(1.2, 2.0, -2.1), para: V(1.2, 0.98, 0.6), fov: 44, fixa: true }; },
  nemesio: { de: V(1.98, 1.62, -0.35), para: V(2.14, 1.3, -1.72), fov: 32, fovEmPe: 40 },
  doisDeLa: { de: V(-0.35, 1.75, 0.1), para: V(1.55, 1.55, -2.35), fov: 46, fovEmPe: 62 },
} satisfies Record<string, Tomada>;

export interface DaCasaGrande { cam: CameraDePerto; t: Relogio; aquino: Aquino; nemesio: Nemesio; parede: AquarioParede }
export function dentroDaCasaGrande(w: WorldBuilder, { cam, t, aquino, nemesio, parede }: DaCasaGrande): void {
  const solta = (g: GameAPI, x: number, z: number, f: number, folga = 0.45): void => { g.releasePlayer(x - Math.cos(f) * folga, z + Math.sin(f) * folga, f); const cx = x + Math.cos(f) * folga, cz = z - Math.sin(f) * folga; g.releaseCompanion(cx, cz, f); g.lockPlayer(true); g.holdCompanion(cx + Math.sin(f) * 3, cz + Math.cos(f) * 3); };
  const chave = chaveDoCoracao(); chave.scale.setScalar(1.15); aquino.naPata.add(chave);
  // ---- quem fala mexe a boca por mais ou menos o tempo da frase (e o Nemésio rodopia na curiosidade)
  let bocas = 0;
  const diz = async (g: GameAPI, quem: string, texto: string, tarefa?: TarefaDoAquino): Promise<void> => {
    if (tarefa) aquino.tarefa = tarefa; const vez = ++bocas; aquino.falando = quem === U; nemesio.falando = quem === N; void t.esperar(0.5 + texto.length * 0.045).then(() => { if (vez === bocas) { aquino.falando = false; nemesio.falando = false; } });
    await g.say([texto], quem); aquino.falando = false; nemesio.falando = false;
  };
  const cena = async (g: GameAPI, falas: readonly Passo[]): Promise<void> => { for (const f of falas) await diz(g, f[0], f[1], f[2] as TarefaDoAquino | undefined); };
  /** a curiosidade da vez: a frase de escritório, e ele não aguenta */
  const curiosidade = async (g: GameAPI): Promise<void> => {
    const i = g.stat('chales:curiosidades') % CURIOSIDADES.length; g.bump('chales:curiosidades'); await diz(g, N, CURIOSIDADES[i][0]); nemesio.empolgado = true; g.som('gota'); void t.esperar(1.1).then(() => { nemesio.empolgado = false; }); await diz(g, N, `A propósito! ${CURIOSIDADES[i][1]}`); nemesio.empolgado = false;
  };

  // ------------------------------------------------------------ de serviço: a mesa, o aquário, o papo com o peixe
  let ocupado = false, troca = 5, qual = 0; const ROTINA: ReadonlyArray<readonly [TarefaDoAquino, number, number]> = [['mesa', D.x, 5], ['costas', D.x - 0.5, -9], ['encostar', G.nemesio.x + 0.4, G.nemesio.z + 0.6], ['pensar', D.x - 2, 4]];
  w.onUpdate((dt) => { if (ocupado || (troca -= dt) > 0) return; troca = 7 + (qual % 3) * 2; const [tarefa, x, z] = ROTINA[qual++ % ROTINA.length]; aquino.tarefa = tarefa; aquino.encarar(x, z); nemesio.atender(tarefa === 'encostar', -2.1); });
  const aSerio = (sim: boolean): void => { ocupado = sim; troca = 4; nemesio.atender(sim, -0.1); if (sim) aquino.encarar(D.x, 6); else aquino.tarefa = 'mesa'; };

  // ------------------------------------------------------------ as poltronas
  const poltronas = new THREE.Object3D(); poltronas.position.set(M.x, G.assento - 0.53 + 0.06, G.poltronaZ - 0.04); poltronas.rotation.y = Math.PI; w.root.add(poltronas); const meia = (G.poltronas[1] - G.poltronas[0]) / 2;
  const sentar = (g: GameAPI): void => { g.freeCompanion(); g.ridePlayer(poltronas, V(meia, 0, 0), 1, -0.1); g.rideCompanion(poltronas, V(-meia, 0, 0), 1, 0.1); g.setSitting(true); };
  const levantar = (g: GameAPI): void => { g.setSitting(false); solta(g, M.x, G.poltronaZ + 1.15, Math.PI); };

  // ------------------------------------------------------------ a primeira vez: o urso de costas
  let chegou = false;
  w.onUpdate(() => {
    if (chegou) return; chegou = true; const g = w.game; if (g.flag(CONHECEU_O_DONO)) return;
    void (async () => {
      ocupado = true; aquino.tarefa = 'costas'; aquino.encarar(D.x, -9); aquino.group.rotation.y = Math.PI; g.lockPlayer(true); solta(g, M.x, 3.1, Math.PI, emPe() ? 0.62 : 0.95);
      cam.cortar(emPe() ? { de: V(1.2, 3.1, 8.6), para: V(1.2, 1.45, -2), fov: 52, fixa: true } : { de: V(1.55, 2.75, 8.4), para: V(1.2, 1.5, -2), fov: 40, fixa: true }); await t.esperar(1.2); await cam.ir(emPe() ? { de: V(1.2, 2.75, 7.2), para: V(1.2, 1.5, -2.6), fov: 48, fixa: true } : { de: V(1.4, 2.4, 7.0), para: V(1.2, 1.45, -2.6), fov: 38, fixa: true }, 3.2);
      await conversa(g, [[A, 'Renan.'], [R, 'Eu tô vendo.'], [A, 'É um URSO.'], [R, 'Fala baixo.'], [A, 'É um urso de GRAVATA.']]);
      await cam.ir({ de: V(0.2, 1.45, 0.2), para: V(1.2, 1.75, -2.78), fov: 48, fovEmPe: 58, fixa: true }, 1.6); await diz(g, U, 'Vocês estão atrasados.');
      aquino.encarar(D.x - 0.3, 6); await t.esperar(1.5); aquino.tarefa = 'mesa'; await diz(g, R, 'A gente… tinha hora marcada?'); await diz(g, U, 'Não. Eu digo isso pra todo mundo. Impõe respeito.'); await diz(g, U, 'Sentem.');
      await g.escurecerTela(true); sentar(g); nemesio.atender(true, -0.1); aquino.encarar(D.x, 6); cam.cortar(T.sala); await t.esperar(0.3); await g.escurecerTela(false);
      await diz(g, U, 'Aquino. Dono do condomínio.'); cam.cortar(T.nemesio); g.som('gota'); await diz(g, N, 'Escritório do doutor Aquino, bom dia, boa tarde e boa água! Eu sou o Nemésio, secretário. Blub.'); await diz(g, N, 'Vossas bebitências têm reserva?');
      cam.cortar(T.dupla); await conversa(g, [[A, 'O peixe falou.'], [R, 'O peixe tem um MONÓCULO.']]); cam.cortar(T.nemesio); nemesio.empolgado = true; void t.esperar(1.1).then(() => { nemesio.empolgado = false; }); await diz(g, N, 'A propósito! Sabiam que peixe não tem pálpebra? Eu estou encarando os senhores desde que chegaram!');
      cam.cortar(T.urso); await cena(g, [[U, 'Nemésio. A reserva.', 'mesa'], [N, 'Perfeitamente, doutor. Ari e Renan, duas pessoas, chalé do coração.'], [U, 'O condomínio tem três regras.', 'serio'], [U, 'Silêncio depois das dez. A boia volta pro cais. E ninguém dá móvel pra castor.']]);
      cam.cortar(T.dupla); await conversa(g, [[R, 'Sim, senhor.'], [A, 'E pode olhar os peixes?']]);
      cam.cortar(T.urso); aquino.tarefa = 'pensar'; await t.esperar(1.3); await cena(g, [[U, '…', 'mesa'], [U, 'PODE!', 'animado'], [U, 'O amarelinho é o borboleta! Aquela ali voando é a arraia! E os palhacinhos? Nascem TODOS machos, e o maior vira a CHEFE!', 'tamanho']]);
      cam.cortar(T.dupla); await conversa(g, [[R, 'O senhor é um urso. E gosta de peixe.']]); cam.cortar(T.urso); await cena(g, [[U, 'Gosto. De OLHAR.', 'serio'], [U, 'Nunca comi nenhum. Eu sou do mel, do pão e, na quinta, do macarrão.', 'mesa']]);
      cam.cortar(T.dupla); await conversa(g, [[A, 'Eles todos têm nome?']]); cam.cortar(T.urso); aquino.tarefa = 'emocionado'; await t.esperar(1.2); await cena(g, [[U, 'Ninguém nunca perguntou isso.'], [U, 'Têm.']]);
      cam.cortar(T.doisDeLa); await cena(g, [[N, 'Doutor. A chave. O senhor está pingando na minha água.'], [U, 'Hã. Sim. A chave.', 'mesa']]); g.som('moeda'); await cena(g, [[U, 'O chalé do coração é o de vocês. Cuidem dele.', 'chave']]);
      cam.cortar(T.dupla); await conversa(g, [[A, 'É vermelha. E tem um coração.'], [R, 'Obrigado, seu Aquino.']]); cam.cortar(T.urso); await cena(g, [[U, 'E podem voltar pra ver os peixes. Quando quiserem. Hoje, por exemplo.', 'acenar']]);
      g.setFlag(CONHECEU_O_DONO); g.setFlag(TEM_A_CHAVE_DO_CORACAO); await g.escurecerTela(true); levantar(g); aSerio(false); await cam.voltar(0.05); await g.escurecerTela(false); g.freeCompanion(); g.lockPlayer(false);
      g.unlock({ id: 'chales-dono', title: 'O urso de gravata', place: LUGAR, note: 'O dono do condomínio tem dois metros e meio, cara de bravo e chora quando perguntam o nome dos peixes dele.', icon: '🐻' });
    })();
  });

  // ------------------------------------------------------------ o pedido do dia: a mesma audiência, com a câmera em quem fala
  const atenderOPedido = async (g: GameAPI, m: Morador): Promise<boolean> => {
    if (!vezDe(g, m)) return false; aSerio(true); aquino.tarefa = 'mesa'; g.lockPlayer(true); sentar(g); g.som('sentar'); await cam.ir(T.sala, 1.3); let ultimo = '';
    const v = await conversaDoPedido(g, m, async (linhas) => { const lente = vezDe(g, m) === 'entrega' && pedidoDeHoje(g)?.pedido.id === 'monoculo'; for (const [q, f, pose] of linhas) { if (lente && q === 'nemesio' && !nemesio.monoculo.visible) { nemesio.monoculo.visible = true; g.som('moeda'); } const onde = q === 'A' || q === 'R' ? 'dupla' : q === 'nemesio' ? 'nemesio' : 'urso'; if (onde !== ultimo) { cam.cortar(T[onde]); ultimo = onde; } await cena(g, [[NOME_NA_FALA(q), f, pose as TarefaDoAquino] as Passo]); } });
    if (v === 'entrega' || v === 'conta') { cam.cortar(T.doisDeLa); nemesio.empolgado = true; aquino.tarefa = 'aplaudir'; await t.esperar(1.5); nemesio.empolgado = false; }
    arrumar(g); levantar(g); await cam.voltar(); aSerio(false); g.freeCompanion(); g.lockPlayer(false); return v !== null;
  };
  /** o que muda na sala com o pedido: a mão de quem joga, o monóculo que caiu pela janela, os rótulos */
  let naMao = '', olha = 0; const deSempre = new Map<string, { label: string; icon: string }>();
  const arrumar = (g: GameAPI): void => {
    const h = pedidoDeHoje(g), p = h?.pedido, leva = !!h && !!p && h.fase === 'aceito' && h.achados > 0 && 'peca' in p, qual = leva ? `${p.id}/${g.playerId()}` : '';
    if (qual !== naMao) { if (naMao) for (const id of [g.playerId(), g.companionId()]) g.segurarNaCena(id, null); naMao = qual; if (leva) g.segurarNaCena(g.playerId(), naPalma(coisaDoPedido(p.peca, 0)), 'upright'); }
    nemesio.monoculo.visible = !(p?.id === 'monoculo' && h!.fase !== 'feito');
    for (const [id, m] of [['casa-grande:dono', 'aquino'], ['casa-grande:nemesio', 'nemesio']] as const) { const it = w.interactables.find((q) => q.id === id); if (!it) continue; if (!deSempre.has(id)) deSempre.set(id, { label: it.label, icon: it.icon }); const r = (m === 'aquino' && temPremioParaMostrar(g) ? null : rotuloDe(g, m)) ?? deSempre.get(id)!; it.label = r.label; it.icon = r.icon; }
  };
  w.onUpdate((dt) => { if ((olha -= dt) > 0) return; olha = 0.4; if (w.game.flag(CONHECEU_O_DONO)) arrumar(w.game); });

  // ------------------------------------------------------------ a audiência de sempre
  const CONDOMINIO: ReadonlyArray<readonly Passo[]> = [
    [[R, `Por que o lugar se chama ${NOME_DO_RESORT}?`], [U, RESORT.dono[0], 'serio'], [U, RESORT.dono[1], 'pensar'], [N, `A propósito! ${RESORT.curiosidade}`], ...RESORT.fecho.map(([q, f]): Passo => (q === 'dono' ? [U, f, 'emocionado'] : [q, f]))],
    [[R, 'Quem mora no último chalé? A luz tá sempre acesa.'], [U, 'Um hóspede discreto.', 'serio'], [A, 'Quem?'], [U, 'Paga em dia.', 'mesa'], [A, 'Isso não é um nome.'], [U, 'É o que eu mais gosto num hóspede.', 'pensar']],
    [[A, 'Por que a casa é em cima do rio?'], [U, 'A planta previa do lado.', 'serio'], [U, 'Eu queria ouvir os peixes. Assinei outra planta.', 'encostar'], [R, 'Dá pra OUVIR peixe?'], [U, 'Dá, se ninguém falar.', 'mesa']],
    [[R, 'Os castores trabalham pro senhor?'], [U, 'Eles chegaram antes de mim.', 'mesa'], [U, 'Oficialmente, eu alugo o rio deles.', 'serio'], [A, 'E eles cobram quanto?'], [U, 'Em graveto.', 'pensar']],
    [[A, 'O senhor fica bravo se a gente fizer barulho?'], [U, 'Muito.', 'serio'], [U, 'Uma vez alguém riu depois das dez.', 'encostar'], [R, 'E o que o senhor fez?'], [U, 'Fui perguntar qual era a piada.', 'mesa']],
  ], PEIXES: ReadonlyArray<readonly Passo[]> = [
    [[A, 'Qual é o seu preferido?'], [U, 'Não se pergunta isso perto deles.', 'serio'], [U, 'É O BAIACU! OLHA A CARINHA DELE! Ele tá sempre ASSUSTADO!', 'animado'], [N, 'Eu ouvi isso, doutor.'], [U, 'Você é fora de série, Nemésio. Não conta.', 'mesa']],
    [[R, 'Aqueles pequenininhos andam sempre juntos?'], [U, 'OS NEONS! Vinte e dois! Se um vira, viram TODOS!', 'animado'], [U, 'Já tentei contar e deu vinte e três. Achei um que não era meu!', 'tamanho'], [A, 'E o senhor devolveu?'], [U, 'Pra quem?', 'pensar']],
    [[A, 'A arraia tá sorrindo pra gente.'], [U, 'ISSO! Quer dizer… não. Aquilo é a barriga: a boca e as narinas ficam embaixo.', 'animado'], [U, 'Mas eu também sorrio de volta. Todo dia.', 'emocionado']],
    [[R, 'O senhor já pescou alguma vez?'], [U, 'Uma vez.', 'serio'], [U, 'Tirei o anzol, pedi desculpa e dei carona pra ele até o outro lado do rio.', 'emocionado'], [A, 'Carona como?'], [U, 'No balde. Conversamos bastante.', 'mesa']],
  ]; let cond = 0, peix = 0, oi = 0;
  w.interact({
    id: 'casa-grande:dono', x: M.x, z: G.poltronaZ + 1.05, radius: 1.25, label: 'Falar com o Seu Aquino', icon: '🐻', priority: 1,
    onInteract: async (g) => {
      const premio = temPremioParaMostrar(g); if (!premio && await atenderOPedido(g, 'aquino')) return; aSerio(true); aquino.tarefa = 'mesa'; g.lockPlayer(true); sentar(g); g.som('sentar'); await cam.ir(T.sala, 1.3);
      if (premio) {
        await cena(g, [[R, 'Seu Aquino, a gente tirou isso aqui na roda d\'água.'], [A, 'É uma chave. Pequenininha.']]); cam.cortar(T.urso); aquino.tarefa = 'encostar'; await t.esperar(1.6); await cena(g, [[U, '…', 'pensar'], [U, 'Nemésio. Anota a hora.', 'serio']]);
        cam.cortar(T.nemesio); await diz(g, N, 'Anotado! São… eu não uso relógio, doutor.'); nemesio.empolgado = true; void t.esperar(1.1).then(() => { nemesio.empolgado = false; }); await diz(g, N, 'A propósito! O tubarão-da-Groenlândia vive mais de duzentos e cinquenta anos! Também sem relógio!');
        cam.cortar(T.urso); g.som('aplausos'); await cena(g, [[U, 'PARABÉNS!', 'aplaudir'], [U, 'É o prêmio secreto! O mais raro de todos! Acesso ao CHALÉ VIP!', 'animado']]);
        cam.cortar(T.dupla); g.soltarCoracoes(3); await conversa(g, [[A, 'Era uma chave DE VERDADE?'], [R, 'Num chaveiro?']]); cam.cortar(T.urso); await cena(g, [[U, 'Eu pus na roda no dia da inauguração. Fiquei anos esperando alguém entrar por aquela porta.', 'emocionado'], [U, 'Hã. O Chalé VIP tem uma regra só.', 'serio'], [U, 'Aproveitem.', 'acenar']]);
        g.setFlag(VIP_LIBERADO); g.unlock({ id: 'chales-vip-liberado', title: 'O prêmio secreto', place: LUGAR, note: 'O Seu Aquino bateu palma de pé. A mesa tremeu e o Nemésio fez onda.', icon: '🏆' });
      } else {
        const deles = roupoesNoCorpo(g);
        if ((deles.azul || deles.vermelho) && !g.flag('chales:aquino-viu-o-roupao')) {
          // (foram à audiência de roupão: ele repara, uma vez só)
          g.setFlag('chales:aquino-viu-o-roupao'); await cena(g, [[U, 'Vocês vieram de ROUPÃO.', 'serio'], [R, 'A gente pode trocar…'], [U, 'NÃO! Fica! Olha o peixinho no bolso, Nemésio!', 'emocionado']]); cam.cortar(T.nemesio); await diz(g, N, 'É meu primo, doutor.'); cam.cortar(T.urso); await cena(g, [[U, 'O meu ficou curto. Virou colete.', 'pensar'], [A, 'E as pantufas?'], [U, 'Elas olham pra mim. A gente conversa.', 'mesa']]);
        } else await diz(g, U, ['Vocês de novo. Que bom.', 'Sentem. Eu estava fingindo que trabalhava.', 'Algum problema no condomínio?'][oi++ % 3], 'mesa');
        const i = await g.ask('A audiência começou.', ['Perguntar do condomínio', 'Perguntar dos peixes', 'Só vim dar oi']); cam.cortar(T.doisDeLa);
        if (i === 0) await cena(g, CONDOMINIO[cond++ % CONDOMINIO.length]); else if (i === 1) { await cena(g, PEIXES[peix++ % PEIXES.length]); if (!g.flag('chales:fa-de-peixe')) { g.setFlag('chales:fa-de-peixe'); g.unlock({ id: 'chales-fa-de-peixe', title: 'Fã número um', place: LUGAR, note: 'Pergunta de condomínio, ele responde em três palavras. Pergunta de peixe, leva a tarde inteira.', icon: '🐠' }); } } else await cena(g, [[U, 'Oi.', 'serio'], [U, 'Foi um ótimo oi.', 'acenar']]);
      }
      levantar(g); await cam.voltar(); aSerio(false); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ o Nemésio
  const PERGUNTAS: ReadonlyArray<readonly Fala[]> = [[[A, 'Oi, Nemésio.']], [[R, 'Com licença, senhor secretário.']], [[A, 'Conta mais uma.']], [[R, 'O doutor está?'], [A, 'Ele tá do seu lado, Renan.']]], DEPOIS: ReadonlyArray<readonly Fala[]> = [[[A, 'Isso é verdade?'], [N, 'Senhor. Eu sou um peixe.']], [[R, 'Eu não sei o que fazer com essa informação.'], [A, 'Eu sei. Vou contar pra todo mundo.']], [[A, 'Renan, anota.'], [R, 'Anotar ONDE?']], [[R, 'E o que isso tem a ver com o recado?'], [N, 'Que recado?']]]; let papo = 0;
  w.interact({
    id: 'casa-grande:nemesio', x: 3.1, z: -0.72, radius: 0.95, label: 'Falar com o peixe', icon: '🐟', priority: 2,
    onInteract: async (g) => {
      if (await atenderOPedido(g, 'nemesio')) return;
      ocupado = true; aquino.tarefa = 'mesa'; aquino.encarar(G.nemesio.x + 0.5, 1); nemesio.atender(true, 0.42); g.lockPlayer(true); g.releasePlayer(3.15, -1.5, -0.95); g.releaseCompanion(3.35, -0.35, -1.3); g.lockPlayer(true); g.holdCompanion(2.3, -0.5);
      await cam.ir(emPe() ? { de: V(0.2, 2.2, 3.6), para: V(2.7, 1.2, -0.7), fov: 62, fixa: true } : { de: V(1.0, 1.8, 1.3), para: V(2.85, 1.24, -1.06), fov: 39, fixa: true }, 1.3); await cena(g, PERGUNTAS[papo % PERGUNTAS.length]); await curiosidade(g); await cena(g, DEPOIS[papo++ % DEPOIS.length]);
      if (g.stat('chales:curiosidades') >= 3 && !g.flag('chales:nemesio')) { g.setFlag('chales:nemesio'); g.unlock({ id: 'chales-nemesio', title: 'A propósito!', place: LUGAR, note: 'O Nemésio já esqueceu três recados, mas ensinou três coisas sobre peixe. Ninguém reclamou.', icon: '🐟' }); }
      await cam.voltar(); aSerio(false); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ a comida do aquário
  let comeu = 0;
  w.interact({
    id: 'casa-grande:aquario', x: -1.25, z: -3.85, radius: 1.05, label: 'Dar comida pros peixes', icon: '🐠',
    onInteract: async (g) => {
      ocupado = true; g.lockPlayer(true); solta(g, -1.05, -3.75, Math.PI, 0.42); aquino.tarefa = 'mesa'; aquino.encarar(-2, -3.4); await cam.ir(emPe() ? { de: V(-1.6, 2.5, 2.2), para: V(0.1, 1.5, -4.6), fov: 68, fixa: true } : { de: V(-2.0, 2.35, 0.9), para: V(0.35, 1.6, -4.6), fov: 52, fixa: true }, 1.4);
      if (comeu++ === 0) await cena(g, [[A, 'Pode dar comida?'], [U, 'Uma pitada.', 'serio']]); parede.alimentar(9); g.som('gota'); aquino.tarefa = 'animado'; await t.esperar(3.2);
      await cena(g, comeu % 2 ? [[U, 'OLHA! OLHA O BAIACU CHEGANDO!'], [R, 'Ele come com a cara toda.'], [U, 'ELE COME COM A CARA TODA!'], [A, 'Foi uma pitada mesmo?'], [U, 'Pode dar outra. Não conta pro condomínio.', 'pensar']] : [[A, 'Eles já conhecem a gente.'], [U, 'Peixe reconhece quem dá comida! É SÉRIO!'], [R, 'O Ari também.']]);
      if (!g.flag('chales:aquario')) { g.setFlag('chales:aquario'); g.unlock({ id: 'chales-aquario', title: 'Uma pitada', place: LUGAR, note: 'Todo mundo subiu pra comer, e o urso torceu por cada um pelo nome.', icon: '🐠' }); }
      await cam.voltar(); aSerio(false); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ as duas colunas, a galeria, a vigia e a maquete
  const olhar = (id: string, x: number, z: number, raio: number, label: string, icon: string, lugar: readonly [number, number, number, number?] | { eu: readonly [number, number]; par: readonly [number, number]; f: number }, tomada: Tomada, falas: ReadonlyArray<readonly Fala[]>, fim?: (g: GameAPI) => void): void => {
    let vez = 0; w.interact({ id, x, z, radius: raio, label, icon, onInteract: async (g) => { g.lockPlayer(true); if ('eu' in lugar) { g.releasePlayer(lugar.eu[0], lugar.eu[1], lugar.f); g.releaseCompanion(lugar.par[0], lugar.par[1], lugar.f); g.lockPlayer(true); g.holdCompanion(lugar.par[0] + Math.sin(lugar.f) * 3, lugar.par[1] + Math.cos(lugar.f) * 3); } else { solta(g, lugar[0], lugar[1], lugar[2], lugar[3]); } await cam.ir(tomada, 1.4); await t.esperar(0.3); await conversa(g, falas[vez++ % falas.length]); fim?.(g); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); } });
  };
  const C = G.cavalos, J = G.aguasVivas, W = G.vigia, Q = G.maquete;
  olhar('casa-grande:cavalos', C.x - 0.1, C.z + 1.35, 1.05, 'Ver os cavalos-marinhos', '🌊', { eu: [C.x + 1.05, C.z + 0.35], par: [C.x + 1.55, C.z + 1.15], f: -1.1 }, emPe() ? { de: V(C.x + 0.35, 2.0, C.z + 5.0), para: V(C.x + 0.9, 1.25, C.z + 0.3), fov: 68, fixa: true } : { de: V(C.x + 0.1, 1.85, C.z + 3.7), para: V(C.x + 0.62, 1.3, C.z + 0.3), fov: 42, fixa: true }, [
    [[A, 'Eles tão dançando.'], [R, 'De frente um pro outro.'], [A, 'É assim que casal de cavalo-marinho dá bom dia. Todo dia.'], [R, 'A gente dá bom dia com "sai do banheiro".'], [A, 'Cada um com a sua dança.']], [[R, 'O rosa é você.'], [A, 'Por quê?'], [R, 'Tá girando sem saber pra onde.'], [A, 'E o laranja tá indo atrás.'], [R, '…É. Sou eu.']]],
  (g) => { g.soltarCoracoes(2); if (!g.flag('chales:cavalos')) { g.setFlag('chales:cavalos'); g.unlock({ id: 'chales-cavalos', title: 'Bom dia de cavalo-marinho', place: LUGAR, note: 'Eles se encontram todo dia de manhã só pra dançar. A gente achou uma ótima ideia.', icon: '💞' }); } });
  olhar('casa-grande:aguas-vivas', J.x - 0.75, J.z + 1.1, 0.95, 'Ver as águas-vivas', '🪼', { eu: [4.75, -3.05], par: [4.62, -3.98], f: 1.3 }, { de: V(8.1, 1.95, -1.4), para: V(5.1, 1.32, -3.75), fov: 42, fovEmPe: 60, fixa: true }, [
    [[R, 'Água-viva nem é peixe.'], [A, 'Fala baixo, vai que o Nemésio escuta.'], [R, 'Não tem osso, não tem cérebro e não tem coração.'], [A, 'E mesmo assim tá linda.']], [[A, 'É tipo um abajur que respira.'], [R, 'Queria uma dessa no quarto.'], [A, 'A gente tem o seu cabelo de manhã.']]]);
  olhar('casa-grande:galeria', -G.meia + 1.75, 1.2, 1.25, 'Ver os retratos', '🖼️', [-G.meia + 2.3, 1.5, -1.75, 0.45], { de: V(0.35, 2.35, 3.1), para: V(-G.meia, 2.2, 0.55), fov: 52, fovEmPe: 72, fixa: true }, [
    [[A, 'São os antepassados dele?'], [R, 'São peixes, bebito.'], [A, 'O do meio é ALMIRANTE.'], [R, 'De água doce ou salgada?'], [A, 'Com três medalhas? As duas.']], [[R, 'O comprido tá usando um monóculo.'], [A, 'Deve ser o avô do Nemésio.'], [R, 'Tem um bebê de touquinha.'], [A, 'O NEMÉSIO DE TOUQUINHA.']], [[A, 'O casal ali é o nosso retrato.'], [R, 'Qual dos dois sou eu?'], [A, 'O de cartola. Você ia querer a cartola.']]]);
  olhar('casa-grande:vigia', W.x + 0.1, W.z + 0.2, 1.15, 'Olhar o rio pelo vidro', '🫧', [W.x + 0.15, W.z - 1.35, 0.25, 0.42], { de: V(W.x + 1.7, 3.3, W.z + 2.3), para: V(W.x + 0.1, 0.35, W.z - 0.45), fov: 50, fovEmPe: 62, fixa: true }, [
    [[A, 'Tem RIO embaixo do chão.'], [R, 'Tem rio embaixo da CASA. Pra mim isso já era demais.'], [A, 'Será que aguenta a gente?'], [R, 'Aguenta um urso de terno.'], [A, 'Bom ponto.']], [[R, 'A gente passou aí embaixo de boia.'], [A, 'Então ele viu.'], [R, 'Ele viu você gritando ECO.'], [A, 'O rio INTEIRO ouviu.']]]);
  olhar('casa-grande:maquete', Q.x - 1.75, Q.z + 0.1, 1.1, 'Ver a maquete', '🏘️', [Q.x - 1.65, Q.z - 0.05, 1.45, 0.42], emPe() ? { de: V(Q.x + 1.0, 3.2, Q.z + 3.4), para: V(Q.x - 0.62, 0.85, Q.z - 0.15), fov: 62, fixa: true } : { de: V(Q.x + 0.6, 2.75, Q.z + 2.2), para: V(Q.x - 0.45, 0.85, Q.z - 0.1), fov: 48, fixa: true }, [
    [[A, 'É o condomínio inteirinho!'], [R, 'Olha o nosso chalé. Tem até o coração.'], [A, 'E o rio. E a ponte. E um castor!'], [R, 'E o último chalé tá com a luz acesa.'], [A, 'É uma maquete. Quem acende a luz de uma MAQUETE?']], [[R, 'A luz piscou.'], [A, 'Que luz?'], [R, 'A do chalezinho do fundo.'], [A, 'Renan, isso aí não tem nem fio.']]],
  (g) => { if (!g.flag('chales:maquete')) { g.setFlag('chales:maquete'); g.unlock({ id: 'chales-maquete', title: 'A luz da maquete', place: LUGAR, note: 'O último chalé está sempre aceso. Até no de brinquedo.', icon: '🏘️' }); } });
}
