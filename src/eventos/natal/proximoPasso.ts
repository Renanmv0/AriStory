import type { GameAPI } from '../../core/types';
import type { LembreteDoDiario } from '../../ui/Ui';
import { ARVORE_ACESA, CEIA_SERVIDA, FOTO_DOS_DOIS, FOTO_NA_ARVORE, CHEGADA_DO_CAPY, CONVERSAS_DO_DIA, CONVITE, DIA_DE_NATAL, falouNoDia, PRESENTE_CAPY, PRESENTE_COOKIE, PRESENTE_ESTELLA, PRESENTE_GINA, PRESENTE_JEAN_LUC, PRESENTE_JOSEFINA, PRESENTE_MANO, PRESENTE_NOEL, PRESENTE_PELUSA, PRESENTE_WALTER, PRIMEIRA_NEVE, SACO_DA_ESCOLA, SOBREMESA, TOALHA, VESTIRAM, casaMontada, pedidoFeito, natalAtivo, A_NOSSA_VEZ, decidiramDarPresentes } from '../Natal';
import { LISTA_DE_PRESENTES } from './listaDePresentes';

/** o Tatá já entregou os pacotinhos do Papita (`eventos/natal/encomenda.ts`) */
const ENTREGUE = 'natal:2026:recebeu-do-tata';
// os passos depois da ceia, por texto (importar as cenas puxaria a ceia e a sala para o `main.ts`)
const PRESENTES_DA_ESCOLA = 'natal:2026:presentes-da-escola'; // eventos/natal/noiteDosPresentes.ts
const NOITE_EM_CASA = 'natal:2026:noite-em-casa';             // eventos/natal/meiaNoite.ts
const MEIA_NOITE = 'natal:2026:meia-noite';                   // eventos/natal/meiaNoite.ts
const ARVORE_DO_PARQUE = 'natal-2026-arvore-do-parque';       // a memória de eventos/natal/noParque.ts
const GUERRA_GANHA = 'natal-2026-guerra-no-campinho';         // a memória da 1ª vitória, eventos/natal/guerraDeNeve.ts
const BOLINHA_NO_PAR = 'natal-2026-guerra-de-neve';           // a memória da troca de bolinhas, eventos/natal/bolinhasDeNeve.ts
const PEDRA_VIVA = 'natal:dia:curling:pedra-viva';            // a memória da cena na cabana, eventos/natal/jogoDeCurling.ts
const SHOW_NO_LAGO = 'natal-2026-show-no-gelo';               // a memória do show do Jean-Luc, eventos/natal/showNoGelo.ts
// os presentes com decoração escondidos no parque (eventos/natal/presentinhosDoParque.ts: `flagDoPresentinho` e
// `flagDoPresenteDourado`, os seis de papel e os dois dourados), pelas flags (o módulo deles puxaria o three)
const PRESENTES_DO_PARQUE = [1, 2, 3, 4, 5, 6].map((n) => `natal:2026:presentinho:${n}`)
  .concat([1, 2].map((n) => `natal:2026:presente-dourado:${n}`));

/**
 * O PRÓXIMO PASSO DO NATAL, no topo do diário (J / 📖): o caminho até a ceia é uma fila de passos, e a fala que
 * aponta o próximo lugar só é dita uma vez — quem fechou rápido, recarregou ou voltou dias depois acha aqui para
 * onde ir (pedido do Renan, 2026-12-04: "está claro o caminho da missão de Natal até chegar na ceia?"). Cada linha
 * diz o QUE fazer e ONDE, e o caminho quando é preciso trocar de lugar de ônibus. Depois da ceia ele continua até
 * o dia 25 (o Renan: "depois da ceia, como vou para o dia 25 em si?"), e no dia 25 vira uma listinha (`listaDoDia`).
 */
