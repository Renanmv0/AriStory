import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { haloDeLampada, pocaDeLuz } from '../../world/furniture';
import type { WorldBuilder } from '../../world/WorldBuilder';

/*
 * A LUZ QUENTE DA SALA NAS NOITES DE NATAL (a meia-noite, `meiaNoite.ts`, e a última noite, `fimDoNatal.ts`).
 *
 * A noite da casa (`halloween/casaDeNoite.ts`) é a penumbra azul de sempre, igual para o Halloween e para o Natal: a
 * sala inteira na mesma meia-luz, e a árvore acesa, as velas da mesa e o pisca não clareavam nada em volta — "um dia
 * pintado de azul". Aqui entra a luz de casa à noite, com a árvore no centro: o chão em volta da árvore, o tampo da
 * mesa embaixo das velas e um pouco do chão embaixo dela, e o abajur alcançando mais longe.
 *
 * Tudo LUZ PINTADA (a `pocaDeLuz` do kit, somada ao que está embaixo, sem sombra): nenhuma luz de verdade, nenhum
 * shader recompilado. São cinco desenhos por quadro, e só nessas duas noites. Fora delas, nada aparece.
 */

export interface LuzDeNatalDeNoite {
  /** acende (a noite chegou) ou apaga (amanheceu) */
  ligar(acesa: boolean): void;
}

export interface OndeALuzBate {
  arvore: { x: number; z: number };
  /** o meio das três velas, em cima do tampo da mesa */
  velas: { x: number; y: number; z: number };
  /** a poça do abajur de pé da sala: a poça grande da noite mora DENTRO dela, e apaga junto quando o abajur apaga */
  pocaDoAbajur?: THREE.Object3D;
}

export function montarLuzDeNatalDeNoite(w: WorldBuilder, onde: OndeALuzBate): LuzDeNatalDeNoite {
  const pecas: THREE.Object3D[] = [];
  const por = (o: THREE.Object3D): THREE.Object3D => { o.visible = false; pecas.push(o); return o; };

  // a árvore: um círculo largo e dourado no chão, mais forte no pé dela
  por(w.add(w.place(pocaDeLuz(2.0, P.fogoDourado, 0.42), onde.arvore.x, 0.007, onde.arvore.z)));
  const arvorePerto = por(w.add(w.place(pocaDeLuz(1.1, P.fogoDourado, 0.36), onde.arvore.x, 0.008, onde.arvore.z)));

  // o brilho em volta da árvore acesa (um halo largo e fraco, de frente para a câmera): o pisca clareando o ar
  const halo = haloDeLampada(2.6, P.fogoDourado, 0.16);
  halo.position.set(onde.arvore.x, 1.05, onde.arvore.z);
  por(w.add(halo));

  // as velas: a luz no tampo (2 cm acima dele: a poça testa profundidade) e a mancha fraca no chão embaixo da mesa
  const noTampo = por(w.add(w.place(pocaDeLuz(0.62, P.luzDaVela, 0.55), onde.velas.x, onde.velas.y + 0.02, onde.velas.z)));
  const noChao = por(w.add(w.place(pocaDeLuz(1.4, P.luzDaVela, 0.26), onde.velas.x, 0.007, onde.velas.z)));

  // o abajur: de noite ele alcança mais longe (a poça de sempre continua, por cima)
  if (onde.pocaDoAbajur) {
    const grande = pocaDeLuz(1.0, P.luzDeAbajur, 0.32);
    // a poça do abajur já está deitada: a filha nasce no plano dela, e 1,75 vezes maior
    grande.rotation.set(0, 0, 0);
    grande.scale.setScalar(1.75);
    grande.position.z = -0.001;
    onde.pocaDoAbajur.add(grande);
    por(grande);
  }

  // a vela tremula e o pisca respira: a força das poças anda um pouquinho (o material é de cada poça, e não o cacheado)
  const tremem: Array<{ malha: THREE.Mesh; base: number; ritmo: number; quanto: number }> = [];
  for (const [o, ritmo, quanto] of [[noTampo, 9.0, 0.12], [noChao, 7.0, 0.1], [arvorePerto, 1.3, 0.12]] as const) {
    const malha = o as THREE.Mesh;
    malha.material = (malha.material as THREE.MeshBasicMaterial).clone();
    tremem.push({ malha, base: (malha.material as THREE.MeshBasicMaterial).opacity, ritmo, quanto });
  }
  let acesa = false;
  w.onUpdate((_dt, t) => {
    if (!acesa) return;
    for (const { malha, base, ritmo, quanto } of tremem) {
      const k = 1 + quanto * (0.6 * Math.sin(t * ritmo) + 0.4 * Math.sin(t * ritmo * 1.7 + 1.3));
      (malha.material as THREE.MeshBasicMaterial).opacity = base * k;
    }
  });

  return {
    ligar(sim: boolean): void {
      acesa = sim;
      for (const p of pecas) p.visible = sim;
    },
  };
}

/** Acende (ou apaga) a luz quente da sala nas noites de Natal, se a sala a montou (`naSala.ts`). */
export function luzDeNatalNaSala(w: WorldBuilder, acesa: boolean): void {
  (w.root.userData.luzDeNatalDeNoite as LuzDeNatalDeNoite | undefined)?.ligar(acesa);
}
