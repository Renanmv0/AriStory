import * as THREE from 'three';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { CHAVEIROS } from '../../world/chaveirosData';
import { MuralDeChaveiros } from '../../world/chales/muralDeChaveiros';
import { LUGARES } from '../../world/chales/planta';
import { chaveirosNestaPagina } from '../ViagemDosBebitos';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/** a que distância do painel a câmera para */
const RECUO = 3.66;

/**
 * VER O MURAL DOS CHAVEIROS: o "Ver os chaveiros" leva a câmera por cima dos ombros dos dois até o painel inteiro (no
 * celular em pé ela passeia de uma ponta à outra), e dali abre a coleção para pendurar um na cintura. No computador, o
 * mouse em cima de um chaveiro diz o nome dele (ou "???") e o clique o faz balançar.
 *
 * Todas as falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export function muralDosChaveiros(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio }): { mural: MuralDeChaveiros; update(dt: number): void } | null {
  if (!chaveirosNestaPagina()) return null;
  const { cam, t } = o, { x: X, z: Z, giro } = LUGARES.mural, sx = Math.sin(giro), cz = Math.cos(giro);
  /** um ponto do mural (`lado` para a direita de quem olha, `frente` para fora dele) no mundo */
  const no = (lado: number, y: number, frente: number, alvo = new THREE.Vector3()): THREE.Vector3 => alvo.set(X + cz * lado + sx * frente, y, Z - sx * lado + cz * frente);
  const mural = new MuralDeChaveiros(); w.add(w.place(mural.group, X, 0, Z, giro));
  const contar = (): void => mural.mostrar((id) => w.game.quantosChaveiros(id)); contar();

  const local = new THREE.Vector3(), vagaNo = (p: THREE.Vector3): ReturnType<MuralDeChaveiros['vagaEm']> => { mural.group.worldToLocal(local.copy(p)); return mural.vagaEm(local.x, local.y); };
  w.clicavel(mural.group, {
    soMouse: true,
    dicaNoPonto: (p) => { const v = vagaNo(p); return v ? { texto: v.nome, onde: mural.group.localToWorld(v.onde) } : null; },
    aoClicar: (g, p) => { const v = vagaNo(p); if (!v?.tem) return; mural.cutucar(v.i, 1.4); g.som('moeda'); },
  });

  let vez = 0, passeio = 0, passeando = false; const de = new THREE.Vector3(), para = new THREE.Vector3(), emPe = (): boolean => innerWidth / innerHeight < 0.8;
  /** no celular em pé o painel não cabe inteiro: a câmera vai e volta de uma ponta à outra */
  const lado = (): number => (emPe() ? -Math.cos(passeio) * 1.02 : 0);
  const p0 = no(0, 0, 2.0);
  w.interact({
    id: 'chales:mural', x: p0.x, z: p0.z, radius: 1.9, label: 'Ver os chaveiros', icon: '🔑', highlight: mural.group,
    onInteract: async (g) => {
      const ja = g.flag('chales:mural'), a = no(-0.5, 0, 2.35), b = no(0.5, 0, 2.35), olhando = giro + Math.PI; contar(); passeio = 0;
      g.lockPlayer(true); g.releasePlayer(a.x, a.z, olhando); g.releaseCompanion(b.x, b.z, olhando); g.lockPlayer(true); g.holdCompanion(X, Z);
      const perto = { de: no(lado(), 2.75, RECUO), para: no(lado(), 1.56, 0), fov: 50, fixa: true, fovEmPe: 70 };
      await cam.ir(perto, 1.5); mural.cutucar(null, 0.7); g.som('moeda'); await t.esperar(0.5); passeando = emPe();
      const faltam = CHAVEIROS.length - mural.temos;
      const outras: ReadonlyArray<readonly Fala[]> = [
        [[R, faltam ? `Faltam ${faltam}.` : 'Não falta nenhum.'], [A, faltam ? 'Você contou?' : 'A gente conseguiu mesmo.'], [R, faltam ? 'Contei duas vezes.' : 'E agora a gente faz o quê?']],
        [[A, 'Aquela sombra ali parece o quê?'], [R, 'Um pão.'], [A, 'Tudo pra você parece um pão.']],
        [[R, 'Se vier repetido, eu fico com um e você com o outro.'], [A, 'Isso se chama andar combinando.'], [R, 'Isso se chama plano.']],
      ];
      if (!ja) await conversa(g, [[A, 'Olha, são os chaveiros!'], [R, 'E esses escuros?'], [A, 'São os que a gente ainda não achou.'], [R, 'E o buraquinho lá em cima, com telhado e tudo?'], [A, '…esse deve ser importante.']]); else await conversa(g, outras[vez++ % outras.length]);
      if (!ja) { g.setFlag('chales:mural'); g.unlock({ id: 'chales-mural', title: 'O mural dos chaveiros', place: NOME_DO_RESORT, note: 'Um pino para cada um. Os que faltam já têm lugar guardado.', icon: '🔑' }); }
      for (;;) {
        const n = g.roda().moedinhas, op = ['Escolher um para a cintura', ...(n ? [`Trocar moedinhas (${n})`] : []), 'Voltar'], r = await g.ask(`Vocês têm ${mural.temos} de ${CHAVEIROS.length}.`, op);
        if (r === op.length - 1) break;
        await g.abrirColecaoDeChaveiros(r === 1); contar();
      }
      passeando = false; await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
    },
  });
  let olhar = 0;
  return {
    mural,
    update(dt) {
      const p = w.game.playerPosition(), perto = Math.hypot(p.x - X, p.z - Z) < 13;
      if ((olhar -= dt) <= 0) { olhar = 0.6; contar(); }
      mural.update(dt, perto);
      if (passeando) { passeio += dt * 0.42; no(lado(), 2.75, RECUO, de); no(lado(), 1.56, 0, para); cam.seguir(de, para, 70); }
    },
  };
}
