import * as THREE from 'three';
import { brilhoEmLote, luzNoChao, toon } from '../../../core/materials';
import { Vento } from '../../../core/shaders';
import { FILA_DOS_PATOS, PASSO, fundoDa, mergulhoDa, xDaColuna, xDaPlataforma, type Cachoeira, type Coisa, type Fileira, type Plataforma } from '../../../minigames/cachoeira';
import { PALETTE as P } from '../../../palette';
import { DegrausDeAgua, LencolDeEspuma } from '../../../world/chales/cachoeiraAcima/agua';
import { geoCapivara, geoLontra, geoPato, geoSapo, geoTartaruga } from '../../../world/chales/cachoeiraAcima/bichinhos';
import { ChaoDaSubida, JANELA } from '../../../world/chales/cachoeiraAcima/chao';
import { DEGRAU, LoteVivo, naConta } from '../../../world/chales/cachoeiraAcima/medidas';
import { geoBoia, geoCogumelo, geoEscama, geoFicha, geoMoita, geoNinfeia, geoPedregulho, geoTronco } from '../../../world/chales/cachoeiraAcima/pecas';
import { PINTADA } from '../../../world/chales/kit';
import { Particulas } from '../../../world/particulas';
import { Zonas } from './zonas';

/**
 * O PALCO da Cachoeira Acima: pega a partida (`minigames/cachoeira`) e põe no mundo, a cada quadro, o que está perto da
 * câmera. Ele não decide nada; só desenha onde a regra diz que cada coisa está. Tudo em lote: a subida inteira cabe em
 * umas quarenta malhas, esteja a dupla no metro 3 ou no 300.
 */
const suave = (k: number): number => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); };

export class Palco {
  readonly raiz = new THREE.Group();
  readonly zonas = new Zonas();
  readonly vento = new Vento({ forca: 0.09, altura: 0.5 });
  readonly agua = new DegrausDeAgua(JANELA.total + 2);
  readonly chao = new ChaoDaSubida(this.vento);
  readonly espuma: LencolDeEspuma;
  readonly gotas = new Particulas(420, 0.4, 1, 6);
  readonly confete = new Particulas(160, 0.5, 1, 5);
  private readonly troncos: LoteVivo[];
  private readonly podres: LoteVivo[];
  private readonly ninfeias: LoteVivo[];
  private readonly pedregulhos: LoteVivo[];
  private readonly moitas: LoteVivo;
  private readonly cogumelos: LoteVivo;
  private readonly tarta: { casco: LoteVivo; cabeca: LoteVivo; pata: LoteVivo };
  private readonly capi: { corpo: LoteVivo; cabeca: LoteVivo; orelha: LoteVivo };
  private readonly mae: { corpo: LoteVivo; cabeca: LoteVivo; pe: LoteVivo };
  private readonly filho: { corpo: LoteVivo; cabeca: LoteVivo; pe: LoteVivo };
  private readonly lontras: LoteVivo;
  private readonly escamas: LoteVivo;
  private readonly fichas: LoteVivo;
  private readonly coracoes: LoteVivo;
  private readonly sapos: LoteVivo;
  private readonly boias: LoteVivo;
  private readonly brilhos: LoteVivo;
  private readonly luzes: LoteVivo;
  private readonly pocas: LoteVivo;
  private readonly bolhas: LoteVivo;
  private readonly aneis: LoteVivo;
  private readonly folhas: LoteVivo;
  /** as marcas redondas na água (o pulo, o tibum): x, fileira, idade, tamanho */
  private readonly marolas = Array.from({ length: 14 }, () => ({ x: 0, y: 0, z: 0, t: 9, r: 1 }));
  private proximaMarola = 0;
  /** o que cada peça de pisar está fazendo além da regra: o afundar da pisada, o tremor */
  private readonly pisadas = new Map<number, number>();
  private readonly saltos = new Map<number, number>();
  private readonly c = new THREE.Color();
  private t = 0;
  private fervura = 0;

