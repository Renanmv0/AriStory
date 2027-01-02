import * as THREE from 'three';
import { nadar } from '../../core/aguaDoRio';
import { flat, pinturaAcesa, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir, juntarCores } from '../fundir';
import { haloDeLampada, pocaDeLuz, sombrasDeContato, tapete } from '../furniture';
import { Lote, quina } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { novaTextura, sorteio } from '../texturasDeChao';
import { PAREDAO } from './aquarios';
import { Obra, blocoDePedra, coracao, parede } from './construcao';
import { pedraDeMuro, tabua, tora, v3 } from './kit';
import { peixeParado } from './peixes';

/**
 * ================================================== A CASA GRANDE POR DENTRO: o gabinete do Seu Aquino
 *
 * Um gabinete de senhor sério (lambri escuro, lareira de pedra, poltronas de couro, a escrivaninha pesada) que um doido por
 * peixe foi tomando aos poucos: o aquário-parede atrás da mesa, as duas colunas, a GALERIA de retratos (os antepassados são
 * peixes), a estante de conchas, a vigia no chão com o rio passando embaixo, a maquete do condomínio.
 *
 * Convenção de interior: parede inteira só em `-X` e `-Z`; do lado da câmera, mureta. As medidas que a cena usa moram em
 * `GABINETE`.
 */
export const GABINETE = {
  meia: 6.6, fundo: 5.2, alto: 4.3, mureta: 0.5, porta: { x: 1.2 },
  /** o meio do vidro do aquário-parede */ aquario: 1.2,
  mesa: { x: 1.2, z: -1.75, l: 3.0, f: 1.15, topo: 0.98 }, dono: { x: 1.2, z: -2.78 }, nemesio: { x: 2.15, z: -1.72, giro: 0.32 },
  poltronas: [0.42, 1.98] as readonly number[], poltronaZ: 0.55, assento: 0.47,
  cavalos: { x: -2.95, z: -4.35 }, aguasVivas: { x: 5.55, z: -4.3 }, lareira: { z: -1.3 }, estante: { x: -5.05, l: 2.4 },
  vigia: { x: -2.9, z: 2.35, meia: 0.95 }, maquete: { x: 4.75, z: 2.3, l: 2.3, f: 1.7, topo: 0.78 }, cadeirao: { x: 3.7, z: -3.5 }, chaves: { x: 5.45 },
} as const;
const G = GABINETE, X = G.meia, Z = G.fundo;
const FIO = (): THREE.MeshToonMaterial => toon(P.chaleVidroAceso, { glow: 0.95 });

// ================================================================== a casca

export function cascaDoGabinete(): THREE.Group {
  const o = new Obra(), g = o.group, f = o.quadro(0, 0, -Z, 0), e = o.quadro(-X, 0, 0, Math.PI / 2), tinta = toon(P.gabineteParede), L = PAREDAO, a0 = G.aquario - L.l / 2 - 0.08, a1 = G.aquario + L.l / 2 + 0.08;
  parede(f, [[-X - 0.15, 0], [X + 0.15, 0], [X + 0.15, G.alto], [-X - 0.15, G.alto]], tinta, [[[a0, L.y0 - 0.1], [a1, L.y0 - 0.1], [a1, L.y1 + 0.1], [a0, L.y1 + 0.1]]], 0.3);
  parede(e, [[-Z, 0], [Z, 0], [Z, G.alto], [-Z, G.alto]], tinta, [], 0.3);
  /** o lambri de almofadas até 1,1 m, com o rodapé e o friso */
  const lambri = (q: THREE.Object3D, x0: number, x1: number, alto = 1.1): void => {
    const n = Math.max(1, Math.round((x1 - x0) / 0.82)), l = (x1 - x0) / n; tabua(q, x1 - x0, alto, 0.05, P.gabineteLambri, (x0 + x1) / 2, alto / 2, 0.025); tabua(q, x1 - x0, 0.16, 0.1, P.gabineteLambri, (x0 + x1) / 2, 0.08, 0.05); tabua(q, x1 - x0, 0.07, 0.14, P.gabineteLambriClaro, (x0 + x1) / 2, alto + 0.02, 0.07);
    for (let i = 0; i < n; i++) { const x = x0 + l * (i + 0.5); tabua(q, l - 0.16, alto - 0.38, 0.045, P.gabineteLambriClaro, x, alto / 2 + 0.05, 0.045); tabua(q, l - 0.3, alto - 0.52, 0.045, P.gabineteLambri, x, alto / 2 + 0.05, 0.06); }
  };
  lambri(f, -X, a0 - 0.18); lambri(f, a1 + 0.18, X); lambri(f, a0 - 0.18, a1 + 0.18, L.y0 - 0.24);
  const lz = -G.lareira.z; lambri(e, -Z, lz - 1.3); lambri(e, lz + 1.3, Z);
  // as vigas do alto, a cornija com o fio de luz, e as mãos-francesas
  for (const [q, h] of [[f, X], [e, Z]] as const) { tabua(q, h * 2, 0.3, 0.3, P.chaleViga, 0, G.alto - 0.13, 0.14); tabua(q, h * 2, 0.09, 0.2, P.gabineteLambriClaro, 0, G.alto - 0.42, 0.1); por(q, new THREE.BoxGeometry(h * 2 - 0.4, 0.03, 0.04), FIO(), 0, G.alto - 0.49, 0.17); }
  for (const x of [-X + 0.14, a0 - 0.42, a1 + 0.42, X - 0.14]) { tabua(f, 0.26, G.alto - 0.45, 0.2, P.chaleViga, x, (G.alto - 0.45) / 2, 0.1); }
  // ---- as muretas do lado da câmera e o vão da porta
  const p = G.porta.x, mur = (x0: number, x1: number): void => { por(g, new THREE.BoxGeometry(x1 - x0, G.mureta, 0.24), P.gabineteLambri, (x0 + x1) / 2, G.mureta / 2, Z + 0.1); tabua(g, x1 - x0 + 0.02, 0.07, 0.34, P.gabineteLambriClaro, (x0 + x1) / 2, G.mureta + 0.03, Z + 0.1); };
  mur(-X - 0.1, p - 0.85); mur(p + 0.85, X + 0.22); por(g, new THREE.BoxGeometry(0.24, G.mureta, Z * 2 - 0.06), P.gabineteLambri, X + 0.1, G.mureta / 2, 0); tabua(g, 0.34, 0.07, Z * 2 + 0.1, P.gabineteLambriClaro, X + 0.1, G.mureta + 0.034, -0.02);
  for (const s of [-1, 1]) { tabua(g, 0.14, 0.74, 0.38, P.chalePortaVerde, p + s * 0.85, 0.37, Z + 0.1); por(g, new THREE.SphereGeometry(0.075, 14, 10), P.ursaoOuro, p + s * 0.85, 0.81, Z + 0.1); }
  por(g, quina(1.4, 0.035, 0.7, 0.015), P.gabineteCouro, p, 0.017, Z - 0.5); por(g, peixeDeChapa(0.2, 0.006).rotateX(-Math.PI / 2), P.ursaoOuro, p, 0.037, Z - 0.48);
  return fundir(juntarCores(o.fechar('casca-do-gabinete')));
}

