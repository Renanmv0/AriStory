import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';

/*
 * AS MURETAS DE NEVE da guerra no campinho (`docs/NATAL.md` §5.3; as regras
 * em `minigames/guerraDeNeve/regras.ts`, `BARRICADA`). Cada uma é uma mureta
 * de BLOCOS de neve apertada, como forte de criança: três fiadas
 * desencontradas em cima de um montinho de neve amassada. A bolinha que bate
 * leva um bloco — o mais perto de onde ela pegou, de cima para baixo — e o
 * bloco cai rolando no chão do lado de quem jogou; na quarta, a mureta
 * desmancha e sobram o montinho e os pedaços.
 *
 * Todos os blocos e pedaços de todas as muretas são UM lote (cor por cópia: a
 * neve de cada bloco um tico diferente), e os montinhos uma malha só. Fora da
 * guerra o grupo fica escondido (o campinho volta a ser de frisbee).
 */

/** as medidas: as mesmas da regra (a mureta das regras tem 2 × 0,4 × 0,95) */
const COMPRIDO = 2.0;
const GROSSO = 0.4;
const FIADA = 0.33;
/** os blocos de cada fiada: o meio (no comprido) e o comprimento; a do meio é desencontrada */
const FIADAS: ReadonlyArray<ReadonlyArray<[number, number]>> = [
  [[-0.8, 0.41], [-0.4, 0.41], [0, 0.41], [0.4, 0.41], [0.8, 0.41]],
  [[-0.9, 0.21], [-0.6, 0.41], [-0.2, 0.41], [0.2, 0.41], [0.6, 0.41], [0.9, 0.21]],
  [[-0.78, 0.4], [-0.39, 0.4], [0, 0.4], [0.39, 0.4], [0.78, 0.4]],
];
const POR_MURETA = FIADAS.reduce((n, f) => n + f.length, 0);
/** quantos pedaços caídos cabem por mureta (os blocos que a bolinha leva e os do desmanche) */
const PEDACOS = POR_MURETA;

/**
 * O BLOCO: caixa de quina bem redonda, com o alto um tico abaulado e a beira
 * amassada pela posição (neve apertada com a mão não sai de régua), e a cor
 * nos vértices — o pé azulado, na sombra do próprio bloco, e o alto branco.
 */
function geoDoBloco(): THREE.BufferGeometry {
  const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.16);
  geo.deleteAttribute('uv');
  const pos = geo.getAttribute('position');
  const cor = new Float32Array(pos.count * 3);
  const clara = new THREE.Color(P.neveFofa), funda = new THREE.Color(P.neveFunda), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // amassado pela posição (o mesmo canto, o mesmo empurrão)
    const k = 1 + 0.045 * Math.sin(x * 9.1 + z * 5.3 + y * 3.7) + 0.03 * Math.sin(z * 13.7 - x * 7.9);
    const barriga = y > 0 ? 1 + 0.06 * (1 - Math.min(1, (x * x + z * z) * 2.2)) : 1;
    pos.setXYZ(i, x * k, y * barriga * (1 + 0.02 * Math.sin(x * 11 + z * 6)), z * k);
    c.copy(funda).lerp(clara, Math.min(1, Math.max(0, (y + 0.5) * 1.6)));
    cor.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  geo.computeVertexNormals();
  return geo;
}

/** o montinho de neve do pé: comprido, baixo e amassado */
function geoDoMontinho(semente: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
  geo.deleteAttribute('uv');
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = 1 + 0.1 * Math.sin(x * 4.3 + z * 2.9 + semente * 7) + 0.06 * Math.sin(z * 7.1 - x * 3 + semente * 3);
    pos.setXYZ(i, x * 0.42 * k, (y * 0.2 - 0.04) * k, z * (COMPRIDO / 2 + 0.3) * k);
  }
  geo.computeVertexNormals();
  return geo;
}

