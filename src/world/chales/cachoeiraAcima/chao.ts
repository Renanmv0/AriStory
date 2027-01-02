import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../../../core/materials';
import type { Vento } from '../../../core/shaders';
import { PALETTE as P } from '../../../palette';
import { sorteio } from '../../texturasDeChao';
import { arbusto, betula, capim, copa, florDoMato, pinheiroAlto, samambaia, tingir } from '../floresta';
import { PINTADA, geoPedra, pintada, v3 } from '../kit';
import { DEGRAU, LoteVivo, naConta } from './medidas';

/**
 * O CHÃO DA SUBIDA: as LAJES de descanso (sete pedras de pisar, uma por casa, com musgo nas juntas), o BARRANCO dos dois
 * lados, as pedras da beira por onde os troncos somem, e a mata, que muda com a altura (`zonas.ts`). Tudo é lote refeito
 * só quando a janela de fileiras anda, e o enfeite de cada fileira sai de uma conta: ele é sempre o mesmo.
 */

// ================================================================== a laje

/** sete pedras de pisar, a de cada casa com o contorno dela, e as duas pontas que entram na beira. O piso em `y = 0` */
export function geoLaje(semente: number): THREE.BufferGeometry {
  const rnd = sorteio(semente * 131 + 5), partes: THREE.BufferGeometry[] = [], claro = new THREE.Color(P.subidaLajeClara), base = new THREE.Color(P.subidaLaje), escura = new THREE.Color(P.subidaLajeEscura), musgo = new THREE.Color(P.musgo), musgoClaro = new THREE.Color(P.musgoClaro);
  const pedra = (x: number, meia: number, funda: number): void => {
    // o contorno: um retângulo de quina comida, cada canto puxado um tico
    const s = new THREE.Shape(), q = 0.16 + rnd() * 0.1, j = (): number => (rnd() - 0.5) * 0.1, pts: Array<[number, number]> = [[-meia + q, -funda], [meia - q, -funda], [meia, -funda + q], [meia, funda - q], [meia - q, funda], [-meia + q, funda], [-meia, funda - q], [-meia, -funda + q]].map(([a, b]) => [a + j(), b + j()]);
    pts.forEach(([a, b], i) => { const [c, d] = pts[(i + 1) % 8], mx = (a + c) / 2, my = (b + d) / 2; if (i === 0) s.moveTo((pts[7][0] + a) / 2, (pts[7][1] + b) / 2); s.quadraticCurveTo(a, b, mx, my); }); s.closePath();
    const alto = 0.02 + rnd() * 0.025, g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.045, bevelSegments: 1, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(x, -0.29 + alto, 0), tom = rnd(), verde = rnd() < 0.42 ? 0.3 + rnd() * 0.5 : 0, lado = rnd() * 6.28;
    partes.push(tingir(g, (p, f, c) => {
      const n = Math.sin(p.x * 5.1 + semente) * Math.cos(p.z * 6.3 + semente * 2) * 0.5 + 0.5; c.copy(base).lerp(tom > 0.5 ? claro : escura, Math.abs(tom - 0.5) * 0.9 + (f % 3) * 0.03);
      if (p.y < -0.07) c.lerp(escura, 0.55); else if (verde && Math.cos(lado) * (p.x - x) + Math.sin(lado) * p.z > 0.32 - verde * 0.4) c.copy(musgo).lerp(musgoClaro, 0.35 + n * 0.5);
    }));
  };
  for (let c = 0; c < 7; c++) pedra((c - 3) * 1.3 + (rnd() - 0.5) * 0.05, 0.585 + rnd() * 0.03, 0.55 + rnd() * 0.05);
  pedra(-4.95, 0.42, 0.52); pedra(4.95, 0.42, 0.52);
  // o miolo: a pedra escura e molhada por baixo das juntas, e a cara dela por onde a queda escorre
  partes.push(tingir(new THREE.BoxGeometry(10.6, 0.16, 1.02, 12, 1, 1).translate(0, -0.17, -0.02), (p, _f, c) => c.copy(escura).lerp(musgo, 0.25 + 0.2 * Math.sin(p.x * 3))));
  const g = mergeGeometries(partes); g.computeVertexNormals(); return g;
}

// ================================================================== o barranco

