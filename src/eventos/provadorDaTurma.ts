import * as THREE from 'three';
import type { WorldBuilder } from '../world/WorldBuilder';
import type { Bicho } from '../entities/bichos/Bicho';
import { modeloDoVisitante } from '../world/visitantesDaPortaria';
import { FICHAS } from '../minigames/portaria/personagens';
import { Gina } from '../entities/bichos/Gina';
import { Walter } from '../entities/bichos/Walter';
import { Pelusa } from '../entities/bichos/Pelusa';
import { FIGURINOS, lookAtual, trocarLook } from './figurinos';

/*
 * O PROVADOR DA TURMA (`?provador=x,z`, só para os testes): a turma inteira do
 * caderno de figurinos em fila, cada um de serviço e parado, a partir de (x, z),
 * para o `scripts/figurinos.mjs` vestir, fotografar de perto e conferir que
 * tirar a roupa deixa o bicho igualzinho. Fica em `window.provador`.
 */

/** a ficha da Portaria de cada etiqueta (quem tem classe por lá) */
const FICHA_DA_ETIQUETA: Record<string, string> = {
  noel: 'noel', estella: 'estella', mano: 'mano', cookie: 'cookie', 'jean-luc': 'jeanluc', capy: 'capy', josefina: 'josefina',
  gatito: 'gatito', 'tia-liz': 'tializ', luna: 'luna', sol: 'sol', estrella: 'estrella', flynn: 'flynn', rocco: 'rocco',
  valentina: 'valentina', pietro: 'pietro',
};

export function montarProvador(w: WorldBuilder, x0: number, z0: number): void {
  const bichos = new Map<string, Bicho>();
  const area = { minX: -0.05, maxX: 0.05, minZ: -0.05, maxZ: 0.05 };
  FIGURINOS.forEach((f, i) => {
    let bicho: Bicho;
    const ficha = FICHA_DA_ETIQUETA[f.etiqueta];
    if (ficha) bicho = modeloDoVisitante(ficha, FICHAS[ficha].retrato).group.userData.bicho as Bicho;
    else if (f.etiqueta === 'girafa') bicho = new Gina(area);
    else if (f.etiqueta === 'garcom-canino') bicho = new Walter(area);
    else bicho = new Pelusa(area);
    bicho.entrarEmServico();
    bicho.group.position.set(x0 + i * 1.3, 0, z0);
    bicho.group.rotation.y = 0;
    w.add(bicho.group);
    w.onUpdate((dt) => bicho.update(dt));
    bichos.set(f.etiqueta, bicho);
  });
  (window as unknown as { provador: unknown }).provador = {
    bichos,
    etiquetas: FIGURINOS.map((f) => f.etiqueta),
    looks: Object.fromEntries(FIGURINOS.map((f) => [f.etiqueta, ['de-sempre', ...f.looks.map((l) => l.id)]])),
    vestir: (etiqueta: string, look: string) => trocarLook(bichos.get(etiqueta)!, look),
    atual: (etiqueta: string) => lookAtual(bichos.get(etiqueta)!),
    /** a impressão digital do bicho: cada objeto, o nome, se aparece, a matriz e o material */
    digital: (etiqueta: string) => {
      const b = bichos.get(etiqueta)!;
      const linhas: string[] = [];
      const r = (n: number) => n.toFixed(4);
      b.group.traverse((o) => {
        const m = o as THREE.Mesh;
        linhas.push([o.name, o.type, o.visible, o.children.length, ...o.position.toArray().map(r), ...o.quaternion.toArray().map(r), ...o.scale.toArray().map(r),
          m.isMesh ? `${(m.material as THREE.Material).uuid}:${m.geometry.getAttribute('position').count}` : '', o.onBeforeRender.toString().length].join('|'));
      });
      return linhas.join('\n');
    },
  };
}
