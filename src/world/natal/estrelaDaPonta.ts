import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PALETTE as P } from '../../palette';
import { brilhoEmLote, flat, toon } from '../../core/materials';
import type { ItemDef, MedidasCorpo } from '../../core/types';
import { fundir } from '../fundir';
import { novaTextura, sorteio } from '../texturasDeChao';
import { raioDoTronco } from '../uniformeDosGatitos';
import { laco } from '../roupas';
import { alturas, brilhinhos, torneada } from '../roupasDaBoutique';
import { corpoDe, medidorDePasso } from '../fantasias';
import { pe } from '../roupasDePiscina';

/**
 * ======================================= A ESTRELA DA PONTA (o kit das coelhinhas)
 *
 * O prêmio da primeira vez que a dupla assiste à coreografia de Natal das
 * coelhinhas no tablado da praça da roda (`eventos/natal/apresentacaoDasCoelhas.ts`).
 * A escolha do Renan (2026-12-18): "Estrela da ponta" — a dupla vira a árvore
 * de Natal que as três enfeitaram dançando. Em duas versões que combinam, o
 * PINHEIRO VERDE (bolas vermelhas, douradas e azuis, a estrela e o festão de
 * ouro) e o PINHEIRO NEVADO (branco e prata: bolas de prata, de gelo e de
 * pérola, a estrela e o festão de prata). É fantasia (os 👗 Conjuntos).
 *
 * | vaga       | a peça |
 * |------------|--------|
 * | cabeça     | a ESTRELA ACESA na ponta de uma molinha, presa numa tiara: balança com o passo e o halo respira |
 * | tronco     | a TÚNICA DE PINHEIRO: três saias de galho de ponta em ponta, as BOLINHAS penduradas nas pontas, balançando |
 * | pernas     | as MEIAS DE BENGALA: listradas em espiral, como a bengala doce |
 * | pés        | os SAPATINHOS DE PRESENTE: uma caixinha em cada pé, com a fita cruzada e o laço |
 * | acessório  | o FESTÃO atravessado no peito, do ombro ao quadril, com as luzinhas piscando |
 *
 * A túnica é gorda para a FRENTE e para trás, e não para os lados: o braço do
 * rig desce rente ao tronco (a lição da barriga de boneco de neve, `bonecoDeNeve.ts`),
 * e o pinheiro largo dos lados engolia o braço. As bolinhas são um lote só e
 * balançam no `onBeforeRender` (o passo medido, `medidorDePasso`): devagar
 * parado e mais andando. As cores do pano vêm da ficha (`peca.cor` e
 * `peca.corDetalhe`): o ateliê pinta.
 *
 * Os referenciais são os da skill `aristory-roupa`: cabeça no centro do
 * crânio; tronco e acessório do corpo com y = 0 no CHÃO; pernas e pés no pivô
 * de cada perna (y = 0 no quadril); `extraBraco` no pivô de cada braço.
 */

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** as bolinhas de cada versão: as cores das cópias e a da capinha de metal */
export interface BolasDaArvore {
  cores: readonly number[];
  capinha: number;
  /** o tom da sombra entre os galhos (multiplica a cor da ficha): esverdeado no pinheiro, azulado na neve */
  sombra: readonly [number, number, number];
}

export const BOLAS_DO_PINHEIRO: BolasDaArvore = {
  cores: [P.estrelaBolaVermelha, P.estrelaBolaDourada, P.estrelaBolaAzul, P.estrelaBolaVermelha, P.estrelaBolaBranca],
  capinha: P.estrelaCapinhaDourada,
  sombra: [0.58, 0.7, 0.6],
};

export const BOLAS_DA_NEVE: BolasDaArvore = {
  cores: [P.estrelaBolaPrata, P.estrelaBolaGelo, P.estrelaBolaPerola, P.estrelaBolaGelo],
  capinha: P.estrelaCapinhaPrata,
  sombra: [0.74, 0.82, 0.95],
};

// ============================================================ as texturas

