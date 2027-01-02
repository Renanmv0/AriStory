import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { flat, toon } from '../../core/materials';
import { chaveiro } from '../chaveiros';
import { fundir, juntarCores } from '../fundir';
import { claridadeDaJanela, edredom, haloDeLampada, pocaDeLuz, sombrasDeContato, tapete } from '../furniture';
import { Lote, quina } from '../lojaDeRoupas';
import { por, tapeteRedondo, torneado } from '../moveisDaBoutique';
import { abajurDePe } from '../moveisDaCasa';
import { matelasse, tramaDeTecido } from '../texturasDeCasa';
import { novaTextura, sorteio } from '../texturasDeChao';
import { Obra, coracao, parede, paredeDeTabuas } from './construcao';
import { pedraDeMuro, tabua, tora, v3 } from './kit';
import { torneiraDePeixe } from './peixesDoAquino';

/**
 * ================================================== O CHALÉ VIP POR DENTRO
 *
 * Um salão só, de empena alta: a cozinha no canto do fundo, o janelão com a cachoeira e as três REDOMAS embaixo dele (os
 * chaveiros mais raros da coleção), a cama de dossel no tablado, a sala redonda em volta do fogo suspenso, a vitrola e o
 * canto do banho. Convenção de interior: parede inteira só em `-X` e `-Z`; do lado da câmera, mureta.
 *
 * As medidas que a cena usa (colisores, âncoras) moram em `SALAO`.
 */
export const SALAO = {
  meia: 7, fundo: 5.4, /** as paredes: as laterais e a cumeeira */ alto: 3.0, cume: 6.7, mureta: 0.5,
  fogo: { x: -2.1, z: 1.0, sofa: 2.05, assento: 0.45 }, cama: { x: 5.0, z: -3.95, topo: 0.74 }, tablado: { x0: 3.0, z1: -1.55, alto: 0.16 },
  ilha: { x: -4.9, z: -2.75 }, redomas: [[-1.75, -4.62], [0, -4.62], [1.75, -4.62]] as ReadonlyArray<readonly [number, number]>,
  vitrola: { x: -6.45, z: 0.6 }, poltrona: { x: -5.4, z: 3.75, giro: 2.1 }, banho: { x: 5.1, z: 3.3 }, porta: { x: 0.6 }, /** o closet, entre a cozinha e a vitrola */ closet: { x: -6.68, z: -1.45 },
} as const;
const S = SALAO, X = S.meia, Z = S.fundo;
const FIO = (): THREE.MeshToonMaterial => toon(P.chaleVidroAceso, { glow: 0.95 });

// ================================================================== a paisagem dos vidros

