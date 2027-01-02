import './placarDaPescaria.css';
import * as THREE from 'three';
import { toon } from '../core/materials';
import type { Carga } from '../minigames/pescaria';
import { migalha, modeloDaCarga, chaveDaCarga } from '../world/chales/varaDeCestinha';
import { retratoDe } from '../world/retrato';

/** O PLACAR DA PESCARIA: as migalhas que restam, o que já veio na cestinha, e a dica de como se joga (que some sozinha) */
const retratoDaMigalha = (): string => retratoDe('migalha-da-pescaria', () => new THREE.Mesh(migalha(), toon(0xffffff, { corPorVertice: true })), -0.3);
const retratoDoAchado = (c: Carga): string => retratoDe(`achado-${chaveDaCarga(c)}`, () => modeloDaCarga(c), -0.5);

/** a pescaria da Villa Koisa usa o mesmo placar: no lugar das migalhas, as músicas que faltam (e o baile dá mais) */
export interface OutraPescaria { classe: string; nome: string; figura: () => string }
export class PlacarDaPescaria {
  private readonly e = document.createElement('div'); private readonly dica = document.createElement('div'); private readonly migalhas: HTMLImageElement[] = []; private readonly achados = document.createElement('span'); private readonly m = document.createElement('span'); private readonly missao = document.createElement('div');
  constructor(total: number, dica: string | null, private readonly outra?: OutraPescaria) {
    this.e.className = `placar-da-pescaria ${outra?.classe ?? ''}`.trim(); this.m.className = 'migalhas'; this.m.title = outra?.nome ?? 'migalhas'; this.maisUma(total);
    this.achados.className = 'achados'; this.e.append(this.m, this.achados); document.body.appendChild(this.e); this.missao.className = 'missao-da-pescaria some'; if (outra) document.body.appendChild(this.missao); this.dica.classList.toggle(outra?.classe ?? 'de-ca', true);
    this.dica.classList.add('dica-da-pescaria'); if (dica) { this.dica.textContent = dica; document.body.appendChild(this.dica); }
  }
  private maisUma(ate: number): void { while (this.migalhas.length < ate) { const g = new Image(); g.alt = ''; g.src = this.outra?.figura() ?? retratoDaMigalha(); this.m.appendChild(g); this.migalhas.push(g); } }
  restam(n: number): void { if (n > this.migalhas.length) this.maisUma(n); this.migalhas.forEach((g, i) => g.classList.toggle('foi', i >= n)); }
  achou(c: Carga): void { const g = new Image(); g.alt = ''; g.src = retratoDoAchado(c); this.achados.appendChild(g); }
  achouFigura(src: string): void { const g = new Image(); g.alt = ''; g.src = src; this.achados.appendChild(g); }
  /** a missão do dia, um instante na tela (`feita`: com o ✓) */
  aMissao(texto: string | null, feita = false): void { if (texto) this.missao.textContent = `${feita ? '✓ ' : ''}${texto}`; this.missao.classList.toggle('feita', feita); this.missao.classList.toggle('some', !texto); }
  calarADica(): void { this.dica.classList.add('some'); }
  fechar(): void { this.e.remove(); this.dica.remove(); this.missao.remove(); }
}
