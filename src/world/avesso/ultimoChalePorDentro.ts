import * as THREE from 'three';
import { ARI, RENAN } from '../../characters/cast';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { coracao, Obra, parede, paredeDeTabuas } from '../chales/construcao';
import { tabua, tora, v3 } from '../chales/kit';
import { VidroDeEspelho } from '../espelhoMagico';
import { fundir, juntarCores } from '../fundir';
import { claridadeDaJanela, edredom, haloDeLampada, pocaDeLuz, sombrasDeContato } from '../furniture';
import { quina } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { tramaDeTecido } from '../texturasDeCasa';
import { novaTextura, sorteio } from '../texturasDeChao';

/**
 * ================================================== O ÚLTIMO CHALÉ POR DENTRO (`docs/O-AVESSO.md`, §9)
 *
 * Um cômodo só, arrumado demais. É o único lugar da Villa Koisa com as cores de cá. Nada aqui diz quem morava: a passadeira gasta num
 * caminho só, a mala que ninguém desfez, a cama em que ninguém deitou, a cadeira virada para a janela, um relógio com a hora de outro lugar, o
 * vaso em que cabia um cogumelo. E a chave, no gancho.
 *
 * As medidas que a cena usa moram em `QUARTINHO`.
 */
export const QUARTINHO = {
  meia: 3.05, fundo: 2.75, alto: 2.75, cume: 4.35, mureta: 0.45, porta: { x: 0.35 }, janela: { x: 0.35, y0: 0.98, y1: 2.28, meia: 0.92 }, cama: { x: -1.95, z: -1.5, topo: 0.58 }, cadeira: { x: 1.78, z: -1.3, giro: -2.55 }, mesinha: { x: 2.5, z: -2.15, topo: 0.62 },
  mala: { x: -2.5, z: 0.42 }, relogios: { z: [-0.02, 0.62], y: 1.98 }, espelho: { z: 1.5, alto: 1.62, largo: 0.7 }, chave: { z: 2.28, y: 1.5 }, vaso: { x: 1.02 },
} as const;
const Q = QUARTINHO, X = Q.meia, Z = Q.fundo;
const css = (h: number, l = 0): string => `#${new THREE.Color(h).offsetHSL(0, 0, l).getHexString()}`;

/** a PASSADEIRA: o desenho inteiro nas beiras, e no meio um caminho só, gasto até a trama, da janela até a porta */
function passadeira(): THREE.CanvasTexture {
  return novaTextura('ultimo-chale-passadeira', 1, (c, s) => {
    const rnd = sorteio(77), H = s; c.fillStyle = css(P.chalePortaVermelha, -0.02); c.fillRect(0, 0, s, H); c.fillStyle = css(P.vipLinho); for (const x of [0.06, 0.9]) c.fillRect(s * x, 0, s * 0.035, H); c.fillRect(0, s * 0.022, s, s * 0.012); c.fillRect(0, s * 0.966, s, s * 0.012);
    for (let i = 0; i < 14; i++) for (const x of [0.25, 0.5, 0.75]) { const y = (i + (x === 0.5 ? 0.5 : 0)) / 14 * H + s * 0.035, r = s * 0.1; c.save(); c.translate(s * x, y); c.scale(1, 0.27); c.fillStyle = css(x === 0.5 ? P.chalePortaAmarela : P.chalePortaAzul); c.beginPath(); c.moveTo(0, -r); c.lineTo(r, 0); c.lineTo(0, r); c.lineTo(-r, 0); c.closePath(); c.fill(); c.fillStyle = css(P.vipLinho); c.beginPath(); c.arc(0, 0, r * 0.3, 0, 7); c.fill(); c.restore(); }
    // o gasto: uma faixa torta que apaga o desenho, com a trama aparecendo
    for (let i = 0; i < 1500; i++) { const y = rnd() * H, m = s * (0.5 + Math.sin(y / H * 5) * 0.03), d = (rnd() + rnd() + rnd() - 1.5) * s * 0.24, f = 1 - Math.min(1, Math.abs(d) / (s * 0.25)); c.globalAlpha = 0.34 * f; c.fillStyle = css(P.vipLinho, rnd() * 0.05 - 0.05); c.beginPath(); c.ellipse(m + d, y, s * (0.02 + rnd() * 0.05), s * (0.006 + rnd() * 0.02), 0, 0, 7); c.fill(); }
    c.globalAlpha = 0.14; c.strokeStyle = css(P.chaleTora); c.lineWidth = 2; for (let y = 0; y < H; y += s / 90) { c.beginPath(); c.moveTo(s * 0.3, y); c.lineTo(s * 0.7, y + Math.sin(y) * 2); c.stroke(); } c.globalAlpha = 1;
  }, 1024);
}

