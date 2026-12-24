import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { fundir } from '../fundir';
import { Lote } from '../lojaDeRoupas';
import { por, torneado } from '../moveisDaBoutique';
import { heraNosMuros } from '../plantasDeJardim';
import { novaTextura, sorteio } from '../texturasDeChao';
import { FumacaDeChamine, Obra, blocoDePedra, caixaDeFuro, coracao, gradeDeToras, janela, lampiao, parede, paredeDeTabuas, porta } from './construcao';
import { aguaDeTelhado, tabua, tora, v3 } from './kit';
import { CASA, NIVEL } from './planta';

/**
 * ================================================== A CASA GRANDE, POR CIMA DO RIO
 *
 * O pedido do Renan: "teria um principal grandão, que eu acho que é uma vibe ele passar por cima do rio, então tem
 * duas pernas de cada lado da casa no rio". São duas PERNAS de pedra, uma em cada margem, com a porta na frente; por
 * cima delas, de margem a margem, o salão de madeira de telhado até quase o chão, com a parede da frente toda de
 * vidro; e o rio passa inteiro por baixo, entre as toras que seguram o piso e os lampiões pendurados.
 *
 * O quadro: o meio do rio em `x = 0`, o meio da casa em `z = 0`, a frente para `+Z`, o chão das margens em `y = 0`.
 * As medidas moram em `CASA` (`planta.ts`): os colisores e a varanda saem delas.
 */
const { dentro: D, fora: F, fundo: Z, piso: Y, cumeeira: TOPO, varanda: VAR } = CASA;
/** a frente do salão, e até onde o telhado grande avança na frente e atrás */
const FRENTE = Z - 0.4, BEIRAL = FRENTE + 1.75, ATRAS = -Z - 0.7;
/** o telhado grande: quanto ele desce por metro de lado, e onde ele acaba */
const CAI = 1.02, ABA = 7.0;
const noTelhado = (x: number): number => TOPO - Math.abs(x) * CAI;
const FLORES = [P.florDaMataRosa, P.chalePortaVermelha, P.florDaMataBranca, P.florDaMataRosa, P.florDaMataAmarela];

