import * as THREE from 'three';
import { brilhoEmLote, luzNoChao, toon } from '../../core/materials';
import { RODA, type Achado, type Presente } from '../../minigames/pescariaQueDanca';
import type { Poco } from '../../minigames/pescaria';
import { PALETTE as P } from '../../palette';
import { LoteVivo } from '../chales/cachoeiraAcima/medidas';
import { Forja } from '../chaveiros/forja';
import { PESQUEIRO, POCO_DO_PESQUEIRO as Q, TOPO_DO_PESQUEIRO, doPoco } from '../chales/pesqueiro';
import { NIVEL } from '../chales/planta';
import { novaTextura, sorteio } from '../texturasDeChao';
import { koisinha } from './koisinha';

/**
 * AS PEÇAS DA PESCARIA QUE DANÇA (`eventos/avesso/pescariaQueDanca/`): o céu dentro do lago, a roda de luz com a estrelinha que mostra o passo, o
 * globo do baile e o que os peixes de lá acham no fundo (a outra meia, o patinho que diz "mu", a colher que entortou de vergonha, um número 7).
 */
const TAU = Math.PI * 2, PINTADO = (): THREE.Material => toon(0xffffff, { corPorVertice: true }), cor = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

// ================================================================== o céu dentro do lago
/** um pedaço de noite redondo que some na beira: a poeira da via láctea, as estrelas grandes e as miúdas */
function noiteRedonda(): THREE.CanvasTexture {
  return novaTextura('avesso-ceu-do-lago', 1, (c, s) => {
    const rnd = sorteio(1508), m = s / 2; c.clearRect(0, 0, s, s); const g = c.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, cor(P.dancaCeu)); g.addColorStop(0.7, cor(P.dancaCeu)); g.addColorStop(1, cor(P.avessoCeuAlto)); c.fillStyle = g; c.fillRect(0, 0, s, s);
    // a via láctea: nuvens macias numa faixa torta, e a poeira por cima
    for (let i = 0; i < 90; i++) { const k = rnd() * 2 - 1, x = m + k * m * 0.95, y = m + Math.sin(k * 2.1) * m * 0.34 + (rnd() - 0.5) * m * 0.44, r = s * (0.03 + rnd() * 0.085), n = c.createRadialGradient(x, y, 0, x, y, r), q = [P.dancaCeuClaro, P.dancaPoeira, P.avessoAcesoRosa, P.avessoAcesoAzul][i % 7 > 3 ? 0 : i % 4]; n.addColorStop(0, cor(q) + '30'); n.addColorStop(1, cor(q) + '00'); c.fillStyle = n; c.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 620; i++) { const faixa = i < 330, k = rnd() * 2 - 1, x = faixa ? m + k * m : rnd() * s, y = faixa ? m + Math.sin(k * 2.1) * m * 0.34 + (rnd() + rnd() - 1) * m * 0.3 : rnd() * s; c.globalAlpha = 0.3 + rnd() * 0.5; c.fillStyle = i % 6 ? '#ffffff' : i % 12 ? cor(P.dancaEstrela) : cor(P.avessoAcesoRosa); c.beginPath(); c.arc(x, y, 0.8 + Math.pow(rnd(), 5) * 2.6, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; const b = c.createRadialGradient(m, m, m * 0.62, m, m, m); b.addColorStop(0, '#000000'); b.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = b; c.fillRect(0, 0, s, s); c.globalCompositeOperation = 'source-over';
  }, 1024);
}

/** a estrelinha que mostra o passo: gordinha, de cinco pontas, com o rostinho */
export function geoEstrelinha(): THREE.BufferGeometry {
  const f = new Forja(false), s = new THREE.Shape(), n = 10; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU + Math.PI / 2, r = i % 2 ? 0.58 : 1; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  f.chapa((x, y) => (Math.hypot(x, y) < 0.36 ? P.dancaEstrelaClara : P.dancaEstrela), s, 0.24, 0.16, [0, 0, 0]); for (const l of [-1, 1]) { f.bola(P.avessoTinta, [0.075, 0.12, 0.04], [l * 0.19, 0.07, 0.3], undefined, 10); f.bola(P.dancaFocinho, [0.1, 0.06, 0.03], [l * 0.36, -0.12, 0.29], undefined, 8); } f.tubo(P.avessoTinta, [[-0.1, -0.1, 0.3], [0, -0.17, 0.31], [0.1, -0.1, 0.3]], 0.026, 8, 5); return f.geometria();
}

const CONTAS = 30, LUZES = 54, VIVAS = 46;
export class CeuDoLago {
  readonly group = new THREE.Group(); /** a estrelinha, no mundo */ readonly onde = new THREE.Vector3(); private readonly noite: THREE.Mesh; private readonly vivas: THREE.InstancedMesh; private readonly lugar: Array<{ a: number; r: number; f: number; s: number; c: THREE.Color }> = [];
  private readonly contas = new LoteVivo(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 1, 0.25), CONTAS + 12, { sombra: false, recebe: false, cor: true, nome: 'contas-da-roda' }); readonly estrela: THREE.Mesh; private readonly halo = new THREE.Group();
  private readonly globo = new THREE.Group(); private readonly bola: THREE.Mesh; private readonly luzes = new LoteVivo(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), luzNoChao(0xffffff, 1), LUZES, { sombra: false, recebe: false, cor: true, nome: 'luzes-do-globo' });
  private t = 0; /** 0 a 1: o céu acendendo */ forca = 0; private baile = 0; private readonly c = new THREE.Color(); private readonly p = new THREE.Vector3(); private readonly m = new THREE.Matrix4(); private readonly um = new THREE.Vector3(); private readonly reto = new THREE.Quaternion(); private readonly alvo = new THREE.Vector3(); private nova = true; private pega = 0;
  private readonly facho: Array<{ a: number; r: number; c: number; v: number }> = [];

  constructor(poco: Poco, private readonly alem: number) {
    this.group.name = 'ceu-do-lago'; const raio = Math.max(poco.ru, poco.rv) * 1.95, geo = new THREE.CircleGeometry(raio, 64).rotateX(-Math.PI / 2), mat = toon(0xffffff, { mapa: noiteRedonda() }).clone(); mat.emissive = new THREE.Color(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.62; mat.transparent = true; mat.depthWrite = false; mat.opacity = 0; mat.polygonOffset = true; mat.polygonOffsetFactor = -3; mat.polygonOffsetUnits = -24; this.noite = new THREE.Mesh(geo, mat); this.noite.name = 'noite'; this.noite.renderOrder = 2;
    const rnd = sorteio(77), cores = [P.avessoEstrela, P.dancaEstrela, P.avessoAceso, P.avessoAcesoRosa]; this.vivas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 1, 0.3), VIVAS); this.vivas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(VIVAS * 3), 3); this.vivas.frustumCulled = false; this.vivas.renderOrder = 3; for (let i = 0; i < VIVAS; i++) this.lugar.push({ a: rnd() * TAU, r: Math.sqrt(rnd()) * raio * 0.86, f: rnd() * 9, s: 0.05 + Math.pow(rnd(), 3) * 0.17, c: new THREE.Color(cores[i % 4]) });
    this.contas.malha.renderOrder = 6; this.estrela = new THREE.Mesh(geoEstrelinha(), toon(0xffffff, { corPorVertice: true, glow: 0.16 })); this.estrela.name = 'estrelinha'; this.estrela.scale.setScalar(0.105);
    for (let i = 0; i < LUZES; i++) this.facho.push({ a: rnd() * TAU, r: 0.5 + Math.sqrt(rnd()) * 4.2, c: [P.avessoAcesoRosa, P.avessoAceso, P.dancaEstrela, P.avessoAcesoAzul, P.avessoEstrela][i % 5], v: 0.8 + rnd() * 0.4 }); this.luzes.malha.renderOrder = 5;
    // o globo: espelhinhos chapados, um de cada tom, e o fio que sobe até onde não se vê
    const esfera = new THREE.SphereGeometry(0.34, 22, 14).toNonIndexed(), pos = esfera.attributes.position, tinta = new Float32Array(pos.count * 3), tons = [P.dancaGlobo, P.dancaGloboClaro, P.dancaGloboFundo, P.avessoAcesoRosa, P.dancaGlobo, P.avessoAcesoAzul, P.dancaGloboClaro]; for (let i = 0; i < pos.count; i += 3) { const y = Math.round(((pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3) * 22), a = Math.atan2(pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2), pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)); this.c.setHex(tons[Math.abs(y * 5 + Math.floor((a / TAU + 0.5) * 22) * 3) % 7]); for (let k = 0; k < 3; k++) tinta.set([this.c.r, this.c.g, this.c.b], (i + k) * 3); } esfera.deleteAttribute('uv'); esfera.setAttribute('color', new THREE.BufferAttribute(tinta, 3)); esfera.computeVertexNormals();
    this.bola = new THREE.Mesh(esfera, toon(0xffffff, { corPorVertice: true, glow: 0.22 })); this.bola.name = 'globo'; const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 7, 6).translate(0, 3.9, 0), toon(P.avessoOuro)), tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.07, 14).translate(0, 0.36, 0), toon(P.avessoOuro)); this.globo.add(this.bola, fio, tampa); this.globo.visible = false;
    this.halo.add(new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66).rotateX(-Math.PI / 2), luzNoChao(P.dancaEstrela, 0.75))); this.halo.children[0].renderOrder = 5;
    this.group.add(this.noite, this.vivas, this.contas.malha, this.estrela, this.halo, this.luzes.malha, this.globo); this.group.traverse((o) => { o.userData.semSombra = true; o.castShadow = false; }); this.group.visible = false;
  }
  /** ela vai para o outro lado do peixe: num pulinho, e não de uma vez */
  virou(): void { this.pega = 0; }
  esquecer(): void { this.nova = true; this.baile = 0; }
  /** `roda`: o peixe que dança (o ângulo da estrela, o rumo, onde a cestinha está); sem ela, a estrelinha mora na cestinha */
  update(dt: number, o: { cesta: THREE.Vector3; roda: { u: number; v: number; estrela: number; sentido: number; cesta: number; quanto: number; tonto: number } | null; baile: boolean; abre: boolean; compasso: number }): void {
    if (!this.group.visible) return; this.t += dt; const t = this.t, { c, p, m, um, reto } = this, alto = NIVEL.alto; this.forca += ((o.abre ? 1 : 0) - this.forca) * (1 - Math.exp(-dt * 1.7)); this.baile += ((o.baile ? 1 : 0) - this.baile) * (1 - Math.exp(-dt * 2.6)); const F = this.forca, B = this.baile;
    doPoco(this.alem, 0, alto + 0.02, this.noite.position); this.noite.rotation.y = t * 0.035; (this.noite.material as THREE.MeshToonMaterial).opacity = F * 0.96;
    for (let i = 0; i < VIVAS; i++) { const e = this.lugar[i], a = e.a - t * 0.035, pisca = 0.45 + 0.55 * Math.max(0, Math.sin(t * (0.8 + (i % 5) * 0.24) + e.f)); this.vivas.setMatrixAt(i, m.compose(p.set(this.noite.position.x + Math.cos(a) * e.r, alto + 0.02, this.noite.position.z + Math.sin(a) * e.r), reto, um.setScalar(e.s * (0.7 + pisca * 0.5)))); this.vivas.setColorAt(i, c.copy(e.c).multiplyScalar(pisca * F)); } this.vivas.instanceMatrix.needsUpdate = true; this.vivas.instanceColor!.needsUpdate = true;
    // a roda: as contas acesas entre a cestinha e a estrela são o caminho; as outras, só um fio
    const L = this.contas, R = o.roda; L.limpa(); if (R && R.tonto <= 0) { const falta = ((R.estrela - R.cesta) * R.sentido % TAU + TAU) % TAU; for (let i = 0; i < CONTAS; i++) { const a = (i / CONTAS) * TAU, d = ((a - R.cesta) * R.sentido % TAU + TAU) % TAU, no = d < falta && falta < 2.4, k = no ? 0.5 + 0.5 * (d / Math.max(0.1, falta)) : 0.26; doPoco(R.u + this.alem + Math.cos(a) * RODA.raio, R.v + Math.sin(a) * RODA.raio, alto + 0.03, p); L.por(p.x, p.y, p.z, 0, no ? 0.15 : 0.1, 0, 0, undefined, undefined, c.setHex(no ? P.dancaEstrela : P.dancaRoda).multiplyScalar(k * F)); }
      // (e três pontinhos à frente dela: para que lado vai)
      for (let i = 1; i <= 3; i++) { const a = R.estrela + R.sentido * (0.2 + i * 0.17), k = Math.max(0, Math.sin(t * 7 - i * 1.1)); doPoco(R.u + this.alem + Math.cos(a) * RODA.raio, R.v + Math.sin(a) * RODA.raio, alto + 0.05, p); L.por(p.x, p.y, p.z, 0, 0.19 - i * 0.025, 0, 0, undefined, undefined, c.setHex(P.dancaEstrelaClara).multiplyScalar((0.35 + k * 0.65) * F)); } } L.fim();
    // a estrelinha: na roda ela pula de conta em conta; fora dela, pega carona na cestinha
    if (R) doPoco(R.u + this.alem + Math.cos(R.estrela) * RODA.raio, R.v + Math.sin(R.estrela) * RODA.raio, alto + 0.17 + Math.abs(Math.sin(o.compasso * Math.PI * 1.5)) * 0.07, this.alvo); else this.alvo.copy(o.cesta).setY(Math.max(alto, o.cesta.y + 0.3) + 0.2 + Math.sin(t * 2.2) * 0.02); if (this.nova) { this.nova = false; this.onde.copy(this.alvo); } this.pega = R ? Math.min(1, this.pega + dt * 1.8) : 0; this.onde.lerp(this.alvo, 1 - Math.exp(-dt * (R ? 5 + 12 * this.pega : 6)));
    this.estrela.position.copy(this.onde); this.estrela.rotation.set(-0.95, Math.atan2(Q.nx, Q.nz), Math.sin(o.compasso * Math.PI) * 0.3, 'YXZ'); this.estrela.scale.setScalar(0.105 * Math.max(0.001, F) * (R ? 1.12 : 0.9)); this.halo.position.set(this.onde.x, alto + 0.04, this.onde.z); this.halo.scale.setScalar(Math.max(0.001, F) * (0.9 + Math.sin(t * 5) * 0.08));
    // o baile: o globo desce, gira, e as luzinhas correm a água e o tablado
    this.globo.visible = B > 0.01; doPoco(this.alem + 0.75, 0, alto + 1.0 + (1 - B) * 4.2, this.globo.position); this.bola.rotation.y = t * 0.9; const W = this.luzes; W.limpa(); if (B > 0.03) for (const f of this.facho) { const a = f.a + t * 0.5 * f.v, u = Math.cos(a) * f.r + this.alem, v = Math.sin(a) * f.r, tab = u < -Q.adiante; if (tab && Math.abs(v) > PESQUEIRO.largura / 2 - 0.12) continue; doPoco(u, v, tab ? TOPO_DO_PESQUEIRO + 0.03 : alto + 0.035, p); const s = 0.3 + f.r * 0.075; W.por(p.x, p.y, p.z, Math.atan2(Q.nx, Q.nz) + a, s, 0, 0, 1, s * (1 + f.r * 0.1), c.setHex(f.c).multiplyScalar(B)); } W.fim();
  }
}

