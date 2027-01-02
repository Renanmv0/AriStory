import type { GameAPI } from '../../../core/types';

/**
 * A MÃO de quem joga no ofurô (o Lotado e o Vazio): a nuvem vai para onde o dedo (ou o mouse) está e solta quando ele levanta; no
 * teclado, ← → e espaço. Nada tem hora certa.
 *
 * No dedo quem manda são os eventos de TOQUE, e não os de ponteiro: segurar parado para mirar é um toque longo, e o Safari cancela o
 * ponteiro no meio dele (ver `core/Input.ts`).
 */
export interface MesaDoDedo { /** quantos metros a tela mostra de lado a lado */ largura(): number; prende(x: number): number; jogando(): boolean; /** o robô de teste joga no lugar do dedo */ temRobo(): boolean; soltar(x: number): void; rabada(): void; /** a página vai fechar ou sumir */ guardar(): void; /** −1 quando a tina está virada */ lado?: 1 | -1 }

export class DedoNaTina {
  readonly toque = matchMedia('(pointer: coarse)').matches;
  /** para onde a nuvem vai */ alvo = 0;
  /** quem está apertando: o número do toque, −1 o mouse */ dedo: number | null = null;
  private veloc = 0; private readonly lado: number; private readonly ouvidos: ReadonlyArray<[EventTarget, string, (e: never) => void]>;

  constructor(private readonly g: GameAPI, private readonly m: MesaDoDedo) {
    this.lado = m.lado ?? 1; const j = window;
    this.ouvidos = [[j, 'pointerdown', (e: PointerEvent) => this.mouse(e, 'desce')], [j, 'pointermove', (e: PointerEvent) => this.mouse(e, 'anda')], [j, 'pointerup', (e: PointerEvent) => this.mouse(e, 'sobe')], [j, 'touchstart', (e: TouchEvent) => this.encostou(e)], [j, 'touchmove', (e: TouchEvent) => this.arrastou(e)], [j, 'touchend', (e: TouchEvent) => this.levantou(e)], [j, 'touchcancel', (e: TouchEvent) => { if (this.oDedo(e)) this.dedo = null; }], [j, 'pagehide', () => m.guardar()], [document, 'visibilitychange', () => { if (document.hidden) m.guardar(); }]];
  }
  ligar(): void { for (const [o, q, f] of this.ouvidos) o.addEventListener(q, f as EventListener); }
  desligar(): void { for (const [o, q, f] of this.ouvidos) o.removeEventListener(q, f as EventListener); }
  zerar(): void { this.alvo = this.veloc = 0; this.dedo = null; }

  private noMundo(clientX: number): number { return (clientX / innerWidth - 0.5) * this.m.largura() * this.lado; }
  private vale(e: Event): boolean { return this.m.jogando() && !this.m.temRobo() && e.target instanceof HTMLCanvasElement && !this.g.emDialogo(); }
  private mouse(e: PointerEvent, oQue: 'desce' | 'anda' | 'sobe'): void {
    if (e.pointerType === 'touch') return; if (oQue === 'sobe') { if (this.dedo !== -1) return; this.dedo = null; if (this.m.jogando()) this.m.soltar(this.alvo); return; }
    if (!this.vale(e) || (oQue === 'desce' && e.button > 0)) return; this.alvo = this.noMundo(e.clientX); this.veloc = 0; if (oQue === 'desce') this.dedo = -1;
  }
  private oDedo(e: TouchEvent): Touch | undefined { return this.dedo === null ? undefined : [...e.changedTouches].find((t) => t.identifier === this.dedo); }
  private encostou(e: TouchEvent): void { if (this.dedo !== null || !this.vale(e)) return; const t = e.changedTouches[0]; this.dedo = t.identifier; this.alvo = this.noMundo(t.clientX); }
  private arrastou(e: TouchEvent): void { const t = this.oDedo(e); if (t) this.alvo = this.noMundo(t.clientX); }
  private levantou(e: TouchEvent): void { const t = this.oDedo(e); if (!t) return; this.dedo = null; if (this.m.jogando() && !this.m.temRobo()) { this.alvo = this.noMundo(t.clientX); this.m.soltar(this.alvo); } }

  /** as teclas deste quadro (o manche cru: chega com o jogador travado; com o dedo na tela quem manda é o dedo) */
  teclas(dt: number): void {
    const g = this.g; if (g.emDialogo()) return; const d = this.dedo === null ? g.olharLivre().x * this.lado : 0; if (d) { this.veloc += (d * 4.6 - this.veloc) * (1 - Math.exp(-dt * 9)); this.alvo = this.m.prende(this.alvo + this.veloc * dt); } else this.veloc = 0;
    for (const t of ['Space', 'Enter', 'KeyE', 'ArrowDown', 'KeyS']) if (g.keyPressed(t, true)) { this.m.soltar(this.alvo); break; } if (g.keyPressed('KeyF', true)) this.m.rabada();
  }
}
