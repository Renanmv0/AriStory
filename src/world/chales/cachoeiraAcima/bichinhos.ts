import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../../palette';
import { tingir } from '../floresta';
import { pintada } from '../kit';

/**
 * OS BICHINHOS DA SUBIDA, em lote: cada um é duas ou três geometrias com a cor nos vértices (o corpo, a cabeça, os pés),
 * e o palco mexe cada pedaço pela matriz da cópia. Todos olham para o `+X` (é para onde nadam); quem vai para o outro
 * lado é girado meia volta. O lombo de quem se pisa fica em `y = 0`.
 */
const C = (h: number): THREE.Color => new THREE.Color(h), junta = (g: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(g.map((q) => { const r = q.index ? q.toNonIndexed() : q; if (r.attributes.uv) r.deleteAttribute('uv'); return r; }));
const bola = (r: number, x: number, y: number, z: number, cor: number, s: readonly [number, number, number] = [1, 1, 1], w = 10, h = 8): THREE.BufferGeometry => pintada(new THREE.SphereGeometry(r, w, h).scale(...s).translate(x, y, z), cor);
/** olho colado na cara: o oval escuro e o brilho, virados para fora pela direção dada */
const olho = (r: number, x: number, y: number, z: number, dx: number, dy: number, dz: number): THREE.BufferGeometry[] => { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dx, dy, dz).normalize()); return [pintada(new THREE.SphereGeometry(r, 9, 7).scale(0.8, 1, 0.42).applyQuaternion(q).translate(x, y, z), 0x2b2430), pintada(new THREE.SphereGeometry(r * 0.34, 6, 5).applyQuaternion(q).translate(x + dx * r * 0.36, y + r * 0.42 + dy * r * 0.36, z + dz * r * 0.36), 0xffffff)]; };

/** a TARTARUGA: o casco em gomos (o corpo), a cabeça, e as quatro nadadeiras (uma geometria só, espelhada por cópia) */
export function geoTartaruga(): { casco: THREE.BufferGeometry; cabeca: THREE.BufferGeometry; pata: THREE.BufferGeometry } {
  const claro = C(P.subidaCascoClaro), casco = C(P.subidaCasco), sulco = C(P.subidaCascoJunta), placas: ReadonlyArray<readonly [number, number, number]> = [[0, 0, 0.2], [0.3, 0, 0.16], [-0.3, 0, 0.16], [0.16, 0.27, 0.15], [-0.16, 0.27, 0.15], [0.16, -0.27, 0.15], [-0.16, -0.27, 0.15]];
  const domo = new THREE.SphereGeometry(1, 26, 11, 0, Math.PI * 2, 0, Math.PI * 0.56).toNonIndexed(), p = domo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i) * 0.6, y = p.getY(i), z = p.getZ(i) * 0.5; const d = Math.min(...placas.map(([a, b, r]) => Math.hypot(x - a, z - b) - r)); y = y * 0.3 - (d > 0 ? Math.min(0.026, d * 0.4) : 0); if (p.getY(i) < 0.1) { x *= 1.07; z *= 1.07; } p.setXYZ(i, x, y - 0.275, z); }
  domo.computeVertexNormals();
  const cor = tingir(domo, (q, _f, c) => { const d = Math.min(...placas.map(([a, b, r]) => Math.hypot(q.x - a, q.z - b) - r)); c.copy(d > 0.012 ? sulco : d > -0.05 ? casco : casco).lerp(claro, d < -0.05 ? 0.75 : d < 0 ? 0.3 : 0); if (q.y < -0.25) c.copy(claro).lerp(casco, 0.4); });
  return {
    casco: junta([cor, bola(1, 0, -0.33, 0, P.subidaTartaruga, [0.55, 0.12, 0.45], 12, 6)]),
    cabeca: junta([bola(0.17, 0.12, 0.02, 0, P.subidaTartaruga, [1.1, 0.95, 1], 12, 9), bola(0.1, -0.06, -0.06, 0, P.subidaTartaruga, [1.5, 0.8, 0.9]), bola(0.1, 0.24, -0.03, 0, P.subidaCascoClaro, [0.8, 0.6, 1]), ...olho(0.045, 0.2, 0.075, 0.11, 0.62, 0.3, 0.72), ...olho(0.045, 0.2, 0.075, -0.11, 0.62, 0.3, -0.72), bola(0.03, 0.2, 0.0, 0.135, P.subidaNinfeiaFlor, [1, 0.6, 0.5], 6, 4), bola(0.03, 0.2, 0.0, -0.135, P.subidaNinfeiaFlor, [1, 0.6, 0.5], 6, 4)]),
    pata: pintada(new THREE.SphereGeometry(0.16, 8, 6).scale(0.62, 0.26, 1.15).translate(0, 0, 0.13), P.subidaTartaruga),
  };
}

