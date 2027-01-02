import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import type { ItemDef, MedidasCorpo } from '../../core/types';
import { fundir } from '../fundir';
import { raioDoTronco } from '../uniformeDosGatitos';
import {
  ACHATA, alturaDaAba, alturas, corpete, mangaComprida, punhoDeManga, torneada, vivoNaPele,
} from '../roupasDaBoutique';
import { corpoDe } from '../fantasias';
import { bota, formaDeEstrela, trico, xadrez } from '../fantasiasDaCaca';
import { bolaFofa } from './bonecoDeNeve';
import { tomDerivado } from '../tintas';

/**
 * ===================================== AS ROUPAS DE INVERNO DO NATAL
 *
 * Prêmios dos eventos do dia 25 (pedido do Renan, 2026-12-15: "mais roupas de
 * Natal como prêmios, parecido com o boneco de neve"), cada uma em DUAS
 * VERSÕES QUE COMBINAM (a escolha dele) — a mesma geometria, que lê a cor da
 * ficha, e duas fichas por peça:
 *
 * | kit               | quem dá, e quando                          | as peças |
 * |-------------------|--------------------------------------------|----------|
 * | QUEBRA-NOZES      | o Jean-Luc, no fim do show no gelo         | a barretina com o penacho, a jaqueta de gala com os alamares e as dragonas, a calça branca de listra, as botas de verniz e as luvas brancas |
 * | UNIFORME DA CABANA| a Josefina e o Rocco, na 1ª vitória no curling | o gorro nórdico de pompom, o suéter nórdico (flocos e pinheirinhos), a calça xadrez de time de curling e os sapatos de curling (um pé desliza, o outro segura) |
 *
 * O segundo e o terceiro kit do show (o CISNE DE INVERNO e o INVERNO EM PARIS)
 * moram em `roupasDoShow.ts`.
 *
 * Os referenciais são os da skill `aristory-roupa`: cabeça no centro do
 * crânio; tronco com y = 0 no CHÃO; pernas e pés no pivô de cada perna (y = 0
 * no quadril); mãos e `extraBraco` no pivô de cada braço (y = 0 no ombro). O
 * que vai para o lado multiplica pelo `lado`.
 */

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

// ============================================================ as texturas

const faixas = new Map<string, THREE.CanvasTexture>();

/**
 * Uma textura de FAIXA (a pala nórdica, o punho do gorro): o canvas é um
 * azulejo que se repete em volta (`u`) e cobre a faixa inteira na altura
 * (`v` de 0 a 1, sem repetir). Guardada por chave: desenhada uma vez.
 */
function texturaDeFaixa(chave: string, largura: number, altura: number, pintar: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const pronta = faixas.get(chave);
  if (pronta) return pronta;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (ctx) pintar(ctx, largura, altura);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  faixas.set(chave, tex);
  return tex;
}

/** o ponto meia por cima de uma faixa já pintada: colunas de V, claras e escuras */
function pontoMeia(ctx: CanvasRenderingContext2D, w: number, h: number, colunas: number): void {
  const passo = w / colunas;
  const alto = passo * 0.8;
  ctx.lineWidth = passo * 0.12;
  for (let x = 0; x < w; x += passo) {
    for (let y = -alto; y < h; y += alto) {
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.beginPath();
      ctx.moveTo(x + passo * 0.08, y);
      ctx.lineTo(x + passo * 0.5, y + alto * 0.9);
      ctx.lineTo(x + passo * 0.92, y);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.moveTo(x + passo * 0.5, y + alto * 0.95);
      ctx.lineTo(x + passo * 0.5, y + alto * 1.1);
      ctx.stroke();
    }
  }
}

/** um floco de neve de seis braços, desenhado em "pontos" quadrados de tricô */
function flocoDeTrico(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, cor: string): void {
  ctx.fillStyle = cor;
  const q = r / 5;
  const ponto = (x: number, y: number): void => ctx.fillRect(Math.round(cx + x * q - q / 2), Math.round(cy + y * q - q / 2), Math.ceil(q), Math.ceil(q));
  ponto(0, 0);
  for (let k = 1; k <= 5; k++) {
    ponto(k, 0); ponto(-k, 0); ponto(0, k); ponto(0, -k);
    if (k <= 3) { ponto(k, k); ponto(-k, k); ponto(k, -k); ponto(-k, -k); }
  }
  for (const [x, y] of [[4, 1], [4, -1], [-4, 1], [-4, -1], [1, 4], [-1, 4], [1, -4], [-1, -4]] as const) ponto(x, y);
}

/** um pinheirinho em pontos de tricô: a copa em degraus e o tronquinho */
function pinheiroDeTrico(ctx: CanvasRenderingContext2D, cx: number, base: number, alto: number, cor: string): void {
  ctx.fillStyle = cor;
  const q = alto / 9;
  for (let fila = 0; fila < 8; fila++) {
    const meia = fila < 7 ? Math.floor((8 - fila) / 2 + (fila % 2 === 0 ? 1 : 0)) : 0;
    const y = base - q * (fila + 2);
    ctx.fillRect(Math.round(cx - (meia + 0.5) * q), Math.round(y), Math.ceil((meia * 2 + 1) * q), Math.ceil(q));
  }
  ctx.fillRect(Math.round(cx - q / 2), Math.round(base - q * 2), Math.ceil(q), Math.ceil(q * 2));
}

