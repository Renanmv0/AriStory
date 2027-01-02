import * as THREE from 'three';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir, juntarCores } from '../fundir';
import { claridadeDaJanela, edredom, haloDeLampada, pocaDeLuz, sombrasDeContato, tapete } from '../furniture';
import { Lote, quina } from '../lojaDeRoupas';
import { por, tapeteRedondo, torneado } from '../moveisDaBoutique';
import { tramaDeTecido } from '../texturasDeCasa';
import { novaTextura } from '../texturasDeChao';
import { vista } from './chaleVipPorDentro';
import { Obra, coracao, parede, paredeDeTabuas } from './construcao';
import { pedra, pedraDeMuro, tabua, tora, v3 } from './kit';
import { almofadaDePeixe } from './peixesDoAquino';

/**
 * ================================================== O CHALÉ DO CORAÇÃO POR DENTRO: o dos dois
 *
 * "o chale de coração é o primeiro que vamos usar entao faça o interior dele tambem, mas menor do que o VIP claro" (pedido do
 * Renan, 2026-12-24). Um cômodo só debaixo do "A": a água do telhado desce até o joelho da parede do `-X` com duas claraboias,
 * a janela de coração na empena, a cama de colcha de retalhos, o fogareiro vermelho de esmalte, o sofazinho de dois, a
 * cozinha de boneca e a mesinha com a cesta de boas-vindas. Menos da metade do VIP: aqui tudo fica a três passos.
 *
 * As medidas que a cena usa moram em `RANCHO`.
 */
export const RANCHO = {
  meia: 3.9, fundo: 3.4, joelho: 0.85, cume: 5.9, mureta: 0.45, porta: { x: -0.95 },
  cama: { x: 2.0, z: -2.02, topo: 0.66 }, fogareiro: { x: -0.85, z: -2.72 }, sofa: { x: -2.75, z: -0.55, giro: 1.95, assento: 0.44 }, cozinha: { z0: 0.85, z1: 3.1 }, mesa: { x: 2.35, z: 1.55 }, livro: { x: 3.45, z: -0.35 }, /** o guarda-roupa, no canto debaixo da água do telhado */ armario: { x: -2.36, z: -2.975 },
} as const;
const S = RANCHO, X = S.meia, Z = S.fundo, SOBE = (S.cume - S.joelho) / X, linha = (x: number): number => S.cume - Math.abs(x) * SOBE;

/** o contorno do coração, em pontos (o furo da janela) */
function contornoDeCoracao(cx: number, cy: number, r: number, n = 40): Array<readonly [number, number]> { return Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [cx + (Math.sin(t) ** 3) * r, cy + ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16) * r] as const; }); }

/** a COLCHA DE RETALHOS: quadradinhos de seis panos, com um coração em cada três */
function retalhos(): THREE.CanvasTexture {
  return novaTextura('nosso-chale-retalhos', 1.2, (c, s) => {
    const k = new THREE.Color(), css = (h: number, l = 0): string => `#${k.set(h).offsetHSL(0, 0, l).getHexString()}`, N = 4, q = s / N, panos = [P.chalePortaVermelha, P.vipLinho, P.florDaMataRosa, P.chalePortaAzul, P.ursaoCamisa, P.chalePortaAmarela, P.florDaMataRosa, P.vipLinho];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = panos[(i * 3 + j * 5) % 8], x = i * q, y = j * q; c.fillStyle = css(p, 0.03); c.fillRect(x, y, q, q); const m = (i + j * 2) % 4; c.fillStyle = css(p, p === P.vipLinho || p === P.ursaoCamisa ? -0.07 : 0.1); if (m === 0) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { c.beginPath(); c.arc(x + q * (a + 0.5) / 4, y + q * (b + 0.5) / 4, q * 0.05, 0, 7); c.fill(); } else if (m === 1) for (let a = 0; a < 3; a++) c.fillRect(x + q * (a * 2 + 0.5) / 6.5, y, q * 0.09, q); else if (m === 2) { const u = x + q / 2, v = y + q * 0.54, r = q * 0.27; c.fillStyle = css(p === P.chalePortaVermelha ? P.ursaoCamisa : P.chalePortaVermelha); c.beginPath(); c.moveTo(u, v + r * 0.95); c.bezierCurveTo(u - r * 1.6, v - r * 0.1, u - r * 0.8, v - r * 1.35, u, v - r * 0.42); c.bezierCurveTo(u + r * 0.8, v - r * 1.35, u + r * 1.6, v - r * 0.1, u, v + r * 0.95); c.fill(); } }
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = s * 0.006; c.setLineDash([s * 0.02, s * 0.014]); for (let i = 0; i <= N; i++) { for (const d of [-s * 0.013, s * 0.013]) { c.beginPath(); c.moveTo(i * q + d, 0); c.lineTo(i * q + d, s); c.moveTo(0, i * q + d); c.lineTo(s, i * q + d); c.stroke(); } }
  }, 512);
}

