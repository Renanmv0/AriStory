import { CAMPAINHA } from './eventos/natal/encomenda';
import { NATAL_NESTA_PAGINA, TESTE_DE_NATAL, adiantarNatal, casaMontada, pedidoFeito } from './eventos/Natal';
import { TESTE_DO_AEROPORTO } from './eventos/ViagemDosBebitos';
import { abrirNoAeroporto } from './eventos/aeroporto/atalhos';
import { agendarChegadaNoAeroporto } from './eventos/bebitoMobile/noAeroporto';
import { depuracaoDoEstacionamento } from './scenes/estacionamentoDoAeroporto';
import { LOCAIS } from './world/chales/pedidoDoDiaPlanta';
import { APRESENTADO, proximoPassoDoPedido, depuracaoDoPedido, pedidoDeHoje, numeroCerto } from './eventos/chales/pedidoDoDia/estado';
import { proximoPassoDoCapy } from './eventos/aeroporto/feriasDoCapy/fase';
import { ELENCO } from './eventos/aeroporto/elenco';
import { depuracaoDaVisita } from './eventos/avesso/aPrimeiraVisita';
import { depuracaoDoCogumelao } from './eventos/avesso/oCogumelao';
import { depuracaoDaTravessia } from './eventos/avesso/aTravessia';
import { depuracaoDoAvesso } from './scenes/villaDoAvesso';
import { ritmoDoAeroporto } from './eventos/aeroporto/ajudantes';
import { depuracaoDosChales } from './scenes/chales';
import { depuracaoDaSubida } from './eventos/chales/cachoeira/subida';
import { depuracaoDoVazio } from './eventos/avesso/ofuroVazio/partida';
import { depuracaoDoEscuro } from './eventos/avesso/noEscuro/descida';
import { depuracaoDaDanca } from './eventos/avesso/pescariaQueDanca';
import { depuracaoDoOfuro } from './eventos/chales/ofuro/partida';
import { depuracaoDosDestinos } from './scenes/salaDosDestinos';
import { depuracaoDoAeroportinho } from './scenes/aeroportinho';
import { depuracaoDoTaxi } from './scenes/estradinhaDoTaxi';
import { abrirOQueFazer, resumoDoQueFazer, temOQueFazer } from './eventos/oQueFazer/regioes';
import { depuracaoDasCarpas } from './eventos/avesso/asCarpas/naVillaKoisa';
import type { LembreteDoDiario } from './ui/Ui';
import { CENA_DO_CHALE, passoDoFinal, proximoPassoDoFinal } from './eventos/avesso/asCarpas/passos';
import { CENA_DO_AVESSO, CENA_DO_ESCRITORIO, proximoPassoDoAvesso } from './eventos/avesso/fase';
import { proximoPassoDoNatal } from './eventos/natal/proximoPasso';
import type * as THREE from 'three';
import type { WorldBuilder } from './world/WorldBuilder';
import { retratoNaHora, retratosNaFila } from './world/retratoDeRoupa';
import './ui/style.css';
import { Game } from './core/Game';
import { CHAVE_DO_SAVE } from './core/SaveState';
import { ligarNuvem } from './core/nuvem/ligar';
import { SCENES, CENA_INICIAL } from './scenes';
import { DUPLA } from './characters/cast';
import { CLIMAS, Musica } from './audio/musica';
import { EFEITOS } from './audio/efeitos';
import { ARARAS_DA_ESTELLA, CHAPEUS_DA_ESTELLA, CONJUNTOS, ITENS, JOIAS_DA_ESTELLA, MODA_PRAIA, PREMIUM_DA_ESTELLA } from './world/itens';
import { MEMORIAS } from './world/memoriasData';
import { PRAGAS } from './world/bichosDoJardim';
import { regadorDeJardim } from './world/regador';
import {
  espantalho, tabuasPregadas, cadeadoDePortao, toldoDeCanteiro, pimenteiras, aspersor, dioneia, cerquinha, picole,
} from './world/props';
import { CARTAS, CONSOLOS } from './minigames/jardim/cartas';
import { cartaNaTela } from './minigames/jardim/tela';
import { ordemDoLivro } from './ui/livroDeCartas';
import { KIT_DO_HALLOWEEN } from './world/halloween/kit';
import { CARTELA_DE_TINTAS, FLAG_DO_ATELIE, PRECO_DO_ATELIE, podeTingir, temDetalhe } from './world/tintas';
import { BEBITO_MOBILE, BebitoMobile } from './world/bebitoMobile/BebitoMobile';
import { LambretaDaEstella } from './world/lambretaDaEstella';
import { KombiDoMano } from './world/kombiDoMano';
import { CarrinhoDoCookie } from './world/carrinhoDoCookie';
import { DoisCavalosDoJeanLuc } from './world/doisCavalosDoJeanLuc';
import { CarrinhoDeGolfeDaGina } from './world/carrinhoDeGolfeDaGina';
import { ConversivelDaTiaLiz } from './world/conversivelDaTiaLiz';
import { Flynn } from './entities/bichos/Flynn';
import { Rocco } from './entities/bichos/Rocco';
import { Pavao } from './entities/bichos/Pavao';
import { LimusineDaValentina } from './world/limusineDaValentina';
import { montarProvador } from './eventos/provadorDaTurma';
import {
  CATALOGO_DO_CARRO, DEF_DAS_VAGAS, FICHA_DE_FABRICA, VAGAS_DO_CARRO, copiarFicha, normalizarFicha,
} from './world/bebitoMobile/ficha';
import { fundir } from './world/fundir';
import { FASES_DO_PRESENTE, bebitoMobileNestaPagina } from './eventos/BebitoMobile';
import { ritmoDoPresente } from './eventos/bebitoMobile/presente';
import { depuracaoDoCarroPorDentro } from './eventos/bebitoMobile/entradaNoCarro';
import { SENTIDOS, eixoDaRota, gerarRota, pedirViagem, type Sentido } from './eventos/bebitoMobile/rota';
import { depuracaoDaViagem } from './scenes/viagemDeCarro';