interface Bloco {
  /** a fiada (0 embaixo) */
  fiada: number;
  /** o meio no comprido da mureta */
  ao: number;
  matriz: THREE.Matrix4;
  cor: THREE.Color;
  de: boolean;
}
interface Pedaco {
  p: THREE.Vector3;
  v: THREE.Vector3;
  giro: THREE.Euler;
  vg: THREE.Vector3;
  s: THREE.Vector3;
  cor: THREE.Color;
  parado: boolean;
}
interface Mureta {
  x: number;
  z: number;
  /** para que lado do `x` fica quem se abriga (o lado contrário ao da risca) */
  atras: number;
  blocos: Bloco[];
  pedacos: Pedaco[];
}

export class BarricadasDeNeve {
  readonly group = new THREE.Group();
  private readonly muretas: Mureta[];
  private readonly lote: THREE.InstancedMesh;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly branco = new THREE.Color(1, 1, 1);
  private sujo = true;

  /**
   * @param onde o meio de cada mureta no chão
   * @param meio o `x` da risca do meio (as muretas viram de frente para ela)
   */
  constructor(onde: ReadonlyArray<{ x: number; z: number }>, meio: number) {
    this.group.name = 'barricadas-de-neve';
    this.muretas = onde.map(({ x, z }, i) => {
      const atras = Math.sign(x - meio) || 1;
      // um sorteio fixo por mureta: cada bloco um tico torto e de outro tamanho
      let s = 0x9e3779b9 ^ (i * 7919);
      const sorte = (): number => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      const blocos: Bloco[] = [];
      FIADAS.forEach((fiada, f) => {
        for (const [ao, comp] of fiada) {
          const alto = FIADA * (1.02 + (sorte() - 0.5) * 0.08);
          const grosso = (GROSSO - f * 0.03) * (1 + (sorte() - 0.5) * 0.06);
          const p = new THREE.Vector3(x + atras * f * 0.012, (f + 0.5) * FIADA - 0.02, z + ao);
          const giro = new THREE.Quaternion().setFromEuler(new THREE.Euler((sorte() - 0.5) * 0.06, (sorte() - 0.5) * 0.12, (sorte() - 0.5) * 0.05));
          // o comprido do bloco é o `z` do mundo
          const matriz = new THREE.Matrix4().compose(p, giro, new THREE.Vector3(grosso, alto, comp * (1.04 + sorte() * 0.04)));
          const cor = new THREE.Color().setScalar(0.96 + sorte() * 0.04);
          cor.b = Math.min(1, cor.b + 0.02);
          blocos.push({ fiada: f, ao, matriz, cor, de: true });
        }
      });
      return { x, z, atras, blocos, pedacos: [] };
    });

    const montes = onde.map(({ x, z }, i) => geoDoMontinho(i * 0.37 + 0.1).translate(x, 0, z));
    const monte = new THREE.Mesh(mergeGeometries(montes), toon(P.neveFofa));
    monte.name = 'montinhos-das-muretas';
    monte.receiveShadow = true;
    this.group.add(monte);

    this.lote = new THREE.InstancedMesh(geoDoBloco(), toon(0xffffff, { corPorVertice: true }), onde.length * (POR_MURETA + PEDACOS));
    this.lote.name = 'blocos-das-muretas';
    this.lote.castShadow = true;
    this.lote.receiveShadow = true;
    // os pedaços rolam para fora da caixa de nascença
    this.lote.frustumCulled = false;
    this.group.add(this.lote);
    this.redesenhar();
  }

  /** todas as muretas de pé de novo, sem pedaço no chão (a rodada nova) */
  reconstruir(): void {
    for (const m of this.muretas) {
      for (const b of m.blocos) b.de = true;
      m.pedacos.length = 0;
    }
    this.sujo = true;
  }

  /** quantos blocos ainda estão de pé na mureta `i` (o teste conta) */
  blocosDePe(i: number): number {
    return this.muretas[i].blocos.filter((b) => b.de).length;
  }

  /** quantos pedaços caídos há na mureta `i` */
  pedacosNoChao(i: number): number {
    return this.muretas[i].pedacos.length;
  }

