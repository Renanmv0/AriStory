import * as THREE from 'three';
import { brilhoEmLote, toon } from '../../../core/materials';
import { HOSPEDES, NUVEM, RAIOS, TINA, type Foto, type Hospede } from '../../../minigames/ofuro';
import { PALETTE as P } from '../../../palette';
import { LoteVivo } from '../../../world/chales/cachoeiraAcima/medidas';
import { nuvem } from '../../../world/chales/cachoeiraAcima/chao';
import { geoFicha } from '../../../world/chales/cachoeiraAcima/pecas';
import { PINTADA } from '../../../world/chales/kit';
import { HUMORES, bichinho, type Bichinho, type Humor } from '../../../world/chales/ofuro/bichinhos';

/**
 * QUEM ESTÁ NO OFURÔ, desenhado: a regra diz onde cada um está, de que tamanho e o quanto está amassado; aqui isso vira corpo,
 * braço e rosto. Cada tamanho é um lote (o corpo, os braços e uma carinha por humor), então cem hóspedes custam o mesmo que dez.
 *
 * O que faz cada um parecer vivo: piscam cada um na sua hora, olham para quem vem na nuvem, abrem os braços e arregalam o olho
 * na queda, riem quando alguém se abraça perto, e quem está quieto há muito tempo, no quentinho, cochila.
 */
interface Lotes { b: Bichinho; corpo: LoteVivo; braco: LoteVivo; rosto: Record<Humor, LoteVivo> }
interface Vida { humor: Humor; ate: number; abre: number; vira: number; quieto: number; pulso: number }
interface Abraco { a: Foto; b: Foto; x: number; y: number; t: number; novo: number }
interface Voador { n: number; x: number; y: number; vx: number; vy: number; a: number; w: number; t: number }
const limite = THREE.MathUtils.clamp, suave = (k: number): number => { const q = limite(k, 0, 1); return q * q * (3 - 2 * q); };
/** quanto dura o abraço (os dois se juntando) e o estufar de quem nasce */
export const ABRACO = 0.13;
const NASCE = 0.42, MEIA_FUNDURA = 1.04;

/** o que a tela precisa saber da partida (o Lotado e o Vazio têm os dois) */
export interface TinaNaTela { readonly hospedes: readonly Hospede[]; readonly f: { readonly agua: { em(x: number): number } }; naVez: number; naVezTemFicha?: boolean; /** a tina chegou dormindo */ dormindo?: boolean }
/** de cá, ou do avesso: outra tinta nos hóspedes, outra moeda na cabeça, e a tina de ponta-cabeça (eles continuam em pé) */
export interface JeitoDosHospedes { pinta?(geo: THREE.BufferGeometry): THREE.BufferGeometry; moeda?: THREE.BufferGeometry; virado?: boolean }

export class HospedesNaTela {
  readonly grupo = new THREE.Group();
  private readonly lotes: Lotes[];
  private readonly fichas: LoteVivo;
  private readonly nuvens: LoteVivo[];
  private readonly guia: LoteVivo;
  private readonly anel: LoteVivo;
  private readonly coracoes: LoteVivo;
  private readonly brilhos: LoteVivo;
  private readonly aneis: LoteVivo;
  private readonly bolhas: LoteVivo;
  private readonly vidas = new Map<number, Vida>();
  private readonly abracos: Abraco[] = [];
  private readonly voadores: Voador[] = [];
  private readonly soltosNoAr: Array<{ x: number; y: number; vx: number; vy: number; t: number; dura: number; s: number; cor: number }> = [];
  private readonly ondas: Array<{ x: number; y: number; t: number; r: number }> = [];
  private readonly deBolha = Array.from({ length: 34 }, (_, i) => ({ x: ((i * 0.618) % 1) * 3.8 - 1.9, y: (i * 0.37) % 1, v: 0.5 + ((i * 7) % 10) * 0.07, r: 0.014 + ((i * 3) % 7) * 0.005 }));
  private readonly m = new THREE.Matrix4(); private readonly m2 = new THREE.Matrix4(); private readonly base = new THREE.Matrix4(); private readonly e = new THREE.Euler(); private readonly q = new THREE.Quaternion(); private readonly p = new THREE.Vector3(); private readonly s = new THREE.Vector3();
  private readonly c = new THREE.Color();
  private t = 0;
  /** a nuvem: onde ela está, e o quanto quem está nela já chegou */
  readonly naNuvem = { x: 0, chega: 1, tomba: 0, some: false };

