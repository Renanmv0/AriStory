import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { uvEmMetrosPorTriangulo } from '../acabamento';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { Lote, geoFlor, geoFolha } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { novaTextura, sorteio } from '../texturasDeChao';
import { tabuasDeLambri } from '../texturasDeCasa';
import { PINTADA, loteDeTabuinhas, madeira, pedraDeMuro, pintada, tabua, tora, v3 } from './kit';

/**
 * AS PEÇAS DE CONSTRUÇÃO dos chalés: a parede com furo, a janela acesa (com a cortina e a jardineira), a porta de
 * tábuas com o coraçãozinho, a grade de toras, o lampião e a chaminé. A casa grande e os chalezinhos usam as mesmas.
 *
 * Tudo o que é parede mora num QUADRO: um grupo com a face de fora em `z = 0`, olhando para `+Z`, girado para o lado
 * que for. O que se repete (tabuinha, flor, folha) vai para os lotes da obra, um desenho para a casa inteira.
 */
export class Obra {
  readonly group = new THREE.Group();
  readonly telhas = loteDeTabuinhas();
  private readonly flores = new Lote(geoFlor(), toon(0xffffff, { doubleSide: true }));
  private readonly folhas = new Lote(geoFolha(), toon(0xffffff, { doubleSide: true }));
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();

  /** um quadro de parede: a face de fora em `z = 0`, olhando para `giro` (0 = +Z) */
  quadro(x: number, y: number, z: number, giro = 0): THREE.Group { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = giro; this.group.add(q); q.updateMatrix(); return q; }

  /** uma JARDINEIRA cheia, encostada na parede do quadro (`y` é a beira de cima dela) */
  jardineira(q: THREE.Object3D, x: number, y: number, largura: number, cores: readonly number[], semente = 1, z = 0.02): void {
    const rnd = sorteio(Math.floor(semente * 733) + 9), m = this.noGrupo(q);
    tabua(q, largura, 0.2, 0.22, P.chaleTora, x, y - 0.1, z + 0.12);
    por(q, new THREE.BoxGeometry(largura - 0.08, 0.05, 0.16), P.chaleTerraDeVaso, x, y - 0.005, z + 0.12);
    const n = Math.round(largura * 17);
    for (let i = 0; i < n; i++) {
      const u = x + (rnd() - 0.5) * (largura - 0.06), cai = rnd() < 0.35, z1 = z + 0.12 + (cai ? 0.1 : (rnd() - 0.5) * 0.14), y1 = y + (cai ? -0.03 - rnd() * 0.14 : 0.05 + rnd() * 0.12);
      this.q.setFromEuler(this.e.set(0.5 + rnd() * 0.8, (rnd() - 0.5) * 2, 0)); this.flores.por(m, v3(u, y1, z1), this.q, 0.05 + rnd() * 0.028, cores[Math.floor(rnd() * cores.length)]);
      this.q.setFromEuler(this.e.set(cai ? 0.9 : -0.6 + rnd() * 0.6, rnd() * 6.28, 0)); this.folhas.por(m, v3(u + (rnd() - 0.5) * 0.1, y1 - 0.05, z1 - 0.02), this.q, 0.13 + rnd() * 0.08, rnd() < 0.5 ? P.leafMid : P.leafDark);
    }
  }
  /** a flor e a folha avulsas (um vaso, uma guirlanda) */
  flor(q: THREE.Object3D, p: THREE.Vector3, giro: THREE.Euler, tam: number, cor: number): void { this.flores.por(this.noGrupo(q), p, this.q.setFromEuler(giro).clone(), tam, cor); }
  folha(q: THREE.Object3D, p: THREE.Vector3, giro: THREE.Euler, tam: number, cor: number): void { this.folhas.por(this.noGrupo(q), p, this.q.setFromEuler(giro).clone(), tam, cor); }
  /** (o lote lê a matriz do quadro: os quadros são filhos diretos do grupo da obra) */
  private noGrupo(q: THREE.Object3D): THREE.Object3D { q.updateMatrix(); return q; }

