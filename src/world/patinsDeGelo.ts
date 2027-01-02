/**
 * OS PATINS DE GELO: a bota de patinação com a lâmina (pedido do Renan, 2026-12-16: "patins especifico para o gelo,
 * e um pouco menor do que o modelo atual").
 *
 * Não é uma peça nova do inventário: é o OUTRO MODELO do mesmo par. O rig calça este no gelo (o rinque, o lago e o
 * rio congelados, e a dança — ver `CharacterRig.setPatins`) e o de rodinha (`patins`, em `props.ts`) no chão seco.
 * Por isso ele lê a mesma ficha: `cor` pinta a bota, `corDetalhe` o cadarço e a gola acolchoada, e `sorvete` põe a
 * casquinha do Mano do lado de fora.
 *
 * O contrato é o do kit: a lâmina em `y = 0`, a ponta para `+Z`, centrado em `x = 0`, na escala de 1,7 m (o rig
 * escala pela altura de quem calça). A pessoa sobe `SOLA_DO_PATINS_DE_GELO`: 3,5 cm menos que as rodinhas.
 *
 * MENOR, mas sem apertar a perna: a bota SUBSTITUI o pé, e a perna do rig (uma cápsula de raio ~0,061, escala
 * nativa) desce até 3,9 cm acima do chão do pé. O cano é um palmo mais baixo que o das rodinhas (0,31 contra 0,405),
 * o pé é mais curto (0,22 contra 0,28) e o volume das rodas e do chassi virou uma lâmina fina — e a boca do cano
 * ainda passa a perna com quase 1 cm de folga, nos dois corpos.
 *
 * O que dá a cara de patins de figura: a bota de couro com o salto, a gola acolchoada, a língua por cima, o cadarço
 * cruzado com os ilhoses, e a lâmina com as duas pernas (a de trás debaixo do salto), o vão entre elas, a curva de
 * balanço por baixo e os dentes da ponta.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../core/materials';
import { PALETTE as P } from '../palette';
import { casquinhaDoPatins } from './props';

/** quanto a pessoa sobe de patins de gelo, na escala nativa (as rodinhas: 0,13) */
export const SOLA_DO_PATINS_DE_GELO = 0.095;

/** onde a bota começa (em cima da sola) e onde o cano termina */
const Y0 = 0.094;
const YT = 0.31;
/** o expoente da seção da bota: 2 é elipse; um pouco mais é couro estofado, menos "tubo" */
const N_SECAO = 2.3;
/** pontos em volta de cada seção, e quantas seções do pé à boca */
const VOLTA = 32;
const ANDARES = 22;

const suave = (t: number): number => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};
/** máximo suave: a ponta do pé vira a frente do cano sem quina */
const maxSuave = (a: number, b: number, k = 0.012): number => (a + b + Math.sqrt((a - b) * (a - b) + k * k)) / 2;

/**
 * a frente da bota na altura `y`: a biqueira redonda embaixo (uns 6 cm de altura), o peito do pé subindo inclinado
 * dela até a canela, e a frente do cano (com a língua) por cima — de lado, uma bota, e não um pote
 */
function frente(y: number): number {
  const dy = (y - Y0) / 0.06;
  const biqueira = dy < 1 ? 0.085 + 0.05 * Math.sqrt(Math.max(0, 1 - dy * dy)) : 0.085;
  const peito = 0.118 - 0.42 * (y - Y0);
  const cano = 0.076 + 0.01 * suave((y - 0.22) / 0.09);
  return maxSuave(maxSuave(biqueira, peito), cano);
}
/** as costas: o contraforte do calcanhar estufado, o tendão mais fino e a boca abrindo um tico */
function costas(y: number): number {
  return -(0.079 + 0.011 * Math.exp(-(((y - 0.125) / 0.04) ** 2)) + 0.008 * suave((y - 0.24) / 0.07));
}
/** a meia largura: o pé estreito, o tornozelo largo o bastante para a perna */
function meiaLargura(y: number): number {
  return 0.05 + 0.02 * suave((y - 0.11) / 0.09) + 0.005 * suave((y - 0.22) / 0.09);
}