/** a CAPIVARA nadando: o barril do lombo (duas casas), e a cabeça de focinho quadrado, de olho fechado, com a laranja */
export function geoCapivara(): { corpo: THREE.BufferGeometry; cabeca: THREE.BufferGeometry; orelha: THREE.BufferGeometry } {
  const pelo = C(P.subidaCapivara), claro = C(P.subidaCapivaraClara), escuro = C(P.subidaCapivaraEscura);
  // o lombo é um torneado deitado: a anca gorda, o ombro mais estreito e o pescoço que entra na cabeça
  const perfil: ReadonlyArray<readonly [number, number]> = [[-1.24, 0.01], [-1.2, 0.17], [-1.06, 0.34], [-0.82, 0.47], [-0.5, 0.53], [-0.15, 0.51], [0.2, 0.46], [0.5, 0.43], [0.78, 0.36], [0.98, 0.26], [1.06, 0.01]];
  const corpo = tingir(new THREE.LatheGeometry(perfil.map(([x, r]) => new THREE.Vector2(r, x)), 18).rotateZ(-Math.PI / 2).scale(1, 0.92, 1).translate(0, -0.46, 0).toNonIndexed(), (p, f, c) => c.copy(pelo).lerp(claro, Math.max(0, Math.min(1, (p.y + 0.3) / 0.3)) * (0.5 + (f % 5) * 0.05)).lerp(escuro, p.y < -0.42 ? 0.4 : p.x < -1.0 ? 0.25 : 0));
  return {
    corpo: junta([corpo, ...[-1, 1].map((l) => pintada(new THREE.SphereGeometry(0.2, 9, 7).scale(1.25, 0.8, 0.5).rotateY(l * 0.2).translate(-0.62, -0.3, l * 0.42), P.subidaCapivara))]),
    cabeca: junta([
      bola(0.3, 0, 0, 0, P.subidaCapivara, [1.05, 0.9, 0.88], 14, 10), pintada(new THREE.CapsuleGeometry(0.19, 0.16, 4, 10).rotateX(Math.PI / 2).scale(1.05, 0.92, 1).translate(0.3, -0.05, 0), P.subidaCapivara), bola(0.17, 0.42, -0.04, 0, P.subidaCapivaraEscura, [0.55, 0.72, 1.05], 10, 7),
      ...[-1, 1].flatMap((l) => [bola(0.022, 0.515, 0.02, l * 0.07, 0x2b2430, [0.6, 0.8, 1], 6, 4), // o olho fechado, feliz: um arquinho
        pintada(new THREE.TorusGeometry(0.052, 0.013, 5, 9, Math.PI).rotateY(l > 0 ? 0.35 : Math.PI - 0.35).translate(0.14, 0.09, l * 0.253), 0x2b2430), bola(0.04, 0.2, -0.01, l * 0.255, P.subidaNinfeiaFlor, [1, 0.55, 0.4], 6, 4)]),
      // a laranja que ela equilibra
      bola(0.13, -0.02, 0.37, 0, P.laranjaDaEstrada, [1, 0.94, 1], 12, 9), pintada(new THREE.CylinderGeometry(0.01, 0.014, 0.06, 5).translate(-0.02, 0.51, 0), P.casaca), pintada(new THREE.SphereGeometry(0.06, 7, 4).scale(1.2, 0.22, 0.6).rotateZ(0.35).translate(0.05, 0.53, 0), P.leafMid),
    ]),
    orelha: pintada(new THREE.SphereGeometry(0.075, 8, 6).scale(0.7, 1, 0.5).translate(0, 0.05, 0), P.subidaCapivaraEscura),
  };
}

/** o PATO andando: o corpo com o rabinho, a cabeça de bico chato e o pé laranja. A mesma peça é mãe e filhote (a cor da cópia) */
export function geoPato(filhote: boolean): { corpo: THREE.BufferGeometry; cabeca: THREE.BufferGeometry; pe: THREE.BufferGeometry } {
  const pena = filhote ? P.patinho : P.patoPena, sombra = filhote ? P.patinhoSombra : P.patoPenaSombra, k = filhote ? 1.22 : 1;
  return {
    corpo: junta([bola(0.2, 0, 0.26, 0, pena, [1.32, 0.88, 0.94], 14, 9), bola(0.13, 0.16, 0.31, 0, pena, [1, 1.05, 0.98]), pintada(new THREE.ConeGeometry(0.1, 0.22, 7).rotateZ(1.0).translate(-0.29, 0.36, 0), pena), ...[-1, 1].map((l) => pintada(new THREE.SphereGeometry(0.15, 9, 6).scale(1.15, 0.62, 0.24).rotateZ(0.16).translate(-0.05, 0.3, l * 0.175), sombra))]),
    cabeca: junta([bola(0.125 * k, 0.02, 0.1, 0, pena, [1, 1, 0.95], 12, 9), pintada(new THREE.CylinderGeometry(0.075, 0.1, 0.2, 8, 1, true).translate(-0.01, -0.03, 0), pena), pintada(new THREE.SphereGeometry(0.08, 9, 6).scale(1.15, 0.34, 0.85).translate(0.17 * k, 0.08, 0), P.patoBico), ...olho(0.026, 0.08 * k, 0.14, 0.088 * k, 0.55, 0.2, 0.8), ...olho(0.026, 0.08 * k, 0.14, -0.088 * k, 0.55, 0.2, -0.8)]),
    pe: junta([pintada(new THREE.CylinderGeometry(0.014, 0.014, 0.11, 5).translate(0, -0.05, 0), P.patoBico), pintada(new THREE.SphereGeometry(0.055, 7, 4).scale(1.3, 0.24, 0.9).translate(0.035, -0.1, 0), P.patoBico)]),
  };
}