  fechar(etiqueta: string): THREE.Group { this.telhas.montar(this.group); this.flores.montar(this.group); this.folhas.montar(this.group); this.group.userData.peca = etiqueta; return this.group; }
}

// ================================================================== as paredes

/** tábuas em pé com o sarrafo na junta (a parede dos chalés) */
export const paredeDeTabuas = (cor: number = P.chaleTabua): THREE.MeshToonMaterial => toon(cor, { mapa: tabuasDeLambri(1.5, 6) });

/** a parede de contorno livre com furos, extrudada para trás (a face de fora em `z = 0`); o UV é `x` e `y` em metros */
export function parede(q: THREE.Object3D, contorno: ReadonlyArray<readonly [number, number]>, mat: THREE.Material, furos: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [], grossura = 0.22): THREE.Mesh {
  const f = new THREE.Shape(contorno.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const furo of furos) f.holes.push(new THREE.Path(furo.map(([x, y]) => new THREE.Vector2(x, y))));
  return por(q, new THREE.ExtrudeGeometry(f, { depth: grossura, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -grossura), mat);
}
export const caixaDeFuro = (x0: number, y0: number, x1: number, y1: number): Array<readonly [number, number]> => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export interface VaosDoBloco { frente: ReadonlyArray<ReadonlyArray<readonly [number, number]>>; lado: ReadonlyArray<ReadonlyArray<readonly [number, number]>>; /** o lado de fora: 1 é o `+X` */ s: number }
/** a caixa de seis faces com os vãos recortados na da frente e na de fora */
function caixaComVaos(l: number, a: number, p: number, v: VaosDoBloco): THREE.BufferGeometry {
  const face = (w: number, furos: VaosDoBloco['frente']): THREE.BufferGeometry => { const f = new THREE.Shape([[-w / 2, -a / 2], [w / 2, -a / 2], [w / 2, a / 2], [-w / 2, a / 2]].map(([x, y]) => new THREE.Vector2(x, y))); for (const q of furos) f.holes.push(new THREE.Path(q.map(([x, y]) => new THREE.Vector2(x, y)))); return new THREE.ShapeGeometry(f); };
  return mergeGeometries([face(l, v.frente).translate(0, 0, p / 2), face(l, []).rotateY(Math.PI).translate(0, 0, -p / 2), face(p, v.s > 0 ? v.lado : []).rotateY(Math.PI / 2).translate(l / 2, 0, 0), face(p, v.s < 0 ? v.lado : []).rotateY(-Math.PI / 2).translate(-l / 2, 0, 0), new THREE.PlaneGeometry(l, p).rotateX(-Math.PI / 2).translate(0, a / 2, 0)])!;
}

/** o bloco de pedra (a perna da casa, a chaminé): quatro faces com o muro em metros, a quina quebrada por pedras */
export function blocoDePedra(pai: THREE.Object3D, l: number, a: number, p: number, x: number, y: number, z: number, semente = 1, /** os vãos de janela, no quadro de cada face (o meio do bloco é o zero) */ vaos?: VaosDoBloco): void {
  const g = uvEmMetrosPorTriangulo(vaos ? caixaComVaos(l, a, p, vaos) : new THREE.BoxGeometry(l, a, p));
  // (a fiada corre deitada em todas as faces: o `v` é sempre a altura)
  const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) if (Math.abs(nor.getY(i)) < 0.5) uv.setXY(i, (Math.abs(nor.getX(i)) > 0.5 ? pos.getZ(i) + z + 0.7 : pos.getX(i) + x) + semente * 0.31, pos.getY(i) + y + a / 2);
  por(pai, g, pedraDeMuro(), x, y + a / 2, z);
  // as pedras de canto, saindo um dedo: a quina do muro não é de régua
  const rnd = sorteio(Math.floor(semente * 313) + 5), tons = [P.chalePedra, P.chalePedraClara, P.chalePedraEscura], alto = 0.27;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let j = 0; j < Math.floor(a / alto); j++) {
    const comprida = (j + (sx > 0 ? 1 : 0)) % 2 === 0, w = comprida ? 0.42 : 0.26, d = comprida ? 0.26 : 0.42;
    const q = new THREE.BoxGeometry(w, alto - 0.035, d).translate(x + sx * (l / 2 - w / 2 + 0.035 + rnd() * 0.02), y + alto * (j + 0.5), z + sz * (p / 2 - d / 2 + 0.035 + rnd() * 0.02));
    por(pai, pintada(q, tons[Math.floor(rnd() * 3)]), PINTADA());
  }
}