/** o peixinho de chapa (o brasão da casa): deitado no plano, o nariz no `+X` */
export function peixeDeChapa(r: number, grossura: number): THREE.BufferGeometry {
  const s = new THREE.Shape(); s.moveTo(r, 0); s.bezierCurveTo(r * 0.6, r * 0.62, -r * 0.3, r * 0.5, -r * 0.55, r * 0.06); s.lineTo(-r, r * 0.42); s.lineTo(-r * 0.86, 0); s.lineTo(-r, -r * 0.42); s.lineTo(-r * 0.55, -r * 0.06); s.bezierCurveTo(-r * 0.3, -r * 0.5, r * 0.6, -r * 0.62, r, 0);
  const olho = new THREE.Path(); olho.absarc(r * 0.55, r * 0.1, r * 0.075, 0, Math.PI * 2, true); s.holes.push(olho); return new THREE.ExtrudeGeometry(s, { depth: grossura, bevelEnabled: false, curveSegments: 12 });
}

// ================================================================== a galeria dos retratos

type Retrato = 'almirante' | 'baronesa' | 'poeta' | 'bebe' | 'casal' | 'magro';
/** os ANTEPASSADOS da casa, pintados a óleo: seis peixes muito distintos num atlas só (3 × 2) */
const QUEM: readonly Retrato[] = ['almirante', 'baronesa', 'poeta', 'bebe', 'casal', 'magro'];
function galeria(): THREE.CanvasTexture {
  const t = novaTextura('gabinete-galeria', 1, (c, s) => {
    const k = new THREE.Color(), css = (h: number, l = 0): string => `#${k.set(h).offsetHSL(0, 0, l).getHexString()}`, rnd = sorteio(2024), W = s / 3, H = s / 2;
    const peixe = (x: number, y: number, r: number, alto: number, cor: string, luz: string, sombra: string, risca?: (i: number) => string | null): void => {
      c.save(); c.translate(x, y); c.fillStyle = sombra; c.beginPath(); c.moveTo(-r * 0.7, 0); c.quadraticCurveTo(-r * 1.1, -alto * 0.9, -r * 1.45, -alto * 0.8); c.quadraticCurveTo(-r * 1.2, 0, -r * 1.45, alto * 0.8); c.quadraticCurveTo(-r * 1.1, alto * 0.9, -r * 0.7, 0); c.fill(); c.beginPath(); c.moveTo(-r * 0.5, -alto * 0.7); c.quadraticCurveTo(-r * 0.1, -alto * 1.65, r * 0.42, -alto * 0.8); c.fill(); c.beginPath(); c.moveTo(-r * 0.3, alto * 0.8); c.quadraticCurveTo(-r * 0.3, alto * 1.45, r * 0.2, alto * 0.9); c.fill();
      const g = c.createLinearGradient(0, -alto, 0, alto); g.addColorStop(0, sombra); g.addColorStop(0.35, cor); g.addColorStop(1, luz); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, alto, 0, 0, 7); c.fill();
      if (risca) { c.save(); c.clip(); for (let i = 0; i < 7; i++) { const q = risca(i); if (q) { c.fillStyle = q; c.beginPath(); c.ellipse(r * (0.62 - i * 0.27), 0, r * 0.07, alto * 1.1, 0, 0, 7); c.fill(); } } c.restore(); }
      c.strokeStyle = luz; c.globalAlpha = 0.5; c.lineWidth = r * 0.03; for (let i = 0; i < 26; i++) { const a = rnd() * r * 1.2 - r * 0.75, b = (rnd() - 0.5) * alto * 1.3; c.beginPath(); c.arc(a, b, r * 0.09, -1.2, 1.2); c.stroke(); } c.globalAlpha = 1;
      c.fillStyle = sombra; c.beginPath(); c.moveTo(r * 0.12, alto * 0.12); c.quadraticCurveTo(-r * 0.36, alto * 0.05, -r * 0.4, alto * 0.62); c.quadraticCurveTo(-r * 0.05, alto * 0.62, r * 0.12, alto * 0.12); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(r * 0.56, -alto * 0.2, r * 0.17, 0, 7); c.fill(); c.fillStyle = css(P.peixeOlho); c.beginPath(); c.arc(r * 0.6, -alto * 0.18, r * 0.105, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(r * 0.64, -alto * 0.26, r * 0.04, 0, 7); c.fill(); c.strokeStyle = css(P.peixeOlho); c.lineWidth = r * 0.045; c.lineCap = 'round'; c.beginPath(); c.arc(r * 0.98, alto * 0.02, r * 0.17, 1.8, 3.0); c.stroke(); c.restore();
    };
    QUEM.forEach((q, i) => {
      const x0 = (i % 3) * W, y0 = Math.floor(i / 3) * H, x = x0 + W * 0.52, y = y0 + H * 0.56, r = W * 0.34; c.save(); c.beginPath(); c.rect(x0, y0, W, H); c.clip();
      const fundo = [P.gabineteCouro, P.ursaoColete, P.ursaoTerno, P.aquarioMeio, P.gabineteLambriClaro, P.aquarioFundo][i], g = c.createRadialGradient(x, y, r * 0.2, x, y, H * 0.72); g.addColorStop(0, css(fundo, 0.16)); g.addColorStop(1, css(fundo, -0.09)); c.fillStyle = g; c.fillRect(x0, y0, W, H);
      c.globalAlpha = 0.13; for (let j = 0; j < 130; j++) { c.strokeStyle = rnd() < 0.5 ? '#ffffff' : '#1a1020'; c.lineWidth = s * (0.002 + rnd() * 0.004); const a = x0 + rnd() * W, b = y0 + rnd() * H, d = rnd() * 6; c.beginPath(); c.moveTo(a, b); c.lineTo(a + Math.cos(d) * W * 0.07, b + Math.sin(d) * W * 0.07); c.stroke(); } c.globalAlpha = 1;
      const ouro = css(P.ursaoOuro), preto = css(P.nemesioGravata);
      if (q === 'almirante') { peixe(x, y, r, r * 0.72, css(P.peixeCirurgiao), css(P.peixeNeon), css(P.ursaoTerno, -0.08)); c.fillStyle = preto; c.beginPath(); c.ellipse(x + r * 0.28, y - r * 0.72, r * 0.72, r * 0.2, -0.12, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + r * 0.26, y - r * 0.88, r * 0.42, r * 0.32, -0.12, Math.PI, 0); c.fill(); c.fillStyle = ouro; c.fillRect(x - r * 0.12, y - r * 0.86, r * 0.76, r * 0.08); c.beginPath(); c.arc(x + r * 0.28, y - r * 0.98, r * 0.09, 0, 7); c.fill(); for (let j = 0; j < 3; j++) { c.fillStyle = [css(P.chalePortaVermelha), ouro, css(P.gabineteCouro, 0.1)][j]; c.fillRect(x - r * 0.5 + j * r * 0.2, y + r * 0.2, r * 0.13, r * 0.17); c.fillStyle = ouro; c.beginPath(); c.arc(x - r * 0.435 + j * r * 0.2, y + r * 0.44, r * 0.075, 0, 7); c.fill(); } }
      else if (q === 'baronesa') { peixe(x, y, r * 0.96, r * 0.92, css(P.peixeListradoCauda), css(P.coralAmarelo), css(P.coralRoxo), (n) => (n % 2 ? css(P.coralRoxo) : null)); c.fillStyle = '#fffaf0'; for (let j = 0; j < 9; j++) { const a = 0.55 + j * 0.17; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.98 - r * 0.06, y + Math.sin(a) * r * 0.86, r * 0.07, 0, 7); c.fill(); } c.fillStyle = css(P.gabineteCouro); c.beginPath(); c.ellipse(x + r * 0.3, y - r * 0.98, r * 0.62, r * 0.13, 0.1, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + r * 0.26, y - r * 1.06, r * 0.32, r * 0.24, 0.1, Math.PI, 0); c.fill(); c.strokeStyle = css(P.coralLaranja); c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(x + r * 0.05, y - r * 1.12); c.quadraticCurveTo(x - r * 0.4, y - r * 1.65, x - r * 0.72, y - r * 1.1); c.stroke(); }
      else if (q === 'poeta') { peixe(x, y, r, r * 0.5, css(P.peixeBigode), css(P.peixeBigodeClaro), css(P.coralRoxo, -0.12)); c.strokeStyle = css(P.peixeBigodeClaro); c.lineWidth = r * 0.05; for (const d of [-1, 1, 2]) { c.beginPath(); c.moveTo(x + r * 0.9, y + r * 0.1); c.quadraticCurveTo(x + r * 1.15, y + r * (0.1 + d * 0.12), x + r * 1.02, y + r * (0.3 + d * 0.16)); c.stroke(); } c.fillStyle = css(P.chalePortaVermelha); c.beginPath(); c.ellipse(x + r * 0.16, y - r * 0.56, r * 0.5, r * 0.16, -0.25, 0, 7); c.fill(); c.beginPath(); c.arc(x + r * 0.1, y - r * 0.74, r * 0.055, 0, 7); c.fill(); c.strokeStyle = '#fffaf0'; c.lineWidth = r * 0.055; c.beginPath(); c.moveTo(x - r * 0.1, y + r * 0.95); c.quadraticCurveTo(x + r * 0.2, y + r * 0.5, x + r * 0.62, y + r * 0.46); c.stroke(); }
      else if (q === 'bebe') { peixe(x, y + r * 0.1, r * 0.62, r * 0.55, css(P.peixePalhaco), css(P.coralAmarelo), css(P.nemesioEscama, -0.12), (n) => (n === 1 || n === 4 ? '#ffffff' : null)); c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(x + r * 0.16, y - r * 0.42, r * 0.36, r * 0.24, 0.1, Math.PI, 0); c.fill(); for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(x - r * 0.16 + j * r * 0.13, y - r * 0.4, r * 0.08, 0, 7); c.fill(); } c.strokeStyle = css(P.coralRosa); c.lineWidth = r * 0.06; c.beginPath(); c.arc(x + r * 0.7, y + r * 0.24, r * 0.1, 0, 7); c.stroke(); }
      else if (q === 'casal') { peixe(x + r * 0.05, y - r * 0.42, r * 0.7, r * 0.48, css(P.peixeDisco), css(P.coralAmarelo), css(P.ursaoColete)); peixe(x + r * 0.15, y + r * 0.55, r * 0.7, r * 0.48, css(P.peixeDiscoRisco), css(P.aquarioLuz), css(P.gabineteCouro)); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - r * 0.1, y + r * 0.12); c.lineTo(x + r * 0.42, y + r * 0.14); c.lineTo(x - r * 0.5, y + r * 0.95); c.fill(); c.fillStyle = preto; c.fillRect(x + r * 0.12, y - r * 1.18, r * 0.36, r * 0.36); c.fillRect(x - r * 0.02, y - r * 0.88, r * 0.64, r * 0.09); }
      else { peixe(x, y, r * 1.02, r * 0.27, css(P.algaClara), css(P.aquarioLuz), css(P.algaFunda, -0.1), (n) => (n % 2 ? css(P.algaFunda) : null)); c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(x + r * 0.22, y + r * 0.2, r * 0.1, r * 0.4, 0, 0, 7); c.fill(); c.strokeStyle = ouro; c.lineWidth = r * 0.05; c.beginPath(); c.arc(x + r * 0.58, y - r * 0.06, r * 0.2, 0, 7); c.stroke(); }
      c.restore();
    });
  }, 1024); t.repeat.set(1, 1); return t;
}

