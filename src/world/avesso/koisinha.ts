import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { polido, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { pintada } from '../chales/kit';
import { disco } from '../chales/bolotas';
import { fundir } from '../fundir';
import { por } from '../moveisDaBoutique';

/** o coração da moeda, de cabeça para baixo (gordinho: a moeda se vê de perto) */
function coracaoGordo(r: number, alto: number): THREE.BufferGeometry {
  const s = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, x = (16 * Math.sin(a) ** 3) / 16, y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; if (i) s.lineTo(x * r, -y * r); else s.moveTo(x * r, -y * r); }
  return new THREE.ExtrudeGeometry(s, { depth: alto * 0.4, bevelEnabled: true, bevelThickness: alto * 0.6, bevelSize: alto * 0.5, bevelSegments: 3, curveSegments: 1 });
}

/** o que está pintado na moeda: olho fechado ou aberto (`userData.olho(k)`, 0 a 1) */
export type Koisinha = THREE.Group & { userData: { olho: (k: number) => void } };

/**
 * A KOISINHA, a ficha do lado de lá (`docs/O-AVESSO.md`, §11): o mesmo disco da ficha de madeira, em laca azul-noite, com o coração de
 * cabeça para baixo. No meio do coração há um olho fechado. De vez em quando, abre.
 */
export function koisinha(r = 0.105, comOlho = true): Koisinha {
  const laca = polido(P.koisinha, { brilho: 0.5 }), beira = polido(P.esqMetal, { brilho: 0.55 }), fora = new THREE.Group() as Koisinha, palpebras: THREE.Object3D[] = [], bolas: THREE.Object3D[] = [];
  const g = disco(r, r * 0.34, laca, beira, () => {
    const q = new THREE.Group(); por(q, new THREE.TorusGeometry(r * 0.9, r * 0.07, 7, 30), beira);
    por(q, coracaoGordo(r * 0.5, r * 0.09), P.koisinhaCoracao, 0, -r * 0.03, -r * 0.03);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; por(q, new THREE.SphereGeometry(r * 0.028, 7, 5), P.koisinhaOlho, Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76, r * 0.005); }
    if (comOlho) {
      const fechado = por(q, mergeGeometries([new THREE.TorusGeometry(r * 0.17, r * 0.024, 6, 14, Math.PI).rotateZ(Math.PI).translate(0, r * 0.1, 0), ...[-0.9, 0, 0.9].map((a) => new THREE.CylinderGeometry(r * 0.012, r * 0.016, r * 0.09, 5).translate(0, -r * 0.215, 0).rotateZ(a * 0.8).translate(0, r * 0.1, 0))]), P.koisinhaBeira, 0, 0, r * 0.085); fechado.name = 'olho-fechado'; palpebras.push(fechado);
      const aberto = new THREE.Group(); aberto.name = 'olho-aberto'; aberto.position.set(0, r * 0.06, r * 0.07); por(aberto, new THREE.SphereGeometry(r * 0.2, 18, 10).scale(1, 0.74, 0.3), P.koisinhaOlho); por(aberto, new THREE.SphereGeometry(r * 0.1, 14, 8).scale(1, 1, 0.34), P.koisinhaBeira, 0, 0, r * 0.045); por(aberto, new THREE.SphereGeometry(r * 0.032, 8, 6), toon(0xffffff, { glow: 0.5 }), r * 0.035, r * 0.04, r * 0.075); q.add(aberto); bolas.push(aberto);
    }
    return q;
  });
  const olho = (k: number): void => { for (const b of bolas) { b.visible = k > 0.03; b.scale.y = Math.max(0.03, k); } for (const p of palpebras) p.visible = k < 0.5; }; olho(0);
  g.name = 'koisinha'; fora.add(fundir(g)); fora.name = 'koisinha'; fora.userData.olho = olho; return fora;
}

/** a koisinha de ir na cabeça dos hóspedes do Ofurô Vazio: uma malha só, pintada nos vértices, de 46 cm (o tamanho da ficha de cá) */
export function geoKoisinha(): THREE.BufferGeometry {
  const r = 0.23, t = [pintada(new THREE.CylinderGeometry(r, r, 0.075, 20).rotateX(Math.PI / 2), P.koisinha), pintada(new THREE.TorusGeometry(r * 0.93, r * 0.1, 7, 24), P.esqMetal)]; for (const lado of [0, Math.PI]) t.push(pintada(coracaoGordo(r * 0.5, 0.03).translate(0, -r * 0.03, 0.034), P.koisinhaCoracao).rotateY(lado));
  return mergeGeometries(t.map((q) => { const n = q.index ? q.toNonIndexed() : q; n.deleteAttribute('uv'); return n; })).rotateZ(Math.PI); // (ela mora dentro da tina virada)
}