const root = document.getElementById('app');
if (!root) throw new Error('#app nao encontrado');

// o save como estava ANTES do jogo abrir (o jogo regrava ao abrir): a conta na
// nuvem usa isto para saber se o progresso mudou neste aparelho
let textoNaAbertura: string | null = null;
try {
  textoNaAbertura = localStorage.getItem(CHAVE_DO_SAVE);
} catch {
  /* sem storage */
}
const game = new Game(root, SCENES, DUPLA, TESTE_DE_NATAL ? 'quarto' : CENA_INICIAL);

// DUAS ABAS no mesmo aparelho (`SaveState.outraAbaGravou`): a que ficou para trás para de gravar na hora, e recarrega com
// o progresso novo quando alguém volta a ela. Só um gesto de gente recarrega: duas janelas lado a lado não ficam se
// recarregando uma à outra.
{
  const deVolta = (): void => { if (document.visibilityState === 'visible' && game.outraAbaGravou()) location.reload(); };
  addEventListener('storage', (e) => { if (e.key === CHAVE_DO_SAVE) game.outraAbaGravou(); });
  document.addEventListener('visibilitychange', deVolta);
  addEventListener('pageshow', (e) => { if (e.persisted) deVolta(); });
  for (const n of ['focus', 'pointerdown', 'keydown'] as const) addEventListener(n, () => { if (game.abaVelha) location.reload(); }, true);
}

// ?bebito&licoes=10 conclui as lições 1 a 10 da apostila (3 estrelas) NO SAVE DE
// TESTE do Bebito Mobile (o `?bebito` usa um save à parte, `aristory.save.v1.bebito`):
// é o jeito de testar a quest do presente sem jogar as dez lições. Sem `?bebito`
// isto não faz nada, então o save de verdade nunca é tocado.
const LICOES_EM_ORDEM = [
  'oi-tudo-bem', 'jantar-das-confusoes', 'cade-o-novelo', 'horta-da-josefina', 'fica-a-dica', 'tudo-acaba-em-inho',
  'um-dia-de-gatito', 'bola-pra-frente', 'ai-que-dor', 'partiu-praia', 'cartao-postal-do-rio', 'quanto-custa',
  'de-quem-e-isso', 'mexa-misture-prove', 'vira-a-esquerda', 'antigamente-era-assim', 'beleza-valeu', 'maior-melhor-lindissimo',
];
{
  const licoes = Math.floor(Number(new URLSearchParams(location.search).get('licoes')));
  if (new URLSearchParams(location.search).has('bebito') && licoes > 0) {
    const save = (game as unknown as { save: { concluirLicao(id: string, estrelas: number): boolean } }).save;
    for (const id of LICOES_EM_ORDEM.slice(0, licoes)) save.concluirLicao(id, 3);
  }
}

