import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { flat, toon } from '../../core/materials';
import { pocaDeLuz } from '../furniture';
import { Lote } from '../lojaDeRoupas';
import { hex, por, texturaDePlaca } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { colunaArvore } from './estrutura';
import { caixa, comTextura, juntas, pronta } from './kit';
import { escrever, granitoDoSaguao, painelDeAluminio, ripado } from './texturasDoAeroporto';

/**
 * ======================================================== O TERMINAL POR FORA
 *
 * A fachada do aeroporto (pedido do Renan, 2026-12-23: "tem que ser algo chique com uma
 * vibe premium"): uma pele de vidro com o saguão aceso lá dentro, e por cima dela UMA ASA
 * branca, o telhado, com o forro de madeira ripada e um fio de luz na beira. É a mesma peça
 * no fim da avenida (`avenidaDoAeroporto.ts`) e no estacionamento (`estacionamentoPremium.ts`).
 *
 * O quadro: a parede de vidro fica em `z = 0` olhando para `+Z`, o meio da porta em `x = 0`,
 * o chão em `y = 0`. A porta automática é a de dentro do saguão (`PortaAutomatica`): quem a
 * põe é a cena, para ela abrir de verdade; aqui fica o vão com o vestíbulo atrás.
 *
 * A CONTA DA CÂMERA (0,95 por metro que avança): a beira do telhado sai 4 a 5 m e está a
 * 9,2–10,6 de altura, então na câmera de sempre ela tapa o vidro acima de ~5,6 m. Tudo o que
 * é para ler (a porta, o pórtico, as letras) mora abaixo disso.
 */

const V = THREE.Vector3;
const Q0 = new THREE.Quaternion();

/** até onde o vidro sobe, e a largura do vão da porta (com os montantes dela) */
export const TERMINAL = { vidro: 8.4, meiaPorta: 3.15, altoDaPorta: 3.06, fundo: 16 } as const;

// ================================================================== as pinturas