/** o que se vê da janela: o lado de CÁ, de dia, com a fogueira e duas pessoas no tronco */
function oNossoLado(): THREE.CanvasTexture {
  return novaTextura('ultimo-chale-vista', 1, (c, s) => {
    const rnd = sorteio(1508), H = s, ceu = c.createLinearGradient(0, 0, 0, H * 0.55); ceu.addColorStop(0, css(P.skyDay)); ceu.addColorStop(1, '#fdf3d8'); c.fillStyle = ceu; c.fillRect(0, 0, s, H);
    // (o pano é quadrado e a janela é deitada: tudo é desenhado esticado na altura)
    c.save(); c.scale(1, 1.42); const h = H / 1.42; c.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y, r] of [[0.2, 0.12, 0.05], [0.26, 0.1, 0.065], [0.33, 0.125, 0.045], [0.74, 0.08, 0.04], [0.8, 0.07, 0.055], [0.86, 0.085, 0.04]]) { c.beginPath(); c.arc(s * x, s * y, s * r, 0, 7); c.fill(); }
    c.fillStyle = '#b9d3dd'; c.beginPath(); c.moveTo(0, h * 0.5); for (const [x, y] of [[0.14, 0.27], [0.27, 0.42], [0.42, 0.2], [0.58, 0.4], [0.76, 0.24], [1, 0.45]]) c.lineTo(s * x, h * y); c.lineTo(s, h); c.lineTo(0, h); c.fill();
    const pinheiro = (x: number, y: number, a: number, cor: string): void => { c.fillStyle = css(P.chaleTora); c.fillRect(x - a * 0.03, y - a * 0.1, a * 0.06, a * 0.12); c.fillStyle = cor; for (let i = 0; i < 4; i++) { const w = a * (0.24 - i * 0.045), b = y - a * (0.08 + i * 0.2); c.beginPath(); c.moveTo(x - w, b); c.quadraticCurveTo(x, b + a * 0.05, x + w, b); c.lineTo(x, b - a * 0.32); c.closePath(); c.fill(); } };
    for (let i = 0; i < 26; i++) pinheiro(s * (i / 25), h * (0.53 + rnd() * 0.03), s * (0.17 + rnd() * 0.07), ['#7fa99a', '#8db4a2', '#739d90'][i % 3]); c.fillStyle = css(P.grass); c.fillRect(0, h * 0.52, s, h); for (let i = 0; i < 12; i++) pinheiro(s * ((i * 0.083 + rnd() * 0.05) % 1), h * (0.57 + rnd() * 0.03), s * (0.2 + rnd() * 0.08), [css(P.leafDark), css(P.leafMid)][i % 2]);
    // dois chalés em A, com a janela acesa, e o rio
    for (const [x, y, a, cor] of [[0.2, 0.67, 0.24, P.chalePortaAzul], [0.82, 0.66, 0.21, P.chalePortaVermelha]] as const) { const q = s * a, px = s * x, py = h * y; c.fillStyle = css(P.chaleTora); c.beginPath(); c.moveTo(px - q * 0.58, py); c.lineTo(px, py - q * 0.98); c.lineTo(px + q * 0.58, py); c.fill(); c.fillStyle = css(P.chaleTabuaClara); c.beginPath(); c.moveTo(px - q * 0.42, py); c.lineTo(px, py - q * 0.76); c.lineTo(px + q * 0.42, py); c.fill(); c.fillStyle = css(cor); c.fillRect(px - q * 0.2, py - q * 0.34, q * 0.17, q * 0.34); c.fillStyle = css(P.chaleVidroAceso); c.fillRect(px + q * 0.03, py - q * 0.31, q * 0.17, q * 0.17); }
    c.fillStyle = '#7fd0d4'; c.beginPath(); c.moveTo(0, h * 0.74); c.bezierCurveTo(s * 0.3, h * 0.69, s * 0.5, h * 0.79, s, h * 0.72); c.lineTo(s, h * 0.79); c.bezierCurveTo(s * 0.6, h * 0.86, s * 0.3, h * 0.76, 0, h * 0.81); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = s * 0.004; for (let i = 0; i < 12; i++) { const x = rnd() * s, y = h * (0.745 + rnd() * 0.045); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.02, y - s * 0.006, x + s * 0.045, y); c.stroke(); }
    c.fillStyle = css(P.grassDark, 0.04); c.beginPath(); c.ellipse(s * 0.5, h * 1.02, s * 0.75, h * 0.17, 0, 0, 7); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = ['#fff6c9', '#f6a7c1', '#ffffff'][i % 3]; c.beginPath(); c.arc(rnd() * s, h * (0.86 + rnd() * 0.12), s * 0.004, 0, 7); c.fill(); }
    // a fogueira e o tronco, com os dois (o cacheado e o de cabelo preto)
    const fx = s * 0.56, fy = h * 0.945; c.fillStyle = 'rgba(255,190,90,0.35)'; c.beginPath(); c.ellipse(fx, fy, s * 0.14, s * 0.05, 0, 0, 7); c.fill(); c.strokeStyle = css(P.chaleTora); c.lineWidth = s * 0.013; c.lineCap = 'round'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(fx - d * s * 0.035, fy + s * 0.01); c.lineTo(fx + d * s * 0.03, fy - s * 0.012); c.stroke(); } for (const [cor, r] of [['#ff8a3c', 1], ['#ffd257', 0.58]] as const) { c.fillStyle = cor; c.beginPath(); c.moveTo(fx - s * 0.024 * r, fy - s * 0.006); c.quadraticCurveTo(fx - s * 0.034 * r, fy - s * 0.05 * r, fx, fy - s * 0.095 * r); c.quadraticCurveTo(fx + s * 0.034 * r, fy - s * 0.05 * r, fx + s * 0.024 * r, fy - s * 0.006); c.fill(); }
    c.fillStyle = css(P.casacaClara); c.beginPath(); c.roundRect(s * 0.3, h * 0.915, s * 0.19, s * 0.034, s * 0.016); c.fill(); for (const [x, cabelo, blusa] of [[0.355, ARI.hair.color, ARI.shirt], [0.435, RENAN.hair.color, P.chaleFerro]] as const) { const px = s * x, py = h * 0.915; c.fillStyle = css(blusa); c.beginPath(); c.roundRect(px - s * 0.022, py - s * 0.055, s * 0.044, s * 0.06, s * 0.014); c.fill(); c.fillStyle = css(cabelo); c.beginPath(); c.arc(px, py - s * 0.083, s * 0.037, 0, 7); c.fill(); const cacho = cabelo === ARI.hair.color; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; c.beginPath(); c.arc(px + Math.cos(a) * s * (cacho ? 0.03 : 0.026), py - s * 0.083 + Math.sin(a) * s * (cacho ? 0.028 : 0.024), s * (cacho ? 0.015 : 0.013), 0, 7); c.fill(); } c.fillStyle = css(ARI.skin); c.beginPath(); c.ellipse(px + s * 0.014, py - s * 0.073, s * 0.021, s * 0.021, 0, 0, 7); c.fill(); c.fillStyle = css(cabelo); for (const [dx, dy] of [[0.0, -0.091], [0.014, -0.094], [0.027, -0.088]] as const) { c.beginPath(); c.arc(px + s * dx, py + s * dy, s * 0.0085, 0, 7); c.fill(); } c.fillStyle = css(P.chaleFerro); for (const dx of [0.012, 0.026]) { c.beginPath(); c.ellipse(px + s * dx, py - s * 0.074, s * 0.0024, s * 0.0034, 0, 0, 7); c.fill(); } c.strokeStyle = css(P.chaleFerro); c.lineWidth = s * 0.0016; c.beginPath(); c.arc(px + s * 0.019, py - s * 0.069, s * 0.005, 0.3, 2.8); c.stroke(); }
    c.restore();
  }, 1024);
}

