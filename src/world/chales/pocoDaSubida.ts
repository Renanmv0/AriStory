import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, toon } from '../../core/materials';
import type { Vento } from '../../core/shaders';
import { PALETTE as P } from '../../palette';
import { fundir } from '../fundir';
import { Particulas } from '../particulas';
import { sorteio } from '../texturasDeChao';
import { DegrausDeAgua, type CoresDaAgua } from './cachoeiraAcima/agua';
import { arvoreDeCopa, bambu, nuvem } from './cachoeiraAcima/chao';
import { arbusto, pinheiroAlto, samambaia } from './floresta';
import { PINTADA, geoPedra, pintada, tabua, tora, v3 } from './kit';
import { peixeParado } from './peixes';
import { NIVEL } from './planta';
import { POCO, doPocoDaSubida } from './pocoDaSubidaPlanta';

/**
 * O PÉ DA SUBIDA: de onde a dupla sai para a Cachoeira Acima (`docs/CHALES.md`). Fica no rio de baixo, na margem de cá,
 * logo depois da barragem — um trecho que ninguém usava. Um riacho desce um morrinho em degraus e cai no rio; lá no alto
 * ele some dentro de uma nuvem parada, com a ponta de um portãozinho vermelho aparecendo. De baixo parece pequena: é a piada.
 *
 * Na beira, a PEDRA DA CARPA (a lenda gravada: a carpa que sobe a cachoeira e vira dragão) e a tabuinha do RECORDE.
 *
 * O quadro da peça: a água sai para o `+Z`, a dupla chega pelo `+X`.
 */
const K = 0.58, FILEIRAS = 6;
/** em cima da água do degrau `r` (0 é o de baixo; pode ser quebrado, entre um e outro), `x` metros de lado */
export const noDegrauDoPoco = (r: number, x: number, alvo = v3(0, 0, 0)): THREE.Vector3 => { const [a, b] = doPocoDaSubida(x, -r * 1.34 * K); return alvo.set(a, NIVEL.baixo + (1.19 + r * 0.9 - 0.26) * K, b); };

