import type { GameAPI } from '../../core/types';
import { PREMIO_DA_MISSAO, missaoDoDia } from '../../minigames/cachoeira';
import { hoje } from '../../minigames/rodaDagua';
import type { MinigameNaCaderneta, TarefaNaCaderneta } from '../../ui/caderneta';
import { CHAVEIROS } from '../../world/chaveirosData';
import { NOME_DO_RESORT } from '../../world/chales/nome';
import { FOI_AO_AVESSO, chaveirosQueChamam } from '../Avesso';
import { CENA_DOS_CHALES } from '../ViagemDosBebitos';
import { CENA_DA_CASA_GRANDE, CENA_DO_NOSSO_CHALE, CENA_DO_VIP, RECEBIDOS } from '../chales/acesso';
import { JA_SUBIU } from '../chales/cachoeira/noPe';
import { MISSAO_FEITA as SUBIU_HOJE, RECORDE as METROS, SUBIDAS } from '../chales/cachoeira/subida';
import { PARTIDAS, RECORDE as PONTOS, missaoFeitaHoje, paraOMenu } from '../chales/ofuro/guardada';
import { JA_ENCHEU, JA_EXPLICARAM } from '../chales/ofuro/naBeira';
import { pedidoDeHoje, proximoPassoDoPedido } from '../chales/pedidoDoDia/estado';
import type { Regiao } from './regioes';

/** A CADERNETA DO RESORT: as quatro coisas de todo dia e os minigames de lá (os textos são provisórios). */
const conta = (n: number): string => n.toLocaleString('pt-BR'), diaDeHoje = (): number => Number(hoje().replace(/-/g, ''));
const temRoda = (g: GameAPI): boolean => g.flag('chales:roda'), temCachoeira = (g: GameAPI): boolean => g.flag(JA_SUBIU) || g.stat(SUBIDAS) > 0, temOfuro = (g: GameAPI): boolean => g.flag(JA_ENCHEU) || g.flag(JA_EXPLICARAM) || g.stat(PARTIDAS) > 0;
const feitas = (g: GameAPI): readonly boolean[] => [temRoda(g) && !g.roda().doDia, pedidoDeHoje(g)?.fase === 'feito', g.stat(SUBIU_HOJE) === diaDeHoje(), missaoFeitaHoje(g)];
const LUGAR = { roda: 'Na roda d’água, do lado da casa grande', caixinha: 'Na entrada do resort', cachoeira: 'No pé da cachoeira', ofuro: 'Na mata, atrás do ofurô redondo', pescaria: 'No tablado da beira do rio' } as const;

function coisasDeHoje(g: GameAPI): readonly TarefaNaCaderneta[] {
  const [roda, pedido, cachoeira, ofuro] = feitas(g), h = pedidoDeHoje(g), passo = h && proximoPassoDoPedido(g, CENA_DOS_CHALES), naTina = temOfuro(g) ? paraOMenu(g, null) : null;
  return [
    { carimbo: 'roda', titulo: 'A ficha do dia', texto: roda ? 'O vovô já entregou a de hoje.' : 'O vovô da roda guarda uma ficha para vocês, todo dia.', onde: LUGAR.roda, ponto: 'chales:roda', feita: roda, fichas: 1, sabe: temRoda(g) },
    { carimbo: 'recado', titulo: 'O pedido do dia', texto: pedido ? 'O favor de hoje já foi feito.' : passo?.texto ?? 'Tem um recado na caixinha da entrada.', onde: h?.fase === 'aceito' ? null : LUGAR.caixinha, ponto: h?.fase === 'aceito' ? null : 'chales:recados', feita: pedido, fichas: 1, sabe: true },
    { carimbo: 'carpa', titulo: 'Missão da cachoeira', texto: `${missaoDoDia(hoje()).texto}.`, onde: LUGAR.cachoeira, ponto: 'chales:subir-a-cachoeira', feita: cachoeira, fichas: PREMIO_DA_MISSAO, sabe: temCachoeira(g) },
    { carimbo: 'ofuro', titulo: 'Missão do ofurô', texto: naTina ? `${naTina.missao.texto}.` : '', nota: naTina && !ofuro && naTina.missao.tem ? `Na tina guardada: ${conta(naTina.missao.tem)} de ${conta(naTina.missao.meta)}` : undefined, onde: LUGAR.ofuro, ponto: 'chales:ofuro-lotado', feita: ofuro, fichas: naTina?.missao.premio ?? 2, sabe: temOfuro(g) },
  ];
}
function osMinigames(g: GameAPI): readonly MinigameNaCaderneta[] {
  const metros = g.stat(METROS), pontos = g.stat(PONTOS), pescou = g.stat('pescaria.rodadas'), tem = CHAVEIROS.filter((c) => g.quantosChaveiros(c.id) > 0).length;
  return [
    { figura: 'pescaria', nome: 'Pescaria sem anzol', como: 'Levem a cestinha com calma até um peixe. Ele troca o que achou por uma migalha.', da: 'De quase todo peixe', marca: pescou ? `${conta(pescou)} ${pescou === 1 ? 'pescaria' : 'pescarias'}` : null, onde: LUGAR.pescaria, ponto: 'chales:pescaria', sabe: g.flag('chales:pescaria') || pescou > 0 },
    { figura: 'cachoeira', nome: 'Cachoeira Acima', como: 'Cada toque é um pulo. Subam de pedra em pedra antes da espuma chegar.', da: 'No caminho e na altura', marca: metros ? `Recorde: ${conta(metros)} m` : null, onde: LUGAR.cachoeira, ponto: 'chales:subir-a-cachoeira', sabe: temCachoeira(g) },
    { figura: 'ofuro', nome: 'Ofurô Lotado', como: 'Dois bichos iguais se abraçam e viram outro maior. Não deixem transbordar.', da: 'Nas cabeças e nos grandões', marca: pontos ? `Recorde: ${conta(pontos)}` : null, onde: LUGAR.ofuro, ponto: 'chales:ofuro-lotado', sabe: temOfuro(g) },
    { figura: 'roda', nome: 'As rodas da sorte', como: 'É onde se gastam as fichas: um puxão no rabo e sai uma bolota com chaveiro.', da: null, marca: `${tem} de ${CHAVEIROS.length} chaveiros`, onde: LUGAR.roda, ponto: 'chales:roda', sabe: temRoda(g) },
  ];
}
export const VILLA_KOI: Regiao = { id: 'villa-koi', segredo: (g) => (chaveirosQueChamam(g).length && !g.flag(FOI_AO_AVESSO) ? 'Onde ninguém nunca voltou pra terminar a frase.' : undefined), nome: NOME_DO_RESORT, cenas: [CENA_DOS_CHALES, CENA_DA_CASA_GRANDE, CENA_DO_NOSSO_CHALE, CENA_DO_VIP], cenaDoMapa: CENA_DOS_CHALES, aberta: (g) => g.flag(RECEBIDOS), feitas, hoje: coisasDeHoje, minigames: osMinigames };