// ================================================================== a janela e a porta

/** a JANELA ACESA pintada: a luz quente lá dentro, a cortina presa dos lados, o abajur e o vaso no peitoril */
function luzDeJanela(jeito: number): THREE.CanvasTexture {
  const t = novaTextura(`chales-janela-${jeito}`, 1, (c, s) => {
    const k = new THREE.Color(), css = (hex: number, l = 0): string => `#${k.set(hex).offsetHSL(0, 0, l).getHexString()}`;
    const g = c.createRadialGradient(s * 0.5, s * 0.52, 0, s * 0.5, s * 0.5, s * 0.8);
    g.addColorStop(0, '#fff3cf'); g.addColorStop(0.45, css(P.chaleVidroAceso)); g.addColorStop(1, css(P.chaleVidroAceso, -0.2));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    // a viga do forro, um quadro e a prateleira, no escuro
    c.fillStyle = 'rgba(140,80,35,0.3)'; c.fillRect(0, s * 0.1, s, s * 0.05); c.fillRect(s * 0.1, s * 0.62, s * 0.8, s * 0.025);
    if (jeito % 2 === 0) { c.fillStyle = 'rgba(120,66,30,0.5)'; c.fillRect(s * 0.58, s * 0.28, s * 0.2, s * 0.2); c.fillStyle = '#ffe7b0'; c.fillRect(s * 0.605, s * 0.305, s * 0.15, s * 0.15); }
    // o abajur
    const x = s * (jeito % 2 === 0 ? 0.34 : 0.6); c.fillStyle = 'rgba(130,70,30,0.7)'; c.fillRect(x - s * 0.012, s * 0.46, s * 0.024, s * 0.16); c.fillStyle = '#fffbe8'; c.beginPath(); c.moveTo(x - s * 0.06, s * 0.36); c.lineTo(x + s * 0.06, s * 0.36); c.lineTo(x + s * 0.1, s * 0.48); c.lineTo(x - s * 0.1, s * 0.48); c.closePath(); c.fill();
    // o vaso no peitoril
    const vx = s * (jeito % 2 === 0 ? 0.68 : 0.3); c.fillStyle = 'rgba(150,72,44,0.85)'; c.beginPath(); c.moveTo(vx - s * 0.06, s * 0.86); c.lineTo(vx + s * 0.06, s * 0.86); c.lineTo(vx + s * 0.045, s); c.lineTo(vx - s * 0.045, s); c.closePath(); c.fill();
    c.fillStyle = 'rgba(70,104,52,0.9)'; for (let i = 0; i < 6; i++) { c.save(); c.translate(vx, s * 0.86); c.rotate(-1.1 + i * 0.44); c.beginPath(); c.ellipse(0, -s * 0.07, s * 0.022, s * 0.08, 0, 0, 7); c.fill(); c.restore(); }
    // a cortina, presa dos dois lados
    for (const lado of [0, 1]) {
      c.save(); if (lado) { c.translate(s, 0); c.scale(-1, 1); }
      c.fillStyle = 'rgba(255,250,238,0.95)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.36, 0); c.quadraticCurveTo(s * 0.3, s * 0.4, s * 0.09, s * 0.56); c.quadraticCurveTo(s * 0.17, s * 0.8, s * 0.17, s); c.lineTo(0, s); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(214,160,100,0.55)'; c.lineWidth = s * 0.012; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(s * 0.09 * i, 0); c.quadraticCurveTo(s * 0.08 * i, s * 0.36, s * 0.026 * i, s * 0.55); c.stroke(); }
      c.fillStyle = css(P.chalePortaVermelha); c.fillRect(0, s * 0.54, s * 0.11, s * 0.04); c.restore();
    }
  });
  t.repeat.set(1, 1);
  return t;
}
const vidros = new Map<number, THREE.MeshToonMaterial>();
/** o vidro aceso: a pintura brilhando por conta própria (de dia, um calor; no fim da tarde, o convite) */
export function vidroAceso(jeito = 0): THREE.MeshToonMaterial {
  let m = vidros.get(jeito);
  if (!m) { m = toon(0xffffff, { mapa: luzDeJanela(jeito) }).clone(); m.emissive = new THREE.Color(0xffffff); m.emissiveMap = luzDeJanela(jeito); m.emissiveIntensity = 0.42; vidros.set(jeito, m); }
  return m;
}

