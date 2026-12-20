import { ARI, RENAN } from '../../characters/cast';
import * as T from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import type { TiaLiz } from '../../entities/bichos/TiaLiz';
import type { Valentina } from '../../entities/bichos/Valentina';
import { fundir } from '../../world/fundir';
import { PALETTE as P } from '../../palette';
import { embrulho, sacoDePresentes } from '../../world/natal/papaiNoel';
import { PRESENTES_DA_TURMA, cadernoDeFigurinos } from '../../world/natal/presentesDaTurma';
import { CADERNO_DE_FIGURINOS, guardarLook, nuvemDeBrilho, trocarLook } from '../figurinos';
import { SACO_DA_ESCOLA } from '../Natal';
import type { Noel } from '../../entities/bichos/Noel';
import { entradaDoNoel, type EntradaDoNoel } from './entradaDoNoel';
import { PONTA_DA_MESA_ANDOU } from './mesaDaCeia';

/*
 * A NOITE DOS PRESENTES NA CEIA (`docs/NATAL.md`, §2): depois do brinde, o
 * Noel some da mesa e volta pela árvore de Natal vestido de Papai Noel, com o
 * saco de presentes da dupla nas costas. Ele entrega, rápido, os presentes da
 * turma da escola — o embrulho voa do saco até a mesa de quem ganha, a tampa
 * salta, o presente sobe com brilho, a pessoa reage e diz UMA frase — e por
 * último sai o embrulho da Estella para a dupla: o CADERNO DE FIGURINOS, que
 * liga o sistema de roupas da turma (`eventos/figurinos.ts`).
 *
 * Depois da noite, os presentes ficam nas mesas (`presentesNasMesas`) e o
 * Noel continua de Papai Noel (o primeiro look do caderno).
 */

/** os presentes da escola já foram entregues (ficam nas mesas) */
export const PRESENTES_DA_ESCOLA = 'natal:2026:presentes-da-escola';

type Vista = { alvo: T.Vector3; de: T.Vector3; abre?: number };
interface Modelo { group: T.Group; gesticular(d: number): void; irPara(x: number, z: number, v?: number): Promise<void>; encarar(x: number, z: number): void }

export interface CenaDaCeia {
  g: GameAPI;
  w: WorldBuilder;
  destaques: Map<string, Modelo>;
  lugares: Map<string, T.Vector3>;
  vista(x: number, y: number, z: number, dx: number, dy: number, dz: number, abre?: number): Vista;
  camera(a: Vista, b?: Vista, t?: number, arco?: number): void;
  mover(a: Vista, b: Vista, tempo?: number): Promise<void>;
  animar(dur: number, pose: (k: number) => void): Promise<void>;
  viva(): boolean;
  /** acorda os convidados que são fundo (só durante a noite); devolve o que os põe para dormir de novo */
  acordar(ids: readonly string[]): () => void;
}

/** as etiquetas dos bichos e as fichas da ceia */
const FICHA: Record<string, string> = {
  'tia-liz': 'tializ', luna: 'luna', sol: 'sol', estrella: 'estrella', flynn: 'flynn', rocco: 'rocco', valentina: 'valentina', pietro: 'pietro',
};

/** o papel e a fita de cada embrulho (as cores da toalha e dos cachecóis) */
const EMBRULHOS: Array<[number, number]> = [
  [P.papaiNoelVeludo, P.fivelaDourada], [P.cachecolPinho, P.peluciaBranca], [P.fivelaDourada, P.papaiNoelVeludo], [P.capaDeLua, P.luaDourada],
];

const ALTURA_DA_MESA = 0.605;
const suave = (t: number): number => T.MathUtils.smoothstep(t, 0, 1);

/** onde cada presente pousa: na frente do lugar de quem ganha, na beira da mesa */
function pontoNaMesa(c: CenaDaCeia, etiqueta: string): T.Vector3 {
  const l = c.lugares.get(FICHA[etiqueta])!;
  // a Tia Liz tem a tres leches e o pan de jamón dos dois lados: o presente fica entre eles
  const dx = etiqueta === 'tia-liz' ? 0.04 : 0;
  return new T.Vector3(l.x + dx, ALTURA_DA_MESA, -3.0);
}