export function proximoPassoDoNatal(g: Pick<GameAPI, 'flag'>): LembreteDoDiario | null {
  if (!natalAtivo(g)) return null;
  if (g.flag(DIA_DE_NATAL)) return listaDoDia(g);
  const texto = depoisDaCeia(g) ?? textoDoPasso(g);
  if (!texto) return null;
  // da decisão na bilheteria até o último presente, o passo é a LISTA DE PRESENTES (docs/NATAL.md §1.8): a conta no
  // título, o próximo presente no texto, e a lista inteira com o ✓ só no diário (dez linhas no cartãozinho do canto
  // chegavam aos botões no celular)
  if (decidiramDarPresentes(g) && !g.flag(PRESENTE_PELUSA) && depoisDaCeia(g) === null) {
    const dados = LISTA_DE_PRESENTES.filter((p) => g.flag(p.flag)).length;
    return {
      icone: '📜', titulo: `Lista de presentes: ${dados} de ${LISTA_DE_PRESENTES.length}`, texto,
      itens: LISTA_DE_PRESENTES.map((p) => ({ texto: p.nome, feito: g.flag(p.flag) })), itensSoNoDiario: true,
    };
  }
  return { icone: '🎄', titulo: 'Natal: próximo passo', texto };
}

/**
 * O DIA 25 é uma LISTINHA, e não uma fila (pedido do Renan, 2026-12-05): seis coisas para fazer no parque, cada
 * uma com o ✓ quando feita, em qualquer ordem. O título conta ("Dia de Natal: 2 de 6"), o texto aponta a primeira
 * que falta, e a lista some quando as seis estão feitas. As duas últimas entraram em 2026-12-16 (pedido do Renan:
 * o curling e o show do Jean-Luc na lista, "mas deixe com os nomes: visite a cabana da Josefina e a apresentação no
 * lago" — os nomes dele, literais, sem contar o que tem lá): a cabana conta com a cena da pedra viva vista (não
 * precisa ganhar a partida), e a apresentação com o show assistido.
 */
const QUEM_CONVERSA: Record<(typeof CONVERSAS_DO_DIA)[number], string> = {
  noel: 'o Noel', corrida: 'a corrida em volta da árvore', irmas: 'as irmãs', gatito: 'o Gatito', fotos: 'a sessão de fotos',
  'tia-liz': 'a Tia Liz', josefina: 'a Josefina (na porta da cabana, na beira do rio atrás da clareira)', capy: 'o Capy', walter: 'o Walter',
};
function itensDoDia(g: Pick<GameAPI, 'flag'>): Array<{ texto: string; feito: boolean; dica: string }> {
  const conversas = CONVERSAS_DO_DIA.filter((id) => g.flag(falouNoDia(id))).length;
  const total = CONVERSAS_DO_DIA.length;
  // a dica diz só quem FALTA: com oito dos nove, a lista inteira não ajudava a achar o último
  const faltam = CONVERSAS_DO_DIA.filter((id) => !g.flag(falouNoDia(id))).map((id) => QUEM_CONVERSA[id]);
  const quemFalta = faltam.length > 1 ? `${faltam.slice(0, -1).join(', ')} e ${faltam[faltam.length - 1]}` : faltam[0] ?? '';
  const itens: Array<{ texto: string; feito: boolean; dica: string }> = [
    { texto: 'Olhar a árvore grande', feito: g.flag(ARVORE_DO_PARQUE),
      dica: 'A turma está no Villa-Lobos, em volta da árvore grande do cruzamento: chegue perto e olhe a árvore.' },
    { texto: `Feliz Natal à turma (${conversas} de ${total})`, feito: conversas >= total,
      dica: faltam.length === total ? `Dar feliz Natal para cada um da turma espalhada pelo parque: ${quemFalta}.` : `Dar feliz Natal para quem falta no parque: ${quemFalta}.` },
    { texto: 'Bolinha de neve no par', feito: g.flag(BOLINHA_NO_PAR),
      dica: 'Fazer uma bolinha em qualquer lugar com neve e jogar no par, que devolve!' },
    { texto: 'Ganhar a guerra de neve', feito: g.flag(GUERRA_GANHA),
      dica: 'Guerra de neve: a Gina convida no campinho de frisbee. Ganhar a primeira dá um prêmio para os dois.' },
    { texto: 'Visite a cabana da Josefina', feito: g.flag(PEDRA_VIVA),
      dica: 'A Josefina, o Rocco e o Cookie construíram uma cabana na beira do rio, atrás da clareira: entrar e ver o que tem na prateleira.' },
    { texto: 'A apresentação no lago', feito: g.flag(SHOW_NO_LAGO),
      dica: 'Tem uma apresentação no lago congelado: sentar no camarote do trapiche e assistir.' },
  ];
  return itens;
}