/** as AGULHAS do pinheiro: quase branco (multiplica a cor da peça), os raminhos em V descendo */
function agulhas(lado: number, clara = false): THREE.CanvasTexture {
  return novaTextura(`estrela-agulhas:${clara ? 'clara' : 'escura'}`, lado, (ctx, s) => {
    ctx.fillStyle = 'rgb(246,248,246)';
    ctx.fillRect(0, 0, s, s);
    const rnd = sorteio(2512);
    ctx.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const x = rnd() * s, y = rnd() * s, l = s * (0.03 + rnd() * 0.04);
      const escuro = rnd() < 0.6;
      // na neve o risco escuro sujava o branco: ali a sombra da agulha é um azul-gelo bem leve
      ctx.strokeStyle = escuro ? (clara ? 'rgba(120,150,200,0.2)' : 'rgba(60,80,70,0.22)') : 'rgba(255,255,255,0.7)';
      ctx.lineWidth = s * (escuro ? 0.009 : 0.006);
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
        ctx.beginPath();
        ctx.moveTo(x + dx - l * 0.6, y + dy - l * 0.5);
        ctx.lineTo(x + dx, y + dy + l * 0.4);
        ctx.lineTo(x + dx + l * 0.6, y + dy - l * 0.5);
        ctx.stroke();
      }
    }
  });
}

/** a BENGALA DOCE: as listras largas e o filete na diagonal (o azulejo dá a volta na perna e a espiral fecha) */
function bengala(fundo: number, listra: number, filete: number, lado: number): THREE.CanvasTexture {
  return novaTextura(`estrela-bengala:${fundo}:${listra}:${filete}`, lado, (ctx, s) => {
    ctx.fillStyle = css(fundo);
    ctx.fillRect(0, 0, s, s);
    // listras a 45°: quem sai de um lado do azulejo entra do outro, sem emenda
    const faixa = (desloc: number, larg: number, cor: string): void => {
      ctx.fillStyle = cor;
      for (const k of [-1, 0, 1]) {
        ctx.beginPath();
        const o = desloc + k * s;
        ctx.moveTo(o, 0);
        ctx.lineTo(o + larg, 0);
        ctx.lineTo(o + larg + s, s);
        ctx.lineTo(o + s, s);
        ctx.closePath();
        ctx.fill();
      }
    };
    faixa(0, s * 0.3, css(listra));
    faixa(s * 0.42, s * 0.06, css(filete));
    faixa(s * 0.62, s * 0.06, css(listra));
    // o brilho do açúcar: uma linha clara correndo junto da listra
    faixa(s * 0.04, s * 0.025, 'rgba(255,255,255,0.35)');
  });
}