/** a fileira de losangos (o friso de cima e de baixo da pala nórdica) */
function losangos(ctx: CanvasRenderingContext2D, w: number, y: number, alto: number, quantos: number, cor: string): void {
  ctx.fillStyle = cor;
  const passo = w / quantos;
  for (let k = 0; k < quantos; k++) {
    const cx = passo * (k + 0.5);
    ctx.beginPath();
    ctx.moveTo(cx, y);
    ctx.lineTo(cx + passo * 0.32, y + alto / 2);
    ctx.lineTo(cx, y + alto);
    ctx.lineTo(cx - passo * 0.32, y + alto / 2);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * A PALA NÓRDICA: o fundo da cor do suéter, o friso de losangos em cima e
 * embaixo, e no meio um FLOCO e um PINHEIRINHO creme alternando (um azulejo
 * leva os dois), com pontinhos dourados entre eles e o ponto meia por cima.
 */
function palaNordica(cor: number, desenho: number): THREE.CanvasTexture {
  return texturaDeFaixa(`inverno-pala:${cor}:${desenho}`, 512, 256, (ctx, w, h) => {
    ctx.fillStyle = css(cor);
    ctx.fillRect(0, 0, w, h);
    const d = css(desenho);
    ctx.fillStyle = d;
    ctx.fillRect(0, h * 0.06, w, h * 0.035);
    ctx.fillRect(0, h * 0.905, w, h * 0.035);
    losangos(ctx, w, h * 0.12, h * 0.1, 8, d);
    losangos(ctx, w, h * 0.78, h * 0.1, 8, d);
    flocoDeTrico(ctx, w * 0.25, h * 0.5, h * 0.21, d);
    pinheiroDeTrico(ctx, w * 0.75, h * 0.73, h * 0.46, d);
    ctx.fillStyle = css(P.cabanaDourado);
    for (const x of [0.5, 0.0, 1.0]) for (const y of [0.36, 0.64]) ctx.fillRect(w * x - 5, h * y - 5, 10, 10);
    pontoMeia(ctx, w, h, 32);
  });
}

/** a barrinha nórdica (a barra do suéter e o punho): só o zigue-zague creme entre dois fios */
function barrinhaNordica(cor: number, desenho: number): THREE.CanvasTexture {
  return texturaDeFaixa(`inverno-barrinha:${cor}:${desenho}`, 256, 64, (ctx, w, h) => {
    ctx.fillStyle = css(cor);
    ctx.fillRect(0, 0, w, h);
    const d = css(desenho);
    ctx.fillStyle = d;
    ctx.fillRect(0, h * 0.12, w, h * 0.1);
    ctx.fillRect(0, h * 0.78, w, h * 0.1);
    ctx.strokeStyle = d;
    ctx.lineWidth = h * 0.13;
    ctx.beginPath();
    const dentes = 6;
    for (let k = 0; k <= dentes * 2; k++) {
      const x = (k / (dentes * 2)) * w;
      const y = k % 2 === 0 ? h * 0.66 : h * 0.34;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    pontoMeia(ctx, w, h, 16);
  });
}

/**
 * Um ANEL DE FAIXA em volta do tronco, rente à roupa: a grade entre `y0` e
 * `y1`, com o raio da casca de cada altura (`raio(y)`), o `u` repetindo
 * `vezes` em volta e o `v` de 0 a 1 na altura. É onde a pala nórdica mora.
 */
function anelNoTronco(raio: (y: number) => number, y0: number, y1: number, vezes: number, colunas = 72, linhas = 8): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i <= colunas; i++) {
    const a = -Math.PI + (i / colunas) * Math.PI * 2;
    for (let j = 0; j <= linhas; j++) {
      const t = j / linhas;
      const y = THREE.MathUtils.lerp(y0, y1, t);
      const R = raio(y);
      pos.push(Math.sin(a) * R, y, Math.cos(a) * R * ACHATA);
      uv.push((i / colunas) * vezes, t);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < colunas; i++) {
    for (let j = 0; j < linhas; j++) {
      const a = i * (linhas + 1) + j;
      const b = (i + 1) * (linhas + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** um anel redondo (cilindro aberto) com o `u` repetindo `vezes` em volta: o punho do gorro, a faixa da manga */
function anelRedondo(r0: number, r1: number, alto: number, vezes: number, seg = 40): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(r1, r0, alto, seg, 2, true);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * vezes);
  return geo;
}

// ======================================================= O UNIFORME DA CABANA

/**
 * O GORRO NÓRDICO (cabeça): a calota de tricô na cor da ficha, um tico
 * molenga para trás, o PUNHO DOBRADO com a pala nórdica (flocos e
 * pinheirinhos creme) e o POMPOM grande e fofo creme. As cotas são as do
 * gorro de lã do armário (`gorroDeLa`), que já serve nos cachos do Ari.
 */
function gorroNordico(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const r = m.headR;
  const cor = peca?.cor ?? P.cabanaVermelho;
  const desenho = peca?.corDetalhe ?? P.cabanaCreme;
  const la = toon(cor, { mapa: trico(r * 0.12) });
  const BORDA = r * 1.24;
  const RAIO = r * 0.93;
  const ALTO = 1.12;
  const ABRE = Math.PI * 0.53;
  const calota = new THREE.Mesh(new THREE.SphereGeometry(RAIO, 28, 16, 0, Math.PI * 2, 0, ABRE), la);
  calota.position.y = BORDA;
  calota.scale.y = ALTO;
  // molenga: a ponta cai um tico para trás
  calota.rotation.x = -0.12;
  g.add(calota);
  // os gomos do tricô descendo da ponta (a costura do gorro de verdade)
  const matGomo = toon(new THREE.Color(cor).multiplyScalar(0.86).getHex());
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    for (let t = 0.08; t <= ABRE * 0.97; t += 0.12) {
      const R = RAIO * 1.004;
      pts.push(new THREE.Vector3(Math.sin(t) * Math.sin(a) * R, Math.cos(t) * R * ALTO, Math.sin(t) * Math.cos(a) * R));
    }
    const fio = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r * 0.012, 4, false), matGomo);
    fio.position.y = BORDA;
    fio.rotation.x = -0.12;
    g.add(fio);
  }
  const borda = BORDA + RAIO * Math.cos(ABRE) * ALTO;
  const rBorda = RAIO * Math.sin(ABRE);
  // o PUNHO dobrado, com a pala nórdica, e a dobra de cima redonda
  const altoDoPunho = r * 0.34;
  const punho = new THREE.Mesh(anelRedondo(rBorda * 1.06, rBorda * 1.09, altoDoPunho, 4, 48), toon(0xffffff, { mapa: palaNordica(cor, desenho), doubleSide: true }));
  punho.position.y = borda + altoDoPunho / 2 - r * 0.05;
  g.add(punho);
  const dobra = new THREE.Mesh(new THREE.TorusGeometry(rBorda * 1.09, r * 0.035, 8, 48), la);
  dobra.rotation.x = Math.PI / 2;
  dobra.position.y = borda + altoDoPunho - r * 0.05;
  g.add(dobra);
  const pe = new THREE.Mesh(new THREE.TorusGeometry(rBorda * 1.065, r * 0.03, 8, 48), la);
  pe.rotation.x = Math.PI / 2;
  pe.position.y = borda - r * 0.05;
  g.add(pe);
  // o POMPOM, na ponta caída para trás
  const pompom = new THREE.Mesh(bolaFofa(r * 0.24, r * 0.05, 21, 16), toon(desenho, { mapa: trico(r * 0.08) }));
  const topo = new THREE.Vector3(0, RAIO * ALTO + r * 0.12, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.12);
  pompom.position.set(topo.x, BORDA + topo.y, topo.z);
  g.add(pompom);
  return fundir(g);
}

/** a superfície do suéter numa altura (a casca do `corpete` com a folga de baixo) */
function raioDoSueter(m: MedidasCorpo, FOLGA: number): (y: number) => number {
  const c = alturas(m);
  const folgaEm = (y: number): number => m.h * 0.006 * (1 - THREE.MathUtils.smoothstep(y, c.cintura, c.cilindroAlto));
  return (y: number) => raioDoTronco(m, y) * FOLGA + folgaEm(y) * Math.min(1, raioDoTronco(m, y) / c.r);
}

/**
 * O SUÉTER NÓRDICO DA CABANA (tronco): tricô na cor da ficha, a PALA
 * nórdica no peito e nas costas (friso de losangos, flocos e pinheirinhos
 * creme), a barrinha de zigue-zague em cima da barra de ribana e a gola alta
 * dobrada. Tricotado pela Josefina, um de cada cor.
 */
function sueterNordico(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h } = m;
  const c = alturas(m);
  const cor = peca?.cor ?? P.cabanaVermelho;
  const desenho = peca?.detalheDoModelo ?? P.cabanaCreme;
  const pano = toon(cor, { mapa: trico(h * 0.03) });
  const FOLGA = 1.07;
  const raio = raioDoSueter(m, FOLGA);
  const yGola = c.cilindroAlto + c.r * 0.55;
  const folgaEm = (y: number): number => raio(y) - raioDoTronco(m, y) * FOLGA;
  g.add(new THREE.Mesh(corpete(m, { decote: () => yGola, folga: FOLGA, solto: (_a, y) => folgaEm(y) }), pano));

  // A PALA, no alto do peito: um anel um fio por fora da casca
  const y0 = c.quadril + m.torsoH * 0.5;
  const y1 = Math.min(yGola - h * 0.012, c.quadril + m.torsoH * 0.84);
  g.add(new THREE.Mesh(anelNoTronco((y) => raio(y) + h * 0.0016, y0, y1, 5, 80, 12), toon(0xffffff, { mapa: palaNordica(cor, desenho) })));
  // a barrinha de zigue-zague em cima da barra
  const yb0 = c.quadril + h * 0.05;
  const yb1 = yb0 + h * 0.026;
  g.add(new THREE.Mesh(anelNoTronco((y) => raio(y) + h * 0.0016, yb0, yb1, 9, 80, 3), toon(0xffffff, { mapa: barrinhaNordica(cor, desenho) })));

  // a GOLA ALTA dobrada, de ribana
  const rg = raio(yGola);
  const gola = torneada([
    [rg * 0.99, yGola - h * 0.01],
    [rg * 1.03, yGola + h * 0.004],
    [raioDoTronco(m, yGola + h * 0.02) * 1.16, yGola + h * 0.022],
    [raioDoTronco(m, yGola + h * 0.026) * 1.1, yGola + h * 0.03],
  ], 40, () => h * 0.0018, 80);
  gola.scale(1, 1, ACHATA);
  g.add(new THREE.Mesh(gola, pano));
  // a barra de ribana, em pé em volta do quadril
  const rb = raio(c.quadril + h * 0.05) * 1.01;
  const barra = torneada([
    [rb * 0.97, c.quadril - h * 0.006],
    [rb, c.quadril - h * 0.002],
    [rb, c.quadril + h * 0.048],
    [rb * 0.99, c.quadril + h * 0.052],
  ], 48, () => h * 0.0018, 96);
  barra.scale(1, 1, ACHATA);
  g.add(new THREE.Mesh(barra, pano));
  return fundir(g);
}