// ?natal&ate=ceia pula a história do Natal até a ceia (e `ate=presentes`, até depois do brinde), só no save de teste
{
  const ate = new URLSearchParams(location.search).get('ate');
  if (ate) adiantarNatal(game, ate);
}

// o próximo passo, no topo do diário: o caminho do Natal e, acabado ele, as férias do Capy (a questzinha que leva ao
// aeroporto). Um de cada vez: o Capy só arruma a mala depois do Natal (`feriasDoCapy/fase.ts`)
// (do lado de lá da roda de cogumelos, quem fala é a Villa Koisa: a questzinha do Capy espera do lado de cá)
const doLadoDeLa = (): LembreteDoDiario | null => [CENA_DO_AVESSO, CENA_DO_ESCRITORIO, CENA_DO_CHALE].includes(game.cenaNoAr) ? proximoPassoDoAvesso(game, game.cenaNoAr) ?? proximoPassoDoFinal(game, game.cenaNoAr) : null;
game.definirLembreteDoDiario(() => doLadoDeLa() ?? proximoPassoDoNatal(game) ?? proximoPassoDoFinal(game, game.cenaNoAr, true) ?? proximoPassoDoCapy(game, game.cenaNoAr) ?? proximoPassoDoPedido(game, game.cenaNoAr) ?? proximoPassoDoAvesso(game, game.cenaNoAr) ?? proximoPassoDoFinal(game, game.cenaNoAr));

// o menu do que fazer: a caderneta de carimbos da região (hoje, só a do resort)
game.definirOQueFazer({ resumo: () => resumoDoQueFazer(game, game.cenaNoAr), tem: () => temOQueFazer(game), abrir: () => abrirOQueFazer(game, game.cenaNoAr) });

// ?cena=villa-lobos&entrada=roda abre direto num ponto do cenario, util pra testar
const params = new URLSearchParams(location.search);
// o Natal começa no quarto (o pedido do Papita no computador), segue na sala (a caixa de enfeites) e volta ao quarto
// até a campainha tocar
const natal = NATAL_NESTA_PAGINA;
// ?aeroporto (e &estrada, &estacionamento): os atalhos do teste da viagem dos bebitos (`eventos/aeroporto/atalhos.ts`)
const noAeroporto = abrirNoAeroporto(game, params);
const pedida = params.get('cena') ?? (natal && !pedidoFeito(game) ? 'quarto' : natal && !casaMontada(game) ? 'casa'
  : natal && !game.flag(CAMPAINHA) ? 'quarto' : noAeroporto);
// ?cena=viagem-de-carro&viagem=ida,renan,7 abre a estrada direto: o sentido
// (ida ou volta), quem dirige e a semente da rota. É depuração: no jogo quem
// faz o pedido é a porta do carro (`eventos/bebitoMobile/partida.ts`).
const viagem = params.get('viagem')?.split(',');
if (viagem) {
  const sentido: Sentido = SENTIDOS.find(s => s === viagem[0]) ?? 'ida';
  pedirViagem({ sentido, motorista: viagem[1] === 'renan' ? 'renan' : 'ari', semente: Number(viagem[2]) || 1 });
}
// (o `?aeroporto&mapa` começa do lado do carro, na garagem)
const entrada = params.get('entrada') ?? (noAeroporto === 'frente-da-casa' && !params.has('cena') ? 'do-carro' : noAeroporto && params.has('danca') && !params.has('cena') ? 'pesqueiro' : undefined);
// sem cena pedida o jogo continua de onde parou; sem progresso, começa na casa
const comecou = game.start(pedida, entrada);
// a conta na nuvem (docs/CONTA.md): só aparece com a configuração do Firebase,
// e nunca nas páginas de teste. `window.aristoryNuvem` é para os testes.
void comecou.then(() => {
  (window as unknown as { aristoryNuvem: unknown }).aristoryNuvem = ligarNuvem(game, textoNaAbertura);
});