/** o SAGUÃO ACESO visto pelo vidro: 24 m de parede de cada vez, do chão até o alto */
function saguaoAceso(): THREE.CanvasTexture {
  const t = texturaDePlaca('aero-saguao-aceso', 2048, 716, (c, w, h) => {
    const m = w / 24, y = (alto: number): number => h - alto * m, r = sorteio(424);
    // o vidro: embaixo se vê o saguão quente, em cima ele reflete o céu
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#a9d6e6'); g.addColorStop(0.3, '#6fb0c6'); g.addColorStop(0.56, '#79a8ac'); g.addColorStop(0.74, '#e9c892'); g.addColorStop(1, '#ffe3b0');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    // a parede de madeira lá no fundo, ripa por ripa, e o mezanino por cima dela
    for (let x = 0; x < w; x += 9) { c.fillStyle = `rgba(150,92,46,${0.2 + r() * 0.12})`; c.fillRect(x, y(3.1), 5, 2.75 * m); }
    c.fillStyle = 'rgba(255,250,238,0.75)'; c.fillRect(0, y(3.3), w, 0.2 * m);
    c.fillStyle = 'rgba(255,236,190,0.95)'; c.fillRect(0, y(3.12), w, 0.05 * m);
    // o que se adivinha lá dentro: balcões, colunas brancas, plantas, as luzes redondas e as placas amarelas
    for (const [x, l] of [[2.4, 3.4], [10.6, 2.6], [18.8, 3.6]] as const) { c.fillStyle = 'rgba(15,110,132,0.55)'; c.fillRect(x * m, y(1.45), l * m, 1.1 * m); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect((x - 0.08) * m, y(1.53), (l + 0.16) * m, 0.1 * m); }
    for (const x of [7.2, 15.6, 23.2]) { c.fillStyle = 'rgba(255,255,255,0.78)'; c.fillRect((x - 0.17) * m, y(5.2), 0.34 * m, 4.9 * m); for (const s of [-1, 1]) { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.12 * m; c.beginPath(); c.moveTo(x * m, y(4.6)); c.quadraticCurveTo((x + s * 0.5) * m, y(6), (x + s * 1.5) * m, y(7.4)); c.stroke(); } }
    for (const [x, t0] of [[0.9, 1], [8.7, 1.2], [14.2, 0.9], [17.4, 1.15], [22, 1]] as const) for (let i = 0; i < 26; i++) { const a = -Math.PI * r(), d = r() * 0.85 * t0; c.fillStyle = r() < 0.4 ? 'rgba(120,176,92,0.75)' : 'rgba(70,128,74,0.7)'; c.beginPath(); c.ellipse((x + Math.cos(a) * d) * m, y(1.35 + Math.abs(Math.sin(a)) * d * 1.5), 0.24 * m, 0.09 * m, a + r(), 0, 7); c.fill(); }
    for (let i = 0; i < 15; i++) { const x = (0.8 + i * 1.62) * m, yy = y(4.15 + (i % 3) * 0.42), t0 = 0.72 * m, b = c.createRadialGradient(x, yy, 0, x, yy, t0); b.addColorStop(0, 'rgba(255,248,222,0.95)'); b.addColorStop(0.24, 'rgba(255,232,180,0.6)'); b.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = b; c.fillRect(x - t0, yy - t0, t0 * 2, t0 * 2); }
    for (const x of [4.2, 12.4, 20.6]) { c.fillStyle = 'rgba(255,199,44,0.92)'; c.fillRect(x * m, y(2.78), 1.5 * m, 0.34 * m); c.fillStyle = 'rgba(30,30,34,0.75)'; c.fillRect((x + 0.16) * m, y(2.66), 0.75 * m, 0.09 * m); }
    // o reflexo: nuvens por cima e duas faixas de luz atravessadas
    for (let i = 0; i < 11; i++) { const x = r() * w, yy = y(5.9 + r() * 2.2), l = (0.9 + r() * 1.5) * m; c.fillStyle = 'rgba(255,255,255,0.3)'; for (const dx of [-w, 0, w]) { c.beginPath(); c.ellipse(x + dx, yy, l, 0.26 * m, 0, 0, 7); c.ellipse(x + dx + l * 0.3, yy - 0.18 * m, l * 0.5, 0.3 * m, 0, 0, 7); c.fill(); } }
    for (const [x, l] of [[3, 1.5], [5, 0.4], [13.4, 1.9], [16, 0.5]] as const) { c.fillStyle = 'rgba(255,255,255,0.15)'; c.beginPath(); c.moveTo((x + 3.4) * m, 0); c.lineTo((x + 3.4 + l) * m, 0); c.lineTo((x + l) * m, h); c.lineTo(x * m, h); c.fill(); }
  });
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** o que se vê pela porta aberta: o saguão de perto (o globo, os balcões, o painel das partidas) */
function vestibuloAoFundo(): THREE.CanvasTexture {
  return texturaDePlaca('aero-vestibulo', 768, 384, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f7ead0'); g.addColorStop(0.7, '#ffe7ba'); g.addColorStop(1, '#efe6d6');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) { c.fillStyle = 'rgba(160,100,52,0.24)'; c.fillRect(x, h * 0.12, 7, h * 0.62); }
    c.fillStyle = hex(P.aeroTela); c.fillRect(w * 0.3, h * 0.1, w * 0.4, h * 0.26);
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#ffd56a' : '#f4f8fa'; for (const [x, l] of [[0.32, 0.12], [0.47, 0.1], [0.6, 0.07]] as const) c.fillRect(w * x, h * (0.13 + i * 0.045), w * l, h * 0.02); }
    c.fillStyle = hex(P.aeroOceano); c.beginPath(); c.arc(w * 0.5, h * 0.62, h * 0.17, 0, 7); c.fill();
    c.fillStyle = hex(P.aeroContinente); for (const [x, y0, a, b] of [[0.47, 0.57, 0.05, 0.035], [0.53, 0.66, 0.04, 0.06], [0.49, 0.7, 0.03, 0.02]] as const) { c.beginPath(); c.ellipse(w * x, h * y0, w * a * 0.6, h * b, 0.4, 0, 7); c.fill(); }
    for (const x of [0.06, 0.76]) { c.fillStyle = hex(P.aeroMarca); c.fillRect(w * x, h * 0.6, w * 0.18, h * 0.2); c.fillStyle = '#ffffff'; c.fillRect(w * (x - 0.008), h * 0.58, w * 0.196, h * 0.03); }
  });
}

