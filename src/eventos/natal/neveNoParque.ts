import * as THREE from 'three';
import type { GameAPI, SceneAmbient } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PALETTE as P } from '../../palette';
import { FlocosDeNeve, NeveDoChao, NeveEmCima, type AbrigoDaNeve, type CoresDoLago, type JeitoDaNeve } from '../../core/shaders';
import { neveFofa, polvilhoDeNeve } from '../../world/texturasDeNeve';
import { jaNevou } from '../Natal';
import { montarVidaNaNeve } from './vidaNaNeve';

/*
 * O PARQUE NEVADO (pedido do Renan, 2026-12-02: "queria que tivesse mais
 * neve, já que todos vão estar vestidos para o frio, deixe a neve com uma
 * textura bem feita e deixe nevando"). Nasceu para o dia de Natal; desde
 * 2026-12-04 ela cai a partir da PRIMEIRA NEVE do quintal (`jaNevou`): o
 * jardim do Ari nevado e o parque verde não faziam sentido. É CAMADA: o
 * Villa-Lobos de sempre não muda uma linha, e antes da primeira neve nada
 * daqui monta. A árvore grande, a turma e as bolinhas continuam só no dia 25.
 *
 *  - o CÉU DE INVERNO: branco-azulado, o sol fraco e frio, a névoa mais perto
 *    (o fundo do parque some no branco). É o céu de BASE da cena
 *    (`g.ceuDaCena`): a noite na clareira passa e o dia que volta é este;
 *  - o CHÃO: o capim baixo e as pedrinhas da beira dos caminhos ficaram
 *    enterrados (escondidos), a areia do lago virou neve (a água pinta a
 *    própria beira), e cada pedaço de chão pronto troca de material pelo que ele é — o
 *    gramado, as manchas, a quadra e a areia viram NEVE FOFA; a beira de
 *    cascalho dos caminhos vira a neve AMONTOADA de quem varreu; o asfalto, a
 *    pedrinha das praças e a trilha de terra ficam POLVILHADOS (`NeveDoChao`,
 *    o desenho em `world/texturasDeNeve.ts`). O lago, o rinque e o resto
 *    continuam os mesmos;
 *  - a NEVE EM CIMA das coisas (`NeveEmCima`): a copa das árvores, o assento
 *    dos bancos, os telhados e o alto dos postes, pela normal no shader — só
 *    no que o parque já tinha (o que o Natal trouxe já vem com a sua neve), e
 *    nunca na turma, nas mesas onde se joga ou se come, nem na barraca;
 *  - os FLOCOS caindo (`FlocosDeNeve`): uma malha só, a conta toda no shader,
 *    numa janela em volta do que a câmera olha — e sem nevar dentro da
 *    barraca da clareira.
 */

/** o céu do dia nevando (por cima do `ambient` do parque) */
export const CEU_DE_INVERNO: Partial<SceneAmbient> = {
  sky: P.ceuDeNeve,
  fog: P.ceuDeNeve,
  // a câmera fica a 60 m do alvo: a névoa começa logo depois, e o alto da tela some no branco
  fogNear: 78,
  fogFar: 170,
  ambientColor: P.luzDeNeve,
  ambientIntensity: 1.05,
  sunColor: P.solDeInverno,
  sunIntensity: 1.3,
};

/** o céu de base do parque hoje: o de inverno desde a primeira neve, e nada por cima antes */
export function ceuDoDiaDeNatal(g: GameAPI): Partial<SceneAmbient> {
  return jaNevou(g) ? CEU_DE_INVERNO : {};
}

export interface Troca {
  jeito: JeitoDaNeve;
  cor: number;
  /** só o polvilho: mais (ou menos) neve que o caminho varrido */
  quanto?: number;
}

/** o que cada pedaço de chão vira, pela cor de sempre dele */
const TROCAS = new Map<number, Troca>([
  [P.grass, { jeito: 'fofa', cor: P.neveDoChao }],
  [P.grassDark, { jeito: 'fofa', cor: P.neveDoChao }],
  [P.sand, { jeito: 'fofa', cor: P.neveDoChao }],
  // a areia molhada da beira do rio (`world/beiraDoRio.ts`): neve molhada, como a beira do lago
  [P.areiaMolhada, { jeito: 'fofa', cor: P.neveMolhada }],
  [P.beiraDoCaminho, { jeito: 'fofa', cor: P.neveAmontoada }],
  [P.asphalt, { jeito: 'polvilho', cor: P.neveDoChao }],
  [P.concrete, { jeito: 'polvilho', cor: P.neveDoChao, quanto: 0.04 }],
  [P.trilhaDeTerra, { jeito: 'polvilho', cor: P.neveDoChao, quanto: 0.45 }],
]);