// ================================================================== a casca

export function cascaDoRancho(): THREE.Group {
  const o = new Obra(), g = o.group, tabuas = paredeDeTabuas(P.chaleTabuaClara), forro = paredeDeTabuas(P.chaleReboco), f = o.quadro(0, 0, -Z, 0);
  // ---- a empena do fundo, com a janela de coração
  const cx = 0.15, cy = 3.35, r = 0.86; parede(f, [[-X - 0.12, 0], [X + 0.12, 0], [X + 0.12, S.joelho], [0, S.cume + 0.1], [-X - 0.12, S.joelho]], tabuas, [contornoDeCoracao(cx, cy, r)], 0.28);
  const vidro = new THREE.PlaneGeometry(2.1, 2.1), uv = vidro.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.18 + uv.getX(i) * 0.64, 0.2 + uv.getY(i) * 0.64); por(f, vidro, vista(true), cx, cy, -0.2);
  const aro = new THREE.CatmullRomCurve3(contornoDeCoracao(cx, cy, r * 1.02, 60).map(([x, y]) => v3(x, y, 0.03)), true); por(f, new THREE.TubeGeometry(aro, 90, 0.055, 8, true), P.chalePortaVermelha); tabua(f, 0.045, 1.52, 0.06, P.chalePortaVermelha, cx, cy - 0.09, -0.08); tabua(f, 1.62, 0.045, 0.058, P.chalePortaVermelha, cx, cy + 0.18, -0.08);
  // ---- o joelho do -X e a água do telhado por dentro, com as duas claraboias
  const e = o.quadro(-X, 0, 0, Math.PI / 2); parede(e, [[-Z, 0], [Z, 0], [Z, S.joelho], [-Z, S.joelho]], tabuas, [], 0.2);
  const u = v3(X, S.cume - S.joelho, 0).normalize(), L = Math.hypot(X, S.cume - S.joelho), q = new THREE.Group(); q.applyMatrix4(new THREE.Matrix4().makeBasis(v3(0, 0, -1), u, v3(u.y, -u.x, 0)).setPosition(-X, S.joelho, 0)); g.add(q);
  const cl: ReadonlyArray<readonly [number, number, number, number]> = [[-1.35, 1.35, 1.15, 1.25], [1.15, 1.35, 1.15, 1.25]]; parede(q, [[-Z, 0], [Z, 0], [Z, L], [-Z, L]], forro, cl.map(([x, y, l, a]) => [[x - l / 2, y], [x + l / 2, y], [x + l / 2, y + a], [x - l / 2, y + a]] as const), 0.16);
  for (const [x, y, l, a] of cl) { const v = new THREE.PlaneGeometry(l, a), w = v.attributes.uv; for (let i = 0; i < w.count; i++) w.setXY(i, 0.2 + w.getX(i) * 0.3, 0.72 + w.getY(i) * 0.26); por(q, v, vista(false), x, y + a / 2, -0.12); for (const s of [-1, 1]) { tabua(q, 0.08, a + 0.14, 0.2, P.chalePortaVermelha, x + s * l / 2, y + a / 2, -0.03); tabua(q, l + 0.02, 0.08, 0.19, P.chalePortaVermelha, x, y + a / 2 + s * a / 2, -0.028); } tabua(q, 0.045, a, 0.08, P.chalePortaVermelha, x, y + a / 2, -0.07); }
  // as vigas do "A": os caibros da água, a cumeeira e a terça, com o varal de luzinhas de coração
  for (const z of [-Z + 0.09, -0.1, Z - 0.09]) tabua(q, 0.17, L, 0.17, P.chaleViga, z, L / 2, 0.08); tabua(q, Z * 2, 0.16, 0.13, P.chaleViga, 0, L * 0.52, 0.06); tora(g, v3(0, S.cume - 0.06, -Z - 0.1), v3(0, S.cume - 0.06, Z), 0.13, P.chaleTora, { gomos: 12 });
  tabua(f, Math.hypot(X, S.cume - S.joelho) + 0.1, 0.17, 0.16, P.chaleViga, X / 2, (S.cume + S.joelho) / 2 - 0.02, 0.08, [0, 0, -Math.atan2(S.cume - S.joelho, X)]); tabua(f, X * 2 - 0.1, 0.12, 0.12, P.chaleViga, 0, S.joelho, 0.06);
  tabua(e, Z * 2, 0.1, 0.16, P.chaleViga, 0, S.joelho, 0.08);
  const luzes = new Lote(coracao(0.055, 0.03).translate(0, 0, -0.015), toon(P.coralRosa, { glow: 0.85 })), Q = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), Math.PI / 4); const fio: THREE.Vector3[] = []; for (let i = 0; i <= 26; i++) { const k = i / 26, w = v3(-X + 0.42 + Math.sin(k * 3.14) * 0.02, 1.62 - Math.abs(Math.sin(k * Math.PI * 4)) * 0.16, Z - 0.3 - k * (Z * 2 - 0.6)); w.x = -X + (w.y - S.joelho) / SOBE + 0.2; fio.push(w); if (i % 2) luzes.por(null, v3(w.x, w.y - 0.06, w.z), Q, 1); } luzes.montar(g); por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fio), 60, 0.008, 4), P.chaleViga);
  // ---- as muretas e a porta vermelha entreaberta no batente
  const p = S.porta.x, mur = (x0: number, x1: number): void => { por(g, new THREE.BoxGeometry(x1 - x0, S.mureta, 0.2), P.chaleTabua, (x0 + x1) / 2, S.mureta / 2, Z + 0.09); tabua(g, x1 - x0 + 0.02, 0.07, 0.3, P.chaleTabuaClara, (x0 + x1) / 2, S.mureta + 0.03, Z + 0.09); };
  mur(-X - 0.1, p - 0.75); mur(p + 0.75, X + 0.19); por(g, new THREE.BoxGeometry(0.2, S.mureta, Z * 2 - 0.04), P.chaleTabua, X + 0.09, S.mureta / 2, 0); tabua(g, 0.3, 0.07, Z * 2 + 0.08, P.chaleTabuaClara, X + 0.09, S.mureta + 0.034, -0.02); for (const s of [-1, 1]) tabua(g, 0.13, 0.66, 0.32, P.chalePortaVermelha, p + s * 0.75, 0.33, Z + 0.09);
  por(g, quina(1.2, 0.035, 0.62, 0.015), P.agulhasSecas, p, 0.017, Z - 0.44); por(g, coracao(0.13, 0.006).rotateX(-Math.PI / 2), P.chalePortaVermelha, p, 0.036, Z - 0.42);
  for (const [z] of [[1.35], [-1.15]] as const) { const c = claridadeDaJanela(1.1, 1.2, 2.3, 0.9, 0.2); c.position.set(-X + 0.3, 0.02, z); c.rotation.y = Math.PI / 2; g.add(c); } const cc = claridadeDaJanela(1.3, 1.2, 2.6, 0.9, 0.16); cc.position.set(cx, 0.02, -Z + 0.05); g.add(cc);
  return fundir(juntarCores(o.fechar('casca-do-rancho')));
}