/** a MANGA DO SUÉTER NÓRDICO (`extraBraco`): o tricô até o punho de ribana, com a barrinha de zigue-zague em cima dele */
function mangaNordica(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const cor = peca?.cor ?? P.cabanaVermelho;
  const pano = toon(cor, { mapa: trico(h * 0.03) });
  g.add(mangaComprida(m, pano, { ombro: 0.056, cotovelo: 0.052, punho: 0.046, ate: 0.226 }));
  g.add(punhoDeManga(m, -h * 0.238, 0.043, h * 0.026, pano, 22));
  // a barrinha, um fio por fora da manga, logo acima do punho
  const ya = -h * 0.2, yb = -h * 0.18;
  const ra = h * w * THREE.MathUtils.lerp(0.052, 0.046, (-ya - h * 0.15) / (h * 0.076)) * 1.035;
  const rb = h * w * THREE.MathUtils.lerp(0.052, 0.046, (-yb - h * 0.15) / (h * 0.076)) * 1.035;
  const faixa = new THREE.Mesh(anelRedondo(ra, rb, yb - ya, 3, 32), toon(0xffffff, { mapa: barrinhaNordica(cor, peca?.detalheDoModelo ?? P.cabanaCreme) }));
  faixa.position.y = (ya + yb) / 2;
  g.add(faixa);
  return fundir(g);
}

