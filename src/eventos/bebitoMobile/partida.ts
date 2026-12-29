import type { GameAPI } from '../../core/types';
import { ARI, RENAN } from '../../characters/cast';
import { destinoDaRota, pedirViagem, type DestinoDeCarro, type Sentido } from './rota';
import { guardarPedido } from './pedidoSalvo';
import { oAeroportoEstaAberto } from '../aeroporto/feriasDoCapy/fase';
import { mapaDoBebitoNestaPagina } from '../BebitoMobile';
import { CHECKIN_FEITO, CHEGARAM_NA_CIDADEZINHA, EMBARCADOS, FORAM_AO_AEROPORTO } from '../ViagemDosBebitos';
import { NOME_DO_RESORT } from '../../world/chales/nome';
import { abrirOMapa, type Lugar, type Motorista } from '../../ui/mapaDoBebito';
import { partirRapido, viagemRapidaLiberada, type LugarDoMapa } from '../viagemRapida';
import { miniaturaDoAviao, miniaturaDoBebito, miniaturaDoLugar } from '../../world/bebitoMobile/miniaturasDoMapa';
import { retratoDoFalante } from '../../world/retratoDoElenco';

/** O mesmo menu em casa e nos estacionamentos: só oferece os outros lugares. */
export async function escolherDestinoDeCarro(g: GameAPI, origem: DestinoDeCarro): Promise<boolean> {
  const opcoes: Record<DestinoDeCarro, Array<{ nome: string; sentido: Sentido }>> = {
    casa: [{ nome: 'Parque Villa Lobos', sentido: 'ida' }, { nome: 'Clube', sentido: 'casa-clube' }, { nome: 'Escola do Gatito', sentido: 'casa-escola' }, { nome: 'Aeroporto', sentido: 'casa-aeroporto' }],
    parque: [{ nome: 'Casa do Ari', sentido: 'volta' }, { nome: 'Clube', sentido: 'parque-clube' }, { nome: 'Escola do Gatito', sentido: 'parque-escola' }],
    clube: [{ nome: 'Casa do Ari', sentido: 'clube-casa' }, { nome: 'Parque Villa Lobos', sentido: 'clube-parque' }, { nome: 'Escola do Gatito', sentido: 'clube-escola' }],
    escola: [{ nome: 'Casa do Ari', sentido: 'escola-casa' }, { nome: 'Parque Villa Lobos', sentido: 'escola-parque' }, { nome: 'Clube', sentido: 'escola-clube' }],
    // (o aeroporto só se liga à casa: é de lá que saem as malas)
    aeroporto: [{ nome: 'Casa do Ari', sentido: 'aeroporto-casa' }],
  };
  // (a escola entra no menu do carro quando entra no do ônibus: depois do convite da Luna)
  // (e o aeroporto entra com o convite do Capy: `eventos/aeroporto/feriasDoCapy/fase.ts`)
  const destinos = opcoes[origem].filter(d => destinoDaRota(d.sentido) === 'escola' ? g.flag('escola-aberta') : destinoDaRota(d.sentido) !== 'aeroporto' || oAeroportoEstaAberto(g));
  if (mapaDoBebitoNestaPagina()) return peloMapa(g, origem, destinos.map(d => d.sentido));
  const escolha = await g.ask('Pra onde vamos de Bebito?', [...destinos.map(d => d.nome), 'Agora não']);
  return destinos[escolha] ? sairDeCarro(g, destinos[escolha].sentido, true) : false;
}

/** a viagem rápida de volta da Villa Koi: o mesmo mapa, aberto pelo Caramelo (`eventos/chales/noEstacionamento.ts`) */
export const escolherAVolta = (g: GameAPI): Promise<boolean> => peloMapa(g, 'koi', []);

// ================================================================= O MAPA DO PORTA-LUVAS
/** o que está escrito no mapa (os recados à mão são provisórios, meus) */
const NO_MAPA: ReadonlyArray<Omit<Lugar, 'estado' | 'novo'>> = [
  { id: 'casa', nome: 'Casa do Ari', placa: 'Vamos pra casa' },
  { id: 'parque', nome: 'Villa Lobos', placa: 'Vamos pro Villa Lobos', recado: ['roda gigante!!', 'ari'] },
  { id: 'clube', nome: 'Clube', placa: 'Vamos pro clube', recado: ['levar a boia', 'renan'] },
  { id: 'escola', nome: 'Escola do Gatito', placa: 'Vamos pra escola', recado: ['lição de casa!', 'ari'] },
  { id: 'aeroporto', nome: 'Aeroporto', placa: 'Vamos pro aeroporto', recado: ['férias!!', 'renan'] },
];
/** o cartão-postal colado no mapa depois da primeira viagem (`eventos/viagemRapida.ts`) */
const POSTAL: Omit<Lugar, 'estado' | 'novo'> = { id: 'koi', nome: NOME_DO_RESORT, placa: `Vamos pra ${NOME_DO_RESORT}`, recado: ['voltar já!', 'ari'] };
const SABEM_DA_RAPIDA = 'viagem:sabem-da-rapida';
const ACHARAM_O_MAPA = 'bebito:acharam-o-mapa';
/** a figurinha do lugar já foi colada no mapa */
const colada = (l: LugarDoMapa): string => `bebito:figurinha-${l}`;