/** a CACHOEIRA vista do salão (as montanhas, os pinheiros em três planos, a queda e o poço), ou só a MATA */
function paisagem(cachoeira: boolean): THREE.CanvasTexture {
  const t = novaTextura(`chale-vip-vista-${cachoeira}`, 1, (c, s) => {
    const k = new THREE.Color(), css = (hex: number, l = 0): string => `#${k.set(hex).offsetHSL(0, 0, l).getHexString()}`, rnd = sorteio(cachoeira ? 41 : 42);
    const g = c.createLinearGradient(0, 0, 0, s * 0.7); g.addColorStop(0, '#a9dbef'); g.addColorStop(1, '#eef8f4'); c.fillStyle = g; c.fillRect(0, 0, s, s);
    for (const [y, a, cor, n] of [[0.44, 0.3, P.serraLonge, 4], [0.5, 0.2, P.serraMeio, 5]] as const) for (let i = -1; i <= n; i++) { const x = (i + rnd() * 0.6) / n, h = a * (0.7 + rnd() * 0.5), w = 0.3; c.fillStyle = css(cor); c.beginPath(); c.moveTo(s * (x - w), s * (y + 0.1)); c.lineTo(s * x, s * (y - h)); c.lineTo(s * (x + w), s * (y + 0.1)); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(s * x, s * (y - h)); c.lineTo(s * (x - w * 0.17), s * (y - h * 0.79)); c.lineTo(s * (x - w * 0.02), s * (y - h * 0.85)); c.lineTo(s * (x + w * 0.16), s * (y - h * 0.78)); c.fill(); }
    const pinheiro = (x: number, y: number, h: number, cor: string, luz: string): void => { for (let i = 0; i < 5; i++) { const yy = y - h + (h * 0.88 * i) / 5, w = h * (0.09 + i * 0.05), a = h * 0.3; c.fillStyle = cor; c.beginPath(); c.moveTo(s * x, s * yy); c.lineTo(s * (x - w), s * (yy + a)); c.quadraticCurveTo(s * x, s * (yy + a * 0.82), s * (x + w), s * (yy + a)); c.fill(); c.fillStyle = luz; c.beginPath(); c.moveTo(s * x, s * yy); c.lineTo(s * (x + w), s * (yy + a)); c.lineTo(s * (x + w * 0.25), s * (yy + a * 0.88)); c.fill(); } };
    const fila = (y: number, h: number, n: number, cor: number, luz: number): void => { c.fillStyle = css(cor, -0.02); c.fillRect(0, s * (y - 0.03), s, s); for (let i = 0; i <= n; i++) pinheiro((i + (rnd() - 0.5) * 0.6) / n, y + rnd() * 0.02, h * (0.75 + rnd() * 0.5), css(cor), css(luz)); };
    fila(0.6, 0.2, 17, P.pinheiroAltoAzulado, P.pinheiroAltoAzulado); fila(0.7, 0.27, 12, P.pinheiroAltoMeio, P.pinheiroAltoClaro);
    if (cachoeira) {
      // o paredão, os três panos d'água, a névoa e o poço
      for (let i = 0; i < 46; i++) { const u = rnd() * 2 - 1, x = 0.5 + u * 0.36, y = 0.44 + Math.abs(u) * 0.2 + rnd() * 0.32, r = 0.03 + rnd() * 0.045; c.fillStyle = css([P.chalePedra, P.chalePedraClara, P.chalePedraEscura][i % 3], rnd() * 0.05); c.beginPath(); c.ellipse(s * x, s * y, s * r * 1.3, s * r, rnd(), 0, 7); c.fill(); if (i % 3 === 0) { c.fillStyle = css(P.musgoClaro); c.beginPath(); c.ellipse(s * x, s * (y - r * 0.55), s * r, s * r * 0.42, rnd() * 0.4, 0, 7); c.fill(); } }
      for (const [x, w, y] of [[0.5, 0.115, 0.42], [0.34, 0.024, 0.52], [0.66, 0.03, 0.5]] as const) { const q = c.createLinearGradient(0, s * y, 0, s * 0.8); q.addColorStop(0, '#d9f4f5'); q.addColorStop(0.5, '#8fd8dc'); q.addColorStop(1, '#ffffff'); c.fillStyle = q; c.beginPath(); c.moveTo(s * (x - w * 0.8), s * y); c.lineTo(s * (x + w * 0.8), s * y); c.lineTo(s * (x + w), s * 0.8); c.lineTo(s * (x - w), s * 0.8); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = s * 0.006; for (let i = 0; i < w * 110; i++) { const a = x + (rnd() - 0.5) * w * 1.7, b = y + rnd() * 0.24; c.beginPath(); c.moveTo(s * a, s * b); c.lineTo(s * (a + (a - x) * 0.1), s * (b + 0.05 + rnd() * 0.09)); c.stroke(); } }
      const a = c.createLinearGradient(0, s * 0.79, 0, s); a.addColorStop(0, '#8fdbe0'); a.addColorStop(1, '#3f9fb4'); c.fillStyle = a; c.beginPath(); c.ellipse(s * 0.5, s * 0.97, s * 0.52, s * 0.19, 0, 0, 7); c.fill();
      for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.4})`; c.beginPath(); c.ellipse(s * (0.5 + (rnd() - 0.5) * 0.3), s * (0.79 + rnd() * 0.03), s * (0.02 + rnd() * 0.04), s * 0.016, 0, 0, 7); c.fill(); } c.lineWidth = s * 0.004; for (let i = 0; i < 14; i++) { c.strokeStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(s * (0.5 + (rnd() - 0.5) * 0.6), s * (0.86 + rnd() * 0.12), s * (0.02 + rnd() * 0.05), s * 0.005, 0, 0, Math.PI); c.stroke(); }
      for (const [x, h] of [[0.04, 0.5], [0.13, 0.36], [0.96, 0.52], [0.86, 0.38]] as const) pinheiro(x, 0.99, h, css(P.pinheiroAltoFundo), css(P.pinheiroAltoMeio));
    } else { fila(0.86, 0.44, 6, P.pinheiroAltoFundo, P.pinheiroAltoMeio); c.fillStyle = css(P.gramaDaSerra); c.fillRect(0, s * 0.85, s, s); for (let i = 0; i < 60; i++) { c.fillStyle = css([P.florDaMataBranca, P.florDaMataRosa, P.florDaMataAmarela, P.leafLight][i % 4]); c.beginPath(); c.arc(s * rnd(), s * (0.87 + rnd() * 0.13), s * 0.007, 0, 7); c.fill(); } }
  }, 1024);
  t.repeat.set(1, 1);
  return t;
}
const vistas = new Map<boolean, THREE.MeshToonMaterial>();
export function vista(cachoeira: boolean): THREE.MeshToonMaterial { let m = vistas.get(cachoeira); if (!m) { const t = paisagem(cachoeira); m = toon(0xffffff, { mapa: t }).clone(); m.emissive = new THREE.Color(0xffffff); m.emissiveMap = t; m.emissiveIntensity = 0.55; vistas.set(cachoeira, m); } return m; }

// ================================================================== a casca

/** as paredes, os janelões, as tesouras da empena e as muretas (o piso é da cena) */
export function cascaDoSalao(): THREE.Group {
  const o = new Obra(), g = o.group, cedro = paredeDeTabuas(P.vipCedroClaro), f = o.quadro(0, 0, -Z, 0), linha = (x: number): number => S.cume - Math.abs(x) * ((S.cume - S.alto) / X);
  // ---- o fundo: a empena com o janelão de cinco lados
  const vao: Array<readonly [number, number]> = [[-2.75, 0.5], [2.75, 0.5], [2.75, linha(2.75) - 0.95], [0, S.cume - 0.95], [-2.75, linha(2.75) - 0.95]];
  parede(f, [[-X - 0.15, 0], [X + 0.15, 0], [X + 0.15, linha(X + 0.15)], [0, S.cume], [-X - 0.15, linha(X + 0.15)]], cedro, [vao], 0.3);
  const geo = new THREE.ShapeGeometry(new THREE.Shape(vao.map(([x, y]) => new THREE.Vector2(x, y)))), uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 2.95) / 5.9, (uv.getY(i) - 0.3) / 5.5); por(f, geo, vista(true), 0, 0, -0.2);
  const alto = (x: number): number => linha(x) - 0.95;
  for (const x of [-2.75, -1.0, 1.0, 2.75]) tabua(f, Math.abs(x) > 2 ? 0.13 : 0.075, alto(x) - 0.5, 0.18, P.vipAco, x, (alto(x) + 0.5) / 2, -0.06); tabua(f, 5.5, 0.07, 0.17, P.vipAco, 0, 2.95, -0.056); tabua(f, 5.7, 0.12, 0.42, P.vipCedro, 0, 0.46, 0.1);
  for (const s of [-1, 1]) tabua(f, Math.hypot(2.75, alto(0) - alto(2.75)) + 0.08, 0.13, 0.19, P.vipAco, s * 1.375, (alto(0) + alto(2.75)) / 2, -0.052, [0, 0, -s * Math.atan2(alto(0) - alto(2.75), 2.75)]);
  // as vigas da empena, com o fio de luz por baixo, e o pilar de cada lado do vidro
  for (const s of [-1, 1]) { const l = Math.hypot(X, S.cume - S.alto), r = -s * Math.atan2(S.cume - S.alto, X); tabua(f, l + 0.1, 0.3, 0.34, P.vipCedro, s * X / 2, (S.cume + S.alto) / 2 - 0.12, 0.14, [0, 0, r]); const luz = por(f, new THREE.BoxGeometry(l - 0.7, 0.03, 0.04), FIO(), s * (X / 2 - 0.08), (S.cume + S.alto) / 2 - 0.3, 0.2); luz.rotation.z = r; for (const [x, c] of [[2.98, P.vipCedro], [X - 0.02, P.vipCedro]] as const) tabua(f, 0.24, linha(x) - 0.2, 0.26, c, s * x, (linha(x) - 0.2) / 2, 0.1); }
  tabua(f, 0.24, S.cume - alto(0) - 0.05, 0.3, P.vipCedro, 0, (S.cume + alto(0)) / 2, 0.13);
  // ---- a esquerda: dois vidros altos para a mata (o terceiro deu lugar ao closet)
  const e = o.quadro(-X, 0, 0, Math.PI / 2), janelas = [[0.75, 1.9], [3.05, 1.9]] as const; // (no quadro, o `+X` é o `-Z` do salão)
  parede(e, [[-Z, 0], [Z, 0], [Z, S.alto], [-Z, S.alto]], cedro, janelas.map(([x, l]) => [[-x - l / 2, 0.55], [-x + l / 2, 0.55], [-x + l / 2, 2.55], [-x - l / 2, 2.55]] as const), 0.3);
  janelas.forEach(([x, l], i) => { const q = new THREE.PlaneGeometry(l, 2), u = q.attributes.uv as THREE.BufferAttribute; for (let j = 0; j < u.count; j++) u.setXY(j, (u.getX(j) + (1 - i)) / 3, u.getY(j) * 0.8); por(e, q, vista(false), -x, 1.55, -0.2); for (const s of [-1, 1]) tabua(e, 0.1, 2.02, 0.2, P.vipAco, -x + s * (l / 2 - 0.02), 1.55, -0.06); for (const y of [0.56, 2.54]) tabua(e, l - 0.1, 0.09, 0.19, P.vipAco, -x, y, -0.056); tabua(e, 0.055, 1.94, 0.1, P.vipAco, -x, 1.55, -0.1); tabua(e, l + 0.16, 0.07, 0.3, P.vipCedro, -x, 0.5, 0.06); });
  tabua(e, Z * 2, 0.24, 0.24, P.vipCedro, 0, S.alto - 0.1, 0.1); por(e, new THREE.BoxGeometry(Z * 2 - 0.4, 0.03, 0.04), FIO(), 0, S.alto - 0.24, 0.17);
  // ---- as muretas do lado da câmera, com o tampo, e o vão da porta com o batente de aço
  const p = S.porta.x, mur = (x0: number, x1: number): void => { por(g, new THREE.BoxGeometry(x1 - x0, S.mureta, 0.24), P.vipCedroClaro, (x0 + x1) / 2, S.mureta / 2, Z + 0.1); tabua(g, x1 - x0 + 0.02, 0.07, 0.34, P.vipCedro, (x0 + x1) / 2, S.mureta + 0.03, Z + 0.1); };
  mur(-X - 0.1, p - 0.85); mur(p + 0.85, X + 0.22); por(g, new THREE.BoxGeometry(0.24, S.mureta, Z * 2 - 0.06), P.vipCedroClaro, X + 0.1, S.mureta / 2, 0); tabua(g, 0.34, 0.07, Z * 2 + 0.1, P.vipCedro, X + 0.1, S.mureta + 0.034, -0.02);
  for (const s of [-1, 1]) tabua(g, 0.12, 0.72, 0.36, P.vipAco, p + s * 0.85, 0.36, Z + 0.1);
  por(g, quina(1.4, 0.035, 0.7, 0.015), P.agulhasSecas, p, 0.017, Z - 0.55); por(g, coracao(0.14, 0.006).rotateX(-Math.PI / 2), P.vipManta, p, 0.036, Z - 0.52);
  // a claridade dos vidros no chão
  for (const [z, l] of janelas) { const c = claridadeDaJanela(l, 2, 1.55, 0.95, 0.2); c.position.set(-X + 0.05, 0.02, z); c.rotation.y = Math.PI / 2; g.add(c); } const c2 = claridadeDaJanela(5.2, 2.6, 1.8, 0.95, 0.16); c2.position.set(0, 0.02, -Z + 0.05); g.add(c2);
  const r = o.fechar('casca-do-salao'); return fundir(juntarCores(r));
}

// ================================================================== a cozinha

export function cozinhaDoVip(): THREE.Group {
  const o = new Obra(), g = o.group, x0 = -6.8, x1 = -3.15, l = x1 - x0, cx = (x0 + x1) / 2, z = -Z + 0.36, verde = P.chalePortaVerde;
  // o pano de pedra, os armários verdes de almofada, o tampo e a cuba
  por(g, new THREE.BoxGeometry(l, 1.0, 0.06), P.chaleReboco, cx, 1.42, -Z + 0.04); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) por(g, quina(0.29, 0.22, 0.03, 0.01), (i + j) % 4 ? P.vipLinho : P.chaleCaixilho, x0 + 0.16 + i * 0.302, 1.05 + j * 0.24, -Z + 0.075);
  por(g, new THREE.BoxGeometry(l, 0.78, 0.6), verde, cx, 0.49, z); por(g, new THREE.BoxGeometry(l - 0.08, 0.1, 0.5), P.vipAco, cx, 0.06, z - 0.02); por(g, quina(l + 0.06, 0.07, 0.7, 0.02), P.chalePedraClara, cx, 0.92, z + 0.02);
  for (let i = 0; i < 6; i++) { const x = x0 + (l / 6) * (i + 0.5); por(g, quina(l / 6 - 0.05, 0.68, 0.03, 0.012), verde, x, 0.5, z + 0.31); por(g, quina(l / 6 - 0.2, 0.5, 0.022, 0.01), P.chalePortaVerde, x, 0.5, z + 0.328); tora(g, v3(x - 0.09, 0.78, z + 0.36), v3(x + 0.09, 0.78, z + 0.36), 0.012, P.chaleLatao, { gomos: 6 }); }
  por(g, new THREE.BoxGeometry(0.62, 0.02, 0.4), P.vipAco, -4.0, 0.962, z + 0.04); tora(g, v3(-4.0, 0.95, z - 0.2), v3(-4.0, 1.3, z - 0.2), 0.02, P.chaleLatao, { gomos: 8 }); tora(g, v3(-4.0, 1.29, z - 0.2), v3(-4.0, 1.24, z + 0.04), 0.018, P.chaleLatao, { gomos: 8 });
  // o fogão, a coifa de cobre e as panelas penduradas
  por(g, quina(0.95, 0.03, 0.54, 0.012), P.vipAco, -5.55, 0.966, z + 0.02); for (const [dx, dz] of [[-0.25, -0.12], [0.25, -0.12], [-0.25, 0.14], [0.25, 0.14]] as const) por(g, new THREE.TorusGeometry(0.075, 0.011, 5, 14).rotateX(Math.PI / 2), P.chaleFerro, -5.55 + dx, 0.988, z + dz);
  por(g, torneado([[0.0001, 0], [0.12, 0], [0.135, 0.13], [0.145, 0.13], [0.145, 0.145], [0.0001, 0.17]], 18), P.vipManta, -5.3, 0.99, z - 0.1); por(g, new THREE.SphereGeometry(0.025, 8, 6), P.chaleLatao, -5.3, 1.17, z - 0.1);
  por(g, new THREE.CylinderGeometry(0.2, 0.62, 0.5, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.62), P.chaleLatao, -5.55, 2.0, z - 0.02); por(g, quina(0.92, 0.09, 0.58, 0.02), P.chaleLatao, -5.55, 1.74, z - 0.02); tabua(g, 0.34, 0.8, 0.28, P.chaleLatao, -5.55, 2.6, z - 0.1);
  tabua(g, 1.5, 0.06, 0.26, P.vipCedro, -3.95, 1.98, -Z + 0.2); tabua(g, 1.5, 0.06, 0.26, P.vipCedro, -3.95, 2.42, -Z + 0.2); for (const y of [2.01, 2.45]) for (let i = 0; i < 6; i++) { const x = -4.56 + i * 0.245, cor = [P.vipLinho, P.chalePortaAzul, P.vipManta, P.vipLinho, P.chalePortaAmarela, P.vipLinho][(i + (y > 2.2 ? 2 : 0)) % 6]; por(g, i % 2 ? torneado([[0.0001, 0], [0.06, 0], [0.075, 0.14], [0.066, 0.14], [0.0001, 0.12]], 12) : torneado([[0.0001, 0], [0.05, 0], [0.09, 0.06], [0.094, 0.12], [0.08, 0.12], [0.0001, 0.04]], 14), cor, x, y, -Z + 0.21); }
  por(g, new THREE.BoxGeometry(1.4, 0.025, 0.03), FIO(), -3.95, 1.935, -Z + 0.3); const pz = pocaDeLuz(0.8, P.chaleVidroAceso, 0.3); pz.position.set(-3.95, 0.98, z + 0.05); g.add(pz);
  // ---- a ILHA: o tampo de pedra que desce dos dois lados, os dois bancos, a tábua e a fruteira
  const I = S.ilha, L = 2.3; tabua(g, L - 0.2, 0.84, 0.62, P.vipCedro, I.x, 0.45, I.z - 0.06); for (let i = 0; i < 14; i++) tabua(g, 0.07, 0.8, 0.05, i % 2 ? P.vipCedro : P.vipCedroClaro, I.x - 0.98 + i * 0.151, 0.45, I.z + 0.27);
  por(g, quina(L, 0.08, 0.98, 0.02), P.chalePedraClara, I.x, 0.93, I.z + 0.06); for (const s of [-1, 1]) por(g, quina(0.08, 0.9, 0.96, 0.02), P.chalePedraClara, I.x + s * (L / 2 - 0.045), 0.46, I.z + 0.06); por(g, new THREE.BoxGeometry(L - 0.3, 0.025, 0.03), FIO(), I.x, 0.876, I.z + 0.33);
  for (const x of [-0.55, 0.55]) { const b = new THREE.Group(); b.position.set(I.x + x, 0, I.z + 0.86); g.add(b); por(b, new THREE.CylinderGeometry(0.2, 0.18, 0.09, 18), P.vipManta, 0, 0.66, 0); por(b, new THREE.TorusGeometry(0.15, 0.012, 5, 18).rotateX(Math.PI / 2), P.chaleLatao, 0, 0.24, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; tora(b, v3(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2), v3(Math.cos(a) * 0.12, 0.63, Math.sin(a) * 0.12), 0.018, P.vipCedro, { gomos: 6, semPontas: true }); } }
  por(g, torneado([[0.0001, 0], [0.09, 0], [0.24, 0.1], [0.25, 0.13], [0.22, 0.12], [0.0001, 0.03]], 20), P.chalePortaAzul, I.x + 0.6, 0.97, I.z); for (let i = 0; i < 7; i++) { const a = i * 1.05, r = i === 6 ? 0 : 0.11; por(g, new THREE.SphereGeometry(0.066, 10, 8), [P.chalePortaVermelha, P.chalePortaAmarela, P.musgoClaro][i % 3], I.x + 0.6 + Math.cos(a) * r, 1.08 + (i === 6 ? 0.07 : 0), I.z + Math.sin(a) * r); }
  tabua(g, 0.52, 0.03, 0.32, P.chaleTabua, I.x - 0.5, 0.985, I.z + 0.05); por(g, new THREE.CapsuleGeometry(0.065, 0.24, 5, 10).rotateZ(Math.PI / 2), P.roidoMiolo, I.x - 0.52, 1.05, I.z + 0.03); por(g, new THREE.CylinderGeometry(0.07, 0.07, 0.05, 3).rotateY(0.6), P.chalePortaAmarela, I.x - 0.3, 1.025, I.z + 0.12); for (const s of [0, 1]) por(g, torneado([[0.0001, 0], [0.045, 0], [0.052, 0.1], [0.045, 0.1], [0.0001, 0.085]], 12), s ? P.chalePortaVermelha : P.chalePortaAzul, I.x + 0.02 + s * 0.15, 0.97, I.z + 0.28 - s * 0.08);
  return fundir(juntarCores(o.fechar('cozinha-do-vip')));
}

// ================================================================== a cama de dossel

export function camaDoVip(): THREE.Group {
  const g = new THREE.Group(), T = S.tablado, y = T.alto, B = S.cama; g.userData.peca = 'cama-do-vip';
  // o tablado, com o fio de luz na beira, e o tapete felpudo
  const l = X - T.x0 - 0.02, p = T.z1 + Z; for (let i = 0; i < 16; i++) tabua(g, l, 0.06, p / 16 - 0.01, i % 3 === 1 ? P.vipCedroClaro : P.vipCedro, T.x0 + l / 2, y - 0.03, -Z + (p / 16) * (i + 0.5)); tabua(g, l - 0.08, y - 0.07, p - 0.08, P.chaleToraEscura, T.x0 + l / 2 + 0.02, (y - 0.07) / 2, -Z + p / 2 - 0.02); por(g, new THREE.BoxGeometry(l - 0.1, 0.025, 0.03), FIO(), T.x0 + l / 2, 0.055, T.z1 + 0.005); por(g, new THREE.BoxGeometry(0.03, 0.025, p - 0.1), FIO(), T.x0 - 0.005, 0.055, -Z + p / 2);
  const c = new THREE.Group(); c.position.set(B.x, y, B.z); g.add(c); const L = 2.1;
  tabua(c, L + 0.14, 0.22, 2.26, P.vipCedro, 0, 0.17, 0); por(c, quina(L, 0.24, 2.12, 0.06), P.lencol, 0, 0.42, 0);
  const e = por(c, edredom({ largura: L, comprimento: 1.44, topo: 0.6, raio: 0.07, cai: 0.36 }), toon(P.vipLinho, { mapa: matelasse(), doubleSide: true }), 0, 0, -0.38); e.name = 'edredom';
  por(c, quina(L + 0.1, 0.065, 0.3, 0.028), P.lencol, 0, 0.61, -0.31); const m = por(c, edredom({ largura: L + 0.015, comprimento: 0.62, topo: 0.625, raio: 0.075, cai: 0.27 }), toon(P.vipManta, { mapa: tramaDeTecido(), doubleSide: true }), 0, 0, 0.455); m.name = 'manta';
  for (const s of [-1, 1]) { por(c, quina(0.86, 0.17, 0.44, 0.08), P.fronha, s * 0.5, 0.66, -0.76).rotation.x = -0.2; por(c, quina(0.62, 0.15, 0.4, 0.07), s > 0 ? P.vipManta : P.chalePortaVerde, s * 0.46, 0.8, -0.62).rotation.x = -0.75; }
  const cor = por(c, coracao(0.17, 0.11).translate(0, 0, -0.055), P.chalePortaVermelha, 0, 0.8, -0.42); cor.rotation.x = -0.55;
  // a cabeceira estofada em gomos
  for (let i = 0; i < 8; i++) por(c, quina((L + 0.5) / 8 - 0.008, 1.02, 0.16, 0.06), P.vipManta, -(L + 0.5) / 2 + ((L + 0.5) / 8) * (i + 0.5), 0.86, -1.16); tabua(c, L + 0.66, 0.07, 0.26, P.vipCedro, 0, 1.4, -1.17);
  // o dossel: quatro colunas finas, o quadro, os cortinados presos nas da cabeceira e as luzinhas
  const hx = L / 2 + 0.16, z0 = -1.12, z1 = 1.2, H = 2.35; for (const x of [-hx, hx]) for (const z of [z0, z1]) { tabua(c, 0.075, H, 0.075, P.vipCedro, x, H / 2, z); por(c, new THREE.SphereGeometry(0.055, 9, 7), P.chaleLatao, x, H + 0.05, z); }
  for (const z of [z0, z1]) tabua(c, hx * 2 + 0.02, 0.07, 0.065, P.vipCedro, 0, H - 0.03, z); for (const x of [-hx, hx]) tabua(c, 0.065, 0.068, z1 - z0, P.vipCedro, x, H - 0.028, (z0 + z1) / 2);
  for (const s of [-1, 1]) { const pano = new THREE.PlaneGeometry(0.62, H - 0.1, 14, 10), a = pano.attributes.position; for (let i = 0; i < a.count; i++) { const v = (a.getY(i) + (H - 0.1) / 2) / (H - 0.1), u = a.getX(i) / 0.62 + 0.5, aperto = 1 - 0.72 * Math.exp(-(((v - 0.42) / 0.16) ** 2)); a.setXYZ(i, s * hx, a.getY(i), z0 + 0.03 + u * 0.62 * aperto); a.setX(i, s * (hx + Math.sin(u * 22) * 0.028 * aperto)); } pano.computeVertexNormals(); por(c, pano, toon(P.vipLinho, { doubleSide: true }), 0, (H - 0.1) / 2 + 0.03, 0); por(c, new THREE.TorusGeometry(0.075, 0.02, 6, 12).rotateX(Math.PI / 2), P.chaleLatao, s * hx, 1.0, z0 + 0.12); }
  const luzes = new Lote(new THREE.SphereGeometry(1, 7, 6), FIO()), q = new THREE.Quaternion(), fio = (a: THREE.Vector3, b: THREE.Vector3, n: number): void => { for (let i = 0; i <= n; i++) { const k = i / n, w = a.clone().lerp(b, k); w.y -= Math.abs(Math.sin(k * Math.PI * 3)) * 0.13 + 0.04; luzes.por(null, w, q, 0.028); } };
  fio(v3(-hx, H, z1), v3(hx, H, z1), 17); fio(v3(hx, H, z0), v3(hx, H, z1), 15); fio(v3(-hx, H, z0), v3(-hx, H, z1), 15); luzes.montar(c);
  // os criados-mudos, cada um com o seu abajur, e o banco do pé da cama
  for (const s of [-1, 1]) { const n = new THREE.Group(); n.position.set(s * 1.55, 0, -0.98); c.add(n); por(n, quina(0.46, 0.46, 0.42, 0.03), P.vipCedro, 0, 0.29, 0); por(n, quina(0.4, 0.17, 0.02, 0.01), P.vipCedroClaro, 0, 0.36, 0.215); por(n, new THREE.SphereGeometry(0.02, 8, 6), P.chaleLatao, 0, 0.36, 0.236); por(n, torneado([[0.0001, 0], [0.08, 0], [0.05, 0.05], [0.075, 0.14], [0.02, 0.22], [0.0001, 0.22]], 14), s > 0 ? P.chalePortaVerde : P.vipManta, 0, 0.52, -0.02); por(n, new THREE.CylinderGeometry(0.1, 0.17, 0.2, 18, 1, true), toon(P.vipLinho, { glow: 0.55, doubleSide: true }), 0, 0.84, -0.02); const h = haloDeLampada(1.25, P.chaleVidroAceso, 0.42); h.position.set(0, 0.84, 0.06); n.add(h); }
  por(c, quina(0.13, 0.03, 0.18, 0.01), P.chalePortaAzul, -1.45, 0.535, -0.84); por(c, quina(1.5, 0.14, 0.42, 0.05), P.vipLinho, 0, 0.36, 1.62); for (const s of [-1, 1]) tabua(c, 0.07, 0.29, 0.36, P.vipCedro, s * 0.6, 0.145, 1.62); for (const [i, k] of [P.fronha, P.vipManta].entries()) por(c, quina(0.42, 0.07, 0.3, 0.03), k, -0.4, 0.465 + i * 0.07, 1.62);
  return fundir(juntarCores(g));
}

// ================================================================== a sala redonda e o fogo suspenso

export class SalaDoFogo {
  readonly group = new THREE.Group();
  private readonly chamas: THREE.InstancedMesh; private readonly brilho: THREE.Sprite; private readonly m = new THREE.Matrix4(); private t = 0;
  constructor() {
    const g = this.group, F = S.fogo, R = F.sofa; g.userData.peca = 'sala-do-fogo'; g.position.set(F.x, 0, F.z);
    const t = tapeteRedondo(2.75, P.vipLinho); g.add(t);
    // o SOFÁ em arco, em seis gomos virados para o fogo, do lado da parede (o rosto de quem senta olha para a câmera)
    const GOMOS = 6, abre = 2.65, meio = Math.PI * 1.25; // (o `-X−Z`)
    for (let i = 0; i < GOMOS; i++) {
      const a = meio + ((i + 0.5) / GOMOS - 0.5) * abre, q = new THREE.Group(); q.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); q.rotation.y = a + Math.PI; g.add(q); const l = (abre / GOMOS) * (R + 0.16);
      por(q, quina(l * 0.96, 0.17, 0.86, 0.05), P.vipCedro, 0, 0.12, -0.04); por(q, quina(l * 0.9, 0.24, 0.78, 0.09), toon(P.vipLinho, { mapa: tramaDeTecido() }), 0, 0.33, 0.02); const e = por(q, quina(l * 1.05, 0.5, 0.24, 0.1), toon(P.vipLinho, { mapa: tramaDeTecido() }), 0, 0.62, -0.38); e.rotation.x = -0.14;
      if (i === 0 || i === 4 || i === 5) { const k = por(q, quina(0.4, 0.4, 0.15, 0.07), i === 0 ? P.vipManta : i === 4 ? P.chalePortaVerde : P.chalePortaAmarela, i === 5 ? 0.12 : 0, 0.6, -0.16); k.rotation.set(-0.32, 0, 0.12 * (i - 2)); }
      if (i === 1) { por(q, quina(0.62, 0.03, 0.5, 0.012), P.vipManta, 0, 0.462, 0.14); por(q, quina(0.62, 0.32, 0.03, 0.012), P.vipManta, 0, 0.31, 0.405); }
    }
    // o FOGO: a base de pedra, a bacia de aço, a coifa pendurada e o tubo até o alto
    por(g, torneado([[0.0001, 0], [0.5, 0], [0.56, 0.05], [0.5, 0.26], [0.0001, 0.26]], 26), P.chalePedra, 0, 0.02, 0); por(g, torneado([[0.0001, 0], [0.46, 0], [0.78, 0.17], [0.8, 0.22], [0.74, 0.2], [0.44, 0.06], [0.0001, 0.06]], 30), P.vipAco, 0, 0.27, 0); por(g, new THREE.TorusGeometry(0.79, 0.022, 6, 36).rotateX(Math.PI / 2), P.chaleLatao, 0, 0.49, 0);
    por(g, torneado([[0.6, 0], [0.62, 0.05], [0.24, 0.42], [0.13, 0.52], [0.13, 2.7], [0.0001, 2.7]], 26), P.vipAco, 0, 1.78, 0); por(g, new THREE.TorusGeometry(0.61, 0.02, 6, 30).rotateX(Math.PI / 2), P.chaleLatao, 0, 1.79, 0);
    const rnd = sorteio(9); for (let i = 0; i < 5; i++) { const a = i * 1.257; tora(g, v3(Math.cos(a) * 0.36, 0.38, Math.sin(a) * 0.36), v3(Math.cos(a) * 0.05, 0.6 + (i % 2) * 0.04, Math.sin(a) * 0.05), 0.055, P.casacaClara, { comCasca: true, gomos: 7 }); } for (let i = 0; i < 22; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 0.42; por(g, new THREE.IcosahedronGeometry(0.045 + rnd() * 0.03, 0), i % 3 ? P.vipAco : toon(P.vipFogo, { glow: 0.9 }), Math.cos(a) * r, 0.36, Math.sin(a) * r); }
    // a mesinha de tronco com as duas canecas, o livro e o prato de marshmallow
    const mx = 0.35, mz = -1.28; por(g, new THREE.CylinderGeometry(0.3, 0.33, 0.36, 16), P.chaleTabua, mx, 0.19, mz); por(g, new THREE.CylinderGeometry(0.31, 0.31, 0.02, 16), P.chaleTabuaClara, mx, 0.38, mz); por(g, quina(0.24, 0.035, 0.17, 0.01), P.chalePortaAzul, mx - 0.1, 0.41, mz + 0.08).rotation.y = 0.4; for (const s of [0, 1]) por(g, torneado([[0.0001, 0], [0.042, 0], [0.05, 0.095], [0.043, 0.095], [0.0001, 0.08]], 12), s ? P.vipManta : P.chalePortaVerde, mx + 0.12, 0.39, mz - 0.1 + s * 0.17);
    const p = pocaDeLuz(2.5, P.vipFogo, 0.3); p.position.y = 0.045; g.add(p);
    fundir(juntarCores(g));
    this.brilho = haloDeLampada(2.3, P.vipFogo, 0.42); this.brilho.position.y = 0.9; g.add(this.brilho);
    this.chamas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.13, 1, 8, 1, true).translate(0, 0.5, 0), flat(0xffffff), 14); this.chamas.frustumCulled = false; this.chamas.userData.semSombra = true; const c = new THREE.Color(); for (let i = 0; i < 14; i++) this.chamas.setColorAt(i, c.set(i < 7 ? P.vipFogo : P.vipFogoClaro)); g.add(this.chamas); this.update(0);
  }
  update(dt: number): void {
    this.t += dt; const t = this.t; this.brilho.scale.setScalar(2.3 + Math.sin(t * 7) * 0.06 + Math.sin(t * 12.3) * 0.04);
    for (let i = 0; i < 14; i++) { const k = i % 7, d = i >= 7, a = k * 1.047, r = k === 6 ? 0 : 0.17, h = (k === 6 ? 0.72 : 0.42 + (k % 3) * 0.08) * (d ? 0.55 : 1) * (1 + Math.sin(t * 8.5 + k * 2.1) * 0.15 + Math.sin(t * 14.5 + k * 3.7) * 0.09), w = (k === 6 ? 1.25 : 0.95) * (d ? 0.62 : 1); this.chamas.setMatrixAt(i, this.m.makeScale(w, h, w).setPosition(Math.cos(a) * r + Math.sin(t * 5 + k) * 0.012, 0.42, Math.sin(a) * r + (d ? 0.03 : 0))); }
    this.chamas.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================== as redomas, a vitrola, a poltrona e o banho

/** AS TRÊS REDOMAS: os pedestais acesos com o chaveiro mais raro de cada um; sem prêmio, uma almofada vazia esperando */
export class Redomas {
  readonly group = new THREE.Group(); private readonly giram: THREE.Group[] = []; private t = 0;
  constructor(ids: readonly string[]) {
    const g = this.group, base = new THREE.Group(); g.userData.peca = 'redomas'; g.add(base); base.name = 'pedestais';
    S.redomas.forEach(([x, z], i) => {
      por(base, torneado([[0.0001, 0], [0.34, 0], [0.34, 0.07], [0.25, 0.12], [0.23, 0.68], [0.3, 0.75], [0.34, 0.77], [0.34, 0.83], [0.0001, 0.83]], 28), P.chalePedraClara, x, 0, z); por(base, new THREE.TorusGeometry(0.335, 0.016, 6, 30).rotateX(Math.PI / 2), P.chaleLatao, x, 0.835, z); por(base, new THREE.CylinderGeometry(0.24, 0.27, 0.05, 24), P.vipManta, x, 0.855, z); por(base, new THREE.TorusGeometry(0.25, 0.014, 6, 28).rotateX(Math.PI / 2), FIO(), x, 0.885, z);
      const v = por(g, new THREE.LatheGeometry([[0.3, 0], [0.3, 0.5], [0.27, 0.68], [0.17, 0.8], [0.0001, 0.84]].map(([a, b]) => new THREE.Vector2(a, b)), 26), toon(P.chaleVidro, { opacity: 0.2, doubleSide: true }), x, 0.85, z); for (const [a, k] of [[0.55, 1], [0.8, 0.5]] as const) { const br = new THREE.CatmullRomCurve3([v3(0.302, 0.08, 0), v3(0.302, 0.5, 0), v3(0.272, 0.68, 0), v3(0.2, 0.78, 0)]); const b = por(base, new THREE.TubeGeometry(br, 12, 0.007 * k, 4).rotateY(-a), toon(0xffffff, { glow: 0.8 }), x, 0.85, z); b.userData.semSombra = true; } v.name = 'vidro-da-redoma'; v.userData.semSombra = true; v.renderOrder = 4; por(base, new THREE.SphereGeometry(0.035, 9, 7), P.chaleLatao, x, 1.71, z);
      const h = haloDeLampada(1.3, P.chaleVidroAceso, 0.36); h.position.set(x, 1.25, z - 0.12); g.add(h); const p = pocaDeLuz(0.8, P.chaleVidroAceso, 0.22); p.position.set(x, 0.03, z + 0.45); g.add(p);
      const id = ids[[1, 0, 2][i]]; // (o mais raro no meio)
      if (id) { const c = new THREE.Group(), k = chaveiro(id); c.name = 'premio'; k.scale.setScalar(0.47); k.position.y = 1.67; c.position.set(x, 0, z); c.add(k); g.add(c); this.giram.push(c); }
    });
    fundir(juntarCores(base));
  }
  update(dt: number): void { this.t += dt; this.giram.forEach((c, i) => { c.rotation.y = this.t * 0.55 + i * 2.1; }); }
}

export class Vitrola {
  readonly group = new THREE.Group(); private readonly disco = new THREE.Group(); private readonly braco = new THREE.Group(); private readonly notas: THREE.InstancedMesh; private t = 0; private giro = 0; tocando = false; private liga = 0;
  private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly e = new THREE.Euler();
  constructor() {
    const g = this.group, L = 2.3; g.userData.peca = 'vitrola'; g.position.set(S.vitrola.x, 0, S.vitrola.z); g.rotation.y = Math.PI / 2;
    // o aparador de cedro, com os discos em pé embaixo
    por(g, quina(L, 0.07, 0.5, 0.02), P.vipCedro, 0, 0.6, 0); por(g, quina(L, 0.05, 0.48, 0.02), P.vipCedro, 0, 0.16, 0); for (const x of [-L / 2 + 0.04, -0.38, 0.38, L / 2 - 0.04]) tabua(g, 0.05, 0.42, 0.46, P.vipCedro, x, 0.38, 0); tabua(g, L - 0.08, 0.42, 0.03, P.chaleTabua, 0, 0.38, -0.21); for (const x of [-1, 1]) for (const z of [-0.17, 0.17]) tora(g, v3(x * 0.98, 0, z), v3(x * 0.94, 0.14, z), 0.022, P.chaleLatao, { gomos: 7, semPontas: true });
    const rnd = sorteio(66), cores = [P.chalePortaVermelha, P.chalePortaAzul, P.chalePortaAmarela, P.vipLinho, P.chalePortaVerde, P.vipManta, P.chalePortaLilas]; for (const [a, b] of [[-1.04, -0.44], [-0.32, 0.32], [0.44, 1.04]] as const) { let x = a; while (x < b) { const l = 0.018 + rnd() * 0.02; tabua(g, l, 0.33, 0.34, cores[Math.floor(rnd() * 7)], x + l / 2, 0.355, -0.02, [0, 0, rnd() < 0.15 ? 0.08 : 0]); x += l + 0.006; } }
    // a vitrola: a caixa, o prato, o braço e a corneta de latão
    const v = new THREE.Group(); v.position.set(-0.45, 0.635, 0); g.add(v); por(v, quina(0.52, 0.15, 0.42, 0.03), P.chaleViga, 0, 0.075, 0); por(v, new THREE.CylinderGeometry(0.17, 0.17, 0.015, 26), P.vipAco, 0, 0.158, 0.01); for (const x of [-0.18, 0.18]) por(v, new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10).rotateX(Math.PI / 2), P.chaleLatao, x, 0.075, 0.216);
    this.disco.name = 'disco'; this.disco.position.set(0, 0.172, 0.01); v.add(this.disco); por(this.disco, new THREE.CylinderGeometry(0.16, 0.16, 0.008, 26), P.vipAco, 0, 0, 0); for (const r of [0.08, 0.105, 0.13]) por(this.disco, new THREE.RingGeometry(r, r + 0.004, 26).rotateX(-Math.PI / 2), P.chalePedraEscura, 0, 0.006, 0); por(this.disco, new THREE.CylinderGeometry(0.055, 0.055, 0.01, 18), P.chalePortaVermelha, 0, 0.003, 0); por(this.disco, coracao(0.022, 0.003).rotateX(-Math.PI / 2), P.vipLinho, 0.028, 0.008, 0);
    this.braco.name = 'braco'; this.braco.position.set(0.2, 0.2, -0.13); v.add(this.braco); por(this.braco, new THREE.CylinderGeometry(0.02, 0.024, 0.06, 10), P.chaleLatao, 0, -0.02, 0); tora(this.braco, v3(0, 0.01, 0), v3(0, -0.005, 0.2), 0.008, P.chaleLatao, { gomos: 6 }); por(this.braco, quina(0.025, 0.02, 0.05, 0.006), P.vipAco, 0, -0.012, 0.215);
    const corneta = new THREE.Group(); corneta.position.set(-0.2, 0.16, -0.12); corneta.rotation.set(0.5, 0.5, 0, 'YXZ'); v.add(corneta); por(corneta, torneado([[0.02, 0], [0.024, 0.2], [0.05, 0.36], [0.12, 0.47], [0.22, 0.53], [0.215, 0.54], [0.11, 0.49], [0.04, 0.37], [0.012, 0.2]], 20), toon(P.chaleLatao, { doubleSide: true }));
    // o vaso, a capa do disco que está tocando e o cavalinho de madeira
    por(g, quina(0.32, 0.32, 0.02, 0.006), P.vipManta, 0.2, 0.79, -0.13).rotation.x = -0.18; por(g, coracao(0.085, 0.006), P.vipLinho, 0.2, 0.8, -0.115).rotation.x = -0.18; por(g, torneado([[0.0001, 0], [0.06, 0], [0.1, 0.1], [0.05, 0.22], [0.062, 0.25], [0.0001, 0.24]], 16), P.chalePortaAzul, 0.78, 0.635, -0.02); for (let i = 0; i < 7; i++) { const a = i * 0.9, x = 0.78 + Math.cos(a) * 0.13, z = -0.02 + Math.sin(a) * 0.11, y = 1.14 + (i % 3) * 0.06; tora(g, v3(0.78, 0.86, -0.02), v3(x, y, z), 0.006, P.leafDark, { gomos: 4, semPontas: true }); por(g, new THREE.IcosahedronGeometry(0.05, 1), [P.florDaMataRosa, P.florDaMataBranca, P.florDaMataLilas][i % 3], x, y, z); }
    fundir(juntarCores(g));
    const f = new THREE.Shape(); f.absellipse(0, 0, 0.05, 0.038, 0, Math.PI * 2, false, 0.3); const nota = new THREE.ShapeGeometry([f, new THREE.Shape([[0.036, 0.01], [0.05, 0.01], [0.05, 0.19], [0.1, 0.14], [0.1, 0.165], [0.05, 0.22], [0.036, 0.22]].map(([a, b]) => new THREE.Vector2(a, b)))]); this.notas = new THREE.InstancedMesh(nota, flat(P.vipManta), 5); this.notas.frustumCulled = false; this.notas.userData.semSombra = true; g.add(this.notas); this.update(0);
  }
  update(dt: number): void {
    this.t += dt; this.liga += ((this.tocando ? 1 : 0) - this.liga) * Math.min(1, dt * 2.5); this.giro += dt * 3.4 * this.liga; this.disco.rotation.y = -this.giro; this.braco.rotation.y = -0.62 * this.liga;
    for (let i = 0; i < 5; i++) { const k = (this.t * 0.32 + i / 5) % 1, e = Math.sin(k * Math.PI) * this.liga * 0.85 + 0.0001; this.m.compose(new THREE.Vector3(-0.72 + Math.sin(k * 5 + i * 2) * 0.16, 1.15 + k * 0.95, 0.2 + k * 0.3), this.q.setFromEuler(this.e.set(0, 0.6, Math.sin(this.t * 2 + i) * 0.25)), new THREE.Vector3(e, e, e)); this.notas.setMatrixAt(i, this.m); } this.notas.instanceMatrix.needsUpdate = true;
  }
}

/** a poltrona de leitura com o abajur de pé, a banqueta e a pilha de livros; e a planta grande do canto */
export function cantoDeLer(): THREE.Group {
  const o = new Obra(), g = o.group, q = new THREE.Group(), L = S.poltrona; q.position.set(L.x, 0, L.z); q.rotation.y = L.giro; g.add(q); const cor = P.chalePortaVerde;
  por(q, quina(0.86, 0.22, 0.8, 0.09), cor, 0, 0.32, 0.02); const e = por(q, quina(0.9, 0.78, 0.22, 0.11), cor, 0, 0.72, -0.38); e.rotation.x = -0.18; for (const s of [-1, 1]) { por(q, quina(0.18, 0.34, 0.78, 0.085), cor, s * 0.47, 0.5, 0); por(q, quina(0.14, 0.42, 0.3, 0.065), cor, s * 0.43, 0.86, -0.28); for (const z of [-0.28, 0.32]) tora(q, v3(s * 0.38, 0, z), v3(s * 0.34, 0.24, z * 0.9), 0.025, P.vipCedro, { gomos: 7 }); } por(q, quina(0.42, 0.36, 0.14, 0.065), P.vipLinho, 0.04, 0.6, -0.2).rotation.x = -0.3;
  por(q, quina(0.56, 0.2, 0.42, 0.08), cor, 0.05, 0.3, 0.92); for (const s of [-1, 1]) for (const z of [0.78, 1.05]) tora(q, v3(0.05 + s * 0.2, 0, z), v3(0.05 + s * 0.18, 0.22, z), 0.02, P.vipCedro, { gomos: 6 });
  for (let i = 0; i < 5; i++) por(g, quina(0.27, 0.05, 0.2, 0.01), [P.chalePortaVermelha, P.vipLinho, P.chalePortaAzul, P.chalePortaAmarela, P.vipManta][i], -6.3, 0.03 + i * 0.052, 3.1).rotation.y = i * 0.35;
  const a = abajurDePe(true); a.position.set(-6.35, 0, 4.55); g.add(a);
  // as três plantas de folha larga
  const v = o.quadro(0, 0, 0); for (const [x, z, k] of [[-6.5, 2.22, 0.72], [6.45, 0.95, 1.05], [2.45, -4.85, 0.95]] as const) { por(g, torneado([[0.0001, 0], [0.17, 0], [0.25, 0.3], [0.27, 0.42], [0.23, 0.42], [0.0001, 0.38]], 18), P.vipLinho, x, 0, z); for (let i = 0; i < 15; i++) { const b = i * 2.4, d = i / 15; o.folha(v, v3(x + Math.cos(b) * 0.08, 0.42, z + Math.sin(b) * 0.08), new THREE.Euler(-0.2 - d * 0.85, Math.PI / 2 - b, 0, 'YXZ'), k * (1.0 - d * 0.35), i % 3 ? P.leafMid : P.leafDark); } }
  return fundir(juntarCores(o.fechar('canto-de-ler')));
}

/** o canto do BANHO: o piso de pedra, a banheira solta com a água e as pétalas, a escada de toalhas e a meia parede de ripas */
export function banhoDoVip(): THREE.Group {
  const g = new THREE.Group(), B = S.banho; g.userData.peca = 'banho-do-vip';
  por(g, new THREE.BoxGeometry(3.6, 0.03, 3.9), P.chaleRejunto, X - 1.8, 0.005, Z - 1.95); const rnd = sorteio(18); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) por(g, quina(0.57, 0.02, 0.62, 0.008), [P.chalePedraClara, P.seixoClaro, P.chalePedraClara, P.chalePedra][Math.floor(rnd() * 4)], X - 3.3 + i * 0.6, 0.018, Z - 3.57 + j * 0.65);
  const b = new THREE.Group(); b.position.set(B.x, 0.03, B.z); b.rotation.y = 0.35; g.add(b);
  por(b, torneado([[0.0001, 0], [0.5, 0], [0.58, 0.06], [0.68, 0.32], [0.74, 0.58], [0.76, 0.62], [0.71, 0.64], [0.66, 0.58], [0.6, 0.3], [0.0001, 0.14]], 36).scale(1.42, 1, 0.86), P.vipLinho); const ag = por(b, new THREE.CircleGeometry(0.67, 34).rotateX(-Math.PI / 2).scale(1.42, 1, 0.86), toon(P.vipAgua, { opacity: 0.82, glow: 0.12 }), 0, 0.52, 0); ag.name = 'agua'; ag.userData.semSombra = true;
  for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 0.55; por(b, new THREE.CircleGeometry(0.045, 7).scale(1, 1.4, 1).rotateX(-Math.PI / 2).rotateY(rnd() * 6), i % 3 ? P.florDaMataRosa : P.florDaMataBranca, Math.cos(a) * r * 1.42, 0.528 + (i % 4) * 0.002, Math.sin(a) * r * 0.86); }
  // a torneira é uma carpa de latão, em pé numa coluna (o dono da casa é louco por peixe)
  por(b, torneado([[0.0001, 0], [0.1, 0], [0.1, 0.02], [0.04, 0.05], [0.032, 0.1], [0.03, 0.6], [0.05, 0.64], [0.1, 0.66], [0.1, 0.68], [0.0001, 0.68]], 18), P.boutiqueOuro, -1.27, 0, 0.06); const peixe = torneiraDePeixe(); peixe.scale.setScalar(1.5); peixe.position.set(-1.27, 0.675, 0.06); b.add(peixe);
  por(g, new THREE.CylinderGeometry(0.2, 0.23, 0.42, 14), P.chaleTabua, 6.35, 0.24, 4.55); for (const [x, z, h, c] of [[6.28, 4.5, 0.16, P.vipLinho], [6.43, 4.6, 0.1, P.florDaMataRosa]] as const) { por(g, new THREE.CylinderGeometry(0.045, 0.045, h, 12), c, x, 0.45 + h / 2, z); por(g, new THREE.SphereGeometry(0.018, 7, 6).scale(1, 1.8, 1), FIO(), x, 0.48 + h, z); } const h = haloDeLampada(0.9, P.chaleVidroAceso, 0.42); h.position.set(6.35, 0.68, 4.55); g.add(h);
  // a meia parede de pedra com as ripas em cima (baixa: atrás dela mora a cama)
  const mz = Z - 3.98; por(g, new THREE.BoxGeometry(2.6, 0.72, 0.22), pedraDeMuro(), 5.62, 0.36, mz); tabua(g, 2.7, 0.07, 0.34, P.vipCedro, 5.62, 0.75, mz); for (const [i, c] of [P.vipLinho, P.vipManta, P.vipLinho].entries()) por(g, new THREE.CylinderGeometry(0.075, 0.075, 0.36, 12).rotateX(Math.PI / 2).rotateY(Math.PI / 2), c, 5.2 + (i === 2 ? 0 : 0), 0.86 + (i === 2 ? 0.13 : 0), mz + (i === 2 ? 0 : i * 0.16 - 0.08));
  return fundir(juntarCores(g));
}

/** o escurinho embaixo dos móveis e o tapete da entrada (um desenho só para as sombras) */
export function assentarOSalao(): THREE.Object3D[] {
  const F = S.fogo, t = tapete(2.2, 1.5, P.vipManta); t.position.set(S.cama.x, S.tablado.alto + 0.004, -2.3);
  return [t, sombrasDeContato([{ x: S.ilha.x, y: 0.024, z: S.ilha.z + 0.05, largura: 2.9, fundura: 1.5 }, { x: -5, y: 0.024, z: -Z + 0.45, largura: 4.4, fundura: 1.2 }, { x: S.vitrola.x, y: 0.024, z: S.vitrola.z, largura: 0.9, fundura: 2.8 }, { x: S.poltrona.x, y: 0.024, z: S.poltrona.z, largura: 1.5, fundura: 1.5 }, { x: F.x - 1.35, y: 0.05, z: F.z - 1.35, largura: 3.6, fundura: 1.6, giro: Math.PI / 4 }, { x: S.banho.x, y: 0.05, z: S.banho.z, largura: 2.7, fundura: 1.7, giro: 0.35 }, ...S.redomas.map(([x, z]) => ({ x, y: 0.024, z, largura: 0.95, fundura: 0.95 }))])];
}