/** um quadro da galeria: `l` × `a`, com a moldura dourada de três degraus; o `v` do retrato é recortado para não esticar */
function quadro(q: THREE.Object3D, quem: Retrato, x: number, y: number, l: number, a: number, atlas = galeria()): void {
  const i = QUEM.indexOf(quem), g = new THREE.PlaneGeometry(l, a), uv = g.attributes.uv, u0 = (i % 3) / 3, v0 = i < 3 ? 0.5 : 0, cabe = Math.min(1, (l / a) / (2 / 3)), cabeV = Math.min(1, (a / l) / 1.5); for (let j = 0; j < uv.count; j++) uv.setXY(j, u0 + (0.5 + (uv.getX(j) - 0.5) * cabe * 0.98) / 3, v0 + (0.5 + (uv.getY(j) - 0.5) * cabeV * 0.98 - (1 - cabeV) * 0.12) * 0.5);
  por(q, g, toon(0xffffff, { mapa: atlas, glow: 0 }), x, y, 0.085); for (const [d, z, cor] of [[0.05, 0.13, P.ursaoOuro], [0.12, 0.09, P.chaleLatao]] as const) { const e = 0.085; tabua(q, l + d * 2 + e, e, z, cor, x, y + a / 2 + d - 0.01, z / 2 + 0.01); tabua(q, l + d * 2 + e, e, z, cor, x, y - a / 2 - d + 0.01, z / 2 + 0.01); for (const s of [-1, 1]) tabua(q, e, a + d * 2 - e, z - 0.004, cor, x + s * (l / 2 + d - 0.01), y, z / 2 + 0.01); }
  por(q, quina(0.26, 0.075, 0.02, 0.008), P.ursaoOuro, x, y - a / 2 - 0.05, 0.15);
}

