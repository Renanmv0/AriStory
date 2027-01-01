import * as THREE from 'three';
import type { AguaDoRio } from '../../core/aguaDoRio';
import { mergulhar } from '../../core/aguaDoRio';
import { coracaoQueEnche, toon } from '../../core/materials';
import { PEIXES, type Especie, type Peixe, type Poco } from '../../minigames/pescaria';
import { PALETTE as P } from '../../palette';
import { Forja, naCasca, type P3, type Pinta } from '../chaveiros/forja';
import { novaTextura } from '../texturasDeChao';
import { doPoco } from './pesqueiro';
import { NIVEL } from './planta';

/**
 * OS PEIXES DO REMANSO, os que trocam o que acharam no fundo por uma migalha (`eventos/chales/pescaria.ts`).
 *
 * Eles são vistos DE CIMA, através da água (`mergulhar`): por isso o olho mora no alto da cabeça, o rabo e as nadadeiras
 * abrem para os lados e a estampa corre pelo dorso. Cada espécie é um lote (uma cópia por peixe), e quem os faz nadar é o
 * material: o corpo ondula mais no rabo que na cabeça, na cadência de cada um.
 *
 * O desenho tem meio comprimento 1 e o nariz no `+Z`; o tamanho é o da espécie nas regras.
 */
const MAIOR = 1.32; // (de cima e de longe, no tamanho das regras o peixe vira um risquinho)

/** a nadadeira (ou o rabo): uma folha arredondada que sai do ponto e abre, com a beira mais clara */
function leque(comprido: number, largo: number, corte = 0): THREE.Shape {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(-largo * 0.3, comprido * 0.3, -largo * 0.62, comprido * 0.7, -largo * 0.42, comprido);
  s.quadraticCurveTo(0, comprido * (1.06 - corte), largo * 0.42, comprido); s.bezierCurveTo(largo * 0.62, comprido * 0.7, largo * 0.3, comprido * 0.3, 0, 0); return s;
}
interface Molde { corpo: P3; centro: P3; cor: Pinta; barriga: number; rabo: { cor: Pinta; comprido: number; largo: number; abre: number }; lado: { cor: number; comprido: number; largo: number }; dorso: number | null; olho: { ax: number; ay: number; tam: number; sono?: boolean }; extra?: (f: Forja) => void }

const VIRA = Math.PI / 2;
function montar(m: Molde): THREE.BufferGeometry {
  const f = new Forja(false), [, ry, rz] = m.corpo, [cx, cy, cz] = m.centro;
  // o corpo: um ovo que afina no rabo, com a barriga clara por baixo
  const ovo = new THREE.SphereGeometry(1, 52, 36), p = ovo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z < 0 ? 1 - 0.62 * Math.pow(-z, 1.5) : 1 - 0.12 * z * z; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } ovo.computeVertexNormals();
  const cor = m.cor; f.peca(ovo, (x, y, z) => (y < cy - ry * 0.3 ? m.barriga : typeof cor === 'number' ? cor : cor(x, y, z)), m.centro, undefined, m.corpo);
  // o rabo em duas folhas, abertas para os lados (é ele que diz para onde o peixe vai)
  const fim = cz - rz * 0.86; for (const s of [-1, 1]) f.chapa(m.rabo.cor, leque(m.rabo.comprido, m.rabo.largo, 0.12), 0.05, 0.02, [s * 0.03, cy, fim], [-VIRA + 0.12, 0, s * m.rabo.abre]);
  f.chapa(m.rabo.cor, leque(m.rabo.comprido * 0.9, m.rabo.largo * 0.8, 0.12), 0.045, 0.018, [0, cy, fim], [-VIRA - 0.75, 0, 0]);
  // as nadadeiras dos lados, e a do dorso
  for (const s of [-1, 1]) { const q = naCasca(m.centro, m.corpo, s * 1.25, -0.12, -0.03); f.chapa(m.lado.cor, leque(m.lado.comprido, m.lado.largo), 0.04, 0.016, q.onde, [-VIRA + 0.05, 0.16 * s, s * 2.08 + (s > 0 ? Math.PI : -Math.PI) * 0]); }
  if (m.dorso !== null) f.peca(new THREE.SphereGeometry(1, 14, 8), m.dorso, [cx, cy + ry * 0.86, cz - rz * 0.12], [0.1, 0, 0], [0.05, ry * 0.46, rz * 0.46]);
  // o rosto: o olho grande no alto da cabeça, com o brilho; o blush; a boquinha de beijo
  const O = m.olho; for (const s of [-1, 1]) {
    const q = naCasca(m.centro, m.corpo, s * O.ax, O.ay); f.bola(P.peixeOlho, [O.tam, O.tam * (O.sono ? 0.62 : 1.12), O.tam * 0.5], q.onde, q.giro, 14);
    if (O.sono) f.bola(typeof cor === 'number' ? cor : P.peixeBigode, [O.tam * 1.12, O.tam * 0.52, O.tam * 0.62], naCasca(m.centro, m.corpo, s * O.ax, O.ay + 0.2, 0.004).onde, q.giro, 12);
    const b = naCasca(m.centro, m.corpo, s * O.ax - 0.06, O.ay + (O.sono ? -0.02 : 0.1), O.tam * 0.42); f.bola(0xffffff, [O.tam * 0.36, O.tam * 0.36, O.tam * 0.2], b.onde, b.giro, 8);
    const c = naCasca(m.centro, m.corpo, s * (O.ax - 0.1), O.ay - 0.52, 0.004); f.bola(P.peixeBlush, [0.11, 0.075, 0.03], c.onde, c.giro, 10);
  }
  f.peca(new THREE.TorusGeometry(0.085, 0.05, 8, 14), P.peixeBoca, [cx, cy - ry * 0.02, cz + rz * 0.985], undefined, [1, 0.86, 1]);
  m.extra?.(f);
  return f.geometria();
}

