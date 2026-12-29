import { MAIOR, Ofuro, RAIOS, sorteio } from './index';

/** OS ROBÔS que jogam o Ofurô Lotado nos testes: a mesma conta, com mais ou menos capricho */
export interface JeitoDeJogar { /** quanto ele erra o lugar */ mira: number; /** quanto a escolha é no chute, de 0 a 1 */ chute: number; /** quanto espera entre um e outro */ pausa: number; /** usa a rabada quando aperta */ rabada: boolean; /** pensa em quem fica do lado */ arruma: number; /** quantos lugares ele imagina até o fim */ imagina?: number }
export const JEITOS = {
  afobado: { mira: 0.5, chute: 1, pausa: 0.55, rabada: false, arruma: 0 },
  comecando: { mira: 0.22, chute: 0.35, pausa: 1.5, rabada: true, arruma: 0.3 },
  normal: { mira: 0.1, chute: 0.1, pausa: 1.6, rabada: true, arruma: 0.8 },
  bom: { mira: 0.05, chute: 0, pausa: 1.8, rabada: true, arruma: 1.2 },
  /** olha antes: imagina cada lugar com a física de verdade e escolhe o que deixa a tina mais folgada */
  mestre: { mira: 0, chute: 0, pausa: 2.0, rabada: true, arruma: 1, imagina: 11 },
} satisfies Record<string, JeitoDeJogar>;

export class PilotoDoOfuro {
  private t = 0; private readonly sorte: () => number;
  /** onde ele quer soltar */ x = 0;
  constructor(private readonly j: Ofuro, private readonly q: JeitoDeJogar, semente = 1) { this.sorte = sorteio(semente * 7 + 3); this.pensar(); }
  passo(dt: number): void {
    const j = this.j; this.t += dt; if (j.acabou) return; if (this.q.rabada && j.rabadas && j.aperto > 0.32) j.rabada();
    if (this.t < this.q.pausa || j.espera > 0) return; this.pensar(); if (j.soltar(this.x)) this.t = 0;
  }
  private pensar(): void {
    const j = this.j, n = j.naVez, m = 2 - RAIOS[n]; if (this.sorte() < this.q.chute) { this.x = (this.sorte() * 2 - 1) * m; return; }
    if (this.q.imagina) { this.imaginar(this.q.imagina, m); return; }
    let melhor = -1e9, onde = 0;
    for (let i = 0; i <= 28; i++) {
      const x = -m + (2 * m * i) / 28, { y, em } = j.ondeCai(x); let v = -y * 2.2; if (em) { if (em.n === n) v += 14; else if (em.n === n + 1) v += 1.6 * this.q.arruma; else if (em.n < n) v -= (n - em.n) * 1.5 * this.q.arruma; }
      // perto de um igual já ajuda; os grandes moram num canto só
      for (const b of j.hospedes) { const d = Math.hypot(b.x - x, b.y - y) - b.r - RAIOS[n]; if (b.n === n && d < 0.35) v += 5 * (1 - d / 0.35) * this.q.arruma; if (b.n === j.proximo && Math.abs(b.x - x) < b.r * 0.8 && b.y > y - 0.4 && b.n !== n) v -= 2 * this.q.arruma; }
      v -= x * (n / MAIOR) * 1.5 * this.q.arruma; v += this.sorte() * 0.5; if (v > melhor) { melhor = v; onde = x; }
    }
    this.x = j.prende(onde + (this.sorte() * 2 - 1) * this.q.mira);
  }
  private imaginar(quantos: number, m: number): void {
    const tina = this.j.guardar(); let melhor = -1e9;
    for (let i = 0; i < quantos; i++) {
      const x = -m + (2 * m * i) / (quantos - 1), k = Ofuro.abrir(tina)!; k.soltar(x); for (let q = 0; q < 75 && !k.acabou; q++) k.passo(1 / 60); let v = (k.pontos - this.j.pontos) * 0.4, alto = 0;
      for (const b of k.hospedes) { alto = Math.max(alto, b.y + b.r); v -= 1.1; for (const c of k.hospedes) if (c !== b) { const d = Math.hypot(b.x - c.x, b.y - c.y) - b.r - c.r; if (b.n === c.n) v += d < 0.5 ? 1.2 - d : 0; else if (d < 0.1 && b.n + 1 === c.n) v += 0.5; else if (d < 0.05 && c.n > b.n + 2 && b.y < c.y) v -= 0.5; } v += b.n > 5 ? -b.x * 0.4 * (b.n - 5) : 0; }
      v -= alto * 1.5 + (k.acabou ? 200 : 0) + k.aperto * 20; if (v > melhor) { melhor = v; this.x = x; }
    }
  }
}