/** a parede da galeria: a lareira de pedra com o Almirante em cima, e os cinco retratos em volta */
export class ParedeDaGaleria {
  readonly group = new THREE.Group(); private readonly chamas: THREE.InstancedMesh; private readonly brilho: THREE.Sprite; private t = 0; private readonly m = new THREE.Matrix4();
  /** `atlas`: os retratos de outra família (os de lá, na Villa Koisa) */
  constructor(atlas?: THREE.CanvasTexture) {
    const g = this.group, c = new THREE.Group(), lz = 0; g.userData.peca = 'parede-da-galeria'; g.position.set(-X, 0, 0); g.rotation.y = Math.PI / 2; g.add(c); const x = -G.lareira.z + lz;
    blocoDePedra(c, 0.5, 1.32, 0.62, x - 0.95, 0, 0.31, 4); blocoDePedra(c, 0.5, 1.32, 0.62, x + 0.95, 0, 0.31, 7); por(c, new THREE.BoxGeometry(1.44, 0.34, 0.56), pedraDeMuro(), x, 1.15, 0.28); por(c, new THREE.BoxGeometry(1.42, 1.0, 0.06), P.chaleViga, x, 0.5, 0.05); por(c, quina(2.7, 0.07, 1.15, 0.025), P.chalePedraEscura, x, 0.036, 0.58); tabua(c, 2.7, 0.15, 0.78, P.chaleViga, x, 1.4, 0.38);
    // a grade de latão, a lenha, o que mora em cima da lareira (o relógio, as velas, o peixe de ouro) e os ferros
    for (const s of [-1, 1]) tora(c, v3(x + s * 0.46, 0.08, 0.34), v3(x + s * 0.46, 0.32, 0.42), 0.025, P.chaleLatao, { gomos: 7 }); for (const [a, b, y, r] of [[-0.42, 0.4, 0.19, 0.075], [-0.34, 0.42, 0.21, 0.065], [-0.3, 0.3, 0.33, 0.06]] as const) tora(c, v3(x + a, y, 0.24 + r), v3(x + b, y + 0.02, 0.36 - r), r, P.casacaClara, { comCasca: true, gomos: 8 });
    por(c, torneado([[0.0001, 0], [0.17, 0], [0.17, 0.04], [0.11, 0.08], [0.14, 0.14], [0.0001, 0.16]], 18), P.ursaoOuro, x, 1.475, 0.4); por(c, peixeDeChapa(0.26, 0.07).translate(0, 0, -0.035), P.ursaoOuro, x, 1.8, 0.4); tora(c, v3(x, 1.6, 0.4), v3(x, 1.72, 0.4), 0.02, P.ursaoOuro, { gomos: 7 });
    for (const s of [-1, 1]) { for (const [d, h] of [[0.62, 0.24], [0.8, 0.16], [0.98, 0.3]] as const) { por(c, torneado([[0.0001, 0], [0.06, 0], [0.06, 0.02], [0.02, 0.05], [0.045, 0.09], [0.0001, 0.09]], 12), P.ursaoOuro, x + s * d, 1.475, 0.4); por(c, new THREE.CylinderGeometry(0.03, 0.03, h, 10), P.ursaoCamisa, x + s * d, 1.56 + h / 2, 0.4); por(c, new THREE.SphereGeometry(0.02, 7, 6).scale(1, 1.9, 1), FIO(), x + s * d, 1.6 + h, 0.4); } const h = haloDeLampada(1.0, P.chaleVidroAceso, 0.3); h.position.set(x + s * 0.8, 1.85, 0.5); g.add(h); }
    for (let i = 0; i < 3; i++) tora(c, v3(x + 1.42 + i * 0.09, 0.04, 0.3), v3(x + 1.4 + i * 0.09, 0.85, 0.22), 0.012, i % 2 ? P.chaleLatao : P.chaleFerro, { gomos: 6 }); por(c, torneado([[0.0001, 0], [0.17, 0], [0.19, 0.24], [0.17, 0.24], [0.0001, 0.05]], 16), P.chaleLatao, x + 1.5, 0.01, 0.3);
    // a GALERIA
    quadro(c, 'almirante', x, 2.72, 1.5, 1.28, atlas); quadro(c, 'baronesa', x - 1.95, 2.72, 0.86, 1.18, atlas); quadro(c, 'poeta', x - 3.12, 2.2, 0.72, 0.98, atlas); quadro(c, 'bebe', x - 3.12, 3.32, 0.62, 0.56, atlas); quadro(c, 'casal', x - 4.28, 2.66, 0.9, 1.24, atlas); quadro(c, 'magro', x + 1.78, 2.68, 0.72, 1.04, atlas);
    for (const d of [-1.0, 0, 1.0]) { const l = pocaDeLuz(1.15, P.chaleVidroAceso, 0.14, true); l.position.set(x - 1.95 * d - (d > 0 ? 0.2 : 0), 2.75, 0.17); g.add(l); }
    fundir(juntarCores(c)); const p = pocaDeLuz(2.1, P.vipFogo, 0.34); p.position.set(x, 0.045, 1.6); g.add(p); this.brilho = haloDeLampada(1.8, P.vipFogo, 0.5); this.brilho.position.set(x, 0.5, 0.55); g.add(this.brilho);
    this.chamas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.1, 1, 8, 1, true).translate(0, 0.5, 0), flat(0xffffff), 14); this.chamas.name = 'chamas'; this.chamas.position.set(x, 0, 0); this.chamas.frustumCulled = false; this.chamas.userData.semSombra = true; const k = new THREE.Color(); for (let i = 0; i < 14; i++) this.chamas.setColorAt(i, k.set(i < 7 ? P.vipFogo : P.vipFogoClaro)); g.add(this.chamas); this.update(0);
  }
  update(dt: number): void { this.t += dt; const t = this.t; this.brilho.scale.setScalar(1.8 + Math.sin(t * 7) * 0.05 + Math.sin(t * 12.3) * 0.035); for (let i = 0; i < 14; i++) { const k = i % 7, d = i >= 7, h = (0.36 + (k === 3 ? 0.22 : ((k * 3) % 4) * 0.05)) * (d ? 0.55 : 1) * (1 + Math.sin(t * 8.5 + k * 2.1) * 0.16 + Math.sin(t * 14.5 + k * 3.7) * 0.1), w = d ? 0.62 : 1; this.chamas.setMatrixAt(i, this.m.makeScale(w, h, w).setPosition(-0.33 + k * 0.11 + Math.sin(t * 5 + k) * 0.01, 0.24, d ? 0.36 : 0.33)); } this.chamas.instanceMatrix.needsUpdate = true; }
}

// ================================================================== a escrivaninha, as poltronas e o cadeirão

export function mesaDoDono(): THREE.Group {
  const g = new THREE.Group(), M = G.mesa, h = M.topo; g.userData.peca = 'mesa-do-dono'; g.position.set(M.x, 0, M.z); const c1 = P.gabineteLambri, c2 = P.gabineteLambriClaro;
  // os dois gaveteiros, o painel da frente com o brasão, e o tampo de couro com o friso
  for (const s of [-1, 1]) { tabua(g, 0.82, h - 0.1, M.f - 0.16, c1, s * (M.l / 2 - 0.5), (h - 0.1) / 2 + 0.02, 0); for (const y of [0.24, 0.62]) { tabua(g, 0.66, 0.32, 0.04, c2, s * (M.l / 2 - 0.5), y, M.f / 2 - 0.07); tabua(g, 0.54, 0.2, 0.04, c1, s * (M.l / 2 - 0.5), y, M.f / 2 - 0.055); } for (const x of [-0.45, 0.45]) por(g, torneado([[0.05, 0], [0.06, 0.05], [0.04, 0.1], [0.055, 0.5], [0.04, 0.8], [0.06, 0.86]], 12), c2, s * (M.l / 2 - 0.5) + x, 0.02, M.f / 2 - 0.08); }
  tabua(g, M.l - 1.7, h - 0.2, 0.05, c2, 0, (h - 0.2) / 2 + 0.06, M.f / 2 - 0.16); tabua(g, M.l - 1.95, h - 0.42, 0.05, c1, 0, (h - 0.2) / 2 + 0.06, M.f / 2 - 0.14); por(g, peixeDeChapa(0.24, 0.03), P.ursaoOuro, 0.02, 0.52, M.f / 2 - 0.12); por(g, new THREE.TorusGeometry(0.33, 0.018, 7, 36), P.ursaoOuro, 0, 0.52, M.f / 2 - 0.11);
  por(g, quina(M.l, 0.09, M.f, 0.025), c1, 0, h - 0.045, 0); por(g, quina(M.l - 0.3, 0.014, M.f - 0.3, 0.005), P.gabineteCouro, 0, h + 0.004, 0); for (const z of [-1, 1]) por(g, new THREE.BoxGeometry(M.l - 0.34, 0.006, 0.02), P.ursaoOuro, 0, h + 0.011, z * (M.f / 2 - 0.19)); for (const x of [-1, 1]) por(g, new THREE.BoxGeometry(0.02, 0.006, M.f - 0.402), P.ursaoOuro, x * (M.l / 2 - 0.19), h + 0.0105, 0);
  // o abajur de banqueiro
  const ax = -1.1, az = -0.12; por(g, torneado([[0.0001, 0], [0.13, 0], [0.14, 0.025], [0.05, 0.05], [0.022, 0.07], [0.022, 0.38], [0.0001, 0.38]], 18), P.ursaoOuro, ax, h, az); const cup = new THREE.CylinderGeometry(0.105, 0.105, 0.44, 18, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2); por(g, cup, toon(P.gabineteCouro, { doubleSide: true, glow: 0.35 }), ax, h + 0.36, az + 0.02); for (const s of [-1, 1]) por(g, new THREE.CircleGeometry(0.105, 14, 0, Math.PI).rotateY(s * Math.PI / 2), toon(P.gabineteCouro, { doubleSide: true, glow: 0.35 }), ax + s * 0.22, h + 0.36, az + 0.02); por(g, new THREE.CapsuleGeometry(0.03, 0.3, 4, 8).rotateZ(Math.PI / 2), FIO(), ax, h + 0.385, az + 0.02); const hl = haloDeLampada(1.0, P.chaleVidroAceso, 0.42); hl.position.set(ax, h + 0.34, az + 0.1); g.add(hl); const pl = pocaDeLuz(0.62, P.chaleVidroAceso, 0.42); pl.position.set(ax + 0.05, h + 0.034, az + 0.12); g.add(pl);
  // o telefone de disco, a papelada com o carimbo, a caneta, a lupa e a xícara
  const tx = -0.62, tz = -0.24; por(g, quina(0.27, 0.09, 0.2, 0.03), P.ursaoColete, tx, h + 0.05, tz); por(g, new THREE.CylinderGeometry(0.065, 0.075, 0.03, 18), P.ursaoCamisa, tx, h + 0.105, tz + 0.02); por(g, new THREE.CylinderGeometry(0.028, 0.028, 0.012, 14), P.ursaoOuro, tx, h + 0.125, tz + 0.02); for (const s of [-1, 1]) por(g, new THREE.SphereGeometry(0.045, 12, 8), P.ursaoColete, tx + s * 0.13, h + 0.15, tz - 0.05); por(g, new THREE.CapsuleGeometry(0.022, 0.24, 4, 8).rotateZ(Math.PI / 2), P.ursaoColete, tx, h + 0.175, tz - 0.05);
  for (let i = 0; i < 5; i++) por(g, quina(0.3, 0.007, 0.4, 0.002), i % 2 ? P.ursaoCamisa : P.vipLinho, -0.12 + i * 0.006, h + 0.016 + i * 0.008, 0.08).rotation.y = (i - 2) * 0.07; por(g, torneado([[0.0001, 0], [0.045, 0], [0.045, 0.025], [0.018, 0.05], [0.03, 0.1], [0.0001, 0.12]], 14), P.gabineteLambriClaro, -0.02, h + 0.055, 0.14); tora(g, v3(-0.26, h + 0.065, 0.2), v3(-0.14, h + 0.07, -0.02), 0.009, P.ursaoOuro, { gomos: 6 });
  por(g, new THREE.TorusGeometry(0.075, 0.011, 7, 22).rotateX(Math.PI / 2), P.ursaoOuro, 0.24, h + 0.022, 0.26); tora(g, v3(0.3, h + 0.022, 0.31), v3(0.4, h + 0.022, 0.4), 0.014, P.gabineteLambriClaro, { gomos: 7 }); por(g, torneado([[0.0001, 0], [0.085, 0], [0.095, 0.012], [0.03, 0.012], [0.034, 0.02], [0.055, 0.05], [0.058, 0.085], [0.05, 0.085], [0.0001, 0.07]], 18), P.ursaoCamisa, 0.28, h + 0.01, -0.22);
  // a pilha de livros sobre peixe, com um peixe de vidro segurando
  for (const [i, k] of [P.chalePortaAzul, P.ursaoColete, P.gabineteCouro].entries()) { por(g, quina(0.36, 0.055, 0.26, 0.012), k, -1.18, h + 0.04 + i * 0.057, 0.3).rotation.y = i * 0.18 - 0.1; } por(g, peixeDeChapa(0.085, 0.045).translate(0, 0, -0.02), P.coralLaranja, -1.17, h + 0.24, 0.3).rotation.y = 0.5;
  return fundir(juntarCores(g));
}

