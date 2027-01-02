import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { acabar } from '../acabamento';
import { haloDeLampada, pocaDeLuz, tapete } from '../furniture';
import { jiboiaEmVaso } from '../moveisDaCasa';
import { buxinhoNoVaso } from '../plantasDeJardim';
import { regador } from '../props';
import { novaTextura, sorteio } from '../texturasDeChao';
import { toalhaXadrez, veioDeMadeira } from '../texturasDeCasa';
import { bicoDePapagaioNoVaso, piscaPelaCasa, type PiscaPelaCasa } from './casaDeNatal';
import { pinheirinho, presentinhoMini } from './decoracoesDeNatal';
import { guirlandaDaPorta } from './enfeitesDaSala';
import { vassouraDeCurling } from './pistaDeCurling';

/*
 * A CABANA DO CURLING (`docs/NATAL.md` §5.12; o pedido do Renan: "a Josefina com ajuda do Rocco e do Cookie
 * construíram uma cabana com algumas plantinhas para se esconder do frio ao lado do rio, e dentro teria pedras de
 * curling"). Uma cabana de TRONCOS de verdade, de 5 × 4 m, que a cena põe na neve ao lado do rio congelado:
 *
 * - as PAREDES de toras empilhadas e encaixadas nas quinas (as de frente e de fundo num nível, as de lado meio
 *   passo acima, as pontas passando da quina com o corte claro dos anéis), o REJUNTO claro entre uma tora e outra,
 *   as janelas de caixilho verde e a porta de tábuas com o coraçãozinho recortado, aberta;
 * - o TELHADO de duas águas, de telhas de madeira num lote (cada uma num tom), com o MANTO DE NEVE fofo por cima
 *   (a beira de baixo ondulada, deixando as últimas fileiras de telha à mostra), a cumeeira de tora, os PINGENTES
 *   de gelo nos beirais, o pisca-pisca na beira e no oitão da frente e a guirlanda;
 * - a CHAMINÉ de pedra (as pedras num lote, cada uma num cinza) com a FUMAÇA subindo, e o FOGÃO DE FERRO aceso lá
 *   dentro, com a chaleira, a janelinha do fogo tremendo e a luz quente pintada no assoalho;
 * - dentro, a PRATELEIRA DAS PEDRAS (oito vagas, a cena põe as pedras do lote nela), as vassouras encostadas, o
 *   banco com a manta xadrez, a mesinha de caixote com a garrafa térmica e as canecas, o tapete, a LOUSA DO ENSAIO
 *   (o desenho do que a Josefina e o Rocco andaram treinando), a flâmula dos Dogões, e as PLANTINHAS da Josefina:
 *   os bicos-de-papagaio, a jiboia caindo da prateleira, os buxinhos na janela, o pinheirinho com presentes e o
 *   regador; fora, o barril com o pinheirinho, a pilha de lenha e os montes de neve.
 *
 * O QUE SE VÊ DE DENTRO: a câmera olha de `+X/+Z` do mundo, e a cena gira a cabana para a frente dela olhar para
 * `+X`. Por fora ela é fechada; quando a dupla entra, a cena chama `porDentro(true)`: o TELHADO e a metade de cima
 * das duas paredes do lado da câmera (a da frente e a da esquerda) somem, e o que fica é a casinha cortada na altura
 * do peitoril, com o fundo e a parede da lousa de pano de fundo (o "teto que sai" da guarita, um passo além).
 *
 * O quadro: base em `y = 0`, centrada, a FRENTE (a porta) para `+Z`. Nada de colisor aqui: a cena lê `colisores`.
 */

export const CABANA = { largura: 5.0, fundura: 4.0 } as const;
const W = CABANA.largura, D = CABANA.fundura;
/** as toras: o raio, o passo de uma para a outra e quantos níveis tem a parede */
const R = 0.11, PASSO = 0.2, NIVEIS = 11;
/** a altura onde a parede cortada para (o peitoril) */
const CORTE = 1.0;
/** quanto a ponta da tora passa da quina */
const PONTA = 0.27;
/** o telhado: a inclinação, o beiral e a base (o alto das paredes de lado) */
const INCLINACAO = 0.61;
const BEIRAL = 0.45;
const BASE_DO_TELHADO = R + PASSO / 2 + (NIVEIS - 1) * PASSO + R;
/** a porta (no `x` da parede da frente) e as janelas */
const PORTA = { a0: 0.1, a1: 1.2, alto: 2.0 } as const;

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** uma abertura numa parede: de `a0` a `a1` ao longo dela, de `y0` a `y1` */
interface Abertura { a0: number; a1: number; y0: number; y1: number }

// ------------------------------------------------------------------ as texturas