/**
 * A CALÇA XADREZ DE CURLING (pernas): a calça de time de curling, que é
 * tradição — xadrez grande e alegre (o fundo da ficha, a faixa do detalhe e o
 * fio dourado), reta, um tico folgada, com a barra dobrada.
 */
function calcaXadrezDeCurling(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const fundo = peca?.cor ?? P.cabanaVermelho;
  const faixa = peca?.corDetalhe ?? P.cabanaVerde;
  const mapa = xadrez(fundo, faixa, P.cabanaDourado, h * 0.075);
  const pano = toon(0xffffff, { mapa, doubleSide: true });
  const FIM = -m.legH * 0.86;
  const R = h * 0.055 * w;
  g.add(new THREE.Mesh(torneada([
    [h * 0.03 * w, h * 0.016],
    [R, h * 0.012],
    [R * 1.01, -m.legH * 0.45],
    [R * 1.05, FIM + h * 0.02],
    [R * 1.05, FIM],
  ], 0, () => 0, 28), pano));
  // a barra dobrada: um rolinho do mesmo xadrez
  const barra = new THREE.Mesh(new THREE.TorusGeometry(R * 1.06, h * 0.0055, 6, 32), pano);
  barra.rotation.x = Math.PI / 2;
  barra.position.y = FIM + h * 0.006;
  g.add(barra);
  return fundir(g);
}

/**
 * OS SAPATOS DE CURLING (pés, substituem o pé): baixos, pretos, de cadarço
 * creme e a lingueta dourada no calcanhar — e a graça do curling: o pé
 * ESQUERDO tem a sola branca de deslizar, o direito a de borracha, que segura.
 */