// ?cena=estufa&treino=gotas liga o treino das gotas e das cartas do jardim: a
// rodada ainda não existe, e este é o jeito de VER as gotas caindo e a tela das
// três cartas com o sorteio de verdade. A estufa publica o treino; aqui só se
// aperta o botão, como os outros atalhos desta página.
if (params.get('treino') === 'gotas') {
  void comecou.then(() => {
    const raiz = (game as unknown as { current?: { world: { root: THREE.Object3D } } }).current;
    const treino = raiz?.world.root.userData.treinoDeGotas as (() => void) | undefined;
    treino?.();
  });
}

// ?cena=estufa&rodada=1 começa a rodada do jardim direto (sem a conversa com
// a Josefina); ?cena=estufa&jato=gota-gelada,poca monta a vitrine do jato, com
// as cartas pedidas na mão e três lagartejos parados na frente da dupla.
if (params.get('rodada') || params.get('jato') !== null) {
  void comecou.then(() => {
    const raiz = (game as unknown as { current?: { world: { root: THREE.Object3D } } }).current;
    const dados = raiz?.world.root.userData ?? {};
    const cartas = (params.get('cartas') ?? params.get('jato') ?? '').split(',').filter(Boolean);
    // &praga=preguipolvo troca os bichos da vitrine (a Água morna só aparece em bicho grande)
    const praga = params.get('praga') ?? undefined;
    if (params.get('jato') !== null) (dados.vitrineDoJato as ((c: string[], p?: string) => void) | undefined)?.(cartas, praga);
    else (dados.comecarRodada as ((c: string[]) => void) | undefined)?.(cartas);
  });
}

// ?zoom=5 aproxima a camera: serve para conferir o visual dos personagens
const zoom = Number(params.get('zoom'));
if (Number.isFinite(zoom) && zoom > 0) game.setZoom(zoom);

// ?em=-2,3 posiciona a dupla num ponto qualquer, util para retrato
const em = params.get('em')?.split(',').map(Number);
if (em && em.length === 2 && em.every(Number.isFinite)) {
  const olhar = Number(params.get('olhar'));
  game.debugPlace(em[0], em[1], Number.isFinite(olhar) ? olhar : Math.PI / 4);
}