const manchas = (lista: ReadonlyArray<readonly [number, number, number]>, cor: number, base: number): Pinta => (x, _y, z) => (lista.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) ? cor : base);
const MOLDES: Record<Especie, Molde> = {
  // o enxerido: redondo como uma bolota, com o chapéu dela no dorso
  bolotinha: {
    corpo: [0.66, 0.6, 0.76], centro: [0, 0, 0.12], barriga: P.peixeBolotaBarriga, cor: (x, y, z) => (y > 0.08 && z < 0.34 - Math.abs(x) * 0.28 ? P.peixeBolotaCapa : P.peixeBolota),
    rabo: { cor: P.peixeBolotaCapa, comprido: 0.52, largo: 0.52, abre: 0.5 }, lado: { cor: P.peixeBolotaBarriga, comprido: 0.42, largo: 0.36 }, dorso: null, olho: { ax: 0.74, ay: 0.5, tam: 0.15 },
    extra: (f) => { f.tubo(P.peixeBolotaCapa, [[0, 0.52, -0.02], [0, 0.72, -0.08], [0.04, 0.84, -0.2]], 0.07, 6, 7, 0.05); },
  },
  // o ligeiro: prata, fininho, de rabo vermelho
  lambari: {
    corpo: [0.36, 0.44, 0.98], centro: [0, 0, 0.06], barriga: 0xffffff, cor: (x) => (Math.abs(x) < 0.13 ? P.peixeLambariDorso : P.peixeLambari),
    rabo: { cor: P.peixeLambariCauda, comprido: 0.6, largo: 0.42, abre: 0.58 }, lado: { cor: P.peixeLambariCauda, comprido: 0.42, largo: 0.26 }, dorso: P.peixeLambariCauda, olho: { ax: 0.72, ay: 0.42, tam: 0.135 },
  },
  // a carpa: branca com as manchas de laranja, o rabo de véu
  carpa: {
    corpo: [0.46, 0.44, 0.95], centro: [0, 0, 0.08], barriga: P.peixeCarpa, cor: manchas([[0.06, 0.86, 0.27], [-0.14, 0.22, 0.34], [0.22, -0.34, 0.27], [-0.1, -0.72, 0.18]], P.peixeCarpaMancha, P.peixeCarpa),
    rabo: { cor: (_x, _y, z) => (z < -1.12 ? P.peixeCarpa : P.peixeCarpaMancha), comprido: 0.86, largo: 0.62, abre: 0.46 }, lado: { cor: P.peixeCarpa, comprido: 0.56, largo: 0.42 }, dorso: P.peixeCarpaMancha, olho: { ax: 0.72, ay: 0.4, tam: 0.12 },
    extra: (f) => { for (const s of [-1, 1]) f.tubo(P.peixeCarpaMancha, [[s * 0.12, -0.06, 0.98], [s * 0.24, -0.1, 1.08], [s * 0.36, -0.06, 1.06]], 0.024, 6, 5, 0.012); },
  },
  // o listrado: amarelo com as faixas roxas, rabo e nadadeiras cor-de-rosa
  listrado: {
    corpo: [0.44, 0.58, 0.84], centro: [0, 0, 0.1], barriga: P.peixeListrado, cor: (x, _y, z) => (Math.abs(((z + Math.abs(x) * 0.35 + 3) % 0.44) - 0.22) < 0.1 && z < 0.58 ? P.peixeListra : P.peixeListrado),
    rabo: { cor: P.peixeListradoCauda, comprido: 0.7, largo: 0.6, abre: 0.5 }, lado: { cor: P.peixeListradoCauda, comprido: 0.56, largo: 0.36 }, dorso: P.peixeListradoCauda, olho: { ax: 0.76, ay: 0.46, tam: 0.15 },
  },
  // o bigodudo: o velho do lago, de olho pesado e fio comprido
  bigode: {
    corpo: [0.58, 0.4, 0.96], centro: [0, 0, 0.08], barriga: P.peixeBigodeClaro, cor: (x, _y, z) => (z > 0.5 - Math.abs(x) * 0.3 && Math.hypot(x, z - 1.0) < 0.36 ? P.peixeBigodeClaro : P.peixeBigode),
    rabo: { cor: P.peixeBigode, comprido: 0.56, largo: 0.56, abre: 0.4 }, lado: { cor: P.peixeBigodeClaro, comprido: 0.46, largo: 0.36 }, dorso: P.peixeBigode, olho: { ax: 0.86, ay: 0.56, tam: 0.105, sono: true },
    extra: (f) => { for (const s of [-1, 1]) { f.tubo(P.peixeBigodeFio, [[s * 0.22, 0.06, 0.92], [s * 0.52, 0.12, 1.12], [s * 0.78, 0.06, 0.98], [s * 0.98, 0.1, 0.7]], 0.036, 14, 6, 0.012); f.tubo(P.peixeBigodeFio, [[s * 0.14, 0, 0.98], [s * 0.26, 0.02, 1.22], [s * 0.4, 0.05, 1.3]], 0.028, 8, 5, 0.012); f.tubo(P.peixeBigodeFio, [[s * 0.36, 0.42, 0.62], [s * 0.5, 0.47, 0.58], [s * 0.62, 0.42, 0.5]], 0.03, 6, 5, 0.02); } },
  },
};