/**
 * as seis coisas do dia 25 feitas: a noite no parque, a foto da turma e a última noite em casa esperam os dois
 * (`fotoNaArvore.ts`, `fimDoNatal.ts`). Um save que já passou da foto da turma (de quando a listinha tinha quatro)
 * segue em frente sem as duas novas: o dia não reabre.
 */
export function diaDeNatalCompleto(g: Pick<GameAPI, 'flag'>): boolean {
  return fotoNaArvoreFeita(g) || itensDoDia(g).every((i) => i.feito);
}

/**
 * A FOTO DA TURMA na árvore já foi (ou não é mais pedida): a flag dela, ou um save de antes de ela existir que já
 * ouviu o "bora pra casa" do parque ou já tirou a foto dos dois no sofá — esses seguem direto para a última noite.
 */
export function fotoNaArvoreFeita(g: Pick<GameAPI, 'flag'>): boolean {
  return g.flag(FOTO_NA_ARVORE) || g.flag(FOTO_DOS_DOIS) || g.flag('natal:2026:bora-pra-casa');
}

function listaDoDia(g: Pick<GameAPI, 'flag'>): LembreteDoDiario | null {
  const itens = itensDoDia(g);
  const feitos = itens.filter((i) => i.feito).length;
  const falta = diaDeNatalCompleto(g) ? undefined : itens.find((i) => !i.feito);
  if (!falta) {
    // o dia feito: a última noite em casa, e depois da foto a cama do quarto
    if (g.flag(FOTO_DOS_DOIS)) return { icone: '🌙', titulo: 'Natal: o fim', texto: 'Dormir na cama do quarto do Ari: o Natal acaba aqui.' };
    if (!fotoNaArvoreFeita(g)) {
      return { icone: '📸', titulo: 'Natal: a foto da turma', texto: 'Anoiteceu no Villa-Lobos: a turma toda está se juntando em volta da árvore grande para uma foto de todos.' };
    }
    return { icone: '🎄', titulo: 'Natal: a última noite', texto: 'A última noite de Natal é em casa, no sofá da sala.' };
  }
  // e, por fora da conta das seis (pedido do Renan, 2026-12-21), quantos presentes com decoração já acharam no parque
  const achados = PRESENTES_DO_PARQUE.filter((f) => g.flag(f)).length;
  return {
    icone: '🎄', titulo: `Dia de Natal: ${feitos} de ${itens.length}`, texto: falta.dica, curto: falta.texto,
    itens: [
      ...itens.map(({ texto, feito }) => ({ texto, feito })),
      { texto: `Presentes com decoração: ${achados} de ${PRESENTES_DO_PARQUE.length}`, feito: achados >= PRESENTES_DO_PARQUE.length },
    ],
  };
}

/**
 * Do CONVITE em diante a fila é reta: vale o passo seguinte ao flag MAIS ADIANTADO marcado (o atalho `?natal&ate=`
 * marca a fila sem os passos de dentro de casa, como a entrega do Tatá — o mais adiantado é que manda).
 */
