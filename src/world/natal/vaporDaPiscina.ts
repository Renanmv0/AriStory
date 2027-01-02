import * as THREE from 'three';
import { brilhoEmLote } from '../../core/materials';
import { PALETTE as P } from '../../palette';

/*
 * O VAPOR DA PISCINA AQUECIDA (o clube no Natal, `eventos/natal/noClube.ts`;
 * a escolha do Renan: a piscina continua de nadar, aquecida, com vapor
 * subindo). Um lote só de manchas macias viradas para a câmera (o
 * `brilhoEmLote`, somado ao que está atrás: em cima da água azul ele clareia,
 * que é o que o vapor faz), cada uma nascendo num ponto da água, subindo
 * devagar, abrindo e sumindo — e renascendo noutro ponto.
 *
 * Contrato: a origem é o MEIO da superfície da água (a cena põe o grupo lá);
 * `largura` corre em X e `profundidade` em Z. Sem sombra e sem colisor.
 */

/** um sorteio que repete igual: o mesmo vapor toda vez */
function sorte(n: number): number {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export class VaporDaPiscina {
  readonly malha: THREE.InstancedMesh;
  private tempo = 0;
  private readonly m = new THREE.Matrix4();
  private readonly p = new THREE.Vector3();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3();
  private readonly cor = new THREE.Color();
  private readonly base = new THREE.Color(1, 1, 1);

  constructor(
    private readonly largura: number,
    private readonly profundidade: number,
    quantos = 46,
    /** quanto sobe, em metros, antes de sumir */
    private readonly alto = 1.2,
  ) {
    this.malha = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vaporDaPiscina, 0.26), quantos);
    this.malha.name = 'vapor-da-piscina';
    this.malha.userData.semSombra = true;
    this.malha.castShadow = false;
    // as manchas andam: a esfera envolvente é a da piscina inteira, com a altura do vapor
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 4;
    this.update(0);
  }

  update(dt: number): void {
    this.tempo += dt;
    const n = this.malha.count;
    for (let i = 0; i < n; i++) {
      // cada mancha no seu ritmo, e cada volta num lugar novo da água
      const vel = 0.07 + 0.05 * sorte(i * 3.1);
      const fase = this.tempo * vel + i / n;
      const p = fase - Math.floor(fase);
      const volta = Math.floor(fase) * 97 + i;
      const x = (sorte(volta) - 0.5) * (this.largura - 1.2);
      const z = (sorte(volta + 0.5) - 0.5) * (this.profundidade - 1.2);
      // nasce rente à água, sobe devagar e o ar morno faz ela tremer um pouco para os lados
      const balanco = Math.sin(this.tempo * 0.9 + i * 2.3) * 0.18 * p;
      this.p.set(x + balanco + 0.35 * p * p, 0.12 + p * this.alto, z - 0.2 * p * p);
      // abre subindo; aparece devagar e se desfaz no alto
      // fiapo, e não bola: largo e baixo, rente à água, e abrindo subindo
      const r = (0.45 + 1.1 * p) * (0.8 + 0.4 * sorte(volta + 0.25));
      this.s.set(r * 1.7, r * 0.55, r);
      this.malha.setMatrixAt(i, this.m.compose(this.p, this.q, this.s));
      const forca = THREE.MathUtils.smoothstep(p, 0, 0.22) * (1 - THREE.MathUtils.smoothstep(p, 0.35, 1)) * 0.75;
      this.malha.setColorAt(i, this.cor.copy(this.base).multiplyScalar(forca));
    }
    this.malha.instanceMatrix.needsUpdate = true;
    this.malha.instanceColor!.needsUpdate = true;
  }

  dispose(): void {
    this.malha.geometry.dispose();
  }
}
