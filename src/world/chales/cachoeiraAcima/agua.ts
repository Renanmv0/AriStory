import * as THREE from 'three';
import { ruidoDoRio } from '../../../core/aguaDoRio';
import { toon } from '../../../core/materials';
import { PALETTE as P } from '../../../palette';
import { DEGRAU } from './medidas';

/**
 * A ÁGUA DA SUBIDA: um degrau só, desenhado uma vez por fileira (`InstancedMesh`). Cada degrau é uma tira que corre reta
 * (a prateleira), vira na quina e cai até a prateleira de baixo. O que muda de uma fileira para a outra vem na cópia:
 * para que lado e com que pressa a correnteza leva os troncos (é a água que avisa), e o quanto ela é funda.
 *
 * A quina não é uma régua: o shader entorta a beira por uma conta do mundo, diferente em cada fileira.
 */
export interface CoresDaAgua { raso: THREE.Color; meio: THREE.Color; fundo: THREE.Color; crista: THREE.Color }

const PERFIL: ReadonlyArray<readonly [z: number, y: number, queda: number, solto: number]> = [
  // z e y na fileira; `queda` 0 na prateleira e 1 no pé da queda; `solto` quanto a beira torta mexe neste ponto
  [-0.78, -0.26, 0, 0], [-0.3, -0.26, 0, 0], [0.18, -0.26, 0, 0.1], [0.46, -0.27, 0, 0.6], [0.6, -0.31, 0.04, 1], [0.69, -0.41, 0.14, 1], [0.735, -0.6, 0.34, 1], [0.765, -0.84, 0.62, 1], [0.8, -1.19, 1, 1],
];

export class DegrausDeAgua {
  readonly malha: THREE.InstancedMesh;
  readonly uniforms = {
    uTempo: { value: 0 }, uRuidoDoRio: { value: ruidoDoRio() }, uRaso: { value: new THREE.Color(P.rioRaso) }, uMeio: { value: new THREE.Color(P.rioMeio) }, uFundo: { value: new THREE.Color(P.rioFundo) }, uCrista: { value: new THREE.Color(P.rioCrista) },
    uEspuma: { value: new THREE.Color(P.rioEspuma) },
  };
  private readonly linha: THREE.InstancedBufferAttribute;
  private readonly m = new THREE.Matrix4();
  private n = 0;

