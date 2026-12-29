import { PAGINA_DE_TESTE, noEndereco } from './pagina';

/*
 * ✈️ A VIAGEM DOS BEBITOS — A CHAVE
 *
 * A viagem de avião do casal (`docs/VIAGEM-DOS-BEBITOS.md`): o aeroporto, o
 * check-in, as malas, o embarque pelo corredor que acopla no avião, e o destino:
 * o aeroportinho da cidade de lá, o táxi até os chalés do rio (`docs/CHALES.md`), e a volta.
 *
 * ESTADO: LIGADO em 2026-12-25, a pedido do Renan ("pode colocar tudo no jogo
 * oficial, o mapa… aeroportos, o villa koi, as quests"); até ali morou só no
 * `?aeroporto`. Chega-se pela questzinha das férias do Capy
 * (`eventos/aeroporto/feriasDoCapy/`): com o carro ganho e o Natal acabado, ele
 * arruma a mala no clube e convida os dois, e o aeroporto entra no mapa do carro.
 *
 * `?aeroporto` continua sendo a página de teste: abre direto no saguão, NUM SAVE
 * À PARTE (`aristory.save.v1.aeroporto`, que nasce como cópia do de verdade), com
 * os atalhos de `eventos/aeroporto/atalhos.ts`. `?semViagem` mostra o jogo sem
 * nada disto: as cenas nem são registradas, e nenhuma porta leva a elas.
 */
export const VIAGEM_NO_JOGO = true;

/** a página de teste do aeroporto (`?aeroporto`) */
export const TESTE_DO_AEROPORTO = noEndereco('aeroporto');

const NESTA_PAGINA = TESTE_DO_AEROPORTO || (VIAGEM_NO_JOGO && !PAGINA_DE_TESTE && !noEndereco('semViagem'));
/** o aeroporto existe nesta página? (nas outras páginas de teste, não: cada uma mostra só o que ela testa) */
export function viagemNestaPagina(): boolean {
  return NESTA_PAGINA;
}

/** os chaveiros da cintura (o mini slot da mochila e a coleção) saem da roda d'água dos chalés: a mesma chave da viagem */
export const chaveirosNestaPagina = viagemNestaPagina;

/** a cena em que o `?aeroporto` abre */
export const CENA_DO_AEROPORTO = 'aeroporto';
/** os dois já viram para onde vão, na sala dos destinos */
export const DESTINO_VISTO = 'viagem:destino-visto';
/** a sala dos destinos, ao lado do painel de partidas do aeroporto grande */
export const CENA_DOS_DESTINOS = 'sala-dos-destinos';
/** o destino: o condomínio de chalés no rio (`docs/CHALES.md`) */
export const CENA_DOS_CHALES = 'chales';
/** a Cachoeira Acima: o minigame da subida, no rio abaixo da barragem */
export const CENA_DA_CACHOEIRA = 'cachoeira-acima';
export const CENA_DO_OFURO = 'ofuro-lotado';
/** o aeroportinho da cidade de lá, por fora e por dentro, e a estradinha do táxi */
export const CENA_DO_AEROPORTINHO = 'aeroportinho';
export const CENA_DA_SALINHA = 'aeroportinho-por-dentro';
export const CENA_DO_TAXI = 'estradinha-do-taxi';

/** os passos da viagem (flags do save) */
export const CHECKIN_FEITO = 'viagem:checkin';
export const MALAS_DESPACHADAS = 'viagem:malas-despachadas';
export const PASSOU_NA_SEGURANCA = 'viagem:seguranca';
export const NA_PORTA_DO_AVIAO = 'viagem:na-porta-do-aviao';
/** entraram no avião pela primeira vez (o Bento e o Beto já embarcaram: saem do saguão) */
export const EMBARCADOS = 'viagem:embarcados';
/** o avião está no ar: a cena de dentro abre voando */
export const VOANDO = 'viagem:voando';
/** já foram de carro até o aeroporto: a figurinha dele entra no mapa do Bebito (`eventos/bebitoMobile/partida.ts`) */
export const FORAM_AO_AEROPORTO = 'viagem:foram-ao-aeroporto';
/** os dois estão na cidade de lá (o avião pousou no aeroportinho): voando com ela ligada, é a VOLTA */
export const LA_NO_DESTINO = 'viagem:la';
/** já viram a chegada inteira no aeroportinho (as outras são curtas) */
export const CHEGARAM_NA_CIDADEZINHA = 'viagem:cidadezinha';
/** o Caramelo carimbou os dois */
export const CARIMBADOS = 'viagem:carimbados';
/** já fizeram a corrida de táxi inteira */
export const JA_FORAM_DE_TAXI = 'viagem:ja-foram-de-taxi';
/** o táxi está chegando nos chalés (a cena da chegada, uma vez por corrida) */
export const CHEGANDO_DE_TAXI = 'viagem:chegando-de-taxi';
/** o rumo do táxi: ligada, ele está voltando dos chalés para o aeroportinho */
export const TAXI_DE_VOLTA = 'viagem:taxi-de-volta';
