/**
 * A PESCARIA SEM ANZOL (`docs/CHALES.md`): as regras, sem three e sem tela.
 *
 * Os peixes do remanso guardam o que cai no rio. Na ponta da vara não tem anzol, tem uma CESTINHA com uma migalha: quem
 * confia encosta, põe na cestinha o que achou, leva a migalha e vai embora contente. Ninguém é puxado, ninguém sai da
 * água à força, e o pior que acontece é um peixe levar um susto e voltar daqui a pouco.
 *
 * O que se joga é DELICADEZA: levar a cestinha até o peixe certo sem pressa. Cada espécie tem o seu limite (`medo`, a
 * velocidade da cestinha que a espanta) e o seu tempo (`calma`). Os bolotinhas são enxeridos: não têm medo de nada,
 * chegam primeiro e quase sempre trazem tralha — ir atrás de uma ficha é também sair de fininho de perto deles. Não há
 * relógio nem hora certa de apertar: a rodada acaba quando acabam as migalhas.
 *
 * O quadro é o do pesqueiro: `u` para o meio do rio, `v` rio abaixo, o zero no meio do poço.
 */
export type Especie = 'bolotinha' | 'lambari' | 'carpa' | 'listrado' | 'bigode';
export type Tralha = 'bota' | 'colher' | 'patinho' | 'oculos' | 'xicara' | 'guarda-chuvinha';
export type Carga = { tipo: 'ficha'; quantas: number } | { tipo: 'moedinha' } | { tipo: 'tralha'; qual: Tralha };

export interface JeitoDePeixe { /** meio comprimento, em metros */ tam: number; vel: number; /** a cestinha mais depressa que isto (m/s) o espanta */ medo: number; /** segundos perto dela até confiar */ calma: number; /** de quão longe ele repara nela */ alcance: number; /** as chances do que traz */ ficha: number; moedinha: number }
export const PEIXES: Record<Especie, JeitoDePeixe> = {
  bolotinha: { tam: 0.2, vel: 0.34, medo: 9, calma: 4.2, alcance: 1.15, ficha: 0.04, moedinha: 0.16 },
  lambari: { tam: 0.17, vel: 0.56, medo: 0.95, calma: 3.4, alcance: 0.95, ficha: 0.3, moedinha: 0.25 },
  carpa: { tam: 0.27, vel: 0.36, medo: 0.78, calma: 4.4, alcance: 0.95, ficha: 0.55, moedinha: 0.15 },
  listrado: { tam: 0.22, vel: 0.48, medo: 0.62, calma: 5.0, alcance: 0.92, ficha: 0.8, moedinha: 0.1 },
  bigode: { tam: 0.42, vel: 0.24, medo: 0.5, calma: 7.0, alcance: 1.05, ficha: 1, moedinha: 0 },
};
export const TRALHAS: readonly Tralha[] = ['bota', 'colher', 'patinho', 'oculos', 'xicara', 'guarda-chuvinha'];

export const POCO = { ru: 1.7, rv: 2.35 } as const;
export const MIGALHAS = 5, NO_POCO = 5;
/** a cestinha: a maior velocidade e em quanto tempo ela pega embalo (toque curto = passo de fininho) */
export const CESTA = { vmax: 1.75, embalo: 0.55 } as const;
/** quanto dura a troca, com o peixe na beira da cestinha */
export const DURA_A_TROCA = 1.7;
/** a tralha que os castores levam: de quantas em quantas vira uma ficha */
export const TRALHAS_POR_FICHA = 3;

export type EstadoDoPeixe = 'passeando' | 'curioso' | 'vindo' | 'trocando' | 'feliz' | 'assustado';
export interface Peixe {
  n: number; especie: Especie; carga: Carga;
  u: number; v: number; /** para onde ele nada (0 é `+u`) */ rumo: number; vel: number;
  estado: EstadoDoPeixe; t: number; /** 0 a 1 */ confianca: number;
  alvoU: number; alvoV: number;
}
export type Aviso = { tipo: 'susto' | 'encostou' | 'trocou' | 'foi' | 'chegou'; peixe: Peixe };

