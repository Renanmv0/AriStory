import type { GameAPI } from '../core/types';
import { PAGINA_DE_TESTE, noEndereco } from './pagina';

/**
 * O Natal está no jogo? LIGADO em 2026-12-25, a pedido do Renan ("pode ligar o evento de natal"): quem abre o link de sempre
 * começa no quarto do Ari, com a notificação do Papita. O calendário do aparelho não liga nem desliga nada: ele acaba na
 * história (`FIM_DO_NATAL`), save por save. Para tirar do jogo, `false`: nada se apaga.
 */
export const NATAL_NO_JOGO = true;
/** a página de teste (`?natal`): um save à parte que nasce do zero */
export const TESTE_DE_NATAL = noEndereco('natal');
/** o Natal existe nesta página? O `?semNatal` mostra o jogo sem ele, e nas outras páginas de teste ele não entra */
export const NATAL_NESTA_PAGINA = TESTE_DE_NATAL || (NATAL_NO_JOGO && !PAGINA_DE_TESTE && !noEndereco('semNatal'));

/**
 * O FIM DO NATAL (`docs/NATAL.md` §5.7, a resposta do Renan, 2026-12-09: "depois que dormimos no dia 25, o parque
 * voltaria ao normal"): marcado só por baixo da cortina de sono da última noite (`eventos/natal/fimDoNatal.ts`). Dali
 * em diante o evento sai da cidade — a neve do parque, do clube e do quintal, a turma do dia 25, os presentes
 * espalhados, o lembrete do diário —, e cada cena volta a ser a de sem o Natal. A casa do Ari também volta ao normal
 * ("depois do fim de tudo a casa volta ao normal", o Renan): os enfeites dela vão para o baú da garagem, para pôr no
 * quintal (`guardarOsEnfeitesDeNatal`, `eventos/quintal.ts`).
 */
export const FIM_DO_NATAL = 'natal:2026:fim';
/** a foto dos dois no sofá, na última noite (`eventos/natal/fimDoNatal.ts`); destrava a memória pintada dela no quadro */
export const FOTO_DOS_DOIS = 'natal:2026:foto-dos-dois';
/**
 * A FOTO DA TURMA na árvore grande do parque (`eventos/natal/fotoNaArvore.ts`, NATAL.md §5.8; o Renan: "uma foto com
 * todos juntos em volta da árvore seria muito fofo… quando todos se juntarem para a foto já vai ser de noite para
 * vermos os pisca-piscas"): feitas as seis coisas do dia 25, anoitece no parque e a turma se junta na árvore.
 */
export const FOTO_NA_ARVORE = 'natal:2026:foto-na-arvore';
/** o especial está valendo AGORA: ligado (no jogo ou no `?natal`) e ainda não acabou */
export function natalAtivo(g: Pick<GameAPI, 'flag'>): boolean {
  return NATAL_NESTA_PAGINA && !g.flag(FIM_DO_NATAL);
}

export const ARVORE_ACESA = 'natal:2026:luzes-acesas';
/**
 * A CASA MONTADA (a abertura do evento, `eventos/natal/montagemDaCasa.ts`): a caixa de enfeites da sala é o gatilho
 * do Natal — abri-la roda a montagem dos dois enfeitando a casa. Save de antes da montagem existir (que já ouviu a
 * campainha ou já acendeu a árvore) conta como montado.
 */
export const CASA_MONTADA = 'natal:2026:casa-montada';
export function casaMontada(g: Pick<GameAPI, 'flag'>): boolean {
  // um save de antes da montagem que já passou de um passo dela (a campainha, a árvore acesa, os presentes do Tatá)
  return [CASA_MONTADA, 'natal:2026:ouviu-a-campainha', 'natal:2026:recebeu-do-tata', 'natal:2026:vestiram-os-presentes', ARVORE_ACESA]
    .some((f) => g.flag(f));
}
/**
 * O PEDIDO DO PAPITA (a cena antes da caixa, `eventos/natal/pedidoDeNatal.ts`; pedido do Renan, 2026-12-05: "o Natal
 * começa meio do nada"): os dois no computador do quarto escolhendo os enfeites, e o caixote chegando logo depois.
 * É ele que põe a caixa de enfeites na sala. Save que já montou a casa conta como pedido feito.
 */
