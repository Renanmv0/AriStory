import * as THREE from 'three';
import { PALETTE as P } from '../palette';
import { toon } from '../core/materials';
import { acabar } from './acabamento';
import { quina } from './lojaDeRoupas';
import { veioDeMadeira } from './texturasDeCasa';
import type { MemoriaPintada } from './memoriasData';
import { CAMINHO, LINHAS, PARADAS, PONTOS, destinosDoPonto, type Linha, type Parada, type Ponto } from './linhasDeOnibus';

/**
 * ================================================== O PONTO DE ÔNIBUS
 *
 * Pedido do Renan (2026-12-25): da casa para o parque se andava pela calçada "sem nenhuma sinalização", e no Villa Lobos
 * não havia "indicação nenhuma de onde pegar esse ônibus". O abrigo antigo (o `busStop()` do kit, de caixas lisas) deu
 * lugar a este, um só para os cinco pontos, na família do banco e do poste do parque (ferro verde-garrafa, madeira com
 * veio, um fio de dourado):
 *
 *  - o ABRIGO: três pórticos de tubo que saem do chão atrás e se curvam por cima (sem pé na frente: quem espera fica à
 *    vista), o telhado abaulado com os vincos e o forro claro aceso, o vidro no fundo e numa ponta, o banco de ripa, a
 *    lixeira do parque e o piso tátil na beira;
 *  - a TESTEIRA, dos dois lados, escrita: a bolinha da cor da linha e para onde o ônibus vai. É o que se lê de longe;
 *  - o PAINEL na ponta, com o ônibus branco em cima: o desenho das linhas (o mesmo que abre na tela, `cartaDasLinhas`),
 *    com o alfinete em "vocês estão aqui". A parada que a dupla ainda não conhece é um "???", como no mapa do carro;
 *  - a SETA (`setaDoOnibus`), para o Villa Lobos, que tem dois pontos: de um se acha o outro.
 *
 * O contrato é o do abrigo antigo (os colisores das cenas continuam valendo): 4,6 m, a boca para o `+Z`, o fundo em
 * `z = −1`, o painel fora do abrigo, em `x = −4,2` (mais perto, a testeira o
 * tapava na câmera de sempre) e encostado no fundo, como o banco: no meio da calçada ele fechava a passagem. A base em `y = 0`.
 */
export const PONTO_DE_ONIBUS = {
  comprimento: 4.6,
  /** o fundo com o banco (o colisor: o meio e as meias medidas) */
  fundo: { z: -0.43, meiaLargura: 2.35, meiaFundura: 0.69 },
  /** o painel das linhas, na ponta */
  painel: { x: -4.2, z: -0.55, meiaLargura: 0.5, meiaFundura: 0.12 },
  /** onde se espera (a frente do banco) e onde se lê o painel */
  espera: { x: 0.4, z: 0.8 },
  leitura: { x: -4.2, z: 0.3 },
} as const;

const css = (cor: number): string => `#${cor.toString(16).padStart(6, '0')}`;
const FONTE = 'Nunito, ui-rounded, system-ui, sans-serif';

// ===================================================================== a pintura

