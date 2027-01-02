import type { GameAPI } from '../../core/types';
import { CHAVEIROS } from '../../world/chaveirosData';
import { FASES_DO_PRESENTE, FLAG_DO_CARRO_NA_ESCOLA, FLAG_DO_CARRO_NO_AEROPORTO, FLAG_DO_CARRO_NO_CLUBE, FLAG_DO_CARRO_NO_PARQUE } from '../BebitoMobile';
import { CAPY_CONVIDOU, CAPY_DE_MOLHO, CAPY_EMBARCOU, FALOU_NA_FILA, FALOU_NO_AVIAO, VIU_A_CADEIRA } from './feriasDoCapy/fase';
import { pedirViagem } from '../bebitoMobile/rota';
import { CENA_DA_CASA_GRANDE, CENA_DO_NOSSO_CHALE, CENA_DO_VIP, CONHECEU_O_DONO, RECEBIDOS, TEM_A_CHAVE_DO_CORACAO, VIP_LIBERADO } from '../chales/acesso';
import { QUADRO_COMPLETO } from '../Avesso';
import { irAoPasso } from '../avesso/asCarpas/atalho';
import { CENA_DO_VAZIO, CENA_DO_ESCURO, RODA_FECHADA, RODA_FUGIU } from '../avesso/fase';
import { APRESENTADO, depuracaoDoPedido } from '../chales/pedidoDoDia/estado';
import { TODOS } from '../chales/pedidoDoDia/pedidos';
import { FORAM_AO_AEROPORTO, CHECKIN_FEITO, EMBARCADOS, CARIMBADOS, CENA_DA_SALINHA, CENA_DO_AEROPORTINHO, CENA_DO_AEROPORTO, CENA_DO_TAXI, CENA_DOS_CHALES, CENA_DA_CACHOEIRA, CENA_DO_OFURO, CENA_DOS_DESTINOS, DESTINO_VISTO, CHEGARAM_NA_CIDADEZINHA, JA_FORAM_DE_TAXI, LA_NO_DESTINO, MALAS_DESPACHADAS, TAXI_DE_VOLTA, TESTE_DO_AEROPORTO, VOANDO } from '../ViagemDosBebitos';

/** o que a questzinha do zero desliga: ninguém convidou, ninguém viajou */
const DO_ZERO = [CAPY_CONVIDOU, CAPY_EMBARCOU, CAPY_DE_MOLHO, FALOU_NA_FILA, FALOU_NO_AVIAO, VIU_A_CADEIRA, CHECKIN_FEITO, MALAS_DESPACHADAS, EMBARCADOS, VOANDO, LA_NO_DESTINO, CHEGARAM_NA_CIDADEZINHA, DESTINO_VISTO, FORAM_AO_AEROPORTO, 'viagem:carro-posto', 'bebito:figurinha-aeroporto'];

