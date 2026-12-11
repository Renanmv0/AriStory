import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { pocaDeLuz } from '../furniture';
import { novaTextura } from '../texturasDeChao';
import type { FichaDoQuintal } from '../decoracoesDoQuintal';
import { estrela, presentinhoMini } from './decoracoesDeNatal';

/*
 * AS DECORAÇÕES DOS PRESENTES DOURADOS (pedido do Renan, 2026-12-11: "faça o trenó e o carrossel de cavalinhos
 * maiores e a animação do presentinho deles diferente, como se fossem presentes de uma raridade maior… o mais
 * detalhado e bonito que possa fazer").
 *
 * Duas peças grandes para o quintal, no contrato do decorador (base em `y = 0`, frente para `+Z`, centradas, um grupo
 * novo a cada chamada; a skill `aristory-enfeite`), que saem dos dois presentes dourados do parque nevado
 * (`eventos/natal/presentinhosDoParque.ts`):
 *
 * - o CARROSSEL DE CAVALINHOS (`carrosselDeCavalinhos()`, 1,64 m de largura): o estrado com a saia de painéis, o
 *   assoalho encerado, a coluna de espelhos, as seis barras de latão torcido e, em cima, a marquise de medalhões, o
 *   babado recortado, o festão com os laços e os guizos, a cobertura de doze gomos com a neve escorrendo e a estrela
 *   no topo. Gira, e os SEIS CAVALINHOS sobem e descem nas barras, cada um do seu jeito (a pelagem, a crina, a sela e
 *   a manta pintadas por cópia). As lâmpadas correm em volta, como num parque;
 * - o TRENÓ DO PAPAI NOEL (`trenoDoNoel()`, 1,8 m de comprido): as laterais de laca vermelha recortadas num cisne, com a
 *   moldura e a filigrana de ouro pintadas e o friso em relevo, os rolos do alto com as volutas, os patins de ouro
 *   enrolando na frente, o banco e o encosto de veludo verde capitonê com os botões de ouro, a manta xadrez largada
 *   por cima da lateral, o saco de estopa cheio de presentes, o azevinho com o laço, os guizos na correia que sacodem,
 *   as duas lanternas de carruagem acesas que balançam e as faíscas de ouro subindo dos patins.
 *
 * O que é desenho (os medalhões, a filigrana, o espelho, os gomos, o assoalho) é PINTADO num atlas de canvas por
 * peça, e não colado por cima em geometria: um material só para tudo isso, e nenhuma face encostada em outra. O que
 * tem silhueta (o cavalinho, a barra, o friso, a lâmpada, o patim) é geometria. O cavalinho é um tubo de seção
 * elíptica que muda ao longo de uma curva (o corpo, o pescoço arqueado, a cabeça, as pernas dobradas), e os seis são
 * lotes (`InstancedMesh`), um por material: seis desenhos para os seis cavalos.
 *
 * O que se mexe mora em grupo com NOME ou em lote, e a `anima` acha tudo pelo `userData` da raiz — por isso as
 * fichas usam `fundirComAnima`. Nada de luz de verdade: lâmpada é cor por cópia num lote sem luz, com o halo pintado.
 */

const Z = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);
const hex = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;
type V3 = [number, number, number];

// ============================================================ o kit de geometria

/** a geometria com a transformação aplicada (para juntar num lote) */
function posta(geo: THREE.BufferGeometry, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: number | V3 = 1, ordem: THREE.EulerOrder = 'XYZ'): THREE.BufferGeometry {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], ordem)),
    typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
  );
  return geo.clone().applyMatrix4(m);
}

/** a geometria levada por uma matriz pronta */
function pela(geo: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry {
  return geo.clone().applyMatrix4(m);
}

/**
 * JUNTA geometrias de qualquer tipo numa só (o lote de um cavalinho, o ouro de uma peça): todas viram não-indexadas,
 * com posição e normal (e UV, se `comUV`) — a `mergeGeometries` só junta quem tem os mesmos atributos.
 */
function juntar(geos: THREE.BufferGeometry[], comUV = false): THREE.BufferGeometry {
  const prontas = geos.map((g0) => {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    for (const nome of Object.keys(g.attributes)) {
      if (nome !== 'position' && nome !== 'normal' && !(comUV && nome === 'uv')) g.deleteAttribute(nome);
    }
    g.morphAttributes = {};
    g.clearGroups();
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    if (comUV && !g.getAttribute('uv')) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2));
    return g;
  });
  const j = mergeGeometries(prontas, false);
  if (!j) throw new Error('decoracoesRaras: geometrias que não se juntam');
  return j;
}

/** a ponta redonda de um tubo: 0 na ponta, 1 depois de `c0` (no começo) e antes de `1 − c1` (no fim) */
function capa(t: number, c0: number, c1 = c0): number {
  const a = c0 > 0 && t < c0 ? Math.sqrt(Math.max(0, 1 - (1 - t / c0) ** 2)) : 1;
  const b = c1 > 0 && t > 1 - c1 ? Math.sqrt(Math.max(0, 1 - (1 - (1 - t) / c1) ** 2)) : 1;
  return Math.min(a, b);
}

/** o PERFIL de um tubo: as chaves `[t, meia-largura, meia-altura]`, ligadas por Catmull-Rom (sem degrau) */
function perfil(chaves: Array<[number, number, number]>): (t: number) => [number, number] {
  return (t) => {
    let k = 0;
    while (k < chaves.length - 2 && t > chaves[k + 1][0]) k++;
    const [t1, a1, b1] = chaves[k], [t2, a2, b2] = chaves[k + 1];
    const u = Math.min(1, Math.max(0, (t - t1) / (t2 - t1 || 1)));
    const p0 = chaves[Math.max(0, k - 1)], p3 = chaves[Math.min(chaves.length - 1, k + 2)];
    const cr = (v0: number, v1: number, v2: number, v3: number): number =>
      0.5 * (2 * v1 + (-v0 + v2) * u + (2 * v0 - 5 * v1 + 4 * v2 - v3) * u * u + (-v0 + 3 * v1 - 3 * v2 + v3) * u * u * u);
    return [Math.max(0, cr(p0[1], a1, a2, p3[1])), Math.max(0, cr(p0[2], b1, b2, p3[2]))];
  };
}

const curva = (pts: V3[], fechada = false): THREE.CatmullRomCurve3 =>
  new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), fechada, 'centripetal');

/**
 * O TUBO DE SEÇÃO ELÍPTICA: `n` anéis ao longo da curva, cada um uma elipse de meia-largura `a` (para o lado de
 * `lateral`) e meia-altura `b` (no plano da curva), as duas dadas por `raio(t)`. Com raio zero numa ponta o tubo
 * fecha redondo; senão leva uma tampa. É o corpo do cavalinho, o pescoço, a cabeça, a perna, o rabo e o patim.
 */
function tubo(c: THREE.Curve<THREE.Vector3>, n: number, radial: number, raio: (t: number) => [number, number], lateral = Z): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3(), t3 = new THREE.Vector3(), l = new THREE.Vector3(), u3 = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    c.getPointAt(t, p);
    c.getTangentAt(t, t3).normalize();
    l.copy(lateral).addScaledVector(t3, -t3.dot(lateral)).normalize();
    u3.crossVectors(l, t3).normalize();
    const [a, b] = raio(t);
    for (let j = 0; j < radial; j++) {
      const th = (j / radial) * Math.PI * 2, ca = Math.cos(th) * a, sb = Math.sin(th) * b;
      pos.push(p.x + l.x * ca + u3.x * sb, p.y + l.y * ca + u3.y * sb, p.z + l.z * ca + u3.z * sb);
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j, b = i * radial + ((j + 1) % radial), cc = (i + 1) * radial + j, d = (i + 1) * radial + ((j + 1) % radial);
      idx.push(a, cc, b, b, cc, d);
    }
  }
  // as tampas, onde o tubo não fecha sozinho
  for (const [ponta, anel, fora] of [[0, 0, true], [1, n, false]] as const) {
    const [a, b] = raio(ponta);
    if (a < 1e-4 && b < 1e-4) continue;
    c.getPointAt(ponta, p);
    const centro = pos.length / 3;
    pos.push(p.x, p.y, p.z);
    for (let j = 0; j < radial; j++) {
      const v0 = anel * radial + j, v1 = anel * radial + ((j + 1) % radial);
      if (fora) idx.push(centro, v0, v1);
      else idx.push(centro, v1, v0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * A GRADE: uma superfície pela conta `f(u, v)`, com `u` e `v` de 0 a 1 (o UV é esse mesmo). A face olha para
 * `∂u × ∂v` — com `u` dando a volta como no three (de `+Z` para `+X`) e `v` subindo, para fora.
 */
function grade(nu: number, nv: number, f: (u: number, v: number, alvo: THREE.Vector3) => void, fechadoU = false): THREE.BufferGeometry {
  const cols = fechadoU ? nu : nu + 1;
  const pos = new Float32Array(cols * (nv + 1) * 3), uv = new Float32Array(cols * (nv + 1) * 2);
  const p = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      f(i / nu, j / nv, p);
      pos.set([p.x, p.y, p.z], k * 3);
      uv.set([i / nu, j / nv], k * 2);
    }
  }
  const idx: number[] = [];
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * cols + i, b = j * cols + ((i + 1) % cols), c = (j + 1) * cols + i, d = (j + 1) * cols + ((i + 1) % cols);
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** um pedaço do ATLAS, em UV: onde o desenho de cada parte mora na textura da peça */
interface Regiao { u0: number; v0: number; u1: number; v1: number }
const ATLAS = 1024;
/** o retângulo do canvas (em pixels, de cima para baixo) virado região de UV */
const regiao = (x: number, y: number, w: number, h: number): Regiao =>
  ({ u0: x / ATLAS, u1: (x + w) / ATLAS, v0: 1 - (y + h) / ATLAS, v1: 1 - y / ATLAS });
/** leva o UV de 0 a 1 da geometria para a região do atlas */
function noAtlas(geo: THREE.BufferGeometry, r: Regiao): THREE.BufferGeometry {
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, r.u0 + uv.getX(i) * (r.u1 - r.u0), r.v0 + uv.getY(i) * (r.v1 - r.v0));
  uv.needsUpdate = true;
  return geo;
}

/** a ESFERA de pouco gomo, achatada ou esticada (a joia, o guizo, o olho) */
const bolinha = (r: number, seg = 10): THREE.BufferGeometry => new THREE.SphereGeometry(r, seg, Math.max(4, Math.round(seg * 0.7)));

/** o tubo redondo comum (friso, rédea, festão): a `TubeGeometry` do three por pontos */
const fio = (pts: THREE.Vector3[], r: number, seg = 32, radial = 5, fechado = false): THREE.BufferGeometry =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, fechado, 'centripetal'), seg, r, radial, fechado);

/** o GUIZO: a esfera com o friso no meio e a alcinha em cima (ouro, de uma cor só) */
function guizo(r: number, seg = 12): THREE.BufferGeometry {
  return juntar([
    bolinha(r, seg),
    posta(new THREE.TorusGeometry(r * 1.0, r * 0.14, 4, seg + 4), [0, 0, 0], [Math.PI / 2, 0, 0]),
    posta(new THREE.TorusGeometry(r * 0.32, r * 0.1, 3, 8), [0, r * 1.05, 0]),
  ]);
}

/**
 * O LACINHO de fita (o do festão, o do pescoço): duas alças de toro achatado, o nó e as duas pontas com o corte em V
 * caindo. A frente olha para `+Z`.
 */
function lacinho(tam: number): THREE.BufferGeometry {
  const partes: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    partes.push(posta(new THREE.TorusGeometry(tam * 0.5, tam * 0.17, 4, 12), [s * tam * 0.52, tam * 0.12, 0], [0, 0, s * 0.42], [1.15, 0.8, 0.5]));
    const ponta = new THREE.Shape();
    ponta.moveTo(-tam * 0.2, 0); ponta.lineTo(tam * 0.2, 0); ponta.lineTo(tam * 0.22, -tam * 1.0); ponta.lineTo(0, -tam * 0.78); ponta.lineTo(-tam * 0.18, -tam * 1.02);
    ponta.closePath();
    const geo = new THREE.ExtrudeGeometry(ponta, { depth: tam * 0.06, bevelEnabled: false });
    partes.push(posta(geo, [s * tam * 0.22, -tam * 0.05, tam * 0.06], [0.25, 0, s * 0.38]));
  }
  partes.push(posta(bolinha(tam * 0.26, 8), [0, tam * 0.02, tam * 0.06], [0, 0, 0], [1, 0.95, 0.8]));
  return juntar(partes);
}

// ============================================================ o carrossel: o atlas pintado

/** onde cada desenho do carrossel mora no atlas */
const AC = {
  painelEspelho: regiao(8, 8, 496, 176),
  painelPinheiro: regiao(520, 8, 496, 176),
  saia: regiao(8, 200, 496, 144),
  borda: regiao(520, 200, 496, 64),
  babado: regiao(520, 280, 496, 64),
  coluna: regiao(8, 360, 240, 400),
  gomoVermelho: regiao(264, 360, 112, 400),
  gomoCreme: regiao(392, 360, 112, 400),
  assoalho: regiao(520, 360, 496, 496),
  teto: regiao(8, 776, 240, 240),
} as const;

/** a moldura dourada de cantos redondos, com o filete escuro por dentro */
function molduraDourada(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, grossura: number): void {
  c.lineJoin = 'round';
  c.strokeStyle = hex(P.carrosselOuroEscuro);
  c.lineWidth = grossura + 3;
  c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
  c.strokeStyle = hex(P.carrosselOuro);
  c.lineWidth = grossura;
  c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
  c.strokeStyle = hex(P.carrosselLampada);
  c.globalAlpha = 0.55;
  c.lineWidth = Math.max(1, grossura * 0.25);
  c.beginPath(); c.roundRect(x - grossura * 0.2, y - grossura * 0.2, w, h, r); c.stroke();
  c.globalAlpha = 1;
}

/** a VOLUTA: o "C" de entalhe dourado, enrolando na ponta */
function voluta(c: CanvasRenderingContext2D, x: number, y: number, e: number, lado: number, cor: number = P.carrosselOuro): void {
  c.save();
  c.translate(x, y);
  c.scale(lado * e, e);
  c.strokeStyle = hex(P.carrosselOuroEscuro);
  c.lineCap = 'round';
  for (const [larg, tinta] of [[7, P.carrosselOuroEscuro], [4.5, cor]] as const) {
    c.strokeStyle = hex(tinta);
    c.lineWidth = larg;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(14, -16, 36, -14, 40, 2);
    c.bezierCurveTo(43, 14, 30, 20, 24, 12);
    c.bezierCurveTo(20, 6, 26, 2, 30, 5);
    c.stroke();
    // a folhinha de acanto saindo da voluta
    c.beginPath();
    c.moveTo(2, 2);
    c.bezierCurveTo(-8, 10, -18, 6, -22, -2);
    c.stroke();
  }
  c.restore();
}

/** o ESPELHO pintado: o degradê azulado, o clarão no canto e os dois riscos de brilho */
function espelho(c: CanvasRenderingContext2D, desenhar: () => void, cx: number, cy: number, r: number): void {
  c.save();
  desenhar();
  c.clip();
  const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.3);
  g.addColorStop(0, hex(P.carrosselEspelhoBrilho));
  g.addColorStop(0.55, hex(P.carrosselEspelho));
  g.addColorStop(1, hex(P.quebraNozesAzul));
  c.fillStyle = g;
  c.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);
  c.strokeStyle = hex(P.carrosselEspelhoBrilho);
  c.globalAlpha = 0.85;
  c.lineCap = 'round';
  for (const [d, l] of [[-0.25, 0.09], [0.05, 0.05]]) {
    c.lineWidth = r * l;
    c.beginPath();
    c.moveTo(cx + r * (d - 0.6), cy + r * 0.6);
    c.lineTo(cx + r * (d + 0.4), cy - r * 0.6);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.restore();
}

