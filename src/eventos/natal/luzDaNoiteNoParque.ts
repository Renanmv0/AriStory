import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { luzNoChao, tintaDeLuz } from '../../core/materials';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { EnfeitesDaBeira } from '../../world/natal/enfeitesDaBeira';

/**
 * A LUZ QUENTE NA NEVE, na noite da foto da turma (NATAL.md §5.8): de noite o parque nevado ficava claro e azulado
 * por igual, e os postes, as lanternas da beira e a árvore grande não clareavam nada em volta. Agora cada um pinta
 * a neve embaixo dele — o poste numa poça larga e amarela, a lanterna numa pequena e tremulando, a árvore numa
 * roda dourada em volta do pé.
 *
 * Luz PINTADA (`luzNoChao`), sem luz de verdade: três lotes (um `InstancedMesh` por jeito), e a força acompanha a
 * noite (`forca(0..1)`): de dia nada aparece, e na virada do crepúsculo ela vem junto com o céu.
 * As peças são achadas no primeiro uso, e não no `build`: os postes são da cena, e as lanternas, do Natal.
 */
export interface LuzDaNoiteNoParque {
  /** 0 (dia: tudo escondido) a 1 (a noite inteira) */
  forca(noite: number): void;
  /** quantas poças de cada jeito (para o teste) */
  readonly quantas: { postes: number; lanternas: number; arvore: number };
}

interface Lote {
  malha: THREE.InstancedMesh;
  material: THREE.MeshBasicMaterial;
  base: number;
}

const DEITADA = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);

export function montarLuzDaNoiteNoParque(
  w: WorldBuilder,
  arvore: { x: number; z: number } | null,
  /** outras lâmpadas da cena (o lampião da porta, a janela acesa): (x, z, raio) */
  outras: ReadonlyArray<readonly [number, number, number]> = [],
  /** a altura do chão embaixo dos postes (a calçada da estrada é um degrau acima do asfalto) */
  chao = 0,
): LuzDaNoiteNoParque {
  const quantas = { postes: 0, lanternas: 0, arvore: 0 };
  let lotes: Lote[] | null = null;
  let lanternas: Lote | null = null;
  let tintaDasLanternasRef: Lote | null = null;
  let fases: number[] = [];
  let noite = 0;
  let tempo = 0;

  /** um lote de poças deitadas: cada uma é (x, z, raio); o material é do lote, para a força andar com a noite */
  const lote = (pocas: ReadonlyArray<readonly [number, number, number]>, molde: THREE.MeshBasicMaterial, y: number, nome: string): Lote | null => {
    if (!pocas.length) return null;
    const material = molde.clone();
    const forca = molde.opacity;
    const malha = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), material, pocas.length);
    const m = new THREE.Matrix4();
    pocas.forEach(([x, z, r], i) => {
      malha.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), DEITADA, new THREE.Vector3(r * 2, r * 2, 1)));
      malha.setColorAt(i, new THREE.Color(1, 1, 1));
    });
    malha.instanceMatrix.needsUpdate = true;
    malha.computeBoundingSphere();
    // a tinta antes da soma: a neve primeiro amarela, e o brilho vem por cima
    malha.renderOrder = molde.blending === THREE.CustomBlending ? 2 : 3;
    malha.userData.semSombra = true;
    malha.castShadow = false;
    malha.receiveShadow = false;
    malha.name = nome;
    malha.visible = false;
    w.add(malha);
    return { malha, material, base: forca };
  };

  const montar = (): Lote[] => {
    // os postes: a lanterna de cada um, onde a cena a montou
    const postes: Array<readonly [number, number, number]> = [...outras];
    w.root.updateMatrixWorld(true);
    const p = new THREE.Vector3();
    w.root.traverse((o) => {
      if (o.name === 'lanterna-do-poste') { o.getWorldPosition(p); postes.push([p.x, p.z, 2.6]); }
    });
    // as lanternas da beira (o Natal põe; sem elas, nada)
    const beira = w.root.userData.enfeitesDaBeira as EnfeitesDaBeira | undefined;
    const daBeira = (beira?.lugares ?? []).filter((e) => e.tipo === 'lanterna');
    fases = daBeira.map((e) => (e.x * 12.9898 + e.z * 78.233) % 6.283);
    quantas.postes = postes.length - outras.length;
    quantas.lanternas = daBeira.length;
    quantas.arvore = arvore ? 2 : 0;
    const todos: Lote[] = [];
    const lanternasNaBeira = daBeira.map((e) => [e.x, e.z, 0.95] as const);
    const daArvore = arvore ? [[arvore.x, arvore.z, 5.2], [arvore.x, arvore.z, 3.3]] as const : [];
    // cada jeito de luz em dois lotes: a TINTA (a neve amarelada) e a SOMA, fraca (o brilho no caminho escuro)
    lanternas = lote(lanternasNaBeira, luzNoChao(P.luzDaVela, 0.22), 0.033, 'luz-das-lanternas-na-neve');
    const tintaDasLanternas = lote(lanternasNaBeira, tintaDeLuz(P.luzDaVela, 0.55), 0.031, 'tinta-das-lanternas-na-neve');
    tintaDasLanternasRef = tintaDasLanternas;
    for (const l of [
      lote(postes, tintaDeLuz(P.fogoDourado, 0.5), chao + 0.029, 'tinta-dos-postes-na-neve'),
      lote(postes, luzNoChao(P.luzDoPoste, 0.16), chao + 0.03, 'luz-dos-postes-na-neve'),
      tintaDasLanternas, lanternas,
      // a árvore: uma roda larga e fraca, e o dourado mais forte junto do pé
      lote(daArvore, tintaDeLuz(P.fogoDourado, 0.42), 0.035, 'tinta-da-arvore-na-neve'),
      lote(daArvore, luzNoChao(P.fogoDourado, 0.3), 0.036, 'luz-da-arvore-na-neve'),
    ]) if (l) todos.push(l);
    return todos;
  };

  w.onUpdate((dt) => {
    if (!lotes || noite <= 0.01) return;
    tempo += dt;
    // a vela tremula: cada lanterna no seu tempo (a cor da cópia escala a luz, o material é somado)
    const l = lanternas;
    if (!l) return;
    const c = new THREE.Color();
    for (let i = 0; i < fases.length; i++) {
      const k = 0.88 + 0.12 * Math.sin(tempo * 7.3 + fases[i]) * Math.sin(tempo * 3.1 + fases[i] * 2);
      l.malha.setColorAt(i, c.setScalar(k));
    }
    if (l.malha.instanceColor) l.malha.instanceColor.needsUpdate = true;
    // a tinta tremula junto (o mesmo número na cor da cópia, perto de 1: mais forte, mais amarela)
    const tl = tintaDasLanternasRef;
    if (tl) {
      for (let i = 0; i < fases.length; i++) {
        const k = 0.88 + 0.12 * Math.sin(tempo * 7.3 + fases[i]) * Math.sin(tempo * 3.1 + fases[i] * 2);
        tl.malha.setColorAt(i, c.setScalar(0.94 + 0.06 * k));
      }
      if (tl.malha.instanceColor) tl.malha.instanceColor.needsUpdate = true;
    }
  });

  return {
    quantas,
    forca(n: number): void {
      noite = n;
      if (n > 0.01 && !lotes) lotes = montar();
      if (!lotes) return;
      for (const lt of lotes) {
        lt.malha.visible = n > 0.01;
        lt.material.opacity = lt.base * n;
      }
    },
  };
}
