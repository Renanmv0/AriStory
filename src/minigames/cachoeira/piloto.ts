import { BEIRA, PASSO, PULO, faltaParaMergulhar, firme, sorteio, type Apoio, type Cachoeira, type Direcao } from './index';

/**
 * O PILOTO da Cachoeira Acima: quem joga no teste (e na foto) no lugar da dupla. Ele PENSA pela mesma regra de pulo da
 * partida (`alvoDoPulo`): procura, nos próximos segundos, o caminho mais curto até a próxima laje, esperando os troncos
 * chegarem. O que separa um jeito do outro é gente: quanto demora a reagir, quanto erra a hora, e quantas vezes pula sem
 * olhar.
 */
export interface Jeito { /** quanto demora a reagir (s) */ pensa: number; /** quanto erra a hora do pulo (s) */ erra: number; /** a chance de pular sem olhar, a cada pouso */ afobado: number; /** quanto vai atrás do prêmio do lado */ guloso: number; /** volta para puxar quem ficou pendurado */ volta: boolean; /** quantos segundos à frente ele enxerga */ olha: number }
export const JEITOS = {
  perfeito: { pensa: 0.02, erra: 0, afobado: 0, guloso: 0.3, volta: true, olha: 5 },
  bom: { pensa: 0.2, erra: 0.05, afobado: 0.008, guloso: 0.35, volta: true, olha: 3.2 },
  sozinho: { pensa: 0.2, erra: 0.05, afobado: 0.008, guloso: 0.35, volta: false, olha: 3.2 },
  normal: { pensa: 0.36, erra: 0.1, afobado: 0.025, guloso: 0.3, volta: true, olha: 2.2 },
  comecando: { pensa: 0.55, erra: 0.16, afobado: 0.05, guloso: 0.2, volta: true, olha: 1.4 },
  afobado: { pensa: 0.05, erra: 0.02, afobado: 0.5, guloso: 0, volta: false, olha: 0.4 },
} as const satisfies Record<string, Jeito>;

const DIRECOES: readonly Direcao[] = ['cima', 'esquerda', 'direita', 'baixo'], TIQUE = 0.1, POUSO = 2;
interface No { em: Apoio; i: number; desde: number; pai: No | null; d: Direcao | null }

/** o caminho mais curto de `de` até a próxima laje de cima (ou, sem ela, o mais alto que se aguenta em pé) */
export function planejar(j: Cachoeira, de: Apoio, comeca: number, olha: number): { d: Direcao; quando: number; chega: boolean } | null {
  const ate = Math.ceil(olha / TIQUE), camadas: No[][] = Array.from({ length: ate + POUSO + 1 }, () => []), vistos = new Set<string>(), t0 = j.t + comeca;
  const lontra = (x: number, r: number, t: number): boolean => j.lontras.some((l) => { if (l.pegou || Math.abs(l.x - x) > 0.7) return false; const q = t - j.t - l.avisa; return q > -0.15 && Math.abs(l.r - Math.max(0, q) * 12.5 - r) < 1.4; });
  const aguenta = (n: No, t: number): boolean => { const p = n.em.plat, x = j.x(n.em, t); return Math.abs(x) < BEIRA - 0.08 && (!p || (firme(p, t) && (p.tipo !== 'ninfeia' || p.cansa + (t - n.desde) / 3.2 < 0.95) && (!p.podre || t - n.desde < 0.9) && faltaParaMergulhar(p, t) > 0.05)) && !lontra(x, n.em.r, t); };
  const por = (n: No): void => { if (n.i >= camadas.length) return; const p = n.em.plat, k = `${n.em.r}:${p?.n ?? 'l'}:${n.em.u.toFixed(1)}:${n.i}`; if (!vistos.has(k)) { vistos.add(k); camadas[n.i].push(n); } };
  por({ em: de, i: 0, desde: j.t, pai: null, d: null }); let melhor: No | null = null, nota = -Infinity;
  const volta = (n: No): { d: Direcao; quando: number } | null => { let q: No = n, primeiro: No | null = null; while (q.pai) { if (q.d) primeiro = q; q = q.pai; } return primeiro ? { d: primeiro.d!, quando: t0 + (primeiro.i - POUSO) * TIQUE } : null; };
  for (let i = 0; i < camadas.length; i++) for (const n of camadas[i]) {
    if (n.em.r > de.r && !n.em.plat && j.gera.em(n.em.r).tipo === 'pedra') { const v = volta(n); if (v) return { ...v, chega: true }; }
    const q = n.em.r * 3 - n.i * 0.05 + (n.em.plat ? -Math.abs(j.x(n.em, t0 + i * TIQUE) + n.em.plat.v) * 0.4 : 0); if (q > nota && n.pai && volta(n)) { nota = q; melhor = n; }
    const t = t0 + i * TIQUE; if (aguenta(n, t + TIQUE)) por({ em: n.em, i: i + 1, desde: n.desde, pai: n, d: null });
    for (const d of DIRECOES) { const a = j.alvoDoPulo(n.em, d, t); if (a.bate || a.molha) continue; const m: No = { em: a.em, i: i + POUSO, desde: t + PULO.dura, pai: n, d }; if (aguenta(m, t + PULO.dura + 0.05)) por(m); }
  }
  const v = melhor ? volta(melhor) : null; return v ? { ...v, chega: false } : null;
}

export class Piloto {
  private readonly sorte: () => number;
  private plano: { d: Direcao; quando: number } | null = null;
  private pensado = -1;
  private pulos = 0;
  constructor(private readonly j: Cachoeira, readonly jeito: Jeito, semente = 1) { this.sorte = sorteio(semente * 977 + 5); }
  passo(): void {
    const j = this.j, eu = j.eu; if (j.acabou || eu.estado !== 'pe' || j.parado) { this.plano = null; this.pensado = -1; return; }
    if (this.pensado < 0) { this.pulos++; this.pensado = j.t; if (this.sorte() < this.jeito.afobado) { this.plano = { d: 'cima', quando: j.t + 0.05 }; return; } }
    if (!this.plano) { if (j.t < this.pensado) return; this.plano = this.pensar(); if (!this.plano) { this.pensado = j.t + 0.15; return; } }
    if (j.t >= this.plano.quando) { j.pedir(this.plano.d); this.plano = null; this.pensado = -1; }
  }
  private pensar(): { d: Direcao; quando: number } | null {
    const j = this.j, eu = j.eu.em, x = j.x(eu), q = this.jeito, demora = Math.max(0, q.pensa * (0.6 + this.sorte() * 0.8) - (j.t - this.pensado)), erro = (this.sorte() + this.sorte() + this.sorte() - 1.5) * 2 * q.erra;
    if (q.volta && j.par.estado === 'pendurado' && j.par.em.r === eu.r - 1 && Math.abs(j.par.em.u - x) < PASSO * 1.4) return { d: 'baixo', quando: j.t + demora };
    if (this.sorte() < q.guloso && j.espuma < eu.r - 4) for (const d of ['esquerda', 'direita'] as const) { const a = j.alvoDoPulo(eu, d, j.t + demora); if (!a.bate && !a.molha && Math.abs(j.x(a.em)) < BEIRA - 1 && j.gera.coisas.some((o) => !o.pegaram && o.r === eu.r && Math.abs(j.xDaCoisa(o) - j.x(a.em)) < 0.4)) return { d, quando: j.t + demora }; }
    const p = planejar(j, eu, demora, q.olha); return p ? { d: p.d, quando: Math.max(j.t, p.quando + erro) } : null;
  }
}
