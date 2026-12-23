import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { brilhoEmLote, flat, toon } from '../../core/materials';
import { CAMADA_DO_REFLEXO, EspelhoDagua } from '../../core/espelhoDagua';
import { Vento } from '../../core/shaders';
import { AVENIDA_DO_AEROPORTO, PISTA } from '../../eventos/bebitoMobile/rota';
import { ALTO_DA_CALCADA, espelhoDaGuia, fita, type NaPista } from '../estrada';
import { fundirComoFundo } from '../fundir';
import { Lote } from '../lojaDeRoupas';
import { hex, por, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { agaves, pedrisco, type PeDePlanta } from '../plantasDeJardim';
import { asfalto, pisoDePlacas, sorteio, tapeteDeGrama } from '../texturasDeChao';
import { asa, torreDeControle } from './aviaoBebito';
import { caixa, comTextura, haste, juntas, pronta, vidro } from './kit';
import { agapantoEmFaixa, bolaAparada, capimEmFaixa, lavandaEmFaixa, materialDaSebe, sebeAparada } from './jardimPremium';
import { FIM_DA_AVENIDA, montarFimDaAvenida } from './fimDaAvenida';
import { bandeirola } from './mobiliario';
import { escrever, granitoDoSaguao, pictograma } from './texturasDoAeroporto';

/**
 * ============================================= A AVENIDA DO AEROPORTO
 *
 * Os últimos 350 m da viagem de carro até o aeroporto (`docs/VIAGEM-DOS-BEBITOS.md`,
 * pedido do Renan: "tem que ser algo chique com uma vibe premium, pois aeroporto é
 * coisa chique"): asfalto liso e escuro entre calçadas de granito com um fio de luz na
 * guia, palmeiras imperiais espelhadas num espelho d'água com jatos dançando, postes em
 * forma de asa, o pórtico de asas brancas na entrada e, do lado esquerdo, a PISTA DE
 * POUSO inteira, com as luzes, a biruta e a cerca baixa que deixa ver tudo.
 *
 * MORA NUM QUADRO PRÓPRIO: `x` é o lado (positivo à direita de quem VAI para o
 * aeroporto) e `z` são os metros até o fim da avenida (0 é o terminal, 350 o pórtico).
 * A viagem de ida e a de volta usam a mesma avenida: a cena só vira o quadro.
 */

const V = THREE.Vector3;
const Q0 = new THREE.Quaternion();
const CIMA = new V(0, 1, 0);

/**
 * A PISTA DE POUSO, em metros do quadro: ela passa por cima da avenida (é por ali que o
 * avião vem) e se afasta para a esquerda. `cabeceira` é onde ela começa, `toque` onde os
 * pneus encostam, `fim` até onde ela vai; `espera` é a pista de táxi de quem aguarda para
 * decolar, e `saida` a de quem pousou, as duas do lado de lá.
 */
export const POUSO = { x0: -50.4, inclina: 0.21, meia: 8.5, cabeceira: 143, toque: 127, fim: -170, espera: 152, saida: 58, recuo: -37 } as const;
/** o meio da pista de pouso na altura `z` */
export const eixoDoPouso = (z: number): number => POUSO.x0 + POUSO.inclina * z;
/** o giro (em Y) de uma peça de nariz no `+Z` que pousa: ela anda para o `−z` do quadro */
export const RUMO_DO_POUSO = Math.atan2(-POUSO.inclina, -1);

/** o espelho d'água: os dois tanques (com a pracinha da faixa no meio), o lado e a largura */
export const TANQUES = { x: 12.6, meia: 2.2, trechos: [[48, 214], [250, 318]] as ReadonlyArray<readonly [number, number]>, agua: 0.13 } as const;

// ================================================================ o trecho de pista

/**
 * O TRECHO PREMIUM: a mesma largura do trecho de sempre (`trechoDeEstrada`), com asfalto
 * mais escuro e liso, calçada de placas de granito, a guia clara com o fio de luz embutido
 * e os olhos de gato no meio.
 */
export function trechoPremium(naPista: NaPista, s0: number, s1: number): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'trecho-premium';
  const { meia, calcada } = PISTA;
  const malha = (geo: THREE.BufferGeometry, mat: THREE.Material, ordem = 0): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.userData.semSombra = true;
    m.receiveShadow = true;
    m.renderOrder = ordem;
    g.add(m);
    return m;
  };
  malha(fita(naPista, s0, s1, -meia, meia, 0.02), toon(P.aeroPista, { mapa: asfalto() }));
  const pedra: THREE.BufferGeometry[] = [], guia: THREE.BufferGeometry[] = [], fio: THREE.BufferGeometry[] = [], beira: THREE.BufferGeometry[] = [];
  for (const lado of [-1, 1]) {
    const de = meia + 0.34, ate = meia + calcada;
    pedra.push(fita(naPista, s0, s1, lado > 0 ? de : 0.28 - ate, lado > 0 ? ate - 0.28 : -de, ALTO_DA_CALCADA));
    beira.push(fita(naPista, s0, s1, lado > 0 ? ate - 0.28 : -ate, lado > 0 ? ate : 0.28 - ate, ALTO_DA_CALCADA));
    guia.push(fita(naPista, s0, s1, lado > 0 ? meia : -de, lado > 0 ? de : -meia, ALTO_DA_CALCADA + 0.006));
    guia.push(espelhoDaGuia(naPista, s0, s1, lado * meia, 0.02, ALTO_DA_CALCADA + 0.006));
    fio.push(fita(naPista, s0, s1, lado * (meia + 0.13) - 0.035, lado * (meia + 0.13) + 0.035, ALTO_DA_CALCADA + 0.012));
  }
  malha(mergeGeometries(pedra), toon(P.aeroGranito, { mapa: granitoDoSaguao(2.4) }));
  malha(mergeGeometries(guia), toon(P.aeroVasoBranco));
  malha(mergeGeometries(beira), toon(P.aeroGranitoEscuro, { mapa: granitoDoSaguao(2.4) }));
  malha(mergeGeometries(fio), toon(P.aeroLuzQuente, { glow: 0.85 }), 1);
  const tinta: THREE.BufferGeometry[] = [];
  for (const lado of [-1, 1]) tinta.push(fita(naPista, s0, s1, lado * (meia - 0.3) - 0.06, lado * (meia - 0.3) + 0.06, 0.03));
  for (let s = Math.ceil(s0 / 6) * 6; s < s1; s += 6) tinta.push(fita(naPista, s, Math.min(s1, s + 3), -0.07, 0.07, 0.03, 1.5));
  malha(mergeGeometries(tinta), toon(P.metalWhite, { decal: true }), 2);
  const olhos: THREE.BufferGeometry[] = [];
  for (let s = Math.ceil(s0 / 6) * 6 + 4.5; s < s1; s += 6) {
    const p = naPista(s, 0, 0.035);
    olhos.push(new THREE.BoxGeometry(0.16, 0.035, 0.11).translate(p.x, p.y, p.z));
  }
  if (olhos.length) malha(mergeGeometries(olhos), toon(P.aeroPlaca, { glow: 0.7 }));
  return g;
}

// ============================================================= a palmeira imperial

/** a altura de uma palmeira imperial de escala 1, em metros */
export const ALTO_DA_PALMEIRA = 9.4;

/**
 * A PALMEIRA IMPERIAL: o tronco liso e claro, um tico barrigudo, o palmito verde e a coroa
 * de folhas arqueadas com os folíolos dos dois lados. Uma geometria só, de altura 1 (o
 * vento pesa pela altura), com a cor nos vértices.
 */
