import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { brilhoEmLote, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { acabar, uvDeParede } from '../acabamento';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { geoCortina, guarnicaoEmArco, hex, pufeCapitone, serifa, texturaDePlaca } from '../moveisDaBoutique';
import { roupaSolta } from '../roupasNaArara';
import { veioDeMadeira } from '../texturasDeCasa';
import { novaTextura, sorteio } from '../texturasDeChao';
import { guirlandaDaPorta } from './enfeitesDaSala';
import { pinheirinho } from './decoracoesDeNatal';

/*
 * O PROVADOR DE NATAL do Villa-Lobos (pedido do Renan, 2026-12-17: "um provador em algum lugar mais prático no
 * Villa-Lobos durante o evento de Natal para podermos trocar de fantasias mais facilmente no meio do parque ... deixe
 * o modelo do provador bem bonito e detalhado"). A cena o põe na beira do portão (`eventos/natal/provadorNoParque.ts`).
 *
 * Um CHALEZINHO de madeira, de 2 × 1,6 m, aberto na frente:
 *
 * - o TABLADO de tábuas com veio, que avança numa varandinha, e o degrau com o capacho;
 * - as paredes de TÁBUA PINTADA de vermelho de trenó (canvas, `tabuado`), forradas de creme por dentro, com os
 *   cunhais, o rodapé e a faixa da cornija em creme;
 * - a FACHADA é uma forma só com o arco recortado até o chão (a parede de dentro do arco sai de graça), a guarnição
 *   do arco, a PLACA "Provador" de letra serifada e a GUIRLANDA no frontão;
 * - as duas CORTINAS de veludo franzidas, abertas e amarradas com a borla dourada, no varão de latão;
 * - o TELHADO de duas águas com a cumeeira para a frente, de escamas verdes (canvas), com o manto de neve, o rolo da
 *   cumeeira, os pingentes de gelo e o LAMBREQUIM recortado no frontão;
 * - o PISCA-PISCA no lambrequim e nos beirais (as lâmpadas e os halos em lote, piscando no `update`);
 * - dentro: o espelho oval de moldura dourada, o tapetinho redondo, o pufe de veludo e o cabide com uma capa;
 * - fora: os dois lampiões nos cunhais da frente (com o halo e a poça de luz), o pinheirinho enfeitado num barril, a
 *   pilha de presentes e os montinhos de neve.
 *
 * Nasce olhando para `+Z`, com a base em `y = 0` e o meio do chão em `x = z = 0`. As medidas que a cena usa
 * (o colisor e o ponto do prompt) moram em `PROVADOR_DE_NATAL`.
 */

const W = 2.0;
const D = 1.6;
const PISO = 0.14;
const BEIRA = 2.55;
const ESP = 0.07;
const INCL = 0.6;
const BEIRAL = 0.24;
const BEIRAL_FRENTE = 0.2;
const VAO = 1.24;
const MOLA = 1.78;
const RY = 0.26;
const TG = Math.tan(INCL);
const CUME = BEIRA + (W / 2) * TG;
/** onde a varandinha do tablado acaba na frente (e o degrau começa) */
const FRENTE_DO_TABLADO = D / 2 + 0.2;

export const PROVADOR_DE_NATAL = {
  /** a meia largura e a meia fundura do colisor (o tablado inteiro, com os lampiões e os enfeites dos lados) */
  meiaLargura: W / 2 + 0.38,
  meiaFundura: 0.98,
  /** o colisor vai um tico para a frente do meio */
  meioDoColisor: 0.06,
  /** onde quem vai se trocar para: na frente do degrau */
  frente: FRENTE_DO_TABLADO + 0.95,
  altura: CUME + 0.25,
} as const;

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

function malha(pai: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  pai.add(m);
  return m;
}

// ================================================================ as texturas

/** as TÁBUAS PINTADAS (macho e fêmea em pé): quase branco, o material vermelho multiplica; azulejo de 0,9 m */
function tabuado(): THREE.CanvasTexture {
  return novaTextura('provador-tabuado', 0.9, (ctx, s) => {
    const rnd = sorteio(731);
    ctx.fillStyle = 'rgb(246,244,242)';
    ctx.fillRect(0, 0, s, s);
    const tabuas = 6;
    const l = s / tabuas;
    for (let t = 0; t < tabuas; t++) {
      // cada tábua de um tom (a tinta pegou diferente em cada uma)
      const tom = 236 + Math.floor(rnd() * 14);
      ctx.fillStyle = `rgb(${tom},${tom - 2},${tom - 3})`;
      ctx.fillRect(t * l + 3, 0, l - 6, s);
      // o veio que aparece por baixo da tinta, bem fraco
      for (let k = 0; k < 5; k++) {
        ctx.strokeStyle = `rgba(150,120,110,${0.06 + rnd() * 0.06})`;
        ctx.lineWidth = 1 + rnd() * 1.5;
        const x = t * l + 6 + rnd() * (l - 12);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + (rnd() - 0.5) * 6, s * 0.33, x + (rnd() - 0.5) * 6, s * 0.66, x + (rnd() - 0.5) * 4, s);
        ctx.stroke();
      }
      // a junta: o sulco escuro e o brilho da quina do lado
      ctx.fillStyle = 'rgba(95,60,55,0.55)';
      ctx.fillRect(t * l, 0, 3, s);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(t * l + 3, 0, 2, s);
    }
  });
}

