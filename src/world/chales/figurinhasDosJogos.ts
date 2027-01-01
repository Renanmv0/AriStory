import * as THREE from 'three';
import { toon } from '../../core/materials';
import { miniaturaDe } from '../retrato';
import { Cogumelao } from '../avesso/cogumelao';
import { OfuroVazioNaMata } from '../avesso/vazioNaMata';
import { CarpaDourada } from './cachoeiraAcima/voadores';
import { OfuroLotadoNaMata } from './ofuro/naMata';
import { peixeParado } from './peixes';
import { RodaDaSorte } from './rodaDaSorte';
import { cestinha, migalha } from './varaDeCestinha';

/** As FIGURINHAS dos minigames do resort, coladas na caderneta do que fazer (`ui/caderneta.ts`): os modelos de verdade, em miniatura. */
export type FiguraDoJogo = 'pescaria' | 'cachoeira' | 'ofuro' | 'roda' | 'vazio' | 'cogumelao';
const JEITO: Record<FiguraDoJogo, { giro: number; acima: number; monta: () => THREE.Object3D }> = {
  pescaria: { giro: -0.5, acima: 0.42, monta: () => { const g = new THREE.Group(), pinta = toon(0xffffff, { corPorVertice: true }), c = new THREE.Mesh(cestinha(), pinta), m = new THREE.Mesh(migalha(), pinta), p = peixeParado('carpa'); m.position.y = 0.09; p.rotation.y = 1.25; p.position.set(-0.3, 0.12, 0.2); g.add(c, m, p); return g; } },
  cachoeira: { giro: 0.9, acima: 0.22, monta: () => { const g = new THREE.Group(), c = new CarpaDourada().grupo; c.rotation.x = -0.45; g.add(c); return g; } },
  ofuro: { giro: -0.3, acima: 0.3, monta: () => new OfuroLotadoNaMata().group },
  vazio: { giro: -0.25, acima: 0.12, monta: () => new OfuroVazioNaMata().group },
  cogumelao: { giro: -0.3, acima: 0.12, monta: () => new Cogumelao().group },
  roda: { giro: -0.7, acima: 0.32, monta: () => new RodaDaSorte().palco },
};
export const figurinhaDoJogo = (qual: FiguraDoJogo, silhueta = false): HTMLCanvasElement => { const { monta, giro, acima } = JEITO[qual]; return miniaturaDe(`caderneta:${qual}${silhueta ? ':vulto' : ''}`, monta, { lado: 420, giro, acima, beirada: 8, silhueta }); };
