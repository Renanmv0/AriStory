import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { novaTextura } from '../texturasDeChao';
import { fundir } from '../fundir';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Bicho } from '../../entities/bichos/Bicho';
import { LOOK_GATITOS_CHIQUE, brincosDePerola, type LookDaValentina, type MedidasDaValentina } from '../looksDaValentina';
import { flat } from '../../core/materials';
import { veludo } from '../roupasDaBoutique';
import { balancarOPompom, gorroDeNoel, medidorDePasso, tiraFofa } from './papaiNoel';

/*
 * O LOOK DE NATAL DA TURMA (`docs/NATAL.md`, §3): o gorro de veludo com a aba
 * de pelúcia (o mesmo molde do Papai Noel e da touquinha da dupla) e o
 * cachecol de tricô listrado, com as duas pontas de franja caindo na frente.
 *
 * Cada bicho tem uma cabeça de um jeito, então o encaixe é uma FICHA por
 * personagem (`ENCAIXES`): onde o gorro pousa (no referencial da cabeça), o que
 * ele esconde (o chapéu de sempre), e onde o cachecol dá a volta (no pai da
 * cabeça, que é o pescoço ou o corpo — ele não gira junto quando a cabeça
 * olha para o lado). O RAIO do cachecol não é chute: ele é medido no corpo,
 * na altura em que o cachecol passa, para abraçar sem furar nem boiar.
 */

type V3 = readonly [number, number, number];

interface EncaixeDeNatal {
  /** o gorro: raio da boca, posição e giro no referencial da cabeça */
  gorro?: { r: number; p: V3; g?: V3 };
  /** o que some com o gorro (o chapéu de sempre): pelo nome, ou pela posição na cabeça */
  esconder?: Array<string | V3>;
  /** o cachecol: o deslocamento (a partir da cabeça) e o giro no pai dela, a grossura e as cores */
  cachecol?: { p: V3; g?: V3; tubo: number; cores?: number; ponta?: number; folga?: number; ate?: number };
  /** O DETALHE A MAIS (§3.1): a capinha de Papai Noel em quem anda em pé (pendurada no lugar do cachecol) */
  capinha?: Capinha;
  /** o pisca-pisca enrolado em quem anda de quatro (no corpo) */
  pisca?: Pisca;
  /** o guizo pendurado no nó do cachecol: o raio */
  guizo?: number;
}

interface Capinha {
  /** até onde ela desce, a partir do cachecol */
  altura: number;
  /** o raio do que conta (o que estiver mais longe do eixo do pescoço não é corpo: pompom, bandeja, rabo) */
  ate: number;
  /** a cor do veludo; sem ela, a do contraste com o cachecol (cachecol com vinho, capinha verde) */
  verde?: boolean;
  /** meia abertura da frente (rad), por onde as pontas do cachecol caem */
  abertura?: number;
  /** quanto ela fica longe do corpo, na gola (m) */
  folga?: number;
  /** o que o bicho carrega e não é corpo (o nome da propriedade dele: a raquete do Jean-Luc) */
  semContar?: string[];
}

interface Pisca {
  /** o eixo da volta: `z` deitado ao longo do corpo (quem anda de quatro), `y` em pé (o casco da Josefina) */
  eixo: 'y' | 'z';
  /** onde o eixo passa, no corpo: (x, y) para o eixo `z`, (x, z) para o eixo `y` */
  centro: readonly [number, number];
  /** de onde a onde, ao longo do eixo */
  de: number;
  ate: number;
  /** quantas voltas ele dá */
  voltas: number;
  /** o raio do que conta (as patas e o rabo ficam de fora) */
  raio: number;
  /** o tamanho da lâmpada (comprimento) e o espaço entre duas */
  lampada: number;
  passo: number;
  /**
   * `helice` dá a volta inteira (o casco da Josefina, a bandeja do Walter);
   * `jogado` vai de um lado ao outro por cima do lombo, sem passar por baixo
   * da barriga, onde as patas andam (o padrão de quem anda de quatro, eixo `z`)
   */
  jeito?: 'helice' | 'jogado';
  /** a cabeça conta como corpo (a Josefina: o fio passa por cima dela, e não pelo meio) */
  comCabeca?: boolean;
  /** enrolado numa peça do bicho, e não no corpo: o nome da propriedade (a bandeja do Walter) */
  na?: string;
}

const GIRO_DO_GORRO: V3 = [-0.22, 0.4, -0.16];

/*
 * Quem ganha o quê (o pedido do Renan: "os que só têm chapeuzinho, algum outro
 * detalhe ou roupa natalina"): a CAPINHA de Papai Noel em quem anda em pé, o
 * PISCA-PISCA enrolado em quem anda de quatro (a Josefina vira uma arvorezinha,
 * com o vasinho de estrela) e o GUIZO no Pelusa. O Noel tem o Papai Noel
 * inteiro, e a Valentina, os brincos.
 */

