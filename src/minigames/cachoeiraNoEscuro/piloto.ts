import { sorteio } from '../cachoeira/fileiras';
import { PASSO, xDaPedra, type Direcao, type NoEscuro } from './index';

/**
 * O PILOTO da Cachoeira no Escuro: quem joga no teste no lugar da dupla. Ele só usa o que se VÊ: pedra acesa, pedra dentro da luz da
 * cintura, ou a que ele viu acesa há pouco (`lembra`). O que separa um jeito do outro é gente: a demora, o erro, e a afobação.
 */
export interface JeitoNoEscuro { pensa: number; /** a chance de errar a direção, a cada pulo */ erra: number; /** a chance de ir sem ver */ afobado: number; /** por quantos segundos lembra de uma pedra que se apagou */ lembra: number; /** a chance de buscar a koisinha do lado */ guloso: number }
export const JEITOS_NO_ESCURO = {
  bom: { pensa: 0.16, erra: 0.012, afobado: 0.01, lembra: 2.5, guloso: 0.8 }, normal: { pensa: 0.34, erra: 0.035, afobado: 0.03, lembra: 1.5, guloso: 0.6 }, comecando: { pensa: 0.6, erra: 0.07, afobado: 0.07, lembra: 0.6, guloso: 0.4 }, afobado: { pensa: 0.05, erra: 0.02, afobado: 0.6, lembra: 0, guloso: 0 }, parado: { pensa: 2.2, erra: 0, afobado: 0, lembra: 1, guloso: 0 },
} as const satisfies Record<string, JeitoNoEscuro>;

export class PilotoNoEscuro {
  private readonly sorte: () => number; private quando = 0; private vista = new Map<number, number>(); private volta: Direcao | null = null; private sorteou = false;
  constructor(private readonly j: NoEscuro, readonly jeito: JeitoNoEscuro, semente = 1) { this.sorte = sorteio(semente * 31 + 9); }
  passo(): void {
    const j = this.j, q = this.jeito, eu = j.eu; if (j.acabou || j.bolha) return; const T = j.cava.trilha; for (let i = j.noPasso; i < Math.min(T.length, j.noPasso + 8); i++) { const p = T[i].pedra; if (p && p.luz > 0.1) this.vista.set(p.n, j.t); }
    if (eu.estado !== 'pe') { this.quando = j.t + q.pensa * (0.6 + this.sorte() * 0.8); this.sorteou = false; return; } if (j.t < this.quando) return; this.quando = j.t + 0.05; const x = j.x(eu.em);
    if (this.volta) { const d = this.volta; this.volta = null; if (!j.alvoDoPulo(eu.em, d).molha) { j.pedir(d); return; } }
    if (!this.sorteou) { this.sorteou = true; if (this.sorte() < q.afobado) { j.pedir('baixo'); return; } if (this.sorte() < q.erra) { j.pedir((['baixo', 'esquerda', 'direita'] as const)[Math.floor(this.sorte() * 3)]); return; } }
    // a koisinha brilhando do lado
    for (const d of ['esquerda', 'direita'] as const) { const a = j.alvoDoPulo(eu.em, d); if (!a.bate && !a.molha && a.em.pedra?.coisa && a.em.pedra.tipo === 'pedra' && !T[j.noPasso + 1]?.pedra?.coisa && this.sorte() < q.guloso) { j.pedir(d); this.volta = d === 'esquerda' ? 'direita' : 'esquerda'; return; } }
    const aqui = T[j.noPasso], n = T[j.noPasso + 1]; if (!n) return; const naTrilha = eu.em.pedra === aqui.pedra; if (!naTrilha) { const d: Direcao = aqui.d > eu.em.d ? 'baixo' : aqui.d < eu.em.d ? 'cima' : j.x({ d: aqui.d, pedra: aqui.pedra, x: 0 }) > x ? 'direita' : 'esquerda'; if (!j.alvoDoPulo(eu.em, d).molha) j.pedir(d); else for (const e of ['cima', 'esquerda', 'direita'] as const) if (!j.alvoDoPulo(eu.em, e).molha && !j.alvoDoPulo(eu.em, e).bate) { j.pedir(e); return; } return; }
    const p = n.pedra; if (!aqui.pedra && Math.abs(j.x(eu.em) - (aqui.c - 3) * PASSO) > 0.3) { j.pedir((aqui.c - 3) * PASSO > j.x(eu.em) ? 'direita' : 'esquerda'); return; } if (!p) { const c = (n.c - 3) * PASSO; if (aqui.pedra?.tipo === 'anda' || Math.abs(c - x) < 0.2 || n.d > eu.em.d) j.pedir('baixo'); return; }
    const X = xDaPedra(p, j.t), ve = p.luz > 0.08 || j.t - (this.vista.get(p.n) ?? -99) < q.lembra || Math.hypot(X - x, (n.d - eu.em.d) * 1.35) < j.alcance * 0.8; if (!ve) return;
    const d: Direcao = n.d > eu.em.d ? 'baixo' : X > x ? 'direita' : 'esquerda', a = j.alvoDoPulo(eu.em, d); if (a.em.pedra === p) j.pedir(d);
  }
}
