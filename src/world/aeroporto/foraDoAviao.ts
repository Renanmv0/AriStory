import * as THREE from 'three';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../WorldBuilder';
import { fundir, fundirComoFundo } from '../fundir';
import { haloDeLampada } from '../furniture';
import { por, torneado } from '../moveisDaBoutique';
import { asfalto, novaTextura, pisoDePlacas, sorteio, tapeteDeGrama } from '../texturasDeChao';
import { asa, AVIAO, aviaoBebito, cones, trenzinhoDeMalas } from './aviaoBebito';
import { CABINE as C } from './cabineDoAviao';
import { lajeDoCorredor, muretaDoCorredor, paredeDoCorredor, sanfona } from './corredor';
import { juntas } from './kit';
import { embasamento } from './patio';

/**
 * =============================================== O QUE SE VÊ LÁ FORA, DE DENTRO DO AVIÃO
 *
 * O avião nunca sai do lugar: quem anda é o mundo. São três lugares, um de cada vez:
 *
 *  - `chao`: parado no portão, com o corredor acoplado na porta, o terminal, as malas e o pátio;
 *  - `pista`: a corrida da decolagem (a faixa branca, as luzes e as árvores passando), que desce e inclina quando ele sobe;
 *  - `voo`: o mar de nuvens embaixo e as nuvens fofas passando do lado.
 *
 * As ASAS são do avião e ficam sempre. O `+X` é a frente.
 */
export type Lugar = 'chao' | 'pista' | 'voo';
const SOLO = -AVIAO.porta.soleira;

export function marDeNuvens(): THREE.CanvasTexture {
  return novaTextura('aero-mar-de-nuvens', 44, (c, s) => {
    const r = sorteio(808); c.fillStyle = '#a9cbe6'; c.fillRect(0, 0, s, s);
    const mancha = (x: number, y: number, t: number, cor: string, a: number): void => { for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { if (x + dx < -t || x + dx > s + t || y + dy < -t || y + dy > s + t) continue; const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, t); g.addColorStop(0, cor.replace('A', String(a))); g.addColorStop(1, cor.replace('A', '0')); c.fillStyle = g; c.fillRect(x + dx - t, y + dy - t, t * 2, t * 2); } };
    for (let i = 0; i < 46; i++) mancha(r() * s, r() * s, s * (0.05 + r() * 0.12), 'rgba(118,166,212,A)', 0.4); for (let i = 0; i < 70; i++) mancha(r() * s, r() * s, s * (0.03 + r() * 0.07), 'rgba(236,245,253,A)', 0.8); for (let i = 0; i < 18; i++) mancha(r() * s, r() * s, s * (0.02 + r() * 0.05), 'rgba(255,226,206,A)', 0.4);
  }, 1024);
}

/** uma nuvem fofa: bolotas numa malha só, chata embaixo */
export function geoNuvem(): THREE.BufferGeometry {
  const l: THREE.BufferGeometry[] = []; for (const [x, y, z, r] of [[0, 0.25, 0, 1.15], [1.15, 0.05, 0.2, 0.85], [-1.2, 0.0, -0.15, 0.9], [2.0, -0.2, 0, 0.55], [-2.05, -0.22, 0.1, 0.6], [0.45, 0.0, 0.85, 0.75], [-0.5, 0.05, -0.8, 0.8]] as const) l.push(new THREE.SphereGeometry(r, 14, 10).scale(1, 0.78, 1).translate(x, y, z)); const g = juntas(l), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.35) p.setY(i, -0.35 + (p.getY(i) + 0.35) * 0.25); g.computeVertexNormals(); return g;
}