/** o raminho de azevinho com as três bolinhas (o enfeite de Natal dos painéis) */
function azevinho(c: CanvasRenderingContext2D, x: number, y: number, e: number, lado: number): void {
  c.save();
  c.translate(x, y);
  c.scale(lado * e, e);
  for (const [a, cor] of [[-0.5, P.carrosselFestao], [0.35, P.azevinhoFolha]] as const) {
    c.save();
    c.rotate(a);
    c.fillStyle = hex(cor);
    c.beginPath();
    c.moveTo(0, 0);
    for (let k = 0; k <= 4; k++) c.quadraticCurveTo(6 + k * 6, -9 + (k % 2) * 4, 8 + k * 7, -2 + (k % 2) * 2);
    c.quadraticCurveTo(22, 8, 0, 0);
    c.fill();
    c.restore();
  }
  c.fillStyle = hex(P.azevinhoBaga);
  for (const [bx, by] of [[0, -3], [6, 2], [-4, 4]]) { c.beginPath(); c.arc(bx, by, 4.2, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = hex(P.carrosselEspelhoBrilho);
  for (const [bx, by] of [[-1, -4.5], [5, 0.5], [-5, 2.5]]) { c.beginPath(); c.arc(bx, by, 1.2, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

/** a estrela de cinco pontas pintada */
function estrelinha(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: number): void {
  c.fillStyle = hex(cor);
  c.beginPath();
  for (let k = 0; k <= 10; k++) {
    const a = -Math.PI / 2 + (k / 10) * Math.PI * 2, rr = k % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.fill();
}

/** o fundo da região com 6 px de sobra em volta (o mipmap mistura a borda com a vizinha) */
function fundo(c: CanvasRenderingContext2D, r: Regiao, cor: number): [number, number, number, number] {
  const x = r.u0 * ATLAS, y = (1 - r.v1) * ATLAS, w = (r.u1 - r.u0) * ATLAS, h = (r.v1 - r.v0) * ATLAS;
  c.fillStyle = hex(cor);
  c.fillRect(x - 6, y - 6, w + 12, h + 12);
  return [x, y, w, h];
}

function texturaDoCarrossel(): THREE.CanvasTexture {
  const tex = novaTextura('atlas-do-carrossel', 1, (c) => {
    // ---- os painéis da marquise: o espelho oval e o pinheirinho pintado, os dois na moldura dourada
    for (const qual of ['painelEspelho', 'painelPinheiro'] as const) {
      const [x, y, w, h] = fundo(c, AC[qual], P.carrosselVermelho);
      const cx = x + w / 2, cy = y + h / 2;
      // o veludo vermelho mais escuro nas bordas
      const sombra = c.createLinearGradient(0, y, 0, y + h);
      sombra.addColorStop(0, hex(P.carrosselVermelhoEscuro));
      sombra.addColorStop(0.25, hex(P.carrosselVermelho));
      sombra.addColorStop(0.75, hex(P.carrosselVermelho));
      sombra.addColorStop(1, hex(P.carrosselVermelhoEscuro));
      c.fillStyle = sombra;
      c.fillRect(x, y, w, h);
      molduraDourada(c, x + 12, y + 12, w - 24, h - 24, 22, 7);
      // as volutas dos dois lados do medalhão e o azevinho
      voluta(c, cx - 82, cy + 10, 1.25, -1);
      voluta(c, cx + 82, cy + 10, 1.25, 1);
      azevinho(c, cx - 158, cy - 4, 1.35, 1);
      azevinho(c, cx + 158, cy - 4, 1.35, -1);
      for (const s of [-1, 1]) estrelinha(c, cx + s * 205, cy, 9, P.carrosselOuro);
      // o medalhão: a moldura de contas e o miolo
      const rx = 64, ry = 60;
      const oval = (): void => { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
      if (qual === 'painelEspelho') {
        espelho(c, oval, cx, cy, ry);
      } else {
        c.save(); oval(); c.clip();
        const ceu = c.createLinearGradient(0, cy - ry, 0, cy + ry);
        ceu.addColorStop(0, hex(P.quebraNozesAzul));
        ceu.addColorStop(1, hex(P.carrosselEspelho));
        c.fillStyle = ceu;
        c.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
        // a neve no chão, o pinheirinho e a estrela dele
        c.fillStyle = hex(P.carrosselCreme);
        c.beginPath(); c.ellipse(cx, cy + ry * 0.95, rx * 1.2, ry * 0.42, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = hex(P.carrosselFestao);
        for (let k = 0; k < 3; k++) {
          const yy = cy + 26 - k * 22, ww = 38 - k * 9;
          c.beginPath(); c.moveTo(cx - ww, yy); c.lineTo(cx, yy - 34); c.lineTo(cx + ww, yy); c.closePath(); c.fill();
        }
        estrelinha(c, cx, cy - 46, 10, P.carrosselOuro);
        c.fillStyle = hex(P.carrosselCreme);
        for (const [dx, dy] of [[-40, -30], [36, -22], [-22, -44], [44, 6], [-46, 8], [18, -48]]) { c.beginPath(); c.arc(cx + dx, cy + dy, 2.6, 0, Math.PI * 2); c.fill(); }
        for (const [dx, dy, cor] of [[-12, 14, P.azevinhoBaga], [10, 0, P.carrosselOuro], [-6, -12, P.selaAzul], [14, 22, P.carrosselOuro]] as const) {
          c.fillStyle = hex(cor); c.beginPath(); c.arc(cx + dx, cy + dy, 3.4, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
      c.lineWidth = 9; c.strokeStyle = hex(P.carrosselOuroEscuro); oval(); c.stroke();
      c.lineWidth = 6; c.strokeStyle = hex(P.carrosselOuro); oval(); c.stroke();
      c.fillStyle = hex(P.carrosselLampada);
      for (let k = 0; k < 22; k++) {
        const a = (k / 22) * Math.PI * 2;
        c.beginPath(); c.arc(cx + Math.cos(a) * (rx + 9), cy + Math.sin(a) * (ry + 9), 2.6, 0, Math.PI * 2); c.fill();
      }
    }

    // ---- a saia do estrado: o painel verde, a moldura e o sol dourado no meio
    {
      const [x, y, w, h] = fundo(c, AC.saia, P.carrosselVerde);
      const cx = x + w / 2, cy = y + h / 2;
      molduraDourada(c, x + 10, y + 12, w - 20, h - 24, 16, 6);
      c.strokeStyle = hex(P.carrosselOuro);
      c.lineWidth = 4;
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2, r0 = 18, r1 = k % 2 ? 34 : 44;
        c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke();
      }
      c.fillStyle = hex(P.carrosselOuro);
      c.beginPath(); c.arc(cx, cy, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = hex(P.carrosselVermelho);
      c.beginPath(); c.arc(cx, cy, 8, 0, Math.PI * 2); c.fill();
      voluta(c, cx - 70, cy + 4, 1.4, -1);
      voluta(c, cx + 70, cy + 4, 1.4, 1);
      voluta(c, cx - 150, cy - 6, 1.1, 1);
      voluta(c, cx + 150, cy - 6, 1.1, -1);
    }

    // ---- a borda do assoalho que gira: o vermelho com a fila de contas e o sinuoso dourado
    {
      const [x, y, w, h] = fundo(c, AC.borda, P.carrosselVermelho);
      c.strokeStyle = hex(P.carrosselOuro);
      c.lineWidth = 4;
      c.beginPath();
      for (let k = 0; k <= 60; k++) {
        const xx = x + (k / 60) * w, yy = y + h / 2 + Math.sin((k / 60) * Math.PI * 6) * h * 0.22;
        if (k === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
      }
      c.stroke();
      c.fillStyle = hex(P.carrosselLampada);
      for (let k = 0; k < 12; k++) { c.beginPath(); c.arc(x + ((k + 0.5) / 12) * w, y + h / 2 + Math.sin(((k + 0.5) / 12) * Math.PI * 6 + Math.PI) * h * 0.22, 4, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = hex(P.carrosselOuro);
      c.fillRect(x, y, w, 5);
      c.fillRect(x, y + h - 5, w, 5);
    }

    // ---- o babado: o creme plissado e, embaixo, a barra vermelha com o filete dourado (o recorte é geometria)
    {
      const [x, y, w, h] = fundo(c, AC.babado, P.carrosselCreme);
      for (let k = 0; k < 10; k++) {
        const g = c.createLinearGradient(x + (k / 10) * w, 0, x + ((k + 1) / 10) * w, 0);
        g.addColorStop(0, 'rgba(160,110,80,0.16)');
        g.addColorStop(0.5, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(160,110,80,0.16)');
        c.fillStyle = g;
        c.fillRect(x + (k / 10) * w, y, w / 10, h);
      }
      c.fillStyle = hex(P.carrosselVermelho);
      c.fillRect(x - 6, y + h * 0.66, w + 12, h * 0.34 + 6);
      c.fillStyle = hex(P.carrosselOuro);
      c.fillRect(x - 6, y + h * 0.62, w + 12, 4);
      for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(x + ((k + 0.5) / 9) * w, y + h * 0.83, 3, 0, Math.PI * 2); c.fill(); }
    }

    // ---- a coluna do meio: o espelho de arco em cima, na moldura dourada, e o florão
    {
      const [x, y, w, h] = fundo(c, AC.coluna, P.carrosselVermelhoEscuro);
      const ex = x + 34, ey = y + 70, ew = w - 68, eh = h - 120;
      const arco = (): void => {
        c.beginPath();
        c.moveTo(ex, ey + eh); c.lineTo(ex, ey + ew / 2); c.arc(ex + ew / 2, ey + ew / 2, ew / 2, Math.PI, 0); c.lineTo(ex + ew, ey + eh); c.closePath();
      };
      espelho(c, arco, ex + ew / 2, ey + eh / 2, eh / 2);
      c.lineWidth = 12; c.strokeStyle = hex(P.carrosselOuroEscuro); arco(); c.stroke();
      c.lineWidth = 8; c.strokeStyle = hex(P.carrosselOuro); arco(); c.stroke();
      estrelinha(c, x + w / 2, y + 34, 16, P.carrosselOuro);
      voluta(c, x + w / 2 - 26, y + 40, 0.9, -1);
      voluta(c, x + w / 2 + 26, y + 40, 0.9, 1);
      c.fillStyle = hex(P.carrosselOuro);
      c.fillRect(x + 20, y + h - 36, w - 40, 8);
      c.fillRect(x, y, 5, h); c.fillRect(x + w - 5, y, 5, h);
    }

    // ---- os gomos da cobertura: o tecido mais escuro perto das costuras, o barrado recortado e a estrelinha
    for (const [qual, cor, escura] of [['gomoVermelho', P.carrosselVermelho, P.carrosselVermelhoEscuro], ['gomoCreme', P.carrosselCreme, P.crinaCreme]] as const) {
      const [x, y, w, h] = fundo(c, AC[qual], cor);
      const g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, hex(escura)); g.addColorStop(0.3, hex(cor)); g.addColorStop(0.7, hex(cor)); g.addColorStop(1, hex(escura));
      c.fillStyle = g;
      c.fillRect(x - 6, y - 6, w + 12, h + 12);
      // o barrado (o pé do gomo é o pé da região: v = 0 é a aba)
      c.fillStyle = hex(qual === 'gomoVermelho' ? P.carrosselCreme : P.carrosselVermelho);
      c.fillRect(x - 6, y + h - 46, w + 12, 52);
      c.fillStyle = hex(cor);
      for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + ((k + 0.5) / 3) * w, y + h - 46, w / 6.2, 0, Math.PI); c.fill(); }
      c.fillStyle = hex(P.carrosselOuro);
      c.fillRect(x - 6, y + h - 12, w + 12, 5);
      estrelinha(c, x + w / 2, y + h - 110, 13, qual === 'gomoVermelho' ? P.carrosselOuro : P.carrosselVermelho);
      estrelinha(c, x + w / 2, y + h - 200, 8, qual === 'gomoVermelho' ? P.carrosselCreme : P.carrosselOuro);
    }

    // ---- o assoalho (um disco): as tábuas enceradas, o anel vermelho da beira e o filete de ouro
    {
      const [x, y, w, h] = fundo(c, AC.assoalho, P.carrosselAssoalho);
      const cx = x + w / 2, cy = y + h / 2, r = w / 2;
      const rnd = (k: number): number => (Math.sin(k * 127.1) * 43758.5453) % 1;
      for (let k = 0; k < 16; k++) {
        const yy = y + (k / 16) * h;
        c.fillStyle = `rgba(90,50,20,${0.06 + Math.abs(rnd(k)) * 0.1})`;
        c.fillRect(x, yy, w, h / 16);
        c.fillStyle = 'rgba(70,35,15,0.45)';
        c.fillRect(x, yy, w, 2);
        // o veio: riscos compridos e a emenda de topo, cada tábua num lugar
        c.strokeStyle = 'rgba(80,45,20,0.18)';
        c.lineWidth = 1.5;
        for (let v = 0; v < 3; v++) {
          c.beginPath();
          const yv = yy + 6 + v * 9;
          c.moveTo(x, yv);
          c.bezierCurveTo(x + w * 0.3, yv + 3, x + w * 0.6, yv - 3, x + w, yv + 1);
          c.stroke();
        }
        c.fillStyle = 'rgba(70,35,15,0.4)';
        c.fillRect(x + w * (0.2 + Math.abs(rnd(k + 9)) * 0.6), yy, 2, h / 16);
      }
      c.lineWidth = 22; c.strokeStyle = hex(P.carrosselVermelho);
      c.beginPath(); c.arc(cx, cy, r - 11, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 6; c.strokeStyle = hex(P.carrosselOuro);
      c.beginPath(); c.arc(cx, cy, r - 26, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 3; c.strokeStyle = hex(P.carrosselOuro);
      c.beginPath(); c.arc(cx, cy, r * 0.27, 0, Math.PI * 2); c.stroke();
    }

    // ---- o teto (um disco visto de baixo): os raios creme e vermelho e o sol dourado
    {
      const [x, y, w] = fundo(c, AC.teto, P.carrosselCreme);
      const cx = x + w / 2, cy = y + w / 2, r = w / 2;
      for (let k = 0; k < 24; k++) {
        if (k % 2) continue;
        const a0 = (k / 24) * Math.PI * 2, a1 = ((k + 1) / 24) * Math.PI * 2;
        c.fillStyle = hex(P.carrosselVermelho);
        c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a0, a1); c.closePath(); c.fill();
      }
      c.lineWidth = 10; c.strokeStyle = hex(P.carrosselOuro);
      c.beginPath(); c.arc(cx, cy, r - 6, 0, Math.PI * 2); c.stroke();
      c.fillStyle = hex(P.carrosselOuro);
      c.beginPath(); c.arc(cx, cy, r * 0.22, 0, Math.PI * 2); c.fill();
    }
  }, ATLAS);
  return tex;
}

// ============================================================ o cavalinho

/** a pelagem, a crina, a sela e a manta de cada um dos seis */
const CAVALINHOS: ReadonlyArray<readonly [number, number, number, number]> = [
  [P.cavaloBranco, P.crinaDourada, P.selaVermelha, P.mantaAzul],
  [P.cavaloAlazao, P.crinaCreme, P.selaVerde, P.mantaCreme],
  [P.cavaloTordilho, P.crinaBranca, P.selaRoxa, P.mantaRosa],
  [P.cavaloPalomino, P.crinaBranca, P.selaAzul, P.mantaVermelha],
  [P.cavaloPreto, P.crinaPrateada, P.selaVermelha, P.mantaDourada],
  [P.cavaloRosado, P.crinaRosa, P.selaTurquesa, P.mantaLilas],
];

/** as partes do cavalinho, uma geometria por material (cada uma vira um lote de seis) */
interface PartesDoCavalinho {
  corpo: THREE.BufferGeometry;
  crina: THREE.BufferGeometry;
  sela: THREE.BufferGeometry;
  manta: THREE.BufferGeometry;
  ouro: THREE.BufferGeometry;
  escuro: THREE.BufferGeometry;
}

/** a escala do cavalinho: ele é desenhado com o corpo (do peito à anca) medindo 1 */
const ESCALA_DO_CAVALINHO = 0.27;

/** um ponto na superfície de um tubo: no anel `t`, no ângulo `th` (0 é o lado de `+Z`, π/2 é em cima), `folga` fora */
function naPele(c: THREE.Curve<THREE.Vector3>, raio: (t: number) => [number, number], t: number, th: number, folga = 0): THREE.Vector3 {
  const p = c.getPointAt(t), tg = c.getTangentAt(t).normalize();
  const l = Z.clone().addScaledVector(tg, -tg.dot(Z)).normalize();
  const u = new THREE.Vector3().crossVectors(l, tg).normalize();
  const [a, b] = raio(t);
  return p.addScaledVector(l, Math.cos(th) * (a + folga)).addScaledVector(u, Math.sin(th) * (b + folga));
}

/** o anel em volta de um tubo, rente à pele (a coleira, a focinheira, a testeira) */
function anelNaPele(c: THREE.Curve<THREE.Vector3>, raio: (t: number) => [number, number], t: number, folga: number, grossura: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let k = 0; k < 16; k++) pts.push(naPele(c, raio, t, (k / 16) * Math.PI * 2, folga));
  return fio(pts, grossura, 24, 3, true);
}

/** a base de um quadro a partir de dois eixos (o cacho da crina, o casco) */
function quadroDe(origem: THREE.Vector3, x: THREE.Vector3, y: THREE.Vector3): THREE.Matrix4 {
  const xx = x.clone().normalize();
  const zz = new THREE.Vector3().crossVectors(xx, y).normalize();
  const yy = new THREE.Vector3().crossVectors(zz, xx).normalize();
  return new THREE.Matrix4().makeBasis(xx, yy, zz).setPosition(origem);
}

/** O CACHO DA CRINA entalhada: a chama larga na raiz, afinando e enrolando na ponta */
function geoCacho(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.055);
  s.bezierCurveTo(0.09, -0.07, 0.18, -0.05, 0.25, 0.01);
  s.bezierCurveTo(0.29, 0.05, 0.26, 0.1, 0.21, 0.08);
  s.bezierCurveTo(0.24, 0.05, 0.22, 0.02, 0.18, 0.02);
  s.bezierCurveTo(0.12, 0.02, 0.07, 0.04, 0.0, 0.055);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 1, curveSegments: 4 });
  g.translate(0, 0, -0.015);
  return g;
}

function cavalinho(): PartesDoCavalinho {
  const corpo: THREE.BufferGeometry[] = [], crina: THREE.BufferGeometry[] = [], sela: THREE.BufferGeometry[] = [];
  const manta: THREE.BufferGeometry[] = [], ouro: THREE.BufferGeometry[] = [], escuro: THREE.BufferGeometry[] = [];

  // ---- o CORPO: o tronco com a anca cheia, o peito e a barriga
  const cTronco = curva([[-0.52, 0.04, 0], [-0.3, 0.0, 0], [0, -0.03, 0], [0.3, 0.0, 0], [0.52, 0.1, 0]]);
  const pTronco = perfil([[0, 0.17, 0.2], [0.12, 0.21, 0.255], [0.3, 0.2, 0.25], [0.55, 0.19, 0.24], [0.8, 0.19, 0.25], [1, 0.15, 0.2]]);
  const rTronco = (t: number): [number, number] => { const [a, b] = pTronco(t), k = capa(t, 0.1, 0.13); return [a * k, b * k]; };
  corpo.push(tubo(cTronco, 26, 16, rTronco));

  // ---- o PESCOÇO arqueado (a curva vira para a frente lá em cima: a crista fica convexa)
  const cPescoco = curva([[0.36, 0.06, 0], [0.45, 0.32, 0], [0.55, 0.55, 0], [0.7, 0.71, 0]]);
  const rPescoco = perfil([[0, 0.13, 0.21], [0.45, 0.1, 0.15], [1, 0.085, 0.12]]);
  corpo.push(tubo(cPescoco, 16, 12, rPescoco));

  // ---- a CABEÇA: da nuca ao focinho, a bochecha larga e o focinho que engrossa na ponta
  const cCabeca = curva([[0.64, 0.79, 0], [0.77, 0.7, 0], [0.89, 0.58, 0], [0.97, 0.48, 0], [1.0, 0.44, 0]]);
  const pCabeca = perfil([[0, 0.08, 0.11], [0.22, 0.095, 0.13], [0.5, 0.07, 0.09], [0.8, 0.06, 0.075], [1, 0.066, 0.082]]);
  const rCabeca = (t: number): [number, number] => { const [a, b] = pCabeca(t), k = capa(t, 0.12, 0.15); return [a * k, b * k]; };
  corpo.push(tubo(cCabeca, 18, 12, rCabeca));

  // as orelhas em pé, um pouco para a frente
  for (const s of [-1, 1]) {
    const base = naPele(cCabeca, rCabeca, 0.08, Math.PI / 2 + s * 0.55, -0.02);
    const orelha = new THREE.ConeGeometry(0.036, 0.11, 8);
    orelha.translate(0, 0.055, 0);
    corpo.push(posta(orelha, [base.x, base.y, base.z], [s * 0.22, 0, -0.32], [1, 1, 0.72]));
  }
  // os olhos (com a pálpebra de pelagem por cima, meio fechada: o ar sereno de cavalinho de carrossel)
  for (const s of [-1, 1]) {
    const th = s > 0 ? 0.32 : Math.PI - 0.32;
    const olho = naPele(cCabeca, rCabeca, 0.3, th, -0.006);
    escuro.push(posta(bolinha(0.024, 8), [olho.x, olho.y, olho.z], [0, 0, 0], [1.15, 0.9, 1]));
    const palpebra = naPele(cCabeca, rCabeca, 0.3, s > 0 ? 0.44 : Math.PI - 0.44, -0.003);
    corpo.push(posta(bolinha(0.026, 8), [palpebra.x, palpebra.y, palpebra.z], [0, 0, s * 0.3], [1.25, 0.6, 1]));
    // a narina
    const nariz = naPele(cCabeca, rCabeca, 0.93, s > 0 ? 0.2 : Math.PI - 0.2, -0.008);
    escuro.push(posta(bolinha(0.016, 6), [nariz.x + 0.02, nariz.y, nariz.z], [0, 0, 0], [1.3, 0.7, 0.8]));
  }
  // a boca: o risco escuro no fim do focinho
  {
    const boca: THREE.Vector3[] = [];
    for (const s of [-1, 1]) boca.push(naPele(cCabeca, rCabeca, 0.86, -Math.PI / 2 + s * 0.85, -0.003));
    boca.splice(1, 0, naPele(cCabeca, rCabeca, 0.97, -Math.PI / 2, -0.003));
    escuro.push(fio(boca, 0.007, 12, 4));
  }

  // ---- as PERNAS no galope de carrossel: as da frente dobradas no ar, as de trás esticadas para trás
  const pPerna = perfil([[0, 0.12, 0.13], [0.22, 0.085, 0.09], [0.45, 0.056, 0.06], [0.62, 0.042, 0.045], [0.8, 0.05, 0.05], [0.92, 0.043, 0.043], [1, 0.04, 0.04]]);
  const pernas: Array<[V3[], number]> = [
    [[[0.37, 0.0, 0.1], [0.36, -0.2, 0.11], [0.6, -0.3, 0.11], [0.52, -0.46, 0.105], [0.56, -0.52, 0.1]], 0.1],
    [[[0.36, 0.0, -0.1], [0.37, -0.22, -0.105], [0.53, -0.38, -0.105], [0.5, -0.54, -0.1], [0.54, -0.6, -0.095]], -0.1],
    [[[-0.36, 0.02, 0.11], [-0.28, -0.22, 0.115], [-0.5, -0.38, 0.11], [-0.62, -0.52, 0.105], [-0.68, -0.57, 0.1]], 0.11],
    [[[-0.38, 0.02, -0.11], [-0.3, -0.24, -0.115], [-0.44, -0.42, -0.11], [-0.48, -0.6, -0.105], [-0.52, -0.66, -0.1]], -0.11],
  ];
  for (const [pts] of pernas) {
    const c = curva(pts);
    corpo.push(tubo(c, 16, 7, pPerna));
    // o casco, na ponta, no rumo da canela
    const fim = c.getPointAt(1), rumo = c.getTangentAt(1).normalize();
    const casco = new THREE.CylinderGeometry(0.06, 0.046, 0.075, 10);
    casco.translate(0, 0.022, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(Y, rumo);
    escuro.push(pela(casco, new THREE.Matrix4().compose(fim, q, new THREE.Vector3(1, 1, 1))));
    // a tornozeleira de ouro em cima do casco
    const anel = new THREE.TorusGeometry(0.05, 0.011, 3, 10);
    anel.rotateX(Math.PI / 2);
    ouro.push(pela(anel, new THREE.Matrix4().compose(fim.clone().addScaledVector(rumo, -0.025), q, new THREE.Vector3(1, 1, 1))));
  }

  // ---- a CRINA: os cachos entalhados ao longo da crista, em duas camadas, e o topete na testa
  const cacho = geoCacho();
  for (let k = 0; k < 9; k++) {
    const t = 0.06 + (k / 8) * 0.9;
    const p = cPescoco.getPointAt(t), tg = cPescoco.getTangentAt(t).normalize();
    const u = new THREE.Vector3().crossVectors(Z, tg).normalize();
    const [, b] = rPescoco(t);
    const raiz = p.clone().addScaledVector(u, b * 0.55);
    const rumo = u.clone().multiplyScalar(0.8).addScaledVector(tg, -0.55).addScaledVector(Y, -0.15);
    const lado = k % 2 ? 1 : -1;
    raiz.z += lado * 0.035;
    const m = quadroDe(raiz, rumo, Y);
    const e = 0.85 + ((k * 7) % 5) * 0.07 - t * 0.15;
    m.multiply(new THREE.Matrix4().makeRotationX(lado * 0.28)).multiply(new THREE.Matrix4().makeScale(e, e, 1));
    crina.push(pela(cacho, m));
  }
  {
    // o topete: entre as orelhas, caindo para a frente na testa
    const raiz = naPele(cCabeca, rCabeca, 0.1, Math.PI / 2, -0.03);
    const m = quadroDe(raiz, cCabeca.getTangentAt(0.15).clone().addScaledVector(Y, 0.25), Y);
    m.multiply(new THREE.Matrix4().makeScale(0.6, 0.65, 1));
    crina.push(pela(cacho, m));
  }
  // ---- o RABO: quatro mechas saindo da anca, abrindo para trás e enrolando na ponta
  const pRabo = perfil([[0, 0.05, 0.05], [0.25, 0.066, 0.06], [0.7, 0.045, 0.04], [1, 0.012, 0.012]]);
  const rRabo = (t: number): [number, number] => { const [a, b] = pRabo(t), k = capa(t, 0, 0.08); return [a * k, b * k]; };
  for (const pts of [
    [[-0.5, 0.12, 0], [-0.7, 0.13, 0.02], [-0.86, 0.02, 0.03], [-0.92, -0.18, 0.02], [-0.84, -0.32, 0.0]],
    [[-0.5, 0.1, 0.02], [-0.69, 0.06, 0.05], [-0.8, -0.11, 0.06], [-0.83, -0.29, 0.05], [-0.92, -0.39, 0.03]],
    [[-0.5, 0.1, -0.02], [-0.7, 0.07, -0.05], [-0.84, -0.09, -0.05], [-0.92, -0.25, -0.04], [-1.02, -0.29, -0.02]],
    [[-0.5, 0.15, 0], [-0.66, 0.22, 0], [-0.81, 0.19, 0.0], [-0.93, 0.08, 0], [-0.96, -0.02, 0]],
  ] as V3[][]) crina.push(tubo(curva(pts), 10, 6, rRabo));

  // ---- a SELA: o perfil (o arção da frente, o assento fundo e o espaldar de trás) extrudado com bisel
  {
    const s = new THREE.Shape();
    s.moveTo(-0.3, 0.13);
    s.lineTo(0.28, 0.13);
    s.lineTo(0.29, 0.3);
    s.quadraticCurveTo(0.3, 0.38, 0.24, 0.375);
    s.quadraticCurveTo(0.18, 0.33, 0.1, 0.31);
    s.quadraticCurveTo(0, 0.29, -0.12, 0.31);
    s.quadraticCurveTo(-0.22, 0.33, -0.27, 0.41);
    s.quadraticCurveTo(-0.33, 0.43, -0.33, 0.36);
    s.lineTo(-0.3, 0.13);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -0.1);
    sela.push(g);
    // o friso de ouro em volta do assento, dos dois lados
    for (const lado of [-1, 1]) {
      const pts = s.getPoints(8).filter((q) => q.y > 0.2).map((q) => new THREE.Vector3(q.x, q.y, lado * 0.137));
      ouro.push(fio(pts, 0.011, 20, 3));
    }
  }
  // ---- a MANTA embaixo da sela: dá a volta no tronco, com a barra recortada em três arcos de cada lado
  {
    const t0 = 0.3, t1 = 0.74, folga = 0.022;
    const borda = (u: number): number => 1.6 + 0.2 * Math.sin(Math.PI * ((u * 3) % 1));
    const geo = grade(18, 12, (u, v, alvo) => {
      const t = t0 + u * (t1 - t0), arco = borda(u);
      alvo.copy(naPele(cTronco, rTronco, t, Math.PI / 2 - arco + v * arco * 2, folga));
    });
    manta.push(geo);
    // o debrum de ouro na barra e nas pontas, e as borlas
    for (const lado of [0, 1]) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 4; k++) pts.push(naPele(cTronco, rTronco, t0, Math.PI / 2 + (lado ? 1 : -1) * (k / 4) * borda(0), folga + 0.006));
      for (let k = 1; k <= 36; k++) {
        const u = k / 36, arco = borda(u);
        pts.push(naPele(cTronco, rTronco, t0 + u * (t1 - t0), Math.PI / 2 + (lado ? 1 : -1) * arco, folga + 0.006));
      }
      for (let k = 1; k <= 4; k++) pts.push(naPele(cTronco, rTronco, t1, Math.PI / 2 + (lado ? 1 : -1) * (1 - k / 4) * borda(1), folga + 0.006));
      ouro.push(fio(pts, 0.012, 36, 3));
      for (let k = 0; k < 3; k++) {
        const u = (k + 0.5) / 3;
        const ponta = naPele(cTronco, rTronco, t0 + u * (t1 - t0), Math.PI / 2 + (lado ? 1 : -1) * borda(u), folga + 0.01);
        ouro.push(posta(bolinha(0.022, 6), [ponta.x, ponta.y - 0.012, ponta.z]));
        ouro.push(posta(new THREE.ConeGeometry(0.02, 0.06, 6), [ponta.x, ponta.y - 0.05, ponta.z], [Math.PI, 0, 0]));
      }
    }
  }
  // ---- os ARREIOS: a coleira com as joias e o guizo, a cabeçada, as rosetas, o freio, as rédeas e o estribo
  ouro.push(anelNaPele(cPescoco, rPescoco, 0.16, 0.012, 0.02));
  for (const th of [-Math.PI / 2, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55, 0.15, Math.PI - 0.15, -0.6, Math.PI + 0.6]) {
    const j = naPele(cPescoco, rPescoco, 0.16, th, 0.03);
    sela.push(posta(bolinha(0.021, 6), [j.x, j.y, j.z]));
  }
  {
    const g0 = naPele(cPescoco, rPescoco, 0.16, -Math.PI / 2, 0.065);
    ouro.push(posta(guizo(0.04, 8), [g0.x + 0.02, g0.y - 0.035, g0.z]));
  }
  ouro.push(anelNaPele(cCabeca, rCabeca, 0.72, 0.008, 0.013));
  ouro.push(anelNaPele(cCabeca, rCabeca, 0.16, 0.006, 0.012));
  for (const s of [-1, 1]) {
    const lado = s > 0 ? -0.25 : Math.PI + 0.25;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 6; k++) pts.push(naPele(cCabeca, rCabeca, 0.16 + (k / 6) * 0.56, lado, 0.008));
    ouro.push(fio(pts, 0.011, 10, 3));
    // a roseta na bochecha: o disco de ouro e a joia no meio
    const r0 = naPele(cCabeca, rCabeca, 0.32, lado, 0.012);
    ouro.push(posta(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 10), [r0.x, r0.y, r0.z], [Math.PI / 2, 0, 0]));
    sela.push(posta(bolinha(0.018, 6), [r0.x, r0.y, r0.z + s * 0.008]));
    // o freio no canto da boca
    const freio = naPele(cCabeca, rCabeca, 0.86, s > 0 ? -0.75 : Math.PI + 0.75, 0.012);
    ouro.push(posta(new THREE.TorusGeometry(0.03, 0.008, 4, 10), [freio.x, freio.y, freio.z]));
    // a rédea, do freio até o arção da sela, caindo um pouco no meio
    const arcao = new THREE.Vector3(0.27, 0.33, s * 0.13);
    const meio = freio.clone().lerp(arcao, 0.5);
    meio.y -= 0.08;
    meio.z = s * 0.2;
    sela.push(fio([freio, meio, arcao], 0.011, 14, 4));
    // o estribo: a correia e o arco de ouro com o piso
    const topo = new THREE.Vector3(0.03, 0.18, s * 0.185), baixo = new THREE.Vector3(0.03, -0.07, s * 0.235);
    sela.push(fio([topo, topo.clone().lerp(baixo, 0.5).add(new THREE.Vector3(0, 0, s * 0.02)), baixo], 0.012, 8, 4));
    ouro.push(posta(new THREE.TorusGeometry(0.045, 0.01, 4, 12, Math.PI * 1.2), [0.03, -0.11, s * 0.24], [0, 0, Math.PI * -0.1 + Math.PI]));
    ouro.push(posta(new THREE.BoxGeometry(0.075, 0.012, 0.03), [0.03, -0.153, s * 0.24]));
  }
  // os anéis de ouro onde a barra atravessa: em cima da sela e embaixo da barriga
  for (const y of [0.302, -0.268]) ouro.push(posta(new THREE.TorusGeometry(0.068, 0.016, 4, 12), [0, y, 0], [Math.PI / 2, 0, 0]));

  const e = ESCALA_DO_CAVALINHO;
  const pronto = (lista: THREE.BufferGeometry[]): THREE.BufferGeometry => {
    const g = juntar(lista);
    g.scale(e, e, e);
    g.computeBoundingSphere();
    return g;
  };
  return { corpo: pronto(corpo), crina: pronto(crina), sela: pronto(sela), manta: pronto(manta), ouro: pronto(ouro), escuro: pronto(escuro) };
}

// ============================================================ o carrossel

/** as medidas do carrossel */
const CR = {
  /** o raio do estrado (o assoalho que gira é um pouco menor) */
  estrado: 0.82,
  piso: 0.17,
  /** onde as barras ficam, e a altura do corpo do cavalinho no meio do sobe-e-desce */
  barra: 0.55,
  alturaDoCavalinho: 0.56,
  /** a marquise (o anel dos medalhões) */
  marquise: 0.8,
  baixoDaMarquise: 0.98,
  altoDaMarquise: 1.12,
  /** a aba e o cume da cobertura */
  aba: 0.84,
  cume: 1.36,
  /** quantos medalhões e gomos dão a volta */
  gomos: 12,
} as const;

/** o perfil da cobertura de circo: o raio e a altura em `s` (0 na aba, 1 no cume) */
const coberturaEm = (s: number): [number, number] => [CR.aba + (0.05 - CR.aba) * s, CR.altoDaMarquise + 0.005 + (CR.cume - CR.altoDaMarquise) * Math.pow(s, 1.45)];

/** o que a `anima` do carrossel precisa achar */
interface DadosDoCarrossel {
  gira: THREE.Object3D;
  cavalos: THREE.InstancedMesh[];
  lampadas: THREE.InstancedMesh;
  halos: THREE.InstancedMesh;
  bandeira: THREE.Object3D;
}

export function carrosselDeCavalinhos(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'quintal-presente-carrossel';
  const atlas = toon(P.pinturaDoLote, { mapa: texturaDoCarrossel() });
  const vinho = toon(P.carrosselVermelhoEscuro), vermelho = toon(P.carrosselVermelho), ouro = toon(P.carrosselOuro);
  const latao = toon(P.carrosselLatao), neve = toon(P.neveNosGalhos), festao = toon(P.carrosselFestao);
  const N = CR.gomos, passo = (Math.PI * 2) / N;

  // ---------------------------------------------------- o ESTRADO parado: o pé, a saia de painéis e a borda
  const estrado: THREE.BufferGeometry[] = [], estradoOuro: THREE.BufferGeometry[] = [], estradoAtlas: THREE.BufferGeometry[] = [];
  estrado.push(new THREE.LatheGeometry([[0.83, 0], [0.85, 0.008], [0.85, 0.03], [0.808, 0.036]].map(([r, y]) => new THREE.Vector2(r, y)), 72));
  estrado.push(new THREE.LatheGeometry([[0.806, 0.108], [0.85, 0.114], [0.85, 0.128], [0.835, 0.134], [0.3, 0.134]].map(([r, y]) => new THREE.Vector2(r, y)), 72));
  for (let k = 0; k < N; k++) {
    const painel = new THREE.CylinderGeometry(0.81, 0.81, 0.08, 6, 1, true, k * passo - passo / 2, passo);
    painel.translate(0, 0.072, 0);
    estradoAtlas.push(noAtlas(painel, AC.saia));
    // o pilarzinho dourado entre dois painéis
    const a = k * passo + passo / 2;
    estradoOuro.push(posta(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 6), [Math.sin(a) * 0.814, 0.072, Math.cos(a) * 0.814]));
  }
  for (const y of [0.034, 0.11]) estradoOuro.push(posta(new THREE.TorusGeometry(0.835, 0.007, 4, 72), [0, y, 0], [Math.PI / 2, 0, 0]));
  g.add(new THREE.Mesh(juntar(estrado), vinho));
  g.add(new THREE.Mesh(juntar(estradoOuro), ouro));
  g.add(new THREE.Mesh(juntar(estradoAtlas, true), atlas));
  // a neve que juntou em três cantos da beira
  {
    const montes: THREE.BufferGeometry[] = [];
    for (const [a, r] of [[0.55, 0.05], [3.9, 0.04]]) {
      montes.push(posta(new THREE.SphereGeometry(r, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), [Math.sin(a) * 0.838, 0.13, Math.cos(a) * 0.838], [0, a, 0], [2.2, 0.36, 0.7]));
    }
    g.add(new THREE.Mesh(juntar(montes), neve));
  }
  // a poça de luz das lâmpadas no chão
  g.add(pocaDeLuz(1.15, P.carrosselLampada, 0.1));

  // ---------------------------------------------------- o que GIRA
  const gira = new THREE.Group();
  gira.name = 'carrossel-de-cavalinhos';
  g.add(gira);
  const pAtlas: THREE.BufferGeometry[] = [], pOuro: THREE.BufferGeometry[] = [], pVinho: THREE.BufferGeometry[] = [];
  const pLatao: THREE.BufferGeometry[] = [], pVermelho: THREE.BufferGeometry[] = [], pNeve: THREE.BufferGeometry[] = [];

  // o assoalho e a borda dele
  {
    const piso = new THREE.CircleGeometry(0.79, 64);
    piso.rotateX(-Math.PI / 2);
    piso.translate(0, CR.piso, 0);
    pAtlas.push(noAtlas(piso, AC.assoalho));
    for (let k = 0; k < N; k++) {
      const b = new THREE.CylinderGeometry(0.79, 0.79, 0.032, 6, 1, true, k * passo - passo / 2, passo);
      b.translate(0, CR.piso - 0.016, 0);
      pAtlas.push(noAtlas(b, AC.borda));
    }
    pOuro.push(posta(new THREE.TorusGeometry(0.792, 0.008, 4, 72), [0, CR.piso, 0], [Math.PI / 2, 0, 0]));
  }
  // a COLUNA do meio: doze faces de espelho, os pilarzinhos de ouro nas quinas, o pé e o capitel
  {
    const apotema = 0.15, R = apotema / Math.cos(passo / 2), y0 = 0.245, y1 = 0.905;
    for (let k = 0; k < N; k++) {
      const a0 = k * passo - passo / 2, a1 = a0 + passo;
      const face = grade(1, 1, (u, v, alvo) => {
        const a = a0 + u * (a1 - a0);
        alvo.set(Math.sin(a) * R, y0 + v * (y1 - y0), Math.cos(a) * R);
      });
      pAtlas.push(noAtlas(face, AC.coluna));
      pOuro.push(posta(new THREE.CylinderGeometry(0.009, 0.009, y1 - y0, 6), [Math.sin(a0) * (R + 0.002), (y0 + y1) / 2, Math.cos(a0) * (R + 0.002)]));
    }
    pVinho.push(new THREE.LatheGeometry([[0.2, CR.piso - 0.002], [0.205, 0.19], [0.19, 0.205], [0.175, 0.215], [0.175, 0.235], [0.16, 0.25]].map(([r, y]) => new THREE.Vector2(r, y)), 36));
    pOuro.push(posta(new THREE.TorusGeometry(0.19, 0.012, 5, 32), [0, 0.205, 0], [Math.PI / 2, 0, 0]));
    pOuro.push(new THREE.LatheGeometry([[0.16, 0.9], [0.18, 0.915], [0.175, 0.93], [0.21, 0.955], [0.23, 0.975], [0.1, 0.98]].map(([r, y]) => new THREE.Vector2(r, y)), 36));
  }
  // o TETO por baixo da marquise: os raios creme e vermelho
  {
    const teto = new THREE.CircleGeometry(0.8, 64);
    teto.rotateX(Math.PI / 2);
    teto.translate(0, CR.baixoDaMarquise - 0.002, 0);
    pAtlas.push(noAtlas(teto, AC.teto));
  }
  // as seis BARRAS de latão torcido, com o copo de ouro em cima e embaixo
  const angDoCavalo = (i: number): number => (i / 6) * Math.PI * 2 + passo / 2;
  for (let i = 0; i < 6; i++) {
    const a = angDoCavalo(i), x = Math.sin(a) * CR.barra, z = Math.cos(a) * CR.barra;
    const y0 = CR.piso, y1 = CR.baixoDaMarquise, h = y1 - y0;
    pLatao.push(grade(10, 28, (u, v, alvo) => {
      const ang = u * Math.PI * 2, y = v * h;
      const r = 0.014 * (1 + 0.3 * Math.cos(2 * ang - y * 32));
      alvo.set(x + Math.sin(ang) * r, y0 + y, z + Math.cos(ang) * r);
    }, true));
    for (const [yy, vira] of [[y0, 0], [y1, Math.PI]] as const) {
      const copo = new THREE.LatheGeometry([[0.034, 0], [0.032, 0.012], [0.02, 0.022], [0.022, 0.04], [0.017, 0.05]].map(([r, y]) => new THREE.Vector2(r, y)), 10);
      pOuro.push(posta(copo, [x, yy, z], [vira, 0, 0]));
    }
  }
  // a MARQUISE: os doze medalhões, os frisos e o forro de baixo da aba
  for (let k = 0; k < N; k++) {
    const painel = new THREE.CylinderGeometry(CR.marquise, CR.marquise, CR.altoDaMarquise - CR.baixoDaMarquise, 6, 1, true, k * passo - passo / 2, passo);
    painel.translate(0, (CR.altoDaMarquise + CR.baixoDaMarquise) / 2, 0);
    pAtlas.push(noAtlas(painel, k % 2 ? AC.painelPinheiro : AC.painelEspelho));
    const a = k * passo + passo / 2;
    pOuro.push(posta(new THREE.CylinderGeometry(0.01, 0.01, CR.altoDaMarquise - CR.baixoDaMarquise, 6), [Math.sin(a) * (CR.marquise + 0.003), (CR.altoDaMarquise + CR.baixoDaMarquise) / 2, Math.cos(a) * (CR.marquise + 0.003)]));
  }
  pOuro.push(posta(new THREE.TorusGeometry(CR.marquise + 0.004, 0.01, 5, 72), [0, CR.baixoDaMarquise, 0], [Math.PI / 2, 0, 0]));
  {
    const forro = new THREE.RingGeometry(0.79, CR.aba + 0.004, 72);
    forro.rotateX(Math.PI / 2);
    forro.translate(0, CR.altoDaMarquise - 0.002, 0);
    pVinho.push(forro);
  }
  // o BABADO recortado embaixo da marquise: 24 arcos de tecido, a barra vermelha seguindo o recorte
  for (let k = 0; k < N * 2; k++) {
    const a0 = (k / (N * 2)) * Math.PI * 2 - passo / 2;
    const pedaco = grade(8, 2, (u, v, alvo) => {
      const a = a0 + u * (passo / 2);
      const fundura = 0.04 + 0.042 * Math.sin(Math.PI * u);
      const y = CR.baixoDaMarquise + 0.008 - (1 - v) * fundura;
      const r = CR.marquise - 0.006 + (1 - v) * 0.012;
      alvo.set(Math.sin(a) * r, y, Math.cos(a) * r);
    });
    pAtlas.push(noAtlas(pedaco, AC.babado));
    // a borlinha de ouro no fundo de cada arco
    const a = a0 + passo / 4, r = CR.marquise + 0.008;
    pOuro.push(posta(bolinha(0.009, 6), [Math.sin(a) * r, CR.baixoDaMarquise - 0.082, Math.cos(a) * r]));
  }
  // a COBERTURA: doze gomos que cedem um pouco entre as costuras, vermelho e creme
  for (let k = 0; k < N; k++) {
    const a0 = k * passo - passo / 2;
    const gomo = grade(6, 10, (u, v, alvo) => {
      const a = a0 + u * passo, [r, y] = coberturaEm(v);
      const cede = 0.018 * Math.sin(Math.PI * u) * (1 - v);
      alvo.set(Math.sin(a) * (r - cede * 0.4), y - cede, Math.cos(a) * (r - cede * 0.4));
    });
    pAtlas.push(noAtlas(gomo, k % 2 ? AC.gomoCreme : AC.gomoVermelho));
    // a costura de ouro, um fio por cima
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j <= 8; j++) {
      const [r, y] = coberturaEm((j / 8) * 0.96);
      pts.push(new THREE.Vector3(Math.sin(a0) * (r + 0.004), y + 0.007, Math.cos(a0) * (r + 0.004)));
    }
    pOuro.push(fio(pts, 0.009, 14, 3));
  }
  pOuro.push(posta(new THREE.TorusGeometry(CR.aba - 0.002, 0.013, 5, 72), [0, CR.altoDaMarquise + 0.004, 0], [Math.PI / 2, 0, 0]));
  // a NEVE escorrendo da cobertura: assenta por cima, mais grossa no cume, e pinga em línguas na beira
  {
    // as línguas descem pelo meio dos gomos (onde a lona cede), cada uma de um comprimento, redondas na ponta
    const borda = (u: number): number => {
      const a = u * Math.PI * 2;
      const gomo = Math.pow(Math.max(0, Math.cos(a * N / 2 * 2)), 6);
      const tamanho = 0.1 + 0.06 * Math.sin(Math.floor((a / (Math.PI * 2)) * N + 0.5) * 2.3);
      return 0.36 + gomo * tamanho + 0.015 * Math.sin(a * 17);
    };
    pNeve.push(grade(144, 7, (u, v, alvo) => {
      // de onde a língua de neve termina (1 − borda) até perto do cume
      const pe = 1 - borda(u), sv = pe + v * (0.985 - pe);
      const [r, y] = coberturaEm(sv);
      // a normal da cobertura no plano (r, y), para afastar a neve da lona
      const [r2, y2] = coberturaEm(Math.min(1, sv + 0.01));
      const dr = r2 - r, dy = y2 - y, len = Math.hypot(dr, dy) || 1;
      const nr = dy / len, ny = -dr / len;
      const grossura = 0.003 + 0.02 * Math.sqrt(Math.min(1, v * 3.2)) * (0.6 + sv * 0.6);
      const a = u * Math.PI * 2;
      alvo.set(Math.sin(a) * (r + nr * grossura), y + ny * grossura, Math.cos(a) * (r + nr * grossura));
    }, true));
  }
  // o FESTÃO de pinheiro na aba, em arcos entre os laços, e os laços vermelhos com o guizo
  {
    const pts: THREE.Vector3[] = [];
    const M = 144;
    for (let k = 0; k < M; k++) {
      const a = (k / M) * Math.PI * 2, cai = Math.abs(Math.sin((a + passo / 2) * (N / 2)));
      const r = CR.aba + 0.014 + cai * 0.006;
      pts.push(new THREE.Vector3(Math.sin(a) * r, CR.altoDaMarquise - 0.004 - cai * 0.026, Math.cos(a) * r));
    }
    const c = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
    // a corda torcida e fofa: o raio muda em volta e ao longo (o toon desenha os tufos)
    const geo = tubo(c, 216, 7, () => [0.019, 0.019], Y);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    const centro = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= 216; i++) {
      c.getPointAt(i / 216, centro);
      for (let j = 0; j < 7; j++) {
        const k = i * 7 + j;
        v.fromBufferAttribute(pos, k).sub(centro);
        const tufo = 1 + 0.26 * Math.cos((j / 7) * Math.PI * 2 * 2 + (i / 216) * Math.PI * 2 * 72);
        pos.setXYZ(k, centro.x + v.x * tufo, centro.y + v.y * tufo, centro.z + v.z * tufo);
      }
    }
    geo.computeVertexNormals();
    gira.add(new THREE.Mesh(geo, festao));
    const laco = lacinho(0.046);
    const sino = guizo(0.019, 7);
    for (let k = 0; k < N; k++) {
      const a = k * passo - passo / 2, r = CR.aba + 0.036;
      pVermelho.push(pela(laco, new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * r, CR.altoDaMarquise + 0.002, Math.cos(a) * r), new THREE.Quaternion().setFromAxisAngle(Y, a), new THREE.Vector3(1, 1, 1))));
      pOuro.push(posta(sino, [Math.sin(a) * (r + 0.004), CR.altoDaMarquise - 0.062, Math.cos(a) * (r + 0.004)]));
    }
  }
  // o REMATE do cume: o colar de ouro, a bola, a agulha e a estrela, e a bandeirinha que tremula
  {
    pOuro.push(new THREE.LatheGeometry([[0.085, CR.cume - 0.03], [0.095, CR.cume - 0.01], [0.07, CR.cume + 0.01], [0.04, CR.cume + 0.025], [0.035, CR.cume + 0.04]].map(([r, y]) => new THREE.Vector2(r, y)), 24));
    pOuro.push(posta(bolinha(0.045, 16), [0, CR.cume + 0.075, 0]));
    pOuro.push(posta(new THREE.CylinderGeometry(0.006, 0.012, 0.14, 8), [0, CR.cume + 0.17, 0]));
    const topo = estrela(0.055, 0.016, ouro);
    topo.position.set(0, CR.cume + 0.27, 0);
    gira.add(topo);
    const bandeira = new THREE.Group();
    bandeira.name = 'bandeirinha-do-carrossel';
    bandeira.position.set(0, CR.cume + 0.19, 0);
    gira.add(bandeira);
    const forma = new THREE.Shape();
    forma.moveTo(0, 0.035); forma.quadraticCurveTo(0.08, 0.03, 0.17, 0.0); forma.quadraticCurveTo(0.08, -0.01, 0, -0.035); forma.closePath();
    const pano = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.006, bevelEnabled: false, curveSegments: 8 }), vermelho);
    pano.position.set(0.006, 0, -0.003);
    bandeira.add(pano);
  }

  // ---------------------------------------------------- as LÂMPADAS: na barra da marquise, no festão e nas costuras
  const luzes: THREE.Vector3[] = [];
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2 + passo / 4;
    luzes.push(new THREE.Vector3(Math.sin(a) * (CR.marquise + 0.012), CR.baixoDaMarquise + 0.012, Math.cos(a) * (CR.marquise + 0.012)));
  }
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, cai = Math.abs(Math.sin((a + passo / 2) * (N / 2)));
    const r = CR.aba + 0.036 + cai * 0.006;
    if (k % 2 === 0) continue;
    luzes.push(new THREE.Vector3(Math.sin(a) * r, CR.altoDaMarquise - 0.008 - cai * 0.026, Math.cos(a) * r));
  }
  for (let k = 0; k < N; k++) {
    const a = k * passo - passo / 2;
    for (const s of [0.28, 0.58]) {
      const [r, y] = coberturaEm(s);
      luzes.push(new THREE.Vector3(Math.sin(a) * (r + 0.014), y + 0.016, Math.cos(a) * (r + 0.014)));
    }
  }
  const lampadas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), flat(P.pinturaDoLote), luzes.length);
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.carrosselLampada, 0.5), luzes.length);
  const m = new THREE.Matrix4();
  luzes.forEach((p, i) => {
    lampadas.setMatrixAt(i, m.makeScale(0.014, 0.017, 0.014).setPosition(p));
    halos.setMatrixAt(i, m.makeScale(0.09, 0.09, 0.09).setPosition(p));
    lampadas.setColorAt(i, new THREE.Color(P.carrosselLampada));
    halos.setColorAt(i, new THREE.Color(P.carrosselLampada));
  });
  lampadas.name = 'lampadas-do-carrossel';
  halos.name = 'halos-do-carrossel';
  for (const l of [lampadas, halos]) { l.userData.semSombra = true; l.castShadow = false; l.frustumCulled = false; gira.add(l); }
  halos.renderOrder = 3;

  // ---------------------------------------------------- os SEIS CAVALINHOS, um lote por material
  const partes = cavalinho();
  const branco = toon(P.pinturaDoLote);
  const lotes: Array<[keyof PartesDoCavalinho, THREE.Material, number | null]> = [
    ['corpo', branco, 0], ['crina', branco, 1], ['sela', branco, 2], ['manta', branco, 3],
    ['ouro', ouro, null], ['escuro', toon(P.cascoDoCavalo), null],
  ];
  const cavalos: THREE.InstancedMesh[] = [];
  const cor = new THREE.Color();
  for (const [qual, mat, coluna] of lotes) {
    const lote = new THREE.InstancedMesh(partes[qual], mat, 6);
    lote.name = `cavalinhos-${qual}`;
    lote.frustumCulled = false;
    if (coluna !== null) for (let i = 0; i < 6; i++) lote.setColorAt(i, cor.set(CAVALINHOS[i][coluna]));
    gira.add(lote);
    cavalos.push(lote);
  }

  gira.add(new THREE.Mesh(juntar(pAtlas, true), atlas));
  gira.add(new THREE.Mesh(juntar(pOuro), ouro));
  gira.add(new THREE.Mesh(juntar(pVinho), vinho));
  gira.add(new THREE.Mesh(juntar(pLatao), latao));
  gira.add(new THREE.Mesh(juntar(pVermelho), vermelho));
  gira.add(new THREE.Mesh(juntar(pNeve), neve));

  const dados: DadosDoCarrossel = { gira, cavalos, lampadas, halos, bandeira: gira.getObjectByName('bandeirinha-do-carrossel')! };
  g.userData.carrossel = dados;
  animarCarrossel(g, 0);
  return g;
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
const _acesa = new THREE.Color(), _apagada = new THREE.Color(), _c = new THREE.Color();

