import * as THREE from 'three';
import { CharacterRig } from '../characters/CharacterRig';
import { ARI, RENAN } from '../characters/cast';
import { POSE_NEUTRA, type PoseLivre } from '../characters/poseLivre';
import { miniaturaDe } from './retrato';

/**
 * OS DOIS NO PAPEL DE PAREDE do computador do quarto (`ui/painelDoQuintal.ts`): a dupla de verdade, juntinha, cada um acenando com o
 * braço de fora e com o de dentro nas costas do outro. É o modelo do jogo fotografado uma vez (recortado, sem a beirada de adesivo).
 */
export function osDoisNoPapelDeParede(): HTMLCanvasElement {
  return miniaturaDe('papel-de-parede', () => {
    const g = new THREE.Group();
    for (const lado of [-1, 1] as const) {
      const rig = new CharacterRig(lado < 0 ? ARI : RENAN);
      const fora = { frente: 0.15, abre: 2.45, torce: 0 }, dentro = { frente: -0.25, abre: 0.62, torce: 0 };
      const pose: PoseLivre = {
        ...POSE_NEUTRA,
        tronco: { frente: 0, lado: -lado * 0.05, torce: 0 },
        // as cabeças se encostam: cada uma pende para o outro
        cabeca: { frente: -0.04, lado: -lado * 0.13, torce: 0 },
        bracoE: lado < 0 ? fora : dentro,
        bracoD: lado < 0 ? dentro : fora,
      };
      rig.setPoseLivre(pose);
      rig.update(0.016, 0);
      // a sombra redonda do chão fica fora da foto
      for (const o of rig.group.children) if ((o as THREE.Mesh).isMesh) o.visible = false;
      rig.group.position.x = lado * 0.4;
      rig.group.rotation.y = -lado * 0.12;
      g.add(rig.group);
    }
    return g;
  }, { lado: 720, giro: 0, acima: 0.1, beirada: 0 });
}