/** as ESCAMAS do telhado: fileiras de telhinhas redondas, a ponta para baixo (o lado de `v` pequeno) */
function escamas(): THREE.CanvasTexture {
  return novaTextura('provador-escamas', 1, (ctx, s) => {
    const rnd = sorteio(212);
    ctx.fillStyle = 'rgb(205,214,208)';
    ctx.fillRect(0, 0, s, s);
    const col = 6;
    const fil = 7;
    const lw = s / col;
    const lh = s / fil;
    for (let f = fil; f >= -1; f--) {
      const desloca = (f % 2) * lw / 2;
      for (let c = -1; c <= col; c++) {
        const x = c * lw + desloca + lw / 2;
        const y = f * lh;
        const tom = 226 + Math.floor(rnd() * 26);
        ctx.fillStyle = `rgb(${tom},${tom + 3},${tom})`;
        ctx.strokeStyle = 'rgba(40,60,45,0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - lw / 2, y);
        ctx.lineTo(x - lw / 2, y + lh * 0.55);
        ctx.arc(x, y + lh * 0.55, lw / 2, Math.PI, 0, true);
        ctx.lineTo(x + lw / 2, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // o brilho de cima da telhinha
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x - lw * 0.32, y + lh * 0.12, lw * 0.64, lh * 0.12);
      }
    }
  }, 256);
}

/** a PLACA "Provador": verde-pinheiro, o filete dourado, a letra creme e dois raminhos de azevinho */
function placaDoProvador(): THREE.CanvasTexture {
  return texturaDePlaca('provador-placa', 512, 150, (ctx, w, h) => {
    ctx.fillStyle = hex(P.provadorPlaca);
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = hex(P.boutiqueOuro);
    ctx.lineWidth = 7;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.fillStyle = hex(P.provadorCreme);
    ctx.font = serifa(h * 0.46, true);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Provador', w / 2, h * 0.54);
    // o azevinho dos dois lados: duas folhas e três frutinhas
    for (const lado of [-1, 1]) {
      const cx = w / 2 + lado * w * 0.39;
      const cy = h / 2;
      ctx.fillStyle = hex(P.parisAzevinhoFolha);
      for (const a of [-0.5, 0.5]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a + (lado < 0 ? Math.PI : 0));
        ctx.beginPath();
        ctx.ellipse(18, 0, 20, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = hex(P.parisAzevinhoFruto);
      for (const [dx, dy] of [[0, -5], [-6, 5], [6, 5]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

// ================================================================ as peças

/** o LAMBREQUIM: a tábua recortada em meias-luas que pende do beiral do frontão (o comprimento ao longo do `x`) */
function geoLambrequim(comprimento: number): THREE.BufferGeometry {
  const ALTO = 0.07;
  const R = 0.045;
  const s = new THREE.Shape();
  s.moveTo(-comprimento / 2, 0);
  s.lineTo(comprimento / 2, 0);
  s.lineTo(comprimento / 2, -ALTO);
  const n = Math.max(2, Math.round(comprimento / (R * 2.2)));
  const passo = comprimento / n;
  for (let i = 0; i < n; i++) {
    const x1 = comprimento / 2 - i * passo;
    const meio = x1 - passo / 2;
    s.absellipse(meio, -ALTO, passo / 2, R, 0, Math.PI, true, 0);
  }
  s.lineTo(-comprimento / 2, 0);
  s.closePath();
  // o furinho em cada meia-lua
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false, curveSegments: 6 });
  geo.translate(0, 0, -0.0125);
  return geo;
}

/** a parede de tábua (frente e fundo são pentágonos; a frente com o arco recortado até o chão) */
function geoEmpena(comArco: boolean): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, PISO);
  if (comArco) {
    s.lineTo(-VAO / 2, PISO);
    s.lineTo(-VAO / 2, PISO + MOLA);
    s.absellipse(0, PISO + MOLA, VAO / 2, RY, Math.PI, 0, true, 0);
    s.lineTo(VAO / 2, PISO);
  }
  s.lineTo(W / 2, PISO);
  s.lineTo(W / 2, BEIRA);
  s.lineTo(0, CUME);
  s.lineTo(-W / 2, BEIRA);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: ESP, bevelEnabled: false, curveSegments: 18 });
  return geo;
}

/** um LAMPIÃO de ferro com o vidro aceso (a origem é o gancho do braço, na parede) */
function lampiao(): THREE.Group {
  const g = new THREE.Group();
  const ferro = toon(P.provadorTelhadoEscuro);
  const latao = toon(P.boutiqueOuro);
  // o braço que sai do cunhal, com a voltinha
  const braco = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(0, 0, 0), v(0, 0.02, 0.1), v(0, 0.06, 0.18), v(0, 0.0, 0.2)]), 12, 0.012, 6);
  malha(g, braco, ferro);
  const corpo = new THREE.Group();
  corpo.position.set(0, -0.05, 0.2);
  g.add(corpo);
  // o chapeuzinho, as quatro varetas, o vidro aceso e a bandeja
  const chapeu = new THREE.ConeGeometry(0.075, 0.07, 4);
  chapeu.rotateY(Math.PI / 4);
  malha(corpo, chapeu, ferro, 0, -0.02, 0);
  malha(corpo, new THREE.SphereGeometry(0.018, 8, 6), latao, 0, 0.025, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    malha(corpo, new THREE.BoxGeometry(0.012, 0.15, 0.012), ferro, sx * 0.045, -0.13, sz * 0.045);
  }
  malha(corpo, new THREE.BoxGeometry(0.08, 0.135, 0.08), toon(P.luzDoPiscaMel, { glow: 0.9 }), 0, -0.13, 0);
  malha(corpo, new THREE.CylinderGeometry(0.06, 0.05, 0.025, 4).rotateY(Math.PI / 4), ferro, 0, -0.215, 0);
  const halo = haloDeLampada(0.55, P.luzDoPiscaMel, 0.55);
  halo.position.set(0, -0.13, 0);
  corpo.add(halo);
  return g;
}