/** letras de caixa: a mesma pintura de fundo vazado em camadas, umas atrás das outras — vira letra com grossura */
export function letrasEmCaixa(texto: string, alto: number, fundo: number, frente: number, lado: number, camadas = 9): THREE.Group {
  const g = new THREE.Group(), px = 200;
  const medir = document.createElement('canvas').getContext('2d')!;
  medir.font = `900 ${px}px "Nunito", "Segoe UI", system-ui, sans-serif`;
  const larga = Math.ceil(medir.measureText(texto).width) + 40, h = Math.ceil(px * 1.02);
  const mapa = texturaDePlaca(`letras-em-caixa:${texto}`, larga, h, (c) => {
    c.clearRect(0, 0, larga, h);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff';
    escrever(c, texto, larga / 2, h * 0.54, px, larga, 900);
  });
  const l = (alto * larga) / h, passo = fundo / (camadas - 1);
  const material = (cor: number): THREE.MeshBasicMaterial => { const m = flat(cor, 1).clone(); m.map = mapa; m.alphaTest = 0.5; m.transparent = false; return m; };
  const planos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < camadas - 1; i++) planos.push(new THREE.PlaneGeometry(l, alto).translate(0, alto / 2, i * passo));
  const corpo = new THREE.Mesh(juntas(planos), material(lado)), cara = new THREE.Mesh(new THREE.PlaneGeometry(l, alto).translate(0, alto / 2, fundo), material(frente));
  corpo.name = 'letras:corpo'; cara.name = 'letras:cara';
  for (const m of [corpo, cara]) { m.userData.semSombra = true; g.add(m); }
  g.userData.largura = l;
  return g;
}

// ================================================================== a asa do telhado

/** o telhado é uma ASA: a beira da frente ondula, mais alta e mais para fora em cima da porta */
function formaDoTelhado(x: number, x0: number, x1: number): { z: number; y: number; grossura: number } {
  const porta = Math.exp(-(x * x) / 190), ponta = Math.max(0, 1 - (x - x0) / 9) + Math.max(0, 1 - (x1 - x) / 9);
  return { z: 3.5 + 1.7 * porta - ponta * 0.8, y: 9.1 + 1.45 * porta + 1.5 * ponta * ponta, grossura: 1.15 - 0.55 * Math.min(1, ponta) };
}

/** o perfil de asa entre a beira da frente (`c = 0`) e a de trás (`c = 1`): devolve a altura acima da corda */
const costas = (c: number): number => Math.sin(Math.PI * Math.pow(c, 0.55)) * 0.62;
const barriga = (c: number): number => -Math.sin(Math.PI * Math.pow(c, 0.7)) * 0.34;

/** uma das duas peles da asa, com o UV em metros */
function peleDaAsa(x0: number, x1: number, zTras: number, yTras: number, perfil: (c: number) => number, paraCima: boolean): THREE.BufferGeometry {
  const N = 44, C = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N, f = formaDoTelhado(x, x0, x1);
    for (let j = 0; j <= C; j++) {
      const c = Math.pow(j / C, 1.35), z = f.z + (zTras - f.z) * c, y = f.y + (yTras - f.y) * c + perfil(c) * f.grossura;
      pos.push(x, y, z);
      uv.push(x, z);
    }
  }
  const L = C + 1;
  for (let i = 0; i < N; i++) for (let j = 0; j < C; j++) {
    const a = i * L + j, b = a + 1, c = a + L, d = c + 1;
    if (paraCima) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (o sentido certo: a de cima olha para o céu)
  if ((g.attributes.normal.getY(Math.floor(g.attributes.normal.count / 2)) > 0) !== paraCima) {
    const i = g.index!;
    for (let k = 0; k < i.count; k += 3) { const t = i.getX(k + 1); i.setX(k + 1, i.getX(k + 2)); i.setX(k + 2, t); }
    g.computeVertexNormals();
  }
  return g;
}

export interface PlanoDoTerminal {
  /** de onde até onde a fachada vai, com a porta em `x = 0` */
  x0: number;
  x1: number;
  /** as colunas de copa na frente (a cena põe os colisores nelas) */
  colunas?: readonly number[];
  /** o nome em cima do pórtico */
  letras?: string;
}

/** a que distância do vidro ficam as colunas */
export const COLUNA_DO_TERMINAL = 2.7;

