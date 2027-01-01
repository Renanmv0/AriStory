import type { SceneAmbient, SceneDef } from '../core/types';
import { PALETTE as P } from '../palette';
import { CENA_DO_AVESSO, CENA_DO_VAZIO } from '../eventos/avesso/fase';
import { voltaDoVazio } from '../eventos/avesso/ofuroVazio/naBeira';
import { PartidaVazia } from '../eventos/avesso/ofuroVazio/partida';

/** O OFURÔ VAZIO (`docs/O-AVESSO.md`, §11): a tina de ponta-cabeça, de frente, na noite roxa. A cena monta, joga e devolve os dois ao lado dela. */
const AMBIENTE: SceneAmbient = { sky: P.avessoCeu, fog: P.avessoNevoa, sunColor: P.avessoRioEspuma, sunIntensity: 1.9, sunDir: [-5, 8, 11], ambientColor: P.avessoEstrela, ambientIntensity: 1.5 };

export const ofuroVazio: SceneDef = {
  id: CENA_DO_VAZIO, name: 'Ofurô Vazio', subtitle: 'mas vem cheio', ambient: AMBIENTE, spawn: { x: 0, z: 0, facing: 0 },
  build(w) {
    const g = w.game; w.setBounds(-1, -1, 1, 1); const partida = new PartidaVazia(w, g); let comecou = false;
    w.onUpdate(() => { if (comecou) return; comecou = true; void partida.jogar().then((r) => { voltaDoVazio.tinas = r.tinas; voltaDoVazio.koisinhas = r.koisinhas; g.goTo(CENA_DO_AVESSO, 'do-vazio'); }); });
  },
};