export const PEDIDO_DE_NATAL = 'natal:2026:pedido-do-papita';
export function pedidoFeito(g: Pick<GameAPI, 'flag'>): boolean {
  return g.flag(PEDIDO_DE_NATAL) || casaMontada(g);
}
export const VESTIRAM = 'natal:2026:vestiram-os-presentes';
export const CONVITE = 'natal:2026:convite-da-gina';

export function pelusaEspiaANeve(g:GameAPI):boolean {
  return natalAtivo(g) && g.flag(VESTIRAM) && g.flag(ARVORE_ACESA) && (!g.flag(CONVITE) || (listaAteOPelusa(g) && !g.flag(PRESENTE_PELUSA)));
}

/**
 * Os nove primeiros nomes da lista dados: o Pelusa (o último) espera o floco na janela da sala. São a Gina e o
 * Jean-Luc os dois últimos antes dele — nesta ordem desde 2026-12-12 (a Gina na guarita, ainda no clube, logo depois do
 * Walter; e o Jean-Luc no lago, no parque, a caminho de casa: um ônibus a menos). Um save do meio da ordem antiga (o
 * Jean-Luc já dado e a Gina não) só chega ao Pelusa depois da Gina, por isso os DOIS.
 */
export function listaAteOPelusa(g: Pick<GameAPI, 'flag'>): boolean {
  return g.flag(PRESENTE_GINA) && g.flag(PRESENTE_JEAN_LUC);
}

export const TOALHA = 'natal:2026:toalha-da-ceia';
export const FLOCO_NA_TOALHA = 'natal:2026:floco-na-toalha';

export function estellaEsperaNaBoutique(g: GameAPI): boolean {
  return natalAtivo(g) && g.flag(CONVITE) && !g.flag(TOALHA);
}

export const SOBREMESA = 'natal:2026:globo-do-mano';
export const MAQUINA_ABERTA = 'natal:2026:maquina-desembrulhada';
/**
 * A NOSSA VEZ (docs/NATAL.md §1.8): na bilheteria do Cookie, os dois decidem dar um presente para cada um da turma, e
 * a máquina imprime a lista. Save de antes desta flag que já deu o presente do Cookie conta como decidido.
 */
export const A_NOSSA_VEZ = 'natal:2026:a-nossa-vez';
export const PRESENTE_COOKIE = 'natal:2026:presente-cookie';
export const PRESENTE_MANO = 'natal:2026:presente-mano';
export const PRESENTE_ESTELLA = 'natal:2026:presente-estella';

export function presenteNaBoutique(g:GameAPI):boolean {
  return natalAtivo(g) && g.flag(PRESENTE_MANO);
}

export const PRESENTE_JOSEFINA = 'natal:2026:presente-josefina';

export function presenteNaEstufa(g: GameAPI): boolean {
  return natalAtivo(g) && g.flag(PRESENTE_ESTELLA);
}

export const PRESENTE_NOEL = 'natal:2026:presente-noel';

export function presenteNaBarraca(g: GameAPI): boolean {
  return natalAtivo(g) && g.flag(PRESENTE_JOSEFINA);
}

export const PRESENTE_CAPY = 'natal:2026:presente-capy';

export function presenteNaPiscina(g: GameAPI): boolean {
  return natalAtivo(g) && g.flag(PRESENTE_NOEL);
}

export const PRESENTE_WALTER = 'natal:2026:presente-walter';

export function presenteNoRestaurante(g: GameAPI): boolean {
  return natalAtivo(g) && g.flag(PRESENTE_CAPY);
}

export const PRESENTE_JEAN_LUC = 'natal:2026:presente-jean-luc';

/** o Jean-Luc, no lago: depois da Gina (até 2026-12-11 era antes dela; ver `listaAteOPelusa`) */
export function presenteNoLago(g: GameAPI): boolean {
  return natalAtivo(g) && g.flag(PRESENTE_GINA);
}

export const PRESENTE_GINA = 'natal:2026:presente-gina';

/** a Gina, na guarita: logo depois do Walter, ainda no clube (um save da ordem antiga, com o Jean-Luc já dado, também) */
export function presenteNaGuarita(g: GameAPI): boolean {
  return natalAtivo(g) && g.flag(PRESENTE_WALTER);
}

export const PRESENTE_PELUSA = 'natal:2026:presente-pelusa';
/**
 * O saco da turma da escola cheio (`eventos/natal/sacoDaEscola.ts`): o último item da lista, logo depois do floco do
 * Pelusa, ao lado da árvore da sala. É o saco que o Noel traz de Papai Noel na ceia.
 */
export const SACO_DA_ESCOLA = 'natal:2026:saco-da-escola';

