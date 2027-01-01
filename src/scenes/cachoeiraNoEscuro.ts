import type { SceneAmbient, SceneDef } from '../core/types';
import { PALETTE as P } from '../palette';
import { CENA_DO_AVESSO, CENA_DO_ESCURO } from '../eventos/avesso/fase';
import { Descida } from '../eventos/avesso/noEscuro/descida';
import { voltaDoEscuro } from '../eventos/avesso/noEscuro/naBeira';

/** A CACHOEIRA NO ESCURO (`docs/O-AVESSO.md`, §11): os dois descem a água que sobe, atrás das pegadas de luz. A luz de cada andar é do palco. */
const AMBIENTE: SceneAmbient = { sky: P.avessoCeu, fog: P.avessoNevoa, sunColor: P.avessoRioEspuma, sunIntensity: 0.6, sunDir: [-6, 13, 9], ambientColor: P.avessoEstrela, ambientIntensity: 1 };

export const cachoeiraNoEscuro: SceneDef = {
  id: CENA_DO_ESCURO, name: 'Cachoeira no Escuro', subtitle: 'atrás das pegadas', ambient: AMBIENTE, spawn: { x: 0, z: 0, facing: 0 },
  build(w) {
    const g = w.game; w.setBounds(-1, -1, 1, 1); const descida = new Descida(w, g); let comecou = false;
    w.onUpdate(() => { if (comecou) return; comecou = true; void descida.jogar().then((r) => { voltaDoEscuro.metros = r.metros; g.goTo(CENA_DO_AVESSO, 'do-escuro'); }); });
  },
};
