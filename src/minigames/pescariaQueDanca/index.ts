/**
 * ================================================= A PESCARIA QUE DANÇA: as regras (sem three)
 *
 * A Pescaria sem Anzol do avesso (`docs/O-AVESSO.md`, §11). De cá a pressa assusta; de lá o peixe se aborrece com calma e GOSTA DE DANÇA.
 * Cada um tem a sua: a cestinha passeia em roda em volta dele, no rumo e no compasso que ele pede. Quem mostra o passo é uma
 * ESTRELINHA que gira em volta do peixe: é só acompanhar. Ela espera quem ficou para trás, então ninguém erra: dança mais devagar. Quem
 * vai coladinho nela dança bonito, e três danças bonitas seguidas chamam o BAILE, que dá mais duas músicas.
 *
 * Os bolotinhas não dançam: fazem trenzinho atrás da cestinha. Não há relógio nem hora certa de apertar: a noite acaba quando
 * acabam as músicas.
 *
 * O quadro é o do pesqueiro (`u` para o meio do lago, `v` rio abaixo). `scripts/danca.mjs` joga centenas de noites sem navegador e mede.
 */
import { CESTA, DURA_A_TROCA, NO_POCO, PEIXES, POCO, SUBIDA, apertoEntre, nadar, type Especie, type Peixe, type Poco } from '../pescaria';

export type Achado = 'meia' | 'patinho-mu' | 'colher-torta' | 'sete';
export const ACHADOS: readonly Achado[] = ['meia', 'patinho-mu', 'colher-torta', 'sete'];
export type Presente = { tipo: 'koisinha'; quantas: number } | { tipo: 'achado'; qual: Achado };
export type Bailarina = Exclude<Especie, 'bolotinha'>;
export interface Danca { nome: string; /** quantas voltas */ voltas: number; /** radianos por segundo */ ritmo: number; /** inverte o rumo a cada tantas voltas (0: nunca) */ inverte: number; koisinha: number }
export const DANCAS: Record<Bailarina, Danca> = {
  carpa: { nome: 'valsa', voltas: 2, ritmo: 1.6, inverte: 0, koisinha: 0.42 },
  lambari: { nome: 'rodopio', voltas: 2.5, ritmo: 2.05, inverte: 0, koisinha: 0.34 },
  listrado: { nome: 'vai e volta', voltas: 2.25, ritmo: 1.8, inverte: 0.75, koisinha: 0.66 },
  bigode: { nome: 'bolero', voltas: 3, ritmo: 1.35, inverte: 0, koisinha: 1 },
};
/** a roda em volta do peixe, e até onde a estrela deixa quem acompanha ficar para trás (radianos) */
export const RODA = { raio: 0.64, espera: 0.95, cola: 0.5, chama: 1.0, larga: 1.75 } as const;
export const MUSICAS = 5, DURA_O_BAILE = 6.5, TONTO = 1.25, BOCEJA = 4, DORME = 8, ACHADOS_POR_KOISINHA = 3, BAILE_A_CADA = 3, MUSICAS_DO_BAILE = 2;
/** o trenzinho: quantos metros passeando com dois ou mais atrás até eles darem o presente */
export const TREM = { cabe: 3, metros: 7.5, passo: 0.34 } as const;
const TAU = Math.PI * 2, volta = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)), limita = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

export interface PeixeDeBaile extends Peixe {
  presente: Presente; /** para que lado ele quer girar agora */ sentido: 1 | -1; /** o ângulo da estrelinha em volta dele */ estrela: number; /** quanto já dançou, em radianos */ feito: number;
  /** segundos dançando bonito, e dançando */ bonito: number; dancando: number; /** segundos com a estrela esperando */ esperando: number; /** tonto de feliz */ tonto: number; /** dormindo de tédio */ sono: number; /** na fila do trenzinho (-1: fora) */ vagao: number;
}
export type AvisoDaDanca = { tipo: 'comecou' | 'largou' | 'inverteu' | 'volta' | 'bocejo' | 'dormiu' | 'encostou' | 'deu' | 'chegou' | 'foi' | 'vagao' | 'trem'; peixe: PeixeDeBaile } | { tipo: 'dancou'; peixe: PeixeDeBaile; estrelas: 1 | 2 | 3 } | { tipo: 'baile' | 'fimDoBaile' };
export interface ContasDaDanca { bonitas: number; listrados: number; trens: number; bailes: number; voltas: number; achados: number }