/** o ônibus de lado, em branco (o pictograma), dentro de `[x, y, l]` */
function pintarOnibus(c: CanvasRenderingContext2D, x: number, y: number, l: number, cor: string, fundo: string): void {
  const a = l * 0.62;
  c.save();
  c.translate(x, y);
  c.fillStyle = cor;
  c.beginPath(); c.roundRect(0, 0, l, a * 0.84, l * 0.11); c.fill();
  for (const r of [0.24, 0.76]) { c.beginPath(); c.arc(l * r, a * 0.84, l * 0.115, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = fundo;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(l * (0.08 + i * 0.235), a * 0.14, l * 0.19, a * 0.29, l * 0.03); c.fill(); }
  c.beginPath(); c.roundRect(l * 0.79, a * 0.14, l * 0.14, a * 0.46, l * 0.03); c.fill();
  for (const r of [0.24, 0.76]) { c.beginPath(); c.arc(l * r, a * 0.84, l * 0.05, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

/** a figurinha de cada parada, em traço, num quadrado de lado `s` com o meio em `[x, y]` */
function pintarParada(c: CanvasRenderingContext2D, qual: Parada, x: number, y: number, s: number, tinta: string): void {
  c.save();
  c.translate(x, y);
  c.strokeStyle = c.fillStyle = tinta;
  c.lineWidth = s * 0.075;
  c.lineCap = c.lineJoin = 'round';
  const r = s / 2;
  const traco = (...pts: number[]): void => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c[i ? 'lineTo' : 'moveTo'](pts[i] * r, pts[i + 1] * r); c.stroke(); };
  if (qual === 'casa') {
    traco(-0.95, 0.02, 0, -0.85, 0.95, 0.02); traco(-0.68, -0.1, -0.68, 0.82, 0.68, 0.82, 0.68, -0.1);
    c.beginPath(); c.roundRect(-0.2 * r, 0.22 * r, 0.4 * r, 0.6 * r, 0.12 * r); c.fill();
  } else if (qual === 'parque') { // a roda gigante
    c.beginPath(); c.arc(0, -0.15 * r, 0.68 * r, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 8; i++) { const g = (i / 8) * Math.PI * 2; c.beginPath(); c.arc(Math.cos(g) * 0.68 * r, -0.15 * r + Math.sin(g) * 0.68 * r, 0.13 * r, 0, Math.PI * 2); c.fill(); }
    traco(-0.5, 0.92, 0, -0.15, 0.5, 0.92); traco(-0.72, 0.92, 0.72, 0.92);
  } else if (qual === 'clube') { // o guarda-sol e a água
    c.beginPath(); c.moveTo(-0.8 * r, -0.12 * r); c.quadraticCurveTo(-0.62 * r, -0.86 * r, 0, -0.88 * r); c.quadraticCurveTo(0.62 * r, -0.86 * r, 0.8 * r, -0.12 * r); c.closePath(); c.fill();
    traco(0, -0.2, 0, 0.42);
    for (const yy of [0.52, 0.86]) { c.beginPath(); c.moveTo(-0.85 * r, yy * r); for (let i = 0; i < 4; i++) c.quadraticCurveTo((-0.85 + 0.425 * i + 0.21) * r, (yy + (i % 2 ? 0.2 : -0.2)) * r, (-0.85 + 0.425 * (i + 1)) * r, yy * r); c.stroke(); }
  } else { // a cara do Gatito
    c.beginPath(); c.moveTo(-0.78 * r, 0.1 * r); c.lineTo(-0.72 * r, -0.86 * r); c.lineTo(-0.24 * r, -0.5 * r); c.lineTo(0.24 * r, -0.5 * r); c.lineTo(0.72 * r, -0.86 * r); c.lineTo(0.78 * r, 0.1 * r);
    c.quadraticCurveTo(0.74 * r, 0.8 * r, 0, 0.82 * r); c.quadraticCurveTo(-0.74 * r, 0.8 * r, -0.78 * r, 0.1 * r); c.stroke();
    for (const l of [-1, 1]) { c.beginPath(); c.arc(l * 0.32 * r, 0.02 * r, 0.1 * r, 0, Math.PI * 2); c.fill(); traco(l * 0.5, 0.34, l * 0.98, 0.26); }
    c.beginPath(); c.arc(0, 0.3 * r, 0.08 * r, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

/** o alfinete de "vocês estão aqui", a ponta em `[x, y]` */
function pintarAlfinete(c: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  c.fillStyle = css(P.alfineteDasLinhas);
  c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - s * 0.62, y - s * 0.62, x - s * 0.5, y - s * 1.3, x, y - s * 1.3); c.bezierCurveTo(x + s * 0.5, y - s * 1.3, x + s * 0.62, y - s * 0.62, x, y); c.fill();
  c.fillStyle = '#ffffff';
  // o coraçãozinho no meio dele: são os dois
  const k = s * 0.2, cy = y - s * 0.86;
  c.beginPath(); c.moveTo(x, cy + k * 1.15); c.bezierCurveTo(x - k * 1.9, cy - k * 0.2, x - k * 0.9, cy - k * 1.5, x, cy - k * 0.45); c.bezierCurveTo(x + k * 0.9, cy - k * 1.5, x + k * 1.9, cy - k * 0.2, x, cy + k * 1.15); c.fill();
}

/**
 * O DESENHO DAS LINHAS, em pé: as quatro paradas de cima a baixo, o traço grosso da cor de cada linha entre elas e o
 * alfinete na de agora. Serve ao painel do abrigo e à folha que abre na tela.
 */
function pintarAsLinhas(c: CanvasRenderingContext2D, w: number, h: number, ponto: Ponto, escolaAberta: boolean, naTela = false): void {
  const tinta = css(P.tintaDasLinhas), apagada = css(P.linhaApagada), aqui = PONTOS[ponto].parada;
  c.fillStyle = css(P.papelDasLinhas); c.fillRect(0, 0, w, h);
  // o cabeçalho
  const topo = h * 0.13;
  c.fillStyle = css(P.bancoFerro); c.fillRect(0, 0, w, topo);
  pintarOnibus(c, w * 0.07, topo * 0.26, topo * 0.78, '#ffffff', css(P.bancoFerro));
  c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.font = `800 ${topo * 0.36}px ${FONTE}`; c.fillText('Linhas de ônibus', w * 0.07 + topo * 1.0, topo * 0.53);
  // as paradas
  const x = w * 0.2, y0 = h * 0.245, passo = (h * 0.88 - y0) / (CAMINHO.length - 1), raio = w * 0.052;
  const y = (p: Parada): number => y0 + CAMINHO.indexOf(p) * passo;
  const conhece = (p: Parada): boolean => p !== 'escola' || escolaAberta || aqui === 'escola';
  for (const linha of Object.keys(LINHAS) as Linha[]) {
    const { cor, pontas: [a, b] } = LINHAS[linha], roda = conhece(a) && conhece(b);
    c.strokeStyle = roda ? css(cor) : apagada; c.lineWidth = w * (roda ? 0.042 : 0.026); c.lineCap = 'round';
    c.setLineDash(roda ? [] : [w * 0.004, w * 0.062]);
    c.beginPath(); c.moveTo(x, y(a) + raio * 1.5); c.lineTo(x, y(b) - raio * 1.5); c.stroke(); c.setLineDash([]);
  }
  for (const p of CAMINHO) {
    const sei = conhece(p), py = y(p);
    c.fillStyle = '#ffffff'; c.strokeStyle = sei ? tinta : apagada; c.lineWidth = w * 0.017;
    c.beginPath(); c.arc(x, py, raio, 0, Math.PI * 2); c.fill(); c.stroke();
    const tx = w * 0.36;
    if (sei) pintarParada(c, p, tx + w * 0.035, py, w * 0.125, tinta);
    c.fillStyle = sei ? tinta : apagada; c.textAlign = 'left';
    c.font = `800 ${w * 0.075}px ${FONTE}`;
    c.fillText(sei ? PARADAS[p].curto : '???', sei ? tx + w * 0.14 : tx, py - (p === aqui || (naTela && p === 'parque') ? w * 0.03 : 0));
    c.font = `600 ${w * 0.046}px ${FONTE}`;
    if (p === aqui) { c.fillStyle = css(P.alfineteDasLinhas); c.fillText('vocês estão aqui', tx + w * 0.14, py + w * 0.043); }
    // os dois pontos do Villa Lobos: a troca de um ônibus para o outro
    else if (naTela && p === 'parque') c.fillText('portão e rua do lado', tx + w * 0.14, py + w * 0.043);
  }
  pintarAlfinete(c, x, y(aqui) - raio * 0.35, w * 0.12);
}

/** a FOLHA DAS LINHAS na tela (`g.lerCarta`) */
export function cartaDasLinhas(ponto: Ponto, escolaAberta: boolean): MemoriaPintada {
  return {
    id: 'linhas-de-onibus', titulo: 'As linhas de ônibus', lugar: PARADAS[PONTOS[ponto].parada].nome,
    legenda: 'Cada ônibus anda uma parada. Desceu, é só pegar o próximo.',
    proporcao: 0.74, pintar: (c, w, h) => pintarAsLinhas(c, w, h, ponto, escolaAberta, true),
  };
}

/*
 * TUDO O QUE É IMPRESSO NUM PONTO MORA NUM ATLAS SÓ (uma textura, um desenho): a testeira em cima (dos dois lados a
 * mesma), o painel das linhas embaixo à esquerda e o pictograma à direita. A letra do jogo chega depois do primeiro
 * quadro: o atlas se pinta de novo quando ela carrega.
 */
const ATLAS = { l: 1024, a: 832, testeira: [0, 0, 1024, 84], painel: [0, 96, 484, 736], picto: [512, 96, 256, 256] } as const;
const atlas = new Map<string, THREE.CanvasTexture>();
function impressosDoPonto(ponto: Ponto, escolaAberta: boolean): THREE.CanvasTexture {
  const chave = `${ponto}|${escolaAberta}`, pronto = atlas.get(chave);
  if (pronto) return pronto;
  const tela = document.createElement('canvas');
  tela.width = ATLAS.l; tela.height = ATLAS.a;
  const t = new THREE.CanvasTexture(tela);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const pintar = (): void => {
    const c = tela.getContext('2d')!;
    c.save(); c.fillStyle = css(P.bancoFerro); c.fillRect(0, 0, ATLAS.l, ATLAS.a);
    // a testeira: o ônibus e, para cada linha, a bolinha da cor dela e para onde vai
    const [, , tl, ta] = ATLAS.testeira;
    pintarOnibus(c, 26, ta * 0.22, 74, '#ffffff', css(P.bancoFerro));
    const nomes = destinosDoPonto(ponto, escolaAberta).map(({ linha, para }) => ({ cor: css(LINHAS[linha].cor), nome: PARADAS[para].curto.toUpperCase() }));
    c.font = `800 ${ta * 0.62}px ${FONTE}`; c.textBaseline = 'middle'; c.textAlign = 'left';
    const larguras = nomes.map((n) => 52 + c.measureText(n.nome).width), soma = larguras.reduce((s, l) => s + l, 0) + (nomes.length - 1) * 54;
    let x = 130 + Math.max(0, (tl - 130 - soma) / 2 - 40);
    nomes.forEach((n, i) => {
      c.fillStyle = n.cor; c.beginPath(); c.arc(x + 18, ta * 0.5, 17, 0, Math.PI * 2); c.fill(); c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.stroke();
      c.fillStyle = '#ffffff'; c.fillText(n.nome, x + 48, ta * 0.55); x += larguras[i] + 54;
    });
    c.restore();
    const [px, py, pl, pa] = ATLAS.painel;
    c.save(); c.translate(px, py); c.beginPath(); c.rect(0, 0, pl, pa); c.clip(); pintarAsLinhas(c, pl, pa, ponto, escolaAberta); c.restore();
    const [qx, qy, q] = ATLAS.picto;
    c.fillStyle = css(P.linhaAzul); c.fillRect(qx, qy, q, q);
    pintarOnibus(c, qx + q * 0.15, qy + q * 0.27, q * 0.7, '#ffffff', css(P.linhaAzul));
    t.needsUpdate = true;
  };
  pintar();
  void document.fonts?.load(`800 40px Nunito`).then(pintar).catch(() => {});
  atlas.set(chave, t);
  return t;
}

/** um plano com o UV numa região do atlas */
function noAtlas(l: number, a: number, [x, y, rl, ra]: readonly [number, number, number, number]): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(l, a), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * rl) / ATLAS.l, 1 - (y + (1 - uv.getY(i)) * ra) / ATLAS.a);
  return geo;
}

// ===================================================================== o abrigo

/** a curva do telhado, de trás para a frente (`z`, `y`), pelo lado de baixo dele */
const CURVA = new THREE.QuadraticBezierCurve(new THREE.Vector2(-1.34, 2.46), new THREE.Vector2(-0.35, 3.04), new THREE.Vector2(1.06, 2.7));

/** uma chapa que acompanha a curva do telhado: `baixo` e `alto` são a distância da curva, `comp` o comprimento em `x` */
function chapaCurva(comp: number, baixo: number, alto: number, de = 0, ate = 1): THREE.BufferGeometry {
  const N = 12, forma = new THREE.Shape(), pts: THREE.Vector2[] = [];
  const em = (t: number, d: number): THREE.Vector2 => { const p = CURVA.getPoint(t), g = CURVA.getTangent(t); return new THREE.Vector2(p.x - g.y * d, p.y + g.x * d); };
  for (let i = 0; i <= N; i++) pts.push(em(de + ((ate - de) * i) / N, baixo));
  for (let i = N; i >= 0; i--) pts.push(em(de + ((ate - de) * i) / N, alto));
  forma.setFromPoints(pts);
  // (no quadro da forma o `x` é o `z` do mundo; girada, a extrusão corre em `−x`)
  return new THREE.ExtrudeGeometry(forma, { depth: comp, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(comp / 2, 0, 0);
}

/** o ABRIGO de um ponto, com o painel das linhas na ponta */
export function pontoDeOnibus(ponto: Ponto, escolaAberta = false): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'ponto-de-onibus';
  g.userData.neveAcima = 2.2; // no Natal, neva no telhado, e não no banco debaixo dele
  const ferro = toon(P.bancoFerro), dourado = toon(P.gold), claro = toon(P.metalWhite), telha = toon(P.abrigoTeto), vinco = toon(P.abrigoVinco), madeira = toon(P.wood);
  const impresso = toon(0xffffff, { mapa: impressosDoPonto(ponto, escolaAberta) });
  const vidro = toon(P.abrigoVidro, { glow: 0.08, opacity: 0.5 });
  const por = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, ry = 0): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
  };
  const C = PONTO_DE_ONIBUS.comprimento;

  // o piso de concreto e o tátil na beira
  por(quina(C + 0.2, 0.08, 2.3, 0.02), toon(P.concrete), 0, -0.005, -0.2);
  const tatil = toon(P.pisoTatil);
  por(quina(C + 0.04, 0.03, 0.3, 0.008), tatil, 0, 0.034, 0.74);
  const bolinhas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), tatil, 58), m4 = new THREE.Matrix4();
  for (let i = 0; i < 58; i++) bolinhas.setMatrixAt(i, m4.makeTranslation(-C / 2 + 0.17 + (i % 29) * 0.152, 0.046, 0.67 + Math.floor(i / 29) * 0.14));
  bolinhas.userData.semSombra = true; g.add(bolinhas);

  // os três pórticos: a coluna atrás, a curva e o braço por baixo do telhado
  for (const x of [-C / 2 + 0.22, 0, C / 2 - 0.22]) {
    const pts = [[0, -1.0], [1.2, -1.0], [2.0, -1.0]].map(([y, z]) => new THREE.Vector3(x, y, z));
    for (const t of [0.2, 0.4, 0.62, 0.84, 0.95]) { const p = CURVA.getPoint(t); pts.push(new THREE.Vector3(x, p.y - 0.075, p.x)); }
    por(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 26, 0.052, 7), ferro);
    por(quina(0.24, 0.05, 0.24, 0.015), ferro, x, 0.055, -1.0);
    por(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 10), dourado, x, 0.34, -1.0);
  }

  // o telhado: a chapa, os vincos por cima, o forro claro e a luz comprida
  por(chapaCurva(C, 0, 0.075), telha);
  for (let i = 0; i <= 9; i++) por(chapaCurva(0.045, 0.06, 0.105, 0.012, 0.988), vinco, -C / 2 + 0.05 + ((C - 0.1) * i) / 9);
  por(chapaCurva(C - 0.16, -0.022, 0.004, 0.03, 0.97), claro);
  por(quina(C - 1.1, 0.035, 0.16, 0.012), toon(P.metalWhite, { glow: 0.55 }), 0, 2.7, -0.28).userData.semSombra = true;

  // a testeira escrita, na frente e atrás
  const [, , tl, ta] = ATLAS.testeira, LARG = C - 0.06, ALTO = (LARG * ta) / tl;
  for (const [z, y, giro] of [[1.08, 2.76, 0], [-1.36, 2.52, Math.PI]] as const) {
    const f = giro ? -1 : 1;
    por(quina(C + 0.06, ALTO + 0.05, 0.07, 0.02), ferro, 0, y, z);
    por(noAtlas(LARG, ALTO, ATLAS.testeira), impresso, 0, y, z + f * 0.039, giro);
    for (const d of [-1, 1]) por(quina(C + 0.09, 0.022, 0.08, 0.008), dourado, 0, y + d * (ALTO / 2 + 0.03), z);
  }

  // o vidro do fundo (um pano entre cada par de pórticos) e o da ponta, nas travessas de ferro
  for (const [x, l] of [[-(C / 4 - 0.11), C / 2 - 0.36], [C / 4 - 0.11, C / 2 - 0.36]] as const) por(new THREE.BoxGeometry(l, 1.5, 0.03), vidro, x, 1.28, -1.0);
  for (const y of [0.52, 2.04]) por(quina(C - 0.44, 0.05, 0.05, 0.012), ferro, 0, y, -1.0);
  por(new THREE.BoxGeometry(0.03, 1.5, 1.16), vidro, C / 2 - 0.22, 1.28, -0.34);
  for (const y of [0.52, 2.04]) por(quina(0.05, 0.05, 1.2, 0.012), ferro, C / 2 - 0.22, y, -0.36);
  por(new THREE.CylinderGeometry(0.032, 0.032, 2.0, 7), ferro, C / 2 - 0.22, 1.03, 0.24);

  // o banco: a ripa com veio, nas cabeceiras de ferro
  const B = { x: -0.35, l: 2.9 };
  for (const [y, z, inclina] of [[0.5, -0.36, 0.2], [0.515, -0.53, 0], [0.515, -0.7, 0]] as const) por(quina(B.l, 0.045, 0.145, 0.014), madeira, B.x, y, z).rotation.x = inclina;
  for (const [y, z] of [[0.74, -0.835], [0.92, -0.87]] as const) por(quina(B.l, 0.13, 0.04, 0.014), madeira, B.x, y, z).rotation.x = -0.18;
  for (const x of [B.x - B.l / 2 + 0.22, B.x, B.x + B.l / 2 - 0.22]) {
    const arco = [[0, -0.34], [0.26, -0.44], [0.45, -0.36], [0.468, -0.5], [0.468, -0.72], [0.62, -0.84], [1.0, -0.91]].map(([y, z]) => new THREE.Vector3(x, y, z));
    por(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arco, false, 'centripetal'), 20, 0.024, 6), ferro);
    por(new THREE.CylinderGeometry(0.024, 0.024, 0.45, 6), ferro, x, 0.24, -0.72);
  }

  // o painel das linhas, com o pictograma em cima
  const X = PONTO_DE_ONIBUS.painel.x, Z = PONTO_DE_ONIBUS.painel.z, PL = 0.92, PA = (PL * ATLAS.painel[3]) / ATLAS.painel[2];
  for (const l of [-1, 1]) por(new THREE.CylinderGeometry(0.035, 0.042, 0.62, 8), ferro, X + l * 0.34, 0.31, Z);
  por(quina(PL + 0.12, PA + 0.12, 0.13, 0.05), ferro, X, 0.58 + PA / 2 + 0.03, Z);
  por(quina(PL + 0.16, 0.03, 0.17, 0.01), dourado, X, 0.58 + PA + 0.1, Z);
  por(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 7), ferro, X, 0.58 + PA + 0.17, Z);
  por(quina(0.6, 0.6, 0.09, 0.04), toon(P.linhaAzul), X, 0.58 + PA + 0.53, Z);
  for (const f of [1, -1]) {
    const giro = f > 0 ? 0 : Math.PI;
    por(noAtlas(PL, PA, ATLAS.painel), impresso, X, 0.61 + PA / 2, Z + f * 0.069, giro);
    por(noAtlas(0.52, 0.52, ATLAS.picto), impresso, X, 0.58 + PA + 0.53, Z + f * 0.049, giro);
  }
  return acabar(g, [[P.wood, veioDeMadeira()]]);
}