function geoPalmeiraImperial(): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], cor: number[] = [];
  const c = new THREE.Color();
  const vertice = (p: THREE.Vector3, n: THREE.Vector3, hexa: number, k = 1): void => {
    pos.push(p.x, p.y, p.z);
    nor.push(n.x, n.y, n.z);
    c.setHex(hexa);
    cor.push(c.r * k, c.g * k, c.b * k);
  };
  // o tronco e o palmito: anéis, com a marca de cada folha que caiu
  const perfil: Array<[number, number, number]> = [
    [0, 0.44, P.aeroPalmeiraTronco], [0.22, 0.35, P.aeroPalmeiraTronco], [0.9, 0.29, P.aeroPalmeiraAnel], [0.98, 0.29, P.aeroPalmeiraTronco],
    [1.9, 0.29, P.aeroPalmeiraAnel], [1.98, 0.29, P.aeroPalmeiraTronco], [2.9, 0.31, P.aeroPalmeiraAnel], [2.98, 0.31, P.aeroPalmeiraTronco],
    [3.9, 0.31, P.aeroPalmeiraAnel], [3.98, 0.31, P.aeroPalmeiraTronco], [4.9, 0.28, P.aeroPalmeiraAnel], [4.98, 0.28, P.aeroPalmeiraTronco],
    [5.9, 0.235, P.aeroPalmeiraAnel], [5.96, 0.21, P.aeroPalmito], [6.25, 0.25, P.aeroPalmito], [7.35, 0.13, P.aeroPalmito],
  ];
  const G = 9;
  for (let i = 0; i < perfil.length - 1; i++) {
    const [y0, r0, c0] = perfil[i], [y1, r1, c1] = perfil[i + 1];
    for (let j = 0; j < G; j++) {
      const a = (j / G) * Math.PI * 2, b = ((j + 1) / G) * Math.PI * 2;
      const na = new V(Math.cos(a), 0, Math.sin(a)), nb = new V(Math.cos(b), 0, Math.sin(b));
      const p = (n: THREE.Vector3, r: number, y: number): THREE.Vector3 => new V(n.x * r, y, n.z * r);
      for (const [q, n, h] of [[p(na, r0, y0), na, c0], [p(na, r1, y1), na, c1], [p(nb, r1, y1), nb, c1], [p(na, r0, y0), na, c0], [p(nb, r1, y1), nb, c1], [p(nb, r0, y0), nb, c0]] as Array<[THREE.Vector3, THREE.Vector3, number]>) vertice(q, n, h);
    }
  }
  // a coroa: as folhas novas quase em pé no meio, as de fora arqueadas até pender
  const folhas = 15;
  for (let f = 0; f < folhas; f++) {
    const giro = f * 2.39996, k = f / (folhas - 1);
    const sobe = 1.32 - k * 1.45, comprida = 2.35 + Math.sin(f * 1.7) * 0.18;
    const fora = new V(Math.cos(giro), 0, Math.sin(giro)), lado = new V(-Math.sin(giro), 0, Math.cos(giro));
    const no = (t: number): THREE.Vector3 => {
      // a nervura: sai no ângulo dela e o peso a dobra
      const x = comprida * t * Math.cos(sobe) + comprida * t * t * 0.2 * Math.max(0, sobe);
      const y = comprida * t * Math.sin(sobe) - comprida * t * t * (0.52 + 0.25 * k);
      return new V(fora.x * x, 7.28 + y, fora.z * x);
    };
    const passos = 6;
    for (let i = 0; i < passos; i++) {
      const a = no(i / passos), b = no((i + 1) / passos), l = 0.045 * (1 - (i / passos) * 0.7);
      const n = CIMA;
      const q = [a.clone().addScaledVector(lado, -l), a.clone().addScaledVector(lado, l), b.clone().addScaledVector(lado, l * 0.8), b.clone().addScaledVector(lado, -l * 0.8)];
      for (const m of [q[0], q[1], q[2], q[0], q[2], q[3]]) vertice(m, n, P.aeroPalmaClara, 0.96);
    }
    const pares = 13;
    for (let i = 0; i < pares; i++) {
      const t = 0.13 + (i / (pares - 1)) * 0.85;
      const raiz = no(t), adiante = no(Math.min(1, t + 0.06)).sub(no(t - 0.06)).normalize();
      const tam = 0.62 * Math.pow(Math.sin(Math.PI * (0.16 + t * 0.78)), 0.7);
      for (const s of [-1, 1]) {
        const larga = 0.085;
        const ponta = raiz.clone().addScaledVector(lado, s * tam * 0.86).addScaledVector(adiante, tam * 0.5);
        ponta.y -= tam * (0.18 + 0.4 * k);
        const r0 = raiz.clone().addScaledVector(adiante, -larga), r1 = raiz.clone().addScaledVector(adiante, larga);
        const n = new V().subVectors(ponta, r0).cross(new V().subVectors(r1, r0)).normalize();
        if (n.y < 0) n.negate();
        n.multiplyScalar(0.55).addScaledVector(CIMA, 0.62).normalize();
        const tom = i % 2 ? 1 : 0.9;
        const base = k < 0.25 ? P.aeroPalmaClara : P.aeroPalmaFunda;
        const quina: Array<[THREE.Vector3, number, number]> = [[r0, base, tom], [r1, base, tom], [ponta, P.aeroPalmaClara, tom]];
        for (const [q, h, m] of quina) vertice(q, n, h, m);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.scale(1 / ALTO_DA_PALMEIRA, 1 / ALTO_DA_PALMEIRA, 1 / ALTO_DA_PALMEIRA);
  return geo;
}

let palmeira: THREE.BufferGeometry | null = null;

/** um LOTE de palmeiras imperiais (uma malha para todas), com um tico de vento na coroa */
export function palmeirasImperiais(pes: readonly PeDePlanta[], vento: Vento): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'palmeiras-imperiais';
  palmeira ??= geoPalmeiraImperial();
  const lote = new Lote(palmeira, vento.material(0xffffff, { corPorVertice: true }));
  const q = new THREE.Quaternion();
  pes.forEach((pe, i) => {
    const rnd = sorteio(9100 + Math.round((pe.semente ?? i) * 173));
    q.setFromAxisAngle(CIMA, rnd() * Math.PI * 2);
    lote.por(null, new V(pe.x, 0, pe.z), q, ALTO_DA_PALMEIRA * (pe.escala ?? 1), rnd() < 0.5 ? 0xffffff : 0xf4f1e6);
  });
  lote.montar(g);
  return g;
}

// ==================================================================== o poste em asa

/** o POSTE DE ASA: o mastro fino e duas asas abertas, com o fio de luz por baixo de cada uma (6,3 m) */
export function posteAsa(): THREE.Group {
  const g = new THREE.Group();
  haste(g, P.aeroGranitoEscuro, 0.24, 0.12, 0, 0, 0, 18, 0.21);
  haste(g, P.aeroAluminio, 0.15, 0.1, 0, 0.12, 0, 16, 0.13);
  haste(g, P.aeroAco, 0.1, 5.7, 0, 0.2, 0, 12, 0.055);
  for (const s of [-1, 1]) {
    por(g, asa([
      { o: new V(s * 0.0, 5.86, 0.3), corda: 0.56, grossura: 0.16 },
      { o: new V(s * 1.05, 6.06, 0.2), corda: 0.42, grossura: 0.11 },
      { o: new V(s * 2.05, 6.42, 0.02), corda: 0.2, grossura: 0.06 },
    ], CIMA), P.aeroAco);
    por(g, asa([
      { o: new V(s * 2.03, 6.42, 0.02), corda: 0.2, grossura: 0.05 },
      { o: new V(s * 2.16, 6.72, -0.1), corda: 0.1, grossura: 0.03 },
    ], new V(-s, 0.2, 0).normalize()), P.aeroCoral);
    const luz = por(g, new THREE.BoxGeometry(1.2, 0.03, 0.1), toon(P.aeroLuzQuente, { glow: 0.9 }), s * 0.82, 5.95, 0.06);
    luz.rotation.z = s * 0.22;
    luz.userData.semSombra = true;
  }
  por(g, new THREE.SphereGeometry(0.09, 12, 9), P.aeroCoral, 0, 5.98, 0.06);
  return pronta(g, 'poste-asa');
}

// ================================================================= o pórtico de asas

/**
 * O PÓRTICO: duas asas brancas de um lado e do outro da avenida, cada uma um leque de cinco
 * penas de aço, da mais alta (na beira da pista) à mais baixa, com a ponta coral e um fio de
 * luz subindo pelo bordo. Quem chega passa no meio, como quem passa entre as asas abertas.
 */
export function porticoDeAsas(): THREE.Group {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const base = comTextura(caixa(5.6, 0.7, 2.6, 0.08, 2), granitoDoSaguao(2.4), P.aeroGranitoEscuro);
    base.position.set(s * 9.6, 0.35, -0.6);
    g.add(base);
    por(g, caixa(5.8, 0.1, 2.8, 0.04, 1), P.aeroAco, s * 9.6, 0.72, -0.6);
    for (let i = 0; i < 5; i++) {
      const alto = 14.2 - i * 2.35, x = 7.6 + i * 0.98, abre = 0.5 + i * 0.95, recua = i * 0.34;
      const corda = 1.75 - i * 0.16;
      const secoes = [0, 0.3, 0.62, 0.88, 1].map((t) => ({
        o: new V(s * (x + abre * t * t * 1.6), 0.6 + alto * t, 0.55 - recua + 0.35 * t - 0.9 * t * t * t),
        corda: corda * (1 - 0.72 * t * t), grossura: 0.34 * (1 - 0.6 * t),
      }));
      // a pena é uma asa em pé: a grossura vai de lado, com a face larga virada para quem chega
      const pena = new THREE.Group();
      por(pena, asa(secoes, new V(s, 0.12, 0).normalize()), P.aeroAco);
      const ponta = secoes[4], quase = secoes[3];
      por(pena, asa([
        { o: quase.o.clone().lerp(ponta.o, 0.35), corda: quase.corda * 0.82, grossura: quase.grossura * 1.12 },
        { o: ponta.o.clone().addScaledVector(CIMA, 0.05), corda: ponta.corda * 1.02, grossura: ponta.grossura * 1.12 },
      ], new V(s, 0.12, 0).normalize()), i % 2 ? P.aeroMarcaClara : P.aeroCoral);
      const fio = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(secoes.slice(0, 4).map((e) => e.o.clone().add(new V(-s * 0.02, 0, 0.03)))), 14, 0.028, 5);
      const luz = por(pena, fio, toon(P.aeroLuzQuente, { glow: 0.95 }));
      luz.userData.semSombra = true;
      // de lado ela é um fio: gira para a face larga olhar para a avenida
      const eixo = new V(s * x, 0, 0);
      pena.position.copy(eixo);
      pena.rotation.y = s * 0.95;
      for (const m of pena.children) m.position.sub(eixo);
      g.add(pena);
    }
  }
  return pronta(g, 'portico-de-asas');
}

