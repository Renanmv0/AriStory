import * as THREE from 'three';
import type { GameAPI, SceneAmbient } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { NOITE, luzDoMomento, type MomentoDoCeu } from '../../world/noite';
import { DIA_DE_NATAL, natalAtivo } from '../Natal';
import { diaDeNatalCompleto } from './proximoPasso';
import { CEU_DE_INVERNO } from './neveNoParque';
import { montarLuzDaNoiteNoParque } from './luzDaNoiteNoParque';

/*
 * AS DUAS NOITES DE NATAL, DO LADO DE FORA (`docs/NATAL.md` §5.16). A sala fica de noite na véspera (de volta da ceia
 * até a meia-noite) e na última noite; o parque, só na última. Sem isto, quem saía pela porta da sala às onze e
 * pouco da noite achava o jardim ao meio-dia — e, na última noite, o caminho do parque para casa passava por um
 * quintal de dia no meio de duas noites. Aqui mora a pergunta ("é noite lá fora?") e o céu de cada lugar aberto.
 */

/** a noite do parque no Natal: a da clareira, com a luz da lua vindo do lado da câmera (de trás, tudo ficaria na sombra) */
export const NOITE_NO_PARQUE: MomentoDoCeu = {
  ...NOITE, alto: P.ceiaNoiteAlto, baixo: P.ceiaNoiteBaixo, ambiente: P.luzDaNoiteDaCeia, forcaAmbiente: 0.95,
  sol: P.luar, forcaSol: 0.75, dirSol: [14, 20, 9],
};
export const NOITE_COMO_BASE: Partial<SceneAmbient> = { ...CEU_DE_INVERNO, ...luzDoMomento(NOITE_NO_PARQUE) };

/** a dupla voltou da ceia e espera a meia-noite (`eventos/natal/meiaNoite.ts`; por texto: aquele módulo puxa a sala) */
const NOITE_EM_CASA = 'natal:2026:noite-em-casa';

/** a noite da véspera: da volta da ceia até amanhecer o dia 25 */
export function noiteDaVespera(g: Pick<GameAPI, 'flag'>): boolean {
  return natalAtivo(g) && g.flag(NOITE_EM_CASA) && !g.flag(DIA_DE_NATAL);
}

/** é noite de Natal lá fora: a véspera, ou a última noite (feitas as coisas do dia 25) */
export function noiteDeNatalLaFora(g: Pick<GameAPI, 'flag'>): boolean {
  return noiteDaVespera(g) || (natalAtivo(g) && g.flag(DIA_DE_NATAL) && diaDeNatalCompleto(g));
}

/** a música das noites de Natal nos lugares da casa (a canção de sininhos da sala) */
export function musicaDaNoiteDeNatal(g: Pick<GameAPI, 'flag'>): string | undefined {
  return noiteDeNatalLaFora(g) ? 'noite-de-natal' : undefined;
}

export interface LugarDeNoite {
  /** a árvore grande do lugar, se tiver: a roda dourada em volta do pé */
  arvore?: { x: number; z: number };
  /** as lâmpadas que não são poste (o lampião da porta, a janela acesa): (x, z, raio) da poça no chão */
  lampadas?: ReadonlyArray<readonly [number, number, number]>;
  /** a altura do chão embaixo dos postes (0 é o de sempre) */
  chao?: number;
}

/**
 * ANOITECE um lugar aberto, se for noite de Natal: o céu de base da cena, a luz de verdade dos postes, as poças
 * quentes na neve e as janelas das casas acesas. Chame no fim do `build`, depois da neve (ela põe o céu de dia).
 */
export function anoitecerLaFora(w: WorldBuilder, lugar: LugarDeNoite = {}): boolean {
  const g = w.game;
  if (!noiteDeNatalLaFora(g)) return false;
  g.ceuDaCena(NOITE_COMO_BASE);
  w.root.userData.noiteLaFora = true;
  const pocas = montarLuzDaNoiteNoParque(w, lugar.arvore ?? null, lugar.lampadas, lugar.chao);
  let primeiro = true;
  let postes: { noite: number } | undefined;
  w.onUpdate(() => {
    if (primeiro) {
      primeiro = false;
      pocas.forca(1);
      const grupo = w.root.getObjectByName('luzes-dos-postes');
      postes = grupo?.userData.luzes as { noite: number } | undefined;
      grupo?.traverse((o) => {
        if ((o as THREE.PointLight).isPointLight) (o as THREE.PointLight).distance = 15;
      });
      acenderJanelas(w.root);
    }
    // a cada quadro: a clareira do parque também manda nesta força
    if (postes) postes.noite = 1;
  });
  return true;
}

/** as janelas das casinhas (`fachadaDaCasa`) com a luz de dentro acesa: troca só o vidro, achado pelo material */
function acenderJanelas(raiz: THREE.Object3D): void {
  const apagado = toon(P.glass, { glow: 0.18 });
  const aceso = toon(P.cupula, { glow: 0.75 });
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.material === apagado) m.material = aceso;
  });
}
