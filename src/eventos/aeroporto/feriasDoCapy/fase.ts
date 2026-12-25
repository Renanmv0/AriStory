import type { GameAPI } from '../../../core/types';
import type { LembreteDoDiario } from '../../../ui/Ui';
import { FASES_DO_PRESENTE, localDoBebito } from '../../BebitoMobile';
import { natalAtivo } from '../../Natal';
import { festaNoParque, quemFoiSeArrumar } from '../../halloween/fase';
import { CHECKIN_FEITO, CHEGARAM_NA_CIDADEZINHA, DESTINO_VISTO, EMBARCADOS, LA_NO_DESTINO, MALAS_DESPACHADAS, VOANDO, viagemNestaPagina } from '../../ViagemDosBebitos';

/**
 * =============================================== AS FÉRIAS DO CAPY: A FASE
 *
 * A questzinha que leva os dois ao aeroporto (pedido do Renan, 2026-12-25: "algum personagem do parque ou do clube que fala
 * pra gente que está indo viajar e convida a gente pra ir no aeroporto"). É o Capy: o salva-vidas do clube nunca tirou férias
 * ("eu não saio daqui mesmo"), e vai para uma água que não é dele cuidar.
 *
 * As fases são três flags do save; ONDE ELE ESTÁ sai delas, numa conta só, e nunca em dois lugares:
 *
 *   no clube, com a mala que não fecha → (o convite) → no saguão → no avião → nos chalés → de volta à cadeira
 *
 * O convite também abre o aeroporto no menu do carro (`oAeroportoEstaAberto`).
 */
export const CAPY_CONVIDOU = 'viagem:capy-convidou';
/** embarcou no mesmo avião dos dois */
export const CAPY_EMBARCOU = 'viagem:capy-embarcou';
/** os três se encontraram no ofurô: a questzinha acabou */
export const CAPY_DE_MOLHO = 'viagem:capy-de-molho';
export const FALOU_NA_FILA = 'viagem:capy-na-fila', FALOU_NO_AVIAO = 'viagem:capy-no-aviao', VIU_A_CADEIRA = 'viagem:capy-desceu';

export type LugarDoCapy = 'cadeira' | 'arrumando' | 'saguao' | 'aviao' | 'chales';
type Save = Pick<GameAPI, 'flag'>;

/** ele pode sair de férias agora? (os dois já têm o carro, e ninguém precisa dele numa festa) */
const podeViajar = (g: GameAPI): boolean => viagemNestaPagina() && g.flag(FASES_DO_PRESENTE.ganhou) && !natalAtivo(g) && !quemFoiSeArrumar(g) && !festaNoParque(g);

export function ondeEstaOCapy(g: GameAPI): LugarDoCapy {
  if (!g.flag(CAPY_CONVIDOU)) return podeViajar(g) ? 'arrumando' : 'cadeira';
  if (!viagemNestaPagina()) return 'cadeira';
  if (!g.flag(CAPY_EMBARCOU)) return 'saguao';
  if (g.flag(LA_NO_DESTINO)) return 'chales';
  return g.flag(CAPY_DE_MOLHO) ? 'cadeira' : 'aviao';
}
/** o pato já foi contratado (e, depois que o Capy volta, fica de ajudante) */
export const oPatoTrabalha = (g: GameAPI): boolean => viagemNestaPagina() && g.flag(CAPY_CONVIDOU);

/** o aeroporto entra no menu do carro com o convite (ou para quem já andou por lá) */
export const oAeroportoEstaAberto = (g: Save): boolean => viagemNestaPagina() && [CAPY_CONVIDOU, CHECKIN_FEITO, EMBARCADOS, CHEGARAM_NA_CIDADEZINHA, 'viagem:carro-posto'].some((f) => g.flag(f));

/** o próximo passo, no topo do diário e no cartãozinho do canto */
export function proximoPassoDoCapy(g: Save, cena: string): LembreteDoDiario | null {
  if (!viagemNestaPagina() || !g.flag(CAPY_CONVIDOU) || g.flag(CAPY_DE_MOLHO)) return null;
  const passo = (texto: string, curto: string): LembreteDoDiario => ({ icone: '🍊', titulo: 'As férias do Capy', texto, curto });
  if (g.flag(LA_NO_DESTINO)) return cena === 'chales' || cena === 'casa-grande' || cena === 'nosso-chale' ? passo('O Capy já chegou nos chalés. Procurem onde a água é quente.', 'O Capy está na água quente') : passo('O Capy foi na frente. Agora é o táxi até os chalés do rio.', 'De táxi até os chalés');
  if (g.flag(CAPY_EMBARCOU)) return passo(g.flag(VOANDO) ? 'Vocês estão voando! Quando quiserem chegar, é só falar com os pilotos.' : 'O Capy já está sentado. Falem com os pilotos e sentem na fileira 12.', g.flag(VOANDO) ? 'Pedir pra pousar' : 'Fileira 12, e decolar');
  if (cena === 'aeroporto') return !g.flag(CHECKIN_FEITO) ? passo('Façam o check-in no totem. O Capy está na fila (só ele).', 'Check-in no totem') : !g.flag(MALAS_DESPACHADAS) ? passo('Cartões na mão. Agora as malas, com o Tião, no despacho.', 'Despachar as malas') : !g.flag(DESTINO_VISTO) && !g.flag(CHEGARAM_NA_CIDADEZINHA) ? passo('Tudo despachado! Na sala azul do lado do painel dá pra ver para onde vocês vão. Ou é só ir para o embarque.', 'Espiar a sala dos destinos') : passo('Tudo despachado: podem ir para o embarque.', 'Ir para o embarque');
  if (['sala-de-embarque', 'corredor-do-aviao', 'estacionamento-do-aeroporto'].includes(cena)) return passo('O avião está esperando vocês. E o Capy também.', 'Embarcar');
  // (a estrada do aeroporto só sai de casa: com o Bebito parado noutro lugar, primeiro é buscar ele)
  const onde = localDoBebito(g), parado = onde === 'parque' ? 'no Villa Lobos' : onde === 'clube' ? 'no clube' : onde === 'escola' ? 'na escola' : null;
  if (parado) return passo(`Ele espera vocês no aeroporto. O Bebito ficou ${parado}: voltem com ele pra casa, peguem as malas e saiam da garagem.`, `Buscar o Bebito ${parado}`);
  return passo('Ele espera vocês no aeroporto. Vão de Bebito Mobile, saindo da garagem de casa: é lá que ficam as malas.', 'De Bebito, da garagem até o aeroporto');
}