function sapatoDeCurling(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const h = m.h;
  const cor = peca?.cor ?? P.cabanaSapato;
  const sola = lado < 0 ? P.cabanaSolaDeslizar : P.cabanaSolaFirme;
  const { g, topoEm, zBico } = bota(m, { cor, sola, cano: 0, rebaixa: 0.45, escala: 1.03 });
  // o cadarço: três travessinhas creme no peito do pé
  const matCadarco = toon(P.cabanaCreme);
  const zMeio = zBico - h * 0.05;
  for (let k = 0; k < 3; k++) {
    const z = zMeio - k * h * 0.011;
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.0022, h * 0.016, 2, 6), matCadarco);
    b.rotation.z = Math.PI / 2;
    b.position.set(0, topoEm(z) + h * 0.001, z);
    g.add(b);
  }
  // a lingueta do calcanhar, dourada
  const zCal = zBico - h * 0.11;
  const tab = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.004, h * 0.014, 2, 6), toon(peca?.corDetalhe ?? P.cabanaDourado));
  tab.position.set(0, topoEm(zCal) - h * 0.008, zCal - h * 0.004);
  g.add(tab);
  return fundir(g);
}

// =============================================================== O QUEBRA-NOZES

/**
 * A BARRETINA DO QUEBRA-NOZES (cabeça): o chapéu alto de soldadinho, preto
 * envernizado, alargando um fio para cima, com a faixa e o aro dourados, a
 * PALA preta na frente, a ESTRELA dourada no meio da frente, o laço redondo
 * (a roseta) na cor da ficha em cima dela e o PENACHO branco com a ponta na
 * cor da ficha. Pousa no alto do cabelo, como a cartola do boneco de neve.
 */
function barretina(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const r = m.headR;
  const cor = peca?.cor ?? P.quebraNozesVermelho;
  const ouro = peca?.corDetalhe ?? P.quebraNozesDourado;
  const matPreto = toon(P.quebraNozesPreto);
  const matOuro = toon(ouro);
  const RC = r * 0.6;
  const H = r * 1.12;
  const base = alturaDaAba(m, RC * 1.04) + r * 0.03;
  const chapeu = new THREE.Group();
  chapeu.position.y = base;
  g.add(chapeu);
  // a COPA, alargando para cima, o tampo com a quina macia
  chapeu.add(new THREE.Mesh(torneada([
    [RC, -r * 0.02],
    [RC * 1.06, H * 0.5],
    [RC * 1.12, H * 0.97],
    [RC * 1.08, H + r * 0.012],
    [0.0001, H + r * 0.016],
  ], 0, () => 0, 44), matPreto));
  // a FAIXA dourada de baixo e o ARO de cima
  chapeu.add(new THREE.Mesh(torneada([[RC * 1.006, -r * 0.03], [RC * 1.03, -r * 0.01], [RC * 1.04, r * 0.15], [RC * 1.02, r * 0.17]], 0, () => 0, 44), matOuro));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(RC * 1.12, r * 0.03, 8, 44), matOuro);
  aro.rotation.x = Math.PI / 2;
  aro.position.y = H * 0.975;
  chapeu.add(aro);
  // os dois cordões dourados cruzando a frente, em festão
  for (const s of [-1, 1] as const) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const a = s * THREE.MathUtils.lerp(1.15, -0.05, t);
      const y = H * (0.3 + 0.18 * Math.sin(Math.PI * t) * 0) + H * THREE.MathUtils.lerp(0.62, 0.25, t) - r * 0.04 * Math.sin(Math.PI * t);
      const R = RC * (1.0 + 0.06 * (y / H)) + r * 0.018;
      pts.push(new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R));
    }
    chapeu.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, r * 0.016, 5, false), matOuro));
  }
  // a PALA preta da frente, meio disco descendo um tico
  const pala = new THREE.Mesh(new THREE.CylinderGeometry(RC * 1.04, RC * 1.04, r * 0.035, 32, 1, false, -Math.PI / 2, Math.PI), matPreto);
  pala.scale.set(1, 1, 0.62);
  pala.position.set(0, r * 0.0, RC * 0.12);
  pala.rotation.x = 0.22;
  chapeu.add(pala);
  // a ESTRELA dourada na frente, com o brilho de chapa
  const estrela = new THREE.Mesh(new THREE.ExtrudeGeometry(formaDeEstrela(r * 0.2, r * 0.09, 5), {
    depth: r * 0.03, bevelEnabled: true, bevelThickness: r * 0.012, bevelSize: r * 0.01, bevelSegments: 2,
  }), matOuro);
  estrela.position.set(0, H * 0.4, RC * 1.075);
  chapeu.add(estrela);
  // a ROSETA na cor da ficha, em cima da estrela, com o botão dourado no meio
  const roseta = new THREE.Mesh(bolaFofa(r * 0.11, r * 0.02, 9, 14), toon(cor));
  roseta.scale.set(1, 1, 0.45);
  roseta.position.set(0, H * 0.74, RC * 1.13);
  chapeu.add(roseta);
  const botao = new THREE.Mesh(new THREE.SphereGeometry(r * 0.045, 10, 8), matOuro);
  botao.position.set(0, H * 0.74, RC * 1.13 + r * 0.045);
  chapeu.add(botao);
  // o PENACHO: a pluma fofa saindo de trás da roseta, subindo e curvando para trás — bolotas de pluma que afinam até
  // a ponta na cor da ficha (de frente, um feixe de tubos lia como um palito)
  const matPluma = toon(P.quebraNozesPluma);
  const pe = new THREE.Vector3(0, H * 0.84, RC * 1.0);
  const curva = new THREE.QuadraticBezierCurve3(pe, pe.clone().add(new THREE.Vector3(0, r * 0.45, r * 0.02)), pe.clone().add(new THREE.Vector3(0, r * 0.78, -r * 0.3)));
  const N = 7;
  for (let k = 0; k < N; k++) {
    const t = k / (N - 1);
    const bola = new THREE.Mesh(bolaFofa(r * THREE.MathUtils.lerp(0.13, 0.075, t), r * 0.03, 30 + k, 12), k === N - 1 ? toon(cor) : matPluma);
    bola.position.copy(curva.getPointAt(t));
    bola.scale.set(1.05, 0.9, 0.85);
    chapeu.add(bola);
  }
  return fundir(g);
}