// ================================================================== a cama de retalhos

export function camaDoRancho(): THREE.Group {
  const g = new THREE.Group(), B = S.cama, L = 1.9; g.userData.peca = 'cama-do-rancho'; g.position.set(B.x, 0, B.z);
  // a cama de tora: os quatro pés, os lados, a cabeceira com o coração recortado
  for (const x of [-1, 1]) { tora(g, v3(x * (L / 2 + 0.07), 0, -1.16), v3(x * (L / 2 + 0.07), 1.36, -1.16), 0.085, P.chaleTora, { gomos: 12 }); tora(g, v3(x * (L / 2 + 0.07), 0, 1.12), v3(x * (L / 2 + 0.07), 0.66, 1.12), 0.08, P.chaleTora, { gomos: 12 }); tora(g, v3(x * (L / 2 + 0.07), 0.3, -1.16), v3(x * (L / 2 + 0.07), 0.3, 1.12), 0.06, P.chaleTora, { gomos: 10, semPontas: true }); por(g, new THREE.SphereGeometry(0.095, 14, 10), P.chaleTabuaClara, x * (L / 2 + 0.07), 1.4, -1.16); por(g, new THREE.SphereGeometry(0.09, 14, 10), P.chaleTabuaClara, x * (L / 2 + 0.07), 0.7, 1.12); }
  tora(g, v3(-L / 2, 0.5, 1.12), v3(L / 2, 0.5, 1.12), 0.055, P.chaleTora, { gomos: 10, semPontas: true });
  parede(por2(g, 0, 0, -1.12), [[-L / 2, 0.42], [L / 2, 0.42], [L / 2, 1.12], [L * 0.28, 1.34], [0, 1.42], [-L * 0.28, 1.34], [-L / 2, 1.12]], toon(P.chaleTabuaClara), [contornoDeCoracao(0, 1.12, 0.15)], 0.08);
  por(g, quina(L, 0.22, 2.16, 0.06), P.lencol, 0, 0.42, 0); const e = por(g, edredom({ largura: L, comprimento: 1.5, topo: 0.58, raio: 0.07, cai: 0.3 }), toon(0xffffff, { mapa: retalhos(), doubleSide: true }), 0, 0, -0.35); e.name = 'edredom'; por(g, quina(L + 0.06, 0.06, 0.28, 0.026), P.lencol, 0, 0.595, -0.3);
  for (const s of [-1, 1]) por(g, quina(0.78, 0.16, 0.42, 0.075), P.fronha, s * 0.46, 0.63, -0.8).rotation.x = -0.2; const c = por(g, coracao(0.2, 0.12).translate(0, 0, -0.06), P.chalePortaVermelha, 0, 0.8, -0.6); c.rotation.x = -0.5;
  // o criado de toco, com a vela e os dois pares de pantufa ao pé da cama
  for (const s of [-1]) { por(g, new THREE.CylinderGeometry(0.22, 0.24, 0.46, 16), P.chaleTabua, s * 1.36, 0.23, -0.9); por(g, new THREE.CylinderGeometry(0.225, 0.225, 0.02, 16), P.chaleTabuaClara, s * 1.36, 0.47, -0.9); por(g, torneado([[0.0001, 0], [0.07, 0], [0.04, 0.05], [0.06, 0.13], [0.016, 0.19], [0.0001, 0.19]], 14), P.chalePortaVermelha, s * 1.36, 0.48, -0.92); por(g, new THREE.CylinderGeometry(0.09, 0.15, 0.17, 18, 1, true), toon(P.vipLinho, { glow: 0.55, doubleSide: true }), s * 1.36, 0.76, -0.92); const h = haloDeLampada(1.2, P.chaleVidroAceso, 0.42); h.position.set(s * 1.36, 0.76, -0.84); g.add(h); }
  for (const [x, z, k] of [[-0.62, 1.42, P.chalePortaAzul], [0.3, 1.46, P.florDaMataRosa]] as const) for (const s of [0, 1]) { const q = new THREE.Group(); q.position.set(x + s * 0.17, 0.03, z + s * 0.03); q.rotation.y = (s - 0.5) * 0.24; g.add(q); por(q, new THREE.SphereGeometry(1, 14, 10).scale(0.075, 0.035, 0.135), P.vipLinho, 0, 0.012, 0); por(q, new THREE.SphereGeometry(1, 14, 10).scale(0.078, 0.065, 0.075), k, 0, 0.03, 0.055); }
  return fundir(juntarCores(g));
}
const por2 = (pai: THREE.Object3D, x: number, y: number, z: number): THREE.Group => { const q = new THREE.Group(); q.position.set(x, y, z); pai.add(q); return q; };