/** a carpa subindo e o dragão, gravados na pedra (a lenda em três voltas de água) */
function gravura(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 320; c.height = 512; const x = c.getContext('2d')!, hex = (h: number): string => `#${h.toString(16).padStart(6, '0')}`;
  x.lineCap = x.lineJoin = 'round';
  const risca = (cor: string, l: number, f: () => void): void => { x.strokeStyle = 'rgba(255,255,255,0.4)'; x.lineWidth = l; x.save(); x.translate(2.5, 3); x.beginPath(); f(); x.stroke(); x.restore(); x.strokeStyle = cor; x.beginPath(); f(); x.stroke(); };
  const agua = hex(P.chalePedraEscura), ouro = hex(P.subidaEscamaFunda);
  // a água: três quedas em volta, do pé até o alto
  for (const [px, k] of [[70, 0], [112, 1], [206, 2], [250, 3]] as const) risca(agua, 6, () => { x.moveTo(px, 470); for (let i = 1; i <= 16; i++) x.lineTo(px + Math.sin(i * 0.9 + k) * 9, 470 - i * 21); });
  for (const px of [58, 118, 178, 238]) risca(agua, 7, () => { x.moveTo(px - 26, 486); x.quadraticCurveTo(px, 452, px + 26, 486); });
  // a carpa, embaixo, de cabeça para cima
  x.save(); x.translate(160, 372); x.rotate(-0.28);
  risca(ouro, 9, () => { x.moveTo(0, -74); x.bezierCurveTo(40, -46, 34, 22, 0, 52); x.bezierCurveTo(-34, 22, -40, -46, 0, -74); x.moveTo(0, 52); x.quadraticCurveTo(-34, 66, -30, 96); x.quadraticCurveTo(-4, 78, 0, 70); x.quadraticCurveTo(4, 78, 30, 96); x.quadraticCurveTo(34, 66, 0, 52); });
  for (let i = 0; i < 3; i++) risca(ouro, 5, () => { for (const q of [-13, 13]) { x.moveTo(q - 11, -18 + i * 21); x.quadraticCurveTo(q, 2 + i * 21, q + 11, -18 + i * 21); } });
  x.fillStyle = ouro; for (const q of [-13, 13]) { x.beginPath(); x.arc(q, -44, 5, 0, 7); x.fill(); } x.restore();
  // o dragão, no alto, saindo da nuvem: o corpo em S, a crina e o bigode
  risca(ouro, 15, () => { x.moveTo(84, 258); x.bezierCurveTo(196, 262, 262, 212, 200, 176); x.bezierCurveTo(130, 138, 74, 176, 96, 118); x.bezierCurveTo(108, 88, 150, 82, 186, 92); });
  risca(ouro, 6, () => { x.moveTo(186, 74); x.lineTo(226, 88); x.lineTo(220, 106); x.lineTo(182, 110); x.moveTo(170, 78); x.lineTo(150, 48); x.moveTo(184, 72); x.lineTo(178, 38); x.moveTo(222, 92); x.quadraticCurveTo(254, 82, 262, 58); x.moveTo(220, 102); x.quadraticCurveTo(250, 112, 268, 100); });
  for (let i = 0; i < 5; i++) risca(ouro, 5, () => { const a = [[220, 186], [186, 164], [146, 152], [110, 146], [92, 126]][i]; x.moveTo(a[0], a[1]); x.lineTo(a[0] + 8, a[1] - 20); });
  x.fillStyle = ouro; x.beginPath(); x.arc(200, 90, 4.5, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class PocoDaSubida {
  readonly group = new THREE.Group();
  /** a pedra gravada (para o ponto de olhar) */
  readonly pedra = new THREE.Group();
  private readonly agua = new DegrausDeAgua(FILEIRAS + 1);
  private readonly nuvens: THREE.InstancedMesh;
  private readonly nevoa: THREE.InstancedMesh;
  private readonly gotas = new Particulas(46, 0.4, 1, 5);
  private readonly koi = peixeParado('carpa');
  private readonly numero: { c: HTMLCanvasElement; t: THREE.CanvasTexture };
  private t = 0; private pulo = 3; private molhou = 0;
  private readonly m = new THREE.Matrix4(); private readonly p = v3(0, 0, 0); private readonly q = new THREE.Quaternion(); private readonly s = v3(1, 1, 1); private readonly cor = new THREE.Color();

  constructor(vento: Vento) {
    const pinta = PINTADA(), rnd = sorteio(7171), g = new THREE.Group(); this.group.name = 'pe-da-subida'; g.position.set(POCO.x, 0, POCO.z); g.rotation.y = POCO.giro; this.group.add(g);
    // ------------------------------------------------ a água em degraus: a mesma da subida, pequena
    const escada = new THREE.Group(), pe = NIVEL.baixo + 1.19 * K; escada.scale.setScalar(K); escada.position.set(0, pe, 0); this.agua.limpa(); for (let r = 0; r <= FILEIRAS; r++) this.agua.por(r, r % 2 ? 0.35 : -0.35, (r * 0.37) % 1, 0.3); this.agua.fim(); escada.add(this.agua.malha); g.add(escada);
    const pedras: THREE.BufferGeometry[] = [], poe = (r: number, x: number, y: number, z: number, achata = 0.8, musgo = 0.6): void => { pedras.push(geoPedra(r, rnd() * 60, { achata, musgo, detalhe: r > 1.3 ? 2 : 1 }).translate(x, y, z)); }, piso = (r: number): number => pe + r * 0.9 * K, atras = (r: number): number => -r * 1.34 * K;
    // as duas beiras, pedra por pedra, subindo com a água
    // (a do lado de quem chega é fina: pedra alta ali taparia os dois)
    for (const l of [-1, 1]) for (let r = 0; r <= FILEIRAS; r++) { poe(0.5 + rnd() * 0.12, l * (3.22 + rnd() * 0.14), piso(r) - 0.06, atras(r) + (rnd() - 0.5) * 0.2, 0.85, 0.7); if (r) poe(0.42 + rnd() * 0.1, l * (3.3 + rnd() * 0.1), piso(r) - 0.62, atras(r) + 0.3, 0.9, 0.5); if (l < 0 && r % 2) poe(0.7 + rnd() * 0.25, -3.95 - rnd() * 0.25, piso(r) - 0.55, atras(r) + 0.1, 0.8, 0.9); }
    // as que furam a água, e as do pé
    for (const [x, r, t] of [[-1.7, 1, 0.26], [1.4, 2, 0.28], [-0.7, 4, 0.22], [2.0, 5, 0.26]] as const) poe(t, x, piso(r) - 0.06, atras(r), 0.8, 0.8);
    for (const [x, z, t] of [[-3.3, 1.0, 0.44], [3.2, 0.95, 0.46], [-1.0, 1.6, 0.22], [1.9, 1.45, 0.26], [3.75, 0.2, 0.4], [-3.9, 0.3, 0.5]] as const) poe(t, x, NIVEL.baixo + 0.05, z, 0.75, 0.5);
    // o morro: grama por fora, a pedra por dentro
    for (const [x, y, z, r] of [[-4.1, 0.1, -3.0, 1.8], [-3.7, 0.7, -5.4, 2.1], [2.7, 0.3, -6.7, 1.75], [0, 1.0, -7.7, 2.7], [-3.9, 0.0, -8.0, 2.2], [3.2, -0.3, -8.6, 1.7]] as const) pedras.push(geoPedra(r, r * 3 + x, { achata: 0.78, musgo: 2, detalhe: 2 }).translate(x, y, z));
    const rocha = new THREE.Mesh(mergeGeometries(pedras), pinta); rocha.name = 'morrinho'; g.add(rocha);
    // ------------------------------------------------ a mata do morro, uma de cada altura da subida
    const planta = (geo: THREE.BufferGeometry, x: number, y: number, z: number, s: number, giro = 0, mat: THREE.Material = pinta): THREE.BufferGeometry | void => { const k = geo.clone().rotateY(giro).scale(s, s, s).translate(x, y, z); if (mat === pinta) return k; const m = new THREE.Mesh(k, mat); g.add(m); };
    const verdes = [P.leafDark, P.pinheiroAltoClaro, P.betulaFolha] as const, moita = arbusto(2.4, verdes), feto = samambaia(1), folhas = ([[bambu(2), -4.6, 0.6, -5.4, 0.62, 0.4], [bambu(3), -5.1, 0.2, -3.9, 0.52, 2], [arvoreDeCopa([P.subidaBordoFundo, P.subidaBordo, P.subidaBordoClaro], 4), 2.7, 1.5, -7.4, 0.78, 1.2], [arvoreDeCopa([P.subidaCerejeiraFundo, P.subidaCerejeira, P.subidaCerejeiraClara], 6), -3.0, 1.7, -7.3, 0.86, 0.2], [pinheiroAlto(1), -0.2, 2.4, -9.6, 0.62, 0], [pinheiroAlto(2.3), -4.9, 0.4, -9.4, 0.66, 1],
      [moita, 3.9, 0.0, -6.3, 0.7, 0], [moita, -4.4, 0.3, -2.2, 0.9, 1], [moita, 2.5, 1.9, -6.2, 0.7, 2], [moita, -3.0, 2.3, -5.4, 0.7, 3]] as const).map(([geo, x, y, z, s, r]) => planta(geo, x, y, z, s, r) as THREE.BufferGeometry);
    const mata = new THREE.Mesh(mergeGeometries(folhas.map(solta)), pinta); mata.name = 'mata-do-morrinho'; g.add(mata);
    const fetos = new THREE.Mesh(mergeGeometries(([[3.95, -0.1, -1.3, 0.75], [-4.2, 0.4, -1.0, 0.85], [4.0, 0.0, -4.6, 0.8], [-3.6, 1.9, -4.3, 0.7], [-4.9, 0.3, -2.4, 0.8]] as const).map(([x, y, z, s], i) => solta(feto.clone().rotateY(i * 1.3).scale(s, s, s).translate(x, y, z)))), vento.material(0xffffff, { corPorVertice: true })); fetos.name = 'samambaias-do-morrinho'; g.add(fetos);
    // ------------------------------------------------ lá no alto: a pontinha do portão, e a nuvem que não sai do lugar
    const alto = piso(FILEIRAS) + 0.35, viga = (y: number, h: number, L: number, sobe: number, cor: number): THREE.BufferGeometry => { const f = new THREE.Shape(); f.moveTo(-L, sobe); f.quadraticCurveTo(0, -sobe, L, sobe); f.lineTo(L - 0.05, sobe - h); f.quadraticCurveTo(0, -sobe - h, 0.05 - L, sobe - h); f.closePath(); return pintada(new THREE.ExtrudeGeometry(f, { depth: 0.16, bevelEnabled: false, curveSegments: 8 }).translate(0, y, -0.08), cor); };
    const portao = new THREE.Mesh(mergeGeometries([...[-0.85, 0.85].map((x) => pintada(new THREE.CylinderGeometry(0.075, 0.09, 1.7, 8).translate(x, 0.85, 0), P.cogumeloVermelho)), viga(1.72, 0.16, 1.28, 0.1, P.cogumeloVermelho), viga(1.38, 0.1, 0.98, 0.0, P.chaleToraEscura)].map(solta)), pinta); portao.name = 'portaozinho'; portao.position.set(0.1, alto - 0.1, atras(FILEIRAS) - 0.35); g.add(portao);
    this.nuvens = new THREE.InstancedMesh(nuvem(3), pinta, 6); this.nuvens.name = 'nuvem-parada'; this.nuvens.userData.semSombra = true; this.nuvens.frustumCulled = false; g.add(this.nuvens); this.nuvens.userData.alto = alto; this.nuvens.userData.z = atras(FILEIRAS);
    this.nevoa = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vaporClaro, 0.08), 12); this.nevoa.userData.semSombra = true; this.nevoa.frustumCulled = false; for (let i = 0; i < 12; i++) this.nevoa.setColorAt(i, this.cor.setScalar(0)); g.add(this.nevoa);
    this.gotas.malha.userData.semSombra = true; g.add(this.gotas.malha); this.koi.name = 'koi-que-tenta'; this.koi.scale.setScalar(0.4); this.koi.visible = false; g.add(this.koi);
    // ------------------------------------------------ a pedra da carpa e a tabuinha do recorde
    const pc = this.pedra; pc.name = 'pedra-da-carpa'; pc.position.set(POCO.pedra.x, 0, POCO.pedra.z); pc.rotation.y = POCO.pedra.giro;
    const f = new THREE.Shape(); f.moveTo(-0.66, 0); f.bezierCurveTo(-0.8, 0.7, -0.68, 1.5, -0.42, 1.86); f.bezierCurveTo(-0.16, 2.12, 0.26, 2.08, 0.46, 1.78); f.bezierCurveTo(0.74, 1.36, 0.78, 0.6, 0.64, 0); f.closePath();
    const laje = new THREE.ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 3, curveSegments: 9 }).translate(0, -0.12, -0.1), pedraClara = new THREE.Color(P.subidaLajeClara), pedraFunda = new THREE.Color(P.subidaLajeEscura), musgo = new THREE.Color(P.musgo), pos = laje.attributes.position as THREE.BufferAttribute, cores = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i += 3) { const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3, x = pos.getX(i), n = Math.sin(x * 7 + y * 3) * 0.5 + 0.5; this.cor.copy(pedraClara).lerp(pedraFunda, y < 0.25 ? 0.5 : 0.08 + n * 0.12); if (y > 1.78 + n * 0.12 || (y < 0.3 && n > 0.45)) this.cor.lerp(musgo, 0.75); for (let j = 0; j < 3; j++) this.cor.toArray(cores, (i + j) * 3); }
    laje.setAttribute('color', new THREE.BufferAttribute(cores, 3)); const corpo = new THREE.Mesh(mergeGeometries([solta(laje), ...[[-0.85, 0.32, 0.36], [0.82, 0.2, 0.3], [0.2, 0.5, 0.2], [-0.3, -0.45, 0.34]].map(([x, z, r]) => solta(geoPedra(r, x + 9, { achata: 0.7, musgo: 0.7 }).translate(x, 0.04, z)))]), pinta); corpo.name = 'laje'; pc.add(corpo);
    const desenho = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.7), toon(0xffffff, { mapa: gravura(), decal: true })); (desenho.material as THREE.Material).transparent = true; desenho.position.set(0, 0.98, 0.196); desenho.renderOrder = 2; desenho.name = 'gravura'; desenho.userData.semSombra = true; pc.add(desenho);
    const placa = new THREE.Group(); tora(placa, v3(-0.38, -0.1, 0), v3(-0.38, 0.92, 0.0), 0.045, P.chaleTora); tora(placa, v3(0.38, -0.1, 0), v3(0.38, 0.86, 0.0), 0.045, P.chaleTora); tabua(placa, 1.02, 0.5, 0.06, P.chaleTabuaClara, 0, 0.72, 0.06, [-0.12, 0, 0.03]);
    const c = document.createElement('canvas'); c.width = 256; c.height = 118; this.numero = { c, t: new THREE.CanvasTexture(c) }; this.numero.t.colorSpace = THREE.SRGBColorSpace; const papel = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.43), toon(0xffffff, { mapa: this.numero.t, decal: true })); (papel.material as THREE.Material).transparent = true; papel.position.set(0, 0.722, 0.094); papel.rotation.set(-0.12, 0, 0.03); papel.renderOrder = 2; papel.name = 'recorde'; papel.userData.semSombra = true; placa.add(papel); placa.position.set(1.42, 0, 0.42); placa.rotation.y = -0.12; pc.add(fundir(placa)); this.group.add(pc);
    // o que anda aqui cabe sempre na mesma bola: longe dali, nada disto é desenhado
    for (const [m, k] of [[this.agua.malha, K], [this.nuvens, 1], [this.nevoa, 1], [this.gotas.malha, 1]] as const) { m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2 / k, -2.5 / k), 8.5 / k); m.frustumCulled = true; }
    this.group.traverse((o) => { if (o instanceof THREE.Mesh && !o.userData.semSombra) { o.castShadow = o.receiveShadow = true; } }); this.recorde(0); this.update(0);
  }
  /** a tabuinha: até onde os dois já chegaram (um risquinho para quem nunca subiu) */
  recorde(m: number, menos = ''): void {
    const { c, t } = this.numero, x = c.getContext('2d')!; x.clearRect(0, 0, 256, 118); x.fillStyle = `#${P.chaleToraEscura.toString(16).padStart(6, '0')}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (m > 0) { x.font = '900 82px Nunito, "Trebuchet MS", sans-serif'; x.fillText(`${menos}${m} m`, 128, 64); } else { x.font = '900 74px Nunito, "Trebuchet MS", sans-serif'; x.fillText('? m', 128, 64); } t.needsUpdate = true;
  }
  /** a água de outra cor (a Villa Koisa) */
  aguaDeCor(c: CoresDaAgua): void { this.agua.cores(c); }
  update(dt: number): void {
    this.t += dt; const t = this.t, N = this.nuvens.userData as { alto: number; z: number }; this.agua.tique(dt);
    for (let i = 0; i < 6; i++) { const [x, y, z, s] = [[-1.7, 0.0, 0.05, 1.0], [0.15, -0.2, 0.4, 0.85], [1.8, -0.05, 0.05, 1.0], [-0.5, 0.45, -1.1, 1.05], [2.9, 0.1, -0.8, 0.75], [-3.0, 0.25, -0.7, 0.8]][i], ar = 1 + Math.sin(t * 0.55 + i * 1.9) * 0.05; this.nuvens.setMatrixAt(i, this.m.compose(this.p.set(x + Math.sin(t * 0.21 + i * 2.3) * 0.14, N.alto + y + Math.sin(t * 0.4 + i) * 0.05, N.z + z), this.q.identity(), this.s.set(s * ar, s * ar * 0.86, s * ar))); } this.nuvens.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 12; i++) { const k = (t * 0.16 + i * 0.137) % 1; this.nevoa.setMatrixAt(i, this.m.compose(this.p.set(Math.sin(i * 7.7) * 2.8, NIVEL.baixo + 0.3 + k * 1.3, 0.9 + k * 0.7), this.q.identity(), this.s.setScalar(1 + k * 1.5))); this.nevoa.setColorAt(i, this.cor.setScalar(Math.sin(k * Math.PI) * 0.5)); } this.nevoa.instanceMatrix.needsUpdate = true; this.nevoa.instanceColor!.needsUpdate = true;
    if (dt > 0 && Math.random() < dt * 11) this.espirrar((Math.random() * 2 - 1) * 2.9, 0.75, 1, 1);
    // de vez em quando uma carpinha tenta: sobe dois degraus num pulo só, e volta para o rio
    this.pulo -= dt; if (this.pulo < 0) { const k = -this.pulo / 1.5; if (k > 1) { this.koi.visible = false; this.pulo = 5 + Math.random() * 6; this.molhou = 0; } else {
      if (!this.koi.visible) { this.koi.visible = true; this.espirrar(0.7, 1.7, 8, 1.6); } const a = 4 * k * (1 - k), sobe = Math.cos(k * Math.PI); this.koi.position.set(0.7 + k * 0.2, NIVEL.baixo - 0.15 + a * 1.75, 1.75 - Math.sin(k * Math.PI) * 1.15); this.koi.rotation.set(-sobe * 1.15, Math.PI - 0.5 + k * 0.5, Math.sin(k * 24) * 0.16, 'YXZ'); if (k > 0.9 && !this.molhou) { this.molhou = 1; this.espirrar(0.9, 1.7, 10, 1.8); } } }
    this.gotas.update(dt);
  }
  private espirrar(x: number, z: number, n: number, f: number): void { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; this.gotas.emitir({ x, y: NIVEL.baixo + 0.08, z, vx: Math.cos(a) * 0.5 * f, vy: (0.9 + Math.random()) * f, vz: 0.2 + Math.sin(a) * 0.4 * f, vida: 0.6, tamanho: 0.02 + Math.random() * 0.02, cor: P.subidaBranco }); } }
}
const solta = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); if (!q.attributes.normal) q.computeVertexNormals(); return q; };