/** o carrossel girando, os cavalinhos subindo e descendo (e balançando o corpo), as lâmpadas correndo */
export function animarCarrossel(peca: THREE.Object3D, t: number): void {
  const d = peca.userData.carrossel as DadosDoCarrossel | undefined;
  if (!d) return;
  d.gira.rotation.y = t * 0.42;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / CR.gomos;
    const fase = t * 2.1 + (i % 2) * Math.PI + i * 0.35;
    _p.set(Math.sin(a) * CR.barra, CR.alturaDoCavalinho + Math.sin(fase) * 0.05, Math.cos(a) * CR.barra);
    // de frente para onde o carrossel anda, e o corpo balançando: sobe de cabeça erguida, desce de cabeça baixa
    _q.setFromAxisAngle(Y, a);
    _q2.setFromAxisAngle(Z, Math.cos(fase) * 0.11);
    _q.multiply(_q2);
    _m.compose(_p, _q, _s);
    for (const lote of d.cavalos) lote.setMatrixAt(i, _m);
  }
  for (const lote of d.cavalos) lote.instanceMatrix.needsUpdate = true;
  // as lâmpadas: duas de três acesas, correndo em volta, e todas piscando juntas de vez em quando
  _acesa.set(P.carrosselLampada);
  _apagada.set(P.carrosselLampadaApagada);
  const n = d.lampadas.count, passo = Math.floor(t * 5), todas = Math.floor(t / 4) % 4 === 3;
  for (let i = 0; i < n; i++) {
    const acesa = todas ? (passo % 2 === 0 ? 1 : 0.3) : (i + passo) % 3 !== 0 ? 1 : 0.25;
    d.lampadas.setColorAt(i, _c.copy(_apagada).lerp(_acesa, acesa));
    d.halos.setColorAt(i, _c.copy(_acesa).multiplyScalar(acesa * acesa));
  }
  d.lampadas.instanceColor!.needsUpdate = true;
  d.halos.instanceColor!.needsUpdate = true;
  // a bandeirinha tremulando
  d.bandeira.rotation.y = Math.sin(t * 3.1) * 0.35 + Math.sin(t * 7.3) * 0.08;
}