export class PescariaQueDanca {
  readonly peixes: PeixeDeBaile[] = []; readonly cesta = { u: -0.2, v: 0, vu: 0, vv: 0 };
  t = 0; musicas = MUSICAS; dancas = 0; koisinhas = 0; seguidas = 0; readonly achados: Achado[] = []; par: PeixeDeBaile | null = null; /** dando o presente */ dando: PeixeDeBaile | null = null; /** a cestinha subindo com o que veio */ vazia = 0; baile = 0; private vemBaile = false;
  readonly avisos: AvisoDaDanca[] = []; readonly contas: ContasDaDanca = { bonitas: 0, listrados: 0, trens: 0, bailes: 0, voltas: 0, achados: 0 };
  /** por onde a cestinha passou (o trenzinho anda nisto) */ readonly rastro: Array<{ u: number; v: number }> = []; private andouComTrem = 0; private numero = 0; private espera = 0.6; private jaVeioBigode = false; private semKoisinha = 0;
  constructor(private readonly acaso: () => number = Math.random, readonly poco: Poco = POCO, readonly recorde = 0) { for (const e of ['carpa', 'lambari', 'bolotinha', 'bolotinha', 'listrado'] as const) this.nascer(true, e); }

  get acabou(): boolean { return this.musicas <= 0 && !this.par && !this.dando && this.vazia <= 0 && this.baile <= 0 && !this.vemBaile && !this.peixes.some((p) => p.estado === 'feliz'); }
  /** o compasso aperta um tiquinho a cada dança */
  get pressa(): number { return 1 + Math.min(0.7, this.dancas * 0.055); }
  get trem(): PeixeDeBaile[] { return this.peixes.filter((p) => p.vagao >= 0).sort((a, b) => a.vagao - b.vagao); }
  danca(p: PeixeDeBaile): Danca { return DANCAS[p.especie as Bailarina]; }
  quanto(p: PeixeDeBaile): number { return p.especie === 'bolotinha' ? 0 : limita(p.feito / (this.danca(p).voltas * TAU), 0, 1); }
  /** onde a estrelinha está */
  daEstrela(p: PeixeDeBaile): { u: number; v: number } { return { u: p.u + Math.cos(p.estrela) * RODA.raio, v: p.v + Math.sin(p.estrela) * RODA.raio }; }

  // ------------------------------------------------------------------ quem vem
  private canto(k = 0.9): { u: number; v: number } { const a = this.acaso() * TAU, r = Math.sqrt(this.acaso()) * k; return { u: Math.cos(a) * r * this.poco.ru, v: Math.sin(a) * r * this.poco.rv }; }
  private longeDaqui(): { u: number; v: number } { let m = this.canto(0.62), melhor = -1; for (let i = 0; i < 12; i++) { const q = this.canto(0.62), d = Math.min(Math.hypot(q.u - this.cesta.u, q.v - this.cesta.v), ...this.peixes.map((p) => Math.hypot(p.u - q.u, p.v - q.v))); if (d > melhor) { melhor = d; m = q; } } return m; }
  private presente(e: Especie): Presente {
    if (e === 'bigode') return { tipo: 'koisinha', quantas: 3 }; if (e !== 'bolotinha' && (this.semKoisinha >= 2 || this.acaso() < DANCAS[e].koisinha)) { this.semKoisinha = 0; return { tipo: 'koisinha', quantas: 1 }; } if (e !== 'bolotinha') this.semKoisinha++; return { tipo: 'achado', qual: ACHADOS[Math.min(3, Math.floor(this.acaso() * 4))] };
  }
  private nascer(jaDentro: boolean, qual?: Especie): void {
    const bolotas = this.peixes.filter((p) => p.especie === 'bolotinha').length, s = this.acaso(), e: Especie = qual ?? (!this.jaVeioBigode && this.dancas >= 2 && s < 0.14 ? 'bigode' : bolotas < 2 ? 'bolotinha' : s < 0.45 ? 'lambari' : s < 0.76 ? 'carpa' : 'listrado'); if (e === 'bigode') this.jaVeioBigode = true;
    const para = this.longeDaqui(), lado = this.acaso() < 0.5 ? -1 : 1, de = jaDentro ? para : { u: this.poco.ru * (0.4 + this.acaso() * 0.9), v: lado * this.poco.rv * 1.65 };
    const p: PeixeDeBaile = { n: this.numero++, especie: e, carga: { tipo: 'moedinha' }, u: de.u, v: de.v, rumo: this.acaso() * TAU, vel: 0, estado: 'passeando', t: 0, confianca: 0, alvoU: para.u, alvoV: para.v, cisma: 0, pu: 0, pv: 0, vira: 0, presente: this.presente(e), sentido: this.acaso() < 0.5 ? 1 : -1, estrela: this.acaso() * TAU, feito: 0, bonito: 0, dancando: 0, esperando: 0, tonto: 0, sono: 0, vagao: -1 };
    if (!jaDentro) p.rumo = Math.atan2(para.v - de.v, para.u - de.u); this.peixes.push(p); if (!jaDentro) this.avisos.push({ tipo: 'chegou', peixe: p });
  }

