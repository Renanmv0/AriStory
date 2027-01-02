import * as THREE from 'three';
import { brilhoEmLote, luzNoChao, tintaDeLuz, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { pedra, tora, v3 } from '../chales/kit';
import { lampiao } from '../chales/construcao';
import { fundir, juntarCores } from '../fundir';
import { haloDeLampada } from '../furniture';
import { repintar } from '../halloween/repintar';
import { doAvesso } from './cores';

/** OS LAMPIÕES DE ESCURO (`docs/O-AVESSO.md`, §6): o mesmo poste, e o que sai da lanterna é noite, uma poça dela no chão */
export function lampioesDoAvesso(postes: ReadonlyArray<readonly [number, number, number]>): THREE.Group & { /** apagar o escuro de um: e fica claro */ apagar(i: number, k?: number): void; /** TODOS acesos de verdade (a lua cheia), de 0 a 1 */ todos(k: number): void } {
  const g = new THREE.Group(), n = new THREE.Group(); g.userData.peca = 'lampioes-do-avesso';
  for (const [x, z, giro] of postes) {
    const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = giro; n.add(q);
    tora(q, v3(0, -0.1, 0), v3(0.06, 1.95, 0), 0.075, P.casacaClara, { r2: 0.055, comCasca: true, gomos: 8 }); tora(q, v3(0.05, 1.72, 0), v3(0.52, 1.98, 0), 0.036, P.casacaClara, { comCasca: true, gomos: 7 });
    lampiao(q, 0.44, 1.92, 0, 1.15, 0); pedra(q, 0.17, x, 0.12, 0, 0.1, { musgo: 0.5 }); pedra(q, 0.14, z, -0.13, 0, 0.05, { musgo: 0.5 });
  }
  const f = new THREE.Group(); f.add(n); repintar(f, doAvesso); g.add(fundir(juntarCores(f)));
  const m = new THREE.Matrix4(), breu = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), tintaDeLuz(P.avessoEscuro, 1), postes.length * 2), miolo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 12, 9), toon(P.avessoEscuro), postes.length);
  postes.forEach(([x, z, giro], i) => { const lx = x + Math.cos(giro) * 0.44, lz = z - Math.sin(giro) * 0.44; breu.setMatrixAt(i * 2, m.makeScale(4.4, 1, 4.4).setPosition(lx, 0.045, lz)); breu.setMatrixAt(i * 2 + 1, m.makeScale(2.6, 1, 2.6).setPosition(lx, 0.05, lz)); miolo.setMatrixAt(i, m.makeTranslation(lx, 1.62, lz)); });
  for (const l of [breu, miolo]) { l.userData.semSombra = true; l.computeBoundingSphere(); g.add(l); } breu.renderOrder = 4;
  let acesa: { chao: THREE.Mesh; halo: THREE.Sprite; bola: THREE.Mesh } | null = null;
  /** `k` de 0 (o escuro de sempre) a 1 (apagado: a luz aparece) */
  const apagar = (i: number, k = 1): void => {
    const [x, z, giro] = postes[i], lx = x + Math.cos(giro) * 0.44, lz = z - Math.sin(giro) * 0.44, e = Math.max(0.0001, 1 - k); breu.setMatrixAt(i * 2, m.makeScale(4.4 * e, 1, 4.4 * e).setPosition(lx, 0.045, lz)); breu.setMatrixAt(i * 2 + 1, m.makeScale(2.6 * e, 1, 2.6 * e).setPosition(lx, 0.05, lz)); miolo.setMatrixAt(i, m.makeScale(e, e, e).setPosition(lx, 1.62, lz)); breu.instanceMatrix.needsUpdate = miolo.instanceMatrix.needsUpdate = true;
    if (!acesa) { acesa = { chao: new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), luzNoChao(P.avessoLanterna, 0.75)), halo: haloDeLampada(1.9, P.avessoLanterna, 0.75), bola: new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 9), toon(P.avessoLanterna, { glow: 0.95 })) }; for (const o of [acesa.chao, acesa.halo, acesa.bola]) { o.userData.semSombra = true; g.add(o); } acesa.chao.renderOrder = 5; }
    acesa.chao.position.set(lx, 0.05, lz); acesa.chao.scale.setScalar(6.6 * k + 0.001); acesa.halo.position.set(lx, 1.62, lz); acesa.halo.scale.setScalar(1.9 * k + 0.001); acesa.bola.position.set(lx, 1.62, lz); acesa.bola.scale.setScalar(k + 0.001);
  };
  let claros: { chao: THREE.InstancedMesh; bola: THREE.InstancedMesh; halo: THREE.InstancedMesh } | null = null;
  const todos = (k: number): void => {
    if (!claros) { const n2 = postes.length; if (k <= 0) return; claros = { chao: new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), luzNoChao(P.avessoLanterna, 0.62), n2), bola: new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 12, 9), toon(P.avessoLanterna, { glow: 0.95 }), n2), halo: new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.avessoLanterna, 0.7), n2) }; for (const l of [claros.chao, claros.bola, claros.halo]) { l.userData.semSombra = true; l.frustumCulled = false; g.add(l); } claros.chao.renderOrder = 5; }
    const c = claros, n2 = postes.length; if (acesa) for (const o of [acesa.chao, acesa.halo, acesa.bola]) o.visible = k <= 0;
    postes.forEach(([x, z, giro], i) => { const lx = x + Math.cos(giro) * 0.44, lz = z - Math.sin(giro) * 0.44, q = Math.max(0, Math.min(1, k * 2 - (i / n2))), e = Math.max(0.0001, 1 - q), a = q + 0.0001; breu.setMatrixAt(i * 2, m.makeScale(4.4 * e, 1, 4.4 * e).setPosition(lx, 0.045, lz)); breu.setMatrixAt(i * 2 + 1, m.makeScale(2.6 * e, 1, 2.6 * e).setPosition(lx, 0.05, lz)); miolo.setMatrixAt(i, m.makeScale(e, e, e).setPosition(lx, 1.62, lz)); c.chao.setMatrixAt(i, m.makeScale(6 * a, 1, 6 * a).setPosition(lx, 0.05, lz)); c.bola.setMatrixAt(i, m.makeScale(a, a, a).setPosition(lx, 1.62, lz)); c.halo.setMatrixAt(i, m.makeScale(1.8 * a, 1.8 * a, 1).setPosition(lx, 1.62, lz)); });
    for (const l of [breu, miolo, c.chao, c.bola, c.halo]) l.instanceMatrix.needsUpdate = true;
  };
  return Object.assign(g, { apagar, todos });
}

