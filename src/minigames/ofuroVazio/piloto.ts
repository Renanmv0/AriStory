import { RAIOS, sorteio } from '../ofuro';
import type { OfuroVazio } from './index';

/** OS ROBÔS que jogam o Ofurô Vazio nos testes: a mesma conta, com mais ou menos capricho */
export interface JeitoDeEsvaziar { mira: number; chute: number; pausa: number; balanca: boolean; arruma: number }
export const JEITOS_DO_VAZIO = { afobado: { mira: 0.5, chute: 1, pausa: 0.55, balanca: false, arruma: 0 }, comecando: { mira: 0.24, chute: 0.3, pausa: 1.6, balanca: true, arruma: 0.3 }, normal: { mira: 0.1, chute: 0.08, pausa: 1.6, balanca: true, arruma: 0.8 }, bom: { mira: 0.05, chute: 0, pausa: 1.7, balanca: true, arruma: 1.2 } } satisfies Record<string, JeitoDeEsvaziar>;

export class PilotoDoVazio {
  private t = 0; private readonly sorte: () => number; /** onde ele quer soltar */ x = 0;
  constructor(private readonly j: OfuroVazio, private readonly q: JeitoDeEsvaziar, semente = 1) { this.sorte = sorteio(semente * 7 + 3); this.pensar(); }
  passo(dt: number): void { const j = this.j; this.t += dt; if (j.acabou || j.entreTinas > 0) return; if (this.q.balanca && j.balancos && j.aperto > 0.3) j.balancar(); if (this.t < this.q.pausa || j.espera > 0) return; this.pensar(); if (j.soltar(this.x)) this.t = 0; }
  private pensar(): void {
    const j = this.j, n = j.naVez, r = RAIOS[n], m = 2 - r; if (this.sorte() < this.q.chute) { this.x = (this.sorte() * 2 - 1) * m; return; } let melhor = -1e9, onde = 0;
    for (let i = 0; i <= 30; i++) {
      const x = -m + (2 * m * i) / 30, { y, em } = j.ondeCai(x, n); let v = -y * 1.1; if (em?.n === n) v += 9 - Math.abs(em.x - x) * 1.5; else for (const b of j.hospedes) { const d = Math.hypot(b.x - x, b.y - y) - b.r - r; if (b.n === n && d < 0.7) v += (3.2 - d * 3) * this.q.arruma; else if (d < 0.25 && Math.abs(b.n - n) === 1) v += 0.5 * this.q.arruma; }
      if (em && em.n !== n && em.n < n) v -= 0.5 * this.q.arruma; if (v > melhor) { melhor = v; onde = x; }
    }
    this.x = j.prende(onde + (this.sorte() * 2 - 1) * this.q.mira * (r + 0.3));
  }
}
