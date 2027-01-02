import * as THREE from 'three';
import { brilhoEmLote, flat, luzNoChao, sombraDeContato, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { JEITOS } from '../chales/chalezinho';
import { folhaDePorta } from '../chales/construcao';
import { PINTADA, pintada } from '../chales/kit';
import { CHALES } from '../chales/planta';
import { juntarCores } from '../fundir';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { repintar } from '../halloween/repintar';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { xicara } from './cantos';
import { doAvesso } from './cores';

/**
 * A FRENTE DO ÚLTIMO CHALÉ da Villa Koisa (`docs/O-AVESSO.md`, §9): a porta que abre um dedo quando ninguém olha, a xícara no degrau, o
 * biscoito partido, a mancha que anda por baixo da porta, e a luz que acende quando a lua enche. Nada aqui mostra quem mora ali.
 */
const DEGRAU = new THREE.Vector3(-0.44, 0.232, 3.6), DEQUE = 0.32, PAREDE = 1.55;
/** a xícara cheia (ou vazia), do tamanho de quem segura: serve na mão, no degrau e na mesinha lá de dentro */
export class XicaraQuente {
  readonly group = new THREE.Group(); readonly cha: THREE.Mesh; private readonly vapor: THREE.InstancedMesh; private t = 0; /** 0 fria, 1 saindo fumaça */ calor = 1; private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color();
  constructor(tam = 1.35) {
    const g = new THREE.Group(), q = new THREE.Mesh(xicara(), toon(P.avessoXicara, { doubleSide: true })); q.castShadow = true; this.cha = new THREE.Mesh(new THREE.CircleGeometry(0.073, 20).rotateX(-Math.PI / 2), toon(P.casaca, { glow: 0.12 })); this.cha.position.y = 0.1; g.scale.setScalar(tam); g.add(q, this.cha);
    this.vapor = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xfff4e6, 0.42), 8); this.vapor.frustumCulled = false; this.vapor.userData.semSombra = this.cha.userData.semSombra = true; this.vapor.renderOrder = 4; this.group.add(g, this.vapor); this.group.name = 'xicara-quente'; this.update(0);
  }
  update(dt: number): void { this.t += dt; this.vapor.visible = this.calor > 0.02; if (!this.vapor.visible) return; for (let i = 0; i < 8; i++) { const k = (this.t * 0.28 + i / 8) % 1, e = 0.08 + k * 0.18; this.vapor.setMatrixAt(i, this.m.makeScale(e, e * 1.5, e).setPosition(Math.sin(k * 5 + this.t * 0.7) * 0.04 * (0.4 + k), 0.19 + k * 0.44, 0)); this.vapor.setColorAt(i, this.c.setScalar(Math.sin(k * Math.PI) * 0.7 * this.calor)); } this.vapor.instanceMatrix.needsUpdate = this.vapor.instanceColor!.needsUpdate = true; }
}
/** o biscoito de gotas de chocolate, partido no meio: a metade de cá e a de lá (uma é maior) */
export function biscoitoPartido(): { ari: THREE.Group; renan: THREE.Group; group: THREE.Group } {
  const metade = (ini: number, tam: number): THREE.Group => { const s = new THREE.Shape(); s.moveTo(0, 0); for (let i = 0; i <= 14; i++) { const a = ini + (i / 14) * Math.PI, r = 0.098 * tam * (1 + 0.03 * Math.sin(i * 2.3)); s.lineTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const partes = [pintada(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 4 }).rotateX(-Math.PI / 2), P.avessoOuro)]; for (let i = 0; i < 5; i++) { const a = ini + 0.5 + i * 0.52, r = (0.035 + (i % 2) * 0.035) * tam; partes.push(pintada(new THREE.SphereGeometry(0.013, 8, 6).translate(Math.cos(a) * r, 0.028, -Math.sin(a) * r), P.casaca)); } const g = new THREE.Group(), m = new THREE.Mesh(mergeGeometries(partes.map((q) => (q.index ? q.toNonIndexed() : q))), PINTADA()); m.castShadow = true; g.add(m); return g; };
  const ari = metade(0.35, 1.08), renan = metade(0.35 + Math.PI, 0.88), group = new THREE.Group(); ari.position.set(0.012, 0, -0.012); renan.position.set(-0.014, 0, 0.016); renan.rotation.y = 0.12; group.add(ari, renan); return { ari, renan, group };
}

