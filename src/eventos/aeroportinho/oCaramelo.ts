import type { GameAPI } from '../../core/types';
import type { Caramelo, ChapeuDoCaramelo } from '../../entities/bichos/aeroportinho/Caramelo';
import type { Relogio } from '../aeroporto/ajudantes';
import { CARAMELO } from '../aeroporto/prosa';

/** uma fala, e a tarefa em que o Caramelo fica a partir dela */
export type Passo = readonly [quem: string, texto: string, tarefa?: Caramelo['tarefa']];

/**
 * O CARAMELO EM CENA: falar mexendo a boca, correr de quatro de um serviço para o outro (chega, levanta e troca de chapéu) e
 * ficar de posto. O jogo da cidadezinha é este: é sempre ele, e ele jura que é um primo.
 */
export class EmCena {
  private vez = 0;
  constructor(readonly c: Caramelo, private readonly t: Relogio) {}
  async falas(g: GameAPI, lista: readonly Passo[]): Promise<void> { for (const f of lista) await this.diz(g, f); }
  async diz(g: GameAPI, [quem, texto, tarefa]: Passo): Promise<void> {
    if (tarefa) this.c.tarefa = tarefa; const eu = ++this.vez; this.c.falando = quem === CARAMELO; void this.t.esperar(0.4 + texto.length * 0.042).then(() => { if (eu === this.vez) this.c.falando = false; }); await g.say([texto], quem); this.c.falando = false;
  }
  /** já no lugar, na pose (o corte não mostra ninguém se ajeitando) */
  por(x: number, z: number, giro: number, tarefa: Caramelo['tarefa'] = 'esperar', y = 0): void { const { c } = this; c.quatroPatas = false; c.tarefa = tarefa; c.group.visible = true; c.encarar(x + Math.sin(giro) * 5, z + Math.cos(giro) * 5); c.group.position.set(x, y, z); c.group.rotation.y = giro; for (let i = 0; i < 14; i++) c.update(0.05); c.group.position.set(x, y, z); c.group.rotation.y = giro; }
  /** corre de quatro pelos pontos; no último, levanta virado para `giro` e, se for o caso, troca de cargo */
  async correr(pontos: ReadonlyArray<readonly [number, number]>, giro: number, chapeu?: ChapeuDoCaramelo, v = 3.4): Promise<void> {
    const { c } = this; c.pararDeEncarar(); c.tarefa = 'esperar'; c.group.visible = true; c.quatroPatas = true; for (const [x, z] of pontos) await c.irPara(x, z, v);
    c.quatroPatas = false; c.encarar(c.x + Math.sin(giro) * 5, c.z + Math.cos(giro) * 5); await this.t.esperar(0.35); if (chapeu) await this.vestir(chapeu);
  }
  /** o pulinho em arco até (x, y, z): para subir no caixote de trás do balcão, e para descer dele */
  async pular(x: number, y: number, z: number): Promise<void> { const p = this.c.group.position, de = p.clone(), alto = 0.14 + Math.abs(y - de.y) * 0.35; this.c.pararDeEncarar(); await this.t.durante(0.34, (k) => { p.set(de.x + (x - de.x) * k, de.y + (y - de.y) * k + alto * 4 * k * (1 - k), de.z + (z - de.z) * k); }); p.set(x, y, z); }
  async vestir(q: ChapeuDoCaramelo): Promise<void> { if (this.c.chapeu === q) return; this.c.vestir(q); await this.t.esperar(0.62); }
}
