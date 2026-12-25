import * as THREE from 'three';
import type { Vento } from '../../../core/shaders';
import type { GameAPI } from '../../../core/types';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { NOME_DO_RESORT } from '../../../world/chales/nome';
import { PocoDaSubida } from '../../../world/chales/pocoDaSubida';
import { POCO, doPocoDaSubida } from '../../../world/chales/pocoDaSubidaPlanta';
import { CENA_DA_CACHOEIRA } from '../../ViagemDosBebitos';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../../aeroporto/ajudantes';
import { PISTA_NA_CACHOEIRA } from './cameos';

/**
 * O PÉ DA CACHOEIRA ACIMA (`docs/CHALES.md`), na cena dos chalés: o "Subir", a pedra gravada, e o que os dois dizem quando
 * voltam lá de cima. Só a primeira vez tem conversa antes: depois é chegar, apertar e jogar.
 *
 * As falas são todas PROVISÓRIAS (minhas, até o Renan mandar as dele). A pista do hóspede (a luzinha e a xícara) ninguém
 * explica: os dois só estranham.
 */
export const JA_SUBIU = 'chales:cachoeira', VOOU_NO_DRAGAO = 'chales:dragao', FALOU_DA_PISTA = 'chales:pista-cachoeira-conversa', FALOU_DO_DRAGAO = 'chales:dragao-conversa';
/** quem volta da subida (a cena dela avisa aqui; não vai para o save: recarregar a página não repete a conversa) */
export const voltaDaSubida = { metros: -1 };

const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), no = (x: number, y: number, z: number): THREE.Vector3 => { const [a, b] = doPocoDaSubida(x, z); return v3(a, y, b); };
const D = POCO.dupla, Q = POCO.pedra, dx = Math.sin(Q.giro), dz = Math.cos(Q.giro);
/** os dois olhando para a queda */
const OLHAR = Math.atan2(POCO.x - 1.2 - D.x, POCO.z - 1 - D.z);
const T = {
  // por cima do ombro: o morrinho inteiro, da espuma do pé à nuvem do alto
  queda: { de: no(5.6, 2.7, 5.4), para: no(0.6, 0.95, -2.2), fov: 48, fovEmPe: 62 },
  pedra: { de: v3(Q.x + dx * 3.4 + dz * 0.75, 1.75, Q.z + dz * 3.4 - dx * 0.75), para: v3(Q.x + dz * 0.12, 0.98, Q.z - dx * 0.12), fov: 40, fovEmPe: 46 },
} satisfies Record<string, Tomada>;

const DA_PEDRA: ReadonlyArray<readonly Fala[]> = [
  [[A, 'Tem uma carpa gravada. Ela tá subindo a cachoeira.'], [R, 'É uma lenda chinesa bem antiga: a carpa que consegue subir até o fim vira dragão.'], [A, 'Qualquer carpa?'], [R, 'Qualquer uma que não desista.'], [A, 'Então bora. Eu quero ver esse dragão.']],
  [[A, 'Será que bebito também vira dragão?'], [R, 'Se virar, eu quero carona.'], [A, 'Você vai na garupa.']],
  [[R, 'O dragão ficou com cara de quem comeu a louça toda.'], [A, 'Ele tá FELIZ. É a cara dele.'], [R, 'Feliz de quê?'], [A, 'De ter chegado, ué.']],
];

