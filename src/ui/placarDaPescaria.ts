import './placarDaPescaria.css';
import * as THREE from 'three';
import { toon } from '../core/materials';
import type { Carga } from '../minigames/pescaria';
import { migalha, modeloDaCarga, chaveDaCarga } from '../world/chales/varaDeCestinha';
import { retratoDe } from '../world/retrato';

/** O PLACAR DA PESCARIA: as migalhas que restam, o que já veio na cestinha, e a dica de como se joga (que some sozinha) */
const retratoDaMigalha = (): string => retratoDe('migalha-da-pescaria', () => new THREE.Mesh(migalha(), toon(0xffffff, { corPorVertice: true })), -0.3);
const retratoDoAchado = (c: Carga): string => retratoDe(`achado-${chaveDaCarga(c)}`, () => modeloDaCarga(c), -0.5);

export class PlacarDaPescaria {
  private readonly e = document.createElement('div'); private readonly dica = document.createElement('div'); private readonly migalhas: HTMLImageElement[] = []; private readonly achados = document.createElement('span');
  constructor(total: number, dica: string | null) {
    this.e.className = 'placar-da-pescaria'; const m = document.createElement('span'); m.className = 'migalhas'; m.title = 'migalhas';
    for (let i = 0; i < total; i++) { const g = new Image(); g.alt = ''; g.src = retratoDaMigalha(); m.appendChild(g); this.migalhas.push(g); }
    this.achados.className = 'achados'; this.e.append(m, this.achados); document.body.appendChild(this.e);
    this.dica.className = 'dica-da-pescaria'; if (dica) { this.dica.textContent = dica; document.body.appendChild(this.dica); }
  }
  restam(n: number): void { this.migalhas.forEach((g, i) => g.classList.toggle('foi', i >= n)); }
  achou(c: Carga): void { const g = new Image(); g.alt = ''; g.src = retratoDoAchado(c); this.achados.appendChild(g); }
  calarADica(): void { this.dica.classList.add('some'); }
  fechar(): void { this.e.remove(); this.dica.remove(); }
}
