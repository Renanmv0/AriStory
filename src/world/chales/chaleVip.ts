import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { brilhoEmLote, flat, toon } from '../../core/materials';
import type { Vento } from '../../core/shaders';
import { lavandaEmFaixa } from '../aeroporto/jardimPremium';
import { fundir, juntarCores } from '../fundir';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { Lote, quina } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { capins } from '../plantasDeJardim';
import { novaTextura, sorteio } from '../texturasDeChao';
import { FumacaDeChamine, Obra, blocoDePedra, coracao, lampiao, parede, paredeDeTabuas } from './construcao';
import { aguaDeTelhado, pedra, tabua, tora, v3 } from './kit';
import { VIP } from './planta';

/**
 * ================================================== O CHALÉ VIP
 *
 * O pedido do Renan: "um chale mais espaçoso e mais premium", o do prêmio secreto da roda (a chave). É da família dos
 * chalezinhos (o "A", a madeira, a pedra), com outro acabamento: ardósia no telhado, cedro, aço escuro e UM fio de luz
 * quente em tudo o que é beirada.
 *
 *   o "A" grande, de fachada inteira de vidro (a sala embaixo, o quarto no mezanino) — a ala de pedra encostada nele, com
 *   o jardim em cima — a chaminé entre os dois — e o deque, com o sofá na frente da mesa de fogo e a banheira de água
 *   quente. A chave de latão pendurada na ponta do telhado diz de quem é.
 *
 * O quadro: a frente para `+Z`, o chão em `y = 0`, o meio do "A" em `x = 0`. As medidas moram em `VIP` (`planta.ts`).
 */
const { meia: M, alto: H, frente: ZF, fundo: ZT, beiral: ZB, deque: D, ala: W } = VIP;
const CAI = (H - 0.3) / M, N = Math.hypot(1, CAI), GIRO = Math.atan2(CAI, 1);
const borda = (y: number, folga = 0): number => (H - folga - y) / CAI, noTelhado = (x: number): number => H - Math.abs(x) * CAI;
/** o vidro da fachada: onde ele começa, o quanto recolhe do telhado e o piso do mezanino */
const Y0 = D + 0.06, FOLGA = 1.15, MEZ = 3.12, FUNDO_DO_VIDRO = ZF - 2.1;
const FIO = (): THREE.MeshToonMaterial => toon(P.chaleVidroAceso, { glow: 0.95 });
const FLORES = [P.florDaMataBranca, P.florDaMataLilas, P.florDaMataRosa, P.florDaMataAmarela];

// ================================================================== o que se vê pelos vidros