export class ForaDoAviao {
  /** m/s do mundo passando, a altura do avião e o quanto o nariz sobe (radianos) */
  velocidade = 0; altura = 0; nariz = 0;
  lugar: Lugar = 'chao';
  /** a força de cada motor (0 parado a 1): o `−Z` e o do lado da câmera. As pás aceleram com inércia */
  readonly motores: [number, number] = [0.04, 0.04];
  /** o flape para fora (0 a 1), o trem para baixo (1) ou recolhido (0), e o corredor recuado (0 acoplado, 1 longe) */
  flape = 0; trem = 1; recuo = 0;
  /** o avião de fora andando no pátio (metros para a frente) */
  taxi = 0;
  private readonly giro = [0, 0]; private readonly pas: THREE.Object3D[][] = [[], []]; private readonly discos: THREE.Mesh[][] = [[], []];
  private readonly pernas: THREE.Object3D[] = []; private readonly flapes: THREE.Group[] = []; private corredor!: THREE.Group; private corredorZ = 0; private farol!: THREE.Mesh; private fumaca!: THREE.InstancedMesh; private readonly bafo = [9, 9];
  private readonly veu: THREE.Mesh; private readonly olho = new THREE.Vector3();
  private readonly grupos: Record<Lugar, THREE.Group> = { chao: new THREE.Group(), pista: new THREE.Group(), voo: new THREE.Group() };
  private readonly laco = new THREE.Group();
  private readonly mar: THREE.Texture;
  private readonly nuvens: THREE.InstancedMesh; private readonly campo: THREE.InstancedMesh; private readonly canteiro: Array<{ x: number; z: number; e: number }> = [];
  private readonly lista: Array<{ x: number; y: number; z: number; e: number; g: number }> = [];
  /** o avião inteiro visto de fora (só na tomada da decolagem) */
  readonly inteiro = new THREE.Group();
  private asas!: THREE.Group;
  private deFora = false;
  private andou = 0; private t = 0;
  private readonly rolam: THREE.Texture[] = []; private readonly lados: number[] = [];

