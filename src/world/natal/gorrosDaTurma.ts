import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { novaTextura } from '../texturasDeChao';
import { fundir } from '../fundir';
import type { Bicho } from '../../entities/bichos/Bicho';
import { LOOK_GATITOS_CHIQUE, brincosDePerola, type LookDaValentina, type MedidasDaValentina } from '../looksDaValentina';
import { balancarOPompom, gorroDeNoel, medidorDePasso } from './papaiNoel';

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
}

const GIRO_DO_GORRO: V3 = [-0.22, 0.4, -0.16];

const ENCAIXES: Record<string, EncaixeDeNatal> = {
  noel: {
    gorro: { r: 0.045, p: [0, 0.04, -0.008], g: [-0.28, 0.35, -0.12] },
    esconder: [[0, 0.048, 0.002], [0, 0.042, 0.055]],
    cachecol: { ate: 0.06, p: [0, -0.125, -0.012], g: [0.28, 0, 0], tubo: 0.017, cores: 0, ponta: 0.12 },
  },
  estella: {
    gorro: { r: 0.13, p: [0, 0.17, -0.03], g: [-0.3, 0.4, -0.18] },
    cachecol: { ate: 0.2, p: [0, -0.16, -0.02], tubo: 0.034, cores: 1, ponta: 0.22 },
  },
  mano: {
    gorro: { r: 0.11, p: [0, 0.1, -0.01] },
    esconder: ['chapeu-do-mano'],
    cachecol: { ate: 0.11, p: [0, -0.13, 0], tubo: 0.03, cores: 2, ponta: 0.2 },
  },
  cookie: {
    gorro: { r: 0.25, p: [0, 0.34, -0.06], g: [-0.3, 0.3, -0.14] },
    esconder: [[0, 0.4, 0.09]],
    cachecol: { ate: 0.3, p: [0, -0.36, -0.3], g: [-0.35, 0, 0], tubo: 0.07, cores: 0, ponta: 0.42 },
  },
  'jean-luc': {
    gorro: { r: 0.095, p: [0, 0.075, -0.012] },
    esconder: ['boina-do-jean-luc'],
    cachecol: { ate: 0.1, p: [0, -0.115, -0.01], tubo: 0.026, cores: 1, ponta: 0.16 },
  },
  girafa: {
    gorro: { r: 0.105, p: [0, 0.1, 0.0], g: [-0.3, 0.35, -0.14] },
    esconder: [[0, 0.135, 0.012], [0, 0.096, 0.012], [0, 0.09, 0.05], [0, 0.14, 0.118]],
    cachecol: { ate: 0.07, p: [0, -0.2, -0.08], tubo: 0.03, cores: 2, ponta: 0.22 },
  },
  capy: {
    gorro: { r: 0.1, p: [0, 0.1, -0.03] },
    cachecol: { ate: 0.13, p: [0, -0.04, -0.15], g: [0.9, 0, 0], tubo: 0.03, cores: 0, ponta: 0.16 },
  },
  josefina: {
    // o gorro toma o lugar do laço (o vasinho fica no casco, e continua)
    gorro: { r: 0.075, p: [0, 0.07, -0.005], g: [-0.2, 0.4, -0.2] },
    esconder: [[0, 0.086, 0.015]],
    cachecol: { ate: 0.07, p: [0, -0.03, -0.11], g: [1.0, 0, 0], tubo: 0.024, cores: 2, ponta: 0.12 },
  },
  'garcom-canino': {
    gorro: { r: 0.085, p: [0, 0.075, -0.015] },
    cachecol: { ate: 0.12, p: [0, -0.07, -0.11], g: [0.75, 0, 0], tubo: 0.028, cores: 1, ponta: 0.15 },
  },
  gatito: {
    gorro: { r: 0.11, p: [0, 0.14, -0.01] },
    cachecol: { ate: 0.14, p: [0, -0.15, -0.05], g: [0.3, 0, 0], tubo: 0.032, cores: 0, ponta: 0.17 },
  },
  'tia-liz': {
    gorro: { r: 0.2, p: [0, 0.27, -0.03], g: [-0.25, 0.4, -0.12] },
    cachecol: { ate: 0.25, p: [0, -0.3, 0], tubo: 0.045, cores: 2, ponta: 0.28 },
  },
  luna: {
    gorro: { r: 0.07, p: [0, 0.125, 0.03], g: [-0.05, 0.4, -0.2] },
    cachecol: { ate: 0.1, p: [0, -0.13, 0], tubo: 0.03, cores: 1, ponta: 0.16 },
  },
  sol: {
    gorro: { r: 0.07, p: [0, 0.125, 0.03], g: [-0.05, -0.4, 0.2] },
    cachecol: { ate: 0.1, p: [0, -0.13, 0], tubo: 0.03, cores: 2, ponta: 0.16 },
  },
  estrella: {
    gorro: { r: 0.09, p: [0, 0.12, 0.0] },
    cachecol: { ate: 0.1, p: [0, -0.13, 0], tubo: 0.03, cores: 0, ponta: 0.16 },
  },
  flynn: {
    gorro: { r: 0.11, p: [0, 0.16, -0.02] },
    cachecol: { ate: 0.12, p: [0, -0.15, -0.01], tubo: 0.03, cores: 0, ponta: 0.18 },
  },
  rocco: {
    gorro: { r: 0.11, p: [0, 0.15, -0.02], g: [-0.22, -0.4, 0.16] },
    cachecol: { ate: 0.12, p: [0, -0.15, -0.01], tubo: 0.03, cores: 1, ponta: 0.18 },
  },
  pietro: {
    gorro: { r: 0.085, p: [0, 0.08, 0.0] },
    esconder: ['quepe-do-motorista'],
    cachecol: { ate: 0.07, p: [0, -0.11, -0.02], tubo: 0.024, cores: 2, ponta: 0.15 },
  },
  pelusa: {
    gorro: { r: 0.07, p: [0, 0.1, -0.005] },
    cachecol: { ate: 0.08, p: [0, -0.075, -0.075], g: [0.7, 0, 0], tubo: 0.022, cores: 1, ponta: 0.11 },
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
    }
  }
  // o pompom do gorro balança na ponta, mais quando o bicho anda
  const gorro = cabeca.getObjectByName('gorro-de-noel');
  if (gorro) balancarOPompom(gorro);
  return roupa;
}

/**
 * AS PONTAS DO CACHECOL BALANÇAM: um vaivém lento parado (o vento) e, andando,
 * elas vão para trás e batem no passo. O gatilho mora na malha da volta (um
 * grupo não recebe `onBeforeRender`) e mexe só nas duas fitas.
 */
function balancarAsPontas(fio: THREE.Object3D, pontas: THREE.Object3D): void {
  const volta = fio.children.find((o) => (o as THREE.Mesh).isMesh) as THREE.Mesh | undefined;
  if (!volta) return;
  const fitas = pontas.children;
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