/** o SALÃO pintado atrás do vidro: a lareira de pedra acesa, a escada, o lustre de roda e as poltronas, na luz do fim de tarde */
function salaoPintado(): THREE.CanvasTexture {
  const t = novaTextura('chales-salao', 1, (c, s) => {
    const k = new THREE.Color(), css = (hex: number, l = 0): string => `#${k.set(hex).offsetHSL(0, 0, l).getHexString()}`, rnd = sorteio(1508);
    const g = c.createRadialGradient(s * 0.5, s * 0.66, s * 0.04, s * 0.5, s * 0.6, s * 0.78);
    g.addColorStop(0, '#fff4d2'); g.addColorStop(0.4, '#ffd994'); g.addColorStop(1, '#d9924e');
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    // as toras da parede do fundo e as tesouras do telhado
    c.strokeStyle = 'rgba(130,74,34,0.22)'; c.lineWidth = s * 0.007; for (let y = 0.34; y < 0.9; y += 0.052) { c.beginPath(); c.moveTo(0, s * y); c.lineTo(s, s * y); c.stroke(); }
    c.strokeStyle = 'rgba(112,62,30,0.55)'; c.lineWidth = s * 0.022; for (const d of [0, 0.1]) { c.beginPath(); c.moveTo(s * (0.02 + d), s * 0.52); c.lineTo(s * 0.5, s * (0.02 + d)); c.lineTo(s * (0.98 - d), s * 0.52); c.stroke(); } c.beginPath(); c.moveTo(s * 0.2, s * 0.33); c.lineTo(s * 0.8, s * 0.33); c.stroke();
    // a lareira, da base ao teto, com o fogo
    c.fillStyle = css(P.chalePedra, -0.06); c.beginPath(); c.moveTo(s * 0.36, s * 0.95); c.lineTo(s * 0.36, s * 0.6); c.lineTo(s * 0.41, s * 0.5); c.lineTo(s * 0.42, s * 0.12); c.lineTo(s * 0.58, s * 0.12); c.lineTo(s * 0.59, s * 0.5); c.lineTo(s * 0.64, s * 0.6); c.lineTo(s * 0.64, s * 0.95); c.closePath(); c.fill();
    for (let i = 0; i < 90; i++) { const y = 0.13 + rnd() * 0.8, m = y < 0.5 ? 0.07 : 0.13, x = 0.5 + (rnd() * 2 - 1) * m; c.fillStyle = css([P.chalePedraClara, P.chalePedra, P.chalePedraEscura][Math.floor(rnd() * 3)], rnd() * 0.05); c.beginPath(); c.ellipse(s * x, s * y, s * (0.012 + rnd() * 0.012), s * (0.008 + rnd() * 0.007), 0, 0, 7); c.fill(); }
    c.fillStyle = css(P.chaleViga); c.fillRect(s * 0.34, s * 0.6, s * 0.32, s * 0.026);
    c.fillStyle = '#4a2a1a'; c.beginPath(); c.moveTo(s * 0.42, s * 0.93); c.lineTo(s * 0.42, s * 0.76); c.quadraticCurveTo(s * 0.5, s * 0.67, s * 0.58, s * 0.76); c.lineTo(s * 0.58, s * 0.93); c.closePath(); c.fill();
    for (const [w, h, cor] of [[0.05, 0.13, '#ff8a3c'], [0.034, 0.1, '#ffb84a'], [0.018, 0.065, '#fff0b0']] as const) { c.fillStyle = cor; c.beginPath(); c.moveTo(s * (0.5 - w), s * 0.92); c.quadraticCurveTo(s * (0.5 - w * 0.9), s * (0.92 - h * 0.6), s * 0.5, s * (0.92 - h)); c.quadraticCurveTo(s * (0.5 + w * 0.9), s * (0.92 - h * 0.6), s * (0.5 + w), s * 0.92); c.closePath(); c.fill(); }
    // a escada de cada lado, subindo para o mezanino
    c.strokeStyle = 'rgba(112,62,30,0.75)'; c.lineWidth = s * 0.016;
    for (const l of [0, 1]) { c.save(); if (l) { c.translate(s, 0); c.scale(-1, 1); } c.beginPath(); c.moveTo(s * 0.3, s * 0.95); c.lineTo(s * 0.07, s * 0.6); c.stroke(); c.lineWidth = s * 0.009; c.beginPath(); c.moveTo(s * 0.3, s * 0.85); c.lineTo(s * 0.07, s * 0.5); c.stroke(); for (let i = 0; i < 7; i++) { const x = 0.3 - i * 0.036, y = 0.95 - i * 0.055; c.beginPath(); c.moveTo(s * x, s * y); c.lineTo(s * x, s * (y - 0.1)); c.stroke(); } c.lineWidth = s * 0.016; c.restore(); }
    // as poltronas e o abajur
    for (const [x, cor] of [[0.24, P.chalePortaVermelha], [0.76, P.chalePortaVerde]] as const) { c.fillStyle = css(cor); c.beginPath(); c.ellipse(s * x, s * 0.87, s * 0.055, s * 0.07, 0, 0, 7); c.fill(); c.fillStyle = css(cor, -0.08); c.fillRect(s * (x - 0.065), s * 0.88, s * 0.13, s * 0.07); }
    // o lustre de roda, com as velas
    c.strokeStyle = '#5a3620'; c.lineWidth = s * 0.008; c.beginPath(); c.moveTo(s * 0.5, s * 0.08); c.lineTo(s * 0.5, s * 0.36); c.moveTo(s * 0.5, s * 0.3); c.lineTo(s * 0.36, s * 0.4); c.moveTo(s * 0.5, s * 0.3); c.lineTo(s * 0.64, s * 0.4); c.stroke();
    c.lineWidth = s * 0.018; c.beginPath(); c.ellipse(s * 0.5, s * 0.41, s * 0.155, s * 0.03, 0, 0, 7); c.stroke();
    for (let i = 0; i < 7; i++) { const x = 0.5 + Math.cos(i * 0.9) * 0.155, y = 0.4 + Math.sin(i * 0.9) * 0.03, h = c.createRadialGradient(s * x, s * (y - 0.03), 0, s * x, s * (y - 0.03), s * 0.045); h.addColorStop(0, 'rgba(255,255,240,1)'); h.addColorStop(0.3, 'rgba(255,240,180,0.8)'); h.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = h; c.fillRect(s * (x - 0.05), s * (y - 0.08), s * 0.1, s * 0.1); }
  }, 1024);
  t.repeat.set(1, 1);
  return t;
}
let doSalao: THREE.MeshToonMaterial | null = null;
function vidroDoSalao(): THREE.MeshToonMaterial {
  if (doSalao) return doSalao;
  const m = toon(0xffffff, { mapa: salaoPintado() }).clone();
  m.emissive = new THREE.Color(0xffffff); m.emissiveMap = salaoPintado(); m.emissiveIntensity = 0.45;
  return (doSalao = m);
}