export class UltimaPorta {
  readonly group = new THREE.Group(); readonly xicara = new XicaraQuente(); readonly biscoito = biscoitoPartido(); readonly marca: THREE.Mesh; private readonly folha = new THREE.Group(); private readonly mancha: THREE.Mesh; private readonly dentro: THREE.Mesh; private readonly luzes = new THREE.Group(); private readonly halos: THREE.Object3D[] = []; private t = 0; private forca = 0;
  /** por onde a mancha anda embaixo da porta (−1 a 1), e o quanto ela se vê */ anda = 0; aflicao = 0;
  constructor() {
    const C = CHALES[CHALES.length - 1], g = this.group, f = this.folha; g.position.set(C.x, 0, C.z); g.rotation.y = C.giro; g.name = 'ultima-porta'; f.name = 'folha-da-porta'; f.position.set(-1.31, DEQUE, PAREDE + 0.012); folhaDePorta(f, 0.49, 0, 0.98, 1.98, JEITOS[C.nome].porta); juntarCores(f); repintar(f, doAvesso); f.traverse((o) => { o.castShadow = o.receiveShadow = true; }); g.add(f);
    // o lado de dentro do vão: breu, e por cima dele a luz quando acende
    const plano = (l: number, a: number, x: number, y: number, z: number, m: THREE.Material, pai: THREE.Object3D): THREE.Mesh => { const q = new THREE.Mesh(new THREE.PlaneGeometry(l, a), m); q.position.set(x, y, z); q.userData.semSombra = true; pai.add(q); return q; };
    this.dentro = plano(0.98, 1.98, -0.82, DEQUE + 0.99, PAREDE + 0.009, flat(P.avessoEscuro), g); const quente = toon(P.chaleVidroAceso, { glow: 0.85 });
    plano(0.98, 1.98, -0.82, DEQUE + 0.99, PAREDE + 0.011, quente, this.luzes); plano(1.0, 1.1, 0.92, 1.65, PAREDE + 0.021, quente, this.luzes); plano(0.92, 0.95, 0, 3.555, PAREDE + 0.021, quente, this.luzes);
    for (const [x, y, t] of [[0.92, 1.66, 2.6], [0, 3.55, 2.1], [-0.82, 1.35, 2.9]] as const) { const h = haloDeLampada(t, P.chaleVidroAceso, 0.55); h.position.set(x, y, PAREDE + 0.35); h.userData.tam = t; this.halos.push(h); this.luzes.add(h); }
    const deque = pocaDeLuz(1.5, P.chaleVidroAceso, 0.6), mato = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5).rotateX(-Math.PI / 2), luzNoChao(P.chaleVidroAceso, 0.55)); deque.position.set(-0.4, DEQUE + 0.022, PAREDE + 1); mato.position.set(-0.5, 0.035, PAREDE + 4.0); mato.renderOrder = 3; this.luzes.add(deque, mato); this.luzes.traverse((o) => { o.userData.semSombra = true; }); this.luzes.visible = false; g.add(this.luzes);
    this.mancha = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sombraDeContato(P.avessoSombra, 0.85)); this.mancha.userData.semSombra = true; this.mancha.renderOrder = 4; this.mancha.visible = false; g.add(this.mancha);
    this.marca = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.066, 28).rotateX(-Math.PI / 2), flat(P.avessoSombra, 0.55, true)); this.marca.renderOrder = 4; this.marca.position.copy(DEGRAU).setY(DEGRAU.y + 0.003); this.marca.userData.semSombra = true; this.marca.visible = false; g.add(this.marca, this.xicara.group, this.biscoito.group); this.degrau('nada');
  }
  /** o que há no degrau: nada, a xícara que vocês deixaram, a mancha redonda de quem pegou, ou a xícara lavada de boca para baixo com o biscoito */
  degrau(q: 'nada' | 'cheia' | 'marca' | 'lavada' | 'seca'): void {
    const x = this.xicara.group, b = this.biscoito; x.visible = q === 'cheia' || q === 'lavada' || q === 'seca'; this.marca.visible = q === 'marca'; b.group.visible = q === 'lavada'; const baixo = q === 'lavada' || q === 'seca'; x.position.copy(DEGRAU); x.rotation.set(baixo ? Math.PI : 0, 0.6, 0); if (baixo) x.position.y += 0.164; this.xicara.calor = q === 'cheia' ? 1 : 0; this.xicara.cha.visible = q === 'cheia'; b.group.position.copy(DEGRAU); b.group.position.x -= 0.27; b.group.position.y += 0.004;
    for (const m of [b.ari, b.renan]) m.visible = true;
  }
  /** 0 fechada, 1 aberta de par em par (para fora, para o lado de quem chega) */
  abrir(k: number): void { this.folha.rotation.y = -k * 1.95; }
  get aberta(): number { return -this.folha.rotation.y / 1.95; }
  acender(k: number): void { this.forca = k; this.luzes.visible = k > 0.01; this.dentro.visible = k < 0.99; }
  update(dt: number): void {
    this.t += dt; if (this.xicara.group.visible) this.xicara.update(dt); this.mancha.visible = this.aflicao > 0.02; if (this.mancha.visible) { const a = this.aflicao, tr = Math.sin(this.t * 31) * 0.02 * a + Math.sin(this.t * 19) * 0.014 * a; this.mancha.position.set(-0.82 + this.anda * 0.3 + tr, DEQUE + 0.034, PAREDE + 0.16 + 0.1 * a); this.mancha.scale.set(0.5 + 0.34 * a + tr, 1, 0.34 + 0.32 * a); }
    if (this.luzes.visible) { const k = this.forca * (1 + Math.sin(this.t * 1.9) * 0.03); for (const h of this.halos) h.scale.setScalar((h.userData.tam as number) * k); }
  }
}