/** um PRESENTE de papel liso com a fita em cruz e o laço (a origem é o pé da caixa) */
function presente(l: number, a: number, p: number, papel: number, fita: number): THREE.Group {
  const g = new THREE.Group();
  malha(g, new RoundedBoxGeometry(l, a, p, 2, 0.012), toon(papel), 0, a / 2, 0);
  const tFita = toon(fita);
  malha(g, new THREE.BoxGeometry(l + 0.006, a + 0.006, 0.035), tFita, 0, a / 2, 0);
  // a fita de lá cruza a de cá um tico mais alta (as duas com o mesmo fundo e o mesmo topo brigariam no quadradinho do cruzamento)
  malha(g, new THREE.BoxGeometry(0.035, a + 0.02, p + 0.006), tFita, 0, a / 2 + 0.004, 0);
  for (const lado of [-1, 1]) {
    const laco = malha(g, new THREE.TorusGeometry(0.035, 0.012, 6, 12), tFita, lado * 0.03, a + 0.025, 0);
    laco.rotation.set(0, Math.PI / 2, lado * 0.5);
    laco.scale.set(1, 1, 0.6);
  }
  malha(g, new THREE.SphereGeometry(0.018, 8, 6), tFita, 0, a + 0.012, 0);
  return g;
}

/** um MONTINHO de neve amassada pela posição (a origem é o meio do pé dele) */
function montinho(rx: number, alto: number, rz: number, semente: number, neve: THREE.Material): THREE.Mesh {
  const geo = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = 1 + 0.08 * Math.sin(x * 7 + semente) * Math.cos(z * 6 - semente) + 0.05 * Math.sin((x + z) * 13 + semente * 2);
    pos.setXYZ(i, x * rx * n, y * alto * n, z * rz * n);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, neve);
  m.position.y = -0.02;
  return m;
}

// ================================================================ o provador

/** as lâmpadas do pisca: o lugar de cada uma e a cor */
interface Lampada { p: THREE.Vector3; cor: number }

export class ProvadorDeNatal {
  readonly group = new THREE.Group();
  private readonly halos: THREE.InstancedMesh;
  private readonly cores: THREE.Color[] = [];
  private readonly fases: number[] = [];
  private tempo = 0;
  private espera = 0;

