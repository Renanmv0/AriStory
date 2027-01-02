import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { brilhoEmLote, flat, toon } from '../../core/materials';
import { galho } from '../halloween/casinhaDaAbobora';
import { pocaDeLuz } from '../furniture';
import { CARTINHAS, miniaturaDaCartinha, type Cartinha } from '../../eventos/natal/cartinhasDaArvore';

/*
 * A ÁRVORE DOS DESEJOS da ceia (docs/NATAL.md §1.9). Uma árvore de inverno sem folha — o tronco torto, os galhos
 * abrindo em taça e a neve deitada em cima de cada um —, com um pisca miudinho pelos galhos e as CARTINHAS da turma
 * penduradas por um barbante, cada uma balançando no seu tempo. No pé, o montinho de neve e a caixinha de correio.
 *
 * O peso: o tronco e os galhos são UMA malha (a `galho()` de cada um, juntada), a neve outra, as lampadinhas e os
 * halos dois lotes, e as dezenove cartinhas UMA malha refeita a cada quadro (o barbante, a frente com o desenho da
 * cartinha num atlas só e o verso liso) — balançar por vértice é mais barato que dezenove desenhos.
 */

/** onde ela mora na ceia (era o pinheiro da festa da direita) e o meio da copa, para a câmera */
export const ARVORE_DOS_DESEJOS = { x: 6.45, z: -3.65, copa: 1.6, raio: 1.35 } as const;

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** um sorteio com semente (a mesma árvore toda vez) */
function sorteio(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface Galho {
  pontos: THREE.Vector3[];
  r0: number;
  r1: number;
}

/** o tamanho da cartinha pendurada (de pé), em metros */
const LARGURA = 0.17, ALTURA = 0.225;
/** o atlas: cinco colunas de quatro, cada cartinha em 240 × 320 (a vigésima casa é o verso e o barbante) */
const COLS = 5, LINHAS = 4, CW = 240, CH = 320;

interface Pendurada {
  k: Cartinha;
  /** onde o barbante se prende, no quadro da árvore */
  prende: THREE.Vector3;
  fio: number;
  giro: number;
  fase: number;
  passo: number;
  /** 0 a 1: o destaque (a cartinha que a dupla vai ler cresce e vira para a câmera) */
  destaque: number;
}

export class ArvoreDosDesejos {
  readonly group = new THREE.Group();
  /** as cartinhas: uma malha só (o clique acha a mais perto do ponto) */
  readonly cartinhas: THREE.Mesh;
  private readonly penduradas: Pendurada[] = [];
  private readonly posicoes: Float32Array;
  private readonly normais: Float32Array;
  private readonly halos: THREE.InstancedMesh;
  private readonly corDosHalos: THREE.Color[] = [];
  private tempo = 0;
  private alvo: number | null = null;
  /** para onde a cartinha destacada vira (o giro no quadro da árvore) */
  private giroDoDestaque = 0;
  /** para onde a cartinha destacada se adianta (no quadro da árvore, já na distância: sai da frente dos galhos) */
  private readonly avanco = new THREE.Vector3();
  private readonly atlas: THREE.CanvasTexture;

  constructor() {
    this.group.userData.peca = 'arvore-dos-desejos';
    const r = sorteio(1912);
    // ------------------------------------------------------------ os galhos
    const galhos: Galho[] = [];
    const pontas: { p: THREE.Vector3; dir: THREE.Vector3 }[] = [];
    // o tronco: torto e engrossando no pé
    const tronco: Galho = { pontos: [v(0, -0.05, 0), v(0.05, 0.45, 0.03), v(-0.04, 0.85, 0.06), v(0.02, 1.15, 0)], r0: 0.17, r1: 0.1 };
    galhos.push(tronco);
    // as raízes, saindo para o montinho
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      galhos.push({ pontos: [v(0, 0.22, 0), v(Math.cos(a) * 0.22, 0.08, Math.sin(a) * 0.22), v(Math.cos(a) * 0.4, -0.04, Math.sin(a) * 0.4)], r0: 0.09, r1: 0.035 });
    }
    // os braços abrindo em taça, cada um com os seus galhinhos
    const BRACOS = 6;
    for (let i = 0; i < BRACOS; i++) {
      const a = (i / BRACOS) * Math.PI * 2 + (r() - 0.5) * 0.5;
      const sobe = 0.95 + r() * 0.25, abre = 0.85 + r() * 0.3;
      const base = v(0.02, 1.05 + r() * 0.12, 0);
      const meio = v(Math.cos(a) * abre * 0.45, base.y + sobe * 0.5, Math.sin(a) * abre * 0.45);
      const fim = v(Math.cos(a) * abre, base.y + sobe, Math.sin(a) * abre);
      galhos.push({ pontos: [base, meio, fim], r0: 0.075, r1: 0.03 });
      // os galhinhos: saem de dois pontos do braço e abrem para os lados
      for (const t of [0.45, 0.8]) {
        const de = new THREE.CatmullRomCurve3([base, meio, fim]).getPointAt(t);
        for (const lado of [-1, 1]) {
          const b = a + lado * (0.55 + r() * 0.35);
          const comprido = 0.35 + r() * 0.3;
          const ate = v(de.x + Math.cos(b) * comprido, de.y + 0.12 + r() * 0.25, de.z + Math.sin(b) * comprido);
          const dobra = de.clone().lerp(ate, 0.5).add(v(0, 0.06, 0));
          galhos.push({ pontos: [de, dobra, ate], r0: 0.032, r1: 0.012 });
          pontas.push({ p: ate, dir: ate.clone().sub(de).normalize() });
        }
      }
      pontas.push({ p: fim, dir: fim.clone().sub(meio).normalize() });
    }
    // o tronco e os galhos: uma malha (a casca)
    const casca = mergeGeometries(galhos.map((g) => galho(g.pontos, g.r0, g.r1, 10, 6)), false)!;
    const madeira = new THREE.Mesh(casca, toon(P.troncoEscuro));
    madeira.name = 'galhos-da-arvore-dos-desejos';
    this.group.add(madeira);
    // a neve deitada em cima de cada galho: a mesma curva meio raio acima, mais fina (só o alto aparece)
    const neve = mergeGeometries(
      galhos.slice(6).map((g) => galho(g.pontos.map((p, i) => p.clone().add(v(0, (i === 0 ? g.r0 : g.r1) * 0.55 + 0.006, 0))), g.r0 * 0.78, g.r1 * 0.7, 10, 6)),
      false,
    )!;
    this.group.add(new THREE.Mesh(neve, toon(P.neveFofa)));
    // o montinho de neve do pé
    const monte = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(P.neveFofa));
    monte.scale.set(0.82, 0.2, 0.78);
    monte.position.y = -0.04;
    this.group.add(monte);

    // ------------------------------------------------------------ o pisca pelos galhos
    const pontosDeLuz: THREE.Vector3[] = [];
    for (const g of galhos.slice(6)) {
      const curva = new THREE.CatmullRomCurve3(g.pontos);
      const n = Math.max(2, Math.round(curva.getLength() / 0.16));
      for (let i = 1; i < n; i++) pontosDeLuz.push(curva.getPointAt(i / n).add(v(0, 0.025, 0)));
    }
    const cores = [P.luzinhaQuente, P.luzinhaRosa, P.luzinhaAgua];
    const lampadas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), flat(0xffffff), pontosDeLuz.length);
    this.halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.85), pontosDeLuz.length);
    const m = new THREE.Matrix4(), cor = new THREE.Color();
    pontosDeLuz.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      lampadas.setMatrixAt(i, m);
      lampadas.setColorAt(i, cor.setHex(cores[i % 3]));
      m.makeScale(0.13, 0.13, 0.13).setPosition(p);
      this.halos.setMatrixAt(i, m);
      const c = new THREE.Color(cores[i % 3]);
      this.corDosHalos.push(c);
      this.halos.setColorAt(i, c);
    });
    lampadas.name = 'pisca-da-arvore-dos-desejos';
    this.halos.name = 'halos-da-arvore-dos-desejos';
    this.halos.userData.semSombra = true;
    lampadas.userData.semSombra = true;
    this.halos.frustumCulled = false;
    this.group.add(lampadas, this.halos);
    // a luz morna no chão em volta (o pisca e as cartinhas)
    const poca = pocaDeLuz(1.9, P.luzDasLanternas, 0.28);
    poca.position.y = 0.02;
    this.group.add(poca);

    // ------------------------------------------------------------ a caixinha de correio dos desejos
    this.group.add(caixinhaDeCorreio());

    // ------------------------------------------------------------ as cartinhas
    // onde pendurar: as pontas dos galhinhos e uns pontos no meio dos braços, espalhados (nenhum a menos de 32 cm de
    // outro), e as de frente para a câmera de sempre (+x, +z) primeiro
    const candidatos: THREE.Vector3[] = [];
    for (const p of pontas) candidatos.push(p.p.clone().addScaledVector(p.dir, -0.05));
    for (const g of galhos.slice(6)) {
      const curva = new THREE.CatmullRomCurve3(g.pontos);
      for (const t of [0.5, 0.75]) candidatos.push(curva.getPointAt(t));
    }
    const frente = new THREE.Vector2(0.7, 0.7);
    candidatos.sort((a, b) => frente.dot(new THREE.Vector2(b.x, b.z).normalize()) - frente.dot(new THREE.Vector2(a.x, a.z).normalize()));
    const escolhidos: THREE.Vector3[] = [];
    for (const c of candidatos) {
      if (escolhidos.length >= CARTINHAS.length) break;
      if (c.y < 1.15 || c.y > 2.3) continue;
      if (escolhidos.some((e) => e.distanceTo(c) < 0.32)) continue;
      escolhidos.push(c);
    }
    for (const c of candidatos) {
      if (escolhidos.length >= CARTINHAS.length) break;
      if (!escolhidos.includes(c) && !escolhidos.some((e) => e.distanceTo(c) < 0.22)) escolhidos.push(c);
    }
    CARTINHAS.forEach((k, i) => {
      const prende = escolhidos[i % escolhidos.length];
      this.penduradas.push({
        k, prende, fio: 0.1 + r() * 0.14, giro: Math.atan2(prende.x, prende.z) + (r() - 0.5) * 0.5,
        fase: r() * Math.PI * 2, passo: 0.9 + r() * 0.6, destaque: 0,
      });
    });
    // o atlas das cartinhas (e o verso e o barbante na última casa)
    const tela = document.createElement('canvas');
    tela.width = COLS * CW;
    tela.height = LINHAS * CH;
    const c = tela.getContext('2d')!;
    CARTINHAS.forEach((k, i) => {
      c.save();
      c.translate((i % COLS) * CW, Math.floor(i / COLS) * CH);
      c.scale(CW / 600, CH / 800);
      miniaturaDaCartinha(c, k);
      c.restore();
    });
    c.fillStyle = '#f4ead6';
    c.fillRect(4 * CW, 3 * CH, CW, CH);
    c.fillStyle = '#b08a5a';
    c.fillRect(4 * CW + CW * 0.75, 3 * CH + CH * 0.75, CW * 0.25, CH * 0.25);
    this.atlas = new THREE.CanvasTexture(tela);
    this.atlas.colorSpace = THREE.SRGBColorSpace;
    this.atlas.anisotropy = 4;
    // a malha: por cartinha, o barbante (4), a frente (4) e o verso (4)
    const n = this.penduradas.length;
    this.posicoes = new Float32Array(n * 12 * 3);
    this.normais = new Float32Array(n * 12 * 3);
    const uv = new Float32Array(n * 12 * 2);
    const indices: number[] = [];
    const casa = (col: number, lin: number, u: number, w: number): [number, number] => [(col + u) / COLS, 1 - (lin + w) / LINHAS];
    this.penduradas.forEach((_p, i) => {
      const col = i % COLS, lin = Math.floor(i / COLS), b = i * 12;
      const uvs: [number, number][] = [
        // o barbante: o pedaço de barbante da última casa
        casa(4, 3, 0.8, 0.8), casa(4, 3, 0.95, 0.8), casa(4, 3, 0.8, 0.95), casa(4, 3, 0.95, 0.95),
        // a frente: o alto-esquerdo, o alto-direito, o baixo-esquerdo, o baixo-direito
        casa(col, lin, 0, 0), casa(col, lin, 1, 0), casa(col, lin, 0, 1), casa(col, lin, 1, 1),
        // o verso: o papel liso
        casa(4, 3, 0.1, 0.1), casa(4, 3, 0.6, 0.1), casa(4, 3, 0.1, 0.6), casa(4, 3, 0.6, 0.6),
      ];
      uvs.forEach(([u, w], j) => { uv[(b + j) * 2] = u; uv[(b + j) * 2 + 1] = w; });
      // o barbante e a frente viram para +Z local; o verso, ao contrário
      indices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      indices.push(b + 1, b + 3, b, b, b + 3, b + 2);
      indices.push(b + 4, b + 6, b + 5, b + 5, b + 6, b + 7);
      indices.push(b + 8, b + 10, b + 9, b + 9, b + 10, b + 11);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.posicoes, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal', new THREE.BufferAttribute(this.normais, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(indices);
    this.cartinhas = new THREE.Mesh(geo, toon(0xffffff, { mapa: this.atlas }));
    this.cartinhas.name = 'cartinhas-da-arvore-dos-desejos';
    this.cartinhas.frustumCulled = false;
    this.group.add(this.cartinhas);
    this.montarCartinhas();
    geo.boundingSphere = new THREE.Sphere(v(0, 1.6, 0), 1.6);
    geo.boundingBox = new THREE.Box3(v(-1.5, 0.6, -1.5), v(1.5, 2.6, 1.5));
  }

  /** quantas cartinhas estão penduradas */
  get quantas(): number {
    return this.penduradas.length;
  }

  /** a ficha da cartinha `i` */
  cartinha(i: number): Cartinha {
    return this.penduradas[i].k;
  }

  /** o meio da cartinha `i` no mundo (onde a dica do mouse aparece, e para onde a câmera olha) */
  meioDaCartinha(i: number, alvo = new THREE.Vector3()): THREE.Vector3 {
    const b = i * 12 + 4;
    alvo.set(0, 0, 0);
    for (let j = 0; j < 4; j++) alvo.add(v(this.posicoes[(b + j) * 3], this.posicoes[(b + j) * 3 + 1], this.posicoes[(b + j) * 3 + 2]));
    alvo.multiplyScalar(0.25);
    return this.group.localToWorld(alvo);
  }

  /** a cartinha mais perto de um ponto do mundo (o clique) */
  maisPerto(p: THREE.Vector3): number {
    let melhor = 0, d = Infinity;
    const q = new THREE.Vector3();
    for (let i = 0; i < this.penduradas.length; i++) {
      const dd = this.meioDaCartinha(i, q).distanceTo(p);
      if (dd < d) { d = dd; melhor = i; }
    }
    return melhor;
  }

  /** a cartinha `i` cresce e vira para `olhar` (um ponto do mundo: a câmera), ou nenhuma (`null`) */
  destacar(i: number | null, olhar?: THREE.Vector3): void {
    this.alvo = i;
    if (i !== null && olhar) {
      const p = this.group.worldToLocal(olhar.clone());
      const prende = this.penduradas[i].prende;
      this.giroDoDestaque = Math.atan2(p.x - prende.x, p.z - prende.z);
      this.avanco.set(p.x - prende.x, 0, p.z - prende.z).normalize().multiplyScalar(0.3);
    }
  }

  update(dt: number): void {
    this.tempo += dt;
    for (const p of this.penduradas) {
      const quer = this.alvo !== null && this.penduradas[this.alvo] === p ? 1 : 0;
      p.destaque += (quer - p.destaque) * Math.min(1, dt * 4);
    }
    this.montarCartinhas();
    // o pisca respira devagar, cada lâmpada no seu tempo
    const c = new THREE.Color();
    for (let i = 0; i < this.corDosHalos.length; i++) {
      const k = 0.55 + 0.45 * Math.sin(this.tempo * 1.6 + i * 2.3);
      this.halos.setColorAt(i, c.copy(this.corDosHalos[i]).multiplyScalar(k));
    }
    if (this.halos.instanceColor) this.halos.instanceColor.needsUpdate = true;
  }

  /** refaz a malha das cartinhas: cada uma pendurada no barbante, balançando e girando de leve */
  private montarCartinhas(): void {
    const t = this.tempo;
    const pos = this.posicoes, nor = this.normais;
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    const ponto = new THREE.Vector3(), normal = new THREE.Vector3(), prende = new THREE.Vector3();
    this.penduradas.forEach((p, i) => {
      const d = p.destaque;
      const balanca = (1 - d * 0.85) * (Math.sin(t * p.passo + p.fase) * 0.16 + Math.sin(t * p.passo * 2.3 + p.fase) * 0.05);
      // o giro em volta do barbante: o de sempre, ou o da câmera quando destacada (o caminho mais curto)
      let giro = p.giro + Math.sin(t * 0.7 + p.fase) * 0.25 * (1 - d);
      if (d > 0) {
        let delta = this.giroDoDestaque - giro;
        delta = Math.atan2(Math.sin(delta), Math.cos(delta));
        giro += delta * d;
      }
      e.set(balanca, giro, 0, 'YXZ');
      q.setFromEuler(e);
      const escala = 1 + d * 0.45;
      const fio = p.fio;
      const w = (LARGURA * escala) / 2, h = ALTURA * escala;
      // os doze cantos no quadro da cartinha (o +Y para cima, o barbante saindo do alto), e girados
      const cantos: [number, number, number][] = [
        [-0.004, 0, 0], [0.004, 0, 0], [-0.004, -fio, 0], [0.004, -fio, 0],
        [-w, -fio, 0.002], [w, -fio, 0.002], [-w, -fio - h, 0.002], [w, -fio - h, 0.002],
        [w, -fio, -0.002], [-w, -fio, -0.002], [w, -fio - h, -0.002], [-w, -fio - h, -0.002],
      ];
      const b = i * 12;
      normal.set(0, 0, 1).applyQuaternion(q);
      // destacada, ela desce um tico e vem para a frente, puxando o barbante (o alto dele fica preso no galho)
      prende.copy(p.prende).addScaledVector(this.avanco, d).add(v(0, -0.08 * d, 0));
      cantos.forEach(([x, y, z], j) => {
        ponto.set(x, y, z).applyQuaternion(q).add(j < 2 ? p.prende : prende);
        pos[(b + j) * 3] = ponto.x; pos[(b + j) * 3 + 1] = ponto.y; pos[(b + j) * 3 + 2] = ponto.z;
        const s = j >= 8 ? -1 : 1;
        nor[(b + j) * 3] = normal.x * s; nor[(b + j) * 3 + 1] = normal.y * s; nor[(b + j) * 3 + 2] = normal.z * s;
      });
    });
    const g = this.cartinhas?.geometry;
    if (g) {
      g.getAttribute('position').needsUpdate = true;
      g.getAttribute('normal').needsUpdate = true;
    }
  }

  dispose(): void {
    this.atlas.dispose();
  }
}

