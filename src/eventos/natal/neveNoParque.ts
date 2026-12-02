import * as THREE from 'three';
import type { GameAPI, SceneAmbient } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PALETTE as P } from '../../palette';
import { FlocosDeNeve, NeveDoChao, type AbrigoDaNeve, type CoresDoLago, type JeitoDaNeve } from '../../core/shaders';
import { neveFofa, polvilhoDeNeve } from '../../world/texturasDeNeve';
import { diaDeNatalNoParque } from '../Natal';

/*
 * O PARQUE NEVADO NO DIA DE NATAL (pedido do Renan, 2026-12-02: "queria que
 * tivesse mais neve, já que todos vão estar vestidos para o frio, deixe a neve
 * com uma textura bem feita e deixe nevando"). É CAMADA, como o resto do dia:
 * o Villa-Lobos de sempre não muda uma linha, e sem o dia nada daqui monta.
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

/** o céu de base do parque hoje: o de inverno no dia de Natal, e nada por cima nos outros */
export function ceuDoDiaDeNatal(g: GameAPI): Partial<SceneAmbient> {
  return diaDeNatalNoParque(g) ? CEU_DE_INVERNO : {};
}

interface Troca {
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
  readonly flocos: FlocosDeNeve;
}

/** o que a camada pede emprestado ao parque: a água do lago, que pinta a própria areia */
export interface PecasDaNeve {
  agua?: { trocarCores(cores: Partial<CoresDoLago>): void };
}

/** os lotes rentes ao chão que a neve enterra (o capim e as pedrinhas da beira dos caminhos) */
const ENTERRADOS = new Set(['tufos-da-beira', 'pedrinhas-da-beira']);

export function montarNeveNoParque(w: WorldBuilder, pecas: PecasDaNeve = {}): NeveDoParque | null {
  const g = w.game;
  if (!diaDeNatalNoParque(g)) return null;
  g.ceuDaCena(CEU_DE_INVERNO);

  // a areia do lago é do material da água: ela mesma pinta a beira de neve
  pecas.agua?.trocarCores({ areia: P.neveDoChao, areiaMolhada: P.neveMolhada });
  // o capim baixo e as pedrinhas da beira ficaram por baixo da neve
  w.root.traverse((o) => {
    if (ENTERRADOS.has(o.name)) o.visible = false;
  });

  // ------------------------------------------------------------------ o chão
  const neve = new NeveDoChao({ desenho: neveFofa(7), lado: 7, polvilho: polvilhoDeNeve(5), ladoDoPolvilho: 5 });
  let trocados = 0;
  for (const filho of w.root.children) {
    const m = filho as THREE.Mesh;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh) continue;
    const mat = m.material as THREE.MeshToonMaterial;
    if (!mat || Array.isArray(mat) || !mat.isMeshToonMaterial || mat.onBeforeCompile !== SEM_SHADER) continue;
    // só chão: o decalque (na fila de pintura) ou o chão de base (abaixo de zero)
    const chao = m.renderOrder > 0 ? !mat.depthWrite : m.position.y < 0 && m.geometry.type === 'PlaneGeometry';
    if (!chao) continue;
    const troca = TROCAS.get(mat.color.getHex());
    if (!troca) continue;
    m.material = neve.material(mat, troca.jeito, troca.cor, troca.quanto ?? 0);
    m.userData.neve = troca.jeito;
    trocados++;
  }

  // ------------------------------------------------------------- os flocos
  const abrigos: AbrigoDaNeve[] = [];
  const barraca = w.root.children.find((c) => c.userData.peca === 'barraca-iglu');
  if (barraca) {
    const caixa = new THREE.Box3().setFromObject(barraca);
    const centro = caixa.getCenter(new THREE.Vector3());
    const tam = caixa.getSize(new THREE.Vector3());
    abrigos.push({ x: centro.x, z: centro.z, raio: Math.max(tam.x, tam.z) * 0.48, teto: caixa.max.y });
  }
  const flocos = new FlocosDeNeve(FLOCOS, CAIXA, abrigos);
  flocos.cor = P.flocoDeNeve;
  w.root.add(flocos.malha);

  w.onUpdate((dt) => {
    neve.tique(dt);
    flocos.tique(dt);
  });
  w.aoDesmontar(() => {
    neve.dispose();
    flocos.dispose();
  });
  const pronta: NeveDoParque = { trocados, flocos };
  w.root.userData.neveDoParque = pronta;
  return pronta;
}
