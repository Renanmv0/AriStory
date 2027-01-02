import type { GameAPI } from '../../core/types';

/**
 * AS CHAVES DO CONDOMÍNIO, e quem as entrega: o Seu Aquino, dentro da casa grande (pedido do Renan, 2026-12-24).
 *
 *  - a do CHALÉ DO CORAÇÃO: sai na primeira conversa com ele ("Antes de podermos entrar nele temos que falar com o dono");
 *  - o acesso ao CHALÉ VIP: o prêmio secreto da roda é o chaveiro que é uma chave; é mostrando ela para ele que a porta abre
 *    ("dai poderiamos falar com o dono do condominio dentro do predio central e ele nos dara o parabens").
 */
export const CENA_DA_CASA_GRANDE = 'casa-grande', CENA_DO_NOSSO_CHALE = 'nosso-chale', CENA_DO_VIP = 'chale-vip';
export const CHAVE_DO_VIP = 'chave-do-chale';
export const CONHECEU_O_DONO = 'chales:dono', TEM_A_CHAVE_DO_CORACAO = 'chales:chave-do-coracao', VIP_LIBERADO = 'chales:vip-liberado';
export const podeEntrarNoNosso = (g: GameAPI): boolean => g.flag(TEM_A_CHAVE_DO_CORACAO);
/** acharam a chave na roda, e ele ainda não sabe */
export const temPremioParaMostrar = (g: GameAPI): boolean => g.quantosChaveiros(CHAVE_DO_VIP) > 0 && !g.flag(VIP_LIBERADO);
/** (quem já tinha entrado, no tempo em que a própria chave abria a porta, não fica do lado de fora) */
export const temAcessoAoVip = (g: GameAPI): boolean => g.flag(VIP_LIBERADO) || g.flag('chales:vip-entrou');
/** o Gravetinho já recebeu os dois na recepção (a cena de abertura, `chegada.ts`) */
export const RECEBIDOS = 'chales:recebidos';
