import * as THREE from 'three';
import { brilhoEmLote, luzNoChao, toon } from '../../core/materials';
import type { GameAPI } from '../../core/types';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { CHALES } from '../../world/chales/planta';
import { NOME_DO_RESORT } from '../../world/chales/nome';
import { coracao } from '../../world/chales/construcao';
import { fundir } from '../../world/fundir';
import { haloDeLampada, pocaDeLuz } from '../../world/furniture';
import { avessoNestaPagina } from '../Avesso';
import { MOTIVO, POSTAL, XICARA_FRIA } from '../avesso/asCarpas/passos';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';

/**
 * O ÚLTIMO CHALÉ, o do hóspede que ninguém vê (`docs/CHALES.md` e `docs/O-AVESSO.md`), um pouco afastado dos outros (pedido do
 * Renan, 2027-01-01): a janela mais acesa do condomínio, uma xícara quente no degrau, e a porta em que dá para bater.
 *
 * NINGUÉM diz quem mora ali, nem aqui nem em lugar nenhum: a câmera mostra e segue. As falas são PROVISÓRIAS.
 */
const C = CHALES[CHALES.length - 1], SEN = Math.sin(C.giro), COS = Math.cos(C.giro);
/** do quadro do chalé (a frente é o `+Z`) para o mundo */
const doChale = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(C.x + COS * x + SEN * z, y, C.z - SEN * x + COS * z);
const PAREDE = 1.55, XICARA = new THREE.Vector3(-0.44, 0.232, 3.6);

/** o que acontece a cada batida, em roda: a primeira é sempre a da luz */
const VEZES: ReadonlyArray<{ antes: readonly Fala[]; jeito: 'apaga' | 'responde' | 'xicara'; meio: readonly Fala[]; fim: readonly Fala[] }> = [
  { antes: [[A, 'Será que tem alguém?'], [R, 'A luz tá acesa.']], jeito: 'apaga', meio: [[A, 'Apagou.'], [R, 'Ele tá fingindo que não tá.']], fim: [[A, '…Voltou.'], [R, 'A gente finge que não viu?'], [A, 'A gente finge.']] },
  { antes: [[A, 'Só mais uma vez.']], jeito: 'responde', meio: [[R, 'Bateram de volta.'], [A, 'De DENTRO.']], fim: [[R, 'Pelo menos é educado.']] },
  { antes: [], jeito: 'xicara', meio: [[R, 'Essa xícara tá sempre quente.'], [A, 'Alguém acabou de sair.'], [R, 'Ou de entrar.']], fim: [] },
];