const ENCAIXES: Record<string, EncaixeDeNatal> = {
  noel: {
    gorro: { r: 0.045, p: [0, 0.04, -0.008], g: [-0.28, 0.35, -0.12] },
    esconder: [[0, 0.048, 0.002], [0, 0.042, 0.055]],
    cachecol: { ate: 0.06, p: [0, -0.125, -0.012], g: [0.28, 0, 0], tubo: 0.017, cores: 0, ponta: 0.12 },
  },
  estella: {
    gorro: { r: 0.13, p: [0, 0.17, -0.03], g: [-0.3, 0.4, -0.18] },
    cachecol: { ate: 0.2, p: [0, -0.16, -0.02], tubo: 0.034, cores: 1, ponta: 0.22 },
    pisca: { eixo: 'z', centro: [0, 0.62], de: -0.42, ate: 0.22, voltas: 2.5, raio: 0.42, lampada: 0.05, passo: 0.085 },
  },
  mano: {
    gorro: { r: 0.11, p: [0, 0.1, -0.01] },
    esconder: ['chapeu-do-mano'],
    cachecol: { ate: 0.11, p: [0, -0.13, 0], tubo: 0.03, cores: 2, ponta: 0.2 },
    capinha: { altura: 0.2, ate: 0.32 },
  },
  cookie: {
    gorro: { r: 0.25, p: [0, 0.34, -0.06], g: [-0.3, 0.3, -0.14] },
    esconder: [[0, 0.4, 0.09]],
    cachecol: { ate: 0.3, p: [0, -0.36, -0.3], g: [-0.35, 0, 0], tubo: 0.07, cores: 0, ponta: 0.42 },
    pisca: { eixo: 'z', centro: [0, 1.1], de: -0.62, ate: 0.55, voltas: 3, raio: 0.75, lampada: 0.08, passo: 0.14 },
  },
  'jean-luc': {
    gorro: { r: 0.095, p: [0, 0.075, -0.012] },
    esconder: ['boina-do-jean-luc'],
    cachecol: { ate: 0.1, p: [0, -0.115, -0.01], tubo: 0.026, cores: 1, ponta: 0.16 },
    capinha: { altura: 0.11, ate: 0.24, semContar: ['raqueteNaMao'] },
  },
  girafa: {
    gorro: { r: 0.105, p: [0, 0.1, 0.0], g: [-0.3, 0.35, -0.14] },
    esconder: [[0, 0.135, 0.012], [0, 0.096, 0.012], [0, 0.09, 0.05], [0, 0.14, 0.118]],
    cachecol: { ate: 0.07, p: [0, -0.2, -0.08], tubo: 0.03, cores: 2, ponta: 0.22 },
    pisca: { eixo: 'z', centro: [0, 1.35], de: -0.5, ate: 0.42, voltas: 2.5, raio: 0.38, lampada: 0.055, passo: 0.1 },
  },
  capy: {
    gorro: { r: 0.1, p: [0, 0.1, -0.03] },
    cachecol: { ate: 0.13, p: [0, -0.04, -0.15], g: [0.9, 0, 0], tubo: 0.03, cores: 0, ponta: 0.16 },
    pisca: { eixo: 'z', centro: [0, 0.27], de: -0.2, ate: 0.18, voltas: 2, raio: 0.22, lampada: 0.035, passo: 0.06 },
  },
  josefina: {
    // o gorro toma o lugar do laço (o vasinho fica no casco, e continua)
    gorro: { r: 0.075, p: [0, 0.07, -0.005], g: [-0.2, 0.4, -0.2] },
    esconder: [[0, 0.086, 0.015]],
    cachecol: { ate: 0.07, p: [0, -0.03, -0.11], g: [1.0, 0, 0], tubo: 0.024, cores: 2, ponta: 0.12 },
    pisca: { eixo: 'y', centro: [0, -0.02], de: 0.2, ate: 0.44, voltas: 2.5, raio: 0.42, lampada: 0.04, passo: 0.07, comCabeca: true },
  },
  'garcom-canino': {
    gorro: { r: 0.085, p: [0, 0.075, -0.015] },
    cachecol: { ate: 0.12, p: [0, -0.07, -0.11], g: [0.75, 0, 0], tubo: 0.028, cores: 1, ponta: 0.15 },
    // o garçom enfeitou a bandeja: o pisca dá a volta na borda de inox
    pisca: { eixo: 'y', centro: [0, -0.03], de: 0.442, ate: 0.443, voltas: 1, raio: 0.2, lampada: 0.032, passo: 0.05, jeito: 'helice', na: 'bandeja' },
  },
  gatito: {
    gorro: { r: 0.11, p: [0, 0.14, -0.01] },
    cachecol: { ate: 0.14, p: [0, -0.15, -0.05], g: [0.3, 0, 0], tubo: 0.032, cores: 0, ponta: 0.17 },
    // ele anda de quatro (gato de pelúcia): o pisca jogado no lombo, e o guizo de gato no cachecol
    pisca: { eixo: 'z', centro: [0, 0.07], de: -0.06, ate: 0.24, voltas: 2, raio: 0.2, lampada: 0.035, passo: 0.06 },
    guizo: 0.032,
  },
  'tia-liz': {
    gorro: { r: 0.2, p: [0, 0.27, -0.03], g: [-0.25, 0.4, -0.12] },
    cachecol: { ate: 0.25, p: [0, -0.3, 0], tubo: 0.045, cores: 2, ponta: 0.28 },
    capinha: { altura: 0.3, ate: 0.45 },
  },
  luna: {
    gorro: { r: 0.07, p: [0, 0.125, 0.03], g: [-0.05, 0.4, -0.2] },
    cachecol: { ate: 0.1, p: [0, -0.13, 0], tubo: 0.03, cores: 1, ponta: 0.16 },
    capinha: { altura: 0.17, ate: 0.24 },
  },
  sol: {
    gorro: { r: 0.07, p: [0, 0.125, 0.03], g: [-0.05, -0.4, 0.2] },
    cachecol: { ate: 0.1, p: [0, -0.13, 0], tubo: 0.03, cores: 2, ponta: 0.16 },
    capinha: { altura: 0.17, ate: 0.24 },
  },
  estrella: {
    gorro: { r: 0.09, p: [0, 0.12, 0.0] },
    cachecol: { ate: 0.1, p: [0, -0.13, 0], tubo: 0.03, cores: 0, ponta: 0.16 },
    capinha: { altura: 0.17, ate: 0.24 },
  },
  flynn: {
    gorro: { r: 0.11, p: [0, 0.16, -0.02] },
    cachecol: { ate: 0.12, p: [0, -0.15, -0.01], tubo: 0.03, cores: 0, ponta: 0.18 },
    capinha: { altura: 0.2, ate: 0.3 },
  },
  rocco: {
    gorro: { r: 0.11, p: [0, 0.15, -0.02], g: [-0.22, -0.4, 0.16] },
    cachecol: { ate: 0.12, p: [0, -0.15, -0.01], tubo: 0.03, cores: 1, ponta: 0.18 },
    capinha: { altura: 0.2, ate: 0.3 },
  },
  pietro: {
    gorro: { r: 0.085, p: [0, 0.08, 0.0] },
    esconder: ['quepe-do-motorista'],
    cachecol: { ate: 0.07, p: [0, -0.11, -0.02], tubo: 0.024, cores: 2, ponta: 0.15 },
    capinha: { altura: 0.16, ate: 0.24 },
  },
  pelusa: {
    gorro: { r: 0.07, p: [0, 0.1, -0.005] },
    cachecol: { ate: 0.08, p: [0, -0.075, -0.075], g: [0.7, 0, 0], tubo: 0.022, cores: 1, ponta: 0.11 },
    guizo: 0.03,
  },
};