// ============================================================ o trenó: o contorno da lateral

/** um TRECHO de contorno: a letra (M, L, Q ou C) e os números. O mesmo traço serve à forma do three e ao canvas */
type Trecho = [string, ...number[]];
/** quem sabe traçar: o `THREE.Shape`, o `THREE.Path` e o contexto do canvas falam a mesma língua */
interface Pena {
  moveTo(x: number, y: number): unknown;
  lineTo(x: number, y: number): unknown;
  quadraticCurveTo(cx: number, cy: number, x: number, y: number): unknown;
  bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): unknown;
}

function tracar(pena: Pena, trechos: readonly Trecho[], tx = (x: number): number => x, ty = (y: number): number => y): void {
  for (const t of trechos) {
    const v = t.slice(1) as number[];
    if (t[0] === 'M') pena.moveTo(tx(v[0]), ty(v[1]));
    else if (t[0] === 'L') pena.lineTo(tx(v[0]), ty(v[1]));
    else if (t[0] === 'Q') pena.quadraticCurveTo(tx(v[0]), ty(v[1]), tx(v[2]), ty(v[3]));
    else pena.bezierCurveTo(tx(v[0]), ty(v[1]), tx(v[2]), ty(v[3]), tx(v[4]), ty(v[5]));
  }
}

