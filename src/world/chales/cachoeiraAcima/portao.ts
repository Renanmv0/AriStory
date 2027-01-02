import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, toon } from '../../../core/materials';
import { PALETTE as P } from '../../../palette';
import { PINTADA, geoPedra, pintada, v3 } from '../kit';
import { DEGRAU } from './medidas';
import { geoBandeira } from './pecas';
import { CarpaDourada } from './voadores';

/**
 * O PORTÃO DO DRAGÃO, a cada 50 m (o Longmen da lenda): dois pilares de pedra na beira da laje, cada um com uma carpa
 * dourada pulando em cima, a viga curva de madeira, a corda de palha e as lanternas. A dupla passa por baixo.
 */
export class PortaoDoDragao {
  readonly grupo = new THREE.Group();
  private readonly lanternas: THREE.Group[] = [];
  private readonly halos: THREE.InstancedMesh;
  private t = 0;
  constructor() {
    const pinta = PINTADA(), solta = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); return q; }, X = DEGRAU.meia + 0.25, H = 4.5, partes: THREE.BufferGeometry[] = [];
    this.grupo.name = 'portao-do-dragao';
    for (const l of [-1, 1]) {
      partes.push(geoPedra(0.95, l + 5, { achata: 0.6, musgo: 0.5 }).translate(l * X, 0.05, 0)); for (let i = 0; i < 4; i++) partes.push(pintada(new THREE.CylinderGeometry(0.4 - i * 0.025, 0.44 - i * 0.025, 0.92, 8).rotateY(i * 0.4).translate(l * X, 0.75 + i * 0.94, 0), i % 2 ? P.subidaLanterna : P.chalePedraClara));
      partes.push(pintada(new THREE.CylinderGeometry(0.56, 0.44, 0.24, 8).translate(l * X, H - 0.06, 0), P.chalePedraEscura));
      // a carpa em cima do pilar, pulando para o céu: a mesma que leva a dupla, em ponto de estátua
      const carpa = new CarpaDourada().grupo; carpa.name = 'carpa-do-pilar'; carpa.rotation.set(-1.12, l * -0.62, 0, 'YXZ'); carpa.scale.setScalar(0.52); carpa.position.set(l * (X + 0.02), H + 0.92, 0.1); this.grupo.add(carpa);
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; partes.push(pintada(new THREE.SphereGeometry(0.17 + (i % 2) * 0.05, 8, 6).scale(1, 0.7, 1).translate(l * X + Math.cos(a) * 0.34, H + 0.12, Math.sin(a) * 0.34), P.subidaBranco)); }
    }
    // a viga: uma curva de barco, duas madeiras, e o miolo com a escama
    const viga = (y: number, h: number, sobra: number, cor: number, sobe: number): THREE.BufferGeometry => { const s = new THREE.Shape(), L = X + sobra; s.moveTo(-L, sobe); s.quadraticCurveTo(0, -sobe * 0.9, L, sobe); s.lineTo(L - 0.12, sobe - h); s.quadraticCurveTo(0, -sobe * 0.9 - h, -L + 0.12, sobe - h); s.closePath(); return pintada(new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1, curveSegments: 14 }).translate(0, y, -0.21), cor); };
    partes.push(viga(H + 0.02, 0.34, 0.95, P.cogumeloVermelho, 0.26), viga(H - 0.62, 0.22, 0.2, P.chaleToraEscura, 0.05));
    const corda = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const k = i / 8; return v3((k * 2 - 1) * (X - 0.2), H - 0.95 - Math.sin(k * Math.PI) * 0.42, 0.26); })); partes.push(pintada(new THREE.TubeGeometry(corda, 26, 0.075, 7), P.subidaTroncoCorte));
    for (let i = 1; i < 8; i++) { const q = corda.getPointAt(i / 8), f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.16, -0.14); f.lineTo(0.05, -0.16); f.lineTo(0.17, -0.42); f.lineTo(-0.03, -0.2); f.lineTo(0.05, -0.17); f.closePath(); partes.push(pintada(new THREE.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: false }).translate(q.x - 0.05, q.y - 0.05, 0.27), 0xffffff)); }
    const pedra = new THREE.Mesh(mergeGeometries(partes.map(solta)), pinta); pedra.name = 'pilares'; this.grupo.add(pedra);
    // as quatro lanternas de papel, balançando
    const papel = mergeGeometries([pintada(new THREE.SphereGeometry(0.27, 12, 9).scale(1, 1.18, 1).translate(0, -0.55, 0), P.subidaLuz), ...[-0.24, -0.86].map((y) => pintada(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 9).translate(0, y, 0), P.chaleToraEscura)), pintada(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 4).translate(0, -0.1, 0), P.chaleToraEscura), pintada(new THREE.ConeGeometry(0.05, 0.24, 6).translate(0, -1.0, 0), P.cogumeloVermelho)].map(solta)), acesa = toon(0xffffff, { corPorVertice: true, glow: 0.3 });
    this.halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.subidaLuz, 0.6), 4); this.halos.userData.semSombra = true; this.halos.frustumCulled = false;
    [-3.6, -1.9, 1.9, 3.6].forEach((x, i) => { const g = new THREE.Group(); g.name = 'lanterna-do-portao'; g.position.set(x, H - 0.8, 0); g.add(new THREE.Mesh(papel, acesa)); this.grupo.add(g); this.lanternas.push(g); this.halos.setMatrixAt(i, new THREE.Matrix4().makeScale(1.7, 1.7, 1.7).setPosition(x, H - 1.35, 0.1)); this.halos.setColorAt(i, new THREE.Color(0xffffff)); }); this.grupo.add(this.halos);
    this.grupo.traverse((o) => { if (o instanceof THREE.Mesh && !o.userData.semSombra) { o.castShadow = true; o.receiveShadow = true; } }); this.grupo.visible = false;
  }
  em(r: number | null): void { this.grupo.visible = r !== null; if (r !== null) this.grupo.position.set(0, r * DEGRAU.alto, -r * DEGRAU.fundo); }
  tique(dt: number): void { this.t += dt; this.lanternas.forEach((l, i) => { l.rotation.z = Math.sin(this.t * 1.5 + i * 1.1) * 0.09; l.rotation.x = Math.sin(this.t * 1.1 + i) * 0.05; }); }
}