// ---------------------------------------------------------------- o tricô

/** as três combinações do tricô: vinho e creme, pinho e creme, vinho e pinho */
const CORES_DO_TRICO: ReadonlyArray<readonly [number, number]> = [
  [P.cachecolVinho, P.cachecolCreme], [P.cachecolPinho, P.cachecolCreme], [P.cachecolVinho, P.cachecolPinho],
];
const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/**
 * O TRICÔ LISTRADO: a faixa larga, a fina, e os pontos em V do tricô por cima
 * (claro no meio, escuro na junta). O `u` corre pelo comprimento do cachecol.
 */
function texturaDeTrico(cores: number): THREE.CanvasTexture {
  const [a, b] = CORES_DO_TRICO[cores % CORES_DO_TRICO.length];
  return novaTextura(`trico-natal-${cores}`, 1, (ctx, s) => {
    const faixas: Array<[number, number]> = [[0, a], [0.5, b], [0.62, a], [0.74, b], [0.86, a]].map(([k, c]) => [k * s, c]);
    faixas.forEach(([x, c], i) => {
      ctx.fillStyle = css(c);
      ctx.fillRect(x, 0, (faixas[i + 1]?.[0] ?? s) - x, s);
    });
    // os pontos: colunas de V (oito por volta), cada um claro em cima e escuro na junta
    const col = s / 16, lin = s / 8;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) {
      const x = i * col, y = j * lin;
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + 2); ctx.lineTo(x + col / 2, y + lin - 2); ctx.lineTo(x + col - 1, y + 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 3); ctx.lineTo(x + col / 2, y + lin - 6); ctx.lineTo(x + col - 4, y + 3);
      ctx.stroke();
    }
  });
}

/** o material do tricô (branco: a textura manda na cor) */
const trico = (cores: number): THREE.MeshToonMaterial => toon(0xffffff, { mapa: texturaDeTrico(cores) });

/** o `u` do tubo em metros: uma volta da listra a cada `passo` do comprimento */
function uvEmMetros(geo: THREE.BufferGeometry, comprimento: number, passo: number): void {
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * comprimento / passo);
}

/**
 * O CACHECOL: a volta em torno do pescoço (deitada no plano XZ, elíptica) e as
 * duas pontas caindo na frente, um pouco para a direita, com a franja. As
 * pontas ficam num grupo próprio (`pontas-do-cachecol`), para a cena deixá-las
 * sempre penduradas para baixo do mundo.
 */
export function cachecol(rx: number, rz: number, tubo: number, cores = 0, ponta = 0.16): THREE.Group {
  const g = new THREE.Group();
  g.name = 'cachecol';
  const mat = trico(cores);
  const pontos: THREE.Vector3[] = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    // a volta desce um tico na frente, onde o nó pesa
    pontos.push(new THREE.Vector3(Math.cos(a) * rx, -tubo * 0.35 * Math.max(0, Math.sin(a)) ** 2, Math.sin(a) * rz));
  }
  const curva = new THREE.CatmullRomCurve3(pontos, true);
  const geo = new THREE.TubeGeometry(curva, 72, tubo, 12, true);
  // achatada contra o corpo: tricô é pano, não mangueira
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) * 0.8);
  geo.computeVertexNormals();
  uvEmMetros(geo, curva.getLength(), tubo * 5);
  g.add(new THREE.Mesh(geo, mat));
  // o nó, onde as pontas saem
  const a0 = 1.25;
  const no = new THREE.Mesh(new THREE.SphereGeometry(tubo * 1.25, 14, 10), mat);
  no.position.set(Math.cos(a0) * rx, -tubo * 0.2, Math.sin(a0) * rz + tubo * 0.35);
  no.scale.set(1.1, 0.9, 0.8);
  g.add(no);
  const pontas = new THREE.Group();
  pontas.name = 'pontas-do-cachecol';
  pontas.position.copy(no.position);
  g.add(pontas);
  const largura = tubo * 2.1, grossura = tubo * 0.55;
  [[-0.35, 0.0, ponta], [0.4, tubo * 0.5, ponta * 0.82]].forEach(([dx, dz, L], i) => {
    const fita = new THREE.Group();
    // com nome: ela balança sozinha (a `fundir` junta a fita e a franja dela, e não a fita à volta)
    fita.name = `ponta-do-cachecol-${i}`;
    fita.position.set(dx * tubo, 0, dz);
    fita.rotation.set(0.12 + i * 0.1, 0, (i ? -1 : 1) * 0.12);
    const geoF = new THREE.BoxGeometry(largura, L, grossura, 1, 6, 1);
    // a ponta ondula um pouco (pano caindo) e arredonda as quinas
    const pf = geoF.getAttribute('position');
    for (let k = 0; k < pf.count; k++) {
      const y = pf.getY(k);
      pf.setZ(k, pf.getZ(k) + Math.sin((y / L + 0.5) * Math.PI * 1.3) * grossura * 0.6);
    }
    geoF.translate(0, -L / 2, 0);
    geoF.computeVertexNormals();
    uvEmMetros(geoF, 1, 1);
    const fitaM = new THREE.Mesh(geoF, mat);
    fita.add(fitaM);
    // a franja: fios de lã soltos na ponta
    const fios = 5;
    for (let f = 0; f < fios; f++) {
      const fio = new THREE.Mesh(new THREE.CylinderGeometry(grossura * 0.28, grossura * 0.18, tubo * 1.1, 5), mat);
      fio.position.set((f / (fios - 1) - 0.5) * largura * 0.85, -L - tubo * 0.5, 0);
      fio.rotation.z = (f - 2) * 0.08;
      fita.add(fio);
    }
    pontas.add(fita);
  });
  // uma malha por pedaço que se mexe: a volta com o nó, e cada ponta com a franja (eram 14)
  return fundir(g);
}