/** a poltrona de couro capitonê (de costas para a câmera): `x`, `z` e para onde olha */
function poltrona(g: THREE.Object3D, x: number, z: number, giro: number, cor: number, k = 1): THREE.Group {
  const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = giro; q.scale.setScalar(k); g.add(q);
  por(q, quina(0.8, 0.2, 0.76, 0.07), cor, 0, 0.26, 0.02); por(q, quina(0.62, 0.14, 0.66, 0.06), cor, 0, 0.41, 0.07); const e = por(q, quina(0.84, 0.72, 0.2, 0.09), cor, 0, 0.68, -0.36); e.rotation.x = -0.12;
  for (const s of [-1, 1]) { por(q, quina(0.16, 0.36, 0.74, 0.07), cor, s * 0.41, 0.44, 0.02); por(q, new THREE.CylinderGeometry(0.085, 0.085, 0.74, 14).rotateX(Math.PI / 2), cor, s * 0.42, 0.61, 0.02); por(q, new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12).rotateX(Math.PI / 2), P.ursaoOuro, s * 0.42, 0.61, 0.395); for (const d of [-0.3, 0.32]) por(q, torneado([[0.0001, 0], [0.03, 0], [0.05, 0.06], [0.04, 0.16], [0.0001, 0.16]], 10), P.gabineteLambriClaro, s * 0.33, 0, d); }
  for (const [a, b] of [[-0.24, 0.86], [0, 0.86], [0.24, 0.86], [-0.12, 0.7], [0.12, 0.7], [-0.24, 0.54], [0, 0.54], [0.24, 0.54]] as const) for (const s of [-1, 1]) por(q, new THREE.SphereGeometry(0.016, 8, 6), P.ursaoOuro, a, b, -0.36 + (0.68 - b) * -0.12 + s * 0.102);
  return q;
}

/** as duas poltronas das visitas, o tapete, e o cadeirão do dono virado para o aquário (com a banqueta) */
export function assentosDoGabinete(): THREE.Object3D[] {
  const g = new THREE.Group(); g.userData.peca = 'assentos-do-gabinete'; for (const x of G.poltronas) poltrona(g, x, G.poltronaZ, Math.PI, P.ursaoColete); const c = poltrona(g, G.cadeirao.x, G.cadeirao.z, Math.PI - 0.25, P.gabineteCouro, 1.32); por(c, quina(0.5, 0.05, 0.4, 0.022), P.coralLaranja, 0.02, 0.5, 0.06).rotation.y = 0.12;
  const b = new THREE.Group(); b.position.set(G.cadeirao.x - 0.3, 0, G.cadeirao.z - 1.0); g.add(b); por(b, quina(0.6, 0.18, 0.42, 0.07), P.gabineteCouro, 0, 0.3, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) tora(b, v3(x * 0.22, 0, z * 0.13), v3(x * 0.2, 0.22, z * 0.12), 0.022, P.gabineteLambriClaro, { gomos: 7 });
  const t = tapete(4.6, 3.6, P.gabineteTapete); t.position.set(G.mesa.x, 0.004, -0.35);
  return [fundir(juntarCores(g)), t, sombrasDeContato([{ x: G.mesa.x, y: 0.055, z: G.mesa.z, largura: 3.7, fundura: 1.8 }, ...G.poltronas.map((x) => ({ x, y: 0.055, z: G.poltronaZ, largura: 1.25, fundura: 1.25 })), { x: G.cadeirao.x, y: 0.024, z: G.cadeirao.z, largura: 1.6, fundura: 1.6 }, { x: G.maquete.x, y: 0.024, z: G.maquete.z, largura: 2.9, fundura: 2.3 }, { x: G.estante.x, y: 0.024, z: -Z + 0.3, largura: 3.0, fundura: 1.0 }, { x: -X + 0.5, y: 0.024, z: G.lareira.z, largura: 1.6, fundura: 3.4 }])];
}

// ================================================================== a estante, o quadro das chaves e as miudezas

