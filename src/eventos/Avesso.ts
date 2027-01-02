import type { GameAPI } from '../core/types';
import { CHAVEIROS, DUAS_CARPAS, ESQUISITOS } from '../world/chaveirosData';
import { PAGINA_DE_TESTE, noEndereco } from './pagina';
import { TESTE_DO_AEROPORTO } from './ViagemDosBebitos';

/*
 * 🍄 A VILLA KOISA — A CHAVE
 *
 * O que acontece com quem completa a coleção (`docs/O-AVESSO.md`). Construído em seis etapas, guardado até a última, e NO JOGO desde
 * 2027-01-02 (o Renan, depois de jogar no link de teste: "pode colocar no jogo ja!"). Com a coleção pela metade, o que se vê é a roda de
 * cogumelos da mata acordando aos poucos; o resto só começa com os 127.
 *
 * `?semAvesso` mostra o jogo sem ela. Nas páginas de teste ela fica de fora, e `?aeroporto&chales&avesso` a liga no save de teste da viagem.
 */
export const AVESSO_NO_JOGO = true;

const NESTA_PAGINA = TESTE_DO_AEROPORTO ? noEndereco('avesso') : AVESSO_NO_JOGO && !PAGINA_DE_TESTE && !noEndereco('semAvesso') && !noEndereco('semViagem');
export const avessoNestaPagina = (): boolean => NESTA_PAGINA;

/** os 127 de hoje: as duas rodas e a chave (chaveiro que vier depois não fecha a porta de quem já abriu) */
export const colecaoCompleta = (g: GameAPI): boolean => CHAVEIROS.every((c) => g.quantosChaveiros(c.id) > 0);
/** os que respiram luz, na cintura e na coleção, depois dos 127: os três cogumelos */
export const chaveirosQueChamam = (g: GameAPI): readonly string[] => avessoNestaPagina() && colecaoCompleta(g) ? CHAVEIROS.filter((c) => c.figura === 'cogumelo').map((c) => c.id) : [];
/** o dia em que o quadro encheu (o Gravetinho pergunta no dia seguinte) */
export const DIA_DO_QUADRO = 'chales:dia-do-quadro', JA_PERGUNTOU = 'avesso:o-gravetinho-perguntou';
/** o Seu Aquino já foi ao quadro e pendurou a plaquinha */
export const QUADRO_COMPLETO = 'chales:quadro-completo';
/** os dois já caíram do lado de lá */
export const FOI_AO_AVESSO = 'avesso:fui';
/** os dois já sabem que existem chaveiros de lá: a aba dos esquisitos aparece na coleção */
export const conheceOsEsquisitos = (g: GameAPI): boolean => avessoNestaPagina() && (g.flag('avesso:quadro-torto') || g.flag('avesso:cogumelao') || g.quantosChaveiros(DUAS_CARPAS) > 0 || ESQUISITOS.some((c) => g.quantosChaveiros(c.id) > 0));