/**
 * OS ATALHOS DO TESTE DO AEROPORTO (só no `?aeroporto`, que tem um save à parte):
 *
 *   ?aeroporto                    o saguão, com o Bebito estacionado lá fora
 *   ?aeroporto&convite            o clube, com o Capy arrumando a mala: a questzinha desde o começo (outra vez)
 *   ?aeroporto&estrada            a viagem de carro, de casa até o aeroporto (dirige quem o jogador controla)
 *   ?aeroporto&mapa               a garagem de casa, do lado do carro, com tudo aberto: o mapa de destinos desde a primeira vez,
 *                                 com o aeroporto ainda em "???" (o Capy já convidou; a figurinha dele vem na volta de lá)
 *   ?aeroporto&rapida             a garagem, com a viagem rápida aberta no mapa (já foram à Villa Koi)
 *   ?aeroporto&estacionamento     o estacionamento, com o carro na vaga do coração
 *   ?aeroporto&destinos           a sala dos destinos, com a ilhinha ainda embrulhada em nuvem; `&visto`, já aberta
 *   ?aeroporto&chales             o destino: os chalés do rio (`docs/CHALES.md`)
 *   ?aeroporto&chales&chegada     a cena de abertura outra vez (o Gravetinho na recepção); `&semChegada` pula
 *   ?aeroporto&cachoeira          a Cachoeira Acima, direto na partida
 *   ?aeroporto&chales&avesso      o que está guardado da Villa Koisa (`eventos/Avesso.ts`); com `&chaveiros`, a conversa do quadro completo
 *   ?aeroporto&chales&vip         o Chalé VIP por dentro
 *   ?aeroporto&chales&casa        a casa grande por dentro, com o dono do condomínio
 *   ?aeroporto&chales&coracao     o chalé do coração por dentro (já com a chave)
 *   ?aeroporto&cidadezinha        o avião pousando no aeroportinho de lá (a cena inteira); `&ja` já chegaram
 *   ?aeroporto&salinha            o aeroportinho por dentro
 *   ?aeroporto&taxi               a corrida de táxi até os chalés; `&volta`, de volta para o aeroportinho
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
  if (params.has('convite')) {
    // (recarregar a mesma aba continua de onde a dupla está; abrir o link de novo começa outra vez)
    if (sessionStorage.getItem('aristory.convite')) return undefined;
    sessionStorage.setItem('aristory.convite', '1');
    // (a questzinha do zero: ninguém convidou, ninguém viajou, e o Bebito na garagem de casa)
    for (const f of DO_ZERO) g.setFlag(f, false);
    carroNoAeroporto(false); return 'clube';
  }
  if (params.has('mapa')) {
    for (const f of [...DO_ZERO, 'bebito:acharam-o-mapa']) g.setFlag(f, false);
    g.setFlag('escola-aberta'); g.setFlag(CAPY_CONVIDOU); carroNoAeroporto(false); return 'frente-da-casa';
  }
  if (params.has('rapida')) {
    for (const f of [RECEBIDOS, CAPY_CONVIDOU, FORAM_AO_AEROPORTO, CHEGARAM_NA_CIDADEZINHA, CARIMBADOS, DESTINO_VISTO, 'escola-aberta']) g.setFlag(f);
    g.setFlag(LA_NO_DESTINO, false); g.setFlag(VOANDO, false); carroNoAeroporto(false); return 'frente-da-casa';
  }
  if (params.has('estrada')) {
    carroNoAeroporto(false);
    pedirViagem({ sentido: 'casa-aeroporto', motorista: g.playerId(), semente: Number(params.get('semente')) || 1 + Math.floor(Math.random() * 900) });
    return 'viagem-de-carro';
  }
  if (params.has('cidadezinha') || params.has('salinha') || params.has('taxi')) {
    const ja = params.has('ja') || !params.has('cidadezinha'); g.setFlag(CHEGARAM_NA_CIDADEZINHA, ja); g.setFlag(VOANDO, !ja); g.setFlag(LA_NO_DESTINO, ja); g.setFlag(MALAS_DESPACHADAS, !params.has('taxi')); if (!ja) g.setFlag(CARIMBADOS, false);
    if (params.has('taxi')) { g.setFlag(JA_FORAM_DE_TAXI, params.has('ja')); g.setFlag(TAXI_DE_VOLTA, params.has('volta')); return CENA_DO_TAXI; }
    return params.has('salinha') ? CENA_DA_SALINHA : CENA_DO_AEROPORTINHO;
  }
  if (params.has('chales') || params.has('cachoeira') || params.has('ofuro')) {
    // `&pedido=esconde`: o pedido do dia que se quer ver (os ids em `pedidoDoDia/pedidos.ts`)
    const pedido = TODOS.findIndex((p) => p.id === params.get('pedido')); if (pedido >= 0) { depuracaoDoPedido.indice = pedido; for (const f of Object.values(APRESENTADO)) g.setFlag(f); }
    // (quem abre direto no destino já voou até lá: o táxi de volta leva a um aeroportinho com avião)
    g.setFlag(VOANDO, false); g.setFlag(LA_NO_DESTINO); g.setFlag(CHEGARAM_NA_CIDADEZINHA); g.setFlag(CARIMBADOS); g.setFlag(MALAS_DESPACHADAS, false);
    if (params.has('chegada') || params.has('semChegada')) g.setFlag(RECEBIDOS, params.has('semChegada'));
    // (a coleção inteira e o avesso: o Seu Aquino espera no quadro, toda vez que se abre o endereço)
    if (params.has('avesso') && params.has('chaveiros')) { g.setFlag(CONHECEU_O_DONO); g.setFlag(QUADRO_COMPLETO, false); if (!g.chaveiroDe('jogador') && !g.chaveiroDe('parceiro')) g.pendurarNaCintura('cogumelo'); }
    // `&avesso&koisa`: direto do lado de lá
    // `&fechada`: com a roda de cogumelos já inteira (a primeira visita feita)
    if (params.has('avesso') && params.has('fechada')) { g.setFlag(RODA_FUGIU); g.setFlag(RODA_FECHADA); }
    // `&fim=porta`: o final da Villa Koisa a partir daquele ponto (os nomes em `eventos/avesso/asCarpas/atalho.ts`)
    if (params.has('avesso') && params.has('fim')) { const cena = irAoPasso(g, params.get('fim') ?? ''); if (cena) return cena; }
    // `&koisinhas=20`: a bolsa cheia, para testar o Cogumelão e os minigames de lá
    if (params.has('avesso') && params.has('koisinhas')) g.ganharKoisinhas((Number(params.get('koisinhas')) || 20) - g.avesso().koisinhas);
    // `&vazio`: direto no Ofurô Vazio
    if (params.has('avesso') && params.has('vazio')) return CENA_DO_VAZIO;
    // `&escuro`: direto na Cachoeira no Escuro
    if (params.has('avesso') && params.has('escuro')) return CENA_DO_ESCURO;
    // `&danca`: na Villa Koisa, já no pesqueiro
    if (params.has('avesso') && params.has('danca')) return 'villa-do-avesso';
    if (params.has('avesso') && params.has('koisa')) return 'villa-do-avesso';
    if (params.has('cachoeira')) return CENA_DA_CACHOEIRA;
    if (params.has('ofuro')) return CENA_DO_OFURO;
    if (params.has('vip')) { g.setFlag(VIP_LIBERADO); return CENA_DO_VIP; }
    if (params.has('coracao')) { g.setFlag(CONHECEU_O_DONO); g.setFlag(TEM_A_CHAVE_DO_CORACAO); return CENA_DO_NOSSO_CHALE; }
    return params.has('casa') ? CENA_DA_CASA_GRANDE : CENA_DOS_CHALES;
  }
  if (params.has('destinos')) { g.setFlag(DESTINO_VISTO, params.has('visto')); return CENA_DOS_DESTINOS; }
  if (params.has('estacionamento')) { carroNoAeroporto(true); return 'estacionamento-do-aeroporto'; }
  // (na primeira vez, o carro já está lá fora; depois ele fica onde a dupla o deixou)
  if (!g.flag('viagem:carro-posto')) { g.setFlag('viagem:carro-posto'); carroNoAeroporto(true); }
  return CENA_DO_AEROPORTO;
}