const FUNDURA = 0.2, giroDe = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** o pulo da alegria: afunda um tico, toma impulso DENTRO d'água, sai na velocidade certa, voa solto, freia lá embaixo e volta */
const NO_AR = 0.6, ALTO = 0.62, SAIDA = (4 * ALTO) / NO_AR, MERGULHO = 0.26, RASO = FUNDURA + MERGULHO, IMPULSO = (2 * RASO) / SAIDA, DESCE = 0.42;
export const PULO = { de: 0.35, sai: 0.35 + DESCE + IMPULSO, entra: 0.35 + DESCE + IMPULSO + NO_AR, ate: 0.35 + 2 * DESCE + 2 * IMPULSO + NO_AR } as const;
export const alturaDoPulo = (t: number): number => {
  if (t <= PULO.de || t >= PULO.ate) return 0; const s = Math.min(t - PULO.de, PULO.ate - t); // (a volta é a ida ao contrário)
  if (s < DESCE) { const k = s / DESCE; return -MERGULHO * k * k * (3 - 2 * k); } if (s < DESCE + IMPULSO) return -MERGULHO + RASO * ((s - DESCE) / IMPULSO) ** 2;
  const k = (t - PULO.sai) / NO_AR; return FUNDURA + 4 * ALTO * k * (1 - k);
};
/** para onde o nariz aponta no pulo: 1 subindo, 0 lá no alto, -1 descendo (é a velocidade) */
const rumoDoPulo = (t: number): number => {
  if (t <= PULO.de || t >= PULO.ate) return 0; if (t > PULO.sai && t < PULO.entra) return 1 - (2 * (t - PULO.sai)) / NO_AR;
  const ida = t <= PULO.sai, s = ida ? t - PULO.de : PULO.ate - t, k = s / DESCE; return (ida ? 1 : -1) * (s < DESCE ? -0.35 * Math.sin(k * Math.PI) : (s - DESCE) / IMPULSO);
};

interface Corpo { fase: number; forca: number; giro: number; aba: number; some: number; susto: number; pop: number; nariz: number }

export class Cardume {
  readonly group = new THREE.Group();
  /** onde está o nariz de cada um, no mundo (a carga vai ali) */
  readonly nariz = new Map<number, { p: THREE.Vector3; giro: number; tam: number; y: number }>();
  private readonly lotes = {} as Record<Especie, { malha: THREE.InstancedMesh; nado: THREE.InstancedBufferAttribute }>;
  private readonly sombras: THREE.InstancedMesh; private readonly coracoes: THREE.InstancedMesh; private readonly cheio: THREE.InstancedBufferAttribute;
  private readonly corpos = new Map<number, Corpo>();