export const CEIA_SERVIDA='natal:2026:ceia-servida';
/** o Capy já chegou de moto na ceia (e foi parar de cabeça no montinho de neve, `eventos/natal/chegadaDoCapy.ts`) */
export const CHEGADA_DO_CAPY='natal:2026:chegada-do-capy';
/** o dia 25: a dupla dormiu depois da meia-noite, e o Villa-Lobos amanheceu enfeitado, com a turma toda lá */
export const DIA_DE_NATAL = 'natal:2026:dia-de-natal';
/**
 * As conversas soltas da turma no parque do dia 25 (`eventos/natal/noParque.ts`), por id: cada uma marca
 * `falouNoDia(id)` ao terminar, e a listinha do próximo passo (`eventos/natal/proximoPasso.ts`) conta quantas faltam.
 */
export const CONVERSAS_DO_DIA = ['noel', 'corrida', 'irmas', 'gatito', 'fotos', 'tia-liz', 'josefina', 'capy', 'walter'] as const;
export const falouNoDia = (id: string): string => `natal:dia:falou:${id}`;
/** o parque é o do dia de Natal (enfeitado, a árvore grande, a turma brincando) */
export function diaDeNatalNoParque(g: Pick<GameAPI, 'flag'>): boolean {
  return natalAtivo(g) && g.flag(DIA_DE_NATAL);
}
/**
 * O LAGO CONGELADO (`docs/NATAL.md` §5.11, ideia do Renan, 2026-12-14): no dia 25 o lago do Villa-Lobos amanhece de
 * gelo — dá para andar e patinar em cima (`eventos/natal/lagoCongelado.ts`). Só no dia: antes dele a água é a de
 * sempre (mesmo nevando), e no fim do Natal ela volta.
 */
export function lagoCongelado(g: Pick<GameAPI, 'flag'>): boolean {
  return diaDeNatalNoParque(g);
}
/**
 * A CABANA DA JOSEFINA na beira do rio do Villa-Lobos (`eventos/natal/curlingNoRio.ts`): ela a levanta para o curling
 * do dia 25, e depois do Natal ela FICA (pedido do Renan, 2026-12-16: "a cabana vai continuar lá"). Antes do Natal (e
 * no jogo sem o Natal) a beira do rio é só a passarela e a margem. Para pôr a cabana desde já no jogo de sempre, é
 * esta linha que muda.
 */
export function cabanaNoParque(g: Pick<GameAPI, 'flag'>): boolean {
  return lagoCongelado(g) || g.flag(FIM_DO_NATAL);
}
/**
 * A PRIMEIRA NEVE: o Pelusa abre a cortina da sala e a dupla vê o jardim branco (`eventos/natal/primeiraNeve.ts`).
 * Dali em diante a cidade está nevada: o quintal do Ari e o Villa-Lobos (o chão, a neve em cima das coisas, os
 * flocos e o céu de inverno, `eventos/natal/neveNoParque.ts`) — e não só no dia 25 (pedido do Renan, 2026-12-04:
 * "a casa fica cheia de neve, mas no parque não tem"). O convite e o dia de Natal vêm depois dela (o atalho
 * `?natal&ate=` não marca a cortina).
 */
export const PRIMEIRA_NEVE = 'natal:2026:abriu-a-cortina';
export function jaNevou(g: Pick<GameAPI, 'flag'>): boolean {
  return natalAtivo(g) && (g.flag(PRIMEIRA_NEVE) || g.flag(CONVITE) || g.flag(DIA_DE_NATAL));
}
/** a música de Natal onde está nevado (o Villa-Lobos e o clube, desde a primeira neve; `audio/musica.ts`) */
export function musicaDaNeve(g: Pick<GameAPI, 'flag'>): string | undefined {
  return jaNevou(g) ? 'natal-na-neve' : undefined;
}
export function ceiaNoParque(g:GameAPI):boolean {
  return natalAtivo(g) && g.flag(PRESENTE_PELUSA);
}

/**
 * O ATALHO DE TESTE `?natal&ate=ceia` (só no save de teste do Natal; `ate=caixa` é só o pedido do Papita): pula a
 * história até a ceia pronta para começar — a árvore, o convite, a toalha, o
 * globo e os dez presentes. Com `ate=presentes`, também o brinde já feito (a
 * noite dos presentes à espera); com `ate=noite`, até a sala de noite esperando a meia-noite; `ate=dia`, o dia 25;
 * `ate=foto`, as seis coisas do dia 25 feitas e a foto da turma à espera (de noite, no parque); `ate=noite25`, a foto
 * tirada e a última noite à espera; `ate=fim`, o Natal acabado.
 */