/** como o presente fica deitado na mesa (giro e leve inclinação, para não parecer alinhado à régua) */
function deitar(item: T.Object3D, etiqueta: string): void {
  const k = Object.keys(FICHA).indexOf(etiqueta);
  item.rotation.set(0, 0.5 + k * 0.7, 0);
}

/**
 * Os presentes nas mesas, depois da noite (uma malha por material: é fundo,
 * ninguém mexe neles depois).
 */
export function presentesNasMesas(c: CenaDaCeia): void {
  if (!c.g.flag(PRESENTES_DA_ESCOLA)) return;
  const grupo = new T.Group();
  grupo.name = 'presentes-nas-mesas';
  for (const etiqueta of Object.keys(FICHA)) {
    const item = PRESENTES_DA_TURMA[etiqueta]();
    item.position.copy(pontoNaMesa(c, etiqueta));
    deitar(item, etiqueta);
    grupo.add(item);
  }
  c.w.add(fundir(grupo));
}

/** o bicho de um modelo da ceia */
const bicho = (m: Modelo | undefined): Bicho | undefined => m?.group.userData.bicho as Bicho | undefined;

/**
 * A NOITE INTEIRA. A dupla já está posada na frente da mesa (`comCamera` com
 * `posar`), e quem chama garante a câmera de volta no fim.
 */
