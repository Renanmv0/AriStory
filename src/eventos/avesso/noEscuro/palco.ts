import * as THREE from 'three';
import { brilhoEmLote, luzEmForma, luzNoChao, toon } from '../../../core/materials';
import { cristalino } from '../../../core/shaders';
import { ANDAR, BOLHA_DESCE, xDaPedra, type NoEscuro, type Pedra } from '../../../minigames/cachoeiraNoEscuro';
import { PALETTE as P } from '../../../palette';
import { geoKoisinha } from '../../../world/avesso/koisinha';
import { JANELA_DO_ESCURO, ParedesDoEscuro, andarDa } from '../../../world/avesso/noEscuro/paredes';
import { PORTAL, aQueRi, corDaPedra, descansos, parDePegadas, pedrasDosAndares, portalRedondo, vagaLume, type Andar } from '../../../world/avesso/noEscuro/pecas';
import { DegrausDeAgua, type CoresDaAgua } from '../../../world/chales/cachoeiraAcima/agua';
import { DEGRAU, LoteVivo, naConta } from '../../../world/chales/cachoeiraAcima/medidas';
import { PINTADA, pintada } from '../../../world/chales/kit';
import { Particulas } from '../../../world/particulas';

/**
 * O PALCO da Cachoeira no Escuro: desenha a partida (`minigames/cachoeiraNoEscuro`) onde a regra diz. A fileira `d` mora em
 * `y = −d · alto`, `z = d · fundo`: descer é vir para perto da câmera, e a água corre para CIMA.
 *
 * O ESCURO é o que não se desenha: a pedra apagada fica debaixo d'água, e SOBE quando alguém a acende ou quando a luz da cintura chega
 * perto dela. A luz é pintada (o par de pegadas, a poça na água, o halo); de verdade só há as duas lanternas da cintura, sempre as mesmas.
 */
const suave = (k: number): number => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); }, TOTAL = JANELA_DO_ESCURO.acima + JANELA_DO_ESCURO.abaixo + 1;
export const noAndar = (d: number, x = 0, y = 0, alvo = new THREE.Vector3()): THREE.Vector3 => alvo.set(x, -d * DEGRAU.alto + y, d * DEGRAU.fundo);

interface Lugar { ceu: number; nevoa: number; ambiente: number; forca: number; sol: number; forcaSol: number; raso: number; meio: number; fundo: number; crista: number }
const LUGARES: readonly Lugar[] = [
  { ceu: 0x150f3a, nevoa: 0x1f1650, ambiente: 0x7f86e6, forca: 0.95, sol: 0x8fb8ff, forcaSol: 0.55, raso: 0x3d4bb0, meio: 0x232c80, fundo: 0x161a56, crista: 0x5f86e0 },
  { ceu: 0x1d1138, nevoa: 0x2b1a50, ambiente: 0xa890dc, forca: 0.95, sol: 0xffc9a0, forcaSol: 0.5, raso: 0x5a4aa8, meio: 0x352a78, fundo: 0x211a52, crista: 0x8a74d2 },
  { ceu: 0x22205c, nevoa: 0x34307e, ambiente: 0xa4a8f4, forca: 1.05, sol: 0xe0d8ff, forcaSol: 0.6, raso: 0x6a78d8, meio: 0x3a4498, fundo: 0x262c6e, crista: 0x97a4f0 },
  { ceu: 0x0b0a2c, nevoa: 0x121040, ambiente: 0x8a8ce0, forca: 0.95, sol: 0xb8c4ff, forcaSol: 0.55, raso: 0x3f56b8, meio: 0x1f2c78, fundo: 0x12184c, crista: 0x6c90e6 },
];