/** o `onBeforeCompile` de quem não tem shader próprio (a água e o gelo têm: ficam) */
const SEM_SHADER = THREE.Material.prototype.onBeforeCompile;

/** quantos flocos caem na janela, e o tamanho dela (largura, altura, fundura) */
const FLOCOS = 2600;
const CAIXA: [number, number, number] = [46, 15, 46];

export interface NeveDoParque {
  /** os pedaços de chão que viraram neve (o teste conta) */
  readonly trocados: number;
  /** as malhas que ganharam neve em cima, e quantos materiais nevados isso pediu */
  readonly nevados: number;
  readonly materiaisNevados: number;
  readonly flocos: FlocosDeNeve;
}

/** o que a camada pede emprestado ao parque: a água do lago, que pinta a própria areia */
export interface PecasDaNeve {
  agua?: { trocarCores(cores: Partial<CoresDoLago>): void };
  /** as peças do parque de sempre (o que estava no mundo antes do Natal montar): só elas ganham neve em cima */
  doParque?: readonly THREE.Object3D[];
  /** as que ficam limpas (a mesa de piquenique, onde a Tia Liz serve) */
  limpas?: readonly THREE.Object3D[];
}

/**
 * A NEVE DE QUALQUER CENA (desde 2026-12-04, para o clube nevar igual ao
 * parque): o que era do Villa Lobos virou opção. O parque passa os nomes de
 * sempre por `montarNeveNoParque`; outra cena passa os dela.
 */
export interface OpcoesDaNeveNaCena {
  agua?: { trocarCores(cores: Partial<CoresDoLago>): void };
  /** as peças que estavam no mundo antes do Natal montar: só elas ganham neve em cima */
  doCenario?: readonly THREE.Object3D[];
  /** as que ficam limpas, por referência ou pelo nome (`name` ou `userData.peca`) */
  limpas?: Iterable<THREE.Object3D | string>;
  /**
   * as com coisa debaixo do telhado: só o alto delas neva (por referência ou pelo nome) — o que chega a 70 cm do
   * topo da peça, ou, com `acima`, o que passa dessa altura no mundo (o prédio com uma placa ou uma caixa d'água
   * mais alta que o telhado)
   */
  soOAlto?: Iterable<THREE.Object3D | string | { peca: THREE.Object3D; acima: number }>;
  /** os lotes rentes ao chão que a neve enterra (pelo nome) */
  enterrados?: Iterable<string>;
  /** onde não neva (a barraca, um telhado fechado) */
  abrigos?: AbrigoDaNeve[];
  /** o chão próprio da cena: cor de sempre → o que ela vira (por cima da tabela comum) */
  trocasExtras?: ReadonlyArray<readonly [number, Troca]>;
  /** pedaços de chão que moram DENTRO de um grupo (a pista da estrada, em trechos) e a troca de cada um */
  chaoSolto?: Iterable<readonly [THREE.Mesh, Troca]>;
  /** sem as pegadas, o bafo e a neve dos galhos (ninguém anda a pé na estrada) */
  semVida?: boolean;
}

/** separa uma lista de peças e nomes em dois conjuntos */
function porPecaOuNome(lista: Iterable<THREE.Object3D | string> | undefined): { pecas: Set<THREE.Object3D>; nomes: Set<string> } {
  const pecas = new Set<THREE.Object3D>();
  const nomes = new Set<string>();
  for (const x of lista ?? []) {
    if (typeof x === 'string') nomes.add(x);
    else pecas.add(x);
  }
  return { pecas, nomes };
}

/** as peças que ninguém deixaria nevadas: onde se joga, onde se come, o que é gelo e o que mora dentro da barraca */
const LIMPAS = [
  'barraca-iglu', 'canga', 'mesinha-dobravel', 'mochilas', 'mesinha-de-xadrez', 'mesa-de-sorveteria',
  'cesta-de-biscoitos', 'pedrinha-de-quicar', 'moedinha', 'borda-de-gelo', 'cristal-de-gelo', 'poste-de-gelo',
  'agua-do-lago', 'libelulas', 'varal-de-luzinhas',
  // a cabana do curling já nasce nevada (`world/natal/cabanaDoCurling.ts`), e as pedras da prateleira andam
  'cabana-do-curling', 'pedras-de-curling',
  // a vida do lago: bicho na água e folha boiando não juntam neve
  'pato-do-lago', 'patinho', 'garca', 'tigre-dagua', 'ninfeias', 'taboal', 'tronco-do-lago',
  // o presente do Cookie, dentro da cabine da bilheteria (antes do dia 25 a neve já cai, e ele mora lá desde o globo)
  'prensa-do-cookie',
];

