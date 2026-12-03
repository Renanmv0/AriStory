import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { fundir, fundirComoFundo } from '../../world/fundir';
import type { Clicavel, SceneAmbient } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { guirlandaDaPorta } from '../../world/natal/enfeitesDaSala';
import {
  almofadaDeNatal, bicoDePapagaioNoVaso, biscoitosELeite, casinhaDeBiscoito, festaoDeCasa, flocoDePapel, meiaDeNatal,
  piscaPelaCasa, type TrechoDePisca,
} from '../../world/natal/casaDeNatal';
import { janelaDaRuaAVista } from './primeiraNeve';
import { centroDe, olharDePerto, type EnfeiteDePerto, type OlharDePerto, type Pose } from './olharDePerto';

/*
 * A CASA INTEIRA COM CARA DE NATAL (pedido do Renan, 2026-12-03): depois da montagem, além da árvore, da guirlanda
 * da rua, do centro de mesa e do pisca da janela, a casa ganha — sem animação de pôr, tudo de uma vez no escuro do fim
 * da montagem — os pisca-piscas pelo alto das paredes, pela beirada da fachada e em cima das muretas, o festão com
 * luzinhas no armário da cozinha, as três meias na prateleira (a do Ari, a do Renan e a do Pelusa), os bicos-de-
 * papagaio, a casinha de biscoito na bancada, os biscoitos e o leite na mesinha, os flocos de papel nas janelas, a
 * almofada de tricô no sofá, as guirlandas nas portas de dentro — e a LUZ DA CASA um pouco mais baixa e mais morna,
 * para as luzinhas aparecerem.
 */

/** a luz da casa enfeitada: um pouco mais baixa e mais morna que a de sempre (1,4 / 1,0 → 1,14 / 0,8) */
export const LUZ_DA_CASA_DE_NATAL: Partial<SceneAmbient> = {
  ambientIntensity: 1.14,
  ambientColor: 0xf7e4cc,
  sunIntensity: 0.8,
};

export interface CasaParaEnfeitar {
  /** a porta da Rubi (no fundo) e a do quarto do Ari (na parede da esquerda): as guirlandas de dentro */
  portasDeDentro: Array<{ porta: THREE.Object3D; largura: number; alto: number }>;
  /** o sofá da sala (a almofada de tricô mora nele) */
  sofa: THREE.Object3D;
}

export interface CasaEnfeitada {
  /** põe tudo à vista (e os colisores dos vasos) e abaixa a luz */
  mostrar(): void;
  /** a mesma luz da árvore: colorida ou dourada */
  acender(colorida: boolean): void;
  /** o close dos enfeites (a árvore usa o mesmo) */
  perto: OlharDePerto;
}

/** uma peça da sala que se vê de perto: o close, e a peça que se toca (sem ela, só o E) */
export interface PecaDePerto {
  enfeite: EnfeiteDePerto;
  obj?: THREE.Object3D;
  /** peça grande no meio do caminho (a árvore): só o mouse a toca, o dedo continua sendo o manche */
  soMouse?: boolean;
}

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const CIMA_ = V(0, 1, 0);
/** uma tomada: de onde, para onde e o campo de visão em que ela foi escolhida */
export const pose = (de: readonly [number, number, number], para: readonly [number, number, number], fov = 50): Pose =>
  ({ de: V(...de), para: V(...para), fov });

/** os pregos de `a` a `b`, um a cada `passo` metros (no mínimo um vão) */
function pregos(a: THREE.Vector3, b: THREE.Vector3, passo: number): THREE.Vector3[] {
  const n = Math.max(1, Math.round(a.distanceTo(b) / passo));
  return Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3().lerpVectors(a, b, i / n));
}