// ---------------------------------------------------------------- o detalhe a mais (§3.1)

/** o que é do look de Natal (não conta como corpo quando se mede o bicho) */
const DO_NATAL = new Set(['cachecol', 'roupa-de-natal', 'capinha-de-natal', 'pisca-de-natal', 'guizo-de-natal', 'gorro-de-noel']);

/**
 * O CORPO MEDIDO EM VOLTA DE UM EIXO: em cada altura (`linhas`, de `h0` a `h1`)
 * e em cada fatia de ângulo (`setores`), o raio do ponto do corpo mais longe do
 * eixo, nos vértices e no meio das arestas. Fora fica a cabeça (ela vira), o que
 * já é do Natal e o que passa de `ate` (pompom, bandeja, pata, rabo). Fatia sem
 * ponto pega a das vizinhas, e cada fatia vale pelo menos a maior das três em
 * volta dela — é o que abraça sem furar entre um vértice e outro.
 */
function medirEmVolta(
  b: Bicho, ref: THREE.Object3D, fora: THREE.Object3D[], eixo: 'y' | 'z', centro: readonly [number, number],
  h0: number, h1: number, linhas: number, setores: number, ate: number,
): (h: number, a: number) => number {
  b.group.updateWorldMatrix(true, true);
  const inversa = ref.matrixWorld.clone().invert();
  const pulados = new Set<THREE.Object3D>();
  for (const f of fora) f.traverse((o) => pulados.add(o));
  const R: number[][] = Array.from({ length: linhas }, () => new Array(setores).fill(0));
  // uma volta só (de e até no mesmo lugar): uma faixa fininha
  if (Math.abs(h1 - h0) < 1e-3) h1 = h0 + 1e-3;
  const passo = (h1 - h0) / (linhas - 1);
  const faixa = Math.max(Math.abs(passo) * 0.75, 0.02);
  const v = new THREE.Vector3(), w = new THREE.Vector3(), M = new THREE.Matrix4();
  const anotar = (p: THREE.Vector3): void => {
    const h = eixo === 'y' ? p.y : p.z;
    const du = p.x - centro[0], dv = (eixo === 'y' ? p.z : p.y) - centro[1];
    const r = Math.hypot(du, dv);
    if (r > ate) return;
    const a = (Math.atan2(dv, du) + Math.PI * 2) % (Math.PI * 2);
    const s = Math.min(setores - 1, Math.floor((a / (Math.PI * 2)) * setores));
    const k0 = Math.ceil((h - faixa - h0) / passo), k1 = Math.floor((h + faixa - h0) / passo);
    for (let k = Math.max(0, Math.min(k0, k1)); k <= Math.min(linhas - 1, Math.max(k0, k1)); k++) {
      if (Math.abs(h - (h0 + k * passo)) <= faixa) R[k][s] = Math.max(R[k][s], r);
    }
  };
  b.group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (o as THREE.InstancedMesh).isInstancedMesh || pulados.has(o)) return;
    for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible || DO_NATAL.has(q.name)) return;
    const pos = m.geometry.getAttribute('position');
    M.multiplyMatrices(inversa, m.matrixWorld);
    for (let i = 0; i < pos.count; i++) anotar(v.fromBufferAttribute(pos, i).applyMatrix4(M));
    const ind = m.geometry.getIndex();
    if (!ind) return;
    for (let i = 0; i < ind.count; i += 3) for (let e = 0; e < 3; e++) {
      v.fromBufferAttribute(pos, ind.getX(i + e));
      w.fromBufferAttribute(pos, ind.getX(i + (e + 1) % 3));
      anotar(v.add(w).multiplyScalar(0.5).applyMatrix4(M));
    }
  });
  // as fatias vazias: a das vizinhas; a linha vazia: a da vizinha
  for (const linha of R) {
    if (!linha.some((r) => r > 0)) continue;
    const cheia = linha.slice();
    for (let s = 0; s < setores; s++) {
      if (cheia[s] > 0) continue;
      let e = 1, d = 1;
      while (cheia[(s - e + setores) % setores] === 0) e++;
      while (cheia[(s + d) % setores] === 0) d++;
      const re = cheia[(s - e + setores) % setores], rd = cheia[(s + d) % setores];
      linha[s] = re + (rd - re) * (e / (e + d));
    }
    const lida = linha.slice();
    for (let s = 0; s < setores; s++) {
      linha[s] = Math.max(lida[(s + setores - 1) % setores], lida[s], lida[(s + 1) % setores]);
    }
  }
  for (let k = 0; k < linhas; k++) {
    if (R[k].some((r) => r > 0)) continue;
    let viz = -1;
    for (let d = 1; d < linhas && viz < 0; d++) {
      if (k - d >= 0 && R[k - d].some((r) => r > 0)) viz = k - d;
      else if (k + d < linhas && R[k + d].some((r) => r > 0)) viz = k + d;
    }
    R[k] = viz >= 0 ? R[viz].slice() : new Array(setores).fill(ate * 0.5);
  }
  return (h, a) => {
    const fk = THREE.MathUtils.clamp((h - h0) / passo, 0, linhas - 1);
    const fs = ((((a / (Math.PI * 2)) * setores - 0.5) % setores) + setores) % setores;
    const k = Math.min(linhas - 2, Math.floor(fk)), s = Math.floor(fs);
    const tk = fk - k, ts = fs - s, s2 = (s + 1) % setores;
    const em = (kk: number): number => R[kk][s] + (R[kk][s2] - R[kk][s]) * ts;
    return em(k) + (em(k + 1) - em(k)) * tk;
  };
}