/** o PAPEL DE PRESENTE: a cor lisa com estrelinhas e pontinhos (quase branco: multiplica a cor da caixa) */
function papelDePresente(lado: number): THREE.CanvasTexture {
  return novaTextura('estrela-papel', lado, (ctx, s) => {
    ctx.fillStyle = 'rgb(250,250,250)';
    ctx.fillRect(0, 0, s, s);
    const rnd = sorteio(1812);
    const estrela = (x: number, y: number, r: number): void => {
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
        const rr = k % 2 ? r * 0.45 : r;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    };
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) + 0.5 + (Math.floor(i / 3) % 2) * 0.5) * (s / 3), y = (Math.floor(i / 3) + 0.5) * (s / 3);
      ctx.fillStyle = 'rgba(255,255,255,1)';
      estrela(x % s, y, s * 0.07);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      estrela((x % s) + s * 0.006, y + s * 0.006, s * 0.07);
      ctx.fillStyle = 'rgba(255,255,255,1)';
      estrela(x % s, y, s * 0.062);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.arc(rnd() * s, rnd() * s, s * 0.012, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// ===================================================== uma saia de galhos

interface Camada {
  yTopo: number;
  yBarra: number;
  /** os raios no alto (`rx` dos lados, `rz` da frente e de trás) */
  topo: readonly [number, number];
  barra: readonly [number, number];
  /** quantas pontas de galho dão a volta, e quanto cada ponta desce além da barra */
  pontas: number;
  queda: number;
  /** quanto as pontas abrem para fora (0 nos lados, onde passa o braço) */
  abre: number;
  semente: number;
}

/** o pano é claro (a neve, ou tinta clara do ateliê)? */
const ehClara = (cor: number): boolean => new THREE.Color(cor).getHSL({ h: 0, s: 0, l: 0 }).l > 0.72;

/** quanto a coluna `fi` é PONTA (1 no bico do galho, 0 no vão entre dois) */
const naPonta = (fi: number, pontas: number, fase: number): number => {
  const f = (((fi / (Math.PI * 2)) * pontas + fase) % 1 + 1) % 1;
  return Math.pow(1 - Math.abs(2 * f - 1), 1.4);
};

/**
 * UMA SAIA DE GALHOS (uma camada do pinheiro): a grade em volta do corpo, do
 * alto (rente ao que está por baixo) até a barra, onde cada coluna desce o
 * tanto que ela é ponta — os bicos de galho. Os raios são de ELIPSE: a frente
 * e as costas abrem, os lados ficam estreitos (o braço). A cor por vértice é a
 * sombra entre os galhos (o alto, debaixo da camada de cima, mais escuro) e a
 * ponta mais clara. Devolve a malha e os bicos (onde se penduram as bolinhas).
 */
function camadaDePinho(c: Camada, sombra: readonly [number, number, number], luzMin = 0.46): { geo: THREE.BufferGeometry; bicos: Array<{ p: THREE.Vector3; fi: number }> } {
  const NC = c.pontas * 12;
  const NL = 9;
  const pos: number[] = [];
  const cores: number[] = [];
  const uv: number[] = [];
  const rnd = sorteio(c.semente);
  const fase = rnd();
  const tremor = Array.from({ length: NC + 1 }, () => (rnd() - 0.5) * 0.06);
  tremor[NC] = tremor[0];
  const ponto = (fi: number, u: number, p: number): THREE.Vector3 => {
    const k = Math.pow(u, 0.75);
    const rx = THREE.MathUtils.lerp(c.topo[0], c.barra[0], k);
    const rz = THREE.MathUtils.lerp(c.topo[1], c.barra[1], k);
    // o galho embarriga um tico no meio (pinheiro de verdade não é cone de papel)
    const barriga = 1 + 0.05 * Math.sin(Math.PI * u);
    const frente = Math.abs(Math.cos(fi));
    const abre = 1 + c.abre * p * u * u * (0.25 + 0.75 * frente);
    const y = THREE.MathUtils.lerp(c.yTopo, c.yBarra, u) - c.queda * p * u * u;
    return new THREE.Vector3(Math.sin(fi) * rx * barriga * abre, y, Math.cos(fi) * rz * barriga * abre);
  };
  for (let i = 0; i <= NC; i++) {
    const fi = -Math.PI + (i / NC) * Math.PI * 2;
    const p = naPonta(fi, c.pontas, fase);
    for (let j = 0; j <= NL; j++) {
      const u = j / NL;
      const v = ponto(fi, u, p);
      const t = 1 + tremor[i] * u;
      pos.push(v.x * t, v.y, v.z * t);
      // a sombra no alto (debaixo da camada de cima) e a ponta mais clara
      const luz = THREE.MathUtils.clamp(luzMin + (0.9 - luzMin) * u + 0.1 * p * u + tremor[i] * 1.2, 0, 1);
      const s = 1 - luz;
      cores.push(luz + s * sombra[0] * 0.55, luz + s * sombra[1] * 0.55, luz + s * sombra[2] * 0.55);
      const R = Math.hypot(v.x, v.z);
      uv.push((fi + Math.PI) * Math.max(R, 0.05), v.y);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < NC; i++) {
    for (let j = 0; j < NL; j++) {
      const a = i * (NL + 1) + j;
      const b = (i + 1) * (NL + 1) + j;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // os bicos: o meio de cada ponta, um tico para dentro e para cima da barra
  const bicos: Array<{ p: THREE.Vector3; fi: number }> = [];
  for (let k = 0; k < c.pontas; k++) {
    const fi = -Math.PI + ((k + 0.5 - fase) / c.pontas) * Math.PI * 2;
    const p = ponto(fi, 0.93, 1);
    p.x *= 0.97;
    p.z *= 0.97;
    bicos.push({ p, fi });
  }
  return { geo, bicos };
}

// ============================================================ as bolinhas

interface Bolinha {
  presa: THREE.Vector3;
  raio: number;
  fio: number;
  fase: number;
}

/**
 * AS BOLINHAS penduradas, num lote só (a bola, com a cor de cada cópia) e
 * mais um (a capinha de metal no alto, com o ganchinho). Balançam como pêndulo
 * a cada quadro: devagar parado, mais largo andando — o lote leva NOME, para
 * a `fundir()` não juntar.
 */
function bolinhasQueBalancam(g: THREE.Group, bolas: Bolinha[], cores: BolasDaArvore, rnd: () => number): void {
  const geoBola = new THREE.SphereGeometry(1, 14, 10);
  const lote = new THREE.InstancedMesh(geoBola, toon(0xffffff, { mapa: brilhinhos(0.05) }), bolas.length);
  lote.name = 'bolinhas-da-arvore';
  const geoCapa = new THREE.CylinderGeometry(0.34, 0.4, 0.34, 10);
  const capas = new THREE.InstancedMesh(geoCapa, toon(cores.capinha), bolas.length);
  capas.name = 'capinhas-das-bolinhas';
  const brilhoGeo = new THREE.SphereGeometry(1, 6, 4);
  const brilhos = new THREE.InstancedMesh(brilhoGeo, flat(0xffffff), bolas.length);
  brilhos.name = 'brilho-das-bolinhas';
  const cor = new THREE.Color();
  bolas.forEach((_, i) => lote.setColorAt(i, cor.setHex(cores.cores[Math.floor(rnd() * cores.cores.length)])));
  if (lote.instanceColor) lote.instanceColor.needsUpdate = true;
  for (const l of [lote, capas, brilhos]) {
    l.frustumCulled = false;
    l.userData.semSombra = l !== lote;
    g.add(l);
  }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const desce = new THREE.Vector3();
  const centro = new THREE.Vector3();
  const um = new THREE.Vector3();
  const pousar = (balanco: number, fase: number): void => {
    bolas.forEach((b, i) => {
      const ax = Math.sin(fase * 2.6 + b.fase) * balanco;
      const az = Math.cos(fase * 2.1 + b.fase * 1.7) * balanco * 0.6;
      q.setFromEuler(e.set(ax, 0, az));
      desce.set(0, -1, 0).applyQuaternion(q);
      centro.copy(b.presa).addScaledVector(desce, b.fio + b.raio);
      lote.setMatrixAt(i, m.compose(centro, q, um.set(b.raio, b.raio, b.raio)));
      // a capinha encosta no alto da bola
      const capa = b.presa.clone().addScaledVector(desce, b.fio + b.raio * 0.08);
      capas.setMatrixAt(i, m.compose(capa, q, um.set(b.raio, b.raio, b.raio)));
      // o brilhinho da luz, sempre do lado de cima e da frente
      const br = centro.clone().add(new THREE.Vector3(-b.raio * 0.35, b.raio * 0.42, b.raio * 0.55));
      brilhos.setMatrixAt(i, m.compose(br, q, um.set(b.raio * 0.2, b.raio * 0.2, b.raio * 0.2)));
    });
    for (const l of [lote, capas, brilhos]) l.instanceMatrix.needsUpdate = true;
  };
  pousar(0, 0);
  const passo = medidorDePasso();
  let fase = 0;
  let ultimaVez = 0;
  let ultimoQuadro = -1;
  lote.onBeforeRender = (renderer) => {
    const quadro = renderer.info.render.frame;
    if (quadro === ultimoQuadro) return;
    ultimoQuadro = quadro;
    const agora = performance.now();
    const dt = ultimaVez ? Math.min(0.1, (agora - ultimaVez) / 1000) : 0;
    ultimaVez = agora;
    const v = Math.min(1, Math.abs(passo(g, dt)) / 2);
    fase += dt * (1 + 1.6 * v);
    pousar(0.1 + 0.32 * v, fase);
  };
}

// =============================================================== a túnica

/**
 * A TÚNICA DE PINHEIRO (tronco): três saias de galhos empilhadas, cada uma
 * nascendo por baixo da de cima — a gola de galhos nos ombros, a do peito e a
 * grande, que desce até o meio da coxa —, as agulhas em canvas, a sombra
 * entre os galhos pela cor dos vértices, e as BOLINHAS penduradas nos bicos
 * da frente e de trás (dos lados passa o braço). A `cor` pinta o tronco do
 * rig por baixo (o pescoço verde) e a `corDetalhe` a manga.
 */
function arvoreDeVestir(bolas: BolasDaArvore) {
  return function tunicaDePinheiro(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
    const g = new THREE.Group();
    const { h } = m;
    const c = alturas(m);
    const r = c.r;
    const cor = peca?.cor ?? P.estrelaPinho;
    const mat = toon(cor, { corPorVertice: true, mapa: agulhas(h * 0.07, ehClara(cor)), doubleSide: true });
    const yGola = c.cilindroAlto + r * 0.55;
    const rGola = raioDoTronco(m, yGola) * 1.1;
    const camadas: Camada[] = [
      {
        yTopo: yGola, yBarra: c.cilindroAlto - m.torsoH * 0.12,
        topo: [rGola, rGola * 0.86], barra: [r * 1.14, r * 1.18], pontas: 10, queda: h * 0.026, abre: 0.14, semente: 31,
      },
      {
        yTopo: c.cilindroAlto - m.torsoH * 0.04, yBarra: c.quadril + m.torsoH * 0.34,
        topo: [r * 1.02, r * 0.94], barra: [r * 1.2, r * 1.44], pontas: 12, queda: h * 0.032, abre: 0.18, semente: 37,
      },
      {
        yTopo: c.quadril + m.torsoH * 0.42, yBarra: c.quadril - h * 0.035,
        topo: [r * 1.06, r * 1.04], barra: [r * 1.26, r * 1.68], pontas: 14, queda: h * 0.038, abre: 0.2, semente: 41,
      },
    ];
    const rnd = sorteio(1812);
    const penduradas: Bolinha[] = [];
    camadas.forEach((cam, k) => {
      // a neve não escurece tanto entre os galhos quanto o pinheiro: no pano claro a sombra é mais leve
      const { geo, bicos } = camadaDePinho(cam, bolas.sombra, ehClara(cor) ? 0.72 : 0.46);
      g.add(new THREE.Mesh(geo, mat));
      bicos.forEach((b, i) => {
        // dos lados passa o braço: só na frente e nas costas, um sim e um não
        if (Math.abs(Math.sin(b.fi)) > 0.78 || (i + k) % 2) return;
        penduradas.push({ presa: b.p, raio: h * (0.014 + k * 0.002), fio: h * 0.008, fase: rnd() * Math.PI * 2 });
      });
    });
    const montada = fundir(g);
    const raiz = montada instanceof THREE.Group ? montada : new THREE.Group().add(montada);
    bolinhasQueBalancam(raiz, penduradas, bolas, rnd);
    return raiz;
  };
}

/** o PUNHO DE GALHINHOS da túnica (`extraBraco`): uma saia pequena de pinho no pulso, na cor da manga */
function punhoDePinho(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const { h, w } = m;
  const c = corpoDe(m);
  const cor = peca?.corDetalhe ?? peca?.cor ?? P.estrelaPinho;
  const R = c.raioManga;
  const { geo } = camadaDePinho({
    yTopo: c.yPulso + h * 0.05, yBarra: c.yPulso + h * 0.012,
    topo: [R * 1.02, R * 1.02], barra: [h * 0.05 * w, h * 0.05 * w], pontas: 7, queda: h * 0.014, abre: 0.06, semente: 53,
  }, [0.6, 0.7, 0.62], ehClara(cor) ? 0.72 : 0.46);
  return new THREE.Mesh(geo, toon(cor, { corPorVertice: true, mapa: agulhas(h * 0.07, ehClara(cor)), doubleSide: true }));
}

// ============================================================ a estrela acesa

/**
 * A ESTRELA LAPIDADA de cinco pontas, de raio `R`: a borda em zigue-zague no
 * plano XY e um bico na frente e outro atrás (`fundo`), cada face chata — o
 * toon pinta cada faceta de um tom. Uma estrela chata, de lado, virava um
 * palito; esta é um losango de qualquer ângulo.
 */
function estrelaLapidada(R: number, fundo: number, miolo = 0.46): THREE.BufferGeometry {
  const borda: THREE.Vector3[] = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + Math.PI / 2;
    const rr = k % 2 ? R * miolo : R;
    borda.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0));
  }
  const pos: number[] = [];
  for (const s of [1, -1]) {
    const bico = new THREE.Vector3(0, 0, s * fundo);
    for (let k = 0; k < 10; k++) {
      const a = borda[k], b = borda[(k + 1) % 10];
      const [p, q] = s > 0 ? [a, b] : [b, a];
      pos.push(bico.x, bico.y, bico.z, p.x, p.y, p.z, q.x, q.y, q.z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * A ESTRELA DA PONTA (cabeça): a tiara fininha pousada no contorno medido do
 * cabelo e, no alto dela, uma MOLINHA de arame que segura a estrela acesa — de
 * cinco pontas, estofada (bisel largo: o degrau de luz do toon), com o miolo
 * de cristal e o halo pintado. A estrela balança na mola com o passo e o halo
 * respira devagar.
 */
function estrelaNaCabeca(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const r = m.headR;
  const cor = peca?.cor ?? P.estrelaOuro;
  const miolo = peca?.corDetalhe ?? P.estrelaCristal;
  // a tiara FININHA, de arame (a `tiara` do kit, grossa, de perfil virava uma vara amarela descendo pelo cabelo)
  const g = new THREE.Group();
  const grossura = r * 0.024;
  const naFaixa = (a: number): THREE.Vector3 => {
    const raio = m.cabelo(a) + grossura * 0.5;
    return new THREE.Vector3(Math.sin(a) * raio, Math.cos(a) * raio, -r * 0.05);
  };
  const arco: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) arco.push(naFaixa(-1.35 + (i / 16) * 2.7));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arco), 40, grossura, 6, false), toon(cor)));
  const base = naFaixa(0);
  // a MOLINHA: uma hélice de arame do alto da tiara para cima
  const ALTA = r * 0.34;
  const voltas = 4.5;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = t * voltas * Math.PI * 2;
    const raio = r * 0.05 * (1 - 0.3 * t);
    pts.push(new THREE.Vector3(Math.cos(a) * raio, t * ALTA, Math.sin(a) * raio));
  }
  const mola = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, r * 0.012, 5, false), toon(P.estrelaArame));
  mola.position.copy(base);
  g.add(mola);
  // a ESTRELA, num grupo com nome (ela mexe sozinha)
  const estrela = new THREE.Group();
  estrela.name = 'estrela-da-ponta';
  estrela.position.copy(base).add(new THREE.Vector3(0, ALTA + r * 0.3, 0));
  const R = r * 0.36;
  const corpo = new THREE.Mesh(estrelaLapidada(R, R * 0.36), toon(cor, { glow: 0.55 }));
  estrela.add(corpo);
  // o miolo de cristal, dos dois lados
  for (const s of [-1, 1]) {
    const pedra = new THREE.Mesh(new THREE.OctahedronGeometry(r * 0.09, 0), toon(miolo, { glow: 0.4 }));
    pedra.scale.set(1, 1, 0.5);
    pedra.position.z = s * R * 0.3;
    estrela.add(pedra);
  }
  // o halo pintado, que respira (uma cópia num lote: o material vira para a câmera)
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(cor, 0.55), 1);
  halo.name = 'halo-da-estrela';
  halo.userData.semSombra = true;
  halo.frustumCulled = false;
  halo.renderOrder = 3;
  estrela.add(halo);
  g.add(estrela);

  const passo = medidorDePasso();
  const mtx = new THREE.Matrix4();
  let fase = 0;
  let ultimaVez = 0;
  let ultimoQuadro = -1;
  let balanco = 0;
  const viver = (renderer: THREE.WebGLRenderer): void => {
    const quadro = renderer.info.render.frame;
    if (quadro === ultimoQuadro) return;
    ultimoQuadro = quadro;
    const agora = performance.now();
    const dt = ultimaVez ? Math.min(0.1, (agora - ultimaVez) / 1000) : 0;
    ultimaVez = agora;
    const v = Math.min(1, Math.abs(passo(g, dt)) / 2);
    fase += dt;
    balanco += ((0.05 + 0.2 * v) - balanco) * Math.min(1, dt * 3);
    // a estrela balança na mola: para a frente e para trás com o passo, e gira um tico
    estrela.rotation.x = Math.sin(fase * (3 + 5 * v)) * balanco;
    estrela.rotation.z = Math.sin(fase * 2.3) * balanco * 0.5;
    // e gira devagar no eixo, como a estrela da ponta de uma árvore de vitrine
    estrela.rotation.y = fase * 0.7;
    const s = r * (1.7 + 0.18 * Math.sin(fase * 2.2));
    halo.setMatrixAt(0, mtx.makeScale(s, s, s));
    halo.instanceMatrix.needsUpdate = true;
  };
  corpo.onBeforeRender = viver;
  halo.setMatrixAt(0, mtx.makeScale(r * 1.7, r * 1.7, r * 1.7));
  return g;
}