  // ------------------------------------------------------------------ o quadro
  passo(dt: number, mu: number, mv: number): void {
    this.t += dt; const subia = this.vazia > 0; this.vazia -= dt; if (subia && this.vazia <= 0 && this.vemBaile) this.comecarOBaile(); if (this.baile > 0) { this.baile -= dt; if (this.baile <= 0) { this.avisos.push({ tipo: 'fimDoBaile' }); for (const p of this.peixes) if (p.estado === 'passeando') this.passear(p); } }
    this.levarACesta(dt, mu, mv); if (this.par) this.dancar(this.par, dt); else this.convidar();
    for (const p of [...this.peixes]) this.viver(p, dt); this.trenzinho();
    if (this.peixes.length < NO_POCO && this.musicas > 0 && this.baile <= 0) { this.espera -= dt; if (this.espera <= 0) { this.espera = 0.7; const dancam = this.peixes.filter((p) => p.especie !== 'bolotinha' && p.estado !== 'feliz').length; this.nascer(false, dancam < 2 ? (this.acaso() < 0.4 ? 'lambari' : this.acaso() < 0.6 ? 'carpa' : 'listrado') : undefined); } }
  }
  private levarACesta(dt: number, mu: number, mv: number): void {
    const c = this.cesta, m = Math.hypot(mu, mv), f = m > 1 ? 1 / m : 1, presa = this.dando || (this.par && this.par.tonto > 0) || this.vazia > 0, para = presa || (this.musicas <= 0 && this.baile <= 0) ? 0 : CESTA.vmax * 1.12 * f, k = 1 - Math.exp(-dt / (presa ? 0.12 : this.par ? 0.15 : 0.24)), u0 = c.u, v0 = c.v;
    c.vu += (mu * para - c.vu) * k; c.vv += (mv * para - c.vv) * k; c.u += c.vu * dt; c.v += c.vv * dt;
    // dançando, a roda segura a cestinha: quem joga só diz para onde, e ela não escapa nem atropela o peixe
    const p = this.par; if (p && m > 0.1 && !presa) { const x = c.u - p.u, y = c.v - p.v, r = Math.hypot(x, y) || 0.01, e = (RODA.raio - r) * (1 - Math.exp(-dt * 5.5)); c.u += (x / r) * e; c.v += (y / r) * e; }
    const r = Math.hypot(c.u / (this.poco.ru * 1.02), c.v / (this.poco.rv * 1.02)); if (r > 1) { c.u /= r; c.v /= r; c.vu *= 0.7; c.vv *= 0.7; }
    const q = this.rastro[this.rastro.length - 1]; if (!q || Math.hypot(c.u - q.u, c.v - q.v) > 0.05) { this.rastro.push({ u: c.u, v: c.v }); if (this.rastro.length > 60) this.rastro.shift(); } if (this.trem.length >= 2) this.andouComTrem += Math.hypot(c.u - u0, c.v - v0);
  }