/** o muro baixo de granito com AEROPORTO em letras de aço, a luz saindo por trás delas */
export function letreiroDaAvenida(): THREE.Group {
  const g = new THREE.Group();
  const muro = comTextura(caixa(8.2, 1.5, 0.55, 0.05, 2), granitoDoSaguao(2.4), P.aeroGranito);
  muro.position.y = 0.75;
  g.add(muro);
  por(g, caixa(8.6, 0.14, 0.8, 0.04, 1), P.aeroGranitoEscuro, 0, 0.07, 0);
  const face = texturaDePlaca('aero-letreiro-da-avenida', 2048, 340, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.shadowColor = 'rgba(255,214,140,0.95)';
    c.shadowBlur = 34;
    c.fillStyle = hex(P.aeroMarca);
    escrever(c, 'AEROPORTO', w * 0.56, h * 0.52, 230, w * 0.8, 900);
    pictograma(c, 'decolagem', w * 0.04, h * 0.14, h * 0.72, hex(P.aeroCoral), 'rgba(0,0,0,0)');
  });
  const letras = por(g, new THREE.PlaneGeometry(7.6, 1.26), flat(0xffffff, 0.999).clone(), 0, 0.82, 0.285);
  (letras.material as THREE.MeshBasicMaterial).map = face;
  letras.userData.semSombra = true;
  letras.name = 'letras-da-avenida';
  const fio = por(g, new THREE.BoxGeometry(8.0, 0.04, 0.05), toon(P.aeroLuzQuente, { glow: 0.9 }), 0, 1.53, 0.2);
  fio.userData.semSombra = true;
  return pronta(g, 'letreiro-da-avenida');
}

// =============================================================== a placa por cima da via

/**
 * O PÓRTICO DE SINALIZAÇÃO da via expressa: a viga branca de lado a lado e a placa grafite acesa. A beira de baixo fica a
 * 7 m: a câmera de perseguição passa a 4,7 m do chão (6,4 no celular em pé) e atravessaria uma placa mais baixa.
 */
export function placaSobreAVia(titulo: string, linhas: ReadonlyArray<readonly [Parameters<typeof pictograma>[1], string]>): THREE.Group {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    haste(g, P.aeroGranitoEscuro, 0.3, 0.16, s * 6.9, 0, 0, 16);
    haste(g, P.aeroAco, 0.18, 9.9, s * 6.9, 0.14, 0, 14, 0.12);
  }
  por(g, caixa(14.2, 0.26, 0.26, 0.06, 1), P.aeroAco, 0, 10.02, 0);
  por(g, caixa(14.0, 0.09, 0.09, 0.03, 1), P.aeroCoral, 0, 9.78, 0.02);
  const mapa = texturaDePlaca(`aero-placa-da-via:${titulo}`, 1536, 420, (c, w, h) => {
    c.fillStyle = hex(P.aeroGrafite);
    c.fillRect(0, 0, w, h);
    c.fillStyle = hex(P.aeroMarcaClara);
    c.fillRect(0, h - 14, w, 14);
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillStyle = '#ffffff';
    pictograma(c, 'decolagem', 60, 46, 150, hex(P.aeroPlaca), hex(P.aeroGrafite));
    escrever(c, titulo, 250, 124, 132, w - 320, 900);
    c.fillStyle = 'rgba(255,255,255,0.25)';
    c.fillRect(60, 224, w - 120, 4);
    linhas.forEach(([icone, texto], i) => {
      const x = 70 + i * ((w - 120) / linhas.length);
      pictograma(c, icone, x, 268, 88, hex(P.aeroPlaca), hex(P.aeroGrafite));
      c.fillStyle = '#ffffff';
      escrever(c, texto, x + 110, 316, 60, (w - 120) / linhas.length - 130, 700);
    });
  });
  por(g, caixa(8.6, 2.5, 0.16, 0.06, 2), P.aeroGrafite, 1.4, 8.28, 0);
  const face = por(g, new THREE.PlaneGeometry(8.4, 2.297), toon(0xffffff, { mapa, glow: 0.16 }), 1.4, 8.28, 0.095);
  face.userData.semSombra = true;
  for (const x of [-1.6, 4.4]) por(g, new THREE.BoxGeometry(0.08, 0.5, 0.08), P.aeroAluminio, x, 9.72, 0);
  return pronta(g, 'placa-sobre-a-via');
}

/** onde o carro para antes da faixa da avenida: mais atrás que nas outras, para quem atravessa aparecer por cima do capô */
export const RECUO_DA_FAIXA = 7.2;

/** a FAIXA DA AVENIDA: as barras brancas num tapete de granito, de calçada a calçada, e a linha de parar lá atrás */
export function faixaPremium(naPista: NaPista, s: number): THREE.Group {
  const g = new THREE.Group();
  const poe = (geos: THREE.BufferGeometry[], mat: THREE.Material, ordem: number): void => {
    const m = new THREE.Mesh(mergeGeometries(geos), mat);
    m.renderOrder = ordem;
    m.userData.semSombra = true;
    g.add(m);
  };
  const meia = PISTA.meia - 0.12;
  poe([fita(naPista, s - 2.1, s + 2.1, -meia, meia, 0.03, 1.4)], toon(P.aeroGranitoEscuro, { mapa: granitoDoSaguao(2.4), decal: true }), 3);
  const barras: THREE.BufferGeometry[] = [], vao = (meia * 2 - 0.3) / 8;
  for (let k = 0; k < 8; k++) { const l = -meia + 0.15 + (k + 0.5) * vao; barras.push(fita(naPista, s - 1.75, s + 1.75, l - vao * 0.3, l + vao * 0.3, 0.033, 1.2)); }
  barras.push(fita(naPista, s - RECUO_DA_FAIXA - 0.22, s - RECUO_DA_FAIXA + 0.22, -PISTA.meia + 0.3, PISTA.meia - 0.3, 0.033, 1));
  poe(barras, toon(P.aeroTaxi, { decal: true }), 4);
  g.userData.peca = 'faixa-premium';
  return g;
}

