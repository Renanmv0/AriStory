import * as THREE from 'three';
import { toon } from './materials';

/**
 * ====================================================== O ESPELHO D'ÁGUA
 *
 * Uma lâmina de água PARADA que reflete de verdade: o céu, as palmeiras, os
 * aviões que passam e a dupla andando na beira. Nasceu para o aeroporto da
 * viagem dos bebitos (a avenida e o estacionamento, `docs/VIAGEM-DOS-BEBITOS.md`,
 * pedido do Renan: "tem que ser algo chique com uma vibe premium").
 *
 * A água do lago do Villa Lobos (`AguaDoLago`, em `core/shaders.ts`) é outra
 * coisa: tem fundo, margem torta, marola e peixe, e o céu dela é pintado. Aqui
 * o que se vê é o MUNDO de cabeça para baixo.
 *
 * COMO: antes de desenhar a água, a cena é desenhada de novo, de cabeça para
 * baixo, por uma câmera espelhada no plano da água, numa textura pequena. A
 * conta é uma só e vale para a isométrica e para a perspectiva:
 *
 *     projeção' = S · P · S        visão' = S · V · M
 *
 * `M` espelha o mundo no plano da água; `S` espelha a imagem de lado, e está aí
 * só para a câmera continuar sendo destra (com um espelho só, o three descarta
 * a face errada e o mundo aparece pelo avesso). A mesma matriz que desenhou a
 * textura diz, no shader, em que ponto dela cada pedacinho de água cai — por
 * isso um reflexo de um quadro atrás continua pregado no lugar certo.
 *
 * O QUE CUSTA, E AS TRAVAS (o jogo roda no celular):
 *  - só reflete o que foi MARCADO (`refletir(obj)`, a camada `CAMADA`): o chão,
 *    a sebe e o banco não entram, e o espelho desenha uma dúzia de lotes em vez
 *    da cena inteira;
 *  - só trabalha quando a água está na tela (o `onBeforeRender` da malha) e num
 *    quadro sim, um não;
 *  - a textura é pequena (512), e as ondinhas escondem isso.
 */

/** a camada do three em que mora o que a água reflete */
export const CAMADA_DO_REFLEXO = 3;
const CAMADA = CAMADA_DO_REFLEXO;

/** quantos pingos (anéis que abrem) a água mostra ao mesmo tempo */
const PINGOS = 6;

export interface OpcoesDoEspelho {
  /** a cor da água funda, que aparece onde o reflexo é fraco */
  cor: number;
  /** a altura do plano da água, no mundo */
  altura: number;
  /** quanto ela reflete olhada de cima (0 a 1): de lado reflete sempre mais */
  forca?: number;
  /** o tamanho das ondinhas (0 é vidro) */
  ondas?: number;
  resolucao?: number;
  /** só o que foi marcado: nem a dupla entra (a água da roda de cogumelos, em que quem aparece são os sósias) */
  semGente?: boolean;
}

export class EspelhoDagua {
  readonly malha: THREE.Mesh;
  private readonly alvo: THREE.WebGLRenderTarget;
  private readonly camera = new THREE.Camera();
  private readonly uniforms: {
    uReflexo: { value: THREE.Texture };
    uMatrizDoReflexo: { value: THREE.Matrix4 };
    uTempoDaAgua: { value: number };
    uForcaDoReflexo: { value: number };
    uOndas: { value: number };
    /** `x`, `z` no mundo, a hora em que o pingo caiu e a força */
    uPingos: { value: THREE.Vector4[] };
  };
  private pula = false;
  private proximo = 0;
  private quadros = 0;
  private static readonly S = new THREE.Matrix4().makeScale(-1, 1, 1);
  private static readonly PARA_TEXTURA = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

  /** `geo` já deitada (a face para cima), no quadro de quem vai receber a malha */
  constructor(geo: THREE.BufferGeometry, private readonly o: OpcoesDoEspelho) {
    const lado = o.resolucao ?? 512;
    this.alvo = new THREE.WebGLRenderTarget(lado, lado, { type: THREE.HalfFloatType });
    this.uniforms = {
      uReflexo: { value: this.alvo.texture },
      uMatrizDoReflexo: { value: new THREE.Matrix4() },
      uTempoDaAgua: { value: 0 },
      uForcaDoReflexo: { value: o.forca ?? 0.55 },
      uOndas: { value: o.ondas ?? 1 },
      uPingos: { value: Array.from({ length: PINGOS }, () => new THREE.Vector4(0, 0, -99, 0)) },
    };
    this.camera.matrixAutoUpdate = false;
    this.camera.matrixWorldAutoUpdate = false;
    this.camera.layers.set(CAMADA);
    this.malha = new THREE.Mesh(geo, this.material());
    this.malha.name = 'espelho-dagua';
    this.malha.userData.semSombra = true;
    this.malha.receiveShadow = true;
    this.malha.onBeforeRender = (renderer, cena, camera) => this.refazer(renderer, cena, camera);
  }