/** um ponto da seção da bota na altura `y`, no ângulo `a` (0 é a ponta, `+X` em π/2) */
function pontoDaSecao(y: number, a: number, folga = 0): THREE.Vector3 {
  const zf = frente(y) + folga;
  const zb = costas(y) - folga;
  const ax = meiaLargura(y) + folga;
  const c = (zf + zb) / 2;
  const az = (zf - zb) / 2;
  const s = Math.sin(a);
  const co = Math.cos(a);
  const ex = 2 / N_SECAO;
  return new THREE.Vector3(
    ax * Math.sign(s) * Math.abs(s) ** ex,
    y,
    c + az * Math.sign(co) * Math.abs(co) ** ex,
  );
}

/** o `z` da frente da bota na altura `y` e na largura `x` (onde o cadarço e os ilhoses encostam) */
function zNaFrente(y: number, x: number): number {
  const zf = frente(y);
  const zb = costas(y);
  const ax = meiaLargura(y);
  const u = Math.min(0.999, Math.abs(x) / ax);
  return (zf + zb) / 2 + ((zf - zb) / 2) * (1 - u ** N_SECAO) ** (1 / N_SECAO);
}

/**
 * Junta pedaços do MESMO material numa malha só. Nada aqui tem textura, então o UV sai (a casca feita à mão não tem),
 * e tudo vira não-indexado (o `mergeGeometries` pede os pedaços iguais, e a extrusão do three já nasce assim).
 */
function juntar(pedacos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  return mergeGeometries(pedacos.map((g) => {
    const solto = g.index ? g.toNonIndexed() : g;
    solto.deleteAttribute('uv');
    return solto;
  }));
}