// ============================================================ as meias de bengala

/**
 * AS MEIAS DE BENGALA (pernas): justas da coxa ao tornozelo, com as listras da
 * bengala doce dando a volta em ESPIRAL (o azulejo cabe um número inteiro de
 * vezes em volta da perna, e a espiral fecha nas costas). A `cor` é a listra,
 * a `corDetalhe` o fundo; o filete do meio é o da versão.
 */
function meiaDeBengala(filete: number) {
  return function meiasDeBengala(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
    const { h, w } = m;
    const listra = peca?.cor ?? P.estrelaBengala;
    const fundo = peca?.corDetalhe ?? P.estrelaBengalaFundo;
    const LADO = h * 0.075;
    const TOPO = h * 0.012;
    const FIM = -m.legH * 0.9;
    const perfil: Array<[number, number]> = [
      [h * 0.02 * w, TOPO + h * 0.004],
      [h * 0.05 * w, TOPO],
      [h * 0.048 * w, -m.legH * 0.4],
      [h * 0.045 * w, FIM],
    ];
    const SEG = 28;
    const geo = torneada(perfil, 0, () => 0, SEG);
    // o `u` em VOLTAS (quatro azulejos em volta da perna), o `v` em metros
    const uv = geo.attributes.uv;
    const n = perfil.length;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (Math.floor(i / n) / SEG) * 4 * LADO);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, toon(0xffffff, { mapa: bengala(fundo, listra, filete, LADO), doubleSide: true })));
    return fundir(g);
  };
}