export function oUltimoChale(w: WorldBuilder, { cam, t }: { cam: CameraDePerto; t: Relogio }): { update(dt: number): void } {
  const g3 = new THREE.Group(); g3.position.set(C.x, 0, C.z); g3.rotation.y = C.giro; g3.userData.peca = 'ultimo-chale'; w.root.add(g3);
  // ---------------------------------------------------------------- a luz dele: o brilho das duas janelas e o que escapa para a varanda e o mato
  const acesa = new THREE.Group(), apagada = new THREE.Group(), breu = toon(P.chaleJanelaApagada);
  const halos = ([[0.92, 1.66, 2.5, 0.62], [0, 3.55, 2.0, 0.5]] as const).map(([x, y, tam, f]) => { const h = haloDeLampada(tam, P.chaleVidroAceso, f); h.position.set(x, y, PAREDE + 0.3); acesa.add(h); return h; });
  const noDeque = pocaDeLuz(1.25, P.chaleVidroAceso, 0.5), noMato = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.2).rotateX(-Math.PI / 2), luzNoChao(P.chaleVidroAceso, 0.34)); noMato.renderOrder = 2; noDeque.position.set(0.9, 0.345, PAREDE + 0.95); noMato.position.set(0.8, 0.03, PAREDE + 3.9); acesa.add(noDeque, noMato);
  for (const [x, y, l, a] of [[0.92, 1.65, 1.0, 1.1], [0, 3.555, 0.92, 0.95]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), breu); m.position.set(x, y, PAREDE + 0.018); apagada.add(m); }
  { const c = new THREE.Mesh(coracao(0.112), breu); c.position.set(-0.82, 1.726, PAREDE + 0.082); apagada.add(c); } // (o coração da porta)
  apagada.visible = false; for (const q of [acesa, apagada]) q.traverse((o) => { o.userData.semSombra = true; }); g3.add(acesa, apagada);
  // ---------------------------------------------------------------- a xícara no degrau, soltando fumaça
  const x = new THREE.Group(), pe = (geo: THREE.BufferGeometry, cor: number, px = 0, py = 0): void => { const m = new THREE.Mesh(geo, toon(cor)); m.position.set(px, py, 0); m.castShadow = true; x.add(m); };
  pe(new THREE.LatheGeometry([[0.0001, 0], [0.05, 0], [0.13, 0.022], [0.128, 0.03], [0.05, 0.014], [0.0001, 0.014]].map(([a, b]) => new THREE.Vector2(a, b)), 20), 0xffffff);
  pe(new THREE.LatheGeometry([[0.0001, 0.014], [0.045, 0.014], [0.075, 0.05], [0.088, 0.115], [0.08, 0.115], [0.066, 0.05], [0.0001, 0.03]].map(([a, b]) => new THREE.Vector2(a, b)), 20), 0xffffff);
  pe(new THREE.CircleGeometry(0.079, 18).rotateX(-Math.PI / 2), P.casaca, 0, 0.1); pe(new THREE.TorusGeometry(0.034, 0.01, 6, 14), 0xffffff, 0.105, 0.066);
  x.position.copy(XICARA); x.rotation.y = 0.6; x.scale.setScalar(1.25); g3.add(fundir(x));
  // (um fiapo macio que sobe em curva: são manchinhas viradas para a câmera, num lote)
  const N = 9, vapor = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xfff4e6, 0.34), N), M = new THREE.Matrix4(), cor = new THREE.Color(); vapor.userData.semSombra = true; vapor.frustumCulled = false; vapor.renderOrder = 4; vapor.position.copy(XICARA); g3.add(vapor);
  const soprar = (q: number): void => { for (let i = 0; i < N; i++) { const k = (q * 0.26 + i / N) % 1, t1 = 0.09 + k * 0.2; vapor.setMatrixAt(i, M.makeScale(t1, t1 * 1.5, t1).setPosition(Math.sin(k * 5.2 + q * 0.7) * 0.05 * k + k * k * 0.06, 0.15 + k * 0.5, 0)); vapor.setColorAt(i, cor.setScalar(Math.sin(Math.min(1, k * 1.25) * Math.PI) * 0.9)); } vapor.instanceMatrix.needsUpdate = true; if (vapor.instanceColor) vapor.instanceColor.needsUpdate = true; };

  const luz = (sim: boolean): void => { acesa.visible = sim; apagada.visible = !sim; };
  const porta = doChale(-0.83, 0, 4.35), [pa, pb] = [doChale(-1.85, 0, 4.25), doChale(-1.0, 0, 4.4)], F = C.giro + Math.PI; let vez = 0;
  // ---------------------------------------------------------------- depois do final (`docs/O-AVESSO.md`, §9): ninguém acende mais
  const foi = (g: GameAPI): boolean => avessoNestaPagina() && g.flag(MOTIVO); let vezes = 0;
  const vazio = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true); g.releasePlayer(pa.x, pa.z, F); g.releaseCompanion(pb.x, pb.z, F); g.lockPlayer(true); const olha = doChale(-0.6, 0, 0); g.holdCompanion(olha.x, olha.z); await cam.ir({ de: doChale(2.3, 2.35, 7.5), deEmPe: doChale(0.3, 2.5, 8.2), para: doChale(-0.5, 1.7, 1.9), fov: 47, fovEmPe: 54 }, 1.3); g.som('tocToc', 0); await t.esperar(2.6);
    if (!g.flag(XICARA_FRIA)) { await conversa(g, [[R, 'Nada.']]); await cam.ir({ de: doChale(1.15, 0.95, 5.0), para: doChale(XICARA.x, 0.36, XICARA.z), fov: 34 }, 1.3); await t.esperar(0.9); await conversa(g, [[A, 'Tá fria.']]); await t.esperar(1.3); await conversa(g, [[R, 'Ele foi mesmo.']]); g.setFlag(XICARA_FRIA); }
    else if (g.flag(POSTAL) && vezes++ % 2 === 0) { await conversa(g, [[R, 'Será que ele volta?']]); await t.esperar(0.9); await conversa(g, [[A, 'De visita.']]); }
    else await conversa(g, [[A, 'A gente bate por educação.'], [R, 'Vai que.']]);
    await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  };
  w.interact({
    id: 'chales:ultimo-chale', x: porta.x, z: porta.z, radius: 1.35, label: 'Bater na porta', icon: '🚪',
    onInteract: async (g: GameAPI) => {
      if (foi(g)) { await vazio(g); return; }
      const ja = g.flag('chales:bateu-no-ultimo'), v = VEZES[ja ? (vez++ + 1) % VEZES.length : 0];
      g.lockPlayer(true); g.releasePlayer(pa.x, pa.z, F); g.releaseCompanion(pb.x, pb.z, F); g.lockPlayer(true); const olha = doChale(-0.6, 0, 0); g.holdCompanion(olha.x, olha.z);
      const frente = { de: doChale(2.3, 2.35, 7.5), deEmPe: doChale(0.3, 2.5, 8.2), para: doChale(-0.5, 1.7, 1.9), fov: 47, fovEmPe: 54 };
      await cam.ir(frente, 1.3); await conversa(g, v.antes);
      g.som('tocToc', 0); await t.esperar(1.5);
      if (v.jeito === 'apaga') { g.som('tecla'); luz(false); await t.esperar(1.3); await conversa(g, v.meio); await t.esperar(1.2); g.som('tecla'); luz(true); await t.esperar(0.8); }
      else if (v.jeito === 'responde') { await t.esperar(0.9); g.som('tocToc', 1); await t.esperar(1.7); await conversa(g, v.meio); }
      else { await cam.ir({ de: doChale(1.15, 0.95, 5.0), para: doChale(XICARA.x, 0.36, XICARA.z), fov: 34 }, 1.2); await t.esperar(0.7); await conversa(g, v.meio); }
      await conversa(g, v.fim);
      if (!ja) { g.setFlag('chales:bateu-no-ultimo'); g.unlock({ id: 'chales-ultimo', title: 'O último chalé', place: NOME_DO_RESORT, note: 'A gente bateu. A luz apagou. Depois acendeu de novo.', icon: '🚪' }); }
      await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  let s = 0, estava = false;
  return {
    update(dt) {
      s += dt; const k = 1 + Math.sin(s * 1.9) * 0.03 + Math.sin(s * 4.3) * 0.02; halos[0].scale.setScalar(2.5 * k); halos[1].scale.setScalar(2.0 * k);
      const vaga = foi(w.game); if (vaga !== estava) { estava = vaga; luz(!vaga); vapor.visible = !vaga; } if (!vaga) soprar(s);
    },
  };
}
