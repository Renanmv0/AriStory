import * as THREE from 'three';
import { ruidoDoRio } from './aguaDoRio';

/**
 * A ÁGUA DO OFURÔ LOTADO (`docs/CHALES.md`), vista de FRENTE, atrás de um vidro. São duas peças que dividem a mesma linha
 * d'água (a fila de alturas da física, `minigames/ofuro/fisica.ts`):
 *
 *  - a **frente**: o pano de água entre quem olha e os hóspedes. Clara perto da superfície, mais fechada no fundo, com o veio
 *    de luz correndo e o fio branco da linha d'água. Ela é fina de cor de propósito: rostinho debaixo d'água tem que se ler;
 *  - o **topo**: a superfície de verdade, da frente ao fundo da tina, que corta cada hóspede na altura certa.
 */
export interface CoresDoOfuro { raso: number; fundo: number; luz: number; espuma: number }

export class AguaDoOfuro {
  readonly grupo = new THREE.Group();
  private readonly frente: THREE.BufferGeometry;
  private readonly topo: THREE.BufferGeometry;
  private readonly u: Record<string, THREE.IUniform>;

  constructor(private readonly meia: number, z: readonly [fundo: number, frente: number], private readonly colunas: number, cores: CoresDoOfuro) {
    this.u = { uTempo: { value: 0 }, uRuido: { value: ruidoDoRio() }, uRaso: { value: new THREE.Color(cores.raso) }, uFundo: { value: new THREE.Color(cores.fundo) }, uLuz: { value: new THREE.Color(cores.luz) }, uEspuma: { value: new THREE.Color(cores.espuma) }, uAgito: { value: 0 } };
    this.frente = this.fita((i, k) => [this.x(i), k ? 0 : 1, z[1]]); this.topo = this.fita((i, k) => [this.x(i), 1, z[k ? 1 : 0]]);
    const f = new THREE.Mesh(this.frente, this.material(false)), t = new THREE.Mesh(this.topo, this.material(true)); f.renderOrder = 6; t.renderOrder = 5; f.name = 'agua-de-frente'; t.name = 'agua-de-cima';
    for (const m of [f, t]) { m.frustumCulled = false; m.userData.semSombra = true; m.castShadow = m.receiveShadow = false; } this.grupo.add(t, f);
  }
  private x(i: number): number { return -this.meia + (2 * this.meia * i) / this.colunas; }
  private fita(onde: (i: number, k: 0 | 1) => [number, number, number]): THREE.BufferGeometry {
    const pos: number[] = [], sup: number[] = [], idx: number[] = []; for (let i = 0; i <= this.colunas; i++) for (const k of [0, 1] as const) { pos.push(...onde(i, k)); sup.push(1); if (i < this.colunas) { const a = i * 2; if (!k) idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aLinha', new THREE.Float32BufferAttribute(sup, 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx); return g;
  }
  private material(deCima: boolean): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, defines: deCima ? { DE_CIMA: 1 } : {},
      vertexShader: 'attribute float aLinha; varying vec3 vP; varying float vLinha; void main() { vP = position; vLinha = aLinha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform float uTempo, uAgito; uniform sampler2D uRuido; uniform vec3 uRaso, uFundo, uLuz, uEspuma; varying vec3 vP; varying float vLinha;
        float veio(vec2 p, float t) { float a = texture2D(uRuido, p + vec2(t * 0.017, t * 0.011)).b, b = texture2D(uRuido, p * 1.31 + vec2(-t * 0.013, t * 0.019) + 0.37).b; return pow(clamp(1.0 - min(a, b) * 1.15, 0.0, 1.0), 5.0); }
        void main() {
          #ifdef DE_CIMA
            vec2 p = vP.xz * vec2(0.21, 0.34); float n = texture2D(uRuido, p + vec2(uTempo * 0.02, uTempo * 0.013)).r, c = veio(p * 1.4, uTempo * 1.6), renda = smoothstep(0.62, 0.74, n) * (0.35 + uAgito);
            vec3 cor = mix(uRaso, uLuz, 0.45 + n * 0.3) + uLuz * c * 0.55; gl_FragColor = vec4(mix(cor, uEspuma, clamp(renda, 0.0, 0.85)), 0.5 + c * 0.25 + renda * 0.3);
          #else
            float d = vLinha - vP.y; vec2 p = vP.xy * 0.2; float t = uTempo; vec2 torce = (texture2D(uRuido, p * 0.6 + t * 0.01).rg - 0.5) * 0.09;
            float c = veio(p + torce, t) * exp(-d * 0.42), feixe = smoothstep(0.35, 1.0, sin(vP.x * 2.6 + vP.y * 0.75 + sin(t * 0.21) * 1.6) * 0.5 + 0.5) * exp(-d * 0.62) * 0.2;
            vec3 cor = mix(uRaso, uFundo, smoothstep(0.0, 3.8, d)) + uLuz * (c * 0.75 + feixe); float a = mix(0.17, 0.4, smoothstep(0.0, 3.4, d)) + c * 0.2 + feixe * 0.35;
            float w = fwidth(d), fio = 1.0 - smoothstep(0.045, 0.045 + w * 1.6, d), sob = exp(-max(d - 0.03, 0.0) * 11.0); cor = mix(cor, uLuz, sob * 0.6); a += sob * 0.2; cor = mix(cor, uEspuma, fio); a = mix(a, 0.94, fio);
            gl_FragColor = vec4(cor, a);
          #endif
          #include <colorspace_fragment>
        }`,
    });
  }
  /** a linha d'água de agora: `em(x)` é a altura em cada ponto; `agito` engrossa a espuma */
  quadro(em: (x: number) => number, dt: number, agito = 0): void {
    this.u.uTempo.value += dt; this.u.uAgito.value = agito; const f = this.frente.attributes.position as THREE.BufferAttribute, l = this.frente.attributes.aLinha as THREE.BufferAttribute, t = this.topo.attributes.position as THREE.BufferAttribute, T = this.u.uTempo.value as number;
    for (let i = 0; i <= this.colunas; i++) { const x = this.x(i), y = em(x); f.setY(i * 2, y); l.setX(i * 2, y); l.setX(i * 2 + 1, y); t.setY(i * 2 + 1, y); t.setY(i * 2, y + Math.sin(x * 3.1 + T * 1.7) * 0.012); }
    f.needsUpdate = l.needsUpdate = t.needsUpdate = true;
  }
}
