import * as THREE from 'three';
import { brilhoEmLote, ceuEmDegrade } from '../../core/materials';
import { CAMADA_DO_REFLEXO, EspelhoDagua } from '../../core/espelhoDagua';
import { PALETTE as P } from '../../palette';
import { ANEL } from '../chales/floresta';
import { sorteio } from '../texturasDeChao';
import { CeuDoAvesso } from './ceu';

/**
 * A POÇA DA PASSAGEM (`docs/O-AVESSO.md`, §5): a grama de dentro da roda vira água parada, e o céu que ela reflete é o do OUTRO lado: de
 * cá, a noite com as estrelas e a carpa; de lá, a manhã do resort. O reflexo é de verdade (`EspelhoDagua`), só que o que ele vê mora
 * numa camada que a câmera não vê: outro céu, e os sósias dos dois.
 */
export class PocaDaPassagem {
  readonly group = new THREE.Group(); readonly agua: EspelhoDagua; private readonly ceu: CeuDoAvesso | null; private readonly sobe: THREE.InstancedMesh; private readonly graos: Array<{ a: number; r: number; f: number; v: number; y: number }> = []; private t = 0; private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color(); private readonly cor = new THREE.Color(P.avessoEstrela);
  /** 0 grama, 1 a roda inteira de água */ aberta = 0; /** o que sobe do chão: 0 nada, 1 a toda */ subindo = 0;
  constructor(de: 'ca' | 'la') {
    const g = this.group; g.name = 'poca-da-passagem'; g.position.set(ANEL.x, 0, ANEL.z); g.visible = false;
    this.agua = new EspelhoDagua(new THREE.CircleGeometry(1, 56).rotateX(-Math.PI / 2), { cor: de === 'ca' ? P.avessoCeu : P.rioCeu, altura: 0.03, forca: 0.86, ondas: 0.8, semGente: true, resolucao: 1024 }); this.agua.malha.position.y = 0.03; this.agua.malha.renderOrder = 3; g.add(this.agua.malha);
    const mundo = new THREE.Group(); mundo.name = 'ceu-de-la'; if (de === 'ca') { this.ceu = new CeuDoAvesso(); this.ceu.carpa.group.position.set(-47, 50, -47); this.ceu.carpa.group.scale.setScalar(13); this.ceu.carpa.group.lookAt(0, 0, 0); mundo.add(this.ceu.group); } else {
      this.ceu = null; const geo = new THREE.SphereGeometry(160, 24, 16), p = geo.attributes.position, a = new Float32Array(p.count * 3), alto = new THREE.Color(0x7cc4ec), baixo = new THREE.Color(0xfff1cf); for (let i = 0; i < p.count; i++) this.c.copy(baixo).lerp(alto, THREE.MathUtils.smoothstep(p.getY(i) / 160, 0, 0.6)).toArray(a, i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); mundo.add(new THREE.Mesh(geo, ceuEmDegrade()));
    }
    mundo.traverse((o) => { o.frustumCulled = false; }); this.soNoReflexo(mundo); g.add(mundo);
    // o que sobe: poeira de luz e folhinhas
    const rnd = sorteio(515), N = 54; this.sobe = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.9), N); this.sobe.frustumCulled = false; this.sobe.renderOrder = 7; this.sobe.userData.semSombra = true; for (let i = 0; i < N; i++) { this.graos.push({ a: rnd() * 6.28, r: 0.25 + rnd() * 1.1, f: rnd(), v: 0.3 + rnd() * 0.4, y: 1.6 + rnd() * 1.6 }); } g.add(this.sobe); this.pintar(P.avessoEstrela);
  }
  /** só a água vê */
  soNoReflexo(o: THREE.Object3D): void { o.traverse((q) => { q.layers.set(CAMADA_DO_REFLEXO); q.castShadow = false; }); }
  pintar(cor: number): void { this.cor.setHex(cor); }
  pingar(x: number, z: number, f = 1): void { this.agua.pingar(x, z, f); }
  update(dt: number): void {
    const viva = this.aberta > 0.001 || this.subindo > 0.001; this.group.visible = viva; if (!viva) return; this.t += dt; this.agua.update(dt); this.ceu?.update(dt, true); const r = Math.max(0.001, this.aberta * 1.2); this.agua.malha.scale.set(r, 1, r); this.agua.malha.visible = this.aberta > 0.001;
    this.graos.forEach((q, i) => { const k = (this.t * q.v + q.f) % 1, e = 0.11 * Math.sin(k * Math.PI) * this.subindo + 0.0001, a = q.a + k * 1.6; this.sobe.setMatrixAt(i, this.m.makeScale(e, e, e).setPosition(Math.cos(a) * q.r, k * q.y, Math.sin(a) * q.r)); this.sobe.setColorAt(i, this.c.copy(this.cor).multiplyScalar(0.9)); }); this.sobe.instanceMatrix.needsUpdate = this.sobe.instanceColor!.needsUpdate = true;
  }
  dispose(): void { this.agua.dispose(); }
}