/** o azevinho: duas folhas de ponta, de pé no `y` local, e três frutinhas */
function azevinho(t: number): THREE.Group {
  const g = new THREE.Group();
  const folha = new THREE.Shape();
  // a folha recortada: cinco bicos de cada lado
  const L = t * 2.4, Wd = t * 0.75;
  folha.moveTo(0, 0);
  for (let i = 1; i <= 5; i++) folha.lineTo(Wd * (i % 2 ? 1 : 0.62) * Math.sin((i / 6) * Math.PI), (i / 6) * L);
  folha.lineTo(0, L);
  for (let i = 5; i >= 1; i--) folha.lineTo(-Wd * (i % 2 ? 1 : 0.62) * Math.sin((i / 6) * Math.PI), (i / 6) * L);
  folha.closePath();
  const geo = new THREE.ExtrudeGeometry(folha, { depth: t * 0.08, bevelEnabled: true, bevelThickness: t * 0.05, bevelSize: t * 0.05, bevelSegments: 1 });
  const verde = toon(P.azevinho);
  [-0.75, 0.75].forEach((giro) => {
    const f = new THREE.Mesh(geo, verde);
    f.rotation.set(0.25, 0, giro);
    g.add(f);
  });
  const fruta = toon(P.bolaVermelha);
  [[0, t * 0.35], [-t * 0.42, t * 0.05], [t * 0.4, t * 0.02]].forEach(([x, y]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(t * 0.42, 12, 9), fruta);
    b.position.set(x, y, t * 0.3);
    g.add(b);
  });
  return g;
}

/**
 * A CAPINHA DE PAPAI NOEL: o veludo saindo de baixo do cachecol e descendo
 * pelos ombros, aberto na frente (por ali caem as pontas do cachecol e se vê a
 * roupa de sempre), com a barra de pelúcia contornando tudo e um raminho de
 * azevinho no peito. A forma é o corpo MEDIDO (`medirEmVolta`), linha a linha,
 * e cada linha nunca é mais estreita que a de cima: ela cai, abrindo, por cima
 * dos ombros e dos braços, e as pregas aparecem na barra.
 */