// ?carro=38.2,-8 (e opcionalmente o giro, em radianos) estaciona o Bebito
// Mobile nesse ponto da cena, montado com a ficha do save. O carro só chega ao
// jogo pela quest do presente; este é o jeito de VER o modelo antes dela (e o
// de `scripts/zfighting.mjs` e `scripts/bebitoMobile.mjs` o acharem numa cena).
// `&semTeto` tira o teto (a casinha de boneca) e `&farois` acende as luzes.
// `?lambreta=x,z,giro`: a lambreta da Estella (com ela montada, de capacete) parada
// nesse ponto da cena, para o `scripts/lambreta.mjs` fotografar de todos os lados.
// Na estrada ela só aparece no encontro, e lá a câmera da conversa manda.
const lambreta = params.get('lambreta')?.split(',').map(Number);
if (lambreta && lambreta.length >= 2 && lambreta.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const veiculo = new LambretaDaEstella();
    mundo.add(mundo.place(veiculo.group, lambreta[0], 0, lambreta[1], Number.isFinite(lambreta[2]) ? lambreta[2] : 0));
    // parada, mas com a pilha balançando como na estrada (`distancia` 0: as rodas não giram)
    mundo.onUpdate((dt) => veiculo.update(dt, 0, params.has('conversando')));
    (window as unknown as { lambreta: LambretaDaEstella }).lambreta = veiculo;
  });
}
// `?kombi=x,z,giro`: a Kombi de sorvete do Mano parada nesse ponto, com ele ao volante,
// para o `scripts/kombi.mjs` fotografar (`&conversando` abre a janela de venda)
const kombi = params.get('kombi')?.split(',').map(Number);
if (kombi && kombi.length >= 2 && kombi.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const veiculo = new KombiDoMano();
    mundo.add(mundo.place(veiculo.group, kombi[0], 0, kombi[1], Number.isFinite(kombi[2]) ? kombi[2] : 0));
    mundo.onUpdate((dt) => veiculo.update(dt, 0, params.has('conversando')));
    (window as unknown as { kombi: KombiDoMano }).kombi = veiculo;
  });
}
// `?carrinho=x,z,giro`: o carrinho do Cookie parado nesse ponto, com ele espremido lá dentro, para o
// `scripts/carrinho.mjs` fotografar (`&conversando` tomba para o lado; `&oferecendo` estende a caixinha;
// `&andando=7` faz de conta que ele está a 7 m/s: as orelhas no vento, o catavento e a fumacinha;
// `&vazio` é o do estacionamento)
const carrinho = params.get('carrinho')?.split(',').map(Number);
if (carrinho && carrinho.length >= 2 && carrinho.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const veiculo = new CarrinhoDoCookie(params.has('vazio'));
    mundo.add(mundo.place(veiculo.group, carrinho[0], 0, carrinho[1], Number.isFinite(carrinho[2]) ? carrinho[2] : 0));
    const andando = Number(params.get('andando') ?? 0);
    if (params.has('oferecendo')) veiculo.oferecer(true);
    if (!params.has('vazio')) mundo.onUpdate((dt) => veiculo.update(dt, andando * dt, params.has('conversando')));
    (window as unknown as { carrinho: CarrinhoDoCookie }).carrinho = veiculo;
  });
}
// `?doisCavalos=x,z,giro`: o 2CV do Jean-Luc parado nesse ponto, com ele em pé no caixote, para o
// `scripts/doisCavalos.mjs` fotografar (`&conversando` vira a cabeça e adorna para o lado; `&raquete` levanta a
// raquete na janela; `&andando=7` faz de conta que ele está a 7 m/s; `&vazio` é o do estacionamento)
const doisCavalos = params.get('doisCavalos')?.split(',').map(Number);
if (doisCavalos && doisCavalos.length >= 2 && doisCavalos.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const veiculo = new DoisCavalosDoJeanLuc(params.has('vazio'));
    mundo.add(mundo.place(veiculo.group, doisCavalos[0], 0, doisCavalos[1], Number.isFinite(doisCavalos[2]) ? doisCavalos[2] : 0));
    const andando = Number(params.get('andando') ?? 0);
    if (params.has('raquete')) veiculo.raqueteNaJanela(true);
    if (!params.has('vazio')) mundo.onUpdate((dt) => veiculo.update(dt, andando * dt, params.has('conversando')));
    (window as unknown as { doisCavalos: DoisCavalosDoJeanLuc }).doisCavalos = veiculo;
  });
}
// `?golfe=x,z,giro`: o carrinho de golfe da Gina parado nesse ponto, com ela no banco e o pescoço pelo toldo, para o
// `scripts/carrinhoDeGolfe.mjs` fotografar (`&conversando` vira a cabeça; `&esticando` estica o pescoço até a
// janela com o carimbo na boca; `&andando=7` faz de conta que ele está a 7 m/s; `&vazio` é o do estacionamento)
const golfe = params.get('golfe')?.split(',').map(Number);
if (golfe && golfe.length >= 2 && golfe.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const veiculo = new CarrinhoDeGolfeDaGina(params.has('vazio'));
    mundo.add(mundo.place(veiculo.group, golfe[0], 0, golfe[1], Number.isFinite(golfe[2]) ? golfe[2] : 0));
    const andando = Number(params.get('andando') ?? 0);
    if (params.has('esticando')) veiculo.esticarAteAJanela(true);
    if (!params.has('vazio')) mundo.onUpdate((dt) => veiculo.update(dt, andando * dt, params.has('conversando')));
    (window as unknown as { golfe: CarrinhoDeGolfeDaGina }).golfe = veiculo;
  });
}
// `?conversivel=x,z,giro`: o conversível da Tia Liz parado nesse ponto, com ela ao volante e as três irmãs, para o
// `scripts/conversivel.mjs` fotografar (`&conversando` torce mais; `&andando=7` faz de conta que ele está a 7 m/s;
// `&vazio` é a versão estacionada)
const conversivel = params.get('conversivel')?.split(',').map(Number);
if (conversivel && conversivel.length >= 2 && conversivel.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const veiculo = new ConversivelDaTiaLiz(params.has('vazio'));
    mundo.add(mundo.place(veiculo.group, conversivel[0], 0, conversivel[1], Number.isFinite(conversivel[2]) ? conversivel[2] : 0));
    const andando = Number(params.get('andando') ?? 0);
    if (!params.has('vazio')) mundo.onUpdate((dt) => veiculo.update(dt, andando * dt, params.has('conversando')));
    (window as unknown as { conversivel: ConversivelDaTiaLiz }).conversivel = veiculo;
  });
}
// `?limusine=x,z,giro`: a limusine conversível da Valentina parada nesse ponto, com o Pietro ao volante e ela no sofá,
// para o `scripts/limusine.mjs` fotografar (`&conversando`; `&andando=7` faz de conta que ela está a 7 m/s; `&vazio` é
// a versão estacionada)
const limusine = params.get('limusine')?.split(',').map(Number);
if (limusine && limusine.length >= 2 && limusine.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const veiculo = new LimusineDaValentina(params.has('vazio'));
    mundo.add(mundo.place(veiculo.group, limusine[0], 0, limusine[1], Number.isFinite(limusine[2]) ? limusine[2] : 0));
    const andando = Number(params.get('andando') ?? 0);
    if (!params.has('vazio')) mundo.onUpdate((dt) => veiculo.update(dt, andando * dt, params.has('conversando')));
    (window as unknown as { limusine: LimusineDaValentina }).limusine = veiculo;
  });
}
// `?pavao=x,z,giro`: o Pietro, o pavão motorista da Valentina, parado nesse ponto, para o `scripts/limusine.mjs`
// fotografar de perto (`&leque` abre a cauda; `&volante` põe a pose de motorista)
const pavao = params.get('pavao')?.split(',').map(Number);
if (pavao && pavao.length >= 2 && pavao.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const bicho = new Pavao({ minX: -0.05, maxX: 0.05, minZ: -0.05, maxZ: 0.05 });
    bicho.entrarEmServico();
    if (params.has('leque')) bicho.abrirLeque(true);
    if (params.has('volante')) bicho.aoVolante = { volante: 0, olhar: 0 };
    mundo.add(mundo.place(bicho.group, pavao[0], 0, pavao[1], Number.isFinite(pavao[2]) ? pavao[2] : 0));
    mundo.onUpdate((dt) => bicho.update(dt));
    (window as unknown as { pavao: Pavao }).pavao = bicho;
  });
}
// `?rocco=x,z,giro`: o Rocco, o lobo capitão dos Dogões (o rival do Flynn), parado nesse ponto, para o
// `scripts/rocco.mjs` fotografar de perto (`&trote` corre no lugar; `&comFlynn` põe o Flynn do lado, para comparar)
const rocco = params.get('rocco')?.split(',').map(Number);
if (rocco && rocco.length >= 2 && rocco.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const giro = Number.isFinite(rocco[2]) ? rocco[2] : 0;
    const bichos: Flynn[] = [new Rocco({ minX: -0.05, maxX: 0.05, minZ: -0.05, maxZ: 0.05 })];
    if (params.has('comFlynn')) bichos.push(new Flynn({ minX: -0.05, maxX: 0.05, minZ: -0.05, maxZ: 0.05 }));
    bichos.forEach((bicho, i) => {
      bicho.entrarEmServico();
      if (params.has('trote')) bicho.naEstrada = { corrida: 0, trote: true, tocaAqui: 0, estica: 0 };
      // (o Flynn, quando vem junto, fica à direita do Rocco, no x dele)
      mundo.add(mundo.place(bicho.group, rocco[0] + i * Math.cos(giro) * 0.9, 0, rocco[1] - i * Math.sin(giro) * 0.9, giro));
      mundo.onUpdate((dt) => bicho.update(dt));
    });
    (window as unknown as { rocco: Rocco; flynnDoLado?: Flynn }).rocco = bichos[0] as Rocco;
    (window as unknown as { flynnDoLado?: Flynn }).flynnDoLado = bichos[1];
  });
}
// `?provador=x,z`: a turma do caderno de figurinos em fila a partir desse ponto, para o `scripts/figurinos.mjs`
const provador = params.get('provador')?.split(',').map(Number);
if (provador && provador.length >= 2 && provador.every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (mundo) montarProvador(mundo, provador[0], provador[1]);
  });
}
const carro = params.get('carro')?.split(',').map(Number);
if (carro && carro.length >= 2 && carro.slice(0, 2).every(Number.isFinite)) {
  void comecou.then(() => {
    const mundo = (game as unknown as { current?: { world: WorldBuilder } }).current?.world;
    if (!mundo) return;
    const bebito = new BebitoMobile(game.fichaDoBebitoMobile());
    const giro = Number.isFinite(carro[2]) ? carro[2] : 0;
    mundo.add(fundir(mundo.place(bebito.group, carro[0], 0, carro[1], giro)));
    mundo.blockBox(carro[0], carro[1], BEBITO_MOBILE.largura / 2 - 0.1, BEBITO_MOBILE.comprimento / 2 - 0.15, -giro);
    mundo.onUpdate((dt) => bebito.update(dt));
    if (params.has('semTeto')) bebito.mostrarTeto(false);
    if (params.has('farois')) bebito.acenderFarois(true);
    (window as unknown as { bebitoMobile: BebitoMobile }).bebitoMobile = bebito;
  });
}