  constructor() {
    const g = this.group;
    g.userData.peca = 'provador-de-natal';
    const rnd = sorteio(1717);
    const vermelho = toon(P.provadorVermelho, { mapa: tabuado() });
    const forro = toon(P.provadorForro);
    const creme = toon(P.provadorCreme);
    const latao = toon(P.boutiqueOuro);
    const neve = toon(P.neveEmCima);

    // ------------------------------------------------- o tablado e o degrau
    const tablado = new THREE.Group();
    g.add(tablado);
    malha(tablado, new THREE.BoxGeometry(W + 0.16, 0.08, D + 0.3), toon(P.woodDark), 0, 0.04, (FRENTE_DO_TABLADO - (D / 2 + 0.1)) / 2);
    const tabuas = 7;
    const fundoZ = -D / 2 - 0.1;
    const passo = (FRENTE_DO_TABLADO - fundoZ) / tabuas;
    for (let i = 0; i < tabuas; i++) {
      const z = fundoZ + passo * (i + 0.5);
      const comp = W + 0.3 + (rnd() - 0.5) * 0.05;
      malha(tablado, new RoundedBoxGeometry(comp, 0.06, passo - 0.018, 2, 0.012), toon(i % 3 === 1 ? P.woodDark : P.wood), (rnd() - 0.5) * 0.03, PISO - 0.03, z);
    }
    // os dois pés de tora que aparecem na quina do tablado
    for (const sx of [-1, 1]) {
      malha(tablado, new THREE.CylinderGeometry(0.05, 0.055, 0.09, 10), toon(P.woodDark), sx * (W / 2 + 0.05), 0.045, FRENTE_DO_TABLADO - 0.06);
    }
    // o degrau e o capacho vermelho com a barra creme
    malha(tablado, new RoundedBoxGeometry(1.15, 0.075, 0.34, 2, 0.014), toon(P.wood), 0, 0.0375, FRENTE_DO_TABLADO + 0.17);
    // as três camadas com 4 mm de degrau entre os topos (2 mm ainda brigam de longe)
    malha(tablado, new RoundedBoxGeometry(0.78, 0.014, 0.34, 2, 0.006), toon(P.provadorVermelhoEscuro), 0, PISO + 0.007, FRENTE_DO_TABLADO - 0.2);
    malha(tablado, new RoundedBoxGeometry(0.7, 0.018, 0.26, 2, 0.006), toon(P.provadorCreme), 0, PISO + 0.009, FRENTE_DO_TABLADO - 0.2);
    malha(tablado, new RoundedBoxGeometry(0.62, 0.022, 0.2, 2, 0.006), toon(P.provadorVermelho), 0, PISO + 0.011, FRENTE_DO_TABLADO - 0.2);
    acabar(tablado, [[P.wood, veioDeMadeira()], [P.woodDark, veioDeMadeira()]]);

    // ------------------------------------------------- as paredes
    const alto = BEIRA - PISO;
    const lado = (x: number): void => {
      const geo = uvDeParede(new THREE.BoxGeometry(ESP, alto, D - 0.02), x, PISO + alto / 2, 0);
      malha(g, geo, vermelho, x, PISO + alto / 2, 0);
      // o forro creme de dentro
      malha(g, new THREE.BoxGeometry(0.012, alto - 0.02, D - 2 * ESP - 0.02), forro, x - Math.sign(x) * (ESP / 2 + 0.006), PISO + alto / 2, 0);
    };
    lado(-W / 2 + ESP / 2);
    lado(W / 2 - ESP / 2);
    const frente = uvDeParede(geoEmpena(true), 0, 0, D / 2 - ESP);
    malha(g, frente, vermelho, 0, 0, D / 2 - ESP);
    const fundo = uvDeParede(geoEmpena(false), 0, 0, -D / 2);
    malha(g, fundo, vermelho, 0, 0, -D / 2);
    // o forro do fundo (até a beira; o frontão de dentro fica de tábua)
    malha(g, new THREE.BoxGeometry(W - 2 * ESP - 0.02, alto - 0.02, 0.012), forro, 0, PISO + alto / 2, -D / 2 + ESP + 0.006);
    // o teto de dentro: o forro creme deitado na altura da beira (de cima, a câmera vê o telhado)
    malha(g, new THREE.BoxGeometry(W - 2 * ESP - 0.02, 0.02, D - 2 * ESP - 0.02), forro, 0, BEIRA - 0.02, 0);

    // ------------------------------------------------- as guarnições creme
    // os cunhais: mais grossos que a parede, saindo dos dois lados
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x = sx * (W / 2 - 0.02);
        const z = sz * (D / 2 - 0.02);
        malha(g, new RoundedBoxGeometry(0.13, alto + 0.04, 0.13, 2, 0.018), creme, x, PISO + (alto + 0.04) / 2, z);
        // o capitel
        malha(g, new RoundedBoxGeometry(0.17, 0.05, 0.17, 2, 0.015), creme, x, BEIRA + 0.02, z);
      }
    }
    // o rodapé dos lados e do fundo, e o da frente nos dois pés do arco
    for (const sx of [-1, 1]) {
      malha(g, new THREE.BoxGeometry(0.03, 0.13, D - 0.13), creme, sx * (W / 2 + 0.012), PISO + 0.065, 0);
      // do lado de fora da guarnição do arco (que vai até VAO/2 + 0,08) até o cunhal
      const x0 = VAO / 2 + 0.09, x1 = W / 2 - 0.065;
      malha(g, new THREE.BoxGeometry(x1 - x0, 0.13, 0.03), creme, sx * (x0 + x1) / 2, PISO + 0.065, D / 2 + 0.012);
    }
    malha(g, new THREE.BoxGeometry(W - 0.13, 0.13, 0.03), creme, 0, PISO + 0.065, -D / 2 - 0.012);
    // a faixa da cornija na beira: dos lados, e cruzando a frente e o fundo (a base do frontão)
    for (const sx of [-1, 1]) malha(g, new RoundedBoxGeometry(0.06, 0.09, D - 0.13, 2, 0.015), creme, sx * (W / 2 + 0.02), BEIRA - 0.05, 0);
    for (const sz of [-1, 1]) malha(g, new RoundedBoxGeometry(W - 0.13, 0.09, 0.06, 2, 0.015), creme, 0, BEIRA - 0.05, sz * (D / 2 + 0.02));
    // a guarnição do arco, por fora
    const guarnicao = new THREE.ExtrudeGeometry(guarnicaoEmArco(0, PISO, PISO + MOLA, VAO / 2, RY, 0.08), { depth: 0.03, bevelEnabled: false, curveSegments: 18 });
    malha(g, guarnicao, creme, 0, 0, D / 2 - 0.004);
    // a pedra-chave do arco: um coração dourado
    const coracao = new THREE.Shape();
    coracao.moveTo(0, -0.05);
    coracao.bezierCurveTo(-0.07, 0.0, -0.05, 0.06, 0, 0.03);
    coracao.bezierCurveTo(0.05, 0.06, 0.07, 0.0, 0, -0.05);
    const geoCoracao = new THREE.ExtrudeGeometry(coracao, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10 });
    malha(g, geoCoracao, latao, 0, PISO + MOLA + RY + 0.045, D / 2 + 0.03);

    // ------------------------------------------------- a placa (no frontão) e a guirlanda (na parede do lado)
    // a placa mora no triângulo do frontão, acima da faixa da cornija: a 2,8 m ele ainda tem 0,96 de largura
    const placa = new THREE.Group();
    placa.position.set(0, BEIRA + 0.15, D / 2 + 0.004);
    g.add(placa);
    malha(placa, new RoundedBoxGeometry(0.72, 0.21, 0.04, 2, 0.012), toon(P.boutiqueOuroEscuro), 0, 0, 0.02);
    malha(placa, new THREE.PlaneGeometry(0.68, 0.18), toon(0xffffff, { mapa: placaDoProvador() }), 0, 0, 0.0415);
    // a guirlanda na parede do `−X` (a que a câmera de sempre vê, com o provador de frente para o largo)
    const guirlanda = guirlandaDaPorta();
    guirlanda.position.set(-W / 2 - 0.03, 2.12, 0);
    guirlanda.rotation.y = -Math.PI / 2;
    guirlanda.scale.setScalar(0.95);
    g.add(guirlanda);
    // o lacinho de veludo em cima do prego
    for (const sz of [-1, 1]) {
      const asa = malha(g, new THREE.TorusGeometry(0.045, 0.015, 6, 14), toon(P.provadorVeludo), -W / 2 - 0.05, 2.13, sz * 0.045);
      asa.rotation.y = Math.PI / 2;
      asa.scale.set(1, 0.6, 0.6);
    }

    // ------------------------------------------------- as cortinas de veludo
    const veludo = toon(P.provadorVeludo, { doubleSide: true });
    const zCortina = D / 2 - ESP - 0.05;
    const largDaCortina = VAO + 0.14;
    const altDaCortina = MOLA + RY * 0.5 - 0.04;
    for (const sx of [-1, 1]) {
      const c = malha(g, geoCortina(largDaCortina, altDaCortina, true), veludo, 0, PISO + 0.02, zCortina);
      c.scale.x = sx < 0 ? 1 : -1;
      // a abraçadeira: o cordão dourado na cintura da cortina e a borla pendurada
      const yCintura = PISO + 0.02 + altDaCortina * 0.42;
      const xCintura = sx * (largDaCortina / 2 - largDaCortina * 0.07);
      const cordao = malha(g, new THREE.TorusGeometry(0.075, 0.012, 6, 16), latao, xCintura, yCintura, zCortina);
      cordao.rotation.x = Math.PI / 2;
      cordao.scale.set(1, 0.55, 1);
      malha(g, new THREE.SphereGeometry(0.025, 8, 6), latao, xCintura - sx * 0.02, yCintura - 0.03, zCortina + 0.06);
      malha(g, new THREE.ConeGeometry(0.03, 0.12, 8), latao, xCintura - sx * 0.02, yCintura - 0.1, zCortina + 0.06);
    }
    // o varão, escondido atrás da fachada, com as ponteiras para fora do arco
    const varao = new THREE.CylinderGeometry(0.014, 0.014, VAO + 0.3, 8);
    varao.rotateZ(Math.PI / 2);
    malha(g, varao, latao, 0, PISO + MOLA + RY * 0.5, zCortina + 0.01);

    // ------------------------------------------------- dentro
    const zFundo = -D / 2 + ESP + 0.012;
    // o espelho oval com a moldura dourada e o lacinho em cima
    const vidro = new THREE.CircleGeometry(1, 36);
    const espelho = malha(g, vidro, toon(P.lojaEspelhoVidro, { glow: 0.15 }), 0, 1.36, zFundo + 0.012);
    espelho.scale.set(0.3, 0.52, 1);
    const moldura = malha(g, new THREE.TorusGeometry(1, 0.06, 8, 40), latao, 0, 1.36, zFundo + 0.012);
    moldura.scale.set(0.32, 0.54, 0.5);
    for (const sx of [-1, 1]) {
      const asa = malha(g, new THREE.TorusGeometry(0.05, 0.016, 6, 14), toon(P.provadorVeludo), sx * 0.05, 1.93, zFundo + 0.03);
      asa.scale.set(1, 0.6, 0.6);
    }
    malha(g, new THREE.SphereGeometry(0.022, 8, 6), toon(P.provadorVeludo), 0, 1.93, zFundo + 0.035);
    // o tapetinho redondo: vermelho com a barra creme, dois discos
    malha(g, new THREE.CylinderGeometry(0.52, 0.52, 0.012, 32), toon(P.provadorCreme), 0, PISO + 0.006, -0.08);
    malha(g, new THREE.CylinderGeometry(0.45, 0.45, 0.016, 32), toon(P.provadorVermelhoEscuro), 0, PISO + 0.008, -0.08);
    // o pufe de veludo no canto do fundo, e o cabide com uma capa no gancho da parede do lado
    const pufe = pufeCapitone(P.provadorVeludo, 0.2);
    pufe.position.set(W / 2 - 0.36, PISO, -D / 2 + 0.38);
    g.add(pufe);
    const xGancho = -W / 2 + ESP + 0.012;
    for (const z of [-0.35, 0.12]) {
      const pino = malha(g, new THREE.CylinderGeometry(0.011, 0.011, 0.07, 8), latao, xGancho + 0.035, 1.98, z);
      pino.rotation.z = Math.PI / 2;
      malha(g, new THREE.SphereGeometry(0.018, 8, 6), latao, xGancho + 0.07, 1.98, z);
    }
    const capa = roupaSolta('vestido', P.provadorPresenteAzul, P.provadorCreme);
    capa.position.set(xGancho + 0.09, 1.98, -0.35);
    capa.rotation.y = Math.PI / 2;
    g.add(capa);
    const luzDeDentro = pocaDeLuz(0.6, P.luzDeAbajur, 0.2);
    luzDeDentro.position.set(0, PISO + 0.02, -0.15);
    g.add(luzDeDentro);

    // ------------------------------------------------- o telhado
    const telhado = new THREE.Group();
    telhado.name = 'telhado-do-provador';
    g.add(telhado);
    const corrida = W / 2 + BEIRAL;
    const descida = corrida / Math.cos(INCL);
    const comp = D + 2 * BEIRAL_FRENTE;
    const ESP_T = 0.07;
    const matTelhado = toon(P.provadorTelhado, { mapa: escamas() });
    for (const sx of [-1, 1]) {
      // a placa da água (o miolo verde-escuro, que dá a espessura do beiral) e, um fio acima, as escamas
      const agua = new THREE.Group();
      agua.rotation.z = -sx * INCL;
      agua.position.set(sx * corrida / 2, CUME - (corrida / 2) * TG + (ESP_T / 2) / Math.cos(INCL), 0);
      telhado.add(agua);
      malha(agua, new THREE.BoxGeometry(descida, ESP_T, comp), toon(P.provadorTelhadoEscuro));
      const geo = new THREE.PlaneGeometry(descida, comp);
      geo.rotateX(-Math.PI / 2);
      // as escamas em metros: 0,5 m por azulejo, a ponta (o `v` pequeno) descendo a água
      const uv = geo.getAttribute('uv');
      const pos = geo.getAttribute('position');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getZ(i) / 0.5, (descida / 2 - sx * pos.getX(i)) / 0.5);
      malha(agua, geo, matTelhado, 0, ESP_T / 2 + 0.003, 0);
    }
    // a cumeeira: um rolinho verde e o rolo de neve por cima
    const cumeeira = new THREE.CylinderGeometry(0.06, 0.06, comp + 0.04, 10);
    cumeeira.rotateX(Math.PI / 2);
    malha(telhado, cumeeira, toon(P.provadorTelhadoEscuro), 0, CUME + 0.06, 0);

    // O MANTO DE NEVE em cada água (o mesmo molde da cabana do curling): fofo no meio, a zero nas beiras, com a beira
    // de baixo ondulada deixando as últimas fileiras de escamas à mostra
    for (const sx of [-1, 1]) {
      const NU = 22, NT = 10;
      const pos: number[] = [];
      const idx: number[] = [];
      for (let j = 0; j <= NT; j++) {
        for (let i = 0; i <= NU; i++) {
          const u = i / NU;
          const z = -comp / 2 + 0.03 + u * (comp - 0.06);
          const ate = 0.72 + 0.07 * Math.sin(u * 8.3 + sx) + 0.04 * Math.sin(u * 21 + 2 * sx);
          const tt = (j / NT) * ate;
          const d = tt * descida;
          const bordaU = Math.min(1, Math.min(u, 1 - u) * 8);
          const bordaT = Math.min(1, (ate - tt) / ate * 6);
          const fofo = 0.09 * Math.sqrt(Math.max(0, bordaU)) * Math.sqrt(Math.max(0, bordaT)) * (0.85 + 0.15 * Math.sin(u * 27 + j));
          const sobe = ESP_T / Math.cos(INCL) + 0.008;
          const x = sx * d * Math.cos(INCL) + sx * Math.sin(INCL) * fofo;
          const y = CUME - d * Math.sin(INCL) + sobe + Math.cos(INCL) * fofo;
          pos.push(x, y, z);
        }
      }
      for (let j = 0; j < NT; j++) {
        for (let i = 0; i < NU; i++) {
          const a = j * (NU + 1) + i, b = a + 1, c2 = a + NU + 1, d2 = c2 + 1;
          if (sx > 0) idx.push(a, b, c2, b, d2, c2);
          else idx.push(a, c2, b, b, c2, d2);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      malha(telhado, geo, neve);
    }
    const rolo = new THREE.CapsuleGeometry(0.09, comp - 0.16, 4, 10);
    rolo.rotateX(Math.PI / 2);
    const rolao = malha(telhado, rolo, neve, 0, CUME + 0.12, 0);
    rolao.scale.set(1.3, 0.7, 1);

    // O LAMBREQUIM do frontão, na frente e no fundo: a tábua recortada por baixo da beira da água
    const lamb = geoLambrequim(descida - 0.06);
    const yDaAgua = (x: number): number => CUME - Math.abs(x) * TG;
    for (const sz of [-1, 1]) {
      for (const sx of [-1, 1]) {
        const m = malha(telhado, lamb, creme, sx * corrida / 2, yDaAgua(corrida / 2) - 0.005, sz * (comp / 2 + 0.008));
        m.rotation.z = -sx * INCL;
      }
    }
    // a estrela dourada na ponta do frontão
    const estrela = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 0.045 : 0.11;
      if (i === 0) estrela.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else estrela.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    estrela.closePath();
    const geoEstrela = new THREE.ExtrudeGeometry(estrela, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
    geoEstrela.translate(0, 0, -0.015);
    malha(telhado, geoEstrela, toon(P.boutiqueOuro, { glow: 0.25 }), 0, CUME + 0.3, comp / 2 + 0.01);
    malha(telhado, new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), latao, 0, CUME + 0.17, comp / 2 + 0.01);

    // OS PINGENTES DE GELO nos dois beirais (cones num lote)
    const pingente = new THREE.ConeGeometry(0.022, 1, 6);
    pingente.rotateX(Math.PI);
    pingente.translate(0, -0.5, 0);
    const ps: THREE.Matrix4[] = [];
    const M = new THREE.Matrix4(), q = new THREE.Quaternion();
    const yBeiral = yDaAgua(corrida) - 0.01;
    for (const sx of [-1, 1]) {
      for (let z = -comp / 2 + 0.08; z < comp / 2 - 0.06; z += 0.09 + rnd() * 0.12) {
        const a = 0.05 + rnd() * rnd() * 0.3;
        M.compose(v(sx * (corrida - 0.03), yBeiral, z), q.identity(), v(0.7 + rnd() * 0.6, a, 0.7 + rnd() * 0.6));
        ps.push(M.clone());
      }
    }
    const gelo = new THREE.InstancedMesh(pingente, toon(P.gelo, { glow: 0.12 }), ps.length);
    ps.forEach((m, i) => gelo.setMatrixAt(i, m));
    gelo.name = 'pingentes-do-provador';
    telhado.add(gelo);

    // ------------------------------------------------- o pisca-pisca
    const cores = [P.luzDoPiscaVermelha, P.luzDoPiscaVerde, P.luzDoPiscaAmarela, P.luzDoPiscaAzul];
    const lampadas: Lampada[] = [];
    // no frontão da frente: pela beira das duas águas, pendurado em festão
    const zFrente = comp / 2 + 0.03;
    for (const sx of [-1, 1]) {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const x = sx * t * (corrida - 0.04);
        const caida = 0.035 * Math.sin((t * n) % 1 * Math.PI);
        lampadas.push({ p: v(x, yDaAgua(x) - 0.12 - caida, zFrente), cor: cores[(i + (sx > 0 ? 1 : 0)) % 4] });
      }
    }
    // e nos dois beirais, de ponta a ponta, por baixo dos pingentes
    for (const sx of [-1, 1]) {
      const n = 10;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const z = -comp / 2 + 0.06 + t * (comp - 0.12);
        const caida = 0.04 * Math.sin((t * 5) % 1 * Math.PI);
        lampadas.push({ p: v(sx * (corrida - 0.06), yBeiral - 0.05 - caida, z), cor: cores[(i * 3 + 1) % 4] });
      }
    }
    // o fio verde ligando as lâmpadas de cada trecho
    const fio = toon(P.fioDoPiscaDaSala);
    const trecho = (de: number, ate: number): void => {
      const pts = lampadas.slice(de, ate).map((l) => l.p.clone().add(v(0, 0.02, 0)));
      if (pts.length > 1) malha(telhado, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 4, 0.006, 4), fio);
    };
    trecho(0, 9);
    trecho(9, 18);
    trecho(18, 28);
    trecho(28, 38);
    const bulbo = new THREE.SphereGeometry(0.022, 8, 6);
    bulbo.scale(1, 1.35, 1);
    const lote = new THREE.InstancedMesh(bulbo, toon(0xffffff, { glow: 0.75 }), lampadas.length);
    const c = new THREE.Color();
    lampadas.forEach((l, i) => {
      lote.setMatrixAt(i, M.compose(l.p, q.identity(), v(1, 1, 1)));
      lote.setColorAt(i, c.setHex(l.cor));
    });
    lote.name = 'lampadas-do-provador';
    lote.userData.semSombra = true;
    telhado.add(lote);
    this.halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.75), lampadas.length);
    lampadas.forEach((l, i) => {
      this.halos.setMatrixAt(i, M.compose(l.p, q.identity(), v(0.13, 0.13, 0.13)));
      this.cores.push(new THREE.Color(l.cor));
      this.fases.push(rnd() * Math.PI * 2);
      this.halos.setColorAt(i, c.setHex(l.cor));
    });
    this.halos.name = 'halos-do-provador';
    this.halos.userData.semSombra = true;
    this.halos.frustumCulled = false;
    telhado.add(this.halos);

    // ------------------------------------------------- fora: lampiões, pinheirinho, presentes e neve
    for (const sx of [-1, 1]) {
      const l = lampiao();
      l.position.set(sx * (W / 2 + 0.05), 1.98, D / 2 - 0.02);
      l.rotation.y = sx * 0.55;
      g.add(l);
    }
    const poca = pocaDeLuz(1.35, P.luzDoPiscaMel, 0.3);
    poca.position.set(0, 0.02, FRENTE_DO_TABLADO + 0.45);
    g.add(poca);
    // o pinheirinho enfeitado num barril, no canto da frente da esquerda
    const barril = new THREE.Group();
    barril.position.set(-W / 2 - 0.22, 0, FRENTE_DO_TABLADO - 0.05);
    g.add(barril);
    malha(barril, new THREE.CylinderGeometry(0.2, 0.17, 0.34, 16), toon(P.wood), 0, 0.17, 0);
    for (const y of [0.06, 0.28]) malha(barril, new THREE.TorusGeometry(0.19 - (0.28 - y) * 0.05, 0.012, 6, 20), toon(P.provadorTelhadoEscuro), 0, y, 0).rotation.x = Math.PI / 2;
    malha(barril, new THREE.CylinderGeometry(0.18, 0.18, 0.02, 16), neve, 0, 0.33, 0);
    const arvore = pinheirinho(1.05);
    arvore.position.y = 0.3;
    barril.add(arvore);
    // as bolinhas do pinheirinho
    const bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), toon(0xffffff, { glow: 0.1 }), 10);
    // o raio da saia do pinheirinho numa altura (as três saias de cone de `pinheirinho`, a de fora manda)
    const raioDaSaia = (t: number): number => {
      let r = 0;
      for (let k = 0; k < 3; k++) {
        const rk = 1.05 * (0.34 - k * 0.08), hk = 1.05 * (0.42 - k * 0.06), yk = 1.05 * (0.14 + k * 0.24);
        if (t >= yk && t <= yk + hk) r = Math.max(r, rk * (1 - (t - yk) / hk));
      }
      return r;
    };
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4;
      const y = 0.48 + (i / 10) * 0.62;
      const r = raioDaSaia(y - 0.3) + 0.012;
      bolas.setMatrixAt(i, M.compose(v(Math.cos(a) * r, y, Math.sin(a) * r), q.identity(), v(0.032, 0.032, 0.032)));
      bolas.setColorAt(i, c.setHex([P.bolaVermelha, P.bolaDourada, P.provadorPresenteAzul][i % 3]));
    }
    barril.add(bolas);
    // a pilha de presentes, no canto da frente da direita
    const pilha = new THREE.Group();
    pilha.position.set(W / 2 + 0.24, 0, FRENTE_DO_TABLADO - 0.08);
    g.add(pilha);
    const p1 = presente(0.32, 0.24, 0.3, P.provadorVermelho, P.boutiqueOuro);
    pilha.add(p1);
    const p2 = presente(0.22, 0.18, 0.22, P.provadorPresenteBranco, P.provadorVermelho);
    p2.position.set(0.02, 0.24, 0.0);
    p2.rotation.y = 0.5;
    pilha.add(p2);
    const p3 = presente(0.2, 0.16, 0.2, P.provadorPresenteAzul, P.provadorPresenteBranco);
    p3.position.set(-0.05, 0, 0.3);
    p3.rotation.y = -0.4;
    pilha.add(p3);
    // os montinhos de neve encostados no tablado
    const montes: Array<[number, number, number, number, number]> = [
      [-W / 2 - 0.1, -D / 2 + 0.1, 0.42, 0.2, 0.3],
      [W / 2 + 0.12, -D / 2 + 0.25, 0.36, 0.18, 0.42],
      [-W / 2 - 0.12, 0.05, 0.22, 0.12, 0.42],
      [0.25, -D / 2 - 0.12, 0.6, 0.16, 0.2],
      [W / 2 + 0.45, FRENTE_DO_TABLADO + 0.05, 0.24, 0.1, 0.2],
    ];
    montes.forEach(([x, z, rx, a, rz], i) => {
      const m = montinho(rx, a, rz, i * 1.7 + 0.4, neve);
      m.position.x = x;
      m.position.z = z;
      g.add(m);
    });
  }

  /** o pisca piscando: cada lâmpada no seu tempo, devagar (o halo acende e apaga, a lâmpada fica) */
  update(dt: number): void {
    this.tempo += dt;
    this.espera -= dt;
    if (this.espera > 0) return;
    this.espera = 0.08;
    const c = new THREE.Color();
    for (let i = 0; i < this.cores.length; i++) {
      const k = 0.35 + 0.65 * Math.max(0, Math.sin(this.tempo * 1.7 + this.fases[i]));
      this.halos.setColorAt(i, c.copy(this.cores[i]).multiplyScalar(k));
    }
    if (this.halos.instanceColor) this.halos.instanceColor.needsUpdate = true;
  }
}
