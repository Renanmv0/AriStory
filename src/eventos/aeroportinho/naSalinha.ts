import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { Caramelo } from '../../entities/bichos/aeroportinho/Caramelo';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { assinarOLivro, SALINHA as M, type Alfandega } from '../../world/aeroportinho/salinha';
import { sentarAqui, type CameraDePerto, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { A, CARAMELO as C, conversa, R, type Fala } from '../aeroporto/prosa';
import { dePosto } from '../aeroporto/turmaDoSaguao';
import { CARIMBADOS, CENA_DO_AEROPORTINHO } from '../ViagemDosBebitos';
import { EmCena, type Passo } from './oCaramelo';

/**
 * O QUE ACONTECE NA SALINHA: bate-se o sininho da alfândega e o Caramelo vem correndo de quatro lá de fora, levanta, troca o
 * chapéu e grita "Próximo!". No café é o "primo legal". As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), LUGAR = 'O aeroportinho';
const PROVOU = 'viagem:provou-o-cafe', ASSINOU = 'viagem:assinou-o-livro', ACHOU = 'viagem:achou-a-meia';

/** o que fica na página, na ordem das três escolhas */
const ESCRITOS: ReadonlyArray<readonly string[]> = [['hoje', 'Acertamos o', 'aeroporto.', 'Gostamos.', 'Ari e Renan'], ['hoje', '', 'Voltaremos.', '', 'Ari e Renan'], ['hoje', '', '♥', '', 'Ari e Renan']];

export function montarASalinha(w: WorldBuilder, { t, cam, alfandega }: { t: Relogio; cam: CameraDePerto; alfandega: Alfandega }): void {
  const caramelo = dePosto<Caramelo>(w, 'caramelo', M.portas[0], M.fundo + 1.6, Math.PI), ele = new EmCena(caramelo, t); caramelo.vestir('malas', true); caramelo.group.visible = false;
  const Z = M.fundo, AL = M.alfandega, CF = M.cafe, CX = M.caixote;
  const T = {
    ele: { de: V(-2.5, 1.62, 0.25), para: V(-3.45, 1.26, -2.0), fov: 42, fovEmPe: 58, fixa: true }, dois: { de: V(-2.3, 1.6, -2.35), para: V(-3.62, 1.08, -0.35), fov: 46, fovEmPe: 62, fixa: true }, sino: { de: V(-1.75, 1.75, 0.95), para: V(-3.3, 0.95, -1.2), fov: 48, fovEmPe: 62, fixa: true }, porta: { de: V(-1.3, 1.5, -0.9), para: V(-3.45, 0.7, 2.3), fov: 54, fovEmPe: 70, fixa: true },
    cafe: { de: V(1.55, 1.7, 0.75), para: V(3.16, 1.2, -1.5), fov: 46, fovEmPe: 58, fixa: true }, cafeDois: { de: V(2.0, 1.62, -2.0), para: V(3.4, 1.08, -0.1), fov: 48, fovEmPe: 64, fixa: true },
  } satisfies Record<string, Tomada>;
  const por = (g: GameAPI, eu: readonly [number, number], par: readonly [number, number], olham: readonly [number, number]): void => { const giro = (q: readonly [number, number]): number => Math.atan2(olham[0] - q[0], olham[1] - q[1]); g.freeCompanion(); g.releasePlayer(eu[0], eu[1], giro(eu)); g.releaseCompanion(par[0], par[1], giro(par)); g.lockPlayer(true); g.holdCompanion(olham[0], olham[1]); };
  const naAlfandega = (g: GameAPI): void => por(g, [AL.x + 0.12, -0.42], [AL.x - 0.68, -0.38], [AL.x + 0.15, M.dele.z]), noCafe = (g: GameAPI): void => por(g, [3.35, -0.05], [4.2, 0.02], [M.noCafe.x, M.noCafe.z]);
  const patas = (n: number): void => { for (let i = 0; i < n; i++) void t.esperar(i * 0.13).then(() => w.game.som('passo', i)); };
  /** entra correndo pela porta e vai para trás do balcão */
  const entrar = async (g: GameAPI, onde: 'alfandega' | 'cafe'): Promise<void> => {
    const c = caramelo; c.group.position.set(M.portas[0], 0, Z + 0.4); c.group.rotation.y = Math.PI; c.group.visible = true; patas(onde === 'cafe' ? 26 : 15);
    const q = onde === 'alfandega' ? M.dele : M.noCafe, lado = q.x + (onde === 'alfandega' ? CX.lado : -CX.lado);
    if (onde === 'alfandega') await ele.correr([[-2.0, 1.2], [-2.05, -1.7], [lado, q.z]], 0.12); else await ele.correr([[-1.6, 1.5], [1.35, 1.0], [1.6, -1.6], [lado, q.z]], 0.1, undefined, 4.2);
    g.som('passo', 3); await ele.pular(q.x, CX.alto, q.z); c.encarar(q.x + 0.6, q.z + 5); await ele.vestir(onde);
  };
  const sair = async (): Promise<void> => { patas(12); void ele.pular(M.dele.x + CX.lado, 0, M.dele.z).then(() => ele.correr([[-2.05, -1.7], [-2.0, 1.2], [M.portas[0], Z + 0.5]], 0, undefined, 4)).then(() => { caramelo.group.visible = false; }); await t.esperar(0.9); };
  const fim = async (g: GameAPI): Promise<void> => { await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); };

  // ================================================================== a alfândega
  const DE_NOVO: ReadonlyArray<readonly Passo[]> = [
    [[C, 'Próximo!', 'esperar'], [R, 'Somos nós de novo.'], [C, 'Rostos conhecidos. Suspeito.', 'procurar'], [A, 'Você acabou de carimbar a gente.'], [C, 'Era meu primo.', 'orgulho']],
    [[C, 'Alguma coisa a declarar?', 'esperar'], [A, 'A mesma de antes.'], [C, 'Ainda?', 'susto'], [A, 'Ainda.'], [C, 'Eu carimbo de novo. Esse eu carimbo quantas vezes precisar.', 'carimbar']],
    [[C, 'Trazem frutas, plantas ou esquilos?', 'procurar'], [R, 'Não.'], [C, 'Nenhum esquilo?', 'susto'], [R, 'Nenhum.'], [C, '…Que pena.', 'esperar']],
  ];
  let vezes = 0;
  const alfa = w.interact({
    id: 'aeroportinho:alfandega', x: AL.x + 0.2, z: -0.45, radius: 1.15, label: 'Bater o sininho', icon: '🛎️', highlight: alfandega.group, priority: 1,
    onInteract: async (g) => {
      const primeira = !g.flag(CARIMBADOS); alfa.enabled = false; g.lockPlayer(true); naAlfandega(g); await cam.ir(T.sino, 1.1); alfandega.tocar(); g.som('sininhoDaCalha', 2); await t.esperar(0.8);
      if (primeira) await conversa(g, [[A, 'Ninguém.'], [R, 'Calma. Escuta.']]); cam.cortar(T.porta); await entrar(g, 'alfandega'); cam.cortar(T.ele);
      if (!primeira) { await ele.falas(g, DE_NOVO[vezes++ % DE_NOVO.length]); await sair(); await fim(g); alfa.enabled = true; return; }
      await ele.falas(g, [[C, 'PRÓXIMO!', 'orgulho']]); cam.cortar(T.dois); await ele.falas(g, [[R, 'Só tem a gente.']]); cam.cortar(T.ele); await ele.falas(g, [[C, 'Então vai ser rapidinho. Próximo!', 'esperar']]);
      cam.cortar(T.dois); await ele.falas(g, [[A, 'Moço, você não é o que parou o avião?']]); cam.cortar(T.ele); await ele.falas(g, [[C, 'Eu? Não. Aquele é o meu primo.', 'esperar']]); cam.cortar(T.dois); await ele.falas(g, [[R, 'E o das malas?']]); cam.cortar(T.ele); await ele.falas(g, [[C, 'Primo também. Família grande.', 'orgulho']]);
      cam.cortar(T.dois); await ele.falas(g, [[A, 'Vocês são iguaizinhos.']]); cam.cortar(T.ele); await ele.falas(g, [[C, 'Ele é mais alto. Motivo da viagem?', 'procurar']]); cam.cortar(T.dois); await ele.falas(g, [[R, 'Descansar.']]);
      cam.cortar(T.ele); caramelo.tarefa = 'carimbar'; alfandega.bater(); await t.esperar(0.4); g.som('martelo'); await cam.tremer(0.25, 0.5); await ele.falas(g, [[C, 'DESCANSAR. Aprovado. E o senhor de cachinho, alguma coisa a declarar?', 'esperar']]);
      cam.cortar(T.dois); await ele.falas(g, [[A, 'Só uma. Eu amo ele.'], [R, 'Bebito…']]); g.soltarCoracoes(2); await t.esperar(0.6); cam.cortar(T.ele); caramelo.tarefa = 'susto'; await t.esperar(0.9);
      await ele.falas(g, [[C, 'Isso aí não paga imposto.', 'esperar']]); caramelo.tarefa = 'carimbar'; alfandega.bater(); await t.esperar(0.4); g.som('martelo'); await cam.tremer(0.25, 0.7); await t.esperar(0.4); await ele.falas(g, [[C, 'Dois adultos e um amor. Carimbados!', 'orgulho'], [C, 'O café é ali, o táxi é na rua. Fala com o meu primo.', 'apontar']]);
      cam.cortar(T.dois); await ele.falas(g, [[R, 'Qual primo?']]); cam.cortar(T.ele); await ele.falas(g, [[C, 'Qualquer um.', 'continencia']]); g.setFlag(CARIMBADOS); await sair(); await fim(g); alfa.enabled = true;
      g.unlock({ id: 'viagem-alfandega', title: 'Nada a declarar, só uma coisa', place: LUGAR, note: 'Dois adultos e um amor, carimbados. Isso aí não paga imposto.', icon: '🛂' });
    },
  });

  // ================================================================== o café
  const PRATOS: ReadonlyArray<{ rotulo: string; falas: readonly Passo[]; som: 'despejar' | 'nhac' }> = [
    { rotulo: 'Café no coador', som: 'despejar', falas: [[C, 'Café coado na meia.', 'servir'], [A, 'Na MEIA?'], [C, 'No coador. A gente chama de meia. A meia mesmo tá no mastro.', 'esperar'], [R, '…Tá uma delícia.'], [A, 'Me dá um gole. Dois. Agora esse é o meu.']] },
    { rotulo: 'Bolo de fubá', som: 'nhac', falas: [[C, 'Bolo de fubá! Saiu agora.', 'servir'], [R, 'Agora quando?'], [C, 'Agora de manhã. Aqui o agora é comprido.', 'esperar'], [A, 'Renan, tem gosto de casa de vó.'], [C, 'É da minha vó. Ela é o cozinheiro.', 'orgulho'], [R, 'Ela é você?'], [C, 'Ela é prima.', 'procurar']] },
    { rotulo: 'Pão de queijo', som: 'nhac', falas: [[C, 'Quantos?', 'servir'], [A, 'Um.'], [R, 'Ele quer cinco.'], [C, 'Eu já tinha posto seis.', 'orgulho'], [A, 'Eu gostei desse primo.']] },
  ];
  const PAGAR: ReadonlyArray<readonly Passo[]> = [
    [[C, 'Agora o pagamento: uma prosa. Uma coisa boa que um faz pelo outro.', 'esperar'], [R, 'Ele conversa com as malas para elas não ficarem com medo.'], [A, 'Ele finge que não viu e depois faz igual.'], [C, 'Tá pago. Tá até com troco.', 'orgulho']],
    [[C, 'Uma prosa, por favor. Como foi a viagem?', 'esperar'], [A, 'Ele segurou a minha mão o voo inteiro.'], [R, 'Você que segurou a minha.'], [C, 'As duas histórias valem. Obrigado pela preferência.', 'continencia']],
    [[C, 'Hoje a prosa é minha. Posso?', 'cochichar'], [A, 'Pode!'], [C, 'Em 1987 pousou um avião aqui. Eu era deste tamanhinho.', 'apontar'], [C, 'Eu falei: se vier outro, tem que ter gente esperando. E fiquei.', 'orgulho'], [R, '…'], [A, 'Eu vou abraçar esse cachorro.']],
  ];
  let cafes = 0;
  w.interact({
    id: 'aeroportinho:cafe', x: CF.x - 0.15, z: -0.12, radius: 1.35, label: 'Pedir um café', icon: '☕',
    onInteract: async (g) => {
      if (!g.flag(CARIMBADOS)) { await conversa(g, [[A, 'Bolo. Renan, tem BOLO.'], [R, 'Primeiro o carimbo, bebito. Tem um sininho ali na mesa.']]); return; }
      g.lockPlayer(true); noCafe(g); await cam.ir(T.cafe, 1.1); if (!cafes && !g.flag(PROVOU)) await conversa(g, [[A, 'Ô de casa!']]); await entrar(g, 'cafe'); if (!g.flag(PROVOU)) { await ele.falas(g, [[C, 'Pois não, meus queridos?', 'servir']]); cam.cortar(T.cafeDois); await ele.falas(g, [[R, 'Você não é o da alfândega?']]); cam.cortar(T.cafe); await ele.falas(g, [[C, 'Aquele é muito sério. Eu sou o primo legal.', 'orgulho']]); }
      else await ele.falas(g, ([[[C, 'Voltaram! O fogão não deixou o café esfriar.', 'servir']], [[C, 'O de sempre?', 'esperar'], [A, 'A gente já tem “o de sempre”!']]] as ReadonlyArray<readonly Passo[]>)[cafes % 2]);
      const i = await g.ask('O cheiro do café já é metade do café.', [...PRATOS.map((p) => p.rotulo), 'Só uma prosa']); if (i < 3) { g.som(PRATOS[i].som); caramelo.tarefa = 'servir'; await t.esperar(0.7); await ele.falas(g, PRATOS[i].falas); }
      cam.cortar(T.cafe); await ele.falas(g, PAGAR[cafes % PAGAR.length]); cafes++; patas(12); caramelo.tarefa = 'acenar'; await t.esperar(0.5); void ele.pular(M.noCafe.x - CX.lado, 0, M.noCafe.z).then(() => ele.correr([[1.6, -1.6], [1.35, 1.0], [-1.6, 1.5], [M.portas[0], Z + 0.5]], 0, undefined, 4.4)).then(() => { caramelo.group.visible = false; }); await t.esperar(0.8); await fim(g);
      if (!g.flag(PROVOU)) { g.setFlag(PROVOU); g.unlock({ id: 'viagem-cafe-da-cidadezinha', title: 'Café pago com prosa', place: LUGAR, note: 'Fogão a lenha, bolo de fubá e o primo legal. O troco também veio em prosa.', icon: '☕' }); }
    },
  });

  // ================================================================== a espera e as coisas de ler
  sentarAqui(w, { id: 'aeroportinho:sofa', x: M.sofa.x, z: M.sofa.z + 0.12, rot: 0, assento: M.sofa.assento, meia: 0.46, raio: 1.15, frente: 0.95, label: 'Sentar no sofá', icon: '🛋️', falas: [[A, 'Renan, eu não levanto mais daqui.'], [R, 'A gente ainda nem chegou.'], [A, 'Então deixa eu não levantar só um pouquinho.'], [R, 'Encosta. Eu te chamo.'], [R, 'No outro aeroporto tinha oito portões.'], [A, 'E nenhum tinha manta de retalho.']] });
  const ver = (id: string, x: number, z: number, raio: number, label: string, icon: string, tomada: Tomada, lugar: readonly [number, number, number, number], rodas: ReadonlyArray<readonly Fala[]>, depois?: (g: GameAPI, vez: number) => Promise<void>): void => { let n = 0; w.interact({ id: `aeroportinho:${id}`, x, z, radius: raio, label, icon, onInteract: async (g) => { g.lockPlayer(true); por(g, [lugar[0], lugar[1]], [lugar[2], lugar[3]], [tomada.para.x, tomada.para.z]); await cam.ir(tomada, 1.1); const v = n++; await conversa(g, rodas[v % rodas.length]); await depois?.(g, v); await fim(g); } }); };
  ver('radio', 0.75, -0.75, 0.6, 'Ligar o rádio', '📻', { de: V(0.95, 1.15, 0.45), para: V(-0.05, 0.6, -1.0), fov: 42, fixa: true }, [1.6, -0.4, 1.8, -1.2], [[[C, '(no rádio) Boa tarde, ouvintes! Aqui é o Caramelo, direto da torre!'], [A, 'É ele DE NOVO.'], [C, '(no rádio) É o meu primo!'], [R, 'Ele escutou?!']], [[C, '(no rádio) E agora o trânsito: tem um táxi. Está parado.'], [R, 'Informação é tudo.']], [[C, '(no rádio) Previsão do tempo: a meia tá virada pra cá.'], [A, 'E isso é bom?'], [C, '(no rádio) É ótimo.']]]);
  ver('achados', M.achados.x + 0.95, M.achados.z, 0.75, 'Ver os achados e perdidos', '🧦', { de: V(-3.75, 1.35, 2.1), para: V(-5.2, 0.42, 1.3), fov: 42, fixa: true }, [-3.4, 1.3, -3.5, 0.5], [[[A, 'Um guarda-chuva, uma sanfoninha… e uma meia só.'], [R, 'Listrada de laranja.'], [A, 'Renan. RENAN. É o OUTRO PÉ!'], [R, 'A biruta tem par.'], [A, 'Ela tá lá no mastro sem saber.']], [[A, 'A gente conta pra ela?'], [R, 'Pra meia?'], [A, 'É.']]], async (g) => { if (!g.flag(ACHOU)) { g.setFlag(ACHOU); g.unlock({ id: 'viagem-meia', title: 'O outro pé da biruta', place: LUGAR, note: 'Um está no mastro medindo o vento. O outro está na caixa, esperando.', icon: '🧦' }); } });
  ver('voos', -M.meia + 0.75, -0.55, 0.7, 'Ler o quadro de voos', '🛬', { de: V(-3.3, 1.75, -0.25), para: V(-5.8, 1.86, -1.25), fov: 46, fovEmPe: 72, fixa: true }, [-4.5, 0.7, -5.2, 1.1], [[[A, '“O avião de vocês. CHEGOU”, com três exclamações.'], [R, 'E a partida: “quando vocês quiserem”.'], [A, 'Esse é o melhor aeroporto do mundo.']]]);
  ver('retratos', -1.15, -1.75, 0.55, 'Olhar as fotos de 1987', '🖼️', { de: V(-0.75, 1.75, -1.15), para: V(-1.7, 1.7, -Z), fov: 46, fixa: true }, [-1.4, -1.0, -2.2, -1.3], [[[R, '“O voo. 1987.” A cidade inteira na pista.'], [A, 'E esse filhotinho com uma meia na boca?'], [R, '“Achei a meia.”'], [A, 'É ELE!'], [R, 'Ou um primo.']]]);
  ver('livro', M.livro.x - 0.55, M.livro.z + 0.3, 0.8, 'Ver o livro de visitas', '📖', { de: V(4.35, 1.75, 1.95), para: V(5.15, 0.98, 1.2), fov: 40, fixa: true }, [3.8, 1.5, 4.7, 2.5], [[[R, 'Só tem uma assinatura. Seu Joaquim, 1987.'], [A, '“Errei o aeroporto. Gostei.”']], [[A, 'A nossa tá linda aqui.'], [R, 'Dobrou o número de visitas.']]], async (g) => { if (g.flag(ASSINOU)) return; const i = await g.ask('O que os dois escrevem?', ['“Acertamos o aeroporto. Gostamos.”', '“Voltaremos.”', 'Um coração']); g.som('rabisco'); await t.esperar(0.4); g.som('rabisco', 2); g.setFlag(`${ASSINOU}-${i}`); assinarOLivro(ESCRITOS[i]); await conversa(g, i === 2 ? [[A, 'Ficou torto.'], [R, 'Ficou nosso.']] : [[A, 'Assina você também.'], [R, 'Já assinei. Do lado do teu.']]); g.setFlag(ASSINOU); g.unlock({ id: 'viagem-livro-de-visitas', title: 'A segunda assinatura', place: LUGAR, note: 'Em trinta e tantos anos, o livro tinha uma página. Agora tem duas.', icon: '📖' }); });

  const escrito = ESCRITOS.findIndex((_, i) => w.game.flag(`${ASSINOU}-${i}`)); if (escrito >= 0) assinarOLivro(ESCRITOS[escrito]);

  // ================================================================== as portas
  w.door({ x: M.portas[0], z: Z - 0.35, radius: 0.85, to: CENA_DO_AEROPORTINHO, entry: 'pista', label: 'Sair pro campo', icon: '✈️' });
  const rua = w.door({ x: M.portas[1], z: Z - 0.35, radius: 0.85, to: CENA_DO_AEROPORTINHO, entry: 'rua', label: 'Sair pra rua', icon: '🚕' });
  const falta = w.interact({ id: 'aeroportinho:falta-o-carimbo', x: M.portas[1], z: Z - 0.35, radius: 0.85, label: 'Sair pra rua', icon: '🚕', onInteract: async (g) => { await conversa(g, [[R, 'Tem um papel na porta: “sem carimbo não vale”.'], [A, 'Não vale o quê?'], [R, 'Não diz. Vamos bater o sininho.']]); } });
  w.onUpdate(() => { const ok = w.game.flag(CARIMBADOS); rua.enabled = ok; falta.enabled = !ok; });
}
