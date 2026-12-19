import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir, juntarPorCor } from '../../world/fundir';
import { PROVADOR_DE_NATAL, ProvadorDeNatal } from '../../world/natal/provadorDeNatal';
import { ehDeConjunto } from '../../world/itens';

/*
 * O PROVADOR DE NATAL no Villa-Lobos (pedido do Renan, 2026-12-17: "um provador em algum lugar mais prático no
 * Villa-Lobos durante o evento de Natal para podermos trocar de fantasias mais facilmente no meio do parque,
 * coloque em um lugar de fácil acesso porém sem tampar nada"). Desde a primeira neve, junto com a árvore grande.
 *
 * O LUGAR: na neve entre a cerca do lado da ponta do portão e o muro do fundo do parque, logo à esquerda de quem
 * chega pelo portão (o largo de entrada fica a ~7 m). De frente para o largo (`+X`). A câmera de sempre vem de
 * `+X/+Z`, e o ponto cego dele (~1,5 × a altura, para `−X/−Z`) cai na cerca e no muro — nada que se procura.
 *
 * Tocar nele abre o guarda-roupa já na aba 👗 Conjuntos, no modo do conjunto inteiro.
 */
export const LUGAR_DO_PROVADOR = { x: -7.5, z: 30.4, giro: Math.PI / 2 } as const;

export function montarProvadorNoParque(w: WorldBuilder): void {
  const L = LUGAR_DO_PROVADOR;
  const provador = new ProvadorDeNatal();
  // as dezenas de miudezas de cor lisa (guarnições, presentes, latão, neve) numa malha de cor por vértice
  juntarPorCor(provador.group);
  w.add(fundir(w.place(provador.group, L.x, 0, L.z, L.giro)));
  w.onUpdate((dt) => provador.update(dt));
  // o colisor: o tablado inteiro (com o pinheirinho e os presentes dos lados); o giro do colisor tem o sinal trocado
  const P = PROVADOR_DE_NATAL;
  const meio = P.meioDoColisor;
  w.blockBox(L.x + Math.sin(L.giro) * meio, L.z + Math.cos(L.giro) * meio, P.meiaLargura, P.meiaFundura, -L.giro);
  w.interact({
    id: 'natal:provador',
    x: L.x + Math.sin(L.giro) * P.frente,
    z: L.z + Math.cos(L.giro) * P.frente,
    radius: 1.6,
    label: 'Trocar de fantasia',
    icon: '🎭',
    highlight: provador.group,
    onInteract: (g) => {
      // sem conjunto nenhum ainda, o guarda-roupa abre no "Tudo" de sempre, e o aviso diz onde eles se ganham
      const tem = [...g.wardrobeItems(), ...g.wearables()].some((i) => i && ehDeConjunto(i.id));
      if (!tem) g.toast('Nenhuma fantasia no guarda-roupa ainda: elas se ganham nos eventos, nos shows e nos prêmios', '🎭');
      g.abrirGuardaRoupa({ conjuntos: true });
    },
  });
}