  // ------------------------------------------------------------------ a dança
  /** quem está perto da cestinha e quer dançar, começa na hora */
  private convidar(): void {
    if (this.dando || this.vazia > 0 || this.musicas <= 0 || this.baile > 0) return; let m: PeixeDeBaile | null = null, q: number = RODA.chama; for (const p of this.peixes) { if (p.especie === 'bolotinha' || p.estado !== 'passeando' || p.cisma > 0) continue; const d = Math.hypot(p.u - this.cesta.u, p.v - this.cesta.v); if (d < q) { q = d; m = p; } } if (!m) return;
    this.par = m; m.estado = 'curioso'; m.t = 0; m.sono = 0; m.esperando = 0; m.estrela = Math.atan2(this.cesta.v - m.v, this.cesta.u - m.u) + m.sentido * 0.5; this.avisos.push({ tipo: 'comecou', peixe: m }); for (const o of this.peixes) if (o !== m && o.estado === 'passeando' && o.vagao < 0) this.darLugar(o, m);
  }
  private darLugar(o: PeixeDeBaile, m: PeixeDeBaile): void { const x = o.u - m.u, y = o.v - m.v, d = Math.hypot(x, y) || 0.01; if (d > 1.5) return; o.t = 0; o.alvoU = limita(m.u + (x / d) * 1.8, -this.poco.ru, this.poco.ru); o.alvoV = limita(m.v + (y / d) * 1.8, -this.poco.rv, this.poco.rv); }
  private largar(p: PeixeDeBaile, tipo: 'largou' | 'dormiu'): void { this.par = null; p.estado = 'passeando'; p.t = 0; p.feito *= 0.5; p.cisma = tipo === 'dormiu' ? 5 : 1.2; p.sono = tipo === 'dormiu' ? 4.5 : 0; p.confianca = this.quanto(p); this.avisos.push({ tipo, peixe: p }); }
  private dancar(p: PeixeDeBaile, dt: number): void {
    const D = this.danca(p), c = this.cesta; if (p.tonto > 0) { p.tonto -= dt; if (p.tonto <= 0) { this.par = null; this.dando = p; p.estado = 'vindo'; p.t = 0; } return; }
    const x = c.u - p.u, y = c.v - p.v, r = Math.hypot(x, y); if (r > RODA.larga) { this.largar(p, 'largou'); return; }
    const a = Math.atan2(y, x), falta = volta(p.estrela - a) * p.sentido, cheio = Math.floor(p.feito / TAU); p.dancando += dt;
    // a estrela anda no compasso; com a cestinha colada nela ela se anima, e com a cestinha longe ela espera
    const anda = falta > RODA.espera ? 0 : D.ritmo * this.pressa * (falta < 0.1 ? 1.35 : 1); if (anda) { p.estrela = volta(p.estrela + p.sentido * anda * dt); p.feito += anda * dt; p.esperando = Math.max(0, p.esperando - dt * 2); } else { p.esperando += dt; if (p.esperando > BOCEJA && p.esperando - dt <= BOCEJA) this.avisos.push({ tipo: 'bocejo', peixe: p }); if (p.esperando > DORME) { this.largar(p, 'dormiu'); return; } }
    if (Math.abs(falta - 0.25) < RODA.cola && Math.abs(r - RODA.raio) < 0.3) p.bonito += dt; p.confianca = this.quanto(p); if (Math.floor(p.feito / TAU) > cheio) { this.contas.voltas++; this.avisos.push({ tipo: 'volta', peixe: p }); }
    // o vai e volta: a cada tantas voltas o rumo troca (a estrela para, pisca e volta)
    if (D.inverte && anda) { const n = D.inverte * TAU; if (Math.floor(p.feito / n) > Math.floor((p.feito - anda * dt) / n) && p.feito < D.voltas * TAU - 0.3) { p.sentido = p.sentido > 0 ? -1 : 1; p.estrela = a + p.sentido * 0.4; this.avisos.push({ tipo: 'inverteu', peixe: p }); } }
    if (p.feito < D.voltas * TAU) return;
    const g = p.bonito / Math.max(0.1, p.dancando), estrelas = g > 0.74 ? 3 : g > 0.42 ? 2 : 1; p.tonto = TONTO; p.confianca = 1; this.dancas++; this.musicas--; this.seguidas = estrelas === 3 ? this.seguidas + 1 : 0; if (estrelas === 3) this.contas.bonitas++; if (p.especie === 'listrado') this.contas.listrados++; this.avisos.push({ tipo: 'dancou', peixe: p, estrelas }); if (this.seguidas >= BAILE_A_CADA) { this.seguidas = 0; this.vemBaile = true; }
  }