/** a faixa do barranco de UMA fileira, do lado direito (o esquerdo é o espelho): sobe da pedra da beira para a mata */
function geoBarranco(lado: 1 | -1): THREE.BufferGeometry {
  const xs = [4.95, 5.35, 6.0, 7.0, 8.4, 10.2, 12.6, 16, 21, 28], ys = [-0.5, 0.18, 0.5, 0.86, 1.2, 1.52, 1.95, 2.6, 3.8, 5.6], pos: number[] = [], idx: number[] = [], N = xs.length;
  for (let k = 0; k <= 2; k++) xs.forEach((x, i) => { const t = k / 2; pos.push(x * lado, ys[i] + (t - 0.5) * DEGRAU.alto, (0.5 - t) * DEGRAU.fundo); });
  for (let k = 0; k < 2; k++) for (let i = 0; i < N - 1; i++) { const a = k * N + i, b = a + N; if (lado > 0) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** o relevo miúdo do barranco, a mesma conta no shader e no lugar das plantas */
const relevo = (x: number, z: number): number => (Math.sin(x * 0.83 + z * 0.37) * Math.cos(z * 0.61 - x * 0.29) + Math.sin(z * 0.23 + x * 0.17) * 0.7) * 0.34;
const PLANO_X = [4.95, 5.35, 6.0, 7.0, 8.4, 10.2, 12.6, 16, 21, 28], PLANO_Y = [-0.5, 0.18, 0.5, 0.86, 1.2, 1.52, 1.95, 2.6, 3.8, 5.6];
/** a altura do barranco em cima da linha da escada, a `x` do meio */
export function noBarranco(x: number, z: number): number {
  const a = Math.abs(x); let i = 0; while (i < PLANO_X.length - 2 && a > PLANO_X[i + 1]) i++; const k = Math.min(1, Math.max(0, (a - PLANO_X[i]) / (PLANO_X[i + 1] - PLANO_X[i])));
  return -z / DEGRAU.fundo * DEGRAU.alto + PLANO_Y[i] + (PLANO_Y[i + 1] - PLANO_Y[i]) * k + relevo(x, z) * Math.min(1, Math.max(0, (a - 5.2) / 1.6));
}
/** o material do barranco: a grama em dois tons de mancha, o relevo do mundo, e a cor da zona na cópia */
function grama(): THREE.MeshToonMaterial {
  const mat = toon(0xffffff).clone();
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGrama;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 w = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz; float k = clamp((abs(w.x) - 5.2) / 1.6, 0.0, 1.0);
        transformed.y += (sin(w.x * 0.83 + w.z * 0.37) * cos(w.z * 0.61 - w.x * 0.29) + sin(w.z * 0.23 + w.x * 0.17) * 0.7) * 0.34 * k; vGrama = w.xz; }`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGrama;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 g = vGrama; float a = sin(g.x * 1.9 + sin(g.y * 1.3) * 1.4) * sin(g.y * 1.7 + sin(g.x * 1.1) * 1.6), b = sin(g.x * 5.3 + g.y * 3.7) * sin(g.y * 6.1 - g.x * 2.3);
        diffuseColor.rgb *= 1.0 + smoothstep(0.1, 0.16, a) * 0.09 - smoothstep(0.42, 0.5, b) * 0.055; }`);
  };
  mat.customProgramCacheKey = () => 'grama-da-subida';
  return mat;
}

// ================================================================== as plantas de cada altura

