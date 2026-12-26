import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import type { Bicho } from '../../entities/bichos/Bicho';
import { veludo } from '../roupasDaBoutique';
import { laco } from '../roupas';
import { tuboAfinado } from '../fantasiasDaCaca';
import { estrela } from './decoracoesDeNatal';
import { embrulho, CASACO, FUNDO_Z, raioDoCasaco, esconderOUniformeDoNoel, pompom, pelucia, anelFofo, medidorDePasso } from './papaiNoel';

/*
 * A PROVA DO NOEL NA BOUTIQUE (o flashback do pedido da roupa de Papai Noel, `eventos/natal/naBoutique.ts`): as
 * fantasias que ele experimenta ANTES de chegar na de Papai Noel — a rena, o elfo, o presente e a árvore de Natal.
 *
 * Por fora da classe, como o Papai Noel (`papaiNoel.ts`): o uniforme do bar de sucos some, e cada peça mora no grupo
 * que JÁ se mexe — o corpo da roupa no corpo, o chapéu e o chifre na cabeça. Quem desfaz é o retrato do
 * `vestirPorUmTempo` (`eventos/figurinos.ts`), então nada aqui guarda estado.
 *
 * O corpo do Noel é a escala de dentro do `corpo` (que já cresce 1,45): a bola do tronco vai de 0,12 a 0,46, a
 * cabeça tem raio 0,055 e o bico sai até `z ≈ 0,1` dela.
 */

export type ProvaDoNoel = 'rena' | 'elfo' | 'presente' | 'arvore';

/** o macacão torneado em volta do corpo (o perfil do casaco de Papai Noel, `folga` mais largo) */
function macacao(material: THREE.Material, folga = 1): THREE.Mesh {
  const geo = new THREE.LatheGeometry(CASACO.map(([r, y]) => new THREE.Vector2(r * folga, y)), 40);
  geo.scale(1, 1, FUNDO_Z);
  return new THREE.Mesh(geo, material);
}

/** o ponto da frente do macacão numa altura (`folga` para fora do pano) */
const naFrente = (y: number, folga = 0): THREE.Vector3 => new THREE.Vector3(0, y, raioDoCasaco(y) * FUNDO_Z + folga);

// ----------------------------------------------------------------------------------------- a rena

/** um chifre de feltro: o galho principal subindo e abrindo, e duas pontas para a frente */
function chifre(lado: -1 | 1, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const v = (x: number, y: number, z: number) => new THREE.Vector3(lado * x, y, z);
  const tronco = new THREE.CatmullRomCurve3([v(0, 0, 0), v(0.018, 0.045, -0.006), v(0.04, 0.088, -0.014), v(0.048, 0.132, -0.022)]);
  g.add(new THREE.Mesh(tuboAfinado(tronco, 14, 0.0105, 0.006, 8), mat));
  for (const [de, para] of [
    [tronco.getPointAt(0.42), v(0.058, 0.07, 0.022)],
    [tronco.getPointAt(0.72), v(0.074, 0.104, 0.006)],
  ] as const) {
    const meio = de.clone().lerp(para, 0.5).add(new THREE.Vector3(0, 0.008, 0));
    g.add(new THREE.Mesh(tuboAfinado(new THREE.CatmullRomCurve3([de, meio, para]), 8, 0.0075, 0.005, 7), mat));
    const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), mat);
    ponta.position.copy(para);
    g.add(ponta);
  }
  const topo = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 8, 6), mat);
  topo.position.copy(tronco.getPointAt(1));
  g.add(topo);
  return g;
}

/**
 * A RENA: o macacão marrom de feltro com a barriga clara e o rabinho de pompom, a tiara de chifres com as
 * orelhinhas, o NARIZ VERMELHO ACESO na ponta do bico (pisca devagar) e a coleira com o sino.
 */