// ================================================================== o fogareiro e o sofazinho

/** o FOGAREIRO vermelho de esmalte, com a portinha acesa, a chaleira e o cano até o telhado */
export class Fogareiro {
  readonly group = new THREE.Group(); private readonly chamas: THREE.InstancedMesh; private readonly brilho: THREE.Sprite; private readonly vapor: THREE.InstancedMesh; private t = 0; private readonly m = new THREE.Matrix4();
  constructor() {
    const g = this.group, F = S.fogareiro, c = new THREE.Group(); g.userData.peca = 'fogareiro'; g.position.set(F.x, 0, F.z); g.add(c); const cor = P.chalePortaVermelha;
    por(c, quina(1.5, 0.05, 1.25, 0.02), P.chalePedraEscura, 0, 0.025, 0.06); por(c, new THREE.BoxGeometry(1.3, 1.25, 0.05), pedraDeMuro(), 0, 0.66, -0.63);
    for (const s of [-1, 1]) for (const z of [-0.17, 0.2]) por(c, torneado([[0.0001, 0], [0.05, 0], [0.028, 0.05], [0.045, 0.16], [0.0001, 0.16]], 10), P.chaleFerro, s * 0.25, 0.05, z);
    por(c, quina(0.74, 0.62, 0.56, 0.07), cor, 0, 0.5, 0); por(c, quina(0.84, 0.06, 0.66, 0.025), P.chaleFerro, 0, 0.83, 0); por(c, quina(0.8, 0.05, 0.62, 0.02), P.chaleFerro, 0, 0.21, 0); por(c, quina(0.5, 0.42, 0.05, 0.02), P.chaleFerro, 0, 0.51, 0.285); por(c, new THREE.PlaneGeometry(0.36, 0.28), toon(P.vipFogo, { glow: 0.9 }), 0, 0.51, 0.3125); for (const x of [-0.09, 0.09]) tabua(c, 0.022, 0.29, 0.02, P.chaleFerro, x, 0.51, 0.33); por(c, coracao(0.06, 0.02), P.chaleLatao, 0, 0.745, 0.29); por(c, new THREE.SphereGeometry(0.024, 9, 7), P.chaleLatao, 0.22, 0.51, 0.325);
    const topo = linha(F.x) - 0.1; por(c, new THREE.CylinderGeometry(0.085, 0.085, topo - 0.84, 16), P.chaleFerro, 0, (topo + 0.84) / 2, -0.14); for (const y of [0.88, 1.9, 2.9, topo - 0.05]) por(c, new THREE.TorusGeometry(0.092, 0.016, 6, 18).rotateX(Math.PI / 2), P.chaleLatao, 0, y, -0.14);
    // a chaleira de esmalte azul, a cesta de lenha e o fole
    por(c, torneado([[0.0001, 0], [0.12, 0], [0.135, 0.06], [0.1, 0.15], [0.05, 0.17], [0.0001, 0.175]], 18), P.chalePortaAzul, 0.19, 0.86, 0.08); por(c, new THREE.SphereGeometry(0.02, 8, 6), P.chaleLatao, 0.19, 1.045, 0.08); tora(c, v3(0.29, 0.92, 0.1), v3(0.38, 1.0, 0.13), 0.022, P.chalePortaAzul, { gomos: 8 }); por(c, new THREE.TorusGeometry(0.085, 0.011, 6, 16, Math.PI), P.chaleLatao, 0.19, 1.0, 0.08);
    por(c, torneado([[0.0001, 0], [0.18, 0], [0.24, 0.24], [0.22, 0.24], [0.0001, 0.04]], 16), P.chaleTabua, -0.62, 0.05, 0.32); for (let i = 0; i < 5; i++) tora(c, v3(-0.74 + i * 0.06, 0.18, 0.2 + (i % 2) * 0.1), v3(-0.72 + i * 0.055, 0.42 + (i % 3) * 0.05, 0.27 + (i % 2) * 0.1), 0.042, P.casacaClara, { comCasca: true, gomos: 7 }); for (const [i, x, z] of [[1, 0.62, 0.52], [2, 0.7, 0.3], [3, -0.72, 0.62]] as const) pedra(c, 0.07, 40 + i, x, 0.06, z);
    fundir(juntarCores(c)); const p = pocaDeLuz(1.6, P.vipFogo, 0.36); p.position.set(0, 0.06, 0.95); g.add(p); this.brilho = haloDeLampada(1.3, P.vipFogo, 0.5); this.brilho.position.set(0, 0.5, 0.4); g.add(this.brilho);
    this.chamas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.055, 1, 7, 1, true).translate(0, 0.5, 0), flat(P.vipFogoClaro), 5); this.chamas.frustumCulled = false; this.chamas.userData.semSombra = true; g.add(this.chamas); this.vapor = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), flat(0xffffff, 0.4), 5); this.vapor.frustumCulled = false; this.vapor.userData.semSombra = true; g.add(this.vapor); this.update(0);
  }
  update(dt: number): void { this.t += dt; const t = this.t; this.brilho.scale.setScalar(1.3 + Math.sin(t * 7) * 0.05 + Math.sin(t * 12.3) * 0.03); for (let i = 0; i < 5; i++) { const h = (0.15 + (i === 2 ? 0.07 : 0)) * (1 + Math.sin(t * 8.5 + i * 2.1) * 0.2 + Math.sin(t * 14 + i * 3.7) * 0.1); this.chamas.setMatrixAt(i, this.m.makeScale(1, h, 0.12).setPosition(-0.12 + i * 0.06, 0.38, 0.317)); const k = (t * 0.33 + i / 5) % 1, e = (0.018 + k * 0.05) * Math.min(1, k * 6) * Math.min(1, (1 - k) * 3) + 0.0001; this.vapor.setMatrixAt(i, this.m.makeScale(e, e, e).setPosition(0.4 + Math.sin(k * 5 + i) * 0.04, 1.02 + k * 0.6, 0.14)); } this.chamas.instanceMatrix.needsUpdate = this.vapor.instanceMatrix.needsUpdate = true; }
}

