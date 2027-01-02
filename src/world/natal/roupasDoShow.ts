import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import type { ItemDef, MedidasCorpo } from '../../core/types';
import { fundir } from '../fundir';
import { novaTextura, sorteio } from '../texturasDeChao';
import { raioDoTronco } from '../uniformeDosGatitos';
import {
  ACHATA, alturaDaAba, alturas, brilhinhos, casacoTrench, chapa, corpete, evase, mangaDoTrench, naPele, naPeleOlhando,
  saiaViva, torneada,
} from '../roupasDaBoutique';
import { corpoDe, espelhada, feltro, medidorDePasso } from '../fantasias';
import { bota, trico, tuboAfinado } from '../fantasiasDaCaca';
import { fita, floco, folhaDeAzevinho } from './bonecoDeNeve';

/**
 * ========================================= OS KITS DO SHOW DO JEAN-LUC (2 e 3)
 *
 * Os três kits do Jean-Luc vêm de três coisas do dia 25 (`KIT_DO_SHOW`,
 * `KIT_DA_DANCA`, `KIT_DO_CHOCOLATE` em `eventos/natal/showNoGelo.ts`): o show
 * dá o quebra-nozes (`roupasDeInverno.ts`), a dança no gelo dá o cisne e o
 * chocolate com ele dá o de Paris — estes dois, pedido do Renan, 2026-12-16,
 * com a descrição dele:
 *
 * | kit               | as peças |
 * |-------------------|----------|
 * | CISNE DE INVERNO  | "o cisne do show, como o kit de boneco de neve: capuz branco com bico e olhinho, asinhas nas costas, tutu de penas fofas e patins de gala prateados" — em duas versões que combinam, o cisne BRANCO (bico laranja) e o cisne NEGRO (bico vermelho, a ponta da asa branca); e a meia-calça de cada um. É fantasia (o filtro 🎃) |
 * | INVERNO EM PARIS  | "o estilo do Jean-Luc: boina vermelha com raminho de azevinho, cachecol listrado azul, branco e vermelho com floquinhos, casaco trench creme e luvas sem dedos" — a boina e as luvas em vermelho e em marinho. É roupa |
 *
 * Os "patins de gala" são BOTINHAS de patinação, sem a lâmina: a peça de pé
 * pisa no chão do rig, e uma lâmina embaixo dela furaria o chão — no gelo, o
 * jogo já calça os patins de gelo de verdade por cima de qualquer sapato.
 *
 * O que dá a cara do cisne é a PENA: uma geometria só (`geoPena`), posta em
 * lote (`lotePenas`) com a cor de cada cópia — a gola de penas do capuz, o
 * decote, o cós do tutu, o punho e as três fileiras de cada asa. A cor das
 * cópias vem da ficha (`peca.cor` e `peca.corDetalhe`): o ateliê pinta.
 *
 * Os referenciais são os da skill `aristory-roupa`: cabeça no centro do
 * crânio; tronco e acessório do corpo com y = 0 no CHÃO; pernas e pés no pivô
 * de cada perna (y = 0 no quadril); mãos e `extraBraco` no pivô de cada braço
 * (y = 0 no ombro). O que vai para o lado multiplica pelo `lado`.
 */

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

// =============================================================== a pena

let penaPronta: THREE.BufferGeometry | null = null;

/**
 * UMA PENA de comprimento 1: a base em (0, 0), a ponta em `+Y`, a face para
 * `+Z`. A silhueta de gota alongada, chata e de quina macia (o bisel é o
 * degrau de luz do toon), curvando um tico para trás no comprimento, como a
 * pena de verdade. Uma só para o jogo inteiro: o lote escala cada cópia.
 */
function geoPena(): THREE.BufferGeometry {
  if (penaPronta) return penaPronta;
  const W = 0.2;
  const f = new THREE.Shape();
  f.moveTo(0, 0);
  f.bezierCurveTo(W * 0.9, 0.1, W * 1.15, 0.52, W * 0.6, 0.86);
  f.quadraticCurveTo(W * 0.28, 1.0, 0, 1.0);
  f.quadraticCurveTo(-W * 0.28, 1.0, -W * 0.6, 0.86);
  f.bezierCurveTo(-W * 1.15, 0.52, -W * 0.9, 0.1, 0, 0);
  const geo = chapa(f, 0.03, 0.014, 4, 1);
  geo.translate(0, 0, -0.022);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - 0.07 * y * y);
  }
  geo.computeVertexNormals();
  penaPronta = geo;
  return geo;
}

interface Pena {
  /** a base da pena */
  de: THREE.Vector3;
  /** para onde ela aponta */
  dir: THREE.Vector3;
  /** para onde a face dela olha (é ajustado para ficar de lado à `dir`) */
  face: THREE.Vector3;
  /** o comprimento, e a largura em relação a ele (1 = a de sempre) */
  L: number;
  larg?: number;
  cor: THREE.Color;
}