  constructor(private readonly jeito: JeitoDosHospedes = {}) {
    const tinta = jeito.pinta ?? ((q: THREE.BufferGeometry): THREE.BufferGeometry => q), pinta = PINTADA(), novo = (g: THREE.BufferGeometry, n: number, o: { sombra?: boolean; mat?: THREE.Material; cor?: boolean; nome?: string } = {}): LoteVivo => { const l = new LoteVivo(g, o.mat ?? pinta, n, { ...o, sombra: o.sombra }); this.grupo.add(l.malha); return l; };
    this.grupo.name = 'hospedes-do-ofuro';
    this.lotes = HOSPEDES.map((quem, i) => { const b = bichinho(quem), teto = i < 5 ? 44 : i < 8 ? 16 : 6; return { b, corpo: novo(tinta(b.corpo), teto, { nome: `corpo-${quem}` }), braco: novo(tinta(b.braco), teto * 2, { sombra: false, nome: `braco-${quem}` }), rosto: Object.fromEntries(HUMORES.map((h) => [h, novo(tinta(b.rosto[h]), teto, { sombra: false, nome: `rosto-${quem}-${h}` })])) as Record<Humor, LoteVivo> }; });
    this.fichas = novo(jeito.moeda ?? geoFicha(), 8, { nome: 'ficha' }); this.nuvens = [4, 9].map((s) => novo(nuvem(s), 3, { sombra: false, nome: 'nuvem', mat: toon(0xffffff, { corPorVertice: true, glow: 0.12 }) }));
    const quad = new THREE.PlaneGeometry(1, 1), somem = (cor: number, opacity: number): THREE.Material => toon(cor, { opacity, glow: 0.5 }); this.guia = novo(new THREE.CircleGeometry(0.036, 10), 26, { sombra: false, mat: somem(0xffffff, 0.85), nome: 'guia' }); this.anel = novo(new THREE.RingGeometry(0.93, 1, 40), 2, { sombra: false, mat: somem(0xffffff, 0.9), cor: true, nome: 'onde-cai' });
    const s = new THREE.Shape(); s.moveTo(0, -0.2); s.bezierCurveTo(-0.34, 0.03, -0.2, 0.27, 0, 0.1); s.bezierCurveTo(0.2, 0.27, 0.34, 0.03, 0, -0.2); this.coracoes = novo(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.035, bevelSegments: 2, curveSegments: 7 }).translate(0, 0, -0.035), 60, { sombra: false, cor: true, mat: toon(0xffffff, { glow: 0.28 }), nome: 'coracoes' });
    this.brilhos = novo(quad, 24, { sombra: false, cor: true, mat: brilhoEmLote(P.ofuroSol, 0.8) }); this.aneis = novo(new THREE.RingGeometry(0.86, 1, 30).rotateX(-Math.PI / 2 + 0.25), 12, { sombra: false, mat: somem(P.ofuroEspuma, 0.5) }); this.bolhas = novo(new THREE.IcosahedronGeometry(1, 1), 40, { sombra: false, mat: toon(P.ofuroEspuma, { opacity: 0.55, glow: 0.3 }) });
    this.guia.malha.renderOrder = this.anel.malha.renderOrder = 9; this.brilhos.malha.renderOrder = 10; this.coracoes.malha.renderOrder = 11; this.bolhas.malha.renderOrder = 4;
  }

  // ------------------------------------------------------------------ o que acontece

  private vida(id: number): Vida { let v = this.vidas.get(id); if (!v) { v = { humor: 'normal', ate: 0, abre: 0, vira: 0, quieto: 0, pulso: 9 }; this.vidas.set(id, v); } return v; }
  sente(id: number, humor: Humor, s: number): void { const v = this.vida(id); v.humor = humor; v.ate = this.t + s; v.quieto = 0; }
  abraca(a: Foto, b: Foto, novo: Hospede | null, x: number, y: number): void { this.abracos.push({ a, b, x, y, t: 0, novo: novo?.id ?? -1 }); if (novo) { const v = this.vida(novo.id); v.pulso = -ABRACO; v.abre = 1; this.sente(novo.id, 'feliz', 1.7); } }
  /** todo mundo num raio olha e ri */
  ri(j: TinaNaTela, x: number, y: number, raio: number): void { for (const b of j.hospedes) if (Math.hypot(b.x - x, b.y - y) < raio + b.r) { const v = this.vida(b.id); if (v.humor !== 'susto') this.sente(b.id, 'feliz', 0.7 + Math.random() * 0.6); } }
  coracao(x: number, y: number, quantos: number, tamanho = 1, cores: readonly number[] = [P.ofuroCordaVermelha, P.boiaCoral, P.florDaMataRosa]): void { for (let i = 0; i < quantos; i++) { const a = (i / quantos) * 6.283 + Math.random(), v = 0.9 + Math.random() * 1.3, longe = 0.28 * tamanho; if (this.soltosNoAr.length < 60) this.soltosNoAr.push({ x: x + Math.cos(a) * longe * 1.4, y: y + Math.sin(a) * longe, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1.1, t: 0, dura: 0.75 + Math.random() * 0.5, s: (0.5 + Math.random() * 0.5) * tamanho, cor: cores[i % cores.length] }); } }
  marola(x: number, y: number, r: number): void { this.ondas.push({ x, y, t: 0, r }); if (this.ondas.length > 12) this.ondas.shift(); }
  /** o fim da festa: um por um, de cima para baixo, todo mundo pula para fora */
  sai(b: Foto): void { const lado = b.x >= 0 ? 1 : -1; this.voadores.push({ n: b.n, x: b.x, y: b.y, vx: lado * (2.4 + Math.random() * 1.6), vy: 6.4 + Math.random() * 1.5, a: b.a, w: -lado * (2.5 + Math.random() * 3), t: 0 }); }
  limpar(): void { this.vidas.clear(); this.abracos.length = this.voadores.length = this.soltosNoAr.length = this.ondas.length = 0; }

  // ------------------------------------------------------------------ o quadro

  /** um hóspede inteiro: `am` é o quanto ele está amassado, e `la` a direção do tranco */
  private um(n: number, x: number, y: number, z: number, r: number, a: number, humor: Humor, abre: number, vira = 0, am = 0, la = 0, ficha = false): void {
    if (this.jeito.virado) { a += Math.PI; vira = -vira; } const l = this.lotes[n], fundo = r * Math.min(1, MEIA_FUNDURA / r); this.base.makeTranslation(x, y, z);
    if (am) { this.base.multiply(this.m.makeRotationZ(la)).multiply(this.m.makeScale(1 - am, 1 + am * 0.8, 1 + am * 0.35)).multiply(this.m.makeRotationZ(-la)); }
    this.e.set(0, vira, a, 'ZYX'); this.base.multiply(this.m.compose(this.p.set(0, 0, 0), this.q.setFromEuler(this.e), this.s.set(r, r, fundo)));
    l.corpo.porMatriz(this.base); l.rosto[humor].porMatriz(this.base);
    for (const s of [-1, 1]) { const o = l.b.ombro; this.e.set(-0.35 - abre * 0.5, 0, s * (l.b.repouso + abre * 1.9), 'XYZ'); this.m2.compose(this.p.set(s * o[0], o[1], o[2]), this.q.setFromEuler(this.e), this.s.set(s, 1, 1)); l.braco.porMatriz(this.m2.premultiply(this.base)); }
    if (ficha) { const t = Math.max(0.2, r * 0.36), topo = r * (l.b.topo + 0.04) + t * 0.55; if (this.jeito.virado) { const q = r * 0.66; this.fichas.por(x - Math.sin(a) * q, y + Math.cos(a) * q, z + fundo * 0.86 + 0.16, Math.sin(this.t * 2) * 0.5, t * 2.4); /* (encostado no teto não sobra lugar em cima da cabeça: vai na testa) */ } else this.fichas.por(x - Math.sin(a) * topo, y + Math.cos(a) * topo + Math.sin(this.t * 3) * 0.02, 0.1, this.t * 2.2, t * 2.4); }
  }

  /** `cai` é onde quem está na nuvem encostaria (nulo: sem guia) */
  quadro(j: TinaNaTela, dt: number, cai: { x: number; y: number; igual: boolean } | null): void {
    this.t += dt; const T = this.t, N = this.naNuvem; for (const l of this.lotes) { l.corpo.limpa(); l.braco.limpa(); for (const h of HUMORES) l.rosto[h].limpa(); } for (const l of [this.fichas, ...this.nuvens, this.guia, this.anel, this.coracoes, this.brilhos, this.aneis, this.bolhas]) l.limpa();
    for (const b of j.hospedes) {
      const v = this.vida(b.id), rapido = Math.hypot(b.vx, b.vy), caindo = !b.encostou && b.dentro < 0.3; v.quieto = rapido < 0.12 ? v.quieto + dt : Math.max(0, v.quieto - dt * 6); v.pulso += dt;
      let humor: Humor = T < v.ate ? v.humor : 'normal'; if (caindo || b.fora > 0.12) humor = 'susto'; else if (j.dormindo) humor = 'sono'; else if (humor === 'normal') { const soneca = v.quieto > 9 + (b.id % 5) * 2.3 && (b.id * 7) % 3 !== 1; humor = soneca || (T * 0.31 + b.id * 0.377) % 1 > 0.965 ? 'sono' : 'normal'; }
      const quer = caindo ? 1 : b.fora > 0.12 ? 0.75 + Math.sin(T * 17 + b.id) * 0.25 : humor === 'feliz' ? 0.55 + Math.sin(T * 11 + b.id) * 0.2 : 0.04 + Math.sin(T * 1.3 + b.id * 1.9) * 0.05; v.abre += (quer - v.abre) * (1 - Math.exp(-dt * 11));
      const olha = humor === 'sono' ? 0 : limite((N.x - b.x) * 0.13, -0.32, 0.32); v.vira += (olha - v.vira) * (1 - Math.exp(-dt * 3.2)); if (v.pulso < 0) continue;
      const k = v.pulso / NASCE, pula = k < 1 ? 1 + Math.sin(k * 9.4) * Math.exp(-k * 3.6) * 0.24 - (1 - suave(k * 3)) * 0.28 : 1, respira = 1 + Math.sin(T * 1.6 + b.id * 1.3) * 0.008, treme = b.fora > 0.3 ? Math.sin(T * 46 + b.id) * 0.022 : 0;
      this.um(b.n, b.x + treme, b.y, (1.25 - RAIOS[b.n]) * 0.24 + (b.id % 5) * 0.004, b.r * pula * respira, b.a, humor, v.abre, v.vira, limite(b.amasso, -0.2, 0.28), b.ladoDoAmasso, b.ficha);
    }
    // os dois se juntando
    for (let i = this.abracos.length - 1; i >= 0; i--) { const q = this.abracos[i]; q.t += dt; const k = suave(q.t / ABRACO); if (q.t > ABRACO) { this.abracos.splice(i, 1); continue; } for (const f of [q.a, q.b]) this.um(f.n, f.x + (q.x - f.x) * k * 0.86, f.y + (q.y - f.y) * k * 0.86, 0.05, f.r * (1 - k * 0.1), f.a * (1 - k), 'feliz', 0.9); }
    for (let i = this.voadores.length - 1; i >= 0; i--) { const v = this.voadores[i]; v.t += dt; v.vy -= 15 * dt; v.x += v.vx * dt; v.y += v.vy * dt; v.a += v.w * dt; if (v.y < -4) { this.voadores.splice(i, 1); continue; } this.um(v.n, v.x, v.y, Math.min(1.6, v.t * 4), RAIOS[v.n], v.a, 'feliz', 1); }
    if (!N.some) this.aNuvem(j, cai);
    for (let i = this.soltosNoAr.length - 1; i >= 0; i--) { const q = this.soltosNoAr[i]; q.t += dt; if (q.t > q.dura) { this.soltosNoAr.splice(i, 1); continue; } q.vx *= Math.exp(-dt * 2.4); q.vy += (0.9 - q.vy) * (1 - Math.exp(-dt * 2.4)); q.x += q.vx * dt; q.y += q.vy * dt; const k = q.t / q.dura; this.coracoes.por(q.x + Math.sin(T * 5 + i) * 0.03, q.y, 1.5, Math.sin(T * 4 + i) * 0.6, q.s * Math.min(1, k * 7) * (1 - suave((k - 0.65) / 0.35)), 0, 0, undefined, undefined, q.cor); }
    for (const q of j.hospedes) if (q.ficha) this.brilhos.por(q.x, q.y + (this.jeito.virado ? -q.r * 0.66 : q.r), this.jeito.virado ? 1.9 : 1.2, 0, 0.9 + Math.sin(T * 4) * 0.12, 0, 0, undefined, undefined, this.c.setScalar(0.32));
    for (let i = this.ondas.length - 1; i >= 0; i--) { const o = this.ondas[i]; o.t += dt; const k = o.t / 0.6; if (k > 1) { this.ondas.splice(i, 1); continue; } this.aneis.por(o.x, j.f.agua.em(o.x) + 0.03, 0.2, 0, o.r * (0.6 + k * 0.9), 0, 0, 1, o.r * (0.3 + k * 0.5)); }
    for (const b of this.deBolha) { const sobe = j.f.agua.em(b.x); b.y += (b.v * dt) / Math.max(0.5, sobe); if (b.y > 1) { b.y = 0; b.x = Math.random() * 3.8 - 1.9; } this.bolhas.por(b.x + Math.sin(T * 3 + b.v * 20) * 0.035, b.y * (sobe - 0.05), 1.02, 0, b.r * (0.6 + b.y * 0.6)); }
    for (const l of this.lotes) { l.corpo.fim(); l.braco.fim(); for (const h of HUMORES) l.rosto[h].fim(); } for (const l of [this.fichas, ...this.nuvens, this.guia, this.anel, this.coracoes, this.brilhos, this.aneis, this.bolhas]) l.fim();
    if (this.vidas.size > 160) { const vivos = new Set(j.hospedes.map((b) => b.id)); for (const id of this.vidas.keys()) if (!vivos.has(id)) this.vidas.delete(id); }
  }

  /** a nuvem de vapor com quem vai entrar, a linha pontilhada e o anel de onde ele encosta (rosa quando é para abraçar) */
  private aNuvem(j: TinaNaTela, cai: { x: number; y: number; igual: boolean } | null): void {
    const N = this.naNuvem, T = this.t, n = j.naVez, r = RAIOS[n], k = suave(N.chega), flutua = Math.sin(T * 2.1) * 0.035, x = N.x, y = NUVEM + flutua + (1 - k) * 0.16;
    this.nuvens[0].por(x, NUVEM - r - 0.12 + flutua, 0.02, 0, 0.27 + r * 0.24, 0, N.tomba * 0.4, 0.25 + r * 0.06); this.nuvens[1].por(x - 0.05, NUVEM - r - 0.1 + flutua, -0.22, 3.1, 0.32 + r * 0.24, 0, N.tomba * 0.4, 0.27 + r * 0.08);
    if (k > 0.02) this.um(n, x, y, 0, r * k * (1 + Math.sin(T * 2.6) * 0.012), N.tomba, (T * 0.29) % 1 > 0.96 ? 'sono' : 'normal', 0.3 + Math.abs(N.tomba) * 1.4, limite(-x * 0.1, -0.2, 0.2), 0, 0, !!j.naVezTemFicha);
    if (!cai || k < 0.6) return; const de = NUVEM - r - 0.42, ate = cai.y + r * 0.2, passo = 0.24; for (let q = (T * 0.5) % passo; de - q > ate; q += passo) { const s = Math.min(1, q * 4, (de - q - ate) * 5); this.guia.por(cai.x, de - q, 1.3, 0, s); }
    if (cai.y < TINA.alto + 0.5) this.anel.por(cai.x, cai.y, 1.3, 0, r * (cai.igual ? 1.05 + Math.sin(T * 9) * 0.05 : 1), 0, 0, undefined, undefined, cai.igual ? P.florDaMataRosa : 0xffffff);
  }
}
