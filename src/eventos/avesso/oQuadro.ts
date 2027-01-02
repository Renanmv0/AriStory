import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { esquisitosQueTem } from '../../minigames/cogumelao';
import { QUADRO, QuadroDosEsquisitos } from '../../world/avesso/quadroDosEsquisitos';
import { ESQUISITOS, chaveiroPorId } from '../../world/chaveirosData';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';
import { CONHECEU_O_COGUMELAO, LUGAR_DO_COGUMELAO } from './oCogumelao';

/**
 * VER O QUADRO DOS ESQUISITOS (`docs/O-AVESSO.md`, §11), do lado do Cogumelão: a câmera chega por cima dos ombros dos dois, e dali se
 * escolhe um para a cintura. No computador, o mouse diz o nome (ou "???") e o clique balança. As falas são PROVISÓRIAS.
 */
const C = LUGAR_DO_COGUMELAO, LADO = -2.75, FRENTE = 1.75;
export const LUGAR_DO_QUADRO = { x: C.x + Math.cos(C.giro) * LADO + Math.sin(C.giro) * FRENTE, z: C.z - Math.sin(C.giro) * LADO + Math.cos(C.giro) * FRENTE, giro: C.giro + 0.1 } as const;
export const CONHECE_O_QUADRO = 'avesso:quadro-torto';
const OUTRAS: ReadonlyArray<readonly Fala[]> = [
  [[R, 'Endireita ele.'], [A, 'Já tentei. O resto é que entorta.']],
  [[A, 'Por que o da moldura é mais importante?'], [R, 'Porque tem moldura.'], [A, 'Faz sentido.']],
  [[R, 'O seis tá me olhando.'], [A, 'É um sete.'], [R, 'Então não tá.']],
  [[A, 'Se isto não é um quadro, é o quê?'], [R, 'Uma parede com saudade.'], [A, '…tá.']],
];
const ACABOU: readonly Fala[] = [[R, 'Tá cheio.'], [A, 'Os vinte e quatro.'], [R, 'E a plaquinha continua dizendo que não.'], [A, 'Ela é teimosa.']];

export function oQuadroDosEsquisitos(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio }): { update(dt: number): void; quadro: QuadroDosEsquisitos } {
  const { cam, t } = o, { x: X, z: Z, giro } = LUGAR_DO_QUADRO, sx = Math.sin(giro), cz = Math.cos(giro), no = (lado: number, y: number, frente: number): THREE.Vector3 => new THREE.Vector3(X + cz * lado + sx * frente, y, Z - sx * lado + cz * frente);
  const quadro = new QuadroDosEsquisitos(); w.add(w.place(quadro.group, X, 0, Z, giro)); w.blockBox(X, Z, QUADRO.colisor[0], QUADRO.colisor[1], -giro); const contar = (g: GameAPI): void => quadro.mostrar((id) => g.quantosChaveiros(id)); contar(w.game);
  w.clicavel(quadro.group, { soMouse: true, dicaNoPonto: (p) => { const v = quadro.vagaEm(p); return v ? { texto: v.tem ? chaveiroPorId(v.id)!.nome : '???', onde: v.onde } : null; }, aoClicar: (g, p) => { const v = quadro.vagaEm(p); if (!v) return; quadro.cutucar(v.i, 1.4); g.som(v.tem ? 'moeda' : 'escolha'); } });
  let vez = 0; const p0 = no(0, 0, 1.25);
  w.interact({ id: 'avesso:quadro-torto', x: p0.x, z: p0.z, radius: 1.35, label: 'Ver o quadro torto', icon: '🖼️', highlight: quadro.group, onInteract: async (g) => {
    const ja = g.flag(CONHECE_O_QUADRO), a = no(-1.12, 0, 1.45), b = no(1.12, 0, 1.45), olhando = giro + Math.PI; contar(g); g.lockPlayer(true); g.releasePlayer(a.x, a.z, olhando - 0.5); g.releaseCompanion(b.x, b.z, olhando + 0.5); g.lockPlayer(true); g.holdCompanion(X, Z);
    await cam.ir({ de: no(0.05, 1.95, 3.75), para: no(0, 1.3, 0), fov: 47, fixa: true, fovEmPe: 58 }, 1.3); quadro.cutucar(null, 0.8); g.som('moeda'); await t.esperar(0.4);
    const tem = esquisitosQueTem((id) => g.quantosChaveiros(id));
    if (!ja) { await conversa(g, [[A, 'Outro quadro de chaveiro.'], [R, 'A placa diz que não é.'], [A, 'Tá torto.'], [R, 'A gente ou ele?'], ...(tem ? [[A, 'Olha, os nossos já tão aqui.'], [R, 'Quem pendurou?'], [A, '…']] as Fala[] : [[R, 'E esses escuros?'], [A, 'São os que a gente ainda não tem.'], ...(g.flag(CONHECEU_O_COGUMELAO) ? [] : [[R, 'E quem dá?'], [A, 'Não sei. Aquele ali tá dormindo.']] as Fala[])] as Fala[])]); g.setFlag(CONHECE_O_QUADRO); } else await conversa(g, tem === ESQUISITOS.length && !g.flag(`${CONHECE_O_QUADRO}:cheio`) ? (g.setFlag(`${CONHECE_O_QUADRO}:cheio`), ACABOU) : OUTRAS[vez++ % OUTRAS.length]);
    for (;;) { const r = await g.ask(`Vocês têm ${tem} de ${ESQUISITOS.length}.`, ['Escolher um para a cintura', 'Voltar']); if (r) break; await g.abrirColecaoDeChaveiros(false, true); contar(g); }
    await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  } });
  let olhar = 0;
  return { quadro, update(dt) { const p = w.game.playerPosition(), perto = Math.hypot(p.x - X, p.z - Z) < 11; if ((olhar -= dt) <= 0 && !w.game.emCameraDeCena()) { olhar = 0.5; contar(w.game); } /* (o do lado ainda não abriu a bolota: o quadro não conta antes) */ quadro.update(dt, perto); } };
}
