import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { CHAVEIROS } from '../../world/chaveirosData';
import { ANEL, type CogumeloDaRoda } from '../../world/chales/floresta';
import { RodaDeCogumelos } from '../../world/chales/rodaDeCogumelos';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { avessoNestaPagina, chaveirosQueChamam } from '../Avesso';
import { aTravessia, passagemAberta } from '../avesso/aTravessia';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio } from '../aeroporto/ajudantes';

/**
 * A RODA DE COGUMELOS DA MATA, que acorda com a coleção (`docs/O-AVESSO.md`, §3): a cada ~8 chaveiros dos 127, um dos quinze fica
 * aceso para sempre, e o último só com a coleção inteira. Ninguém avisa: o que acendeu desde a última vez acende quando os dois
 * chegam perto. Só contam os 127 das duas rodas e a chave; chaveiro que vier depois não muda a conta de quem já acendeu.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const VISTOS = 'chales:cogumelos-acesos', N = RodaDeCogumelos.QUANTOS;
/** (nenhum, enquanto a Villa Koisa está guardada: `eventos/Avesso.ts`) */
export const cogumelosAcordados = (g: GameAPI): number => !avessoNestaPagina() ? 0 : Math.floor((CHAVEIROS.reduce((n, c) => n + (g.quantosChaveiros(c.id) > 0 ? 1 : 0), 0) * N) / CHAVEIROS.length);

/** o que os dois dizem ao entrar, por quantos já estão acesos (a primeira vez de todas é à parte) */
const FALAS: ReadonlyArray<{ de: number; antes: readonly Fala[]; depois: readonly Fala[] }> = [
  { de: 15, antes: [[R, 'Tão todos acesos.'], [A, 'Todos.']], depois: [[R, 'Não aconteceu nada.'], [A, '…'], [R, 'Não aconteceu nada, né?']] },
  { de: 14, antes: [[R, 'Falta um.']], depois: [[R, 'Falta um pra quê?'], [A, 'Não sei. Mas falta.']] },
  { de: 10, antes: [[A, 'Tem mais um aceso.'], [R, 'Você contou?'], [A, 'Eu conto toda vez.']], depois: [[R, 'Eles acendem quando a gente não tá olhando.'], [A, 'Ou quando eles estão.']] },
  { de: 5, antes: [[R, 'Esses aí já tavam acesos.'], [A, 'Tavam?']], depois: [[A, 'Tem mais um que da outra vez.'], [R, 'Cogumelo nasce.'], [A, 'Nasce aceso?']] },
  { de: 0, antes: [[R, 'De novo aqui?'], [A, 'Shh. Vai acender.']], depois: [[A, 'Viu? Viu?!'], [R, 'Vi. Continuo sem entender.']] },
];

export function aRodaDeCogumelos(w: WorldBuilder, { cam, t, postos }: { cam: CameraDePerto; t: Relogio; postos: readonly CogumeloDaRoda[] }): { roda: RodaDeCogumelos; update(dt: number): void } {
  const roda = new RodaDeCogumelos(postos, !avessoNestaPagina()); w.root.add(roda.group); const travessia = aTravessia(w, { cam, t, roda });
  const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  w.interact({
    id: 'chales:cogumelos', x: ANEL.x, z: ANEL.z, radius: 1.1, label: 'Entrar na roda de cogumelos', icon: '🍄',
    onInteract: async (g) => {
      if (passagemAberta(g)) { await travessia.ir(g); return; }
      const ja = g.flag('chales:cogumelos'), f = FALAS.find((q) => roda.acordados >= q.de)!; g.lockPlayer(true); g.releasePlayer(ANEL.x - 0.4, ANEL.z + 0.25, Math.PI / 4); g.releaseCompanion(ANEL.x + 0.45, ANEL.z - 0.25, Math.PI / 4); g.lockPlayer(true); g.holdCompanion(ANEL.x + 4, ANEL.z + 4);
      await cam.ir({ de: v(ANEL.x + 2.5, 2.3, ANEL.z + 3.1), para: v(ANEL.x, 0.72, ANEL.z), fov: 48 }, 1.3);
      await conversa(g, ja ? f.antes : [[A, 'Dizem que quem entra numa roda de cogumelo…'], [R, 'O quê?'], [A, 'Não sei. Ninguém nunca voltou pra terminar a frase.']]);
      let tocou = -1; await t.durante(2.8, (k) => { roda.brincando = k; const n = Math.floor(k * 5); if (n !== tocou) { tocou = n; g.som('vagaLume', n); } }); await t.esperar(1.3); g.som('constelacao'); roda.brincando = 0; await t.esperar(0.9);
      await conversa(g, ja ? f.depois : [[A, 'Você VIU isso?'], [R, 'Vi o quê?'], [A, '…nada.']]);
      if (!ja) g.setFlag('chales:cogumelos'); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
    },
  });
  let conta = 0, faltaAcender = 0, espera = 0, sente = 0, chamam: readonly string[] = [];
  return {
    roda,
    update(dt) {
      const g: GameAPI = w.game, p = g.playerPosition();
      if ((conta -= dt) <= 0) { conta = 0.8; const n = cogumelosAcordados(g); roda.acordados = Math.min(n, g.stat(VISTOS)); faltaAcender = n - roda.acordados; }
      // os que acordaram desde a última vez acendem com os dois ali, um atrás do outro
      if (faltaAcender > 0 && !g.emDialogo() && Math.hypot(p.x - ANEL.x, p.z - ANEL.z) < 5.5 && (espera -= dt) <= 0) { espera = 0.5; faltaAcender--; g.bump(VISTOS); g.som('vagaLume', roda.acordados++); }
      // o chaveiro de cogumelo respira, e mais forte perto da roda (é a única seta que existe)
      if ((sente -= dt) <= 0) { sente = 0.5; chamam = chaveirosQueChamam(g); } if (chamam.length) for (const q of ['jogador', 'parceiro'] as const) { const id = g.chaveiroDe(q); g.chaveiroAcende(q, id && chamam.includes(id) ? 0.28 + 0.72 * (1 - Math.min(1, Math.max(0, Math.hypot(p.x - ANEL.x, p.z - ANEL.z) - 2) / 16)) : 0); }
      roda.update(dt); travessia.update(dt);
    },
  };
}
