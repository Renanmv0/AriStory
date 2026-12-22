import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { hex, por, texturaDePlaca, torneado, tubo } from '../moveisDaBoutique';
import { extrudar, Lote } from '../lojaDeRoupas';
import { granito, inoxEscovado, tramaDeTecido, veioDeMadeira } from '../texturasDeCasa';
import { novaTextura, sorteio } from '../texturasDeChao';
import { caixa, comTextura, haste, impressa, juntas, pronta, rolo, tela, vidro } from './kit';
import { logoBebitoAir } from './checkin';
import { borrachaDaEsteira, escrever, letra, painelDeAluminio, pictograma, placaAmarela, silhuetaDeAviao } from './texturasDoAeroporto';

/** ================================================ A SALA DE EMBARQUE: a vidraça, os portões e o que se faz esperando */

const tom = (n: number): string => hex(n);
const nada = new THREE.Quaternion();

/** o CARPETE da sala: fundo petróleo com traços soltos nas cores da companhia (o do Congonhas de antigamente, de memória) */
export function carpeteDaSala(lado = 3): THREE.CanvasTexture {
  return novaTextura(`aero-carpete:${lado}`, lado, (c, s) => {
    const rnd = sorteio(303); c.fillStyle = '#4f7f8d'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '10,40,50'},0.07)`; c.fillRect(rnd() * s, rnd() * s, 3, 2); }
    const cores = ['#6fa3ae', '#e9a08f', '#e8d3a0', '#3f6a78'];
    for (let i = 0; i < 44; i++) { const x = rnd() * s, y = rnd() * s, g = Math.floor(rnd() * 4) * Math.PI / 4, l = s * (0.05 + rnd() * 0.07); for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { c.save(); c.translate(x + dx, y + dy); c.rotate(g); c.fillStyle = cores[i % 4]; c.beginPath(); c.roundRect(-l / 2, -s * 0.008, l, s * 0.016, s * 0.008); c.fill(); c.restore(); } }
  }, 512);
}

/** A VIDRAÇA: `l` de comprido em X, a face em `z = 0`; `vao` é onde entra o portão do corredor */
export const VIDRACA = { alto: 6.6 } as const;
export function vidracaDaSala(l: number, vao: { x: number; l: number }): THREE.Group {
  const g = new THREE.Group(); const A = VIDRACA.alto; const aluminio = painelDeAluminio();
  for (const [a, b] of [[-l / 2, vao.x - vao.l / 2], [vao.x + vao.l / 2, l / 2]] as const) {
    const w = b - a, x = (a + b) / 2;
    const base = comTextura(new THREE.BoxGeometry(w, 0.4, 0.34), aluminio, P.aeroAluminio); base.position.set(x, 0.2, 0); g.add(base);
    por(g, caixa(w, 0.05, 0.42, 0.015, 1), P.aeroAco, x, 0.42, 0.02);
    const v = por(g, new THREE.PlaneGeometry(w, A - 0.4), vidro(P.aeroVidro, 0.1), x, (A + 0.4) / 2, -0.02); v.userData.semSombra = true;
  }
  const v = por(g, new THREE.PlaneGeometry(vao.l, A - 3.05), vidro(P.aeroVidro, 0.1), vao.x, (A + 3.05) / 2, -0.02); v.userData.semSombra = true;
  const n = Math.round(l / 3);
  for (let i = 0; i <= n; i++) {
    const x = -l / 2 + i * l / n; const noVao = Math.abs(x - vao.x) < vao.l / 2 - 0.05; const y0 = noVao ? 3.05 : 0.42;
    por(g, new THREE.BoxGeometry(0.1, A - y0, 0.22), P.aeroAco, x, (A + y0) / 2, 0.02);
  }
  por(g, new THREE.BoxGeometry(l, 0.07, 0.12), P.aeroAco, 0, 3.6, 0.0);
  por(g, new THREE.BoxGeometry(l, 0.4, 0.42), P.aeroAco, 0, A + 0.18, 0); por(g, new THREE.BoxGeometry(l - 0.02, 0.08, 0.5), P.aeroAluminio, 0, A, 0);
  // as andorinhas de adesivo no vidro (para passarinho nenhum bater) viraram aviõezinhos e corações
  const ad = texturaDePlaca('aero-adesivo-do-vidro', 256, 128, (c) => { c.clearRect(0, 0, 256, 128); c.save(); c.translate(64, 64); c.scale(104, 104); c.fillStyle = '#ffffff'; silhuetaDeAviao(c); c.restore(); pictograma(c, 'coracao', 148, 22, 84, '#ffffff', '#ffffff'); });
  const mat = toon(0xffffff, { mapa: ad, doubleSide: true }); mat.alphaTest = 0.5; const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * l / n; if (Math.abs(x - vao.x) < vao.l / 2 + 0.4) continue; const geo = new THREE.PlaneGeometry(0.34, 0.34), k = i % 2, uv = geo.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setX(j, k / 2 + uv.getX(j) / 2); geo.rotateZ(k ? 0 : 0.5).translate(x + (i % 3 - 1) * 0.5, 1.75 + (i % 4) * 0.22, 0.004); geos.push(geo); }
  const m = por(g, juntas(geos), mat); m.userData.semSombra = true;
  return pronta(g, 'vidraca-da-sala');
}

/** O PÓRTICO DO PORTÃO na vidraça: a moldura, o número aceso e as duas portas (a cena abre pelo grupo `folhas`) */
export class PortaoDeEmbarque {
  readonly group = new THREE.Group();
  private readonly folhas: THREE.Group[] = []; private k = 0; alvo = 0;
  static readonly LARGURA = 2.7;
  constructor(numero: string, destino: string) {
    const g = this.group, L = PortaoDeEmbarque.LARGURA;
    for (const s of [-1, 1]) por(g, caixa(0.26, 3.05, 0.6, 0.05, 2), P.aeroMarca, s * (L / 2 - 0.13), 1.52, 0.05);
    por(g, caixa(L, 0.74, 0.62, 0.06, 2), P.aeroMarca, 0, 2.72, 0.05);
    tela(g, texturaDePlaca(`aero-portao:${numero}:${destino}`, 640, 176, (c, w, h) => { c.fillStyle = tom(P.aeroPreto); c.fillRect(0, 0, w, h); c.fillStyle = tom(P.aeroPlaca); c.beginPath(); c.roundRect(12, 12, 152, 152, 18); c.fill(); if (numero === '♥') pictograma(c, 'coracao', 32, 30, 112, tom(P.aeroCoral), tom(P.aeroPlaca)); else { c.fillStyle = tom(P.aeroPlacaTinta); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(108, 900); c.fillText(numero, 88, 96); } c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; escrever(c, destino, 186, 66, 54, w - 200, 900); c.fillStyle = '#8ef0a8'; escrever(c, 'embarque aberto', 188, 126, 36, w - 210, 800); }), 2.3, 0.63, 0, 2.72, 0.366);
    por(g, new THREE.BoxGeometry(L - 0.5, 0.05, 0.4), toon(0xfff3d6, { glow: 0.9 }), 0, 2.33, 0.05); por(g, new THREE.BoxGeometry(L - 0.5, 0.02, 0.7), P.aeroAluminio, 0, 0.01, 0.05);
    por(g, new THREE.PlaneGeometry(L - 0.5, 2.35), P.aeroGrafite, 0, 1.17, -0.27);
    pronta(g, 'portao-de-embarque');
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.name = s < 0 ? 'porta-e' : 'porta-d'; const w = (L - 0.52) / 2; f.position.set(s * w, 0, 0.02); por(f, caixa(w - 0.01, 2.28, 0.07, 0.02, 1), P.aeroAco, -s * w / 2, 1.15, 0); por(f, new THREE.PlaneGeometry(w * 0.5, 1.2), P.aeroTela, -s * w / 2, 1.45, 0.037); por(f, caixa(0.05, 0.5, 0.06, 0.02), P.inox, -s * (w - 0.12), 1.05, 0.06); g.add(f); this.folhas.push(f); }
  }
  update(dt: number): void { this.k += (this.alvo - this.k) * Math.min(1, dt * 4); this.folhas[0].rotation.y = this.k * 1.5; this.folhas[1].rotation.y = -this.k * 1.5; }
}

/** O BALCÃO DO PORTÃO: a frente curva de madeira, o leitor de cartão e a tela de trás */
export function balcaoDoPortao(numero: string, destino: string, estado: string): THREE.Group {
  const g = new THREE.Group();
  const forma = new THREE.Shape(); forma.absellipse(0, 0, 1.05, 0.5, 0, Math.PI, false); forma.lineTo(-1.05, -0.25); forma.lineTo(1.05, -0.25); forma.closePath();
  const corpo = extrudar(forma, 1.0, 0, 24).rotateX(-Math.PI / 2); corpo.scale(1, 1, -1); const idx = corpo.toNonIndexed(); const p = idx.attributes.position; for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, a[0], a[1], a[2]); } idx.computeVertexNormals();
  g.add(comTextura(idx, veioDeMadeira(), P.aeroRipado));
  const tampo = extrudar(new THREE.Shape(forma.getPoints(24)), 0.05, 0, 24).rotateX(-Math.PI / 2).scale(1.07, 1, -1.09); const t2 = tampo.toNonIndexed(), q = t2.attributes.position; for (let i = 0; i < q.count; i += 3) { const a = [q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)]; q.setXYZ(i + 1, q.getX(i + 2), q.getY(i + 2), q.getZ(i + 2)); q.setXYZ(i + 2, a[0], a[1], a[2]); } t2.computeVertexNormals(); const tm = comTextura(t2, granito(), P.aeroGranito); tm.position.y = 1.0; g.add(tm);
  por(g, caixa(0.42, 0.26, 0.03, 0.015), P.aeroPreto, -0.3, 1.22, -0.05).rotation.x = 0.1; haste(g, P.aeroGrafite, 0.02, 0.1, -0.3, 1.05, -0.05, 8);
  por(g, caixa(0.18, 0.12, 0.2, 0.03), P.aeroGrafite, 0.5, 1.1, 0.12); por(g, new THREE.BoxGeometry(0.12, 0.012, 0.12), toon(0x7be8b4, { glow: 0.7 }), 0.5, 1.166, 0.12);
  por(g, caixa(0.16, 0.05, 0.12, 0.02), P.aeroPreto, 0.12, 1.07, 0.18); por(g, tubo([[0.05, 1.1, 0.18], [0.12, 1.14, 0.18], [0.19, 1.1, 0.18]], 0.018, 10, 7), P.aeroPreto);
  for (const s of [-1, 1]) haste(g, P.aeroGrafite, 0.035, 2.4, s * 0.78, 0, -0.5, 10);
  por(g, caixa(1.86, 0.78, 0.1, 0.03), P.aeroPreto, 0, 2.2, -0.45);
  tela(g, texturaDePlaca(`aero-tela-portao:${numero}:${destino}:${estado}`, 640, 250, (c, w, h) => { c.fillStyle = tom(P.aeroTela); c.fillRect(0, 0, w, h); logoBebitoAir(c, 20, 16, 40, '#ffffff', tom(P.aeroCoral)); c.fillStyle = tom(P.aeroPlaca); c.beginPath(); c.roundRect(w - 140, 14, 124, 108, 14); c.fill(); if (numero === '♥') pictograma(c, 'coracao', w - 118, 26, 82, tom(P.aeroCoral), tom(P.aeroPlaca)); else { c.fillStyle = tom(P.aeroPlacaTinta); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(78, 900); c.fillText(numero, w - 78, 73); } c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'middle'; escrever(c, destino, 22, 124, 60, w - 180, 900); c.fillStyle = tom(P.aeroTelaClara); escrever(c, estado, 24, 196, 38, w - 50, 700); }), 1.76, 0.69, 0, 2.2, -0.396);
  return pronta(g, 'balcao-do-portao');
}

/** A ESTEIRA DE ANDAR: duas pistas de borracha que rolam, as balaustradas de vidro e o corrimão que dá a volta (corre em X) */
export const ESTEIRA_DE_ANDAR = { pista: 1.15 } as const;
export class EsteiraDeAndar {
  readonly group = new THREE.Group(); private readonly lonas: THREE.Texture[] = [];
  constructor(comprimento: number) {
    const g = this.group, L = comprimento, l = ESTEIRA_DE_ANDAR.pista; const inox = inoxEscovado();
    for (const s of [-1, 1]) for (const k of [-1, 1]) { const x = s * (L / 2 + 0.35); const c = comTextura(new THREE.BoxGeometry(0.7, 0.012, l), inox, P.inox); c.position.set(x, 0.006, k * (l / 2 + 0.12)); g.add(c); por(g, new THREE.BoxGeometry(0.07, 0.014, l), P.aeroPlaca, s * (L / 2 + 0.02), 0.007, k * (l / 2 + 0.12)); }
    for (const z of [-(l + 0.24), 0, l + 0.24]) {
      const b = comTextura(caixa(L + 0.7, 0.2, 0.2, 0.05), inox, P.inox); b.position.set(0, 0.1, z); g.add(b);
      const v = por(g, new THREE.PlaneGeometry(L + 0.3, 0.62), vidro(P.aeroVidro, 0.2), 0, 0.5, z); v.userData.semSombra = true;
      const c: Array<[number, number, number]> = [[-L / 2 + 0.2, 0.2, z], [-L / 2 - 0.35, 0.28, z], [-L / 2 - 0.5, 0.52, z], [-L / 2 - 0.35, 0.8, z], [-L / 2 + 0.2, 0.86, z], [0, 0.86, z], [L / 2 - 0.2, 0.86, z], [L / 2 + 0.35, 0.8, z], [L / 2 + 0.5, 0.52, z], [L / 2 + 0.35, 0.28, z], [L / 2 - 0.2, 0.2, z]];
      por(g, tubo(c, 0.045, 90, 9), P.aeroPreto); por(g, new THREE.BoxGeometry(L + 0.3, 0.02, 0.05), toon(P.aeroMarcaClara, { glow: 0.7 }), 0, 0.205, z);
    }
    pronta(g, 'esteira-de-andar');
    for (const k of [-1, 1]) {
      const t = borrachaDaEsteira(0.5).clone(); t.needsUpdate = true; t.repeat.set(1, 1); this.lonas.push(t);
      const f = por(g, new THREE.PlaneGeometry(L, l).rotateX(-Math.PI / 2), toon(P.aeroGrafite, { mapa: t }), 0, 0.012, k * (l / 2 + 0.12)); f.name = k < 0 ? 'ida' : 'volta'; const uv = f.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v * l / 0.5, u * L / 0.5); }
    }
  }
  update(dt: number): void { this.lonas[0].offset.y = (this.lonas[0].offset.y + dt * 1.1) % 1; this.lonas[1].offset.y = (this.lonas[1].offset.y - dt * 1.1) % 1; }
}

/** O PIANO de armário "toque-me", pintado de céu com nuvens, e o banquinho */
export function pianoDoAeroporto(): THREE.Group {
  const g = new THREE.Group();
  const ceu = texturaDePlaca('aero-piano', 512, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fb3de'); gr.addColorStop(1, '#bfe6f5'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const r = sorteio(61); for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * h, t = 24 + r() * 26; c.fillStyle = '#ffffff'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(x + k * t * 0.62, y + Math.abs(k) * 5, t * (0.72 - Math.abs(k) * 0.16), 0, 7); c.fill(); } } });
  const face = (l: number, a: number, p: number, x: number, y: number, z: number): void => { const m = comTextura(caixa(l, a, p, 0.03), ceu, 0xffffff); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.5, uv.getY(i) / 1.5); m.position.set(x, y, z); g.add(m); };
  face(1.62, 1.28, 0.36, 0, 0.66, -0.16); face(1.7, 0.06, 0.44, 0, 1.33, -0.15); face(1.62, 0.12, 0.4, 0, 0.7, 0.2); for (const s of [-1, 1]) { face(0.1, 0.72, 0.1, s * 0.76, 0.36, 0.34); face(0.08, 0.3, 0.42, s * 0.78, 0.82, 0.18); }
  const br = new Lote(caixa(0.0285, 0.03, 0.2, 0.004, 1), toon(0xffffff)), pr = new Lote(caixa(0.017, 0.03, 0.12, 0.004, 1), toon(P.aeroPreto)); const n = 49;
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.0302; br.por(null, new THREE.Vector3(x, 0.785, 0.27), nada, 1); if (![2, 6].includes(i % 7)) pr.por(null, new THREE.Vector3(x + 0.0151, 0.806, 0.23), nada, 1); } br.montar(g); pr.montar(g);
  por(g, caixa(0.7, 0.03, 0.05, 0.01, 1), P.aeroRipadoEscuro, 0, 0.95, 0.1); const part = por(g, caixa(0.34, 0.25, 0.006, 0.004, 1), 0xfffdf4, 0, 1.08, 0.065); part.rotation.x = -0.16;
  for (let l = 0; l < 4; l++) por(g, new THREE.BoxGeometry(0.28, 0.004, 0.002), P.aeroGrafite, 0, 1.0 + l * 0.05, 0.079 - l * 0.008).rotation.x = -0.16; for (let i = 0; i < 9; i++) por(g, new THREE.SphereGeometry(0.008, 6, 5), P.aeroPreto, -0.12 + i * 0.03, 1.0 + ((i * 5) % 4) * 0.05 + 0.008, 0.084 - ((i * 5) % 4) * 0.008);
  for (const s of [-1, 0, 1]) por(g, caixa(0.05, 0.016, 0.13, 0.007, 1), P.boutiqueOuro, s * 0.12, 0.09, 0.08);
  impressa(g, texturaDePlaca('aero-toque-me', 384, 96, (c, w, h) => { c.fillStyle = tom(P.aeroCoral); c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, 'toque-me, vai', w / 2, h / 2 + 3, 58, w - 30, 900); }), 0.52, 0.13, -0.47, 1.17, 0.0245);
  const b = new THREE.Group(); b.position.z = 0.95; g.add(b); for (const sx of [-1, 1]) for (const sz of [-1, 1]) haste(b, P.aeroRipadoEscuro, 0.025, 0.44, sx * 0.42, 0, sz * 0.13, 8); const a = comTextura(caixa(1.02, 0.09, 0.36, 0.04, 3), tramaDeTecido(), P.aeroCoral); a.position.y = 0.47; b.add(a);
  return pronta(g, 'piano-toque-me');
}

/** A POLTRONA DE MASSAGEM: gorda, de courino liso, os gomos do encosto com o vivo da costura, os rolinhos e o controle; assento em 0,5 */
export function poltronaDeMassagem(cor: number = P.aeroCourino): THREE.Group {
  const g = new THREE.Group(); const vivo = new THREE.Color(cor).multiplyScalar(1.45).getHex(), base = new THREE.Color(cor).multiplyScalar(0.62).getHex();
  const m = (geo: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, c = cor): void => { por(g, geo, c, x, y, z).rotation.x = rx; };
  const fio = (l: number, a: number, x: number, y: number, z: number, rx: number): void => { const r = Math.min(l, a) * 0.38, s = new THREE.Shape(); s.moveTo(-l / 2 + r, -a / 2); s.lineTo(l / 2 - r, -a / 2); s.absarc(l / 2 - r, -a / 2 + r, r, -Math.PI / 2, 0, false); s.lineTo(l / 2, a / 2 - r); s.absarc(l / 2 - r, a / 2 - r, r, 0, Math.PI / 2, false); s.lineTo(-l / 2 + r, a / 2); s.absarc(-l / 2 + r, a / 2 - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-l / 2, -a / 2 + r); s.absarc(-l / 2 + r, -a / 2 + r, r, Math.PI, Math.PI * 1.5, false); const pts = s.getPoints(5).map((q) => new THREE.Vector3(q.x, q.y, 0)); pts.pop(); por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), 40, 0.008, 5, true), vivo, x, y, z).rotation.x = rx; };
  m(caixa(0.94, 0.14, 0.92, 0.05, 2), 0, 0.08, 0.02, 0, base); m(caixa(0.98, 0.26, 0.95, 0.09, 4), 0, 0.26, 0.02); m(caixa(0.6, 0.18, 0.76, 0.08, 4), 0, 0.42, 0.08); fio(0.5, 0.62, 0, 0.512, 0.08, -Math.PI / 2);
  for (const s of [-1, 1]) { m(caixa(0.22, 0.52, 0.98, 0.1, 5), s * 0.4, 0.45, 0.03); m(caixa(0.14, 0.03, 0.7, 0.014, 2), s * 0.4, 0.71, 0.03, 0, vivo); }
  for (const [y, z, r] of [[0.58, -0.3, -0.12], [0.8, -0.335, -0.16], [1.02, -0.375, -0.18]] as const) { m(caixa(0.62, 0.25, 0.24, 0.1, 5), 0, y, z, r); fio(0.5, 0.15, 0, y + 0.018, z + 0.122, r); }
  m(caixa(0.66, 0.86, 0.12, 0.06, 3), 0, 0.8, -0.44, -0.16, base); m(caixa(0.5, 0.2, 0.2, 0.09, 5), 0, 1.24, -0.4, -0.1); m(caixa(0.58, 0.36, 0.2, 0.08, 4), 0, 0.26, 0.55, 0.2); fio(0.46, 0.24, 0, 0.275, 0.654, 0.2);
  for (const s of [-1, 1]) { por(g, new THREE.BoxGeometry(0.02, 0.03, 0.7), toon(P.aeroMarcaClara, { glow: 0.7 }), s * 0.512, 0.36, 0.05); }
  por(g, caixa(0.12, 0.03, 0.18, 0.012, 1), P.aeroPreto, 0.4, 0.735, 0.26); for (let i = 0; i < 4; i++) por(g, new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8), [P.aeroCoral, P.aeroPlaca, 0x59c26b, P.aeroMarcaClara][i], 0.375 + (i % 2) * 0.05, 0.754, 0.22 + Math.floor(i / 2) * 0.05);
  return pronta(g, 'poltrona-de-massagem');
}

/** O CANTINHO DE BRINCAR: o aviãozinho gordo de madeira e o escorregador que sai da porta, em cima do tapete de nuvem */
export function aviaozinhoDeBrincar(): THREE.Group {
  const g = new THREE.Group();
  const nuvem = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a0 = i * Math.PI / 5, x = Math.cos(a0) * 2.5, z = Math.sin(a0) * 1.75; if (!i) nuvem.moveTo(x, z); const a1 = (i + 1) * Math.PI / 5, x1 = Math.cos(a1) * 2.5, z1 = Math.sin(a1) * 1.75, am = (a0 + a1) / 2; nuvem.quadraticCurveTo(Math.cos(am) * 3.25, Math.sin(am) * 2.4, x1, z1); }
  const tap = new THREE.ExtrudeGeometry(nuvem, { depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 8 }).rotateX(-Math.PI / 2); g.add(comTextura(tap, tramaDeTecido(), 0xbfe3f2));
  const corpo = por(g, new THREE.CapsuleGeometry(0.62, 1.3, 8, 26).rotateZ(Math.PI / 2), P.aeroCoral, 0, 1.0, 0); void corpo; por(g, new THREE.CylinderGeometry(0.63, 0.63, 0.3, 28, 1, true).rotateZ(Math.PI / 2), P.aeroSeda, 0.1, 1.0, 0);
  por(g, new THREE.SphereGeometry(0.42, 20, 12, 0, 7, 0, Math.PI / 2), P.aeroVidro, 0.62, 1.42, 0).scale.set(1.1, 0.8, 0.9); por(g, new THREE.SphereGeometry(0.17, 14, 10), P.aeroPlaca, 1.3, 1.0, 0);
  for (let i = 0; i < 3; i++) { const p = por(g, caixa(0.05, 0.62, 0.15, 0.03, 2), P.aeroRipado, 1.36, 1.0, 0); p.geometry.translate(0, 0.32, 0); p.rotation.x = i * Math.PI * 2 / 3 + 0.4; }
  const as = comTextura(caixa(0.75, 0.1, 3.1, 0.05, 2), veioDeMadeira(), P.aeroRipado); as.position.set(0.1, 0.78, 0); g.add(as); por(g, caixa(0.42, 0.08, 1.2, 0.04), P.aeroRipado, -1.1, 1.1, 0); por(g, caixa(0.5, 0.72, 0.1, 0.05, 2), P.aeroMarca, -1.12, 1.5, 0);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { por(g, new THREE.CylinderGeometry(0.115, 0.115, 0.03, 18).rotateX(Math.PI / 2), P.aeroAco, -0.62 + i * 0.36, 1.14, s * 0.605); por(g, new THREE.CylinderGeometry(0.085, 0.085, 0.034, 18).rotateX(Math.PI / 2), P.aeroTela, -0.62 + i * 0.36, 1.14, s * 0.607); } }
  // a carinha, para a frente do tapete
  for (const s of [-1, 1]) { const o = por(g, new THREE.SphereGeometry(0.055, 10, 8), P.aeroPreto, 1.12, 1.18, s * 0.24); o.scale.set(0.6, 1.2, 1); } por(g, tubo([[1.24, 0.92, -0.12], [1.27, 0.86, 0], [1.24, 0.92, 0.12]], 0.018, 10, 6), P.aeroPreto);
  // o escorregador, do lado da câmera, e a escadinha do outro
  const f = new THREE.PlaneGeometry(0.56, 1, 4, 14), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i), k = 0.5 - q.getY(i); q.setXYZ(i, u - 0.32, 0.86 * Math.pow(1 - k, 1.6) + 0.07 + Math.pow(Math.abs(u) / 0.28, 4) * 0.1, 0.62 + k * 1.25); } f.computeVertexNormals(); por(g, f, toon(P.aeroPlaca, { doubleSide: true })); for (const s of [-1, 1]) por(g, tubo([[-0.32 + s * 0.28, 0.99, 0.62], [-0.32 + s * 0.28, 0.6, 1.0], [-0.32 + s * 0.28, 0.24, 1.5], [-0.32 + s * 0.28, 0.17, 1.88]], 0.025, 16, 7), P.aeroCoral);
  for (let i = 0; i < 3; i++) por(g, caixa(0.5, 0.07, 0.2, 0.02), P.aeroRipado, -0.32, 0.22 + i * 0.24, -0.98 + i * 0.13); for (const s of [-1, 1]) { const m = haste(g, P.aeroRipadoEscuro, 0.025, 1.0, -0.32 + s * 0.27, 0.03, -1.02, 8); m.rotation.x = 0.45; }
  for (const [x, z, c] of [[1.75, 1.0, P.aeroMarcaClara], [2.0, 0.72, P.aeroPlaca], [1.62, 0.66, P.aeroCoral], [1.8, 0.82, 0x6fb98f]] as const) por(g, caixa(0.24, 0.24, 0.24, 0.04, 2), c, x, c === 0x6fb98f ? 0.41 : 0.17, z).rotation.y = x * 3;
  return pronta(g, 'aviaozinho-de-brincar');
}

/** O BINÓCULO de mirante: a coluna, o garfo e a cabeça prateada com as duas lentes (olha para `−Z`, a vidraça) */
export function binoculoDeMirante(): THREE.Group {
  const g = new THREE.Group(); por(g, torneado([[0, 0], [0.24, 0], [0.24, 0.04], [0.1, 0.1], [0.055, 0.2], [0.055, 1.0], [0.1, 1.05], [0, 1.08]], 22), P.aeroMarca);
  const c = new THREE.Group(); c.position.y = 1.32; c.rotation.x = 0.08; g.add(c); por(c, tubo([[-0.24, 0, 0], [-0.24, -0.2, 0], [0, -0.27, 0], [0.24, -0.2, 0], [0.24, 0, 0]], 0.025, 24, 8), P.aeroGrafite);
  const inox = inoxEscovado(); const m = comTextura(caixa(0.4, 0.26, 0.34, 0.1, 4), inox, P.inox); c.add(m); for (const s of [-1, 1]) { rolo(c, P.inox, 0.075, 0.3, 'z', s * 0.095, 0.0, -0.26, 18); rolo(c, P.aeroTela, 0.06, 0.302, 'z', s * 0.095, 0.0, -0.262, 18); rolo(c, P.aeroPreto, 0.045, 0.14, 'z', s * 0.075, 0.02, 0.22, 14); }
  por(c, caixa(0.1, 0.05, 0.02, 0.008, 1), P.aeroPlaca, 0, -0.07, 0.175); return pronta(g, 'binoculo-de-mirante');
}

/** O DUTY FREE: o pórtico aceso, as ilhas de perfume, os chocolates em pirâmide e os bichos de pelúcia de avião; 6,4 de largura */
export const DUTY_FREE = { largura: 6.4 } as const;
export function dutyFree(): THREE.Group {
  const g = new THREE.Group(); const L = DUTY_FREE.largura; const inox = inoxEscovado(); void inox;
  por(g, caixa(L, 0.7, 0.4, 0.06, 2), P.aeroPreto, 0, 3.0, 0.2); tela(g, texturaDePlaca('aero-duty-free', 1024, 140, (c, w, h) => { c.fillStyle = tom(P.aeroPreto); c.fillRect(0, 0, w, h); c.fillStyle = tom(P.boutiqueOuro); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(84, 900); c.fillText('duty free', w * 0.4, h / 2 + 3); c.font = letra(40, 600); c.fillText('só cheirando', w * 0.78, h / 2 + 8); }), 4.0, 0.55, 0, 3.0, 0.404);
  por(g, new THREE.BoxGeometry(L, 2.64, 0.04), P.aeroSeda, 0, 1.32, 0.03); por(g, new THREE.BoxGeometry(L - 0.1, 0.04, 0.06), toon(0xfff3d6, { glow: 0.9 }), 0, 2.62, 0.3);
  for (let l = 0; l < 4; l++) { por(g, caixa(L - 0.2, 0.05, 0.38, 0.012, 1), P.aeroAco, 0, 0.5 + l * 0.55, 0.24); por(g, new THREE.BoxGeometry(L - 0.3, 0.02, 0.02), toon(0xfff3d6, { glow: 0.8 }), 0, 0.47 + l * 0.55, 0.42); }
  por(g, caixa(L - 0.2, 0.44, 0.4, 0.03), P.aeroRipadoEscuro, 0, 0.24, 0.24);
  const frasco = new Lote(caixa(0.13, 0.17, 0.07, 0.02, 1).translate(0, 0.085, 0), toon(0xffffff)), tampa = new Lote(new THREE.CylinderGeometry(0.026, 0.026, 0.06, 10).translate(0, 0.2, 0), toon(P.boutiqueOuro)), caixinha = new Lote(caixa(0.2, 0.26, 0.09, 0.01, 1).translate(0, 0.13, 0), toon(0xffffff)), garrafa = new Lote(torneado([[0, 0], [0.05, 0], [0.055, 0.03], [0.055, 0.2], [0.02, 0.27], [0.02, 0.34], [0, 0.34]], 12), toon(0xffffff));
  const cp = [0xf4b8c4, 0xbfe3f2, 0xffe0a3, 0xd9c6ee, 0xc4e8cf], cc = [P.aeroMarca, P.aeroCoral, 0x5a3222, 0xe7c25a, 0x8a6fb0], cg = [0x6b2f3a, 0x3f6a4a, 0xd9a24a, 0xe9dfc4];
  for (let l = 0; l < 4; l++) for (let i = 0; i < 26; i++) { const x = -L / 2 + 0.28 + i * 0.234, y = 0.525 + l * 0.55, zona = Math.floor(i / 9); if (i % 9 === 8) continue; const p = new THREE.Vector3(x, y, 0.27 + (i % 2) * 0.04); if (zona === 0) { frasco.por(null, p, nada, 1, cp[(i + l) % 5]); tampa.por(null, p, nada, 1); } else if (zona === 1) caixinha.por(null, p, nada, 1, cc[(Math.floor(i / 2) + l) % 5]); else garrafa.por(null, p, nada, 1.05, cg[(Math.floor(i / 2) + l) % 4]); }
  // a ilha da frente: a pirâmide de chocolate comprido e os frascos de provar
  const ilha = comTextura(caixa(1.7, 0.8, 0.9, 0.05), granito(), P.aeroGranito); ilha.position.set(-1.3, 0.4, 1.75); g.add(ilha); por(g, caixa(1.76, 0.05, 0.96, 0.02), P.aeroPreto, -1.3, 0.82, 1.75);
  const barra = new THREE.Shape(); barra.moveTo(-0.055, 0); barra.lineTo(0.055, 0); barra.lineTo(0, 0.095); barra.closePath(); const choc = new Lote(extrudar(barra, 0.46, -0.23), toon(0xffffff)); for (let l = 0; l < 4; l++) for (let i = 0; i < 6 - l; i++) choc.por(null, new THREE.Vector3(-1.72 + (i + l / 2) * 0.115, 0.848 + l * 0.096, 1.75), nada, 1, l % 2 ? 0xe9b43a : 0xf0c65a); choc.montar(g);
  for (let i = 0; i < 5; i++) { const p = new THREE.Vector3(-0.98 + (i % 3) * 0.19, 0.848, 1.62 + Math.floor(i / 3) * 0.24); frasco.por(null, p, nada, 1.05, cp[i]); tampa.por(null, p, nada, 1.05); }
  frasco.montar(g); tampa.montar(g); caixinha.montar(g); garrafa.montar(g);
  // o cesto das pelúcias: aviõezinhos de pano com carinha
  const cesto = por(g, new THREE.CylinderGeometry(0.52, 0.42, 0.5, 24, 1, true), toon(P.aeroBambu, { mapa: tramaDeTecido(0.2), doubleSide: true }), 1.35, 0.25, 1.7); void cesto; por(g, new THREE.TorusGeometry(0.52, 0.03, 8, 30).rotateX(Math.PI / 2), P.aeroRipadoEscuro, 1.35, 0.5, 1.7); por(g, new THREE.CylinderGeometry(0.46, 0.46, 0.04, 20), P.aeroRipadoEscuro, 1.35, 0.34, 1.7);
  const pel: Array<readonly [number, number, number, number, number]> = [[-0.2, 0.52, 0.12, 0.4, 0xff9db4], [0.2, 0.54, -0.08, 1.8, 0x8fd0e8], [0.0, 0.72, 0.05, 2.9, 0xffd98a], [-0.12, 0.53, -0.25, 4.4, 0xb9e2c0]];
  for (const [x, y, z, a, cor] of pel) { const b = new THREE.Group(); b.position.set(1.35 + x, y, 1.7 + z); b.rotation.set(-0.25, a, 0.15); g.add(b); por(b, new THREE.CapsuleGeometry(0.1, 0.2, 6, 14).rotateX(Math.PI / 2), cor); por(b, new THREE.CapsuleGeometry(0.05, 0.4, 5, 10).rotateZ(Math.PI / 2), cor, 0, -0.02, 0); por(b, new THREE.CapsuleGeometry(0.03, 0.14, 4, 8), cor, 0, 0.1, -0.18); for (const s of [-1, 1]) por(b, new THREE.SphereGeometry(0.017, 7, 6), P.aeroPreto, s * 0.045, 0.045, 0.175); }
  return pronta(g, 'duty-free');
}

/** AS LETRAS GIGANTES de tirar foto: PARTIU, cada uma de uma cor, com 1,15 de altura e as luzinhas em volta */
export function letrasGigantes(): THREE.Group {
  const g = new THREE.Group(); const T = 0.26, H = 1.15;
  const r = (s: THREE.Shape | THREE.Path, x0: number, y0: number, x1: number, y1: number): void => { s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); };
  const L: Record<string, () => { formas: THREE.Shape[]; w: number }> = {
    P: () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(T, 0); s.lineTo(T, 0.42); s.lineTo(0.42, 0.42); s.absarc(0.42, 0.785, 0.365, -Math.PI / 2, Math.PI / 2, false); s.lineTo(0, H); s.closePath(); const f = new THREE.Path(); f.moveTo(T, 0.65); f.lineTo(0.42, 0.65); f.absarc(0.42, 0.785, 0.135, -Math.PI / 2, Math.PI / 2, false); f.lineTo(T, 0.92); f.closePath(); s.holes.push(f); return { formas: [s], w: 0.79 }; },
    A: () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.27, 0); s.lineTo(0.34, 0.24); s.lineTo(0.62, 0.24); s.lineTo(0.69, 0); s.lineTo(0.96, 0); s.lineTo(0.62, H); s.lineTo(0.34, H); s.closePath(); const f = new THREE.Path(); f.moveTo(0.4, 0.45); f.lineTo(0.56, 0.45); f.lineTo(0.48, 0.78); f.closePath(); s.holes.push(f); return { formas: [s], w: 0.96 }; },
    R: () => { const b = L.P(); const p = new THREE.Shape(); p.moveTo(0.34, 0.46); p.lineTo(0.56, 0.0); p.lineTo(0.86, 0.0); p.lineTo(0.6, 0.5); p.closePath(); return { formas: [...b.formas, p], w: 0.86 }; },
    T: () => { const s = new THREE.Shape(); s.moveTo(0.28, 0); s.lineTo(0.54, 0); s.lineTo(0.54, H - T); s.lineTo(0.82, H - T); s.lineTo(0.82, H); s.lineTo(0, H); s.lineTo(0, H - T); s.lineTo(0.28, H - T); s.closePath(); return { formas: [s], w: 0.82 }; },
    I: () => { const s = new THREE.Shape(); r(s, 0, 0, T, H); return { formas: [s], w: T }; },
    U: () => { const s = new THREE.Shape(); s.moveTo(0, H); s.lineTo(0, 0.42); s.absarc(0.42, 0.42, 0.42, Math.PI, Math.PI * 2, false); s.lineTo(0.84, H); s.lineTo(0.84 - T, H); s.lineTo(0.84 - T, 0.42); s.absarc(0.42, 0.42, 0.42 - T, 0, Math.PI, true); s.lineTo(T, H); s.closePath(); return { formas: [s], w: 0.84 }; },
  };
  let x = 0; const cores = [P.aeroCoral, P.aeroPlaca, P.aeroMarcaClara, 0x6fb98f, 0xff9db4, P.aeroMarca]; const pecas: THREE.Object3D[] = [];
  [...'PARTIU'].forEach((l, i) => { const { formas, w } = L[l](); const q = new THREE.Group(); q.position.x = x; q.rotation.y = 0; for (const f of formas) { const geo = new THREE.ExtrudeGeometry(f, { depth: 0.3, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 16 }); geo.translate(0, 0.03, -0.15 + (f === formas[1] ? 0.004 : 0)); por(q, geo, cores[i]); } g.add(q); pecas.push(q); x += w + 0.16; });
  for (const q of pecas) q.position.x -= (x - 0.16) / 2;
  const base = comTextura(caixa(x + 0.5, 0.12, 0.95, 0.04), granito(), P.aeroGranitoEscuro); base.position.y = -0.0; g.add(base); for (const q of pecas) q.position.y = 0.06;
  const luz: THREE.BufferGeometry[] = []; for (let i = 0; i < 24; i++) luz.push(new THREE.SphereGeometry(0.03, 8, 6).translate(-x / 2 - 0.1 + i * (x + 0.2) / 23, 0.08, 0.42)); por(g, juntas(luz), toon(0xfff0c4, { glow: 0.95 }));
  return pronta(g, 'letras-gigantes');
}

/** A SEGURANÇA: o raio-X com a esteira e as bandejas, e o arco do detector (grupo `luzes` acende quando apita) */
export function raioX(): THREE.Group {
  const g = new THREE.Group(); const inox = inoxEscovado(); const m = (geo: THREE.BufferGeometry, x: number, y: number, z: number): void => { const k = comTextura(geo, inox, P.inox); k.position.set(x, y, z); g.add(k); };
  m(caixa(0.9, 0.12, 4.2, 0.03), 0, 0.72, 0); for (const z of [-1.9, -0.8, 0.8, 1.9]) for (const s of [-1, 1]) m(new THREE.BoxGeometry(0.06, 0.68, 0.06), s * 0.38, 0.34, z);
  const f = por(g, new THREE.PlaneGeometry(0.7, 4.16).rotateX(-Math.PI / 2), toon(P.aeroBorracha, { mapa: borrachaDaEsteira() }), 0, 0.785, 0); const uv = f.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.7, uv.getY(i) * 4.16);
  por(g, caixa(1.15, 1.25, 1.7, 0.08, 3), P.aeroAco, 0, 1.2, 0); por(g, caixa(1.17, 0.12, 1.72, 0.04), P.aeroMarca, 0, 1.62, 0); for (const s of [-1, 1]) { por(g, new THREE.BoxGeometry(0.76, 0.62, 0.02), P.aeroPreto, 0, 1.12, s * 0.846); for (let i = 0; i < 7; i++) por(g, new THREE.BoxGeometry(0.1, 0.6, 0.012), i % 2 ? P.aeroGrafite : P.aeroBorracha, -0.33 + i * 0.11, 1.11, s * (0.86 + (i % 2) * 0.01)); }
  tela(g, texturaDePlaca('aero-raio-x', 512, 320, (c, w, h) => { c.fillStyle = '#eef6ee'; c.fillRect(0, 0, w, h); c.globalAlpha = 0.75; c.fillStyle = '#f2a65a'; c.beginPath(); c.roundRect(70, 60, 370, 210, 34); c.fill(); c.fillStyle = '#e07f3a'; c.fillRect(200, 34, 110, 30); c.fillStyle = '#3f7fb5'; c.beginPath(); c.arc(150, 150, 34, 0, 7); c.fill(); c.fillRect(143, 180, 14, 60); c.fillStyle = '#5aa86a'; c.beginPath(); c.ellipse(270, 200, 60, 34, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(214, 200); c.lineTo(180, 176); c.lineTo(180, 224); c.fill(); c.fillStyle = '#3f7fb5'; c.beginPath(); c.roundRect(330, 100, 70, 110, 10); c.fill(); pictograma(c, 'coracao', 236, 78, 70, '#d6303c', '#f2a65a'); c.globalAlpha = 1; c.fillStyle = '#24303a'; c.font = letra(26, 800); c.fillText('1 coração · liberado', 20, 306); }), 0.62, 0.39, 0.2, 2.18, 0.42); por(g, caixa(0.7, 0.48, 0.06, 0.02), P.aeroPreto, 0.2, 2.18, 0.38); haste(g, P.aeroGrafite, 0.03, 0.2, 0.2, 1.8, 0.36, 8);
  for (const [z, c] of [[1.45, P.aeroGrafite], [-1.45, P.aeroGrafite]] as const) { por(g, caixa(0.56, 0.03, 0.42, 0.012, 1), c, 0, 0.805, z); for (const [w, d, x, dz] of [[0.56, 0.02, 0, 0.2], [0.56, 0.02, 0, -0.2], [0.02, 0.42, 0.27, 0], [0.02, 0.42, -0.27, 0]] as const) por(g, new THREE.BoxGeometry(w, 0.1, d), c, x, 0.86, z + dz); }
  por(g, caixa(0.2, 0.07, 0.1, 0.03), P.aeroMarcaClara, -0.1, 0.86, 1.4); rolo(g, P.aeroRipadoEscuro, 0.055, 0.03, 'x', 0.14, 0.88, 1.5, 14); por(g, caixa(0.1, 0.02, 0.17, 0.01, 1), P.aeroPreto, 0.02, 0.83, -1.45);
  return pronta(g, 'raio-x');
}
export class ArcoDetector {
  readonly group = new THREE.Group(); private readonly verde: THREE.Mesh; private readonly vermelha: THREE.Mesh;
  constructor() { const g = this.group; for (const s of [-1, 1]) { por(g, caixa(0.16, 2.2, 0.55, 0.05, 2), P.aeroAco, s * 0.58, 1.1, 0); por(g, new THREE.BoxGeometry(0.02, 1.9, 0.08), P.aeroMarcaClara, s * 0.58 - s * 0.085, 1.1, 0); } por(g, caixa(1.32, 0.3, 0.55, 0.06, 2), P.aeroAco, 0, 2.3, 0); por(g, new THREE.BoxGeometry(1.0, 0.012, 0.6), P.aeroGrafite, 0, 0.006, 0); pronta(g, 'arco-detector'); const geo = caixa(0.8, 0.1, 0.59, 0.012, 1); this.verde = por(g, geo, toon(0x59e08a, { glow: 0.9 }), 0, 2.3, 0); this.vermelha = por(g, geo, toon(0xff5a4f, { glow: 1 }), 0, 2.3, 0); this.verde.name = 'verde'; this.vermelha.name = 'vermelha'; this.vermelha.visible = false; }
  apitar(sim: boolean): void { this.verde.visible = !sim; this.vermelha.visible = sim; }
}

function faixaDoTotem(): THREE.CanvasTexture { return texturaDePlaca('aero-totem', 1536, 300, (c, w, h) => { c.fillStyle = tom(P.aeroMarca); c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const x = i * w / 3; c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'middle'; escrever(c, 'recarregue-se', x + 100, h * 0.5, 62, w / 3 - 130, 900); pictograma(c, 'coracao', x + 18, h * 0.36, 72, tom(P.aeroCoral), tom(P.aeroMarca)); } }); }
/** O TOTEM DE TOMADA: a árvore de carregadores com o banquinho redondo em volta; assento em 0,46 */
export function totemDeTomadas(): THREE.Group {
  const g = new THREE.Group(); const a = comTextura(torneado([[0.45, 0], [0.98, 0], [1.02, 0.05], [1.02, 0.34], [0.45, 0.34]], 36), veioDeMadeira(), P.aeroRipado); g.add(a); por(g, torneado([[0.45, 0.34], [1.03, 0.34], [1.07, 0.37], [1.08, 0.4], [1.07, 0.435], [1.03, 0.455], [0.96, 0.462], [0.45, 0.46]], 40), P.aeroCoral); for (let i = 0; i < 8; i++) { const an = (i + 0.5) * Math.PI / 4; por(g, new THREE.CapsuleGeometry(0.009, 0.46, 3, 6).rotateX(Math.PI / 2), new THREE.Color(P.aeroCoral).multiplyScalar(0.72).getHex(), Math.sin(an) * 0.76, 0.461, Math.cos(an) * 0.76).rotation.y = an; }
  por(g, torneado([[0.46, 0], [0.46, 0.88], [0.44, 0.94], [0.38, 1.0], [0.35, 1.2], [0.31, 1.9], [0.34, 1.98], [0.42, 2.05], [0.4, 2.1], [0, 2.12]], 36), P.aeroAco); por(g, torneado([[0.352, 1.24], [0.324, 1.68]], 36), toon(0xffffff, { mapa: faixaDoTotem() })); for (const [y, r] of [[1.22, 0.355], [1.7, 0.326]] as const) por(g, new THREE.TorusGeometry(r, 0.014, 6, 36).rotateX(Math.PI / 2), P.aeroCoral, 0, y, 0); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, x = Math.sin(an), z = Math.cos(an); const p = por(g, caixa(0.17, 0.12, 0.03, 0.015, 1), P.aeroGrafite, x * 0.46, 0.74, z * 0.46); p.rotation.y = an; const l = por(g, new THREE.SphereGeometry(0.014, 7, 6), toon(0x7be8b4, { glow: 0.9 }), x * 0.48, 0.83, z * 0.48); void l; for (const d of [-0.035, 0.035]) { const f = por(g, new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8).rotateX(Math.PI / 2), P.aeroPreto, x * 0.478 + z * d, 0.74, z * 0.478 - x * d); f.rotation.y = an; } }
  const raio = new THREE.Shape(); raio.moveTo(0.05, 0.42); raio.lineTo(-0.14, 0.16); raio.lineTo(-0.02, 0.16); raio.lineTo(-0.06, -0.06); raio.lineTo(0.15, 0.24); raio.lineTo(0.02, 0.24); raio.closePath(); por(g, new THREE.ExtrudeGeometry(raio, { depth: 0.08, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }).scale(1.25, 1.25, 1).translate(0, 0, -0.04), P.aeroPlaca, 0, 2.2, 0); 
  for (const [an, cor] of [[0.4, 0xffffff], [2.4, P.aeroCoral], [4.3, P.aeroPlaca]] as const) por(g, tubo([[Math.sin(an) * 0.48, 0.74, Math.cos(an) * 0.48], [Math.sin(an) * 0.62, 0.58, Math.cos(an) * 0.62], [Math.sin(an) * 0.74, 0.48, Math.cos(an) * 0.74], [Math.sin(an + 0.12) * 0.86, 0.475, Math.cos(an + 0.12) * 0.86]], 0.008, 18, 5), cor);
  return pronta(g, 'totem-de-tomadas');
}

/** O CORREDOR POR FORA: a caixa de chapa canelada com janelas, a rotunda e a sanfona que encosta no avião. Sai da vidraça
 *  em `z = 0` para `−Z` por `reto` metros, vira para `−X` e anda `lado` metros. O chão dele é `y = 0`; o pátio, `−chao`. */
export function corredorPorFora(reto: number, lado: number, chao: number): THREE.Group {
  const g = new THREE.Group(); const l = 2.4, a = 2.75; const chapa = novaTextura('aero-chapa-canelada', 0.6, (c, s) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) { const x = i * s / 4; c.fillStyle = 'rgba(70,90,105,0.2)'; c.fillRect(x, 0, s * 0.05, s); c.fillStyle = 'rgba(70,90,105,0.07)'; c.fillRect(x + s * 0.05, 0, s * 0.09, s); } }, 128);
  const trecho = (comp: number, ax: number, az: number, giro: number, nome: boolean): void => {
    const t = new THREE.Group(); t.position.set(ax, 0, az); t.rotation.y = giro; g.add(t);
    const c = comTextura(new THREE.BoxGeometry(l, a, comp), chapa, P.aeroAco); const uv = c.geometry.attributes.uv, n = c.geometry.attributes.normal, q = c.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, Math.abs(n.getX(i)) > 0.5 ? q.getZ(i) : q.getX(i), Math.abs(n.getY(i)) > 0.5 ? q.getZ(i) : q.getY(i)); c.position.y = a / 2 - 0.1; t.add(c);
    por(t, caixa(l + 0.12, 0.14, comp + 0.02, 0.04, 1), P.aeroGrafite, 0, a - 0.06, 0); por(t, caixa(l + 0.08, 0.2, comp + 0.01, 0.04, 1), P.aeroGrafite, 0, -0.12, 0);
    for (const s of [-1, 1]) { const j = Math.floor(comp / 1.5); for (let i = 0; i < j; i++) { por(t, caixa(0.06, 0.86, 1.06, 0.03, 1), P.aeroAluminio, s * (l / 2 + 0.005), 1.55, -comp / 2 + (i + 0.5) * comp / j); por(t, caixa(0.07, 0.72, 0.92, 0.03, 1), P.aeroTelaClara, s * (l / 2 + 0.006), 1.55, -comp / 2 + (i + 0.5) * comp / j); } por(t, new THREE.BoxGeometry(0.03, 0.22, comp - 0.1), P.aeroMarca, s * (l / 2 + 0.01), 0.72, 0); por(t, new THREE.BoxGeometry(0.03, 0.05, comp - 0.1), P.aeroCoral, s * (l / 2 + 0.012), 0.9, 0); }
    if (nome) { const p = por(t, new THREE.PlaneGeometry(2.6, 0.42), toon(0xffffff, { mapa: texturaDePlaca('aero-nome-corredor', 640, 104, (c2, w, h) => { c2.fillStyle = tom(P.aeroMarca); c2.fillRect(0, 0, w, h); logoBebitoAir(c2, 150, 16, 70, '#ffffff', tom(P.aeroCoral)); }) }), l / 2 + 0.04, 2.25, 0); p.rotation.y = Math.PI / 2; }
  };
  trecho(reto - 0.4, 0, -(reto - 0.4) / 2 - 0.2, 0, true); const zr = -reto - 1.0;
  por(g, new THREE.CylinderGeometry(1.75, 1.75, a, 26), P.aeroAluminio, 0, a / 2 - 0.1, zr); por(g, new THREE.CylinderGeometry(1.84, 1.84, 0.16, 26), P.aeroGrafite, 0, a - 0.05, zr); por(g, new THREE.CylinderGeometry(1.8, 1.8, 0.2, 26), P.aeroGrafite, 0, -0.12, zr); por(g, new THREE.CylinderGeometry(1.765, 1.765, 0.7, 26, 1, true), P.aeroTelaClara, 0, 1.55, zr); for (let i = 0; i < 13; i++) { const an = i * Math.PI * 2 / 13; por(g, new THREE.BoxGeometry(0.09, 0.74, 0.09), P.aeroAluminio, Math.sin(an) * 1.76, 1.55, zr + Math.cos(an) * 1.76).rotation.y = an; }
  haste(g, P.aeroGrafite, 0.42, chao - 0.2, 0, -chao, zr, 18, 0.34); por(g, new THREE.CylinderGeometry(0.8, 0.9, 0.25, 22), P.concrete, 0, -chao + 0.12, zr);
  const comp = lado - 1.6; trecho(comp, -1.4 - comp / 2, zr, Math.PI / 2, false);
  // a sanfona de borracha
  for (let i = 0; i < 4; i++) por(g, caixa(0.13, a + (i % 2 ? 0.02 : 0.16), l + (i % 2 ? 0.0 : 0.16), 0.05, 1), i % 2 ? P.aeroGrafite : P.aeroBorracha, -1.4 - comp - 0.05 - i * 0.12, a / 2 - 0.08, zr);
  // a perna com rodas
  const px = -1.4 - comp * 0.7; for (const s of [-1, 1]) { haste(g, P.aeroAluminio, 0.1, chao - 0.6, px, -chao + 0.5, zr + s * 0.8, 10); rolo(g, P.aeroBorracha, 0.42, 0.3, 'z', px, -chao + 0.42, zr + s * 0.8, 20); rolo(g, P.aeroPlaca, 0.2, 0.32, 'z', px, -chao + 0.42, zr + s * 0.8, 12); } por(g, caixa(0.3, 0.3, 2.0, 0.05), P.aeroPlaca, px, -chao + 0.95, zr);
  void placaAmarela;
  return pronta(g, 'corredor-por-fora');
}