// ================================================================== o que eles acham no fundo
export function achadoEsquisito(qual: Achado): THREE.Group {
  const f = new Forja(false);
  if (qual === 'meia') {
    // a outra meia: o cano listrado, o calcanhar e a ponta de outra cor, e a boca canelada, murcha
    f.tubo(P.dancaMeiaB, [[0, 0.26, -0.05], [0, 0.17, -0.045], [0, 0.085, -0.035], [0, 0.052, 0.03], [0, 0.05, 0.1]], 0.05, 34, 20); for (const [y, z] of [[0.232, -0.049], [0.186, -0.046], [0.14, -0.043]] as const) f.torno(P.dancaMeiaA, [[0.0505, -0.0115], [0.0525, -0.009], [0.0525, 0.009], [0.0505, 0.0115]], 26, [0, y, z]); for (const z of [0.022, 0.062]) f.torno(P.dancaMeiaA, [[0.0505, -0.01], [0.0525, -0.008], [0.0525, 0.008], [0.0505, 0.01]], 26, [0, 0.051, z], [Math.PI / 2, 0, 0]);
    f.bola(P.dancaMeiaC, [0.053, 0.055, 0.056], [0, 0.062, -0.042]); f.bola(P.dancaMeiaC, [0.052, 0.05, 0.06], [0, 0.05, 0.115]); f.peca(new THREE.TorusGeometry(0.05, 0.016, 8, 22), P.dancaMeiaC, [0, 0.262, -0.05], [Math.PI / 2, 0, 0]); f.peca(new THREE.CircleGeometry(0.044, 18), P.avessoSombra, [0, 0.27, -0.05], [-Math.PI / 2, 0, 0]); 
  } else if (qual === 'patinho-mu') {
    const vaca = (x: number, y: number, z: number): number => ([[0.06, 0.09, -0.03, 0.045], [-0.07, 0.06, 0.03, 0.04], [-0.02, 0.12, -0.09, 0.035], [0.05, 0.19, 0.04, 0.03], [0.0, 0.03, 0.08, 0.03]].some(([a, b, c, r]) => Math.hypot(x - a, y - b, z - c) < r) ? P.dancaPatoMancha : P.dancaPato);
    f.peca(new THREE.SphereGeometry(1, 36, 26), vaca, [0, 0.064, 0], undefined, [0.085, 0.067, 0.108]); f.peca(new THREE.SphereGeometry(1, 30, 22), vaca, [0, 0.158, 0.05], undefined, [0.063, 0.06, 0.06]); f.peca(new THREE.ConeGeometry(0.038, 0.07, 10), P.dancaPatoMancha, [0, 0.1, -0.1], [-0.9, 0, 0]); f.bola(P.tralhaBico, [0.04, 0.012, 0.042], [0, 0.15, 0.118], [-0.12, 0, 0]); f.bola(P.tralhaBico, [0.033, 0.009, 0.032], [0, 0.134, 0.112], [0.14, 0, 0]); for (const s of [-1, 1]) f.bola(P.dancaFocinho, [0.014, 0.011, 0.006], [s * 0.05, 0.15, 0.09], [0, s * 0.6, 0], 8); for (const s of [-1, 1]) { f.bola(P.avessoTinta, [0.005, 0.005, 0.004], [s * 0.012, 0.163, 0.132], undefined, 6); f.bola(P.peixeOlho, [0.012, 0.015, 0.009], [s * 0.034, 0.174, 0.098], undefined, 8); f.bola(P.dancaPato, [0.028, 0.012, 0.018], [s * 0.07, 0.185, 0.04], [0, 0, s * -0.3], 8); f.bola(P.dancaFocinho, [0.018, 0.006, 0.01], [s * 0.072, 0.187, 0.046], [0, 0, s * -0.3], 6); f.tubo(P.avessoXicara, [[s * 0.03, 0.21, 0.045], [s * 0.042, 0.236, 0.045]], 0.01, 3, 7, 0.004); }
    f.peca(new THREE.TorusGeometry(0.05, 0.008, 6, 20), P.avessoChapeuRosa, [0, 0.112, 0.048], [Math.PI / 2 - 0.15, 0, 0]); f.torno(P.dancaSino, [[0.0001, 0.03], [0.012, 0.028], [0.016, 0.012], [0.024, 0], [0.0001, 0.004]], 14, [0, 0.075, 0.105]);
  } else if (qual === 'colher-torta') {
    // a colher: o cabo deu um nó de tão sem graça, e a concha está corada, olhando para baixo
    f.bola(P.dancaColher, [0.056, 0.074, 0.02], [0, 0.085, 0.03]); f.bola(P.dancaColherFunda, [0.043, 0.06, 0.012], [0, 0.085, 0.042]); f.tubo(P.dancaColher, [[0, 0.15, 0.028], [0.01, 0.2, 0.02], [0.075, 0.235, 0.0], [0.085, 0.17, -0.03], [0.02, 0.165, -0.045], [-0.02, 0.225, -0.035], [-0.01, 0.3, -0.02]], 0.0125, 40, 8, 0.017); f.bola(P.dancaColher, [0.022, 0.03, 0.01], [-0.008, 0.31, -0.018]);
    for (const s of [-1, 1]) { f.bola(P.avessoTinta, [0.008, 0.011, 0.005], [s * 0.019, 0.083, 0.054], undefined, 8); f.bola(P.avessoAcesoRosa, [0.014, 0.008, 0.004], [s * 0.031, 0.065, 0.052], undefined, 8); f.tubo(P.avessoTinta, [[s * 0.01, 0.103, 0.055], [s * 0.028, 0.099, 0.054]], 0.0025, 3, 5); } f.tubo(P.avessoTinta, [[-0.009, 0.053, 0.053], [0, 0.057, 0.054], [0.009, 0.053, 0.053]], 0.0028, 5, 5);
  } else {
    // um número 7, dos de porta de casa, com o parafuso ainda nele
    const s = new THREE.Shape(); s.moveTo(-0.085, 0.27); s.lineTo(0.095, 0.27); s.lineTo(0.095, 0.222); s.lineTo(0.015, 0.02); s.lineTo(-0.045, 0.02); s.lineTo(0.03, 0.212); s.lineTo(-0.085, 0.212); s.closePath(); f.chapa(P.dancaSete, s, 0.026, 0.01, [0, 0, 0]); const t = new THREE.Shape(); t.moveTo(-0.045, 0.158); t.lineTo(0.07, 0.158); t.lineTo(0.07, 0.125); t.lineTo(-0.045, 0.125); t.closePath(); f.chapa(P.dancaSeteFundo, t, 0.03, 0.007, [0, 0, 0]); for (const [x, y] of [[-0.06, 0.24], [-0.012, 0.045]] as const) { f.bola(P.dancaColher, [0.012, 0.012, 0.006], [x, y, 0.036], undefined, 10); f.peca(new THREE.BoxGeometry(0.016, 0.003, 0.003), P.dancaColherFunda, [x, y, 0.042], [0, 0, 0.7]); }
  }
  const g = new THREE.Group(); g.add(new THREE.Mesh(f.geometria(), PINTADO())); g.name = `achado-${qual}`; g.userData.deitada = qual !== 'patinho-mu'; return g;
}
export function modeloDoPresente(x: Presente): THREE.Group {
  if (x.tipo === 'achado') return achadoEsquisito(x.qual);
  const g = new THREE.Group(); for (let i = 0; i < x.quantas; i++) { const k = koisinha(0.095, x.quantas === 1); k.position.set((i - (x.quantas - 1) / 2) * 0.13, 0.095 + (i % 2) * 0.03, (i % 2) * -0.03); k.rotation.z = (i - (x.quantas - 1) / 2) * -0.24; g.add(k); } g.userData.deitada = true; return g;
}
export const chaveDoPresente = (x: Presente): string => (x.tipo === 'koisinha' ? `koisinha-${x.quantas}` : x.qual);
/** a nota de música do placar: duas colcheias de mãos dadas */
export function notinha(): THREE.Group {
  const f = new Forja(false); for (const s of [-1, 1]) { f.bola(P.avessoAceso, [0.075, 0.056, 0.05], [s * 0.1 - 0.03, 0.06 + s * 0.015, 0], [0, 0, 0.35], 16); f.tubo(P.avessoAceso, [[s * 0.1 + 0.035, 0.07 + s * 0.015, 0], [s * 0.1 + 0.035, 0.29 + s * 0.015, 0]], 0.014, 4, 8); } f.tubo(P.avessoAcesoRosa, [[-0.066, 0.272, 0], [0.136, 0.302, 0]], 0.03, 4, 8); const g = new THREE.Group(); g.add(new THREE.Mesh(f.geometria(), PINTADO())); return g;
}
