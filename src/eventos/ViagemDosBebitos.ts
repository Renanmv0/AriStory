/*
 * ✈️ A VIAGEM DOS BEBITOS — A CHAVE
 *
 * A viagem de avião do casal (`docs/VIAGEM-DOS-BEBITOS.md`): o aeroporto, o
 * check-in, as malas, o embarque pelo corredor que acopla no avião, e o destino:
 * os chalés do rio (`docs/CHALES.md`), que o avião ainda não alcança.
 *
 * ESTADO: DESLIGADO, em construção. O Renan pediu (2026-12-22): "Faça tudo em um
 * ambiente de teste, não no jogo oficial".
 *
 * PARA VER: `?aeroporto` no endereço. Abre direto no saguão, NUM SAVE À PARTE
 * (`aristory.save.v1.aeroporto`, que nasce como cópia do de verdade). Sem ele as
 * cenas do aeroporto nem são registradas, e nenhuma porta do jogo leva a elas.
 *
 * PARA LIGAR NO JOGO, quando o Renan mandar: `VIAGEM_NO_JOGO = true` (e aí falta
 * decidir por onde se chega: o menu do Bebito Mobile).
 */
export const VIAGEM_NO_JOGO = false;

/** a página de teste do aeroporto (`?aeroporto`) */
export const TESTE_DO_AEROPORTO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('aeroporto');

/** o aeroporto existe nesta página? */
export function viagemNestaPagina(): boolean {
  return VIAGEM_NO_JOGO || TESTE_DO_AEROPORTO;
}

/** os chaveiros da cintura (o mini slot da mochila e a coleção) saem da roda d'água dos chalés: a mesma chave da viagem */
export const chaveirosNestaPagina = viagemNestaPagina;

/** a cena em que o `?aeroporto` abre */
export const CENA_DO_AEROPORTO = 'aeroporto';
/** o destino: o condomínio de chalés no rio (`docs/CHALES.md`) */
export const CENA_DOS_CHALES = 'chales';

/** os passos da viagem (flags do save) */
export const CHECKIN_FEITO = 'viagem:checkin';
export const MALAS_DESPACHADAS = 'viagem:malas-despachadas';
export const PASSOU_NA_SEGURANCA = 'viagem:seguranca';
export const NA_PORTA_DO_AVIAO = 'viagem:na-porta-do-aviao';
/** entraram no avião pela primeira vez (o Bento e o Beto já embarcaram: saem do saguão) */
export const EMBARCADOS = 'viagem:embarcados';
/** o avião está no ar: a cena de dentro abre voando */
export const VOANDO = 'viagem:voando';