export function sofazinho(): THREE.Object3D[] {
  const g = new THREE.Group(), F = S.sofa, q = new THREE.Group(), pano = toon(P.vipLinho, { mapa: tramaDeTecido() }); g.userData.peca = 'sofazinho'; q.position.set(F.x, 0, F.z); q.rotation.y = F.giro; g.add(q);
  por(q, quina(1.62, 0.2, 0.78, 0.07), P.chaleTabua, 0, 0.17, 0); for (const s of [-1, 1]) { por(q, quina(0.74, 0.2, 0.74, 0.08), pano, s * 0.375, 0.34, 0.03); por(q, quina(0.74, 0.5, 0.2, 0.09), pano, s * 0.375, 0.64, -0.32).rotation.x = -0.14; tora(q, v3(s * 0.8, 0, 0.34), v3(s * 0.8, 0.66, 0.34), 0.06, P.chaleTora, { gomos: 10 }); tora(q, v3(s * 0.8, 0, -0.36), v3(s * 0.8, 0.86, -0.4), 0.06, P.chaleTora, { gomos: 10 }); tora(q, v3(s * 0.8, 0.64, 0.4), v3(s * 0.8, 0.68, -0.38), 0.055, P.chaleTora, { gomos: 10 }); }
  por(q, quina(0.5, 0.42, 0.03, 0.012), toon(0xffffff, { mapa: retalhos() }), 0.42, 0.7, -0.19).rotation.x = -0.14; // e a almofada de peixe, presente do Seu Aquino
  const peixe = almofadaDePeixe(); peixe.scale.setScalar(0.78); peixe.position.set(-0.26, 0.6, -0.12); peixe.rotation.set(-0.22, 0.08, 0.12); q.add(peixe);
  // a mesinha de toco com as duas canecas e o baralho
  const tx = F.x + 1.35, tz = F.z + 0.85; por(g, new THREE.CylinderGeometry(0.28, 0.31, 0.36, 18), P.chaleTabua, tx, 0.18, tz); por(g, new THREE.CylinderGeometry(0.29, 0.29, 0.02, 18), P.chaleTabuaClara, tx, 0.37, tz); for (const s of [0, 1]) por(g, torneado([[0.0001, 0], [0.042, 0], [0.05, 0.095], [0.043, 0.095], [0.0001, 0.08]], 12), s ? P.chalePortaVermelha : P.chalePortaAzul, tx - 0.12 + s * 0.2, 0.38, tz - 0.08 + s * 0.05); for (let i = 0; i < 3; i++) por(g, quina(0.07, 0.006, 0.1, 0.002), i % 2 ? P.chalePortaVermelha : P.vipLinho, tx + 0.02, 0.385 + i * 0.006, tz + 0.12).rotation.y = i * 0.35;
  const t = tapeteRedondo(1.35, P.florDaMataRosa); t.position.set(-1.45, 0.004, -0.55); const t2 = tapete(1.9, 1.15, P.chalePortaVermelha); t2.position.set(S.cama.x - 0.1, 0.004, -0.2);
  return [fundir(juntarCores(g)), t, t2, sombrasDeContato([{ x: F.x, y: 0.03, z: F.z, largura: 2.1, fundura: 1.3, giro: F.giro }, { x: S.cama.x, y: 0.024, z: S.cama.z, largura: 2.7, fundura: 2.9 }, { x: S.mesa.x, y: 0.024, z: S.mesa.z, largura: 1.7, fundura: 1.7 }, { x: -X + 0.35, y: 0.024, z: 1.98, largura: 1.1, fundura: 2.9 }, { x: S.armario.x, y: 0.024, z: S.armario.z, largura: 1.75, fundura: 1.05 }])];
}