// ============================================================ os sapatinhos de presente

/**
 * OS SAPATINHOS DE PRESENTE (pés, substituem o pé): uma caixinha de presente
 * em cada pé, de quina macia e papel estampado de estrelinhas, com a tampa
 * um tico mais larga, a FITA cruzada dando a volta (as duas tiras em alturas
 * diferentes, para não ficarem no mesmo plano), a gola de fita por onde a
 * perna entra e o LAÇO no bico, com as duas pontas caindo.
 */
function sapatinhosDePresente(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const p = pe(m);
  const cor = peca?.cor ?? P.estrelaPresente;
  const fita = peca?.corDetalhe ?? P.estrelaFita;
  const W = p.meiaLargura * 2 * 1.22;
  const L = p.meioComprimento * 2 * 1.12;
  const H = h * 0.056;
  const e = h * 0.0016;
  const y0 = p.chao;
  const matCaixa = toon(cor, { mapa: papelDePresente(h * 0.05) });
  const caixa = new THREE.Mesh(new RoundedBoxGeometry(W, H, L, 3, h * 0.008), matCaixa);
  caixa.position.set(0, y0 + H / 2, p.z);
  g.add(caixa);
  // a TAMPA: uma faixa um tico mais larga em volta do alto
  const TAMPA = h * 0.016;
  const tampa = new THREE.Mesh(new RoundedBoxGeometry(W * 1.05, TAMPA, L * 1.04, 3, h * 0.005), matCaixa);
  tampa.position.set(0, y0 + H - TAMPA / 2 + e, p.z);
  g.add(tampa);
  // a FITA cruzada: uma tira no comprimento e outra na largura, a segunda um fio mais alta
  const matFita = toon(fita, { mapa: brilhinhos(0.06) });
  const LF = h * 0.012;
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(LF, H + 2 * e + e, L * 1.04 + 2 * e), matFita);
  t1.position.set(0, y0 + H / 2 + e * 0.5, p.z);
  g.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(W * 1.05 + 4 * e, H + 4 * e, LF * 1.1), matFita);
  t2.position.set(0, y0 + H / 2 + e, p.z + L * 0.12);
  g.add(t2);
  // a GOLA de fita por onde a perna entra
  const gola = new THREE.Mesh(new THREE.TorusGeometry(h * 0.049 * w, h * 0.0055, 6, 22), matFita);
  gola.rotation.x = Math.PI / 2;
  gola.position.set(0, y0 + H + e * 2, 0);
  g.add(gola);
  // o LAÇO no bico, em pé e deitado um tico para trás, com as duas pontas caindo pela frente
  const L1 = laco(h * 0.016, fita, fita);
  L1.position.set(0, y0 + H + h * 0.012, p.z + L * 0.36);
  L1.rotation.x = -0.45;
  g.add(L1);
  for (const s of [-1, 1]) {
    const ponta = new THREE.Mesh(new THREE.BoxGeometry(LF * 0.8, h * 0.026, e * 1.5), matFita);
    ponta.position.set(s * h * 0.006, y0 + H - h * 0.004, p.z + L / 2 + e * 3);
    ponta.rotation.set(0.15, 0, s * 0.35);
    g.add(ponta);
  }
  return fundir(g);
}