export function adiantarNatal(g: GameAPI, ate: string): boolean {
  return TESTE_DE_NATAL && marcarNatalAte(g, ate);
}

/** marca no save a história do Natal até um marco (o atalho de teste e o código do computador, `eventos/codigos/`) */
export function marcarNatalAte(g: Pick<GameAPI, 'setFlag'>, ate: string): boolean {
  // `ate=caixa`: só o pedido do Papita feito — o jogo abre na sala, com a caixa de enfeites esperando
  if (ate === 'caixa') { g.setFlag(PEDIDO_DE_NATAL); return true; }
  const ATES = ['ceia', 'presentes', 'noite', 'dia', 'foto', 'noite25', 'fim'];
  if (!ATES.includes(ate)) return false;
  const depois = (marco: string): boolean => ATES.indexOf(ate) >= ATES.indexOf(marco);
  for (const f of [PEDIDO_DE_NATAL, CASA_MONTADA, ARVORE_ACESA, VESTIRAM, CONVITE, TOALHA, SOBREMESA, MAQUINA_ABERTA, A_NOSSA_VEZ, PRESENTE_COOKIE, PRESENTE_MANO, PRESENTE_ESTELLA,
    PRESENTE_JOSEFINA, PRESENTE_NOEL, PRESENTE_CAPY, PRESENTE_WALTER, PRESENTE_JEAN_LUC, PRESENTE_GINA, PRESENTE_PELUSA, SACO_DA_ESCOLA,
    // a campainha e a entrega do Tatá (de `eventos/natal/encomenda.ts`): sem elas a campainha tocava no quarto
    'natal:2026:ouviu-a-campainha', 'natal:2026:recebeu-do-tata']) g.setFlag(f);
  if (depois('presentes')) { g.setFlag(CEIA_SERVIDA); g.setFlag(CHEGADA_DO_CAPY); }
  // `ate=noite`: a noite dos presentes já foi (o caderno dado) e a dupla voltou para casa esperar a meia-noite
  if (depois('noite')) for (const f of ['natal:2026:presentes-da-escola', 'natal:2026:caderno-de-figurinos', 'figurino:noel:papai-noel', 'natal:2026:noite-em-casa']) g.setFlag(f);
  // `ate=dia`: já deu meia-noite e amanheceu o dia 25 (o parque enfeitado)
  // (e os avisos dos presentinhos do parque já dados: no dia 25 a dupla já passou pelo parque nevado, e a fala de quem
  // repara numa caixa brigaria com as conversas da turma perto dela — `presentinhosDoParque.ts`)
  if (depois('dia')) for (const f of ['natal:2026:meia-noite', DIA_DE_NATAL, 'natal:2026:presentinhos:dica', 'natal:2026:presentes-dourados:dica']) g.setFlag(f);
  // `ate=foto`: as seis coisas do dia 25 feitas (a listinha), a noite no parque e a turma esperando na árvore
  // (`eventos/natal/fotoNaArvore.ts`); `ate=noite25`: a foto da turma tirada e a última noite em casa à espera
  // (`eventos/natal/fimDoNatal.ts`); `ate=fim`: a foto dos dois tirada e o Natal acabado (o dia 26)
  if (depois('foto')) {
    // (as seis da listinha: a árvore, a bolinha, a guerra, a cabana da Josefina e a apresentação no lago — e a turma abaixo)
    for (const f of ['natal-2026-arvore-do-parque', 'natal-2026-guerra-de-neve', 'natal-2026-guerra-no-campinho',
      'natal:dia:curling:pedra-viva', 'natal-2026-show-no-gelo']) g.setFlag(f);
    for (const id of CONVERSAS_DO_DIA) g.setFlag(falouNoDia(id));
  }
  if (depois('noite25')) g.setFlag(FOTO_NA_ARVORE);
  if (depois('fim')) for (const f of [FOTO_DOS_DOIS, FIM_DO_NATAL]) g.setFlag(f);
  return true;
}

/** a dupla já decidiu dar presentes à turma (a flag da bilheteria, ou um save de antes dela já no presente do Cookie) */
export function decidiramDarPresentes(g: { flag(id: string): boolean }): boolean {
  return g.flag(A_NOSSA_VEZ) || g.flag(PRESENTE_COOKIE);
}