/**
 * A LATERAL do trenó, de perfil (x para a frente, y para cima, em metros), no sentido anti-horário: o fundo reto, a
 * frente subindo num cisne até o nariz que vira por cima, o painel descendo até o vão do banco, e a traseira alta
 * que enrola para trás no alto. É a forma das duas laterais, o desenho pintado nelas e a beira de ouro.
 */
const LATERAL: Trecho[] = [
  ['M', -0.70, 0.27],
  ['L', 0.40, 0.27],
  ['Q', 0.66, 0.27, 0.70, 0.46],
  ['C', 0.73, 0.60, 0.74, 0.78, 0.64, 0.86],
  ['Q', 0.56, 0.92, 0.47, 0.84],
  ['C', 0.38, 0.75, 0.30, 0.58, 0.16, 0.56],
  ['Q', -0.14, 0.545, -0.40, 0.61],
  ['C', -0.52, 0.66, -0.56, 0.86, -0.62, 0.98],
  ['Q', -0.70, 1.10, -0.84, 1.03],
  ['C', -0.92, 0.95, -0.76, 0.66, -0.75, 0.42],
  ['Q', -0.75, 0.29, -0.70, 0.27],
];

/** um pedaço do contorno (dos trechos `de` a `ate`) como caminho do three, para amostrar */
function pedacoDaLateral(de: number, ate: number): THREE.Path {
  const p = new THREE.Path();
  const ant = LATERAL[de - 1];
  p.moveTo(Number(ant[ant.length - 2]), Number(ant[ant.length - 1]));
  tracar(p, LATERAL.slice(de, ate + 1));
  return p;
}

/** a altura do topo da lateral em `x`, do nariz até a subida da traseira (o vão do banco no meio) */
const topoDaLateral = (() => {
  const pts = pedacoDaLateral(4, 7).getSpacedPoints(200).sort((a, b) => a.x - b.x);
  return (x: number): number => {
    if (x <= pts[0].x) return pts[0].y;
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].x >= x) {
        const a = pts[i - 1], b = pts[i], k = (x - a.x) / (b.x - a.x || 1);
        return a.y + (b.y - a.y) * k;
      }
    }
    return pts[pts.length - 1].y;
  };
})();

/** a caixa da lateral, e a escala dela no atlas (o mesmo número pinta o canvas e põe o UV da tampa) */
const CAIXA_DA_LATERAL = (() => {
  const f = new THREE.Shape();
  tracar(f, LATERAL);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of f.getPoints(40)) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  return { x0: x0 - 0.03, x1: x1 + 0.03, y0: y0 - 0.03, y1: y1 + 0.03 };
})();

// ============================================================ o trenó: o atlas pintado

const AT = {
  painel: regiao(8, 8, 1008, 504),
  xadrez: regiao(8, 528, 240, 240),
  estopa: regiao(264, 528, 240, 240),
} as const;

/** a lateral no canvas: metros para pixels, a mesma conta nos dois sentidos */
const NA_LATERAL = (() => {
  const r = AT.painel;
  const rx = r.u0 * ATLAS, ry = (1 - r.v1) * ATLAS, rw = (r.u1 - r.u0) * ATLAS, rh = (r.v1 - r.v0) * ATLAS;
  const { x0, x1, y0, y1 } = CAIXA_DA_LATERAL;
  const s = Math.min(rw / (x1 - x0), rh / (y1 - y0));
  const ox = rx + (rw - (x1 - x0) * s) / 2, oy = ry + (rh - (y1 - y0) * s) / 2;
  return {
    escala: s,
    px: (x: number): number => ox + (x - x0) * s,
    py: (y: number): number => oy + (y1 - y) * s,
  };
})();