function capinhaDeNatal(b: Bicho, anel: THREE.Object3D, cabeca: THREE.Object3D, c: Capinha, tubo: number, cores: number): THREE.Group {
  const g = new THREE.Group();
  g.name = 'capinha-de-natal';
  const topo = -tubo * 0.35, fundo = -c.altura;
  const carregados = (c.semContar ?? []).map((k) => (b as unknown as Record<string, THREE.Object3D | undefined>)[k]).filter((o): o is THREE.Object3D => !!o);
  const raio = medirEmVolta(b, anel, [cabeca, ...carregados], 'y', [0, 0], topo, fundo, 12, 36, c.ate);
  const abertura = c.abertura ?? 0.42;
  const a0 = Math.PI / 2 + abertura, vao = Math.PI * 2 - abertura * 2;
  const L = 14, N = 56;
  const folga = c.folga ?? tubo * 0.3;
  const grade: THREE.Vector3[][] = [];
  const anterior = new Array(N + 1).fill(0);
  for (let i = 0; i <= L; i++) {
    const t = i / L, h = topo + (fundo - topo) * t;
    const linha: THREE.Vector3[] = [];
    for (let j = 0; j <= N; j++) {
      const a = a0 + vao * (j / N);
      // nunca mais estreita que a de cima, abrindo um tico e franzindo em pregas embaixo
      const r = Math.max(raio(h, a) + folga, anterior[j]) + c.altura * (0.05 * t + 0.05 * t * t * (0.5 + 0.5 * Math.cos(a * 9)));
      anterior[j] = r;
      linha.push(new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r));
    }
    grade.push(linha);
  }
  // as pregas ficam contínuas ao descer: a linha seguinte recebe o raio sem as pregas
  const pos: number[] = [], uv: number[] = [], ind: number[] = [];
  grade.forEach((linha, i) => {
    let arco = 0;
    linha.forEach((p, j) => {
      if (j) arco += p.distanceTo(linha[j - 1]);
      pos.push(p.x, p.y, p.z);
      uv.push(arco, -p.y);
    });
    if (!i) return;
    for (let j = 0; j < N; j++) {
      const a = (i - 1) * (N + 1) + j, d = i * (N + 1) + j;
      ind.push(a, a + 1, d, a + 1, d + 1, d);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(ind);
  geo.computeVertexNormals();
  const verde = c.verde ?? cores === 0;
  g.add(new THREE.Mesh(geo, toon(verde ? P.capinhaVerde : P.papaiNoelVeludo, { mapa: veludo(), doubleSide: true })));
  // a barra de pelúcia: desce pela beira da esquerda, dá a volta embaixo e sobe pela da direita
  const barra = tubo * 0.42;
  const fora = (p: THREE.Vector3, k = 1): THREE.Vector3 => {
    const r = Math.hypot(p.x, p.z);
    return new THREE.Vector3(p.x * (r + barra * 0.45 * k) / r, p.y, p.z * (r + barra * 0.45 * k) / r);
  };
  const contorno: THREE.Vector3[] = [];
  for (let i = 0; i < L; i += 2) contorno.push(fora(grade[i][0], 0.6));
  for (let j = 0; j <= N; j += 2) contorno.push(fora(grade[L][j]).setY(fundo - barra * 0.25));
  for (let i = L - 2; i >= 0; i -= 2) contorno.push(fora(grade[i][N], 0.6));
  g.add(tiraFofa(contorno, barra));
  // o azevinho no peito, do lado esquerdo da abertura (o lado das pontas é o outro)
  const ponto = grade[Math.round(L * 0.3)][N - 2];
  const ramo = azevinho(barra * 1.05);
  ramo.position.copy(fora(ponto, 2.2));
  ramo.lookAt(ramo.position.clone().multiplyScalar(2));
  ramo.rotateZ(0.5);
  g.add(ramo);
  // veludo, pelúcia, folha e frutinha: quatro malhas
  return fundir(g);
}

/** as quatro luzinhas, na ordem do fio */
const CORES_DO_PISCA = [P.luzinhaVermelha, P.luzinhaAmarela, P.luzinhaVerde, P.luzinhaAzul];

/**
 * O PISCA-PISCA ENROLADO NO CORPO: o fio verde dando `voltas` em hélice em volta
 * do eixo (o raio é o corpo MEDIDO, mais um tico), o soquete de cada lâmpada
 * fundido no fio, e as lâmpadas num lote só, de cor própria (luz não tem
 * sombra: material plano), piscando em duas turmas que se revezam.
 */
function piscaPisca(b: Bicho, corpo: THREE.Object3D, cabeca: THREE.Object3D, c: Pisca): THREE.Group {
  const g = new THREE.Group();
  g.name = 'pisca-de-natal';
  const raio = medirEmVolta(b, corpo, c.comCabeca ? [] : [cabeca], c.eixo, c.centro, c.de, c.ate, 14, 32, c.raio);
  const jogado = (c.jeito ?? (c.eixo === 'z' ? 'jogado' : 'helice')) === 'jogado';
  const fio = c.lampada * 0.09;
  // o ponto da hélice: altura `h`, ângulo `a`, no raio do corpo mais a grossura do fio
  const ponto = (h: number, a: number, mais = 0): THREE.Vector3 => {
    const r = raio(h, a) + fio * 1.6 + mais;
    const u = c.centro[0] + Math.cos(a) * r, v = c.centro[1] + Math.sin(a) * r;
    return c.eixo === 'y' ? new THREE.Vector3(u, h, v) : new THREE.Vector3(u, v, h);
  };
  const amostras = Math.ceil(c.voltas * 48);
  const pontos: THREE.Vector3[] = [];
  const fechado = !jogado && Math.abs(c.ate - c.de) < 0.01 && c.voltas === 1;
  for (let i = 0; i < (fechado ? amostras : amostras + 1); i++) {
    const t = i / amostras;
    // jogado: o ângulo vai e vem 100° para cada lado do alto do lombo (desce um tico além do meio da barriga)
    const a = jogado ? Math.PI * 0.5 + 1.75 * Math.sin(c.voltas * Math.PI * 2 * t) : Math.PI * 0.5 + c.voltas * Math.PI * 2 * t;
    pontos.push(ponto(c.de + (c.ate - c.de) * t, a));
  }
  const curva = new THREE.CatmullRomCurve3(pontos, fechado);
  const comprimento = curva.getLength();
  const partes: THREE.BufferGeometry[] = [new THREE.TubeGeometry(curva, amostras * 2, fio, 5, fechado)];
  const n = Math.max(4, Math.floor(comprimento / c.passo));
  const lampadas = new THREE.InstancedMesh(
    new THREE.SphereGeometry(c.lampada * 0.26, 10, 8).scale(1, 1.75, 1).translate(0, c.lampada * 0.52, 0),
    flat(0xffffff), n,
  );
  lampadas.name = 'luzinhas';
  const centro = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  const cima = new THREE.Vector3(0, 1, 0), fora = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const p = curva.getPointAt(t);
    // para fora: do eixo até o ponto, sem a parte ao longo do eixo
    centro.copy(p);
    if (c.eixo === 'y') centro.set(c.centro[0], p.y, c.centro[1]); else centro.set(c.centro[0], c.centro[1], p.z);
    fora.subVectors(p, centro).normalize();
    // a lâmpada não sai reta: cada uma tomba um pouco para um lado, como no fio de verdade
    const tangente = curva.getTangentAt(t);
    fora.addScaledVector(tangente, (i % 2 ? 0.35 : -0.35)).normalize();
    q.setFromUnitVectors(cima, fora);
    const soquete = new THREE.CylinderGeometry(c.lampada * 0.14, c.lampada * 0.17, c.lampada * 0.3, 7);
    soquete.translate(0, c.lampada * 0.12, 0);
    soquete.applyMatrix4(m.compose(p, q, new THREE.Vector3(1, 1, 1)));
    partes.push(soquete);
    m.compose(p, q, new THREE.Vector3(1, 1, 1));
    lampadas.setMatrixAt(i, m);
    lampadas.setColorAt(i, new THREE.Color(CORES_DO_PISCA[i % CORES_DO_PISCA.length]));
  }
  const fioM = new THREE.Mesh(mergeGeometries(partes.map((p) => p.index ? p.toNonIndexed() : p)), toon(P.fioDoPisca));
  fioM.name = 'fio-do-pisca';
  g.add(fioM, lampadas);
  // piscar: duas turmas que se revezam devagar, e uma lâmpada ou outra tremelica
  const base = Array.from({ length: n }, (_, i) => new THREE.Color(CORES_DO_PISCA[i % CORES_DO_PISCA.length]));
  const cor = new THREE.Color();
  let antes = -1;
  fioM.onBeforeRender = () => {
    const t = performance.now() / 1000;
    const quadro = Math.floor(t * 8);
    if (quadro === antes) return;
    antes = quadro;
    const fase = Math.floor(t / 0.7) % 2;
    for (let i = 0; i < n; i++) {
      const acesa = (Math.floor(i / 2) % 2) === fase;
      lampadas.setColorAt(i, cor.copy(base[i]).multiplyScalar(acesa ? 1 : 0.42));
    }
    lampadas.instanceColor!.needsUpdate = true;
  };
  return g;
}

/**
 * O GUIZO: a bola dourada com a boca recortada embaixo (a fenda escura) e a
 * argolinha, pendurado no nó do cachecol; ele balança um pouquinho sozinho.
 */
function guizo(r: number): THREE.Group {
  const g = new THREE.Group();
  g.name = 'guizo-de-natal';
  const ouro = toon(P.guizoDourado);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), ouro);
  bola.position.y = -r * 1.25;
  g.add(bola);
  const cinta = new THREE.Mesh(new THREE.TorusGeometry(r * 0.99, r * 0.09, 6, 24), ouro);
  cinta.rotation.x = Math.PI / 2;
  cinta.position.y = -r * 1.25;
  g.add(cinta);
  const argola = new THREE.Mesh(new THREE.TorusGeometry(r * 0.32, r * 0.1, 6, 14), ouro);
  argola.position.y = -r * 0.05;
  g.add(argola);
  // a boca do guizo: a fenda e os dois furinhos
  const escuro = toon(P.fioDoPisca);
  const fenda = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.12, r * 0.95, 3, 8), escuro);
  fenda.rotation.z = Math.PI / 2;
  fenda.position.set(0, -r * 1.25 - r * 0.62, r * 0.78);
  fenda.rotation.x = -0.65;
  g.add(fenda);
  return fundir(g);
}