/** a base de uma pena que aponta para `dir` com a face para `face` */
function orientar(dir: THREE.Vector3, face: THREE.Vector3): THREE.Quaternion {
  const y = dir.clone().normalize();
  const z = face.clone().addScaledVector(y, -face.dot(y));
  if (z.lengthSq() < 1e-8) z.set(0, 0, 1).addScaledVector(y, -y.z);
  z.normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

/** UM LOTE de penas: uma malha para todas, com a cor por cópia */
function lotePenas(penas: Pena[]): THREE.InstancedMesh {
  const lote = new THREE.InstancedMesh(geoPena(), toon(0xffffff), penas.length);
  const mtx = new THREE.Matrix4();
  penas.forEach((p, k) => {
    mtx.compose(p.de, orientar(p.dir, p.face), new THREE.Vector3(p.L * (p.larg ?? 1), p.L, p.L));
    lote.setMatrixAt(k, mtx);
    lote.setColorAt(k, p.cor);
  });
  lote.instanceMatrix.needsUpdate = true;
  if (lote.instanceColor) lote.instanceColor.needsUpdate = true;
  lote.computeBoundingSphere();
  return lote;
}

/** a cor de uma pena: a da ficha com um tico de variação (pena de verdade não é chapada) */
function tomDePena(cor: number, rnd: () => number): THREE.Color {
  return new THREE.Color(cor).multiplyScalar(0.93 + rnd() * 0.08);
}

// ============================================================ as texturas

/**
 * A PLUMAGEM EM ESCAMA: fileiras de penas sobrepostas (a borda de baixo de
 * cada uma num risco escuro, o meio um tico mais claro), quase branca — o
 * material multiplica a cor da ficha. É o pano do corpete e do tutu, e a
 * base das asas.
 */
function plumagem(lado: number): THREE.CanvasTexture {
  return novaTextura('cisne-plumagem', lado, (ctx, s) => {
    ctx.fillStyle = 'rgb(238,238,238)';
    ctx.fillRect(0, 0, s, s);
    const colunas = 5;
    const filas = 6;
    const lw = s / colunas;
    const lh = s / filas;
    for (let f = filas; f >= -1; f--) {
      const desloca = (f % 2) * lw / 2;
      for (let c = -1; c <= colunas; c++) {
        const cx = c * lw + desloca;
        const cy = f * lh;
        for (const dx of [-s, 0, s]) {
          const x = cx + dx;
          ctx.fillStyle = 'rgb(250,250,250)';
          ctx.beginPath();
          ctx.moveTo(x - lw * 0.55, cy);
          ctx.quadraticCurveTo(x - lw * 0.55, cy + lh * 1.3, x, cy + lh * 1.35);
          ctx.quadraticCurveTo(x + lw * 0.55, cy + lh * 1.3, x + lw * 0.55, cy);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.13)';
          ctx.lineWidth = s * 0.012;
          ctx.beginPath();
          ctx.moveTo(x - lw * 0.55, cy + lh * 0.2);
          ctx.quadraticCurveTo(x - lw * 0.5, cy + lh * 1.3, x, cy + lh * 1.35);
          ctx.quadraticCurveTo(x + lw * 0.5, cy + lh * 1.3, x + lw * 0.55, cy + lh * 0.2);
          ctx.stroke();
          // a nervura, fraquinha
          ctx.strokeStyle = 'rgba(0,0,0,0.06)';
          ctx.lineWidth = s * 0.006;
          ctx.beginPath();
          ctx.moveTo(x, cy + lh * 0.25);
          ctx.lineTo(x, cy + lh * 1.2);
          ctx.stroke();
        }
      }
    }
  });
}

/** um floquinho de seis braços em "pontos" de tricô, no canvas */
function floquinho(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, cor: string): void {
  ctx.fillStyle = cor;
  const q = r / 3;
  const ponto = (x: number, y: number): void => ctx.fillRect(Math.round(cx + x * q - q / 2), Math.round(cy + y * q - q / 2), Math.ceil(q), Math.ceil(q));
  ponto(0, 0);
  for (let k = 1; k <= 3; k++) {
    ponto(k, 0); ponto(-k, 0); ponto(0, k); ponto(0, -k);
    if (k <= 2) { ponto(k, k); ponto(-k, k); ponto(k, -k); ponto(-k, -k); }
  }
}

/**
 * O TRICÔ TRICOLOR do cachecol de Paris: o azul, o branco e o vermelho em
 * faixas de través (o `u` é o comprimento do cachecol), um floquinho no meio
 * de cada faixa e o ponto meia por cima. As duas pontas são as cores da
 * ficha (`cor` e `corDetalhe`); o branco do meio é fixo.
 */
function tricoTricolor(azul: number, vermelho: number, lado: number): THREE.CanvasTexture {
  return novaTextura(`paris-cachecol:${azul}:${vermelho}`, lado, (ctx, s) => {
    const faixas = [azul, P.parisBranco, vermelho];
    const flocos = [P.parisBranco, azul, P.parisBranco];
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = css(faixas[k]);
      ctx.fillRect((k * s) / 3, 0, s / 3 + 1, s);
    }
    for (let k = 0; k < 3; k++) {
      const cx = (k + 0.5) * s / 3;
      floquinho(ctx, cx, s * 0.28, s * 0.07, css(flocos[k]));
      floquinho(ctx, cx, s * 0.78, s * 0.07, css(flocos[k]));
    }
    // o ponto meia: colunas de V correndo na largura
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = s * 0.01;
    for (let y = 0; y < s; y += s / 14) {
      for (let x = -s / 18; x < s; x += s / 18) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + s / 36, y + s / 28);
        ctx.lineTo(x, y + s / 14);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    for (let y = s / 28; y < s; y += s / 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y);
      ctx.stroke();
    }
  });
}

// ========================================================== O CISNE DE INVERNO

/**
 * UMA BOA DE PLUMAS: um cordão fofo ao longo de pontos (fechado, por padrão),
 * de raio `raio`, que incha e afina em bolotas e é amassado em volta — lê
 * como pluma de penas de longe, onde pena solta na beira lia como dente.
 */