  constructor() {
    const pinta = PINTADA(), novo = (g: THREE.BufferGeometry, n: number, o: { sombra?: boolean; mat?: THREE.Material; cor?: boolean; nome?: string } = {}): LoteVivo => { const l = new LoteVivo(g, o.mat ?? pinta, n, { sombra: o.sombra, cor: o.cor, nome: o.nome }); this.raiz.add(l.malha); return l; };
    this.raiz.name = 'palco-da-subida'; this.raiz.add(this.agua.malha, this.chao.grupo); this.espuma = new LencolDeEspuma(this.agua.uniforms.uTempo); this.raiz.add(this.espuma.malha, this.gotas.malha, this.confete.malha);
    this.troncos = [1, 2, 3, 4].map((c) => novo(geoTronco(c), 46, { nome: 'tronco' })); this.podres = [1, 2, 3, 4].map((c) => novo(geoTronco(c, true), 12, { nome: 'tronco-podre' }));
    this.ninfeias = [false, true].map((f) => novo(geoNinfeia(f), 34, { nome: 'ninfeia' })); this.pedregulhos = [3, 9].map((s) => novo(geoPedregulho(s), 40, { cor: true, nome: 'pedregulho' })); this.moitas = novo(geoMoita(), 30, { cor: true, nome: 'moita' }); this.cogumelos = novo(geoCogumelo(), 6, { nome: 'cogumelo' });
    const T = geoTartaruga(), K = geoCapivara(), M = geoPato(false), F = geoPato(true); this.tarta = { casco: novo(T.casco, 60, { nome: 'tartaruga' }), cabeca: novo(T.cabeca, 60), pata: novo(T.pata, 240, { sombra: false }) }; this.capi = { corpo: novo(K.corpo, 22, { nome: 'capivara' }), cabeca: novo(K.cabeca, 22), orelha: novo(K.orelha, 44, { sombra: false }) };
    this.mae = { corpo: novo(M.corpo, 6, { nome: 'pata' }), cabeca: novo(M.cabeca, 6), pe: novo(M.pe, 12, { sombra: false }) }; this.filho = { corpo: novo(F.corpo, 26, { nome: 'patinho' }), cabeca: novo(F.cabeca, 26), pe: novo(F.pe, 52, { sombra: false }) };
    this.lontras = novo(geoLontra(), 4, { nome: 'lontra' }); this.escamas = novo(geoEscama(), 60, { mat: toon(0xffffff, { corPorVertice: true, glow: 0.12 }), nome: 'escama' }); this.fichas = novo(geoFicha(), 12, { nome: 'ficha' }); this.sapos = novo(geoSapo(), 4, { nome: 'sapo' }); this.boias = novo(geoBoia(), 3, { nome: 'boia' });
    const s = new THREE.Shape(); s.moveTo(0, -0.2); s.bezierCurveTo(-0.34, 0.03, -0.2, 0.27, 0, 0.1); s.bezierCurveTo(0.2, 0.27, 0.34, 0.03, 0, -0.2); this.coracoes = novo(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -0.05), 8, { mat: toon(P.cogumeloVermelho, { glow: 0.25 }), nome: 'coracao' });
    const quad = new THREE.PlaneGeometry(1, 1); this.brilhos = novo(quad, 80, { sombra: false, mat: brilhoEmLote(P.subidaEscamaClara, 0.55), cor: true }); this.luzes = novo(quad, 76, { sombra: false, mat: brilhoEmLote(P.subidaLuz, 0.85), cor: true }); this.pocas = novo(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), 40, { sombra: false, mat: luzNoChao(P.subidaLuz, 0.5) });
    this.bolhas = novo(new THREE.IcosahedronGeometry(1, 2), 110, { mat: toon(0xffffff), cor: true, nome: 'crista-da-espuma' }); this.aneis = novo(new THREE.RingGeometry(0.8, 1, 26).rotateX(-Math.PI / 2), 14, { sombra: false, mat: toon(P.rioEspuma, { opacity: 0.75, glow: 0.3 }) });
    const folha = new THREE.BufferGeometry(); folha.setAttribute('position', new THREE.Float32BufferAttribute([-0.13, 0, 0, 0, 0.03, 0.06, 0.13, 0, 0, -0.13, 0, 0, 0.13, 0, 0, 0, 0.03, -0.06], 3)); folha.computeVertexNormals(); this.folhas = novo(folha, 34, { sombra: false, cor: true, mat: toon(0xffffff, { doubleSide: true }), nome: 'folhas-no-ar' });
    this.gotas.malha.castShadow = false; this.confete.malha.castShadow = false;
  }

  // ------------------------------------------------------------------ o que acontece

  /** o tempo da água, do vento e dos enfeites */
  get tempo(): number { return this.t; }
  marola(r: number, x: number, tamanho = 1, y = -0.22): void { const q = this.marolas[this.proximaMarola]; this.proximaMarola = (this.proximaMarola + 1) % this.marolas.length; q.x = x; q.y = r * DEGRAU.alto + y; q.z = -r * DEGRAU.fundo; q.t = 0; q.r = tamanho; }
  pisou(p: Plataforma): void { this.pisadas.set(p.n, 0); }
  pulouNoCogumelo(r: number): void { this.saltos.set(r, 0); }
  respingo(r: number, x: number, quantas: number, forca: number, cor: number = P.rioEspuma): void {
    const y = r * DEGRAU.alto, z = -r * DEGRAU.fundo;
    for (let i = 0; i < quantas; i++) { const a = Math.random() * 6.28, d = (0.4 + Math.random()) * forca; this.gotas.emitir({ x: x + Math.cos(a) * 0.2, y: y - 0.18, z: z + Math.sin(a) * 0.2, vx: Math.cos(a) * d * 0.9, vz: Math.sin(a) * d * 0.7, vy: (1.6 + Math.random() * 1.7) * forca, gravidade: 9, vida: 0.5 + Math.random() * 0.35, tamanho: 0.035 + Math.random() * 0.05, cor: i % 3 ? cor : P.rioCrista, esticar: 0.05 }); }
  }
  lascas(r: number, x: number, casas: number): void { for (let i = 0; i < casas * 9; i++) this.gotas.emitir({ x: x + (Math.random() - 0.5) * casas * PASSO, y: r * DEGRAU.alto + 0.05, z: -r * DEGRAU.fundo + (Math.random() - 0.5) * 0.5, vx: (Math.random() - 0.5) * 2.6, vy: 1.5 + Math.random() * 2, vz: (Math.random() - 0.3) * 1.6, gravidade: 9, vida: 0.7, tamanho: 0.05 + Math.random() * 0.05, cor: i % 2 ? P.subidaPodre : P.casaca, esticar: 0.04 }); }
  festa(p: THREE.Vector3, quantos = 60, cores: readonly number[] = [P.subidaEscama, P.cogumeloVermelho, P.rioMeio, P.subidaCerejeira, 0xffffff]): void { for (let i = 0; i < quantos; i++) { const a = Math.random() * 6.28, d = 0.6 + Math.random() * 2.6; this.confete.emitir({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * d, vz: Math.sin(a) * d * 0.7, vy: 3 + Math.random() * 3.6, gravidade: 5.5, arrasto: 0.9, vida: 1.5 + Math.random() * 0.8, tamanho: 0.045 + Math.random() * 0.045, cor: cores[i % cores.length], balanco: 0.7 }); } }

  // ------------------------------------------------------------------ o quadro

  /** `alto` é a fileira (com fração) em volta da qual a câmera está; `alem` esconde o que a câmera deixou para trás */
  desenhar(j: Cachoeira, alto: number, dt: number): void {
    this.t += dt; this.agua.tique(dt); this.vento.uniforms.uTempo.value += dt; const base = Math.max(0, Math.floor(alto)), T = DEGRAU, de = Math.max(0, base - JANELA.frente), ate = base + JANELA.fundo, dia = j.t;
    this.chao.em(base, (r) => j.gera.em(r).tipo === 'pedra', (r) => this.zonas.chao(r));
    for (const l of this.lotes()) l.limpa(); this.agua.limpa(); this.brilhos.limpa(); this.luzes.limpa(); this.pocas.limpa();
    for (let r = base - JANELA.frente; r <= ate; r++) if (r >= 0) { const f = j.gera.em(r); this.agua.por(r, f.tipo === 'pedra' ? 0 : f.v, naConta(r, 9), f.tipo === 'ninfeia' ? 1 : 0); } else this.agua.por(r, 0, naConta(r, 9), 0.5); this.agua.fim();
    for (let r = de; r <= ate; r++) { const f = j.gera.em(r); this.fileira(f, dia, dt); if (f.patos) this.patos(f); }
    for (const o of j.gera.coisas) if (!o.pegaram && o.r >= de && o.r <= ate) this.coisa(j, o);
    for (const l of j.lontras) if (l.avisa <= 0) { const y = l.r * T.alto + 0.05, z = -l.r * T.fundo; this.lontras.por(l.x + Math.sin(this.t * 9) * 0.06, y + Math.abs(Math.sin(this.t * 13)) * 0.08, z, Math.sin(this.t * 7) * 0.12, 1.15, 0.5, Math.sin(this.t * 9) * 0.16); if (Math.random() < dt * 40) this.respingo(l.r, l.x + (Math.random() - 0.5) * 0.5, 2, 0.7); }
    // a coluna em que ela vem: a água ferve antes
    for (const l of j.lontras) if (l.avisa > 0) for (let i = 0; i < 9; i++) { const r = base + i * 1.4 + ((this.t * 7) % 1.4), k = 1 - l.avisa / 1.15; this.bolhas.por(l.x + Math.sin(i * 3 + this.t * 11) * 0.22, r * T.alto + 0.06, -r * T.fundo + 0.2, 0, (0.09 + 0.05 * Math.sin(this.t * 17 + i)) * (0.4 + k), 0, 0, undefined, undefined, 0xffffff); }
    this.crista(j, dt); this.aguaMexida(dt); this.noAr(base);
    const halo = this.zonas.noite; if (halo > 0.05) for (const p of this.chao.luzes) { const v = (0.86 + 0.14 * Math.sin(this.t * 3.1 + p.z)) * halo; this.luzes.por(p.x, p.y, p.z, 0, 2.3 * v, 0, 0, undefined, undefined, 0xffffff); this.pocas.por(p.x * 0.94, p.y - 0.72, p.z + 0.25, 0, 1.9 * v, 0.36); }
    for (const l of this.lotes()) l.fim(); this.brilhos.fim(); this.luzes.fim(); this.pocas.fim(); this.gotas.update(dt); this.confete.update(dt);
  }
  private todos: LoteVivo[] | null = null;
  private lotes(): LoteVivo[] { return (this.todos ??= [...this.troncos, ...this.podres, ...this.ninfeias, ...this.pedregulhos, this.moitas, this.cogumelos, ...Object.values(this.tarta), ...Object.values(this.capi), ...Object.values(this.mae), ...Object.values(this.filho), this.lontras, this.escamas, this.fichas, this.coracoes, this.sapos, this.boias, this.bolhas, this.aneis, this.folhas]); }

  /** quanto uma peça de pisar está abaixo do lugar dela: a pisada, o cansaço, o mergulho, e o balanço da água */
  afunda(p: Plataforma, t: number): number {
    const f = fundoDa(p, t), q = this.pisadas.get(p.n); let d = Math.sin(this.t * 1.9 + p.n * 1.7) * 0.018 - (p.tipo === 'ninfeia' ? 0.15 : 0) - f * (p.tipo === 'ninfeia' ? 0.5 : 0.95); if (q !== undefined) d -= Math.exp(-q * 7) * Math.sin(Math.min(q * 11, 6.28)) * 0.13; return d;
  }
  private fileira(f: Fileira, t: number, dt: number): void {
    const T = DEGRAU, y0 = f.r * T.alto, z = -f.r * T.fundo;
    if (f.tipo === 'pedra') {
      this.c.copy(this.zonas.chao(f.r).pedra);
      for (let c = 0; c < f.fechadas.length; c++) if (f.fechadas[c]) { const s = naConta(f.r, 40 + c), x = xDaColuna(c) + (s - 0.5) * 0.12, giro = naConta(f.r, 60 + c) * 6.28; if (s < 0.68) this.pedregulhos[s < 0.34 ? 0 : 1].por(x, y0 - 0.06, z, giro, 0.92 + naConta(f.r, 70 + c) * 0.2, 0, 0, undefined, undefined, this.c); else this.moitas.por(x, y0 - 0.02, z, giro, 1.0, 0, 0, undefined, undefined, this.c); }
      if (f.cogumelo >= 0) { let k = 1; const q = this.saltos.get(f.r); if (q !== undefined) { this.saltos.set(f.r, q + dt); k = 1 - Math.exp(-q * 5) * Math.cos(q * 22) * 0.42; if (q > 2) this.saltos.delete(f.r); } const s = 1 + Math.sin(this.t * 2.4 + f.r) * 0.02; this.cogumelos.por(xDaColuna(f.cogumelo), y0, z, f.r, (2 - k) * 0.5 + 0.5, 0, 0, k * s, (2 - k) * 0.5 + 0.5); }
      return;
    }
    for (const p of f.plats) {
      const x = xDaPlataforma(p, t); if (Math.abs(x) - p.casas * PASSO / 2 > T.meia + 1.6) continue; const q = this.pisadas.get(p.n); if (q !== undefined) { if (q > 1.4) this.pisadas.delete(p.n); else this.pisadas.set(p.n, q + dt); }
      const y = y0 + this.afunda(p, t), s = Math.sign(p.v) || 1;
      if (p.tipo === 'tronco') {
        if (p.quebrou && y < y0 - 0.9) continue; const treme = p.racha !== null && !p.quebrou ? Math.sin(this.t * 46) * 0.03 : 0;
        (p.podre ? this.podres : this.troncos)[p.casas - 1].por(x + treme, y, z, 0, 1, Math.sin(this.t * 1.3 + p.n) * 0.05, Math.sin(this.t * 1.1 + p.n * 2) * 0.012 + treme * 0.6);
      } else if (p.tipo === 'ninfeia') this.ninfeias[p.n % 3 === 0 ? 1 : 0].por(x, y + 0.02, z, p.n * 1.9 + Math.sin(this.t * 0.6 + p.n) * 0.08, 1.02, Math.sin(this.t * 1.4 + p.n) * 0.02, p.cansa > 0.6 ? Math.sin(this.t * 24) * 0.04 * (p.cansa - 0.6) * 2 : 0);
      else if (p.tipo === 'tartaruga') {
        const estado = mergulhoDa(p, t); if (estado === 'avisa' && Math.random() < dt * 14) this.gotas.emitir({ x: x + (Math.random() - 0.5) * p.casas * 1.1, y: y0 - 0.05, z: z + 0.5, vy: 0.5, gravidade: -0.4, vida: 0.5, tamanho: 0.05 + Math.random() * 0.05, cor: 0xffffff });
        for (let c = 0; c < p.casas; c++) { const cx = x + (c - (p.casas - 1) / 2) * PASSO, b = Math.sin(this.t * 2.2 + p.n + c) * 0.02, giro = s > 0 ? 0 : Math.PI, rema = Math.sin(this.t * 4.4 + c * 1.3 + p.n), pesca = estado === 'avisa' ? 0.13 : 0; if (y < y0 - 0.85) continue; this.tarta.casco.por(cx, y + b, z, giro, 1, 0, s * rema * 0.02); this.tarta.cabeca.por(cx + s * (0.68 - pesca), y - 0.13 + b * 1.6 - pesca * 0.6, z, giro, 1, 0, Math.sin(this.t * 1.7 + c) * 0.06); for (const [dx, dz, l] of [[0.36, 0.42, 1], [0.36, -0.42, -1], [-0.36, 0.4, 1], [-0.36, -0.4, -1]] as const) this.tarta.pata.por(cx + s * dx, y - 0.3, z + dz, (l > 0 ? 0 : Math.PI) + s * l * rema * 0.6 * (dx > 0 ? 1 : -0.7), 1); }
      } else { const giro = s > 0 ? 0 : Math.PI, b = Math.sin(this.t * 1.6 + p.n) * 0.02, nada = Math.sin(this.t * 2.6 + p.n); this.capi.corpo.por(x, y + b, z, giro, 1.0, 0, nada * 0.015); this.capi.cabeca.por(x + s * 1.0, y - 0.04 + b + nada * 0.02, z, giro + nada * 0.05, 1, 0, 0.03 * nada); for (const l of [-1, 1]) this.capi.orelha.por(x + s * 0.86, y + 0.19 + b + nada * 0.02, z + l * 0.17, giro, 1, l * 0.35 + (Math.sin(this.t * 1.3 + p.n * 5) > 0.93 ? Math.sin(this.t * 40) * 0.3 : 0), -0.2); }
    }
  }
  private patos(f: Fileira): void {
    const q = f.patos!, s = Math.sign(q.v), y = f.r * DEGRAU.alto, z = -f.r * DEGRAU.fundo, bravo = q.reclama > 0;
    for (let i = 0; i < q.quantos; i++) {
      const x = q.x - s * i * FILA_DOS_PATOS; if (Math.abs(x) > DEGRAU.meia + 1.4) continue; const g = i ? this.filho : this.mae, e = i ? 0.74 : 1.35, giro = s > 0 ? 0 : Math.PI, passo = Math.sin((bravo ? this.t * 3 : q.x * 9) + i * 1.9), pula = bravo && i ? Math.abs(Math.sin(this.t * 13 + i)) * 0.09 : Math.abs(passo) * 0.018, alto = 0.115 * e;
      g.corpo.por(x, y + alto + pula - 0.1 * e, z, giro + passo * 0.1, e, passo * 0.1, bravo && !i ? 0.14 : 0); g.cabeca.por(x + s * 0.2 * e, y + alto + pula + 0.42 * e - 0.1 * e, z, giro + (bravo ? Math.sin(this.t * 6) * 0.2 : 0), e, 0, bravo && !i ? Math.sin(this.t * 21) * 0.16 : passo * 0.05);
      for (const l of [-1, 1]) g.pe.por(x + (bravo ? 0 : s * passo * l * 0.07 * e), y + alto + pula * 0.4, z + l * 0.085 * e, giro, e, 0, bravo ? 0 : passo * l * 0.4);
    }
  }
  private coisa(j: Cachoeira, o: Coisa): void {
    const p = o.plat, x = j.xDaCoisa(o); if (Math.abs(x) > DEGRAU.meia - 0.1) return; const b = p ? this.afunda(p, j.t) : 0, y = o.r * DEGRAU.alto + b + 0.52 + Math.sin(this.t * 2.6 + o.n) * 0.06, z = -o.r * DEGRAU.fundo, giro = Math.sin(this.t * 1.8 + o.n) * 0.75; if (b < -0.8) return;
    if (o.tipo === 'escama') this.escamas.por(x, y, z, giro, 1.12); else if (o.tipo === 'ficha') this.fichas.por(x, y + 0.04, z, giro, 1.3); else if (o.tipo === 'coracao') this.coracoes.por(x, y + 0.02, z, giro * 0.6, 1.05 + Math.sin(this.t * 5) * 0.06); else this.sapos.por(x, y - 0.5 + Math.max(0, Math.sin(this.t * 3)) * 0.12, z, 0, 1.45);
    const f = 0.36 + 0.16 * Math.sin(this.t * 4 + o.n); this.brilhos.por(x, y, z + 0.05, 0, o.tipo === 'ficha' ? 1.35 : 0.85, 0, 0, undefined, undefined, this.c.setRGB(f, f, f * (o.tipo === 'coracao' ? 0.6 : 1)));
  }
  boia(x: number, y: number, z: number, giro: number, tomba = 0): void { this.boias.por(x, y, z, giro, 1, tomba); this.boias.fim(); }
  sapo(x: number, y: number, z: number, giro: number, tomba = 0): void { this.sapos.por(x, y, z, giro, 1, tomba); this.sapos.fim(); }

  /** a CRISTA da espuma: as bolhas grandes fervendo na linha dela, e as gotas que ela cospe quando chega perto */
  private crista(j: Cachoeira, dt: number): void {
    const e = j.espuma, T = DEGRAU; this.espuma.em(e); this.espuma.cores(this.zonas.espuma.sombra, this.zonas.espuma.clara); this.fervura += dt;
    for (let i = 0; i < 68; i++) {
      const s = naConta(i, 5), fila = i % 3, x = ((i / 68) * 2 - 1) * 7.4 + (naConta(i, 6) - 0.5) * 0.4, ondas = Math.sin(this.fervura * (1.6 + s) + i * 2.3), r = e - fila * 0.42 + ondas * 0.16 - Math.abs(x) * 0.03, raio = (0.36 + s * 0.34) * (0.92 + ondas * 0.1);
      this.c.copy(fila ? this.zonas.espuma.clara : this.zonas.espuma.clara).lerp(this.zonas.espuma.sombra, fila * 0.22 + (s > 0.7 ? 0.18 : 0)); this.bolhas.por(x, r * T.alto + 0.16 + ondas * 0.1 + fila * 0.06, -r * T.fundo + 0.1, 0, raio, 0, 0, raio * 0.86, raio, this.c);
    }
    if (Math.random() < dt * 26) { const x = (Math.random() - 0.5) * 9.4; this.gotas.emitir({ x, y: e * T.alto + 0.4, z: -e * T.fundo, vx: (Math.random() - 0.5) * 1.4, vy: 2 + Math.random() * 1.8, vz: -0.5 - Math.random(), gravidade: 7, vida: 0.7, tamanho: 0.05 + Math.random() * 0.07, cor: 0xffffff }); }
  }
  /** folhas, pétalas ou vaga-lumes pelo ar: presos ao MUNDO (a câmera passa por eles), sempre em volta da dupla */
  private noAr(base: number): void {
    const n = this.zonas.noite, VAO = 18; for (let i = 0; i < 34; i++) {
      const a = naConta(i, 81), b = naConta(i, 82), c = naConta(i, 83), r = a * VAO + VAO * Math.round((base + 5 - a * VAO) / VAO), cai = (b * 4 + this.t * (0.5 + c * 0.45) * (1 - n * 0.9)) % 4, h = n > 0.5 ? 0.7 + b * 2 + Math.sin(this.t * 1.1 + i) * 0.35 : 3.6 - cai, x = (c * 2 - 1) * 5.4 + Math.sin(this.t * (0.6 + a * 0.5) + i * 2) * 0.7, s = n > 0.5 ? 0.55 * (0.4 + 0.6 * Math.max(0, Math.sin(this.t * 2.2 + i * 1.7))) : Math.min(1, cai * 2, (4 - cai) * 2) * (1.3 + b * 0.6);
      this.folhas.por(x, r * DEGRAU.alto + h, -r * DEGRAU.fundo + 0.5, this.t * (0.7 + a) + i, s, Math.sin(this.t * 1.7 + i) * 0.9, Math.sin(this.t * 1.3 + i * 2) * 0.9, s, s, this.zonas.ar); if (n > 0.5 && s > 0.3) this.luzes.por(x, r * DEGRAU.alto + h, -r * DEGRAU.fundo + 0.5, 0, 0.7 * s * n, 0, 0, undefined, undefined, 0xffffff);
    }
  }
  private aguaMexida(dt: number): void { for (const q of this.marolas) { q.t += dt; if (q.t > 0.7) continue; const k = q.t / 0.7, s = q.r * (0.35 + suave(k) * 0.85); this.aneis.por(q.x, q.y, q.z, 0, s, 0, 0, 1, s * 0.62); } }
}