/** o primeiro grupo de baixo do bicho: o corpo que respira e anda (o pisca vai nele) */
function corpoDo(b: Bicho): THREE.Object3D {
  return b.group.children.find((o) => !(o as THREE.Mesh).isMesh) ?? b.group;
}

// ---------------------------------------------------------------- vestir

const v3 = (a: V3): THREE.Vector3 => new THREE.Vector3(a[0], a[1], a[2]);

/** o raio do corpo em volta do cachecol, medido nos vértices perto do plano dele (fora da cabeça) */
function medirPescoco(b: Bicho, anel: THREE.Object3D, cabeca: THREE.Object3D, tubo: number, ate: number): { rx: number; rz: number } {
  b.group.updateWorldMatrix(true, true);
  const inversa = anel.matrixWorld.clone().invert();
  const dentroDaCabeca = new Set<THREE.Object3D>();
  cabeca.traverse((o) => dentroDaCabeca.add(o));
  let rx = 0, rz = 0;
  const v = new THREE.Vector3(), M = new THREE.Matrix4();
  b.group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.visible || dentroDaCabeca.has(o) || o.name === 'cachecol') return;
    let p: THREE.Object3D | null = o;
    while (p) { if (p.name === 'cachecol' || p.name === 'roupa-de-natal') return; p = p.parent; }
    const pos = m.geometry.getAttribute('position');
    M.multiplyMatrices(inversa, m.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(M);
      if (Math.abs(v.y) > tubo * 0.9) continue;
      if (Math.hypot(v.x, v.z) > ate) continue;
      rx = Math.max(rx, Math.abs(v.x));
      rz = Math.max(rz, Math.abs(v.z));
    }
  });
  return { rx, rz };
}

/** o que o gorro esconde: pelo nome, ou o filho da cabeça naquela posição */
function aEsconder(cabeca: THREE.Object3D, quem: string | V3): THREE.Object3D | null {
  if (typeof quem === 'string') return cabeca.getObjectByName(quem) ?? null;
  return cabeca.children.find((o) => Math.abs(o.position.x - quem[0]) < 1e-3 && Math.abs(o.position.y - quem[1]) < 1e-3 && Math.abs(o.position.z - quem[2]) < 1e-3) ?? null;
}