export function terminalPorFora({ x0, x1, colunas = [], letras = 'AEROPORTO' }: PlanoDoTerminal): THREE.Group {
  const g = new THREE.Group();
  const { vidro: H, meiaPorta: meia, altoDaPorta, fundo } = TERMINAL;
  // ------------------------------------------------ a pele de vidro: dois panos e a bandeira em cima da porta
  const mapa = saguaoAceso();
  const pano = (a: number, b: number, y0: number, y1: number): THREE.BufferGeometry => {
    const p = new THREE.PlaneGeometry(b - a, y1 - y0).translate((a + b) / 2, (y0 + y1) / 2, 0);
    const pos = p.attributes.position, uv = p.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 24, (pos.getY(i)) / H);
    return p;
  };
  const vidros = por(g, juntas([pano(x0, -meia, 0, H), pano(meia, x1, 0, H), pano(-meia, meia, altoDaPorta, H)]), toon(0xffffff, { mapa, glow: 0.22 }));
  vidros.name = 'vidro-do-terminal';
  // a lateral de quem vê da direita (a câmera de sempre vem de `+X`), e o fundo fechado
  const lado = pano(0, fundo, 0, H).rotateY(Math.PI / 2).translate(x1, 0, 0);
  por(g, lado, toon(0xffffff, { mapa, glow: 0.16 }));
  por(g, new THREE.BoxGeometry(x1 - x0 - 0.1, H, fundo - 0.2).translate((x0 + x1) / 2, H / 2, -fundo / 2 - 0.06 - 2.8), P.aeroParede);
  // ------------------------------------------------ o esqueleto: montantes, travessas e as aletas brancas
  const montante = new Lote(new THREE.BoxGeometry(0.09, H, 0.16), toon(P.aeroAluminio)), aleta = new Lote(new THREE.BoxGeometry(0.07, 1, 0.42), toon(P.aeroAco));
  const p = new V(), s = new V();
  for (let x = Math.ceil(x0 / 2) * 2; x <= x1 + 0.01; x += 2) {
    const naPorta = Math.abs(x) < meia;
    montante.por(null, p.set(x, naPorta ? altoDaPorta + (H - altoDaPorta) / 2 : H / 2, 0.05), Q0, s.set(1, naPorta ? (H - altoDaPorta) / H : 1, 1), 0xffffff);
    aleta.por(null, p.set(x, 6.1, 0.3), Q0, s.set(1, H - 6.1 + 1.9, 1), 0xffffff);
  }
  montante.montar(g);
  aleta.montar(g);
  const largo = x1 - x0, meio = (x0 + x1) / 2;
  for (const y of [5.15, H - 0.06]) por(g, new THREE.BoxGeometry(largo, 0.1, 0.13), P.aeroAluminio, meio, y, 0.06);
  for (const [a, b] of [[x0, -meia - 0.95], [meia + 0.95, x1]] as const) {
    por(g, new THREE.BoxGeometry(b - a, 0.09, 0.12), P.aeroAluminio, (a + b) / 2, 3.3, 0.06);
    // o rodapé de granito escuro, com o fio de luz correndo embaixo do vidro
    const rodape = comTextura(new THREE.BoxGeometry(b - a, 0.42, 0.34), granitoDoSaguao(2.4), P.aeroGranitoEscuro);
    rodape.position.set((a + b) / 2, 0.2, 0.1);
    g.add(rodape);
    por(g, new THREE.BoxGeometry(b - a, 0.035, 0.03), toon(P.aeroLuzQuente, { glow: 0.95 }), (a + b) / 2, 0.44, 0.28).userData.semSombra = true;
  }
  // ------------------------------------------------ o pórtico da porta: a moldura branca, funda, com a madeira por dentro
  const L = meia + 0.95, topo = 4.15, prof = 1.15;
  for (const k of [-1, 1]) {
    por(g, caixa(0.42, topo, prof + 0.3, 0.05, 2), P.aeroAco, k * (L + 0.02), topo / 2, prof / 2 - 0.12);
    const dentro = comTextura(new THREE.BoxGeometry(0.03, topo - 0.4, prof), ripado(0.6), P.aeroRipado);
    dentro.position.set(k * (L - 0.2), (topo - 0.4) / 2, prof / 2);
    g.add(dentro);
    const tapa = comTextura(new THREE.BoxGeometry(0.78, altoDaPorta + 0.72, 0.1), ripado(0.6), P.aeroRipado);
    tapa.position.set(k * (meia + 0.39), (altoDaPorta + 0.72) / 2, 0.02);
    g.add(tapa);
  }
  por(g, caixa(L * 2 + 0.5, 0.44, prof + 0.34, 0.06, 2), P.aeroAco, 0, topo - 0.02, prof / 2 - 0.1);
  const forro = comTextura(new THREE.BoxGeometry(L * 2 - 0.4, 0.04, prof), ripado(0.6), P.aeroRipado);
  forro.position.set(0, topo - 0.26, prof / 2);
  g.add(forro);
  const verga = comTextura(new THREE.BoxGeometry(meia * 2, topo - altoDaPorta - 0.2, 0.1), ripado(0.6), P.aeroRipado);
  verga.position.set(0, altoDaPorta + (topo - altoDaPorta - 0.2) / 2, 0.02);
  g.add(verga);
  por(g, new THREE.BoxGeometry(L * 2 - 0.5, 0.04, 0.05), toon(P.aeroLuzQuente, { glow: 0.95 }), 0, topo - 0.3, prof - 0.06).userData.semSombra = true;
  // o vestíbulo: o chão de granito, as paredes de madeira e o saguão aceso no fundo
  const chao = comTextura(new THREE.BoxGeometry(meia * 2, 0.02, 2.8), granitoDoSaguao(2.4), P.aeroGranito);
  chao.position.set(0, 0.004, -1.4);
  g.add(chao);
  por(g, new THREE.PlaneGeometry(meia * 2, altoDaPorta).translate(0, altoDaPorta / 2, -2.78), toon(0xffffff, { mapa: vestibuloAoFundo(), glow: 0.35 }));
  for (const k of [-1, 1]) {
    const m = comTextura(new THREE.BoxGeometry(0.06, altoDaPorta, 2.8), ripado(0.6), P.aeroRipado);
    m.position.set(k * (meia - 0.02), altoDaPorta / 2, -1.4);
    g.add(m);
  }
  por(g, new THREE.BoxGeometry(meia * 2, 0.06, 2.8), P.aeroParede, 0, altoDaPorta + 0.03, -1.4);
  // as letras em pé, em cima do pórtico
  const nome = letrasEmCaixa(letras, 0.98, 0.16, P.aeroMarca, P.aeroAluminio);
  nome.position.set(0, topo + 0.2, prof - 0.34);
  g.add(nome);
  // ------------------------------------------------ a asa: a pele branca, o forro de madeira e o fio de luz na beira
  const a0 = x0 - 4.5, a1 = x1 + 4.5, zTras = -fundo - 3, yTras = 8.7;
  por(g, peleDaAsa(a0, a1, zTras, yTras, costas, true), toon(P.aeroAco, { mapa: painelDeAluminio(3.6) }));
  por(g, peleDaAsa(a0, a1, zTras, yTras, barriga, false), toon(P.aeroRipado, { mapa: ripado(1.2) }));
  const beira: THREE.Vector3[] = [], luz: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) { const x = a0 + ((a1 - a0) * i) / 40, f = formaDoTelhado(x, a0, a1); beira.push(new V(x, f.y, f.z)); luz.push(new V(x, f.y - 0.16, f.z - 0.2)); }
  por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beira), 90, 0.11, 7), P.aeroAco);
  const fio = por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(luz), 90, 0.045, 5), toon(P.aeroLuzQuente, { glow: 1 }));
  fio.userData.semSombra = true;
  // as claraboias: três fitas de vidro escuro deitadas na pele
  for (const c of [0.34, 0.5, 0.66]) {
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= 30; i++) {
      const x = a0 + 7 + ((a1 - a0 - 14) * i) / 30, f = formaDoTelhado(x, a0, a1);
      for (const d of [-0.026, 0.026]) { const k = c + d; pos.push(x, f.y + (yTras - f.y) * k + costas(k) * f.grossura + 0.03, f.z + (zTras - f.z) * k); }
      if (i < 30) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    }
    const t = new THREE.BufferGeometry();
    t.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    t.setIndex(idx);
    t.computeVertexNormals();
    if (t.attributes.normal.getY(0) < 0) { const i = t.index!; for (let k = 0; k < i.count; k += 3) { const v = i.getX(k + 1); i.setX(k + 1, i.getX(k + 2)); i.setX(k + 2, v); } t.computeVertexNormals(); }
    por(g, t, P.aeroCourinoAzul);
  }
  // ------------------------------------------------ as colunas de copa, até o forro
  for (const x of colunas) {
    const f = formaDoTelhado(x, a0, a1), c = (f.z - COLUNA_DO_TERMINAL) / (f.z - zTras);
    const col = colunaArvore(f.y + (yTras - f.y) * c + barriga(c) * f.grossura - 0.02);
    col.position.set(x, 0, COLUNA_DO_TERMINAL);
    delete col.userData.peca;
    g.add(col);
  }
  // a luz que sai pela porta
  const poca = pocaDeLuz(3.4, P.aeroLuzQuente, 0.3);
  poca.position.set(0, 0.03, 1.9);
  g.add(poca);
  return pronta(g, 'terminal-por-fora');
}