/** a espiral de ouro pintada: sai do ponto `(x, y)` e enrola `voltas` para dentro em volta de um centro ao lado */
function espiralPintada(c: CanvasRenderingContext2D, x: number, y: number, raio: number, angulo: number, giro: number, voltas = 1.6): void {
  const cx = x - Math.cos(angulo) * raio, cy = y - Math.sin(angulo) * raio;
  c.beginPath();
  const n = 40;
  for (let k = 0; k <= n; k++) {
    const f = (k / n) * voltas * Math.PI * 2, r = raio * (1 - 0.78 * (k / n));
    const xx = cx + Math.cos(angulo + giro * f) * r, yy = cy + Math.sin(angulo + giro * f) * r;
    if (k === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
  }
  c.stroke();
}

/** a FOLHA de acanto pintada: a gota com a nervura, apontando para `angulo` */
function folhinha(c: CanvasRenderingContext2D, x: number, y: number, tam: number, angulo: number): void {
  c.save();
  c.translate(x, y);
  c.rotate(angulo);
  c.fillStyle = hex(P.carrosselOuroEscuro);
  c.beginPath(); c.ellipse(tam * 0.5, 0, tam * 0.62, tam * 0.27, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = hex(P.trenoOuro);
  c.beginPath(); c.ellipse(tam * 0.5, 0, tam * 0.52, tam * 0.19, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = hex(P.carrosselOuroEscuro);
  c.lineWidth = Math.max(1, tam * 0.06);
  c.beginPath(); c.moveTo(tam * 0.05, 0); c.lineTo(tam * 0.9, 0); c.stroke();
  c.restore();
}

/**
 * A VIDEIRA de ouro: a haste ondulando de `x0` a `x1` e, em cada crista, uma espiral enrolando para fora e uma
 * folhinha. Riscada duas vezes (o contorno escuro e o ouro por cima), como entalhe dourado.
 */
function videira(c: CanvasRenderingContext2D, x0: number, x1: number, y0: number, a: number, n: number, w: number): void {
  const passo = (x1 - x0) / n;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const [larg, cor] of [[w + 3, P.carrosselOuroEscuro], [w, P.trenoOuro]] as const) {
    c.strokeStyle = hex(cor);
    c.lineWidth = larg;
    c.beginPath();
    for (let k = 0; k <= n * 16; k++) {
      const x = x0 + (k / 16) * passo, y = y0 + Math.sin((k / 16) * Math.PI) * a;
      if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
    c.lineWidth = larg * 0.8;
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? -1 : 1, cx = x0 + (i + 0.5) * passo, cy = y0 + lado * a;
      espiralPintada(c, cx, cy, passo * 0.3, lado > 0 ? Math.PI / 2 : -Math.PI / 2, i % 4 < 2 ? 1 : -1, 1.25);
    }
  }
  for (let i = 0; i < n; i++) {
    const lado = i % 2 ? -1 : 1, x = x0 + (i + 1) * passo;
    if (i < n - 1) folhinha(c, x, y0, passo * 0.42, lado > 0 ? -2.3 : 2.3);
  }
}

/** desenha `fn` girado em volta de `(x, y)` */
function girado(c: CanvasRenderingContext2D, x: number, y: number, ang: number, fn: () => void): void {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  fn();
  c.restore();
}

function texturaDoTreno(): THREE.CanvasTexture {
  return novaTextura('atlas-do-treno', 1, (c) => {
    // ---- a LATERAL: a laca vermelha com o brilho, a moldura de ouro rente à beira, a filigrana e o medalhão
    {
      const { px: X, py: Yp, escala } = NA_LATERAL;
      const M = (m: number): number => m * escala;
      const [x, y, w, h] = fundo(c, AT.painel, P.trenoLaca);
      const caminho = (): void => { c.beginPath(); tracar(c, LATERAL, X, Yp); c.closePath(); };
      const laca = c.createLinearGradient(0, Yp(1.1), 0, Yp(0.27));
      laca.addColorStop(0, hex(P.trenoLaca));
      laca.addColorStop(0.6, hex(P.trenoLaca));
      laca.addColorStop(1, hex(P.trenoLacaEscura));
      c.fillStyle = laca;
      c.fillRect(x - 6, y - 6, w + 12, h + 12);
      c.save();
      caminho();
      c.clip();
      // o brilho da laca: uma faixa clara e mole, de comprido
      for (const [yy, alto, forca] of [[0.49, 0.045, 0.16], [0.47, 0.012, 0.22], [0.8, 0.06, 0.1]] as const) {
        c.globalAlpha = forca;
        c.fillStyle = hex(P.presenteDouradoBrilho);
        c.beginPath(); c.ellipse(X(yy > 0.7 ? -0.6 : 0.0), Yp(yy), M(yy > 0.7 ? 0.06 : 0.62), M(alto), yy > 0.7 ? -1.2 : -0.03, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1;
      // a moldura: o ouro largo rente à beira, a laca, e o filete de ouro por dentro (riscos do mesmo contorno, cortados por ele)
      c.lineJoin = 'round';
      for (const [meia, cor] of [[0.036, P.carrosselOuroEscuro], [0.033, P.trenoOuro], [0.028, laca], [0.0205, P.carrosselOuroEscuro], [0.0185, P.trenoOuro], [0.004, P.carrosselOuroEscuro]] as const) {
        c.strokeStyle = typeof cor === 'number' ? hex(cor) : cor;
        c.lineWidth = M(meia * 2);
        caminho();
        c.stroke();
      }
      // as contas de ouro por dentro do filete
      {
        const f = new THREE.Shape();
        tracar(f, LATERAL);
        const pts = f.getSpacedPoints(230);
        c.fillStyle = hex(P.trenoOuro);
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[(i + pts.length - 2) % (pts.length - 1)], b = pts[i + 1];
          const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
          const qx = pts[i].x - (ty / l) * 0.046, qy = pts[i].y + (tx / l) * 0.046;
          c.beginPath(); c.arc(X(qx), Yp(qy), M(0.0042), 0, Math.PI * 2); c.fill();
        }
      }
      // a videira de ouro correndo embaixo, de trás até a frente
      videira(c, X(-0.6), X(0.46), Yp(0.33), M(0.011), 10, M(0.0055));
      // o MEDALHÃO do meio: o veludo verde na moldura de contas, a estrela, e as volutas dos lados
      {
        const cx = X(0.035), cy = Yp(0.44), rx = M(0.074), ry = M(0.056);
        const oval = (): void => { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
        const g = c.createRadialGradient(cx - rx * 0.3, cy - ry * 0.4, 2, cx, cy, rx * 1.1);
        g.addColorStop(0, hex(P.trenoVeludo));
        g.addColorStop(1, hex(P.trenoVeludoEscuro));
        c.fillStyle = g; oval(); c.fill();
        c.lineWidth = M(0.012); c.strokeStyle = hex(P.carrosselOuroEscuro); oval(); c.stroke();
        c.lineWidth = M(0.008); c.strokeStyle = hex(P.trenoOuro); oval(); c.stroke();
        c.fillStyle = hex(P.presenteDouradoBrilho);
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2;
          c.beginPath(); c.arc(cx + Math.cos(a) * (rx + M(0.012)), cy + Math.sin(a) * (ry + M(0.012)), M(0.0035), 0, Math.PI * 2); c.fill();
        }
        estrelinha(c, cx, cy + M(0.004), M(0.036), P.carrosselOuroEscuro);
        estrelinha(c, cx, cy + M(0.002), M(0.032), P.trenoOuro);
        c.fillStyle = hex(P.presenteDouradoBrilho);
        for (const [dx, dy, r] of [[-0.05, -0.028, 0.004], [0.052, -0.022, 0.003], [-0.045, 0.03, 0.003], [0.048, 0.03, 0.004]] as const) {
          c.beginPath(); c.arc(cx + M(dx), cy + M(dy), M(r), 0, Math.PI * 2); c.fill();
        }
        voluta(c, cx - rx - M(0.02), cy + M(0.008), M(0.0017), -1, P.trenoOuro);
        voluta(c, cx + rx + M(0.02), cy + M(0.008), M(0.0017), 1, P.trenoOuro);
        azevinho(c, cx - rx - M(0.105), cy - M(0.004), M(0.0022), 1);
        azevinho(c, cx + rx + M(0.105), cy - M(0.004), M(0.0022), -1);
        for (const s of [-1, 1]) {
          voluta(c, cx + s * (rx + M(0.17)), cy + M(0.012), M(0.0014), -s, P.trenoOuro);
          estrelinha(c, cx + s * (rx + M(0.235)), cy - M(0.004), M(0.011), P.trenoOuro);
        }
      }
      // a TRASEIRA alta: as volutas em pé, a espiral grande do alto e a estrela
      {
        girado(c, X(-0.665), Yp(0.66), -Math.PI / 2 + 0.08, () => voluta(c, 0, 0, M(0.0021), 1, P.trenoOuro));
        girado(c, X(-0.7), Yp(0.82), -Math.PI / 2 + 0.25, () => voluta(c, 0, 0, M(0.0016), -1, P.trenoOuro));
        c.lineCap = 'round';
        for (const [larg, cor] of [[M(0.0105), P.carrosselOuroEscuro], [M(0.0065), P.trenoOuro]] as const) {
          c.strokeStyle = hex(cor); c.lineWidth = larg;
          espiralPintada(c, X(-0.72), Yp(0.9), M(0.05), Math.PI * 0.9, 1, 1.4);
        }
        for (const [fx, fy, a] of [[-0.6, 0.6, -0.6], [-0.63, 0.78, -1.2], [-0.74, 0.55, -2.0], [-0.69, 0.47, -2.7]] as const) folhinha(c, X(fx), Yp(fy), M(0.03), a);
        estrelinha(c, X(-0.67), Yp(0.5), M(0.014), P.trenoOuro);
      }
      // a FRENTE: a espiral grande embaixo do nariz, as volutas descendo pelo cisne e as folhas
      {
        c.lineCap = 'round';
        for (const [larg, cor] of [[M(0.012), P.carrosselOuroEscuro], [M(0.0075), P.trenoOuro]] as const) {
          c.strokeStyle = hex(cor); c.lineWidth = larg;
          espiralPintada(c, X(0.6), Yp(0.73), M(0.06), -Math.PI * 0.35, -1, 1.5);
        }
        girado(c, X(0.6), Yp(0.5), -Math.PI / 2 - 0.35, () => voluta(c, 0, 0, M(0.0018), 1, P.trenoOuro));
        girado(c, X(0.43), Yp(0.47), 0.4, () => voluta(c, 0, 0, M(0.0014), -1, P.trenoOuro));
        for (const [fx, fy, a] of [[0.5, 0.62, 2.6], [0.66, 0.6, -1.4], [0.55, 0.39, 0.5], [0.36, 0.52, 2.9]] as const) folhinha(c, X(fx), Yp(fy), M(0.03), a);
        estrelinha(c, X(0.66), Yp(0.42), M(0.014), P.trenoOuro);
        estrelinha(c, X(0.3), Yp(0.4), M(0.01), P.trenoOuro);
      }
      c.restore();
    }

    // ---- a MANTA XADREZ: o vermelho, as faixas verdes se cruzando, os fios creme e dourado, e a barra creme
    {
      const [x, y, w, h] = fundo(c, AT.xadrez, P.mantaXadrezVermelho);
      const passo = w / 3;
      for (const vertical of [true, false]) {
        for (let k = 0; k < 4; k++) {
          const p = (vertical ? x : y) + k * passo - passo * 0.15;
          c.globalAlpha = 0.55;
          c.fillStyle = hex(P.mantaXadrezVerde);
          if (vertical) c.fillRect(p, y - 6, passo * 0.34, h + 12); else c.fillRect(x - 6, p, w + 12, passo * 0.34);
          c.globalAlpha = 0.8;
          c.fillStyle = hex(P.trenoLacaEscura);
          if (vertical) c.fillRect(p + passo * 0.155, y - 6, 2, h + 12); else c.fillRect(x - 6, p + passo * 0.155, w + 12, 2);
          c.fillStyle = hex(P.mantaXadrezListra);
          if (vertical) c.fillRect(p + passo * 0.62, y - 6, 3, h + 12); else c.fillRect(x - 6, p + passo * 0.62, w + 12, 3);
          c.fillStyle = hex(P.trenoOuro);
          if (vertical) c.fillRect(p + passo * 0.78, y - 6, 1.5, h + 12); else c.fillRect(x - 6, p + passo * 0.78, w + 12, 1.5);
        }
      }
      // a sarja: os riscos de viés do tecido
      c.globalAlpha = 0.07;
      c.strokeStyle = hex(P.trenoLacaEscura);
      c.lineWidth = 1;
      for (let k = -h; k < w; k += 4) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); c.stroke(); }
      c.globalAlpha = 1;
      // a barra creme da bainha (v = 1 é a ponta que cai: o alto da região) e a ourela dos lados
      c.fillStyle = hex(P.mantaXadrezListra);
      c.fillRect(x - 6, y - 6, w + 12, 13);
      c.fillStyle = hex(P.trenoLacaEscura);
      c.fillRect(x - 6, y + 7, w + 12, 2);
      c.fillStyle = hex(P.mantaXadrezListra);
      c.fillRect(x + 4, y, 3, h); c.fillRect(x + w - 7, y, 3, h);
    }

    // ---- a ESTOPA do saco: a trama miúda, os fiapos, e a estrela vermelha carimbada na frente
    {
      const [x, y, w, h] = fundo(c, AT.estopa, P.sacoDeEstopa);
      const rnd = (k: number): number => Math.abs((Math.sin(k * 91.7) * 43758.5453) % 1);
      for (let k = 0; k < h; k += 3) {
        c.fillStyle = hex(k % 6 ? P.sacoCordao : P.mantaXadrezListra);
        c.globalAlpha = k % 6 ? 0.14 : 0.12;
        c.fillRect(x - 6, y + k, w + 12, 1.4);
      }
      for (let k = 0; k < w; k += 3) {
        c.fillStyle = hex(P.sacoCordao);
        c.globalAlpha = 0.1;
        c.fillRect(x + k, y - 6, 1.2, h + 12);
      }
      c.strokeStyle = hex(P.sacoCordao);
      c.lineWidth = 1;
      for (let k = 0; k < 90; k++) {
        c.globalAlpha = 0.25;
        const fx = x + rnd(k) * w, fy = y + rnd(k + 300) * h, a = rnd(k + 600) * Math.PI;
        c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a) * 7, fy + Math.sin(a) * 7); c.stroke();
      }
      c.globalAlpha = 0.88;
      estrelinha(c, x + w / 2, y + h * 0.55, 30, P.azevinhoBaga);
      for (const [dx, dy] of [[-44, -30], [42, -26], [-36, 34], [40, 36]]) estrelinha(c, x + w / 2 + dx, y + h * 0.55 + dy, 7, P.azevinhoBaga);
      c.globalAlpha = 1;
    }
  }, ATLAS);
}

// ============================================================ o trenó: as peças

/** só os triângulos de um grupo da `ExtrudeGeometry` (0 = as tampas, 1 = as beiras e o bisel) */
function doGrupo(geo: THREE.BufferGeometry, grupo: number): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  for (const nome of ['position', 'normal', 'uv']) {
    const a = geo.getAttribute(nome) as THREE.BufferAttribute | undefined;
    if (!a) continue;
    const arr: number[] = [];
    for (const gr of geo.groups) {
      if (gr.materialIndex !== grupo) continue;
      for (let i = gr.start; i < gr.start + gr.count; i++) for (let k = 0; k < a.itemSize; k++) arr.push(a.array[i * a.itemSize + k]);
    }
    out.setAttribute(nome, new THREE.Float32BufferAttribute(arr, a.itemSize));
  }
  return out;
}

/** a superfície lisa: os vértices iguais costurados e a normal da média (a beira curva sem facetas) */
function alisar(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = geo.clone();
  g.deleteAttribute('normal');
  if (g.getAttribute('uv')) g.deleteAttribute('uv');
  const m = mergeVertices(g, 1e-5);
  m.computeVertexNormals();
  return m;
}

/** a FAIXA de laca de lado a lado (a parede de trás, o painel da frente): a linha do meio de perfil, a grossura, e a largura */
function faixaDeLado(pontos: Array<[number, number]>, grossura: number, lado: number, largura: number): THREE.BufferGeometry {
  const c = new THREE.SplineCurve(pontos.map(([x, y]) => new THREE.Vector2(x, y)));
  const fora = c.getPoints(30);
  const forma = new THREE.Shape();
  fora.forEach((p, i) => (i ? forma.lineTo(p.x, p.y) : forma.moveTo(p.x, p.y)));
  for (let i = fora.length - 1; i >= 0; i--) forma.lineTo(fora[i].x + lado * grossura, fora[i].y);
  forma.closePath();
  const geo = new THREE.ExtrudeGeometry(forma, { depth: largura, bevelEnabled: false, curveSegments: 4 });
  geo.translate(0, 0, -largura / 2);
  return alisar(doGrupo(geo, 1));
}

/**
 * A ALMOFADA CAPITONÊ: o tampo fofo, que rola para baixo nas quatro beiras, com a covinha funda de cada botão e os
 * vincos em losango ligando um botão ao outro (o que faz o capitonê de verdade). `L` em x, `F` em z, `A` de altura;
 * a boca de baixo fica em `y = 0`. Devolve a malha, onde os botões ficam e a altura do tampo em `(x, z)`.
 */
function almofadaCapitone(L: number, F: number, A: number, hx: number, hz: number): { geo: THREE.BufferGeometry; botoes: V3[]; altura: (x: number, z: number) => number } {
  const fofo = (x: number, z: number): number => {
    const s = Math.min(1, Math.abs(x) / (L / 2)), t = Math.min(1, Math.abs(z) / (F / 2));
    return A * Math.sqrt(Math.max(0, 1 - s ** 6)) * Math.sqrt(Math.max(0, 1 - t ** 6));
  };
  const pontos: Array<[number, number]> = [];
  for (let m = -6; m <= 6; m++) {
    for (let n = -6; n <= 6; n++) {
      if ((m + n) % 2 !== 0) continue;
      if (Math.abs(m * hx) <= L / 2 - 0.06 && Math.abs(n * hz) <= F / 2 - 0.06) pontos.push([m * hx, n * hz]);
    }
  }
  const gr = Math.hypot(1 / hx, 1 / hz);
  const afunda = (x: number, z: number): number => {
    let cova = 0;
    for (const [bx, bz] of pontos) cova += Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / 0.028 ** 2);
    const a = x / hx - z / hz, b = x / hx + z / hz;
    const da = Math.abs(a - 2 * Math.round(a / 2)) / gr, db = Math.abs(b - 2 * Math.round(b / 2)) / gr;
    const vinco = Math.exp(-(Math.min(da, db) ** 2) / 0.0105 ** 2);
    return Math.max(Math.min(1, cova), vinco * 0.6);
  };
  const altura = (x: number, z: number): number => {
    const f = fofo(x, z);
    return f - afunda(x, z) * A * 0.38 * Math.pow(f / A, 1.4);
  };
  const espalha = (s: number): number => 0.55 * s + 0.45 * Math.sin((Math.PI / 2) * s);
  const nu = Math.round(F / 0.0105), nv = Math.round(L / 0.0105);
  // u anda em z e v em x: a face olha para cima (∂u × ∂v = z × x = +y)
  const geo = grade(nu, nv, (u, v, alvo) => {
    const z = espalha(u * 2 - 1) * F / 2, x = espalha(v * 2 - 1) * L / 2;
    alvo.set(x, altura(x, z) - 0.004, z);
  });
  return { geo, botoes: pontos.map(([x, z]) => [x, altura(x, z) - 0.002, z] as V3), altura };
}

/** a FOLHA de azevinho: a lança de pontas, dobrada na nervura (a frente olha para `+Z`, o cabo na origem, a ponta em `+X`) */
function folhaDeAzevinho(L: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const lobos = [[0.0, 0], [0.12, 0.09], [0.22, 0.2], [0.3, 0.15], [0.45, 0.24], [0.55, 0.17], [0.7, 0.22], [0.8, 0.12], [1.0, 0]];
  s.moveTo(0, 0);
  for (let k = 1; k < lobos.length; k++) {
    const [x0, y0] = lobos[k - 1], [x1, y1] = lobos[k];
    s.quadraticCurveTo(((x0 + x1) / 2) * L, ((y0 + y1) / 2) * L * 0.55, x1 * L, y1 * L * 0.5);
  }
  for (let k = lobos.length - 2; k >= 0; k--) {
    const [x0, y0] = lobos[k + 1], [x1, y1] = lobos[k];
    s.quadraticCurveTo(((x0 + x1) / 2) * L, -((y0 + y1) / 2) * L * 0.55, x1 * L, -y1 * L * 0.5);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: L * 0.04, bevelEnabled: false, curveSegments: 3 });
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + Math.abs(pos.getY(i)) * 0.55 - Math.sin((pos.getX(i) / L) * Math.PI) * L * 0.06);
  geo.computeVertexNormals();
  return geo;
}

/** o RAMINHO de azevinho: três folhas em leque e as três bolinhas, no quadro `m` (a frente para `+Z`) */
function raminho(m: THREE.Matrix4, tam: number, folhas: THREE.BufferGeometry[], bagas: THREE.BufferGeometry[]): void {
  const f = folhaDeAzevinho(tam);
  for (const [a, inc] of [[0.35, 0.2], [2.75, -0.2], [-1.4, 0.35]] as const) {
    folhas.push(pela(posta(f, [0, 0, 0], [inc, 0, a]), m));
  }
  for (const [x, y, r] of [[0, 0.012, 0.32], [0.014, -0.006, 0.28], [-0.013, -0.008, 0.3]] as const) {
    bagas.push(pela(posta(bolinha(tam * r * 0.5, 8), [x * tam / 0.07, y * tam / 0.07, tam * 0.12]), m));
  }
}