/** a casca da bota: seções empilhadas, a volta fechada sem emenda (índice que dá a volta) */
function cascaDaBota(): THREE.BufferGeometry {
  const pos: number[] = [];
  for (let i = 0; i <= ANDARES; i++) {
    // mais andares embaixo, onde a biqueira e o calcanhar curvam
    const u = i / ANDARES;
    const y = Y0 + (YT - Y0) * (u * u * 0.35 + u * 0.65);
    for (let j = 0; j < VOLTA; j++) {
      const p = pontoDaSecao(y, (j / VOLTA) * Math.PI * 2);
      pos.push(p.x, p.y, p.z);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < ANDARES; i++) {
    for (let j = 0; j < VOLTA; j++) {
      const a = i * VOLTA + j;
      const a1 = i * VOLTA + ((j + 1) % VOLTA);
      const b = a + VOLTA;
      const b1 = a1 + VOLTA;
      idx.push(a, a1, b, a1, b1, b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** a silhueta da seção vista de cima, como `Shape` (o `y` da forma é o `−z` do mundo: ver `deitar`) */
function formaDaSecao(y: number, folga: number, escala = 1): THREE.Shape {
  const pts: THREE.Vector2[] = [];
  for (let j = 0; j < VOLTA; j++) {
    const p = pontoDaSecao(y, (j / VOLTA) * Math.PI * 2, folga);
    pts.push(new THREE.Vector2(p.x * escala, -p.z * escala));
  }
  return new THREE.Shape(pts);
}

/** deita uma forma extrudada: a forma no plano do chão, a extrusão subindo a partir de `y` */
function deitar(geo: THREE.BufferGeometry, y: number): THREE.BufferGeometry {
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y, 0);
  return geo;
}

/** a lâmina: a silhueta de lado (o `x` da forma é o `z` do mundo) extrudada na espessura, centrada em `x = 0` */
function lamina(): THREE.BufferGeometry {
  const f = new THREE.Shape();
  // a curva de balanço por baixo, do calcanhar até a ponta
  const balanco = (z: number): number => 0.004 + 1.15 * z * z;
  f.moveTo(-0.118, balanco(-0.118));
  for (let k = 1; k <= 14; k++) {
    const z = -0.118 + (0.218 * k) / 14;
    f.lineTo(z, balanco(z));
  }
  // a ponta subindo e os dentes (a serrinha da frente, apontando para baixo e para a frente)
  f.lineTo(0.112, 0.024);
  f.lineTo(0.121, 0.036);
  f.lineTo(0.126, 0.041);
  f.lineTo(0.119, 0.046);
  f.lineTo(0.127, 0.051);
  f.lineTo(0.12, 0.057);
  f.lineTo(0.127, 0.062);
  f.lineTo(0.117, 0.068);
  f.lineTo(0.112, 0.077);
  f.lineTo(0.108, 0.083);
  // a perna da frente, debaixo da sola, e o caimento até a de trás, debaixo do salto
  f.lineTo(0.012, 0.083);
  f.quadraticCurveTo(-0.01, 0.083, -0.03, 0.069);
  f.lineTo(-0.098, 0.069);
  f.quadraticCurveTo(-0.112, 0.066, -0.118, 0.048);
  f.quadraticCurveTo(-0.124, 0.03, -0.118, balanco(-0.118));

  // o vão entre as duas pernas
  const v = new THREE.Path();
  const [z0, z1, y0, y1, r] = [-0.058, 0.024, 0.03, 0.054, 0.009];
  v.moveTo(z0 + r, y0);
  v.lineTo(z1 - r, y0);
  v.quadraticCurveTo(z1, y0, z1, y0 + r);
  v.lineTo(z1, y1 - r);
  v.quadraticCurveTo(z1, y1, z1 - r, y1);
  v.lineTo(z0 + r, y1);
  v.quadraticCurveTo(z0, y1, z0, y1 - r);
  v.lineTo(z0, y0 + r);
  v.quadraticCurveTo(z0, y0, z0 + r, y0);
  f.holes.push(v);

  const esp = 0.009;
  const geo = new THREE.ExtrudeGeometry(f, {
    depth: esp,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0012,
    bevelSegments: 1,
    curveSegments: 6,
  });
  geo.rotateY(-Math.PI / 2);
  // a lâmina acompanha a biqueira comprida: os dentes saem um dedo à frente da ponta da bota
  geo.scale(1, 1, 1.1);
  geo.translate(esp / 2, 0, 0.004);
  return geo;
}

/**
 * Um patins de gelo, sozinho.
 *
 * @param cor a bota
 * @param corDetalhe o cadarço e a gola acolchoada
 * @param sorvete a casquinha do Mano do lado de fora
 * @param lado de que perna (a casquinha vai para fora)
 */
export function patinsDeGelo(
  cor: number = P.wallCream,
  corDetalhe: number = P.frisbee,
  sorvete = false,
  lado: -1 | 1 = 1,
): THREE.Group {
  const g = new THREE.Group();
  // as mesmas etiquetas do de rodinha (o `patins.mjs` conta os pés calçados por `userData.patins`)
  g.userData.patins = true;
  g.userData.patinsDeGelo = true;
  g.userData.peca = 'patins-de-gelo';

  // ----------------------------------------------------------- a bota e a língua (a cor da ficha)
  const lingua = new THREE.SphereGeometry(1, 14, 10);
  lingua.scale(0.033, 0.052, 0.012);
  lingua.rotateX(0.28);
  lingua.translate(0, YT + 0.006, frente(YT) - 0.003);
  const bota = new THREE.Mesh(juntar([cascaDaBota(), lingua]), toon(cor));
  bota.name = 'bota';
  g.add(bota);

  // ------------------------------------------- o cadarço cruzado e a gola acolchoada (o detalhe da ficha)
  const fios: THREE.BufferGeometry[] = [];
  const ilhoses: THREE.BufferGeometry[] = [];
  const LINHAS = 6;
  const ilhos = (k: number, s: -1 | 1): THREE.Vector3 => {
    const y = 0.168 + (0.122 * k) / (LINHAS - 1);
    const x = s * (0.021 + 0.003 * k / (LINHAS - 1));
    return new THREE.Vector3(x, y, zNaFrente(y, x) + 0.002);
  };
  const fio = (a: THREE.Vector3, b: THREE.Vector3): THREE.BufferGeometry => {
    // o fio passa por cima do couro: o meio estufa um tico para a frente
    const meio = a.clone().add(b).multiplyScalar(0.5);
    meio.z = zNaFrente(meio.y, meio.x) + 0.005;
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, meio, b), 6, 0.0032, 5, false);
  };
  for (let k = 0; k < LINHAS; k++) {
    const e = ilhos(k, -1);
    const d = ilhos(k, 1);
    if (k === 0) fios.push(fio(e, d));
    if (k < LINHAS - 1) {
      fios.push(fio(e, ilhos(k + 1, 1)));
      fios.push(fio(d, ilhos(k + 1, -1)));
    }
    for (const p of [e, d]) {
      const anel = new THREE.SphereGeometry(0.0052, 8, 6);
      anel.scale(1, 1, 0.55);
      anel.translate(p.x, p.y, p.z - 0.001);
      ilhoses.push(anel);
    }
  }
  // o lacinho no alto: o nó e as duas alças caídas para os lados
  const topoE = ilhos(LINHAS - 1, -1);
  const no = new THREE.Vector3(0, topoE.y + 0.004, zNaFrente(topoE.y, 0) + 0.006);
  const noGeo = new THREE.SphereGeometry(0.0065, 8, 6);
  noGeo.translate(no.x, no.y, no.z);
  fios.push(noGeo);
  for (const s of [-1, 1] as const) {
    const alca = new THREE.TorusGeometry(0.011, 0.0028, 5, 12);
    alca.scale(1, 0.75, 0.6);
    alca.rotateZ(s * 0.5);
    alca.translate(no.x + s * 0.013, no.y + 0.004, no.z + 0.001);
    fios.push(alca);
    const ponta = new THREE.TubeGeometry(
      new THREE.QuadraticBezierCurve3(
        no.clone(),
        no.clone().add(new THREE.Vector3(s * 0.008, -0.015, 0.006)),
        no.clone().add(new THREE.Vector3(s * 0.012, -0.03, 0.004)),
      ), 5, 0.0026, 4, false,
    );
    fios.push(ponta);
  }
  // a gola: um tubo acolchoado na boca do cano
  const boca: THREE.Vector3[] = [];
  for (let j = 0; j < VOLTA; j++) boca.push(pontoDaSecao(YT, (j / VOLTA) * Math.PI * 2, 0.002));
  fios.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(boca, true), 48, 0.011, 7, true));
  const detalhe = new THREE.Mesh(juntar(fios), toon(corDetalhe));
  detalhe.name = 'cadarco';
  g.add(detalhe);

  // ------------------------------------------------- a sola e o forro da boca (escuros)
  const sola = deitar(new THREE.ExtrudeGeometry(formaDaSecao(Y0, 0.005), {
    depth: 0.014, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 4,
  }), 0.083);
  // o forro fecha a boca por dentro, um dedo abaixo da gola: a perna sai dele
  const forro = deitar(new THREE.ShapeGeometry(formaDaSecao(YT - 0.006, -0.004)), YT - 0.006);
  g.add(new THREE.Mesh(juntar([sola, forro]), toon(P.patinsDeGeloSola)));

  // ------------------------------------------------- o salto de couro, debaixo do calcanhar
  const contorno = formaDaSecao(Y0, 0.004).getPoints();
  const calcanhar = contorno.filter((p) => -p.y < -0.032);
  const salto = deitar(new THREE.ExtrudeGeometry(new THREE.Shape(calcanhar), {
    depth: 0.017, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 4,
  }), 0.066);
  g.add(new THREE.Mesh(salto, toon(P.patinsDeGeloSalto)));

  // ------------------------------------------------- a lâmina e as chapinhas que a prendem (e os ilhoses)
  const aco = new THREE.Mesh(lamina(), toon(P.laminaDosPatins));
  aco.name = 'lamina';
  g.add(aco);
  const chapaFrente = new THREE.BoxGeometry(0.028, 0.005, 0.1);
  chapaFrente.translate(0, 0.0802, 0.06);
  const chapaTras = new THREE.BoxGeometry(0.03, 0.005, 0.074);
  chapaTras.translate(0, 0.0662, -0.07);
  g.add(new THREE.Mesh(juntar([chapaFrente, chapaTras, ...ilhoses]), toon(P.metalGrey)));

  if (sorvete) g.add(casquinhaDoPatins(lado, meiaLargura(0.215) + 0.006, 0.215, -0.004));

  return g;
}
