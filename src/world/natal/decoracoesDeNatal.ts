import * as THREE from 'three';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { uvEmMetrosPorTriangulo } from '../acabamento';
import { veioDeMadeira, tramaDeTecido } from '../texturasDeCasa';
import { novaTextura } from '../texturasDeChao';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { quina } from '../lojaDeRoupas';
import type { FichaDoQuintal } from '../decoracoesDoQuintal';

/*
 * AS DECORAÇÕES DE NATAL DOS PRESENTINHOS DO PARQUE (pedido do Renan, 2026-12-10: "alguns presentinhos espalhados
 * pelo mapa que quando interagíssemos com eles, alguma decoração apareceria… e essas decorações vão para a lista de
 * decorações que conseguimos colocar no quintal… globos de neve grandes, quebra-nozes, mas quero modelos bem
 * detalhados e bem feitos").
 *
 * Seis peças, no contrato do decorador (base em `y = 0`, frente para `+Z`, centradas, um grupo novo a cada chamada;
 * a skill `aristory-enfeite`):
 *
 * - os dois GLOBOS DE NEVE grandes (`globoDeNeve('casinha' | 'roda')`): a base torneada de mogno com veio, os
 *   pezinhos de bola, os frisos e a plaquinha gravada em dourado, a chave de dar corda atrás (a caixinha de música);
 *   o vidro é uma esfera translúcida com o BRILHO PINTADO (duas meias-luas brancas: o toon não tem reflexo, e vidro
 *   sem brilho some), o monte de neve dentro, e a NEVE RODANDO num lote que cai em espiral e nunca atravessa o
 *   vidro (o raio de cada floco é limitado pela altura). Dentro, a casinha de janela acesa com os pinheiros e o
 *   bonequinho de neve, ou a RODA GIGANTE do Villa-Lobos girando, com as cabines penduradas em pé;
 * - os dois QUEBRA-NOZES (`quebraNozes('soldado' | 'rei')`): o pedestal torneado, as botas, a casaca de torno com os
 *   botões e os alamares dourados em arco, as dragonas de franja em lote, o rosto pintado (olho, sobrancelha,
 *   bochecha, nariz), o bigode em tubo, a barba de cachinhos em lote, o QUEIXO que abre (o grupo `queixo`, com os
 *   dentes, a barba e a alavanca das costas) e, por cima, a barretina com a pluma (o soldado) ou a coroa de
 *   pontas com as joias, a capa e a gola de arminho (o rei);
 * - a PIRÂMIDE DE NATAL (`piramideDeNatal()`): a base sextavada, seis colunas torneadas inclinadas para dentro, as
 *   seis velas acesas (a chama tremendo num lote), e o CARROSSEL de três andares (pinheirinhos, casinhas,
 *   bonequinhos de neve, soldadinhos e presentes) que gira tocado pela hélice lá em cima;
 * - a ESTRELA DE PAPEL pendurada (`estrelaDePapel()`, a estrela de 25 pontas da tradição morávia): as pontas
 *   quadradas e triangulares em dois lotes, acesa por dentro, girando devagar na correntinha.
 *
 * Nada de luz de verdade: o que acende é `toon(…, { glow })` com halo pintado (`haloDeLampada`) e poça no chão.
 * O que se mexe mora em grupo com NOME ou em lote, e a `anima` acha tudo pelo `userData` da raiz — por isso as
 * fichas podem usar `fundirComAnima` (a `fundir()` junta o resto por material). E nada de rato: o quebra-nozes
 * vem sem a história do rei dos ratos.
 */

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function por(g: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

/** um TORNO: o perfil `[raio, altura]` de baixo para cima, girado no eixo */
function torno(pontos: Array<[number, number]>, segmentos = 32): THREE.LatheGeometry {
  return new THREE.LatheGeometry(pontos.map(([r, y]) => new THREE.Vector2(r, y)), segmentos);
}

/** um aro deitado (o friso dourado, a gola, o cinto) */
function aro(g: THREE.Object3D, raio: number, tubo: number, mat: THREE.Material, y: number, seg = 48): THREE.Mesh {
  const m = por(g, new THREE.TorusGeometry(raio, tubo, 8, seg), mat, 0, y, 0);
  m.rotation.x = Math.PI / 2;
  return m;
}

/** uma estrela de cinco pontas extrudada, com bisel (a estrelinha do topo, o broche da barretina) */
export function estrela(raio: number, grossura: number, mat: THREE.Material): THREE.Mesh {
  const forma = new THREE.Shape();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? raio * 0.45 : raio;
    if (i === 0) forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const geo = new THREE.ExtrudeGeometry(forma, {
    depth: grossura, bevelEnabled: true, bevelThickness: grossura * 0.5, bevelSize: raio * 0.08, bevelSegments: 2,
  });
  geo.translate(0, 0, -grossura / 2);
  return new THREE.Mesh(geo, mat);
}

/** o pinheirinho de miniatura: três saias de cone com a pontinha de neve em cada uma */
export function pinheirinho(alto: number, comNeve = true): THREE.Group {
  const g = new THREE.Group();
  const verde = toon(P.arvoreDaSalaEscura), claro = toon(P.arvoreDaSalaClara), neve = toon(P.neveNosGalhos);
  por(g, new THREE.CylinderGeometry(alto * 0.05, alto * 0.06, alto * 0.16, 8), toon(P.troncoDaArvoreGrande), 0, alto * 0.08, 0);
  for (let i = 0; i < 3; i++) {
    const r = alto * (0.34 - i * 0.08), h = alto * (0.42 - i * 0.06);
    const y = alto * (0.14 + i * 0.24);
    por(g, new THREE.ConeGeometry(r, h, 12), i % 2 ? claro : verde, 0, y + h / 2, 0);
    if (comNeve) {
      // a neve só na ponta de cada saia: um cone menor, um fio acima do verde
      const hn = h * 0.38;
      por(g, new THREE.ConeGeometry(r * 0.4, hn, 12), neve, 0, y + h - hn / 2 + h * 0.012, 0);
    }
  }
  return g;
}

/** o bonequinho de neve de miniatura: duas bolas, os olhinhos e o cachecol */
function bonequinhoDeNeve(alto: number): THREE.Group {
  const g = new THREE.Group();
  const neve = toon(P.bonecoNeve), carvao = toon(P.bonecoCarvao);
  const r1 = alto * 0.3, r2 = alto * 0.21;
  por(g, new THREE.SphereGeometry(r1, 14, 10), neve, 0, r1 * 0.92, 0);
  por(g, new THREE.SphereGeometry(r2, 14, 10), neve, 0, r1 * 1.75 + r2 * 0.7, 0);
  const yc = r1 * 1.75 + r2 * 0.7;
  for (const lado of [-1, 1]) por(g, new THREE.SphereGeometry(r2 * 0.12, 6, 5), carvao, lado * r2 * 0.35, yc + r2 * 0.22, r2 * 0.9);
  const nariz = por(g, new THREE.ConeGeometry(r2 * 0.13, r2 * 0.6, 6), toon(P.bonecoCenoura), 0, yc, r2 * 1.1);
  nariz.rotation.x = Math.PI / 2;
  const cachecol = por(g, new THREE.TorusGeometry(r2 * 0.82, r2 * 0.2, 6, 16), toon(P.bonecoCachecol), 0, r1 * 1.75 - r2 * 0.05, 0);
  cachecol.rotation.x = Math.PI / 2;
  return g;
}

/** o presentinho de miniatura: a caixa, a fita em cruz e o lacinho */
export function presentinhoMini(lado: number, cor: number, fita: number = P.festaoDourado): THREE.Group {
  const g = new THREE.Group();
  por(g, quina(lado, lado * 0.8, lado, lado * 0.06), toon(cor), 0, lado * 0.4, 0);
  const f = toon(fita);
  por(g, new THREE.BoxGeometry(lado * 1.02, lado * 0.82, lado * 0.16), f, 0, lado * 0.4, 0);
  por(g, new THREE.BoxGeometry(lado * 0.16, lado * 0.82, lado * 1.02), f, 0, lado * 0.4, 0);
  for (const s of [-1, 1]) {
    const laco = por(g, new THREE.TorusGeometry(lado * 0.14, lado * 0.05, 6, 12), f, s * lado * 0.13, lado * 0.88, 0);
    laco.rotation.y = Math.PI / 2;
    laco.rotation.x = s * 0.5;
  }
  return g;
}

// ============================================================ o globo de neve

/** o globo: onde ele fica e o tamanho */
const GLOBO = {
  /** o topo da base de madeira, onde o vidro assenta */
  topoDaBase: 0.272,
  /** o raio do vidro */
  raio: 0.36,
  /** o raio da boca do vidro, na base */
  boca: 0.215,
} as const;
/** o centro do vidro (ele assenta na boca: o centro fica a `√(R² − boca²)` acima do topo da base) */
const CENTRO_DO_GLOBO = GLOBO.topoDaBase + Math.sqrt(GLOBO.raio ** 2 - GLOBO.boca ** 2);
/** o chão de neve de dentro, no meio */
const CHAO_DO_GLOBO = 0.345;

export type MioloDoGlobo = 'casinha' | 'roda';

/** a plaquinha gravada: as letras escuras sobre o branco (o dourado vem da cor do material) */
function texturaDaPlaquinha(texto: string): THREE.CanvasTexture {
  // a plaquinha mede ~0,22 por 0,06: a escala desfaz a distorção do quadrado
  const alonga = 0.22 / 0.06;
  return novaTextura(`plaquinha-do-globo:${texto}`, 1, (c, s) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, s, s);
    c.save();
    c.scale(1, alonga);
    const alto = s / alonga;
    // o filete gravado em volta
    c.strokeStyle = 'rgba(110,72,28,0.75)';
    c.lineWidth = 2;
    c.strokeRect(6, 5, s - 12, alto - 10);
    c.fillStyle = 'rgba(96,58,20,0.92)';
    c.font = `italic bold ${Math.round(alto * 0.5)}px Georgia, serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(texto, s / 2, alto / 2 + 1);
    c.restore();
  }, 512);
}

/** a casinha de dentro do globo: a parede vermelha, as janelas acesas, o telhado com neve, a chaminé */
function casinhaDoGlobo(): THREE.Group {
  const g = new THREE.Group();
  const parede = toon(P.casinhaDoGlobo), telha = toon(P.telhaDoGlobo), neve = toon(P.neveNosGalhos);
  const janela = toon(P.janelaDoGlobo, { glow: 0.9 }), madeira = toon(P.globoMadeira), branco = toon(P.quebraNozesBranco);
  const L = 0.13, A = 0.095, F = 0.1;
  por(g, quina(L, A, F, 0.006), parede, 0, A / 2, 0);
  // o telhado de duas águas: duas placas, e a neve como uma placa mais grossa por cima de cada uma
  const inclina = 0.62, meia = (L / 2 + 0.018) / Math.cos(inclina);
  for (const s of [-1, 1]) {
    const placa = new THREE.Group();
    placa.position.set(s * (L / 4 + 0.004), A + Math.tan(inclina) * L / 4 + 0.006, 0);
    placa.rotation.z = -s * inclina;
    por(placa, quina(meia, 0.012, F + 0.034, 0.003), telha, 0, 0, 0);
    por(placa, quina(meia * 0.96, 0.016, F + 0.038, 0.007), neve, 0, 0.012, 0);
    g.add(placa);
  }
  // a empena de trás e da frente: o triângulo de parede
  const empena = new THREE.Shape();
  empena.moveTo(-L / 2, 0); empena.lineTo(L / 2, 0); empena.lineTo(0, Math.tan(inclina) * L / 2); empena.closePath();
  // (um fio para dentro da parede: a face da empena não pode casar com a da parede)
  for (const z of [-F / 2 + 0.003, F / 2 - 0.011]) {
    por(g, new THREE.ExtrudeGeometry(empena, { depth: 0.008, bevelEnabled: false }), parede, 0, A - 0.002, z);
  }
  // a chaminé com o chapéu de neve
  por(g, new THREE.BoxGeometry(0.022, 0.05, 0.022), toon(P.canteiroDeTijolo), 0.035, A + 0.05, -0.018);
  por(g, new THREE.SphereGeometry(0.016, 10, 6), neve, 0.035, A + 0.077, -0.018).scale.set(1.1, 0.55, 1.1);
  // a porta com a guirlandinha e as duas janelas acesas com o caixilho em cruz
  por(g, quina(0.032, 0.054, 0.008, 0.003), madeira, 0, 0.027, F / 2 + 0.002);
  por(g, new THREE.TorusGeometry(0.009, 0.003, 5, 12), toon(P.guirlandaDoPoste), 0, 0.044, F / 2 + 0.008);
  for (const s of [-1, 1]) {
    por(g, new THREE.BoxGeometry(0.026, 0.026, 0.006), janela, s * 0.041, 0.055, F / 2 + 0.001);
    por(g, new THREE.BoxGeometry(0.03, 0.004, 0.008), branco, s * 0.041, 0.055, F / 2 + 0.003);
    por(g, new THREE.BoxGeometry(0.004, 0.03, 0.008), branco, s * 0.041, 0.055, F / 2 + 0.003);
    // a janelinha do lado também acesa
    por(g, new THREE.BoxGeometry(0.006, 0.026, 0.026), janela, s * (L / 2 + 0.001), 0.055, 0);
  }
  return g;
}

/** a roda gigante do Villa-Lobos em miniatura, dentro do globo */
function rodaDoGlobo(): { group: THREE.Group; roda: THREE.Group; cabines: THREE.Group[] } {
  const g = new THREE.Group();
  const branco = toon(P.metalWhite), cinza = toon(P.metalGrey);
  const R = 0.145, EIXO = CENTRO_DO_GLOBO + 0.02 - CHAO_DO_GLOBO;
  // o cavalete em A dos dois lados (inclinado para dentro, do chão até o eixo)
  for (const z of [-0.034, 0.034]) {
    for (const s of [-1, 1]) {
      const de = v3(s * 0.085, 0, z), ate = v3(0, EIXO, z);
      const meio = de.clone().add(ate).multiplyScalar(0.5);
      const perna = por(g, new THREE.CylinderGeometry(0.005, 0.006, de.distanceTo(ate), 6), branco, meio.x, meio.y, meio.z);
      perna.quaternion.setFromUnitVectors(v3(0, 1, 0), ate.clone().sub(de).normalize());
    }
    const trava = por(g, new THREE.CylinderGeometry(0.003, 0.003, 0.11, 5), branco, 0, EIXO * 0.42, z);
    trava.rotation.z = Math.PI / 2;
  }
  const eixo = por(g, new THREE.CylinderGeometry(0.01, 0.01, 0.09, 10), cinza, 0, EIXO, 0);
  eixo.rotation.x = Math.PI / 2;
  const roda = new THREE.Group();
  roda.name = 'roda-do-globo';
  roda.position.y = EIXO;
  g.add(roda);
  for (const z of [-0.016, 0.016]) {
    por(roda, new THREE.TorusGeometry(R, 0.0045, 6, 48), branco, 0, 0, z);
    por(roda, new THREE.TorusGeometry(R * 0.42, 0.003, 5, 32), branco, 0, 0, z);
  }
  // os raios (12) e as lampadinhas acesas no aro, num lote
  for (let i = 0; i < 12; i++) {
    const raio = por(roda, new THREE.BoxGeometry(R * 2, 0.0035, 0.0035), branco, 0, 0, 0);
    raio.rotation.z = (i / 12) * Math.PI;
  }
  const lampadas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0052, 6, 4), toon(P.luzinhaQuente, { glow: 0.95 }), 24);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    lampadas.setMatrixAt(i, m.makeTranslation(Math.cos(a) * R, Math.sin(a) * R, 0.021));
  }
  roda.add(lampadas);
  // o miolo vermelho com o coraçãozinho
  por(roda, new THREE.CylinderGeometry(0.02, 0.02, 0.05, 14), toon(P.fabricRed), 0, 0, 0).rotation.x = Math.PI / 2;
  // as cabines ficam FORA do grupo que gira: a anima só as leva para o lugar (e elas continuam em pé)
  const cores = [P.fabricRed, P.lojaPacoteC, P.fabricBlue, P.lojaToldoVerde, P.enfeiteFlorRosa, P.enfeiteFlorLilas, P.bolaDourada, P.bolaTurquesa];
  const cabines: THREE.Group[] = [];
  cores.forEach((cor, i) => {
    const c = new THREE.Group();
    c.name = `cabine-do-globo-${i}`;
    por(c, new THREE.CylinderGeometry(0.0015, 0.0015, 0.016, 4), cinza, 0, -0.008, 0);
    const corpo = por(c, new THREE.SphereGeometry(0.019, 12, 8), toon(cor), 0, -0.028, 0);
    corpo.scale.set(1, 0.95, 0.82);
    por(c, new THREE.CylinderGeometry(0.012, 0.016, 0.006, 10), toon(P.metalWhite), 0, -0.012, 0);
    g.add(c);
    cabines.push(c);
  });
  return { group: g, roda, cabines };
}

/** a neve de dentro do globo: um lote de flocos, cada um com a sua espiral */
interface FlocosDoGlobo {
  malha: THREE.InstancedMesh;
  dados: Float32Array;
}

function flocosDoGlobo(n: number, semente: number): FlocosDoGlobo {
  const malha = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0075, 0), toon(P.flocoDeNeve, { glow: 0.25 }), n);
  malha.name = 'neve-do-globo';
  malha.frustumCulled = false;
  malha.castShadow = false;
  malha.userData.semSombra = true;
  // por floco: raio relativo, ângulo, giro, queda, fase, tamanho
  const dados = new Float32Array(n * 6);
  let s = semente;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    dados.set([0.15 + rnd() * 0.85, rnd() * 6.283, 0.25 + rnd() * 0.55, 0.035 + rnd() * 0.04, rnd() * 10, 0.6 + rnd() * 0.8], i * 6);
  }
  return { malha, dados };
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

function nevarNoGlobo(f: FlocosDoGlobo, t: number): void {
  const topo = CENTRO_DO_GLOBO + GLOBO.raio - 0.06, fundo = CHAO_DO_GLOBO - 0.01, H = topo - fundo;
  const n = f.malha.count;
  for (let i = 0; i < n; i++) {
    const [rr, a0, giro, queda, fase, tam] = f.dados.subarray(i * 6, i * 6 + 6);
    const y = topo - ((fase * H + t * queda) % H);
    // o raio cabe no vidro naquela altura (e um fio para dentro)
    const dy = y - CENTRO_DO_GLOBO;
    const cabe = Math.sqrt(Math.max(0, GLOBO.raio ** 2 - dy * dy)) - 0.035;
    const r = Math.max(0, cabe) * rr;
    const a = a0 + t * giro;
    _p.set(Math.cos(a) * r, y + Math.sin(t * 1.7 + fase) * 0.006, Math.sin(a) * r);
    _q.setFromEuler(_e.set(t * giro * 3 + fase, a, 0));
    _s.setScalar(tam);
    f.malha.setMatrixAt(i, _m.compose(_p, _q, _s));
  }
  f.malha.instanceMatrix.needsUpdate = true;
}

/** O GLOBO DE NEVE grande: a casinha com os pinheiros, ou a roda gigante do Villa-Lobos girando. */
export function globoDeNeve(miolo: MioloDoGlobo): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = `quintal-presente-globo-${miolo}`;
  const madeira = toon(P.globoMadeira, { mapa: veioDeMadeira(0.5) });
  const ouro = toon(P.globoOuro);

  // ------------------------------------------- a base torneada, os pezinhos e os frisos
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i / 4) * Math.PI * 2;
    const pe = por(g, new THREE.SphereGeometry(0.046, 14, 10), ouro, Math.cos(a) * 0.27, 0.032, Math.sin(a) * 0.27);
    pe.scale.set(1, 0.7, 1);
  }
  por(g, uvEmMetrosPorTriangulo(torno([
    [0, 0.05], [0.33, 0.05], [0.346, 0.058], [0.352, 0.075], [0.348, 0.092], [0.33, 0.106], [0.312, 0.122],
    [0.302, 0.15], [0.3, 0.19], [0.306, 0.205], [0.31, 0.214], [0.3, 0.228], [0.272, 0.248], [0.25, 0.262],
    [0.236, GLOBO.topoDaBase], [0, GLOBO.topoDaBase],
  ], 48)), madeira);
  aro(g, 0.353, 0.011, ouro, 0.075, 64);
  aro(g, 0.313, 0.008, ouro, 0.214, 64);
  // a gola dourada onde o vidro entra na base (esconde a emenda)
  aro(g, GLOBO.boca + 0.006, 0.017, ouro, GLOBO.topoDaBase + 0.002, 64);
  // a plaquinha gravada na frente: um pedaço de cilindro um fio fora da madeira
  const plaquinha = new THREE.CylinderGeometry(0.3045, 0.3035, 0.052, 20, 1, true, -0.37, 0.74);
  por(g, plaquinha, toon(P.globoOuro, { mapa: texturaDaPlaquinha(miolo === 'roda' ? 'Villa-Lobos' : 'Feliz Natal') }), 0, 0.168, 0);
  // os parafusinhos das pontas da plaquinha
  for (const s of [-1, 1]) {
    const a = s * 0.33;
    por(g, new THREE.SphereGeometry(0.0055, 6, 5), toon(P.quebraNozesOuro), Math.sin(a) * 0.306, 0.168, Math.cos(a) * 0.306);
  }
  // a chave de dar corda, atrás (a caixinha de música): a haste e a borboleta de dois laços
  const chave = new THREE.Group();
  chave.name = 'chave-do-globo';
  chave.position.set(0, 0.165, -0.302);
  por(chave, new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), ouro, 0, 0, -0.025).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    const laco = por(chave, new THREE.TorusGeometry(0.022, 0.0055, 6, 16), ouro, s * 0.024, 0, -0.055);
    laco.scale.set(1, 0.75, 1);
  }
  por(chave, new THREE.SphereGeometry(0.01, 8, 6), ouro, 0, 0, -0.055);
  g.add(chave);

  // ------------------------------------------- dentro: o chão de neve e a cena
  const dentro = new THREE.Group();
  g.add(dentro);
  const neve = toon(P.neveFofa);
  por(dentro, torno([
    [GLOBO.boca + 0.002, GLOBO.topoDaBase - 0.004], [0.2, 0.29], [0.17, 0.31], [0.12, 0.328], [0.06, 0.341], [0, CHAO_DO_GLOBO],
  ], 40), neve);
  // os montinhos de neve soltos
  [[-0.14, 0.07, 0.04], [0.13, 0.1, 0.035], [0.03, 0.16, 0.03], [-0.07, -0.15, 0.04], [0.16, -0.06, 0.03]].forEach(([x, z, r]) => {
    const raio = Math.hypot(x, z);
    const y = CHAO_DO_GLOBO - raio * raio * 1.05;
    por(dentro, new THREE.SphereGeometry(r, 12, 8), neve, x, y - r * 0.35, z).scale.set(1.2, 0.6, 1);
  });

  const raiz = g.userData as { flocos?: FlocosDoGlobo; roda?: THREE.Group; cabines?: THREE.Group[]; chave?: THREE.Object3D };
  if (miolo === 'casinha') {
    // (a cena enche o vidro: a casinha em 1,5 vez, e os pinheiros quase até a metade da altura)
    const casa = casinhaDoGlobo();
    casa.scale.setScalar(1.5);
    casa.position.set(0.02, CHAO_DO_GLOBO - 0.022, -0.035);
    casa.rotation.y = -0.25;
    dentro.add(casa);
    const p1 = pinheirinho(0.27); p1.position.set(-0.13, CHAO_DO_GLOBO - 0.03, -0.075); dentro.add(p1);
    const p2 = pinheirinho(0.2); p2.position.set(0.145, CHAO_DO_GLOBO - 0.035, -0.07); dentro.add(p2);
    const p3 = pinheirinho(0.15); p3.position.set(-0.165, CHAO_DO_GLOBO - 0.045, 0.06); dentro.add(p3);
    const b = bonequinhoDeNeve(0.1); b.position.set(0.1, CHAO_DO_GLOBO - 0.03, 0.105); b.rotation.y = -0.4; dentro.add(b);
    // o postezinho aceso no caminho
    por(dentro, new THREE.CylinderGeometry(0.005, 0.006, 0.15, 6), toon(P.lanternaDeFerro), -0.07, CHAO_DO_GLOBO + 0.05, 0.11);
    por(dentro, new THREE.SphereGeometry(0.015, 10, 8), toon(P.janelaDoGlobo, { glow: 0.95 }), -0.07, CHAO_DO_GLOBO + 0.135, 0.11);
    por(dentro, new THREE.ConeGeometry(0.02, 0.018, 8), toon(P.lanternaDeFerro), -0.07, CHAO_DO_GLOBO + 0.157, 0.11);
  } else {
    const r = rodaDoGlobo();
    r.group.position.set(0, CHAO_DO_GLOBO - 0.01, -0.02);
    dentro.add(r.group);
    raiz.roda = r.roda;
    raiz.cabines = r.cabines;
    const p1 = pinheirinho(0.2); p1.position.set(-0.155, CHAO_DO_GLOBO - 0.04, 0.05); dentro.add(p1);
    const p2 = pinheirinho(0.15); p2.position.set(0.16, CHAO_DO_GLOBO - 0.04, 0.05); dentro.add(p2);
    const p3 = presentinhoMini(0.045, P.bolaVermelha); p3.position.set(0.085, CHAO_DO_GLOBO - 0.022, 0.13); p3.rotation.y = 0.4; dentro.add(p3);
    const p4 = presentinhoMini(0.036, P.presenteAzul); p4.position.set(-0.075, CHAO_DO_GLOBO - 0.022, 0.14); dentro.add(p4);
    const b = bonequinhoDeNeve(0.085); b.position.set(0.01, CHAO_DO_GLOBO - 0.02, 0.15); dentro.add(b);
  }
  const flocos = flocosDoGlobo(120, miolo === 'roda' ? 77 : 31);
  g.add(flocos.malha);
  raiz.flocos = flocos;
  raiz.chave = chave;

  // ------------------------------------------- o vidro e o brilho pintado nele
  const vidro = por(g, new THREE.SphereGeometry(GLOBO.raio, 48, 32), toon(P.globoVidro, { opacity: 0.2 }), 0, CENTRO_DO_GLOBO, 0);
  vidro.name = 'vidro-do-globo';
  vidro.renderOrder = 2;
  vidro.castShadow = false;
  vidro.userData.semSombra = true;
  // as meias-luas de brilho: em cima à esquerda de quem olha pela câmera de sempre (de `+X +Z`), e o fio de baixo
  const brilho = flat(P.globoBrilho, 0.55);
  const meiaLua = por(g, new THREE.SphereGeometry(GLOBO.raio + 0.003, 24, 8, 0.95, 0.75, 0.42, 0.32), brilho, 0, CENTRO_DO_GLOBO, 0);
  const pontinho = por(g, new THREE.SphereGeometry(GLOBO.raio + 0.003, 10, 6, 1.0, 0.16, 0.84, 0.1), brilho, 0, CENTRO_DO_GLOBO, 0);
  const fio = por(g, new THREE.SphereGeometry(GLOBO.raio + 0.003, 24, 4, 2.55, 1.0, 1.95, 0.07), flat(P.globoBrilho, 0.3), 0, CENTRO_DO_GLOBO, 0);
  for (const b of [meiaLua, pontinho, fio]) { b.renderOrder = 3; b.castShadow = false; b.userData.semSombra = true; }

  animarGlobo(g, 0);
  return g;
}

/** a ANIMA do globo: a neve rodando, a roda girando com as cabines em pé, e a chave dando corda */
export function animarGlobo(peca: THREE.Object3D, t: number): void {
  const d = peca.userData as { flocos?: FlocosDoGlobo; roda?: THREE.Object3D; cabines?: THREE.Object3D[]; chave?: THREE.Object3D };
  if (d.flocos) nevarNoGlobo(d.flocos, t);
  if (d.chave) d.chave.rotation.z = t * 0.9;
  if (d.roda && d.cabines) {
    const a = t * 0.45;
    d.roda.rotation.z = a;
    const R = 0.145, eixo = d.roda.position.y, n = d.cabines.length;
    d.cabines.forEach((c, i) => {
      const ang = a + (i / n) * Math.PI * 2;
      c.position.set(Math.cos(ang) * R, eixo + Math.sin(ang) * R, 0);
    });
  }
}

// ============================================================ o quebra-nozes

export type JeitoDoQuebraNozes = 'soldado' | 'rei';

/** o raio da casaca na altura `y` (a mesma curva do torno: os botões e os alamares encostam nela) */
const CASACA: Array<[number, number]> = [
  [0, 0.415], [0.168, 0.415], [0.178, 0.432], [0.174, 0.48], [0.16, 0.56], [0.149, 0.64], [0.147, 0.71], [0.152, 0.755],
  [0.14, 0.785], [0.1, 0.805], [0, 0.81],
];
function raioDaCasaca(y: number): number {
  for (let i = 1; i < CASACA.length - 1; i++) {
    const [r0, y0] = CASACA[i], [r1, y1] = CASACA[i + 1];
    if (y >= y0 && y <= y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0));
  }
  return 0.15;
}

/** um arco de fio em volta da casaca (o alamar, o friso), de `a0` a `a1` rad a partir de `+Z` */
function arcoNaCasaca(y: number, a0: number, a1: number, grossura: number, mat: THREE.Material, folga = 0.004): THREE.Mesh {
  const r = raioDaCasaca(y) + folga;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = a0 + ((a1 - a0) * i) / 10;
    pts.push(v3(Math.sin(a) * r, y, Math.cos(a) * r));
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, grossura, 6, false), mat);
}

/** O QUEBRA-NOZES de madeira pintada, de pedestal: o soldado de barretina, ou o rei de coroa e capa. */
export function quebraNozes(jeito: JeitoDoQuebraNozes): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = `quintal-presente-quebra-nozes-${jeito}`;
  const rei = jeito === 'rei';
  const ouro = toon(P.quebraNozesOuro), preto = toon(P.quebraNozesPreto), branco = toon(P.quebraNozesBranco);
  const rosto = toon(P.quebraNozesRosto), barba = toon(P.quebraNozesBarba);
  const casacaCor = toon(rei ? P.quebraNozesAzul : P.quebraNozesVermelho);
  const madeira = toon(P.quebraNozesMadeira, { mapa: veioDeMadeira(0.4) });

  // ------------------------------------------- o pedestal torneado
  por(g, uvEmMetrosPorTriangulo(torno([
    [0, 0], [0.22, 0], [0.234, 0.01], [0.236, 0.048], [0.224, 0.06], [0.205, 0.068], [0.198, 0.082], [0.188, 0.088], [0, 0.088],
  ], 40)), madeira);
  aro(g, 0.238, 0.007, ouro, 0.03, 56);

  // ------------------------------------------- as pernas e as botas
  for (const s of [-1, 1]) {
    const x = s * 0.072;
    por(g, new THREE.CylinderGeometry(0.049, 0.054, 0.13, 16), preto, x, 0.15, 0);
    const pe = por(g, new THREE.SphereGeometry(0.05, 14, 10), preto, x, 0.112, 0.034);
    pe.scale.set(1.05, 0.62, 1.55);
    // o cano da bota com a dobra (dourada no rei, preta e lustrosa no soldado)
    aro(g, 0.052, 0.012, rei ? ouro : toon(P.quebraNozesPreto), 0.215).position.x = x;
    // a calça branca
    por(g, new THREE.CylinderGeometry(0.046, 0.049, 0.22, 16), branco, x, 0.33, 0);
    // a listra dourada do lado de fora da calça (o soldado) / o joelho de fita (o rei)
    if (!rei) por(g, new THREE.BoxGeometry(0.012, 0.21, 0.016), ouro, x + s * 0.044, 0.33, 0);
    else aro(g, 0.049, 0.008, ouro, 0.3).position.x = x;
  }

  // ------------------------------------------- a casaca, o cinto e os alamares
  por(g, torno(CASACA, 40), casacaCor);
  aro(g, 0.173, 0.01, ouro, 0.428, 56);
  aro(g, raioDaCasaca(0.49) + 0.006, 0.019, rei ? ouro : preto, 0.49, 56);
  por(g, quina(0.06, 0.05, 0.016, 0.006), rei ? toon(P.quebraNozesJoiaRubi) : ouro, 0, 0.49, raioDaCasaca(0.49) + 0.022);
  if (!rei) por(g, quina(0.036, 0.028, 0.012, 0.004), preto, 0, 0.49, raioDaCasaca(0.49) + 0.029);
  // a fileira dupla de botões e os alamares em arco entre eles
  for (let k = 0; k < 4; k++) {
    const y = 0.56 + k * 0.05;
    const r = raioDaCasaca(y);
    for (const s of [-1, 1]) {
      const a = s * 0.36;
      por(g, new THREE.SphereGeometry(0.011, 10, 8), ouro, Math.sin(a) * (r + 0.006), y, Math.cos(a) * (r + 0.006));
    }
    if (!rei) g.add(arcoNaCasaca(y, -0.34, 0.34, 0.0055, ouro));
  }
  if (rei) {
    // o peitilho de arminho do rei, e a faixa vermelha atravessada
    g.add(arcoNaCasaca(0.75, -0.6, 0.6, 0.012, ouro));
    const faixa: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const y = 0.75 - t * 0.24;
      const a = -0.95 + t * 1.6;
      const r = raioDaCasaca(y) + 0.006;
      faixa.push(v3(Math.sin(a) * r, y, Math.cos(a) * r));
    }
    por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(faixa), 24, 0.012, 6, false), toon(P.quebraNozesVermelho));
  }
  // a gola
  aro(g, 0.1, 0.022, ouro, 0.8, 40);

  // ------------------------------------------- as dragonas com a franja em lote
  const franja = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.042, 5), ouro, 2 * 14);
  let nf = 0;
  for (const s of [-1, 1]) {
    const cx = s * 0.142, cy = 0.775;
    const disco = por(g, new THREE.SphereGeometry(0.052, 16, 8), ouro, cx, cy, 0);
    disco.scale.set(1, 0.34, 1);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      _p.set(cx + Math.cos(a) * 0.047, cy - 0.024, Math.sin(a) * 0.047);
      _q.setFromEuler(_e.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25));
      franja.setMatrixAt(nf++, _m.compose(_p, _q, _s.set(1, 1, 1)));
    }
  }
  g.add(franja);

  // ------------------------------------------- os braços (o direito segura a espada ou o cetro)
  for (const s of [-1, 1]) {
    const braco = new THREE.Group();
    braco.position.set(s * 0.178, 0.765, 0);
    // para fora: o braço de `x` positivo gira `+z`, o de `x` negativo `−z` (ver as Invariantes)
    braco.rotation.z = s * 0.14;
    braco.rotation.x = s > 0 ? -0.42 : -0.08;
    por(braco, new THREE.SphereGeometry(0.044, 12, 8), casacaCor, 0, 0, 0);
    por(braco, new THREE.CylinderGeometry(0.042, 0.038, 0.25, 14), casacaCor, 0, -0.125, 0);
    aro(braco, 0.039, 0.011, ouro, -0.245, 24);
    if (rei) aro(braco, 0.04, 0.009, toon(P.quebraNozesArminho), -0.232, 24);
    por(braco, new THREE.SphereGeometry(0.042, 14, 10), toon(P.luvaBranca), 0, -0.285, 0.004);
    if (s > 0) {
      // o que segura, de pé ao lado do corpo: desfaz o giro do braço
      const segura = new THREE.Group();
      segura.position.set(0, -0.285, 0.006);
      segura.rotation.set(0.42, 0, -0.14);
      if (rei) {
        por(segura, new THREE.CylinderGeometry(0.009, 0.009, 0.4, 8), ouro, 0, 0.12, 0);
        por(segura, new THREE.SphereGeometry(0.026, 14, 10), ouro, 0, 0.33, 0);
        const e = estrela(0.032, 0.008, toon(P.quebraNozesOuro));
        e.position.set(0, 0.385, 0);
        segura.add(e);
        por(segura, new THREE.SphereGeometry(0.012, 8, 6), toon(P.quebraNozesJoiaRubi), 0, 0.33, 0.022);
      } else {
        // a espada de gala: a lâmina de prata, a guarda e o punho dourados
        por(segura, new THREE.BoxGeometry(0.014, 0.36, 0.006), toon(P.quebraNozesPrata), 0, 0.235, 0);
        por(segura, new THREE.ConeGeometry(0.0085, 0.03, 4), toon(P.quebraNozesPrata), 0, 0.43, 0).rotation.y = Math.PI / 4;
        por(segura, new THREE.BoxGeometry(0.07, 0.012, 0.018), ouro, 0, 0.05, 0);
        por(segura, new THREE.CylinderGeometry(0.01, 0.01, 0.07, 8), ouro, 0, 0.005, 0);
        por(segura, new THREE.SphereGeometry(0.014, 8, 6), ouro, 0, -0.035, 0);
      }
      braco.add(segura);
    }
    g.add(braco);
  }

  // ------------------------------------------- a cabeça
  const cabeca = new THREE.Group();
  g.add(cabeca);
  por(cabeca, torno([[0, 0.858], [0.104, 0.858], [0.116, 0.875], [0.121, 0.92], [0.119, 0.97], [0.112, 0.995], [0.08, 1.01], [0, 1.012]], 36), rosto);
  // os olhos: o branco, a íris azul, a pupila e o brilhinho; a sobrancelha preta arqueada
  for (const s of [-1, 1]) {
    const x = s * 0.044;
    // (a cabeça tem 0,12 de raio ali: o olho mora na pele, com o branco saindo um fio)
    const olho = por(cabeca, new THREE.SphereGeometry(0.024, 14, 10), branco, x, 0.945, 0.111);
    olho.scale.set(1, 1.15, 0.42);
    const iris = por(cabeca, new THREE.SphereGeometry(0.014, 12, 8), toon(P.quebraNozesOlho), x + s * 0.002, 0.943, 0.1175);
    iris.scale.set(1, 1.1, 0.45);
    por(cabeca, new THREE.SphereGeometry(0.0075, 8, 6), preto, x + s * 0.002, 0.943, 0.1222).scale.set(1, 1.1, 0.5);
    por(cabeca, new THREE.SphereGeometry(0.003, 6, 4), branco, x - 0.004, 0.949, 0.1255);
    const sobrancelha = por(cabeca, new THREE.CapsuleGeometry(0.0055, 0.034, 3, 6), preto, x, 0.978, 0.111);
    sobrancelha.rotation.z = Math.PI / 2 + s * 0.22;
    sobrancelha.rotation.x = -0.25;
    // a bochecha rosada
    const bochecha = por(cabeca, new THREE.SphereGeometry(0.02, 12, 8), toon(P.quebraNozesBochecha), s * 0.078, 0.905, 0.09);
    bochecha.scale.set(1, 0.8, 0.35);
    bochecha.lookAt(v3(s * 0.078 * 3, 0.905, 0.09 * 3));
  }
  // o nariz
  por(cabeca, new THREE.SphereGeometry(0.02, 12, 10), toon(P.quebraNozesBochecha), 0, 0.912, 0.12).scale.set(0.9, 1, 1);
  // o bigode: dois tubos que saem de baixo do nariz e enrolam para cima, com a ponta redonda
  for (const s of [-1, 1]) {
    const curva = new THREE.CatmullRomCurve3([
      v3(0, 0.89, 0.124), v3(s * 0.035, 0.884, 0.121), v3(s * 0.07, 0.888, 0.106), v3(s * 0.092, 0.904, 0.084), v3(s * 0.094, 0.918, 0.076),
    ]);
    por(cabeca, new THREE.TubeGeometry(curva, 16, 0.0135, 8, false), barba);
    por(cabeca, new THREE.SphereGeometry(0.014, 10, 8), barba, s * 0.094, 0.918, 0.076);
  }
  por(cabeca, new THREE.SphereGeometry(0.017, 10, 8), barba, 0, 0.889, 0.122);
  // os dentes de cima e o escuro da boca
  por(cabeca, quina(0.074, 0.016, 0.012, 0.004), branco, 0, 0.872, 0.104);
  por(cabeca, new THREE.BoxGeometry(0.07, 0.03, 0.03), toon(P.quebraNozesBoca), 0, 0.862, 0.08);
  // as costeletas de cabelo branco dos lados e atrás
  const cachos = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), barba, 16);
  let nc = 0;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const a = s * (1.25 + i * 0.32);
      const y = 0.9 + Math.sin(i * 1.3) * 0.02 + (i === 0 ? 0.03 : 0);
      const rr = 0.112;
      cachos.setMatrixAt(nc++, _m.compose(_p.set(Math.sin(a) * rr, y, Math.cos(a) * rr), _q.identity(), _s.setScalar(0.026 + (i % 2) * 0.004)));
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i - 2.5) * 0.3;
    cachos.setMatrixAt(nc++, _m.compose(_p.set(Math.sin(a) * 0.108, 0.88 + (i % 2) * 0.03, Math.cos(a) * 0.108), _q.identity(), _s.setScalar(0.028)));
  }
  cabeca.add(cachos);

  // ------------------------------------------- o QUEIXO que abre: o bloco, os dentes de baixo, a barba e a alavanca
  const queixo = new THREE.Group();
  queixo.name = 'queixo';
  queixo.position.set(0, 0.858, -0.04);
  cabeca.add(queixo);
  por(queixo, quina(0.15, 0.062, 0.15, 0.02), rosto, 0, -0.03, 0.065);
  por(queixo, quina(0.066, 0.014, 0.012, 0.004), branco, 0, -0.005, 0.138);
  // a barba de cachinhos, em lote: três fileiras em arco na frente e nos lados do queixo
  const barbaLote = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), barba, 34);
  let nb = 0;
  for (let fileira = 0; fileira < 3; fileira++) {
    const n = 13 - fileira * 2;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const a = (t - 0.5) * (2.6 - fileira * 0.5);
      const rr = 0.088 - fileira * 0.012;
      const y = -0.04 - fileira * 0.026 - Math.cos(a) * 0.012;
      _p.set(Math.sin(a) * rr, y, 0.06 + Math.cos(a) * rr * 0.92);
      barbaLote.setMatrixAt(nb++, _m.compose(_p, _q.identity(), _s.setScalar(0.024 - fileira * 0.002 + ((i * 7) % 3) * 0.002)));
    }
  }
  barbaLote.count = nb;
  queixo.add(barbaLote);
  // a alavanca das costas: da dobradiça do queixo descendo pelas costas
  const alavanca = por(queixo, new THREE.CylinderGeometry(0.016, 0.02, 0.36, 10), madeira, 0, -0.16, -0.118);
  alavanca.rotation.x = 0.18;
  por(queixo, new THREE.SphereGeometry(0.022, 10, 8), madeira, 0, -0.33, -0.15);
  // o pino da dobradiça, dos dois lados
  for (const s of [-1, 1]) por(cabeca, new THREE.SphereGeometry(0.013, 8, 6), ouro, s * 0.112, 0.86, -0.04);

  // ------------------------------------------- o chapéu
  if (!rei) {
    // a barretina: o cilindro alto preto, os frisos dourados, a viseira, o broche de estrela e a pluma vermelha
    por(cabeca, torno([[0, 0.998], [0.116, 0.998], [0.122, 1.02], [0.132, 1.2], [0.134, 1.214], [0, 1.214]], 36), preto);
    aro(cabeca, 0.124, 0.009, ouro, 1.028, 40);
    aro(cabeca, 0.134, 0.008, ouro, 1.208, 40);
    const viseira = por(cabeca, new THREE.CylinderGeometry(0.128, 0.128, 0.01, 24, 1, false, -1.05, 2.1), preto, 0, 1.0, 0.016);
    viseira.rotation.x = 0.14;
    const broche = estrela(0.034, 0.01, ouro);
    broche.position.set(0, 1.11, raioDaBarretina(1.11) + 0.006);
    broche.rotation.x = -0.055;
    cabeca.add(broche);
    por(cabeca, new THREE.SphereGeometry(0.014, 10, 8), toon(P.quebraNozesVermelho), 0, 1.11, raioDaBarretina(1.11) + 0.014);
    // o cordão dourado em barriga na frente
    const cordao: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = -0.9 + (i / 12) * 1.8;
      const y = 1.17 - Math.cos((i / 12 - 0.5) * Math.PI) * 0.05;
      const r = raioDaBarretina(y) + 0.006;
      cordao.push(v3(Math.sin(a) * r, y, Math.cos(a) * r));
    }
    por(cabeca, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordao), 20, 0.005, 5, false), ouro);
    // a pluma: bolotas vermelhas subindo e afinando, um pouco tortas
    const pluma = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), toon(P.quebraNozesVermelho), 7);
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      pluma.setMatrixAt(i, _m.compose(_p.set(Math.sin(t * 2.4) * 0.012, 1.238 + t * 0.12, -0.01 - t * 0.012), _q.identity(), _s.set(0.04 - t * 0.022, 0.038 - t * 0.018, 0.04 - t * 0.022)));
    }
    cabeca.add(pluma);
    por(cabeca, new THREE.CylinderGeometry(0.022, 0.026, 0.02, 12), ouro, 0, 1.222, -0.008);
  } else {
    // a coroa: o boné de veludo vermelho por dentro, o aro com as pontas e as pérolas, as joias em volta
    por(cabeca, new THREE.SphereGeometry(0.112, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(P.quebraNozesVermelho, { mapa: tramaDeTecido(0.2) }), 0, 1.002, 0).scale.set(1, 1.25, 1);
    por(cabeca, torno([[0.118, 0.995], [0.124, 0.998], [0.13, 1.06], [0.125, 1.066], [0.118, 1.06]], 40), ouro);
    aro(cabeca, 0.119, 0.012, toon(P.quebraNozesArminho), 0.998, 40);
    const pontas = 8;
    for (let i = 0; i < pontas; i++) {
      const a = (i / pontas) * Math.PI * 2;
      const ponta = por(cabeca, new THREE.ConeGeometry(0.024, 0.07, 4), ouro, Math.sin(a) * 0.124, 1.095, Math.cos(a) * 0.124);
      ponta.rotation.y = a;
      por(cabeca, new THREE.SphereGeometry(0.011, 8, 6), toon(P.quebraNozesBranco), Math.sin(a) * 0.124, 1.134, Math.cos(a) * 0.124);
      const joia = por(cabeca, new THREE.SphereGeometry(0.012, 10, 8), toon(i % 2 ? P.quebraNozesJoiaVerde : P.quebraNozesJoiaRubi, { glow: 0.2 }), Math.sin(a + Math.PI / pontas) * 0.131, 1.03, Math.cos(a + Math.PI / pontas) * 0.131);
      joia.scale.set(1, 1, 0.6);
      joia.lookAt(v3(Math.sin(a + Math.PI / pontas), 1.03, Math.cos(a + Math.PI / pontas)));
    }
    por(cabeca, new THREE.SphereGeometry(0.024, 12, 10), ouro, 0, 1.16, 0);
    const cruz = estrela(0.03, 0.008, ouro);
    cruz.position.set(0, 1.205, 0);
    cabeca.add(cruz);
    // a capa vermelha caindo pelas costas e a gola de arminho com as pintinhas pretas
    // (só a metade de trás: o torno de pouco mais de meia volta, aberto na frente)
    const capaGeo = new THREE.LatheGeometry(
      [[0.17, 0.33], [0.2, 0.36], [0.19, 0.5], [0.172, 0.64], [0.165, 0.74], [0.135, 0.8]].map(([r, y]) => new THREE.Vector2(r, y)),
      28, Math.PI * 0.62, Math.PI * 0.76,
    );
    por(g, capaGeo, toon(P.quebraNozesVermelho, { doubleSide: true, mapa: tramaDeTecido(0.25) }));
    aro(g, 0.135, 0.032, toon(P.quebraNozesArminho), 0.805, 40);
    const pintas = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.004, 0.01, 2, 4), preto, 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      pintas.setMatrixAt(i, _m.compose(_p.set(Math.sin(a) * 0.164, 0.82, Math.cos(a) * 0.164), _q.setFromEuler(_e.set(0, a, 0)), _s.set(1, 1, 1)));
    }
    g.add(pintas);
  }

  g.userData.queixo = queixo;
  animarQuebraNozes(g, 0);
  return g;
}

/** o raio da barretina na altura `y` */
function raioDaBarretina(y: number): number {
  return 0.122 + ((y - 1.02) / (1.2 - 1.02)) * (0.132 - 0.122);
}

/** a ANIMA do quebra-nozes: de tantos em tantos segundos o queixo abre e fecha (o "crec" da noz) */
export function animarQuebraNozes(peca: THREE.Object3D, t: number): void {
  const queixo = peca.userData.queixo as THREE.Object3D | undefined;
  if (!queixo) return;
  const ciclo = 4.2;
  const u = ((t % ciclo) + ciclo) % ciclo;
  // abre devagar, segura um instante e fecha de estalo
  const abre = u < 0.5 ? Math.sin((u / 0.5) * Math.PI / 2) : u < 0.9 ? 1 : u < 1.0 ? 1 - (u - 0.9) / 0.1 : 0;
  queixo.rotation.x = abre * 0.32;
}

// ============================================================ a pirâmide de Natal

/** A PIRÂMIDE DE NATAL: o carrossel de três andares que gira com a hélice, e as seis velas acesas. */
export function piramideDeNatal(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'quintal-presente-piramide';
  const pinho = toon(P.piramidePinho, { mapa: veioDeMadeira(0.35) });
  const nogueira = toon(P.piramideNogueira, { mapa: veioDeMadeira(0.35) });
  const vermelho = toon(P.piramideVermelho), verde = toon(P.piramideVerde), ouro = toon(P.quebraNozesOuro);

  // ------------------------------------------- a base sextavada, com o friso vermelho
  const base = por(g, uvEmMetrosPorTriangulo(torno([[0, 0], [0.4, 0], [0.412, 0.012], [0.412, 0.05], [0.398, 0.062], [0, 0.062]], 6)), nogueira);
  base.rotation.y = Math.PI / 6;
  const friso = por(g, torno([[0.413, 0.024], [0.416, 0.028], [0.416, 0.036], [0.413, 0.04]], 6), vermelho);
  friso.rotation.y = Math.PI / 6;

  // ------------------------------------------- as seis colunas torneadas, inclinadas para dentro, e o anel de cima
  const TOPO = 1.02, RB = 0.34, RT = 0.2;
  const coluna = torno([
    [0.026, 0], [0.03, 0.02], [0.02, 0.05], [0.017, 0.2], [0.024, 0.25], [0.017, 0.3], [0.015, 0.62], [0.022, 0.67],
    [0.015, 0.72], [0.014, 0.9], [0.022, 0.94], [0.024, 0.97], [0, 0.98],
  ], 10);
  for (let i = 0; i < 6; i++) {
    // nos cantos do sextavado (as faces da base ficam de frente)
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const de = v3(Math.sin(a) * RB, 0.06, Math.cos(a) * RB), ate = v3(Math.sin(a) * RT, TOPO, Math.cos(a) * RT);
    const c = new THREE.Mesh(coluna, nogueira);
    c.position.copy(de);
    c.quaternion.setFromUnitVectors(v3(0, 1, 0), ate.clone().sub(de).normalize());
    c.scale.y = de.distanceTo(ate) / 0.98;
    g.add(c);
  }
  const anel = por(g, torno([[RT - 0.03, TOPO - 0.01], [RT + 0.035, TOPO - 0.01], [RT + 0.04, TOPO + 0.006], [RT + 0.035, TOPO + 0.02], [RT - 0.03, TOPO + 0.02]], 6), nogueira);
  anel.rotation.y = Math.PI / 6;
  // a travessa do mancal, de uma coluna à do outro lado
  for (const a of [0, Math.PI / 3, -Math.PI / 3]) {
    const t = por(g, new THREE.BoxGeometry(0.022, 0.018, RT * 2), nogueira, 0, TOPO + 0.005, 0);
    t.rotation.y = a;
  }
  por(g, new THREE.CylinderGeometry(0.03, 0.03, 0.03, 12), ouro, 0, TOPO + 0.01, 0);

  // ------------------------------------------- as velas acesas (a chama num lote: ela treme)
  const chamas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), toon(P.chamaDaVela, { glow: 1 }), 6);
  chamas.name = 'chamas-da-piramide';
  chamas.castShadow = false;
  chamas.userData.semSombra = true;
  const lugaresDasChamas: THREE.Vector3[] = [];
  for (let i = 0; i < 6; i++) {
    // no meio de cada face, entre duas colunas
    const a = (i / 6) * Math.PI * 2;
    const x = Math.sin(a) * 0.3, z = Math.cos(a) * 0.3;
    por(g, torno([[0, 0.062], [0.032, 0.062], [0.036, 0.07], [0.022, 0.075], [0.022, 0.085], [0, 0.085]], 16), ouro, x, 0, z);
    por(g, new THREE.CylinderGeometry(0.018, 0.019, 0.11, 12), toon(P.velaDeCera), x, 0.14, z);
    // o pingo de cera escorrido
    por(g, new THREE.CapsuleGeometry(0.006, 0.02, 3, 6), toon(P.velaDeCera), x + 0.016, 0.172, z).rotation.z = 0.08;
    por(g, new THREE.CylinderGeometry(0.0018, 0.0018, 0.016, 4), toon(P.quebraNozesPreto), x, 0.203, z);
    lugaresDasChamas.push(v3(x, 0.222, z));
    const halo = haloDeLampada(0.2, P.luzDaVela, 0.55);
    halo.position.set(x, 0.225, z);
    g.add(halo);
  }
  g.add(chamas);
  // (fraca: a poça quente em cima do verde da grama sai limão)
  const poca = pocaDeLuz(0.75, P.luzDaVela, 0.1);
  g.add(poca);

  // ------------------------------------------- o CARROSSEL: o eixo, os três andares e a hélice
  const carrossel = new THREE.Group();
  carrossel.name = 'carrossel';
  g.add(carrossel);
  por(carrossel, new THREE.CylinderGeometry(0.014, 0.014, 1.12, 10), pinho, 0, 0.62, 0);
  // a ponta do eixo apoiada no copinho de vidro da base
  por(carrossel, new THREE.ConeGeometry(0.014, 0.02, 10), pinho, 0, 0.055, 0).rotation.x = Math.PI;
  const andares = [
    { y: 0.13, r: 0.25 },
    { y: 0.44, r: 0.19 },
    { y: 0.72, r: 0.13 },
  ];
  andares.forEach(({ y, r }, k) => {
    por(carrossel, uvEmMetrosPorTriangulo(torno([[0, y - 0.012], [r, y - 0.012], [r + 0.008, y - 0.004], [r + 0.008, y + 0.008], [r - 0.004, y + 0.012], [0, y + 0.012]], 40)), pinho);
    aro(carrossel, r + 0.009, 0.006, k === 1 ? verde : vermelho, y, 48);
    // a grade de balaústres em volta (o andar de baixo)
    if (k === 0) {
      const balaustres = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.005, 0.006, 0.045, 6), pinho, 24);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        balaustres.setMatrixAt(i, _m.makeTranslation(Math.sin(a) * (r - 0.006), y + 0.034, Math.cos(a) * (r - 0.006)));
      }
      carrossel.add(balaustres);
      aro(carrossel, r - 0.006, 0.006, pinho, y + 0.058, 48);
    }
    // o colar torneado do eixo em cima e embaixo do andar
    por(carrossel, new THREE.CylinderGeometry(0.026, 0.03, 0.024, 12), nogueira, 0, y + 0.024, 0);
  });
  // os bonequinhos de cada andar, em roda
  const roda = (k: number, n: number, monta: (i: number) => THREE.Object3D, raio: number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const p = monta(i);
      p.position.set(Math.sin(a) * raio, andares[k].y + 0.012, Math.cos(a) * raio);
      p.rotation.y = a;
      carrossel.add(p);
    }
  };
  // embaixo: pinheirinhos, casinhas e bonequinhos de neve
  roda(0, 8, (i) => (i % 2 === 0 ? pinheirinho(0.16 + (i % 4) * 0.01) : i % 4 === 1 ? casinhaDaPiramide() : bonequinhoDeNeve(0.11)), 0.17);
  // no meio: soldadinhos e pinheirinhos
  roda(1, 6, (i) => (i % 2 === 0 ? soldadinho() : pinheirinho(0.13)), 0.12);
  // em cima: presentes coloridos e estrelinhas no palito
  roda(2, 6, (i) => (i % 2 === 0 ? presentinhoMini(0.045, [P.bolaVermelha, P.presenteVerde, P.presenteAzul][i / 2]) : estrelaNoPalito()), 0.08);
  // a hélice: oito pás de pinho torcidas no cubo, e a estrela dourada na ponta
  const helice = new THREE.Group();
  helice.position.y = 1.15;
  carrossel.add(helice);
  por(helice, new THREE.CylinderGeometry(0.035, 0.04, 0.03, 16), nogueira, 0, 0, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pa = new THREE.Group();
    pa.rotation.y = a;
    const lamina = por(pa, quina(0.05, 0.006, 0.17, 0.003), pinho, 0, 0.004, 0.115);
    lamina.rotation.z = 0.55;
    por(pa, new THREE.BoxGeometry(0.052, 0.008, 0.016), vermelho, 0, 0.004, 0.19).rotation.z = 0.55;
    helice.add(pa);
  }
  por(helice, new THREE.CylinderGeometry(0.006, 0.006, 0.09, 6), ouro, 0, 0.06, 0);
  const topo = estrela(0.048, 0.012, toon(P.quebraNozesOuro, { glow: 0.25 }));
  topo.position.y = 0.13;
  helice.add(topo);

  g.userData.carrossel = carrossel;
  g.userData.chamas = { malha: chamas, lugares: lugaresDasChamas };
  animarPiramide(g, 0);
  return g;
}

function casinhaDaPiramide(): THREE.Group {
  const c = casinhaDoGlobo();
  c.scale.setScalar(0.72);
  return c;
}

/** o soldadinho de chumbo de miniatura, de pé no andar do meio */
function soldadinho(): THREE.Group {
  const g = new THREE.Group();
  const preto = toon(P.quebraNozesPreto), vermelho = toon(P.quebraNozesVermelho), branco = toon(P.quebraNozesBranco);
  for (const s of [-1, 1]) por(g, new THREE.CylinderGeometry(0.007, 0.007, 0.04, 6), branco, s * 0.008, 0.02, 0);
  por(g, new THREE.CylinderGeometry(0.016, 0.017, 0.045, 10), vermelho, 0, 0.062, 0);
  por(g, new THREE.SphereGeometry(0.013, 10, 8), toon(P.quebraNozesRosto), 0, 0.096, 0);
  por(g, new THREE.CylinderGeometry(0.012, 0.011, 0.03, 10), preto, 0, 0.122, 0);
  por(g, new THREE.SphereGeometry(0.005, 6, 4), toon(P.quebraNozesOuro), 0, 0.122, 0.012);
  return g;
}

function estrelaNoPalito(): THREE.Group {
  const g = new THREE.Group();
  por(g, new THREE.CylinderGeometry(0.0025, 0.0025, 0.07, 4), toon(P.piramidePinho), 0, 0.035, 0);
  const e = estrela(0.024, 0.006, toon(P.quebraNozesOuro));
  e.position.y = 0.08;
  g.add(e);
  return g;
}

/** a ANIMA da pirâmide: o carrossel gira com a hélice, e as chamas tremem cada uma no seu tempo */
export function animarPiramide(peca: THREE.Object3D, t: number): void {
  const d = peca.userData as { carrossel?: THREE.Object3D; chamas?: { malha: THREE.InstancedMesh; lugares: THREE.Vector3[] } };
  if (d.carrossel) d.carrossel.rotation.y = t * 0.55;
  if (d.chamas) {
    const { malha, lugares } = d.chamas;
    lugares.forEach((p, i) => {
      const tremor = 1 + Math.sin(t * 9 + i * 1.7) * 0.12 + Math.sin(t * 14.3 + i) * 0.06;
      _q.setFromEuler(_e.set(Math.sin(t * 5 + i) * 0.1, 0, Math.sin(t * 6.1 + i * 2) * 0.12));
      malha.setMatrixAt(i, _m.compose(_p.copy(p).setY(p.y + (tremor - 1) * 0.01), _q, _s.set(0.011, 0.024 * tremor, 0.011)));
    });
    malha.instanceMatrix.needsUpdate = true;
  }
}

// ============================================================ a estrela de papel

/** A ESTRELA DE PAPEL pendurada (a de 25 pontas, da tradição morávia): acesa por dentro, girando devagar. */
export function estrelaDePapel(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'quintal-presente-estrela';
  // a correntinha do gancho: elos alternados em lote
  const elos = new THREE.InstancedMesh(new THREE.TorusGeometry(0.011, 0.0028, 5, 12), toon(P.quebraNozesOuro), 12);
  for (let i = 0; i < 12; i++) {
    _q.setFromEuler(_e.set(0, (i % 2) * Math.PI / 2, Math.PI / 2));
    elos.setMatrixAt(i, _m.compose(_p.set(0, -0.012 - i * 0.017, 0), _q, _s.set(1, 1.4, 1)));
  }
  g.add(elos);
  const C = -0.47;
  const estrelaG = new THREE.Group();
  estrelaG.name = 'estrela-de-papel';
  estrelaG.position.y = C;
  g.add(estrelaG);
  // o capuz de latão em cima, onde a corrente prende
  por(g, new THREE.CylinderGeometry(0.018, 0.03, 0.03, 12), toon(P.quebraNozesOuro), 0, C + 0.085, 0);
  por(g, new THREE.TorusGeometry(0.012, 0.003, 5, 12), toon(P.quebraNozesOuro), 0, C + 0.108, 0);
  por(g, new THREE.CylinderGeometry(0.003, 0.003, 0.17, 4), toon(P.quebraNozesOuro), 0, -0.28, 0);

  const papel = toon(P.estrelaDePapel, { glow: 0.55 });
  por(estrelaG, new THREE.SphereGeometry(0.075, 18, 12), papel);
  // as direções: as 6 dos eixos e as 12 das arestas (pontas quadradas) e as 8 dos cantos (triangulares)
  const quadradas: THREE.Vector3[] = [], triangulares: THREE.Vector3[] = [];
  for (const d of [[1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) quadradas.push(v3(d[0], d[1], d[2]));
  for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) {
    for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
      const d = [0, 0, 0];
      d[a] = sa; d[b] = sb;
      quadradas.push(v3(d[0], d[1], d[2]).normalize());
    }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) triangulares.push(v3(x, y, z).normalize());
  const ponta = (lados: number, lista: THREE.Vector3[], comprido: number, largo: number) => {
    const geo = new THREE.ConeGeometry(largo, comprido, lados, 1, true);
    geo.translate(0, comprido / 2 + 0.055, 0);
    const lote = new THREE.InstancedMesh(geo, papel, lista.length);
    // a pontinha vermelha é um cone um fio mais gordo que a ponta, do mesmo bico: fica por fora dela inteira
    const ponteiras = new THREE.InstancedMesh(new THREE.ConeGeometry(largo * 0.36, comprido * 0.3, lados), toon(P.estrelaDePapelPonta, { glow: 0.35 }), lista.length);
    const cima = v3(0, 1, 0);
    lista.forEach((d, i) => {
      _q.setFromUnitVectors(cima, d);
      // gira a ponta em volta dela mesma para as arestas casarem com as vizinhas
      _q.multiply(new THREE.Quaternion().setFromAxisAngle(cima, Math.PI / lados));
      lote.setMatrixAt(i, _m.compose(_p.set(0, 0, 0), _q, _s.set(1, 1, 1)));
      ponteiras.setMatrixAt(i, _m.compose(_p.copy(d).multiplyScalar(0.055 + comprido * 0.87), _q, _s.set(1, 1, 1)));
    });
    estrelaG.add(lote, ponteiras);
  };
  ponta(4, quadradas, 0.2, 0.05);
  ponta(3, triangulares, 0.17, 0.045);
  const halo = haloDeLampada(1.05, P.luzinhaQuente, 0.5);
  halo.position.y = C;
  g.add(halo);
  g.userData.estrela = estrelaG;
  animarEstrela(g, 0);
  return g;
}

/** a ANIMA da estrela: gira devagar e balança um tiquinho na corrente */
export function animarEstrela(peca: THREE.Object3D, t: number): void {
  const e = peca.userData.estrela as THREE.Object3D | undefined;
  if (!e) return;
  e.rotation.set(Math.sin(t * 0.8) * 0.04, t * 0.35, Math.sin(t * 0.6) * 0.05);
}

// ============================================================ as fichas do quintal

/**
 * AS FICHAS (o resto — girassóis, onda, cenas, regável — sai do `map` de `DECORACOES_DO_QUINTAL`). Ficam FORA do
 * `ENFEITES_DE_NATAL_NO_QUINTAL` de propósito: aquela lista vai inteira para o baú no fim do Natal, e estas só
 * chegam lá saindo de um presentinho do parque (`eventos/natal/presentinhosDoParque.ts`). Não estão à venda.
 * O id começa por `quintal-presente-` (o `quintal.mjs` conta os `quintal-natal-` do fim do Natal).
 */
export const DECORACOES_DOS_PRESENTINHOS: Array<Omit<FichaDoQuintal, 'girassois' | 'onda' | 'cenas'>> = [
  {
    id: 'quintal-presente-globo-casinha', nome: 'Globo de neve da casinha', icone: '🔮', categoria: 'moveis', reais: 0, artigo: 'o', raio: 0.36,
    naLoja: false,
    descricao: 'Um globo de neve grande: a casinha de janela acesa, os pinheiros e um bonequinho, com a neve rodando.',
    monta: () => globoDeNeve('casinha'), anima: animarGlobo, fundirComAnima: true,
  },
  {
    id: 'quintal-presente-globo-roda', nome: 'Globo de neve do Villa-Lobos', icone: '🎡', categoria: 'moveis', reais: 0, artigo: 'o', raio: 0.36,
    naLoja: false,
    descricao: 'A roda gigante do parque girando dentro do vidro, com a neve caindo em volta.',
    monta: () => globoDeNeve('roda'), anima: animarGlobo, fundirComAnima: true,
  },
  {
    id: 'quintal-presente-quebra-nozes-soldado', nome: 'Quebra-nozes soldado', icone: '💂', categoria: 'moveis', reais: 0, artigo: 'o', raio: 0.25,
    naLoja: false,
    descricao: 'De barretina e pluma, casaca vermelha e espada de gala. De vez em quando abre a boca.',
    monta: () => quebraNozes('soldado'), anima: animarQuebraNozes, fundirComAnima: true,
  },
  {
    id: 'quintal-presente-quebra-nozes-rei', nome: 'Quebra-nozes rei', icone: '👑', categoria: 'moveis', reais: 0, artigo: 'o', raio: 0.25,
    naLoja: false,
    descricao: 'De coroa, capa de arminho e cetro de estrela. De vez em quando abre a boca.',
    monta: () => quebraNozes('rei'), anima: animarQuebraNozes, fundirComAnima: true,
  },
  {
    id: 'quintal-presente-piramide', nome: 'Pirâmide de Natal', icone: '🕯️', categoria: 'moveis', reais: 0, artigo: 'a', raio: 0.42,
    naLoja: false,
    descricao: 'Três andares de pinheirinhos, casinhas e soldadinhos girando com a hélice, e as velas acesas.',
    monta: piramideDeNatal, anima: animarPiramide, fundirComAnima: true,
  },
  {
    id: 'quintal-presente-estrela', nome: 'Estrela de papel', icone: '⭐', categoria: 'alto', reais: 0, artigo: 'a', raio: 0.28,
    naLoja: false, encaixe: 'pendurado',
    descricao: 'A estrela de muitas pontas, acesa por dentro, para pendurar no beiral ou na viga.',
    monta: estrelaDePapel, anima: animarEstrela, fundirComAnima: true,
  },
];