  // ------------------------------------------------------------------ os peixes
  private passear(p: PeixeDeBaile): void { const q = p.especie === 'bolotinha' ? this.canto(0.85) : this.longeDaqui(); p.alvoU = q.u; p.alvoV = q.v; p.t = 0; }
  private viver(p: PeixeDeBaile, dt: number): void {
    const j = PEIXES[p.especie], c = this.cesta, u0 = p.u, v0 = p.v; p.t += dt; p.cisma -= dt; p.sono = Math.max(0, p.sono - dt); let au = p.alvoU, av = p.alvoV, quer = j.vel, curva = 2.1, solta: { u: number; v: number } | null = this.vazia <= 0.6 ? c : null;
    if (p === this.par) { // gira no lugar, atrás da cestinha; e vai um tico para o meio, para a roda caber no poço
      const gira = p.tonto > 0 ? p.sentido * 11 * (p.tonto / TONTO) : limita(volta(Math.atan2(c.v - p.v, c.u - p.u) - p.rumo) * 5, -5, 5); p.vira += (gira - p.vira) * (1 - Math.exp(-dt * 9)); p.rumo += p.vira * dt; p.vel += (0.16 - p.vel) * (1 - Math.exp(-dt * 3)); const k = 1 - Math.exp(-dt * 1.6), mu = Math.max(0.05, this.poco.ru - RODA.raio - 0.06), mv = Math.max(0.05, this.poco.rv - RODA.raio - 0.06), r = Math.hypot(p.u / mu, p.v / mv); if (r > 1) { p.u += (p.u / r - p.u) * k; p.v += (p.v / r - p.v) * k; }
      let x = 0, y = 0; for (const o of this.peixes) if (o !== p && o.vagao < 0) { const a = apertoEntre(p, o); if (a.quanto > 0) { x += a.x * a.quanto * 9; y += a.y * a.quanto * 9; } } const f = Math.min(1, 0.6 / (Math.hypot(x, y) || 1)), e = 1 - Math.exp(-dt * 10); p.pu += (x * f - p.pu) * e; p.pv += (y * f - p.pv) * e; p.u += p.pu * dt; p.v += p.pv * dt; return;
    }
    switch (p.estado) {
      case 'passeando': {
        if (p.sono > 0) { quer = 0.02; break; } if (this.baile > 0) { const a = this.t * 1.25 + p.estrela, R = 0.74; au = Math.cos(a) * this.poco.ru * R; av = Math.sin(a) * this.poco.rv * R; quer = Math.min(1.9, Math.hypot(au - p.u, av - p.v) * 2.4); curva = 5; break; }
        if (p.vagao >= 0) { const q = this.rastro[Math.max(0, this.rastro.length - 1 - Math.round(((p.vagao + 1) * TREM.passo + 0.1) / 0.05))] ?? c, d = Math.hypot(q.u - p.u, q.v - p.v); au = q.u; av = q.v; quer = d < 0.07 ? 0 : Math.min(2.0, d * 3.6); curva = 6.5; solta = null; break; }
        // (a roda de quem dança é de quem dança: os outros saem de perto)
        if (this.par) { const x = p.u - this.par.u, y = p.v - this.par.v, d = Math.hypot(x, y) || 0.01; if (d < 1.05) { au = p.u + (x / d) * 0.8; av = p.v + (y / d) * 0.8; quer = 0.75; curva = 5; break; } }
        if (p.especie !== 'bolotinha') quer *= 0.55; if (Math.hypot(au - p.u, av - p.v) < 0.35 || p.t > 7) this.passear(p); break;
      }
      case 'vindo': { const d = Math.hypot(c.u - p.u, c.v - p.v), chega = j.tam + 0.17; au = c.u; av = c.v; curva = 6; quer = Math.max(0.12, Math.min(0.9, (d - chega) * 2.6)); if (d < chega + 0.03 || p.t > 3) { p.estado = 'trocando'; p.t = 0; p.vel = 0; this.avisos.push({ tipo: 'encostou', peixe: p }); } break; }
      case 'trocando': { quer = 0; au = c.u; av = c.v; curva = 5; if (p.t >= DURA_A_TROCA) { this.dando = null; this.receber(p.presente); this.irEmbora(p); this.avisos.push({ tipo: 'deu', peixe: p }); this.vazia = SUBIDA; } break; }
      case 'feliz': { quer = 1.15; curva = 3.4; if (Math.abs(p.v) > this.poco.rv * 1.6 || p.t > 6) { this.peixes.splice(this.peixes.indexOf(p), 1); this.avisos.push({ tipo: 'foi', peixe: p }); return; } break; }
    }
    nadar(p, { au, av, quer, curva }, dt, this.peixes, solta, this.poco, u0, v0);
  }
  private receber(x: Presente): void { if (x.tipo === 'koisinha') this.koisinhas += x.quantas; else { this.achados.push(x.qual); this.contas.achados++; } }
  private irEmbora(p: PeixeDeBaile): void { p.estado = 'feliz'; p.t = 0; p.vagao = -1; p.alvoU = Math.min(this.poco.ru * 0.8, p.u + 0.9); p.alvoV = (p.v > 0 ? -1 : 1) * this.poco.rv * 2.1; }