function boaFofa(pontos: THREE.Vector3[], raio: number, semente: number, fechada = true, segs = 96): THREE.BufferGeometry {
  const curva = new THREE.CatmullRomCurve3(pontos, fechada);
  const radial = 10;
  const geo = new THREE.TubeGeometry(curva, segs, raio, radial, fechada);
  const pos = geo.attributes.position;
  const bolotas = Math.max(3, Math.round(curva.getLength() / (raio * 1.7)));
  const c = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const ii = fechada ? i % segs : i;
    curva.getPointAt(ii / segs, c);
    const bolota = 0.82 + 0.3 * Math.abs(Math.cos((Math.PI * ii * bolotas) / segs));
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      const jj = j % radial;
      const amassa = 1 + 0.12 * Math.sin(jj * 2.1 + ii * 0.9 + semente) * Math.sin(ii * 1.7 + semente * 1.3);
      v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(bolota * amassa).add(c);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * O CAPUZ DE CISNE (cabeça): um capuz de bichinho, inteiro — ele esconde o
 * cabelo (`cobreCabelo`: a juba do Ari por baixo faria um capacete) e abraça
 * a cabeça, com a abertura do rosto e a BOA DE PLUMAS em volta dela. Na
 * frente, a cara do cisne: o BICO (na cor do detalhe, com o calombo preto na
 * base e a unha na ponta) e os dois OLHINHOS com o brilho; no alto, o TOPETE
 * de três penas.
 */
function capuzDeCisne(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const r = m.headR;
  const cor = peca?.cor ?? P.cisneBranco;
  const corBico = peca?.corDetalhe ?? P.cisneBicoLaranja;
  const rnd = sorteio(2512);
  const R = r * 1.1;
  // até onde o capuz desce em cada ângulo (0 = frente): a testa na frente, a bochecha do lado, a nuca atrás
  const ate = (fi: number): number => 1.02 + ((1 - Math.cos(fi)) / 2) * 1.5;
  const raio = (te: number): number => R + r * 0.05 * Math.cos(Math.min(1, te / 1.2) * Math.PI / 2);
  const ponto = (fi: number, te: number, sai = 0): THREE.Vector3 => {
    const Rr = raio(te) + sai;
    return new THREE.Vector3(Math.sin(te) * Math.sin(fi) * Rr, Math.cos(te) * Rr, Math.sin(te) * Math.cos(fi) * Rr);
  };
  const colunas = 72;
  const linhas = 16;
  const pos: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i <= colunas; i++) {
    const fi = -Math.PI + (i / colunas) * Math.PI * 2;
    for (let j = 0; j <= linhas; j++) {
      const te = (j / linhas) * ate(fi);
      const p = ponto(fi, te);
      pos.push(p.x, p.y, p.z);
      uv.push(fi * r, te * r);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < colunas; i++) {
    for (let j = 0; j < linhas; j++) {
      const a = i * (linhas + 1) + j;
      const b = (i + 1) * (linhas + 1) + j;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, toon(cor, { mapa: plumagem(r * 0.5), doubleSide: true })));

  // a BOA DE PLUMAS em volta da abertura
  const beira: THREE.Vector3[] = [];
  for (let i = 0; i < 48; i++) {
    const fi = -Math.PI + ((i + 0.5) / 48) * Math.PI * 2;
    beira.push(ponto(fi, ate(fi), r * 0.03));
  }
  g.add(new THREE.Mesh(boaFofa(beira, r * 0.085, 3), toon(cor, { mapa: feltro(0.05) })));

  // o TOPETE: três penas largas no alto, subindo e se curvando para trás
  const penas: Pena[] = [];
  for (const [k, giro] of [[0, 0], [1, -0.5], [2, 0.5]] as const) {
    const de = ponto(Math.PI + giro * 0.25, 0.22, -r * 0.02);
    const dir = new THREE.Vector3(Math.sin(giro) * 0.55, 1, -0.65).normalize();
    penas.push({ de, dir, face: new THREE.Vector3(0, 0.3, -1), L: r * (0.55 - k * 0.1), larg: 1.9, cor: tomDePena(cor, rnd) });
  }
  g.add(lotePenas(penas));

  // o BICO: um tubo que afina, achatado e arqueado, saindo da testa para a frente e um pouco para baixo
  const base = ponto(0, 0.68, -r * 0.01);
  const bico = new THREE.Group();
  bico.position.copy(base);
  bico.lookAt(base.clone().add(new THREE.Vector3(0, -0.2, 1)));
  const corpoDoBico = new THREE.Group();
  corpoDoBico.scale.set(1, 0.62, 1);
  const curva = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, -r * 0.04),
    new THREE.Vector3(0, r * 0.07, r * 0.24),
    new THREE.Vector3(0, -r * 0.02, r * 0.48),
  );
  corpoDoBico.add(new THREE.Mesh(tuboAfinado(curva, 14, r * 0.15, r * 0.05, 12), toon(corBico)));
  const ponta = new THREE.Mesh(new THREE.SphereGeometry(r * 0.055, 10, 8), toon(corBico));
  ponta.position.copy(curva.getPoint(1));
  corpoDoBico.add(ponta);
  const unha = new THREE.Mesh(new THREE.SphereGeometry(r * 0.038, 10, 8), toon(P.cisneBicoBase));
  unha.scale.set(1.1, 0.6, 0.8);
  unha.position.copy(curva.getPoint(1)).add(new THREE.Vector3(0, r * 0.032, r * 0.012));
  corpoDoBico.add(unha);
  bico.add(corpoDoBico);
  // o calombo preto em cima da base do bico (o do cisne de verdade)
  const calombo = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 12, 10), toon(P.cisneBicoBase));
  calombo.scale.set(0.9, 0.75, 1);
  calombo.position.set(0, r * 0.055, r * 0.02);
  bico.add(calombo);
  g.add(bico);

  // os OLHINHOS do cisne, pousados no capuz de cada lado do bico: o oval escuro com o brilho e o aro prateado
  const matOlho = toon(P.cisneOlho);
  const matBrilho = toon(P.cisneBranco);
  const matAro = toon(P.cisnePrata);
  for (const s of [-1, 1] as const) {
    const p = ponto(s * 0.4, 0.72, r * 0.004);
    const olho = new THREE.Group();
    olho.position.copy(p);
    olho.lookAt(p.clone().add(p.clone().normalize()));
    const oval = new THREE.Mesh(new THREE.SphereGeometry(r * 0.085, 14, 10), matOlho);
    oval.scale.set(0.82, 1, 0.38);
    olho.add(oval);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(r * 0.09, r * 0.012, 6, 24), matAro);
    aro.scale.set(0.82, 1, 1);
    olho.add(aro);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(r * 0.026, 8, 6), matBrilho);
    brilho.position.set(-s * r * 0.02, r * 0.03, r * 0.026);
    olho.add(brilho);
    g.add(olho);
  }
  return fundir(g);
}

/**
 * O VESTIDO DE CISNE (tronco): o corpete de plumagem em escama com o decote
 * de coração e a GOLA DE PENAS na beira, o CÓS de cristal (a faixa prateada
 * de brilhinhos com os cristais em volta e o maior na frente) e o TUTU: o
 * pano de plumagem e duas saias de tule por cima (a saia viva: acompanha a
 * perna), e três voltas de PENAS FOFAS caindo do cós. Os braços e as pernas
 * ficam à mostra (a meia-calça do kit cobre as pernas).
 */