/**
 * O MENU DE DESTINOS É UM MAPA (pedido do Renan, 2026-12-25; a tela em `ui/mapaDoBebito.ts`): onde o carro está, aonde dá para ir e
 * quem dirige, na mesma folha. O lugar que a dupla ainda não conhece é só o vulto dele com "???" (pedido dele também): o
 * aeroporto fica assim até a primeira ida, mesmo depois de o convite do Capy abrir a estrada.
 */
async function peloMapa(g: GameAPI, origem: LugarDoMapa, sentidos: readonly Sentido[]): Promise<boolean> {
  const primeira = !g.flag(ACHARAM_O_MAPA), rapida = viagemRapidaLiberada(g);
  if (primeira) {
    g.setFlag(ACHARAM_O_MAPA);
    await g.say(['Olha o que tava no porta-luvas!'], g.playerName());
    await g.say(['Um mapa de papel! Agora a gente risca pra onde vai.'], g.companionName());
  }
  if (rapida && !g.flag(SABEM_DA_RAPIDA)) {
    g.setFlag(SABEM_DA_RAPIDA);
    await g.say(['A gente já conhece o caminho inteiro. Dá pra ir num piscar de olhos.'], RENAN.name);
    await g.say(['Pisquei. Chegamos?'], ARI.name);
  }
  const foram = [FORAM_AO_AEROPORTO, CHECKIN_FEITO, EMBARCADOS, CHEGARAM_NA_CIDADEZINHA].some(f => g.flag(f)), ficha = g.fichaDoBebitoMobile();
  const estado = (l: LugarDoMapa): Lugar['estado'] => l === origem || l === 'koi' || l === 'casa' || l === 'parque' || l === 'clube' ? 'conhecido'
    : l === 'escola' ? (g.flag('escola-aberta') ? 'conhecido' : 'fechado') : foram ? 'conhecido' : oAeroportoEstaAberto(g) ? 'aberto' : 'fechado';
  const lugares = [...NO_MAPA, ...(rapida ? [POSTAL] : [])].map(l => ({ ...l, estado: estado(l.id), novo: !primeira && estado(l.id) === 'conhecido' && !g.flag(colada(l.id)) }));
  for (const l of lugares) if (l.estado === 'conhecido') g.setFlag(colada(l.id));
  const escolha = await abrirOMapa({
    origem,
    lugares,
    alcanca: sentidos.map(destinoDaRota),
    // (a rápida leva a todo lugar que eles já conhecem, também de onde a estrada de sempre só sai para casa)
    rapido: rapida ? lugares.filter(l => l.estado === 'conhecido' && l.id !== origem).map(l => l.id) : [],
    motoristas: [ARI, RENAN].map(p => ({ id: p.id, nome: p.name, rosto: retratoDoFalante(p.id === ARI.id ? 'ari' : 'renan') })) as [Motorista, Motorista],
    dirige: g.playerName() === RENAN.name ? RENAN.id : ARI.id,
    figurinha: miniaturaDoLugar,
    carrinho: para => miniaturaDoBebito(ficha, para),
    aviaozinho: miniaturaDoAviao,
    som: qual => g.som(qual),
  });
  if (escolha?.rapida) { partirRapido(g, { de: origem, para: escolha.destino, motorista: escolha.motorista }); return true; }
  const sentido = escolha && sentidos.find(s => destinoDaRota(s) === escolha.destino);
  return sentido ? sairDeCarro(g, sentido, true, escolha.motorista) : false;
}

/**
 * SAIR DE CARRO: a pergunta que toda viagem faz — "quem dirige dessa vez?" —
 * e a partida para a estrada (`scenes/viagemDeCarro.ts`). Quem dirige senta
 * no lugar do motorista, seja quem for que o jogador controla; a semente da
 * rota é o número da viagem, então cada uma sai diferente.
 *
 * Devolve `false` se eles desistiram na pergunta.
 */
export async function sairDeCarro(g: GameAPI, sentido: Sentido, jaDecidiu = false, quemDirige?: string): Promise<boolean> {
  // (de dentro do carro, quem escolheu "Viajar" no menu já decidiu: a primeira pergunta é pulada)
  if (!jaDecidiu) {
    const vai = await g.ask(
      ({ clube: 'Ir de carro pro clube?', parque: 'Ir de carro pro Villa Lobos?', escola: 'Ir de carro pra escola?', aeroporto: 'Ir de carro pro aeroporto?', casa: 'Voltar pra casa de carro?' } as const)[destinoDaRota(sentido)],
      ['Vamos!', 'Agora não'],
    );
    if (vai !== 0) return false;
  }
  // (no mapa, quem dirige já foi escolhido junto com o destino)
  const quem = quemDirige ? (quemDirige === ARI.id ? 0 : 1) : await g.ask('Quem dirige dessa vez?', [ARI.name, RENAN.name]);
  const motorista = quem === 0 ? ARI : RENAN;
  const carona = quem === 0 ? RENAN : ARI;
  await g.say(['Eu dirijo!'], motorista.name);
  await g.say([quem === 0 ? 'Então eu escolho a música.' : 'Então eu vou olhando a paisagem.'], carona.name);
  const pedido = { sentido, motorista: motorista.id, semente: g.bump('bebito:viagens') };
  guardarPedido(g, pedido); pedirViagem(pedido);
  g.som('portaDoBebito');
  g.goTo('viagem-de-carro');
  return true;
}
