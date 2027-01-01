import type { GameAPI } from '../core/types';
import { CHAVEIROS } from '../world/chaveirosData';
import { noEndereco } from './pagina';
import { TESTE_DO_AEROPORTO } from './ViagemDosBebitos';

/*
 * 🍄 A VILLA KOISA — A CHAVE
 *
 * O que acontece com quem completa a coleção (`docs/O-AVESSO.md`). Construído em seis etapas e GUARDADO até a última: sem a
 * chave, completar os 127 é o que sempre foi, e ninguém encontra um mistério que ainda não leva a lugar nenhum.
 *
 * TUDO fica no link de teste até terminar (pedido do Renan, 2027-01-01), até a luz da roda de cogumelos que cresce com a coleção
 * (`eventos/chales/aRodaDeCogumelos.ts`): sem a chave, a roda é a brincadeira de sempre.
 *
 * `?aeroporto&chales&avesso` liga o que há, no save de teste da viagem.
 */
export const AVESSO_NO_JOGO = false;

export function avessoNestaPagina(): boolean { return AVESSO_NO_JOGO || (TESTE_DO_AEROPORTO && noEndereco('avesso')); }

/** os 127 de hoje: as duas rodas e a chave (chaveiro que vier depois não fecha a porta de quem já abriu) */
export const colecaoCompleta = (g: GameAPI): boolean => CHAVEIROS.every((c) => g.quantosChaveiros(c.id) > 0);
/** o Seu Aquino já foi ao quadro e pendurou a plaquinha */
export const QUADRO_COMPLETO = 'chales:quadro-completo';