export function montarCasaEnfeitada(w: WorldBuilder, casa: CasaParaEnfeitar, montada: boolean, daSala: readonly PecaDePerto[] = []): CasaEnfeitada {
  const g = w.game;
  const tudo = new THREE.Group();
  tudo.name = 'casa-enfeitada';
  w.add(tudo);
  const presos: THREE.Object3D[] = [];
  // o que é só enfeite parado (ninguém acha pelo nome, nada mexe): um grupo, juntado por material no fim
  const parado = new THREE.Group();
  parado.name = 'enfeites-parados';
  tudo.add(parado);

  // ------------------------------------------------- os pisca-piscas
  // as paredes altas por dentro (a da esquerda e a do fundo) param nos vãos das portas, que vão até o teto
  const ALTO = 2.62, X_ESQ = -5.85, Z_FUNDO = -4.35;
  const FORA_X = V(1, 0, 0), FORA_Z = V(0, 0, 1);
  const trechos: TrechoDePisca[] = [
    { pregos: pregos(V(X_ESQ, ALTO, -4.32), V(X_ESQ, ALTO, -1.74), 0.62), fora: FORA_X, caida: 0.13 },
    { pregos: pregos(V(X_ESQ, ALTO, -0.66), V(X_ESQ, ALTO, 4.4), 0.62), fora: FORA_X, caida: 0.13 },
    { pregos: pregos(V(-5.82, ALTO, Z_FUNDO), V(0.97, ALTO, Z_FUNDO), 0.62), fora: FORA_Z, caida: 0.13 },
    { pregos: pregos(V(2.03, ALTO, Z_FUNDO), V(3.77, ALTO, Z_FUNDO), 0.58), fora: FORA_Z, caida: 0.13 },
    { pregos: pregos(V(4.83, ALTO, Z_FUNDO), V(5.85, ALTO, Z_FUNDO), 0.5), fora: FORA_Z, caida: 0.13 },
  ];
  // a beirada da fachada por fora (o que a câmera vê da rua): baixa nas asas, sobe no degrau em volta da porta
  const Z_FACHADA = 4.65, ASA = 1.64, MEIO = 2.34;
  trechos.push({
    pregos: [
      ...pregos(V(-4.66, ASA, Z_FACHADA), V(-1.42, ASA, Z_FACHADA), 0.54),
      V(-1.42, MEIO, Z_FACHADA),
      ...pregos(V(-1.42, MEIO, Z_FACHADA), V(1.42, MEIO, Z_FACHADA), 0.48).slice(1),
      V(1.42, ASA, Z_FACHADA),
      ...pregos(V(1.42, ASA, Z_FACHADA), V(4.66, ASA, Z_FACHADA), 0.54).slice(1),
    ],
    fora: FORA_Z, caida: 0.1,
  });
  // deitado em cima das muretas: a da direita e a ponta da frente que vira a quina, e a pontinha da esquerda
  trechos.push(
    { pregos: [V(6, 0.45, -4.3), V(6, 0.45, 4.5), V(4.76, 0.45, 4.5)], fora: CIMA_, caida: 0, cada: 0.11 },
    { pregos: [V(-5.8, 0.45, 4.5), V(-4.76, 0.45, 4.5)], fora: CIMA_, caida: 0, cada: 0.11 },
  );
  // o festão do armário da cozinha (a beirada de cima da frente), em barriguinhas, com o pisca enrolado
  const FESTAO = { x0: -4.66, x1: -2.14, y: 2.3, z: -3.98, vaos: 4, cai: 0.1 };
  const caminho: THREE.Vector3[] = [];
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = THREE.MathUtils.lerp(FESTAO.x0, FESTAO.x1, u);
    const barriga = Math.abs(Math.sin(u * Math.PI * FESTAO.vaos));
    caminho.push(V(x, FESTAO.y - FESTAO.cai * barriga, FESTAO.z + 0.02 * barriga));
  }
  const festao = festaoDeCasa(caminho, FORA_Z, 0.63);
  parado.add(festao);
  trechos.push({
    pregos: caminho.map((p, i) => p.clone().add(V(0, 0.012 * Math.sin(i * 1.9), 0.03))),
    fora: FORA_Z, pronto: true, cada: 0.085, folga: 0.03,
  });
  const pisca = piscaPelaCasa(trechos);
  tudo.add(pisca.group);
  w.aoDesmontar(() => pisca.dispose());
  w.onUpdate((dt) => { if (tudo.visible) pisca.update(dt); });

  // ------------------------------------------------- as meias na prateleira da sala
  const PRAT = { x: -1.6, y: 1.778, z: -4.115 };
  const meias: Array<[number, number, number, string, number]> = [
    [-1.98, P.meiaDeNatalVermelha, P.meiaDeNatalVerde, 'A', 1],
    [-1.6, P.meiaDeNatalVerde, P.meiaDeNatalVermelha, 'R', 1],
    [-1.25, P.meiaDeNatalVermelha, P.punhoDaMeia, 'pata', 0.72],
  ];
  meias.forEach(([x, cor, det, marca, tam], i) => {
    const m = meiaDeNatal(cor, det, marca, tam);
    m.position.set(x, PRAT.y, PRAT.z);
    m.rotation.z = (i - 1) * 0.04;
    parado.add(m);
  });

  // ------------------------------------------------- os bicos-de-papagaio (no chão, nos cantos que estavam vazios)
  const vasos: Array<[number, number, number]> = [[-5.5, 2.0, 0], [5.42, -3.72, 1], [2.55, -3.95, 2]];
  for (const [x, z, s] of vasos) {
    const v = bicoDePapagaioNoVaso(s + 3);
    v.position.set(x, 0, z);
    v.rotation.y = s * 1.7;
    parado.add(v);
  }

  // ------------------------------------------------- a casinha de biscoito e os biscoitos com leite
  const casinha = casinhaDeBiscoito();
  casinha.position.set(-3.02, 0.94, -3.98);
  casinha.rotation.y = 0.18;
  parado.add(casinha);
  const biscoitos = biscoitosELeite();
  biscoitos.position.set(-2.46, 0.5, 0.32);
  biscoitos.rotation.y = Math.PI / 2;
  parado.add(biscoitos);

  // ------------------------------------------------- os flocos de papel nas janelas
  // a da sala (na parede da esquerda, de frente para +X) e a da rua sem pisca (de frente para a sala, −Z)
  const flocos: Array<[number, number, number, number, number]> = [
    [-5.82, 2.05, 2.0, Math.PI / 2, 0.18], [-5.82, 1.6, 2.85, Math.PI / 2, 0.14], [-5.82, 1.3, 2.15, Math.PI / 2, 0.11],
    [-3.15, 1.38, 4.49, Math.PI, 0.16], [-2.4, 1.0, 4.49, Math.PI, 0.13], [-2.55, 1.48, 4.49, Math.PI, 0.1],
  ];
  flocos.forEach(([x, y, z, giro, tam], i) => {
    const f = flocoDePapel(tam, i + 1);
    f.position.set(x, y, z);
    f.rotation.set(0, giro, i * 0.4);
    parado.add(f);
  });

  fundirComoFundo(parado);

  // ------------------------------------------------- a almofada de tricô no meio do sofá
  const almofada = almofadaDeNatal();
  almofada.position.set(0, 0.64, -0.05);
  almofada.rotation.set(-0.3, 0, 0.06);
  casa.sofa.add(almofada);
  presos.push(almofada);

  // ------------------------------------------------- as guirlandas das portas de dentro
  for (const { porta, largura, alto } of casa.portasDeDentro) {
    const guirlanda = guirlandaDaPorta();
    guirlanda.name = 'guirlanda-de-dentro';
    guirlanda.scale.setScalar(0.82);
    guirlanda.position.set(largura / 2, alto - 0.24, 0.07);
    (porta.getObjectByName('dobradica') ?? porta).add(fundir(guirlanda));
    presos.push(guirlanda);
  }

  // ------------------------------------------------- de perto: tocar num enfeite (ou o E rente a ele) leva a câmera até ele
  const perto = olharDePerto(w);
  const [guirlandaDaRubi, guirlandaDoAri] = presos.filter((p) => p.name === 'guirlanda-de-dentro');
  /** o meio do aro da guirlanda (a origem dela é o prego, o aro cai abaixo) */
  const meioDaGuirlanda = (gu: THREE.Object3D) => (): THREE.Vector3 => gu.localToWorld(V(0, -0.24, 0));
  const VASO = (x: number, z: number) => V(x, 0.42, z);
  const doLote: EnfeiteDePerto[] = [
    {
      id: 'meias', label: 'Ver as meias', icone: '🧦', centro: V(-1.6, 1.5, -4.1), ponto: { x: -1.85, z: -3.35, raio: 0.45 },
      chegada: pose([-1.6, 1.75, -2.35], [-1.6, 1.5, -4.1]), deriva: pose([-1.6, 1.7, -2.6], [-1.6, 1.55, -4.1], 45),
      dupla: [{ x: -2.05, z: -1.75 }, { x: -1.15, z: -1.75 }],
      falas: () => [['eu', 'Três meias na prateleira: uma de cada um… e a pequenininha com a patinha é a do Pelusa.'],
        ['par', 'A menor de todas. Aposto que é a primeira a encher.']],
    },
    {
      id: 'casinha', label: 'Ver a casinha de biscoito', icone: '🏠', centro: V(-3.02, 1.05, -3.98), ponto: { x: -3.1, z: -3.4 },
      chegada: pose([-3.1, 2.05, -2.1], [-3.25, 1.7, -4.0]), deriva: pose([-2.75, 1.35, -3.35], [-3.02, 1.02, -3.98], 45),
      dupla: [{ x: -3.6, z: -1.55 }, { x: -2.6, z: -1.55 }],
      falas: () => [['eu', 'A casinha de biscoito! Tem até o glacê escorrendo do telhado.'],
        ['par', 'Combinado: ninguém come antes do Natal. Nem uma janelinha.']],
    },
    {
      id: 'festao', label: 'Ver o festão da cozinha', icone: '🎀', centro: V(-3.4, 2.25, -3.98),
      distancia: (p) => p.distanceTo(V(THREE.MathUtils.clamp(p.x, FESTAO.x0, FESTAO.x1), FESTAO.y - FESTAO.cai / 2, FESTAO.z)),
      chegada: pose([-3.1, 2.05, -2.1], [-3.25, 1.7, -4.0]), deriva: pose([-3.4, 2.1, -2.75], [-3.4, 2.2, -4.0]),
      dupla: [{ x: -3.6, z: -1.55 }, { x: -2.6, z: -1.55 }],
      falas: () => [['eu', 'O festão em cima do armário, com as luzinhas enroladas e os lacinhos.'],
        ['par', 'Agora até lavar a louça ficou com cara de Natal.']],
    },
    {
      id: 'biscoitos', label: 'Ver os biscoitos e o leite', icone: '🍪', centro: V(-2.46, 0.55, 0.32), ponto: { x: -2.45, z: -0.45 },
      chegada: pose([-1.55, 1.35, -0.2], [-2.45, 0.55, 0.35]), deriva: pose([-1.7, 1.1, 0.0], [-2.45, 0.55, 0.35], 45),
      dupla: [{ x: -1.5, z: -1.0 }, { x: -2.3, z: -1.15 }],
      falas: () => [['eu', 'Biscoito de gengibre e um copo de leite, do jeitinho dos filmes.'],
        ['par', 'É pro Papai Noel… mas se sobrar um, a gente divide.']],
    },
    {
      id: 'vaso-da-janela', label: 'Ver o bico-de-papagaio', icone: '🌺', centro: VASO(-5.5, 2.0), ponto: { x: -5.0, z: 1.55, raio: 0.55 },
      chegada: pose([-4.4, 1.1, 2.4], [-5.5, 0.4, 2.0]), deriva: pose([-4.65, 0.95, 2.3], [-5.5, 0.44, 2.0], 45),
      dupla: [{ x: -3.35, z: 2.35 }, { x: -3.65, z: 3.15 }],
      falas: () => [['eu', 'O bico-de-papagaio, a flor do Natal. O vermelho nem é a flor: são as folhas de cima.'],
        ['par', 'E o vaso embrulhado de papel dourado e fita de veludo, que nem presente.']],
    },
    {
      id: 'flocos-da-sala', label: 'Ver os flocos de papel', icone: '❄️', centro: V(-5.82, 1.65, 2.4),
      chegada: pose([-4.0, 1.5, 2.1], [-5.82, 1.6, 2.4]), deriva: pose([-4.4, 1.6, 2.3], [-5.82, 1.65, 2.4], 45),
      dupla: [{ x: -3.35, z: 2.35 }, { x: -3.65, z: 3.15 }],
      falas: () => [['eu', 'Flocos de papel recortados, cada um de um jeito.'],
        ['par', 'Que nem os de verdade: não tem dois iguais.']],
    },
    {
      id: 'flocos-da-rua', label: 'Ver os flocos de papel', icone: '❄️', centro: V(-2.75, 1.25, 4.49),
      disponivel: () => janelaDaRuaAVista(g),
      chegada: pose([-2.6, 1.45, 2.6], [-2.75, 1.25, 4.45]), deriva: pose([-2.7, 1.35, 3.1], [-2.75, 1.25, 4.45], 45),
      dupla: [{ x: -2.0, z: 2.2 }, { x: -3.4, z: 2.3 }],
      falas: () => [['eu', 'Os flocos da janela da frente: assim quem passa na rua também vê.'],
        ['par', 'Recortados um por um. Esse pequenininho fui eu que fiz.']],
    },
    {
      id: 'vaso-do-banheiro', label: 'Ver o bico-de-papagaio', icone: '🌺', centro: VASO(5.42, -3.72), ponto: { x: 5.0, z: -3.15, raio: 0.55 },
      chegada: pose([4.35, 1.15, -2.55], [5.42, 0.42, -3.72]), deriva: pose([4.6, 0.95, -2.85], [5.42, 0.45, -3.72], 45),
      dupla: [{ x: 4.15, z: -1.65 }, { x: 3.45, z: -2.25 }],
      falas: () => [['eu', 'Até esse cantinho ganhou um bico-de-papagaio.'],
        ['par', 'O vaso de papel dourado ficou chique demais.']],
    },
    {
      id: 'vaso-da-rubi', label: 'Ver o bico-de-papagaio', icone: '🌺', centro: VASO(2.55, -3.95), ponto: { x: 2.95, z: -3.35, raio: 0.55 },
      chegada: pose([1.75, 1.15, -2.8], [2.55, 0.42, -3.95]), deriva: pose([1.95, 0.95, -3.1], [2.55, 0.45, -3.95], 45),
      dupla: [{ x: 1.61, z: -1.8 }, { x: 0.87, z: -2.32 }],
      falas: () => [['eu', 'Olha o miolinho amarelo no meio das folhas vermelhas.'],
        ['par', 'De perto ela é ainda mais bonita.']],
    },
  ];
  const presosDePerto: PecaDePerto[] = [
    {
      obj: almofada,
      enfeite: {
        id: 'almofada', label: 'Ver a almofada de tricô', icone: '🧶', centro: () => almofada.localToWorld(V(0, 0, 0)),
        chegada: pose([-2.1, 1.5, 0.6], [-0.3, 0.6, 0.6]), deriva: pose([-1.75, 1.2, 0.6], [-0.3, 0.62, 0.6], 45),
        dupla: [{ x: -1.4, z: -0.45 }, { x: -1.55, z: 1.8 }],
        falas: () => [['eu', 'A almofada de tricô com os pinheirinhos. A mais fofa da sala.'],
          ['par', 'Perfeita pra ver filme de Natal agarradinho.']],
      },
    },
    ...[[guirlandaDaRubi, 'guirlanda-da-rubi'], [guirlandaDoAri, 'guirlanda-do-ari']].filter(([gu]) => gu).map(([gu, id]): PecaDePerto => {
      const daRubi = id === 'guirlanda-da-rubi';
      return {
        obj: gu as THREE.Object3D,
        enfeite: {
          id: id as string, label: 'Ver a guirlanda', icone: '🎄', centro: meioDaGuirlanda(gu as THREE.Object3D),
          chegada: daRubi ? pose([1.5, 1.65, -2.2], [1.5, 1.6, -4.4]) : pose([-3.8, 1.65, -1.2], [-5.95, 1.6, -1.2]),
          deriva: daRubi ? pose([1.5, 1.62, -2.7], [1.5, 1.6, -4.4], 45) : pose([-4.3, 1.62, -1.2], [-5.95, 1.6, -1.2], 45),
          dupla: daRubi ? [{ x: 1.1, z: -1.5 }, { x: 1.9, z: -1.5 }] : [{ x: -3.3, z: -1.6 }, { x: -3.3, z: -0.8 }],
          falas: () => [['eu', 'Uma guirlanda em cada porta, até nas de dentro.'],
            ['par', 'Assim o Natal entra em todo cômodo da casa.']],
        },
      };
    }),
    ...daSala,
  ];
  const pontos = [...doLote, ...presosDePerto.map((p) => p.enfeite)].map((e) => perto.registrar(e)).filter((it) => it !== null);
  const dica = (e: EnfeiteDePerto) => `🔍 ${e.label}`;
  // o lote juntado é uma malha só por material: o ponto que o raio acertou diz qual peça é
  w.clicavel(parado, {
    dicaNoPonto: (p) => {
      const e = perto.maisPerto(p, doLote);
      return e ? { texto: dica(e), onde: centroDe(e).clone().add(V(0, 0.4, 0)) } : null;
    },
    aoClicar: (api, p) => {
      const e = perto.maisPerto(p, doLote);
      if (e) void perto.ver(api, e);
    },
  });
  const toques: Clicavel[] = [];
  for (const { obj, enfeite, soMouse } of presosDePerto) {
    if (!obj) continue;
    toques.push(w.clicavel(obj, {
      soMouse,
      dicaNoPonto: () => ({ texto: dica(enfeite), onde: centroDe(enfeite).clone().add(V(0, 0.4, 0)) }),
      aoClicar: (api) => void perto.ver(api, enfeite),
    }));
  }

  // gancho de teste (como o `montagemDeNatal`): abrir o close de uma peça pelo id, sem andar até ela
  const todosDePerto = [...doLote, ...presosDePerto.map((p) => p.enfeite)];
  w.root.userData.enfeitesDePerto = {
    ids: todosDePerto.map((e) => e.id),
    centro: (id: string) => { const e = todosDePerto.find((x) => x.id === id); return e ? centroDe(e).toArray() : null; },
    ver: (id: string) => { const e = todosDePerto.find((x) => x.id === id); return e ? perto.ver(g, e) : null; },
    get olhando() { return perto.olhando; },
    /** os lugares para onde a dupla vai, e se cada um ainda apareceria no quadro */
    dupla: (id: string) => {
      const e = todosDePerto.find((x) => x.id === id);
      return e ? e.dupla.map((d) => ({ ...d, tapa: perto.tapa(e, d.x, d.z) })) : null;
    },
    /** quem estivesse em (x, z): tapa o close da peça? e para onde iria (e esse lugar tapa?) */
    lugarPara: (id: string, x: number, z: number) => {
      const e = todosDePerto.find((k) => k.id === id);
      if (!e) return null;
      const l = perto.lugarPara(e, x, z);
      return { tapava: perto.tapa(e, x, z), ...l, tapa: perto.tapa(e, l.x, l.z) };
    },
  };

  // ------------------------------------------------- mostrar e acender
  let vista = false;
  const mostrar = (): void => {
    if (vista) return;
    vista = true;
    tudo.visible = true;
    for (const p of presos) p.visible = true;
    for (const it of pontos) it.enabled = true;
    for (const c of toques) c.ligado = true;
    for (const [x, z] of vasos) w.blockCircle(x, z, 0.28);
    g.ceuDaCena(LUZ_DA_CASA_DE_NATAL);
  };
  tudo.visible = false;
  for (const p of presos) p.visible = false;
  for (const it of pontos) it.enabled = false;
  for (const c of toques) c.ligado = false;
  if (montada) mostrar();
  return {
    mostrar,
    perto,
    acender(colorida: boolean): void {
      pisca.acender(1, colorida);
    },
  };
}