/** a ETIQUETA da chave, de um lado só: o outro é madeira lisa */
function etiqueta(): THREE.CanvasTexture {
  return novaTextura('ultimo-chale-etiqueta', 1, (c, s) => { c.fillStyle = '#e9c594'; c.fillRect(0, 0, s, s); for (let i = 0; i < 20; i++) { c.strokeStyle = `rgba(150,95,45,${0.1 + (i % 3) * 0.05})`; c.lineWidth = 2; const y = s * (i + 0.5) / 20; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(s * 0.3, y + 6, s * 0.7, y - 6, s, y); c.stroke(); } c.save(); c.translate(s / 2, s * 0.53); c.scale(1, 1.75); c.fillStyle = '#4a2812'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.round(s * 0.36)}px Georgia, "Times New Roman", serif`; c.fillText('IRA', 0, 0); c.restore(); }, 512);
}
/** a CHAVE: de ferro, antiga, com a etiqueta de madeira num barbante. A origem é o olhal (onde ela pendura), e ela cai para `−Y` */
export class ChaveDoChale {
  readonly group = new THREE.Group(); /** a etiqueta: girar no `y` mostra o outro lado */ readonly placa = new THREE.Group();
  constructor() {
    const g = this.group, k = new THREE.Group(), F = P.chaleFerro; g.name = 'chave-do-hospede'; g.add(k); k.position.set(-0.035, 0, 0); por(k, new THREE.TorusGeometry(0.042, 0.0105, 10, 26).scale(1, 1.12, 1), F, 0, -0.045, 0); por(k, coracao(0.02, 0.012).translate(0, 0, -0.006), F, 0, -0.103, 0); por(k, new THREE.CylinderGeometry(0.0095, 0.0095, 0.17, 12), F, 0, -0.19, 0); for (const y of [-0.122, -0.262]) por(k, new THREE.TorusGeometry(0.0125, 0.005, 8, 16).rotateX(Math.PI / 2), P.chaleLatao, 0, y, 0);
    por(k, new THREE.BoxGeometry(0.05, 0.018, 0.012), F, 0.028, -0.232, 0); por(k, new THREE.BoxGeometry(0.038, 0.016, 0.012), F, 0.024, -0.262, 0); k.rotation.z = -0.1;
    const fio = new THREE.CatmullRomCurve3([v3(0, -0.005, 0.004), v3(0.045, -0.06, 0.012), v3(0.066, -0.12, 0.014)]); por(g, new THREE.TubeGeometry(fio, 14, 0.0042, 6), P.vipLinho); fundir(juntarCores(g));
    const p = this.placa, L = 0.19, A = 0.108, f = new THREE.Shape(); p.name = 'etiqueta'; p.position.set(0.066, -0.12, 0.014); f.moveTo(-L / 2, -A); f.lineTo(L / 2, -A); f.lineTo(L / 2, -0.028); f.quadraticCurveTo(L / 2 - 0.02, 0, 0, 0.004); f.quadraticCurveTo(-L / 2 + 0.02, 0, -L / 2, -0.028); f.closePath(); const corpo = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.01, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2 }).translate(0, -0.006, -0.005), toon(P.chaleTabuaClara)); corpo.castShadow = true;
    const nome = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.94, A * 0.72), toon(0xffffff, { mapa: etiqueta(), decal: true })); nome.position.set(0, -0.066, 0.0125); nome.renderOrder = 3; p.add(corpo, nome, new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.003, 6, 14).translate(0, -0.012, 0.009), toon(P.chaleLatao))); g.add(p);
  }
}

/** um relógio de parede que anda: o da hora daqui, e o da hora de outro lugar */
export class RelogioDaParede {
  readonly group = new THREE.Group(); private readonly p: THREE.Group[] = []; private bate = 0;
  constructor(cor: number, private readonly minutos: number) {
    const g = this.group, R = 0.215, fixo = new THREE.Group(); g.add(fixo); por(fixo, torneado([[0.0001, 0], [R, 0], [R + 0.018, 0.02], [R + 0.01, 0.055], [R - 0.022, 0.06], [R - 0.03, 0.035], [0.0001, 0.035]], 36), cor).rotation.x = Math.PI / 2; por(fixo, new THREE.CircleGeometry(R - 0.028, 36), P.papelTimbrado, 0, 0, 0.038);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, m = por(fixo, new THREE.BoxGeometry(i % 3 ? 0.007 : 0.012, i % 3 ? 0.018 : 0.034, 0.004), P.chaleTora, Math.sin(a) * (R - 0.055), Math.cos(a) * (R - 0.055), 0.041); m.rotation.z = -a; } fundir(juntarCores(fixo));
    for (const [l, e, c, z] of [[0.095, 0.016, P.chaleTora, 0.046], [0.145, 0.011, P.chaleTora, 0.05], [0.15, 0.005, P.chalePortaVermelha, 0.054]] as const) { const q = new THREE.Group(); q.name = 'ponteiro'; por(q, new THREE.BoxGeometry(e, l, 0.004), c, 0, l / 2 - 0.018, z); g.add(q); this.p.push(q); } por(g, new THREE.SphereGeometry(0.014, 12, 8), P.chaleLatao, 0, 0, 0.056); this.hora(0);
  }
  /** `s` os segundos desde que se entrou; o ponteiro fino anda de tranquinho */
  hora(s: number): void { const i = Math.floor(s), f = Math.min(1, (s - i) * 7), seg = i + f + Math.sin(f * Math.PI) * 0.35 * (1 - f), m = this.minutos + s / 60; this.p[0].rotation.z = -(m / 720) * Math.PI * 2; this.p[1].rotation.z = -(m / 60) * Math.PI * 2; this.p[2].rotation.z = -(seg / 60) * Math.PI * 2; this.bate = i; }
  get batida(): number { return this.bate; }
}

/** a casca: as duas paredes de tábua, a empena com a janela, as muretas e a porta */
export function cascaDoQuartinho(): THREE.Group {
  const o = new Obra(), g = o.group, tabuas = paredeDeTabuas(P.chaleTabuaClara), J = Q.janela, f = o.quadro(0, 0, -Z, 0), furo = [[J.x - J.meia, J.y0], [J.x + J.meia, J.y0], [J.x + J.meia, J.y1], [J.x - J.meia, J.y1]] as const;
  parede(f, [[-X - 0.1, 0], [X + 0.1, 0], [X + 0.1, Q.alto], [0, Q.cume], [-X - 0.1, Q.alto]], tabuas, [furo], 0.26); const e = o.quadro(-X, 0, 0, Math.PI / 2); parede(e, [[-Z, 0], [Z, 0], [Z, Q.alto], [-Z, Q.alto]], tabuas, [], 0.2);
  const vistaM = toon(0xffffff, { mapa: oNossoLado() }).clone(); vistaM.emissive = new THREE.Color(0xffffff); vistaM.emissiveMap = oNossoLado(); vistaM.emissiveIntensity = 0.62; const l = J.meia * 2, a = J.y1 - J.y0; por(f, new THREE.PlaneGeometry(l + 0.16, a + 0.12), vistaM, J.x, (J.y0 + J.y1) / 2, -0.17).name = 'vista-da-janela';
  // o caixilho verde-escuro, a cruz e o peitoril fundo
  const V = P.chalePortaAzul; for (const s of [-1, 1]) tabua(f, 0.09, a + 0.2, 0.34, V, J.x + s * (J.meia + 0.01), (J.y0 + J.y1) / 2, -0.02); tabua(f, l + 0.2, 0.09, 0.33, V, J.x, J.y1 + 0.03, -0.02); tabua(f, 0.05, a, 0.07, V, J.x, (J.y0 + J.y1) / 2, -0.1); tabua(f, l, 0.05, 0.064, V, J.x, J.y0 + a * 0.6, -0.1); tabua(f, l + 0.34, 0.06, 0.46, P.chaleTabua, J.x, J.y0 - 0.03, 0.1);
  for (const s of [-1, 1]) { const q = new THREE.Group(); q.position.set(J.x + s * (J.meia + 0.16), J.y1 + 0.12, 0.13); f.add(q); for (let i = 0; i < 4; i++) por(q, quina(0.085, a + 0.34, 0.07, 0.03), P.vipLinho, s * (i * 0.072 - 0.06), -(a + 0.34) / 2, (i % 2) * 0.03); por(q, quina(0.33, 0.05, 0.13, 0.02), P.chalePortaVermelha, s * 0.05, -(a + 0.34) * 0.62, 0.02); } tora(f, v3(J.x - J.meia - 0.42, J.y1 + 0.16, 0.14), v3(J.x + J.meia + 0.42, J.y1 + 0.16, 0.14), 0.022, P.chaleLatao, { gomos: 10 });
  const inc = Math.atan2(Q.cume - Q.alto, X); for (const s of [-1, 1]) tabua(f, Math.hypot(X, Q.cume - Q.alto) + 0.12, 0.17, 0.16, P.chaleViga, s * X / 2, (Q.cume + Q.alto) / 2 - 0.02, 0.08, [0, 0, -s * inc]); tabua(f, X * 2 - 0.02, 0.13, 0.13, P.chaleViga, 0, Q.alto - 0.02, 0.06); tabua(e, Z * 2, 0.13, 0.15, P.chaleViga, 0, Q.alto - 0.01, 0.07); for (const [q, c] of [[f, X], [e, Z]] as const) tabua(q, c * 2 - 0.02, 0.13, 0.05, P.chaleTabua, 0, 0.065, 0.03);
  const p = Q.porta.x, mur = (x0: number, x1: number): void => { por(g, new THREE.BoxGeometry(x1 - x0, Q.mureta, 0.2), P.chaleTabua, (x0 + x1) / 2, Q.mureta / 2, Z + 0.09); tabua(g, x1 - x0 + 0.02, 0.07, 0.3, P.chaleTabuaClara, (x0 + x1) / 2, Q.mureta + 0.03, Z + 0.09); }; mur(-X - 0.1, p - 0.72); mur(p + 0.72, X + 0.19); por(g, new THREE.BoxGeometry(0.2, Q.mureta, Z * 2 - 0.04), P.chaleTabua, X + 0.09, Q.mureta / 2, 0); tabua(g, 0.3, 0.07, Z * 2 + 0.08, P.chaleTabuaClara, X + 0.09, Q.mureta + 0.034, -0.02); for (const s of [-1, 1]) tabua(g, 0.13, 0.66, 0.32, V, p + s * 0.72, 0.33, Z + 0.09);
  const d = claridadeDaJanela(1.7, 1.3, 2.5, 0.9, 0.34); d.position.set(J.x, 0.02, -Z + 0.05); g.add(d);
  return fundir(juntarCores(o.fechar('casca-do-quartinho')));
}

export interface MoveisDoQuartinho { group: THREE.Group; vidro: THREE.Mesh; /** a luz do abajur, que fica acesa a noite toda */ brilho: THREE.Sprite }
export function moveisDoQuartinho(): MoveisDoQuartinho {
  const g = new THREE.Group(), tudo = new THREE.Group(), B = Q.cama, pano = toon(P.vipLinho, { mapa: tramaDeTecido() }); g.add(tudo); tudo.userData.peca = 'moveis-do-quartinho';
  // a passadeira (um tico acima do chão, com a grossura dela e a franja nas duas pontas)
  { const c = Z * 2 - 0.75, geo = new THREE.BoxGeometry(0.98, 0.016, c), m = toon(0xffffff, { mapa: passadeira() }), q = new THREE.Mesh(geo, m); q.position.set(Q.porta.x, 0.009, 0.02); q.receiveShadow = true; q.name = 'passadeira'; g.add(q); for (const s of [-1, 1]) for (let i = 0; i < 22; i++) por(tudo, new THREE.CapsuleGeometry(0.008, 0.06, 2, 5).rotateX(Math.PI / 2), P.vipLinho, Q.porta.x - 0.47 + i * 0.0448, 0.01, 0.02 + s * (c / 2 + 0.035)).rotation.y = Math.sin(i * 7) * 0.25; }
  // a cama, feita até demais: o lençol esticado, a dobra reta, o travesseiro sem marca
  const L = 1.18; for (const x of [-1, 1]) for (const [z, a] of [[-1.06, 1.1], [1.06, 0.6]] as const) tora(tudo, v3(B.x + x * (L / 2 + 0.05), 0, B.z + z), v3(B.x + x * (L / 2 + 0.05), a, B.z + z), 0.06, P.chaleTora, { gomos: 12 }); for (const [z, a] of [[-1.06, 0.96], [-1.06, 0.72], [1.06, 0.46]] as const) tora(tudo, v3(B.x - L / 2, a, B.z + z), v3(B.x + L / 2, a, B.z + z), 0.042, P.chaleTora, { gomos: 10, semPontas: true });
  por(tudo, quina(L, 0.2, 2.06, 0.05), P.lencol, B.x, 0.38, B.z); const ed = por(g, edredom({ largura: L, comprimento: 1.46, topo: 0.53, raio: 0.06, cai: 0.26 }), toon(P.chalePortaAzul, { mapa: tramaDeTecido(), doubleSide: true }), B.x, 0, B.z - 0.35); ed.name = 'edredom'; por(tudo, quina(L + 0.05, 0.045, 0.3, 0.02), P.lencol, B.x, 0.545, B.z - 0.33); por(tudo, quina(0.86, 0.16, 0.42, 0.075), P.fronha, B.x, 0.58, B.z - 0.76);
  // a cadeira virada para a janela, com a manta amassada: é ali
  { const C = Q.cadeira, c = new THREE.Group(); c.position.set(C.x, 0, C.z); c.rotation.y = C.giro; tudo.add(c); for (const x of [-1, 1]) { tora(c, v3(x * 0.36, 0, 0.32), v3(x * 0.36, 0.64, 0.3), 0.045, P.chaleTora, { gomos: 10 }); tora(c, v3(x * 0.36, 0, -0.3), v3(x * 0.34, 1.16, -0.42), 0.045, P.chaleTora, { gomos: 10 }); tora(c, v3(x * 0.36, 0.64, 0.36), v3(x * 0.35, 0.66, -0.36), 0.04, P.chaleTora, { gomos: 10 }); } por(c, quina(0.68, 0.17, 0.66, 0.07), pano, 0, 0.42, 0.0); por(c, quina(0.64, 0.66, 0.16, 0.07), pano, 0, 0.8, -0.33).rotation.x = -0.15;
    // (o assento afundado no meio, e a manta que escorregou para um lado)
    for (let i = 0; i < 5; i++) por(c, quina(0.5 - i * 0.045, 0.07, 0.24, 0.032), i % 2 ? P.florDaMataRosa : P.chalePortaVermelha, 0.1 + i * 0.05, 0.535 - i * 0.006 + (i === 2 ? 0.02 : 0), 0.22 - i * 0.075).rotation.set(0.1 * (i - 2), 0.25 + i * 0.14, -0.14 - i * 0.05); por(c, quina(0.12, 0.46, 0.4, 0.045), P.chalePortaVermelha, 0.41, 0.47, 0.02).rotation.z = 0.1; por(c, quina(0.3, 0.26, 0.13, 0.06), P.vipLinho, -0.14, 0.72, -0.2).rotation.set(-0.35, 0.2, 0.3); }
  // a mesinha de toco e o abajur que nunca apagou
  const M = Q.mesinha; por(tudo, new THREE.CylinderGeometry(0.3, 0.33, M.topo - 0.03, 20), P.chaleTabua, M.x, (M.topo - 0.03) / 2, M.z); por(tudo, new THREE.CylinderGeometry(0.315, 0.315, 0.035, 20), P.chaleTabuaClara, M.x, M.topo - 0.018, M.z); por(tudo, torneado([[0.0001, 0], [0.075, 0], [0.075, 0.018], [0.03, 0.04], [0.05, 0.13], [0.02, 0.2], [0.014, 0.28], [0.0001, 0.28]], 18), P.chalePortaVermelha, M.x + 0.1, M.topo, M.z - 0.1); por(g, new THREE.CylinderGeometry(0.09, 0.155, 0.17, 24, 1, true), toon(P.chaleVidroAceso, { glow: 0.85, doubleSide: true }), M.x + 0.1, M.topo + 0.33, M.z - 0.1).name = 'cupula';
  const brilho = haloDeLampada(1.5, P.luzDeAbajur, 0.42); brilho.position.set(M.x + 0.1, M.topo + 0.33, M.z - 0.02); g.add(brilho); const po = pocaDeLuz(1.5, P.luzDeAbajur, 0.4); po.position.set(M.x - 0.35, 0.03, M.z + 0.5); g.add(po); const le = pocaDeLuz(0.85, P.luzDeAbajur, 0.24, true); le.position.set(M.x + 0.02, M.topo + 0.5, -Z + 0.06); g.add(le);
  // a mala: fechada, com as duas correias afiveladas, e a alça para o lado da porta
  { const k = new THREE.Group(); k.position.set(Q.mala.x, 0, Q.mala.z); k.rotation.y = 1.42; tudo.add(k); por(k, quina(0.86, 0.56, 0.27, 0.05), P.casacaClara, 0, 0.3, 0); por(k, quina(0.875, 0.03, 0.285, 0.012), P.chaleTora, 0, 0.36, 0); for (const s of [-1, 1]) { por(k, quina(0.06, 0.585, 0.3, 0.012), P.chaleTora, s * 0.24, 0.3, 0); por(k, quina(0.08, 0.062, 0.02, 0.006), P.chaleLatao, s * 0.24, 0.42, 0.155); for (const y of [0.05, 0.55]) for (const z of [-1, 1]) por(k, new THREE.SphereGeometry(0.05, 12, 8), P.chaleTora, s * 0.395, y, z * 0.1); } por(k, new THREE.TorusGeometry(0.085, 0.016, 8, 20, Math.PI), P.chaleTora, 0, 0.58, 0); const t = por(k, quina(0.1, 0.15, 0.008, 0.003), P.papelTimbrado, 0.1, 0.5, 0.16); t.rotation.z = 0.14; }
  // o vaso no peitoril, com a terra aberta num buraquinho redondo, e a colherzinha de regar
  { const y = Q.janela.y0, x = Q.vaso.x, z = -Z + 0.22; por(tudo, torneado([[0.0001, 0], [0.07, 0], [0.098, 0.12], [0.112, 0.12], [0.112, 0.155], [0.095, 0.155], [0.09, 0.125], [0.0001, 0.125]], 24), P.churrascoTijolo, x, y, z); por(tudo, new THREE.CylinderGeometry(0.088, 0.088, 0.012, 24), P.chaleTora, x, y + 0.13, z); por(tudo, new THREE.TorusGeometry(0.036, 0.014, 8, 20).rotateX(Math.PI / 2), P.chaleTora, x, y + 0.138, z); por(tudo, new THREE.CircleGeometry(0.032, 20).rotateX(-Math.PI / 2), P.chaleFerro, x, y + 0.1395, z); tora(tudo, v3(x + 0.17, y + 0.012, z + 0.08), v3(x + 0.33, y + 0.016, z + 0.02), 0.008, P.chaleLatao, { gomos: 8 }); por(tudo, new THREE.SphereGeometry(0.026, 12, 8).scale(1.3, 0.4, 1), P.chaleLatao, x + 0.15, y + 0.014, z + 0.087); }
  // os ganchos do lado da porta: dois cabides vazios e o da chave; e o espelho de corpo inteiro
  const e = new THREE.Group(); e.position.set(-X, 0, 0); e.rotation.y = Math.PI / 2; tudo.add(e); const noE = (z: number): number => -z; tabua(e, 0.72, 0.12, 0.035, P.chaleTabua, noE(Q.chave.z - 0.03), Q.chave.y + 0.1, 0.018); for (const d of [-0.24, 0, 0.24]) { const c = new THREE.CatmullRomCurve3([v3(0, 0, 0.03), v3(0, -0.01, 0.06), v3(0, -0.035, 0.078), v3(0, -0.025, 0.1), v3(0, 0.002, 0.104)]); por(e, new THREE.TubeGeometry(c, 14, 0.0085, 7), P.chaleLatao, noE(Q.chave.z + d), Q.chave.y + 0.1, 0); por(e, new THREE.SphereGeometry(0.013, 10, 8), P.chaleLatao, noE(Q.chave.z + d), Q.chave.y + 0.104, 0.104); }
  const E = Q.espelho, cy = 0.16 + E.alto / 2; for (const s of [-1, 1]) tora(e, v3(noE(E.z) + s * (E.largo / 2 + 0.045), 0.06, 0.06), v3(noE(E.z) + s * (E.largo / 2 + 0.045), E.alto + 0.28, 0.06), 0.045, P.chaleTora, { gomos: 12 }); for (const y of [0.13, E.alto + 0.19]) tora(e, v3(noE(E.z) - E.largo / 2 - 0.1, y, 0.06), v3(noE(E.z) + E.largo / 2 + 0.1, y, 0.06), 0.042, P.chaleTora, { gomos: 12 }); const vidro = new VidroDeEspelho(E.largo, E.alto, 720); vidro.position.set(-X + 0.055, cy, E.z); vidro.rotation.y = Math.PI / 2; g.add(vidro);
  fundir(juntarCores(tudo)); g.add(sombrasDeContato([{ x: B.x, y: 0.024, z: B.z, largura: 1.75, fundura: 2.6 }, { x: Q.cadeira.x, y: 0.026, z: Q.cadeira.z, largura: 1.2, fundura: 1.2, giro: Q.cadeira.giro }, { x: M.x, y: 0.024, z: M.z, largura: 1.0, fundura: 1.0 }, { x: Q.mala.x, y: 0.024, z: Q.mala.z, largura: 0.6, fundura: 1.2 }, { x: -X + 0.1, y: 0.024, z: E.z, largura: 0.5, fundura: 1.1 }]));
  return { group: g, vidro, brilho };
}