export function vestirNoelDeRena(noel: Bicho): void {
  const partes = esconderOUniformeDoNoel(noel);
  if (!partes) return;
  const { cabeca, corpo } = partes;
  const roupa = new THREE.Group();
  roupa.name = 'prova-rena';
  corpo.add(roupa);
  const feltro = toon(P.renaFeltro, { mapa: veludo() });
  roupa.add(macacao(feltro));
  // a barriga clara, um oval na frente
  const barriga = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), toon(P.renaFeltroClaro, { mapa: veludo() }));
  barriga.scale.set(0.105, 0.115, 0.03);
  barriga.position.copy(naFrente(0.255, -0.012));
  roupa.add(barriga);
  // o rabinho de pompom, atrás e embaixo do leque
  const rabo = pompom(0.035, pelucia());
  rabo.position.set(0, 0.2, -raioDoCasaco(0.2) * FUNDO_Z - 0.012);
  roupa.add(rabo);
  // a coleira com o sino, em volta da base do pescoço
  const coleira = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.012, 8, 28), toon(P.fitaDeVeludo));
  coleira.position.set(0, 0.425, 0.09);
  coleira.rotation.x = Math.PI / 2 - 0.32;
  coleira.scale.set(1, 0.92, 1);
  roupa.add(coleira);
  const sino = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), toon(P.guizoDourado, { glow: 0.12 }));
  sino.position.set(0, 0.395, 0.162);
  roupa.add(sino);

  // a tiara de chifres e as orelhinhas
  const tiara = new THREE.Group();
  tiara.name = 'tiara-de-rena';
  const chifreMat = toon(P.chifreDeFeltro, { mapa: veludo() });
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.061, 0.006, 6, 20, Math.PI), chifreMat);
  arco.rotation.y = 0;
  arco.position.set(0, 0.004, -0.008);
  tiara.add(arco);
  for (const lado of [-1, 1] as const) {
    const c = chifre(lado, chifreMat);
    c.position.set(lado * 0.034, 0.05, -0.008);
    tiara.add(c);
    const orelha = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), feltro);
    orelha.scale.set(0.034, 0.014, 0.02);
    orelha.position.set(lado * 0.064, 0.022, -0.006);
    orelha.rotation.z = lado * -0.5;
    tiara.add(orelha);
  }
  cabeca.add(tiara);

  // o nariz aceso, encaixado na ponta do bico; a luz pulsa devagar
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 10), toon(P.narizDeRena, { glow: 0.7 }));
  nariz.name = 'nariz-de-rena';
  nariz.position.set(0, -0.006, 0.1);
  const passo = medidorDePasso(nariz);
  nariz.onBeforeRender = () => {
    const { t } = passo();
    nariz.scale.setScalar(1 + Math.sin(t * 4.2) * 0.12);
  };
  cabeca.add(nariz);
}

// ----------------------------------------------------------------------------------------- o elfo

/**
 * O ELFO: a túnica verde com a barra em pontas (verde e vermelho alternados), o cinto de fivela dourada, a gola de
 * pontas, o CHAPÉU comprido caindo para trás com o guizo na ponta, e as orelhas pontudas de elfo — num peru.
 */
export function vestirNoelDeElfo(noel: Bicho): void {
  const partes = esconderOUniformeDoNoel(noel);
  if (!partes) return;
  const { cabeca, corpo } = partes;
  const roupa = new THREE.Group();
  roupa.name = 'prova-elfo';
  corpo.add(roupa);
  const verde = toon(P.elfoVerde, { mapa: veludo() });
  const vermelho = toon(P.elfoVermelho, { mapa: veludo() });
  const tunica = macacao(verde);
  roupa.add(tunica);
  // a barra em pontas: triângulos caindo da barra, alternando as cores
  const PONTAS = 16;
  const ponta = new THREE.ConeGeometry(0.036, 0.06, 4);
  ponta.rotateX(Math.PI);
  for (let i = 0; i < PONTAS; i++) {
    const a = (i / PONTAS) * Math.PI * 2;
    const r = raioDoCasaco(0.13) + 0.004;
    const m = new THREE.Mesh(ponta, i % 2 ? vermelho : verde);
    m.position.set(Math.sin(a) * r, 0.105, Math.cos(a) * r * FUNDO_Z);
    m.rotation.y = a;
    m.rotation.x = 0.25;
    roupa.add(m);
  }
  // o cinto e a fivela
  const faixa: THREE.Vector2[] = [];
  for (let k = 0; k <= 4; k++) {
    const y = 0.2 + (k / 4) * 0.04;
    faixa.push(new THREE.Vector2(raioDoCasaco(y) + 0.006, y));
  }
  const cintoGeo = new THREE.LatheGeometry(faixa, 40);
  cintoGeo.scale(1, 1, FUNDO_Z);
  roupa.add(new THREE.Mesh(cintoGeo, toon(P.cintoDoNoel)));
  const fivela = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.05, 0.012), toon(P.fivelaDourada, { glow: 0.12 }));
  fivela.position.copy(naFrente(0.22, 0.012));
  roupa.add(fivela);
  // a gola de pontas, em volta do pescoço
  const GOLA = 9;
  const petala = new THREE.ConeGeometry(0.03, 0.075, 4);
  for (let i = 0; i < GOLA; i++) {
    const a = (i / GOLA) * Math.PI * 2;
    const m = new THREE.Mesh(petala, i % 2 ? verde : vermelho);
    const dir = new THREE.Vector3(Math.sin(a), 0, Math.cos(a) * FUNDO_Z);
    m.position.set(0, 0.418, 0.075).addScaledVector(dir, 0.072);
    // a ponta aponta para fora e para baixo
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize().multiplyScalar(0.9).add(new THREE.Vector3(0, -0.45, 0)).normalize());
    roupa.add(m);
  }

  // o chapéu: a aba de pelúcia e o cone comprido que cai para trás
  const chapeu = new THREE.Group();
  chapeu.name = 'chapeu-de-elfo';
  chapeu.position.set(0, 0.03, -0.004);
  chapeu.rotation.x = -0.2;
  const aba = anelFofo(0.057, 0.06, 0.013, vermelho, 21);
  chapeu.add(aba);
  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.06, -0.012), new THREE.Vector3(0, 0.11, -0.05),
    new THREE.Vector3(0, 0.125, -0.11), new THREE.Vector3(0, 0.1, -0.16),
  ]);
  chapeu.add(new THREE.Mesh(tuboAfinado(curva, 20, 0.054, 0.008, 14), verde));
  const guizo = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), toon(P.guizoDourado, { glow: 0.12 }));
  guizo.position.set(0, 0.088, -0.168);
  chapeu.add(guizo);
  cabeca.add(chapeu);
  // as orelhas pontudas, na pele da cabeça
  for (const lado of [-1, 1] as const) {
    const orelha = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.06, 8), toon(P.peruCabeca));
    orelha.scale.set(1, 1, 0.5);
    orelha.position.set(lado * 0.062, 0.012, -0.008);
    orelha.rotation.z = lado * -1.05;
    orelha.rotation.x = -0.35;
    cabeca.add(orelha);
  }
}

