import type { GameAPI } from '../../core/types';
import type { LembreteDoDiario } from '../../ui/Ui';
import {
  ARVORE_ACESA, CEIA_SERVIDA, CHEGADA_DO_CAPY, CONVITE, DIA_DE_NATAL, NATAL_NO_JOGO, PRESENTE_CAPY, PRESENTE_COOKIE, PRESENTE_ESTELLA,
  PRESENTE_GINA, PRESENTE_JEAN_LUC, PRESENTE_JOSEFINA, PRESENTE_MANO, PRESENTE_NOEL, PRESENTE_PELUSA, PRESENTE_WALTER,
  PRIMEIRA_NEVE, SOBREMESA, TESTE_DE_NATAL, TOALHA, VESTIRAM, casaMontada,
} from '../Natal';

/** o Tatá já entregou os pacotinhos do Papita (`eventos/natal/encomenda.ts`) */
const ENTREGUE = 'natal:2026:recebeu-do-tata';
// os passos depois da ceia, por texto (importar as cenas puxaria a ceia e a sala para o `main.ts`)
const PRESENTES_DA_ESCOLA = 'natal:2026:presentes-da-escola'; // eventos/natal/noiteDosPresentes.ts
const NOITE_EM_CASA = 'natal:2026:noite-em-casa';             // eventos/natal/meiaNoite.ts
const MEIA_NOITE = 'natal:2026:meia-noite';                   // eventos/natal/meiaNoite.ts
const ARVORE_DO_PARQUE = 'natal-2026-arvore-do-parque';       // a memória de eventos/natal/noParque.ts
const GUERRA_GANHA = 'natal-2026-guerra-no-campinho';         // a memória da 1ª vitória, eventos/natal/guerraDeNeve.ts

/**
 * O PRÓXIMO PASSO DO NATAL, no topo do diário (J / 📖): o caminho até a ceia é uma fila de passos, e a fala que
 * aponta o próximo lugar só é dita uma vez — quem fechou rápido, recarregou ou voltou dias depois acha aqui para
 * onde ir (pedido do Renan, 2026-12-04: "está claro o caminho da missão de Natal até chegar na ceia?"). Cada linha
 * diz o QUE fazer e ONDE, e o caminho quando é preciso trocar de lugar de ônibus. Depois da ceia ele continua até
 * o dia 25 (o Renan: "depois da ceia, como vou para o dia 25 em si?"): a árvore grande do parque e a guerra de neve,
 * e some com a primeira vitória.
 */
export function proximoPassoDoNatal(g: Pick<GameAPI, 'flag'>): LembreteDoDiario | null {
  if (!NATAL_NO_JOGO && !TESTE_DE_NATAL) return null;
  const texto = depoisDaCeia(g) ?? textoDoPasso(g);
  if (!texto) return null;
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

/** da ceia ao dia 25: '' é o fim do caminho (sem lembrete); null, a dupla ainda não chegou à ceia */
function depoisDaCeia(g: Pick<GameAPI, 'flag'>): string | null {
  if (g.flag(DIA_DE_NATAL)) {
    if (!g.flag(ARVORE_DO_PARQUE)) return 'Dia de Natal! A turma está no Villa-Lobos, em volta da árvore grande do cruzamento.';
    return g.flag(GUERRA_GANHA) ? ''
      : 'Guerra de neve: a Gina convida no campinho de frisbee. Ganhar a primeira dá um prêmio para os dois.';
  }
  if (g.flag(MEIA_NOITE)) return '';
  if (g.flag(NOITE_EM_CASA)) return 'Esperar a meia-noite no sofá da sala de casa.';
  if (g.flag(PRESENTES_DA_ESCOLA)) return 'Ir para casa esperar a meia-noite: na saída da ceia, do lado da plaquinha do Villa-Lobos.';
  if (g.flag(CEIA_SERVIDA)) return 'Chamar o Papai Noel: no meio da mesa da ceia.';
  if (g.flag(CHEGADA_DO_CAPY)) return 'Servir o globo do Mano no meio da mesa da ceia.';
  return null;
}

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
