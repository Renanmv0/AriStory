import type { GameAPI } from '../../core/types';
import { PREMIO_DO_ESCURO, missaoDoEscuro } from '../../minigames/cachoeiraNoEscuro';
import { PREMIO_DA_DANCA, missaoDaDanca } from '../../minigames/pescariaQueDanca';
import { missaoDoVazio, PREMIO_DA_MISSAO_DE_LA } from '../../minigames/ofuroVazio/missoes';
import { hoje } from '../../minigames/rodaDagua';
import { esquisitosQueTem } from '../../minigames/cogumelao';
import type { MinigameNaCaderneta, TarefaNaCaderneta } from '../../ui/caderneta';
import { ESQUISITOS } from '../../world/chaveirosData';
import { avessoNestaPagina } from '../Avesso';
import { CENA_DO_AVESSO, CENA_DO_ESCRITORIO, rodaInteira } from '../avesso/fase';
import { CONHECEU_O_COGUMELAO } from '../avesso/oCogumelao';
import { PARTIDAS, RECORDE, missaoFeitaHoje, tinas } from '../avesso/ofuroVazio/guardada';
import { JA_ESVAZIOU } from '../avesso/ofuroVazio/naBeira';
import { DESCIDAS, RECORDE_DO_ESCURO, missaoDoEscuroFeita } from '../avesso/noEscuro/guardada';
import { JA_DANCOU, NOITES, RECORDE_DA_DANCA, missaoDaDancaFeita } from '../avesso/pescariaQueDanca/guardada';
import type { Regiao } from './regioes';

/** A CADERNETA DO AVESSO (`docs/O-AVESSO.md`, §11): "O que NÃO fazer". É tudo o que se faz lá, escrito como proibição (textos provisórios). */
const sabeDoCogumelao = (g: GameAPI): boolean => g.flag(CONHECEU_O_COGUMELAO), sabeDoVazio = (g: GameAPI): boolean => g.flag(JA_ESVAZIOU) || g.stat(PARTIDAS) > 0, sabeDoEscuro = (g: GameAPI): boolean => g.flag('avesso:no-escuro-visto') || g.stat(DESCIDAS) > 0, sabeDaDanca = (g: GameAPI): boolean => g.flag(JA_DANCOU) || g.stat(NOITES) > 0;
const feitas = (g: GameAPI): readonly boolean[] => [sabeDoCogumelao(g) && !g.avesso().doDia, missaoFeitaHoje(g), missaoDoEscuroFeita(g), missaoDaDancaFeita(g)];
const LUGAR = { cogumelao: 'Na beira do rio, onde ronca', vazio: 'Na mata, embaixo da tina pendurada', escuro: 'No alto da água que sobe', danca: 'No tablado, onde o lago tem estrela' } as const;
function coisasDeHoje(g: GameAPI): readonly TarefaNaCaderneta[] {
  const [moeda, vazio, escuro, danca] = feitas(g), m = missaoDoVazio(hoje()), e = missaoDoEscuro(hoje()), d = missaoDaDanca(hoje());
  return [
    { carimbo: 'koisinha', titulo: 'Aceitar moeda de cogumelo', texto: moeda ? 'Aceitaram a de hoje. Agora já foi.' : 'Todo dia um deles traz uma. É só chegar perto do nariz. Não cheguem.', onde: LUGAR.cogumelao, ponto: 'avesso:cogumelao', feita: moeda, fichas: 1, sabe: sabeDoCogumelao(g) },
    { carimbo: 'vazio', titulo: 'A missão da tina', texto: vazio ? 'Fizeram assim mesmo.' : `${m.nao}.`, onde: LUGAR.vazio, ponto: 'avesso:ofuro-vazio', feita: vazio, fichas: PREMIO_DA_MISSAO_DE_LA, sabe: sabeDoVazio(g) },
    { carimbo: 'escuro', titulo: 'A missão do escuro', texto: escuro ? 'Foram, e no escuro.' : `${e.nao}.`, onde: LUGAR.escuro, ponto: 'avesso:cachoeira-no-escuro', feita: escuro, fichas: PREMIO_DO_ESCURO, sabe: sabeDoEscuro(g) },
    { carimbo: 'danca', titulo: 'A missão do baile', texto: danca ? 'Dançaram. Está anotado.' : `${d.nao}.`, onde: LUGAR.danca, ponto: 'avesso:pescaria-que-danca', feita: danca, fichas: PREMIO_DA_DANCA, sabe: sabeDaDanca(g) },
  ];
}
function osJogos(g: GameAPI): readonly MinigameNaCaderneta[] {
  const r = g.stat(RECORDE), fundo = g.stat(RECORDE_DO_ESCURO), baile = g.stat(RECORDE_DA_DANCA);
  return [
    { figura: 'vazio', nome: 'Ofurô Vazio', como: 'Juntar dois iguais: eles viram um menor. Juntar dois patinhos: eles somem. Esvaziar a tina.', da: 'Cada tina vazia e cada testa', marca: r ? `Recorde: ${tinas(r)}` : null, onde: LUGAR.vazio, ponto: 'avesso:ofuro-vazio', sabe: sabeDoVazio(g) },
    { figura: 'escuro', nome: 'Cachoeira no Escuro', como: 'Descer pelas pedras que um acende e o outro segue. Não olhar para trás. Pode olhar, sim.', da: 'As do caminho e a fundura', marca: fundo ? `Recorde: −${fundo} metros` : null, onde: LUGAR.escuro, ponto: 'avesso:cachoeira-no-escuro', sabe: sabeDoEscuro(g) },
    { figura: 'danca', nome: 'Pescaria que Dança', como: 'Levar a cestinha em roda do peixe, atrás da estrelinha, até ele ficar tonto de feliz.', da: 'O que os peixes trazem', marca: baile ? `Recorde: ${baile} ${baile === 1 ? 'dança' : 'danças'}` : null, onde: LUGAR.danca, ponto: 'avesso:pescaria-que-danca', sabe: sabeDaDanca(g) },
    { figura: 'cogumelao', nome: 'O Cogumelão', como: 'Pôr uma koisinha na mão dele e fazer cócega com a pena. Ele espirra um chaveiro.', da: null, marca: `${esquisitosQueTem((id) => g.quantosChaveiros(id))} de ${ESQUISITOS.length} esquisitos`, onde: LUGAR.cogumelao, ponto: 'avesso:cogumelao', sabe: sabeDoCogumelao(g) },
  ];
}
export const VILLA_DO_AVESSO: Regiao = {
  id: 'avesso', nome: '???', cenas: [CENA_DO_AVESSO, CENA_DO_ESCRITORIO], cenaDoMapa: CENA_DO_AVESSO, aberta: (g) => avessoNestaPagina() && rodaInteira(g), feitas, hoje: coisasDeHoje, minigames: osJogos,
  deLa: { titulo: 'O que não fazer em', jogos: 'Também não', cheia: 'Fizeram tudo o que não era para fazer. Parabéns.', faltam: (n, t) => `${n} de ${t} carimbos. Não tenham pressa nenhuma de não fazer.`, bolsa: (g) => g.avesso().koisinhas },
};