function vestidoDeCisne(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const c = alturas(m);
  const cor = peca?.cor ?? P.cisneBranco;
  const prata = peca?.detalheDoModelo ?? P.cisnePrata;
  const rnd = sorteio(1612);
  const yCosBaixo = c.quadril + h * 0.05;
  const yCosCima = c.quadril + h * 0.08;
  const rCos = Math.max(c.r * 1.17, h * 0.122 * w);

  // o CORPETE: o decote de coração, um tico mais baixo no meio da frente
  const yBase = c.cilindroAlto - h * 0.006;
  const decote = (a: number): number => {
    const d = Math.abs(a);
    if (d < 0.55) {
      const t = d / 0.55;
      return yBase - h * 0.014 * (1 - t) + h * 0.011 * Math.sin(Math.PI * t);
    }
    return yBase + h * 0.006 * THREE.MathUtils.smoothstep(d, 0.55, 1.5);
  };
  g.add(new THREE.Mesh(corpete(m, { decote, baixo: yCosCima - h * 0.006, folga: 1.03, colunas: 80 }), toon(cor, { mapa: plumagem(h * 0.05) })));

  const penas: Pena[] = [];
  // a gola de penas na beira do decote, subindo e abrindo um pouco para fora
  for (let i = 0; i < 44; i++) {
    const a = -Math.PI + ((i + 0.5) / 44) * Math.PI * 2;
    const y = decote(a) - h * 0.006;
    const p = naPele(m, a, y, 1.05);
    const fora = new THREE.Vector3(Math.sin(a) * ACHATA, 0, Math.cos(a)).normalize();
    const dir = fora.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, 1, 0)).normalize();
    const L = h * 0.026 * (0.9 + rnd() * 0.2);
    penas.push({ de: p.addScaledVector(dir, -L * 0.35), dir, face: fora, L, larg: 1.2, cor: tomDePena(cor, rnd) });
  }

  // o CÓS prateado: do raio do corpete até o do calção (cobre o calção do rig), com os cristais
  const cos = torneada([
    [rCos * 0.99, yCosBaixo],
    [rCos * 1.012, yCosBaixo + h * 0.004],
    [rCos * 1.012, yCosCima - h * 0.004],
    [rCos * 0.99, yCosCima],
    [raioDoTronco(m, yCosCima) * 0.98, yCosCima + h * 0.002],
  ], 0, () => 0, 56);
  cos.scale(1, 1, 0.86);
  g.add(new THREE.Mesh(cos, toon(prata, { mapa: brilhinhos(0.08) })));
  const N = 16;
  const cristais = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), toon(P.cisneCristal), N);
  const mtx = new THREE.Matrix4();
  const yMeio = (yCosBaixo + yCosCima) / 2;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    const grande = k === 0;
    const R = rCos * 1.02 + (grande ? h * 0.004 : h * 0.002);
    const p = new THREE.Vector3(Math.sin(a) * R, yMeio, Math.cos(a) * R * 0.86);
    const e = grande ? h * 0.011 : h * 0.0055;
    mtx.compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(e * 0.8, e * 1.25, e * 0.5));
    cristais.setMatrixAt(k, mtx);
  }
  cristais.instanceMatrix.needsUpdate = true;
  cristais.computeBoundingSphere();
  g.add(cristais);

  // o TUTU: o pano de plumagem e duas saias de tule por cima, curtinhas e abertas
  const yTopo = yCosBaixo + h * 0.003;
  const yBarra = c.quadril - h * 0.04;
  const raioDoTutu = evase(rCos * 1.005, c.r * 2.0, 14, h * 0.006, 0.6);
  g.add(saiaViva(m, { yTopo, yBarra, raio: raioDoTutu, achata: 0.86, colunas: 72 }, toon(cor, { mapa: plumagem(h * 0.04), doubleSide: true })));
  const tule = toon(cor, { opacity: 0.55, doubleSide: true });
  for (let k = 0; k < 2; k++) {
    g.add(saiaViva(m, {
      yTopo, yBarra: yBarra - h * (0.008 + k * 0.006),
      raio: evase(rCos * (1.02 + k * 0.02), c.r * (2.2 + k * 0.16), 20 + k * 6, h * 0.008, 0.55),
      achata: 0.86, colunas: 76 + k * 8, camada: h * 0.004 * (k + 1),
    }, tule));
  }
  // as PENAS FOFAS: três voltas caindo do cós por cima do tutu, só no alto dele (o pano de baixo é que mexe com a perna)
  const altura = yTopo - yBarra;
  const naSaia = (a: number, t: number, sai: number): THREE.Vector3 => {
    const R = raioDoTutu(a, t) + sai;
    return new THREE.Vector3(Math.sin(a) * R, yTopo - altura * t, Math.cos(a) * R * 0.86);
  };
  for (const [volta, quantas, t, compr] of [[0, 30, 0.02, 0.05], [1, 28, 0.12, 0.052], [2, 26, 0.22, 0.048]] as const) {
    for (let i = 0; i < quantas; i++) {
      const a = ((i + 0.5 * volta) / quantas) * Math.PI * 2 + rnd() * 0.05;
      const de = naSaia(a, t, h * (0.006 + volta * 0.004));
      const desce = naSaia(a, t + 0.25, h * (0.006 + volta * 0.004)).sub(de).normalize();
      const fora = new THREE.Vector3(Math.sin(a), 0, Math.cos(a) * 0.86).normalize();
      penas.push({ de, dir: desce, face: fora, L: h * compr * (0.9 + rnd() * 0.2), larg: 1.35, cor: tomDePena(cor, rnd) });
    }
  }
  g.add(lotePenas(penas));
  return fundir(g);
}

/** o PUNHO DE PLUMAS do vestido de cisne (`extraBraco`): a boa fofinha no pulso, com o aro prateado de cristal */
function punhoDeCisne(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const c = corpoDe(m);
  const cor = peca?.cor ?? P.cisneBranco;
  const prata = peca?.detalheDoModelo ?? P.cisnePrata;
  const y = c.yPulso + h * 0.016;
  const R = h * 0.037 * w;
  const volta: THREE.Vector3[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    volta.push(new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R));
  }
  g.add(new THREE.Mesh(boaFofa(volta, h * 0.009, 5, true, 40), toon(cor, { mapa: feltro(0.05) })));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R * 1.0, h * 0.003, 6, 24), toon(prata, { mapa: brilhinhos(0.08) }));
  aro.rotation.x = Math.PI / 2;
  aro.position.y = y + h * 0.011;
  g.add(aro);
  return fundir(g);
}