export class CasaGrande {
  readonly group: THREE.Group;
  private readonly fumaca = new FumacaDeChamine(11, 1.35);
  private readonly catavento = new THREE.Group();
  private readonly lampioes: THREE.Group[] = [];
  private t = 0;

  constructor() {
    const o = new Obra(), g = o.group;
    this.pernas(o); this.piso(g); this.salao(o); this.telhado(o); this.varanda(o); this.chamine(g); this.miudezas(o);
    this.group = o.fechar('casa-grande');
    fundir(this.group);
  }

  // ------------------------------------------------------------------ as pernas de pedra
  private pernas(o: Obra): void {
    const g = o.group, meio = (D + F) / 2, l = F - D;
    for (const s of [-1, 1]) {
      blocoDePedra(g, l, Y + 1.2, Z * 2, s * meio, -1.3, 0, 3 + s);
      // o respaldo de madeira em cima da pedra
      tabua(g, l + 0.24, 0.24, Z * 2 + 0.24, P.chaleViga, s * meio, Y - 0.16, 0);
      const f = o.quadro(s * meio, 0, Z, 0);
      porta(f, s * -0.62, 0.02, 1.2, 2.1, s > 0 ? P.chalePortaVermelha : P.chalePortaVerde);
      janela(o, f, s * 1.0, 0.95, { largura: 0.95, alto: 1.05, jeito: 1 + (s > 0 ? 1 : 0), flores: FLORES, semente: 4 + s });
      // o telhadinho em cima da porta, com as duas mãos-francesas
      const tx = s * -0.62;
      aguaDeTelhado(g, o.telhas, { alto: v3(s * meio + tx - 0.95, 2.86, Z - 0.02), ao: v3(1, 0, 0), comprimento: 1.9, desce: v3(0, -0.46, 0.888), queda: 0.95, cor: P.chaleTelhaVerde, semente: 8 + s, fiada: 0.33, largura: 0.3, musgo: 0.3 });
      for (const dx of [-0.78, 0.78]) tora(f, v3(tx + dx, 2.02, 0.02), v3(tx + dx, 2.5, 0.62), 0.045, P.chaleViga, { gomos: 7 });
      this.lampioes.push(lampiao(f, tx + s * 1.02 * -1, 2.24, 0.2, 1, 1.1)); tora(f, v3(tx - s * 1.02, 2.26, 0), v3(tx - s * 1.02, 2.26, 0.28), 0.018, P.chaleFerro, { gomos: 6 });
      // o lado de fora: duas janelas, e a hera que sobe na pedra
      const lado = o.quadro(s * F, 0, 0, s * Math.PI / 2);
      for (const x of [-2.3, 1.9]) janela(o, lado, x, 1.0, { largura: 1.05, alto: 1.15, jeito: x > 0 ? 0 : 1, folhas: s > 0 ? P.chalePortaVermelha : P.chalePortaVerde, flores: FLORES, semente: 9 + x + s });
    }
    // a pilha de lenha encostada na perna da direita, debaixo do beiral
    const rnd = sorteio(515);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9 - j; i++) { const r = 0.085 + rnd() * 0.02, z = 3.75 - i * 0.2 - j * 0.1; tora(g, v3(F + 0.05, 0.1 + j * 0.172, z - 3.0 + 1.2), v3(F + 0.62 + rnd() * 0.05, 0.1 + j * 0.172, z - 3.0 + 1.2), r, P.casacaClara, { comCasca: true, gomos: 8 }); }
  }

  // ------------------------------------------------------------------ o que segura a casa por cima do rio
  private piso(g: THREE.Group): void {
    tabua(g, D * 2 + 0.3, 0.2, Z * 2 - 0.1, P.chaleTabua, 0, Y - 0.12, 0);
    for (const z of [-Z + 0.5, -1.55, 1.5, Z - 0.35]) {
      tora(g, v3(-D - 0.2, Y - 0.42, z), v3(D + 0.2, Y - 0.42, z), 0.2, P.chaleTora, { gomos: 12, semPontas: true });
      // as mãos-francesas em curva: a tora que sai da pedra e abraça o piso
      for (const s of [-1, 1]) { const c = [v3(s * (D + 0.05), 0.75, z), v3(s * (D - 0.55), 1.75, z), v3(s * (D - 1.9), 2.72, z)]; tora(g, c[0], c[1], 0.15, P.chaleTora, { gomos: 9, semPontas: true }); tora(g, c[1], c[2], 0.15, P.chaleTora, { gomos: 9, semPontas: true, r2: 0.12 }); por(g, new THREE.SphereGeometry(0.16, 9, 7), P.chaleTora, c[1].x, c[1].y, c[1].z); }
    }
    for (const [x, z] of [[-1.9, Z - 1.1], [1.9, Z - 1.1], [0, 0.4], [-1.9, -2.6], [1.9, -2.6]] as const) { tora(g, v3(x, Y - 0.95, z), v3(x, Y - 0.2, z), 0.008, P.chaleFerro, { gomos: 4, semPontas: true }); this.lampioes.push(lampiao(g, x, Y - 0.92, z, 1.25, 1.9)); }
  }

  // ------------------------------------------------------------------ o salão e as duas alas
  private salao(o: Obra): void {
    const g = o.group, meia = 5.45, tab = paredeDeTabuas(P.chaleTabua), f = o.quadro(0, 0, FRENTE, 0);
    const vao: Array<readonly [number, number]> = [[-3.6, Y + 0.05], [3.6, Y + 0.05], [3.6, noTelhado(3.6) - 0.95], [0, TOPO - 1.05], [-3.6, noTelhado(3.6) - 0.95]];
    parede(f, [[-meia, Y], [meia, Y], [meia, noTelhado(meia) - 0.12], [0, TOPO - 0.12], [-meia, noTelhado(meia) - 0.12]], tab, [vao]);
    // o vidro: a pintura do salão no contorno do vão
    const forma = new THREE.Shape(vao.map(([x, y]) => new THREE.Vector2(x, y))), geo = new THREE.ShapeGeometry(forma), uv = geo.attributes.uv as THREE.BufferAttribute, y0 = Y + 0.05, y1 = TOPO - 1.05;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 3.6) / 7.2, (uv.getY(i) - y0) / (y1 - y0));
    por(f, geo, vidroDoSalao(), 0, 0, -0.1);
    // o caixilho: os montantes até a linha do telhado, as duas travessas, e a moldura inclinada
    const alto = (x: number): number => TOPO - 1.05 - Math.abs(x) * ((TOPO - 1.05 - (noTelhado(3.6) - 0.95)) / 3.6);
    for (const x of [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6]) { const h = alto(x) - y0; tabua(f, Math.abs(x) > 3 ? 0.16 : 0.09, h, 0.13, P.chaleCaixilho, x, y0 + h / 2, 0.0); }
    tabua(f, 7.2, 0.15, 0.12, P.chaleCaixilho, 0, y0 + 2.3, 0.004); tabua(f, 7.2, 0.09, 0.1, P.chaleCaixilho, 0, y0 + 3.5, 0.002); tabua(f, 7.4, 0.12, 0.16, P.chaleCaixilho, 0, y0 + 0.02, 0.01);
    const dx = 3.6, dy = alto(0) - alto(3.6); for (const s of [-1, 1]) tabua(f, Math.hypot(dx, dy) + 0.1, 0.16, 0.14, P.chaleCaixilho, s * dx / 2, (alto(0) + alto(3.6)) / 2 + 0.02, 0.006, [0, 0, -s * Math.atan2(dy, dx)]);
    // as quinas de tora do salão e a tesoura aparente na ponta do telhado, com o coração
    for (const s of [-1, 1]) tora(f, v3(s * meia, Y - 0.25, 0.04), v3(s * meia, noTelhado(meia) - 0.1, 0.04), 0.17, P.chaleTora);
    const te = BEIRAL - FRENTE - 0.35;
    tora(f, v3(-2.55, noTelhado(2.55) - 0.32, te), v3(2.55, noTelhado(2.55) - 0.32, te), 0.13, P.chaleViga); tora(f, v3(0, noTelhado(2.55) - 0.55, te), v3(0, TOPO - 0.2, te), 0.13, P.chaleViga);
    for (const s of [-1, 1]) tora(f, v3(0, noTelhado(2.55) - 0.25, te), v3(s * 1.35, noTelhado(1.35) - 0.25, te), 0.085, P.chaleViga, { semPontas: true });
    por(f, coracao(0.3, 0.07), P.chalePortaVermelha, 0, noTelhado(2.55) + 0.62, te + 0.13);
    // as alas, em cima de cada perna: a paredinha da frente, a janela com a jardineira e o lado
    for (const s of [-1, 1]) {
      const c = 7.4, zf = FRENTE - 0.3, q = o.quadro(s * c, 0, zf, 0), cume = 7.8, cai = 1.05;
      parede(q, [[-2.0, Y], [1.6 * 1, Y], [1.6, cume - 1.6 * cai - 0.1], [0, cume - 0.1], [-2.0, cume - 2.0 * cai - 0.1]].map(([x, y]) => [s > 0 ? x : -x, y] as const), paredeDeTabuas(P.chaleTabuaClara));
      janela(o, q, s * 0.35, Y + 1.0, { largura: 1.25, alto: 1.35, jeito: s > 0 ? 0 : 1, folhas: s > 0 ? P.chalePortaAzul : P.chalePortaAmarela, flores: FLORES, semente: 20 + s });
      por(q, coracao(0.16), toon(P.chaleVidroAceso, { glow: 0.5 }), s * 0.1, cume - 0.85, 0.005);
      tora(q, v3(s * 1.62, Y - 0.2, 0.02), v3(s * 1.62, cume - 1.62 * cai, 0.02), 0.14, P.chaleTora);
      const lado = o.quadro(s * F, 0, 0, s * Math.PI / 2);
      parede(lado, [[-zf, Y], [Z - 0.5, Y], [Z - 0.5, 6.0], [-zf, 6.0]], paredeDeTabuas(P.chaleTabuaClara));
      for (const x of [-2.2, 1.8]) janela(o, lado, x, Y + 0.85, { largura: 1.05, alto: 1.15, jeito: x > 0 ? 1 : 0, folhas: s > 0 ? P.chalePortaAzul : P.chalePortaAmarela, flores: FLORES, semente: 30 + x + s });
      // os dois telhadinhos da ala
      const z0 = ATRAS + 0.35, comp = zf + 1.0 - z0;
      aguaDeTelhado(g, o.telhas, { alto: v3(s * c, cume, z0), ao: v3(0, 0, 1), comprimento: comp, desce: v3(s * 0.69, -0.724, 0), queda: 3.75, cor: P.chaleTelhaVerde, semente: 40 + s, fiada: 0.5, largura: 0.42, musgo: 0.55 });
      aguaDeTelhado(g, o.telhas, { alto: v3(s * c, cume, z0), ao: v3(0, 0, 1), comprimento: comp, desce: v3(-s * 0.69, -0.724, 0), queda: 2.75, cor: P.chaleTelhaVerde, semente: 44 + s, fiada: 0.5, largura: 0.42, musgo: 0.4 });
      tora(g, v3(s * c, cume + 0.05, z0 - 0.1), v3(s * c, cume + 0.05, z0 + comp + 0.12), 0.11, P.chaleTora);
      for (const d of [1, -1]) tabua(g, 3.4, 0.24, 0.09, P.chaleViga, s * c + d * 1.17, cume - 1.23 - 0.08, z0 + comp - 0.02, [0, 0, -d * Math.atan2(0.724, 0.69)]);
    }
    // o fundo, que só as câmeras de cena veem
    const t = o.quadro(0, 0, -FRENTE, Math.PI);
    parede(t, [[-F, Y], [F, Y], [F, 6.0], [meia, 6.0], [0, TOPO - 0.12], [-meia, 6.0], [-F, 6.0]], tab, [caixaDeFuro(-0.9, Y + 1, 0.9, Y + 2.4)]);
    janela(o, t, 0, Y + 1, { largura: 1.8, alto: 1.4, jeito: 1, montantes: 2 });
  }

  // ------------------------------------------------------------------ o telhado grande
  private telhado(o: Obra): void {
    const g = o.group, comp = BEIRAL - ATRAS, n = Math.hypot(1, CAI), queda = ABA * n;
    for (const s of [-1, 1]) {
      aguaDeTelhado(g, o.telhas, { alto: v3(0, TOPO, ATRAS), ao: v3(0, 0, 1), comprimento: comp, desce: v3(s / n, -CAI / n, 0), queda, cor: P.chaleTelha, semente: 2 + s, fiada: 0.58, largura: 0.5, musgo: 0.42 });
      // a tábua de beira, na frente e atrás, e o fio de luzinhas nela
      for (const z of [BEIRAL + 0.02, ATRAS - 0.02]) { tabua(g, queda + 0.15, 0.34, 0.1, P.chaleViga, s * ABA / 2, TOPO - ABA * CAI / 2 - 0.12, z, [0, 0, -s * Math.atan2(CAI, 1)]); }
      tabua(g, queda + 0.1, 0.1, 0.06, P.chaleCaixilho, s * ABA / 2 + s * 0.04, TOPO - ABA * CAI / 2 + 0.05, BEIRAL + 0.07, [0, 0, -s * Math.atan2(CAI, 1)]);
      // as terças que passam da parede
      for (const x of [2.4, 4.8, 6.5]) tora(g, v3(s * x, noTelhado(x) - 0.24, FRENTE - 0.1), v3(s * x, noTelhado(x) - 0.24, BEIRAL + 0.2), 0.1, P.chaleTora, { gomos: 9 });
    }
    tora(g, v3(0, TOPO + 0.06, ATRAS - 0.2), v3(0, TOPO + 0.06, BEIRAL + 0.3), 0.17, P.chaleTora, { gomos: 12 });
    const luzes = new Lote(new THREE.SphereGeometry(1, 7, 6), toon(P.chaleVidroAceso, { glow: 0.95 })), q = new THREE.Quaternion();
    for (const s of [-1, 1]) for (let i = 1; i <= 15; i++) { const x = (i / 15.6) * ABA, barriga = Math.sin((i % 3) / 3 * Math.PI) * 0.09; luzes.por(null, v3(s * x, noTelhado(x) - 0.42 - barriga, BEIRAL + 0.12), q, 0.062); }
    luzes.montar(g);
  }

  // ------------------------------------------------------------------ a varanda por cima da água
  private varanda(o: Obra): void {
    const g = o.group, z0 = FRENTE, z1 = Z + VAR, m = 5.7, n = 11, w = (z1 - z0) / n;
    for (let i = 0; i < n; i++) tabua(g, m * 2 + ((i * 7) % 3) * 0.05, 0.08, w - 0.02, i % 3 === 1 ? P.chaleTabuaClara : P.chaleTabua, 0, Y - 0.03, z0 + w * (i + 0.5));
    for (const x of [-5.2, -2.6, 0, 2.6, 5.2]) tora(g, v3(x, Y - 0.2, z0 - 0.6), v3(x, Y - 0.2, z1 + 0.16), 0.11, P.chaleTora, { gomos: 9 });
    for (const s of [-1, 1]) for (const x of [5.2, 4.9]) tora(g, v3(s * (x === 5.2 ? 5.2 : 4.75), 1.25, Z + 0.02), v3(s * (x === 5.2 ? 5.2 : 2.6), Y - 0.28, z1 - (x === 5.2 ? 0.25 : 0.4)), 0.1, P.chaleTora, { gomos: 8 });
    const y = Y + 0.02, zf = z1 - 0.12, xl = m - 0.12;
    gradeDeToras(g, v3(-xl, y, zf), v3(xl, y, zf), { vao: 1.4 }); gradeDeToras(g, v3(xl, y, zf), v3(xl, y, z0 + 0.15), { semPonta: 'a' }); gradeDeToras(g, v3(-xl, y, zf), v3(-xl, y, z0 + 0.15), { semPonta: 'a' });
    // as jardineiras penduradas por fora do corrimão
    const q = o.quadro(0, 0, zf + 0.08, 0);
    for (const x of [-4.2, -1.4, 1.4, 4.2]) o.jardineira(q, x, Y + 0.86, 2.1, FLORES, 60 + x);
    const l = o.quadro(xl + 0.08, 0, 0, Math.PI / 2); o.jardineira(l, -(z0 + z1) / 2 - 0.1, Y + 0.86, 1.5, FLORES, 71);
    // a mesinha com as duas cadeiras de frente para o rio
    por(g, torneado([[0.0001, 0], [0.24, 0], [0.2, 0.04], [0.05, 0.08], [0.05, 0.62], [0.0001, 0.62]], 12), P.chaleViga, 2.7, Y + 0.01, z0 + 1.15); por(g, new THREE.CylinderGeometry(0.44, 0.44, 0.05, 18), P.chaleTabuaClara, 2.7, Y + 0.66, z0 + 1.15);
    por(g, torneado([[0.0001, 0], [0.05, 0], [0.065, 0.1], [0.05, 0.16], [0.0001, 0.16]], 10), P.chalePortaAzul, 2.7, Y + 0.685, z0 + 1.15); for (let i = 0; i < 5; i++) o.flor(o.quadro(0, 0, 0), v3(2.7 + Math.cos(i * 1.3) * 0.07, Y + 0.93 + (i % 2) * 0.04, z0 + 1.15 + Math.sin(i * 1.3) * 0.07), new THREE.Euler(0.3, i, 0), 0.05, FLORES[i]);
    for (const s of [-1, 1]) this.cadeiraDeVaranda(g, 2.7 + s * 0.95, Y + 0.01, z0 + 1.05, -s * 0.5);
    this.cadeiraDeVaranda(g, -2.6, Y + 0.01, z0 + 1.0, 0.25); this.cadeiraDeVaranda(g, -3.6, Y + 0.01, z0 + 1.0, 0.45);
  }
  /** a cadeira de varanda, de encosto alto em leque (olhando para `+Z`, com o giro) */
  private cadeiraDeVaranda(g: THREE.Object3D, x: number, y: number, z: number, giro: number): void {
    const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = giro; g.add(c);
    for (const s of [-1, 1]) { tabua(c, 0.06, 0.52, 0.07, P.chaleTabuaClara, s * 0.3, 0.26, 0.28); tabua(c, 0.06, 0.34, 0.07, P.chaleTabuaClara, s * 0.26, 0.17, -0.22); tabua(c, 0.13, 0.04, 0.66, P.chaleTabuaClara, s * 0.32, 0.54, 0.04); }
    for (let i = 0; i < 4; i++) tabua(c, 0.56, 0.035, 0.12, P.chaleTabuaClara, 0, 0.37 - i * 0.022, 0.25 - i * 0.135, [0.12, 0, 0]);
    for (let i = -2; i <= 2; i++) tabua(c, 0.1, 0.78 - Math.abs(i) * 0.07, 0.03, P.chaleTabuaClara, i * 0.115, 0.66 - Math.abs(i) * 0.03, -0.32, [-0.24, 0, -i * 0.035]);
  }

  // ------------------------------------------------------------------ a chaminé
  private chamine(g: THREE.Group): void {
    const x = 3.9, z = -1.4, y0 = noTelhado(x) - 0.9, alto = TOPO + 1.35 - y0;
    blocoDePedra(g, 1.35, alto, 1.2, x, y0, z, 6);
    tabua(g, 1.62, 0.16, 1.46, P.chalePedraClara, x, y0 + alto + 0.06, z);
    for (const s of [-0.3, 0.3]) por(g, torneado([[0.15, 0], [0.13, 0.34], [0.17, 0.36], [0.17, 0.42], [0.12, 0.42], [0.11, 0.1]], 12), P.chaleTerraDeVaso, x + s, y0 + alto + 0.13, z);
    this.fumaca.malha.position.set(x - 0.3, y0 + alto + 0.55, z); g.add(this.fumaca.malha);
  }

  // ------------------------------------------------------------------ o cata-vento de castor, a hera e os vasos da porta
  private miudezas(o: Obra): void {
    const g = o.group, cv = this.catavento, f = new THREE.Shape(), ferro = P.chaleFerro;
    tora(g, v3(0, TOPO + 0.1, 1.6), v3(0, TOPO + 1.35, 1.6), 0.028, ferro, { gomos: 6 }); por(g, new THREE.SphereGeometry(0.075, 10, 8), P.chaleLatao, 0, TOPO + 0.85, 1.6);
    cv.name = 'cata-vento'; cv.position.set(0, TOPO + 1.2, 1.6);
    tora(cv, v3(-0.62, 0, 0), v3(0.62, 0, 0), 0.02, ferro, { gomos: 5 }); por(cv, new THREE.ConeGeometry(0.09, 0.2, 4).rotateZ(-Math.PI / 2), P.chaleLatao, 0.7, 0, 0);
    // a silhueta do castor de perfil: o rabo chato, o lombo, a orelha e o dente
    f.moveTo(-0.62, 0.05); f.quadraticCurveTo(-0.66, 0.16, -0.5, 0.16); f.lineTo(-0.26, 0.12); f.quadraticCurveTo(-0.24, 0.42, 0.05, 0.42); f.quadraticCurveTo(0.12, 0.43, 0.14, 0.46); f.quadraticCurveTo(0.17, 0.53, 0.22, 0.46); f.quadraticCurveTo(0.42, 0.44, 0.42, 0.3); f.lineTo(0.36, 0.26); f.lineTo(0.36, 0.2); f.lineTo(0.31, 0.24); f.quadraticCurveTo(0.24, 0.2, 0.24, 0.05); f.closePath();
    por(cv, new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelEnabled: false, curveSegments: 5 }), ferro, 0, 0, -0.015);
    g.add(cv);
    // a hera nas pernas (da frente e de fora)
