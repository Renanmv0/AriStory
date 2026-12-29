import * as THREE from 'three';
import { ruidoDoRio } from './aguaDoRio';

/**
 * A ÁGUA DO OFURÔ LOTADO (`docs/CHALES.md`), vista de FRENTE, atrás de um vidro. São três peças que dividem a mesma linha
 * d'água (a fila de alturas da física, `minigames/ofuro/fisica.ts`):
 *
 *  - o **fundo**: o pano atrás de todo mundo, turquesa de verdade, com o veio de luz correndo. É ele que dá a cor da água;
 *  - a **frente**: o pano entre quem olha e os hóspedes, quase só o fio branco da linha d'água e um véu. Ela é fina de propósito:
 *    rostinho debaixo d'água tem que se ler;
 *  - o **topo**: a superfície de verdade, da frente ao fundo da tina, que corta cada hóspede na altura certa.
 */
export interface CoresDoOfuro { raso: number; fundo: number; luz: number; espuma: number }

export class AguaDoOfuro {
  readonly grupo = new THREE.Group();
  private readonly frente: THREE.BufferGeometry;
  private readonly topo: THREE.BufferGeometry;
  private readonly fundo: THREE.BufferGeometry;
  private readonly u: Record<string, THREE.IUniform>;

  constructor(private readonly meia: number, z: readonly [fundo: number, frente: number], private readonly colunas: number, cores: CoresDoOfuro) {
    this.u = { uTempo: { value: 0 }, uRuido: { value: ruidoDoRio() }, uRaso: { value: new THREE.Color(cores.raso) }, uFundo: { value: new THREE.Color(cores.fundo) }, uLuz: { value: new THREE.Color(cores.luz) }, uEspuma: { value: new THREE.Color(cores.espuma) }, uAgito: { value: 0 } };
    this.frente = this.fita((i, k) => [this.x(i), k ? 0 : 1, z[1]]); this.topo = this.fita((i, k) => [this.x(i), 1, z[k ? 1 : 0]]);
    this.fundo = this.fita((i, k) => [this.x(i), k ? 0 : 1, z[0]]); const f = new THREE.Mesh(this.frente, this.material('FRENTE')), t = new THREE.Mesh(this.topo, this.material('DE_CIMA')), b = new THREE.Mesh(this.fundo, this.material('FUNDO')); b.renderOrder = 3; b.name = 'agua-do-fundo'; f.renderOrder = 6; t.renderOrder = 5; f.name = 'agua-de-frente'; t.name = 'agua-de-cima';
    for (const m of [f, t, b]) { m.frustumCulled = false; m.userData.semSombra = true; m.castShadow = m.receiveShadow = false; } this.grupo.add(b, t, f);
  }
  private x(i: number): number { return -this.meia + (2 * this.meia * i) / this.colunas; }
  private fita(onde: (i: number, k: 0 | 1) => [number, number, number]): THREE.BufferGeometry {
    const pos: number[] = [], sup: number[] = [], idx: number[] = []; for (let i = 0; i <= this.colunas; i++) for (const k of [0, 1] as const) { pos.push(...onde(i, k)); sup.push(1); if (i < this.colunas) { const a = i * 2; if (!k) idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aLinha', new THREE.Float32BufferAttribute(sup, 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx); return g;
  }
  private material(qual: 'FRENTE' | 'DE_CIMA' | 'FUNDO'): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, defines: { [qual]: 1 },
      vertexShader: 'attribute float aLinha; varying vec3 vP; varying float vLinha; void main() { vP = position; vLinha = aLinha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform float uTempo, uAgito; uniform sampler2D uRuido; uniform vec3 uRaso, uFundo, uLuz, uEspuma; varying vec3 vP; varying float vLinha;
        float veio(vec2 p, float t) { float a = texture2D(uRuido, p + vec2(t * 0.017, t * 0.011)).b, b = texture2D(uRuido, p * 1.31 + vec2(-t * 0.013, t * 0.019) + 0.37).b; return pow(clamp(1.0 - min(a, b) * 1.15, 0.0, 1.0), 5.0); }
        void main() {
          #ifdef DE_CIMA
            vec2 p = vP.xz * vec2(0.16, 0.09); float n = texture2D(uRuido, p + vec2(uTempo * 0.02, uTempo * 0.013)).r, c = veio(p * 1.4, uTempo * 1.6), renda = smoothstep(0.6, 0.8, n) * (0.12 + uAgito * 0.6);
            vec3 cor = mix(uRaso, uLuz, 0.3 + n * 0.35) + uLuz * c * 0.2; gl_FragColor = vec4(mix(cor, uEspuma, clamp(renda, 0.0, 0.85)), 0.62 + renda * 0.25);
          #else
            float d = vLinha - vP.y; vec2 p = vP.xy * 0.2; float t = uTempo; vec2 torce = (texture2D(uRuido, p * 0.6 + t * 0.01).rg - 0.5) * 0.09;
            float c = veio(p + torce, t) * exp(-d * 0.42), feixe = smoothstep(0.35, 1.0, sin(vP.x * 2.6 + vP.y * 0.75 + sin(t * 0.21) * 1.6) * 0.5 + 0.5) * exp(-d * 0.62) * 0.12;
            vec3 cor = mix(uRaso, uFundo, smoothstep(0.0, 3.8, d)) + uLuz * (c * 0.4 + feixe); 
            #ifdef FUNDO
              gl_FragColor = vec4(cor + uLuz * c * 0.25, mix(0.86, 0.95, smoothstep(0.0, 2.0, d)));
            #else
            float a = mix(0.08, 0.17, smoothstep(0.0, 3.4, d)) + c * 0.03;
            float w = fwidth(d), fio = 1.0 - smoothstep(0.045, 0.045 + w * 1.6, d), sob = exp(-max(d - 0.03, 0.0) * 11.0); cor = mix(cor, uLuz, sob * 0.6); a += sob * 0.14; cor = mix(cor, uEspuma, fio); a = mix(a, 0.94, fio);
            gl_FragColor = vec4(cor, a);
            #endif
          #endif
          #include <colorspace_fragment>
        }`,
    });
  }
  /** a linha d'água de agora: `em(x)` é a altura em cada ponto; `agito` engrossa a espuma */
  quadro(em: (x: number) => number, dt: number, agito = 0): void {
    this.u.uTempo.value += dt; this.u.uAgito.value = agito; const b = this.fundo.attributes.position as THREE.BufferAttribute, lb = this.fundo.attributes.aLinha as THREE.BufferAttribute, f = this.frente.attributes.position as THREE.BufferAttribute, l = this.frente.attributes.aLinha as THREE.BufferAttribute, t = this.topo.attributes.position as THREE.BufferAttribute, T = this.u.uTempo.value as number;
    for (let i = 0; i <= this.colunas; i++) { const x = this.x(i), y = em(x); f.setY(i * 2, y); l.setX(i * 2, y); l.setX(i * 2 + 1, y); t.setY(i * 2 + 1, y); const atras = y + Math.sin(x * 3.1 + T * 1.7) * 0.012; t.setY(i * 2, atras); b.setY(i * 2, atras); lb.setX(i * 2, atras); lb.setX(i * 2 + 1, atras); }
    b.needsUpdate = lb.needsUpdate = f.needsUpdate = l.needsUpdate = t.needsUpdate = true;
  }
}

/** o CÉU PINTADO do fim de tarde atrás da varanda: três cores, o sol baixo com o clarão, e as nuvens compridas andando devagar */
export function ceuDoOfuro(c: { alto: number; meio: number; baixo: number; sol: number; nuvem: number }, sol: readonly [number, number]): THREE.ShaderMaterial {
  const cor = (h: number): THREE.IUniform => ({ value: new THREE.Color(h) });
  return new THREE.ShaderMaterial({
    depthWrite: false, uniforms: { uTempo: { value: 0 }, uRuido: { value: ruidoDoRio() }, uAlto: cor(c.alto), uMeio: cor(c.meio), uBaixo: cor(c.baixo), uSol: cor(c.sol), uNuvem: cor(c.nuvem), uOnde: { value: new THREE.Vector2(...sol) } },
    vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uTempo; uniform sampler2D uRuido; uniform vec3 uAlto, uMeio, uBaixo, uSol, uNuvem; uniform vec2 uOnde; varying vec3 vP;
      void main() {
        float y = vP.y; vec3 cor = mix(uBaixo, uMeio, smoothstep(0.0, 4.5, y)); cor = mix(cor, uAlto, smoothstep(3.5, 13.0, y));
        float d = distance(vP.xy, uOnde); cor += uSol * exp(-d * 0.42) * 0.3; cor = mix(cor, uSol, 1.0 - smoothstep(1.05, 1.12, d));
        vec2 p = vP.xy * vec2(0.022, 0.085); float n = texture2D(uRuido, p + vec2(uTempo * 0.0011, 0.0)).r * 0.65 + texture2D(uRuido, p * 2.3 + vec2(uTempo * 0.0019, 0.4)).r * 0.35;
        float nuvem = smoothstep(0.53, 0.66, n) * smoothstep(1.5, 5.0, y); cor = mix(cor, mix(uNuvem, uMeio, smoothstep(0.62, 0.8, n) * 0.35), nuvem * 0.72);
        gl_FragColor = vec4(cor, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
