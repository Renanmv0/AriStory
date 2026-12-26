import type { SceneAmbient, SceneDef } from '../core/types';
import { voltaDaSubida } from '../eventos/chales/cachoeira/noPe';
import { Subida } from '../eventos/chales/cachoeira/subida';
import { CENA_DA_CACHOEIRA, CENA_DOS_CHALES } from '../eventos/ViagemDosBebitos';

/**
 * A CACHOEIRA ACIMA (`docs/CHALES.md`): o minigame de subir pulando de tronco em tronco, no trecho do rio abaixo da barragem.
 * Aqui não se anda: a cena monta a subida, joga quantas vezes a dupla quiser e devolve os dois à beira do rio.
 */
const AMBIENTE: SceneAmbient = { sky: 0xc9ecf4, fog: 0xc9ecf0, sunColor: 0xfff1cf, sunIntensity: 1.95, ambientColor: 0xe2f4ee, ambientIntensity: 1.18 };

export const cachoeiraAcima: SceneDef = {
  id: CENA_DA_CACHOEIRA,
  name: 'Cachoeira Acima',
  subtitle: 'um pulo de cada vez',
  ambient: AMBIENTE,
  spawn: { x: 0, z: 0, facing: Math.PI },
  build(w) {
    const g = w.game; w.setBounds(-1, -1, 1, 1); const subida = new Subida(w, g); let comecou = false;
    // (no primeiro quadro, e não aqui: o motor põe a dupla no ponto de chegada DEPOIS do build)
    w.onUpdate(() => {
      if (comecou) return; comecou = true;
      void subida.jogar(!g.stat('cachoeira.subidas')).then((metros) => { voltaDaSubida.metros = metros; g.goTo(CENA_DOS_CHALES, 'da-cachoeira'); });
    });
  },
};