/**
 * A JAQUETA DE GALA DO QUEBRA-NOZES (tronco): o pano na cor da ficha, a GOLA
 * EM PÉ com o vivo dourado, os ALAMARES (quatro cordões dourados atravessando
 * o peito, cada um com o botão de cada lado e a voltinha na ponta), o vivo
 * dourado descendo pelo meio, o CINTURÃO preto com a fivela dourada e o vivo
 * dourado da barra.
 */
function jaquetaDeQuebraNozes(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h } = m;
  const c = alturas(m);
  const cor = peca?.cor ?? P.quebraNozesVermelho;
  const pano = toon(cor);
  const ouro = peca?.detalheDoModelo ?? P.quebraNozesDourado;
  const matOuro = toon(ouro);
  const matOuroEscuro = toon(tomDerivado(ouro, P.quebraNozesDourado, P.quebraNozesDouradoEscuro, 0.72));
  const FOLGA = 1.06;
  const yGola = c.cilindroAlto + c.r * 0.52;
  const yBarra = c.quadril - h * 0.004;
  g.add(new THREE.Mesh(corpete(m, { decote: () => yGola, baixo: yBarra, folga: FOLGA, colunas: 80, linhas: 18 }), pano));
  const raio = (y: number): number => raioDoTronco(m, y) * FOLGA;
  const ponto = (a: number, y: number, sai: number): THREE.Vector3 => {
    const R = raio(y) + sai;
    return new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R * ACHATA);
  };

  // a GOLA EM PÉ, com o vivo dourado em cima
  const rg = raio(yGola);
  const gola = torneada([
    [rg * 0.99, yGola - h * 0.01],
    [rg * 1.02, yGola],
    [raioDoTronco(m, yGola + h * 0.024) * 1.13, yGola + h * 0.024],
  ], 0, () => 0, 64);
  gola.scale(1, 1, ACHATA);
  g.add(new THREE.Mesh(gola, pano));
  const vivoGola = new THREE.Mesh(new THREE.TorusGeometry(raioDoTronco(m, yGola + h * 0.024) * 1.14, h * 0.0035, 6, 48), matOuro);
  vivoGola.rotation.x = Math.PI / 2;
  vivoGola.scale.set(1, ACHATA, 1);
  vivoGola.position.y = yGola + h * 0.024;
  g.add(vivoGola);

  // o vivo dourado descendo pelo meio da frente
  g.add(new THREE.Mesh(vivoNaPele(m, [[0, yGola - h * 0.004], [0, c.quadril + m.torsoH * 0.5], [0, yBarra + h * 0.03]], h * 0.003, FOLGA + 0.012), matOuro));

  // os ALAMARES: cordões atravessando o peito, as voltinhas e os botões nas pontas
  const yAlto = yGola - h * 0.03;
  const quantos = 4;
  for (let k = 0; k < quantos; k++) {
    const y = yAlto - k * h * 0.032;
    const largura = 0.62 - k * 0.07;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = THREE.MathUtils.lerp(-largura, largura, i / 12);
      pts.push(ponto(a, y + h * 0.003 * Math.cos(a * 4), h * 0.003));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, h * 0.0034, 6, false), matOuro));
    for (const s of [-1, 1] as const) {
      // a voltinha na ponta do cordão (o "trevo" do alamar)
      const pa = ponto(s * largura, y, h * 0.004);
      const volta = new THREE.Mesh(new THREE.TorusGeometry(h * 0.007, h * 0.0024, 5, 14), matOuro);
      volta.position.copy(pa);
      volta.lookAt(pa.clone().add(new THREE.Vector3(Math.sin(s * largura), 0, Math.cos(s * largura))));
      g.add(volta);
      // o botão dourado, um pouco para dentro
      const pb = ponto(s * (largura - 0.14), y, h * 0.006);
      const botao = new THREE.Mesh(new THREE.SphereGeometry(h * 0.0055, 10, 8), matOuro);
      botao.position.copy(pb);
      botao.scale.set(1, 1, 0.6);
      botao.lookAt(pb.clone().add(new THREE.Vector3(Math.sin(s * (largura - 0.14)), 0, Math.cos(s * (largura - 0.14)))));
      g.add(botao);
    }
  }

  // o CINTURÃO preto com a fivela dourada
  const yc0 = c.quadril + h * 0.026, yc1 = yc0 + h * 0.022;
  const rc = raio((yc0 + yc1) / 2) * 1.012;
  const cinto = torneada([[rc * 0.985, yc0], [rc, yc0 + h * 0.002], [rc, yc1 - h * 0.002], [rc * 0.985, yc1]], 0, () => 0, 80);
  cinto.scale(1, 1, ACHATA);
  g.add(new THREE.Mesh(cinto, toon(P.quebraNozesPreto)));
  const fivela = new THREE.Mesh(new THREE.TorusGeometry(h * 0.013, h * 0.0035, 4, 4), matOuro);
  fivela.rotation.z = Math.PI / 4;
  fivela.scale.set(1.25, 1, 1);
  fivela.position.set(0, (yc0 + yc1) / 2, rc * ACHATA + h * 0.002);
  g.add(fivela);
  const lingueta = new THREE.Mesh(new THREE.BoxGeometry(h * 0.014, h * 0.0035, h * 0.003), matOuroEscuro);
  lingueta.position.set(0, (yc0 + yc1) / 2, rc * ACHATA + h * 0.004);
  g.add(lingueta);
  // o vivo dourado da barra
  const vivoBarra = new THREE.Mesh(new THREE.TorusGeometry(raio(yBarra + h * 0.004) * 1.006, h * 0.003, 6, 64), matOuro);
  vivoBarra.rotation.x = Math.PI / 2;
  vivoBarra.scale.set(1, ACHATA, 1);
  vivoBarra.position.y = yBarra + h * 0.004;
  g.add(vivoBarra);
  return fundir(g);
}

