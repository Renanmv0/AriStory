import * as THREE from 'three';
import { brilhoEmLote, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { ALTURA_DO_OLHO, CARPA_VERMELHA, COMPRIMENTO, OLHO, geoDaCarpa } from './carpaDoCeu';

/**
 * A LURDES (`docs/O-AVESSO.md`, §9): a carpa vermelha, a que era de pedra. É a mesma carpa do céu, esticada, do tamanho de gente, nadando no
 * AR: o corpo ondula no shader, dobra para dentro da curva quando vira, e o rabo de véu chega por último. Dois jeitos de andar: SOLTA, atrás
 * de um alvo que a cena muda (`segue`), e POR UMA CURVA, numa cena (`por`). Nunca dá tranco: a direção e a velocidade chegam aos poucos.
 */
const V = THREE.Vector3, BOLHAS = 26; let geo: THREE.BufferGeometry | null = null;
export class Lurdes {
  readonly group = new THREE.Group(); readonly bolhas: THREE.InstancedMesh;
  /** para onde ela vai, e para onde olha quando chega (`null`: fica como chegou) */ readonly alvo = new V(); olhar: THREE.Vector3 | null = null;
  /** quem manda é a cena (`por`): o passeio dela não mexe */ emCena = false; pressa = 2.3; /** 0 a 1: os olhos fechados */ olhos = 0; /** o brilho dela */ luz = 1;
  private readonly u = { uNado: { value: 0 }, uDobra: { value: 0 }, uForca: { value: 1 }, uPisca: { value: 0 } }; private readonly corpo = new THREE.Group(); private readonly halo: THREE.InstancedMesh; private readonly v = new V(); private giro = 0; private nariz = 0; private passo = 0; private t = 0; private piscada = 2.4; private solta = 0; private qual = 0;
  private readonly vida: Array<{ p: THREE.Vector3; v: THREE.Vector3; t: number; r: number }> = Array.from({ length: BOLHAS }, () => ({ p: new V(), v: new V(), t: 9, r: 0.05 })); private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color();
  constructor(readonly tamanho = 1.5) {
    const mat = toon(0xffffff, { corPorVertice: true, doubleSide: true, glow: 0.001 }).clone(); mat.emissive.setHex(P.koiVermelha); mat.emissiveIntensity = 0.1; const u = this.u;
    mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK;\nuniform float uNado, uDobra, uForca, uPisca;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { if (abs(aK - ${OLHO}) < 0.0004) transformed.y = mix(transformed.y, ${ALTURA_DO_OLHO}, uPisca * 0.92);
        float k = clamp(aK, 0.0, 1.3), q = k * k, d = k - 0.22; transformed.x += sin(k * 4.6 - uNado) * (0.016 + 0.13 * q) * uForca + uDobra * d * abs(d) * 0.85; transformed.z += uDobra * uDobra * max(d, 0.0) * 0.12; transformed.y += cos(k * 3.4 - uNado * 0.5) * 0.035 * q; }`); }; mat.customProgramCacheKey = () => 'lurdes';
    geo ??= geoDaCarpa(CARPA_VERMELHA, true); const q = new THREE.Mesh(geo, mat); q.name = 'lurdes'; q.castShadow = true; q.frustumCulled = false; this.corpo.add(q); this.corpo.scale.setScalar(tamanho); this.group.add(this.corpo);
    this.halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.koiVermelhaClara, 0.34), 1); this.halo.frustumCulled = false; this.halo.userData.semSombra = true; this.group.add(this.halo);
    this.bolhas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.koiPerola, 0.9), BOLHAS); this.bolhas.frustumCulled = false; this.bolhas.userData.semSombra = true; for (let i = 0; i < BOLHAS; i++) { this.bolhas.setMatrixAt(i, this.m.makeScale(0, 0, 0)); this.bolhas.setColorAt(i, this.c.setScalar(1)); } this.group.name = 'a-lurdes'; this.group.rotation.order = 'YXZ';
  }
  /** põe ela num lugar, virada para `giro`, sem nadar até lá */
  por(x: number, y: number, z: number, giro = this.giro): void { this.group.position.set(x, y, z); this.alvo.set(x, y, z); this.giro = giro; this.nariz = 0; this.passo = 0; this.v.set(0, 0, 0); this.group.rotation.set(0, giro, 0); this.u.uDobra.value = 0; }
  /** um ponto da curva da cena: ela vai para `p`, apontada para onde está indo; `forca` é o quanto o rabo bate */
  na(p: THREE.Vector3, dt: number, forca = 1): void {
    this.emCena = true; const a = this.group.position, dx = p.x - a.x, dy = p.y - a.y, dz = p.z - a.z, h = Math.hypot(dx, dz), d = Math.hypot(h, dy); if (d > 1e-4 && dt > 0) { if (h > 1e-4) this.virar(Math.atan2(dx, dz), dt, 9); this.nariz += (Math.atan2(dy, h) - this.nariz) * Math.min(1, dt * 7); this.passo = d / dt; } else this.passo *= 0.9; a.copy(p); this.alvo.copy(p); this.u.uForca.value += (forca - this.u.uForca.value) * Math.min(1, dt * 5);
  }
  soltar(): void { this.emCena = false; this.alvo.copy(this.group.position); }
  get velocidade(): number { return this.passo; } get rumo(): number { return this.giro; }
  /** a ponta do nariz, no mundo */
  focinho(alvo = new V()): THREE.Vector3 { return alvo.set(0, 0, (0.5 * COMPRIMENTO + 0.1) * this.tamanho).applyEuler(this.group.rotation).add(this.group.position); }
  /** um punhado de gotas onde ela está (a saída da pedra, o carinho) */
  respingar(quantas = 8, onde: THREE.Vector3 = this.group.position): void { for (let i = 0; i < quantas; i++) this.gota(onde, 1.3, 0.05 + Math.random() * 0.05); }
  private gota(p: THREE.Vector3, forca: number, r: number): void { const b = this.vida[this.qual++ % BOLHAS]; b.p.copy(p).add(new V((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3)); b.v.set((Math.random() - 0.5) * forca, 0.25 + Math.random() * forca * 0.6, (Math.random() - 0.5) * forca); b.t = 0; b.r = r; }
  private virar(para: number, dt: number, teto: number): void { let d = para - this.giro; d = Math.atan2(Math.sin(d), Math.cos(d)); const g = THREE.MathUtils.clamp(d * 4.2, -teto, teto) * dt; this.giro += Math.abs(g) > Math.abs(d) ? d : g; this.u.uDobra.value += (THREE.MathUtils.clamp(-d * 1.1, -0.9, 0.9) - this.u.uDobra.value) * Math.min(1, dt * 5); }
  update(dt: number): void {
    this.t += dt; const a = this.group.position; if (!this.emCena) {
      const dx = this.alvo.x - a.x, dy = this.alvo.y - a.y, dz = this.alvo.z - a.z, h = Math.hypot(dx, dz), quer = Math.min(this.pressa, h * 1.5); this.passo += ((h > 0.12 ? quer : 0) - this.passo) * Math.min(1, dt * 2.6);
      if (h > 0.5) this.virar(Math.atan2(dx, dz), dt, 3.2); else if (this.olhar) this.virar(Math.atan2(this.olhar.x - a.x, this.olhar.z - a.z), dt, 2.6); else this.virar(this.giro, dt, 1);
      // (ela nada para onde o nariz aponta, e desliza um tico para o alvo: não orbita)
      const l = h > 1e-3 ? 1 / h : 0, f = h > 0.5 ? 0.72 : 0; this.v.set((Math.sin(this.giro) * f + dx * l * (1 - f)) * this.passo, 0, (Math.cos(this.giro) * f + dz * l * (1 - f)) * this.passo); a.addScaledVector(this.v, dt); a.y += dy * Math.min(1, dt * 1.6); this.nariz += (THREE.MathUtils.clamp(dy * 0.5, -0.5, 0.5) * Math.min(1, this.passo) - this.nariz) * Math.min(1, dt * 3); this.u.uForca.value += (0.5 + Math.min(1, this.passo / 1.8) * 0.75 - this.u.uForca.value) * Math.min(1, dt * 3);
    }
    this.u.uNado.value += dt * (2.3 + Math.min(8, this.passo * 2.6)); this.group.rotation.set(-this.nariz, this.giro, this.u.uDobra.value * 0.34); this.corpo.position.y = Math.sin(this.t * 1.5) * 0.05;
    this.piscada -= dt; if (this.piscada < 0) this.piscada = 2.2 + Math.random() * 3; this.u.uPisca.value = Math.max(this.olhos, this.piscada < 0.16 ? Math.sin((this.piscada / 0.16) * Math.PI) : 0);
    const r = 2.9 * this.tamanho / 1.5; this.halo.setMatrixAt(0, this.m.makeScale(r, r, r)); this.halo.setColorAt(0, this.c.setScalar(this.luz * (0.8 + 0.12 * Math.sin(this.t * 2)))); this.halo.instanceMatrix.needsUpdate = this.halo.instanceColor!.needsUpdate = true;
    // as bolhinhas que ela deixa para trás, como se o ar fosse água
    if (this.group.visible && (this.solta -= dt * (0.5 + this.passo)) < 0) { this.solta = 0.5; this.gota(new V(0, 0, -0.5 * this.tamanho).applyEuler(this.group.rotation).add(a), 0.35, 0.035 + Math.random() * 0.035); }
    this.vida.forEach((b, i) => { b.t += dt; const k = b.t / 1.9; if (k >= 1) { this.bolhas.setMatrixAt(i, this.m.makeScale(0, 0, 0)); return; } b.p.addScaledVector(b.v, dt); b.v.multiplyScalar(1 - dt * 1.4); b.v.y += dt * 0.25; const s = b.r * 2.6 * Math.sin(Math.min(1, k * 5) * Math.PI / 2) * (1 - k * k); this.bolhas.setMatrixAt(i, this.m.makeScale(s, s, s).setPosition(b.p)); }); this.bolhas.instanceMatrix.needsUpdate = true;
  }
}