// =============================================================== o festão

/**
 * O FESTÃO (acessório, no corpo): a guirlanda de fita brilhante atravessada
 * no peito — alta no ombro esquerdo, baixa no quadril direito, dando a volta
 * pelas costas —, por cima do que está por baixo (`m.porBaixo`: a túnica de
 * pinheiro, os galhos), feita de um cordão e de centenas de fiapos em lote, com
 * as LUZINHAS espalhadas piscando em quatro cores (flat branco: acendem de noite).
 */
function festaoNoPeito(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h } = m;
  const c = alturas(m);
  const cor = peca?.cor ?? P.estrelaFestaoOuro;
  const brilho = new THREE.Color(peca?.corDetalhe ?? P.estrelaFestaoClaro);
  const base = new THREE.Color(cor);
  const yMeio = c.quadril + m.torsoH * 0.5;
  const A = m.torsoH * 0.3;
  const grossura = h * 0.014;
  const raioEm = (a: number, y: number): number => {
    let R = 0;
    for (const d of [-0.06, 0, 0.06]) {
      const fora = m.porBaixo?.(a + d, y) ?? 0;
      const pele = raioDoTronco(m, y) * 1.05;
      const aa = a + d;
      const rPele = Math.hypot(Math.sin(aa) * pele, Math.cos(aa) * pele * 0.82);
      R = Math.max(R, fora, rPele);
    }
    return R + grossura * 0.8;
  };
  const pts: THREE.Vector3[] = [];
  const N = 48;
  for (let i = 0; i < N; i++) {
    const a = -Math.PI + (i / N) * Math.PI * 2;
    const y = yMeio + A * Math.sin(a);
    const R = raioEm(a, y);
    pts.push(new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R));
  }
  const curva = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  // o cordão do meio
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 160, grossura * 0.35, 6, true), toon(cor)));
  // os fiapos: um lote, cada um saindo do cordão para um lado
  const NF = 420;
  const geoFio = new THREE.BoxGeometry(grossura * 0.16, 1, grossura * 0.06);
  geoFio.translate(0, 0.5, 0);
  const fios = new THREE.InstancedMesh(geoFio, toon(0xffffff, { mapa: brilhinhos(0.04) }), NF);
  fios.name = 'fiapos-do-festao';
  const rnd = sorteio(2512);
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const corF = new THREE.Color();
  for (let k = 0; k < NF; k++) {
    const t = k / NF + rnd() * 0.002;
    const p0 = curva.getPointAt(t % 1);
    const T = curva.getTangentAt(t % 1);
    const dir = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    dir.addScaledVector(T, -dir.dot(T)).normalize();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const L = grossura * (0.75 + rnd() * 0.45);
    fios.setMatrixAt(k, mtx.compose(p0, q, new THREE.Vector3(1, L, 1)));
    fios.setColorAt(k, corF.copy(base).lerp(brilho, rnd() * 0.8));
  }
  fios.instanceMatrix.needsUpdate = true;
  if (fios.instanceColor) fios.instanceColor.needsUpdate = true;
  fios.computeBoundingSphere();
  g.add(fios);
  // as LUZINHAS: lâmpadas de flat branco com a cor na cópia, piscando na vez de cada cor
  const CORES = [P.estrelaLuzVermelha, P.estrelaLuzVerde, P.estrelaLuzAzul, P.estrelaLuzAmarela];
  const NL = 16;
  const geoLuz = new THREE.SphereGeometry(1, 8, 6);
  geoLuz.scale(h * 0.0045, h * 0.0062, h * 0.0045);
  const luzes = new THREE.InstancedMesh(geoLuz, flat(0xffffff), NL);
  luzes.name = 'luzinhas-do-festao';
  luzes.userData.semSombra = true;
  for (let k = 0; k < NL; k++) {
    const t = (k + 0.5) / NL;
    const p0 = curva.getPointAt(t);
    const fora = new THREE.Vector3(p0.x, 0, p0.z).normalize().multiplyScalar(grossura * 0.55);
    luzes.setMatrixAt(k, mtx.makeTranslation(p0.x + fora.x, p0.y + grossura * 0.2, p0.z + fora.z));
  }
  luzes.instanceMatrix.needsUpdate = true;
  luzes.computeBoundingSphere();
  const acesa = new THREE.Color();
  const pintar = (t: number): void => {
    for (let k = 0; k < NL; k++) {
      const vez = (Math.floor(t * 1.3) + k) % 4 === 0;
      acesa.setHex(CORES[k % 4]);
      if (vez) acesa.multiplyScalar(0.45);
      luzes.setColorAt(k, acesa);
    }
    if (luzes.instanceColor) luzes.instanceColor.needsUpdate = true;
  };
  pintar(0);
  let ultimoQuadro = -1;
  luzes.onBeforeRender = (renderer) => {
    const quadro = renderer.info.render.frame;
    if (quadro === ultimoQuadro) return;
    ultimoQuadro = quadro;
    pintar(performance.now() / 1000);
  };
  g.add(luzes);
  return g;
}

export {
  arvoreDeVestir, punhoDePinho, estrelaNaCabeca, meiaDeBengala, sapatinhosDePresente, festaoNoPeito,
};