/**
 * AS ASINHAS DE CISNE (acessório, presas nas costas): cada asa é a base de
 * plumagem com a borda de ataque fofinha e TRÊS FILEIRAS DE PENAS em lote —
 * as rêmiges longas da ponta (na cor do detalhe: cinza-gelo no branco,
 * brancas no negro), as secundárias e as coberteiras por cima. Batem devagar
 * parado e depressa andando, como as do morceguinho. Encostam na roupa de
 * baixo (`m.porBaixo`): no trench ou no vestido rodado, elas vão junto.
 */
function asinhasDeCisne(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h } = m;
  const c = corpoDe(m);
  const cor = peca?.cor ?? P.cisneBranco;
  const corPonta = peca?.corDetalhe ?? P.cisnePontaClara;
  const rnd = sorteio(4040);
  const yBase = c.quadril + m.torsoH * 0.66;
  const costas = Math.max(c.r * c.ACHATA * 1.02, m.porBaixo?.(Math.PI, yBase) ?? 0);
  const zCostas = -costas - h * 0.01;
  const e = h * 0.22; // a envergadura de uma asa

  // a base: a silhueta de asa, com a borda de ataque subindo até o "pulso" e descendo até a ponta
  const asa = new THREE.Shape();
  asa.moveTo(0, e * 0.06);
  asa.quadraticCurveTo(e * 0.3, e * 0.5, e * 0.6, e * 0.55);
  asa.quadraticCurveTo(e * 0.86, e * 0.55, e * 0.98, e * 0.4);
  asa.quadraticCurveTo(e * 0.7, e * 0.12, e * 0.42, e * 0.02);
  asa.quadraticCurveTo(e * 0.2, -e * 0.06, 0, -e * 0.08);
  asa.closePath();
  const geoAsa = chapa(asa, h * 0.004, h * 0.003, 14);
  geoAsa.translate(0, 0, -h * 0.002);
  const matBase = toon(cor, { mapa: plumagem(h * 0.045) });
  const borda = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, e * 0.06, 0), new THREE.Vector3(e * 0.3, e * 0.5, 0), new THREE.Vector3(e * 0.6, e * 0.55, 0),
  );
  const borda2 = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(e * 0.6, e * 0.55, 0), new THREE.Vector3(e * 0.86, e * 0.55, 0), new THREE.Vector3(e * 0.98, e * 0.4, 0),
  );

  /** as penas de UMA asa, no quadro dela (a da esquerda é a mesma com o x virado) */
  const penasDaAsa = (s: -1 | 1): Pena[] => {
    const lista: Pena[] = [];
    const face = new THREE.Vector3(0, 0, 1);
    const pena = (x: number, y: number, z: number, angulo: number, L: number, corDela: number, larg = 1.4): void => {
      lista.push({
        de: new THREE.Vector3(s * x, y, z),
        dir: new THREE.Vector3(s * Math.cos(angulo), Math.sin(angulo), 0),
        face, L: L * (0.94 + rnd() * 0.12), larg, cor: tomDePena(corDela, rnd),
      });
    };
    const graus = THREE.MathUtils.degToRad;
    // as rêmiges da ponta, as mais compridas por fora, na cor da asa — e cada uma
    // com a PONTA na cor do detalhe: uma pena mais comprida ATRÁS dela (do lado
    // do corpo), da mesma largura, que só aparece onde passa do fim. De costas,
    // o capuz tapa a metade de dentro da asa e o que sobra à vista é este leque:
    // com as rêmiges inteiras brancas, o cisne negro parecia ter asa branca
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = THREE.MathUtils.lerp(e * 0.56, e * 0.9, t);
      const y = THREE.MathUtils.lerp(e * 0.44, e * 0.38, t);
      const ang = graus(THREE.MathUtils.lerp(-88, -22, t));
      const L = e * THREE.MathUtils.lerp(0.42, 0.52, t);
      pena(x, y, -h * 0.0012 * i, ang, L, cor, 1.35);
      pena(x, y, h * 0.0035, ang, L * 1.3, corPonta, 1.04);
      // e a mesma rêmige outra vez do lado do corpo: de frente, a pena da ponta
      // fica no meio das duas e também só aparece o fim dela
      pena(x, y, h * 0.0055, ang, L, cor, 1.35);
    }
    // as secundárias, caindo do braço da asa
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      pena(THREE.MathUtils.lerp(e * 0.06, e * 0.54, t), THREE.MathUtils.lerp(e * 0.22, e * 0.42, t), -h * 0.003 - h * 0.0008 * i,
        graus(THREE.MathUtils.lerp(-100, -88, t)), e * THREE.MathUtils.lerp(0.3, 0.42, t), cor, 1.5);
    }
    // as coberteiras, em duas fileiras por cima (do lado de fora, o das costas)
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      pena(THREE.MathUtils.lerp(e * 0.06, e * 0.82, t), THREE.MathUtils.lerp(e * 0.3, e * 0.5, t) - e * 0.02 * Math.sin(Math.PI * t), -h * 0.0065,
        graus(THREE.MathUtils.lerp(-95, -60, t)), e * 0.22, cor, 1.6);
    }
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      pena(THREE.MathUtils.lerp(e * 0.1, e * 0.72, t), THREE.MathUtils.lerp(e * 0.36, e * 0.55, t) - e * 0.03 * Math.sin(Math.PI * t), -h * 0.009,
        graus(THREE.MathUtils.lerp(-92, -70, t)), e * 0.15, cor, 1.7);
    }
    return lista;
  };

  const asas = new THREE.Group();
  asas.name = 'asas';
  const pivos: THREE.Group[] = [];
  let malha: THREE.Mesh | null = null;
  for (const s of [-1, 1] as const) {
    const pivo = new THREE.Group();
    pivo.position.set(s * h * 0.014, yBase, zCostas);
    const lamina = new THREE.Group();
    // abre para o lado, um pouco para trás e para cima (a da esquerda é a forma ESPELHADA)
    lamina.rotation.set(0.15, s * 0.26, s * 0.48);
    const base = new THREE.Mesh(s > 0 ? geoAsa : espelhada(geoAsa), matBase);
    lamina.add(base);
    if (s > 0) malha = base;
    for (const curva of [borda, borda2]) {
      const pts = curva.getPoints(10).map((p) => new THREE.Vector3(s * p.x, p.y, -h * 0.004));
      lamina.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, h * 0.0075, 8, false), toon(cor, { mapa: feltro(0.05) })));
    }
    lamina.add(lotePenas(penasDaAsa(s)));
    pivo.add(lamina);
    asas.add(pivo);
    pivos.push(pivo);
  }
  // o miolo que prende as duas asas nas costas: um laço de cetim prateado
  const presa = new THREE.Mesh(new THREE.SphereGeometry(h * 0.013, 12, 8), toon(P.cisnePrata, { mapa: brilhinhos(0.08) }));
  presa.scale.z = 0.55;
  presa.position.set(0, yBase, zCostas + h * 0.003);
  g.add(presa);
  g.add(asas);

  // BATER AS ASAS: devagar parado, mais largo e depressa andando
  const passo = medidorDePasso();
  let fase = 0;
  let ultimaVez = 0;
  let ultimoQuadro = -1;
  const bater = (renderer: THREE.WebGLRenderer): void => {
    const quadro = renderer.info.render.frame;
    if (quadro === ultimoQuadro) return;
    ultimoQuadro = quadro;
    const agora = performance.now();
    const dt = ultimaVez ? Math.min(0.1, (agora - ultimaVez) / 1000) : 0;
    ultimaVez = agora;
    const v = Math.min(1, Math.abs(passo(g, dt)) / 2);
    fase += dt * (1.6 + 5 * v) * Math.PI;
    const bate = Math.sin(fase) * (0.07 + 0.22 * v);
    pivos[0].rotation.y = -bate;
    pivos[1].rotation.y = bate;
  };
  if (malha) (malha as THREE.Mesh).onBeforeRender = bater;
  return g;
}