/** a LONTRA descendo de barriga: o corpo comprido deitado no Z (a cabeça no `+Z`, para a câmera), os braços para a frente */
export function geoLontra(): THREE.BufferGeometry {
  const pelo = C(P.subidaLontra), claro = C(P.subidaLontraClara), corpo = tingir(new THREE.CapsuleGeometry(0.23, 0.8, 5, 12).rotateX(Math.PI / 2).scale(1.05, 0.82, 1).translate(0, 0.2, -0.15).toNonIndexed(), (p, f, c) => c.copy(pelo).lerp(claro, p.y < 0.1 ? 0.8 : (f % 5) * 0.03));
  const rabo = tingir(new THREE.ConeGeometry(0.12, 0.72, 8).rotateX(-Math.PI / 2).scale(1.15, 0.6, 1).translate(0, 0.17, -1.05).toNonIndexed(), (_p, _f, c) => c.copy(pelo)), partes = [corpo, rabo, bola(0.24, 0, 0.42, 0.52, P.subidaLontra, [1.08, 0.92, 0.95], 14, 10), bola(0.125, 0, 0.35, 0.71, P.subidaLontraClara, [1.25, 0.8, 0.8], 10, 7), bola(0.045, 0, 0.4, 0.8, P.subidaLontraEscura, [1.2, 0.8, 0.8], 7, 5)];
  for (const l of [-1, 1]) partes.push(...olho(0.04, l * 0.115, 0.47, 0.695, l * 0.35, 0.18, 0.9), bola(0.05, l * 0.21, 0.55, 0.42, P.subidaLontraEscura, [1, 1, 0.6], 7, 5), pintada(new THREE.CapsuleGeometry(0.062, 0.34, 3, 7).rotateX(Math.PI / 2 - 0.1).rotateY(l * 0.3).translate(l * 0.25, 0.2, 0.62), P.subidaLontra), bola(0.07, l * 0.3, 0.21, 0.84, P.subidaLontraEscura, [1, 0.6, 1.2], 7, 5), bola(0.035, l * 0.17, 0.375, 0.7, P.subidaNinfeiaFlor, [1, 0.6, 0.5], 6, 4), pintada(new THREE.SphereGeometry(0.08, 7, 5).scale(0.8, 0.35, 1.5).translate(l * 0.17, 0.12, -0.72), P.subidaLontraEscura));
  // o sorriso
  partes.push(pintada(new THREE.TorusGeometry(0.055, 0.011, 5, 9, Math.PI).rotateZ(Math.PI).translate(0, 0.335, 0.808), P.subidaLontraEscura)); return junta(partes);
}

/** o SAPO que vai no ombro: sentado, de olho saltado e barriga clara (~34 cm). Olha para o `+Z` */
export function geoSapo(): THREE.BufferGeometry {
  const partes = [bola(0.17, 0, 0.13, 0, P.subidaSapo, [1.1, 0.8, 1], 12, 9), bola(0.13, 0, 0.1, 0.07, P.subidaSapoClaro, [1.05, 0.72, 0.9], 10, 7), bola(0.145, 0, 0.235, 0.05, P.subidaSapo, [1.15, 0.72, 0.95], 12, 8)];
  for (const l of [-1, 1]) partes.push(bola(0.055, l * 0.085, 0.33, 0.06, P.subidaSapo), ...olho(0.042, l * 0.088, 0.335, 0.1, l * 0.18, 0.1, 0.97), bola(0.08, l * 0.17, 0.07, -0.03, P.subidaSapo, [0.7, 0.8, 1.35], 8, 6), bola(0.05, l * 0.12, 0.03, 0.15, P.subidaSapo, [1.1, 0.45, 1.3], 7, 5), bola(0.025, l * 0.12, 0.235, 0.165, P.subidaNinfeiaFlor, [1, 0.6, 0.5], 6, 4));
  partes.push(pintada(new THREE.TorusGeometry(0.095, 0.009, 4, 12, Math.PI * 0.72).rotateZ(-Math.PI * 0.86).translate(0, 0.262, 0.183), P.subidaCascoJunta)); return junta(partes);
}