/** a BANDEIRA DO RECORDE: fincada na beira da altura máxima da dupla, com o pano no vento */
export class BandeiraDoRecorde {
  readonly grupo = new THREE.Group();
  private readonly pano: THREE.Mesh;
  private readonly de: Float32Array;
  private t = 0;
  constructor() {
    const G = geoBandeira(), c = document.createElement('canvas'); c.width = 128; c.height = 80; const x = c.getContext('2d')!, hex = (h: number): string => `#${h.toString(16).padStart(6, '0')}`; x.fillStyle = hex(P.cogumeloVermelho); x.fillRect(0, 0, 128, 80); x.fillStyle = hex(P.subidaEscamaClara); x.fillRect(0, 6, 128, 5); x.fillRect(0, 69, 128, 5);
    // a escama: três leques, um em cima dos outros dois
    for (const [a, b, r] of [[52, 45, 17], [80, 45, 17], [66, 30, 17]] as const) { x.beginPath(); x.arc(a, b, r, 0, Math.PI); x.closePath(); x.fillStyle = hex(P.subidaEscama); x.fill(); x.lineWidth = 3; x.strokeStyle = hex(P.subidaEscamaFunda); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.grupo.name = 'bandeira-do-recorde'; const mastro = new THREE.Mesh(G.mastro, PINTADA()); this.pano = new THREE.Mesh(G.pano, toon(0xffffff, { mapa: t, doubleSide: true })); this.pano.name = 'pano'; this.pano.frustumCulled = false;
    this.de = new Float32Array((G.pano.attributes.position as THREE.BufferAttribute).array); this.grupo.add(mastro, this.pano); this.grupo.scale.setScalar(1.25); this.grupo.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; }); this.grupo.visible = false;
  }
  em(r: number | null): void { this.grupo.visible = r !== null; if (r !== null) this.grupo.position.set(-DEGRAU.meia + 0.05, r * DEGRAU.alto, -r * DEGRAU.fundo); }
  tique(dt: number): void {
    if (!this.grupo.visible) return; this.t += dt; const p = this.pano.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = this.de[i * 3], k = x / 0.95; p.setY(i, this.de[i * 3 + 1] + Math.sin(this.t * 5 - x * 4) * 0.05 * k - k * k * 0.05); p.setZ(i, Math.sin(this.t * 6.2 - x * 6.5) * 0.12 * k); } p.needsUpdate = true;
  }
}