// ----------------------------------------------------------------------------------------- o presente

/**
 * O PRESENTE: uma caixa de papel azul com a fita dourada em cruz e a tampa, o corpo inteiro dentro (as asas somem,
 * as patas e o pescoço saem pelos furos, o leque espetando para fora da tampa) e o LAÇO vermelho na cabeça.
 */
export function vestirNoelDePresente(noel: Bicho): void {
  const partes = esconderOUniformeDoNoel(noel);
  if (!partes) return;
  const { cabeca, corpo } = partes;
  for (const filho of corpo.children) {
    // as asas (o grupo no ombro) ficam dentro da caixa
    if (Math.abs(Math.abs(filho.position.x) - 0.155) < 1e-3 && Math.abs(filho.position.y - 0.315) < 1e-3) filho.visible = false;
  }
  const caixa = embrulho(0.48, P.presenteAzul, P.festaoDourado);
  caixa.name = 'prova-presente';
  // baixa o bastante para a cabeça sair inteira por cima da tampa
  caixa.scale.set(0.98, 0.7, 1.06);
  caixa.position.set(0, 0.1, 0.01);
  // o laço da tampa dá lugar ao pescoço: some o que fica em cima do meio
  for (const filho of caixa.getObjectByName('tampa')?.children ?? []) {
    if (filho instanceof THREE.Mesh && filho.geometry instanceof THREE.TorusGeometry) filho.visible = false;
  }
  corpo.add(caixa);
  // a etiqueta pendurada num canto
  const etiqueta = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.034, 0.004), toon(P.papelDeRecorte));
  etiqueta.position.set(0.2, 0.3, 0.272);
  etiqueta.rotation.set(0.1, 0, 0.35);
  corpo.add(etiqueta);
  // o laçarote na cabeça
  const lacoGrande = laco(0.045, P.fitaDeVeludo);
  lacoGrande.name = 'laco-do-presente';
  lacoGrande.position.set(0, 0.062, -0.006);
  lacoGrande.rotation.x = -0.35;
  cabeca.add(lacoGrande);
}

// ----------------------------------------------------------------------------------------- a árvore