  // ------------------------------------------------------------------ o trenzinho e o baile
  private trenzinho(): void {
    if (this.baile > 0) return; const fila = this.trem; for (const p of this.peixes) if (p.especie === 'bolotinha' && p.vagao < 0 && p.estado === 'passeando' && p.cisma <= 0 && fila.length < TREM.cabe && this.vazia <= 0 && Math.hypot(p.u - this.cesta.u, p.v - this.cesta.v) < 0.62) { p.vagao = fila.length; fila.push(p); this.avisos.push({ tipo: 'vagao', peixe: p }); }
    if (fila.length < 2) { this.andouComTrem = 0; return; } if (this.andouComTrem < TREM.metros || this.par || this.dando || this.vazia > 0) return;
    this.andouComTrem = 0; this.contas.trens++; this.receber(fila[0].presente); this.avisos.push({ tipo: 'trem', peixe: fila[0] }); for (const p of fila) { p.vagao = -1; if (p === fila[0]) this.irEmbora(p); else { p.cisma = 6; this.passear(p); } }
  }
  private comecarOBaile(): void { this.vemBaile = false; this.baile = DURA_O_BAILE; this.musicas += MUSICAS_DO_BAILE; this.koisinhas++; this.contas.bailes++; const roda = this.peixes.filter((p) => p.estado === 'passeando'), ang = (p: PeixeDeBaile): number => Math.atan2(p.v / this.poco.rv, p.u / this.poco.ru); roda.sort((a, b) => ang(a) - ang(b)); const a0 = roda[0] ? ang(roda[0]) : 0; roda.forEach((p, i) => { p.estrela = a0 + (i / roda.length) * TAU - this.t * 1.25; }); for (const p of this.peixes) { p.vagao = -1; p.sono = 0; } this.avisos.push({ tipo: 'baile' }); }

  /** o que o Senhor Graveto paga pelos achados */
  get dosAchados(): number { return Math.max(Math.floor(this.achados.length / ACHADOS_POR_KOISINHA), this.koisinhas || !this.achados.length ? 0 : 1); }
  get temRecorde(): boolean { return this.dancas > this.recorde && this.dancas > MUSICAS; }
}