// atalhos de depuracao no console do navegador. O `aristoryAudio` existe para
// scripts/musica.mjs renderizar a música num OfflineAudioContext: o .wav sai da
// mesma classe que toca no jogo, não de uma cópia.
(window as unknown as { jogo: Game }).jogo = game;
(window as unknown as { aristoryAudio: unknown }).aristoryAudio = { Musica, CLIMAS, EFEITOS };
// as peças que as cartas do jardim põem na estufa: o teste fotografa cada uma
(window as unknown as { aristoryPecasDoJardim: unknown }).aristoryPecasDoJardim = {
  espantalho, tabuasPregadas, cadeadoDePortao, toldoDeCanteiro, pimenteiras, aspersor, dioneia, cerquinha, picole,
};
// o catalogo por id, para o console e para os testes darem um item de verdade
// ao jogo em vez de inventarem uma ficha parecida
(window as unknown as { aristoryItens: unknown }).aristoryItens = Object.fromEntries(
  Object.values(ITENS).map((i) => [i.id, i]),
);
// os conjuntos inteiros do filtro Conjuntos (id do conjunto -> ids das peças), para os testes
(window as unknown as { aristoryConjuntosPorId: unknown }).aristoryConjuntosPorId = Object.fromEntries(
  CONJUNTOS.map((f) => [f.id, f.pecas.map((p) => p.id)]),
);
// as regras e a cartela do ateliê de tinta, para os testes
(window as unknown as { aristoryTintas: unknown }).aristoryTintas = {
  CARTELA_DE_TINTAS, podeTingir, temDetalhe, PRECO_DO_ATELIE, FLAG_DO_ATELIE,
};
// o que o vestiario do clube vende, na ordem da vitrine
(window as unknown as { aristoryModaPraia: unknown }).aristoryModaPraia = MODA_PRAIA;
// o que a boutique da Estella vende, fila por fila (as araras do térreo, as
// premium do mezanino, a vitrine de joias e a mesa de chapéus)
(window as unknown as { aristoryBoutique: unknown }).aristoryBoutique = [
  ...ARARAS_DA_ESTELLA.map((f) => ({ ...f, andar: 'terreo' })),
  ...PREMIUM_DA_ESTELLA.map((f) => ({ ...f, andar: 'mezanino' })),
  { ...JOIAS_DA_ESTELLA, andar: 'mezanino' },
  { ...CHAPEUS_DA_ESTELLA, andar: 'mezanino' },
].map((f) => ({ titulo: f.titulo, andar: f.andar, ids: f.pecas.map((p) => p.id) }));
// o acervo do quadro de memorias, para o teste conferir quantas pecas existem
// sem ter que contar os pontinhos da tela
(window as unknown as { aristoryMemorias: unknown }).aristoryMemorias = MEMORIAS.map(
  (m) => ({ id: m.id, titulo: m.titulo, trava: m.trava ?? null }),
);
// as pragas da estufa, para o `scripts/pragas.mjs` montar e fotografar as seis
// sem precisar que elas ja estejam numa cena — elas sao do minigame, que ainda
// nao existe, e peca que ninguem consegue OLHAR nao da para ajustar
(window as unknown as { aristoryPragas: unknown }).aristoryPragas = PRAGAS;
// a RECEITA do regador, pelo mesmo motivo: ele e a unica peca do jogo que muda
// de cara com as melhorias, e a unica forma de conferir que uma carta mexeu
// mesmo no modelo e montar as duas versoes lado a lado e medir
(window as unknown as { aristoryRegador: unknown }).aristoryRegador = regadorDeJardim;
// o kit do Halloween, pelo mesmo motivo: as peças do parque enfeitado montadas
// uma a uma, de perto, longe do resto do parque
(window as unknown as { aristoryHalloween: unknown }).aristoryHalloween = KIT_DO_HALLOWEEN;
// o Bebito Mobile, para o `scripts/bebitoMobile.mjs`: o carro ainda não está em
// cena nenhuma (ele chega pela quest do presente), e o teste o monta num
// lugar vazio para fotografar de todos os lados, medir e conferir a ficha
if (TESTE_DO_AEROPORTO) (window as unknown as { aristoryAeroporto: unknown }).aristoryAeroporto = { carpas: depuracaoDasCarpas, passoDoFinal: () => passoDoFinal(game), avesso: depuracaoDoAvesso, cogumelao: depuracaoDoCogumelao, vazio: depuracaoDoVazio, escuro: depuracaoDoEscuro, danca: depuracaoDaDanca, visita: depuracaoDaVisita, travessia: depuracaoDaTravessia, ritmo: ritmoDoAeroporto, destinos: depuracaoDosDestinos, chales: depuracaoDosChales, subida: depuracaoDaSubida, ofuro: depuracaoDoOfuro, pedido: { dep: depuracaoDoPedido, apresentados: Object.values(APRESENTADO), hoje: () => pedidoDeHoje(game), locais: LOCAIS, certo: () => numeroCerto(pedidoDeHoje(game)) }, aeroportinho: depuracaoDoAeroportinho, taxi: depuracaoDoTaxi, elenco: ELENCO, agendarChegada: agendarChegadaNoAeroporto, estacionamento: depuracaoDoEstacionamento };
(window as unknown as { aristoryBebitoMobile: unknown }).aristoryBebitoMobile = {
  BebitoMobile, BEBITO_MOBILE, FICHA_DE_FABRICA, CATALOGO_DO_CARRO, DEF_DAS_VAGAS, VAGAS_DO_CARRO,
  copiarFicha, normalizarFicha, fundir,
  // a quest do presente: as fases (flags) e o ritmo das cutscenes, que o teste acelera
  FASES_DO_PRESENTE, ritmoDoPresente, bebitoMobileNestaPagina, depuracaoDoCarroPorDentro,
  // a viagem de carro: o sorteio da rota, o pedido, e o que o teste mexe (a pressa e o piloto automático)
  gerarRota, eixoDaRota, pedirViagem, viagem: depuracaoDaViagem,
};
// o baralho do jardim JÁ NO FORMATO DA TELA, para o `scripts/gotas.mjs` montar
// uma mesa de cada raridade: o sorteio de verdade não garante uma lendária na
// tela, e uma moldura que ninguém vê é uma moldura que ninguém conferiu
(window as unknown as { aristoryCartas: unknown }).aristoryCartas = [...CARTAS, ...CONSOLOS].map(cartaNaTela);
// o baralho como o LIVRO desenha (sem os consolos), e a ordem dos lugares dele
// (para o `scripts/guardaRoupa.mjs`) o estúdio dos retratos de roupa
(window as unknown as { aristoryRetratos: unknown }).aristoryRetratos = { retratoNaHora, retratosNaFila, ITENS };
(window as unknown as { aristoryCartasNaTela: unknown }).aristoryCartasNaTela = () => CARTAS.map(cartaNaTela);
(window as unknown as { aristoryOrdemDoLivro: unknown }).aristoryOrdemDoLivro = () =>
  ordemDoLivro(CARTAS.map(cartaNaTela)).map((c) => c.nome);