// ================================================================== a pista de pouso

/** uma tira de pista (retângulo no quadro da pista de pouso): `u` ao longo (z do quadro), `v` de lado */
function tiraDaPista(u0: number, u1: number, v0: number, v1: number): THREE.BufferGeometry {
  // o lado certo é o perpendicular ao rumo da pista
  const n = 1 / Math.hypot(1, POUSO.inclina), dx = n, dz = -POUSO.inclina * n;
  const p = (u: number, v: number): [number, number, number] => [eixoDoPouso(u) + v * dx, 0, u + v * dz];
  const a = p(u0, v0), b = p(u0, v1), c = p(u1, v1), d = p(u1, v0);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([v0, u0, v1, u0, v1, u1, v0, u0, v1, u1, v0, u1], 2));
  geo.computeVertexNormals();
  // (a face tem que olhar para cima, seja qual for a ordem dos cantos)
  if (geo.attributes.normal.getY(0) < 0) {
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...c, ...b, ...a, ...d, ...c], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([v0, u0, v1, u1, v1, u0, v0, u0, v0, u1, v1, u1], 2));
    geo.computeVertexNormals();
  }
  return geo;
}

/** o ponto do mundo (no quadro) a `u` ao longo e `v` de lado da pista de pouso */
export function naPistaDePouso(u: number, v: number, y = 0): THREE.Vector3 {
  const n = 1 / Math.hypot(1, POUSO.inclina);
  return new V(eixoDoPouso(u) + v * n, y, u - v * POUSO.inclina * n);
}

/** o número da cabeceira: 15, com o risco e a letra de pista de verdade */
function numeroDaPista(): THREE.CanvasTexture {
  return texturaDePlaca('aero-numero-da-pista', 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#ffffff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `900 ${h * 0.94}px "Arial Narrow", "Nunito", sans-serif`;
    c.fillText('15', w / 2, h * 0.54, w * 0.96);
  });
}

/** a BIRUTA: o mastro listrado e a manga de vento, no grupo `biruta` que a avenida balança */
export function biruta(): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) haste(g, i % 2 ? P.aeroTaxi : P.aeroCoral, 0.07, 0.7, 0, i * 0.7, 0, 10);
  const pano = new THREE.Group();
  pano.name = 'biruta';
  pano.position.y = 4.1;
  const manga = [[0.44, 0], [0.4, 0.55], [0.35, 1.1], [0.29, 1.65], [0.22, 2.2]] as const;
  for (let i = 0; i < 4; i++) {
    const geo = new THREE.CylinderGeometry(manga[i + 1][0], manga[i][0], 0.56, 14, 1, true).rotateX(Math.PI / 2).translate(0, -i * i * 0.03, manga[i][1] + 0.3);
    por(pano, geo, toon(i % 2 ? P.aeroTaxi : P.aeroCoral, { doubleSide: true }));
  }
  const aro = por(pano, new THREE.TorusGeometry(0.44, 0.03, 6, 20), P.aeroAluminio, 0, 0, 0.02);
  aro.userData.semSombra = true;
  g.add(pano);
  return pronta(g, 'biruta-do-aeroporto');
}

/** o HANGAR branco de teto curvo, com o portão aberto e a oficina acesa pintada lá dentro (24 m de frente) */
export function hangar(): THREE.Group {
  const g = new THREE.Group();
  const L = 24, F = 17, A = 6.2;
  const arco = new THREE.Shape();
  arco.moveTo(-L / 2, 0);
  arco.lineTo(-L / 2, A);
  arco.quadraticCurveTo(0, A + 5.2, L / 2, A);
  arco.lineTo(L / 2, 0);
  arco.lineTo(L / 2 - 1.6, 0);
  arco.lineTo(L / 2 - 1.6, A - 0.4);
  arco.quadraticCurveTo(0, A + 2.6, -L / 2 + 1.6, A - 0.4);
  arco.lineTo(-L / 2 + 1.6, 0);
  arco.closePath();
  por(g, new THREE.ExtrudeGeometry(arco, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 1, curveSegments: 16 }), P.aeroParede, 0, 0, 0);
  const teto: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14; teto.push(new THREE.Vector2(-L / 2 + L * t, A + (1 - t) * t * 2 * 5.2 + 0.05)); }
  const casca = new THREE.BufferGeometry(), pos: number[] = [];
  for (let i = 0; i < teto.length - 1; i++) {
    const a = teto[i], b = teto[i + 1];
    pos.push(a.x, a.y, 0.3, b.x, b.y, 0.3, b.x, b.y, -F, a.x, a.y, 0.3, b.x, b.y, -F, a.x, a.y, -F);
  }
  casca.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  casca.computeVertexNormals();
  casca.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  por(g, casca, toon(P.aeroAluminio, { doubleSide: true }));
  for (const s of [-1, 1]) por(g, new THREE.BoxGeometry(0.4, A, F), P.aeroParede, s * (L / 2 - 0.2), A / 2, -F / 2);
  const dentro = texturaDePlaca('aero-dentro-do-hangar', 1024, 384, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#5f7480'); gr.addColorStop(0.7, '#93a7b0'); gr.addColorStop(1, '#c9d0d2');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,244,214,0.9)';
    for (let i = 0; i < 6; i++) c.fillRect(60 + i * 160, 40, 90, 12);
    c.strokeStyle = 'rgba(40,55,64,0.45)'; c.lineWidth = 6;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h * 0.86); c.stroke(); }
    // o avião na oficina, de nariz para fora: a frente redonda, as asas e os dois motores
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w / 2, h * 0.52, 92, 96, 0, 0, 7); c.fill();
    c.fillStyle = hex(P.aeroMarca); c.beginPath(); c.ellipse(w / 2, h * 0.52, 92, 96, 0, 0.35, Math.PI - 0.35); c.fill();
    c.fillStyle = '#1d2b35'; c.beginPath(); c.roundRect(w / 2 - 52, h * 0.4, 104, 26, 12); c.fill();
    c.fillStyle = '#eef2f3'; c.beginPath(); c.moveTo(w / 2 - 80, h * 0.66); c.lineTo(80, h * 0.54); c.lineTo(80, h * 0.58); c.lineTo(w / 2 - 60, h * 0.76); c.fill();
    c.beginPath(); c.moveTo(w / 2 + 80, h * 0.66); c.lineTo(w - 80, h * 0.54); c.lineTo(w - 80, h * 0.58); c.lineTo(w / 2 + 60, h * 0.76); c.fill();
    for (const x of [w * 0.27, w * 0.73]) { c.fillStyle = hex(P.aeroMarca); c.beginPath(); c.arc(x, h * 0.76, 46, 0, 7); c.fill(); c.fillStyle = '#1c2127'; c.beginPath(); c.arc(x, h * 0.76, 34, 0, 7); c.fill(); }
  });
  const fundo = por(g, new THREE.PlaneGeometry(L - 3, A + 1.6), toon(0xffffff, { mapa: dentro, glow: 0.12 }), 0, (A + 1.6) / 2, -0.9);
  fundo.userData.semSombra = true;
  por(g, caixa(L + 0.6, 0.5, 0.9, 0.08, 1), P.aeroMarca, 0, 0.25, 0.3);
  return pronta(g, 'hangar');
}