/**
 * Os prédios com gente e coisa DEBAIXO do telhado (o balcão do aluguel, a
 * vitrine da sorveteria, o assento da cabine da roda): neles só o ALTO neva —
 * a malha que chega a menos de 70 cm do topo da peça. O resto está coberto.
 */
const SO_O_ALTO = ['roda-gigante', 'bilheteria', 'sorveteria', 'loja-de-patins', 'loja-de-roupas', 'arquibancada'];

/** os lotes rentes ao chão que a neve enterra (o capim e as pedrinhas da beira dos caminhos) */
const ENTERRADOS = ['tufos-da-beira', 'pedrinhas-da-beira'];

export function montarNeveNoParque(w: WorldBuilder, pecas: PecasDaNeve = {}): NeveDoParque | null {
  // os flocos não caem dentro da barraca da clareira
  const abrigos: AbrigoDaNeve[] = [];
  const barraca = w.root.children.find((c) => c.userData.peca === 'barraca-iglu');
  // e os que se dizem abrigo (a cabana do curling, no dia 25: `world/natal/cabanaDoCurling.ts`)
  for (const abrigo of [barraca, ...w.root.children.filter((c) => c.userData.abrigoDaNeve)]) {
    if (!abrigo) continue;
    const caixa = new THREE.Box3().setFromObject(abrigo);
    const centro = caixa.getCenter(new THREE.Vector3());
    const tam = caixa.getSize(new THREE.Vector3());
    abrigos.push({ x: centro.x, z: centro.z, raio: Math.max(tam.x, tam.z) * 0.48, teto: caixa.max.y });
  }
  const pronta = montarNeve(w, {
    agua: pecas.agua,
    doCenario: pecas.doParque,
    limpas: [...LIMPAS, ...(pecas.limpas ?? [])],
    soOAlto: SO_O_ALTO,
    enterrados: ENTERRADOS,
    abrigos,
  });
  if (pronta) w.root.userData.neveDoParque = pronta;
  return pronta;
}

/**
 * SÓ A NEVE EM CIMA (sem trocar o chão, sem flocos nem céu), para o lugar que já tem a sua neve: as copas, as sebes
 * e os telhados da rua do Ari, que continuavam verdes em volta de um jardim branco. Devolve a função que cobre as
 * peças que chegarem depois (as que o decorador do quintal monta), e que só mexe em cada peça uma vez.
 */
export function nevarEmCima(w: WorldBuilder): (pecas: Iterable<THREE.Object3D>) => number {
  const emCima = new NeveEmCima(P.neveEmCima);
  const cobertas = new WeakSet<THREE.Object3D>();
  w.aoDesmontar(() => emCima.dispose());
  return (pecas) => {
    let nevados = 0;
    for (const peca of pecas) {
      if (cobertas.has(peca)) continue;
      cobertas.add(peca);
      const acima = (peca.userData.neveAcima as number | undefined) ?? -Infinity, caixa = new THREE.Box3();
      peca.traverse((x) => {
        const m = x as THREE.Mesh;
        if (!m.isMesh || Array.isArray(m.material) || (m.renderOrder > 0 && !m.material.depthWrite)) return;
        if (acima > -Infinity && caixa.setFromObject(m).max.y < acima) return;
        const c = emCima.cobrir(m.material);
        if (!c) return;
        m.material = c;
        nevados++;
      });
    }
    return nevados;
  };
}