// ================================================================== a cozinha de boneca, a mesinha da cesta e o livro de visitas

export function cantinhosDoRancho(): THREE.Group {
  const o = new Obra(), g = o.group, K = S.cozinha, l = K.z1 - K.z0, q = o.quadro(-X + 0.34, 0, (K.z0 + K.z1) / 2, Math.PI / 2), azul = P.chalePortaAzul;
  // ---- a cozinha: o armário azul com corações furados, o tampo, a cuba de ágata e a chapinha
  por(q, new THREE.BoxGeometry(l, 0.7, 0.54), azul, 0, 0.44, 0); por(q, new THREE.BoxGeometry(l - 0.08, 0.1, 0.46), P.chaleFerro, 0, 0.05, -0.02); por(q, quina(l + 0.05, 0.06, 0.64, 0.02), P.chaleTabuaClara, 0, 0.82, 0.02); for (let i = 0; i < 4; i++) { const x = -l / 2 + (l / 4) * (i + 0.5); por(q, quina(l / 4 - 0.05, 0.6, 0.03, 0.012), azul, x, 0.44, 0.28); por(q, coracao(0.06, 0.012), P.vipLinho, x, 0.5, 0.294); por(q, new THREE.SphereGeometry(0.018, 8, 6), P.chaleLatao, x + 0.16 * (i % 2 ? -1 : 1), 0.62, 0.31); }
  por(q, torneado([[0.0001, 0], [0.15, 0], [0.22, 0.05], [0.225, 0.065], [0.205, 0.065], [0.14, 0.018], [0.0001, 0.016]], 24), P.ursaoCamisa, -0.55, 0.851, 0.04); por(q, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 10), P.chaleLatao, -0.55, 0.871, 0.04); tora(q, v3(-0.55, 0.84, -0.2), v3(-0.55, 1.1, -0.2), 0.016, P.chaleLatao, { gomos: 8 }); tora(q, v3(-0.55, 1.1, -0.2), v3(-0.55, 1.07, -0.02), 0.014, P.chaleLatao, { gomos: 8 });
  por(q, quina(0.46, 0.03, 0.36, 0.012), P.chaleFerro, 0.5, 0.862, 0.02); for (const d of [-0.11, 0.11]) por(q, new THREE.TorusGeometry(0.06, 0.01, 5, 14).rotateX(Math.PI / 2), P.chaleLatao, 0.5 + d, 0.882, 0.02); por(q, torneado([[0.0001, 0], [0.09, 0], [0.1, 0.1], [0.108, 0.1], [0.108, 0.115], [0.0001, 0.13]], 16), P.chalePortaVermelha, 0.61, 0.89, 0.02); por(q, new THREE.SphereGeometry(0.018, 8, 6), P.chaleLatao, 0.61, 1.03, 0.02);
  for (let i = 0; i < 3; i++) por(q, torneado([[0.0001, 0], [0.05, 0], [0.055, 0.12 + i * 0.02], [0.045, 0.14 + i * 0.02], [0.0001, 0.15 + i * 0.02]], 12), [P.chalePortaAmarela, P.ursaoCamisa, P.chalePortaVerde][i], -0.16 + i * 0.13, 0.85, -0.17); tabua(q, 0.3, 0.02, 0.2, P.chaleTabua, 0.02, 0.86, 0.1); por(q, new THREE.SphereGeometry(1, 14, 9).scale(0.1, 0.055, 0.065), P.roidoMiolo, 0.02, 0.91, 0.1);
  // ---- a mesinha redonda, as duas cadeirinhas de coração, a CESTA e o cartão do Seu Aquino
  const M = S.mesa; por(g, torneado([[0.0001, 0], [0.26, 0], [0.24, 0.05], [0.07, 0.1], [0.06, 0.66], [0.2, 0.71], [0.0001, 0.72]], 20), P.chaleTora, M.x, 0, M.z); por(g, torneado([[0.0001, 0], [0.58, 0], [0.6, 0.025], [0.58, 0.05], [0.0001, 0.05]], 34), P.chaleTabuaClara, M.x, 0.71, M.z); por(g, new THREE.CircleGeometry(0.42, 30).rotateX(-Math.PI / 2), P.vipLinho, M.x, 0.767, M.z); por(g, new THREE.TorusGeometry(0.42, 0.012, 5, 34).rotateX(Math.PI / 2), P.chalePortaVermelha, M.x, 0.767, M.z);
  for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(M.x + s * 0.92, 0, M.z - s * 0.12); c.rotation.y = -s * Math.PI / 2; g.add(c); por(c, torneado([[0.0001, 0], [0.22, 0], [0.235, 0.03], [0.2, 0.05], [0.0001, 0.05]], 20), P.chaleTabuaClara, 0, 0.42, 0); por(c, new THREE.CylinderGeometry(0.19, 0.2, 0.045, 18), s > 0 ? P.chalePortaVermelha : P.chalePortaAzul, 0, 0.49, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) tora(c, v3(x * 0.19, 0, z * 0.19), v3(x * 0.13, 0.43, z * 0.13), 0.022, P.chaleTora, { gomos: 7, semPontas: true }); for (const x of [-1, 1]) tora(c, v3(x * 0.15, 0.45, -0.17), v3(x * 0.1, 0.72, -0.21), 0.017, P.chaleTora, { gomos: 7, semPontas: true }); por(c, coracao(0.19, 0.035), P.chaleTabua, 0, 0.88, -0.235); }
  const cx = M.x + 0.03, cz = M.z - 0.08; por(g, torneado([[0.0001, 0], [0.17, 0], [0.23, 0.13], [0.24, 0.13], [0.24, 0.155], [0.215, 0.155], [0.16, 0.03], [0.0001, 0.02]], 22), P.vimeClaro, cx, 0.77, cz); por(g, new THREE.TorusGeometry(0.21, 0.014, 6, 22, Math.PI), P.vimeEscuro, cx, 0.92, cz).rotation.y = 0.6; por(g, new THREE.TorusGeometry(0.228, 0.016, 6, 26).rotateX(Math.PI / 2), P.vimeEscuro, cx, 0.92, cz);
  const estrela = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? 0.032 : 0.06; if (i) estrela.lineTo(Math.cos(a) * r, Math.sin(a) * r); else estrela.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const ge = new THREE.ExtrudeGeometry(estrela, { depth: 0.014, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i / 9); const b = por(g, ge.clone(), [P.roidoMiolo, P.roidoClaro][i % 2], cx + Math.cos(a) * r, 0.9 + (i % 3) * 0.02, cz + Math.sin(a) * r); b.rotation.set(-1.1 + Math.sin(i) * 0.4, a, 0, 'YXZ'); } for (const s of [-1, 1]) por(g, new THREE.ConeGeometry(0.045, 0.07, 10).rotateZ(s * Math.PI / 2), P.chalePortaVermelha, cx + 0.2 + s * 0.035, 0.93, cz + 0.12); por(g, new THREE.SphereGeometry(0.02, 9, 7), P.chalePortaVermelha, cx + 0.2, 0.93, cz + 0.14);
  const ct = por(g, quina(0.2, 0.14, 0.008, 0.003), P.ursaoCamisa, M.x - 0.22, 0.835, M.z + 0.24); ct.rotation.set(-0.25, -0.45, 0, 'YXZ'); const cc = por(g, coracao(0.03, 0.005), P.chalePortaVermelha, M.x - 0.222, 0.84, M.z + 0.246); cc.rotation.set(-0.25, -0.45, 0, 'YXZ'); por(g, torneado([[0.0001, 0], [0.05, 0], [0.07, 0.07], [0.035, 0.14], [0.045, 0.16], [0.0001, 0.15]], 14), P.chalePortaAzul, M.x + 0.3, 0.77, M.z + 0.2); for (let i = 0; i < 5; i++) { const a = i * 1.26, x = M.x + 0.3 + Math.cos(a) * 0.06, z = M.z + 0.2 + Math.sin(a) * 0.06; tora(g, v3(M.x + 0.3, 0.9, M.z + 0.2), v3(x, 1.06 + (i % 2) * 0.05, z), 0.005, P.leafDark, { gomos: 4, semPontas: true }); por(g, new THREE.IcosahedronGeometry(0.034, 1), [P.florDaMataRosa, P.florDaMataBranca, P.florDaMataAmarela][i % 3], x, 1.08 + (i % 2) * 0.05, z); }
  // ---- o púlpito de galho com o LIVRO DE VISITAS, encostado na mureta da direita
  const V = S.livro, r = new THREE.Group(); r.position.set(V.x, 0, V.z); r.rotation.y = -Math.PI / 2; g.add(r); por(r, new THREE.CylinderGeometry(0.2, 0.24, 0.07, 14), P.chaleTabua, 0, 0.035, 0); tora(r, v3(0, 0.05, 0), v3(0, 0.84, 0), 0.055, P.casacaClara, { comCasca: true, gomos: 9 }); const lv = new THREE.Group(); lv.position.set(0, 0.89, 0.02); lv.rotation.x = 0.42; r.add(lv); tabua(lv, 0.56, 0.035, 0.42, P.chaleTabuaClara, 0, 0, 0); for (const s of [-1, 1]) { por(lv, quina(0.23, 0.03, 0.31, 0.01), P.chalePortaVermelha, s * 0.118, 0.03, 0); por(lv, quina(0.215, 0.028, 0.29, 0.012), P.ursaoCamisa, s * 0.112, 0.042, 0); for (let i = 0; i < 5; i++) por(lv, new THREE.BoxGeometry(0.15 - (i % 3) * 0.03, 0.002, 0.006), P.ursaoTernoLapela, s * 0.112, 0.057, -0.1 + i * 0.045); } tora(lv, v3(0.2, 0.075, 0.12), v3(0.31, 0.12, -0.06), 0.008, P.ursaoOuro, { gomos: 6 });
  // ---- os ganchos com o guarda-chuva, a mala dos dois ao pé da cama e a planta
  const mx = 0.55, mz = -1.35; por(g, quina(0.62, 0.42, 0.24, 0.05), P.chalePortaVermelha, mx, 0.23, mz).rotation.y = 0.3; por(g, quina(0.46, 0.3, 0.2, 0.05), P.chalePortaAzul, mx + 0.06, 0.59, mz + 0.02).rotation.y = 0.1; for (const [y, k, a] of [[0.45, 0.1, 0.3], [0.755, 0.08, 0.1]] as const) por(g, new THREE.TorusGeometry(k, 0.014, 6, 14, Math.PI), P.chaleLatao, mx + (y > 0.6 ? 0.06 : 0), y, mz).rotation.y = a;
  const v = o.quadro(0, 0, 0); for (const [x, z, k] of [[3.45, 2.95, 0.72]] as const) { por(g, torneado([[0.0001, 0], [0.14, 0], [0.2, 0.24], [0.215, 0.33], [0.18, 0.33], [0.0001, 0.3]], 16), P.chalePortaAmarela, x, 0, z); for (let i = 0; i < 13; i++) { const b = i * 2.4, d = i / 13; o.folha(v, v3(x + Math.cos(b) * 0.06, 0.33, z + Math.sin(b) * 0.06), new THREE.Euler(-0.2 - d * 0.85, Math.PI / 2 - b, 0, 'YXZ'), k * (1.0 - d * 0.35), i % 3 ? P.leafMid : P.leafDark); } }
  return fundir(juntarCores(o.fechar('cantinhos-do-rancho')));
}