const DEPOIS_DO_CONVITE: readonly (readonly [string, string])[] = [
  [SACO_DA_ESCOLA, 'Ir para a ceia: a mesa de piquenique do Villa Lobos.'],
  [PRESENTE_PELUSA, 'Encher o saco da turma da escola, do lado da árvore da sala de casa.'],
  [PRESENTE_JEAN_LUC, 'Fazer o floco de feltro do Pelusa, na janela da sala de casa.'],
  [PRESENTE_GINA, 'Levar o embrulho para o Jean-Luc, no lago do Villa Lobos (o ônibus sai do ponto do clube).'],
  [PRESENTE_WALTER, 'Entregar o álbum da Gina, na guarita do portão do clube.'],
  [PRESENTE_CAPY, 'Preparar a bandeja do Walter na mesa do deque, do lado de fora do restaurante do clube.'],
  [PRESENTE_NOEL, 'Preparar a boia do Capy, na cadeira de salva-vidas da piscina do clube.'],
  [PRESENTE_JOSEFINA, 'Levar a hortelã da Josefina para o Noel, na barraca de sucos do clube.'],
  [PRESENTE_ESTELLA, 'Pintar as plaquinhas da Josefina na estufa do clube (o ônibus sai do ponto do Villa Lobos).'],
  [PRESENTE_MANO, 'Levar um presente para a Estella, na boutique do Villa Lobos.'],
  [PRESENTE_COOKIE, 'Ajustar a colher do Mano na mesinha do lado da sorveteria.'],
  [A_NOSSA_VEZ, 'O primeiro nome da lista: o bilhete do Cookie, na máquina do guichê da bilheteria.'],
  [SOBREMESA, 'Ver o que deixaram no guichê da bilheteria do Cookie, no Villa Lobos.'],
  [TOALHA, 'Ver a surpresa que o Mano guardou no gelo, na sorveteria do Villa Lobos.'],
  [CONVITE, 'Buscar a toalha da ceia na boutique da Estella, no Villa Lobos.'],
];

/** da ceia à meia-noite: '' é o fim do caminho (sem lembrete); null, a dupla ainda não chegou à ceia */
function depoisDaCeia(g: Pick<GameAPI, 'flag'>): string | null {
  if (g.flag(MEIA_NOITE)) return '';
  if (g.flag(NOITE_EM_CASA)) return 'Esperar a meia-noite no sofá da sala de casa.';
  if (g.flag(PRESENTES_DA_ESCOLA)) return 'Ir para casa esperar a meia-noite: na saída da ceia, do lado da plaquinha do Villa-Lobos (quem já saiu volta pela mesa de piquenique do parque).';
  if (g.flag(CEIA_SERVIDA)) return 'Chamar o Papai Noel: no meio da mesa da ceia.';
  if (g.flag(CHEGADA_DO_CAPY)) return 'Servir o globo do Mano no meio da mesa da ceia.';
  return null;
}

function textoDoPasso(g: Pick<GameAPI, 'flag'>): string {
  // um save do meio da ordem antiga (até 2026-12-11 o Jean-Luc vinha antes da Gina): o Jean-Luc já dado, falta a Gina
  if (g.flag(PRESENTE_JEAN_LUC) && !g.flag(PRESENTE_GINA)) return 'Entregar o álbum da Gina, na guarita do portão do clube.';
  for (const [flag, texto] of DEPOIS_DO_CONVITE) if (g.flag(flag)) return texto;
  // dentro de casa a ordem é mais solta: a árvore pode ser acesa antes ou depois dos pacotinhos do Papita
  if (!pedidoFeito(g)) return 'Ver a notificação do Papita no computador do quarto do Ari.';
  if (!casaMontada(g)) return 'Abrir a caixa de enfeites da sala e montar o Natal juntos.';
  if (!g.flag(VESTIRAM)) {
    return g.flag(ENTREGUE) ? 'Abrir os pacotinhos do Papita no armário do quarto.' : 'Receber o Papita Delivery na porta da sala.';
  }
  if (!g.flag(ARVORE_ACESA)) return 'Acender a árvore da sala.';
  return g.flag(PRIMEIRA_NEVE) ? 'Seguir as pegadas na neve até o correio do portão do jardim.'
    : 'Abrir a cortina da sala com o Pelusa.';
}
