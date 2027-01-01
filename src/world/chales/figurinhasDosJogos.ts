import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { miniaturaDe } from '../retrato';
import { Cogumelao } from '../avesso/cogumelao';
import { parDePegadas, pedrasDosAndares, vagaLume } from '../avesso/noEscuro/pecas';
import { achadoEsquisito, geoEstrelinha } from '../avesso/pescariaQueDanca';
import { OfuroVazioNaMata } from '../avesso/vazioNaMata';
import { CarpaDourada } from './cachoeiraAcima/voadores';
import { OfuroLotadoNaMata } from './ofuro/naMata';
import { peixeParado } from './peixes';
import { RodaDaSorte } from './rodaDaSorte';
import { cestinha, migalha } from './varaDeCestinha';

/** As FIGURINHAS dos minigames do resort, coladas na caderneta do que fazer (`ui/caderneta.ts`): os modelos de verdade, em miniatura. */
export type FiguraDoJogo = 'pescaria' | 'cachoeira' | 'ofuro' | 'roda' | 'vazio' | 'cogumelao' | 'escuro' | 'danca';
const JEITO: Record<FiguraDoJogo, { giro: number; acima: number; monta: () => THREE.Object3D }> = {
  pescaria: { giro: -0.5, acima: 0.42, monta: () => { const g = new THREE.Group(), pinta = toon(0xffffff, { corPorVertice: true }), c = new THREE.Mesh(cestinha(), pinta), m = new THREE.Mesh(migalha(), pinta), p = peixeParado('carpa'); m.position.y = 0.09; p.rotation.y = 1.25; p.position.set(-0.3, 0.12, 0.2); g.add(c, m, p); return g; } },
  cachoeira: { giro: 0.9, acima: 0.22, monta: () => { const g = new THREE.Group(), c = new CarpaDourada().grupo; c.rotation.x = -0.45; g.add(c); return g; } },
  ofuro: { giro: -0.3, acima: 0.3, monta: () => new OfuroLotadoNaMata().group },
  vazio: { giro: -0.25, acima: 0.12, monta: () => new OfuroVazioNaMata().group },
  cogumelao: { giro: -0.3, acima: 0.12, monta: () => new Cogumelao().group },
  // três pedras descendo no escuro (uma de cada andar), a da frente com a pegada acesa, e um vaga-lume
  escuro: { giro: -0.5, acima: 0.55, monta: () => { const g = new THREE.Group(), pinta = toon(0xffffff, { corPorVertice: true }), L = pedrasDosAndares(), cor = [P.escuroRaizClara, P.escuroCapaB, P.escuroNuvem]; L.slice(0, 3).forEach((q, i) => { const m = new THREE.Mesh(q, toon(i === 1 ? cor[1] : 0xffffff, { corPorVertice: true })); m.position.set((i - 1) * 0.5, -i * 0.42, i * 0.95); g.add(m); }); const pe = new THREE.Mesh(parDePegadas(), toon(P.escuroPegada, { glow: 0.8, doubleSide: true })); pe.position.set(0.5, -0.74, 1.95); pe.scale.setScalar(1.5); const v = new THREE.Mesh(vagaLume(), pinta); v.position.set(-0.7, 0.05, 1.5); v.scale.setScalar(1.5); v.rotation.y = 0.9; g.add(pe, v); return g; } },
  // a carpa dançando com a cestinha, a estrelinha no meio
  danca: { giro: -0.35, acima: 0.5, monta: () => { const g = new THREE.Group(), pinta = toon(0xffffff, { corPorVertice: true, doubleSide: true }), c = new THREE.Mesh(cestinha(), pinta), p = peixeParado('carpa'), e = new THREE.Mesh(geoEstrelinha(), pinta), a = achadoEsquisito('patinho-mu'); c.scale.setScalar(1.5); c.position.set(0.95, 0, 0.45); p.rotation.y = 0.7; p.position.set(-0.45, 0.25, 0.1); e.scale.setScalar(0.3); e.position.set(0.5, 0.75, 1.0); e.rotation.set(-0.3, 0.2, 0.2); a.scale.setScalar(2.6); a.position.set(-0.35, -0.1, 1.5); g.add(c, p, e, a); return g; } },
  roda: { giro: -0.7, acima: 0.32, monta: () => new RodaDaSorte().palco },
};
export const figurinhaDoJogo = (qual: FiguraDoJogo, silhueta = false): HTMLCanvasElement => { const { monta, giro, acima } = JEITO[qual]; return miniaturaDe(`caderneta:${qual}${silhueta ? ':vulto' : ''}`, monta, { lado: 420, giro, acima, beirada: 8, silhueta }); };