/** o quadro de uma peça pousada: posição, giro (Euler XYZ) e escala */
const quadro = (p: V3, r: V3 = [0, 0, 0], s = 1): THREE.Matrix4 =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(s, s, s));

/** a LANTERNA de carruagem: o aro, o chapéu de quatro águas, a caixa de vidro aceso na armação de ferro e o pé */
function lanternaDeCarruagem(ferro: THREE.Material, ouro: THREE.Material, vidro: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const f: THREE.BufferGeometry[] = [], o: THREE.BufferGeometry[] = [];
  const quatro = (pts: Array<[number, number]>): THREE.BufferGeometry =>
    new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 4).rotateY(Math.PI / 4);
  f.push(posta(new THREE.TorusGeometry(0.012, 0.0028, 4, 12), [0, -0.006, 0]));
  f.push(posta(new THREE.CylinderGeometry(0.0065, 0.009, 0.022, 6), [0, -0.03, 0]));
  o.push(posta(new THREE.CylinderGeometry(0.014, 0.012, 0.008, 8), [0, -0.022, 0]));
  f.push(quatro([[0.0, -0.036], [0.02, -0.038], [0.032, -0.047], [0.047, -0.062], [0.062, -0.072], [0.064, -0.078], [0.05, -0.08]]));
  // a armação: os quatro montantes e os dois quadros de ouro
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) f.push(posta(new THREE.CylinderGeometry(0.0045, 0.0045, 0.114, 5), [sx * 0.043, -0.135, sz * 0.043]));
  for (const yy of [-0.08, -0.19]) {
    for (const s of [-1, 1]) {
      o.push(posta(new THREE.BoxGeometry(0.096, 0.008, 0.008), [0, yy, s * 0.043]));
      o.push(posta(new THREE.BoxGeometry(0.008, 0.0082, 0.096), [s * 0.043, yy, 0]));
    }
  }
  // o caixilho do meio de cada vidro, em cruz
  for (const s of [-1, 1]) {
    f.push(posta(new THREE.BoxGeometry(0.005, 0.108, 0.005), [0, -0.135, s * 0.0425]));
    f.push(posta(new THREE.BoxGeometry(0.005, 0.108, 0.005), [s * 0.0425, -0.135, 0]));
    f.push(posta(new THREE.BoxGeometry(0.082, 0.005, 0.005), [0, -0.12, s * 0.0425]));
    f.push(posta(new THREE.BoxGeometry(0.005, 0.0052, 0.082), [s * 0.0425, -0.12, 0]));
  }
  f.push(quatro([[0.062, -0.193], [0.062, -0.199], [0.05, -0.205], [0.03, -0.213], [0.016, -0.222], [0.0, -0.226]]));
  o.push(posta(bolinha(0.0095, 8), [0, -0.233, 0]));
  g.add(new THREE.Mesh(juntar(f), ferro));
  g.add(new THREE.Mesh(juntar(o), ouro));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.108, 0.082).translate(0, -0.135, 0), vidro));
  return g;
}

/** a forma do patim de perfil: o caracolzinho de trás, o reto no chão, a subida da frente e a espiral grande */
const PATIM: Array<[number, number]> = [
  [-0.80, 0.135], [-0.855, 0.12], [-0.875, 0.075], [-0.85, 0.042], [-0.79, 0.024], [-0.55, 0.022], [-0.1, 0.022], [0.35, 0.022],
  [0.62, 0.035], [0.78, 0.085], [0.89, 0.18], [0.945, 0.31], [0.935, 0.44], [0.875, 0.53], [0.79, 0.56], [0.725, 0.52],
  [0.71, 0.455], [0.75, 0.415], [0.80, 0.43], [0.815, 0.475], [0.787, 0.495],
];
/** de lado a lado: as laterais (a face de fora), os patins, e as lanternas */
const TR = { fora: 0.36, patim: 0.33, lanterna: 0.4, ganchoX: 0.812, ganchoY: 1.072 } as const;

/** o que a `anima` do trenó precisa achar */
interface DadosDoTreno {
  lanternas: THREE.Object3D[];
  halos: THREE.InstancedMesh;
  guizos: THREE.InstancedMesh;
  ganchos: THREE.Vector3[];
  faiscas: THREE.InstancedMesh;
  origens: THREE.Vector3[];
}

