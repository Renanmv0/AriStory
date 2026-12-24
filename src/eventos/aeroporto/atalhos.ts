import type { GameAPI } from '../../core/types';
import { CHAVEIROS } from '../../world/chaveirosData';
import { FASES_DO_PRESENTE, FLAG_DO_CARRO_NA_ESCOLA, FLAG_DO_CARRO_NO_AEROPORTO, FLAG_DO_CARRO_NO_CLUBE, FLAG_DO_CARRO_NO_PARQUE } from '../BebitoMobile';
import { pedirViagem } from '../bebitoMobile/rota';
import { CENA_DA_CASA_GRANDE, CENA_DO_NOSSO_CHALE, CENA_DO_VIP, CONHECEU_O_DONO, RECEBIDOS, TEM_A_CHAVE_DO_CORACAO, VIP_LIBERADO } from '../chales/acesso';
import { CENA_DO_AEROPORTO, CENA_DOS_CHALES, TESTE_DO_AEROPORTO } from '../ViagemDosBebitos';

/**
 * OS ATALHOS DO TESTE DO AEROPORTO (só no `?aeroporto`, que tem um save à parte):
 *
 *   ?aeroporto                    o saguão, com o Bebito estacionado lá fora
 *   ?aeroporto&estrada            a viagem de carro, de casa até o aeroporto (dirige quem o jogador controla)
 *   ?aeroporto&estacionamento     o estacionamento, com o carro na vaga do coração
 *   ?aeroporto&chales             o destino: os chalés do rio (`docs/CHALES.md`)
 *   ?aeroporto&chales&chegada     a cena de abertura outra vez (o Gravetinho na recepção); `&semChegada` pula
 *   ?aeroporto&chales&vip         o Chalé VIP por dentro
 *   ?aeroporto&chales&casa        a casa grande por dentro, com o dono do condomínio
 *   ?aeroporto&chales&coracao     o chalé do coração por dentro (já com a chave)
 *   …&chaveiros                   junto de qualquer um: um de cada chaveiro na coleção (enquanto não há de onde tirar)
 *
 * Devolve a cena em que a página abre. O save de teste ganha o carro se ainda não o tem: a quest do presente é outra história.
 */
export function abrirNoAeroporto(g: GameAPI, params: URLSearchParams): string | undefined {
  if (!TESTE_DO_AEROPORTO) return undefined;
  if (!g.flag(FASES_DO_PRESENTE.ganhou)) for (const f of Object.values(FASES_DO_PRESENTE)) g.setFlag(f);
  if (params.has('chaveiros')) for (const c of CHAVEIROS) if (!g.quantosChaveiros(c.id)) g.ganharChaveiro(c.id);
  if (params.has('cena')) return undefined; // (o teste escolhe a cena, e onde o carro está)
  const carroNoAeroporto = (la: boolean): void => {
    for (const f of [FLAG_DO_CARRO_NO_PARQUE, FLAG_DO_CARRO_NO_CLUBE, FLAG_DO_CARRO_NA_ESCOLA]) g.setFlag(f, false);
    g.setFlag(FLAG_DO_CARRO_NO_AEROPORTO, la);
  };
  if (params.has('estrada')) {
    carroNoAeroporto(false);
    pedirViagem({ sentido: 'casa-aeroporto', motorista: g.playerId(), semente: Number(params.get('semente')) || 1 + Math.floor(Math.random() * 900) });
    return 'viagem-de-carro';
  }
  if (params.has('chales')) {
    if (params.has('chegada') || params.has('semChegada')) g.setFlag(RECEBIDOS, params.has('semChegada'));
    if (params.has('vip')) { g.setFlag(VIP_LIBERADO); return CENA_DO_VIP; }
    if (params.has('coracao')) { g.setFlag(CONHECEU_O_DONO); g.setFlag(TEM_A_CHAVE_DO_CORACAO); return CENA_DO_NOSSO_CHALE; }
    return params.has('casa') ? CENA_DA_CASA_GRANDE : CENA_DOS_CHALES;
  }
  if (params.has('estacionamento')) { carroNoAeroporto(true); return 'estacionamento-do-aeroporto'; }
  // (na primeira vez, o carro já está lá fora; depois ele fica onde a dupla o deixou)
  if (!g.flag('viagem:carro-posto')) { g.setFlag('viagem:carro-posto'); carroNoAeroporto(true); }
  return CENA_DO_AEROPORTO;
}