export async function noiteDosPresentes(c: CenaDaCeia): Promise<void> {
  const { g, w, destaques, vista, camera, mover, animar } = c;
  const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
  const modeloDoNoel = destaques.get('noel');
  const noel = bicho(modeloDoNoel);
  if (!modeloDoNoel || !noel) return;
  const assento = { p: noel.group.position.clone(), giro: noel.group.rotation.y };
  const soltos: T.Object3D[] = [];
  const saco = sacoDePresentes(0.5);
  saco.name = 'saco-de-presentes';
  const PALCO = { x: -1.95, z: 1.62 };
  let terminou = false;
  let entrada: EntradaDoNoel | null = null;
  // a turma da escola acorda (de fundo para viva) só durante a noite, para reagir ao presente
  const dormir = c.acordar(['luna', 'sol', 'estrella', 'flynn', 'rocco', 'valentina', 'pietro']);
  try {
    // ------------------------------------------------- a cadeira vazia
    const cadeira = vista(assento.p.x, 0.9, assento.p.z, 0.55, 0.55, 2.0);
    camera(cadeira);
    // a cadeira dele ficou vazia a noite inteira (ele só aparece agora, pela árvore)
    noel.group.visible = false;
    // a entrada é montada já aqui (tudo escondido até ela tocar): o teste para o relógio dela antes de passar a fala
    entrada = entradaDoNoel(c, noel as Noel, saco, cadeira);
    await g.say('A cadeira do Noel ficou vazia a noite toda… Cadê ele?', RENAN.name);
    if (!c.viva()) return;

    // ------------------------------------------------- ele volta pela árvore
    trocarLook(noel, 'papai-noel');
    noel.levantar();
    noel.group.position.set(-7.05, 0, -4.55);
    noel.group.rotation.y = 0.2;
    noel.group.visible = true;
    // o saco nas costas, um tico de lado (a cauda aparece por cima dele)
    noel.group.add(saco);
    saco.position.set(-0.36, 0.08, -0.12);
    saco.rotation.set(0.18, 0.4, 0.42);
    saco.scale.setScalar(1 / noel.group.scale.x);
    // A ENTRADA (`entradaDoNoel.ts`, NATAL.md §2.1): as luzes baixam, a estrela da árvore pisca, ele espia dos dois
    // lados, fica entalado nos galhos com o saco, a árvore balança inteira, ele escapa rolando, cai sentado, levanta e
    // abre o leque no "Ho, ho, ho" — com o confete e as luzes da festa de volta
    const fimDaEntrada = await entrada.tocar();
    if (!fimDaEntrada || !c.viva()) return;
    camera(fimDaEntrada);
    noel.receberCarinho();
    await g.say('Ho, ho, ho! Feliz Natal!', 'Noel');
    if (!c.viva()) return;
    entrada.desfazer();
    const anda = (x: number, z: number): Promise<void> => modeloDoNoel.irPara(x, z, 1.45);
    // O CAMINHO ATÉ O PALCO dá a volta por onde a moto do Capy PARA na chegada (depois ela vai para o canto da cerca,
    // `ESTACIONADA` em `chegadaDoCapy.ts`; o caminho ficou, e é o mesmo da câmera que o segue). E A CÂMERA VAI JUNTO, do alto: uma vista parada sempre
    // tinha a barraquinha de chocolate, a moto ou a Gina na frente dele; de cima, nada baixo fica entre os dois. Ela
    // vem do lado da mesa e, enquanto ele desce pela lateral da moto, gira para o lado do montinho (do outro lado, o
    // capacete enchia o quadro) e volta quando ele contorna a traseira
    const seguida = (): { alvo: T.Vector3; de: T.Vector3; abre: number } => {
      const p = noel.group.getWorldPosition(v(0, 0, 0));
      const k = suave((p.z - 0.2) / 0.9) * (1 - suave((p.x + 4.2) / 0.8));
      const giro = T.MathUtils.lerp(0.72, 2.42, k);
      // deitada, a tela é estreita no alto e a lente abre mais (em pé ela já sai larga)
      return {
        alvo: v(p.x, p.y + 0.6, p.z),
        de: v(p.x + 2.13 * Math.cos(giro), p.y + 3.4, p.z + 2.13 * Math.sin(giro)),
        abre: innerWidth > innerHeight ? 1.45 : 0.95,
      };
    };
    let seguindo = true;
    w.onUpdate(() => { if (seguindo && c.viva()) camera(seguida()); });
    try {
      for (const [x, z] of [[-5.05 - PONTA_DA_MESA_ANDOU, -0.55], [-4.7, 1.3], [-4.6, 3.7], [-3.55, 4.45], [-2.4, 3.55], [PALCO.x, PALCO.z]]) {
        await anda(x, z);
        if (!c.viva()) return;
      }
    } finally { seguindo = false; }
    const largo = seguida();
    modeloDoNoel.encarar(-1.5, 4.2);
    // o saco desce das costas para o chão, do lado dele, de boca para cima
    w.root.attach(saco);
    const sacoAntes = saco.position.clone(), giroAntes = saco.quaternion.clone();
    const sacoNoChao = v(PALCO.x - 0.42, 0, PALCO.z + 0.22);
    const sacoEmPe = new T.Quaternion();
    g.som('caixa');
    const palco = vista(-1.6, 0.32, 1.55, 0.05, 0.85, 2.45);
    await animar(0.8, (k) => {
      const s = suave(k);
      saco.position.lerpVectors(sacoAntes, sacoNoChao, s);
      saco.position.y += 0.15 * Math.sin(Math.PI * s);
      saco.quaternion.slerpQuaternions(giroAntes, sacoEmPe, s);
      camera(largo, palco, s, 0.5);
    });
    saco.scale.setScalar(1);
    if (!c.viva()) return;
    noel.receberCarinho();
    // o saco que a dupla encheu na sala (`sacoDaEscola.ts`) e que ele passou para buscar; num save que chegou à ceia
    // antes do saco existir (até 2026-12-12), a fala de antes
    await g.say(g.flag(SACO_DA_ESCOLA)
      ? 'Ho, ho, ho! O Papai Noel do bar de sucos chegou, com o saco que vocês encheram na sala. Eu só faço a voz e carrego!'
      : 'Ho, ho, ho! O Papai Noel do bar de sucos chegou. O saco é de vocês dois: eu só faço a voz e carrego!', 'Noel');
    if (!c.viva()) return;
    await g.say('Noel?! Você ficou a cara do Papai Noel. Até a barba!', ARI.name);
    if (!c.viva()) return;
    await g.say('A barba é de pelúcia. A papada é minha mesmo. Vamos aos embrulhos, que a turma da escola está de olho!', 'Noel');
    if (!c.viva()) return;

    // ------------------------------------------------- os presentes da escola
    const boca = (): T.Vector3 => saco.getObjectByName('boca-do-saco')!.getWorldPosition(v(0, 0, 0));
    let vistaAtual = palco;
    /** um lote de presentes: voam, abrem, sobem com brilho, a reação e a frase de cada um */
    const entregar = async (
      etiquetas: string[], vistaDoLote: Vista, reagir: Array<() => void>, falas: Array<[string, string]>,
    ): Promise<void> => {
      const N = etiquetas.length;
      const caixas = etiquetas.map((_e, i) => {
        const [papel, fita] = EMBRULHOS[(i + etiquetas[0].length) % EMBRULHOS.length];
        const e = embrulho(0.13, papel, fita);
        e.visible = false;
        w.add(e);
        soltos.push(e);
        return e;
      });
      const destinos = etiquetas.map((e) => pontoNaMesa(c, e));
      const de = boca();
      const VOO = 1.15, ATRASO = 0.22;
      const tempo = VOO + ATRASO * (N - 1);
      g.som('estouro');
      noel.receberCarinho();
      const vistaDe = vistaAtual;
      await animar(tempo, (t) => {
        const s = t * tempo;
        camera(vistaDe, vistaDoLote, suave(Math.min(1, t * 1.15)), 0.6);
        caixas.forEach((cx, i) => {
          const k = T.MathUtils.clamp((s - i * ATRASO) / VOO, 0, 1);
          cx.visible = k > 0;
          const kk = 1 - (1 - k) ** 1.6;
          cx.position.lerpVectors(de, destinos[i], kk);
          cx.position.y += 1.25 * 4 * kk * (1 - kk);
          cx.rotation.set(0, kk * Math.PI * 3, (1 - kk) * 0.6);
          const pousou = k > 0.9 ? Math.sin(((k - 0.9) / 0.1) * Math.PI) : 0;
          cx.scale.set(1 + 0.18 * pousou, 1 - 0.22 * pousou, 1 + 0.18 * pousou).multiplyScalar(Math.min(1, k * 8));
        });
      });
      vistaAtual = vistaDoLote;
      if (!c.viva()) return;
      g.som('ploc');
      // a tampa salta e sai girando; o presente sobe com brilho
      const tampas = caixas.map((cx) => cx.getObjectByName('tampa')!);
      const tampaBase = tampas.map((t) => t.position.clone());
      const itens = etiquetas.map((e, i) => {
        const item = PRESENTES_DA_TURMA[e]();
        item.position.copy(destinos[i]).add(v(0, 0.02, 0));
        item.scale.setScalar(0.01);
        w.add(item);
        soltos.push(item);
        return item;
      });
      await animar(0.5, (k) => {
        tampas.forEach((t, i) => {
          t.position.set(tampaBase[i].x + k * 0.12, tampaBase[i].y + 0.22 * Math.sin(Math.PI * Math.min(1, k * 1.2)) + k * 0.05, tampaBase[i].z);
          t.rotation.z = -k * 2.6;
          t.scale.setScalar(1 - k * 0.9);
        });
      });
      tampas.forEach((t) => { t.visible = false; });
      g.som('surpresa');
      itens.forEach((it) => nuvemDeBrilho(it));
      const giro0 = itens.map((_it, i) => i * 0.8);
      await animar(0.95, (k) => {
        const s = suave(k);
        itens.forEach((it, i) => {
          it.scale.setScalar(0.01 + 1.39 * Math.min(1, k * 2.2));
          it.position.y = destinos[i].y + 0.13 + 0.17 * s;
          it.rotation.set(0.85 * s, giro0[i] + s * Math.PI * 1.6, 0.2 * Math.sin(k * 6));
        });
        caixas.forEach((cx) => cx.scale.setScalar(1 - 0.85 * s));
      });
      caixas.forEach((cx) => { cx.visible = false; });
      if (!c.viva()) return;
      reagir.forEach((r) => r());
      // o presente fica flutuando, girando devagar, durante as falas
      let flutuando = true;
      const flutuar = (): void => {
        if (!flutuando || !c.viva()) return;
        const t = performance.now() / 1000;
        itens.forEach((it, i) => {
          it.rotation.y += 0.012;
          it.position.y = destinos[i].y + 0.3 + Math.sin(t * 2.2 + i) * 0.012;
        });
        requestAnimationFrame(flutuar);
      };
      flutuar();
      for (const [fala, quem] of falas) {
        await g.say(fala, quem);
        if (!c.viva()) return;
      }
      flutuando = false;
      // e pousa deitado na mesa, de vez
      const p0 = itens.map((it) => it.position.clone()), q0 = itens.map((it) => it.quaternion.clone());
      const q1 = etiquetas.map((e) => { const o = new T.Object3D(); deitar(o, e); return o.quaternion.clone(); });
      g.som('pegar');
      await animar(0.45, (k) => {
        const s = suave(k);
        itens.forEach((it, i) => {
          it.position.lerpVectors(p0[i], destinos[i], s);
          it.quaternion.slerpQuaternions(q0[i], q1[i], s);
          it.scale.setScalar(1.4 - 0.4 * s);
        });
      });
    };

    const liz = bicho(destaques.get('tializ')) as TiaLiz | undefined;
    const gesto = (id: string, d = 1.3) => (): void => destaques.get(id)?.gesticular(d);
    const l = (id: string): T.Vector3 => c.lugares.get(id)!;

    const naLiz = vista(l('tializ').x, 0.85, -3.45, 0.12, 0.55, 1.95);
    await entregar(['tia-liz'], naLiz, [() => liz?.acenar(2.2)], [
      ['¡Una cuchara de palo con mi nombre! Agora nenhum ajudante da cantina leva a minha emprestada.', 'Tia Liz'],
    ]);
    if (!c.viva()) return;

    const irmas = vista(l('sol').x - 0.2, 0.85, -3.5, -1.0, 1.05, 2.3);
    await entregar(['luna', 'sol', 'estrella'], irmas, [gesto('luna'), gesto('sol', 1.8), gesto('estrella')], [
      ['Um caderninho de lua! Vou anotar todas as coreografias novas aqui.', 'Luna'],
      ['Fita dourada! Olha ela girando, olha, olha!', 'Sol'],
      ['Uma varinha de estrela… Feliz Natal. Concedo um desejo para cada um de vocês.', 'Estrella'],
    ]);
    if (!c.viva()) return;

    const rivais = vista((l('flynn').x + l('rocco').x) / 2, 0.88, -3.35, 0.1, 0.6, 1.8);
    await entregar(['flynn', 'rocco'], rivais, [gesto('flynn', 1.6), gesto('rocco', 1.0)], [
      ['Bola nova com laço de Natal! Rocco, depois da ceia: um contra um na neve?', 'Flynn'],
      ['Munhequeira dos Dogões escrito "Bom jogo"… valeu, de verdade. Mas na neve eu ainda ganho de você.', 'Rocco'],
    ]);
    if (!c.viva()) return;

    const valentina = bicho(destaques.get('valentina')) as Valentina | undefined;
    const chiques = vista((l('valentina').x + l('pietro').x) / 2, 0.88, -3.35, -0.12, 0.6, 1.8);
    await entregar(['valentina', 'pietro'], chiques, [() => valentina?.posar(3), gesto('pietro', 1.4)], [
      ['Óculos de estrela! Pietro, a câmera, por favor. Isso é capa de revista.', 'Valentina'],
      ['Luvas novas, com o meu P bordado. Os senhores me deixaram sem palavras… e eu sempre tenho palavras.', 'Pietro'],
    ]);
    if (!c.viva()) return;

    // ------------------------------------------------- o último embrulho: o da Estella
    await mover(vistaAtual, palco, 1.0);
    if (!c.viva()) return;
    await g.say('Ho, ho… opa. Sobrou um embrulho no fundo do saco, e a etiqueta não é de vocês dois. É PARA vocês dois.', 'Noel');
    if (!c.viva()) return;
    const estella = destaques.get('estella');
    const naMesa = v(0, 0.852, 0.56);
    const caixa = embrulho(0.2, P.papaiNoelVeludo, P.peluciaBranca);
    caixa.visible = false;
    w.add(caixa);
    soltos.push(caixa);
    const de = boca();
    const presente = vista(0, 0.92, 0.56, 0, 1.05, 1.05);
    g.som('estouro');
    await animar(1.25, (k) => {
      caixa.visible = true;
      const kk = 1 - (1 - k) ** 1.6;
      caixa.position.lerpVectors(de, naMesa, kk);
      caixa.position.y += 0.9 * 4 * kk * (1 - kk);
      caixa.rotation.set(0, kk * Math.PI * 2.5, 0);
      camera(palco, presente, suave(k), 0.3);
    });
    if (!c.viva()) return;
    g.som('ploc');
    const tampa = caixa.getObjectByName('tampa')!;
    const t0 = tampa.position.clone();
    await animar(0.5, (k) => {
      tampa.position.set(t0.x - k * 0.18, t0.y + 0.25 * Math.sin(Math.PI * Math.min(1, k * 1.2)), t0.z);
      tampa.rotation.z = k * 2.4;
      tampa.scale.setScalar(1 - 0.9 * k);
    });
    tampa.visible = false;
    const caderno = cadernoDeFigurinos();
    caderno.position.copy(naMesa).add(v(0, 0.03, 0));
    caderno.scale.setScalar(0.01);
    w.add(caderno);
    soltos.push(caderno);
    g.som('arcoIris');
    nuvemDeBrilho(caderno);
    await animar(1.0, (k) => {
      const s = suave(k);
      caderno.scale.setScalar(0.01 + 0.99 * Math.min(1, k * 2));
      caderno.position.y = naMesa.y + 0.1 + 0.08 * s;
      caderno.rotation.set(0.5 * s, s * Math.PI * 2, 0);
      caixa.scale.setScalar(1 - 0.9 * s);
    });
    caixa.visible = false;
    // ele abre sozinho na primeira página: o croqui do Noel de Papai Noel
    const dobradica = caderno.getObjectByName('dobradica-da-capa')!;
    g.som('folhear');
    await animar(0.8, (k) => { dobradica.rotation.z = suave(k) * 2.6; });
    if (!c.viva()) return;
    const naEstella = estella ? vista(estella.group.position.x, 1.02, estella.group.position.z, -0.35, 0.32, 1.55) : presente;
    await mover(presente, naEstella, 0.9);
    if (!c.viva()) return;
    estella?.gesticular(1.6);
    await g.say('Esse último é meu. Um caderno de figurinos: em cada página, uma roupa da turma. Gorro, cachecol, fantasia…', 'Estella');
    if (!c.viva()) return;
    await g.say('A partir de hoje, quem escolhe o que a gente veste são vocês dois. É só abrir o caderno, em qualquer lugar.', 'Estella');
    if (!c.viva()) return;
    await mover(naEstella, presente, 0.9);
    if (!c.viva()) return;
    await g.say('Estella… é lindo! A gente vai deixar a turma inteira chique.', ARI.name);
    if (!c.viva()) return;
    await mover(presente, palco, 0.9);
    if (!c.viva()) return;
    noel.receberCarinho();
    await g.say('E a primeira página já tem dono: o Papai Noel aqui fica assim mesmo. Combina com o pudim. Ho, ho, ho!', 'Noel');
    if (!c.viva()) return;
    terminou = true;
    g.setFlag(PRESENTES_DA_ESCOLA);
    g.setFlag(CADERNO_DE_FIGURINOS);
    guardarLook(g, 'noel', 'papai-noel');
    g.unlock({
      id: 'natal-2026-papai-noel', title: 'O saco do Papai Noel', place: 'Ceia no Villa-Lobos', icon: '🎅',
      note: 'O Noel saiu de trás da árvore vestido de Papai Noel e entregou os presentes da turma da escola. No fundo do saco, o caderno de figurinos da Estella.',
    });
    g.toast('📒 Caderno de figurinos: a tecla C (ou o 📒) escolhe a roupa da turma', '📒');
    await g.say('E agora… bora pra casa esperar a meia-noite? Só nós dois.', RENAN.name);
  } finally {
    entrada?.desfazer();
    // o Noel volta para a cadeira (de Papai Noel, se a noite terminou); o que voou some
    if (c.viva()) {
      if (!terminou) trocarLook(noel, 'de-sempre');
      // sem a noite inteira, ele volta a se esconder (a cadeira fica vazia até chamarem de novo)
      noel.group.visible = terminou;
      noel.sentarEm(assento.p.x, assento.p.z, assento.giro, assento.p.y);
      saco.removeFromParent();
      for (const o of soltos) o.removeFromParent();
      if (terminou) presentesNasMesas(c);
      dormir();
    }
  }
}
