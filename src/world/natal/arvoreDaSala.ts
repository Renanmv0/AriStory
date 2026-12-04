import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { haloDeLampada } from '../furniture';
import { fundir } from '../fundir';
import { veludo } from '../roupasDaBoutique';
import { saiaDeGalhos } from './arvoreDoParque';
import { embrulho } from './papaiNoel';
import { PELUCIAS, peluciaDaArvore, type QuemNaPelucia } from './peluciasDaArvore';

/*
 * A ÁRVORE DA SALA (o Natal dos dois, `eventos/natal/naSala.ts`; pedido do
 * Renan: "bem detalhada, com bolas coloridas, enfeites diferentes, e pequenas
 * pelúcias de alguns personagens"). Um pinheiro de ~2,1 m num cesto de vime,
 * sete andares de galho com as pontas em tufo, e por cima:
 *
 *  - o PISCA: o fio verde em espiral com as lâmpadas (o lote `luzes-de-natal`,
 *    que a meia-noite também acende em festa) e o soquete de cada uma;
 *  - as BOLAS em nove cores, lisas (com o brilho) e de veludo, umas com a faixa
 *    dourada ou branca, todas com a tampinha e a argola;
 *  - os ENFEITES diferentes: gotas, pinhas, bengalas doces listradas, sininhos,
 *    laços de veludo, estrelinhas e flocos;
 *  - o FESTÃO: a fita de veludo vermelho com a beira dourada em espiral e as
 *    guirlandas de contas douradas caindo entre as pontas dos galhos;
 *  - as PELÚCIAS da turma (`peluciasDaArvore.ts`), do lado que a câmera vê;
 *  - a ESTRELA do topo, que acende junto com o pisca, e os presentes no pé.
 *
 * MONTÁVEL: a abertura do evento é uma montagem dos dois enfeitando a casa, e a
 * árvore nasce em ETAPAS (`etapa('galhos', k)`, `'pisca'`, `'bolas'`…, de 0 a 1):
 * cada peça entra no seu lugar com um pulinho, de baixo para cima. Montada de
 * vez (a casa já enfeitada), tudo o que não se mexe vira uma malha por
 * material (`fundirParado`) e o resto é lote.
 *
 * A origem é o chão no centro do cesto; a câmera de sempre vem de `+X/+Z` (é
 * desse lado que as pelúcias moram).
 */

export const ESCALA_DA_ARVORE_DA_SALA = 0.95;
/** os andares de galho: [altura da base, raio da base, altura do cone] */
const ANDARES: ReadonlyArray<readonly [number, number, number]> = [
  [0.44, 0.8, 0.62], [0.72, 0.69, 0.58], [0.99, 0.58, 0.54], [1.24, 0.47, 0.5],
  [1.47, 0.37, 0.46], [1.68, 0.27, 0.42], [1.86, 0.17, 0.36],
];
const TOPO = 2.2;
/** o lado da câmera de sempre (`+X/+Z`), no ângulo em que os enfeites se espalham (`x = cos`, `z = sin`) */
const FRENTE = Math.PI / 4;

export type EtapaDaArvore = 'galhos' | 'pisca' | 'bolas' | 'enfeites' | 'festao' | 'pelucias' | 'estrela' | 'presentes';
export const ETAPAS_DA_ARVORE: readonly EtapaDaArvore[] = ['galhos', 'pisca', 'bolas', 'enfeites', 'festao', 'pelucias', 'estrela', 'presentes'];

export interface ArvoreDaSala {
  group: THREE.Group;
  /** as lâmpadas do pisca (um lote com cor por lâmpada) */
  luzes: THREE.InstancedMesh;
  /** a estrela do topo (a montagem a leva na mão até lá em cima) */
  estrela: THREE.Group;
  /** onde a estrela mora, no grupo da árvore */
  readonly lugarDaEstrela: THREE.Vector3;
  /** mostra uma etapa da montagem até `k` (0: nada dela; 1: inteira) */
  etapa(e: EtapaDaArvore, k: number): void;
  /** onde vai a peça que a etapa está pondo em `k`, no MUNDO (para a mão de quem enfeita mirar) */
  ondeVai(e: EtapaDaArvore, k: number): THREE.Vector3;
  /** acende o pisca e a estrela: `t` de 0 (apagado) a 1 (aceso), dourado ou colorido */
  acender(t: number, colorida: boolean): void;
  /** o piscar macio das luzes acesas */
  update(dt: number): void;
  /** junta o que não se mexe numa malha por material (só com a árvore inteira à vista) */
  fundirParado(): void;
  dispose(): void;
}

// ------------------------------------------------- a geometria de cada coisa

export const suaveSaida = (t: number): number => {
  // sai do zero, passa um tico de 1 e volta (o pulinho de quem pendura)
  const c = 2.2;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};

/** o raio da árvore na altura `y` (o andar mais largo que passa por ali) */
function raioEm(y: number): number {
  let r = 0.05;
  for (const [y0, rr, h] of ANDARES) if (y >= y0 && y <= y0 + h) r = Math.max(r, rr * (1 - (y - y0) / h));
  return r;
}

/** um ponto na saia de um andar, no ângulo `a`, na fração `k` da altura dele e `folga` para fora */
function naSaia(i: number, a: number, k: number, folga = 0.03): THREE.Vector3 {
  const [y0, r, h] = ANDARES[i];
  const rr = r * (1 - k) * 1.02 + folga;
  return new THREE.Vector3(Math.cos(a) * rr, y0 + h * k - (k < 0.2 ? 0.045 : 0), Math.sin(a) * rr);
}

/** o giro em `Y` que vira o `+Z` de uma peça para fora, no ângulo `a` */
const paraFora = (a: number): number => Math.atan2(Math.cos(a), Math.sin(a));