/**
 * A MANGA DA JAQUETA DE GALA (`extraBraco`): o pano da cor da ficha até o
 * PUNHO dourado de dois botões, e a DRAGONA dourada no alto do ombro (o
 * disquinho e a franja caindo do lado de fora) — pequena, porque o ombro do
 * chibi mora embaixo da cabeça.
 */
function mangaDeQuebraNozes(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const cor = peca?.cor ?? P.quebraNozesVermelho;
  const ouro = peca?.detalheDoModelo ?? P.quebraNozesDourado;
  const matOuro = toon(ouro);
  const matOuroEscuro = toon(tomDerivado(ouro, P.quebraNozesDourado, P.quebraNozesDouradoEscuro, 0.72));
  g.add(mangaComprida(m, toon(cor), { ombro: 0.054, cotovelo: 0.05, punho: 0.046, ate: 0.226 }));
  g.add(punhoDeManga(m, -h * 0.232, 0.049, h * 0.03, matOuro));
  for (const k of [0, 1]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(h * 0.0042, 8, 6), matOuroEscuro);
    b.position.set(lado * h * 0.05 * w * Math.sin(0.5), -h * 0.226 + k * h * 0.012, h * 0.05 * w * Math.cos(0.5));
    g.add(b);
  }
  // a DRAGONA: o disco deitado no alto do ombro, um tico para fora, e a franja
  const D = new THREE.Group();
  D.position.set(lado * h * 0.012, h * 0.03, 0);
  const R = h * 0.034;
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.05, h * 0.007, 24), matOuro);
  disco.scale.set(1, 1, 0.82);
  D.add(disco);
  const aroD = new THREE.Mesh(new THREE.TorusGeometry(R * 1.02, h * 0.0035, 5, 24), matOuroEscuro);
  aroD.rotation.x = Math.PI / 2;
  aroD.scale.set(1, 0.82, 1);
  aroD.position.y = h * 0.004;
  D.add(aroD);
  // a franja: fios dourados caindo da metade de fora do disco
  const fio = new THREE.CylinderGeometry(h * 0.0024, h * 0.0024, 1, 4, 1);
  fio.translate(0, -0.5, 0);
  const N = 15;
  const franja = new THREE.InstancedMesh(fio, matOuro, N);
  const mtx = new THREE.Matrix4();
  for (let k = 0; k < N; k++) {
    const a = THREE.MathUtils.lerp(-1.25, 1.25, k / (N - 1));
    const x = lado * Math.cos(a) * R * 1.03;
    const z = Math.sin(a) * R * 0.85;
    const L = h * (0.026 + 0.008 * Math.cos(a));
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), lado * 0.25);
    mtx.compose(new THREE.Vector3(x, -h * 0.002, z), q, new THREE.Vector3(1, L, 1));
    franja.setMatrixAt(k, mtx);
  }
  franja.instanceMatrix.needsUpdate = true;
  franja.computeBoundingSphere();
  D.add(franja);
  g.add(D);
  return fundir(g);
}

