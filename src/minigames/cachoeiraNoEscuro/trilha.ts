/**
 * ================================================= A CACHOEIRA NO ESCURO: o caminho (sem three)
 *
 * A descida é uma escada de fileiras, como a da Cachoeira Acima, só que o que há para pisar são PEDRAS soltas no escuro. O `Cavador`
 * abre, por semente e sem fim, a TRILHA (o caminho que o outro conhece) e espalha em volta dela as pedras que não levam a lugar
 * nenhum, as que andam de lado, as que são cogumelinhos fingindo, as koisinhas e os vaga-lumes. Sempre há caminho: a trilha é aberta
 * primeiro, e nada do que vem depois a fecha.
 *
 * `d` é a profundidade em fileiras (um metro cada): 0 é o alto, e cresce para baixo.
 */
import { COLUNAS, PASSO, sorteio, xDaColuna } from '../cachoeira/fileiras';

export { COLUNAS, PASSO, xDaColuna };
/** de quantos em quantos metros se muda de andar (pela bolha) */
export const ANDAR = 40;
/** quantas fileiras a bolha desce sozinha */
export const BOLHA_DESCE = 7;

export type TipoDePedra = 'pedra' | 'anda' | 'falsa';
export type CoisaNoEscuro = 'koisinha' | 'lume';
export interface Pedra {
  n: number; d: number; tipo: TipoDePedra;
  /** o meio do vaivém (parada: o lugar dela), a amplitude e o ponto do ciclo */
  x0: number; vai: number; fase: number; ritmo: number;
  /** quanto está acesa (0 a 1), em quanto tempo ela se apaga, e de quem é a luz */
  luz: number; dura: number; dele: boolean;
  coisa: CoisaNoEscuro | null;
  /** a que ri: já foi pisada (conta para baixo) */
  riu: number;
}
export interface Linha { d: number; /** o descanso: pedra de ponta a ponta, sempre aceso */ patamar: boolean; /** o patamar de onde sai a bolha */ bolha: boolean; pedras: Pedra[] }
/** um passo da trilha: a pedra (ou, no patamar, só o lugar) */
export interface Passo { d: number; c: number; pedra: Pedra | null; /** para qual coluna a pedra que anda tem que levar antes do próximo passo */ sai: number; /** o pedaço do caminho bonito */ bonito: boolean }

const suave = (k: number): number => Math.max(0, Math.min(1, k));
/** quanto a profundidade já apertou: 0 no alto, 1 lá pelos 110 m */
export const fundura = (d: number): number => suave(d / 110);

export class Cavador {
  readonly linhas: Linha[] = [];
  readonly trilha: Passo[] = [];
  private readonly sorte: () => number;
  private contagem = 0; private c = 3; private ateOPatamar = 4; private ultimaKoisinha = 0; private ultimoLume = 0; private ultimaFalsa = 0; private ultimaAnda = 0;
  constructor(readonly semente: number) { this.sorte = sorteio(semente * 13 + 3); }

  em(d: number): Linha { const q = Math.max(0, Math.floor(d)); while (this.linhas.length <= q) this.mais(); return this.linhas[q]; }
  private entre(a: number, b: number): number { return a + (b - a) * this.sorte(); }
  private inteiro(a: number, b: number): number { return Math.floor(this.entre(a, b + 0.999999)); }
  private chance(p: number): boolean { return this.sorte() < p; }
  private pedra(d: number, c: number, tipo: TipoDePedra = 'pedra'): Pedra { return { n: this.contagem++, d, tipo, x0: xDaColuna(c), vai: 0, fase: 0, ritmo: 0, luz: 0, dura: 1, dele: false, coisa: null, riu: 0 }; }