  constructor(w: WorldBuilder) {
    for (const g of Object.values(this.grupos)) w.root.add(g); const { chao, pista, voo } = this.grupos;
    const plano = (l: number, p: number, cor: number, mapa: THREE.Texture, lado: number): THREE.Mesh => { const g = new THREE.PlaneGeometry(l, p).rotateX(-Math.PI / 2), uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / lado, q.getZ(i) / lado); const t = mapa.clone(); t.repeat.set(1, 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; const m = new THREE.Mesh(g, toon(cor, { mapa: t })); m.receiveShadow = true; return m; };
    const faixa = (g: THREE.Group, l: THREE.BufferGeometry[], cor: number, y: number): void => { const m = new THREE.Mesh(juntas(l), toon(cor, { decal: true })); m.position.y = y; m.renderOrder = 1; m.receiveShadow = true; g.add(m); }; const tira = (x: number, z: number, l: number, p: number): THREE.BufferGeometry => new THREE.PlaneGeometry(l, p).rotateX(-Math.PI / 2).translate(x, 0, z);
    // ============================================================ as asas (do lado de lá e do da câmera), com o motor
    const A = new THREE.Group(); A.rotation.y = Math.PI / 2; const cima = new THREE.Vector3(0, 1, 0);
    for (const s of [-1, 1]) {
      const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(s * x, y, z); por(A, asa([{ o: v(2.3, -0.62, 1.4), corda: 6.0, grossura: 0.9 }, { o: v(6.6, -0.3, -0.9), corda: 3.9, grossura: 0.5 }, { o: v(15, 0.5, -5.6), corda: 1.9, grossura: 0.24 }], cima), P.aeroAco); por(A, asa([{ o: v(14.98, 0.5, -5.6), corda: 1.9, grossura: 0.18 }, { o: v(15.5, 1.2, -6.3), corda: 1.3, grossura: 0.13 }, { o: v(15.7, 2.3, -7.2), corda: 0.7, grossura: 0.08 }], new THREE.Vector3(-s, 0.25, 0).normalize()), P.aeroCoral);
      const mx = s * 6.0, my = -1.62, mz = 1.5; por(A, torneado([[0.82, -3.0], [0.98, -2.6], [1.2, -1.4], [1.26, -0.2], [1.2, 0.5]], 34).rotateX(Math.PI / 2), toon(P.aeroMarca, { doubleSide: true }), mx, my, mz); por(A, new THREE.TorusGeometry(1.14, 0.1, 10, 40), P.inox, mx, my, mz + 0.5); por(A, new THREE.CylinderGeometry(1.08, 1.08, 0.02, 32).rotateX(Math.PI / 2), P.aeroPreto, mx, my, mz); por(A, new THREE.BoxGeometry(0.2, 0.9, 2.6), P.aeroAco, mx, my + 1.2, mz - 1.7);
      const pas: THREE.BufferGeometry[] = []; for (let i = 0; i < 18; i++) pas.push(new THREE.BoxGeometry(0.2, 0.74, 0.03).rotateY(0.6).translate(0, 0.7, 0).rotateZ(i * Math.PI / 9)); pas.push(new THREE.ConeGeometry(0.3, 0.5, 18).rotateX(Math.PI / 2).translate(0, 0, 0.2)); const h = por(A, juntas(pas), P.aeroAluminio, mx, my, mz + 0.16); h.name = `helice-${s}`; this.pas[s > 0 ? 0 : 1].push(h); this.discos[s > 0 ? 0 : 1].push(por(A, new THREE.CircleGeometry(1.06, 36), toon(P.aeroAco, { opacity: 0.45 }), mx, my, mz + 0.32));
      // o flape: uma tábua de bordo que mora dentro da asa e escorrega para trás e para baixo
      const fp = new THREE.Group(); fp.name = `flape-${s}`; fp.add(new THREE.Mesh(asa([{ o: v(2.5, -0.5, 0), corda: 1.5, grossura: 0.24 }, { o: v(6.5, -0.27, -0.25), corda: 1.25, grossura: 0.2 }, { o: v(9.4, 0.0, -1.35), corda: 1.0, grossura: 0.15 }], cima), toon(P.aeroAluminio))); A.add(fp); this.flapes.push(fp); por(A, new THREE.SphereGeometry(0.11, 8, 6), toon(s > 0 ? 0xff5a4f : 0x59e08a, { glow: 0.8 }), s * 15.0, 0.5, -5.5);
    }
    w.add(fundir(A)); this.asas = A;
    // ============================================================ no portão
    const pa = plano(150, 120, P.concrete, pisoDePlacas(4), 4); pa.position.set(2, SOLO, 0); chao.add(pa); faixa(chao, [tira(-22, 0, 74, 0.24), tira(15.4, 0, 0.24, 2)], P.aeroPlaca, SOLO + 0.012); faixa(chao, [tira(-6, 21, 48, 0.16), tira(18, 1.5, 0.16, 39), tira(-30, 1.5, 0.16, 39)], P.aeroCoral, SOLO + 0.013);
    const cor = new THREE.Group(), px = C.porta.x, z0 = -C.raio - 0.18, L = 7.2; { const s = sanfona(6); s.position.set(px, 0, z0 - 0.84); s.rotation.y = -Math.PI / 2; cor.add(s); const la = lajeDoCorredor(2.7, L, -SOLO, [[0, -1]]); la.position.set(px, 0, z0 - 0.84 - L / 2); cor.add(la); const pr = paredeDoCorredor(L, [-1.6, 1.8], [{ x: 0.1, qual: 'juntos' }]); pr.position.set(px - 1.35, 0, z0 - 0.84 - L / 2); pr.rotation.y = Math.PI / 2; cor.add(pr); const mu = muretaDoCorredor(L); mu.position.set(px + 1.35, 0, z0 - 0.84 - L / 2); mu.rotation.y = Math.PI / 2; cor.add(mu); } w.add(fundir(cor)); w.root.remove(cor); chao.add(cor); this.corredor = cor; this.corredorZ = cor.position.z;
    const te = embasamento(60, 14); te.position.set(4, 0, z0 - 0.84 - L - 7); const mi = new THREE.Group(); mi.add(te); const tr = trenzinhoDeMalas(3); tr.position.set(-2, SOLO, 13.4); tr.rotation.y = Math.PI / 2 + 0.06; mi.add(tr); const cn = cones([[15.6, 1.4], [15.6, -1.4], [-7, 17], [-7, -13], [-24, 2], [-24, -2]]); cn.position.y = SOLO; mi.add(cn); w.add(fundirComoFundo(mi)); w.root.remove(mi); chao.add(mi);
    // ============================================================ a pista
    const gr = plano(300, 240, P.grass, tapeteDeGrama(9), 9); gr.position.set(0, SOLO - 0.02, 0); const as = plano(300, 34, P.aeroAsfalto, asfalto(), 5); as.position.set(0, SOLO, 0); pista.add(gr, as); faixa(pista, [tira(0, -15.6, 300, 0.4), tira(0, 15.6, 300, 0.4)], P.aeroTaxi, SOLO + 0.012); pista.add(this.laco); this.rolam.push((gr.material as THREE.MeshToonMaterial).map!, (as.material as THREE.MeshToonMaterial).map!); this.lados.push(9, 5);
    { const br: THREE.BufferGeometry[] = [], lu: THREE.BufferGeometry[] = []; for (let i = -6; i <= 6; i++) { br.push(tira(i * 24, 0, 12, 0.5)); for (const z of [-17.4, 17.4]) for (const d of [0, 12]) lu.push(new THREE.SphereGeometry(0.16, 8, 6).translate(i * 24 + d, SOLO + 0.2, z)); } faixa(this.laco, br, P.aeroTaxi, SOLO + 0.013); const l = new THREE.Mesh(juntas(lu), toon(P.aeroPlaca, { glow: 0.9 })); this.laco.add(l); const r = sorteio(55), copas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), toon(0xffffff), 13 * 9), o = new THREE.Object3D(); const padrao = Array.from({ length: 9 }, () => ({ x: r() * 24, z: (r() < 0.8 ? -1 : 1) * (27 + r() * 34), e: 1.4 + r() * 1.9, c: r() })); let n = 0; for (let i = -6; i <= 6; i++) for (const q of padrao) { o.position.set(i * 24 + q.x, SOLO + q.e * 0.7, q.z); o.scale.set(q.e, q.e * 0.95, q.e); o.updateMatrix(); copas.setMatrixAt(n, o.matrix); copas.setColorAt(n++, new THREE.Color(q.c < 0.5 ? P.copaClara : P.copaFundo)); } copas.frustumCulled = false; this.laco.add(copas); }
    // ============================================================ lá em cima
    const mar = plano(320, 280, 0xffffff, marDeNuvens(), 44); mar.position.y = -13; mar.receiveShadow = false; this.mar = (mar.material as THREE.MeshToonMaterial).map!; (mar.material as THREE.MeshToonMaterial).emissive.set(0x141b24); voo.add(mar);
    const r = sorteio(171), N = 54; this.nuvens = new THREE.InstancedMesh(geoNuvem(), toon(0xffffff, { glow: 0.22 }), N); this.nuvens.frustumCulled = false; for (let i = 0; i < N; i++) { const longe = i < 16, z = (r() < 0.62 ? -1 : 1) * (longe ? 34 + r() * 60 : 9 + r() * 24); this.lista.push({ x: -80 + r() * 160, y: longe ? -7 + r() * 7 : z > 0 ? -10.5 + r() * 3 : -9 + r() * 6.5, z, e: longe ? 1.8 + r() * 2.2 : 0.7 + r() * 1.1, g: r() * 6 }); } voo.add(this.nuvens);
    // o chão de nuvem: bolotas achatadas, de beira azulada, cobrindo o mar (de perto dele ninguém confunde com água)
    { const q = sorteio(912), M = 230, o = new THREE.Object3D(), g = new THREE.IcosahedronGeometry(1, 2); this.campo = new THREE.InstancedMesh(g, toon(0xffffff, { glow: 0.16 }), M); this.campo.name = 'campo-de-nuvens'; this.campo.frustumCulled = false; this.campo.userData.semSombra = true; for (let i = 0; i < M; i++) { const e = 3.2 + q() * 5.4; this.canteiro.push({ x: -120 + q() * 260, z: -96 + q() * 192, e }); o.position.set(this.canteiro[i].x, -13.6, this.canteiro[i].z); o.scale.set(e * 1.35, e * 0.42, e); o.rotation.y = q() * 3; o.updateMatrix(); this.campo.setMatrixAt(i, o.matrix); this.campo.setColorAt(i, new THREE.Color(q() < 0.5 ? 0xf4f9ff : 0xe2edf8)); } voo.add(this.campo); }
    const av = fundir(aviaoBebito(false, true)); av.rotation.y = Math.PI / 2; av.position.set(13, -AVIAO.eixo, 0); this.inteiro.add(av); this.inteiro.visible = false; w.add(this.inteiro);
    for (const s of [1, -1]) { const m = av.getObjectByName(`pas-${s}`)!; this.pas[s > 0 ? 0 : 1].push(m); const d = por(av, new THREE.CircleGeometry(0.79, 32), toon(P.aeroAco, { opacity: 0.45 }), s * 4.7, AVIAO.eixo - 1.87, -8.98); this.discos[s > 0 ? 0 : 1].push(d); } for (const n of [1, -1, 0]) this.pernas.push(av.getObjectByName(`trem-${n}`)!);
    this.farol = por(av, new THREE.SphereGeometry(0.17, 12, 9), flat(0xff4a3f), 0, AVIAO.eixo + AVIAO.raio + 0.06, -11); const hf = haloDeLampada(1.5, 0xff4a3f); hf.position.y = 0.1; this.farol.add(hf);
    // a baforada de quem acorda: umas bolotas que saem do escapamento, crescem e somem
    this.fumaca = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), toon(0xf4f2ee, { opacity: 0.55, glow: 0.2 }), 20); this.fumaca.frustumCulled = false; this.fumaca.userData.semSombra = true; this.fumaca.name = 'baforada'; this.inteiro.add(this.fumaca);
    // o sol lá em cima, na frente, e o véu de nuvem que passa pela câmera
    const sol = haloDeLampada(44); sol.position.set(86, 13, -20); voo.add(sol); const miolo = haloDeLampada(17); miolo.position.set(85, 13, -20); voo.add(miolo);
    this.veu = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), flat(0xf7fbff, 0.999).clone()); const vm = this.veu.material as THREE.MeshBasicMaterial; vm.depthTest = false; vm.depthWrite = false; vm.fog = false; vm.opacity = 0; this.veu.renderOrder = 800; this.veu.visible = false; this.veu.frustumCulled = false; this.veu.name = 'veu-de-nuvem'; this.veu.userData.semSombra = true; w.root.add(this.veu); this.veu.onBeforeRender = (_r, _s, cam) => { cam.getWorldPosition(this.olho); this.veu.position.copy(this.olho); this.veu.updateMatrixWorld(); this.veu.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, this.veu.matrixWorld); };
    this.ir('chao');
  }

  /** a nuvem na frente da câmera, de 0 a 1 */
  nublar(k: number): void { (this.veu.material as THREE.MeshBasicMaterial).opacity = k; this.veu.visible = k > 0.002; }
  /** o motor `i` acordando: uma baforada pelo escapamento */
  baforar(i: 0 | 1): void { this.bafo[i] = 0; }

  /** a tomada de FORA: quem sobe e inclina é o avião inteiro, e o chão fica parado */
  mostrarPorFora(sim: boolean): void { this.deFora = sim; this.inteiro.visible = sim; this.asas.visible = !sim; }
  /** o que é do lado de fora (a cena esconde todo o resto na tomada de fora) */
  get partes(): readonly THREE.Object3D[] { return [...Object.values(this.grupos), this.asas, this.inteiro, this.veu]; }

  ir(l: Lugar): void { this.lugar = l; for (const [k, g] of Object.entries(this.grupos)) g.visible = k === l; this.altura = 0; this.nariz = 0; this.velocidade = l === 'voo' ? 16 : 0; if (l === 'voo') { this.motores[0] = this.motores[1] = 0.8; this.trem = 0; } this.update(0); }

  update(dt: number): void {
    this.t += dt; const g = this.grupos[this.lugar], d = this.velocidade * dt; this.andou += d;
    this.motores.forEach((m, i) => { this.giro[i] += (m - this.giro[i]) * Math.min(1, dt * 1.6); const v = this.giro[i]; for (const p of this.pas[i]) p.rotation.z += dt * v * 30; for (const q of this.discos[i]) q.visible = v > 0.34; });
    this.flapes.forEach((f) => { f.position.set(0, -0.09 - this.flape * 0.16, -3.05 - this.flape * 1.0); f.rotation.x = 0; }); this.corredor.position.z = this.corredorZ - this.recuo * 5.5;
    this.pernas.forEach((p, i) => { const u = 1 - this.trem; if (i === 2) p.rotation.x = -u * 1.5; else p.rotation.z = (i ? 1 : -1) * u * 1.5; p.visible = this.trem > 0.02; });
    this.farol.visible = this.t % 1.1 < 0.16;
    if (this.bafo[0] < 3 || this.bafo[1] < 3) { const o = new THREE.Object3D(); for (let i = 0; i < 20; i++) { const l = i % 2, u = (this.bafo[l] - Math.floor(i / 2) * 0.09) / 1.7, s = u > 0 && u < 1 ? Math.sin(Math.pow(u, 0.6) * Math.PI) * (0.35 + (i % 3) * 0.12) : 0; o.position.set(1.0 - u * 5.5, -1.85 + u * u * 1.1 + Math.sin(i * 2.3) * 0.2 * u, (l ? 4.7 : -4.7) + Math.cos(i * 1.9) * 0.45 * u); o.scale.setScalar(s); o.updateMatrix(); this.fumaca.setMatrixAt(i, o.matrix); } this.fumaca.instanceMatrix.needsUpdate = true; this.bafo[0] += dt; this.bafo[1] += dt; } this.fumaca.visible = this.bafo[0] < 3 || this.bafo[1] < 3;
    g.position.y = this.deFora ? 0 : -this.altura; g.rotation.z = this.lugar === 'pista' && !this.deFora ? -this.nariz : 0; this.inteiro.position.set(this.taxi, this.deFora ? this.altura : 0, 0); this.inteiro.rotation.z = this.deFora ? this.nariz : 0;
    if (this.lugar === 'pista') { this.laco.position.x = -(this.andou % 24); this.rolam.forEach((m, i) => { m.offset.x = (this.andou / this.lados[i]) % 1; }); }
    if (this.lugar === 'voo') {
      this.mar.offset.x = (this.andou * 0.45 / 44) % 1; const cm = this.campo.instanceMatrix.array as Float32Array; this.canteiro.forEach((n, i) => { n.x -= d * 0.45; if (n.x < -120) n.x += 260; cm[i * 16 + 12] = n.x; }); this.campo.instanceMatrix.needsUpdate = true; const o = new THREE.Object3D(); this.lista.forEach((n, i) => { n.x -= d * (Math.abs(n.z) > 33 ? 0.4 : 1); if (n.x < -80) n.x += 160; o.position.set(n.x, n.y + Math.sin(this.t * 0.4 + n.g) * 0.15, n.z); o.rotation.y = n.g; o.scale.setScalar(n.e); o.updateMatrix(); this.nuvens.setMatrixAt(i, o.matrix); }); this.nuvens.instanceMatrix.needsUpdate = true;
    }
  }
}
