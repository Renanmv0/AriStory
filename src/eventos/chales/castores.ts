import * as THREE from 'three';
import { toon } from '../../core/materials';
import type { AguaDoRio } from '../../core/aguaDoRio';
import { Castor, FICHA_DA_TORA, FICHA_DO_GRAVETINHO, FICHA_DO_TOCO, type FichaDeCastor } from '../../entities/bichos/chales/Castor';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { TOCA, alturaDoDique } from '../../world/chales/barragem';
import { LUGARES, NIVEL, S, arcoDaBarragem, naAgua } from '../../world/chales/planta';

/**
 * A FAMÍLIA DE CASTORES trabalhando: o Seu Toco roendo a árvore (com as lascas voando), a Dona Tora em cima da
 * barragem assentando o barro com pancada de rabo, e o Gravetinho nadando rio acima e rio abaixo com um galho na boca,
 * que ele larga na toca. Quando a cena não os chama, eles seguem a vida deles.
 */
export interface TurmaDosCastores { toco: Castor; tora: Castor; gravetinho: Castor; /** a cena assume o Gravetinho (ele para de nadar sozinho) */ soltar(sim: boolean): void; /** o esconde-esconde: ele some da volta dele (quando uma cena o chama, ele vem) */ esconder(sim: boolean): void; /** está nadando por conta própria, sem cena nenhuma */ readonly solto: boolean; update(dt: number): void }

/** onde a Dona Tora trabalha: no pedaço do dique mais perto da margem de quem chega (`l` de lado, `d` rio abaixo do eixo) */
export const DIQUE_DA_TORA = { l: 5.75, d: -0.75 } as const;

const aqui = (x: number, z: number): { minX: number; maxX: number; minZ: number; maxZ: number } => ({ minX: x - 0.05, maxX: x + 0.05, minZ: z - 0.05, maxZ: z + 0.05 });
function postar(w: WorldBuilder, f: FichaDeCastor, x: number, y: number, z: number, giro: number): Castor {
  const c = new Castor(aqui(x, z), f); c.group.position.set(x, y, z); c.group.rotation.y = giro; c.entrarEmServico(); w.add(c.group); return c;
}

/** o caminho do Gravetinho pelo remanso, em (s, l): sobe pela margem de lá, busca o galho e desce até a toca */
const VOLTA: ReadonlyArray<readonly [number, number]> = [[TOCA.s - 1.6, 1.6], [TOCA.s - 0.6, -1.6], [S.remanso - 2.5, -3.4], [S.ponte + 6.5, -2.2], [S.ponte + 5.2, 0.6], [S.ponte + 7.6, 2.4], [S.remanso - 3.5, 1.6], [TOCA.s - 3.4, 2.4]];

export function castores(w: WorldBuilder, agua: AguaDoRio): TurmaDosCastores {
  const g = w.game, R = LUGARES.roendo;
  // ---- o Seu Toco, de lado para a câmera, roendo a cintura da árvore
  const lado = new THREE.Vector2(-0.44, 0.44), toco = postar(w, FICHA_DO_TOCO, R.x + lado.x, 0, R.z + lado.y, Math.atan2(-lado.x, -lado.y)); toco.tarefa = 'roer'; w.blockCircle(toco.x, toco.z, 0.3);
  const lascas = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1).scale(1.3, 0.45, 0.8), toon(P.roidoClaro), 24), voo = Array.from({ length: 24 }, () => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), t: 9 })), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), boca = new THREE.Vector3(); let vez = 0;
  lascas.frustumCulled = false; lascas.userData.semSombra = true; w.root.add(lascas);
  toco.aoRoer = () => { toco.dentes.getWorldPosition(boca); for (let i = 0; i < 2; i++) { const l = voo[vez = (vez + 1) % 24], a = Math.random() * 6.28; l.p.copy(boca); l.v.set(Math.cos(a) * 0.7, 1.2 + Math.random() * 0.9, Math.sin(a) * 0.7); l.t = 0; } if (longe(toco) < 9 && vez % 4 === 0) g.som('roer'); };
  // ---- a Dona Tora em cima da barragem
  const D = DIQUE_DA_TORA, T = naAgua(S.barragem + arcoDaBarragem(D.l) + 0.05, D.l), tora = postar(w, FICHA_DA_TORA, T.x, alturaDoDique(D.l), T.z, 0.55); tora.tarefa = 'barro'; tora.aoBater = () => { if (longe(tora) < 13) g.som('raboNoBarro'); };
  // ---- o Gravetinho nadando
  const curva = new THREE.CatmullRomCurve3(VOLTA.map(([a, b]) => { const k = naAgua(a, b); return new THREE.Vector3(k.x, NIVEL.alto, k.z); }), true, 'centripetal'), comp = curva.getLength(), grav = postar(w, FICHA_DO_GRAVETINHO, curva.getPointAt(0).x, NIVEL.alto, curva.getPointAt(0).z, 0); grav.tarefa = 'nadar';
  let u = 0.4, para = 0, solto = true, sumiu = false; const onde = new THREE.Vector3(), rumo = new THREE.Vector3();
  function longe(c: Castor): number { const p = g.playerPosition(); return Math.hypot(p.x - c.x, p.z - c.z); }
  const update = (dt: number): void => {
    toco.update(dt); tora.update(dt);
    if (solto) {
      // no meio da volta ele pega o galho; na toca ele larga, dá uma olhada e volta
      if (para > 0) para -= dt; else { const antes = u; u = (u + (dt * 0.95) / comp) % 1; if (antes < 0.5 && u >= 0.5) para = 1.6; if (antes > 0.9 && u < 0.1) para = 2.2; }
      curva.getPointAt(u, onde); curva.getTangentAt(u, rumo); const giro = Math.atan2(rumo.x, rumo.z), k = grav.group; let d = giro - k.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      k.position.set(onde.x, NIVEL.alto, onde.z); k.rotation.y += d * Math.min(1, dt * 4); grav.galhoNaBoca.visible = u >= 0.5 && para <= 0;
      agua.rastro(0, onde.x + Math.sin(k.rotation.y) * 0.25, onde.z + Math.cos(k.rotation.y) * 0.25, k.rotation.y, para > 0 || sumiu ? 0 : 0.72, 0.9);
    }
    grav.group.visible = !(solto && sumiu);
    grav.update(dt);
    // as lascas voando
    voo.forEach((l, i) => { l.t += dt; const vivo = l.t < 0.9; if (vivo) { l.v.y -= 6 * dt; l.p.addScaledVector(l.v, dt); if (l.p.y < 0.02) { l.p.y = 0.02; l.v.set(0, 0, 0); } } m.compose(l.p, q.setFromEuler(e.set(l.t * 9 + i, l.t * 7, i)), s.setScalar(vivo ? 0.03 * Math.min(1, (0.9 - l.t) * 5) : 0)); lascas.setMatrixAt(i, m); }); lascas.instanceMatrix.needsUpdate = true;
  };
  return { toco, tora, gravetinho: grav, soltar: (sim) => { solto = sim; if (!sim) agua.rastro(0, 0, 0, 0, 0, 0); }, esconder: (sim) => { sumiu = sim; }, get solto() { return solto; }, update };
}