/** a CASCA da tora: estrias compridas correndo no `u` (o comprimento da tora), os nós e as manchas de líquen */
function cascaDeTronco(): THREE.CanvasTexture {
  return novaTextura('casca-da-cabana', 0.7, (c, s) => {
    const rnd = sorteio(9191);
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 46; i++) {
      const y0 = rnd() * s;
      const alfa = 0.08 + rnd() * 0.16;
      const ondas = 1 + Math.floor(rnd() * 3);
      const amp = 1 + rnd() * 4;
      const fase = rnd() * 6.28;
      c.strokeStyle = `rgba(90,58,32,${alfa})`;
      c.lineWidth = 1.5 + rnd() * 3;
      for (const dy of [-s, 0, s]) {
        c.beginPath();
        for (let x = 0; x <= s; x += 4) {
          const y = y0 + dy + amp * Math.sin((Math.PI * 2 * ondas * x) / s + fase);
          if (x === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
    }
    // os nós
    for (let i = 0; i < 4; i++) {
      const x = rnd() * s, y = rnd() * s;
      for (const [dx, dy] of [[0, 0], [-s, 0], [s, 0], [0, -s], [0, s]] as const) {
        for (let r = 0; r < 3; r++) {
          c.strokeStyle = `rgba(80,48,26,${0.3 - r * 0.08})`;
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(x + dx, y + dy, 7 + r * 5, 3 + r * 2.5, 0, 0, Math.PI * 2);
          c.stroke();
        }
      }
    }
  });
}

/** o CORTE da tora: os anéis concêntricos, o miolo mais escuro e a rachadura de secar (no disco de 0 a 1) */
function aneisDoTronco(): THREE.CanvasTexture {
  const t = novaTextura('aneis-da-cabana', 1, (c, s) => {
    const rnd = sorteio(4417);
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, s, s);
    const m = s / 2;
    for (let r = 6; r < m; r += 6 + rnd() * 5) {
      c.strokeStyle = `rgba(150,100,55,${0.18 + rnd() * 0.18})`;
      c.lineWidth = 1.6 + rnd() * 1.4;
      c.beginPath();
      c.ellipse(m, m, r, r * (0.95 + rnd() * 0.08), rnd(), 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = 'rgba(140,90,50,0.35)';
    c.beginPath();
    c.arc(m, m, 6, 0, Math.PI * 2);
    c.fill();
    // a casca em volta
    c.strokeStyle = 'rgba(95,60,32,0.9)';
    c.lineWidth = s * 0.06;
    c.beginPath();
    c.arc(m, m, m - s * 0.03, 0, Math.PI * 2);
    c.stroke();
    // a rachadura
    c.strokeStyle = 'rgba(90,55,30,0.55)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(m, m);
    c.lineTo(m + m * 0.5, m - m * 0.18);
    c.lineTo(m + m * 0.85, m - m * 0.2);
    c.stroke();
  }, 128);
  t.repeat.set(1, 1);
  return t;
}

/** a LOUSA DO ENSAIO: a casa desenhada a giz, o casco deslizando pela linha pontilhada até o botão e as anotações */
function desenhoDaLousa(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 352;
  const c = canvas.getContext('2d');
  if (c) {
    const rnd = sorteio(2512);
    const cor = new THREE.Color(P.lousaDoTreino);
    c.fillStyle = `rgb(${cor.r * 255},${cor.g * 255},${cor.b * 255})`;
    c.fillRect(0, 0, 512, 352);
    for (let i = 0; i < 30; i++) {
      const x = rnd() * 512, y = rnd() * 352, r = 20 + rnd() * 60;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.03 + rnd() * 0.05})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const giz = 'rgba(244,241,230,0.92)';
    c.strokeStyle = giz;
    c.fillStyle = giz;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 40px sans-serif';
    c.fillText('ENSAIO', 256, 38);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(170, 62);
    c.lineTo(342, 60);
    c.stroke();
    // a casa, à direita
    const cx = 392, cy = 200;
    for (const [r, cor2] of [[92, 'rgba(120,170,235,0.85)'], [62, giz], [32, 'rgba(235,110,110,0.85)'], [10, giz]] as const) {
      c.strokeStyle = cor2;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.stroke();
    }
    // a linha pontilhada que curva até o botão
    c.strokeStyle = giz;
    c.lineWidth = 4;
    c.setLineDash([10, 12]);
    c.beginPath();
    c.moveTo(70, 250);
    c.bezierCurveTo(180, 260, 280, 250, cx, cy);
    c.stroke();
    c.setLineDash([]);
    // o casco da Josefina na largada: a cúpula com as plaquinhas e as perninhas para dentro
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(62, 250, 34, 22, 0, Math.PI, 0);
    c.closePath();
    c.stroke();
    for (const dx of [-14, 0, 14]) {
      c.beginPath();
      c.moveTo(62 + dx, 228 + Math.abs(dx) * 0.3);
      c.lineTo(62 + dx, 250);
      c.stroke();
    }
    // a estrela no botão e as setinhas da vassoura
    c.fillStyle = 'rgba(255,214,110,0.95)';
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      const r = k % 2 ? 7 : 17;
      if (k === 0) c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      else c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.fillStyle = giz;
    c.font = 'bold 22px sans-serif';
    c.fillText('varre! varre!', 200, 296);
    c.save();
    c.translate(120, 120);
    c.rotate(-0.12);
    c.font = 'bold 24px sans-serif';
    c.fillText('tentativa nº 47', 0, 0);
    c.restore();
    // a marquinha de "segredo"
    c.font = 'bold 20px sans-serif';
    c.fillText('(segredo!)', 120, 152);
    // a patinha do Rocco e a trombinha do Cookie, assinando
    c.fillStyle = 'rgba(244,241,230,0.6)';
    for (const [dx, dy, r] of [[0, 0, 8], [-10, -11, 4], [-3, -15, 4], [6, -14, 4], [11, -8, 4]] as const) {
      c.beginPath();
      c.arc(470 + dx, 322 + dy, r, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = 'rgba(244,241,230,0.6)';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(418, 330);
    c.bezierCurveTo(426, 300, 446, 312, 438, 326);
    c.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** a FLÂMULA DOS DOGÕES: o triângulo vermelho com a faixa cinza e o "D" (o Rocco trouxe de casa) */
function desenhoDaFlamula(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const c = canvas.getContext('2d');
  if (c) {
    const vermelho = new THREE.Color(P.dogoesVermelho), cinza = new THREE.Color(P.dogoesCinza);
    const rgb = (k: THREE.Color): string => `rgb(${k.r * 255},${k.g * 255},${k.b * 255})`;
    c.fillStyle = rgb(vermelho);
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = rgb(cinza);
    c.fillRect(0, 0, 34, 128);
    c.fillStyle = '#f5f3ee';
    c.font = 'bold 64px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('DOGÕES', 140, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ------------------------------------------------------------------ as peças pequenas

function malha(geo: THREE.BufferGeometry, mat: THREE.Material, pai: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  pai.add(m);
  return m;
}

/**
 * Uma TORA deitada ao longo de `x` (de `a0` a `a1`), com as duas pontas cortadas (o disco dos anéis). `corte`
 * escolhe se a ponta mostra o disco (a ponta da quina sim; a ponta que encosta na janela fica escondida pelo
 * caixilho, mas o disco não custa nada).
 */
function tora(pai: THREE.Object3D, a0: number, a1: number, y: number, z: number, casca: THREE.Material, corte: THREE.Material, raio = R): void {
  const comp = a1 - a0;
  if (comp < 0.05) return;
  const geo = new THREE.CylinderGeometry(raio, raio * 1.02, comp, 12, 1, true);
  geo.rotateZ(Math.PI / 2);
  malha(geo, casca, pai, (a0 + a1) / 2, y, z);
  for (const [x, lado] of [[a0, -1], [a1, 1]] as const) {
    const disco = new THREE.CircleGeometry(raio * 0.99, 12);
    disco.rotateY((lado * Math.PI) / 2);
    malha(disco, corte, pai, x, y, z);
  }
}

/** tira das aberturas o pedaço `[a0, a1]` de uma tora na altura `[y0, y1]`: os pedaços que sobram */
function cortar(a0: number, a1: number, y0: number, y1: number, aberturas: readonly Abertura[]): Array<[number, number]> {
  let pedacos: Array<[number, number]> = [[a0, a1]];
  for (const ab of aberturas) {
    if (ab.y1 <= y0 + 0.02 || ab.y0 >= y1 - 0.02) continue;
    const novos: Array<[number, number]> = [];
    for (const [p0, p1] of pedacos) {
      if (ab.a1 <= p0 || ab.a0 >= p1) { novos.push([p0, p1]); continue; }
      if (ab.a0 > p0) novos.push([p0, ab.a0]);
      if (ab.a1 < p1) novos.push([ab.a1, p1]);
    }
    pedacos = novos;
  }
  return pedacos;
}

/**
 * UMA PAREDE DE TORAS ao longo do `x` do grupo devolvido (que a cabana gira e põe no lugar), do chão até `niveis`.
 * As toras abaixo do `CORTE` vão para `baixo`, as de cima para `alto` (a parede do lado da câmera some de dentro).
 */
function paredeDeToras(
  meia: number, deslocado: boolean, aberturas: readonly Abertura[], casca: THREE.Material, corte: THREE.Material,
  rejunto: THREE.Material, baixo: THREE.Object3D, alto: THREE.Object3D,
): void {
  const y0 = deslocado ? R + PASSO / 2 : R;
  for (let i = 0; i < NIVEIS; i++) {
    const y = y0 + i * PASSO;
    const pai = y + R > CORTE + 0.12 ? alto : baixo;
    for (const [a, b] of cortar(-meia - PONTA, meia + PONTA, y - R, y + R, aberturas)) tora(pai, a, b, y, 0, casca, corte);
    // o rejunto até a próxima tora (por dentro do que a tora cobre: só a faixa da junta aparece)
    if (i < NIVEIS - 1) {
      const yj = y + PASSO / 2;
      for (const [a, b] of cortar(-meia + 0.02, meia - 0.02, yj - 0.03, yj + 0.03, aberturas)) {
        if (b - a < 0.05) continue;
        malha(new THREE.BoxGeometry(b - a, 0.05, 0.17), rejunto, yj + 0.03 > CORTE + 0.12 ? alto : baixo, (a + b) / 2, yj, 0);
      }
    }
  }
  // a parede deslocada tem a meia tora de baixo (a soleira), para não ficar vão no chão
  if (deslocado) {
    for (const [a, b] of cortar(-meia, meia, 0, 0.11, aberturas)) {
      malha(new THREE.BoxGeometry(b - a, 0.1, 0.2), casca, baixo, (a + b) / 2, 0.05, 0);
    }
  }
}

/** o caixilho de uma janela na parede (no `x` do grupo dela): a moldura, a cruz, o vidro e o peitoril de neve */
function janela(
  a0: number, a1: number, y0: number, y1: number, pai: THREE.Object3D, peitoril: THREE.Object3D,
  caixilho: THREE.Material, vidro: THREE.Material, neve: THREE.Material, madeira: THREE.Material,
): void {
  const larg = a1 - a0, alto = y1 - y0, x = (a0 + a1) / 2, y = (y0 + y1) / 2;
  const e = 0.07;
  // a moldura (as de pé entre as deitadas, mais grossas: as faces da frente não coincidem nas quinas)
  malha(new THREE.BoxGeometry(larg + 0.16, e, 0.3), caixilho, pai, x, y1 + e / 2, 0);
  malha(new THREE.BoxGeometry(e + 0.01, alto, 0.31), caixilho, pai, a0 - e / 2, y, 0);
  malha(new THREE.BoxGeometry(e + 0.01, alto, 0.31), caixilho, pai, a1 + e / 2, y, 0);
  // a cruz
  malha(new THREE.BoxGeometry(0.04, alto, 0.05), caixilho, pai, x, y, 0);
  malha(new THREE.BoxGeometry(larg, 0.04, 0.05), caixilho, pai, x, y, 0.004);
  // o vidro
  const v1 = new THREE.Mesh(new THREE.PlaneGeometry(larg, alto), vidro);
  v1.position.set(x, y, -0.012);
  v1.renderOrder = 4;
  pai.add(v1);
  // o peitoril, para fora e para dentro, com a neve por cima do de fora
  malha(new THREE.BoxGeometry(larg + 0.26, 0.06, 0.44), madeira, peitoril, x, y0 - 0.03, 0.02);
  const capa = malha(new RoundedBoxGeometry(larg + 0.2, 0.07, 0.17, 2, 0.03), neve, peitoril, x, y0 + 0.02, 0.15);
  capa.scale.y = 0.8;
}

// ------------------------------------------------------------------ a cabana

export interface ColisorDaCabana { x: number; z: number; hw: number; hd: number }

export class CabanaDoCurling {
  readonly group = new THREE.Group();
  /** o telhado (some de dentro) */
  readonly teto = new THREE.Group();
  /** a metade de cima das paredes do lado da câmera, a porta e as janelas delas (somem de dentro) */
  readonly paredesQueSaem = new THREE.Group();
  /** as oito vagas da prateleira das pedras: o pé da pedra e o giro (local; a alça virada para a sala) */
  readonly vagas: Array<{ p: THREE.Vector3; giro: number }> = [];
  /** onde a dupla para para olhar as pedras, o meio da sala, o lado de fora da porta e o lado do fogão (local) */
  readonly pontos = {
    prateleira: v(-0.75, 0, -0.95),
    meio: v(0.2, 0, 0.35),
    porta: v(0.65, 0, D / 2 + 0.85),
    dentroDaPorta: v(0.65, 0, D / 2 - 0.55),
    fogao: v(1.0, 0, -0.6),
  };
  readonly colisores: ColisorDaCabana[] = [];
  private readonly fumaca: THREE.InstancedMesh;
  private readonly baseDaFumaca = v(1.55, 0, -2.85);
  private readonly haloDoFogo: THREE.Sprite;
  private readonly pisca: PiscaPelaCasa;
  private tempo = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3();
  private readonly p = new THREE.Vector3();

  /** de inverno (o Natal com neve): o manto no telhado, os pingentes, o pisca, a guirlanda e os montes de neve */
  private readonly inverno: boolean;

  /**
   * `inverno: false` é a cabana do resto do ano (pedido do Renan, 2026-12-16: depois do Natal ela continua na beira
   * do rio): a mesma cabana, sem a neve e sem os enfeites de Natal — o telhado de telhas inteiro à vista.
   */
  constructor(opcoes: { inverno?: boolean } = {}) {
    this.inverno = opcoes.inverno ?? true;
    const g = this.group;
    g.userData.peca = 'cabana-do-curling';
    // os flocos não caem dentro (`eventos/natal/neveNoParque.ts` lê isto)
    g.userData.abrigoDaNeve = true;
    this.teto.name = 'teto';
    this.paredesQueSaem.name = 'paredes-que-saem';
    g.add(this.teto, this.paredesQueSaem);
    const rnd = sorteio(1225);

    const casca = toon(P.troncoDaCabana);
    const cascaEscura = toon(P.troncoDaCabanaEscuro);
    const corte = toon(P.corteDoTronco, { mapa: aneisDoTronco() });
    const rejunto = toon(P.rejuntoDaCabana);
    const caixilho = toon(P.caixilhoDaCabana);
    const vidro = toon(P.vidroDaCabana, { opacity: 0.38 });
    const neve = toon(P.neveEmCima);
    const madeira = toon(P.wood);
    const madeiraEscura = toon(P.woodDark);
    const assoalho = toon(P.assoalhoDaCabana);

    // ------------------------------------------------ as quatro paredes
    const baixo = new THREE.Group();
    baixo.name = '';
    g.add(baixo);
    const quadro = (x: number, z: number, giro: number, pai: THREE.Object3D): THREE.Group => {
      const q = new THREE.Group();
      q.position.set(x, 0, z);
      q.rotation.y = giro;
      pai.add(q);
      return q;
    };
    // os quadros de cada parede (o `x` do quadro corre ao longo dela; para fora é `+Z` do quadro)
    const frenteB = quadro(0, D / 2, 0, baixo), frenteA = quadro(0, D / 2, 0, this.paredesQueSaem);
    const fundoB = quadro(0, -D / 2, Math.PI, baixo), fundoA = quadro(0, -D / 2, Math.PI, baixo);
    const ladoEsqB = quadro(-W / 2, 0, -Math.PI / 2, baixo), ladoEsqA = quadro(-W / 2, 0, -Math.PI / 2, this.paredesQueSaem);
    const ladoDirB = quadro(W / 2, 0, Math.PI / 2, baixo), ladoDirA = quadro(W / 2, 0, Math.PI / 2, baixo);

    // as aberturas no `x` de cada quadro (o do fundo e o do lado direito estão girados: o `x` deles corre ao contrário)
    const JANELA_DA_FRENTE: Abertura = { a0: -1.85, a1: -0.65, y0: 0.95, y1: 1.75 };
    const aberturasDaFrente: Abertura[] = [{ a0: PORTA.a0, a1: PORTA.a1, y0: 0, y1: PORTA.alto }, JANELA_DA_FRENTE];
    const JANELA_DO_FUNDO: Abertura = { a0: 0.15, a1: 1.35, y0: 1.35, y1: 1.95 };
    const JANELA_DO_LADO: Abertura = { a0: -0.6, a1: 0.6, y0: 0.95, y1: 1.75 };
    paredeDeToras(W / 2, false, aberturasDaFrente, casca, corte, rejunto, frenteB, frenteA);
    paredeDeToras(W / 2, false, [JANELA_DO_FUNDO], casca, corte, rejunto, fundoB, fundoA);
    paredeDeToras(D / 2, true, [JANELA_DO_LADO], cascaEscura, corte, rejunto, ladoEsqB, ladoEsqA);
    paredeDeToras(D / 2, true, [], cascaEscura, corte, rejunto, ladoDirB, ladoDirA);

    janela(JANELA_DA_FRENTE.a0, JANELA_DA_FRENTE.a1, JANELA_DA_FRENTE.y0, JANELA_DA_FRENTE.y1, frenteA, frenteB, caixilho, vidro, neve, madeira);
    janela(JANELA_DO_FUNDO.a0, JANELA_DO_FUNDO.a1, JANELA_DO_FUNDO.y0, JANELA_DO_FUNDO.y1, fundoA, fundoA, caixilho, vidro, neve, madeira);
    janela(JANELA_DO_LADO.a0, JANELA_DO_LADO.a1, JANELA_DO_LADO.y0, JANELA_DO_LADO.y1, ladoEsqA, ladoEsqB, caixilho, vidro, neve, madeira);

    // a verga da porta e os batentes
    malha(new THREE.BoxGeometry(PORTA.a1 - PORTA.a0 + 0.24, 0.12, 0.3), caixilho, frenteA, (PORTA.a0 + PORTA.a1) / 2, PORTA.alto + 0.06, 0);
    // (meio centímetro para dentro do vão: o rejunto das toras para em `a0`/`a1`, e a face não pode casar com a dele)
    for (const x of [PORTA.a0 - 0.035, PORTA.a1 + 0.035]) {
      malha(new THREE.BoxGeometry(0.08, CORTE + 0.1, 0.3), caixilho, frenteB, x, (CORTE + 0.1) / 2, 0);
      malha(new THREE.BoxGeometry(0.081, PORTA.alto - CORTE - 0.1, 0.3), caixilho, frenteA, x, (PORTA.alto + CORTE + 0.1) / 2, 0);
    }
    // a soleira e o degrau de tábua
    // (cada peça que pousa no chão desce um pouco diferente: as bases não casam umas com as outras)
    malha(new THREE.BoxGeometry(PORTA.a1 - PORTA.a0, 0.032, 0.29), madeiraEscura, frenteB, (PORTA.a0 + PORTA.a1) / 2, 0.014, 0);
    malha(new THREE.BoxGeometry(1.4, 0.038, 0.5), madeira, frenteB, (PORTA.a0 + PORTA.a1) / 2, 0.016, 0.42);

    // a PORTA de tábuas, aberta para fora e deitada na parede, com o coraçãozinho recortado e a guirlanda
    {
      const larg = PORTA.a1 - PORTA.a0 - 0.02;
      const dobradica = new THREE.Group();
      dobradica.name = 'porta-da-cabana';
      dobradica.position.set(PORTA.a1, 0, 0.17);
      dobradica.rotation.y = 2.95;
      frenteA.add(dobradica);
      const forma = new THREE.Shape();
      forma.moveTo(0, 0.02);
      forma.lineTo(larg, 0.02);
      forma.lineTo(larg, PORTA.alto - 0.02);
      forma.lineTo(0, PORTA.alto - 0.02);
      forma.closePath();
      const coracao = new THREE.Path();
      const cx = larg / 2, cy = 1.55, k = 0.09;
      coracao.moveTo(cx, cy - k);
      coracao.bezierCurveTo(cx + k * 1.6, cy + k * 0.2, cx + k * 0.6, cy + k * 1.3, cx, cy + k * 0.55);
      coracao.bezierCurveTo(cx - k * 0.6, cy + k * 1.3, cx - k * 1.6, cy + k * 0.2, cx, cy - k);
      forma.holes.push(coracao);
      const folha = new THREE.ExtrudeGeometry(forma, { depth: 0.05, bevelEnabled: false, curveSegments: 10 });
      folha.translate(-larg, 0, -0.025);
      malha(folha, madeira, dobradica);
      // as tábuas: os frisos de pé e as três travessas do lado de fora
      // aberta e deitada na parede, a face que aparece é a de dentro: os frisos, as travessas e a maçaneta
      for (let i = 1; i < 5; i++) malha(new THREE.BoxGeometry(0.012, PORTA.alto - 0.08, 0.01), madeiraEscura, dobradica, -larg + (i * larg) / 5, PORTA.alto / 2, -0.028);
      for (const y of [0.3, 1.0, 1.75]) malha(new THREE.BoxGeometry(larg - 0.06, 0.1, 0.03), madeiraEscura, dobradica, -larg / 2, y, -0.04);
      const macaneta = malha(new THREE.SphereGeometry(0.035, 8, 6), toon(P.metalGrey), dobradica, -larg + 0.1, 1.0, -0.07);
      macaneta.scale.z = 0.7;
    }

    // ------------------------------------------------ o assoalho, por dentro
    {
      const piso = malha(new THREE.BoxGeometry(W - 0.2, 0.024, D - 0.2), assoalho, g, 0, 0.008, 0);
      piso.castShadow = false;
      // as juntas das tábuas, rentes
      for (let i = 1; i < 9; i++) {
        const z = -D / 2 + 0.1 + (i * (D - 0.2)) / 9;
        const junta = malha(new THREE.BoxGeometry(W - 0.22, 0.004, 0.012), madeiraEscura, g, 0, 0.0205, z);
        junta.castShadow = false;
      }
    }

    // ------------------------------------------------ o telhado
    this.montarTelhado(rnd, casca, corte, neve);

    // ------------------------------------------------ a chaminé e o fogão
    this.montarChamine(rnd, neve);
    this.haloDoFogo = this.montarFogao();
    const fumaca = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), toon(P.fumacaDaCabana, { opacity: 0.7 }), 10);
    fumaca.userData.semSombra = true;
    fumaca.frustumCulled = false;
    fumaca.name = 'fumaca-da-cabana';
    g.add(fumaca);
    this.fumaca = fumaca;

    // ------------------------------------------------ dentro
    this.montarPrateleira(madeira, madeiraEscura);
    this.montarDentro(rnd, madeira, madeiraEscura);

    // ------------------------------------------------ fora
    this.montarFora(rnd, casca, corte, neve, madeira);

    // o pisca-pisca do beiral do lado da câmera e do oitão da frente (some com o telhado)
    const yb = BASE_DO_TELHADO - BEIRAL * Math.tan(INCLINACAO) - 0.08;
    const xb = -(W / 2 + BEIRAL) + 0.03;
    const zf = D / 2 + BEIRAL - 0.03;
    const cume = BASE_DO_TELHADO + (W / 2) * Math.tan(INCLINACAO) - 0.02;
    const pregosDoBeiral: THREE.Vector3[] = [];
    for (let i = 0; i <= 7; i++) pregosDoBeiral.push(v(xb, yb, zf - (i * (2 * zf)) / 7));
    const pregosDoOitao: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const x = xb + t * (-2 * xb);
      pregosDoOitao.push(v(x, yb + (cume - yb) * (1 - Math.abs(2 * t - 1)), zf + 0.05));
    }
    this.pisca = piscaPelaCasa([
      { pregos: pregosDoBeiral, fora: v(-1, 0, 0), caida: 0.09, cada: 0.16 },
      { pregos: pregosDoOitao, fora: v(0, 0, 1), caida: 0.05, cada: 0.16 },
    ]);
    this.pisca.acender(1, true);
    this.teto.add(this.pisca.group);

    // ------------------------------------------------ os colisores (local)
    const h = 0.16;
    this.colisores.push(
      { x: 0, z: -D / 2, hw: W / 2 + 0.3, hd: h },
      { x: W / 2, z: 0, hw: h, hd: D / 2 + 0.3 },
      { x: -W / 2, z: 0, hw: h, hd: D / 2 + 0.3 },
      { x: (-W / 2 - 0.3 + PORTA.a0) / 2, z: D / 2, hw: (PORTA.a0 + W / 2 + 0.3) / 2, hd: h },
      // a parede à direita da porta e a folha deitada nela
      { x: (PORTA.a1 + W / 2 + 0.3) / 2, z: D / 2 + 0.06, hw: (W / 2 + 0.3 - PORTA.a1) / 2, hd: h + 0.08 },
      // a chaminé
      { x: this.baseDaFumaca.x, z: this.baseDaFumaca.z + 0.05, hw: 0.4, hd: 0.4 },
      // a pilha de lenha e o barril
      { x: -1.75, z: D / 2 + 0.42, hw: 0.62, hd: 0.28 },
      { x: -0.38, z: D / 2 + 0.48, hw: 0.3, hd: 0.3 },
      // dentro: a prateleira, o fogão, o banco, a mesinha e o pinheirinho
      { x: -0.75, z: -D / 2 + 0.36, hw: 0.92, hd: 0.26 },
      { x: 1.55, z: -1.45, hw: 0.4, hd: 0.4 },
      { x: -W / 2 + 0.38, z: 0.35, hw: 0.24, hd: 0.85 },
      { x: -W / 2 + 0.55, z: D / 2 - 0.5, hw: 0.25, hd: 0.25 },
      { x: W / 2 - 0.5, z: D / 2 - 0.55, hw: 0.32, hd: 0.32 },
    );

    if (!this.inverno) {
      // tudo o que é de neve sai (o manto, o rolo da cumeeira, as capas do peitoril, da lenha e da chaminé, os montes),
      // e os enfeites de Natal também
      const fora: THREE.Object3D[] = [];
      g.traverse((o) => {
        const m = o as THREE.Mesh;
        if ((m.isMesh && m.material === neve) || ['pingentes-da-cabana', 'guirlanda-da-cabana', 'enfeites-do-pinheirinho'].includes(o.name)) fora.push(o);
      });
      for (const o of fora) o.removeFromParent();
      this.pisca.group.removeFromParent();
    }

    acabar(g, [
      [P.troncoDaCabana, cascaDeTronco()], [P.troncoDaCabanaEscuro, cascaDeTronco()],
      [P.assoalhoDaCabana, veioDeMadeira(0.8)], [P.wood, veioDeMadeira(0.6)], [P.woodDark, veioDeMadeira(0.6)],
    ]);
    this.update(0);
  }

  /** o telhado de duas águas: o forro, as telhas num lote, o manto de neve, a cumeeira, os pingentes e os oitões */
  private montarTelhado(rnd: () => number, casca: THREE.Material, corte: THREE.Material, neve: THREE.Material): void {
    const t = this.teto;
    const tg = Math.tan(INCLINACAO);
    const corrida = W / 2 + BEIRAL;
    const descida = corrida / Math.cos(INCLINACAO);
    const comp = D + BEIRAL * 2;
    const cume = BASE_DO_TELHADO + (W / 2) * tg;
    // os oitões: toras cada vez mais curtas até a cumeeira, na frente e no fundo
    for (const z of [D / 2, -D / 2]) {
      for (let y = R + NIVEIS * PASSO; y < cume - 0.12; y += PASSO) {
        const meia = (cume - y - R * 0.5) / tg;
        if (meia < 0.12) break;
        tora(t, -meia, meia, y, z, casca, corte);
      }
    }
    // o forro de tábua de cada água (por baixo das telhas: nada de buraco)
    for (const lado of [-1, 1]) {
      const forro = malha(new THREE.BoxGeometry(descida + 0.02, 0.05, comp), toon(P.woodDark), t, lado * corrida / 2, 0, 0);
      forro.position.y = cume - (corrida / 2) * tg - 0.02;
      forro.rotation.z = -lado * INCLINACAO;
    }
    // AS TELHAS: fileiras do beiral à cumeeira, cada uma meia telha deslocada, num lote só com o tom de cada uma
    const telha = new RoundedBoxGeometry(0.3, 0.03, 0.36, 1, 0.01);
    const lugares: THREE.Matrix4[] = [];
    const cores: number[] = [];
    const FILEIRA = 0.27;
    const fileiras = Math.ceil(descida / FILEIRA);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), um = new THREE.Vector3(1, 1, 1);
    for (const lado of [-1, 1]) {
      for (let f = 0; f < fileiras; f++) {
        const d = descida - 0.12 - f * FILEIRA; // do cume para baixo, a distância na água
        const x = lado * d * Math.cos(INCLINACAO);
        const y = cume - d * Math.sin(INCLINACAO) + 0.035;
        const desloca = f % 2 ? 0.15 : 0;
        for (let z = -comp / 2 + 0.15 + desloca; z < comp / 2 - 0.1; z += 0.3) {
          e.set(0.02 * (rnd() - 0.5), 0, -lado * INCLINACAO - lado * 0.06 + 0.03 * (rnd() - 0.5));
          // girada por fora da cumeeira: o `x` da telha corre na descida
          const giro = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.PI / 2);
          q.setFromEuler(e).multiply(giro);
          m.compose(v(x, y, z + (rnd() - 0.5) * 0.02), q, um);
          lugares.push(m.clone());
          cores.push(rnd() < 0.45 ? P.telhaDaCabanaClara : P.telhaDaCabana);
        }
      }
    }
    const lote = new THREE.InstancedMesh(telha, toon(0xffffff), lugares.length);
    const cor = new THREE.Color();
    lugares.forEach((l, i) => {
      lote.setMatrixAt(i, l);
      lote.setColorAt(i, cor.setHex(cores[i]).offsetHSL(0, 0, (rnd() - 0.5) * 0.05));
    });
    lote.castShadow = true;
    lote.receiveShadow = true;
    lote.name = 'telhas-da-cabana';
    t.add(lote);

    // O MANTO DE NEVE: uma malha fofa por água, que vai a zero nas beiras (encosta nas telhas) e deixa as últimas
    // fileiras de fora, com a beira de baixo ondulada
    for (const lado of [-1, 1]) {
      const NU = 28, NT = 12;
      const pos: number[] = [];
      const idx: number[] = [];
      for (let j = 0; j <= NT; j++) {
        for (let i = 0; i <= NU; i++) {
          const u = i / NU;
          const z = -comp / 2 + 0.05 + u * (comp - 0.1);
          // até onde a neve desce (fração da água), ondulando
          const ate = 0.74 + 0.06 * Math.sin(u * 9.4 + lado) + 0.035 * Math.sin(u * 23 + 2 * lado);
          const tt = (j / NT) * ate;
          const d = tt * descida;
          const bordaU = Math.min(1, Math.min(u, 1 - u) * 9);
          const bordaT = Math.min(1, (ate - tt) / ate * 6);
          const fofo = 0.13 * Math.sqrt(Math.max(0, bordaU)) * Math.sqrt(Math.max(0, bordaT)) * (0.85 + 0.15 * Math.sin(u * 31 + j));
          const x = lado * d * Math.cos(INCLINACAO) + lado * Math.sin(INCLINACAO) * (fofo + 0.06);
          const y = cume - d * Math.sin(INCLINACAO) + Math.cos(INCLINACAO) * (fofo + 0.06);
          pos.push(x, y, z);
        }
      }
      for (let j = 0; j < NT; j++) {
        for (let i = 0; i < NU; i++) {
          const a = j * (NU + 1) + i, b = a + 1, c2 = a + NU + 1, d2 = c2 + 1;
          // a face de cima para fora: o `x` da descida cresce com o lado
          if (lado > 0) idx.push(a, b, c2, b, d2, c2);
          else idx.push(a, c2, b, b, c2, d2);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      malha(geo, neve, t);
    }
    // a cumeeira: uma tora e o rolo de neve em cima
    const cumeeira = new THREE.CylinderGeometry(0.12, 0.12, comp + 0.1, 12);
    cumeeira.rotateX(Math.PI / 2);
    malha(cumeeira, casca, t, 0, cume + 0.04, 0);
    const rolo = new THREE.CapsuleGeometry(0.14, comp - 0.2, 4, 10);
    rolo.rotateX(Math.PI / 2);
    const rolao = malha(rolo, neve, t, 0, cume + 0.13, 0);
    rolao.scale.set(1.25, 0.75, 1);

    // OS PINGENTES DE GELO nos dois beirais e nos oitões (cones num lote, de tamanhos sorteados)
    const pingente = new THREE.ConeGeometry(0.028, 1, 6);
    pingente.rotateX(Math.PI);
    pingente.translate(0, -0.5, 0);
    const ps: THREE.Matrix4[] = [];
    const yb = BASE_DO_TELHADO - BEIRAL * tg;
    for (const lado of [-1, 1]) {
      for (let z = -comp / 2 + 0.12; z < comp / 2 - 0.1; z += 0.12 + rnd() * 0.16) {
        const alto = 0.07 + rnd() * rnd() * 0.42;
        m.compose(v(lado * (corrida - 0.04), yb - 0.01, z), q.identity(), v(0.7 + rnd() * 0.7, alto, 0.7 + rnd() * 0.7));
        ps.push(m.clone());
      }
    }
    const gelo = new THREE.InstancedMesh(pingente, toon(P.gelo, { glow: 0.12 }), ps.length);
    ps.forEach((l, i) => gelo.setMatrixAt(i, l));
    gelo.name = 'pingentes-da-cabana';
    t.add(gelo);

    // a guirlanda no oitão da frente, em cima da placa
    const guirlanda = guirlandaDaPorta();
    guirlanda.name = 'guirlanda-da-cabana';
    guirlanda.position.set(0, BASE_DO_TELHADO + 1.25, D / 2 + 0.16);
    t.add(guirlanda);
    // a placa de madeira entalhada no oitão da frente
    const placa = new THREE.Group();
    placa.position.set(0, BASE_DO_TELHADO + 0.42, D / 2 + 0.14);
    t.add(placa);
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 96;
    const c = canvas.getContext('2d');
    if (c) {
      const cor2 = new THREE.Color(P.molduraDoPlacar);
      c.fillStyle = `rgb(${cor2.r * 255},${cor2.g * 255},${cor2.b * 255})`;
      c.fillRect(0, 0, 384, 96);
      c.strokeStyle = 'rgba(60,35,18,0.6)';
      c.lineWidth = 2;
      for (let y = 12; y < 96; y += 16) {
        c.beginPath();
        c.moveTo(0, y + Math.sin(y) * 2);
        c.lineTo(384, y + Math.cos(y) * 2);
        c.stroke();
      }
      c.fillStyle = '#f6ead2';
      c.font = 'bold 54px serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('CABANA', 192, 52);
      // os dois pinheirinhos dos lados
      for (const x of [34, 350]) {
        c.fillStyle = '#4f9a62';
        c.beginPath();
        c.moveTo(x, 18);
        c.lineTo(x + 18, 72);
        c.lineTo(x - 18, 72);
        c.closePath();
        c.fill();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    malha(new THREE.BoxGeometry(1.24, 0.34, 0.05), toon(P.woodDark), placa, 0, 0, -0.03);
    const frente = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.3), toon(0xffffff, { mapa: tex }));
    frente.position.z = 0.0;
    placa.add(frente);
  }

  /** a chaminé de pedra encostada no fundo, do lado do fogão: o corpo, as pedras num lote, o chapéu e a neve */
  private montarChamine(rnd: () => number, neve: THREE.Material): void {
    const b = this.baseDaFumaca;
    const ALTO = BASE_DO_TELHADO + (W / 2) * Math.tan(INCLINACAO) + 0.45;
    const L = 0.66;
    const g = this.group;
    malha(new RoundedBoxGeometry(L, ALTO, L, 2, 0.04), toon(P.pedraDaChamineEscura), g, b.x, ALTO / 2, b.z);
    // as pedras de cada fiada, nas quatro faces
    const pedra = new RoundedBoxGeometry(1, 1, 1, 2, 0.2);
    const ms: THREE.Matrix4[] = [];
    const cs: number[] = [];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    let f = 0;
    for (let y = 0.1; y < ALTO - 0.05; y += 0.17, f++) {
      for (let face = 0; face < 4; face++) {
        const giro = (face * Math.PI) / 2;
        const fora = v(Math.sin(giro), 0, Math.cos(giro));
        const lado = v(Math.cos(giro), 0, -Math.sin(giro));
        let a = -L / 2 + (f % 2 ? 0.02 : 0.1);
        while (a < L / 2 - 0.06) {
          const larg = Math.min(L / 2 - a, 0.14 + rnd() * 0.14);
          const c = v(b.x, y, b.z).addScaledVector(fora, L / 2 + 0.005).addScaledVector(lado, a + larg / 2);
          e.set((rnd() - 0.5) * 0.1, giro + (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.1);
          m.compose(c, q.setFromEuler(e), v(larg - 0.02, 0.15 + (rnd() - 0.5) * 0.03, 0.06 + rnd() * 0.03));
          ms.push(m.clone());
          cs.push(rnd() < 0.5 ? P.pedraDaChamine : P.pedraDaChamineEscura);
          a += larg;
        }
      }
    }
    const lote = new THREE.InstancedMesh(pedra, toon(0xffffff), ms.length);
    const cor = new THREE.Color();
    ms.forEach((l, i) => {
      lote.setMatrixAt(i, l);
      lote.setColorAt(i, cor.setHex(cs[i]).offsetHSL(0, 0, (rnd() - 0.5) * 0.08));
    });
    lote.castShadow = true;
    lote.name = 'pedras-da-chamine';
    g.add(lote);
    // o chapéu: a laje, os quatro pezinhos e a tampinha com neve
    malha(new RoundedBoxGeometry(L + 0.14, 0.08, L + 0.14, 2, 0.02), toon(P.pedraDaChamine), g, b.x, ALTO + 0.04, b.z);
    const boca = malha(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 10, 1, true), toon(P.fogaoDeFerro, { doubleSide: true }), g, b.x, ALTO + 0.19, b.z);
    boca.castShadow = false;
    const capa = malha(new RoundedBoxGeometry(L + 0.06, 0.07, L + 0.06, 2, 0.03), neve, g, b.x, ALTO + 0.11, b.z);
    capa.scale.y = 0.8;
    this.baseDaFumaca.y = ALTO + 0.3;
  }

  /** o fogão de ferro barrigudo, a chaleira, o cano que entra na chaminé, a lenha e a luz quente; devolve o halo do fogo */
  private montarFogao(): THREE.Sprite {
    const g = new THREE.Group();
    g.position.set(1.55, 0, -1.45);
    this.group.add(g);
    const ferro = toon(P.fogaoDeFerro), brilho = toon(P.fogaoDeFerroBrilho);
    const perfil = [
      [0.0, 0.16], [0.2, 0.16], [0.24, 0.2], [0.27, 0.32], [0.27, 0.52], [0.24, 0.66], [0.19, 0.74], [0.21, 0.76],
      [0.21, 0.8], [0.0, 0.8],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    malha(new THREE.LatheGeometry(perfil, 20), ferro, g);
    // os quatro pés de garra
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pe = malha(new THREE.CylinderGeometry(0.03, 0.045, 0.17, 7), ferro, g, Math.cos(a) * 0.17, 0.085, Math.sin(a) * 0.17);
      pe.rotation.z = Math.cos(a) * 0.25;
      pe.rotation.x = -Math.sin(a) * 0.25;
    }
    // os anéis de reforço
    for (const y of [0.34, 0.6]) {
      const anel = malha(new THREE.TorusGeometry(0.272, 0.014, 6, 24), brilho, g, 0, y, 0);
      anel.rotation.x = Math.PI / 2;
    }
    // a portinha com a janelinha do fogo (virada para a sala, `+Z` do fogão)
    malha(new RoundedBoxGeometry(0.22, 0.2, 0.04, 2, 0.015), brilho, g, 0, 0.44, 0.26);
    const fogo = malha(new THREE.CircleGeometry(0.06, 14), toon(P.janelaDoFogao, { glow: 0.95 }), g, 0, 0.45, 0.285);
    fogo.castShadow = false;
    // a chaleira em cima
    const chaleira = [[0.0, 0.0], [0.09, 0.0], [0.11, 0.04], [0.1, 0.1], [0.05, 0.14], [0.02, 0.15], [0.0, 0.15]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    malha(new THREE.LatheGeometry(chaleira, 14), toon(P.garrafaTermica), g, 0.04, 0.81, 0.02);
    const bico = malha(new THREE.CylinderGeometry(0.012, 0.02, 0.12, 6), toon(P.garrafaTermica), g, 0.14, 0.88, 0.02);
    bico.rotation.z = -0.9;
    const alca = malha(new THREE.TorusGeometry(0.06, 0.008, 5, 12, Math.PI), toon(P.fogaoDeFerro), g, 0.04, 0.95, 0.02);
    alca.rotation.y = Math.PI / 2;
    // o cano: sobe e entra na parede do fundo, onde a chaminé está do lado de fora
    malha(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 12), ferro, g, 0, 1.3, -0.05);
    // o cotovelo: entra de baixo (em `z = −0,05`) e sai deitado para `−Z`, até a chaminé lá fora
    const cotovelo = malha(new THREE.TorusGeometry(0.12, 0.07, 8, 12, Math.PI / 2), ferro, g, 0, 1.8, -0.17);
    cotovelo.rotation.y = -Math.PI / 2;
    const reto = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.98, 12), ferro);
    reto.rotation.x = Math.PI / 2;
    reto.position.set(1.55, 1.92, -2.11);
    reto.castShadow = true;
    this.group.add(reto);
    // a base de pedra, para o assoalho não pegar fogo
    malha(new THREE.BoxGeometry(0.82, 0.03, 0.82), toon(P.pedraDaChamine), g, 0, 0.035, 0);
    // a cesta de lenha do lado
    const cesta = malha(new THREE.CylinderGeometry(0.2, 0.17, 0.26, 12, 1, true), toon(P.woodDark, { doubleSide: true }), this.group, 2.12, 0.13, -0.95);
    cesta.castShadow = true;
    for (let i = 0; i < 5; i++) {
      const lenha = malha(new THREE.CylinderGeometry(0.04, 0.045, 0.42, 7), toon(P.lenha), this.group, 2.12 + (i - 2) * 0.05, 0.28 + (i % 2) * 0.05, -0.95 + (i % 3 - 1) * 0.06);
      lenha.rotation.set(0.4 * (i % 2 ? 1 : -1), i, Math.PI / 2 - 0.3);
    }
    // a luz quente pintada no chão e o halo da janelinha
    const poca = pocaDeLuz(1.5, P.luzDeAbajur, 0.4);
    poca.position.set(1.4, 0.025, -1.1);
    this.group.add(poca);
    const halo = haloDeLampada(0.55, P.janelaDoFogao, 0.7);
    halo.position.set(0, 0.45, 0.33);
    g.add(halo);
    return halo;
  }

  /** a prateleira das pedras no fundo: os três montantes, as duas prateleiras de ripa e as oito vagas */
  private montarPrateleira(madeira: THREE.Material, escura: THREE.Material): void {
    const p = new THREE.Group();
    p.name = '';
    p.position.set(-0.75, 0, -D / 2 + 0.36);
    this.group.add(p);
    const L = 1.74, F = 0.44;
    for (const x of [-L / 2, 0, L / 2]) {
      for (const z of [-F / 2 + 0.03, F / 2 - 0.03]) malha(new THREE.BoxGeometry(0.06, 1.18, 0.06), escura, p, x, 0.59, z);
    }
    const prateleiras = [0.08, 0.66];
    for (const y of prateleiras) {
      for (let k = 0; k < 4; k++) malha(new THREE.BoxGeometry(L + 0.04, 0.03, 0.09), madeira, p, 0, y, -F / 2 + 0.07 + k * 0.1);
      // a régua da frente, com os dentes que seguram a pedra
      malha(new THREE.BoxGeometry(L + 0.075, 0.06, 0.03), escura, p, 0, y + 0.03, F / 2 - 0.01);
    }
    // o tampo de cima, com um festão de pinheiro
    malha(new THREE.BoxGeometry(L + 0.1, 0.04, F + 0.04), madeira, p, 0, 1.2, 0);
    for (let i = 0; i < 9; i++) {
      const tufo = malha(new THREE.IcosahedronGeometry(0.075, 0), toon(i % 3 ? P.arvoreDaSalaEscura : P.arvoreDaSalaClara), p, -L / 2 + 0.1 + (i * (L - 0.2)) / 8, 1.25, 0.18);
      tufo.scale.set(1.4, 0.8, 1);
    }
    for (let i = 0; i < 4; i++) malha(new THREE.SphereGeometry(0.03, 8, 6), toon(P.bolaVermelha), p, -0.6 + i * 0.4, 1.28, 0.24);
    // as oito vagas (a alça virada para a sala: o giro π leva a alça de `−Z` para `+Z`)
    for (const y of prateleiras) {
      for (let k = 0; k < 4; k++) {
        this.vagas.push({ p: v(p.position.x - 0.6 + k * 0.4, y + 0.016, p.position.z + 0.02), giro: Math.PI });
      }
    }
  }

  /** o banco com a manta, a mesinha, a lousa, a flâmula, as vassouras, o tapete e as plantinhas */
  private montarDentro(rnd: () => number, madeira: THREE.Material, escura: THREE.Material): void {
    const g = this.group;
    // o tapete no meio
    const t = tapete(1.8, 1.25, P.mantaDaCabana, 'felpudo');
    t.position.set(0.15, 0.02, 0.35);
    g.add(t);
    // o banco encostado na parede da esquerda, com a manta xadrez dobrada e caindo
    {
      const b = new THREE.Group();
      b.position.set(-W / 2 + 0.38, 0, 0.35);
      g.add(b);
      malha(new THREE.BoxGeometry(0.42, 0.06, 1.6), madeira, b, 0, 0.44, 0);
      for (const z of [-0.68, 0.68]) for (const x of [-0.15, 0.15]) malha(new THREE.BoxGeometry(0.06, 0.42, 0.06), escura, b, x, 0.21, z);
      const manta = toon(0xffffff, { mapa: toalhaXadrez(0.3, P.mantaDaCabana) });
      malha(new RoundedBoxGeometry(0.44, 0.06, 0.8, 2, 0.025), manta, b, 0.01, 0.5, 0.25);
      const caindo = malha(new RoundedBoxGeometry(0.03, 0.34, 0.8, 2, 0.012), manta, b, 0.23, 0.33, 0.25);
      caindo.rotation.z = -0.08;
      // a almofada
      const almofada = malha(new RoundedBoxGeometry(0.34, 0.12, 0.34, 3, 0.05), toon(P.canecaDaCabana), b, -0.02, 0.56, -0.5);
      almofada.rotation.set(0.25, 0, 0.2);
    }
    // a mesinha de caixote com a garrafa térmica, as canecas e a lanterna
    {
      const m = new THREE.Group();
      m.position.set(-W / 2 + 0.55, 0, D / 2 - 0.5);
      g.add(m);
      malha(new THREE.BoxGeometry(0.46, 0.44, 0.46), madeira, m, 0, 0.22, 0);
      for (const y of [0.1, 0.22, 0.34]) malha(new THREE.BoxGeometry(0.47, 0.018, 0.47), escura, m, 0, y, 0);
      malha(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 10), toon(P.garrafaTermica), m, -0.1, 0.56, -0.05);
      malha(new THREE.CylinderGeometry(0.03, 0.04, 0.04, 10), toon(P.parafusoDaAlca), m, -0.1, 0.7, -0.05);
      for (const [x, z] of [[0.09, 0.08], [0.12, -0.1]] as const) {
        malha(new THREE.CylinderGeometry(0.038, 0.034, 0.09, 10), toon(P.canecaDaCabana), m, x, 0.49, z);
        const asa = malha(new THREE.TorusGeometry(0.025, 0.007, 5, 10), toon(P.canecaDaCabana), m, x + 0.045, 0.49, z);
        asa.rotation.y = Math.PI / 2;
      }
      // a lanterna acesa
      malha(new THREE.CylinderGeometry(0.05, 0.06, 0.03, 8), toon(P.fogaoDeFerro), m, 0.0, 0.455, 0.15);
      malha(new THREE.CylinderGeometry(0.04, 0.04, 0.09, 8), toon(P.luzDeAbajur, { glow: 0.85 }), m, 0.0, 0.515, 0.15);
      malha(new THREE.ConeGeometry(0.06, 0.05, 8), toon(P.fogaoDeFerro), m, 0.0, 0.585, 0.15);
      const halo = haloDeLampada(0.42, P.luzDeAbajur, 0.5);
      halo.position.set(0, 0.52, 0.15);
      m.add(halo);
    }
    // A LOUSA DO ENSAIO na parede da direita (por dentro olha para `−X`), e a flâmula dos Dogões em cima
    {
      const l = new THREE.Group();
      l.position.set(W / 2 - 0.13, 0, 0.2);
      l.rotation.y = -Math.PI / 2;
      g.add(l);
      malha(new THREE.BoxGeometry(1.22, 0.86, 0.04), madeira, l, 0, 1.55, 0);
      const quadro = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.77), toon(0xffffff, { mapa: desenhoDaLousa() }));
      quadro.position.set(0, 1.55, 0.022);
      l.add(quadro);
      malha(new THREE.BoxGeometry(1.1, 0.03, 0.07), madeira, l, 0, 1.11, 0.04);
      malha(new THREE.CylinderGeometry(0.01, 0.01, 0.07, 6), toon(P.giz), l, 0.3, 1.14, 0.05).rotation.z = Math.PI / 2;
      // a flâmula: o triângulo com o desenho em canvas
      const tri = new THREE.Shape();
      tri.moveTo(0, 0.13);
      tri.lineTo(0.62, 0);
      tri.lineTo(0, -0.13);
      tri.closePath();
      const geo = new THREE.ShapeGeometry(tri);
      const uv = geo.getAttribute('uv');
      const pos = geo.getAttribute('position');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 0.62, (pos.getY(i) + 0.13) / 0.26);
      const flamula = new THREE.Mesh(geo, toon(0xffffff, { mapa: desenhoDaFlamula(), doubleSide: true }));
      flamula.position.set(-0.3, 2.16, 0.025);
      flamula.rotation.z = -0.08;
      l.add(flamula);
    }
    // as vassouras encostadas na parede da direita, entre a lousa e o fogão
    for (const [z, time, giro] of [[-0.55, 'dupla', 0.15], [-0.3, 'cabana', -0.1], [-0.82, 'cabana', 0.05]] as const) {
      const vassoura = vassouraDeCurling(time, 1.22, 0.24);
      vassoura.position.set(W / 2 - 0.4, 0.02, z);
      // a cabeça no chão, o cabo deitado na parede (o cabo sobe para `−Z` da vassoura: o `−Z` dela olha para a parede)
      vassoura.rotation.y = -Math.PI / 2 + giro;
      g.add(vassoura);
    }
    // a prateleirinha do canto com a jiboia caindo
    {
      malha(new THREE.BoxGeometry(0.5, 0.04, 0.3), madeira, g, -W / 2 + 0.38, 1.72, -D / 2 + 0.28);
      for (const x of [-W / 2 + 0.2, -W / 2 + 0.56]) malha(new THREE.BoxGeometry(0.03, 0.14, 0.22), madeira, g, x, 1.64, -D / 2 + 0.26);
      const jiboia = jiboiaEmVaso(0.55);
      jiboia.position.set(-W / 2 + 0.38, 1.74, -D / 2 + 0.28);
      g.add(jiboia);
    }
    // os buxinhos na janela do fundo (por dentro)
    for (let i = 0; i < 3; i++) {
      const b = buxinhoNoVaso(0.075, i + 2);
      b.position.set(-(0.35 + i * 0.4), 1.35, -D / 2 + 0.1);
      g.add(b);
    }
    // os bicos-de-papagaio: um entre a prateleira e o fogão, outro na ponta do banco
    for (const [x, z, s] of [[0.48, -D / 2 + 0.35, 4], [-W / 2 + 0.4, -0.75, 7]] as const) {
      const b = bicoDePapagaioNoVaso(s);
      b.position.set(x, 0.02, z);
      g.add(b);
    }
    // o pinheirinho no balde de madeira, com os presentinhos no pé (o canto da frente, à direita da porta)
    {
      const p = new THREE.Group();
      p.position.set(W / 2 - 0.5, 0.02, D / 2 - 0.55);
      g.add(p);
      const balde = [[0.0, 0.0], [0.19, 0.0], [0.22, 0.3], [0.0, 0.3]].map(([r, y]) => new THREE.Vector2(r, y));
      malha(new THREE.LatheGeometry(balde, 14), madeira, p);
      for (const y of [0.07, 0.24]) {
        const aro = malha(new THREE.TorusGeometry(0.2 + y * 0.1, 0.012, 5, 18), toon(P.fogaoDeFerroBrilho), p, 0, y, 0);
        aro.rotation.x = Math.PI / 2;
      }
      const pinho = pinheirinho(1.05, false);
      pinho.position.y = 0.28;
      p.add(pinho);
      // as bolinhas e os presentinhos (de Natal: o resto do ano, o pinheirinho fica só de planta)
      const enfeites = new THREE.Group();
      enfeites.name = 'enfeites-do-pinheirinho';
      p.add(enfeites);
      for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2, h = 0.45 + rnd() * 0.55;
        const r = (1 - (h - 0.4) / 0.95) * 0.3 + 0.03;
        malha(new THREE.SphereGeometry(0.03, 8, 6), toon(i % 3 === 0 ? P.festaoDourado : P.bolaVermelha), enfeites, Math.cos(a) * r, h, Math.sin(a) * r);
      }
      for (const [x, z, lado, cor] of [[-0.3, 0.15, 0.14, P.bolaVermelha], [0.2, 0.28, 0.11, P.caixilhoDaCabana]] as const) {
        const pr = presentinhoMini(lado, cor);
        pr.position.set(x, 0, z);
        pr.rotation.y = x * 3;
        enfeites.add(pr);
      }
    }
    // o regador da Josefina no pé do bico-de-papagaio
    const r = regador();
    r.position.set(0.25, 0.02, -D / 2 + 0.75);
    r.rotation.y = -0.6;
    r.scale.setScalar(0.85);
    g.add(r);
  }

  /** do lado de fora: a pilha de lenha debaixo da janela, o barril com o pinheirinho e os montes de neve */
  private montarFora(rnd: () => number, casca: THREE.Material, corte: THREE.Material, neve: THREE.Material, madeira: THREE.Material): void {
    const g = this.group;
    // a pilha de lenha: três fileiras, as pontas para fora, e a neve em cima
    const pilha = new THREE.Group();
    pilha.position.set(-1.75, 0, D / 2 + 0.42);
    g.add(pilha);
    for (let f = 0; f < 3; f++) {
      const n = 6 - f;
      for (let i = 0; i < n; i++) {
        const x = -0.55 + f * 0.1 + i * 0.21 + (rnd() - 0.5) * 0.02;
        const y = 0.08 + f * 0.15;
        const geo = new THREE.CylinderGeometry(0.08, 0.08, 0.5, 9, 1, true);
        geo.rotateX(Math.PI / 2);
        malha(geo, casca, pilha, x, y, 0);
        const disco = new THREE.CircleGeometry(0.079, 9);
        malha(disco, corte, pilha, x, y, 0.25);
      }
    }
    const capa = malha(new RoundedBoxGeometry(1.05, 0.12, 0.52, 3, 0.05), neve, pilha, -0.02, 0.55, 0);
    capa.scale.y = 0.75;
    // os dois toquinhos de apoio
    for (const x of [-0.62, 0.62]) malha(new THREE.BoxGeometry(0.06, 0.6, 0.06), madeira, pilha, x, 0.3, 0.27);

    // o meio barril com o pinheirinho nevado, ao lado da porta
    const barril = new THREE.Group();
    barril.position.set(-0.38, 0, D / 2 + 0.48);
    g.add(barril);
    const perfil = [[0.0, 0.0], [0.24, 0.0], [0.28, 0.18], [0.26, 0.36], [0.0, 0.36]].map(([r, y]) => new THREE.Vector2(r, y));
    malha(new THREE.LatheGeometry(perfil, 16), madeira, barril);
    for (const y of [0.06, 0.3]) {
      const aro = malha(new THREE.TorusGeometry(y < 0.1 ? 0.25 : 0.27, 0.014, 5, 20), toon(P.fogaoDeFerroBrilho), barril, 0, y, 0);
      aro.rotation.x = Math.PI / 2;
    }
    const pinho = pinheirinho(0.95, this.inverno);
    pinho.position.y = 0.34;
    barril.add(pinho);

    // os montes de neve encostados nas paredes (onde o vento junta), longe da porta
    for (const [x, z, sx, sz] of [
      [-W / 2 - 0.35, -1.2, 0.5, 1.1], [-W / 2 - 0.3, 1.4, 0.4, 0.7], [W / 2 + 0.3, 0.9, 0.45, 1.2],
      [-2.2, -D / 2 - 0.35, 0.9, 0.42], [W / 2 + 0.35, D / 2 + 0.2, 0.45, 0.4],
    ] as const) {
      const monte = malha(new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), neve, g, x, 0, z);
      monte.scale.set(sx, 0.28 + rnd() * 0.12, sz);
    }
  }

  /** de dentro: o telhado e a metade de cima das paredes do lado da câmera somem */
  porDentro(sim: boolean): void {
    this.teto.visible = !sim;
    this.paredesQueSaem.visible = !sim;
  }

  /** um ponto local (`x`, `z`) está dentro das paredes? */
  dentro(x: number, z: number, folga = 0): boolean {
    return Math.abs(x) < W / 2 - 0.1 + folga && Math.abs(z) < D / 2 - 0.1 + folga;
  }

  update(dt: number): void {
    this.tempo += dt;
    const t = this.tempo;
    this.pisca.update(dt);
    // o fogo: a janelinha respira
    const f = 0.55 + 0.08 * Math.sin(t * 9.3) + 0.05 * Math.sin(t * 23.1 + 1) + 0.04 * Math.sin(t * 4.1);
    this.haloDoFogo.scale.set(f, f, 1);
    // a fumaça: bolotas que sobem, crescem, vão com o vento e somem
    const n = this.fumaca.count;
    for (let i = 0; i < n; i++) {
      const vida = ((t * 0.22 + i / n) % 1);
      const r = 0.1 + vida * 0.45;
      this.p.set(
        this.baseDaFumaca.x + vida * 1.1 + Math.sin(t * 0.8 + i) * 0.1,
        this.baseDaFumaca.y + vida * 2.6,
        this.baseDaFumaca.z + vida * 0.6 + Math.cos(t * 0.7 + i * 2) * 0.1,
      );
      const some = vida < 0.12 ? vida / 0.12 : 1 - Math.max(0, (vida - 0.6) / 0.4);
      this.s.setScalar(Math.max(0.001, r * some));
      this.m.compose(this.p, this.q, this.s);
      this.fumaca.setMatrixAt(i, this.m);
    }
    this.fumaca.instanceMatrix.needsUpdate = true;
  }
}
