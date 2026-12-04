import type { GameAPI } from '../../core/types';
import type { LembreteDoDiario } from '../../ui/Ui';
import {
  ARVORE_ACESA, CEIA_SERVIDA, CHEGADA_DO_CAPY, CONVITE, NATAL_NO_JOGO, PRESENTE_CAPY, PRESENTE_COOKIE, PRESENTE_ESTELLA,
  PRESENTE_GINA, PRESENTE_JEAN_LUC, PRESENTE_JOSEFINA, PRESENTE_MANO, PRESENTE_NOEL, PRESENTE_PELUSA, PRESENTE_WALTER,
  PRIMEIRA_NEVE, SOBREMESA, TESTE_DE_NATAL, TOALHA, VESTIRAM, casaMontada,
} from '../Natal';

/** o Tatá já entregou os pacotinhos do Papita (`eventos/natal/encomenda.ts`) */
const ENTREGUE = 'natal:2026:recebeu-do-tata';

/**
 * O PRÓXIMO PASSO DO NATAL, no topo do diário (J / 📖): o caminho até a ceia é uma fila de passos, e a fala que
 * aponta o próximo lugar só é dita uma vez — quem fechou rápido, recarregou ou voltou dias depois acha aqui para
 * onde ir (pedido do Renan, 2026-12-04: "está claro o caminho da missão de Natal até chegar na ceia?"). Cada linha
 * diz o QUE fazer e ONDE, e o caminho quando é preciso trocar de lugar de ônibus. Some quando a dupla chega à ceia.
 */
export function proximoPassoDoNatal(g: Pick<GameAPI, 'flag'>): LembreteDoDiario | null {
  if (!NATAL_NO_JOGO && !TESTE_DE_NATAL) return null;
  if (g.flag(CHEGADA_DO_CAPY) || g.flag(CEIA_SERVIDA)) return null;
  const texto = textoDoPasso(g);
  return { icone: '🎄', titulo: 'Natal: próximo passo', texto };
}

/**
 * Do CONVITE em diante a fila é reta: vale o passo seguinte ao flag MAIS ADIANTADO marcado (o atalho `?natal&ate=`
 * marca a fila sem os passos de dentro de casa, como a entrega do Tatá — o mais adiantado é que manda).
 */
const DEPOIS_DO_CONVITE: readonly (readonly [string, string])[] = [
  [PRESENTE_PELUSA, 'Ir para a ceia: a mesa de piquenique do Villa Lobos.'],
  [PRESENTE_GINA, 'Fazer o floco de feltro do Pelusa, na janela da sala de casa.'],
  [PRESENTE_JEAN_LUC, 'Entregar o álbum da Gina, na guarita do clube.'],
  [PRESENTE_WALTER, 'Levar o embrulho para o Jean-Luc, no lago do Villa Lobos (o ônibus sai do ponto do clube).'],
  [PRESENTE_CAPY, 'Preparar a bandeja do Walter na mesa do deque, do lado de fora do restaurante do clube.'],
  [PRESENTE_NOEL, 'Preparar a boia do Capy, na cadeira de salva-vidas da piscina do clube.'],
  [PRESENTE_JOSEFINA, 'Levar a hortelã da Josefina para o Noel, na barraca de sucos do clube.'],
  [PRESENTE_ESTELLA, 'Pintar as plaquinhas da Josefina na estufa do clube (o ônibus sai do ponto do Villa Lobos).'],
  [PRESENTE_MANO, 'Levar um presente para a Estella, na boutique do Villa Lobos.'],
  [PRESENTE_COOKIE, 'Ajustar a colher do Mano na mesinha do lado da sorveteria.'],
  [SOBREMESA, 'Ver o que deixaram no guichê da bilheteria do Cookie, no Villa Lobos.'],
  [TOALHA, 'Ver a surpresa que o Mano guardou no gelo, na sorveteria do Villa Lobos.'],
  [CONVITE, 'Buscar a toalha da ceia na boutique da Estella, no Villa Lobos.'],
];

function textoDoPasso(g: Pick<GameAPI, 'flag'>): string {
  for (const [flag, texto] of DEPOIS_DO_CONVITE) if (g.flag(flag)) return texto;
  // dentro de casa a ordem é mais solta: a árvore pode ser acesa antes ou depois dos pacotinhos do Papita
  if (!casaMontada(g)) return 'Abrir a caixa de enfeites da sala e montar o Natal juntos.';
  if (!g.flag(VESTIRAM)) {
    return g.flag(ENTREGUE) ? 'Abrir os pacotinhos do Papita no armário do quarto.' : 'Receber o Papita Delivery na porta da sala.';
  }
  if (!g.flag(ARVORE_ACESA)) return 'Acender a árvore da sala.';
  return g.flag(PRIMEIRA_NEVE) ? 'Seguir as pegadas na neve até o correio do portão do jardim.'
    : 'Abrir a cortina da sala com o Pelusa.';
}