export function noPeDaCachoeira(w: WorldBuilder, { cam, t, vento }: { cam: CameraDePerto; t: Relogio; vento: Vento }): { update(dt: number): void; poco: PocoDaSubida } {
  const poco = new PocoDaSubida(vento), g0 = w.game; w.root.add(poco.group); let leu = 0, voltou = false, tempo = 0;
  const acertarAPlaca = (): void => poco.recorde(g0.stat('cachoeira.recorde')); acertarAPlaca();
  const posicionar = (g: GameAPI): void => { g.releasePlayer(D.x, D.z, OLHAR); g.releaseCompanion(D.x - 1.0, D.z - 0.35, OLHAR); g.lockPlayer(true); };

  const subir = w.interact({
    id: 'chales:subir-a-cachoeira', x: D.x + 0.2, z: D.z + 0.1, radius: 1.7, label: 'Subir a cachoeira', icon: '🐟',
    onInteract: async (g) => {
      if (!g.flag(JA_SUBIU)) {
        g.lockPlayer(true); const chega = cam.ir(T.queda, 1.3); posicionar(g); await chega;
        await conversa(g, [[A, 'Olha a carpinha! Ela pula e volta.'], [R, 'Ela tá tentando subir.'], [A, 'Tão pequenininha essa cachoeira. Eu subo em dois minutos.'], [R, 'Tem uma nuvem lá em cima. E um portão.'], [A, 'Dois minutos e meio.'], [R, 'Quem chegar por último lava a louça.'], [A, 'A gente vai JUNTO, bebito.'], [R, 'Então a gente lava junto.']]);
      }
      g.lockPlayer(true); g.som('ondaDaSubida'); g.goTo(CENA_DA_CACHOEIRA);
    },
  });
  w.interact({
    id: 'chales:pedra-da-carpa', x: Q.x + dx * 1.25, z: Q.z + dz * 1.25, radius: 1.15, label: 'Olhar a pedra', icon: '🪨', highlight: poco.pedra, priority: 1,
    onInteract: async (g) => {
      g.lockPlayer(true); const vai = cam.ir(T.pedra, 1.1), lado = (k: number, f: number): [number, number] => [Q.x + dx * f + dz * k, Q.z + dz * f - dx * k]; const [ax, az] = lado(-1.35, 1.0), [bx, bz] = lado(2.15, 1.25);
      g.releasePlayer(ax, az, Math.atan2(Q.x - ax, Q.z - az)); g.releaseCompanion(bx, bz, Math.atan2(Q.x - bx, Q.z - bz)); g.lockPlayer(true); await vai;
      const n = g.flag('chales:pedra-da-carpa') ? 1 + (leu++ % (DA_PEDRA.length - 1)) : 0; await conversa(g, DA_PEDRA[n]); g.setFlag('chales:pedra-da-carpa'); await cam.voltar(0.9); g.freeCompanion(); g.lockPlayer(false);
    },
  });

  /** de volta à beira, pingando: cada conversa uma vez só, e na ordem em que as coisas aconteceram */
  async function naVolta(g: GameAPI, metros: number): Promise<void> {
    const assuntos: Array<{ falas: readonly Fala[]; depois: () => void }> = [];
    if (!g.flag(JA_SUBIU)) assuntos.push({
      falas: [[A, 'De novo.'], [R, 'A gente tá pingando, bebito.'], [A, 'De novo!'], [R, 'Você falou dois minutos.'], [A, 'De baixo ela parecia PEQUENA!']],
      depois: () => { g.setFlag(JA_SUBIU); g.unlock({ id: 'chales-cachoeira', title: 'De baixo parecia pequena', place: NOME_DO_RESORT, note: `Subimos ${metros} ${metros === 1 ? 'metro' : 'metros'} pulando de tronco em tronco, a espuma pegou a gente, e descemos tudo de volta de boia. O Ari já queria ir de novo antes de secar.`, icon: '🐟' }); },
    });
    if (g.flag(VOOU_NO_DRAGAO) && !g.flag(FALOU_DO_DRAGAO)) assuntos.push({
      falas: [[A, 'A gente voou num DRAGÃO.'], [R, 'Ele olhava pra trás toda hora, pra ver se a gente tava segurando.'], [A, 'Eu amo ele.']],
      depois: () => { g.setFlag(FALOU_DO_DRAGAO); g.unlock({ id: 'chales-dragao', title: 'A carpa que virou dragão', place: NOME_DO_RESORT, note: 'A lenda era verdade. Ela chegou no portão com a gente nas costas, virou dragão ali mesmo, e nos levou pra passear lá em cima.', icon: '🐉' }); },
    });
    if (g.flag(PISTA_NA_CACHOEIRA) && !g.flag(FALOU_DA_PISTA)) assuntos.push({
      falas: [[A, 'Você viu aquela luzinha numa pedra, lá em cima?'], [R, 'Vi. Tinha uma xícara do lado.'], [A, 'Saindo fumaça.'], [R, 'Então alguém tava ali agorinha.'], [A, 'No meio de uma CACHOEIRA?'], [R, '…'], [A, 'Bebito, quem toma chá numa cachoeira?']],
      depois: () => g.setFlag(FALOU_DA_PISTA),
    });
    if (!assuntos.length) return;
    posicionar(g); await cam.ir({ ...T.queda, de: no(4.4, 1.7, 1.9), para: v3(D.x - 0.45, 0.95, D.z - 0.15), fov: 46, fovEmPe: 56 }, 1.1); g.releasePlayer(D.x, D.z, 0.95); g.releaseCompanion(D.x - 1.0, D.z - 0.35, 1.35); g.lockPlayer(true); await t.esperar(0.2);
    for (const a of assuntos) { await conversa(g, a.falas); a.depois(); }
    await cam.voltar(1.0); g.freeCompanion(); g.lockPlayer(false);
  }

  return {
    poco,
    update(dt) {
      const p = g0.playerPosition(), longe = Math.hypot(p.x - POCO.x, p.z - POCO.z); tempo += dt; if (longe < 34 || g0.emCameraDeCena()) poco.update(dt);
      if (!voltou && voltaDaSubida.metros >= 0 && tempo > 0.35) { voltou = true; const m = voltaDaSubida.metros; voltaDaSubida.metros = -1; acertarAPlaca(); subir.enabled = false; void naVolta(g0, m).then(() => { subir.enabled = true; }); }
    },
  };
}
/** onde os dois aparecem quando voltam lá de cima */
export const DE_VOLTA = { x: D.x, z: D.z, facing: 0.95 } as const;
