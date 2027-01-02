import type { GameAPI } from '../core/types';
import type { DestinoDeCarro } from './bebitoMobile/rota';
import { FLAG_DO_CARRO_NA_ESCOLA, FLAG_DO_CARRO_NO_AEROPORTO, FLAG_DO_CARRO_NO_CLUBE, FLAG_DO_CARRO_NO_PARQUE, localDoBebito } from './BebitoMobile';
import { RECEBIDOS } from './chales/acesso';
import { CENA_DOS_CHALES, CHEGANDO_DE_TAXI, LA_NO_DESTINO, MALAS_DESPACHADAS, TAXI_DE_VOLTA, VOANDO, viagemNestaPagina } from './ViagemDosBebitos';

/**
 * ================================================================= A VIAGEM RÁPIDA
 *
 * Pedido do Ari, e o jeito é do Renan (2026-12-29): "uma cutscene super rápida, mostrando 1 segundo no táxi, 1 no avião e um no
 * Bebito Mobile… essa seria a opção de viagem rápida, mas ainda poderíamos ir pelo caminho normal". Nada de teletransporte: é a
 * viagem de sempre num piscar de olhos (`scenes/viagemRapida.ts`), escolhida no mapa do carro ou com o Caramelo nos chalés.
 *
 * ABRE depois que os dois são recebidos na Villa Koi: a primeira viagem é sempre a inteira. As contas moram aqui: por onde se
 * passa, onde o carro fica e onde a dupla chega. O save muda na PARTIDA: quem recarrega no meio da cena já está no destino.
 */
export const CENA_DA_VIAGEM_RAPIDA = 'viagem-rapida';
/** os lugares do mapa: os do carro, e o resort do outro lado do mar */
export type LugarDoMapa = DestinoDeCarro | 'koi';
export type Trecho = 'bebito' | 'aviao' | 'taxi';

export const viagemRapidaLiberada = (g: Pick<GameAPI, 'flag'>): boolean => viagemNestaPagina() && g.flag(RECEBIDOS);

/** por onde se passa, na ordem: o carro até o aeroporto, o avião, e o táxi lá do outro lado */
export function trechosDaViagem(de: LugarDoMapa, para: LugarDoMapa): Trecho[] {
  const ida = (l: LugarDoMapa): Trecho[] => (l === 'aeroporto' ? ['aviao', 'taxi'] : ['bebito', 'aviao', 'taxi']);
  return para === 'koi' ? ida(de) : de === 'koi' ? ida(para).reverse() : ['bebito'];
}

export interface PedidoRapido { de: LugarDoMapa; para: LugarDoMapa; motorista: string }
let pedido: PedidoRapido | null = null;
/** a cena pega o pedido uma vez só */
export function pegarPedidoRapido(): PedidoRapido | null { const p = pedido; pedido = null; return p; }

export function partirRapido(g: GameAPI, p: PedidoRapido): void {
  // o Bebito vai junto até onde ele chega: na ida para a Villa Koi, fica na vaga do aeroporto
  const carro: DestinoDeCarro = p.para === 'koi' ? 'aeroporto' : p.para;
  for (const [flag, onde] of [[FLAG_DO_CARRO_NO_PARQUE, 'parque'], [FLAG_DO_CARRO_NO_CLUBE, 'clube'], [FLAG_DO_CARRO_NA_ESCOLA, 'escola'], [FLAG_DO_CARRO_NO_AEROPORTO, 'aeroporto']] as const) g.setFlag(flag, carro === onde);
  g.setFlag(LA_NO_DESTINO, p.para === 'koi');
  // (as malas voltam para a mão, e nenhum voo nem corrida de táxi fica pela metade)
  if (p.de === 'koi' || p.para === 'koi') for (const f of [VOANDO, CHEGANDO_DE_TAXI, TAXI_DE_VOLTA, MALAS_DESPACHADAS]) g.setFlag(f, false);
  pedido = p; g.goTo(CENA_DA_VIAGEM_RAPIDA, undefined, 'pisca');
}

/** onde a dupla desce: sai do save, e não do pedido, para valer também para quem recarregou no meio */
export function chegadaRapida(g: Pick<GameAPI, 'flag'>): [cena: string, entrada: string] {
  if (g.flag(LA_NO_DESTINO)) return [CENA_DOS_CHALES, 'do-taxi'];
  const onde: Record<DestinoDeCarro, [string, string]> = { casa: ['frente-da-casa', 'do-carro'], parque: ['villa-lobos', 'do-carro'], clube: ['clube', 'do-estacionamento'], escola: ['escola-patio', 'do-estacionamento'], aeroporto: ['estacionamento-do-aeroporto', 'do-carro'] };
  return onde[localDoBebito(g)];
}