/** a caixinha de correio dos desejos, no pé da árvore (de frente para a câmera de sempre) */
function caixinhaDeCorreio(): THREE.Group {
  const g = new THREE.Group();
  g.position.set(0.95, 0, 0.75);
  g.rotation.y = 0.6;
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.82, 8), toon(P.troncoEscuro));
  poste.position.y = 0.41;
  g.add(poste);
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.26), toon(P.papaiNoelVeludo));
  corpo.position.y = 0.92;
  g.add(corpo);
  // o teto em arco e a neve em cima
  const teto = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.36, 14, 1, false, 0, Math.PI), toon(P.papaiNoelVeludo));
  teto.rotation.z = Math.PI / 2;
  teto.rotation.y = Math.PI / 2;
  teto.position.y = 1.04;
  teto.scale.set(1, 1, 1);
  g.add(teto);
  const neve = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(P.neveFofa));
  neve.scale.set(0.2, 0.06, 0.15);
  neve.position.y = 1.125;
  g.add(neve);
  // a boca de pôr cartinha e o friso dourado
  const boca = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.01), toon(P.bocaDoCorreio));
  boca.position.set(0, 0.97, 0.131);
  g.add(boca);
  const friso = new THREE.Mesh(new THREE.BoxGeometry(0.352, 0.02, 0.272), toon(P.fivelaDourada));
  // o friso abraça o pé da caixa sem a face de baixo no plano da dela (as duas em 0,80 brigavam)
  friso.position.y = 0.815;
  g.add(friso);
  // uma cartinha saindo pela metade
  const carta = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.004), toon(P.papelDaCartinha));
  carta.position.set(0.02, 1.0, 0.132);
  carta.rotation.x = -0.4;
  g.add(carta);
  return g;
}