export class Pescaria {
  readonly peixes: Peixe[] = [];
  readonly cesta = { u: -0.2, v: 0, vu: 0, vv: 0 };
  /** a velocidade da cestinha, alisada: é o que os peixes sentem */
  pressa = 0;
  migalhas = MIGALHAS;
  fichas = 0; moedinhas = 0; readonly tralhas: Tralha[] = [];
  sustos = 0; t = 0;
  trocando: Peixe | null = null;
  readonly avisos: Aviso[] = [];
  /** a cestinha sendo enchida de novo (ninguém repara nela) */
  private vazia = 0;
  private numero = 0; private espera = 0.8; private jaVeioBigode = false;
  constructor(private readonly acaso: () => number = Math.random) { for (let i = 0; i < NO_POCO; i++) this.nascer(true); }

  get acabou(): boolean { return this.migalhas <= 0 && !this.trocando && !this.peixes.some((p) => p.estado === 'feliz'); }
  /** a tralha que os castores levam no fim, em fichas (sem ficha nenhuma, eles sempre dão uma) */
  get fichasDaTralha(): number { return Math.max(Math.floor(this.tralhas.length / TRALHAS_POR_FICHA), this.fichas || !this.tralhas.length ? 0 : 1); }

  /** para onde ele passeia: os tímidos não vão sozinhos para perto da cestinha (é ela que vai até eles) */
  private passeio(e: Especie): { u: number; v: number } { let q = this.sorteado(); for (let i = 0; i < 8 && e !== 'bolotinha' && Math.hypot(q.u - this.cesta.u, q.v - this.cesta.v) < 1.35; i++) q = this.sorteado(); return q; }
  private sorteado(): { u: number; v: number } { const a = this.acaso() * Math.PI * 2, r = Math.sqrt(this.acaso()) * 0.9; return { u: Math.cos(a) * r * POCO.ru, v: Math.sin(a) * r * POCO.rv }; }
  private carregar(e: Especie): Carga {
    const comFicha = this.peixes.filter((p) => p.carga.tipo === 'ficha' && p.estado !== 'feliz').length, j = PEIXES[e], s = this.acaso();
    if (e === 'bigode') return { tipo: 'ficha', quantas: 3 };
    if (s < j.ficha || (comFicha === 0 && e !== 'bolotinha')) return { tipo: 'ficha', quantas: 1 };
    if (s < j.ficha + j.moedinha) return { tipo: 'moedinha' };
    return { tipo: 'tralha', qual: TRALHAS[Math.min(TRALHAS.length - 1, Math.floor(this.acaso() * TRALHAS.length))] };
  }
  private nascer(jaDentro: boolean): void {
    const bolotas = this.peixes.filter((p) => p.especie === 'bolotinha').length, s = this.acaso();
    // sempre um ou dois enxeridos; o bigodudo é raro, e um só por rodada
    const especie: Especie = !this.jaVeioBigode && !jaDentro && s < 0.12 ? 'bigode' : bolotas === 0 || (bolotas < 2 && s < 0.4) ? 'bolotinha' : s < 0.62 ? 'lambari' : s < 0.84 ? 'carpa' : 'listrado';
    if (especie === 'bigode') this.jaVeioBigode = true;
    const para = jaDentro ? this.sorteado() : this.passeio(especie), lado = this.acaso() < 0.5 ? -1 : 1, de = jaDentro ? this.sorteado() : { u: POCO.ru * (0.4 + this.acaso() * 0.9), v: lado * POCO.rv * 1.65 };
    const p: Peixe = { n: this.numero++, especie, carga: this.carregar(especie), u: de.u, v: de.v, rumo: Math.atan2(para.v - de.v, para.u - de.u), vel: 0, estado: 'passeando', t: 0, confianca: 0, alvoU: para.u, alvoV: para.v };
    this.peixes.push(p); if (!jaDentro) this.avisos.push({ tipo: 'chegou', peixe: p });
  }