export class PalcoDoEscuro {
  readonly raiz = new THREE.Group(); readonly paredes = new ParedesDoEscuro(); readonly gotas = new Particulas(320, 0.4, 1, 6); readonly brilhos = new Particulas(160, 0.35, 1, 5);
  private readonly agua = new DegrausDeAgua(TOTAL + 2); private readonly cores: CoresDaAgua = { raso: new THREE.Color(), meio: new THREE.Color(), fundo: new THREE.Color(), crista: new THREE.Color() };
  private readonly pedras: LoteVivo[]; private readonly descansos: LoteVivo[]; private readonly ri: LoteVivo; private readonly olhos: LoteVivo; private readonly pes: LoteVivo; private readonly halos: LoteVivo; private readonly pocas: LoteVivo; private readonly lumes: LoteVivo; private readonly kois: LoteVivo; private readonly aneis: LoteVivo; private readonly cidade: THREE.InstancedMesh; private readonly estrelas: THREE.InstancedMesh;
  private readonly portal: THREE.Mesh; readonly bolha: THREE.Mesh; readonly lanternas = [new THREE.PointLight(P.avessoLanterna, 9, 6.5, 1.5), new THREE.PointLight(P.escuroPegada, 9, 6, 1.5)] as const;
  private readonly marolas = Array.from({ length: 12 }, () => ({ x: 0, y: 0, z: 0, t: 9, r: 1 })); private vez = 0; private readonly c = new THREE.Color(); private readonly k = new THREE.Color(); private readonly nado = new Map<number, number>(); private readonly giros = new Map<number, number>(); private readonly fundas = new Map<number, number>(); private t = 0; private andarPintado = -1;
  /** 0 a 1: as luzes do portal correndo (a bolha passou) */ festa = 0;

