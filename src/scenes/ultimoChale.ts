import type { SceneDef } from '../core/types';
import { CameraDePerto, relogio } from '../eventos/aeroporto/ajudantes';
import { noUltimoChale } from '../eventos/avesso/asCarpas/noUltimoChale';
import { CENA_DO_CHALE, VILLA } from '../eventos/avesso/asCarpas/passos';
import { PALETTE as P } from '../palette';
import { QUARTINHO as Q, RelogioDaParede, cascaDoQuartinho, moveisDoQuartinho } from '../world/avesso/ultimoChalePorDentro';
import { assoalhoDeMadeira } from '../world/texturasDeChao';

/**
 * O ÚLTIMO CHALÉ POR DENTRO (`docs/O-AVESSO.md`, §9): só se entra com a lua cheia. As peças moram em `world/avesso/ultimoChalePorDentro.ts`, e o
 * que se olha lá em `eventos/avesso/asCarpas/noUltimoChale.ts`. Só no link de teste até terminar (`eventos/Avesso.ts`).
 */
export const ultimoChale: SceneDef = {
  id: CENA_DO_CHALE, name: 'O último chalé', subtitle: '', semCartao: true,
  ambient: { sky: P.avessoCeu, indoor: true, sunColor: 0xffe6bd, sunIntensity: 0.95, ambientColor: 0xf7e6d0, ambientIntensity: 1.2, sunDir: [9, 15, 11] },
  spawn: { x: Q.porta.x, z: Q.fundo - 0.75, facing: Math.PI }, entries: { porta: { x: Q.porta.x, z: Q.fundo - 0.75, facing: Math.PI } },
  build(w) {
    const g = w.game, X = Q.meia, Z = Q.fundo; w.ground({ width: X * 2 + 0.24, depth: Z * 2 + 0.24, color: P.chaleTabuaClara, textura: assoalhoDeMadeira() }); w.setBounds(-X + 0.15, -Z + 0.15, X - 0.05, Z - 0.05);
    const moveis = moveisDoQuartinho(), relogios = [new RelogioDaParede(P.chalePortaAzul, 22 * 60 + 8), new RelogioDaParede(P.chalePortaVermelha, 15 * 60 + 8)]; w.add(cascaDoQuartinho()); w.add(moveis.group); relogios.forEach((r, i) => { r.group.position.set(-X + 0.02, Q.relogios.y, Q.relogios.z[i]); r.group.rotation.y = Math.PI / 2; w.add(r.group); });
    w.blockBox(0, -Z - 0.1, X, 0.2); w.blockBox(-X - 0.1, 0, 0.2, Z); w.blockBox(X + 0.09, 0, 0.1, Z); w.blockBox(0, Z + 0.09, X, 0.1); w.blockBox(Q.cama.x, Q.cama.z, 0.7, 1.14); w.blockCircle(Q.cadeira.x, Q.cadeira.z, 0.4); w.blockCircle(Q.mesinha.x, Q.mesinha.z, 0.34); w.blockBox(Q.mala.x, Q.mala.z, 0.2, 0.44); w.blockBox(-X + 0.06, Q.espelho.z, 0.1, 0.44);
    const t = relogio(w), cam = new CameraDePerto(g, t), dentro = noUltimoChale(w, { cam, t, moveis, relogios }); w.onUpdate((dt) => dentro.update(dt));
    w.door({ x: Q.porta.x, z: Z - 0.3, radius: 0.7, to: VILLA, entry: 'do-ultimo', label: 'Sair do chalé', icon: '🚪' });
  },
};