/** a antena do RADAR, que gira: o pé, a caixa e a grelha curva, no grupo `radar` */
export function radar(): THREE.Group {
  const g = new THREE.Group();
  haste(g, P.aeroAco, 0.6, 5.2, 0, 0, 0, 14, 0.42);
  por(g, caixa(1.5, 0.6, 1.5, 0.1, 2), P.aeroAluminio, 0, 5.4, 0);
  const cabeca = new THREE.Group();
  cabeca.name = 'radar';
  cabeca.position.y = 5.7;
  const prato = new THREE.CylinderGeometry(2.2, 2.2, 1.5, 18, 1, true, -0.85, 1.7);
  por(cabeca, prato, toon(P.aeroCoral, { doubleSide: true }), 0, 0.95, -1.5);
  por(cabeca, new THREE.BoxGeometry(0.12, 0.12, 1.5), P.aeroAluminio, 0, 0.5, 0.2);
  por(cabeca, caixa(0.3, 0.3, 0.4, 0.06, 1), P.aeroAco, 0, 0.62, 0.95);
  g.add(cabeca);
  return pronta(g, 'radar-do-aeroporto');
}

// ================================================================ os jatos de água

/**
 * OS JATOS: uma fila de fios de água no meio de cada tanque, subindo e descendo numa onda que
 * corre pela avenida no sentido do terminal. Um lote só, e cada queda pinga no espelho.
 */
export class Jatos {
  readonly malha: THREE.InstancedMesh;
  private readonly m = new THREE.Matrix4();
  private readonly e = new V();
  private readonly p = new V();
  private quando = 0;
  /** `alto` encolhe ou estica a fila toda; `base` é a altura da água de onde eles saem */
  constructor(private readonly pontos: ReadonlyArray<readonly [number, number]>, private readonly alto = 1, private readonly base: number = TANQUES.agua) {
    // o fio: fino embaixo, abrindo num penacho de gotas no alto
    const geos: THREE.BufferGeometry[] = [torneado([[0.035, 0], [0.03, 0.5], [0.05, 0.8], [0.085, 0.93], [0.04, 1.0], [0, 1.01]], 8)];
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05, r = 0.11 + (i % 2) * 0.06;
      geos.push(new THREE.SphereGeometry(0.03, 5, 4).scale(1, 1.8, 1).translate(Math.cos(a) * r, 0.86 - (i % 3) * 0.14, Math.sin(a) * r));
    }
    this.malha = new THREE.InstancedMesh(juntas(geos), flat(0xf3fcff, 0.72), Math.max(1, pontos.length));
    this.malha.count = pontos.length;
    this.malha.frustumCulled = false;
    this.malha.userData.semSombra = true;
    this.malha.renderOrder = 4;
    this.malha.name = 'jatos-dagua';
    this.update(0, 0, null);
  }
  /** `perto` diz de onde pode cair um pingo na água; `aVista`, quais jatos se desenham (os outros nem entram no lote) */
  update(dt: number, tempo: number, agua: EspelhoDagua | null, perto?: (z: number) => boolean, aVista?: (z: number) => boolean): void {
    let n = 0;
    this.pontos.forEach(([x, z], i) => {
      if (aVista && !aVista(z)) return;
      const onda = 0.5 + 0.5 * Math.sin(tempo * 1.5 + z * 0.16);
      const alto = (0.5 + 1.75 * onda * onda + 0.12 * Math.sin(tempo * 7 + i)) * this.alto;
      this.m.makeScale(1 + onda * 0.35, alto, 1 + onda * 0.35).setPosition(this.p.set(x, this.base, z));
      this.malha.setMatrixAt(n++, this.m);
    });
    this.malha.count = n;
    this.malha.instanceMatrix.needsUpdate = true;
    this.quando -= dt;
    if (agua && this.quando <= 0) {
      this.quando = 0.55;
      // um pingo de cada vez, sorteado entre os que estão perto de quem passa
      const vivos = perto ? this.pontos.filter(([, z]) => perto(z)) : this.pontos;
      const alvo = vivos[Math.floor((Math.sin(tempo * 91.7) * 0.5 + 0.5) * vivos.length) % Math.max(1, vivos.length)];
      if (alvo) {
        this.e.set(alvo[0], 0, alvo[1]).applyMatrix4(this.malha.matrixWorld);
        agua.pingar(this.e.x + Math.sin(tempo * 13) * 0.25, this.e.z + Math.cos(tempo * 17) * 0.25, 0.9);
      }
    }
  }
}

// ===================================================================== a avenida toda

export interface AvenidaMontada {
  readonly group: THREE.Group;
  /** os pedaços que a cena liga e desliga pela distância: de `z0` a `z1` do quadro */
  readonly trechos: ReadonlyArray<{ grupo: THREE.Object3D; z0: number; z1: number }>;
  readonly agua: EspelhoDagua;
  /** `zDoCarro` são os metros até o fim da avenida */
  update(dt: number, zDoCarro: number): void;
}

/** um retângulo deitado, com o UV em metros */
export const laje = (x0: number, x1: number, z0: number, z1: number): THREE.BufferGeometry => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
  return g;
};
/** quem pinta o chão de um grupo: cada chamada é um decalque, na ordem dada */
const pintor = (group: THREE.Group) => (geos: THREE.BufferGeometry[], mat: THREE.Material, y: number, ordem: number): THREE.Mesh => {
  const m = new THREE.Mesh(mergeGeometries(geos), mat);
  m.position.y = y;
  m.renderOrder = ordem;
  m.receiveShadow = true;
  m.userData.semSombra = true;
  group.add(m);
  return m;
};

/**
 * A PISTA DE POUSO inteira (o asfalto, a tinta, as pistas de táxi, a borracha dos pneus, o número e as luzes), no quadro da
 * avenida. É a mesma na estrada e no mirante do estacionamento (`scenes/estacionamentoDoAeroporto.ts`), que só a põe noutro lugar.
 */