  private material(): THREE.MeshToonMaterial {
    const mat = toon(this.o.cor).clone();
    const u = this.uniforms;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          uniform mat4 uMatrizDoReflexo;
          varying vec4 vReflexo;
          varying vec2 vNaAgua;`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          vec4 pontoDaAgua = modelMatrix * vec4(transformed, 1.0);
          vReflexo = uMatrizDoReflexo * pontoDaAgua;
          vNaAgua = pontoDaAgua.xz;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uReflexo;
          uniform float uTempoDaAgua;
          uniform float uForcaDoReflexo;
          uniform float uOndas;
          uniform vec4 uPingos[${PINGOS}];
          varying vec4 vReflexo;
          varying vec2 vNaAgua;`)
        .replace('#include <opaque_fragment>', `
          {
            vec2 p = vNaAgua;
            float t = uTempoDaAgua;
            // as ondinhas: a água respira, não corre
            vec2 onda = vec2(
              sin(p.x * 2.9 + p.y * 1.7 + t * 0.9) + 0.6 * sin(p.x * 6.7 - p.y * 4.3 - t * 1.4),
              sin(p.y * 3.3 - p.x * 1.4 + t * 1.1) + 0.6 * sin(p.y * 5.9 + p.x * 5.1 + t * 1.7)) * 0.0024 * uOndas;
            // os pingos: um anel que abre e some
            float crista = 0.0;
            for (int i = 0; i < ${PINGOS}; i++) {
              vec4 g = uPingos[i];
              float idade = t - g.z;
              if (idade < 0.0 || idade > 3.4) continue;
              vec2 d = p - g.xy;
              float r = length(d);
              float raio = idade * 0.85;
              float anel = exp(-pow((r - raio) * 5.0, 2.0)) * (1.0 - idade / 3.4) * g.w;
              onda += (r > 0.001 ? d / r : vec2(0.0)) * anel * 0.02;
              crista += anel;
            }
            vec3 paraOlho = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
            float deLado = 1.0 - clamp(abs(dot(normalize(vNormal), paraOlho)), 0.0, 1.0);
            float quanto = uForcaDoReflexo + (1.0 - uForcaDoReflexo) * deLado * deLado * deLado;
            vec3 refletido = texture2D(uReflexo, clamp(vReflexo.xy / vReflexo.w + onda, 0.002, 0.998)).rgb;
            outgoingLight = mix(outgoingLight, refletido, quanto);
            outgoingLight += vec3(0.16, 0.18, 0.18) * crista;
          }
          #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'espelho-dagua';
    return mat;
  }

  /** o que a água reflete: marque a peça depois de pronta (juntada), com tudo dentro */
  refletir(...pecas: readonly THREE.Object3D[]): void {
    for (const p of pecas) p.traverse((o) => o.layers.enable(CAMADA));
  }

  /** um pingo na água: o anel abre a partir de `x`, `z` (no mundo) */
  pingar(x: number, z: number, forca = 1): void {
    this.uniforms.uPingos.value[this.proximo].set(x, z, this.uniforms.uTempoDaAgua.value, forca);
    this.proximo = (this.proximo + 1) % PINGOS;
  }

  update(dt: number): void {
    this.uniforms.uTempoDaAgua.value += dt;
  }

  /**
   * Devolve a textura do reflexo à placa: a cena chama no `w.aoDesmontar`. O material fica, de propósito: o programa dele
   * já está compilado, e a próxima visita ao aeroporto o aproveita.
   */
  dispose(): void {
    this.alvo.dispose();
  }

  private refazer(renderer: THREE.WebGLRenderer, cena: THREE.Scene, camera: THREE.Camera): void {
    this.pula = !this.pula;
    if (this.pula && this.quadros > 0) return;
    // as luzes também moram em camadas, e quem anda em cena (a dupla) não é do mundo: marca de tempos em tempos,
    // porque a roupa pode ter mudado
    if (this.quadros % 40 === 0) {
      for (const f of cena.children) {
        f.traverse((o) => { if ((o as THREE.Light).isLight) o.layers.enable(CAMADA); });
        // (o corpo mora dentro do grupo do jogador e do grupo de quem acompanha)
        for (const c of f.children) if (c.userData.gente && !this.o.semGente) c.traverse((o) => o.layers.enable(CAMADA));
      }
    }
    this.quadros++;
    const h = this.o.altura, { S, PARA_TEXTURA } = EspelhoDagua;
    const v = this.camera;
    v.projectionMatrix.copy(S).multiply(camera.projectionMatrix).multiply(S);
    v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    // o mundo de cabeça para baixo, em volta do plano da água
    v.matrixWorldInverse.set(1, 0, 0, 0, 0, -1, 0, 2 * h, 0, 0, 1, 0, 0, 0, 0, 1);
    v.matrixWorldInverse.premultiply(camera.matrixWorldInverse).premultiply(S);
    v.matrixWorld.copy(v.matrixWorldInverse).invert();
    (v as unknown as { isOrthographicCamera?: boolean }).isOrthographicCamera = (camera as THREE.OrthographicCamera).isOrthographicCamera;
    this.uniforms.uMatrizDoReflexo.value.copy(PARA_TEXTURA).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);

    this.malha.visible = false;
    const alvo = renderer.getRenderTarget(), sombra = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.alvo);
    renderer.clear();
    renderer.render(cena, v);
    renderer.setRenderTarget(alvo);
    renderer.shadowMap.autoUpdate = sombra;
    this.malha.visible = true;
  }
}
