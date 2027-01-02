import type { SceneAmbient, SceneDef } from '../core/types';
import { voltaDoOfuro } from '../eventos/chales/ofuro/naBeira';
import { Partida } from '../eventos/chales/ofuro/partida';
import { CENA_DO_OFURO, CENA_DOS_CHALES } from '../eventos/ViagemDosBebitos';

/**
 * O OFURÔ LOTADO (`docs/CHALES.md`): o minigame de juntar hóspedes iguais numa tina só, de frente, no fim da tarde. Aqui não se
 * anda: a cena monta a varanda, joga quantas vezes a dupla quiser e devolve os dois ao lado do ofurô do resort.
 */
const AMBIENTE: SceneAmbient = { sky: 0xffdcb8, fog: 0xffdcc0, sunColor: 0xffe9c4, sunIntensity: 1.75, sunDir: [-5, 9, 11], ambientColor: 0xffeedd, ambientIntensity: 1.3 };

export const ofuroLotado: SceneDef = {
  id: CENA_DO_OFURO,
  name: 'Ofurô Lotado',
  subtitle: 'sempre cabe mais um',
  ambient: AMBIENTE,
  spawn: { x: 0, z: 0, facing: 0 },
  build(w) {
    const g = w.game; w.setBounds(-1, -1, 1, 1); const partida = new Partida(w, g); let comecou = false;
    // (no primeiro quadro, e não aqui: o motor põe a dupla no ponto de chegada DEPOIS do build)
    w.onUpdate(() => { if (comecou) return; comecou = true; void partida.jogar().then((r) => { voltaDoOfuro.pontos = r.pontos; voltaDoOfuro.maior = r.maior; g.goTo(CENA_DOS_CHALES, 'do-ofuro'); }); });
  },
};
