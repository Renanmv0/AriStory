import * as THREE from 'three';
import { brilhoEmLote, ceuEmDegrade } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { sorteio } from '../texturasDeChao';
import { CarpaDoCeu } from './carpaDoCeu';

/**
 * O CÉU DA VILLA KOISA: sem sol e sem lua. A cúpula anil que clareia no horizonte, as estrelas piscando, e a carpa. Só nas câmeras de
 * cena (a isométrica olha o chão); o que aparece sempre é a SOMBRA da carpa passando por cima das casas e do rio.
 */
export const LUA = { x: -4, y: 47, z: -78, tam: 19 } as const;
export class CeuDoAvesso {
  readonly group = new THREE.Group(); readonly carpa = new CarpaDoCeu();
  private readonly estrelas: THREE.InstancedMesh; private readonly fases: number[] = []; private t = 0; private readonly c = new THREE.Color();
  constructor() {
    const geo = new THREE.SphereGeometry(170, 32, 20), p = geo.attributes.position, cor = new Float32Array(p.count * 3), alto = new THREE.Color(P.avessoCeuAlto), meio = new THREE.Color(P.avessoCeu), baixo = new THREE.Color(P.avessoHorizonte), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 170; if (y > 0.3) k.copy(meio).lerp(alto, THREE.MathUtils.smoothstep(y, 0.3, 0.95)); else k.copy(baixo).lerp(meio, THREE.MathUtils.smoothstep(y, -0.02, 0.3)); k.toArray(cor, i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(cor, 3)); const cupula = new THREE.Mesh(geo, ceuEmDegrade()); cupula.renderOrder = -10; cupula.frustumCulled = false; this.group.add(cupula);
    const rnd = sorteio(4127), N = 260, m = new THREE.Matrix4(); this.estrelas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.avessoEstrela, 1), N); this.estrelas.renderOrder = -9; this.estrelas.frustumCulled = false;
    for (let i = 0; i < N; i++) { const a = rnd() * Math.PI * 2, y = 0.06 + rnd() * 0.92, r = Math.sqrt(1 - y * y) * 165, e = 1.1 + Math.pow(rnd(), 5) * 4.4; this.estrelas.setMatrixAt(i, m.makeScale(e, e, e).setPosition(Math.cos(a) * r, y * 165, Math.sin(a) * r)); this.estrelas.setColorAt(i, this.c.setScalar(0.6)); this.fases.push(rnd() * 6.28); }
    this.carpa.group.position.set(LUA.x, LUA.y, LUA.z); this.carpa.group.scale.setScalar(LUA.tam); this.carpa.group.lookAt(0, 2, 12); this.group.add(this.estrelas, this.carpa.group); this.group.traverse((o) => { o.userData.semSombra = true; });
    this.carpa.sombra.position.set(-1, 0.09, 2); this.carpa.sombra.scale.setScalar(21);
  }
  update(dt: number, aVista: boolean): void {
    this.t += dt; this.carpa.update(dt); this.group.visible = aVista; if (!aVista) return;
    for (let i = 0; i < this.fases.length; i++) this.estrelas.setColorAt(i, this.c.setScalar(0.45 + 0.35 * Math.sin(this.t * (0.7 + (i % 7) * 0.13) + this.fases[i]))); this.estrelas.instanceColor!.needsUpdate = true;
  }
}