const muro = { espessura: 0.06, altura: 2.98, cobre: 0.8, queda: 2.3 } as const;
    g.add(heraNosMuros([
      { ...muro, a: [F + 0.03, 4.4], b: [F + 0.03, 1.2], semente: 3 }, { ...muro, a: [F + 0.03, -1.2], b: [F + 0.03, -4.4], semente: 5 },
      { ...muro, a: [7.9, Z + 0.03], b: [F + 0.05, Z + 0.03], semente: 7, cobre: 1 }, { ...muro, a: [-F - 0.05, Z + 0.03], b: [-7.9, Z + 0.03], semente: 9, cobre: 1 }, { ...muro, a: [-F - 0.03, -4.4], b: [-F - 0.03, 0], semente: 11 },
    ]));
    // os vasos dos dois lados de cada porta
    const q = o.quadro(0, 0, 0), rnd = sorteio(90);
    for (const s of [-1, 1]) for (const dx of [-1.02, 0.96]) {
      const x = s * (D + F) / 2 - s * 0.62 + dx * 1.0, z = Z + 0.5;
      if (Math.abs(x) < D + 0.15) continue;
      por(g, torneado([[0.0001, 0], [0.17, 0], [0.23, 0.32], [0.26, 0.34], [0.26, 0.4], [0.2, 0.4], [0.0001, 0.36]], 14), P.chaleTerraDeVaso, x, 0, z);
      for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 0.27, y = 0.62 - r * 0.7 + rnd() * 0.08; if (i < 15) o.flor(q, v3(x + Math.cos(a) * r, y, z + Math.sin(a) * r), new THREE.Euler(Math.sin(a) * r * 2, 0, -Math.cos(a) * r * 2), 0.065 + rnd() * 0.02, FLORES[i % 5]); else o.folha(q, v3(x + Math.cos(a) * r * 0.5, 0.42, z + Math.sin(a) * r * 0.5), new THREE.Euler(-0.9, Math.PI / 2 - a, 0, 'YXZ'), 0.3, P.leafMid); }
    }
  }

  update(dt: number): void {
    this.t += dt;
    this.fumaca.update(dt);
    this.catavento.rotation.y = 0.6 + Math.sin(this.t * 0.35) * 0.5 + Math.sin(this.t * 0.83) * 0.16;
    this.lampioes.forEach((l, i) => { l.rotation.z = Math.sin(this.t * 1.1 + i * 1.3) * 0.045; });
  }
}