  constructor() {
    const pinta = PINTADA(), novo = (g: THREE.BufferGeometry, n: number, o: { mat?: THREE.Material; cor?: boolean; nome?: string; sombra?: boolean } = {}): LoteVivo => { const l = new LoteVivo(g, o.mat ?? pinta, n, { sombra: o.sombra ?? false, cor: o.cor, nome: o.nome }); this.raiz.add(l.malha); return l; };
    this.raiz.name = 'palco-do-escuro'; this.raiz.add(this.agua.malha, this.paredes.grupo, this.gotas.malha, this.brilhos.malha, ...this.lanternas); this.gotas.malha.castShadow = this.brilhos.malha.castShadow = false; for (const l of this.lanternas) l.castShadow = false;
    this.pedras = pedrasDosAndares().map((g, i) => novo(g, 70, { cor: true, nome: `pedra-${i}`, sombra: true })); this.descansos = descansos().map((g, i) => novo(g, 12, { cor: true, nome: `descanso-${i}`, sombra: true })); const R = aQueRi(); this.ri = novo(R.corpo, 10, { cor: true, nome: 'a-que-ri', sombra: true }); this.olhos = novo(R.olho, 20);
    this.pes = novo(parDePegadas(), 60, { cor: true, mat: luzEmForma(), nome: 'pegadas' }); const quad = new THREE.PlaneGeometry(1, 1); this.halos = novo(quad, 240, { cor: true, mat: brilhoEmLote(0xffffff, 0.85, 0.4), nome: 'halos' }); this.pocas = novo(new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2), 80, { cor: true, mat: luzNoChao(0xffffff, 0.75), nome: 'pocas' });
    this.pes.malha.renderOrder = 4; this.pocas.malha.renderOrder = 3; this.halos.malha.renderOrder = 6;
    this.lumes = novo(vagaLume(), 12, { mat: toon(0xffffff, { corPorVertice: true, glow: 0.55 }) }); this.kois = novo(geoKoisinha(), 8, { mat: toon(0xffffff, { corPorVertice: true, glow: 0.35 }), nome: 'koisinhas' }); this.aneis = novo(new THREE.RingGeometry(0.8, 1, 26).rotateX(-Math.PI / 2), 12, { mat: toon(P.avessoRioCrista, { opacity: 0.6, glow: 0.4 }) });
    this.portal = new THREE.Mesh(portalRedondo(), pinta); this.portal.name = 'portal-do-andar'; this.portal.visible = false; this.bolha = new THREE.Mesh(pintada(new THREE.SphereGeometry(1.55, 32, 22), P.avessoRioCrista), cristalino(0.2, 1.0)); this.bolha.visible = false; this.bolha.renderOrder = 7; this.bolha.userData.semSombra = true; this.raiz.add(this.portal, this.bolha);
    // ---- a cidade de cá, lá embaixo: as luzinhas em ruas, e as estrelas em volta (só no último andar)
    const m = new THREE.Matrix4(), N = 260; this.cidade = new THREE.InstancedMesh(quad, brilhoEmLote(0xffffff, 0.9), N); this.estrelas = new THREE.InstancedMesh(quad, brilhoEmLote(P.avessoEstrela, 0.9), 150); for (const l of [this.cidade, this.estrelas]) { l.frustumCulled = false; l.userData.semSombra = true; l.visible = false; this.raiz.add(l); }
    for (let i = 0; i < N; i++) { const rua = i % 4, a = naConta(i, 1), b = naConta(i, 2), lado = i % 2 ? 1 : -1, x = lado * (6.5 + (rua < 3 ? Math.floor(a * 7) * 2.1 : a * 15)), z = rua < 3 ? b * 34 - 14 : Math.round(b * 9) * 3.6 - 14, e = 0.22 + naConta(i, 3) * 0.3; this.cidade.setMatrixAt(i, m.makeScale(e, e, e).setPosition(x, -6.5 - z * 0.67, z)); this.cidade.setColorAt(i, this.c.setHex(naConta(i, 4) < 0.72 ? P.escuroJanela : naConta(i, 4) < 0.88 ? P.avessoRioCrista : P.avessoAcesoRosa)); }
    for (let i = 0; i < 150; i++) { const e = 0.08 + Math.pow(naConta(i, 6), 4) * 0.5, x = (naConta(i, 7) * 2 - 1) * 24, z = naConta(i, 8) * 40 - 20; this.estrelas.setMatrixAt(i, m.makeScale(e, e, e).setPosition(x, -z * 0.67 - 3.2 - naConta(i, 9) * 2, z)); this.estrelas.setColorAt(i, this.c.setScalar(0.8)); }
  }

  // ------------------------------------------------------------------ o que acontece
  marola(p: THREE.Vector3, r = 1): void { const q = this.marolas[this.vez++ % 12]; q.x = p.x; q.y = p.y - 0.2; q.z = p.z; q.t = 0; q.r = Math.min(1.3, r); }
  /** (a água de lá: os pingos sobem) */
  respingo(p: THREE.Vector3, n: number, forca: number, cor: number = P.avessoRioEspuma): void { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = (0.3 + Math.random()) * forca; this.gotas.emitir({ x: p.x + Math.cos(a) * 0.2, y: p.y - 0.15, z: p.z + Math.sin(a) * 0.2, vx: Math.cos(a) * d * 0.7, vz: Math.sin(a) * d * 0.5, vy: (0.5 + Math.random()) * forca, gravidade: -3.2, vida: 0.7 + Math.random() * 0.5, tamanho: 0.03 + Math.random() * 0.05, cor: i % 3 ? cor : P.avessoRioCrista, esticar: 0.05 }); } }
  faiscas(p: THREE.Vector3, n: number, cores: readonly number[], forca = 1): void { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = (0.4 + Math.random()) * forca; this.brilhos.emitir({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * d, vz: Math.sin(a) * d * 0.7, vy: (0.6 + Math.random() * 1.6) * forca, gravidade: 1.2, arrasto: 1.2, vida: 0.7 + Math.random() * 0.6, tamanho: 0.025 + Math.random() * 0.03, cor: cores[i % cores.length] }); } }
  /** para que lado a pegada aponta (o pulo que saiu dali) */
  virar(p: Pedra, giro: number): void { this.giros.set(p.n, giro); }
  afundar(p: Pedra): void { this.fundas.set(p.n, 0); }

  /** a luz e a água do andar em que a câmera está */
  pintar(d: number, luz: (l: { sky: number; fog: number; ambientColor: number; ambientIntensity: number; sunColor: number; sunIntensity: number; sunDir: [number, number, number] }) => void, forca = false): void {
    const a = ((Math.max(0, Math.floor(d / ANDAR)) + 3) % 4) as Andar, b = (Math.max(0, Math.floor(d / ANDAR)) % 4) as Andar, k = d < ANDAR ? 1 : suave((d % ANDAR) / BOLHA_DESCE), q = (d < ANDAR ? 0 : a * 10) + b + k; if (!forca && Math.abs(q - this.andarPintado) < 0.004) return; this.andarPintado = q; const A = LUGARES[d < ANDAR ? 0 : a], B = LUGARES[b], x = this.c, y = this.k, mix = (p: number, r: number): number => x.setHex(p).lerp(y.setHex(r), k).getHex(), e = (p: number, r: number): number => p + (r - p) * k;
    luz({ sky: mix(A.ceu, B.ceu), fog: mix(A.nevoa, B.nevoa), ambientColor: mix(A.ambiente, B.ambiente), ambientIntensity: e(A.forca, B.forca), sunColor: mix(A.sol, B.sol), sunIntensity: e(A.forcaSol, B.forcaSol), sunDir: [-6, 13, 9] }); for (const n of ['raso', 'meio', 'fundo', 'crista'] as const) this.cores[n].setHex(A[n]).lerp(y.setHex(B[n]), k); this.agua.cores(this.cores); this.agua.uniforms.uEspuma.value.setHex(P.avessoRioEspuma).lerp(this.cores.raso, 0.68);
  }

  // ------------------------------------------------------------------ o quadro
  quadro(j: NoEscuro, d: number, dt: number, eu: THREE.Vector3, par: THREE.Vector3, acordados: number): void {
    this.t += dt; this.agua.tique(-dt); const base = Math.floor(d), t = this.t, lotes = [...this.pedras, ...this.descansos, this.ri, this.olhos, this.pes, this.halos, this.pocas, this.lumes, this.kois, this.aneis]; for (const l of lotes) l.limpa(); this.agua.limpa(); this.portal.visible = false;
    for (let i = base - JANELA_DO_ESCURO.acima; i <= base + JANELA_DO_ESCURO.abaixo; i++) { const L = i >= 0 ? j.cava.em(i) : null; this.agua.por(-i, 0, naConta(i, 9), L && !L.patamar ? 0.25 : 0.5); if (i < 0 || !L) continue; if (L.patamar) this.descanso(i, L.bolha, acordados); else for (const p of L.pedras) this.pedra(j, p, eu, dt); } this.agua.fim();
    this.paredes.quadro(base, dt); for (const q of this.paredes.luzes) { const v = 0.3 + 0.07 * Math.sin(t * 1.7 + q.f); this.halos.por(q.x, q.y, q.z, 0, q.e, 0, 0, undefined, undefined, this.c.setHex(q.cor).multiplyScalar(v)); }
    // a cintura dos dois: a lanterna, o halo e a luz na água
    const L = this.lanternas, brilho = 0.35 + 0.65 * Math.min(1, j.luz * 1.3); L[0].position.set(eu.x + 0.25, eu.y + 1.6, eu.z + 1.35); L[0].intensity = (1.6 + 4.2 * brilho) * acordados; L[1].position.set(par.x - 0.25, par.y + 1.6, par.z + 1.35); L[1].intensity = 5 * acordados;
    this.halos.por(eu.x, eu.y + 0.72, eu.z + 0.32, 0, 1.0 + brilho * 1.5, 0, 0, undefined, undefined, this.c.setHex(P.escuroMinha).multiplyScalar(0.2 * brilho * acordados)); this.pocas.por(eu.x, eu.y + 0.02, eu.z + 0.15, 0, j.alcance, 0, 0, 1, j.alcance * 0.62, this.c.setHex(P.avessoLanterna).multiplyScalar(0.17 * brilho * acordados)); this.halos.por(par.x, par.y + 0.72, par.z + 0.32, 0, 2.2, 0, 0, undefined, undefined, this.c.setHex(P.escuroPegada).multiplyScalar(0.2 * acordados));
    for (const q of this.marolas) { q.t += dt; if (q.t > 0.8) continue; const k = q.t / 0.8, s = q.r * (0.35 + suave(k) * 0.9); this.aneis.por(q.x, q.y, q.z, 0, s, 0, 0, 1, s * 0.62); }
    // os pingos que sobem sozinhos pela queda inteira
    const aqui = andarDa(d + 4); if (Math.random() < dt * (aqui === 3 ? 44 : 26)) { const i = base - 5 + Math.random() * 16; noAndar(i, (Math.random() * 2 - 1) * 4.8, -0.3, this.p); this.gotas.emitir({ x: this.p.x, y: this.p.y, z: this.p.z + 0.5, vy: 0.9 + Math.random() * 0.8, gravidade: -0.5, vida: 1.4, tamanho: (aqui === 3 ? 0.03 : 0.02) + Math.random() * 0.035, cor: [P.avessoAceso, P.escuroPagina, P.avessoRioEspuma, P.escuroEstrela][aqui], esticar: 0.04 }); }
    const ceu = andarDa(d + 2) === 3 || andarDa(d + 11) === 3; this.cidade.visible = this.estrelas.visible = ceu; if (ceu) { const z = d * DEGRAU.fundo, y = -d * DEGRAU.alto; this.cidade.position.set(0, y, z); this.estrelas.position.set(0, y * 1.0, z); }
    for (const l of lotes) l.fim(); this.gotas.update(dt); this.brilhos.update(dt); this.festa = Math.max(0, this.festa - dt * 0.4);
  }
  private readonly p = new THREE.Vector3();

  private descanso(d: number, bolha: boolean, aceso: number): void {
    const a = andarDa(d), y = -d * DEGRAU.alto, z = d * DEGRAU.fundo, v = 0.62 + 0.05 * Math.sin(this.t * 1.1 + d); this.descansos[a].por(0, y + 0.0, z, 0, 1, 0, 0, undefined, undefined, this.c.setScalar(0.72 + 0.2 * aceso)); for (const x of [-4.6, 4.6]) { this.halos.por(x, y + 0.25, z + 0.3, 0, 2.3, 0, 0, undefined, undefined, this.c.setHex(P.avessoAceso).multiplyScalar(0.4 * v)); } this.pocas.por(0, y + 0.03, z, 0, 5.6, 0, 0, 1, 0.95, this.c.setHex(P.avessoAceso).multiplyScalar(0.2 * v));
    if (!bolha) return; this.portal.visible = true; this.portal.position.set(0, y - 0.25, z + 0.75); for (let i = 0; i < PORTAL.luzes; i++) { const q = (i / PORTAL.luzes) * Math.PI * 2, corre = 0.5 + 0.5 * Math.sin(this.t * (2 + this.festa * 9) - i * 0.9); this.halos.por(Math.cos(q) * PORTAL.raio, y - 0.25 + PORTAL.alto + Math.sin(q) * PORTAL.raio, z + 0.9, 0, 0.75 + this.festa * 0.5, 0, 0, undefined, undefined, this.c.setHex(i % 2 ? P.escuroPegada : P.avessoAceso).multiplyScalar(0.35 + 0.65 * corre)); }
  }
  /** o quanto uma pedra se vê agora: a luz dela, e a da cintura de quem joga */
  private vista(j: NoEscuro, p: Pedra, x: number, eu: THREE.Vector3): number { const q = Math.hypot(x - eu.x, (p.d * DEGRAU.fundo - eu.z) * 0.95), R = j.alcance + 0.45; return Math.max(Math.min(1, p.luz * 2.2), suave((R - q) / 0.9) * 0.8); }
  private pedra(j: NoEscuro, p: Pedra, eu: THREE.Vector3, dt: number): void {
    const a = andarDa(p.d), x = xDaPedra(p, j.t), y0 = -p.d * DEGRAU.alto, z = p.d * DEGRAU.fundo, alvo = this.vista(j, p, x, eu), antes = this.nado.get(p.n) ?? 0, v = antes + (alvo - antes) * (1 - Math.exp(-dt * (alvo > antes ? 11 : 2.6))); if (v > 0.01) this.nado.set(p.n, v); else this.nado.delete(p.n); const f = this.fundas.get(p.n); let pisa = 0; if (f !== undefined) { if (f > 1.2) this.fundas.delete(p.n); else this.fundas.set(p.n, f + dt); pisa = Math.exp(-f * 7) * Math.sin(Math.min(f * 11, 6.28)) * 0.1; }
    const boia = Math.sin(this.t * 1.7 + p.n) * 0.016;
    if (p.tipo === 'falsa') { // (ela tem luz própria: rosa, e com cara. É o que a entrega)
      const perto = suave((4.6 - Math.hypot(x - eu.x, z - eu.z)) / 2.6), k = 0.55 + 0.45 * Math.max(perto, v), y = y0 + boia - pisa * 1.6 + (p.riu > 0 ? Math.abs(Math.sin(this.t * 19)) * 0.07 : 0); this.ri.por(x, y, z, Math.sin(this.t * 0.9 + p.n) * 0.12, 1, 0, p.riu > 0 ? Math.sin(this.t * 23) * 0.09 : 0, undefined, undefined, this.c.setScalar(0.35 + 0.6 * k)); const pisca = Math.sin(this.t * 1.3 + p.n) > 0.96 ? 0.1 : 1; for (const l of [-1, 1]) this.olhos.por(x + l * 0.15, y - 0.02, z + 0.475, 0, 1, -0.55, 0, pisca * (0.25 + 0.75 * perto)); this.halos.por(x, y + 0.15, z + 0.2, 0, 1.9, 0, 0, undefined, undefined, this.c.setHex(P.avessoAcesoRosa).multiplyScalar(0.3 * k)); return;
    }
    const y = y0 + boia - pisa - 0.36 * (1 - suave(v)); if (v > 0.02) { const g = a === 0 ? naConta(p.n, 5) * 6.28 : a === 1 ? (naConta(p.n, 5) - 0.5) * 0.7 : a === 2 ? (naConta(p.n, 5) - 0.5) * 0.5 : naConta(p.n, 5) * 6.28; corDaPedra(a, p.n, this.c).multiplyScalar(0.28 + 0.72 * Math.min(1, v)); this.pedras[a].por(x, y, z, g + (p.tipo === 'anda' ? Math.sin(this.t * 0.8 + p.n) * 0.15 : 0), p.tipo === 'anda' ? 1.12 : 1.02, 0, 0, undefined, undefined, this.c); }
    if (p.luz > 0.01) { const l = Math.min(1, p.luz * 1.5), cor = p.dele ? P.escuroPegada : P.escuroMinha, fim = p.luz < 0.22 ? 0.75 + 0.25 * Math.sin(this.t * 16) : 1, b = l * fim * (p.dele ? 1 : 0.4); this.pes.por(x, y + (a === 2 ? 0.03 : 0.022), z, this.giros.get(p.n) ?? 0, 1.12, 0, 0, undefined, undefined, this.c.setHex(cor).multiplyScalar(b * (a === 2 ? 0.5 : 0.9))); this.pocas.por(x, y0 - 0.2, z, 0, 1.35, 0, 0, 1, 0.9, this.c.setHex(cor).multiplyScalar(b * 0.34)); this.halos.por(x, y + 0.16, z + 0.1, 0, 1.9, 0, 0, undefined, undefined, this.c.setHex(cor).multiplyScalar(b * (a === 2 ? 0.14 : 0.24))); }
    // a seta das que andam: dois risquinhos de luz na água, para o lado do vaivém
    if (p.tipo === 'anda' && v > 0.15) for (const l of [-1, 1]) this.pocas.por(p.x0 + l * (p.vai + 0.35), y0 - 0.2, z, 0, 0.34, 0, 0, 1, 0.16, this.c.setHex(P.avessoRioCrista).multiplyScalar(v * 0.5));
    if (!p.coisa) return; const w = Math.sin(this.t * 2.4 + p.n), cy = y0 + 0.6 + w * 0.07;
    if (p.coisa === 'koisinha') { this.kois.por(x, cy, z, Math.sin(this.t * 1.6 + p.n) * 0.8, 1.05); this.halos.por(x, cy, z + 0.1, 0, 1.25, 0, 0, undefined, undefined, this.c.setHex(P.avessoRioCrista).multiplyScalar(0.5 + 0.18 * Math.sin(this.t * 4 + p.n))); }
    else { const r = 0.22, q = this.t * 2.1 + p.n; this.lumes.por(x + Math.cos(q) * r, cy + 0.1 + Math.sin(q * 1.7) * 0.1, z + Math.sin(q) * r, -q, 1.2); this.halos.por(x + Math.cos(q) * r, cy + 0.1 + Math.sin(q * 1.7) * 0.1, z + Math.sin(q) * r, 0, 1.5, 0, 0, undefined, undefined, this.c.setHex(P.escuroLume).multiplyScalar(0.55 + 0.3 * Math.sin(this.t * 5 + p.n))); }
  }
  esquecer(): void { this.nado.clear(); this.giros.clear(); this.fundas.clear(); this.andarPintado = -1; this.bolha.visible = false; }
}