export function montarNeve(w: WorldBuilder, o: OpcoesDaNeveNaCena = {}): NeveDoParque | null {
  const g = w.game;
  if (!jaNevou(g)) return null;
  g.ceuDaCena(CEU_DE_INVERNO);

  // a areia do lago é do material da água: ela mesma pinta a beira de neve
  o.agua?.trocarCores({ areia: P.neveDoChao, areiaMolhada: P.neveMolhada });
  // o capim baixo e as pedrinhas da beira ficaram por baixo da neve
  const enterrados = new Set(o.enterrados ?? []);
  if (enterrados.size) {
    w.root.traverse((x) => {
      if (enterrados.has(x.name)) x.visible = false;
    });
  }
  const trocas = new Map(TROCAS);
  for (const [cor, troca] of o.trocasExtras ?? []) trocas.set(cor, troca);

  // ------------------------------------------------------------------ o chão
  const neve = new NeveDoChao({ desenho: neveFofa(7), lado: 7, polvilho: polvilhoDeNeve(5), ladoDoPolvilho: 5 });
  let trocados = 0;
  for (const filho of w.root.children) {
    const m = filho as THREE.Mesh;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh) continue;
    const mat = m.material as THREE.MeshToonMaterial;
    if (!mat || Array.isArray(mat) || !mat.isMeshToonMaterial || mat.onBeforeCompile !== SEM_SHADER) continue;
    // só chão: o decalque (na fila de pintura) ou o chão de base (abaixo de zero; o `groundWithHoles` é forma, e se marca)
    const chao = m.renderOrder > 0
      ? !mat.depthWrite
      : m.position.y < 0 && (m.geometry.type === 'PlaneGeometry' || m.userData.chaoDaCena === true);
    if (!chao) continue;
    const troca = trocas.get(mat.color.getHex());
    if (!troca) continue;
    m.material = neve.material(mat, troca.jeito, troca.cor, troca.quanto ?? 0);
    m.userData.neve = troca.jeito;
    m.userData.neveQuanto = troca.quanto ?? 0;
    trocados++;
  }

  for (const [m, troca] of o.chaoSolto ?? []) {
    m.material = neve.material(m.material as THREE.MeshToonMaterial, troca.jeito, troca.cor, troca.quanto ?? 0);
    m.userData.neve = troca.jeito;
    trocados++;
  }

  // ------------------------------------------------------- a neve em cima
  const emCima = new NeveEmCima(P.neveEmCima);
  let nevados = 0;
  const limpas = porPecaOuNome(o.limpas);
  const alturas = new Map<THREE.Object3D, number>();
  const soOAlto = porPecaOuNome([...(o.soOAlto ?? [])].map((x) => {
    if (typeof x === 'string' || x instanceof THREE.Object3D) return x;
    alturas.set(x.peca, x.acima);
    return x.peca;
  }));
  for (const peca of o.doCenario ?? []) {
    if (limpas.pecas.has(peca) || peca.userData.bicho || peca.userData.pingpong) continue;
    if (limpas.nomes.has(peca.userData.peca) || limpas.nomes.has(peca.name) || peca.name === 'nuvem') continue;
    if (peca.userData.neve) continue; // o chão que já virou neve
    const soAlto = soOAlto.pecas.has(peca) || soOAlto.nomes.has(peca.userData.peca) || soOAlto.nomes.has(peca.name);
    // (a peça com telhado diz sozinha a partir de que altura neva nela: o ponto de ônibus)
    const topo = (peca.userData.neveAcima as number | undefined) ?? (!soAlto ? -Infinity : alturas.get(peca) ?? new THREE.Box3().setFromObject(peca).max.y - 0.7);
    const caixa = new THREE.Box3();
    peca.traverse((x) => {
      const m = x as THREE.Mesh;
      if (!m.isMesh || m.userData.neve || x.userData.bicho) return;
      if (limpas.pecas.has(x)) return;
      if (topo > -Infinity && caixa.setFromObject(m).max.y < topo) return;
      // o decalque de chão (na fila de pintura) e o chão de base ficam com a neve do chão
      const mat0 = m.material as THREE.Material;
      if (!Array.isArray(m.material) && m.renderOrder > 0 && !mat0.depthWrite) return;
      if (Array.isArray(m.material)) {
        m.material = m.material.map((y) => emCima.cobrir(y) ?? y);
      } else {
        const c = emCima.cobrir(m.material);
        if (!c) return;
        m.material = c;
      }
      nevados++;
    });
  }

  // ------------------------------------------------------------- os flocos
  const flocos = new FlocosDeNeve(FLOCOS, CAIXA, o.abrigos ?? []);
  flocos.cor = P.flocoDeNeve;
  w.root.add(flocos.malha);

  w.onUpdate((dt) => {
    neve.tique(dt);
    flocos.tique(dt);
  });
  w.aoDesmontar(() => {
    neve.dispose();
    emCima.dispose();
    flocos.dispose();
  });
  // as pegadas, o bafo e a neve que cai do galho (`vidaNaNeve.ts`)
  if (!o.semVida) w.root.userData.vidaNaNeve = montarVidaNaNeve(w);

  const pronta: NeveDoParque = { trocados, nevados, materiaisNevados: emCima.quantas, flocos };
  w.root.userData.neve = pronta;
  return pronta;
}