/** uma saia de pinheiro: o tronco de cone com a beira em ondas (as pontas dos galhos) */
function saiaDePinheiro(rBaixo: number, rCima: number, alto: number, semente: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(rCima, rBaixo, alto, 28, 3, true);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(x, z);
    const baixo = THREE.MathUtils.clamp((alto / 2 - y) / alto, 0, 1);
    const onda = 1 + Math.sin(a * 9 + semente) * 0.07 * baixo;
    pos.setXYZ(i, x * onda, y - Math.max(0, Math.sin(a * 9 + semente)) * 0.02 * baixo * baixo, z * onda);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * A ÁRVORE DE NATAL: três saias de pinheiro empilhadas em volta do corpo (as asas presas lá dentro — ele fica duro
 * como uma árvore), as bolinhas coloridas num lote, o festão dourado em espiral e a ESTRELA acesa na cabeça.
 */
export function vestirNoelDeArvore(noel: Bicho): void {
  const partes = esconderOUniformeDoNoel(noel);
  if (!partes) return;
  const { cabeca, corpo } = partes;
  for (const filho of corpo.children) {
    if (Math.abs(Math.abs(filho.position.x) - 0.155) < 1e-3 && Math.abs(filho.position.y - 0.315) < 1e-3) filho.visible = false;
  }
  // o leque também fica preso lá dentro: espetado por cima da copa, lia como um tronco de cabeça para baixo
  const leque = corpo.getObjectByName('leque-do-noel');
  if (leque) leque.visible = false;
  const arvore = new THREE.Group();
  arvore.name = 'prova-arvore';
  corpo.add(arvore);
  const SAIAS: ReadonlyArray<readonly [number, number, number, number, number]> = [
    // y do meio, raio de baixo, raio de cima, altura, cor
    [0.15, 0.34, 0.2, 0.2, P.arvoreDaSalaEscura],
    [0.29, 0.29, 0.15, 0.18, P.arvoreDaSalaClara],
    [0.41, 0.23, 0.085, 0.15, P.arvoreDaSalaPonta],
  ];
  const cones: Array<{ y: number; rb: number; rc: number; h: number }> = [];
  SAIAS.forEach(([y, rb, rc, h, cor], i) => {
    const saia = new THREE.Mesh(saiaDePinheiro(rb, rc, h, i * 1.7), toon(cor, { doubleSide: true }));
    saia.position.y = y;
    saia.scale.z = FUNDO_Z * 0.95;
    arvore.add(saia);
    // o "teto" de cada saia, para não se ver o corpo por dentro de cima
    const tampa = new THREE.Mesh(new THREE.CircleGeometry(rc, 20), toon(cor));
    tampa.rotation.x = -Math.PI / 2;
    tampa.position.y = y + h / 2 - 0.002;
    tampa.scale.y = FUNDO_Z * 0.95;
    arvore.add(tampa);
    cones.push({ y, rb, rc, h });
  });
  /** um ponto na superfície de uma saia, no ângulo `a` e na fração `k` da altura (0 embaixo) */
  const naSaia = (c: (typeof cones)[number], a: number, k: number, fora = 0.012): THREE.Vector3 => {
    const r = THREE.MathUtils.lerp(c.rb, c.rc, k) + fora;
    return new THREE.Vector3(Math.sin(a) * r, c.y - c.h / 2 + k * c.h, Math.cos(a) * r * FUNDO_Z * 0.95);
  };
  // as bolinhas, num lote
  const CORES = [P.bolaCoral, P.bolaTurquesa, P.bolaLilas, P.fitaDeVeludo, P.festaoDourado, P.bolaMenta];
  const N = 26;
  const bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.019, 10, 8), toon(0xffffff), N);
  bolas.name = 'bolas-da-arvore';
  const m = new THREE.Matrix4(), cor = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const c = cones[i % 3];
    const a = i * 2.399 + (i % 3) * 0.6;
    m.makeTranslation(naSaia(c, a, 0.25 + ((i * 0.37) % 0.5), 0.008));
    bolas.setMatrixAt(i, m);
    bolas.setColorAt(i, cor.setHex(CORES[i % CORES.length]));
  }
  arvore.add(bolas);
  // o festão dourado em espiral, de baixo até em cima
  const espiral: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const yAlvo = 0.07 + u * 0.38;
    const c = cones.find((cc) => yAlvo <= cc.y + cc.h / 2 - 0.02) ?? cones[2];
    const k = THREE.MathUtils.clamp((yAlvo - (c.y - c.h / 2)) / c.h, 0, 1);
    espiral.push(naSaia(c, u * Math.PI * 5.2, k, 0.006));
  }
  const festao = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(espiral), 120, 0.007, 6, false), toon(P.festaoDourado, { glow: 0.1 }));
  arvore.add(festao);
  // a estrela acesa na cabeça
  const astro = estrela(0.05, 0.016, toon(P.estrelaAcesa, { glow: 0.8 }));
  astro.name = 'estrela-da-arvore';
  astro.position.set(0, 0.105, -0.01);
  cabeca.add(astro);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 6), toon(P.festaoDourado));
  haste.position.set(0, 0.06, -0.01);
  cabeca.add(haste);
}

/** veste a prova pelo nome */
export function vestirProvaDoNoel(noel: Bicho, prova: ProvaDoNoel): void {
  ({ rena: vestirNoelDeRena, elfo: vestirNoelDeElfo, presente: vestirNoelDePresente, arvore: vestirNoelDeArvore })[prova](noel);
}