// ------------------------------------------------------------------ a missão do dia
export interface MissaoDaDanca { id: string; texto: string; nao: string; meta: number; quanto: (j: PescariaQueDanca) => number }
const MISSOES: readonly MissaoDaDanca[] = [
  { id: 'dancas', texto: 'Dançar 6 vezes numa noite', nao: 'Não dançar 6 vezes', meta: 6, quanto: (j) => j.dancas }, { id: 'bonitas', texto: 'Dançar bonito 3 vezes', nao: 'Não dançar bonito 3 vezes', meta: 3, quanto: (j) => j.contas.bonitas },
  { id: 'vaivem', texto: 'Dançar o vai e volta 2 vezes', nao: 'Não dançar o vai e volta 2 vezes', meta: 2, quanto: (j) => j.contas.listrados }, { id: 'trem', texto: 'Fazer um trenzinho', nao: 'Não fazer trenzinho', meta: 1, quanto: (j) => j.contas.trens },
  { id: 'baile', texto: 'Chamar o baile', nao: 'Não chamar o baile', meta: 1, quanto: (j) => j.contas.bailes }, { id: 'achados', texto: 'Achar 3 coisas esquisitas', nao: 'Não achar 3 coisas esquisitas', meta: 3, quanto: (j) => j.contas.achados }, { id: 'voltas', texto: 'Dar 10 voltas inteiras', nao: 'Não dar 10 voltas', meta: 10, quanto: (j) => j.contas.voltas },
];
export const PREMIO_DA_DANCA = 2;
export function missaoDaDanca(dia: string): MissaoDaDanca { let h = 57; for (const c of dia) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15; return MISSOES[h % MISSOES.length]; }

// ------------------------------------------------------------------ os robôs
export interface JeitoDeDancar { /** segundos até reagir */ atraso: number; /** 0 a 1: quanto a mão treme */ treme: number; /** só as oito direções do teclado */ teclas: boolean; forca: number; /** de vez em quando para e olha */ distrai: number }
export const JEITOS_DE_DANCAR = { bom: { atraso: 0.08, treme: 0.1, teclas: false, forca: 1, distrai: 0 }, teclado: { atraso: 0.16, treme: 0, teclas: true, forca: 1, distrai: 0.02 }, normal: { atraso: 0.24, treme: 0.3, teclas: false, forca: 0.95, distrai: 0.05 }, comecando: { atraso: 0.4, treme: 0.5, teclas: false, forca: 0.8, distrai: 0.18 }, parado: { atraso: 9, treme: 0, teclas: false, forca: 0, distrai: 1 } } satisfies Record<string, JeitoDeDancar>;
export class PilotoDaDanca {
  private readonly fila: Array<{ t: number; m: [number, number] }> = []; private para = 0; private ruido = 0; private alvo: PeixeDeBaile | null = null;
  constructor(private readonly j: PescariaQueDanca, private readonly jeito: JeitoDeDancar, private readonly acaso: () => number = Math.random) {}
  manche(dt: number): [number, number] {
    const j = this.j, G = this.jeito, c = j.cesta; this.ruido += ((this.acaso() * 2 - 1) * G.treme * 2.6 - this.ruido) * Math.min(1, dt * 4); this.para -= dt; if (this.para < -1 && this.acaso() < G.distrai * dt * 2) this.para = 0.5 + this.acaso() * 1.2; let mu = 0, mv = 0;
    if (j.par && j.par.tonto <= 0) { const p = j.par, e = j.daEstrela({ ...p, estrela: p.estrela + p.sentido * 0.2 }); mu = e.u - c.u; mv = e.v - c.v; } else if (!j.dando && j.vazia <= 0 && j.baile <= 0) { if (!this.alvo || this.alvo.estado !== 'passeando' || this.alvo.sono > 0 || !j.peixes.includes(this.alvo)) this.alvo = j.peixes.filter((p) => p.especie !== 'bolotinha' && p.estado === 'passeando' && p.cisma <= 0.5 && Math.abs(p.v) < j.poco.rv).sort((a, b) => Math.hypot(a.u - c.u, a.v - c.v) - Math.hypot(b.u - c.u, b.v - c.v))[0] ?? null; if (this.alvo) { mu = this.alvo.u - c.u; mv = this.alvo.v - c.v; } }
    const d = Math.hypot(mu, mv), f = (d < 0.05 ? 0 : Math.min(1, d * 4)) * G.forca; let a = Math.atan2(mv, mu) + this.ruido; if (G.teclas) a = (Math.round((a / Math.PI) * 4) / 4) * Math.PI; this.fila.push({ t: j.t, m: d ? [Math.cos(a) * f, Math.sin(a) * f] : [0, 0] }); while (this.fila.length > 1 && this.fila[1].t <= j.t - G.atraso) this.fila.shift(); return this.para > 0 || G.forca === 0 ? [0, 0] : this.fila[0].m;
  }
}
