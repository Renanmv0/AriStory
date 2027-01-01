import type { GameAPI } from '../../core/types';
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
import type { Regiao } from './regioes';

/** A CADERNETA DO AVESSO (`docs/O-AVESSO.md`, §11): "O que NÃO fazer". É tudo o que se faz lá, escrito como proibição (textos provisórios). */
const sabeDoCogumelao = (g: GameAPI): boolean => g.flag(CONHECEU_O_COGUMELAO), sabeDoVazio = (g: GameAPI): boolean => g.flag(JA_ESVAZIOU) || g.stat(PARTIDAS) > 0;
const feitas = (g: GameAPI): readonly boolean[] => [sabeDoCogumelao(g) && !g.avesso().doDia, missaoFeitaHoje(g)];
const LUGAR = { cogumelao: 'Na beira do rio, onde ronca', vazio: 'Na mata, embaixo da tina pendurada' } as const;
function coisasDeHoje(g: GameAPI): readonly TarefaNaCaderneta[] {
  const [moeda, vazio] = feitas(g), m = missaoDoVazio(hoje());
  return [
    { carimbo: 'koisinha', titulo: 'Aceitar moeda de cogumelo', texto: moeda ? 'Aceitaram a de hoje. Agora já foi.' : 'Todo dia um deles traz uma. É só chegar perto do nariz. Não cheguem.', onde: LUGAR.cogumelao, ponto: 'avesso:cogumelao', feita: moeda, fichas: 1, sabe: sabeDoCogumelao(g) },
    { carimbo: 'vazio', titulo: 'A missão da tina', texto: vazio ? 'Fizeram assim mesmo.' : `${m.nao}.`, onde: LUGAR.vazio, ponto: 'avesso:ofuro-vazio', feita: vazio, fichas: PREMIO_DA_MISSAO_DE_LA, sabe: sabeDoVazio(g) },
  ];
}
function osJogos(g: GameAPI): readonly MinigameNaCaderneta[] {
  const r = g.stat(RECORDE);
  return [
    { figura: 'vazio', nome: 'Ofurô Vazio', como: 'Juntar dois iguais: eles viram um menor. Juntar dois patinhos: eles somem. Esvaziar a tina.', da: 'Cada tina vazia e cada testa', marca: r ? `Recorde: ${tinas(r)}` : null, onde: LUGAR.vazio, ponto: 'avesso:ofuro-vazio', sabe: sabeDoVazio(g) },
    { figura: 'cogumelao', nome: 'O Cogumelão', como: 'Pôr uma koisinha na mão dele e fazer cócega com a pena. Ele espirra um chaveiro.', da: null, marca: `${esquisitosQueTem((id) => g.quantosChaveiros(id))} de ${ESQUISITOS.length} esquisitos`, onde: LUGAR.cogumelao, ponto: 'avesso:cogumelao', sabe: sabeDoCogumelao(g) },
  ];
}
export const VILLA_DO_AVESSO: Regiao = {
  id: 'avesso', nome: '???', cenas: [CENA_DO_AVESSO, CENA_DO_ESCRITORIO], cenaDoMapa: CENA_DO_AVESSO, aberta: (g) => avessoNestaPagina() && rodaInteira(g), feitas, hoje: coisasDeHoje, minigames: osJogos,
  deLa: { titulo: 'O que não fazer em', jogos: 'Também não', cheia: 'Fizeram tudo o que não era para fazer. Parabéns.', faltam: (n, t) => `${n} de ${t} carimbos. Não tenham pressa nenhuma de não fazer.`, bolsa: (g) => g.avesso().koisinhas },
};