  /**
   * A bolinha bateu na mureta `i`, no ponto `onde`, vindo na direção `(vx, vz)`:
   * cai o bloco mais perto, de cima para baixo (um bloco do meio com outro em
   * cima não sai), e rola para o lado de lá da bolinha.
   */
  bater(i: number, onde: THREE.Vector3, vx: number, vz: number): void {
    const m = this.muretas[i];
    const livre = (b: Bloco): boolean =>
      b.de && !m.blocos.some((c) => c.de && c.fiada === b.fiada + 1 && Math.abs(c.ao - b.ao) < 0.3);
    let melhor: Bloco | null = null, nota = Infinity;
    for (const b of m.blocos) {
      if (!livre(b)) continue;
      const n = Math.abs(m.z + b.ao - onde.z) + (2 - b.fiada) * 0.35;
      if (n < nota) { nota = n; melhor = b; }
    }
    if (melhor) this.derrubar(m, melhor, vx, vz, 1);
    this.sujo = true;
  }

  /** a mureta `i` desmancha: todo bloco que sobrou cai (ficam o montinho e os pedaços) */
  desmanchar(i: number, vx: number, vz: number): void {
    const m = this.muretas[i];
    for (const b of m.blocos) if (b.de) this.derrubar(m, b, vx, vz, 0.55);
    this.sujo = true;
  }

  private derrubar(m: Mureta, b: Bloco, vx: number, vz: number, forca: number): void {
    b.de = false;
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    b.matriz.decompose(p, q, s);
    const l = Math.hypot(vx, vz) || 1;
    const f = (0.9 + Math.random() * 0.9) * forca;
    if (m.pedacos.length >= PEDACOS) m.pedacos.shift();
    // o bloco quebra: o pedaço é um tanto menor que ele
    const k = 0.55 + Math.random() * 0.2;
    m.pedacos.push({
      p,
      v: new THREE.Vector3((vx / l) * f + (Math.random() - 0.5) * 0.6, 0.8 + Math.random() * 1.1, (vz / l) * f + (Math.random() - 0.5) * 0.8),
      giro: new THREE.Euler().setFromQuaternion(q),
      vg: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 9),
      s: new THREE.Vector3(s.x * k, s.y * k, s.z * k * 0.8),
      cor: b.cor.clone(),
      parado: false,
    });
  }

  /** os pedaços rolando até assentar */
  update(dt: number): void {
    for (const m of this.muretas) {
      for (const pd of m.pedacos) {
        if (pd.parado) continue;
        pd.v.y -= 9.8 * dt;
        pd.p.addScaledVector(pd.v, dt);
        pd.giro.x += pd.vg.x * dt; pd.giro.y += pd.vg.y * dt; pd.giro.z += pd.vg.z * dt;
        // não entra na mureta de volta: o lado de onde a bolinha veio
        const assento = pd.s.y * 0.42;
        if (pd.p.y <= assento) {
          pd.p.y = assento;
          // deita de lado ao parar (o giro vai para o múltiplo de meia volta mais perto)
          pd.v.multiplyScalar(0.35);
          pd.v.y = Math.abs(pd.v.y) * 0.25;
          pd.vg.multiplyScalar(0.4);
          if (pd.v.lengthSq() < 0.05) {
            pd.parado = true;
            pd.giro.x = Math.round(pd.giro.x / (Math.PI / 2)) * (Math.PI / 2);
            pd.giro.z = Math.round(pd.giro.z / (Math.PI / 2)) * (Math.PI / 2);
          }
        }
        this.sujo = true;
      }
    }
    if (this.sujo) this.redesenhar();
  }

  private redesenhar(): void {
    let n = 0;
    for (const m of this.muretas) {
      for (const b of m.blocos) {
        if (!b.de) continue;
        this.lote.setMatrixAt(n, b.matriz);
        this.lote.setColorAt(n++, b.cor);
      }
      for (const pd of m.pedacos) {
        this.q.setFromEuler(pd.giro);
        // o pedaço deitado fica com o lado menor em pé
        this.lote.setMatrixAt(n, this.m.compose(pd.p, this.q, pd.s));
        this.lote.setColorAt(n++, pd.cor ?? this.branco);
      }
    }
    this.lote.count = n;
    this.lote.instanceMatrix.needsUpdate = true;
    if (this.lote.instanceColor) this.lote.instanceColor.needsUpdate = true;
    this.sujo = false;
  }
}