  /** `tinta`: em que água eles nadam (a Villa Koisa tem a dela, e lá eles são acesos) */
  constructor(agua: AguaDoRio, tinta: { agua?: number; luz?: number; sombra?: number; aceso?: number; tinge?: number; coracao?: { cheio: number; vazio: number; borda: number } } = {}) {
    this.group.name = 'cardume'; this.group.visible = false; const base = toon(0xffffff, { corPorVertice: true, doubleSide: true, ...(tinta.aceso ? { glow: tinta.aceso } : {}) }), mat = mergulhar(base, { nivel: NIVEL.alto, agua: tinta.agua ?? P.rioFundo, luz: tinta.luz ?? P.rioCrista, tempo: agua.uniforms.uTempo, nada: true, tinge: tinta.tinge });
    for (const e of Object.keys(MOLDES) as Especie[]) {
      const geo = montar(MOLDES[e]), n = 8, nado = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aNado', nado);
      const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.name = `peixes-${e}`; this.lotes[e] = { malha: m, nado }; this.group.add(m);
    }
    // a sombra no leito: é ela que diz que o peixe está NO MEIO da água
    const mancha = novaTextura('sombra-de-peixe', 1, (c, s) => { c.clearRect(0, 0, s, s); const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.62)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); }, 128);
    const matSombra = mergulhar(toon(tinta.sombra ?? P.rioMaisFundo, { mapa: mancha, opacity: 0.55 }), { nivel: NIVEL.alto, agua: tinta.sombra ?? P.rioMaisFundo, luz: 0x000000, tempo: agua.uniforms.uTempo }); matSombra.depthWrite = false;
    this.sombras = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matSombra, 8); this.sombras.renderOrder = 1; this.group.add(this.sombras);
    const quadro = new THREE.PlaneGeometry(2, 2); this.cheio = new THREE.InstancedBufferAttribute(new Float32Array(8), 1).setUsage(THREE.DynamicDrawUsage); quadro.setAttribute('aCheio', this.cheio);
    this.coracoes = new THREE.InstancedMesh(quadro, coracaoQueEnche(tinta.coracao ?? { cheio: P.confianca, vazio: P.confiancaVazia, borda: P.confiancaBorda }), 8); this.coracoes.renderOrder = 800; this.group.add(this.coracoes);
    for (const m of [...Object.values(this.lotes).map((l) => l.malha), this.sombras, this.coracoes]) { m.frustumCulled = false; m.userData.semSombra = true; m.castShadow = m.receiveShadow = false; m.count = 0; }
  }

  /** acabou a rodada: quem ainda está no poço mergulha e some no fundo */
  recolher = false;
  esquecer(): void { this.corpos.clear(); this.nariz.clear(); this.recolher = false; }
  /** o peixe encosta o nariz na cestinha: um empurrãozinho, para a frente e de volta */
  private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly e = new THREE.Euler(0, 0, 0, 'YXZ'); private readonly s = new THREE.Vector3(); private readonly p = new THREE.Vector3();

  /** `alem` é quanto o meio do poço fica mais para dentro do rio que o de sempre */
  update(peixes: readonly Peixe[], dt: number, poco: Poco, alem = 0): void {
    const conta: Record<Especie, number> = { bolotinha: 0, lambari: 0, carpa: 0, listrado: 0, bigode: 0 }, { m, q, e, s, p } = this; let i = 0;
    for (const x of peixes) {
      const j = PEIXES[x.especie], tam = j.tam * MAIOR, a = doPoco(0, 0, 0, p), rx = a.x, rz = a.z; doPoco(Math.cos(x.rumo), Math.sin(x.rumo), 0, p); const giro = Math.atan2(p.x - rx, p.z - rz);
      let c = this.corpos.get(x.n); if (!c) { c = { fase: x.n * 1.7, forca: 0.1, giro, aba: 0, some: 0, susto: 0, pop: 0, nariz: 0 }; this.corpos.set(x.n, c); }
      // nasce e some lá no escuro, encolhendo (ninguém aparece do nada no meio do poço)
      const longe = Math.abs(x.v) / poco.rv, alvoSome = this.recolher ? 0 : x.estado === 'feliz' ? 1 - THREE.MathUtils.smoothstep(longe, 1.35, 1.58) : 1 - THREE.MathUtils.smoothstep(longe, 1.3, 1.62); c.some += (alvoSome - c.some) * (1 - Math.exp(-dt * (this.recolher ? 2.6 : 6)));
      const vira = giroDe(giro - c.giro); c.giro = giro; c.aba += (THREE.MathUtils.clamp((vira / Math.max(dt, 0.004)) * 0.16, -0.5, 0.5) - c.aba) * (1 - Math.exp(-dt * 7));
      c.fase += dt * (3.4 + x.vel * 13); c.forca += (0.075 + Math.min(0.26, x.vel * 0.24) - c.forca) * (1 - Math.exp(-dt * 6));
      const pulo = x.estado === 'feliz' ? alturaDoPulo(x.t) : 0, toca = x.estado === 'trocando' ? Math.sin(Math.min(1, x.t / 0.5) * Math.PI) * 0.05 + (x.t > 0.75 ? Math.abs(Math.sin((x.t - 0.75) * 9)) * 0.03 : 0) : 0;
      c.nariz += ((x.estado === 'feliz' ? rumoDoPulo(x.t) : 0) - c.nariz) * (1 - Math.exp(-dt * 13)); const subindo = c.nariz, y = NIVEL.alto - FUNDURA - (x.especie === 'bigode' ? 0.06 : 0) + Math.sin(c.fase * 0.31 + x.n) * 0.018 + pulo;
      doPoco(x.u + alem, x.v, this.recolher ? y - (1 - c.some) * 0.35 : y, p); p.x += Math.sin(giro) * toca; p.z += Math.cos(giro) * toca;
      const k = tam * Math.max(0.0001, c.some); q.setFromEuler(e.set(-subindo * 0.95, giro, -c.aba)); m.compose(p, q, s.setScalar(k));
      const L = this.lotes[x.especie], n = conta[x.especie]++; L.malha.setMatrixAt(n, m); L.nado.setXY(n, c.fase, c.forca);
      const N = this.nariz.get(x.n) ?? { p: new THREE.Vector3(), giro: 0, tam: 0, y: 0 }; N.p.set(p.x + Math.sin(giro) * k * 1.1, p.y - k * 0.1 + subindo * k * 0.8, p.z + Math.cos(giro) * k * 1.1); N.giro = giro; N.tam = c.some; N.y = p.y; this.nariz.set(x.n, N);
      m.compose(p.setY(NIVEL.alto - 0.62), q.setFromEuler(e.set(0, giro, 0)), s.set(k * 1.5, 1, k * 2.7).multiplyScalar(1 - pulo * 0.5)); this.sombras.setMatrixAt(i, m);
      // o coração (enchendo enquanto ele confia), o "!" do susto, e o pulinho do coração cheio
      c.susto = x.estado === 'assustado' && x.t < 0.9 ? 1 : 0; const mostra = c.susto ? Math.min(1, x.t * 9) * (x.t > 0.7 ? (0.9 - x.t) * 5 : 1) : x.estado === 'feliz' ? Math.max(0, 1 - x.t * 1.6) : x.confianca > 0.04 && x.estado !== 'passeando' ? 1 : 0;
      c.pop += (mostra - c.pop) * (1 - Math.exp(-dt * 11)); const bate = x.estado === 'trocando' ? 1.12 + Math.sin(x.t * 9) * 0.08 : 1; m.compose(p.set(p.x, y + 0.34 + j.tam * 0.7 + (x.estado === 'feliz' ? x.t * 0.4 : 0), p.z), q.identity(), s.setScalar(c.pop * 0.125 * bate)); this.coracoes.setMatrixAt(i, m); this.cheio.setX(i, c.susto ? -1 : x.estado === 'vindo' || x.estado === 'trocando' || x.estado === 'feliz' ? 1 : x.confianca); i++;
    }
    for (const n of this.corpos.keys()) if (!peixes.some((x) => x.n === n)) { this.corpos.delete(n); this.nariz.delete(n); }
    for (const [esp, L] of Object.entries(this.lotes) as Array<[Especie, { malha: THREE.InstancedMesh; nado: THREE.InstancedBufferAttribute }]>) { L.malha.count = conta[esp]; L.malha.instanceMatrix.needsUpdate = true; L.nado.needsUpdate = true; }
    this.sombras.count = this.coracoes.count = i; this.sombras.instanceMatrix.needsUpdate = this.coracoes.instanceMatrix.needsUpdate = this.cheio.needsUpdate = true; (this.coracoes.material as THREE.ShaderMaterial).uniforms.uTempo.value += dt;
  }
}

/** um peixe só, em pé no retrato (o teste e a foto de perto) */
export const peixeParado = (e: Especie): THREE.Mesh => new THREE.Mesh(montar(MOLDES[e]), toon(0xffffff, { corPorVertice: true, doubleSide: true }));
