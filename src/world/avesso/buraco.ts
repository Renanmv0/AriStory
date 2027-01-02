import * as THREE from 'three';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir, juntarPorCor } from '../fundir';
import { sorteio } from '../texturasDeChao';

/**
 * O BURACO DO DÉCIMO QUINTO (`docs/O-AVESSO.md`, §8): onde havia um cogumelo da roda. Redondo, com a terra revirada em volta, e a marca dos
 * cinco dedos de quem puxou. Ninguém explica.
 */
export function buracoDoCogumelo(): THREE.Group {
  const g = new THREE.Group(), r = sorteio(15), por = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; };
  // a boca: o fundo escuro, e a parede que aparece do lado de lá
  const fundo = por(new THREE.CircleGeometry(0.135, 26).rotateX(-Math.PI / 2), flat(P.avessoTerraFunda), 0, 0.016, 0); fundo.renderOrder = 2; fundo.userData.semSombra = true; const parede = por(new THREE.RingGeometry(0.1, 0.136, 26, 1, Math.PI * 0.1, Math.PI * 0.8).rotateX(-Math.PI / 2), toon(P.avessoTerraSolta), 0, 0.019, 0); parede.renderOrder = 3; parede.userData.semSombra = true;
  // o monte de terra em volta, aberto do lado de onde puxaram
  const N = 34, pos: number[] = [], id: number[] = []; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, abre = 1 - 0.75 * Math.exp(-(((a - Math.PI / 2 + Math.PI) % (Math.PI * 2) - Math.PI) ** 2) * 2.6), o = Math.sin(a * 5) * 0.012 + Math.sin(a * 11 + 2) * 0.008; for (const [d, h] of [[0.128, 0.012], [0.165 + o, 0.052 * abre + o * 0.6], [0.215 + o, 0.034 * abre], [0.265 + o * 2, -0.004]] as const) pos.push(Math.cos(a) * d, h, Math.sin(a) * d); if (i < N) for (let j = 0; j < 3; j++) { const q = i * 4 + j, b = q + 4; id.push(q, q + 1, b, b, q + 1, b + 1); } }
  const monte = new THREE.BufferGeometry(); monte.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); monte.setIndex(id); const m2 = monte.toNonIndexed(); m2.computeVertexNormals(); por(m2, toon(P.avessoTerraSolta, { doubleSide: true }));
  for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 0.24 + r() * 0.24, e = 0.012 + r() * 0.02; por(new THREE.DodecahedronGeometry(e, 0), toon(i % 3 ? P.avessoTerraSolta : P.avessoMadeira), Math.cos(a) * d, e * 0.5, Math.sin(a) * d).rotation.set(a, d * 9, 0); }
  // os cinco dedos: quatro riscos fundos que chegam na boca, e o polegar do outro lado
  for (const [x, z, giro, c] of [[-0.084, 0.235, -0.3, 0.17], [-0.03, 0.262, -0.1, 0.2], [0.03, 0.262, 0.1, 0.19], [0.086, 0.232, 0.32, 0.15], [0.2, 0.06, 1.25, 0.13]] as const) { const s = new THREE.Shape(); s.absellipse(0, 0, 0.0165, c / 2, 0, Math.PI * 2); const d = por(new THREE.ShapeGeometry(s, 10).rotateX(-Math.PI / 2), flat(P.avessoTerraFunda), x, 0.031, z); d.rotation.y = giro; d.renderOrder = 3; d.userData.semSombra = true; const b = por(new THREE.TorusGeometry(1, 0.2, 5, 18).rotateX(Math.PI / 2).scale(0.02, 0.03, c / 2 + 0.004), toon(P.avessoTerraSolta), x, 0.026, z); b.rotation.y = giro; }
  g.userData.peca = 'buraco-do-cogumelo'; juntarPorCor(g); return fundir(g);
}

/** os buraquinhos redondos que os outros deixam quando criam perna e saem (um lote só): sem marca de ninguém */
export function buraquinhos(postos: ReadonlyArray<{ x: number; z: number; e?: number }>): THREE.Group {
  const g = new THREE.Group(), m = new THREE.Matrix4(), perfil = [[0.055, 0.004], [0.066, 0.016], [0.088, 0.02], [0.118, 0.008], [0.132, -0.004]].map(([x, y]) => new THREE.Vector2(x, y));
  for (const [geo, mat, y] of [[new THREE.CircleGeometry(0.066, 16).rotateX(-Math.PI / 2), flat(P.avessoTerraFunda), 0.012], [new THREE.LatheGeometry(perfil, 18), toon(P.avessoTerraSolta, { doubleSide: true }), 0]] as const) { const l = new THREE.InstancedMesh(geo, mat, postos.length); postos.forEach((p, i) => l.setMatrixAt(i, m.makeScale(1, 1, 1).setPosition(p.x, y, p.z))); l.instanceMatrix.needsUpdate = true; l.computeBoundingSphere(); l.userData.semSombra = true; g.add(l); }
  return g;
}