/** o BAMBU: seis colmos com os nós, abrindo em leque, e as folhas em pincel no alto (~6 m) */
export function bambu(semente: number): THREE.BufferGeometry {
  const rnd = sorteio(semente * 77 + 3), partes: THREE.BufferGeometry[] = [], verde = new THREE.Color(P.subidaBambu), claro = new THREE.Color(P.subidaBambuClaro), folha = new THREE.Color(P.subidaBambuFolha), pos: number[] = [];
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05 + rnd(), d = 0.12 + rnd() * 0.42, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 4.4 + rnd() * 2.2, tx = Math.cos(a) * (0.5 + rnd() * 0.7), tz = Math.sin(a) * (0.5 + rnd() * 0.7), r = 0.05 + rnd() * 0.02, NOS = 9, em = (t: number): [number, number, number] => [x + tx * t * t, h * t, z + tz * t * t];
    for (let i = 0; i < NOS; i++) {
      const [ax, ay, az] = em(i / NOS), [bx, by, bz] = em((i + 1) / NOS), g = new THREE.CylinderGeometry(r * 0.92, r * 0.86, by - ay, 6, 1, true).translate(0, (by - ay) / 2, 0), p = g.attributes.position as THREE.BufferAttribute;
      for (let v = 0; v < p.count; v++) { const q = p.getY(v) / (by - ay); p.setXYZ(v, p.getX(v) + ax + (bx - ax) * q, p.getY(v) + ay, p.getZ(v) + az + (bz - az) * q); }
      partes.push(tingir(g, (q, _f, c) => c.copy(verde).lerp(claro, 0.25 + (i % 2) * 0.12 + ((q.y - ay) / (by - ay) < 0.12 ? 0.45 : 0))));
      if (i > 3) for (let f = 0; f < 4; f++) { const b = rnd() * 6.28, L = 0.42 + rnd() * 0.3, w = 0.055, cx = Math.cos(b), cz = Math.sin(b), px = bx + cx * L, py = by - 0.08 - rnd() * 0.2, pz = bz + cz * L, mx = bx + cx * L * 0.45, mz = bz + cz * L * 0.45, my = by + 0.05; pos.push(bx, by, bz, mx - cz * w, my, mz + cx * w, px, py, pz, bx, by, bz, px, py, pz, mx + cz * w, my, mz - cx * w); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); partes.push(tingir(g, (_p, f, c) => c.copy(folha).lerp(claro, ((f * 7) % 5) * 0.12))); return mergeGeometries(partes);
}
/** a árvore de COPA COLORIDA (o bordo da tarde, a cerejeira da aurora): o tronco torto e as nuvens de folha (~4,6 m) */
export function arvoreDeCopa(cores: readonly [number, number, number], semente: number): THREE.BufferGeometry {
  const casca = new THREE.Color(P.casaca), escura = new THREE.Color(P.chaleToraEscura), galho = (a: THREE.Vector3, b: THREE.Vector3, m: THREE.Vector3, r: number): THREE.BufferGeometry => { const curva = new THREE.QuadraticBezierCurve3(a, m, b), g = new THREE.TubeGeometry(curva, 6, r, 6), p = g.attributes.position as THREE.BufferAttribute, k = v3(0, 0, 0), q = v3(0, 0, 0); for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 7) / 6; curva.getPointAt(Math.min(1, t), k); q.fromBufferAttribute(p, i).sub(k).multiplyScalar(1.3 - t * 0.75).add(k); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return tingir(g, (_v, f, c) => c.copy(casca).lerp(escura, (f % 3) * 0.22)); };
  return mergeGeometries([
    galho(v3(0, -0.2, 0), v3(0.35, 2.6, 0.1), v3(-0.35, 1.3, 0), 0.19), galho(v3(0.02, 1.5, 0), v3(-1.0, 2.9, 0.2), v3(-0.5, 1.9, 0.1), 0.1), galho(v3(0.1, 1.8, 0), v3(1.25, 2.9, -0.3), v3(0.7, 2.0, -0.1), 0.09),
    ...copa([[0.95, 0.35, 3.5, 0.1], [0.78, -1.0, 3.1, 0.25], [0.74, 1.25, 3.05, -0.3], [0.6, -0.3, 3.0, 0.75], [0.6, 0.55, 2.95, -0.8], [0.55, 0.1, 4.25, 0]], 230, 0.27, cores, semente),
  ]);
}
/** a LANTERNA DE PEDRA da noite: o pé, a casinha de luz e o chapéu de telha (~1,3 m). A luz mora em `y = 0,86` */
export function lanternaDePedra(): THREE.BufferGeometry {
  const pedra = P.subidaLanterna, sombra = P.chalePedraEscura, luz = P.subidaLuz, partes = [
    pintada(new THREE.CylinderGeometry(0.2, 0.27, 0.16, 6).translate(0, 0.02, 0), sombra), pintada(new THREE.CylinderGeometry(0.085, 0.11, 0.52, 6).translate(0, 0.34, 0), pedra), pintada(new THREE.CylinderGeometry(0.26, 0.15, 0.12, 6).translate(0, 0.63, 0), pedra),
    pintada(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 6).translate(0, 0.84, 0), luz), pintada(new THREE.CylinderGeometry(0.09, 0.4, 0.2, 6).translate(0, 1.09, 0), pedra), pintada(new THREE.SphereGeometry(0.07, 6, 5).translate(0, 1.23, 0), sombra),
  ];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.5236; partes.push(pintada(new THREE.BoxGeometry(0.045, 0.3, 0.045).translate(Math.sin(a) * 0.155, 0.84, Math.cos(a) * 0.155), pedra)); } return mergeGeometries(partes);
}
/** a NUVEM fofa das alturas: cinco bolotas, a barriga azulada */
export function nuvem(semente: number): THREE.BufferGeometry {
  const rnd = sorteio(semente * 41 + 2), claro = new THREE.Color(P.rioEspuma), sombra = new THREE.Color(P.subidaEspumaSombra), bolas: ReadonlyArray<readonly [number, number, number, number]> = [[0.8, 0, 0.35, 0], [0.62, -0.85, 0.18, 0.1], [0.6, 0.85, 0.2, -0.05], [0.42, -1.45, 0.05, 0], [0.45, 1.42, 0.04, 0.05], [0.5, 0.25, 0.1, 0.5]];
  return mergeGeometries(bolas.map(([r, x, y, z]) => tingir(new THREE.IcosahedronGeometry(r * (0.9 + rnd() * 0.2), 2).scale(1, 0.8, 0.9).translate(x, y, z), (p, _f, c) => c.copy(sombra).lerp(claro, Math.min(1, Math.max(0, p.y * 0.9 + 0.5))))));
}

