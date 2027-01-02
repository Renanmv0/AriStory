import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { RANCHO as S } from '../../world/chales/nossoChalePorDentro';
import { VAO_DO_RANCHO, type ArmarioDoRancho } from '../../world/chales/guardaRoupas';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { guardaRoupaNoChale } from './guardaRoupas';

/**
 * O QUE SE FAZ NO CHALÉ DO CORAÇÃO, o dos dois: a primeira vez, a cama de retalhos, o sofazinho do fogareiro, a cesta de
 * boas-vindas do Seu Aquino, a cozinha de boneca, o livro de visitas e o guarda-roupa. As falas são PROVISÓRIAS (minhas, até o Renan mandar as
 * dele).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), emPe = (): boolean => innerWidth / innerHeight < 0.8;
export const ENTROU_NO_NOSSO = 'chales:nosso-entrou';
const LUGAR = 'O chalé do coração';

export function dentroDoNossoChale(w: WorldBuilder, { cam, t, armario }: { cam: CameraDePerto; t: Relogio; armario: ArmarioDoRancho }): void {
  const C = S.cama, solta = (g: GameAPI, x: number, z: number, f: number, folga = 0.42): void => { g.releasePlayer(x - Math.cos(f) * folga, z + Math.sin(f) * folga, f); const cx = x + Math.cos(f) * folga, cz = z - Math.sin(f) * folga; g.releaseCompanion(cx, cz, f); g.lockPlayer(true); g.holdCompanion(cx + Math.sin(f) * 3, cz + Math.cos(f) * 3); };
  /** devolve a câmera, o par e o controle */
  const devolver = async (g: GameAPI, seg?: number): Promise<void> => { await cam.voltar(seg); g.freeCompanion(); g.lockPlayer(false); };
  const lembrar = (g: GameAPI, flag: string, m: { id: string; title: string; note: string; icon: string }): void => { if (g.flag(flag)) return; g.setFlag(flag); g.unlock({ ...m, place: LUGAR }); };

  // ------------------------------------------------------------ a primeira vez
  let chegou = false;
  w.onUpdate(() => {
    if (chegou) return; chegou = true; const g = w.game; if (g.flag(ENTROU_NO_NOSSO)) return; g.setFlag(ENTROU_NO_NOSSO);
    void (async () => {
      const x = S.porta.x; g.lockPlayer(true); solta(g, x, S.fundo - 0.9, Math.PI);
      cam.cortar({ de: V(x + 0.5, 1.9, 6.9), para: V(0, 1.9, -2.4), fov: 50, fovEmPe: 70, fixa: true }); await t.esperar(1.3); await cam.ir(emPe() ? { de: V(1.2, 3.2, 8.2), para: V(-0.5, 1.6, 0.2), fov: 72, fixa: true } : { de: V(4.4, 3.2, 5.6), para: V(-0.5, 1.5, -1.2), fov: 56, fixa: true }, 3.4);
      await conversa(g, [[A, 'Tem uma janela de CORAÇÃO.'], [R, 'E um fogareiro vermelho.'], [A, 'E é tudo pequenininho!'], [R, 'Dá pra fritar um ovo sem sair da cama.'], [A, 'Então é perfeito.']]);
      solta(g, x + 0.1, S.fundo - 1.25, 0.2, 0.36); cam.cortar({ de: V(x + 0.75, 1.75, 5.3), para: V(x + 0.1, 1.38, 1.7), fov: 44, fovEmPe: 58, fixa: true }); await t.esperar(0.4);
      await conversa(g, [[R, 'Bem-vindo ao nosso chalé, bebito.'], [A, '"Nosso." Fala de novo.'], [R, 'Nosso.']]); g.soltarCoracoes(4);
      await devolver(g, 1.2); g.unlock({ id: 'chales-nosso', title: 'Nosso chalé', place: LUGAR, note: 'A chave era vermelha, a porta era vermelha e a janela era um coração. Ficou claro de quem era.', icon: '❤️' });
    })();
  });

  // ------------------------------------------------------------ a cama de retalhos
  const deitados = new THREE.Object3D(); deitados.position.set(C.x, 0.78, C.z + 0.7); deitados.rotation.x = -Math.PI / 2; w.root.add(deitados);
  const DE_CIMA: Tomada = { de: V(C.x - 0.1, 3.95, C.z + 1.1), para: V(C.x, 0.75, C.z - 0.02), fov: 44, fovEmPe: 56 }, ROSTOS: Tomada = { de: V(C.x - 0.05, 2.95, C.z + 0.4), para: V(C.x, 0.8, C.z - 0.4), fov: 42, fovEmPe: 54 }, DE_LADO: Tomada = { de: V(C.x - 1.75, 1.95, C.z + 0.35), para: V(C.x + 0.02, 0.88, C.z - 0.42), fov: 42, fovEmPe: 66 }; let noites = 0;
  w.interact({
    id: 'nosso:cama', x: C.x - 0.15, z: C.z + 1.95, radius: 1.15, label: 'Deitar na cama', icon: '🛏️',
    onInteract: async (g) => {
      const primeira = !g.flag('chales:nosso-cama'); g.lockPlayer(true); g.ridePlayer(deitados, V(-0.38, 0, 0), 1, 0); g.rideCompanion(deitados, V(0.38, 0, 0), 1, 0); g.setLying(true); g.som('sentar'); await cam.ir(DE_CIMA, 1.5);
      await conversa(g, primeira ? [[A, 'A colcha tem coração.'], [R, 'Um em cada três quadradinhos.'], [A, 'Você contou?'], [R, 'Eu tava deitado, não tinha mais nada pra fazer.']] : ([[[A, 'Escuta o rio.'], [R, 'Parece chuva que esqueceu de cair.'], [A, '…'], [A, 'Vou dormir em dois minutos.']], [[R, 'Você tá no meu lado.'], [A, 'A cama é pequena, os dois lados são meus.'], [R, 'E o meu?'], [A, 'O seu é EU.']]] as ReadonlyArray<readonly Fala[]>)[noites++ % 2]);
      for (;;) {
        const i = await g.ask('E agora?', ['Beijinho', 'Conchinha', 'Cochilar', 'Levantar']);
        if (i === 0) { await cam.ir(ROSTOS, 1.0); await g.beijarDeitados(); await t.esperar(1.2); await g.virarDeitados(false); await cam.ir(DE_CIMA, 1.0); }
        else if (i === 1) { await g.deitarDeConchinha(R); await cam.ir(DE_LADO, 1.2); await conversa(g, [[A, 'Aqui cabe certinho.'], [R, 'Foi feita pra isso.']]); await t.esperar(1.5); await g.virarDeitados(false); await cam.ir(DE_CIMA, 1.0); }
        else if (i === 2) { await g.escurecerTela(true, 'sono'); await t.esperar(2.2); await g.escurecerTela(false); await conversa(g, [[R, 'Você falou dormindo.'], [A, 'O que eu falei?'], [R, '"Bota o baiacu na minha conta."']]); }
        else break;
      }
      g.setLying(false); solta(g, C.x - 0.3, C.z + 2.0, 0.2, 0.4); await devolver(g);
      lembrar(g, 'chales:nosso-cama', { id: 'chales-nosso-cama', title: 'Um em cada três', note: 'A colcha de retalhos tem um coração em cada três quadradinhos. O Renan contou.', icon: '🛏️' });
    },
  });

  // ------------------------------------------------------------ o sofazinho, com o fogareiro
  const F = S.sofa, sofa = new THREE.Object3D(); sofa.position.set(F.x, F.assento - 0.53 + 0.06, F.z); sofa.rotation.y = F.giro; w.root.add(sofa); let sentou = 0;
  const PAPOS: ReadonlyArray<readonly Fala[]> = [[[R, 'O fogareiro estala na hora certa.'], [A, 'Que hora?'], [R, 'Na hora em que ninguém tá falando.']], [[A, 'Se a gente tivesse um chalé, como ia chamar?'], [R, 'Chalé dos Bebitos.'], [A, 'Já tá escrito na minha cabeça, com plaquinha e tudo.']], [[A, 'Chega pra cá.'], [R, 'Eu já tô encostado.'], [A, 'Mais.']]];
  w.interact({
    id: 'nosso:sofa', x: F.x + Math.sin(F.giro) * 0.95, z: F.z + Math.cos(F.giro) * 0.95 + 0.1, radius: 1.0, label: 'Sentar no sofazinho', icon: '🔥',
    onInteract: async (g) => {
      g.lockPlayer(true); g.ridePlayer(sofa, V(-0.37, 0, 0.02), 1, 0.12); g.rideCompanion(sofa, V(0.37, 0, 0.02), 1, -0.12); g.setSitting(true); g.som('sentar'); await cam.ir({ de: V(F.x + 3.0, 1.75, F.z + 0.55), para: V(F.x + 0.1, 0.95, F.z - 0.08), fov: 44, fovEmPe: 56 }, 1.4);
      await conversa(g, PAPOS[sentou++ % PAPOS.length]); g.aconchegar(true); await t.esperar(2); while (await g.ask('Ficar mais um pouco?', ['Ficar', 'Levantar']) === 0) await t.esperar(4);
      g.aconchegar(false); g.setSitting(false); solta(g, -1.0, 0.75, 0.5, 0.4); await devolver(g); lembrar(g, 'chales:nosso-sofa', { id: 'chales-nosso-sofa', title: 'O estalo', note: 'Um sofá pra dois, um fogo pra um e meio, e ninguém com pressa.', icon: '🔥' });
    },
  });

  // ------------------------------------------------------------ a cesta, a cozinha e o livro de visitas
  const olhar = (id: string, x: number, z: number, raio: number, label: string, icon: string, lugar: readonly [number, number, number, number?], tomada: Tomada, falas: ReadonlyArray<readonly Fala[]>, fim?: (g: GameAPI) => void): void => {
    let vez = 0; w.interact({ id, x, z, radius: raio, label, icon, onInteract: async (g) => { g.lockPlayer(true); solta(g, lugar[0], lugar[1], lugar[2], lugar[3]); await cam.ir(tomada, 1.2); await t.esperar(0.2); await conversa(g, falas[vez++ % falas.length]); fim?.(g); await devolver(g); } });
  };
  const M = S.mesa, L = S.livro, K = -S.meia + 0.34;
  olhar('nosso:cesta', M.x - 0.15, M.z + 1.0, 0.95, 'Abrir a cesta de boas-vindas', '🧺', [M.x - 0.1, M.z - 0.98, 0.12, 0.4], { de: V(M.x - 0.5, 2.0, M.z + 2.7), para: V(M.x - 0.02, 1.05, M.z - 0.3), fov: 44, fovEmPe: 58, fixa: true }, [
    [[A, 'Biscoito!'], [R, 'Tem um cartão. "Bem-vindos. Os biscoitos são em forma de estrela."'], [R, '"Em forma de peixe eu não consigo. Assinado, Aquino."'], [A, 'Ele não morde nem biscoito.'], [R, 'Tem um P.S.: "O peixe-boi não é peixe. Atenciosamente, Nemésio."']], [[A, 'Sobrou uma estrela.'], [R, 'Metade pra cada um.'], [A, 'Estrela não divide em dois.'], [R, 'Você tá inventando regra pra comer inteira.']]],
  (g) => { g.som('pegar'); lembrar(g, 'chales:nosso-cesta', { id: 'chales-nosso-cesta', title: 'Biscoito de estrela', note: 'O dono do condomínio não come peixe nem quando é biscoito. A gente agradeceu de boca cheia.', icon: '🧺' }); });
  olhar('nosso:cozinha', K + 0.95, 1.95, 0.95, 'Mexer na cozinha', '🍳', [K + 0.98, 1.98, 1.35, emPe() ? 0.56 : 0.74], emPe() ? { de: V(K + 5.0, 2.0, 2.6), para: V(K + 0.6, 1.0, 1.98), fov: 64, fixa: true } : { de: V(K + 4.1, 1.95, 2.75), para: V(K + 0.45, 1.05, 1.95), fov: 42, fixa: true }, [
    [[R, 'Uma panela, uma boca e uma colher.'], [A, 'Uma colher?'], [R, 'A gente reveza.'], [A, 'Eu começo.']], [[A, 'O que dá pra cozinhar aqui?'], [R, 'Um macarrão. UM. No singular.'], [A, 'Romântico. Igual àquele filme.'], [R, 'A gente puxa cada um de uma ponta?'], [A, 'Eu mordo rápido, já aviso.']]]);
  let lido = 0; const LIVRO: ReadonlyArray<readonly [string, string]> = [['“Ótimo rio. Comemos três cadeiras e pedimos desculpa por duas.”', 'Família do dique'], ['“Fiz silêncio depois das dez. Foi difícil. Eu ronco.”', 'Um urso que não quis se identificar'], ['“Vim por uma noite. Já faz tempo.”', 'sem nome, último chalé'], ['“Aqui nasce uma curiosidade por minuto.”', 'N.']];
  w.interact({
    id: 'nosso:livro', x: L.x - 0.85, z: L.z + 0.1, radius: 0.9, label: 'Livro de visitas', icon: '📖',
    onInteract: async (g) => {
      g.lockPlayer(true); solta(g, L.x - 0.76, 0.08, Math.PI / 2 + 0.3, 0.4); await cam.ir({ de: V(L.x + 2.3, 2.05, L.z + 1.7), para: V(L.x - 0.62, 1.12, L.z + 0.28), fov: 40, fovEmPe: 54, fixa: true }, 1.2); g.som('folhear');
      const [texto, quem] = LIVRO[lido % LIVRO.length]; await conversa(g, [[R, texto], [A, 'Quem escreveu?'], [R, `Tá assinado: "${quem}".`]]); await conversa(g, ([[[A, 'Os castores passaram por aqui.'], [R, 'Isso explica a cadeira bamba.']], [[A, 'É o seu Aquino.'], [R, 'Claro que é o seu Aquino.']], [[A, 'O da luz acesa…'], [R, 'Vira a página, vira a página.']], [[A, 'O Nemésio tem CANETA?'], [R, 'E escreve embaixo d\'água. Melhor não perguntar.']]] as ReadonlyArray<readonly Fala[]>)[lido++ % 4]);
      if (!g.flag('chales:nosso-livro')) { g.som('rabisco'); await conversa(g, [[A, 'Agora a gente. Escreve aí.'], [R, 'O quê?'], [A, '"Ari e Renan. A janela é um coração. Voltaremos."']]); }
      lembrar(g, 'chales:nosso-livro', { id: 'chales-nosso-livro', title: 'Voltaremos', note: 'Assinamos o livro de visitas. Logo embaixo de alguém que chegou por uma noite e não foi mais embora.', icon: '📖' }); await devolver(g);
    },
  });

  // ------------------------------------------------------------ o guarda-roupa, no canto debaixo do telhado
  const G = S.armario;
  guardaRoupaNoChale(w, { cam, t }, {
    id: 'nosso:guarda-roupa', x: G.x + 0.1, z: G.z + 0.95, raio: 0.95, peca: armario, nota: 2.1, vao: VAO_DO_RANCHO,
    cena: () => emPe() ? { dupla: [[G.x - 0.15, G.z + 1.2], [G.x + 0.62, G.z + 1.25]], olham: [G.x + 0.1, G.z], tomada: { de: V(G.x + 0.75, 2.95, G.z + 3.35), para: V(G.x + 0.02, 1.32, G.z + 0.1), fovEmPe: 58, fixa: true } }
      : { dupla: [[G.x + 0.95, G.z + 1.3], [G.x + 1.6, G.z + 1.6]], olham: [G.x + 0.1, G.z + 0.35], tomada: { de: V(G.x - 0.2, 1.95, G.z + 3.3), para: V(G.x + 0.5, 1.2, G.z + 0.3), fov: 50, fixa: true } },
    falas: [[A, 'As nossas roupas já tão aqui!'], [R, 'Quem trouxe?'], [A, 'Tem serragem no cabide.'], [R, 'Foram os castores.'], [A, 'Tem uma gaveta só de meia sem par.'], [R, 'Essa a gente trouxe de casa.']],
    flag: 'chales:nosso-guarda-roupa', memoria: { id: 'chales-nosso-guarda-roupa', title: 'Meias sem par', place: LUGAR, note: 'Uma gaveta do Ari, uma do Renan e uma das meias que perderam o par. A terceira é a mais cheia.', icon: '🧦' },
  });
}
