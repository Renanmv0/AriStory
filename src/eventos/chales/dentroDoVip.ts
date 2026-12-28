import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { CHAVEIROS, chaveiroPorId } from '../../world/chaveirosData';
import type { Vitrola } from '../../world/chales/chaleVipPorDentro';
import { SALAO as S } from '../../world/chales/chaleVipPorDentro';
import { VAO_DO_VIP, type ClosetDoVip } from '../../world/chales/guardaRoupas';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';
import { guardaRoupaNoChale } from './guardaRoupas';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/**
 * O QUE SE FAZ DENTRO DO CHALÉ VIP: a primeira vez que entram, o sofá do fogo, a cama, as redomas dos prêmios, a vitrola
 * (que toca a dança dos dois), a cozinha, a banheira solta e o closet. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const emPe = (): boolean => innerWidth / innerHeight < 0.8;
const ENTROU = 'chales:vip-entrou', LUGAR = 'O Chalé VIP';

/** OS TRÊS MAIS RAROS da coleção da dupla (a secreta, as douradas, as raras…), para as redomas do janelão */
export function maisRaros(g: GameAPI): string[] {
  const peso = { secreta: 3, dourada: 2, rara: 1, comum: 0 } as const;
  return CHAVEIROS.filter((c) => g.quantosChaveiros(c.id) > 0).sort((a, b) => peso[b.raridade] - peso[a.raridade]).slice(0, 3).map((c) => c.id);
}

/** o chão que se pisa: o tablado da cama, com a beira em rampa (o pé não pula) */
export const pisoDoSalao = (x: number, z: number): number => S.tablado.alto * Math.min(1, Math.max(0, (x - S.tablado.x0 + 0.12) / 0.3)) * Math.min(1, Math.max(0, (S.tablado.z1 + 0.12 - z) / 0.3));

