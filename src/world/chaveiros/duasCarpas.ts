import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { CARPA_PRETA, CARPA_VERMELHA, geoDaCarpa } from '../avesso/carpaDoCeu';
import type { Forja, Monta } from './forja';

/**
 * AS DUAS CARPAS (pedido do Renan: "um chaveiro especial que sao duas carpas que rodam em si"): a lua cheia da Villa Koisa na cintura. Um aro
 * de prata com a lua no fundo, e as duas nadando em roda, uma atrás da outra, mais depressa quando quem usa anda. As mesmas carpas do céu
 * (`carpaDoCeu.ts`), dos dois lados do disco: de costas também são duas carpas.
 */
let par: THREE.BufferGeometry[] | null = null;
const E = 0.64, FUNDO = 0.052;
function roda(frente: boolean): THREE.Group {
  par ??= [CARPA_PRETA, CARPA_VERMELHA].map((c) => geoDaCarpa(c).scale(E, E, E * 0.62)); const g = new THREE.Group(), mat = toon(0xffffff, { corPorVertice: true, doubleSide: true });
  par.forEach((geo, i) => { const m = new THREE.Mesh(geo, mat); m.rotation.z = i * Math.PI; m.position.z = i * 0.004; m.castShadow = true; g.add(m); });
  const lado = new THREE.Group(); lado.position.z = (frente ? 1 : -1) * (FUNDO + 0.022); lado.rotation.y = frente ? 0 : Math.PI; lado.add(g); return lado;
}
export const DUAS_CARPAS_NO_ARO: Record<'duas-carpas', Monta> = {
  'duas-carpas': (f: Forja) => {
    f.peca(new THREE.TorusGeometry(0.47, 0.034, 12, 56), P.chaveiroAco); f.peca(new THREE.TorusGeometry(0.47, 0.012, 8, 56), P.koiPerola, [0, 0, 0.032]); f.peca(new THREE.TorusGeometry(0.47, 0.012, 8, 56), P.koiPerola, [0, 0, -0.032]);
    f.peca(new THREE.CylinderGeometry(0.45, 0.45, FUNDO, 56).rotateX(Math.PI / 2), P.koiLuaCheia);
    // três perolinhas no aro, as que eles devolveram
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.42; f.bola(P.koiPerola, [0.05, 0.05, 0.05], [Math.cos(a) * 0.49, Math.sin(a) * 0.49, 0], undefined, 14); }
    return { topo: 0.49, extra: (raiz) => { for (const q of [true, false]) raiz.add(roda(q)); }, bobo: (t, _c, extra) => { if (!extra) return; const a = -t * 1.15; for (const l of extra.children) l.children[0].rotation.z = a; } };
  },
};