/**
 * A MEIA-CALÇA DE BAILARINA (pernas): justa e lisa, com o brilho do cetim, e
 * uma fileira de cristaizinhos descendo pela costura de fora.
 */
function meiaDeBailarina(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const cor = peca?.cor ?? P.cisneBranco;
  const TOPO = h * 0.012;
  const FIM = -m.legH * 0.86;
  g.add(new THREE.Mesh(torneada([
    [h * 0.02 * w, TOPO + h * 0.004],
    [h * 0.048 * w, TOPO],
    [h * 0.046 * w, -m.legH * 0.4],
    [h * 0.044 * w, FIM],
  ], 0, () => 0, 24), toon(cor, { mapa: brilhinhos(0.1), doubleSide: true })));
  const N = 7;
  const cristais = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), toon(P.cisneCristal), N);
  const mtx = new THREE.Matrix4();
  for (let k = 0; k < N; k++) {
    const t = (k + 0.5) / N;
    const y = THREE.MathUtils.lerp(-m.legH * 0.08, -m.legH * 0.78, t);
    const R = h * THREE.MathUtils.lerp(0.048, 0.044, t) * w + h * 0.002;
    const e = h * (0.0032 - 0.0012 * t);
    mtx.compose(new THREE.Vector3(lado * R, y, 0), new THREE.Quaternion(), new THREE.Vector3(e * 0.5, e, e * 0.8));
    cristais.setMatrixAt(k, mtx);
  }
  cristais.instanceMatrix.needsUpdate = true;
  cristais.computeBoundingSphere();
  g.add(cristais);
  return fundir(g);
}

/**
 * AS BOTINHAS DE GALA PRATEADAS (pés, substituem o pé): botinha de
 * patinação de cano alto em prata de brilhinhos, com o cadarço cruzado na
 * frente do cano, o cristal no alto e a GOLA DE PLUMAS na boca do cano (na
 * cor do detalhe). Sem a lâmina (ver o topo do arquivo).
 */
function botinhasDeGala(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const h = m.h;
  const cor = peca?.cor ?? P.cisnePrata;
  const corPena = peca?.corDetalhe ?? P.cisneBranco;
  const cano = h * 0.09;
  const { g, rCano } = bota(m, { cor, sola: P.cisnePrataEscura, cano, abre: h * 0.004, rebaixa: 0.32, escala: 1.0, textura: brilhinhos(0.06) });
  const chao = -m.legH;
  // o cadarço cruzado na frente do cano
  const matCadarco = toon(P.cisnePrataEscura);
  for (let k = 0; k < 3; k++) {
    const y = chao + h * 0.04 + k * h * 0.016;
    for (const giro of [-0.7, 0.7]) {
      const fio = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.0018, h * 0.014, 2, 6), matCadarco);
      fio.rotation.z = giro;
      fio.position.set(0, y, rCano * (1.02 + 0.01 * k) + h * 0.002);
      g.add(fio);
    }
  }
  // o cristal na frente, logo abaixo da gola
  const cristal = new THREE.Mesh(new THREE.OctahedronGeometry(h * 0.006, 0), toon(P.cisneCristal));
  cristal.scale.set(0.8, 1.2, 0.5);
  cristal.position.set(0, chao + cano - h * 0.014, rCano * 1.06 + h * 0.004);
  g.add(cristal);
  // a gola de plumas na boca do cano
  const volta: THREE.Vector3[] = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    volta.push(new THREE.Vector3(Math.sin(a) * (rCano * 1.05 + h * 0.004), chao + cano + h * 0.002, Math.cos(a) * (rCano * 1.05 + h * 0.004)));
  }
  g.add(new THREE.Mesh(boaFofa(volta, h * 0.011, 9, true, 48), toon(corPena, { mapa: feltro(0.05) })));
  return fundir(g);
}

// ========================================================== O INVERNO EM PARIS

/**
 * A BOINA (cabeça): o feltro torneado, gordinho, pousado inclinado para o
 * lado direito no alto do cabelo, com a faixa de couro da cor do detalhe, o
 * biquinho no meio do tampo e o RAMINHO DE AZEVINHO (três folhas e três
 * frutinhas) preso na faixa, na frente do lado esquerdo.
 */