function texturaDeCanvas(nome: string, l: number, a: number, desenho: (c: CanvasRenderingContext2D) => void, rx = 1, ry = 1): THREE.CanvasTexture {
  const cache = texturas.get(nome);
  if (cache) return cache;
  const c = document.createElement('canvas');
  c.width = l;
  c.height = a;
  desenho(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  texturas.set(nome, t);
  return t;
}
const texturas = new Map<string, THREE.CanvasTexture>();

/** o vime trançado do cesto: as varetas em pé e as tiras deitadas passando por cima e por baixo (quase branco: multiplica) */
function vime(): THREE.CanvasTexture {
  return texturaDeCanvas('arvore-vime', 128, 64, (c) => {
    c.fillStyle = 'rgb(214,214,214)';
    c.fillRect(0, 0, 128, 64);
    const tiras = 4, colunas = 8;
    for (let i = 0; i < tiras; i++) {
      for (let j = 0; j < colunas; j++) {
        const x = (j / colunas) * 128, y = (i / tiras) * 64;
        const por = (i + j) % 2 === 0;
        const g = c.createLinearGradient(0, y, 0, y + 16);
        g.addColorStop(0, por ? 'rgb(255,255,255)' : 'rgb(196,196,196)');
        g.addColorStop(0.5, por ? 'rgb(244,244,244)' : 'rgb(210,210,210)');
        g.addColorStop(1, por ? 'rgb(214,214,214)' : 'rgb(176,176,176)');
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(x + 1, y + 1.5, 128 / colunas - 2, 16 - 3, 5);
        c.fill();
      }
    }
    // as fibras finas
    c.strokeStyle = 'rgba(150,150,150,0.35)';
    c.lineWidth = 1;
    for (let y = 3; y < 64; y += 4) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(128, y + 1);
      c.stroke();
    }
  }, 9, 3);
}

/** a listra torcida da bengala doce: o vermelho em diagonal no branco (a cor vem daqui, o material é branco) */
function listraDeBengala(): THREE.CanvasTexture {
  return texturaDeCanvas('arvore-bengala', 256, 32, (c) => {
    c.fillStyle = '#fffaf2';
    c.fillRect(0, 0, 256, 32);
    const vermelho = '#' + P.fitaDeBengala.toString(16).padStart(6, '0');
    for (let i = -2; i < 12; i++) {
      const x = i * 26;
      c.fillStyle = vermelho;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 11, 0);
      c.lineTo(x + 11 + 22, 32);
      c.lineTo(x + 22, 32);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(214,40,52,0.55)';
      c.beginPath();
      c.moveTo(x + 15, 0);
      c.lineTo(x + 17, 0);
      c.lineTo(x + 17 + 22, 32);
      c.lineTo(x + 15 + 22, 32);
      c.closePath();
      c.fill();
    }
  });
}

/** a fita de veludo: o vermelho no meio e a beira dourada dos dois lados (cor no desenho) */
function fitaDeVeludo(): THREE.CanvasTexture {
  return texturaDeCanvas('arvore-fita', 8, 64, (c) => {
    const hex = (n: number): string => '#' + n.toString(16).padStart(6, '0');
    c.fillStyle = hex(P.fitaDeVeludo);
    c.fillRect(0, 0, 8, 64);
    const g = c.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0.15, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.85, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 64);
    c.fillStyle = hex(P.festaoDourado);
    c.fillRect(0, 0, 8, 7);
    c.fillRect(0, 57, 8, 7);
  }, 1, 1);
}

/** a tampinha dourada da bola e a argola (raio 1 = o raio da bola) */
function geoTampinha(): THREE.BufferGeometry {
  const tampa = new THREE.CylinderGeometry(0.24, 0.28, 0.24, 8);
  tampa.translate(0, 1.0, 0);
  const argola = new THREE.TorusGeometry(0.12, 0.035, 4, 8);
  argola.translate(0, 1.22, 0);
  return mergeGeometries([tampa.toNonIndexed(), argola.toNonIndexed()])!;
}

/** a gota de vidro: o pingente que afina embaixo (topo em `y = 0,95`) */
function geoGota(): THREE.BufferGeometry {
  const perfil = [[0, -1.7], [0.12, -1.45], [0.38, -0.95], [0.72, -0.3], [0.86, 0.15], [0.74, 0.58], [0.42, 0.88], [0, 0.95]];
  return new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 14);
}

/** a pinha: o corpo torneado com as escamas saltando em espiral */
export function geoPinha(): THREE.BufferGeometry {
  const perfil = [[0, -1.05], [0.3, -0.85], [0.52, -0.45], [0.58, 0.0], [0.5, 0.42], [0.3, 0.72], [0.08, 0.86], [0, 0.88]];
  const geo = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 24, 0, Math.PI * 2);
  // mais fiadas no perfil para as escamas terem onde morar
  const fino = new THREE.LatheGeometry(new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(15), 16);
  geo.dispose();
  const pos = fino.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    // as escamas: dente de serra em espiral (o lábio de cada uma salta para fora)
    const f = (a * 8 / (Math.PI * 2) + y * 4.2) % 1;
    const escama = (f < 0 ? f + 1 : f) ** 2 * 0.18;
    const k = r > 0.01 ? (r + escama * r * 1.6) / r : 1;
    pos.setXYZ(i, x * k, y, z * k);
  }
  fino.computeVertexNormals();
  return fino;
}

/** a bengala doce: o cabo e o gancho num tubo só (o gancho em cima) */
function geoBengala(): THREE.BufferGeometry {
  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.0, 0), new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0, 0.45, 0),
    new THREE.Vector3(0.1, 0.72, 0), new THREE.Vector3(0.33, 0.82, 0), new THREE.Vector3(0.53, 0.7, 0), new THREE.Vector3(0.58, 0.48, 0),
  ]);
  return new THREE.TubeGeometry(curva, 24, 0.085, 6, false);
}

/** o sininho: a boca aberta, o ombro e o badalo, com a argola em cima */
export function geoSino(): THREE.BufferGeometry {
  const perfil = [[0, 0.62], [0.2, 0.6], [0.32, 0.46], [0.36, 0.15], [0.44, -0.2], [0.62, -0.46], [0.66, -0.52], [0.6, -0.54], [0.4, -0.4], [0.3, -0.1], [0.26, 0.3], [0, 0.4]];
  const corpo = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 12);
  const badalo = new THREE.SphereGeometry(0.16, 8, 6);
  badalo.translate(0, -0.55, 0);
  const argola = new THREE.TorusGeometry(0.12, 0.04, 5, 10);
  argola.translate(0, 0.74, 0);
  return mergeGeometries([corpo.toNonIndexed(), badalo.toNonIndexed(), argola.toNonIndexed()])!;
}