/** Veste o look de Natal (gorro e cachecol) no bicho, pela ficha dele. */
export function vestirDeNatal(b: Bicho): THREE.Group {
  const roupa = new THREE.Group();
  roupa.name = 'roupa-de-natal';
  const etiqueta = b.group.userData.peca as string;
  const encaixe = ENCAIXES[etiqueta];
  const cabeca = (b as unknown as { cabeca?: THREE.Object3D }).cabeca;
  if (!encaixe || !cabeca) return roupa;
  for (const quem of encaixe.esconder ?? []) {
    const o = aEsconder(cabeca, quem);
    if (o) o.visible = false;
  }
  if (encaixe.gorro) {
    const { r, p, g } = encaixe.gorro;
    const gorro = gorroDeNoel(r);
    gorro.position.copy(v3(p));
    gorro.rotation.set(...(g ?? GIRO_DO_GORRO));
    cabeca.add(gorro);
  }
  const pai = cabeca.parent;
  if (encaixe.cachecol && pai) {
    const c = encaixe.cachecol;
    const anel = new THREE.Group();
    anel.name = 'lugar-do-cachecol';
    anel.position.copy(cabeca.position).add(v3(c.p));
    if (c.g) anel.rotation.set(...c.g);
    pai.add(anel);
    const { rx, rz } = medirPescoco(b, anel, cabeca, c.tubo, c.ate ?? 0.15);
    const folga = c.folga ?? 0.55;
    const fio = cachecol(Math.max(c.tubo * 1.6, rx + c.tubo * folga), Math.max(c.tubo * 1.6, rz + c.tubo * folga), c.tubo, c.cores ?? 0, c.ponta ?? 0.16);
    anel.add(fio);
    // as pontas caem para BAIXO do mundo, mesmo com o anel deitado no pescoço de quem anda de quatro
    const pontas = fio.getObjectByName('pontas-do-cachecol');
    if (pontas) {
      pontas.updateWorldMatrix(true, false);
      const q = pontas.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
      const giroDoBicho = b.group.getWorldQuaternion(new THREE.Quaternion());
      pontas.quaternion.copy(q.multiply(giroDoBicho));
      balancarAsPontas(fio, pontas);
      if (encaixe.guizo) {
        const sino = guizo(encaixe.guizo);
        sino.position.y = -c.tubo * 0.9;
        pontas.add(sino);
        balancarOGuizo(sino);
      }
    }
    if (encaixe.capinha) anel.add(capinhaDeNatal(b, anel, cabeca, encaixe.capinha, c.tubo, c.cores ?? 0));
  }
  if (encaixe.pisca) {
    const na = encaixe.pisca.na ? (b as unknown as Record<string, THREE.Object3D | undefined>)[encaixe.pisca.na]?.parent : undefined;
    const corpo = na ?? corpoDo(b);
    corpo.add(piscaPisca(b, corpo, cabeca, encaixe.pisca));
  }
  // o pompom do gorro balança na ponta, mais quando o bicho anda
  const gorro = cabeca.getObjectByName('gorro-de-noel');
  if (gorro) balancarOPompom(gorro);
  return roupa;
}

/** o guizo vai e vem, de leve parado e mais quando o bicho anda */
function balancarOGuizo(sino: THREE.Object3D): void {
  const malha = sino.children.find((o) => (o as THREE.Mesh).isMesh) as THREE.Mesh | undefined;
  if (!malha) return;
  const passo = medidorDePasso(sino);
  const malhas = sino.children;
  malha.onBeforeRender = () => {
    const { vel, t } = passo();
    const giro = Math.sin(t * 2.1) * 0.12 + Math.sin(t * 10) * Math.min(0.3, vel * 0.25);
    for (const o of malhas) o.rotation.z = giro;
  };
}

/**
 * AS PONTAS DO CACHECOL BALANÇAM: um vaivém lento parado (o vento) e, andando,
 * elas vão para trás e batem no passo. O gatilho mora na malha da volta (um
 * grupo não recebe `onBeforeRender`) e mexe só nas duas fitas.
 */
function balancarAsPontas(fio: THREE.Object3D, pontas: THREE.Object3D): void {
  const volta = fio.children.find((o) => (o as THREE.Mesh).isMesh) as THREE.Mesh | undefined;
  if (!volta) return;
  // só as duas fitas (o guizo do Pelusa também mora nas pontas, e balança do jeito dele)
  const fitas = pontas.children.filter((o) => o.name.startsWith('ponta-do-cachecol'));
  const base = fitas.map((f) => f.rotation.clone());
  const passo = medidorDePasso(pontas);
  volta.onBeforeRender = () => {
    const { vel, t } = passo();
    fitas.forEach((f, i) => {
      const vento = Math.sin(t * 1.7 + i * 1.3) * 0.07;
      const anda = -Math.min(0.55, vel * 0.32) + Math.sin(t * 9 + i) * Math.min(0.12, vel * 0.08);
      f.rotation.x = base[i].x + vento + anda;
      f.rotation.z = base[i].z + Math.sin(t * 1.3 + i * 2) * 0.04;
    });
  };
}


// ---------------------------------------------------------------- a Valentina

/** o gorro dela, no crânio (o bico é `+Z`; a ponta cai para trás, por cima do pescoço) */
function gorroDaValentina(m: MedidasDaValentina): THREE.Object3D {
  const g = new THREE.Group();
  const gorro = gorroDeNoel(m.cabeca.rx * 0.95);
  gorro.position.set(0, m.cabeca.ry * 0.62, -m.cabeca.rz * 0.15);
  gorro.rotation.set(-0.35, 0.9, -0.2);
  g.add(gorro);
  g.add(brincosDePerola(m));
  return g;
}

/** o cachecol dela, na base do pescoço (o `+Y` sobe pelo pescoço) */
function cachecolDaValentina(m: MedidasDaValentina): THREE.Object3D {
  const r = m.pescoco.raio;
  const c = cachecol(r * 1.3, r * 1.3, r * 0.55, 1, 0.13);
  c.position.y = r * 0.9;
  const pontas = c.getObjectByName('pontas-do-cachecol');
  if (pontas) pontas.rotation.x = -0.75;
  return c;
}

/** o look de Natal da Valentina, pelo guarda-roupa dela: o uniforme chique com o gorro e o cachecol */
export const LOOK_DE_NATAL_DA_VALENTINA: LookDaValentina = {
  ...LOOK_GATITOS_CHIQUE,
  id: 'natal',
  nome: 'Natal',
  cabeca: (m) => gorroDaValentina(m),
  pescoco: (m) => cachecolDaValentina(m),
};