export interface OpcoesDaJanela { largura: number; alto: number; jeito?: number; folhas?: number | null; /** as cores das flores da jardineira */ flores?: readonly number[] | null; semente?: number; /** quantos montantes em pé */ montantes?: number; /** o cômodo de verdade atrás do vão, no lugar do vidro pintado (o vão é de quem levanta a parede) */ comodo?: (q: THREE.Object3D, x: number, y: number, l: number, a: number) => void }
/** a janela no quadro da parede, com o meio em `x` e o peitoril em `y`: caixilho, cruz, venezianas abertas e a jardineira */
export function janela(o: Obra, q: THREE.Object3D, x: number, y: number, op: OpcoesDaJanela): void {
  const { largura: l, alto: a } = op, e = 0.09;
  if (op.comodo) op.comodo(q, x, y, l, a); else por(q, new THREE.PlaneGeometry(l, a), vidroAceso(op.jeito ?? 0), x, y + a / 2, 0.012);
  for (const s of [-1, 1]) tabua(q, e, a + 0.02, 0.1, P.chaleCaixilho, x + s * (l / 2 + e / 2 - 0.01), y + a / 2, 0.045);
  tabua(q, l + e * 2 + 0.08, e, 0.13, P.chaleCaixilho, x, y + a + e / 2 - 0.005, 0.05); tabua(q, l + e * 2 + 0.16, 0.07, 0.2, P.chaleCaixilho, x, y - 0.03, 0.07);
  const n = op.montantes ?? 1;
  for (let i = 1; i <= n; i++) tabua(q, 0.045, a, 0.05, P.chaleCaixilho, x - l / 2 + (l * i) / (n + 1), y + a / 2, 0.035);
  tabua(q, l, 0.045, 0.044, P.chaleCaixilho, x, y + a * 0.6, 0.034);
  if (op.folhas) for (const s of [-1, 1]) {
    const w = Math.min(0.42, l * 0.45), cx = x + s * (l / 2 + e + w / 2 + 0.01);
    tabua(q, w, a + 0.04, 0.045, op.folhas, cx, y + a / 2, 0.035); for (const yy of [0.2, 0.8]) tabua(q, w - 0.03, 0.08, 0.03, P.chaleViga, cx, y + a * yy, 0.062);
    por(q, coracao(0.075), P.chaleCaixilho, cx, y + a * 0.5, 0.06);
  }
  if (op.flores) o.jardineira(q, x, y - 0.06, l + 0.1, op.flores, op.semente ?? 1, 0.1);
}