/** A CALÇA BRANCA DE GALA (pernas): reta e branca, com a LISTRA da cor do detalhe descendo pelo lado de fora */
function calcaDeGala(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const cor = peca?.cor ?? P.quebraNozesBranco;
  const listra = peca?.corDetalhe ?? P.quebraNozesVermelho;
  const FIM = -m.legH * 0.8;
  const R = h * 0.053 * w;
  // a barra entra DENTRO do cano da bota (a bota de gala vai até h·0,13 do chão): o tubo afina logo acima
  // da boca do cano, senão a calça e o cano, quase do mesmo raio, brigam e serrilham em branco
  const boca = -m.legH + h * 0.13;
  g.add(new THREE.Mesh(torneada([
    [h * 0.03 * w, h * 0.016],
    [R, h * 0.012],
    [R, boca + h * 0.014],
    [R * 0.68, boca - h * 0.01],
    [R * 0.68, FIM],
  ], 0, () => 0, 24), toon(cor, { doubleSide: true })));
  // a listra: uma tira chata colada do lado de fora, do quadril até a bota
  const pe = boca + h * 0.014;
  const alto = h * 0.012 - pe;
  const tira = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.012, R * 1.012, alto, 6, 1, true, lado > 0 ? Math.PI / 2 - 0.16 : -Math.PI / 2 - 0.16, 0.32), toon(listra, { doubleSide: true }));
  tira.position.y = (h * 0.012 + pe) / 2;
  g.add(tira);
  return fundir(g);
}

/** AS BOTAS DE VERNIZ DO QUEBRA-NOZES (pés, substituem o pé): pretas e altas, o aro dourado na boca do cano e a borla na frente */
function botasDeQuebraNozes(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const h = m.h;
  const cor = peca?.cor ?? P.quebraNozesPreto;
  const ouro = peca?.corDetalhe ?? P.quebraNozesDourado;
  const cano = h * 0.13;
  const { g, rCano } = bota(m, { cor, sola: P.quebraNozesPreto, cano, abre: h * 0.006, rebaixa: 0.28, escala: 1.02 });
  const chao = -m.legH;
  const matOuro = toon(ouro);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(rCano * 1.05 + h * 0.006, h * 0.004, 6, 28), matOuro);
  aro.rotation.x = Math.PI / 2;
  aro.position.y = chao + cano;
  g.add(aro);
  // a borla dourada na frente da boca do cano
  const borla = new THREE.Mesh(new THREE.ConeGeometry(h * 0.006, h * 0.016, 10), matOuro);
  borla.rotation.x = Math.PI;
  borla.position.set(0, chao + cano - h * 0.012, rCano * 1.05 + h * 0.01);
  g.add(borla);
  const no = new THREE.Mesh(new THREE.SphereGeometry(h * 0.0045, 8, 6), matOuro);
  no.position.set(0, chao + cano - h * 0.003, rCano * 1.05 + h * 0.01);
  g.add(no);
  return fundir(g);
}

/** AS LUVAS BRANCAS DE GALA (mãos): a mão gordinha de dedão separado e o punho de cano largo, com o vivo dourado na boca */
function luvasDeGala(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const c = corpoDe(m);
  const mat = toon(peca?.cor ?? P.quebraNozesBranco);
  const mao = new THREE.Mesh(new THREE.SphereGeometry(c.raioMao * 1.1, 16, 12), mat);
  mao.position.y = c.yMao;
  mao.scale.set(1, 1.12, 0.96);
  g.add(mao);
  const polegar = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.012 * w, h * 0.014, 4, 8), mat);
  polegar.position.set(-lado * h * 0.021 * w, c.yMao + h * 0.004, h * 0.025 * w);
  polegar.rotation.set(0.5, 0, lado * 0.6);
  g.add(polegar);
  // o cano: abre do pulso para cima, como uma luva de mosqueteiro
  const y0 = c.yPulso - h * 0.004;
  const y1 = c.yPulso + h * 0.034;
  g.add(new THREE.Mesh(torneada([
    [h * 0.04 * w, y0],
    [h * 0.05 * w, (y0 + y1) / 2],
    [h * 0.062 * w, y1],
  ], 0, () => 0, 24), toon(peca?.cor ?? P.quebraNozesBranco, { doubleSide: true })));
  const vivo = new THREE.Mesh(new THREE.TorusGeometry(h * 0.062 * w, h * 0.0028, 5, 24), toon(peca?.corDetalhe ?? P.quebraNozesDourado));
  vivo.rotation.x = Math.PI / 2;
  vivo.position.y = y1;
  g.add(vivo);
  // os três risquinhos do dorso (a costura da luva de gala)
  const matRisco = toon(0xd9d2c4);
  for (const dx of [-1, 0, 1]) {
    const r = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.0012, h * 0.014, 2, 4), matRisco);
    r.position.set(lado * c.raioMao * 1.08, c.yMao + h * 0.008, dx * h * 0.006);
    g.add(r);
  }
  return fundir(g);
}

export {
  // o uniforme da Cabana (o curling)
  gorroNordico, sueterNordico, mangaNordica, calcaXadrezDeCurling, sapatoDeCurling,
  // o quebra-nozes (o show do Jean-Luc)
  barretina, jaquetaDeQuebraNozes, mangaDeQuebraNozes, calcaDeGala, botasDeQuebraNozes, luvasDeGala,
};