  private mais(): void {
    const d = this.linhas.length, noAndar = d % ANDAR, bolha = d > 0 && noAndar === 0, f = fundura(d), L: Linha = { d, patamar: false, bolha, pedras: [] }; this.linhas.push(L);
    // (em volta da bolha, e por onde ela passa, é tudo patamar: chega-se e sai-se em terra firme)
    const doElevador = d >= ANDAR && noAndar < BOLHA_DESCE + 1;
    if (d < 2 || bolha || doElevador || this.ateOPatamar <= 0) {
      L.patamar = true; this.trilha.push({ d, c: this.c, pedra: null, sai: this.c, bonito: false });
      this.ateOPatamar = this.inteiro(7, 8 + Math.round(f * 3)); return;
    }
    this.ateOPatamar--; const bolhaJa = ANDAR - noAndar <= 2;
    // ------ a pedra que anda: pega a dupla aqui e leva de lado
    if (d >= 11 && d - this.ultimaAnda >= (f > 0.5 ? 3 : 5) && !bolhaJa && this.chance(0.3 + f * 0.25)) {
      this.ultimaAnda = d; const lado = this.c <= 1 ? 1 : this.c >= COLUNAS - 2 ? -1 : this.chance(0.5) ? 1 : -1, longe = f > 0.45 && this.c + lado * 2 >= 0 && this.c + lado * 2 < COLUNAS && this.chance(0.5) ? 2 : 1, para = this.c + lado * longe, p = this.pedra(d, this.c, 'anda');
      p.x0 = (xDaColuna(this.c) + xDaColuna(para)) / 2; p.vai = (Math.abs(para - this.c) * PASSO) / 2 + 0.12; p.ritmo = (0.62 + f * 0.42) / p.vai; p.fase = this.entre(0, 6.28); L.pedras.push(p); this.trilha.push({ d, c: this.c, pedra: p, sai: para, bonito: false }); this.c = para; this.enfeitar(L, new Set()); return;
    }
    // ------ a trilha: um pedaço de lado, e desce
    const bonito = d >= 6 && !bolhaJa && this.chance(0.13), cru = this.sorte(), lados = bonito ? 3 : cru < 0.42 - f * 0.2 ? 0 : cru < 0.84 - f * 0.1 ? 1 : 2, para = lados === 0 ? this.c : this.escolher(lados), dir = Math.sign(para - this.c), passa = new Set<number>();
    for (let c = this.c; ; c += dir) { passa.add(c); const p = this.pedra(d, c); L.pedras.push(p); this.trilha.push({ d, c, pedra: p, sai: c, bonito: bonito && c !== this.c }); if (c === para) break; }
    const antes = this.c; this.c = para;
    if (bonito) { const q = L.pedras[L.pedras.length - 2]; q.coisa = 'lume'; this.ultimoLume = d; this.atalho = antes; } this.enfeitar(L, passa);
    // ------ a que ri: no lugar onde a trilha vira, seguindo reto
    if (dir && d >= 15 && d - this.ultimaFalsa >= 3 && this.chance(0.34 + f * 0.3)) { this.falsaEm = antes; this.ultimaFalsa = d; }
  }
  private atalho = -1; private falsaEm = -1;
  private escolher(lados: number): number { const e = this.c - lados, d = this.c + lados; if (e < 0) return Math.min(COLUNAS - 1, d); if (d >= COLUNAS) return Math.max(0, e); return this.chance(0.5) ? e : d; }

  /** as pedras de fora da trilha: o atalho de quem não quis o caminho bonito, a que ri, a da koisinha, e uma ou outra à toa */
  private enfeitar(L: Linha, passa: Set<number>): void {
    const d = L.d, ocupadas = new Set(passa), anda = L.pedras.find((p) => p.tipo === 'anda'), livre = (c: number): boolean => c >= 0 && c < COLUNAS && !ocupadas.has(c) && (!anda || Math.abs(xDaColuna(c) - anda.x0) > anda.vai + PASSO * 0.95), por = (c: number, tipo: TipoDePedra = 'pedra'): Pedra => { const p = this.pedra(d, c, tipo); ocupadas.add(c); L.pedras.push(p); return p; };
    if (this.atalho >= 0) { if (livre(this.atalho)) por(this.atalho); this.atalho = -1; }
    if (this.falsaEm >= 0) { if (livre(this.falsaEm)) por(this.falsaEm, 'falsa'); this.falsaEm = -1; }
    // a koisinha brilha sozinha no escuro, numa pedra apagada do lado da trilha
    if (!anda && passa.size && d >= 6 && d - this.ultimaKoisinha >= 13 && this.chance(0.27)) { const p = [Math.min(...passa) - 1, Math.max(...passa) + 1].filter(livre); if (p.length) { por(p[this.inteiro(0, p.length - 1)]).coisa = 'koisinha'; this.ultimaKoisinha = d; } }
    if (!anda && passa.size && d >= 8 && d - this.ultimoLume >= 9 && this.chance(0.25)) { const q = L.pedras[this.inteiro(0, passa.size - 1)]; if (!q.coisa) { q.coisa = 'lume'; this.ultimoLume = d; } }
    if (d > 4 && this.chance(0.3)) { const c = this.inteiro(0, COLUNAS - 1); if (livre(c)) por(c); }
  }
}
/** onde a pedra está no instante `t` */
export const xDaPedra = (p: Pedra, t: number): number => (p.vai ? p.x0 + Math.sin(t * p.ritmo + p.fase) * p.vai : p.x0);