// ================================================================== o chão inteiro

export type Planta = 'pinheiro' | 'betula' | 'bambu' | 'bordo' | 'cerejeira' | 'lanterna' | 'nuvem';
export interface CoresDoChao { grama: THREE.Color; pedra: THREE.Color; /** quanto de cada planta nesta altura (0 a 1, a soma livre) */ plantas: Partial<Record<Planta, number>>; miudas: number }

const FRENTE = 6, FUNDO = 24, TOTAL = FRENTE + FUNDO + 1;
export const JANELA = { frente: FRENTE, fundo: FUNDO, total: TOTAL } as const;

export class ChaoDaSubida {
  readonly grupo = new THREE.Group();
  private readonly lajes: LoteVivo[];
  private readonly barrancos: LoteVivo[];
  private readonly pedras: LoteVivo[];
  private readonly plantas: Record<Planta, LoteVivo>;
  private readonly miudas: { samambaia: LoteVivo; arbusto: LoteVivo; capim: LoteVivo; flor: LoteVivo };
  /** onde estão as lanternas acesas agora (o palco põe o halo) */
  readonly luzes: THREE.Vector3[] = [];
  private readonly c = new THREE.Color();
  private base = -999;

  constructor(vento: Vento) {
    const pinta = PINTADA(), verde = vento.material(0xffffff, { corPorVertice: true }), novo = (g: THREE.BufferGeometry, n: number, o: { sombra?: boolean; mat?: THREE.Material; nome?: string } = {}): LoteVivo => { const l = new LoteVivo(g, o.mat ?? pinta, n, { sombra: o.sombra, cor: true, nome: o.nome }); this.grupo.add(l.malha); return l; };
    this.lajes = [1, 2, 3].map((s) => novo(geoLaje(s), TOTAL, { nome: 'lajes' }));
    const chao = grama(); this.barrancos = ([1, -1] as const).map((l) => novo(geoBarranco(l), TOTAL + 14, { sombra: false, mat: chao, nome: 'barranco' }));
    this.pedras = [11, 23, 37].map((s) => novo(geoPedra(1, s, { achata: 0.82, musgo: 0.45 }), TOTAL * 3, { nome: 'pedras-da-beira' }));
    this.plantas = {
      pinheiro: novo(pinheiroAlto(3.1, 7.4, 1.75, 7), 90), betula: novo(betula(2.3), 40), bambu: novo(bambu(4), 90), bordo: novo(arvoreDeCopa([P.subidaBordoFundo, P.subidaBordo, P.subidaBordoClaro], 5.1), 90),
      cerejeira: novo(arvoreDeCopa([P.subidaCerejeiraFundo, P.subidaCerejeira, P.subidaCerejeiraClara], 7.7), 90), lanterna: novo(lanternaDePedra(), 24), nuvem: novo(nuvem(1), 90, { sombra: false }),
    };
    this.miudas = { samambaia: novo(samambaia(1.7), 70, { sombra: false, mat: verde }), arbusto: novo(arbusto(3.3, [P.leafDark, P.leafMid, P.leafLight]), 60), capim: novo(tingir(capim(), (p, _f, c) => c.setHex(P.leafMid).lerp(this.c.setHex(P.betulaFolhaClara), Math.min(1, p.y * 2.4))), 90, { sombra: false, mat: verde }), flor: novo(florDoMato(2), 70, { sombra: false, mat: verde }) };
  }

