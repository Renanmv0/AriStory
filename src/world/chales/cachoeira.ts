import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { brilhoEmLote, toon } from '../../core/materials';
import { aguaQueCai } from '../../core/aguaDoRio';
import { sorteio } from '../texturasDeChao';
import { ArcoIrisNaNevoa } from '../lavagemDoOnibus';
import { PINTADA, geoPedra, v3 } from './kit';
import { NIVEL } from './planta';

/**
 * A CACHOEIRA: o paredão de pedra em dois degraus, com musgo, e o rio inteiro caindo por ele. São três panos de água
 * (a queda grande, que bate numa pedra no meio do caminho e abre, e um fio de cada lado), a névoa que sobe do poço,
 * as gotas que pulam da espuma e um arco-íris fraquinho que aparece e some.
 *
 * O quadro: a água cai em `z = 0` e o poço é o `+Z`; o alto do paredão fica em `ALTO`. Centrada no meio do rio.
 */
export const CACHOEIRA = { alto: 5.4, meia: 3.0 } as const;
const ALTO = CACHOEIRA.alto;

/** um pano de água por um perfil `[z, y, meia largura]`, com `x` no meio dado; `curva` puxa as pontas para trás */
function pano(perfil: ReadonlyArray<readonly [number, number, number]>, x0: number, curva: number): THREE.BufferGeometry {
  const N = 14, pos: number[] = [], queda: number[] = [], idx: number[] = [];
  let total = 0; const andou = perfil.map((p, i) => (i ? (total += Math.hypot(p[0] - perfil[i - 1][0], p[1] - perfil[i - 1][1])) : 0));
  perfil.forEach(([z, y, meia], i) => { for (let j = 0; j <= N; j++) { const t = (j / N) * 2 - 1, x = t * meia; pos.push(x0 + x, y - t * t * 0.06, z - t * t * curva); queda.push(x0 * 1.7 + x, andou[i], total, meia - Math.abs(x)); } });
  for (let i = 0; i < perfil.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aQueda', new THREE.Float32BufferAttribute(queda, 4)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export class Cachoeira {
  readonly group = new THREE.Group();
  /** os três panos d'água, num grupo (a Villa Koisa tira eles da pedra para fazer a água descer) */
  readonly panos = new THREE.Group();
  private readonly nevoa: THREE.InstancedMesh;
  private readonly gotas: THREE.InstancedMesh;
  private readonly arco = new ArcoIrisNaNevoa(2.9, 0.42);
  private t = 0;
  private readonly m = new THREE.Matrix4();
  private readonly p = v3(0, 0, 0);
  private readonly s = v3(1, 1, 1);
  private readonly q = new THREE.Quaternion();
  private readonly c = new THREE.Color();
  private readonly sorte: number[];

  constructor(tempo: { value: number }) {
    this.group.name = 'cachoeira';
    const base = NIVEL.alto;
    // ------------------------------------------------ o paredão: pedras grandes em anfiteatro, dois andares
    const pedras: THREE.BufferGeometry[] = [], rnd = sorteio(4040);
    const poe = (r: number, x: number, y: number, z: number, achata = 0.85, musgo = 0.5): void => { pedras.push(geoPedra(r, rnd() * 50, { achata, musgo, detalhe: r > 1.55 ? 2 : 1 }).translate(x, y, z)); };
    // o fundo, atrás do pano d'água (escuro, molhado)
    for (const [x, y] of [[-2.3, 0.6], [0.2, 0.4], [2.5, 0.7], [-1.6, 2.6], [1.2, 2.5], [3.0, 2.8], [-2.9, 2.9]] as const) pedras.push(geoPedra(1.75, rnd() * 50, { achata: 1, musgo: 0.15, detalhe: 2, tom: P.chalePedraEscura }).translate(x, y, -1.9));
    // os dois lados, descendo para o poço em degraus
    for (const lado of [-1, 1] as const) {
      const fila: ReadonlyArray<readonly [number, number, number, number]> = [
        [4.4, 3.7, -1.3, 1.9], [4.6, 1.3, -0.7, 2.1], [6.9, 3.2, -1.5, 2.1], [7.2, 0.9, -0.2, 2.2], [9.4, 2.3, -1.2, 2.0], [9.8, 0.5, 0.5, 1.7], [11.8, 1.1, -0.6, 1.7], [5.4, 0.25, 1.6, 1.25], [7.6, 0.2, 2.1, 1.05], [13.6, 0.4, -0.4, 1.3], [6.0, 4.6, -2.8, 1.6], [8.8, 3.9, -3.2, 1.7], [4.0, 5.0, -2.2, 1.0],
      ];
      for (const [x, y, z, r] of fila) poe(r * (0.92 + rnd() * 0.16), lado * (x + (rnd() - 0.5) * 0.5), y, z, 0.86 + rnd() * 0.2, 0.62);
    }
    // a pedra do meio, onde a queda bate e abre, e as que furam o poço
    poe(0.95, 1.55, 2.0, -0.1, 0.62, 0.4); poe(0.75, -2.0, 0.0, 1.5, 0.7, 0.55); poe(0.55, 2.7, -0.2, 2.2, 0.75, 0.6); poe(0.48, -3.3, -0.2, 2.6, 0.7, 0.6);
    // o morro de grama por trás do alto
    for (const [x, z, r] of [[-7, -5.4, 4.2], [7.6, -5.6, 4.4], [0.4, -8.6, 5], [-13, -4.6, 3.4], [13.6, -4.8, 3.6]] as const) {
      const g = geoPedra(r, r + x, { achata: 0.62, musgo: 2, detalhe: 2 }); g.translate(x, 2.5, z); pedras.push(g);
    }
    const malha = new THREE.Mesh(mergeGeometries(pedras), PINTADA());
    this.group.add(malha);
    // ------------------------------------------------ os panos d'água
    const mat = aguaQueCai(tempo, { agua: P.rioMeio, crista: P.rioCrista, espuma: P.rioEspuma });
    const grande = pano([[-6, ALTO + 0.1, 2.5], [-3.2, ALTO + 0.02, 2.6], [-1.5, ALTO - 0.04, 2.75], [-0.75, ALTO - 0.28, 2.8], [-0.36, ALTO - 0.95, 2.85], [-0.1, 3.5, 2.85], [0.06, 2.4, 2.9], [0.34, 1.9, 3.0], [0.5, 1.0, 3.1], [0.6, 0.2, 3.2], [0.66, base - 0.25, 3.3]], 0, 0.34);
    const fioA = pano([[-1.3, 4.75, 0.42], [-0.2, 4.5, 0.46], [0.42, 3.9, 0.46], [0.75, 2.4, 0.5], [1.3, 1.9, 0.56], [1.62, 0.9, 0.55], [1.8, base - 0.2, 0.62]], -5.3, 0.12);
    const fioB = pano([[-1.4, 4.2, 0.3], [-0.1, 4.0, 0.34], [0.62, 3.2, 0.36], [0.9, 1.9, 0.4], [1.4, 1.3, 0.44], [1.8, 0.4, 0.42], [2.0, base - 0.2, 0.5]], 5.9, 0.1);
    for (const g of [grande, fioA, fioB]) { const m = new THREE.Mesh(g, mat); m.userData.semSombra = true; m.receiveShadow = true; this.panos.add(m); } this.group.add(this.panos);
    // ------------------------------------------------ a névoa, as gotas e o arco-íris
    this.nevoa = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vaporClaro, 0.07), 22);
    this.gotas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), toon(P.rioEspuma, { glow: 0.35 }), 46);
    this.sorte = Array.from({ length: 200 }, rnd);
    for (const l of [this.nevoa, this.gotas]) { l.frustumCulled = false; l.userData.semSombra = true; this.group.add(l); }
    for (let i = 0; i < 22; i++) this.nevoa.setColorAt(i, this.c.set(0x000000));
    this.arco.malha.position.set(0.4, base + 0.1, 2.3); this.arco.malha.rotation.y = 0.5;
    this.arco.malha.scale.setScalar(0.92);
    this.group.add(this.arco.malha);
    this.update(0);
  }

  update(dt: number): void {
    this.t += dt;
    const base = NIVEL.alto, R = this.sorte;
    for (let i = 0; i < 22; i++) {
      const vida = (this.t * (0.11 + R[i] * 0.07) + R[i + 30]) % 1, x = (R[i + 60] * 2 - 1) * 3.8, tam = 1.5 + vida * 2.6 + R[i + 90];
      this.p.set(x + Math.sin(this.t * 0.5 + i) * 0.3, base + 0.35 + vida * 2.3, 1.0 + R[i + 120] * 1.6 + vida * 1.1); this.m.compose(this.p, this.q, this.s.setScalar(tam));
      this.nevoa.setMatrixAt(i, this.m); this.nevoa.setColorAt(i, this.c.setScalar(Math.sin(vida * Math.PI) * 0.5));
    }
    for (let i = 0; i < 46; i++) {
      const fase = this.t * (0.95 + R[i] * 0.5) + R[i + 50] * 3, k = fase % 1, n = Math.floor(fase), a = Math.sin(n * 12.9 + i * 4.7) * 0.5, x = (Math.sin(n * 7.3 + i * 2.1)) * 3.2, alto = 0.45 + R[(i + n) % 150] * 0.75;
      this.p.set(x + a * k * 1.2, base + alto * 4 * k * (1 - k), 0.85 + k * (0.7 + R[i + 100] * 0.7)); this.m.compose(this.p, this.q, this.s.setScalar(0.035 + R[i + 20] * 0.03)); this.gotas.setMatrixAt(i, this.m);
    }
    this.nevoa.instanceMatrix.needsUpdate = true; this.nevoa.instanceColor!.needsUpdate = true; this.gotas.instanceMatrix.needsUpdate = true;
    // o arco-íris: aparece, fica um pouco e some, de meio em meio minuto
    const c = (this.t % 26) / 26, k = THREE.MathUtils.smoothstep(c, 0.12, 0.24) * (1 - THREE.MathUtils.smoothstep(c, 0.62, 0.74));
    this.arco.mostrar(k);
  }
}