/** o laço de fita: as duas alças, o nó e as duas pontas caídas, com corte em V */
export function geoLaco(): THREE.BufferGeometry {
  const partes: THREE.BufferGeometry[] = [];
  for (const l of [-1, 1]) {
    const alca = new THREE.TorusGeometry(0.42, 0.15, 5, 12);
    alca.scale(1, 0.62, 0.55);
    alca.rotateZ(l * 0.42);
    alca.translate(l * 0.45, 0.1, 0);
    partes.push(alca.toNonIndexed());
    const ponta = new THREE.Shape();
    ponta.moveTo(-0.13, 0);
    ponta.lineTo(0.13, 0);
    ponta.lineTo(0.16, -0.95);
    ponta.lineTo(0.0, -0.78);
    ponta.lineTo(-0.1, -0.95);
    ponta.closePath();
    const tira = new THREE.ExtrudeGeometry(ponta, { depth: 0.07, bevelEnabled: false });
    tira.translate(0, 0, -0.035);
    tira.rotateZ(l * 0.38);
    tira.translate(l * 0.1, -0.05, 0.02);
    partes.push(tira.toNonIndexed());
  }
  const no = new THREE.SphereGeometry(0.2, 8, 6);
  no.scale(1, 1.1, 0.8);
  partes.push(no.toNonIndexed());
  const geo = mergeGeometries(partes.map((g) => { g.deleteAttribute('uv'); return g; }))!;
  geo.computeVertexNormals();
  return geo;
}

/** uma estrela de `pontas` pontas, extrudada com bisel (o raio de fora é 1) */
export function geoEstrela(pontas: number, dentro: number, fundura: number, bisel: number): THREE.BufferGeometry {
  const forma = new THREE.Shape();
  for (let i = 0; i < pontas * 2; i++) {
    const a = Math.PI / 2 + (i / (pontas * 2)) * Math.PI * 2;
    const r = i % 2 ? dentro : 1;
    if (i === 0) forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  forma.closePath();
  const geo = new THREE.ExtrudeGeometry(forma, { depth: fundura, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 2 });
  geo.translate(0, 0, -fundura / 2);
  return geo;
}

/** o floco de neve de seis braços, com as farpinhas */
function geoFloco(): THREE.BufferGeometry {
  const forma = new THREE.Shape();
  const ramo = [[0.18, -0.07], [0.5, -0.07], [0.62, -0.26], [0.7, -0.22], [0.6, -0.07], [0.92, -0.07], [1, 0], [0.92, 0.07], [0.6, 0.07], [0.7, 0.22], [0.62, 0.26], [0.5, 0.07], [0.18, 0.07]];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ramo.forEach(([x, y], j) => {
      const px = x * Math.cos(a) - y * Math.sin(a), py = x * Math.sin(a) + y * Math.cos(a);
      if (!i && !j) forma.moveTo(px, py);
      else forma.lineTo(px, py);
    });
  }
  forma.closePath();
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 1 });
  geo.translate(0, 0, -0.06);
  return geo;
}

/** a continha do festão: um icosaedro (20 faces) com a normal da esfera — de longe e de perto, uma bolinha lisa */
export function contaLisa(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const pos = geo.getAttribute('position');
  const nor = geo.getAttribute('normal');
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    nor.setXYZ(i, v.x, v.y, v.z);
  }
  return geo;
}

// ------------------------------------------------- o lote que entra aos pouquinhos

/** um lote de peças iguais que aparecem uma a uma, com o pulinho, na ordem em que foram postas */
export class LoteMontavel {
  readonly malha: THREE.InstancedMesh;
  private readonly pos: THREE.Vector3[] = [];
  private readonly giro: THREE.Quaternion[] = [];
  private readonly tam: THREE.Vector3[] = [];
  private ultimo = -1;
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, nome: string, max: number) {
    this.malha = new THREE.InstancedMesh(geo, mat, max);
    this.malha.name = nome;
    this.malha.count = 0;
  }
  get quantos(): number { return this.pos.length; }
  por(p: THREE.Vector3, q: THREE.Quaternion, s: THREE.Vector3, cor?: number): number {
    const i = this.pos.length;
    this.pos.push(p.clone());
    this.giro.push(q.clone());
    this.tam.push(s.clone());
    this.malha.count = this.pos.length;
    this.malha.setMatrixAt(i, M.compose(p, q, s));
    if (cor !== undefined) this.malha.setColorAt(i, COR.setHex(cor));
    return i;
  }
  ondeEsta(i: number): THREE.Vector3 { return this.pos[Math.max(0, Math.min(this.pos.length - 1, i))]; }
  /** `k` de 0 a 1: quantas já entraram (a última ainda no pulinho) */
  revelar(k: number): void {
    if (k === this.ultimo) return;
    this.ultimo = k;
    const n = k * this.pos.length;
    for (let i = 0; i < this.pos.length; i++) {
      const f = THREE.MathUtils.clamp((n - i) * 1.6, 0, 1);
      const e = f <= 0 ? 0.0001 : suaveSaida(f);
      this.malha.setMatrixAt(i, M.compose(this.pos[i], this.giro[i], S.copy(this.tam[i]).multiplyScalar(e)));
    }
    this.malha.instanceMatrix.needsUpdate = true;
    this.malha.computeBoundingSphere();
  }
  fechar(): void {
    this.malha.instanceMatrix.needsUpdate = true;
    if (this.malha.instanceColor) this.malha.instanceColor.needsUpdate = true;
    this.malha.computeBoundingSphere();
  }
}
const M = new THREE.Matrix4();
const S = new THREE.Vector3();
const COR = new THREE.Color();

// ------------------------------------------------- a árvore