export function dentroDoVip(w: WorldBuilder, { cam, t, vitrola, closet }: { cam: CameraDePerto; t: Relogio; vitrola: Vitrola; closet: ClosetDoVip }): void {
  const F = S.fogo, C = S.cama, solta = (g: GameAPI, x: number, z: number, f: number, folga = 0.45): void => { g.releasePlayer(x - Math.cos(f) * folga, z + Math.sin(f) * folga, f); g.releaseCompanion(x + Math.cos(f) * folga, z - Math.sin(f) * folga, f); g.lockPlayer(true); };

  // ------------------------------------------------------------ a primeira vez: o salão inteiro
  let chegou = false;
  w.onUpdate(() => {
    if (chegou) return; chegou = true; const g = w.game; if (g.flag(ENTROU)) return; g.setFlag(ENTROU);
    void (async () => {
      const x = S.porta.x; g.lockPlayer(true); solta(g, x, S.fundo - 1.2, Math.PI);
      cam.cortar({ de: V(x + 0.3, 2.1, 9.2), para: V(x, 2.2, -2), fov: 52, fovEmPe: 74, fixa: true }); await t.esperar(1.6); await cam.ir(emPe() ? { de: V(3.9, 4.3, 9.0), para: V(-0.7, 1.7, -1.6), fov: 78, fixa: true } : { de: V(5.4, 4.0, 7.4), para: V(-0.8, 1.7, -2.4), fov: 58, fixa: true }, 4.2);
      await conversa(g, [[A, '…'], [R, 'Fala alguma coisa.'], [A, 'Tem uma CACHOEIRA na parede.'], [R, 'É a janela, bebito.'], [A, 'Tem um fogo PENDURADO.']]);
      // (os dois viram um pro outro, com o salão e a cachoeira atrás)
      solta(g, x, S.fundo - 1.5, 0.12, 0.5); g.holdCompanion(x - 0.2, S.fundo + 1.2); cam.cortar({ de: V(x + 0.5, 1.95, 7.3), para: V(x - 0.1, 1.42, 1.5), fov: 42, fovEmPe: 72, fixa: true }); await t.esperar(0.5);
      await conversa(g, [[R, 'Quem chegar por último dorme no sofá.'], [A, 'Você já viu esse sofá?'], [R, 'Quem chegar PRIMEIRO dorme no sofá.']]);
      g.soltarCoracoes(3); await cam.voltar(1.4); g.freeCompanion(); g.lockPlayer(false);
      g.unlock({ id: 'chales-vip', title: 'O Chalé VIP', place: NOME_DO_RESORT, note: 'Uma chave de chaveiro abriu a porta de verdade. A gente ficou um tempão parado na entrada, sem coragem de pisar.', icon: '🗝️' });
    })();
  });

  // ------------------------------------------------------------ o sofá do fogo
  const sofa = new THREE.Object3D(), d = Math.SQRT1_2; sofa.position.set(F.x - d * (F.sofa - 0.02), F.assento + 0.02 - 0.53 + 0.06, F.z - d * (F.sofa - 0.02)); sofa.rotation.y = Math.PI / 4; w.root.add(sofa);
  const PAPOS: ReadonlyArray<readonly Fala[]> = [
    [[A, 'Esse sofá abraça.'], [R, 'Eu também abraço.'], [A, 'Então tá empatado.']],
    [[R, 'Dá pra morar aqui?'], [A, 'Dá pra morar NESSE SOFÁ.'], [R, 'E o resto do chalé?'], [A, 'É o quintal do sofá.']],
    [[A, 'Se eu dormir você me carrega até a cama?'], [R, 'São seis passos.'], [A, 'Você tá contando os passos pra não me carregar?'], [R, '…Vem cá.']],
  ]; let sentou = 0;
  w.interact({
    id: 'vip:sofa', x: F.x + 0.6, z: F.z + 1.55, radius: 1.45, label: 'Afundar no sofá', icon: '🛋️',
    onInteract: async (g) => {
      g.lockPlayer(true); g.ridePlayer(sofa, V(-0.44, 0, 0.05), 1, 0.14); g.rideCompanion(sofa, V(0.44, 0, 0.05), 1, -0.14); g.setSitting(true); g.som('sentar');
      const px = sofa.position.x, pz = sofa.position.z; await cam.ir({ de: V(px + 2.95, 1.8, pz + 0.55), para: V(px + 0.25, 0.98, pz + 0.12), fov: 46, fovEmPe: 58 }, 1.5);
      await conversa(g, PAPOS[sentou++ % PAPOS.length]); g.aconchegar(true); await t.esperar(2); while (await g.ask('Ficar mais um pouco?', ['Ficar', 'Levantar']) === 0) await t.esperar(4);
      g.aconchegar(false); g.setSitting(false); solta(g, F.x + 0.7, F.z + 1.75, 0.5); await cam.voltar(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ a cama de dossel
  const deitados = new THREE.Object3D(); deitados.position.set(C.x, S.tablado.alto + 0.8, C.z + 0.73); deitados.rotation.x = -Math.PI / 2; w.root.add(deitados);
  const DE_CIMA = { de: V(C.x - 0.1, 4.05, C.z + 0.95), para: V(C.x, 0.95, C.z - 0.05), fov: 46, fovEmPe: 58 }, NOS_ROSTOS = { de: V(C.x - 0.05, 3.15, C.z + 0.35), para: V(C.x, 1.0, C.z - 0.42), fov: 42, fovEmPe: 56 };
  w.interact({
    id: 'vip:cama', x: C.x, z: S.tablado.z1 + 0.35, radius: 1.5, label: 'Se jogar na cama', icon: '🛏️',
    onInteract: async (g) => {
      const primeira = !g.flag('chales:vip-cama'); g.lockPlayer(true); g.ridePlayer(deitados, V(-0.4, 0, 0), 1, 0); g.rideCompanion(deitados, V(0.4, 0, 0), 1, 0); g.setLying(true); g.som('sentar'); await cam.ir(DE_CIMA, 1.6);
      await conversa(g, primeira ? [[A, 'Tem luzinha em cima da cama.'], [R, 'Tem cortina na cama.'], [A, 'É uma cama com ROUPA.'], [R, 'Conta quantas luzinhas tem.'], [A, 'Uma, duas, três… me perdi. Você se mexeu.']] : [[R, 'Continua a melhor cama do mundo.'], [A, 'A melhor é qualquer uma com você.'], [R, '…'], [A, 'Mas essa ajuda MUITO.']]);
      for (;;) {
        const i = await g.ask('E agora?', ['Beijinho', 'Conchinha', 'Cochilar', 'Levantar']);
        if (i === 0) { await cam.ir(NOS_ROSTOS, 1.0); await g.beijarDeitados(); await t.esperar(1.2); await g.virarDeitados(false); await cam.ir(DE_CIMA, 1.0); }
        else if (i === 1) { await cam.ir(NOS_ROSTOS, 1.0); await g.deitarDeConchinha(R); await conversa(g, [[A, 'Seu pé tá gelado.'], [R, 'É por isso que ele veio.']]); await t.esperar(1.5); await g.virarDeitados(false); await cam.ir(DE_CIMA, 1.0); }
        else if (i === 2) { await g.escurecerTela(true, 'sono'); await t.esperar(2.2); await g.escurecerTela(false); await conversa(g, [[A, 'Que horas são?'], [R, 'Hora do rio.'], [A, 'Então dá tempo de mais um pouquinho.']]); }
        else break;
      }
      g.setLying(false); solta(g, C.x, S.tablado.z1 + 0.55, 0.4); await cam.voltar(); g.lockPlayer(false);
      if (primeira) { g.setFlag('chales:vip-cama'); g.unlock({ id: 'chales-vip-cama', title: 'A cama de roupa', place: LUGAR, note: 'Tinha cortina, tinha luzinha e tinha espaço sobrando. A gente usou metade.', icon: '🛏️' }); }
    },
  });

  // ------------------------------------------------------------ as redomas dos prêmios, com a cachoeira atrás
  let olhou = 0;
  w.interact({
    id: 'vip:redomas', x: 0, z: -3.35, radius: 1.5, label: 'Ver os prêmios na redoma', icon: '✨',
    onInteract: async (g) => {
      const ids = maisRaros(g), nome = (id: string): string => chaveiroPorId(id)?.nome ?? id; g.lockPlayer(true); g.releasePlayer(-2.75, -3.75, 1.35); g.releaseCompanion(-2.55, -2.85, 1.75); g.lockPlayer(true); g.holdCompanion(0, -4.2);
      await cam.ir(emPe() ? { de: V(0.7, 2.5, 1.7), para: V(-1.55, 1.5, -3.9), fov: 72, fixa: true } : { de: V(1.7, 2.1, -0.75), para: V(-0.55, 1.5, -4.4), fov: 56, fixa: true }, 1.6); await t.esperar(0.4);
      if (olhou++ > 0) await conversa(g, [[R, 'Você limpou a redoma de novo?'], [A, 'Tinha marca de dedo.'], [R, 'Era a sua.'], [A, 'Por isso que eu limpei.']]);
      else if (!ids.length) await conversa(g, [[A, 'Três redomas vazias.'], [R, 'Tão esperando a gente trazer o que pôr.']]);
      else await conversa(g, [[A, 'Olha! São os nossos chaveiros!'], [R, `Botaram ${nome(ids[0])} no vidro, que nem museu.`], [A, 'Com luz embaixo e cachoeira atrás.'], [R, 'Será que troca se a gente ganhar um mais raro?'], [A, 'Só tem um jeito de saber. Roda d\'água. Já.']]);
      await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ a vitrola: a dança dos dois
  const pista = new THREE.Object3D(), P = { x: 1.55, z: 1.15 }; pista.position.set(P.x, 0, P.z); w.root.add(pista); let dancando = false, u = 0, discos = 0; const olho = V(0, 0, 0), alvo = V(P.x, 1.38, P.z);
  const roda = (): void => { const a = 0.35 + Math.sin(u * 0.42) * 0.42, k = emPe() ? 4.9 : 3.5; olho.set(P.x + Math.sin(a) * k, 1.9, P.z + Math.cos(a) * k); };
  w.onUpdate((dt) => { if (!dancando) return; u += dt; pista.rotation.y = Math.sin(u * 0.3) * 0.28; roda(); w.game.setCameraOmbro(olho, alvo, emPe() ? 56 : 46); });
  w.interact({
    id: 'vip:vitrola', x: -5.55, z: S.vitrola.z - 0.1, radius: 1.35, label: 'Pôr um disco na vitrola', icon: '🎶',
    onInteract: async (g) => {
      const primeira = !g.flag('chales:vip-danca'); g.lockPlayer(true); g.releasePlayer(-5.72, S.vitrola.z + 1.5, -2.75); g.releaseCompanion(-5.0, S.vitrola.z + 2.0, -2.5); g.lockPlayer(true);
      await cam.ir({ de: V(-4.35, 2.1, -1.45), para: V(emPe() ? -5.55 : -5.85, 1.05, emPe() ? 1.6 : 1.25), fov: 50, fovEmPe: 80, fixa: true }, 1.3); if (primeira) await conversa(g, [[A, 'Tem um disco com um coração na capa.'], [R, 'Qual música?'], [A, 'Não diz. Só diz "para dois".']]);
      discos++; g.som('clique'); vitrola.tocando = true; await t.esperar(1.5); g.trocarMusica('danca-lenta'); await t.esperar(1.2);
      if (await g.ask('A música encheu a sala.', ['Dançar', 'Só ouvir']) === 0) {
        g.ridePlayer(pista, V(-0.3, 0, 0), 1, Math.PI / 2); g.rideCompanion(pista, V(0.3, 0, 0), 1, -Math.PI / 2); u = 0; roda(); cam.cortar({ de: olho.clone(), para: alvo.clone(), fov: emPe() ? 56 : 46, fixa: true }); g.dancaLenta(R); dancando = true;
        await t.esperar(6); await g.voltinhaNaDanca(); g.soltarCoracoes(4); await t.esperar(5); if (primeira) await conversa(g, [[R, 'Você tá pisando no meu pé.'], [A, 'É parte da coreografia.']]); await t.esperar(3);
        dancando = false; g.dancaLenta(null); await t.esperar(0.9); solta(g, P.x, P.z, 0.6); g.soltarCoracoes(3); g.som('beijo');
        if (primeira) { g.setFlag('chales:vip-danca'); g.unlock({ id: 'chales-vip-danca', title: 'Para dois', place: LUGAR, note: 'O disco não dizia o nome da música. Virou a nossa mesmo assim.', icon: '🎶' }); }
      } else await conversa(g, [[R, 'Chiado de disco é o melhor instrumento.'], [A, 'Mais que o triângulo?'], [R, 'Empatado com o triângulo.']]);
      await cam.voltar(); g.lockPlayer(false); const vez = ++discos; void t.esperar(12).then(() => { if (vez !== discos) return; vitrola.tocando = false; g.trocarMusica(null); }); // (o disco acaba sozinho, com a dupla já solta)
    },
  });

  // ------------------------------------------------------------ a cozinha e a banheira solta
  let fome = 0, banho = 0;
  w.interact({
    id: 'vip:cozinha', x: S.ilha.x + 1.75, z: S.ilha.z + 0.55, radius: 1.15, label: 'Fuçar a cozinha', icon: '🧀',
    onInteract: async (g) => {
      g.lockPlayer(true); solta(g, S.ilha.x + 0.05, S.ilha.z - 1.02, 0.3, 0.45); g.holdCompanion(S.ilha.x + 0.9, 1); await cam.ir({ de: V(-3.3, 2.25, 0.5), para: V(-4.85, 1.3, -3.4), fov: 44, fovEmPe: 62, fixa: true }, 1.3);
      await conversa(g, fome++ % 2 === 0 ? [[A, 'Pão quente. Queijo. Duas xícaras.'], [R, 'Quem deixou isso aqui?'], [A, 'Não pergunta. Se perguntar, vem alguém buscar.'], [R, '…Passa o queijo.']] : [[R, 'A gente podia cozinhar.'], [A, 'A gente podia.'], [R, 'A gente vai?'], [A, 'Sobrou pão.']]);
      g.som('pegar'); await cam.voltar(); g.freeCompanion(); solta(g, S.ilha.x + 2.0, S.ilha.z + 0.55, 0.6); g.lockPlayer(false);
    },
  });
  w.interact({
    id: 'vip:banho', x: S.banho.x - 1.75, z: S.banho.z + 0.35, radius: 1.2, label: 'Olhar a banheira', icon: '🛁',
    onInteract: async (g) => {
      g.lockPlayer(true); solta(g, S.banho.x - 1.62, S.banho.z - 0.5, 1.35, 0.45); await cam.ir({ de: V(S.banho.x + 0.9, 3.0, S.banho.z + 3.5), para: V(S.banho.x - (emPe() ? 1.0 : 0.6), 0.75, S.banho.z), fov: 46, fovEmPe: 70 }, 1.3);
      const n = banho++ % 3; await conversa(g, n === 1 ? [[A, 'A torneira é um PEIXE.'], [R, 'Claro que é.'], [A, 'Será que ele gosta de ficar aí de boca aberta?'], [R, 'É de latão, bebito.'], [A, 'Latão também cansa.']] : n === 0 ? [[A, 'Tem pétala na água.'], [R, 'Tem uma banheira lá fora também.'], [A, 'Uma pra ficar limpo e outra pra ficar murcho.'], [R, 'Qual é qual?'], [A, 'A gente testa as duas.']] : [[R, 'Tomou banho hoje?'], [A, 'Tô esperando a pétala abrir.'], [R, 'Pétala não abre. Ela já é a flor aberta.'], [A, 'Então tô atrasado.']]);
      await cam.voltar(); g.lockPlayer(false);
    },
  });

  // ------------------------------------------------------------ o closet, entre a cozinha e a vitrola
  const G = S.closet;
  guardaRoupaNoChale(w, { cam, t }, {
    id: 'vip:guarda-roupa', x: G.x + 0.95, z: G.z, raio: 0.95, peca: closet, nota: 2.4, vao: VAO_DO_VIP,
    cena: () => emPe() ? { dupla: [[G.x + 1.2, G.z + 0.42], [G.x + 1.2, G.z - 0.36]], olham: [G.x, G.z], tomada: { de: V(G.x + 3.5, 3.05, G.z + 0.35), para: V(G.x + 0.1, 1.42, G.z - 0.02), fovEmPe: 58, fixa: true } }
      : { dupla: [[G.x + 1.1, G.z + 1.12], [G.x + 1.5, G.z + 1.8]], olham: [G.x + 0.2, G.z], tomada: { de: V(G.x + 3.15, 1.95, G.z - 0.55), para: V(G.x + 0.4, 1.25, G.z + 0.42), fov: 50, fixa: true } },
    falas: [[A, 'Acendeu sozinho!'], [R, 'Tem dois roupões com peixinho bordado.'], [A, 'O seu Aquino pensou em tudo.'], [R, 'Ele pensou em peixe.'], [A, 'Foi o que eu disse. Em tudo.']],
    flag: 'chales:vip-guarda-roupa', memoria: { id: 'chales-vip-guarda-roupa', title: 'Roupão de peixinho', place: LUGAR, note: 'Um azul e um cor de barro, com um peixinho no bolso. Ninguém quis tirar a etiqueta.', icon: '🐟' },
  });
}