  constructor(teto: number) {
    const L = DEGRAU.meia + 0.55, N = 26, pos: number[] = [], ag: number[] = [], idx: number[] = [], nor: number[] = [];
    PERFIL.forEach(([z, y, q, s], i) => {
      const a = PERFIL[Math.max(0, i - 1)], b = PERFIL[Math.min(PERFIL.length - 1, i + 1)], dz = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dz, dy);
      for (let j = 0; j <= N; j++) { pos.push((j / N * 2 - 1) * L, y, z); ag.push(q, s); nor.push(0, dz / d, -dy / d); }
      if (i) for (let j = 0; j < N; j++) { const o = (i - 1) * (N + 1) + j, e = i * (N + 1) + j; idx.push(o, e, o + 1, o + 1, e, e + 1); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aDegrau', new THREE.Float32BufferAttribute(ag, 2)); g.setIndex(idx);
    this.linha = new THREE.InstancedBufferAttribute(new Float32Array(teto * 3), 3); g.setAttribute('aLinha', this.linha);
    const mat = toon(P.rioMeio).clone(), u = this.uniforms;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec2 aDegrau; attribute vec3 aLinha;
          varying vec4 vDegrau; varying vec3 vLinha;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float quina = (sin(position.x * 1.37 + aLinha.y * 17.0) * 0.6 + sin(position.x * 3.1 - aLinha.y * 29.0) * 0.4) * 0.085;
          transformed.z += quina * aDegrau.y;
          transformed.y += sin(position.x * 2.3 + aLinha.y * 9.0) * 0.012 * (1.0 - aDegrau.x);
          vDegrau = vec4(position.x, transformed.z, aDegrau.x, position.y);
          vLinha = aLinha;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec4 vDegrau; varying vec3 vLinha;
          uniform float uTempo; uniform sampler2D uRuidoDoRio; uniform vec3 uRaso; uniform vec3 uMeio; uniform vec3 uFundo; uniform vec3 uCrista; uniform vec3 uEspuma;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            float lado = vLinha.x, sorte = vLinha.y, calma = vLinha.z, queda = vDegrau.z;
            // ---- a prateleira: a correnteza de lado (a dos troncos) e um fio que vem de trás para a beira
            vec2 q = vec2(vDegrau.x - lado * uTempo, vDegrau.y - uTempo * 0.22 * (1.0 - min(1.0, abs(lado))));
            float larga = texture2D(uRuidoDoRio, vec2(q.x * 0.075, q.y * 0.26) + sorte * 3.7).r;
            float fina = texture2D(uRuidoDoRio, vec2(q.x * 0.15, q.y * 0.62) - sorte * 5.3).g;
            float veio = larga * 0.58 + fina * 0.42;
            vec3 agua = mix(uFundo, uMeio, smoothstep(0.24, 0.52, veio));
            agua = mix(agua, uRaso, smoothstep(0.52, 0.72, veio) * 0.55);
            float linha = smoothstep(0.615, 0.635, veio) - smoothstep(0.66, 0.69, veio);
            agua = mix(agua, uCrista, linha * 0.72 * (1.0 - calma * 0.6));
            // o pé da queda de trás: a espuma que ferve e se solta em flocos
            float ferve = texture2D(uRuidoDoRio, vec2(vDegrau.x * 0.42 - lado * uTempo * 0.2, vDegrau.y * 0.6 - uTempo * 0.33) + sorte).b;
            float pe = 1.0 - smoothstep(0.05, 0.4, vDegrau.y + 0.7 - ferve * 0.34);
            agua = mix(agua, uEspuma, pe * 0.96);
            // a beira: a água estica e clareia antes de cair
            float beira = smoothstep(0.34, 0.62, vDegrau.y + (veio - 0.5) * 0.24);
            agua = mix(agua, uCrista, beira * 0.62);
            // ---- a queda: fios compridos em pé, que descem acelerando
            float corre = sqrt(queda + 0.05) * 0.11 - uTempo * 0.105;
            float larga2 = texture2D(uRuidoDoRio, vec2(vDegrau.x * 0.36 + sorte * 2.3, corre)).r, fina2 = texture2D(uRuidoDoRio, vec2(vDegrau.x * 1.05 - sorte, corre * 1.7)).g;
            float fio = larga2 * 0.52 + fina2 * 0.48;
            vec3 cai = mix(uFundo, uMeio, 0.62 + 0.38 * smoothstep(0.24, 0.46, fio));
            cai = mix(cai, uRaso, smoothstep(0.4, 0.54, fio) * 0.85);
            cai = mix(cai, uEspuma, smoothstep(0.55, 0.62, fio) * 0.8);
            // a crista que dobra na beira, e a espuma que cresce até o pé
            cai = mix(cai, uCrista, (1.0 - smoothstep(0.0, 0.2, queda + (fina2 - 0.5) * 0.22)) * 0.75);
            cai = mix(cai, uEspuma, smoothstep(0.72, 0.98, queda + (fio - 0.5) * 0.75));
            diffuseColor.rgb = mix(agua, cai, smoothstep(0.05, 0.16, queda));
          }`);
    };
    mat.customProgramCacheKey = () => 'degraus-de-agua';
    this.malha = new THREE.InstancedMesh(g, mat, teto); this.malha.frustumCulled = false; this.malha.castShadow = false; this.malha.receiveShadow = true; this.malha.userData.semSombra = true; this.malha.name = 'agua-da-subida';
  }
  tique(dt: number): void { this.uniforms.uTempo.value += dt; }
  cores(c: CoresDaAgua): void { this.uniforms.uEspuma.value.setHex(P.subidaBranco).lerp(c.crista, 0.22); this.uniforms.uRaso.value.copy(c.raso); this.uniforms.uMeio.value.copy(c.meio); this.uniforms.uFundo.value.copy(c.fundo); this.uniforms.uCrista.value.copy(c.crista); }
  limpa(): void { this.n = 0; }
  /** a fileira `r`: a velocidade dela (m/s, para a direita é positivo), o sorteio e quanto a água é parada */
  por(r: number, v: number, sorte: number, calma: number): void { this.malha.setMatrixAt(this.n, this.m.makeTranslation(0, r * DEGRAU.alto, -r * DEGRAU.fundo)); this.linha.setXYZ(this.n++, v, sorte, calma); }
  fim(): void { this.malha.count = this.n; this.malha.instanceMatrix.needsUpdate = true; this.linha.needsUpdate = true; }
}

/**
 * A ESPUMA QUE SOBE: um lençol branco fervendo que cobre tudo o que ficou para trás, na inclinação da escada. A crista de
 * bolhas (que mora no palco) esconde a beira dele.
 */
export class LencolDeEspuma {
  readonly malha: THREE.Mesh;
  private readonly u: { uTempo: { value: number }; uRuidoDoRio: { value: THREE.Texture }; uSombra: { value: THREE.Color }; uClara: { value: THREE.Color } };
  constructor(tempo: { value: number }) {
    const g = new THREE.PlaneGeometry(26, 30, 26, 20).rotateX(-Math.PI / 2).translate(0, 0, 15), p = g.attributes.position as THREE.BufferAttribute, k = DEGRAU.alto / DEGRAU.fundo;
    for (let i = 0; i < p.count; i++) p.setY(i, -p.getZ(i) * k); g.computeVertexNormals();
    this.u = { uTempo: tempo, uRuidoDoRio: { value: ruidoDoRio() }, uSombra: { value: new THREE.Color(P.subidaEspumaSombra) }, uClara: { value: new THREE.Color(P.rioEspuma) } };
    const mat = toon(0xffffff).clone(), u = this.u;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEsp; uniform float uTempo;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEsp = position; transformed.y += (sin(position.x * 1.7 + uTempo * 2.1) + sin(position.z * 1.3 - uTempo * 1.7 + position.x)) * 0.09;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vEsp; uniform float uTempo; uniform sampler2D uRuidoDoRio; uniform vec3 uSombra; uniform vec3 uClara;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            float a = texture2D(uRuidoDoRio, vEsp.xz * 0.11 + vec2(uTempo * 0.03, -uTempo * 0.06)).b, b = texture2D(uRuidoDoRio, vEsp.xz * 0.23 - vec2(uTempo * 0.05, uTempo * 0.04)).b;
            float bolha = a * 0.6 + b * 0.4; diffuseColor.rgb = mix(uSombra, uClara, smoothstep(0.16, 0.36, bolha));
          }`);
    };
    mat.customProgramCacheKey = () => 'lencol-de-espuma';
    this.malha = new THREE.Mesh(g, mat); this.malha.frustumCulled = false; this.malha.receiveShadow = true; this.malha.userData.semSombra = true; this.malha.name = 'lencol-de-espuma';
  }
  em(r: number): void { this.malha.position.set(0, r * DEGRAU.alto + 0.22, -r * DEGRAU.fundo + 0.1); }
  cores(sombra: THREE.Color, clara: THREE.Color): void { this.u.uSombra.value.copy(sombra); this.u.uClara.value.copy(clara); }
}