function boinaDeParis(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const r = m.headR;
  const cor = peca?.cor ?? P.parisBoinaVermelha;
  const faixa = peca?.corDetalhe ?? P.parisFaixaDaBoina;
  const RC = r * 0.58;
  const base = alturaDaAba(m, RC) - r * 0.03;
  const boina = new THREE.Group();
  boina.position.y = base;
  boina.rotation.set(-0.08, 0, -0.32);
  g.add(boina);
  const matFeltro = toon(cor, { mapa: feltro(0.05) });
  boina.add(new THREE.Mesh(torneada([
    [RC * 1.0, -r * 0.01],
    [RC * 1.07, r * 0.07],
    [RC * 1.4, r * 0.17],
    [RC * 1.44, r * 0.24],
    [RC * 1.26, r * 0.32],
    [RC * 0.74, r * 0.38],
    [0.0001, r * 0.39],
  ], 0, () => 0, 48), matFeltro));
  // a faixa de couro em volta da boca
  boina.add(new THREE.Mesh(torneada([[RC * 0.99, -r * 0.03], [RC * 1.02, -r * 0.02], [RC * 1.04, r * 0.05], [RC * 1.03, r * 0.065]], 0, () => 0, 48), toon(faixa)));
  // o biquinho do tampo
  const biquinho = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.018, r * 0.03, r * 0.09, 8), matFeltro);
  biquinho.position.y = r * 0.42;
  boina.add(biquinho);
  // o RAMINHO DE AZEVINHO na faixa, na frente do lado esquerdo (o lado que a boina deixa mais baixo)
  const ramo = new THREE.Group();
  const aRamo = -0.55;
  // na beira mais larga do feltro, por fora: as folhas abrem para os lados e para baixo (para cima, furavam a boina)
  ramo.position.set(Math.sin(aRamo) * RC * 1.47, r * 0.2, Math.cos(aRamo) * RC * 1.47);
  ramo.lookAt(ramo.position.clone().multiplyScalar(2));
  const matFolha = toon(P.parisAzevinhoFolha, { doubleSide: true });
  for (const [k, giro] of [[0, -1.4], [1, Math.PI], [2, 1.4]] as const) {
    const folha = new THREE.Mesh(folhaDeAzevinho(r * 0.36, r * 0.13), matFolha);
    folha.rotation.z = giro;
    folha.position.z = r * 0.004 * k;
    ramo.add(folha);
  }
  const matFruto = toon(P.parisAzevinhoFruto);
  for (const [x, y] of [[-r * 0.03, r * 0.02], [r * 0.035, r * 0.03], [0, -r * 0.03]] as const) {
    const fruto = new THREE.Mesh(new THREE.SphereGeometry(r * 0.06, 10, 8), matFruto);
    fruto.position.set(x, y, r * 0.03);
    ramo.add(fruto);
  }
  boina.add(ramo);
  return fundir(g);
}

/**
 * O TRENCH CREME DE PARIS (tronco): o trench da boutique (`casacoTrench`, o
 * corpo, as lapelas, a pala, os botões de chifre, o cinto e a saia de dois
 * painéis que acompanha a perna) em creme, e o broche da TORRE EIFFEL na
 * lapela direita (a esquerda é a das pontas do cachecol).
 */
function trenchDeParis(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h } = m;
  const c = alturas(m);
  g.add(casacoTrench(m, lado, peca));
  // a torre: o pé de arco, o corpo afinando e a agulha, numa chapinha de bronze
  const e = h * 0.034;
  const torre = new THREE.Shape();
  torre.moveTo(-e * 0.32, 0);
  torre.quadraticCurveTo(-e * 0.2, e * 0.3, -e * 0.11, e * 0.45);
  torre.lineTo(-e * 0.05, e * 0.82);
  torre.lineTo(-e * 0.012, e * 1.0);
  torre.lineTo(e * 0.012, e * 1.0);
  torre.lineTo(e * 0.05, e * 0.82);
  torre.lineTo(e * 0.11, e * 0.45);
  torre.quadraticCurveTo(e * 0.2, e * 0.3, e * 0.32, 0);
  torre.lineTo(e * 0.16, 0);
  torre.quadraticCurveTo(0, e * 0.2, -e * 0.16, 0);
  torre.closePath();
  const broche = new THREE.Mesh(chapa(torre, h * 0.0022, h * 0.0012, 6), toon(P.parisTorreEiffel));
  const pino = new THREE.Group();
  pino.add(broche);
  broche.position.y = -e * 0.5;
  naPeleOlhando(pino, m, 0.5, c.cilindroAlto - h * 0.045, 1.14);
  g.add(pino);
  return fundir(g);
}

/**
 * O CACHECOL DE PARIS (acessório, preso no corpo): tricô listrado de azul,
 * branco e vermelho com floquinhos, duas voltas em volta do pescoço — por
 * cima do que estiver por baixo (`m.porBaixo`: a gola do trench) — e as duas
 * pontas caindo pela frente, uma mais comprida, com a franja nas três cores.
 */