/** um coraçãozinho chato (de recorte), do tamanho `r` */
export function coracao(r: number, fundo = 0.012): THREE.BufferGeometry {
  const f = new THREE.Shape();
  f.moveTo(0, -r); f.bezierCurveTo(-r * 1.6, r * 0.1, -r * 0.95, r * 1.25, 0, r * 0.45); f.bezierCurveTo(r * 0.95, r * 1.25, r * 1.6, r * 0.1, 0, -r);
  return new THREE.ExtrudeGeometry(f, { depth: fundo, bevelEnabled: false, curveSegments: 7 });
}

/** só a FOLHA: as tábuas, as travessas, o coração aceso e a maçaneta (`x` é o meio dela; `l` a largura) */
export function folhaDePorta(q: THREE.Object3D, x: number, y: number, l: number, a: number, cor: number): void {
  const n = 5, w = l / n;
  for (let i = 0; i < n; i++) tabua(q, w - 0.014, a - 0.02, 0.05, cor, x - l / 2 + w * (i + 0.5), y + a / 2, 0.025 + (i % 2) * 0.005);
  for (const yy of [0.16, 0.84]) tabua(q, l - 0.06, 0.12, 0.03, cor, x, y + a * yy, 0.065);
  const dy = a * 0.68 - 0.14, dx = l - 0.12; tabua(q, Math.hypot(dx, dy), 0.1, 0.024, cor, x, y + a / 2, 0.062, [0, 0, Math.atan2(dy, dx)]);
  por(q, coracao(0.11), toon(P.chaleVidroAceso, { glow: 0.5 }), x, y + a * 0.71, 0.078);
  por(q, new THREE.SphereGeometry(0.04, 10, 8), P.chaleLatao, x + l * 0.36, y + a * 0.46, 0.115); por(q, torneado([[0.045, 0], [0.045, 0.02], [0.0001, 0.02]], 12).rotateX(Math.PI / 2), P.chaleLatao, x + l * 0.36, y + a * 0.46, 0.07);
}
/** a PORTA de tábuas no quadro, com o pé em `y`: o batente de tora, a folha com o Z de travessas, o coração recortado, a maçaneta e o capacho */
export function porta(q: THREE.Object3D, x: number, y: number, l: number, a: number, cor: number, tapete = true, folha = true): void {
  for (const s of [-1, 1]) tabua(q, 0.14, a + 0.02, 0.16, P.chaleViga, x + s * (l / 2 + 0.07), y + a / 2, 0.06);
  tabua(q, l + 0.42, 0.17, 0.19, P.chaleViga, x, y + a + 0.075, 0.07);
  if (folha) folhaDePorta(q, x, y, l, a, cor);
  if (tapete) { por(q, new THREE.BoxGeometry(l * 0.94, 0.03, 0.5), P.agulhasSecas, x, y + 0.016, 0.44); por(q, coracao(0.1, 0.006).rotateX(-Math.PI / 2), P.chalePortaVermelha, x, y + 0.031, 0.46); }
}

// ================================================================== a grade, o lampião e a chaminé

/** a GRADE de toras de `a` até `b` (no chão): os pilares, o corrimão, a travessa de baixo e o X de galho entre eles */
export function gradeDeToras(pai: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, opts: { alto?: number; vao?: number; semPonta?: 'a' | 'b' | 'ab' } = {}): void {
  const d = b.clone().sub(a), L = d.length(), alto = opts.alto ?? 0.95, n = Math.max(1, Math.round(L / (opts.vao ?? 1.35))), u = d.clone().divideScalar(n), sobe = (p: THREE.Vector3, y: number): THREE.Vector3 => p.clone().add(v3(0, y, 0));
  for (let i = 0; i <= n; i++) {
    if ((i === 0 && opts.semPonta?.includes('a')) || (i === n && opts.semPonta?.includes('b'))) continue;
    const p = a.clone().addScaledVector(u, i); tora(pai, p, sobe(p, alto + 0.08), 0.075, P.chaleTora, { gomos: 8 });
  }
  tora(pai, sobe(a, alto - 0.05), sobe(b, alto - 0.05), 0.062, P.chaleTabuaClara, { gomos: 8 }); tora(pai, sobe(a, 0.16), sobe(b, 0.16), 0.045, P.chaleTora, { gomos: 7, semPontas: true });
  for (let i = 0; i < n; i++) {
    const p = a.clone().addScaledVector(u, i + 0.03), q = a.clone().addScaledVector(u, i + 0.97), t0 = 0.2, t1 = alto - 0.1;
    tora(pai, sobe(p, t0), sobe(q, t1), 0.03, P.chaleTora, { gomos: 6, semPontas: true }); tora(pai, sobe(p, t1), sobe(q, t0), 0.029, P.chaleTora, { gomos: 6, semPontas: true });
  }
}