export function montarPistaDePouso(): { group: THREE.Group; update(dt: number): void } {
  const group = new THREE.Group();
  group.name = 'pista-de-pouso';
  const chao = pintor(group), rnd = sorteio(1503), { meia, cabeceira, fim } = POUSO;
  chao([tiraDaPista(cabeceira + 20, fim - 20, -meia - 7, meia + 4.5)], toon(P.grassDark, { mapa: tapeteDeGrama(9), decal: true }), 0.004, 2);
  chao([tiraDaPista(cabeceira + 4, fim, -meia, meia), tiraDaPista(POUSO.espera + 8, POUSO.espera - 8, -52, 0.5 - meia), tiraDaPista(POUSO.saida + 9, POUSO.saida - 9, -40, 0.5 - meia)], toon(P.aeroAsfalto, { mapa: asfalto(5), decal: true }), 0.007, 3);
  const tinta: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) tinta.push(tiraDaPista(cabeceira + 4, fim, s * (meia - 0.5) - 0.22, s * (meia - 0.5) + 0.22));
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) tinta.push(tiraDaPista(cabeceira, cabeceira - 9, s * (1.5 + i * 1.7) - 0.5, s * (1.5 + i * 1.7) + 0.5));
  for (let u = cabeceira - 24; u > fim; u -= 13) tinta.push(tiraDaPista(u, u - 7, -0.24, 0.24));
  for (const s of [-1, 1]) for (const u of [POUSO.toque + 3, POUSO.toque - 9]) tinta.push(tiraDaPista(u, u - 6.5, s * 3.4 - 0.9, s * 3.4 + 0.9));
  chao(tinta, toon(P.aeroTaxi, { decal: true }), 0.01, 4);
  chao([laje(-150, -72, -75, 62)], toon(P.concrete, { mapa: pisoDePlacas(4), decal: true }), 0.006, 3);
  const amarela: THREE.BufferGeometry[] = [];
  for (const u of [POUSO.espera, POUSO.saida]) amarela.push(tiraDaPista(u + 0.2, u - 0.2, -50, 1.5 - meia));
  for (const v of [-meia - 11.2, -meia - 12.1]) amarela.push(tiraDaPista(POUSO.espera + 8, POUSO.espera - 8, v - 0.18, v + 0.18));
  chao([-46, -8, 30].map((z) => laje(-118, -80, z - 0.2, z + 0.2)), toon(P.aeroPlaca, { decal: true }), 0.01, 4);
  chao(amarela, toon(P.aeroPlaca, { decal: true }), 0.01, 4);
  // as marcas de borracha de tantos pousos, bem fracas
  const borracha: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 12; i++) { const v = (i % 2 ? 1 : -1) * (1.7 + rnd() * 0.5), u = POUSO.toque + 6 - rnd() * 22; borracha.push(tiraDaPista(u, u - 9 - rnd() * 10, v - 0.13, v + 0.13)); }
  chao(borracha, flat(P.aeroPreto, 0.28, true), 0.011, 5);
  {
    const n = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 7.4).rotateX(-Math.PI / 2), flat(0xffffff, 0.98, true).clone());
    (n.material as THREE.MeshBasicMaterial).map = numeroDaPista();
    const p = naPistaDePouso(cabeceira - 15.5, 0, 0.012);
    n.position.copy(p);
    n.rotation.y = RUMO_DO_POUSO + Math.PI;
    n.renderOrder = 5;
    n.userData.semSombra = true;
    group.add(n);
  }

  // ------------------------------------------------ as luzes da pista (dois lotes: a lâmpada e o brilho)
  const luzes: Array<{ p: THREE.Vector3; cor: number; fila: number }> = [];
  for (let u = cabeceira - 2; u > fim; u -= 11) for (const s of [-1, 1]) luzes.push({ p: naPistaDePouso(u, s * (meia + 0.6), 0.2), cor: P.aeroLuzDePista, fila: -1 });
  for (let i = -5; i <= 5; i++) luzes.push({ p: naPistaDePouso(cabeceira + 1.2, i * 1.55, 0.2), cor: P.aeroLuzVerde, fila: -1 });
  // a aproximação: as barras brancas que correm para a cabeceira
  for (let k = 0; k < 5; k++) for (let i = -2; i <= 2; i++) luzes.push({ p: naPistaDePouso(cabeceira + 9 + k * 6, i * 0.95, 0.55), cor: P.aeroLuzDePista, fila: k });
  for (let i = 0; i < 4; i++) luzes.push({ p: naPistaDePouso(POUSO.toque - 2, -meia - 3 - i * 1.5, 0.5), cor: i < 2 ? P.aeroLuzVermelha : P.aeroTaxi, fila: -1 });
  const bulbos = new Lote(juntas([new THREE.SphereGeometry(0.13, 8, 6), new THREE.CylinderGeometry(0.035, 0.05, 0.6, 6).translate(0, -0.33, 0)]), toon(0xffffff, { glow: 0.55 }));
  for (const l of luzes) bulbos.por(null, l.p, Q0, 1, l.cor);
  const gBulbos = new THREE.Group();
  bulbos.montar(gBulbos);
  gBulbos.traverse((o) => { o.userData.semSombra = true; });
  group.add(gBulbos);
  const brilhos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.8), luzes.length);
  const mat4 = new THREE.Matrix4(), cor = new THREE.Color();
  luzes.forEach((l, i) => {
    mat4.makeScale(0.85, 0.85, 0.85).setPosition(l.p);
    brilhos.setMatrixAt(i, mat4);
    brilhos.setColorAt(i, cor.setHex(l.cor).multiplyScalar(0.42));
  });
  brilhos.userData.semSombra = true;
  brilhos.frustumCulled = false;
  brilhos.renderOrder = 5;
  brilhos.name = 'brilho-da-pista-de-pouso';
  group.add(brilhos);
  let tempo = 0;
  return {
    group,
    update(dt) {
      tempo += dt;
      // o "coelhinho": o clarão que corre pelas barras até a cabeceira, duas vezes por segundo
      const onde = 4.6 - ((tempo * 8) % 8);
      luzes.forEach((l, i) => {
        if (l.fila < 0) return;
        const k = Math.max(0, 1 - Math.abs(l.fila - onde) * 0.8);
        brilhos.setColorAt(i, cor.setHex(l.cor).multiplyScalar(0.12 + 1.0 * k));
      });
      if (brilhos.instanceColor) brilhos.instanceColor.needsUpdate = true;
    },
  };
}