  /** refaz a janela em volta da fileira `r` (só quando ela andou). `ehLaje` e `cores` são perguntados por fileira */
  em(r: number, ehLaje: (r: number) => boolean, cores: (r: number) => CoresDoChao, forca = false): void {
    if (r === this.base && !forca) return; this.base = r; const emPe = innerWidth / innerHeight < 0.8, todos = [...this.lajes, ...this.barrancos, ...this.pedras, ...Object.values(this.plantas), ...Object.values(this.miudas)]; for (const l of todos) l.limpa(); this.luzes.length = 0;
    const T = DEGRAU, planta = (l: LoteVivo, x: number, r: number, dz: number, giro: number, s: number, cor?: THREE.Color, afunda = 0): number => { const z = -r * T.fundo + dz, y = noBarranco(x, z) - afunda; l.por(x, y, z, giro, s, 0, 0, s, s, cor); return y; };
    for (let q = r - FRENTE - 7; q <= r + FUNDO + 7; q++) {
      const k = cores(q), z = -q * T.fundo, y = q * T.alto; for (const b of this.barrancos) b.por(0, y, z, 0, 1, 0, 0, 1, 1, k.grama);
      if (q < r - FRENTE || q > r + FUNDO) { if (q < -1) continue; }
      if (q >= 0 && q >= r - FRENTE && q <= r + FUNDO && ehLaje(q)) this.lajes[Math.floor(naConta(q, 1) * 3)].por(0, y, z, naConta(q, 2) < 0.5 ? 0 : Math.PI, 1, 0, 0, 1, 1, k.pedra);
      for (const l of [-1, 1] as const) {
        const s = l > 0 ? 100 : 200, sorte = (n: number): number => naConta(q, s + n);
        // as pedras da beira: uma grande por fileira, e uma menor montada nela
        this.pedras[Math.floor(sorte(1) * 3)].por(l * (5.42 + sorte(2) * 0.3), y - 0.02 + sorte(3) * 0.16, z + (sorte(4) - 0.5) * 0.5, sorte(5) * 6.28, 0.78 + sorte(6) * 0.3, 0, 0, 0.72 + sorte(7) * 0.36, 0.82 + sorte(8) * 0.25, k.pedra);
        if (sorte(9) < 0.55) this.pedras[Math.floor(sorte(10) * 3)].por(l * (6.25 + sorte(11) * 0.7), y + 0.32 + sorte(12) * 0.2, z + (sorte(13) - 0.5) * 0.9, sorte(14) * 6.28, 0.42 + sorte(15) * 0.35, 0, 0, undefined, undefined, k.pedra);
        // a árvore da fileira: qual delas sai do peso da altura
        const soma = Object.values(k.plantas).reduce((a, b) => a + (b ?? 0), 0);
        // (no celular em pé a segunda fila não aparece; e o que a câmera já deixou para trás não ocupa lugar no lote)
        for (let n = 0; n < (emPe ? 1 : 2) && q > r - 9 && q < r + FUNDO + 4; n++) {
          if (n && sorte(29) > 0.62) continue; let p = sorte(20 + n * 10) * Math.max(1, soma); let qual: Planta | null = null; for (const [nome, peso] of Object.entries(k.plantas) as Array<[Planta, number]>) { if (p < peso) { qual = nome; break; } p -= peso; } if (!qual) continue;
          const perto = qual === 'lanterna' || qual === 'nuvem'; if (qual === 'lanterna' && (n || q % 3)) continue;
          const x = l * (qual === 'lanterna' ? 6.35 + sorte(24) * 0.3 : (n ? 11.4 : 7.6) + sorte(21 + n * 10) * (n ? 5 : 2.4)), e = (qual === 'lanterna' ? 1.15 : qual === 'nuvem' ? 0.9 + sorte(22 + n * 10) * 0.9 : 0.72 + sorte(22 + n * 10) * 0.42), yy = planta(this.plantas[qual], x, q, (sorte(23 + n * 10) - 0.5) * 1.1, sorte(25 + n * 10) * 6.28, e, undefined, perto ? 0.03 : 0.12);
          if (qual === 'lanterna') this.luzes.push(new THREE.Vector3(x, yy + 0.86 * e, z + (sorte(23) - 0.5) * 1.1));
        }
        // o miúdo do pé da mata
        for (let n = 0; n < 3; n++) if (sorte(50 + n * 5) < k.miudas) { const v = sorte(51 + n * 5), x = l * (6.0 + sorte(52 + n * 5) * 3.2), lote = v < 0.3 ? this.miudas.samambaia : v < 0.45 ? this.miudas.arbusto : v < 0.75 ? this.miudas.capim : this.miudas.flor; planta(lote, x, q, (sorte(53 + n * 5) - 0.5) * 1.2, sorte(54 + n * 5) * 6.28, (lote === this.miudas.arbusto ? 0.75 : lote === this.miudas.samambaia ? 1.05 : 1.5) * (0.8 + sorte(49 - n) * 0.5), undefined, 0.02); }
      }
    }
    for (const l of todos) l.fim();
  }
}