/** o LAMPIÃO de ferro com o vidro aceso, pendurado pelo alto (`y = 0` é o gancho); a poça no chão é de quem pendura */
export function lampiao(pai: THREE.Object3D, x: number, y: number, z: number, tam = 1, halo = 1.3): THREE.Group {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(tam); pai.add(g);
  const ferro = P.chaleFerro;
  por(g, new THREE.TorusGeometry(0.035, 0.009, 5, 10), ferro, 0, -0.035, 0); por(g, torneado([[0.0001, -0.06], [0.03, -0.075], [0.115, -0.16], [0.118, -0.175], [0.0001, -0.175]].reverse() as Array<[number, number]>, 6), ferro);
  por(g, new THREE.CylinderGeometry(0.075, 0.06, 0.2, 6), toon(P.chaleVidroAceso, { glow: 0.95 }), 0, -0.275, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; tora(g, v3(Math.sin(a) * 0.066, -0.375, Math.cos(a) * 0.066), v3(Math.sin(a) * 0.082, -0.175, Math.cos(a) * 0.082), 0.008, ferro, { gomos: 4, semPontas: true }); }
  por(g, new THREE.CylinderGeometry(0.07, 0.08, 0.035, 6), ferro, 0, -0.39, 0);
  if (halo) { const h = haloDeLampada(halo, P.chaleVidroAceso, 0.5); h.position.y = -0.27; g.add(h); }
  return g;
}
export { pocaDeLuz };

/** a FUMAÇA da chaminé: bolotas que sobem, crescem e somem num lote; `update` com o relógio da cena */
export class FumacaDeChamine {
  readonly malha: THREE.InstancedMesh;
  private t = 0;
  private readonly m = new THREE.Matrix4();
  private readonly s = v3(1, 1, 1);
  private readonly p = v3(0, 0, 0);
  private readonly q = new THREE.Quaternion();
  constructor(private readonly quantas = 9, private readonly tam = 1, private readonly fase = 0) {
    this.malha = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 1), toon(P.chaleFumaca, { opacity: 0.72 }), quantas);
    this.malha.frustumCulled = false; this.malha.userData.semSombra = true; this.malha.renderOrder = 5;
    this.update(0);
  }
  update(dt: number): void {
    this.t += dt;
    for (let i = 0; i < this.quantas; i++) {
      const k = (this.t * 0.13 + i / this.quantas + this.fase) % 1, e = this.tam * (0.45 + k * 1.7) * Math.min(1, k * 8) * (1 - THREE.MathUtils.smoothstep(k, 0.72, 1));
      this.p.set((k * k * 0.9 + Math.sin(this.t * 0.8 + i * 2.1) * 0.1 * k) * this.tam, k * 3.4 * this.tam, Math.cos(this.t * 0.6 + i * 1.7) * 0.12 * k * this.tam);
      this.malha.setMatrixAt(i, this.m.compose(this.p, this.q, this.s.setScalar(Math.max(0.0001, e))));
    }
    this.malha.instanceMatrix.needsUpdate = true;
  }
}
void madeira;