function cachecolDeParis(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h } = m;
  const c = corpoDe(m);
  const azul = peca?.cor ?? P.parisAzul;
  const vermelho = peca?.corDetalhe ?? P.parisVermelho;
  const mat = toon(0xffffff, { mapa: tricoTricolor(azul, vermelho, h * 0.12), doubleSide: true });
  const yGola = c.topo - m.torsoH * 0.06;
  /** do eixo do corpo até a pele (ou o pano por baixo, se estiver mais para fora), na direção `a` */
  const raioEm = (a: number, y: number): number => {
    const R = Math.max(raioDoTronco(m, y), h * 0.04) * 1.06;
    const pele = R / Math.sqrt(Math.sin(a) ** 2 + (Math.cos(a) / ACHATA) ** 2);
    return Math.max(pele, (m.porBaixo?.(a, y) ?? 0) + h * 0.004, c.r * 0.66);
  };
  const em = (a: number, y: number, folga: number): THREE.Vector3 => {
    const R = raioEm(a, y) + folga;
    return new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R);
  };

  // as duas voltas: tubos fechados em volta do pescoço, achatados na vertical (pano dobrado)
  for (const [k, dy, gross] of [[0, 0, 0.022], [1, h * 0.03, 0.019]] as const) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      const y = yGola + dy - Math.max(0, Math.cos(a)) * h * 0.014 + Math.sin(a * 3 + k) * h * 0.002;
      pts.push(em(a, y, h * (gross + 0.002 - k * 0.006)));
    }
    const curva = new THREE.CatmullRomCurve3(pts, true);
    const geo = new THREE.TubeGeometry(curva, 72, h * gross, 10, true);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const L = curva.getLength();
    const yc = yGola + dy;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, yc + (pos.getY(i) - yc) * 1.25);
      uv.setXY(i, uv.getX(i) * L, uv.getY(i) * h * 0.1);
    }
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, mat));
  }

  // as DUAS PONTAS: saem da frente-esquerda e caem pela frente, uma mais comprida que a outra
  const aNo = -0.32;
  const larg = h * 0.044;
  const esp = h * 0.008;
  const pontas: Array<{ curva: THREE.Curve<THREE.Vector3>; fora: (t: number) => THREE.Vector3 }> = [];
  for (const [k, desvio, comprimento] of [[0, -0.16, 0.2], [1, 0.08, 0.15]] as const) {
    const pts: THREE.Vector3[] = [em(aNo + desvio * 0.3, yGola - h * 0.006, h * (0.034 + k * 0.008))];
    const N = 5;
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const y = yGola - h * 0.006 - h * comprimento * t;
      pts.push(em(aNo + desvio * t, y, h * (0.016 + 0.01 * t + k * 0.009)));
    }
    const curva = new THREE.CatmullRomCurve3(pts);
    pontas.push({ curva, fora: (t) => { const p = curva.getPointAt(t); return new THREE.Vector3(p.x, 0, p.z).normalize(); } });
  }
  const franja = new THREE.CylinderGeometry(h * 0.0022, h * 0.0028, 1, 4, 1);
  franja.translate(0, -0.5, 0);
  const fios = new THREE.InstancedMesh(franja, toon(0xffffff), pontas.length * 9);
  const cores = [new THREE.Color(azul), new THREE.Color(P.parisBranco), new THREE.Color(vermelho)];
  const rnd = sorteio(1789);
  let n = 0;
  for (const { curva, fora } of pontas) {
    g.add(new THREE.Mesh(fita(curva, larg, esp, fora, 30), mat));
    const p = curva.getPointAt(1);
    const T = curva.getTangentAt(1).normalize();
    const S = new THREE.Vector3().crossVectors(T, fora(1)).normalize();
    for (let k = 0; k < 9; k++) {
      const x = (k / 8 - 0.5) * larg * 0.85;
      const de = p.clone().addScaledVector(S, x);
      const L = h * (0.018 + rnd() * 0.008);
      const dir = T.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.2, 0, (rnd() - 0.5) * 0.2)).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      fios.setMatrixAt(n, new THREE.Matrix4().compose(de, q, new THREE.Vector3(1, L, 1)));
      fios.setColorAt(n, cores[Math.floor(k / 3)]);
      n += 1;
    }
  }
  fios.instanceMatrix.needsUpdate = true;
  if (fios.instanceColor) fios.instanceColor.needsUpdate = true;
  fios.computeBoundingSphere();
  g.add(fios);
  // o nó, na frente-esquerda, por cima de onde as pontas saem
  const no = new THREE.Mesh(new THREE.SphereGeometry(h * 0.021, 14, 10), mat);
  no.scale.set(1.15, 0.9, 0.75);
  no.position.copy(em(aNo, yGola - h * 0.004, h * 0.03));
  g.add(no);
  return fundir(g);
}

/**
 * AS LUVAS SEM DEDOS (mãos): o tricô cobre a mão até o meio dos dedos (a
 * ponta deles fica de fora, na pele), com o vivo canelado na beira, o
 * dedão de fora, o punho canelado com a listra branca e um FLOQUINHO
 * branco no dorso.
 */
function luvasSemDedos(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const c = corpoDe(m);
  const cor = peca?.cor ?? P.parisBoinaVermelha;
  const detalhe = peca?.corDetalhe ?? P.parisBranco;
  const la = toon(cor, { mapa: trico(0.03) });
  const R = c.raioMao * 1.1;
  // a mão: a esfera aberta embaixo (a ponta dos dedos é a pele da mão do rig, que fica de fora)
  const CORTE = Math.PI * 0.66;
  const mao = new THREE.Mesh(new THREE.SphereGeometry(R, 18, 12, 0, Math.PI * 2, 0, CORTE), toon(cor, { mapa: trico(0.03), doubleSide: true }));
  mao.position.y = c.yMao;
  mao.scale.set(1, 1.12, 0.96);
  g.add(mao);
  const vivo = new THREE.Mesh(new THREE.TorusGeometry(R * Math.sin(CORTE) * 1.02, h * 0.0035, 6, 24), toon(detalhe));
  vivo.rotation.x = Math.PI / 2;
  vivo.scale.set(1, 0.96, 1);
  vivo.position.y = c.yMao + R * Math.cos(CORTE) * 1.12;
  g.add(vivo);
  // o dedão, de fora
  const polegar = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.012 * w, h * 0.01, 4, 8), la);
  polegar.position.set(-lado * h * 0.021 * w, c.yMao + h * 0.006, h * 0.024 * w);
  polegar.rotation.set(0.5, 0, lado * 0.6);
  g.add(polegar);
  // o punho canelado, com a listra branca
  const y0 = c.yPulso - h * 0.004;
  const y1 = c.yPulso + h * 0.03;
  const r0 = h * 0.041 * w;
  g.add(new THREE.Mesh(torneada([[r0, y0], [r0 * 1.04, y0 + h * 0.004], [r0 * 1.04, y1 - h * 0.003], [r0, y1]], 14, () => h * 0.0016, 28), la));
  const listra = new THREE.Mesh(new THREE.TorusGeometry(r0 * 1.05, h * 0.0028, 5, 28), toon(detalhe));
  listra.rotation.x = Math.PI / 2;
  listra.position.y = (y0 + y1) / 2;
  g.add(listra);
  // o floquinho branco no dorso (o lado de fora da mão)
  const flocoNoDorso = floco(h * 0.011, toon(detalhe));
  flocoNoDorso.position.set(lado * R * 0.99, c.yMao + h * 0.008, 0);
  flocoNoDorso.rotation.y = lado * Math.PI / 2;
  g.add(flocoNoDorso);
  return fundir(g);
}

export {
  // o cisne de inverno
  capuzDeCisne, vestidoDeCisne, punhoDeCisne, asinhasDeCisne, meiaDeBailarina, botinhasDeGala,
  // o inverno em paris
  boinaDeParis, trenchDeParis, mangaDoTrench as mangaDoTrenchDeParis, cachecolDeParis, luvasSemDedos,
};