/** `chegando`: a viagem de ida (o terminal lá na frente); na volta, só o que fica ao longo da avenida */
export function montarAvenida(vento: Vento, chegando: boolean): AvenidaMontada {
  const group = new THREE.Group();
  group.name = 'avenida-do-aeroporto';
  const trechos: Array<{ grupo: THREE.Object3D; z0: number; z1: number }> = [];
  const { comprimento } = AVENIDA_DO_AEROPORTO;
  const rnd = sorteio(2026);

  // ------------------------------------------------ o chão: o gramado cortado em faixas e a pista de pouso
  const chao = pintor(group);
  // o gramado cortado em faixas, de sete em sete metros, dos dois lados da avenida
  const faixas: THREE.BufferGeometry[] = [];
  for (let z = 0; z < comprimento; z += 14) faixas.push(laje(15.4, 70, z, z + 7), laje(-90, -6.1, z, z + 7));
  chao(faixas, toon(P.gramaDaPista, { mapa: tapeteDeGrama(9), decal: true }), 0.002, 1);
  // o leito de pedrisco branco: entre a calçada e o espelho d'água, e embaixo das palmeiras da esquerda
  const leito = [laje(6.1, 10.0, 2.6, 222), laje(6.1, 10.0, 242, comprimento - 26), laje(15.2, 18.6, 44, 322), laje(-10.2, -6.1, 2.6, 118), laje(-10.2, -6.1, 262, comprimento - 12)];
  chao(leito, toon(P.aeroVasoBranco, { mapa: pedrisco(), decal: true }), 0.003, 3);
  const pouso = montarPistaDePouso();
  group.add(pouso.group);

  // ------------------------------------------------ o que fica longe: o hangar, o radar, a torre
  const longe = new THREE.Group();
  const poe = (o: THREE.Object3D, x: number, z: number, giro: number, pai: THREE.Object3D = longe): void => { o.position.set(x, 0, z); o.rotation.y = giro; pai.add(o); };
  poe(hangar(), 47, 186, -Math.PI / 2);
  if (chegando) poe(torreDeControle(), 33, -58, 0);
  group.add(fundirComoFundo(longe));
  const antena = radar();
  poe(antena, 40, 96, 0, group);
  const vara = biruta();
  poe(vara, -34.5, 176, RUMO_DO_POUSO, group);
  const cabecaDoRadar = antena.getObjectByName('radar')!, manga = vara.getObjectByName('biruta')!;

  // ------------------------------------------------ as palmeiras e o espelho d'água
  const pertoDaAgua: PeDePlanta[] = [], doOutroLado: PeDePlanta[] = [], daEsquerda: PeDePlanta[] = [];
  for (let z = 16; z < 342; z += 11) {
    if (Math.abs(z - 232) > 12) pertoDaAgua.push({ x: 8.1, z, escala: 0.98 + rnd() * 0.08, semente: z });
    if (z > 44 && z < 322) doOutroLado.push({ x: 17.0, z: z + 5.5, escala: 1.0 + rnd() * 0.12, semente: z + 500 });
  }
  // indo, a avenida acaba na esplanada do terminal (`fimDaAvenida.ts`); voltando, isso fica para trás e não existe
  const terminal = chegando ? montarFimDaAvenida(vento, TANQUES.agua, chao, laje) : null;
  if (terminal) { group.add(terminal.group); trechos.push({ grupo: terminal.group, z0: -70, z1: 0 }); }
  const { entrada: boca } = FIM_DA_AVENIDA, naBoca = (z: number): boolean => z > boca.z0 - 1.2 && z < boca.z1 + 1.2;
  for (let z = 268; z < 342; z += 11) daEsquerda.push({ x: -8.1, z, escala: 0.98 + rnd() * 0.08, semente: z + 900 });
  for (let z = 16; z < 116; z += 11) daEsquerda.push({ x: -8.1, z, escala: 0.98 + rnd() * 0.08, semente: z + 1300 });
  // um lote por pedaço de avenida: o que está longe demais não é desenhado
  const lotes: THREE.Object3D[] = [];
  for (let z0 = 0; z0 < comprimento; z0 += 90) {
    const z1 = z0 + 90;
    const pes = [...pertoDaAgua, ...doOutroLado, ...daEsquerda].filter((p) => p.z >= z0 && p.z < z1);
    if (!pes.length) continue;
    const lote = palmeirasImperiais(pes, vento);
    group.add(lote);
    lotes.push(lote);
    trechos.push({ grupo: lote, z0, z1 });
  }
  const { x: tx, meia: tm, agua: alturaDaAgua } = TANQUES;
  const laminas: THREE.BufferGeometry[] = TANQUES.trechos.map(([a, b]) => new THREE.PlaneGeometry(tm * 2, b - a).rotateX(-Math.PI / 2).translate(tx, alturaDaAgua, (a + b) / 2));
  if (terminal) {
    laminas.push(terminal.lamina);
    const lote = palmeirasImperiais(terminal.palmeiras, vento);
    terminal.group.add(lote);
    lotes.push(lote);
  }
  const agua = new EspelhoDagua(mergeGeometries(laminas), { cor: P.aeroAguaFunda, altura: alturaDaAgua, forca: 0.5, ondas: 1.1 });
  group.add(agua.malha);
  agua.refletir(...lotes, ...(terminal?.reflexos ?? []));
  const pontos: Array<[number, number]> = [];
  for (const [a, b] of TANQUES.trechos) for (let z = a + 6; z < b - 3; z += 8) pontos.push([tx, z]);
  if (terminal) for (const [x, z] of terminal.jatos) pontos.push([x, z]);
  const jatos = new Jatos(pontos);
  group.add(jatos.malha);
  jatos.malha.layers.enable(CAMADA_DO_REFLEXO);

  // ------------------------------------------------ o que acompanha a avenida, em pedaços de 50 m
  for (let z0 = 0; z0 < comprimento; z0 += 50) {
    const z1 = Math.min(comprimento, z0 + 50);
    const pedaco = new THREE.Group(), fundo = new THREE.Group();
    // a borda dos tanques: granito claro, com o fio de luz virado para a água
    for (const [a, b] of TANQUES.trechos) {
      const de = Math.max(a, z0), ate = Math.min(b, z1);
      if (ate <= de) continue;
      const L = ate - de;
      for (const s of [-1, 1]) {
        const borda = comTextura(new THREE.BoxGeometry(0.42, 0.26, L), granitoDoSaguao(2.4), P.aeroGranito);
        borda.position.set(tx + s * (tm + 0.19), 0.13, (de + ate) / 2);
        fundo.add(borda);
        const fio = por(fundo, new THREE.BoxGeometry(0.03, 0.05, L), toon(P.aeroLuzQuente, { glow: 0.85 }), tx + s * (tm - 0.015), 0.2, (de + ate) / 2);
        fio.userData.semSombra = true;
      }
      for (const [z, s] of [[a, -1], [b, 1]] as const) {
        if (z < z0 || z > z1) continue;
        const testeira = comTextura(new THREE.BoxGeometry(tm * 2 + 0.8, 0.262, 0.42), granitoDoSaguao(2.4), P.aeroGranito);
        testeira.position.set(tx, 0.13, z + s * 0.19);
        fundo.add(testeira);
      }
    }
    // o guarda-corpo de vidro do lado da pista de pouso: montantes de aço, o vidro e o corrimão
    const fimDoVidro = Math.min(z1, comprimento - 14);
    const montantes = new Lote(juntas([new THREE.BoxGeometry(0.05, 1.12, 0.09).translate(0, 0.56, 0), new THREE.BoxGeometry(0.15, 0.05, 0.19).translate(0, 0.03, 0)]), toon(P.aeroAluminio));
    const inicioDoVidro = Math.max(z0, boca.z1 + 2.4); // (a boca do estacionamento fica aberta)
    for (let z = inicioDoVidro + 1.25; z < fimDoVidro; z += 2.5) montantes.por(null, new V(-10.6, 0, z), Q0, 1);
    montantes.montar(fundo);
    por(fundo, new THREE.BoxGeometry(0.08, 0.05, fimDoVidro - inicioDoVidro), P.aeroAco, -10.6, 1.14, (inicioDoVidro + fimDoVidro) / 2);
    const lamina = por(pedaco, new THREE.PlaneGeometry(fimDoVidro - inicioDoVidro, 0.86).rotateY(Math.PI / 2), vidro(P.aeroVidro, 0.26), -10.6, 0.64, (inicioDoVidro + fimDoVidro) / 2);
    lamina.userData.semSombra = true;
    // a sebe aparada, na régua, dos dois lados (abre na pracinha da faixa)
    const sebe = (x: number, a: number, b: number, alto: number, larga: number): void => {
      const de = Math.max(a, z0), ate = Math.min(b, z1);
      if (ate - de < 1) return;
      const m = sebeAparada(ate - de, alto, larga);
      m.rotation.y = Math.PI / 2;
      m.position.x = x;
      m.position.z = (de + ate) / 2;
      fundo.add(m);
    };
    for (const [a, b] of [[2.8, 221], [243, comprimento - 27]] as const) sebe(6.62, a, b, 0.42, 0.5);
    for (const [a, b] of [[2.8, boca.z0 - 0.4], [boca.z1 + 0.4, 226], [238, comprimento - 13]] as const) sebe(-6.62, a, b, 0.42, 0.5);
    sebe(19.1, 44, 322, 0.62, 0.7);
    // os postes de asa, alternados, com as bandeirolas da companhia
    for (let z = Math.ceil(z0 / 25) * 25; z < z1; z += 25) {
      const par = (z / 25) % 2 === 0;
      if ((!par && z > 118 && z < 262) || (z < 12 && terminal)) continue; // (a vista dos aviões e a da escultura ficam limpas)
      const poste = posteAsa();
      poe(poste, par ? 5.7 : -5.7, z, 0, fundo);
      const flamula = bandeirola(par ? P.aeroMarca : P.aeroCoral, par ? 'aviao' : 'coracao');
      flamula.scale.setScalar(0.72);
      flamula.position.set(par ? 6.15 : -6.15, 5.2, z);
      fundo.add(flamula);
    }
    // as luzinhas do pé das palmeiras (o refletor que as acende de noite)
    const refletor = new Lote(juntas([new THREE.CylinderGeometry(0.11, 0.13, 0.16, 10).translate(0, 0.08, 0)]), toon(P.aeroGrafite));
    const facho = new Lote(new THREE.CircleGeometry(0.085, 10).rotateX(-Math.PI / 2), toon(P.aeroLuzQuente, { glow: 1 }));
    for (const p of [...pertoDaAgua, ...daEsquerda]) {
      if (p.z < z0 || p.z >= z1) continue;
      for (const d of [-0.85, 0.85]) { refletor.por(null, new V(p.x, 0, p.z + d), Q0, 1); facho.por(null, new V(p.x, 0.165, p.z + d), Q0, 1); }
    }
    refletor.montar(fundo);
    facho.montar(fundo);
    pedaco.add(fundirComoFundo(fundo));
    // o jardim: branco, roxo e prata, em faixas cheias (nada de canteirinho)
    const roxas: PeDePlanta[] = [], brancas: PeDePlanta[] = [], capim: PeDePlanta[] = [], prata: PeDePlanta[] = [];
    for (let z = z0 + 0.4; z < z1; z += 0.8) {
      const pracinha = Math.abs(z - 232) < 11, daPalmeira = Math.abs(((((z - 16) % 11) + 11) % 11) - 5.5);
      if (!pracinha && z < comprimento - 27 && daPalmeira < 3.9) for (const x of [7.55, 8.35, 9.15]) roxas.push({ x: x + (rnd() - 0.5) * 0.3, z: z + (rnd() - 0.5) * 0.3, escala: 0.62 + rnd() * 0.1, semente: z * 3 + x });
      // do lado da pista, baixo: agapanto branco onde tem palmeira, capim onde a vista abre para os aviões
      if (z > comprimento - 13 || Math.abs(z - 232) < 6 || naBoca(z)) continue;
      const vista = z > 118 && z < 262;
      if (vista) { for (const x of [-7.6, -8.5]) capim.push({ x: x + (rnd() - 0.5) * 0.4, z: z + (rnd() - 0.5) * 0.3, escala: 0.56 + rnd() * 0.12, semente: z * 5 + x }); } else if (daPalmeira < 4.2) for (const x of [-7.5, -8.3, -9.1]) brancas.push({ x: x + (rnd() - 0.5) * 0.3, z: z + (rnd() - 0.5) * 0.3, escala: 0.66 + rnd() * 0.12, semente: z * 7 + x });
    }
    for (let z = z0 + 5; z < z1; z += 11) if (z > 46 && z < 320) prata.push({ x: 17.0, z: z + 1.2, escala: 0.8 + rnd() * 0.2, semente: z * 2.1 });
    if (roxas.length) pedaco.add(lavandaEmFaixa(roxas, vento));
    if (brancas.length) pedaco.add(agapantoEmFaixa(brancas, vento));
    if (capim.length) pedaco.add(capimEmFaixa(capim, vento));
    if (prata.length) pedaco.add(agaves(prata));
    group.add(pedaco);
    trechos.push({ grupo: pedaco, z0, z1 });
  }

  // ------------------------------------------------ a pracinha da faixa: piso de granito, banco de pedra e bolas de buxo
  const pracinha = new THREE.Group();
  chao([laje(6.1, 15.2, 223, 241), laje(-10.4, -6.1, 227, 237)], toon(P.aeroGranito, { mapa: granitoDoSaguao(2.4), decal: true }), 0.005, 4);
  for (const z of [225.2, 238.8]) for (const x of [8.2, 10.6, 13.0]) { const b = bolaAparada(0.5); b.position.x = x; b.position.z = z; pracinha.add(b); }
  const assento = comTextura(caixa(0.7, 0.16, 5.2, 0.05, 2), granitoDoSaguao(2.4), P.aeroGranito);
  assento.position.set(12.6, 0.46, 232);
  pracinha.add(assento);
  for (const z of [230.2, 233.8]) por(pracinha, caixa(0.5, 0.4, 0.5, 0.04, 1), P.aeroGranitoEscuro, 12.6, 0.2, z);
  group.add(fundirComoFundo(pracinha));
  trechos.push({ grupo: pracinha, z0: 222, z1: 242 });

  // ------------------------------------------------ a entrada: o pórtico e o letreiro
  const entrada = new THREE.Group();
  poe(porticoDeAsas(), 0, comprimento - 5, 0, entrada);
  poe(letreiroDaAvenida(), 13.4, comprimento - 16, -0.32, entrada);
  group.add(fundirComoFundo(entrada));
  trechos.push({ grupo: entrada, z0: comprimento - 20, z1: comprimento + 4 });

  let tempo = 0, refletindo = false;
  const update = (dt: number, zDoCarro: number): void => {
    tempo += dt;
    agua.update(dt);
    jatos.update(dt, tempo, agua, (z) => z < zDoCarro + 4 && z > zDoCarro - 45, terminal ? (z) => z < zDoCarro + 12 && z > zDoCarro - 210 : (z) => z > zDoCarro - 12 && z < zDoCarro + 210);
    cabecaDoRadar.rotation.y = tempo * 1.1;
    manga.rotation.y = Math.sin(tempo * 0.8) * 0.22 + Math.sin(tempo * 2.3) * 0.06;
    manga.rotation.x = 0.12 + Math.sin(tempo * 3.1) * 0.05;
    pouso.update(dt);
    if (!terminal) return;
    terminal.update(dt, zDoCarro);
    // o terminal só entra no reflexo quando a bacia está perto (longe, ele seria desenhado duas vezes à toa)
    const perto = zDoCarro < 95;
    if (perto !== refletindo) { refletindo = perto; for (const p of terminal.reflexosDePerto) p.traverse((o) => { if (perto) o.layers.enable(CAMADA_DO_REFLEXO); else o.layers.disable(CAMADA_DO_REFLEXO); }); }
  };
  return { group, trechos, agua, update };
}