/** a SALA e o QUARTO pintados no fundo da fachada (em metros: `x` de −3,4 a 3,4, `y` do deque à cumeeira) */
function salaEQuarto(): THREE.CanvasTexture {
  const t = novaTextura('chale-vip-dentro', 1, (c, s) => {
    const k = new THREE.Color(), css = (hex: number, l = 0): string => `#${k.set(hex).offsetHSL(0, 0, l).getHexString()}`, rnd = sorteio(777);
    const X = (x: number): number => ((x + 3.4) / 6.8) * s, Y = (y: number): number => s - ((y - Y0) / (H - Y0)) * s, W1 = s / 6.8, A1 = s / (H - Y0);
    const cx = (x: number, y: number, l: number, a: number, cor: string): void => { c.fillStyle = cor; c.fillRect(X(x), Y(y + a), l * W1, a * A1); };
    const luz = (x: number, y: number, r: number, f = 0.9): void => { const g = c.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * W1); g.addColorStop(0, `rgba(255,250,222,${f})`); g.addColorStop(0.35, `rgba(255,226,150,${f * 0.45})`); g.addColorStop(1, 'rgba(255,205,120,0)'); c.fillStyle = g; c.fillRect(X(x - r), Y(y + r * 1.2), r * 2 * W1, r * 2.4 * A1); };
    const g = c.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#d79a5a'); g.addColorStop(0.45, '#ffdba0'); g.addColorStop(0.62, '#e9b676'); g.addColorStop(1, '#ffe0a8'); c.fillStyle = g; c.fillRect(0, 0, s, s);
    // o lambri deitado
    c.strokeStyle = 'rgba(140,82,38,0.2)'; c.lineWidth = s * 0.004; for (let y = Y0; y < H; y += 0.24) { c.beginPath(); c.moveTo(0, Y(y)); c.lineTo(s, Y(y)); c.stroke(); }
    // ---- embaixo: a lareira de pedra comprida, a estante até o teto e a cozinha no fundo
    cx(-0.55, Y0, 1.75, MEZ - Y0, css(P.chalePedra, -0.02));
    for (let i = 0; i < 120; i++) { const x = -0.5 + rnd() * 1.62, y = Y0 + 0.05 + rnd() * 2.5; c.fillStyle = css([P.chalePedraClara, P.chalePedra, P.chalePedraEscura][Math.floor(rnd() * 3)], rnd() * 0.06); c.beginPath(); c.ellipse(X(x), Y(y), W1 * (0.08 + rnd() * 0.09), A1 * (0.045 + rnd() * 0.05), 0, 0, 7); c.fill(); }
    cx(-0.2, Y0 + 0.42, 1.05, 0.42, '#3a2219'); cx(-0.7, Y0 + 1.16, 2.05, 0.12, css(P.chaleViga)); for (let i = 0; i < 7; i++) { const x = -0.12 + i * 0.148, h = 0.2 + (i % 3) * 0.06; for (const [w, a, cor] of [[0.075, h, '#ff8a3c'], [0.045, h * 0.7, '#ffc65a'], [0.02, h * 0.42, '#fff3c0']] as const) { c.fillStyle = cor; c.beginPath(); c.moveTo(X(x - w), Y(Y0 + 0.45)); c.quadraticCurveTo(X(x - w), Y(Y0 + 0.45 + a * 0.6), X(x), Y(Y0 + 0.45 + a)); c.quadraticCurveTo(X(x + w), Y(Y0 + 0.45 + a * 0.6), X(x + w), Y(Y0 + 0.45)); c.fill(); } } luz(0.32, Y0 + 0.6, 1.2, 0.5);
    cx(-0.05, Y0 + 1.5, 0.75, 0.62, '#6b3d22'); cx(0.0, Y0 + 1.55, 0.65, 0.52, '#bfe0e4'); c.fillStyle = '#6f9a5c'; c.beginPath(); c.moveTo(X(0), Y(Y0 + 1.55)); c.lineTo(X(0.22), Y(Y0 + 1.95)); c.lineTo(X(0.4), Y(Y0 + 1.7)); c.lineTo(X(0.52), Y(Y0 + 1.86)); c.lineTo(X(0.65), Y(Y0 + 1.55)); c.fill();
    cx(-2.9, Y0, 1.95, MEZ - Y0 - 0.15, css(P.chaleViga, 0.02)); for (let j = 0; j < 5; j++) { const y = Y0 + 0.12 + j * 0.48; cx(-2.82, y, 1.8, 0.4, '#e8b670'); let x = -2.78; while (x < -1.12) { if (rnd() < 0.24) { const v = [P.chalePortaVermelha, P.chalePortaAzul, P.chaleReboco][Math.floor(rnd() * 3)]; c.fillStyle = css(v); c.beginPath(); c.ellipse(X(x + 0.1), Y(y + 0.12), W1 * 0.07, A1 * 0.11, 0, 0, 7); c.fill(); x += 0.24; } else { const l = 0.045 + rnd() * 0.035; cx(x, y, l, 0.24 + rnd() * 0.11, css([P.chalePortaVermelha, P.chalePortaVerde, P.chalePortaAzul, P.chalePortaAmarela, P.chaleReboco, P.chalePortaLilas][Math.floor(rnd() * 6)], -0.03)); x += l + 0.008; } } }
    cx(1.5, Y0, 1.6, 0.9, css(P.chalePortaVerde, 0.02)); cx(1.45, Y0 + 0.9, 1.7, 0.08, css(P.chaleReboco, 0.04)); for (const y of [1.45, 1.9]) cx(1.55, Y0 + y, 1.4, 0.05, css(P.chaleViga)); for (let i = 0; i < 8; i++) { cx(1.62 + i * 0.16, Y0 + 1.5, 0.09, 0.12 + (i % 3) * 0.05, css([P.chaleReboco, P.chalePortaAzul, P.chaleTerraDeVaso][i % 3], 0.05)); } luz(1.9, Y0 + 1.35, 0.7, 0.7); luz(2.6, Y0 + 1.35, 0.7, 0.7);
    // ---- em cima: a cabeceira, a cama feita, os dois abajures e a janela redonda com a lua de dia
    cx(-1.35, MEZ + 0.2, 2.7, 1.15, css(P.vipManta, 0.04)); c.strokeStyle = 'rgba(90,40,26,0.35)'; c.lineWidth = s * 0.005; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(X(-1.35 + i * 0.45), Y(MEZ + 1.35)); c.lineTo(X(-1.35 + i * 0.45), Y(MEZ + 0.2)); c.stroke(); }
    cx(-1.1, MEZ + 0.2, 2.2, 0.55, '#fff8ea'); for (const x of [-0.95, 0.1]) { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(X(x + 0.42), Y(MEZ + 0.8), W1 * 0.42, A1 * 0.2, 0, 0, 7); c.fill(); } c.fillStyle = css(P.chalePortaVermelha); c.beginPath(); c.moveTo(X(0), Y(MEZ + 0.55)); c.bezierCurveTo(X(-0.32), Y(MEZ + 0.8), X(-0.18), Y(MEZ + 1.02), X(0), Y(MEZ + 0.86)); c.bezierCurveTo(X(0.18), Y(MEZ + 1.02), X(0.32), Y(MEZ + 0.8), X(0), Y(MEZ + 0.55)); c.fill();
    for (const x of [-1.62, 1.62]) { cx(x - 0.2, MEZ + 0.2, 0.4, 0.42, css(P.chaleViga)); c.fillStyle = '#fffbe8'; c.beginPath(); c.moveTo(X(x - 0.1), Y(MEZ + 1.05)); c.lineTo(X(x + 0.1), Y(MEZ + 1.05)); c.lineTo(X(x + 0.17), Y(MEZ + 0.78)); c.lineTo(X(x - 0.17), Y(MEZ + 0.78)); c.fill(); luz(x, MEZ + 0.9, 0.9, 0.85); }
    c.fillStyle = css(P.chaleViga); c.beginPath(); c.ellipse(X(0), Y(5.75), W1 * 0.62, A1 * 0.62, 0, 0, 7); c.fill(); c.fillStyle = '#bfe4ee'; c.beginPath(); c.ellipse(X(0), Y(5.75), W1 * 0.52, A1 * 0.52, 0, 0, 7); c.fill(); c.strokeStyle = css(P.chaleViga); c.lineWidth = s * 0.008; c.beginPath(); c.moveTo(X(0), Y(6.3)); c.lineTo(X(0), Y(5.2)); c.moveTo(X(-0.55), Y(5.75)); c.lineTo(X(0.55), Y(5.75)); c.stroke();
    // o cordão de luzinhas embaixo do telhado
    for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const x = 0.15 + i * 0.2; luz(l * x, noTelhado(x) - 0.75 - Math.sin((i % 3) / 3 * Math.PI) * 0.08, 0.16, 1); }
  }, 1024);
  t.repeat.set(1, 1);
  return t;
}
/** o BANHO pintado na janela da ala: a parede de pedra molhada, as velas, a banheira e a folhagem */
function banho(): THREE.CanvasTexture {
  const t = novaTextura('chale-vip-banho', 1, (c, s) => {
    const k = new THREE.Color(), css = (hex: number, l = 0): string => `#${k.set(hex).offsetHSL(0, 0, l).getHexString()}`, g = c.createRadialGradient(s * 0.5, s * 0.3, 0, s * 0.5, s * 0.5, s * 0.8), rnd = sorteio(55);
    g.addColorStop(0, '#fff4d6'); g.addColorStop(0.5, '#ffd99a'); g.addColorStop(1, '#d99a58'); c.fillStyle = g; c.fillRect(0, 0, s, s);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(150,110,70,${0.06 + rnd() * 0.1})`; c.fillRect(((i + (j % 2) * 0.5) / 6) * s + 3, (j / 7) * s * 0.8 + 3, s / 6 - 6, s * 0.8 / 7 - 6); }
    c.fillStyle = css(P.chaleReboco, 0.05); c.beginPath(); c.ellipse(s * 0.5, s * 0.74, s * 0.3, s * 0.05, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(s * 0.2, s * 0.74); c.quadraticCurveTo(s * 0.23, s * 0.98, s * 0.36, s); c.lineTo(s * 0.64, s); c.quadraticCurveTo(s * 0.77, s * 0.98, s * 0.8, s * 0.74); c.fill(); c.fillStyle = css(P.vipAgua, 0.05); c.beginPath(); c.ellipse(s * 0.5, s * 0.74, s * 0.265, s * 0.034, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(s * (0.32 + rnd() * 0.36), s * (0.725 - rnd() * 0.03), s * (0.012 + rnd() * 0.018), 0, 7); c.fill(); }
    for (const [x, y, h] of [[0.12, 0.86, 0.12], [0.18, 0.9, 0.08], [0.86, 0.88, 0.14], [0.92, 0.92, 0.09]] as const) { c.fillStyle = '#fffaf0'; c.fillRect(s * (x - 0.018), s * (y - h), s * 0.036, s * h); const l = c.createRadialGradient(s * x, s * (y - h - 0.03), 0, s * x, s * (y - h - 0.03), s * 0.1); l.addColorStop(0, 'rgba(255,255,235,1)'); l.addColorStop(0.3, 'rgba(255,226,140,0.6)'); l.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = l; c.fillRect(s * (x - 0.1), s * (y - h - 0.13), s * 0.2, s * 0.2); }
    for (const [x, dir] of [[0.02, 1], [0.98, -1]] as const) for (let i = 0; i < 9; i++) { c.save(); c.translate(s * x, s * 0.16); c.rotate(dir * (0.3 + i * 0.24)); c.fillStyle = css(i % 2 ? P.leafMid : P.leafDark, 0.02); c.beginPath(); c.ellipse(0, s * 0.13, s * 0.026, s * 0.13, 0, 0, 7); c.fill(); c.restore(); }
  }, 512);
  t.repeat.set(1, 1);
  return t;
}
const acesas = new Map<string, THREE.MeshToonMaterial>();
function acesa(nome: string, mapa: () => THREE.CanvasTexture): THREE.MeshToonMaterial {
  let m = acesas.get(nome); if (!m) { const t = mapa(); m = toon(0xffffff, { mapa: t }).clone(); m.emissive = new THREE.Color(0xffffff); m.emissiveMap = t; m.emissiveIntensity = 0.5; acesas.set(nome, m); } return m;
}

/** uma janela de aço escuro: o vidro com a pintura, o caixilho fino e `n` montantes */
function janelaDeAco(q: THREE.Object3D, x: number, y: number, l: number, a: number, mat: THREE.Material, n = 2): void {
  por(q, new THREE.PlaneGeometry(l, a), mat, x, y + a / 2, 0.02);
  for (const s of [-1, 1]) tabua(q, 0.1, a + 0.2, 0.16, P.vipAco, x + s * (l / 2 + 0.04), y + a / 2, 0.05);
  for (const yy of [y - 0.045, y + a + 0.045]) tabua(q, l + 0.02, 0.09, 0.14, P.vipAco, x, yy, 0.05);
  for (let i = 1; i <= n; i++) tabua(q, 0.05, a, 0.07, P.vipAco, x - l / 2 + (l * i) / (n + 1), y + a / 2, 0.04);
}

export class ChaleVip {
  readonly group: THREE.Group;
  private readonly fumaca = new FumacaDeChamine(10, 1.15, 0.4);
  private readonly chave = new THREE.Group();
  private readonly chamas: THREE.InstancedMesh;
  private readonly vapor: THREE.InstancedMesh;
  private readonly bolhas: THREE.InstancedMesh;
  private t = 0;
  private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color();

  constructor(vento: Vento) {
    const o = new Obra(), g = o.group;
    this.fachada(o); this.ala(o); this.telhado(o); this.chamine(g); this.deque(o); this.sofaDoFogo(g); this.banheira(g); this.luzinhas(g); this.penduraAChave(g);
    // as chamas da mesa de fogo, o vapor e as bolhas da banheira: três lotes que o `update` mexe
    const F = VIP.fogo, B = VIP.banheira, lote = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number): THREE.InstancedMesh => { const i = new THREE.InstancedMesh(geo, mat, n); i.frustumCulled = false; i.userData.semSombra = true; g.add(i); return i; };
    this.chamas = lote(new THREE.ConeGeometry(0.085, 1, 7, 1, true).translate(0, 0.5, 0), flat(0xffffff), 18); this.chamas.position.set(F.x, D + 0.43, F.z); for (let i = 0; i < 18; i++) this.chamas.setColorAt(i, this.c.set(i < 9 ? P.vipFogo : P.vipFogoClaro));
    this.vapor = lote(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vaporClaro, 0.13), 14); this.vapor.position.set(B.x, D + 0.52, B.z); for (let i = 0; i < 14; i++) this.vapor.setColorAt(i, this.c.setScalar(0));
    this.bolhas = lote(new THREE.CircleGeometry(0.05, 9).rotateX(-Math.PI / 2), flat(0xffffff, 0.75), 26); this.bolhas.position.set(B.x, D + 0.508, B.z); this.bolhas.renderOrder = 3;
    this.group = o.fechar('chale-vip');
    fundir(juntarCores(this.group));
    this.plantas(g, vento); this.update(0);
  }

  // ------------------------------------------------------------------ a fachada de vidro
  private fachada(o: Obra): void {
    const g = o.group, cedro = paredeDeTabuas(P.vipCedro), f = o.quadro(0, 0, ZF, 0);
    blocoDePedra(g, M * 2 - 0.5, D + 0.12, ZF - ZT - 0.12, 0, -0.12, (ZF + ZT) / 2, 2);
    const xv = borda(Y0, FOLGA), vao: Array<readonly [number, number]> = [[-xv, Y0], [xv, Y0], [0, H - FOLGA]];
    parede(f, [[-borda(D, 0.14), D], [borda(D, 0.14), D], [0, H - 0.14]], cedro, [vao], 0.26);
    // ---- o que se vê dentro: o piso, o forro inclinado, o fundo pintado e o mezanino com o guarda-corpo de vidro
    const fundo = (mat: THREE.Material, z: number, y0: number, folga: number): void => {
      const x = borda(y0, folga), geo = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-x, y0), new THREE.Vector2(x, y0), new THREE.Vector2(0, H - folga)])), uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 3.4) / 6.8, (uv.getY(i) - Y0) / (H - Y0)); por(g, geo, mat, 0, 0, z);
    };
    fundo(acesa('dentro', salaEQuarto), FUNDO_DO_VIDRO, Y0, 0.5);
    for (let i = 0; i < 6; i++) tabua(g, 6.6, 0.05, 0.325, i % 2 ? P.vipCedroClaro : P.vipCedro, 0, D + 0.022, FUNDO_DO_VIDRO + 0.17 + i * 0.33);
    for (const s of [-1, 1]) { const forro = tabua(g, borda(Y0) * N, 0.05, ZF - 0.2 - FUNDO_DO_VIDRO, P.vipCedroClaro, s * borda(Y0) / 2 - s * 0.1, (H + Y0) / 2 - 0.13, (ZF + FUNDO_DO_VIDRO) / 2 - 0.1, [0, 0, -s * GIRO]); forro.userData.semSombra = true; }
    const zm = ZF - 0.95, lm = borda(MEZ, 0.55) * 2; tabua(g, lm, 0.2, zm - FUNDO_DO_VIDRO, P.chaleViga, 0, MEZ - 0.02, (zm + FUNDO_DO_VIDRO) / 2); por(g, new THREE.BoxGeometry(lm - 0.1, 0.03, 0.03), FIO(), 0, MEZ - 0.135, zm - 0.03);
    tabua(g, borda(MEZ + 0.85, 0.6) * 2, 0.05, 0.07, P.vipAco, 0, MEZ + 0.87, zm - 0.05); for (const x of [-1.5, 0, 1.5]) tabua(g, 0.035, 0.8, 0.035, P.vipAco, x, MEZ + 0.46, zm - 0.05);
    // três globos de vidro em alturas diferentes, no vão alto, e o vaso grande
    for (const [x, y, r] of [[-0.5, 4.5, 0.17], [0.12, 5.05, 0.21], [0.62, 4.15, 0.14]] as const) { tora(g, v3(x, y + r, ZF - 0.55), v3(x, noTelhado(x) - 0.3, ZF - 0.55), 0.012, P.chaleLatao, { gomos: 4, semPontas: true }); por(g, new THREE.SphereGeometry(r, 14, 10), FIO(), x, y, ZF - 0.55); const h = haloDeLampada(r * 7, P.chaleVidroAceso, 0.42); h.position.set(x, y, ZF - 0.4); g.add(h); }
    for (const s of [-1, 1]) { const x = s * 2.25, z = ZF - 0.72; por(g, torneado([[0.0001, 0], [0.15, 0], [0.21, 0.32], [0.18, 0.36], [0.0001, 0.33]], 14), P.vipLinho, x, D + 0.05, z); const q = o.quadro(0, 0, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4; o.folha(q, v3(x + Math.cos(a) * 0.07, D + 0.42, z + Math.sin(a) * 0.07), new THREE.Euler(-0.35 - (i % 3) * 0.25, Math.PI / 2 - a, 0, 'YXZ'), 0.62 + (i % 3) * 0.12, i % 2 ? P.leafMid : P.leafDark); } }
    // ---- o vidro e o reflexo do céu (uma malha cada), e o caixilho de aço
    const v = por(g, new THREE.ShapeGeometry(new THREE.Shape(vao.map(([x, y]) => new THREE.Vector2(x, y)))), toon(P.chaleVidro, { opacity: 0.13 }), 0, 0, ZF - 0.12); v.name = 'vidro-da-fachada'; v.userData.semSombra = true; v.renderOrder = 2;
    const r = new THREE.Shape([[-1.5, 3.5], [-1.0, 3.5], [0.1, 6.2], [-0.2, 5.95]].map(([x, y]) => new THREE.Vector2(x, y))), r2 = new THREE.Shape([[-0.7, 3.5], [-0.5, 3.5], [0.35, 5.6], [0.25, 5.75]].map(([x, y]) => new THREE.Vector2(x, y))), rf = por(g, new THREE.ShapeGeometry([r, r2]), flat(0xffffff, 0.16), 0, 0, ZF - 0.11); rf.name = 'reflexo-da-fachada'; rf.userData.semSombra = true; rf.renderOrder = 3;
    const topo = (x: number): number => H - FOLGA - Math.abs(x) * CAI, z = -0.07;
    for (const x of [-2.05, -0.98, 0.98, 2.05]) tabua(f, 0.075, topo(x) - Y0, 0.13, P.vipAco, x, (topo(x) + Y0) / 2, z); tabua(f, 0.07, topo(0) - 2.95, 0.12, P.vipAco, 0, (topo(0) + 2.95) / 2, z);
    for (const [y, a] of [[MEZ - 0.12, 0.2], [4.75, 0.07], [Y0 + 0.03, 0.1]] as const) tabua(f, borda(y + a / 2, FOLGA) * 2, a, 0.125, P.vipAco, 0, y, z + 0.004);
    for (const s of [-1, 1]) tabua(f, borda(Y0, FOLGA) * N + 0.04, 0.12, 0.16, P.vipAco, s * xv / 2, (H - FOLGA + Y0) / 2, z + 0.01, [0, 0, -s * GIRO]);
    this.porta(o, f);
    // o fundo da casa, de tábua, com a janela alta do quarto
    const t = o.quadro(0, 0, ZT, Math.PI); parede(t, [[-borda(D, 0.14), D], [borda(D, 0.14), D], [0, H - 0.14]], cedro); janelaDeAco(t, 0, MEZ + 0.5, 1.5, 1.5, acesa('banho', banho), 1);
  }
  /** a PORTA pivotante de cedro no meio do vidro: o batente fundo de aço, a marquise fininha, o puxador comprido e a fechadura de coração */
  private porta(o: Obra, f: THREE.Group): void {
    const l = 1.36, a = 2.22, y = D + 0.04;
    for (const s of [-1, 1]) tabua(f, 0.13, a + 0.1, 0.34, P.vipAco, s * (l / 2 + 0.065), y + a / 2, 0.05);
    tabua(f, l + 0.62, 0.1, 0.52, P.vipAco, 0, y + a + 0.09, 0.14); por(f, new THREE.BoxGeometry(l + 0.1, 0.025, 0.05), FIO(), 0, y + a + 0.032, 0.3);
    for (let i = 0; i < 7; i++) tabua(f, l / 7 - 0.012, a, 0.07, i % 3 === 1 ? P.vipCedroClaro : P.vipCedro, -l / 2 + (l / 7) * (i + 0.5), y + a / 2, 0.05 + (i % 2) * 0.008);
    // a fresta de vidro aceso, o puxador de latão de cima a baixo e a fechadura
    por(f, new THREE.BoxGeometry(0.13, 1.5, 0.02), FIO(), -0.36, y + 1.2, 0.092); for (const s of [-1, 1]) tabua(f, 0.03, 1.56, 0.03, P.vipAco, -0.36 + s * 0.08, y + 1.2, 0.096);
    tora(f, v3(0.44, y + 0.55, 0.2), v3(0.44, y + 1.85, 0.2), 0.026, P.chaleLatao, { gomos: 10 }); for (const yy of [0.75, 1.65]) tora(f, v3(0.44, y + yy, 0.08), v3(0.44, y + yy, 0.2), 0.016, P.chaleLatao, { gomos: 8, semPontas: true });
    por(f, coracao(0.125, 0.03), P.chaleLatao, 0.2, y + 1.12, 0.088); por(f, new THREE.CircleGeometry(0.026, 12), P.vipAco, 0.2, y + 1.15, 0.121); por(f, new THREE.PlaneGeometry(0.022, 0.07), P.vipAco, 0.2, y + 1.105, 0.121);
    // o capacho de linho e as duas arandelas de aço que lambem o cedro
    por(f, quina(1.3, 0.035, 0.62, 0.015), P.agulhasSecas, 0, D + 0.02, 0.68); por(f, coracao(0.13, 0.006).rotateX(-Math.PI / 2), P.vipManta, 0, D + 0.038, 0.7);
    for (const s of [-1, 1]) { const x = s * 0.98; por(f, new THREE.CylinderGeometry(0.05, 0.05, 0.26, 10), P.vipAco, x, y + 1.72, 0.1); for (const d of [-1, 1]) por(f, new THREE.CylinderGeometry(0.04, 0.04, 0.012, 10), FIO(), x, y + 1.72 + d * 0.134, 0.1); const h = haloDeLampada(0.8, P.chaleVidroAceso, 0.38); h.position.set(x, y + 1.56, 0.2); f.add(h); }
    const p = pocaDeLuz(1.25, P.chaleVidroAceso, 0.24); p.position.set(0, D + 0.03, 1.1); f.add(p); void o;
  }

  // ------------------------------------------------------------------ a ala de pedra, com o jardim em cima
  private ala(o: Obra): void {
    const g = o.group, l = W.x1 - W.x0, p = W.z1 - W.z0, cx = (W.x0 + W.x1) / 2, cz = (W.z0 + W.z1) / 2, q = o.quadro(0, 0, W.z1, 0), rnd = sorteio(313);
    blocoDePedra(g, l, W.alto + 0.1, p, cx, -0.1, cz, 4);
    // a janela do banho, com a marquise, e a floreira de aço embaixo dela
    janelaDeAco(q, 5.5, D + 0.62, 2.3, 1.36, acesa('banho', banho), 2);
    // o lado: o rasgo de vidro comprido e o painel de ripas de cedro
    const d = o.quadro(W.x1, 0, 0, Math.PI / 2); janelaDeAco(d, 1.75, 1.35, 2.2, 0.95, acesa('banho', banho), 1);
    for (let i = 0; i < 12; i++) tabua(d, 0.075, 2.7, 0.07, i % 3 ? P.vipCedro : P.vipCedroClaro, -1.45 + i * 0.145, 1.5, 0.06); for (const y of [0.4, 2.6]) tabua(d, 1.8, 0.07, 0.05, P.vipAco, -0.65, y, 0.02);
    // ---- a laje: a testeira de aço, o forro de cedro, o fio de luz e a terra com o jardim
    const x0 = 2.5, x1 = W.x1 + 0.5, z0 = W.z0 - 0.35, z1 = W.z1 + 0.62, y = W.alto, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    tabua(g, x1 - x0 - 0.1, 0.12, z1 - z0 - 0.1, P.vipCedro, mx, y + 0.05, mz);
    for (const s of [-1, 1]) { tabua(g, x1 - x0 + 0.06, 0.34, 0.1, P.vipAco, mx, y + 0.2, s > 0 ? z1 : z0); tabua(g, 0.1, 0.32, z1 - z0 - 0.08, P.vipAco, s > 0 ? x1 : x0, y + 0.2, mz); }
    por(g, new THREE.BoxGeometry(x1 - 3.9, 0.03, 0.03), FIO(), (x1 + 3.8) / 2, y + 0.045, z1 + 0.052); por(g, new THREE.BoxGeometry(0.03, 0.03, z1 - z0 - 0.3), FIO(), x1 + 0.052, y + 0.045, mz);
    por(g, new THREE.BoxGeometry(x1 - x0 - 0.12, 0.2, z1 - z0 - 0.12), P.gramaDaSerra, mx, y + 0.21, mz);
    const t = o.quadro(0, y + 0.31, 0, 0), livre = (x: number, z: number): boolean => Math.abs(x) > borda(y + 0.3) + 0.12 && !(x < 3.6 && z > -2.4 && z < -0.9) && !(Math.abs(x - 5.6) < 0.75 && Math.abs(z + 1.1) < 0.75);
    for (let i = 0; i < 520; i++) {
      const x = x0 + 0.12 + rnd() * (x1 - x0 - 0.24), z = z0 + 0.12 + rnd() * (z1 - z0 - 0.24); if (!livre(x, z)) continue; const a = rnd() * 6.28;
      if (i % 4 === 0) o.flor(t, v3(x, 0.13 + rnd() * 0.12, z), new THREE.Euler((rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7), 0.055 + rnd() * 0.03, FLORES[Math.floor((Math.sin(x * 1.7) + Math.cos(z * 1.3) + 2) * 1.0) % 4]);
      else o.folha(t, v3(x, -0.01, z), new THREE.Euler(-0.3 - rnd() * 0.7, a, 0, 'YXZ'), 0.2 + rnd() * 0.16, [P.leafMid, P.leafLight, P.gramaDaSerra, P.musgoClaro][i % 4]);
    }
    for (const [x, z, r] of [[6.9, 1.5, 0.22], [6.5, -3.1, 0.26], [4.3, 1.7, 0.18]] as const) pedra(g, r, x * 3 + z, x, y + 0.26, z, { achata: 0.6, musgo: 0.6 });
    // a claraboia do banho
    const c = new THREE.Group(); c.position.set(5.6, y + 0.5, -1.1); g.add(c); por(c, new THREE.BoxGeometry(1.1, 0.42, 1.1), P.vipAco, 0, 0, 0); por(c, new THREE.PlaneGeometry(0.96, 0.96).rotateX(-Math.PI / 2), acesa('banho', banho), 0, 0.216, 0); for (const s of [0, 1]) tabua(c, s ? 0.05 : 1.0, 0.03, s ? 1.0 : 0.05, P.vipAco, 0, 0.225 + s * 0.004, 0);
  }

  // ------------------------------------------------------------------ o telhado de ardósia
  private telhado(o: Obra): void {
    const g = o.group, comp = ZB - ZT + 0.35, z0 = ZT - 0.35, q = (M + 0.08) * N, xm = (M + 0.1) / 2, ym = H - xm * CAI;
    for (const s of [-1, 1]) {
      aguaDeTelhado(g, o.telhas, { alto: v3(0, H, z0), ao: v3(0, 0, 1), comprimento: comp, desce: v3(s / N, -CAI / N, 0), queda: q, cor: P.vipTelha, semente: 70 + s, fiada: 0.52, largura: 0.46, musgo: 0.06 });
      // a testeira larga de cedro, a pingadeira de aço por cima e o fio de luz por baixo dela
      for (const z of [ZB + 0.02, z0 - 0.02]) { tabua(g, q + 0.12, 0.32, 0.13, P.vipCedro, s * xm, ym - 0.12, z, [0, 0, -s * GIRO]); tabua(g, q + 0.16, 0.075, 0.2, P.vipAco, s * xm + s * 0.07, ym + 0.06, z, [0, 0, -s * GIRO]); }
      const luz = por(g, new THREE.BoxGeometry(q - 0.5, 0.035, 0.04), FIO(), s * (xm - 0.14), ym - 0.33, ZB + 0.055); luz.rotation.z = -s * GIRO;
      // as terças de cedro debaixo do beiral
      for (const y of [1.5, 3.2, 4.9, 6.5]) { const x = s * (borda(y) - 0.16); tabua(g, 0.15, 0.17, ZB - ZF + 0.05, P.vipCedroClaro, x, y - 0.12, (ZB + ZF) / 2, [0, 0, -s * GIRO]); }
      // a claraboia comprida, na água de cada lado
      const c = new THREE.Group(), fora = v3(s * CAI / N, 1 / N, 0), ao = v3(0, 0, -s); c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ao, v3(-s / N, CAI / N, 0), fora)); c.position.set(s * 1.15, noTelhado(1.15), 0.7).addScaledVector(fora, 0.08); g.add(c);
      por(c, new THREE.PlaneGeometry(0.9, 1.7), acesa('banho', banho), 0, 0, 0.014); for (const d of [-1, 1]) { tabua(c, 0.09, 1.88, 0.13, P.vipAco, d * 0.48, 0, 0); tabua(c, 0.9, 0.09, 0.12, P.vipAco, 0, d * 0.89, 0.004); } tabua(c, 0.9, 0.045, 0.06, P.vipAco, 0, 0.1, 0.02);
    }
    // a cumeeira de aço e o pórtico de cedro na ponta: a linha, o pendural e as duas escoras
    tabua(g, 0.34, 0.1, comp + 0.3, P.vipAco, 0, H + 0.06, (ZB + z0) / 2);
    const y = 5.55, x = borda(y) - 0.2, z = ZB - 0.18; tabua(g, x * 2, 0.24, 0.16, P.vipCedro, 0, y, z); tabua(g, 0.2, H - y - 0.3, 0.15, P.vipCedro, 0, (H + y) / 2 - 0.1, z + 0.006);
    for (const s of [-1, 1]) tabua(g, 1.15, 0.13, 0.11, P.vipCedroClaro, s * 0.42, y + 0.74, z - 0.01, [0, 0, s * 0.98]);
  }

  // ------------------------------------------------------------------ a chaminé
  private chamine(g: THREE.Group): void {
    const x = 2.85, z = -1.65, y0 = W.alto + 0.1, a = H + 1.0 - y0;
    blocoDePedra(g, 1.2, a, 1.1, x, y0, z, 9); tabua(g, 1.42, 0.12, 1.32, P.chalePedraClara, x, y0 + a + 0.05, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) tabua(g, 0.06, 0.34, 0.06, P.vipAco, x + sx * 0.46, y0 + a + 0.27, z + sz * 0.42); tabua(g, 1.24, 0.07, 1.14, P.vipAco, x, y0 + a + 0.47, z);
    this.fumaca.malha.position.set(x, y0 + a + 0.5, z); g.add(this.fumaca.malha);
  }

  // ------------------------------------------------------------------ o deque
  private deque(o: Obra): void {
    const g = o.group, w = 0.235; let k = 0;
    for (const [x0, z0, x1, z1] of VIP.deques) {
      const n = Math.round((z1 - z0) / w), p = (z1 - z0) / n; for (let i = 0; i < n; i++) tabua(g, x1 - x0 - 0.02, 0.07, p - 0.016, [P.vipCedro, P.vipCedroClaro, P.vipCedro, P.chaleTabua][(k++ * 5) % 4], (x0 + x1) / 2, D - 0.035, z0 + p * (i + 0.5));
      tabua(g, x1 - x0 - 0.3, D - 0.1, z1 - z0 - 0.3, P.chaleToraEscura, (x0 + x1) / 2, (D - 0.1) / 2 - 0.02, (z0 + z1) / 2 - 0.05);
    }
    const [a, b] = VIP.deques, E = VIP.escada, saia = (x0: number, z0: number, x1: number, z1: number): void => { const l = Math.hypot(x1 - x0, z1 - z0), r = Math.atan2(-(z1 - z0), x1 - x0), nx = (z1 - z0) / l, nz = -(x1 - x0) / l; tabua(g, l + 0.06, 0.2, 0.06, P.vipCedro, (x0 + x1) / 2 - nx * 0.02, D - 0.13, (z0 + z1) / 2 - nz * 0.02, [0, r, 0]); const f = por(g, new THREE.BoxGeometry(l - 0.1, 0.028, 0.03), FIO(), (x0 + x1) / 2 - nx * 0.045, D - 0.255, (z0 + z1) / 2 - nz * 0.045); f.rotation.y = r; };
    saia(a[0], a[1], a[0], a[3]); saia(a[0], a[3], a[2], a[3]); saia(a[2], a[3], a[2], b[3]); saia(a[2], b[3], b[2], b[3]); saia(b[2], b[3], b[2], b[1]);
    // a escadinha de três degraus de pedra clara, com o fio de luz embaixo de cada um
    for (let i = 0; i < 2; i++) { const y = D - 0.14 * (i + 1), z = a[3] + 0.24 + i * 0.44; por(g, quina(E.meia * 2, 0.09, 0.5, 0.03), P.chalePedraClara, E.x, y - 0.045, z); por(g, new THREE.BoxGeometry(E.meia * 2 - 0.25, 0.025, 0.03), FIO(), E.x, y - 0.1, z + 0.2); tabua(g, E.meia * 2 - 0.2, Math.max(0.05, y - 0.08), 0.3, P.chalePedraEscura, E.x, (y - 0.08) / 2, z - 0.05); }
    const p = pocaDeLuz(1.9, P.chaleVidroAceso, 0.22); p.position.set(E.x, 0.02, a[3] + 1.1); g.add(p);
    // as jardineiras compridas de aço (a planta é dos lotes do vento)
    for (const [x, z, l, giro] of JARDINEIRAS) { const j = new THREE.Group(); j.position.set(x, D, z); j.rotation.y = giro; g.add(j); por(j, quina(l, 0.32, 0.36, 0.025), P.vipAco, 0, 0.16, 0); por(j, new THREE.BoxGeometry(l - 0.08, 0.03, 0.28), P.chaleTerraDeVaso, 0, 0.312, 0); }
    // o lampião de chão ao lado do sofá e o cesto de lenha
    lampiao(g, -3.35, D + 0.46, 5.95, 1.15, 0.9); por(g, new THREE.CylinderGeometry(0.1, 0.12, 0.03, 8), P.vipAco, -3.35, D + 0.012, 5.95);
  }

  // ------------------------------------------------------------------ o sofá na frente da mesa de fogo
  private sofaDoFogo(g: THREE.Group): void {
    const s = new THREE.Group(), linho = P.vipLinho, L = 2.1; s.position.set(VIP.sofa.x, D, VIP.sofa.z); g.add(s);
    for (const x of [-1, 1]) { tabua(s, 0.09, 0.62, 0.82, P.vipCedro, x * (L / 2 + 0.02), 0.31, 0); tabua(s, 0.16, 0.05, 0.86, P.vipCedroClaro, x * (L / 2 + 0.02), 0.64, 0); }
    tabua(s, L, 0.1, 0.78, P.vipCedro, 0, 0.2, 0.0); for (let i = 0; i < 3; i++) tabua(s, L, 0.12, 0.04, P.vipCedroClaro, 0, 0.4 + i * 0.17, -0.38 - i * 0.03, [-0.17, 0, 0]);
    for (const x of [-1, 1]) { por(s, quina(L / 2 - 0.02, 0.2, 0.74, 0.07), linho, x * L / 4, 0.35, 0.02); const e = por(s, quina(L / 2 - 0.04, 0.46, 0.19, 0.08), linho, x * L / 4, 0.64, -0.26); e.rotation.x = -0.17; }
    for (const [x, cor, r] of [[-0.78, P.vipManta, 0.25], [0.8, P.chalePortaVerde, -0.22]] as const) { const a = por(s, quina(0.4, 0.4, 0.14, 0.065), cor, x, 0.64, -0.09); a.rotation.set(-0.3, r, r * 0.5); }
    // a manta jogada no braço
    por(s, quina(0.3, 0.03, 0.62, 0.012), P.vipManta, L / 2 + 0.01, 0.682, 0.02); por(s, quina(0.03, 0.4, 0.62, 0.012), P.vipManta, L / 2 + 0.115 + 0.03, 0.49, 0.02); for (let i = 0; i < 9; i++) por(s, new THREE.CylinderGeometry(0.009, 0.006, 0.09, 4), P.vipLinho, L / 2 + 0.145, 0.25, -0.25 + i * 0.068);
    // a MESA DE FOGO: o bloco de pedra, a calha de aço com o vidrinho preto e o copo de cada um
    const f = new THREE.Group(); f.position.set(VIP.fogo.x, D, VIP.fogo.z); g.add(f);
    por(f, quina(1.5, 0.3, 0.62, 0.03), P.chalePedra, 0, 0.15, 0); por(f, quina(1.72, 0.1, 0.78, 0.035), P.chalePedraClara, 0, 0.35, 0); por(f, new THREE.BoxGeometry(1.0, 0.03, 0.24), P.vipAco, 0, 0.402, 0); por(f, new THREE.BoxGeometry(1.3, 0.025, 0.03), FIO(), 0, 0.287, 0.312);
    const rnd = sorteio(31); for (let i = 0; i < 40; i++) por(f, new THREE.TetrahedronGeometry(0.028), i % 3 ? P.vipAco : P.vipFogo, (rnd() - 0.5) * 0.92, 0.424, (rnd() - 0.5) * 0.17).rotation.set(rnd() * 3, rnd() * 3, 0);
    for (const [x, z, cor] of [[-0.68, -0.18, P.chalePortaVermelha], [0.69, -0.16, P.chalePortaAzul]] as const) { por(f, torneado([[0.0001, 0], [0.045, 0], [0.055, 0.1], [0.047, 0.1], [0.0001, 0.085]], 12), cor, x, 0.4, z); por(f, new THREE.TorusGeometry(0.03, 0.008, 5, 10), cor, x + 0.065, 0.45, z); }
    const h = haloDeLampada(2.1, P.vipFogo, 0.3); h.position.set(0, 0.62, 0); f.add(h); const p = pocaDeLuz(1.8, P.vipFogo, 0.24); p.position.y = 0.03; f.add(p);
  }

  // ------------------------------------------------------------------ a banheira de água quente
  private banheira(g: THREE.Group): void {
    const b = new THREE.Group(), R = VIP.banheira.meia, A = 0.58; b.position.set(VIP.banheira.x, D, VIP.banheira.z); g.add(b);
    // a caixa forrada de ripa em pé, a borda larga de pedra com o furo, e o fundo aceso
    for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.rotation.y = i * Math.PI / 2; b.add(q); for (let j = 0; j < 12; j++) tabua(q, (R * 2 - 0.12) / 12 - 0.014, A - 0.03, 0.06, j % 3 === 1 ? P.vipCedroClaro : P.vipCedro, -R + 0.06 + ((R * 2 - 0.12) / 12) * (j + 0.5), A / 2 - 0.02, R - 0.06); por(q, new THREE.BoxGeometry(R * 2 - 0.3, 0.025, 0.03), FIO(), 0, 0.02, R - 0.02); }
    const re = (r: number, q: number): THREE.Path => { const p = new THREE.Path(); p.moveTo(-r + q, -r); p.lineTo(r - q, -r); p.quadraticCurveTo(r, -r, r, -r + q); p.lineTo(r, r - q); p.quadraticCurveTo(r, r, r - q, r); p.lineTo(-r + q, r); p.quadraticCurveTo(-r, r, -r, r - q); p.lineTo(-r, -r + q); p.quadraticCurveTo(-r, -r, -r + q, -r); return p; };
    const aro = new THREE.Shape(re(R + 0.04, 0.14).getPoints(6)); aro.holes.push(new THREE.Path(re(R - 0.24, 0.3).getPoints(8).reverse())); por(b, new THREE.ExtrudeGeometry(aro, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 5 }).rotateX(-Math.PI / 2), P.chalePedraClara, 0, A - 0.04, 0);
    por(b, new THREE.ShapeGeometry(new THREE.Shape(re(R - 0.2, 0.3).getPoints(8))).rotateX(-Math.PI / 2), toon(P.vipAguaFunda, { glow: 0.35 }), 0, 0.16, 0);
    const ag = por(b, new THREE.ShapeGeometry(new THREE.Shape(re(R - 0.22, 0.3).getPoints(8))).rotateX(-Math.PI / 2), toon(P.vipAgua, { opacity: 0.78, glow: 0.3 }), 0, 0.5, 0); ag.name = 'agua-da-banheira'; ag.userData.semSombra = true; ag.renderOrder = 2;
    const h = haloDeLampada(2.5, P.vipAgua, 0.26); h.position.y = 0.6; b.add(h);
    // os dois degraus de entrar, as toalhas enroladas e a bandeja atravessada com as taças
    for (const [y, x] of [[0.4, -R - 0.2], [0.2, -R - 0.46]] as const) { tabua(b, 0.28, 0.05, 0.95, P.vipCedroClaro, x, y, 0.1); for (const s of [-1, 1]) tabua(b, 0.22, y - 0.03, 0.05, P.vipCedro, x, (y - 0.03) / 2, 0.1 + s * 0.4); }
    for (const [i, cor] of [P.vipLinho, P.vipManta, P.vipLinho].entries()) por(b, new THREE.CylinderGeometry(0.075, 0.075, 0.34, 12).rotateX(Math.PI / 2), cor, R - 0.12 + (i === 2 ? -0.0 : 0), A + 0.1 + (i === 2 ? 0.13 : 0), i === 2 ? -0.74 : -0.82 + i * 0.16);
    tabua(b, R * 2 + 0.02, 0.035, 0.28, P.vipCedro, 0, A + 0.06, 0.56); for (const x of [-0.42, 0.3]) por(b, torneado([[0.0001, 0], [0.04, 0], [0.007, 0.02], [0.007, 0.09], [0.045, 0.14], [0.04, 0.2], [0.0001, 0.17]], 12), P.florDaMataRosa, x, A + 0.078, 0.56);
    por(b, torneado([[0.0001, 0], [0.06, 0], [0.075, 0.05], [0.0001, 0.03]], 12), P.vipLinho, -0.05, A + 0.078, 0.56); for (let i = 0; i < 5; i++) por(b, new THREE.SphereGeometry(0.022, 7, 6), P.chalePortaVermelha, -0.05 + Math.cos(i * 1.3) * 0.032, A + 0.14, 0.56 + Math.sin(i * 1.3) * 0.032);
  }

  // ------------------------------------------------------------------ o varal de luzinhas, do beiral à ala por cima da banheira
  private luzinhas(g: THREE.Group): void {
    const luzes = new Lote(new THREE.SphereGeometry(1, 8, 6), FIO()), q = new THREE.Quaternion(), poste = v3(6.6, D, 5.02), topo = v3(6.6, D + 2.75, 5.02);
    tora(g, poste, topo, 0.055, P.vipCedro, { gomos: 8 }); por(g, new THREE.SphereGeometry(0.075, 9, 7), P.chaleLatao, topo.x, topo.y + 0.05, topo.z);
    const fios: ReadonlyArray<readonly [THREE.Vector3, THREE.Vector3, number]> = [[v3(borda(3.9) + 0.02, 3.9, ZB + 0.1), topo, 0.55], [topo, v3(W.x1 + 0.45, W.alto + 0.3, W.z1 + 0.68), 0.3]];
    for (const [a, b, cai] of fios) { const n = Math.round(a.distanceTo(b) / 0.4), em = (k: number): THREE.Vector3 => a.clone().lerp(b, k).add(v3(0, -Math.sin(k * Math.PI) * cai, 0)); por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(em)), 14, 0.01, 4), P.vipAco); for (let i = 1; i < n; i++) { const p = em(i / n); p.y -= 0.065; luzes.por(null, p, q, v3(0.048, 0.062, 0.048)); } }
    luzes.montar(g);
  }

  /** a CHAVE de latão pendurada no pórtico da ponta do telhado: a cabeça de coração, igual à do chaveiro */
  private penduraAChave(g: THREE.Group): void {
    const k = this.chave, z = ZB - 0.02, ouro = P.chaleLatao, pts: THREE.Vector3[] = []; k.name = 'chave-do-vip'; k.position.set(0, 5.45, z); g.add(k);
    for (const s of [-1, 1]) tora(k, v3(s * 0.12, -0.32, 0), v3(s * 0.12, 0, 0), 0.012, P.vipAco, { gomos: 5, semPontas: true });
    for (let i = 0; i < 26; i++) { const t = (i / 26) * Math.PI * 2; pts.push(v3(0.023 * 16 * Math.sin(t) ** 3, -0.62 + 0.023 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 0)); }
    por(k, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, 0.065, 8, true), ouro); por(k, coracao(0.17, 0.05), P.chalePortaVermelha, 0, -0.62, -0.025);
    por(k, new THREE.CylinderGeometry(0.055, 0.055, 0.82, 10), ouro, 0, -1.4, 0); for (const y of [-1.05, -1.13]) por(k, new THREE.TorusGeometry(0.07, 0.028, 7, 14).rotateX(Math.PI / 2), ouro, 0, y, 0); por(k, new THREE.SphereGeometry(0.075, 10, 8), ouro, 0, -1.82, 0);
    for (const [y, l] of [[-1.55, 0.2], [-1.7, 0.26]] as const) por(k, quina(l, 0.1, 0.07, 0.015), ouro, l / 2 + 0.03, y, 0);
  }

  /** a lavanda nas jardineiras e o capim de pluma nos cantos do deque (lotes do vento da cena) */
  private plantas(g: THREE.Group, vento: Vento): void {
    const pes: Array<{ x: number; z: number; escala: number; semente: number }> = []; for (const [x, z, l, giro] of JARDINEIRAS) for (let i = 0, n = Math.round(l / 0.24); i < n; i++) { const a = -l / 2 + (l / n) * (i + 0.5); pes.push({ x: x + Math.cos(giro) * a, z: z - Math.sin(giro) * a, escala: 0.5, semente: pes.length + 3 }); }
    const lav = lavandaEmFaixa(pes, vento); lav.position.y = D + 0.3; g.add(lav);
    g.add(capins([[-4.2, 3.4, 1.0], [-4.25, 4.5, 0.85], [-4.15, 5.7, 1.05], [-0.9, 7.0, 0.8], [2.75, 6.95, 0.75], [3.6, 5.95, 0.8], [7.55, 4.8, 0.95], [7.6, 3.6, 0.8]].map(([x, z, escala], i) => ({ x, z, escala, semente: 40 + i })), vento));
  }

  update(dt: number): void {
    this.t += dt; const t = this.t; this.fumaca.update(dt); this.chave.rotation.z = Math.sin(t * 0.9) * 0.035; this.chave.rotation.y = Math.sin(t * 0.55) * 0.22;
    for (let i = 0; i < 18; i++) { const k = i % 9, dentro = i >= 9, x = -0.4 + k * 0.1, h = (0.24 + ((k * 5) % 4) * 0.045) * (dentro ? 0.58 : 1) * (1 + Math.sin(t * 9 + k * 2.1) * 0.17 + Math.sin(t * 15.5 + k * 3.7) * 0.1), w = dentro ? 0.62 : 1; this.chamas.setMatrixAt(i, this.m.makeScale(w, h, w).setPosition(x + Math.sin(t * 6 + k) * 0.008, 0, dentro ? 0.02 : 0)); }
    this.chamas.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 14; i++) { const k = (t * 0.15 + i * 0.137) % 1, a = i * 2.4, r = 0.2 + ((i * 7) % 5) * 0.14; this.vapor.setMatrixAt(i, this.m.makeScale(0.5 + k, 1, 1).setPosition(Math.cos(a) * r + Math.sin(t * 0.7 + i) * 0.08, 0.15 + k * 1.25, Math.sin(a) * r)); this.vapor.setColorAt(i, this.c.setScalar(Math.sin(k * Math.PI) * 0.55)); }
    this.vapor.instanceMatrix.needsUpdate = true; this.vapor.instanceColor!.needsUpdate = true;
    for (let i = 0; i < 26; i++) { const k = (t * 0.55 + i * 0.381) % 1, a = i * 2.4, r = 0.62 - (i % 3) * 0.12, e = Math.sin(k * Math.PI) * (0.6 + (i % 4) * 0.28) + 0.001; this.bolhas.setMatrixAt(i, this.m.makeScale(e, 1, e).setPosition(Math.cos(a) * r * (1 - k * 0.3), 0, Math.sin(a) * r * (1 - k * 0.3))); }
    this.bolhas.instanceMatrix.needsUpdate = true;
  }
}
/** as jardineiras do deque: [x, z, comprimento, giro] */
const JARDINEIRAS: ReadonlyArray<readonly [number, number, number, number]> = [[2.55, 6.17, 0.75, 0], [4.7, 5.08, 3.1, 0], [6.68, 2.95, 2.4, Math.PI / 2]];
