import * as THREE from 'three';
import { tintaDeLuz, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { pedra, tora, v3 } from '../chales/kit';
import { lampiao } from '../chales/construcao';

import { fundir, juntarCores } from '../fundir';
import { repintar } from '../halloween/repintar';
import { doAvesso } from './cores';

/** OS LAMPIÕES DE ESCURO (`docs/O-AVESSO.md`, §6): o mesmo poste, e o que sai da lanterna é noite, uma poça dela no chão */
export function lampioesDoAvesso(postes: ReadonlyArray<readonly [number, number, number]>): THREE.Group {
  const g = new THREE.Group(), n = new THREE.Group(); g.userData.peca = 'lampioes-do-avesso';
  for (const [x, z, giro] of postes) {
    const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = giro; n.add(q);
    tora(q, v3(0, -0.1, 0), v3(0.06, 1.95, 0), 0.075, P.casacaClara, { r2: 0.055, comCasca: true, gomos: 8 }); tora(q, v3(0.05, 1.72, 0), v3(0.52, 1.98, 0), 0.036, P.casacaClara, { comCasca: true, gomos: 7 });
    lampiao(q, 0.44, 1.92, 0, 1.15, 0); pedra(q, 0.17, x, 0.12, 0, 0.1, { musgo: 0.5 }); pedra(q, 0.14, z, -0.13, 0, 0.05, { musgo: 0.5 });
  }
  const f = new THREE.Group(); f.add(n); repintar(f, doAvesso); g.add(fundir(juntarCores(f)));
  const m = new THREE.Matrix4(), breu = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), tintaDeLuz(P.avessoEscuro, 1), postes.length * 2), miolo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 12, 9), toon(P.avessoEscuro), postes.length);
  postes.forEach(([x, z, giro], i) => { const lx = x + Math.cos(giro) * 0.44, lz = z - Math.sin(giro) * 0.44; breu.setMatrixAt(i * 2, m.makeScale(4.4, 1, 4.4).setPosition(lx, 0.045, lz)); breu.setMatrixAt(i * 2 + 1, m.makeScale(2.6, 1, 2.6).setPosition(lx, 0.05, lz)); miolo.setMatrixAt(i, m.makeTranslation(lx, 1.62, lz)); });
  for (const l of [breu, miolo]) { l.userData.semSombra = true; l.computeBoundingSphere(); g.add(l); } breu.renderOrder = 4; return g;
}