// ================================================================== a roda-d'água

/** a RODA-D'ÁGUA encostada na perna da direita: gira com a correnteza, e as pás saem pingando. O eixo corre no `x` */
export class RodaDagua {
  static readonly RAIO = 1.55;
  readonly group = new THREE.Group();
  private readonly roda = new THREE.Group();
  private readonly gotas: THREE.InstancedMesh;
  private t = 0;
  private readonly m = new THREE.Matrix4();
  constructor() {
    const R = RodaDagua.RAIO, L = 0.62, r = this.roda, g = this.group;
    g.userData.peca = 'roda-dagua'; r.name = 'roda';
    r.position.y = NIVEL.alto + R - 0.42;
    const N = 12;
    for (const s of [-1, 1]) {
      const x = s * L / 2;
      for (const raio of [R - 0.12, R * 0.62]) for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2; tora(r, v3(x, Math.cos(a) * raio, Math.sin(a) * raio), v3(x, Math.cos(b) * raio, Math.sin(b) * raio), raio > 1 ? 0.06 : 0.045, P.chaleTora, { gomos: 6, semPontas: true }); }
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; tora(r, v3(x, 0, 0), v3(x, Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1)), 0.05, P.chaleTabuaClara, { gomos: 6, semPontas: true }); }
    }
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, d = R - 0.06; tabua(r, L + 0.1, 0.34, 0.04, i % 2 ? P.chaleTabua : P.chaleTabuaClara, 0, Math.cos(a) * d, Math.sin(a) * d, [a, 0, 0]); }
    g.add(r);
    // o eixo, que entra na casa, e o cavalete de fora
    tora(r, v3(-L / 2 - 0.3, 0, 0), v3(L / 2 + 1.6, 0, 0), 0.1, P.chaleViga);
    for (const z of [-0.55, 0.55]) tora(g, v3(-L / 2 - 0.2, NIVEL.alto - 0.8, z), v3(-L / 2 - 0.2, r.position.y + 0.1, z * 0.16), 0.08, P.chaleTora);
    this.gotas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.035, 0), toon(P.rioEspuma, { glow: 0.3 }), 18);
    this.gotas.frustumCulled = false; this.gotas.userData.semSombra = true; g.add(this.gotas);
    fundir(g); this.update(0);
  }
  update(dt: number): void {
    this.t += dt;
    const R = RodaDagua.RAIO; this.roda.rotation.x += dt * 0.55;
    for (let i = 0; i < 18; i++) { const k = (this.t * 0.9 + i * 0.137) % 1, a = -0.5 - (i % 6) * 0.24, y = this.roda.position.y - Math.cos(a) * R * 0.95, z = Math.sin(-a) * -R * 0.95; const cai = y - k * k * 1.6; this.m.makeTranslation(((i * 0.37) % 1 - 0.5) * 0.6, Math.max(NIVEL.alto, cai), z); if (cai <= NIVEL.alto) this.m.scale(v3(0, 0, 0)); this.gotas.setMatrixAt(i, this.m); }
    this.gotas.instanceMatrix.needsUpdate = true;
  }
}