const CORES_DE_LIVRO = [P.chalePortaAzul, P.ursaoColete, P.gabineteCouro, P.chalePortaAmarela, P.vipLinho, P.chalePortaVermelha, P.ursaoTerno, P.coralRoxo];
export function estanteDoGabinete(): THREE.Group {
  const o = new Obra(), g = o.group, E = G.estante, h = 2.9, z = -Z + 0.27, x0 = E.x - E.l / 2, rnd = sorteio(808); tabua(g, E.l, h, 0.05, P.gabineteLambri, E.x, h / 2, -Z + 0.1); for (const s of [-1, 0, 1]) tabua(g, 0.08, h, 0.44, P.gabineteLambri, E.x + s * (E.l / 2 - 0.04), h / 2, z + 0.03); tabua(g, E.l + 0.16, 0.12, 0.56, P.gabineteLambriClaro, E.x, h + 0.04, z + 0.05); tabua(g, E.l + 0.08, 0.14, 0.52, P.gabineteLambriClaro, E.x, 0.07, z + 0.05);
  for (const y of [0.62, 1.16, 1.7, 2.24]) tabua(g, E.l - 0.1, 0.05, 0.4, P.gabineteLambriClaro, E.x, y, z + 0.04); for (const s of [-1, 1]) { tabua(g, E.l / 2 - 0.12, 0.42, 0.04, P.gabineteLambriClaro, E.x + s * E.l / 4, 0.38, z + 0.23); por(g, new THREE.SphereGeometry(0.028, 9, 7), P.ursaoOuro, E.x + s * 0.12, 0.38, z + 0.265); }
  const livros = (xa: number, xb: number, y: number): void => { let x = xa; while (x < xb - 0.03) { const l = 0.045 + rnd() * 0.05, a = 0.27 + rnd() * 0.12, c = CORES_DE_LIVRO[Math.floor(rnd() * 8)]; if (x + l > xb) break; por(g, quina(l, a, 0.24, 0.008), c, x + l / 2, y + a / 2, z + 0.06); if (rnd() < 0.5) por(g, new THREE.BoxGeometry(l + 0.003, 0.02, 0.243), P.ursaoOuro, x + l / 2, y + a * 0.74, z + 0.06); x += l + 0.004; } };
  const e = x0 + 0.1, m = E.x; livros(e, m - 0.45, 0.645); livros(m + 0.08, m + 1.05, 0.645); livros(m + 0.42, m + 1.08, 1.185); livros(e, m - 0.08, 1.725); livros(m + 0.08, m + 0.55, 2.265);
  const vieira = (x: number, y: number, r: number, cor: number, gx = -0.25): void => { const q = new THREE.CircleGeometry(1, 26, 0.25, Math.PI - 0.5), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), d = Math.hypot(p.getX(i), p.getY(i)); p.setZ(i, Math.sin(d * 1.6) * 0.22 + Math.cos(a * 18) * 0.05 * d); } q.computeVertexNormals(); const k = por(g, q, toon(cor, { doubleSide: true }), x, y, z + 0.08); k.scale.setScalar(r); k.rotation.x = gx; };
  vieira(m - 0.26, 0.65, 0.2, P.coralRosa); vieira(e + 0.24, 1.19, 0.24, P.coralLaranja); vieira(m - 0.9 + 0.62, 1.19, 0.17, P.coralAmarelo); vieira(m + 0.78, 2.27, 0.22, P.coralRoxo); por(g, torneado([[0.0001, 0], [0.1, 0], [0.13, 0.12], [0.1, 0.22], [0.05, 0.25], [0.0001, 0.25]], 16), toon(P.chaleVidro, { opacity: 0.35 }), m + 0.25, 1.19, z + 0.06).userData.semSombra = true;
  // o navio na garrafa, o búzio e o polvo de bronze
  const gx = m - 0.6, gy = 2.35; const gr = por(g, new THREE.CapsuleGeometry(0.12, 0.3, 6, 16).rotateZ(Math.PI / 2), toon(P.chaleVidro, { opacity: 0.3 }), gx, gy + 0.03, z + 0.06); gr.userData.semSombra = true; gr.name = 'garrafa'; tora(g, v3(gx + 0.26, gy + 0.03, z + 0.06), v3(gx + 0.38, gy + 0.03, z + 0.06), 0.035, P.gabineteLambriClaro, { gomos: 9 }); por(g, quina(0.2, 0.05, 0.07, 0.02), P.gabineteLambriClaro, gx - 0.02, gy - 0.02, z + 0.06); for (const d of [-0.05, 0.03]) por(g, new THREE.ConeGeometry(0.05, 0.12, 3).scale(1, 1, 0.2), P.ursaoCamisa, gx + d, gy + 0.06, z + 0.06); for (const d of [-0.12, 0.12]) tabua(g, 0.03, 0.05, 0.16, P.gabineteLambriClaro, gx + d, gy - 0.075, z + 0.06);
  const pb = v3(m + 0.24, 1.3, z + 0.06); for (let i = 0; i < 5; i++) por(g, new THREE.SphereGeometry(0.03, 9, 7), [P.coralRosa, P.coralAmarelo, P.aquarioClaro, P.coralRoxo, P.vipLinho][i], pb.x + Math.cos(i * 1.3) * 0.045, 1.235 + (i > 2 ? 0.05 : 0), pb.z + Math.sin(i * 1.3) * 0.045);
  por(g, new THREE.BoxGeometry(E.l - 0.2, 0.025, 0.03), FIO(), E.x, h - 0.05, z + 0.22);
  // ---- o QUADRO DAS CHAVES, do lado do aquário: um gancho de coração para cada chalé
  const f = o.quadro(G.chaves.x + 0.02, 1.95, -Z + 0.02, 0); por(f, quina(1.1, 0.95, 0.06, 0.02), P.gabineteLambriClaro, 0, 0.25, 0.03); por(f, quina(0.96, 0.81, 0.03, 0.01), P.gabineteCouro, 0, 0.25, 0.055); for (let i = 0; i < 6; i++) { const x = -0.32 + (i % 3) * 0.32, y = 0.47 - Math.floor(i / 3) * 0.38; por(f, coracao(0.052, 0.03), P.ursaoOuro, x, y, 0.08); if (i === 5) continue; tora(f, v3(x, y - 0.03, 0.1), v3(x, y - 0.17, 0.1), 0.01, P.chaleLatao, { gomos: 6 }); por(f, new THREE.TorusGeometry(0.035, 0.009, 6, 14), P.chaleLatao, x, y - 0.06, 0.1); por(f, new THREE.BoxGeometry(0.04, 0.012, 0.012), P.chaleLatao, x + 0.022, y - 0.155, 0.1); por(f, new THREE.BoxGeometry(0.03, 0.012, 0.012), P.chaleLatao, x + 0.018, y - 0.13, 0.1); }
  // ---- o porta-guarda-chuva de rede e o cabideiro com o chapéu-coco dele
  const cx = -1.1, cz = Z - 0.55; por(g, torneado([[0.0001, 0], [0.2, 0], [0.2, 0.05], [0.05, 0.09], [0.035, 0.2], [0.035, 1.75], [0.0001, 1.8]], 14), P.chaleToraEscura, cx, 0, cz); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; tora(g, v3(cx, 1.6, cz), v3(cx + Math.cos(a) * 0.2, 1.72, cz + Math.sin(a) * 0.2), 0.016, P.ursaoOuro, { gomos: 6 }); } por(g, torneado([[0.27, 0], [0.28, 0.015], [0.17, 0.03], [0.165, 0.12], [0.11, 0.19], [0.0001, 0.21]], 22), P.ursaoSapato, cx, 1.8, cz); por(g, new THREE.CylinderGeometry(0.171, 0.172, 0.04, 22, 1, true), P.ursaoColete, cx, 1.855, cz);
  // ---- as palmeiras de vaso
  const v = o.quadro(0, 0, 0); for (const [x, zz, k] of [[-X + 0.55, Z - 0.6, 1.15], [X - 0.5, 0.35, 0.9]] as const) { por(g, torneado([[0.0001, 0], [0.18, 0], [0.27, 0.3], [0.29, 0.44], [0.24, 0.44], [0.0001, 0.4]], 18), P.chalePortaAzul, x, 0, zz); por(g, new THREE.TorusGeometry(0.262, 0.016, 6, 24).rotateX(Math.PI / 2), P.ursaoOuro, x, 0.28, zz); for (let i = 0; i < 17; i++) { const b = i * 2.4, d = i / 17; o.folha(v, v3(x + Math.cos(b) * 0.08, 0.44, zz + Math.sin(b) * 0.08), new THREE.Euler(-0.2 - d * 0.85, Math.PI / 2 - b, 0, 'YXZ'), k * (1.05 - d * 0.35), i % 3 ? P.leafMid : P.leafDark); } }
  return fundir(juntarCores(o.fechar('estante-do-gabinete')));
}