  /** um passo: `mu`, `mv` é o manche (de -1 a 1) */
  passo(dt: number, mu: number, mv: number): void {
    this.t += dt; this.vazia -= dt; const c = this.cesta, m = Math.hypot(mu, mv), f = m > 1 ? 1 / m : 1, para = this.trocando || this.migalhas <= 0 ? 0 : CESTA.vmax * f, k = 1 - Math.exp(-dt / (this.trocando ? 0.12 : CESTA.embalo));
    c.vu += (mu * para - c.vu) * k; c.vv += (mv * para - c.vv) * k; c.u += c.vu * dt; c.v += c.vv * dt;
    const r = Math.hypot(c.u / (POCO.ru * 0.94), c.v / (POCO.rv * 0.94)); if (r > 1) { c.u /= r; c.v /= r; c.vu *= 0.6; c.vv *= 0.6; }
    this.pressa += (Math.hypot(c.vu, c.vv) - this.pressa) * (1 - Math.exp(-dt / 0.12));
    for (const p of [...this.peixes]) this.viver(p, dt);
    if (this.peixes.length < NO_POCO && this.migalhas > 0) { this.espera -= dt; if (this.espera <= 0) { this.espera = 0.8; this.nascer(false); } }
  }

  private viver(p: Peixe, dt: number): void {
    const j = PEIXES[p.especie], c = this.cesta, u0 = p.u, v0 = p.v, du = c.u - p.u, dv = c.v - p.v, d = Math.hypot(du, dv); p.t += dt;
    let quer = j.vel, curva = 2.1, au = p.alvoU, av = p.alvoV;
    switch (p.estado) {
      case 'passeando': case 'curioso': {
        const repara = d < j.alcance + (p.estado === 'curioso' ? 0.12 : 0) && this.migalhas > 0 && !this.trocando && this.vazia <= 0;
        if (repara && this.pressa > j.medo) { this.assustar(p, du, dv); return; }
        if (repara) {
          if (p.estado === 'passeando') { p.estado = 'curioso'; p.t = 0; }
          p.confianca = Math.min(1, p.confianca + (dt / j.calma) * (1.2 - 0.55 * (d / j.alcance)));
          // chega perto e fica olhando, a um corpo de distância
          const perto = j.tam + 0.32; au = c.u; av = c.v; curva = 3.2; quer = d < perto || p.confianca < 0.25 ? 0 : Math.min(j.vel, (d - perto) * 1.6 + 0.05);
          if (p.confianca >= 1) { this.trocando = p; p.estado = 'vindo'; p.t = 0; for (const o of this.peixes) if (o !== p) this.darLugar(o); }
        } else {
          if (p.estado === 'curioso') p.estado = 'passeando';
          p.confianca = Math.max(0, p.confianca - dt * 0.09);
          if (Math.hypot(au - p.u, av - p.v) < 0.35 || p.t > 7) { const q = this.passeio(p.especie); p.alvoU = q.u; p.alvoV = q.v; p.t = 0; }
        }
        break;
      }
      case 'vindo': {
        const chega = j.tam + 0.17; au = c.u; av = c.v; curva = 5; quer = Math.max(0.12, Math.min(0.75, (d - chega) * 2.4));
        if (d < chega + 0.03) { p.estado = 'trocando'; p.t = 0; p.vel = 0; this.avisos.push({ tipo: 'encostou', peixe: p }); }
        break;
      }
      case 'trocando': {
        quer = 0; au = c.u; av = c.v; curva = 5;
        if (p.t >= DURA_A_TROCA) {
          this.migalhas--; this.trocando = null; if (p.carga.tipo === 'ficha') this.fichas += p.carga.quantas; else if (p.carga.tipo === 'moedinha') this.moedinhas++; else this.tralhas.push(p.carga.qual);
          p.estado = 'feliz'; p.t = 0; const lado = p.v >= c.v ? 1 : -1; p.alvoU = p.u + 1.1; p.alvoV = lado * POCO.rv * 2.1; this.avisos.push({ tipo: 'trocou', peixe: p });
          this.vazia = 1.4;
        }
        break;
      }
      case 'feliz': {
        quer = 1.15; curva = 3.4;
        if (Math.abs(p.v) > POCO.rv * 1.6 || p.t > 6) { this.peixes.splice(this.peixes.indexOf(p), 1); this.avisos.push({ tipo: 'foi', peixe: p }); return; }
        break;
      }
      case 'assustado': { quer = 1.7 * Math.exp(-p.t * 1.1) + 0.3; curva = 6; if (p.t > 2.0) { p.estado = 'passeando'; p.t = 0; const q = this.passeio(p.especie); p.alvoU = q.u; p.alvoV = q.v; } break; }
    }
    const rumo = Math.atan2(av - p.v, au - p.u); let g = rumo - p.rumo; while (g > Math.PI) g -= Math.PI * 2; while (g < -Math.PI) g += Math.PI * 2;
    p.rumo += Math.max(-curva * dt, Math.min(curva * dt, g));
    // virando muito, anda menos (senão orbita o alvo)
    p.vel += (quer * (1 - Math.min(0.75, Math.abs(g) * 0.45)) - p.vel) * (1 - Math.exp(-dt * 3.2)); p.u += Math.cos(p.rumo) * p.vel * dt; p.v += Math.sin(p.rumo) * p.vel * dt;
    // ninguém passa por dentro de ninguém, nem da cestinha
    for (const o of this.peixes) if (o !== p && p.estado !== 'trocando') { const x = p.u - o.u, y = p.v - o.v, q = Math.hypot(x, y) || 0.01, folga = (j.tam + PEIXES[o.especie].tam) * 0.95; if (q < folga) { const e = Math.min(folga - q, 0.6 * dt); p.u += (x / q) * e; p.v += (y / q) * e; } }
    const x = p.u - c.u, y = p.v - c.v, q = Math.hypot(x, y) || 0.01, folga = j.tam + 0.15; if (q < folga) { const e = Math.min(folga - q, 1.0 * dt); p.u += (x / q) * e; p.v += (y / q) * e; }
    if (p.estado !== 'feliz') { const r = Math.hypot(p.u / (POCO.ru * 1.05), p.v / (POCO.rv * 1.05)); if (r > 1 && p.t > 0.4 && Math.abs(p.v) < POCO.rv * 1.3) { const e = 1 - (1 - 1 / r) * Math.min(1, dt * 2.5); p.u *= e; p.v *= e; } }
    // (o empurrão de todos somados nunca passa de um nado depressa)
    const mu = p.u - u0, mv = p.v - v0, anda = Math.hypot(mu, mv), teto = 2.0 * dt; if (anda > teto) { p.u = u0 + (mu / anda) * teto; p.v = v0 + (mv / anda) * teto; }
  }

