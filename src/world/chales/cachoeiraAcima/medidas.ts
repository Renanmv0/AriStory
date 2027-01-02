import * as THREE from 'three';

/**
 * AS MEDIDAS DA SUBIDA (a Cachoeira Acima, `docs/CHALES.md`): cada fileira é um degrau de `ALTO` por `FUNDO`. A fileira
 * `r` tem o piso em `y = r · ALTO` e o meio em `z = −r · FUNDO`: subir é ir para longe da câmera.
 */
export const DEGRAU = { alto: 0.9, fundo: 1.34, /** meia largura da água: dali para fora são as pedras da beira */ meia: 5.0 } as const;
export const noDegrau = (r: number, x = 0, y = 0, alvo = new THREE.Vector3()): THREE.Vector3 => alvo.set(x, r * DEGRAU.alto + y, -r * DEGRAU.fundo);

/** um número de 0 a 1 que é sempre o mesmo para o mesmo lugar (o enfeite da fileira 37 não muda quando ela some e volta) */
export const naConta = (a: number, b = 0): number => { let n = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/**
 * O LOTE VIVO: um `InstancedMesh` refeito a cada quadro. `limpa()`, um `por()` por cópia, `fim()`; nada é criado depois do
 * construtor. O que não coube (passou do teto) fica de fora, sem quebrar.
 */
export class LoteVivo {
  readonly malha: THREE.InstancedMesh;
  n = 0;
  private readonly m = new THREE.Matrix4();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly c = new THREE.Color();
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, readonly teto: number, o: { sombra?: boolean; recebe?: boolean; cor?: boolean; nome?: string } = {}) {
    this.malha = new THREE.InstancedMesh(geo, mat, teto); this.malha.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.malha.frustumCulled = false; this.malha.count = 0;
    if (o.cor) { this.malha.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(teto * 3).fill(1), 3); this.malha.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    if (o.sombra === false) this.malha.userData.semSombra = true; this.malha.castShadow = o.sombra !== false; this.malha.receiveShadow = o.recebe !== false; this.malha.name = o.nome ?? 'lote-da-subida';
  }
  limpa(): void { this.n = 0; }
  /** uma cópia em `(x, y, z)`: o giro em volta do vertical, a escala (uma só, ou as três), e o tombo */
  por(x: number, y: number, z: number, giro = 0, s = 1, tomba = 0, rola = 0, sy = s, sz = s, cor?: number | THREE.Color): number {
    if (this.n >= this.teto) return -1; this.e.set(tomba, giro, rola); this.malha.setMatrixAt(this.n, this.m.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e), this.s.set(s, sy, sz)));
    if (cor !== undefined && this.malha.instanceColor) this.malha.setColorAt(this.n, typeof cor === 'number' ? this.c.setHex(cor) : cor); return this.n++;
  }
  /** uma cópia por matriz pronta */
  porMatriz(m: THREE.Matrix4, cor?: THREE.Color): number { if (this.n >= this.teto) return -1; this.malha.setMatrixAt(this.n, m); if (cor && this.malha.instanceColor) this.malha.setColorAt(this.n, cor); return this.n++; }
  fim(): void { this.malha.count = this.n; this.malha.visible = this.n > 0; this.malha.instanceMatrix.needsUpdate = true; if (this.malha.instanceColor) this.malha.instanceColor.needsUpdate = true; }
}