export function trenoDoNoel(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'quintal-presente-treno';
  const atlas = toon(P.pinturaDoLote, { mapa: texturaDoTreno() });
  const laca = toon(P.trenoLaca), lacaEscura = toon(P.trenoLacaEscura), ouro = toon(P.trenoOuro), veludo = toon(P.trenoVeludo);
  const neve = toon(P.neveNosGalhos), ferro = toon(P.ferroForjado), vidro = toon(P.lanternaDoTreno, { glow: 0.85 });
  const pAtlas: THREE.BufferGeometry[] = [], pLaca: THREE.BufferGeometry[] = [], pEscura: THREE.BufferGeometry[] = [], pOuro: THREE.BufferGeometry[] = [];
  const pVeludo: THREE.BufferGeometry[] = [], pNeve: THREE.BufferGeometry[] = [], pFerro: THREE.BufferGeometry[] = [], pCordao: THREE.BufferGeometry[] = [];
  const pCreme: THREE.BufferGeometry[] = [], pFolha: THREE.BufferGeometry[] = [], pBaga: THREE.BufferGeometry[] = [];

  // ---------------------------------------------------- as LATERAIS: a tampa pintada no atlas e a beira de laca com bisel
  {
    const forma = new THREE.Shape();
    tracar(forma, LATERAL);
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 3, curveSegments: 22 });
    const tampas = doGrupo(geo, 0);
    const uv = tampas.getAttribute('uv') as THREE.BufferAttribute, pos = tampas.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, NA_LATERAL.px(pos.getX(i)) / ATLAS, 1 - NA_LATERAL.py(pos.getY(i)) / ATLAS);
    const beiras = alisar(doGrupo(geo, 1));
    for (const z of [TR.fora - 0.05, -TR.fora + 0.01]) {
      pAtlas.push(tampas.clone().translate(0, 0, z));
      pLaca.push(beiras.clone().translate(0, 0, z));
    }
    // o friso de ouro em relevo, rente à beira de cima, nas duas faces de fora
    const pts = pedacoDaLateral(2, 9).getSpacedPoints(150);
    for (const s of [-1, 1]) {
      const friso = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
        return new THREE.Vector3(p.x - (ty / l) * 0.014, p.y + (tx / l) * 0.014, s * (TR.fora + 0.0015));
      });
      pOuro.push(fio(friso, 0.0075, 220, 6));
    }
  }

  // ---------------------------------------------------- a CAIXA por dentro: a parede de trás, o painel da frente, o fundo e o banco
  pLaca.push(faixaDeLado([[-0.70, 0.29], [-0.71, 0.5], [-0.725, 0.7], [-0.75, 0.88], [-0.775, 0.99]], 0.035, 1, 0.62));
  pLaca.push(faixaDeLado([[0.44, 0.29], [0.565, 0.36], [0.625, 0.5], [0.635, 0.66], [0.59, 0.8]], 0.035, -1, 0.62));
  pEscura.push(posta(new THREE.BoxGeometry(1.13, 0.04, 0.62), [-0.135, 0.29, 0]));
  pLaca.push(posta(new THREE.BoxGeometry(0.58, 0.16, 0.62), [-0.39, 0.37, 0]));
  pOuro.push(posta(new THREE.CylinderGeometry(0.006, 0.006, 0.6, 8), [-0.098, 0.447, 0], [Math.PI / 2, 0, 0]));
  pOuro.push(posta(new THREE.CylinderGeometry(0.005, 0.005, 0.6, 8), [-0.098, 0.31, 0], [Math.PI / 2, 0, 0]));

  // ---------------------------------------------------- os ROLOS do alto: a traseira e o nariz enrolados, com as volutas de ouro nas pontas
  const rolos: Array<[number, number, number]> = [[-0.735, 1.006, 0.062], [0.562, 0.846, 0.056]];
  for (const [x, y, r] of rolos) {
    pLaca.push(posta(new THREE.CylinderGeometry(r, r, 0.75, 32), [x, y, 0], [Math.PI / 2, 0, 0]));
    for (const s of [-1, 1]) {
      pOuro.push(posta(new THREE.CylinderGeometry(r * 1.04, r * 1.04, 0.008, 32), [x, y, s * 0.376], [Math.PI / 2, 0, 0]));
      pOuro.push(posta(new THREE.TorusGeometry(r * 1.005, 0.005, 5, 32), [x, y, s * 0.36]));
      const espiral: THREE.Vector3[] = [];
      for (let k = 0; k <= 50; k++) {
        const f = (k / 50) * Math.PI * 4.2, rr = r * 0.88 * (1 - (k / 50) * 0.86);
        espiral.push(new THREE.Vector3(x + Math.cos(f) * rr, y + Math.sin(f) * rr, s * 0.3815));
      }
      pOuro.push(fio(espiral, 0.0042, 70, 4));
      pOuro.push(posta(bolinha(0.009, 8), [x, y, s * 0.381]));
    }
    // a neve assentada por cima do rolo, fofa e mais fina nas pontas
    pNeve.push(grade(44, 7, (u, v, alvo) => {
      const z = (u * 2 - 1) * 0.35, ang = (v * 2 - 1) * 1.2;
      const borda = 1 - Math.abs(v * 2 - 1), pontas = 1 - Math.pow(Math.abs(u * 2 - 1), 6);
      const fofo = 0.017 * Math.pow(borda, 0.5) * pontas * (0.78 + 0.22 * Math.sin(u * 31 + 1.3) * Math.sin(u * 9.1 + v * 3));
      const rr = r + 0.002 + fofo;
      alvo.set(x + Math.sin(ang) * rr, y + Math.cos(ang) * rr, z);
    }));
  }

  // ---------------------------------------------------- os PATINS de ouro, as escoras torneadas e a mão-francesa da frente
  const origens: THREE.Vector3[] = [];
  for (const s of [-1, 1]) {
    const z = s * TR.patim;
    const c = curva(PATIM.map(([x, y]) => [x, y, z] as V3));
    pOuro.push(tubo(c, 180, 8, (t) => {
      const k = t > 0.8 ? 1 - ((t - 0.8) / 0.2) * 0.45 : t < 0.08 ? 0.72 + 0.28 * (t / 0.08) : 1;
      return [0.012 * k, 0.02 * k];
    }, Z));
    pOuro.push(posta(bolinha(0.014, 10), [PATIM[0][0], PATIM[0][1], z]));
    pOuro.push(posta(bolinha(0.012, 10), [PATIM[PATIM.length - 1][0], PATIM[PATIM.length - 1][1], z]));
    for (const x of [-0.5, -0.02, 0.36]) {
      const e = curva([[x, 0.03, z], [x + 0.035, 0.09, z], [x - 0.015, 0.165, z], [x + 0.01, 0.225, z], [x + 0.025, 0.285, z]]);
      pOuro.push(tubo(e, 26, 6, (t) => { const r = 0.0085 + 0.0045 * Math.pow(Math.abs(t - 0.5) * 2, 3); return [r, r]; }, Z));
      pOuro.push(posta(bolinha(0.0145, 8), [x, 0.036, z]));
      // o caracolzinho que sai da escora
      const cc: THREE.Vector3[] = [];
      for (let k = 0; k <= 16; k++) {
        const f = (k / 16) * Math.PI * 1.7, rr = 0.028 * (1 - (k / 16) * 0.7);
        cc.push(new THREE.Vector3(x + 0.03 - Math.cos(f) * rr, 0.13 + Math.sin(f) * rr, z));
      }
      pOuro.push(fio(cc, 0.0045, 22, 4));
    }
    pOuro.push(tubo(curva([[0.5, 0.3, z], [0.6, 0.25, z], [0.7, 0.17, z], [0.775, 0.095, z]]), 20, 6, () => [0.009, 0.009], Z));
    // a neve que juntou no alto da espiral da frente
    pNeve.push(posta(new THREE.SphereGeometry(0.03, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), [0.84, 0.552, z], [0, 0, -0.25], [1.5, 0.55, 0.75]));
    // de onde as faíscas saem: pontos do patim
    for (let k = 0; k < 14; k++) {
      const p = c.getPointAt(0.06 + (k / 14) * 0.72);
      origens.push(new THREE.Vector3(p.x, p.y + 0.01, z + s * 0.02));
    }
  }

  // ---------------------------------------------------- as ALMOFADAS de veludo capitonê: o assento e o encosto, com os botões de ouro
  const assento = almofadaCapitone(0.5, 0.58, 0.09, 0.1, 0.095);
  const noAssento = new THREE.Matrix4().makeTranslation(-0.37, 0.448, 0);
  pVeludo.push(pela(assento.geo, noAssento));
  const botao = posta(bolinha(0.0105, 8), [0, 0, 0], [0, 0, 0], [1, 0.6, 1]);
  for (const b of assento.botoes) pOuro.push(pela(posta(botao, b), noAssento));
  const alturaDoAssento = (x: number, z: number): number => 0.448 + assento.altura(x + 0.37, z);
  {
    const encosto = almofadaCapitone(0.58, 0.4, 0.085, 0.095, 0.085);
    const th = 0.14;
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.cos(th), Math.sin(th), 0), new THREE.Vector3(-Math.sin(th), Math.cos(th), 0)).setPosition(-0.682, 0.745, 0);
    pVeludo.push(pela(encosto.geo, m));
    for (const b of encosto.botoes) pOuro.push(pela(posta(botao, b), m));
  }

  // ---------------------------------------------------- a MANTA XADREZ largada por cima da lateral de cá, com a franja
  {
    const nu = 18, nv = 24;
    const caminhos: THREE.SplineCurve[] = [];
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, x = -0.15 - u * 0.36, yt = topoDaLateral(x);
      const sobra = 0.018 * Math.sin(u * Math.PI);
      caminhos.push(new THREE.SplineCurve([
        [-0.04, alturaDoAssento(x, -0.04) + 0.012], [0.1, alturaDoAssento(x, 0.1) + 0.012], [0.22, alturaDoAssento(x, 0.22) + 0.012],
        [0.31, Math.max(alturaDoAssento(x, 0.28) + 0.015, yt + 0.012)], [0.345, yt + 0.026], [0.378, yt - 0.012],
        [0.392, yt - 0.09], [0.394 + sobra, 0.41], [0.39, 0.33 + 0.016 * Math.sin(u * Math.PI * 4 + 0.5) - 0.02 * (1 - Math.sin(u * Math.PI))],
      ].map(([z, y]) => new THREE.Vector2(z, y))));
    }
    const p2 = new THREE.Vector2();
    const manta = grade(nu, nv, (u, v, alvo) => {
      const i = Math.round(u * nu), x = -0.15 - u * 0.36;
      caminhos[i].getPointAt(v, p2);
      const cai = Math.max(0, Math.min(1, (v - 0.58) / 0.3));
      alvo.set(x + Math.sin(u * Math.PI * 5) * 0.004 * cai, p2.y, p2.x + Math.sin(u * Math.PI * 5 + 0.6) * 0.012 * cai);
    });
    pAtlas.push(noAtlas(manta, AT.xadrez));
    // o avesso: a mesma manta 3 mm para dentro, virada (a manta tem os dois lados, e vista de quina não fura)
    {
      const avesso = manta.clone();
      const pa = avesso.getAttribute('position') as THREE.BufferAttribute, na = avesso.getAttribute('normal') as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) pa.setXYZ(i, pa.getX(i) - na.getX(i) * 0.003, pa.getY(i) - na.getY(i) * 0.003, pa.getZ(i) - na.getZ(i) * 0.003);
      const idx = avesso.getIndex()!;
      for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, a); }
      avesso.computeVertexNormals();
      pAtlas.push(noAtlas(avesso, AT.xadrez));
    }
    // a franja creme pendurada na bainha
    const fio1 = new THREE.CylinderGeometry(0.0022, 0.0016, 0.034, 4).translate(0, -0.017, 0);
    for (let k = 0; k <= 30; k++) {
      const u = k / 30;
      caminhos[Math.round(u * nu)].getPointAt(1, p2);
      const x = -0.15 - u * 0.36;
      pCreme.push(posta(fio1, [x, p2.y + 0.002, p2.x + Math.sin(u * Math.PI * 5 + 0.6) * 0.012], [0.05 * Math.sin(k * 2.1), 0, 0.12 * Math.sin(k * 1.7)]));
    }
  }

  // ---------------------------------------------------- o SACO de estopa cheio, com o cordão e os presentes saindo pela boca
  {
    const saco = new THREE.Group();
    saco.position.set(0.16, 0.31, -0.05);
    g.add(saco);
    const perfilDoSaco: Array<[number, number]> = [
      [0.0, 0.0], [0.09, 0.006], [0.16, 0.03], [0.195, 0.08], [0.205, 0.15], [0.19, 0.23], [0.15, 0.295], [0.095, 0.335],
      [0.07, 0.355], [0.075, 0.372], [0.105, 0.392], [0.13, 0.405], [0.141, 0.413], [0.128, 0.417], [0.105, 0.402],
    ];
    const geo = new THREE.LatheGeometry(perfilDoSaco.map(([r, y]) => new THREE.Vector2(r, y)), 30);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), f = Math.atan2(x, z);
      const barriga = y < 0.34 ? Math.sin(Math.PI * Math.min(1, y / 0.34)) : 0;
      const k = 1 + barriga * (0.07 * Math.sin(3 * f + 1.3 + y * 6) + 0.045 * Math.sin(5 * f - y * 14 + 0.4)) + (y > 0.37 ? 0.08 * Math.sin(4 * f + 0.7) : 0);
      pos.setXYZ(i, x * k, y, z * k);
    }
    geo.computeVertexNormals();
    geo.rotateY(-Math.PI * 0.62);
    saco.add(new THREE.Mesh(noAtlas(geo, AT.estopa), atlas));
    const dentro: THREE.BufferGeometry[] = [];
    dentro.push(posta(new THREE.CircleGeometry(0.1, 16), [0, 0.388, 0], [-Math.PI / 2, 0, 0]));
    dentro.push(posta(new THREE.TorusGeometry(0.076, 0.009, 6, 30), [0, 0.357, 0], [Math.PI / 2, 0, 0]));
    // as duas pontas do cordão caindo pela barriga, com o nó na ponta
    for (const [a, comp] of [[0.55, 1], [0.95, 0.7]] as const) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 5; k++) {
        const t = (k / 5) * comp, r = 0.08 + t * 0.13, y = 0.355 - t * 0.17;
        pts.push(new THREE.Vector3(Math.sin(a + t * 0.25) * r, y, Math.cos(a + t * 0.25) * r));
      }
      dentro.push(fio(pts, 0.0055, 16, 5));
      const fim = pts[pts.length - 1];
      dentro.push(posta(bolinha(0.012, 8), [fim.x, fim.y, fim.z]));
    }
    saco.add(new THREE.Mesh(juntar(dentro), toon(P.sacoCordao)));
    for (const [lado, cor, p, r] of [
      [0.115, P.bolaVermelha, [0.01, 0.34, 0.03], [0.32, 0.6, -0.22]],
      [0.095, P.presenteAzul, [-0.05, 0.37, -0.04], [-0.3, 1.1, 0.28]],
      [0.08, P.presenteDouradoRoxo, [0.05, 0.4, -0.035], [0.22, 2.0, 0.42]],
    ] as const) {
      const pr = presentinhoMini(lado, cor);
      pr.position.set(p[0], p[1], p[2]);
      pr.rotation.set(r[0], r[1], r[2]);
      saco.add(pr);
    }
  }
  // os presentes de fora: um no banco e um encostado no saco
  for (const [lado, cor, p, r] of [
    [0.12, P.presenteVerde, [-0.27, alturaDoAssento(-0.27, -0.17) - 0.012, -0.17], [0.04, 0.35, -0.06]],
    [0.13, P.bolaVermelha, [0.31, 0.31, 0.19], [0, 0.55, -0.22]],
  ] as const) {
    const pr = presentinhoMini(lado, cor, P.trenoOuro);
    pr.position.set(p[0], p[1], p[2]);
    pr.rotation.set(r[0], r[1], r[2]);
    g.add(pr);
  }

  // ---------------------------------------------------- o AZEVINHO com o laço de ouro na frente, e outro raminho no rolo de trás
  {
    const xFrente = 0.648;
    const naFrente = quadro([xFrente, 0.62, 0], [0, Math.PI / 2, 0]);
    raminho(naFrente, 0.075, pFolha, pBaga);
    pOuro.push(pela(lacinho(0.05), quadro([xFrente - 0.003, 0.565, 0], [0.12, Math.PI / 2, 0])));
    raminho(quadro([-0.69, 1.07, 0], [-0.9, Math.PI / 2, 0]), 0.06, pFolha, pBaga);
  }
  // as VOLUTAS de ouro em relevo no painel da frente, uma de cada lado do azevinho, e o friso de baixo
  {
    const frente = new THREE.SplineCurve([[0.44, 0.29], [0.565, 0.36], [0.625, 0.5], [0.635, 0.66], [0.59, 0.8]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(80);
    const xDaFrente = (y: number): number => {
      for (let i = 1; i < frente.length; i++) {
        if (frente[i].y >= y) { const a = frente[i - 1], b = frente[i], k = (y - a.y) / (b.y - a.y || 1); return a.x + (b.x - a.x) * k; }
      }
      return frente[frente.length - 1].x;
    };
    const naFrente = (z: number, y: number): THREE.Vector3 => new THREE.Vector3(xDaFrente(y) + 0.004, y, z);
    for (const s of [-1, 1]) {
      // a haste sai de perto do laço, desce num S e enrola em cima, longe do meio
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 30; k++) { const t = k / 30; pts.push(naFrente(s * (0.05 + 0.13 * t), 0.5 + 0.06 * Math.sin(t * Math.PI * 1.2) - 0.08 * t)); }
      const cx = s * 0.205, cy = 0.5, r0 = 0.045;
      for (let k = 1; k <= 34; k++) {
        const f = (k / 34) * Math.PI * 1.8, r = r0 * (1 - (k / 34) * 0.75);
        pts.push(naFrente(cx + s * Math.sin(f - 0.4) * r * 0.9, cy + 0.022 + Math.cos(f - 0.4) * r * 0.9 - r0 * 0.55));
      }
      pOuro.push(fio(pts, 0.0055, 90, 5));
      // o caracol de baixo, menor, e as folhas de contas
      const baixo: THREE.Vector3[] = [];
      for (let k = 0; k <= 24; k++) { const f = (k / 24) * Math.PI * 1.6, r = 0.028 * (1 - (k / 24) * 0.7); baixo.push(naFrente(s * (0.11 + Math.sin(f) * r), 0.385 + Math.cos(f) * r)); }
      pOuro.push(fio(baixo, 0.0045, 36, 4));
      for (const [z, y] of [[0.075, 0.6], [0.16, 0.63], [0.25, 0.58], [0.06, 0.4]]) { const q = naFrente(s * z, y); pOuro.push(posta(bolinha(0.008, 8), [q.x, q.y, q.z])); }
    }
    const friso: THREE.Vector3[] = [];
    for (let k = 0; k <= 24; k++) friso.push(naFrente(-0.3 + (k / 24) * 0.6, 0.335));
    pOuro.push(fio(friso, 0.0055, 30, 5));
  }
  // o MEDALHÃO das costas: o oval de ouro e a estrela, na inclinação da parede de trás
  {
    const m = quadro([-0.722, 0.62, 0], [0, -Math.PI / 2, 0.075]);
    pOuro.push(pela(posta(new THREE.TorusGeometry(0.07, 0.0075, 5, 36), [0, 0, 0], [0, 0, 0], [1, 1.2, 1]), m));
    pOuro.push(pela(posta(new THREE.TorusGeometry(0.056, 0.004, 4, 32), [0, 0, 0.002], [0, 0, 0], [1, 1.2, 1]), m));
    pOuro.push(pela(estrela(0.042, 0.01, ouro).geometry, m));
  }

  // ---------------------------------------------------- a CORREIA dos guizos, nas duas laterais, subindo rente à beira até o nariz
  const ganchos: THREE.Vector3[] = [];
  for (const s of [-1, 1]) {
    const z = s * (TR.fora + 0.01);
    const presos = [0.14, 0.26, 0.37, 0.465].map((x) => [x, topoDaLateral(x) - 0.042] as [number, number]);
    const pts: THREE.Vector3[] = [];
    presos.forEach(([x, y], i) => {
      pts.push(new THREE.Vector3(x, y, z));
      pOuro.push(posta(bolinha(0.0085, 8), [x, y, z + s * 0.004]));
      ganchos.push(new THREE.Vector3(x, y - 0.006, z + s * 0.022));
      if (i < presos.length - 1) {
        const [x2, y2] = presos[i + 1];
        const mx = (x + x2) / 2, my = (y + y2) / 2 - 0.024;
        pts.push(new THREE.Vector3((x + mx) / 2, (y + my) / 2 - 0.012, z), new THREE.Vector3(mx, my, z), new THREE.Vector3((mx + x2) / 2, (my + y2) / 2 - 0.012, z));
        ganchos.push(new THREE.Vector3(mx, my - 0.006, z + s * 0.022));
      }
    });
    pCordao.push(fio(pts, 0.0085, 60, 6));
  }

  // ---------------------------------------------------- as LANTERNAS nos braços de ferro, uma de cada lado, que balançam
  const lanternas: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    const z = (k: number): number => s * k;
    pFerro.push(fio([
      [0.54, 0.62, z(0.368)], [0.55, 0.72, z(0.386)], [0.568, 0.83, z(0.405)], [0.6, 0.95, z(0.405)], [0.66, 1.045, z(TR.lanterna)],
      [0.735, 1.088, z(TR.lanterna)], [0.8, 1.094, z(TR.lanterna)], [0.818, 1.083, z(TR.lanterna)], [0.813, 1.064, z(TR.lanterna)],
    ].map(([x, y, zz]) => new THREE.Vector3(x, y, zz)), 0.0075, 48, 6));
    pFerro.push(fio([[0.578, 0.875], [0.615, 0.86], [0.645, 0.885], [0.64, 0.92], [0.612, 0.925], [0.603, 0.903]].map(([x, y]) => new THREE.Vector3(x, y, z(0.405))), 0.005, 24, 4));
    pFerro.push(posta(new THREE.CylinderGeometry(0.022, 0.024, 0.008, 14), [0.54, 0.62, z(0.364)], [Math.PI / 2, 0, 0]));
    pOuro.push(posta(bolinha(0.008, 8), [0.54, 0.62, z(0.369)]));
    const pivo = new THREE.Group();
    pivo.name = `lanterna-do-treno-${s > 0 ? 'de-ca' : 'de-la'}`;
    pivo.position.set(TR.ganchoX, TR.ganchoY, z(TR.lanterna));
    pivo.add(lanternaDeCarruagem(ferro, ouro, vidro));
    g.add(pivo);
    lanternas.push(pivo);
  }
  g.add(pocaDeLuz(0.75, P.lanternaDoTreno, 0.12).translateX(0.72));

  // ---------------------------------------------------- juntar o que é parado, por material
  g.add(new THREE.Mesh(juntar(pAtlas, true), atlas));
  g.add(new THREE.Mesh(juntar(pLaca), laca));
  g.add(new THREE.Mesh(juntar(pEscura), lacaEscura));
  g.add(new THREE.Mesh(juntar(pOuro), ouro));
  g.add(new THREE.Mesh(juntar(pVeludo), veludo));
  g.add(new THREE.Mesh(juntar(pNeve), neve));
  g.add(new THREE.Mesh(juntar(pFerro), ferro));
  g.add(new THREE.Mesh(juntar(pCordao), toon(P.sacoCordao)));
  g.add(new THREE.Mesh(juntar(pCreme), toon(P.mantaXadrezListra)));
  g.add(new THREE.Mesh(juntar(pFolha), toon(P.azevinhoFolha)));
  g.add(new THREE.Mesh(juntar(pBaga), toon(P.azevinhoBaga)));

  // ---------------------------------------------------- os lotes que mexem: os guizos, os halos das lanternas e as faíscas
  const guizos = new THREE.InstancedMesh(guizo(0.021, 10), ouro, ganchos.length);
  guizos.name = 'guizos-do-treno';
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.lanternaDoTreno, 0.6), 2);
  halos.name = 'halos-do-treno';
  const faiscas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.presenteDouradoBrilho, 0.75), origens.length);
  faiscas.name = 'faiscas-do-treno';
  for (const l of [guizos, halos, faiscas]) { l.frustumCulled = false; g.add(l); }
  for (const l of [halos, faiscas]) { l.userData.semSombra = true; l.castShadow = false; l.renderOrder = 3; }
  for (let i = 0; i < 2; i++) halos.setColorAt(i, new THREE.Color(P.lanternaDoTreno));
  for (let i = 0; i < origens.length; i++) faiscas.setColorAt(i, new THREE.Color(P.presenteDouradoBrilho));

  const dados: DadosDoTreno = { lanternas, halos, guizos, ganchos, faiscas, origens };
  g.userData.treno = dados;
  animarTreno(g, 0);
  return g;
}

const _v = new THREE.Vector3(), _e = new THREE.Euler();

/** as lanternas balançando e tremeluzindo, os guizos sacudindo, e as faíscas de ouro subindo dos patins */
export function animarTreno(peca: THREE.Object3D, t: number): void {
  const d = peca.userData.treno as DadosDoTreno | undefined;
  if (!d) return;
  d.lanternas.forEach((l, k) => {
    l.rotation.set(Math.sin(t * 0.8 + k * 0.7) * 0.05, 0, Math.sin(t * 1.2 + k * 1.9) * 0.07);
    _q.setFromEuler(_e.copy(l.rotation));
    _v.set(0, -0.135, 0).applyQuaternion(_q).add(l.position);
    const brilho = 0.82 + 0.1 * Math.sin(t * 13 + k * 2) + 0.08 * Math.sin(t * 7.3 + k);
    _m.makeScale(0.36, 0.36, 0.36).setPosition(_v);
    d.halos.setMatrixAt(k, _m);
    d.halos.setColorAt(k, _c.set(P.lanternaDoTreno).multiplyScalar(brilho));
  });
  d.halos.instanceMatrix.needsUpdate = true;
  d.halos.instanceColor!.needsUpdate = true;
  d.ganchos.forEach((p, i) => {
    const th = Math.sin(t * 2.3 + i * 1.7) * 0.22 + Math.sin(t * 5.1 + i) * 0.05;
    _q.setFromAxisAngle(Z, th);
    _p.set(Math.sin(th) * 0.026, -Math.cos(th) * 0.026, 0).add(p);
    _m.compose(_p, _q, _s);
    d.guizos.setMatrixAt(i, _m);
  });
  d.guizos.instanceMatrix.needsUpdate = true;
  d.origens.forEach((o, i) => {
    const periodo = 2.2 + (i % 5) * 0.35, f = (((t / periodo + i * 0.618) % 1) + 1) % 1;
    const lado = Math.sign(o.z);
    _p.set(o.x - 0.16 * f, o.y + 0.3 * f + 0.02 * Math.sin(t * 3 + i), o.z + lado * 0.06 * f);
    const vida = Math.sin(Math.PI * f), pisca = 0.7 + 0.3 * Math.sin(t * 9 + i * 2.3);
    _m.makeScale(0.06 * vida * pisca + 0.001, 0.06 * vida * pisca + 0.001, 1).setPosition(_p);
    d.faiscas.setMatrixAt(i, _m);
    d.faiscas.setColorAt(i, _c.set(P.presenteDouradoBrilho).multiplyScalar(vida * pisca));
  });
  d.faiscas.instanceMatrix.needsUpdate = true;
  d.faiscas.instanceColor!.needsUpdate = true;
}

// ============================================================ as fichas

export const DECORACOES_RARAS: Array<Omit<FichaDoQuintal, 'girassois' | 'onda' | 'cenas'>> = [
  {
    id: 'quintal-presente-carrossel', nome: 'Carrossel de cavalinhos', icone: '🎠', categoria: 'moveis', reais: 0, artigo: 'o', raio: 0.8,
    naLoja: false,
    descricao: 'Seis cavalinhos subindo e descendo nas barras de latão, a marquise de espelhos e as lâmpadas correndo em volta.',
    monta: carrosselDeCavalinhos, anima: animarCarrossel, fundirComAnima: true,
  },
  {
    id: 'quintal-presente-treno', nome: 'Trenó do Papai Noel', icone: '🛷', categoria: 'moveis', reais: 0, artigo: 'o', raio: 0.82,
    naLoja: false,
    descricao: 'Laca vermelha e filigrana de ouro, banco de veludo capitonê, o saco de presentes e as duas lanternas acesas balançando.',
    monta: trenoDoNoel, anima: animarTreno, fundirComAnima: true,
  },
];