  /** quem estava só olhando se afasta: um de cada vez na cestinha, e a conversa recomeça */
  private darLugar(o: Peixe): void {
    const c = this.cesta, x = o.u - c.u, y = o.v - c.v, d = Math.hypot(x, y) || 0.01; o.confianca *= 0.25;
    if ((o.estado !== 'passeando' && o.estado !== 'curioso') || d > 1.5) return;
    o.estado = 'passeando'; o.t = 0; o.alvoU = Math.max(-POCO.ru, Math.min(POCO.ru, c.u + (x / d) * 1.9)); o.alvoV = Math.max(-POCO.rv, Math.min(POCO.rv, c.v + (y / d) * 1.9));
  }

  private assustar(p: Peixe, du: number, dv: number): void {
    const foge = Math.atan2(-dv, -du) + (this.acaso() - 0.5) * 0.8, fu = p.u + Math.cos(foge) * 1.6, fv = p.v + Math.sin(foge) * 1.6;
    p.estado = 'assustado'; p.t = 0; p.confianca *= 0.35; p.alvoU = Math.max(-POCO.ru, Math.min(POCO.ru * 1.15, fu)); p.alvoV = Math.max(-POCO.rv * 1.15, Math.min(POCO.rv * 1.15, fv)); this.sustos++; this.avisos.push({ tipo: 'susto', peixe: p });
  }
}