/** o que vai na beira da VIA EXPRESSA (o trecho antes da avenida): capim em ondas, palmeiras novas e os postes de asa */
export function beiraDaExpressa(
  s0: number, s1: number, vento: Vento,
  naBeira: (s: number, lado: number, afasta: number) => THREE.Vector3, rumoEm: (s: number) => number,
): { fundo: THREE.Group; plantas: THREE.Object3D[] } {
  const fundo = new THREE.Group();
  const rnd = sorteio(4000 + Math.round(s0));
  const capim: PeDePlanta[] = [], roxas: PeDePlanta[] = [], prata: PeDePlanta[] = [], altas: PeDePlanta[] = [];
  const xz = (p: THREE.Vector3): { x: number; z: number } => ({ x: p.x, z: p.z });
  // a sebe acompanha a curva: gomos de 2,5 m num lote, com a folhagem em metros
  const gomo = comTextura(caixa(2.56, 0.42, 0.5, 0.05, 1), materialDaSebe().map!, P.bush).geometry;
  const sebes = new Lote(gomo, materialDaSebe());
  const q = new THREE.Quaternion();
  for (const lado of [-1, 1]) {
    for (let s = s0 + 1.25; s < s1; s += 2.5) sebes.por(null, naBeira(s, lado, 0.55).setY(0.19), q.setFromAxisAngle(CIMA, rumoEm(s) + Math.PI / 2), 1);
    for (let s = s0 + 0.5; s < s1; s += 1) {
      // o capim em onda: a faixa engrossa e afina, e a lavanda entra onde ela afina
      const onda = 0.5 + 0.5 * Math.sin(s * 0.13 + lado * 1.4), fileiras = 1 + Math.round(onda * 2);
      for (let k = 0; k < fileiras; k++) capim.push({ ...xz(naBeira(s + rnd() * 0.5, lado, 2.5 + k * 0.85 + rnd() * 0.3)), escala: 0.82 + k * 0.14 + rnd() * 0.2, semente: s * 3.3 + lado + k });
      if (onda < 0.62) roxas.push({ ...xz(naBeira(s + rnd() * 0.4, lado, 1.5 + rnd() * 0.25)), escala: 0.6 + rnd() * 0.1, semente: s * 2.3 + lado });
    }
    for (let s = s0 + 9; s < s1; s += 20) prata.push({ ...xz(naBeira(s, lado, 5.9 + rnd() * 0.8)), escala: 1.0 + rnd() * 0.35, semente: s * 3.1 + lado });
    for (let s = s0 + 4; s < s1; s += 13.3) altas.push({ ...xz(naBeira(s, lado, 7.4)), escala: 0.78 + rnd() * 0.12, semente: s * 0.7 + lado });
    const s = s0 + (lado > 0 ? 8 : 28);
    const poste = posteAsa();
    poste.position.copy(naBeira(s, lado, -0.45));
    poste.rotation.y = rumoEm(s);
    fundo.add(poste);
  }
  sebes.montar(fundo);
  return { fundo, plantas: [capimEmFaixa(capim, vento), lavandaEmFaixa(roxas, vento), agaves(prata), palmeirasImperiais(altas, vento)] };
}

/** o rolo de aço no meio-fio: um detalhe de guia que a cena da chegada usa */
export function baliza(alto = 0.9): THREE.Group {
  const g = new THREE.Group();
  haste(g, P.aeroAco, 0.09, alto, 0, 0, 0, 14, 0.085);
  haste(g, P.aeroGranitoEscuro, 0.13, 0.05, 0, 0, 0, 16);
  const luz = haste(g, toon(P.aeroLuzQuente, { glow: 0.95 }), 0.093, 0.07, 0, alto - 0.18, 0, 14);
  luz.userData.semSombra = true;
  por(g, new THREE.SphereGeometry(0.087, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), P.aeroAco, 0, alto, 0);
  return pronta(g, 'baliza-de-aco');
}