// ================================================================== a maquete do condomínio

/** a MAQUETE: o rio de resina, a cachoeira, a casa grande, os seis chalés, o VIP e a janelinha acesa do último */
export class Maquete {
  readonly group = new THREE.Group(); private readonly acesa: THREE.Sprite; private t = 0;
  constructor() {
    const g = this.group, M = G.maquete; g.userData.peca = 'maquete'; g.position.set(M.x, 0, M.z); const c = new THREE.Group(); g.add(c); const y = M.topo, rio = (z: number): number => Math.sin(z * 2.6 + 0.5) * 0.11;
    for (const s of [-1, 1]) for (const d of [-1, 1]) por(c, torneado([[0.0001, 0], [0.04, 0], [0.06, 0.08], [0.035, 0.2], [0.05, y - 0.14], [0.0001, y - 0.14]], 12), P.gabineteLambriClaro, s * (M.l / 2 - 0.14), 0, d * (M.f / 2 - 0.14)); por(c, quina(M.l, 0.14, M.f, 0.03), P.gabineteLambri, 0, y - 0.07, 0); for (const s of [-1, 1]) { por(c, new THREE.BoxGeometry(M.l, 0.075, 0.035), P.ursaoOuro, 0, y + 0.03, s * (M.f / 2 - 0.02)); por(c, new THREE.BoxGeometry(0.035, 0.072, M.f - 0.08), P.ursaoOuro, s * (M.l / 2 - 0.02), y + 0.03, 0); }
    // o terreno, com o rio cavado e pintado
    const t = new THREE.PlaneGeometry(M.l - 0.06, M.f - 0.06, 84, 52).rotateX(-Math.PI / 2), p = t.attributes.position, cor = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.abs(x - rio(z)), morro = Math.exp(-((x - rio(z)) ** 2) * 14) * Math.exp(-((z + 0.76) ** 2) * 60) * 0.2; p.setY(i, y + 0.012 + Math.min(1, Math.max(0, (d - 0.1) * 9)) * 0.045 + (Math.sin(x * 7) * Math.cos(z * 6) * 0.008) + morro); k.set(d < 0.115 && morro < 0.05 ? P.aquarioMeio : d < 0.16 ? P.aquarioAreia : morro > 0.05 ? P.chalePedra : Math.sin(x * 9 + z * 5) > 0.3 ? P.gramaDaSerra : P.leafMid); cor.set([k.r, k.g, k.b], i * 3); } t.setAttribute('color', new THREE.BufferAttribute(cor, 3)); t.computeVertexNormals(); por(c, t, toon(0xffffff, { corPorVertice: true }));
    por(c, new THREE.PlaneGeometry(0.17, 0.24), P.aquarioLuz, rio(-0.7), y + 0.12, -0.655).rotation.x = -0.45;
    const casinha = (x: number, z: number, r: number, e: number, telha: number, porta: number, cora = false): void => { const q = new THREE.Group(); q.position.set(x, y + 0.055, z); q.rotation.y = r; q.scale.setScalar(e); c.add(q); por(q, new THREE.CylinderGeometry(0.1155, 0.1155, 0.17, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(0.95, 1.25, 1), telha, 0, 0.07, 0); por(q, new THREE.CylinderGeometry(0.1, 0.1, 0.176, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(0.9, 1.2, 1), P.chaleTabua, 0, 0.062, 0.002); por(q, new THREE.BoxGeometry(0.035, 0.06, 0.01), porta, -0.018, 0.035, 0.09); por(q, new THREE.BoxGeometry(0.03, 0.03, 0.01), FIO(), 0.03, 0.045, 0.09); if (cora) por(q, coracao(0.03, 0.012), P.chalePortaVermelha, 0, 0.115, 0.086); };
    // (o do coração é o primeiro, em vermelho; o último, no canto, tem a luz acesa)
    casinha(-0.52, 0.02, 0.7, 1.25, P.chalePortaVermelha, P.chalePortaVermelha, true); casinha(-0.74, 0.42, 0.5, 1, P.gabineteLambri, P.chalePortaAzul); casinha(-0.44, 0.62, 0.2, 1, P.gabineteCouro, P.chalePortaAmarela); casinha(0.5, 0.3, -0.4, 1, P.gabineteLambri, P.chalePortaVerde); casinha(0.62, 0.62, -0.3, 1, P.ursaoTerno, P.chalePortaAzul); casinha(0.95, -0.55, -0.2, 1, P.nemesioGravata, P.nemesioGravata);
    // a casa grande por cima do rio, e o VIP com o jardim no telhado
    const q = new THREE.Group(); q.position.set(rio(-0.32), y + 0.05, -0.32); c.add(q); for (const s of [-1, 1]) por(q, new THREE.BoxGeometry(0.11, 0.16, 0.2), P.chalePedra, s * 0.2, 0.08, 0); por(q, new THREE.BoxGeometry(0.52, 0.06, 0.24), P.chaleTabua, 0, 0.17, 0); por(q, new THREE.CylinderGeometry(0.24, 0.24, 0.25, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1.25, 0.95, 1), P.gabineteLambri, 0, 0.3, 0); por(q, new THREE.CylinderGeometry(0.17, 0.17, 0.257, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1.2, 0.92, 1), FIO(), 0, 0.29, 0);
    const vp = new THREE.Group(); vp.position.set(0.72, y + 0.05, -0.12); vp.rotation.y = -0.35; c.add(vp); por(vp, new THREE.BoxGeometry(0.3, 0.12, 0.2), P.vipCedro, 0, 0.06, 0); por(vp, new THREE.BoxGeometry(0.34, 0.025, 0.24), P.vipAco, 0, 0.13, 0); por(vp, new THREE.BoxGeometry(0.27, 0.02, 0.17), P.leafLight, 0, 0.147, 0); por(vp, new THREE.BoxGeometry(0.17, 0.075, 0.01), FIO(), 0, 0.06, 0.102); por(vp, coracao(0.026, 0.012), P.ursaoOuro, 0, 0.19, 0);
    // a floresta de paninho, num lote; a ponte e um castor de chumbo
    const mata = new Lote(new THREE.ConeGeometry(1, 2.1, 7).translate(0, 1.05, 0), toon(0xffffff)), rnd = sorteio(1912), Q = new THREE.Quaternion(); for (let i = 0; i < 74; i++) { const x = (rnd() - 0.5) * (M.l - 0.24), z = (rnd() - 0.5) * (M.f - 0.22); if (Math.abs(x - rio(z)) < 0.3 || [[-0.52, 0.02], [-0.74, 0.42], [-0.44, 0.62], [0.5, 0.3], [0.62, 0.62], [0.95, -0.55], [0.72, -0.12]].some(([a, b]) => Math.hypot(a - x, b - z) < 0.22 || (x > a && z > b && x - a < 0.24 && z - b < 0.24))) continue; mata.por(null, v3(x, y + 0.05, z), Q, 0.04 + rnd() * 0.03, [P.pinheiroAltoMeio, P.pinheiroAltoClaro, P.leafDark][i % 3]); } mata.montar(g);
    tabua(c, 0.36, 0.018, 0.07, P.chaleTabua, rio(0.42), y + 0.085, 0.42); por(c, new THREE.SphereGeometry(0.028, 10, 8).scale(1, 1, 1.3), P.chaleLatao, rio(0.62) + 0.17, y + 0.085, 0.64);
    fundir(juntarCores(c)); this.acesa = haloDeLampada(0.34, P.chaleVidroAceso, 0.8); this.acesa.position.set(0.97, y + 0.12, -0.42); g.add(this.acesa); const l = pocaDeLuz(1.3, P.chaleVidroAceso, 0.16); l.position.y = y + 0.24; g.add(l);
  }
  /** a janelinha do último chalé pisca de vez em quando (ninguém explica) */
  update(dt: number): void { this.t += dt; const k = (this.t * 0.11) % 1; this.acesa.visible = !(k > 0.62 && k < 0.66) && !(k > 0.68 && k < 0.7); }
}

// ================================================================== a vigia: o rio embaixo do chão

function correnteza(): THREE.CanvasTexture {
  const t = novaTextura('gabinete-rio', 1, (c, s) => { const k = new THREE.Color(), css = (h: number): string => `#${k.set(h).getHexString()}`, rnd = sorteio(55); c.fillStyle = css(P.aquarioMeio); c.fillRect(0, 0, s, s); for (let i = 0; i < 70; i++) { const x = rnd() * s, y = rnd() * s, l = s * (0.08 + rnd() * 0.2); c.strokeStyle = i % 3 ? 'rgba(127,220,224,0.5)' : 'rgba(255,255,255,0.65)'; c.lineWidth = s * (0.004 + rnd() * 0.008); c.lineCap = 'round'; for (const d of [-s, 0, s]) { c.beginPath(); c.moveTo(x + Math.sin(y * 0.02) * 6, y + d); c.quadraticCurveTo(x + s * 0.02, y + d + l / 2, x, y + d + l); c.stroke(); } } }, 512);
  t.repeat.set(1, 1); return t;
}
/** a VIGIA no chão: o vidro no aro de latão, e as carpas subindo o rio por baixo dos pés (o furo do piso é da cena) */
export class Vigia {
  readonly group = new THREE.Group(); private readonly agua: THREE.CanvasTexture; private readonly m: THREE.InstancedMesh; private readonly nado: THREE.InstancedBufferAttribute; private t = 0; private readonly M = new THREE.Matrix4(); private readonly Q = new THREE.Quaternion(); private readonly E = new THREE.Euler(); private readonly V = new THREE.Vector3(); private readonly S = new THREE.Vector3(0.2, 0.2, 0.2);
  constructor() {
    const g = this.group, R = G.vigia.meia, c = new THREE.Group(); g.userData.peca = 'vigia'; g.position.set(G.vigia.x, 0, G.vigia.z); g.add(c);
    for (const s of [-1, 1]) { por(c, new THREE.BoxGeometry(R * 2 + 0.24, 0.07, 0.16), P.chaleLatao, 0, 0.02, s * (R + 0.03)); por(c, new THREE.BoxGeometry(0.16, 0.066, R * 2 - 0.1), P.chaleLatao, s * (R + 0.03), 0.02, 0); por(c, new THREE.BoxGeometry(R * 2 + 0.1, 0.62, 0.05), P.chaleToraEscura, 0, -0.33, s * (R + 0.03)); por(c, new THREE.BoxGeometry(0.05, 0.62, R * 2 + 0.008), P.chaleToraEscura, s * (R + 0.03), -0.33, 0); for (const d of [-0.8, -0.4, 0, 0.4, 0.8]) { por(c, new THREE.SphereGeometry(0.022, 8, 6), P.ursaoOuro, d, 0.058, s * (R + 0.04)); por(c, new THREE.SphereGeometry(0.022, 8, 6), P.ursaoOuro, s * (R + 0.04), 0.055, d); } }
    fundir(juntarCores(c)); this.agua = correnteza().clone(); this.agua.needsUpdate = true; const a = por(g, new THREE.PlaneGeometry(R * 2 + 0.05, R * 2 + 0.05).rotateX(-Math.PI / 2), pinturaAcesa(this.agua), 0, -0.6, 0); a.name = 'rio-de-baixo'; a.userData.semSombra = true;
    const geo = peixeParado('carpa').geometry; this.nado = new THREE.InstancedBufferAttribute(new Float32Array(6), 2); geo.setAttribute('aNado', this.nado); this.m = new THREE.InstancedMesh(geo, nadar(), 3); this.m.name = 'carpas'; this.m.frustumCulled = false; this.m.userData.semSombra = true; g.add(this.m);
    const v = por(g, new THREE.PlaneGeometry(R * 2, R * 2).rotateX(-Math.PI / 2), toon(P.aquarioLuz, { opacity: 0.16, glow: 0.4 }), 0, 0.012, 0); v.name = 'vidro-da-vigia'; v.userData.semSombra = true; v.renderOrder = 3; for (const [x, w] of [[-0.5, 0.14], [-0.28, 0.05]] as const) { const b = por(g, new THREE.ShapeGeometry(new THREE.Shape([[x, -0.8], [x + w, -0.8], [x + w + 0.75, 0.8], [x + 0.75, 0.8]].map(([p, q]) => new THREE.Vector2(p, q)))).rotateX(-Math.PI / 2), toon(0xffffff, { opacity: 0.2, glow: 1 }), 0, 0.018, 0); b.userData.semSombra = true; b.renderOrder = 4; } this.update(0);
  }
  update(dt: number): void { this.t += dt; const t = this.t; this.agua.offset.y = (t * 0.16) % 1; for (let i = 0; i < 3; i++) { const x = -0.5 + i * 0.5 + Math.sin(t * 0.5 + i * 2) * 0.09, z = Math.sin(t * 0.27 + i * 1.9) * 0.55, vz = Math.cos(t * 0.27 + i * 1.9); this.Q.setFromEuler(this.E.set(0, Math.PI + Math.cos(t * 0.5 + i * 2) * 0.22, 0)); this.m.setMatrixAt(i, this.M.compose(this.V.set(x, -0.4 - (i % 2) * 0.06, z), this.Q, this.S)); this.nado.setXY(i, t * (5.5 - vz * 1.5) + i, 0.13); } this.m.instanceMatrix.needsUpdate = this.nado.needsUpdate = true; }
}

// ================================================================== a chave do chalé do coração

/** a CHAVE de verdade, com o chaveirinho de coração (cabe na pata dele e na mão da câmera) */
export function chaveDoCoracao(): THREE.Group {
  const g = new THREE.Group(); g.userData.peca = 'chave-do-coracao'; por(g, new THREE.CylinderGeometry(0.014, 0.014, 0.2, 10), P.ursaoOuro, 0, 0.04, 0); por(g, new THREE.TorusGeometry(0.045, 0.014, 8, 20), P.ursaoOuro, 0, 0.185, 0); for (const y of [-0.045, -0.012]) por(g, new THREE.BoxGeometry(0.05, 0.018, 0.018), P.ursaoOuro, 0.028, y, 0); const c = por(g, coracao(0.075, 0.035).translate(0, 0, -0.017), P.chalePortaVermelha, 0.02, 0.33, 0); c.rotation.z = -0.15; por(g, new THREE.TorusGeometry(0.02, 0.005, 6, 12), P.ursaoOuro, 0.004, 0.243, 0); return fundir(juntarCores(g));
}