export function arvoreDaSala(opcoes: { montada: boolean } = { montada: true }): ArvoreDaSala {
  const g = new THREE.Group();
  g.name = 'pinheiro-de-natal';
  g.userData.peca = 'arvore-da-sala';
  const parado = new THREE.Group();
  g.add(parado);

  // ------------------------------------------------- o cesto de vime com o pano por cima
  const perfilDoCesto = [[0, 0.005], [0.25, 0.005], [0.27, 0.03], [0.3, 0.16], [0.335, 0.3], [0.35, 0.33]];
  const cesto = new THREE.Mesh(
    new THREE.LatheGeometry(perfilDoCesto.map(([r, y]) => new THREE.Vector2(r, y)), 32),
    toon(P.cestoDeVime, { mapa: vime(), doubleSide: true }),
  );
  parado.add(cesto);
  // a borda trançada (duas voltas de corda torcidas uma na outra) e o pézinho
  for (const fase of [0, Math.PI]) {
    const pontos: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const tw = a * 14 + fase;
      pontos.push(new THREE.Vector3(Math.cos(a) * (0.352 + Math.cos(tw) * 0.012), 0.335 + Math.sin(tw) * 0.012, Math.sin(a) * (0.352 + Math.cos(tw) * 0.012)));
    }
    parado.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos, true), 192, 0.014, 6, true), toon(P.cestoDeVimeEscuro)));
  }
  const pe = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.018, 6, 32), toon(P.cestoDeVimeEscuro));
  pe.rotation.x = Math.PI / 2;
  pe.position.y = 0.02;
  parado.add(pe);
  // o pano creme amarrotado tapando a boca do cesto, caindo um tico pela borda
  const pano = new THREE.LatheGeometry([[0.06, 0.4], [0.2, 0.37], [0.33, 0.35], [0.38, 0.31], [0.385, 0.27]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
  {
    const p = pano.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
      const onda = Math.sin(a * 7) * 0.012 + Math.sin(a * 13 + 1) * 0.006;
      p.setY(i, p.getY(i) + onda * (r / 0.38) - (r > 0.34 ? Math.max(0, Math.sin(a * 7)) * 0.03 : 0));
    }
    pano.computeVertexNormals();
  }
  parado.add(new THREE.Mesh(pano, toon(P.cachecolCreme, { mapa: veludo(), doubleSide: true })));

  // ------------------------------------------------- o tronco e os andares
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.36, 10), toon(P.troncoDaArvoreGrande));
  tronco.position.y = 0.52;
  parado.add(tronco);
  const verde = toon(P.arvoreDaSalaClara);
  const escuro = toon(P.arvoreDaSalaEscura);
  const andares: THREE.Group[] = [];
  ANDARES.forEach(([y0, r, h], i) => {
    const andar = new THREE.Group();
    andar.position.y = y0;
    const dentro = new THREE.Mesh(saiaDeGalhos(r * 0.8, h * 0.95, 9 + i, 0.05, i * 1.9), escuro);
    dentro.position.y = 0.05;
    dentro.rotation.y = i * 0.42 + 0.2;
    andar.add(dentro);
    const fora = new THREE.Mesh(saiaDeGalhos(r, h, 12 + i, 0.09 + 0.012 * (6 - i), i * 1.3), verde);
    fora.rotation.y = i * 0.57;
    andar.add(fora);
    parado.add(andar);
    andares.push(andar);
  });
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 10), verde);
  ponta.position.y = TOPO - 0.1;
  andares[andares.length - 1].add(ponta);
  ponta.position.y -= ANDARES[ANDARES.length - 1][0];

  // as PONTAS DOS GALHOS: tufos de agulha na barra de cada andar (um lote), na ordem dos andares
  const geoTufo = new THREE.ConeGeometry(0.075, 0.24, 6);
  geoTufo.rotateX(Math.PI / 2);
  const tufosPorAndar = ANDARES.map(([, r]) => Math.max(6, Math.round(r * 30)));
  const tufos = new LoteMontavel(geoTufo, toon(0xffffff), 'pontas-dos-galhos', tufosPorAndar.reduce((a, b) => a + b, 0));
  const inicioDoAndar: number[] = [];
  {
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    tufosPorAndar.forEach((qtd, i) => {
      inicioDoAndar.push(tufos.quantos);
      const [y0, r] = ANDARES[i];
      for (let j = 0; j < qtd; j++) {
        const a = (j / qtd) * Math.PI * 2 + i * 0.37 + (j % 2) * 0.09;
        const rr = r * (0.9 + ((j * 7) % 3) * 0.035);
        const p = new THREE.Vector3(Math.cos(a) * rr, y0 + 0.02 + ((j * 5) % 3) * 0.025, Math.sin(a) * rr);
        q.setFromEuler(e.set(0.55, paraFora(a), 0, 'YXZ'));
        const t = 0.85 - i * 0.05 + ((j * 3) % 4) * 0.06;
        tufos.por(p, q, S.set(t, t, t), (j + i) % 3 === 0 ? P.arvoreDaSalaPonta : P.arvoreDaSalaClara);
      }
    });
  }
  tufos.fechar();
  g.add(tufos.malha);

  // ------------------------------------------------- o pisca: o fio, os soquetes e as lâmpadas
  const NL = 96;
  const VOLTAS_DO_PISCA = 6.2;
  const noPisca = (t: number, fora = 0): THREE.Vector3 => {
    const y = 0.52 + t * (TOPO - 0.62);
    const a = t * VOLTAS_DO_PISCA * Math.PI * 2 + FRENTE + 0.4;
    const rr = raioEm(y) * 0.9 + 0.035 + fora;
    return new THREE.Vector3(Math.cos(a) * rr, y - 0.025 * Math.sin(t * 160), Math.sin(a) * rr);
  };
  const pontosDoFio: THREE.Vector3[] = [];
  for (let i = 0; i <= 420; i++) pontosDoFio.push(noPisca(i / 420, -0.004));
  const geoFio = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontosDoFio), 600, 0.0055, 4, false);
  const fio = new THREE.Mesh(geoFio, toon(P.fioDoPiscaDaSala));
  parado.add(fio);
  const totalDoFio = geoFio.index!.count;
  const geoLampada = new THREE.SphereGeometry(1, 8, 6);
  geoLampada.scale(0.0135, 0.021, 0.0135);
  geoLampada.translate(0, -0.024, 0);
  const matLampadas = new THREE.MeshBasicMaterial();
  const lampadas = new LoteMontavel(geoLampada, matLampadas, 'luzes-de-natal', NL);
  const geoSoquete = new THREE.CylinderGeometry(0.012, 0.014, 0.026, 7);
  geoSoquete.translate(0, -0.006, 0);
  const soquetes = new LoteMontavel(geoSoquete, toon(P.fioDoPiscaDaSala), 'soquetes-do-pisca', NL);
  {
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < NL; i++) {
      const t = (i + 0.5) / NL;
      const p = noPisca(t);
      const a = Math.atan2(p.z, p.x);
      // a lâmpada pende um tico para fora, cada uma num ângulo
      q.setFromEuler(e.set(-0.5 - ((i * 7) % 3) * 0.12, paraFora(a), ((i * 5) % 3 - 1) * 0.18, 'YXZ'));
      lampadas.por(p, q, S.set(1, 1, 1), P.luzDoPiscaApagada);
      soquetes.por(p, q, S.set(1, 1, 1));
    }
  }
  lampadas.fechar();
  soquetes.fechar();
  lampadas.malha.userData.semSombra = true;
  g.add(soquetes.malha, lampadas.malha);

  // ------------------------------------------------- as vagas dos enfeites (de baixo para cima)
  type Vaga = { p: THREE.Vector3; a: number; andar: number };
  const vagas: Vaga[] = [];
  // as pelúcias moram do lado da câmera; as vagas perto delas ficam livres
  const LUGARES_DAS_PELUCIAS: ReadonlyArray<readonly [QuemNaPelucia, number, number, number]> = [
    ['pelusa', 1, FRENTE - 0.5, 0.22], ['gatito', 1, FRENTE + 0.55, 0.24], ['estella', 2, FRENTE - 1.35, 0.3],
    ['mano', 2, FRENTE + 0.05, 0.32], ['jeanLuc', 2, FRENTE + 1.4, 0.3], ['cookie', 3, FRENTE - 0.7, 0.3],
    ['gina', 3, FRENTE + 0.72, 0.3], ['capy', 4, FRENTE, 0.3],
  ];
  const ondePelucia = LUGARES_DAS_PELUCIAS.map(([, i, a, k]) => naSaia(i, a, k, 0.06));
  ANDARES.forEach(([, r], i) => {
    const niveis = i <= 2 ? [0.1, 0.4, 0.66] : i <= 4 ? [0.1, 0.45] : [0.18];
    niveis.forEach((k, n) => {
      const volta = 2 * Math.PI * r * (1 - k);
      const qtd = Math.max(3, Math.round(volta / 0.19));
      for (let j = 0; j < qtd; j++) {
        const a = (j / qtd) * Math.PI * 2 + i * 0.83 + n * 0.5;
        const p = naSaia(i, a, k, 0.035);
        if (ondePelucia.some((q) => q.distanceTo(p) < 0.19)) continue;
        vagas.push({ p, a, andar: i });
      }
    });
  });
  // a ordem de entrada: de baixo para cima, e de um lado para o outro dentro de cada fiada
  vagas.sort((u, v) => u.p.y - v.p.y || u.a - v.a);

  // o que vai em cada vaga: um padrão que mistura sem repetir vizinho
  type Tipo = 'bola' | 'veludo' | 'gota' | 'pinha' | 'bengala' | 'sino' | 'laco' | 'estrelinha' | 'floco';
  const RODA: Tipo[] = ['bola', 'sino', 'bola', 'veludo', 'pinha', 'bola', 'bengala', 'bola', 'gota', 'veludo', 'bola', 'laco',
    'bola', 'estrelinha', 'bola', 'veludo', 'gota', 'bola', 'floco', 'bola', 'pinha', 'veludo', 'bola', 'sino', 'bengala', 'bola', 'laco'];
  const CORES_DAS_BOLAS = [P.bolaVermelha, P.bolaDourada, P.bolaAzul, P.bolaRosa, P.bolaMenta, P.bolaLilas, P.bolaPrateada, P.bolaTurquesa, P.bolaCoral, P.bolaVerde];

  const mBranco = toon(0xffffff);
  const bolas = new LoteMontavel(new THREE.SphereGeometry(1, 14, 10), mBranco, 'bolas-da-arvore', vagas.length);
  const bolasDeVeludo = new LoteMontavel(new THREE.SphereGeometry(1, 12, 10), toon(0xffffff, { mapa: veludo() }), 'bolas-de-veludo', vagas.length);
  const brilhos = new LoteMontavel(new THREE.SphereGeometry(1, 6, 4), flat(P.peluciaBranca), 'brilho-das-bolas', vagas.length);
  const faixas = new LoteMontavel((() => { const t = new THREE.TorusGeometry(1.0, 0.075, 4, 20); t.rotateX(Math.PI / 2); return t; })(), mBranco, 'faixas-das-bolas', vagas.length);
  const tampinhas = new LoteMontavel(geoTampinha(), toon(P.festaoDourado), 'tampinhas', vagas.length * 2);
  const gotas = new LoteMontavel(geoGota(), toon(0xffffff, { glow: 0.06 }), 'gotas', vagas.length);
  const pinhas = new LoteMontavel(geoPinha(), toon(P.pinha), 'pinhas', vagas.length);
  const bengalas = new LoteMontavel(geoBengala(), toon(0xffffff, { mapa: listraDeBengala() }), 'bengalas', vagas.length);
  const sinos = new LoteMontavel(geoSino(), toon(P.sininhoDourado, { glow: 0.08 }), 'sininhos', vagas.length);
  const lacos = new LoteMontavel(geoLaco(), mBranco, 'lacos', vagas.length);
  const estrelinhas = new LoteMontavel(geoEstrela(5, 0.45, 0.22, 0.06), mBranco, 'estrelinhas', vagas.length);
  const flocos = new LoteMontavel(geoFloco(), toon(P.peluciaBranca), 'flocos', vagas.length);

  {
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    const cima = new THREE.Vector3(0, 1, 0);
    let nBola = 0;
    vagas.forEach((v, idx) => {
      const tipo = RODA[idx % RODA.length];
      const fora = paraFora(v.a);
      const balanco = ((idx * 13) % 7 - 3) * 0.05;
      const dir = new THREE.Vector3(Math.cos(v.a), 0, Math.sin(v.a));
      if (tipo === 'bola' || tipo === 'veludo') {
        const R = (0.044 + ((idx * 7) % 4) * 0.007) * (1 - v.andar * 0.06);
        const p = v.p.clone().add(new THREE.Vector3(0, -R * 0.9, 0));
        const cor = CORES_DAS_BOLAS[(nBola * 3 + v.andar) % CORES_DAS_BOLAS.length];
        nBola++;
        q.setFromEuler(e.set(0, fora, balanco));
        (tipo === 'bola' ? bolas : bolasDeVeludo).por(p, q, S.set(R, R, R), cor);
        tampinhas.por(p, q, S.set(R, R, R));
        if (tipo === 'bola') brilhos.por(p.clone().addScaledVector(dir, R * 0.72).addScaledVector(cima, R * 0.42), q, S.setScalar(R * 0.2));
        if (idx % 3 === 0) faixas.por(p, q, S.set(R * 1.005, R * 1.4, R * 1.005), idx % 2 ? P.festaoDourado : P.peluciaBranca);
      } else if (tipo === 'gota') {
        const R = 0.03;
        const p = v.p.clone().add(new THREE.Vector3(0, -R * 1.1, 0));
        q.setFromEuler(e.set(0, fora, balanco));
        gotas.por(p, q, S.set(R, R, R), [P.bolaPrateada, P.bolaDourada, P.fogoAzul, P.bolaRosa, P.bolaLilas][idx % 5]);
        tampinhas.por(p.clone().add(new THREE.Vector3(0, R * -0.05, 0)), q, S.set(R * 0.8, R * 0.8, R * 0.8));
      } else if (tipo === 'pinha') {
        const R = 0.034;
        q.setFromEuler(e.set(0, fora, balanco));
        pinhas.por(v.p.clone().add(new THREE.Vector3(0, -R * 0.95, 0)), q, S.set(R, R * 1.05, R));
      } else if (tipo === 'bengala') {
        const R = 0.068;
        q.setFromEuler(e.set(0, fora + Math.PI / 2, 0.12));
        bengalas.por(v.p.clone().add(new THREE.Vector3(0, -R * 0.75, 0)).addScaledVector(dir, 0.01), q, S.set(R, R, R));
      } else if (tipo === 'sino') {
        const R = 0.05;
        q.setFromEuler(e.set(0, fora, balanco));
        sinos.por(v.p.clone().add(new THREE.Vector3(0, -R * 0.75, 0)), q, S.set(R, R, R));
        // e um lacinho vermelho em cima de cada sino
        lacos.por(v.p.clone().add(new THREE.Vector3(0, -0.002, 0)).addScaledVector(dir, 0.012), q, S.set(0.028, 0.028, 0.028), P.fitaDeVeludo);
      } else if (tipo === 'laco') {
        q.setFromEuler(e.set(0, fora, 0));
        lacos.por(v.p.clone().addScaledVector(dir, 0.012), q, S.set(0.052, 0.052, 0.052), idx % 2 ? P.fitaDeVeludo : P.festaoDourado);
      } else if (tipo === 'estrelinha') {
        q.setFromEuler(e.set(0, fora, balanco * 2));
        estrelinhas.por(v.p.clone().add(new THREE.Vector3(0, -0.035, 0)), q, S.set(0.036, 0.036, 0.036), [P.festaoDourado, P.cachecolCreme, P.bolaVermelha][idx % 3]);
      } else {
        q.setFromEuler(e.set(0, fora, idx * 0.3));
        flocos.por(v.p.clone().add(new THREE.Vector3(0, -0.04, 0)), q, S.set(0.04, 0.04, 0.04));
      }
    });
  }
  const loteDasBolas = [bolas, bolasDeVeludo, brilhos, faixas, tampinhas];
  const loteDosEnfeites = [gotas, pinhas, bengalas, sinos, lacos, estrelinhas, flocos];
  for (const l of [...loteDasBolas, ...loteDosEnfeites]) {
    l.fechar();
    l.malha.castShadow = l !== brilhos;
    g.add(l.malha);
  }
  brilhos.malha.userData.semSombra = true;

  // ------------------------------------------------- o festão: a fita de veludo em espiral e as contas douradas
  const VOLTAS_DA_FITA = 3.1;
  const pontosDaFita: THREE.Vector3[] = [];
  const NFITA = 360;
  for (let i = 0; i <= NFITA; i++) {
    const t = i / NFITA;
    const y = 0.6 + t * (TOPO - 0.9);
    const a = -t * VOLTAS_DA_FITA * Math.PI * 2 + FRENTE + 2.2;
    pontosDaFita.push(new THREE.Vector3(Math.cos(a), y, Math.sin(a)));
  }
  // a fita é uma tira (não um tubo): larga em pé, encostada nos galhos, dobrando de leve
  const posFita: number[] = [], uvFita: number[] = [], idxFita: number[] = [];
  const LARG = 0.055;
  pontosDaFita.forEach((p, i) => {
    const a = Math.atan2(p.z, p.x);
    const rr = raioEm(p.y) * 0.93 + 0.045 + Math.sin(i * 0.5) * 0.008;
    const dobra = Math.sin(i * 0.25) * 0.25;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    const nx = Math.cos(a), nz = Math.sin(a);
    for (const lado of [-1, 1]) {
      const dy = lado * LARG / 2;
      posFita.push(x + nx * dy * dobra, p.y + dy * Math.cos(dobra) - 0.03 * Math.sin(i * 0.12), z + nz * dy * dobra);
      uvFita.push(i / 30, lado < 0 ? 0 : 1);
    }
    if (i > 0) {
      const b = i * 2;
      idxFita.push(b - 2, b - 1, b, b, b - 1, b + 1);
    }
  });
  const geoFita = new THREE.BufferGeometry();
  geoFita.setAttribute('position', new THREE.Float32BufferAttribute(posFita, 3));
  geoFita.setAttribute('uv', new THREE.Float32BufferAttribute(uvFita, 2));
  geoFita.setIndex(idxFita);
  geoFita.computeVertexNormals();
  const fita = new THREE.Mesh(geoFita, toon(0xffffff, { mapa: fitaDeVeludo(), doubleSide: true }));
  parado.add(fita);
  const totalDaFita = idxFita.length;
  // as guirlandas de contas: um arco caindo entre as pontas, nos cinco andares de baixo
  const contas = new LoteMontavel(contaLisa(), toon(P.festaoDourado, { glow: 0.12 }), 'contas-douradas', 900);
  {
    const q = new THREE.Quaternion();
    for (let i = 0; i < 5; i++) {
      const [y0, r, h] = ANDARES[i];
      const kk = 0.3;
      const rr = r * (1 - kk) + 0.05;
      const arcos = Math.max(5, Math.round((2 * Math.PI * rr) / 0.36));
      for (let j = 0; j < arcos; j++) {
        const a0 = (j / arcos) * Math.PI * 2 + i * 0.6, a1 = ((j + 1) / arcos) * Math.PI * 2 + i * 0.6;
        const passos = Math.round(((a1 - a0) * rr) / 0.026);
        for (let s = 0; s < passos; s++) {
          const t = s / passos;
          const a = a0 + (a1 - a0) * t;
          const cai = Math.sin(t * Math.PI) * 0.075;
          const p = new THREE.Vector3(Math.cos(a) * (rr + cai * 0.25), y0 + h * kk - cai, Math.sin(a) * (rr + cai * 0.25));
          contas.por(p, q, S.setScalar(s % 4 === 0 ? 0.0135 : 0.0095));
        }
      }
    }
  }
  contas.fechar();
  g.add(contas.malha);

  // ------------------------------------------------- as pelúcias
  const pelucias = LUGARES_DAS_PELUCIAS.map(([quem], n) => {
    const p = peluciaDaArvore(quem);
    const lugar = ondePelucia[n];
    const a = LUGARES_DAS_PELUCIAS[n][2];
    p.position.copy(lugar).add(new THREE.Vector3(0, 0.03, 0));
    p.scale.setScalar(1.45);
    p.rotation.y = paraFora(a);
    p.rotation.z = ((n * 5) % 3 - 1) * 0.08;
    parado.add(p);
    return p;
  });
  g.userData.pelucias = PELUCIAS.length;

  // ------------------------------------------------- os presentes no pé
  const PRESENTES: ReadonlyArray<readonly [number, number, number, number, number]> = [
    // ângulo, distância, lado, papel, fita
    [FRENTE - 0.65, 0.58, 0.26, P.bolaVermelha, P.festaoDourado],
    [FRENTE + 0.25, 0.62, 0.2, P.bolaMenta, P.peluciaBranca],
    [FRENTE + 0.95, 0.56, 0.24, P.bolaLilas, P.bolaDourada],
    [FRENTE - 1.6, 0.5, 0.18, P.bolaAzul, P.bolaPrateada],
  ];
  const presentes = PRESENTES.map(([a, d, lado, papel, fitaCor], n) => {
    const caixa = embrulho(lado, papel, fitaCor);
    caixa.name = '';
    caixa.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    caixa.rotation.y = a * 1.3 + n;
    parado.add(caixa);
    return caixa;
  });

  // ------------------------------------------------- a estrela do topo, com a mola e o halo
  const estrela = new THREE.Group();
  estrela.name = 'estrela-da-sala';
  const lugarDaEstrela = new THREE.Vector3(0, TOPO + 0.1, 0);
  estrela.position.copy(lugarDaEstrela);
  const matEstrela = new THREE.MeshBasicMaterial({ color: P.estrelaApagada });
  const corpoDaEstrela = new THREE.Mesh(geoEstrela(5, 0.46, 0.05, 0.035), matEstrela);
  corpoDaEstrela.scale.setScalar(0.15);
  corpoDaEstrela.rotation.y = FRENTE - Math.PI / 2 + Math.PI / 2;
  corpoDaEstrela.rotation.y = paraFora(FRENTE);
  estrela.add(corpoDaEstrela);
  const mola = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => {
      const a = i * 0.9;
      return new THREE.Vector3(Math.cos(a) * 0.02, -0.06 - i * 0.004, Math.sin(a) * 0.02);
    })), 60, 0.004, 4, false),
    toon(P.festaoDourado),
  );
  estrela.add(mola);
  const halo = haloDeLampada(0.75, P.fogoDourado, 0.5);
  halo.material = halo.material.clone();
  halo.material.opacity = 0;
  halo.visible = false;
  estrela.add(halo);
  g.add(estrela);

  g.scale.setScalar(ESCALA_DA_ARVORE_DA_SALA);

  // ------------------------------------------------- as luzes
  const coresDoPisca = [P.luzDoPiscaVermelha, P.luzDoPiscaVerde, P.luzDoPiscaAmarela, P.luzDoPiscaAzul].map((c) => new THREE.Color(c));
  const repouso = new THREE.Color(P.luzDoPiscaApagada), mel = new THREE.Color(P.luzDoPiscaMel);
  const apagada = new THREE.Color(P.estrelaApagada), acesa = new THREE.Color(P.estrelaAcesa);
  const alvos: THREE.Color[] = Array.from({ length: NL }, () => new THREE.Color());
  let ligado = 0;
  let relogio = 0;
  const tinta = new THREE.Color();
  const pintar = (): void => {
    for (let i = 0; i < NL; i++) {
      // o piscar macio: cada lâmpada respira no seu tempo (só acesa)
      const respira = ligado >= 1 ? 0.84 + 0.16 * Math.sin(relogio * (1.1 + (i % 5) * 0.23) + i * 2.4) : 1;
      lampadas.malha.setColorAt(i, tinta.copy(alvos[i]).multiplyScalar(respira));
    }
    lampadas.malha.instanceColor!.needsUpdate = true;
  };

  // ------------------------------------------------- as etapas
  const revelarGalhos = (k: number): void => {
    const n = k * andares.length;
    andares.forEach((andar, i) => {
      const f = THREE.MathUtils.clamp((n - i) * 1.3, 0, 1);
      const e = f <= 0 ? 0.0001 : suaveSaida(f);
      andar.scale.set(e, Math.max(0.0001, Math.min(1, f * 1.4) * (0.6 + 0.4 * e)), e);
      andar.visible = f > 0;
    });
    // os tufos de cada andar entram junto com ele
    const nTufos = tufos.quantos;
    const ate = (n: number): number => {
      const i = Math.floor(n);
      if (i >= andares.length) return nTufos;
      const ini = inicioDoAndar[i], fim = i + 1 < inicioDoAndar.length ? inicioDoAndar[i + 1] : nTufos;
      return ini + (fim - ini) * (n - i);
    };
    tufos.revelar(ate(n) / nTufos);
    tronco.visible = k > 0;
  };
  const revelarFita = (geo: THREE.BufferGeometry, total: number, k: number, malha: THREE.Mesh): void => {
    const n = Math.floor((total / 6) * k) * 6;
    geo.setDrawRange(0, k >= 1 ? Infinity : n);
    malha.visible = n > 0;
  };
  const estado: Record<EtapaDaArvore, number> = { galhos: 1, pisca: 1, bolas: 1, enfeites: 1, festao: 1, pelucias: 1, estrela: 1, presentes: 1 };
  const pop = (obj: THREE.Object3D, f: number): void => {
    const e = f <= 0 ? 0.0001 : suaveSaida(Math.min(1, f));
    obj.scale.setScalar(e);
    obj.visible = f > 0;
  };
  const etapa = (e: EtapaDaArvore, k: number): void => {
    k = THREE.MathUtils.clamp(k, 0, 1);
    estado[e] = k;
    switch (e) {
      case 'galhos': revelarGalhos(k); break;
      case 'pisca':
        revelarFita(geoFio, totalDoFio, Math.min(1, k * 1.05), fio);
        lampadas.revelar(k);
        soquetes.revelar(k);
        break;
      case 'bolas': for (const l of loteDasBolas) l.revelar(k); break;
      case 'enfeites': for (const l of loteDosEnfeites) l.revelar(k); break;
      case 'festao':
        revelarFita(geoFita, totalDaFita, Math.min(1, k * 2), fita);
        contas.revelar(Math.max(0, k * 2 - 1));
        break;
      case 'pelucias': pelucias.forEach((p, i) => pop(p, (k * pelucias.length - i) * 1.4)); break;
      case 'estrela': pop(estrela, k); break;
      case 'presentes': presentes.forEach((p, i) => pop(p, (k * presentes.length - i) * 1.4)); break;
    }
  };
  const ondeVai = (e: EtapaDaArvore, k: number): THREE.Vector3 => {
    let p: THREE.Vector3;
    switch (e) {
      case 'galhos': {
        const i = Math.min(ANDARES.length - 1, Math.floor(k * ANDARES.length));
        const [y0, r, h] = ANDARES[i];
        p = new THREE.Vector3(Math.cos(FRENTE) * r * 0.5, y0 + h * 0.5, Math.sin(FRENTE) * r * 0.5);
        break;
      }
      case 'pisca': p = noPisca(k); break;
      case 'bolas': p = bolas.ondeEsta(Math.floor(k * bolas.quantos)).clone(); break;
      case 'enfeites': p = sinos.ondeEsta(Math.floor(k * sinos.quantos)).clone(); break;
      case 'festao': p = pontosDaFita[Math.min(NFITA, Math.floor(k * NFITA))].clone().multiplyScalar(1); p.set(p.x * raioEm(p.y), p.y, p.z * raioEm(p.y)); break;
      case 'pelucias': p = pelucias[Math.min(pelucias.length - 1, Math.floor(k * pelucias.length))].position.clone(); break;
      case 'estrela': p = lugarDaEstrela.clone(); break;
      default: p = new THREE.Vector3(0, 0.15, 0.5);
    }
    g.updateMatrixWorld(true);
    return g.localToWorld(p);
  };
  if (!opcoes.montada) for (const e of ETAPAS_DA_ARVORE) etapa(e, 0);

  // a cor das luzes começa apagada
  for (let i = 0; i < NL; i++) alvos[i].copy(repouso);
  pintar();

  let fundido = false;
  return {
    group: g,
    luzes: lampadas.malha,
    estrela,
    lugarDaEstrela,
    etapa,
    ondeVai,
    acender(t: number, colorida: boolean): void {
      ligado = t;
      for (let i = 0; i < NL; i++) {
        const atraso = (i / (NL - 1)) * 0.68;
        const k = THREE.MathUtils.smoothstep(t, atraso, atraso + 0.27);
        alvos[i].copy(repouso).lerp(colorida ? coresDoPisca[i % coresDoPisca.length] : mel, k);
      }
      pintar();
      const ke = THREE.MathUtils.smoothstep(t, 0.7, 1);
      matEstrela.color.copy(apagada).lerp(acesa, ke);
      halo.visible = ke > 0;
      halo.material.opacity = 0.55 * ke;
    },
    update(dt: number): void {
      relogio += dt;
      if (ligado >= 1) pintar();
      if (halo.visible) halo.material.opacity = 0.5 + Math.sin(relogio * 1.8) * 0.06;
    },
    fundirParado(): void {
      if (fundido) return;
      if (Object.values(estado).some((k) => k < 1)) return;
      fundido = true;
      // as pelúcias e os presentes se juntam com o resto (por material), sem nome nem etiqueta
      for (const p of pelucias) { p.name = ''; p.userData = {}; }
      fundir(parado);
    },
    dispose(): void {
      matLampadas.dispose();
      matEstrela.dispose();
      halo.material.dispose();
      for (const l of [tufos, lampadas, soquetes, contas, ...loteDasBolas, ...loteDosEnfeites]) l.malha.dispose();
    },
  };
}