// ===================================================================== a seta

const setas = new Map<string, THREE.CanvasTexture>();
function pinturaDaSeta(texto: string, cor: number): THREE.CanvasTexture {
  const pronta = setas.get(texto);
  if (pronta) return pronta;
  const tela = document.createElement('canvas'); tela.width = 320; tela.height = 84;
  const t = new THREE.CanvasTexture(tela); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const pintar = (): void => {
    const c = tela.getContext('2d')!;
    c.fillStyle = css(cor); c.fillRect(0, 0, 320, 84);
    c.font = `800 52px ${FONTE}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const l = c.measureText(texto).width, x = (320 - l - 84) / 2;
    pintarOnibus(c, x, 20, 66, '#ffffff', css(cor)); c.fillStyle = '#ffffff'; c.fillText(texto, x + 84, 45);
    t.needsUpdate = true;
  };
  pintar(); void document.fonts?.load('800 40px Nunito').then(pintar).catch(() => {});
  setas.set(texto, t);
  return t;
}

/**
 * A SETA DO ÔNIBUS: o poste de ferro com uma tábua apontada para cada ponto, da cor da linha. Cada braço diz a linha,
 * para onde ela vai e para que lado do mundo fica o ponto (`rumo`: 0 é o `+X`, como no `rotation.y`); as tábuas são
 * escritas dos dois lados. Colisor: um círculo de 0,2.
 */
export function setaDoOnibus(bracos: ReadonlyArray<{ linha: Linha; para: Parada; rumo: number }>): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'seta-do-onibus';
  const ferro = toon(P.bancoFerro), dourado = toon(P.gold);
  let pai: THREE.Object3D = g;
  const por = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0): void => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; pai.add(m); };
  por(new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.17, 0.05], [0.1, 0.1], [0.085, 0.22], [0.05, 0.3], [0.045, 2.5], [0.07, 2.54], [0.07, 2.6], [0, 2.6]].map(([r, y]) => new THREE.Vector2(r, y)), 10), ferro, 0, 0, 0);
  por(new THREE.SphereGeometry(0.075, 10, 8), dourado, 0, 2.66, 0);
  const L = 1.34, A = 0.4, tabua = new THREE.Shape([[-0.2, -A / 2], [L - 0.24, -A / 2], [L, 0], [L - 0.24, A / 2], [-0.2, A / 2]].map(([x, y]) => new THREE.Vector2(x, y)));
  const chapa = (folga: number, prof: number): THREE.BufferGeometry => new THREE.ExtrudeGeometry(tabua, { depth: prof, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012 + folga, bevelOffset: 0, bevelSegments: 1 }).translate(0, 0, -prof / 2);
  bracos.forEach(({ linha, para, rumo }, i) => {
    const { cor } = LINHAS[linha], y = 2.2 - i * 0.52, face = toon(0xffffff, { mapa: pinturaDaSeta(PARADAS[para].curto, cor) });
    pai = new THREE.Group(); pai.rotation.y = rumo; g.add(pai);
    por(chapa(0.022, 0.05), toon(P.metalWhite), 0, y, 0.072);
    por(chapa(0, 0.075), toon(cor), 0, y, 0.072);
    for (const f of [1, -1]) por(new THREE.PlaneGeometry(1.24, 0.3255), face, 0.46, y, 0.072 + f * 0.0525, f > 0 ? 0 : Math.PI);
    por(new THREE.CylinderGeometry(0.062, 0.062, 0.05, 10), dourado, 0, y - 0.3, 0);
  });
  return g;
}
