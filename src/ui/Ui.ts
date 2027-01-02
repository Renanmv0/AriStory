import type { SavedMemory } from '../core/SaveState';
import { SLOTS_ROUPA, type DadosDaCorrida, type DadosDaViagem, type ItemDef, type SlotRoupa, type Vaga, type VozDaFala } from '../core/types';
import type { SomNome } from '../audio/efeitos';
import { TelaDeCartas, escapar } from './telaDeCartas';
import { LivroDeCartas, TelaDoFim } from './livroDeCartas';
import { Arsenal } from './arsenal';
import { EscalaDoWalter, type ConteudoDaEscala } from './escalaDoWalter';
import { LojaDaJosefina } from './lojaDaJosefina';
import { Caderneta, type ConteudoDaCaderneta } from './caderneta';
import { CadernoDeFigurinos, type ConteudoDoCaderno } from './cadernoDeFigurinos';
import { PainelDeChaveiros, type ConteudoDosChaveiros } from './painelDeChaveiros';
import { retratoDoChaveiro } from '../world/chaveiros';
import { chaveiroPorId } from '../world/chaveirosData';
import type { CofreDeCodigos } from './appSecreto';
import { PainelDoQuintal, type ConteudoDoBau, type ConteudoDoComputador, type SaidaDoBau, type SaidaDoComputador } from './painelDoQuintal';
import { Apostila, type PedidoDaApostila } from './apostila';
import { BebitoBook, type PedidoDoBebitoBook, type ResultadoDoBebitoBook } from './bebitoBook';
import type { ResultadoDaApostila } from '../minigames/aula/tipos';
import type {
  AcaoNaLoja, BotaoDoPosicionador, CartaNaTela, ConteudoDaLoja, ConteudoDoArsenal, ConteudoDoLivro, ContextoDaEscolha,
  EstadoDoPosicionador, FimDoJardim, PainelDoJardim, SaidaDaLoja,
} from '../minigames/jardim/tela';
import type { MemoriaPintada } from '../world/memoriasData';
import type { ChessEngine } from '../entities/ChessEngine';
import { MesaDeXadrez, type ConviteDeXadrez, type FimDeXadrez } from './mesaDeXadrez';
import { MesaDaPortaria, type PainelDaPortaria } from './mesaDaPortaria';
import type { SecaoDoCardapio } from '../world/cardapioData';
import { retratoDoGrupo, type DesafianteDoQuadro } from '../world/adversariosData';
import { CONJUNTOS, PREMIOS_DA_ARENA, ehDeConjunto, fichaDoItem, type ConjuntoDeRoupa } from '../world/itens';

import { NOMES_COM_ROSTO, rostoDoElenco } from '../world/retratoDoElenco';
import './acabamento.css';
import './menu.css';
import './mochila.css';
import { comIcone, ICONES } from './icones';
import { Diario } from './diario';
import { marcarNoQuadro, montarOQuadro } from './quadroDeMemorias';
import { DESENHO_DA_ARGOLA, DESENHO_DAS_ONDAS, DESENHO_DA_PARTE, DESENHO_DO_CABIDE, DESENHO_DO_CADEADO, DESENHO_DO_CONJUNTO, DESENHO_DO_ESCUDO, vestirOMovel } from './moveis';
import { porRetrato, porRetratoDoConjunto, porRetratoDoItem } from '../world/retratoDeRoupa';
import type { TintaDaPeca } from '../world/tintas';
import { aprendeu, jaSabe } from './primeiraVez';
import { PainelDoAtelie, type ConteudoDoAtelie } from './atelie';

/** o cartão do topo do diário (`Ui.definirLembrete`) */
export interface LembreteDoDiario {
  icone: string;
  titulo: string;
  texto: string;
  /** uma listinha com ✓ (o dia 25 do Natal: o que já foi feito e o que falta), embaixo do texto */
  itens?: ReadonlyArray<{ texto: string; feito: boolean }>;
  /** a listinha só no diário: o cartãozinho do canto mostra o título e o texto (a lista de presentes do Natal, comprida) */
  itensSoNoDiario?: boolean;
  /**
   * o passo em meia dúzia de palavras, para o cartãozinho em tela pequena: com ele, no celular o cartão mostra só
   * isto e a última linha da listinha (inteiro ele tapava um terço da tela); o diário mostra tudo sempre
   */
  curto?: string;
}

/** preenche a listinha do lembrete (uma linha por item, ✓ no que já foi feito) e esconde quando não tem */
function preencherItens(lista: HTMLElement, l: LembreteDoDiario): void {
  lista.replaceChildren(...(l.itens ?? []).map((i) => {
    const li = document.createElement('span');
    li.className = i.feito ? 'feito' : '';
    li.textContent = `${i.feito ? '✓' : '•'} ${i.texto}`;
    return li;
  }));
  lista.hidden = !l.itens?.length;
}

/** o que o filtro de cima da lista do guarda-roupa mostra: tudo, uma parte do corpo ou os conjuntos */
type FiltroDoArmario = SlotRoupa | 'tudo' | 'conjuntos';

/**
 * O QUE O QUADRO SABE SOBRE OS PREMIOS, na hora em que ele abre.
 *
 * A tela nao le o save e nao escreve nele: ela pergunta e avisa. `batido` diz
 * se a partida contra aquele ja foi ganha, `resgatado` se a roupa ja foi
 * pegada, e `resgatar` e o clique — devolve `true` quando a peca de fato
 * entrou no guarda-roupa, e e isso que redesenha o papel.
 */
export interface PremiosDoQuadro {
  batido(id: string): boolean;
  resgatado(id: string): boolean;
  resgatar(id: string): boolean;
  /**
   * O PRÊMIO DO CAMPEÃO, o de ter batido todo mundo.
   *
   * - `fechado`: ainda falta alguém, ou falta pegar algum prêmio. O card conta
   *   quanto falta, porque meta escondida não convida ninguém a jogar;
   * - `aberto`: está tudo feito e o clique chama a festa;
   * - `pego`: a festa já aconteceu, e o card vira a foto de grupo.
   */
  campeao(): 'fechado' | 'aberto' | 'pego';
  /** o que ainda falta, para o card contar: [batidos, prêmios pegos, total] */
  progresso(): readonly [number, number, number];
}

/**
 * O `id` com que o quadro resolve quando alguém clica no Prêmio do Campeão.
 *
 * Ele não é um desafiante — é um recado para a cena: "a festa foi chamada".
 * Os dois sublinhados são de propósito, para nunca colidir com um id de bicho.
 */
export const CAMPEAO_DO_QUADRO = '__campeao';

/**
 * O nome de cada parte do corpo na tela, na ORDEM de `SLOTS_ROUPA`.
 *
 * Um lugar so: a mochila rotula as 6 vagas de vestimenta com isto, o armario
 * titula as divisoes do acervo com isto, e as duas telas nao tem como
 * discordar sobre qual vaga e a do tronco.
 */
const PARTES = ['Cabeça', 'Tronco', 'Pernas', 'Pés', 'Mãos', 'Acessório'];

/**
 * Dentro de cada parte do corpo, as peças em ORDEM ALFABÉTICA (pedido do
 * Renan): com sessenta peças, a ordem de chegada no save não dizia onde
 * procurar. Comparação em pt-BR, para o "Óculos escuros" cair junto do "O",
 * e não depois do "Z".
 */
const ALFABETO = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
function porNome(a: { nome: string }, b: { nome: string }): number {
  return ALFABETO.compare(a.nome, b.nome);
}

/** O desenho de cada parte do corpo (o filtro e a vaga vazia), na mesma ordem. */
const ICONE_DA_PARTE = ['🧢', '👕', '👖', '👟', '🧤', '💍'];

/**
 * A cor do quadradinho de uma peça no guarda-roupa: a mesma conta da amostra
 * das lojas (`cor ?? corBanho ?? amostra`), e um lilás claro de papel para a
 * peça que não pinta nada.
 */
function corDaPeca(item: ItemDef): string {
  const cor = item.tintaDoModelo ?? item.cor ?? item.corBanho ?? item.amostra;
  return cor === undefined ? '#efe8f6' : `#${cor.toString(16).padStart(6, '0')}`;
}

/** o jeito de dizer não na última opção de uma pergunta: é ela que o Esc escolhe (`recusar`) */
const RECUSA = /^(agora não|ainda não|melhor não|não\b|nada\b|nenhum|daqui a pouco|depois\b|deixa|levantar|sair\b|voltar\b|ficar mais|pensar mais|a gente vai pensar|cancelar|fechar|pronto$|tchau|chega\b|já deu)|depois$|por hoje$/i;

/**
 * Toda a interface em DOM sobre o canvas. O jogo fala com a UI so por estes
 * metodos; nenhum outro arquivo cria elemento de tela.
 */
export class Ui {
  private readonly boot: HTMLDivElement;
  private readonly card: HTMLDivElement;
  private readonly prompt: HTMLDivElement;
  private readonly dialogue: HTMLDivElement;
  private readonly dialogueWho: HTMLSpanElement;
  private readonly dialogueText: HTMLParagraphElement;
  private readonly next: HTMLSpanElement;
  private readonly toasts: HTMLDivElement;
  private readonly journal: HTMLDivElement;
  private readonly diario: Diario;
  private readonly lembreteDoDiario: HTMLDivElement;
  /** quem diz o lembrete do topo do diário (o próximo passo de um evento); `null` esconde o cartão */
  private lembrete: (() => LembreteDoDiario | null) | null = null;
  private readonly hints: HTMLDivElement;
  /** o cartãozinho do próximo passo no canto da tela: o mesmo lembrete do diário, sem abrir nada */
  private readonly proximoPasso: HTMLButtonElement;
  private proximoPassoLidoEm = -Infinity;
  private proximoPassoTexto = '';
  /** no celular ele fecha sozinho numa pílula: o tempo (ms) que ainda fica aberto, contado só à vista */
  private proximoPassoRestante = 0;
  private proximoPassoUltimo = 0;
  private readonly veil: HTMLDivElement;
  /** a dica que flutua em cima da peça apontada (ver `core/Apontador.ts`) */
  private readonly dica: HTMLDivElement;
  private readonly escolhas: HTMLDivElement;
  private readonly carga: HTMLDivElement;
  private readonly menu: HTMLDivElement;
  private readonly placar: HTMLDivElement;
  private readonly cesta: HTMLDivElement;
  private readonly visor: HTMLDivElement;
  /** a fala de agora é ACELERADA (o Noel ansioso): letra mais rápida e a caixa tremendo */
  private rapido = false;
  private readonly viagem: HTMLDivElement;
  private readonly corrida: HTMLDivElement;
  private readonly avisoDaViagem: HTMLDivElement;
  private readonly botaoDaViagemEl: HTMLButtonElement;
  private aoTocarNoBotaoDaViagem: (() => void) | null = null;
  private readonly horaCertaEl: HTMLDivElement;
  private readonly turno: HTMLDivElement;
  private readonly mochila: HTMLDivElement;
  private readonly armario: HTMLDivElement;
  private readonly boneco: HTMLCanvasElement;
  private readonly corpo: HTMLDivElement;
  private readonly acervo: HTMLDivElement;
  private readonly donoArmario: HTMLSpanElement;
  private readonly loja: HTMLDivElement;
  private readonly bonecoDaLoja: HTMLCanvasElement;
  private readonly vitrine: HTMLDivElement;
  /** a vitrine da aba de roupas de piscina, no guarda-roupa em modo vestiário */
  private readonly vitrineDaPiscina: HTMLDivElement;
  /** a coluna que ROLA no guarda-roupa: o filtro e as peças (o boneco fica parado) */
  private readonly listaDoArmario: HTMLDivElement;
  private readonly filtroDoArmario: HTMLDivElement;
  /** o ateliê de tingimento: um modo deste mesmo painel (`ui/atelie.ts`) */
  readonly atelie: PainelDoAtelie;
  private readonly slotsMao: HTMLDivElement;
  private readonly slotsVestivel: HTMLDivElement;
  private readonly dono: HTMLElement;
  private readonly descarte: HTMLElement;
  private readonly cardapio: HTMLDivElement;
  private readonly inscricoes: HTMLDivElement;
  private readonly fichasDoQuadro: HTMLDivElement;
  private readonly cardDoCampeao: HTMLDivElement;
  /**
   * A MESA DE XADREZ mora numa classe propria (`mesaDeXadrez.ts`), e nao aqui.
   *
   * Ela e a unica tela do jogo com uma PARTIDA dentro — turno, relogio da
   * adversaria, provocacao, fim de jogo —, e isso e um estado que nao tem nada
   * a ver com o resto da interface. A Ui continua sendo a unica porta de
   * entrada (o `abrirXadrez` esta logo abaixo); quem guarda o tabuleiro e ela.
   */
  private readonly mesaDeXadrez: MesaDeXadrez;
  /** a mesa da Portaria do Clube (`mesaDaPortaria.ts`): o HUD do dia inteiro na guarita */
  private readonly mesaPortaria: MesaDaPortaria;
  private readonly telaDeCartas: TelaDeCartas;
  private readonly livroDeCartas: LivroDeCartas;
  private readonly arsenal: Arsenal;
  private readonly escala: EscalaDoWalter;
  private readonly telaDoFim: TelaDoFim;
  private readonly lojaDaJosefina: LojaDaJosefina;
  private readonly painelDoQuintal: PainelDoQuintal;
  private readonly caderno: CadernoDeFigurinos;
  /** a coleção de chaveiros, que abre pelo mini slot da mochila */
  readonly chaveiros: PainelDeChaveiros;
  /** a caderneta de carimbos: o que fazer na região (`caderneta.ts`) */
  readonly caderneta: Caderneta;
  private readonly botaoDaCaderneta: HTMLButtonElement;
  private lidoOQueFazerEm = -Infinity;
  /** a tecla O, o botão do canto e o menu pedem a caderneta (o jogo monta o conteúdo) */
  onAbrirCaderneta: (() => void) | null = null;
  /** tocaram no mini slot da mochila */
  onAbrirChaveiros: (() => void) | null = null;
  /** a tecla C, o 📒 e o menu pedem o caderno de figurinos (o jogo monta o conteúdo) */
  onAbrirCaderno: (() => void) | null = null;
  /** a apostila da aula do Gatito: o livro de folhear (`apostila.ts`) */
  private readonly apostila: Apostila;
  /** o caderninho dos planos da barraca (`bebitoBook.ts`) */
  readonly bebitoBook: BebitoBook;
  private readonly posicionador: HTMLDivElement;
  private aoBotaoDoPosicionador: ((b: BotaoDoPosicionador) => void) | null = null;
  private readonly experiencia: HTMLDivElement;
  private readonly painelJardim: HTMLDivElement;
  /** o nivel que a barra mostrava, para saber quando ele SUBIU e piscar */
  private nivelNaBarra = -1;
  private readonly secoesDoCardapio: HTMLDivElement;
  /**
   * Quem espera o cardapio fechar; a cutscene da mesa segura nele. Resolve com
   * o ID do prato escolhido, ou `null` se a pessoa saiu sem pedir.
   */
  private fecharCardapioResolve: ((escolha: string | null) => void) | null = null;
  /** quem espera o quadro de inscrições fechar; a cena segura nele */
  private fecharQuadroResolve: ((escolha: string | null) => void) | null = null;
  /** o desafiante marcado no quadro, esperando o segundo clique */
  private desafianteMarcado: string | null = null;
  /** o prato marcado no cardapio, esperando o segundo clique */
  private pratoMarcado: string | null = null;
  private readonly memorias: HTMLDivElement;
  private readonly quadro: HTMLCanvasElement;
  /** o acervo do quadro e qual peca esta na moldura */
  private acervoDoQuadro: readonly MemoriaPintada[] = [];
  private naMoldura = 0;
  /** a volta do rAF que mantem a pintura viva */
  private pintura: number | null = null;
  private abriuEm = 0;
  /** vaga escolhida no toque, esperando o destino */
  private pegou: Vaga | null = null;
  /** categoria do item na pinça, para a trava saber o que recusar */
  private tipoNaPinca: string | undefined;
  /** o item na pinça é vestimenta funcional (patins)? só ela sai do corpo */
  private funcionalNaPinca = false;

  private advance: (() => void) | null = null;
  private escolher: ((i: number) => void) | null = null;
  private selecionada = 0;
  private typing: number | null = null;
  private cardTimer: number | null = null;

  /** chamado quando o jogador aperta o botao redondo no celular */
  onTouchAction: (() => void) | null = null;
  /** chamado quando o jogador aperta o botao de trocar de personagem */
  onTouchSwap: (() => void) | null = null;
  /** o botão da ajuda do par, na rodada do jardim */
  aoPedirAjuda: (() => void) | null = null;
  private readonly botaoAjuda: HTMLButtonElement;
  /** girar a camera no celular; -1 para um lado, 1 para o outro */
  onTouchGirar: ((dir: -1 | 1) => void) | null = null;
  /** botao de acao segurado no celular: carrega o lancamento do frisbee */
  onTouchHold: ((down: boolean) => void) | null = null;
  /** o jogador confirmou "recomecar do zero" no menu */
  onRestart: (() => void) | null = null;
  /** o backup do progresso: o código do save de agora (`core/codigoDoSave.ts`) */
  onCopiarProgresso: (() => Promise<string>) | null = null;
  /** restaurar um código colado; `false` se ele não for um save válido */
  onRestaurarProgresso: ((codigo: string) => Promise<boolean>) | null = null;
  /** ligar/desligar o som pelo menu */
  onToggleSom: (() => void) | null = null;
  /** o controle de volume do menu, de 0 a 100; `soltou` é a hora de tocar a amostra */
  onVolume: ((volume: number, soltou: boolean) => void) | null = null;
  /** a UI pede sons por aqui; o Game liga isto no motor de audio */
  som: ((nome: SomNome) => void) | null = null;

  /** o que a etiqueta da fala diz: no celular não existe clique nem tecla E */
  private get rotuloDeSeguir(): string { return document.body.classList.contains('touch-device') ? 'toque ▸' : 'clique / E ▸'; }

  private hintsTimer: number | null = null;

  constructor(root: HTMLElement) {
    const ui = document.createElement('div');
    ui.id = 'ui';
    ui.innerHTML = `
      <div class="veil"></div>
      <div class="visor-de-foto"><i class="canto c1"></i><i class="canto c2"></i><i class="canto c3"></i><i class="canto c4"></i><span class="rec"><i></i>REC</span><span class="info">ISO 400 · f/2.8 · 1/125</span><i class="foco"></i><span class="contador">0</span><div class="clarao"></div><div class="pilha"></div></div>
      <div class="dica-3d"></div>
      <div class="scene-card"><b></b><span></span></div>
      <div class="toasts"></div>
      <div class="hints">
        <div class="teclado"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> andar</div>
        <div class="teclado"><kbd>E</kbd> interagir</div>
        <div class="teclado"><kbd>T</kbd> trocar de personagem</div>
        <div class="teclado"><kbd>Q</kbd><kbd>R</kbd> girar a câmera <kbd>J</kbd> diário</div>
        <div class="teclado"><kbd>Esc</kbd> pausar</div>
        <div class="toque">${ICONES.dedo}arraste para andar</div>
        <div class="toque">${ICONES.estrela}interagir<i>·</i><b>☰</b>controles</div>
      </div>
      <button class="proximo-passo" aria-label="próximo passo"><span class="icon"></span><span class="corpo"><b></b><span class="texto"></span><span class="curto"></span><span class="itens" hidden></span></span><span class="seta">▸</span></button>
      <div class="carga"><div class="barra"></div><i class="zona"></i><i class="alvo"></i></div>
      <div class="placar"><b class="eu"></b><span class="nums"></span><b class="ele"></b></div>
      <div class="cesta-de-balas"><span class="icone">🎃</span><span class="bala">🍬</span><b class="nums">0</b><span class="meta">/25</span></div>
      <div class="painel-da-viagem"><span class="cor">❤</span><b class="nums">0</b><div class="trilho"><i class="feito"></i><span class="carrinho">🚙</span></div><span class="destino">🌳</span></div>
      <div class="painel-da-corrida"><b class="lugar">1º</b><span class="volta"></span><div class="trilho"><i></i><i></i><span class="eles">🐷</span><span class="nos">🛒</span></div><span class="destino">🏁</span></div>
      <div class="fala-da-corrida"><span class="icone"></span><span class="texto"></span></div>
      <div class="aviso-da-viagem"><span class="icone"></span><b class="texto"></b></div>
      <button class="botao-da-viagem" aria-label="Trocar de visão"><span class="icone"></span></button>
      <div class="turno">
        <div class="linha">
          <span class="relogio">3:00</span>
          <span class="grana">R$ 0</span>
          <span class="coracoes">💛 0</span>
        </div>
        <div class="bandeja"></div>
      </div>
      <div class="prompt"><span class="icon">✨</span><span class="label"></span><span class="key">E</span></div>
      <div class="dialogue"><span class="rosto-da-fala" aria-hidden="true"><img alt="" draggable="false"></span><span class="who"></span><p class="text"></p><div class="escolhas"></div><div class="hora-certa"><i class="zona"></i><i class="agulha"></i></div><span class="next">clique / E ▸</span></div>
      <div class="journal"><div class="sheet">
        <nav class="abas-do-diario" aria-label="capítulos"></nav>
        <button class="close fechar-x" title="Fechar (Esc)" aria-label="fechar"><span>Fechar</span>✕</button>
        <div class="capa"><div class="paginas"></div></div>
        <button class="folhear antes" aria-label="página anterior">‹</button>
        <button class="folhear depois" aria-label="próxima página">›</button>
        <p class="dica">toque numa foto para ler o que ficou escrito</p>
        <div class="lembrete" hidden><span class="icon"></span><div><b></b><p></p><span class="itens" hidden></span></div></div>
        <div class="ampliada" aria-hidden="true"></div>
      </div></div>
      <button class="menu-btn" aria-label="menu" title="Pausar (Esc)"><span></span><span></span><span></span></button>
      <button class="caderneta-btn"><i>${ICONES.carimbado}</i><b></b><kbd>O</kbd></button>
      <div class="alfinete"><b></b></div>
      <div class="menu"><div class="sheet">
        <header class="letreiro"><h2>AriStory</h2><p class="sub">um passeio pelos lugares da gente</p></header>
        <div class="correntes"><i></i><i></i></div>
        <div class="placa"><div class="rola">
        <div class="botoes">
          <button class="close">${comIcone('voltar', 'Voltar pro jogo')}</button>
          <div class="volume">
            <button class="som-btn" tabindex="-1"></button>
            <span class="nome">Volume</span>
            <span class="trilho"><input type="range" min="0" max="100" step="5" aria-label="Volume do jogo"></span>
            <output></output>
          </div>
          <button class="oquefazer-btn">${comIcone('oQueFazer', 'O que fazer')}</button>
          <button class="controles-btn">${comIcone('controles', 'Controles')}</button>
          <button class="caderno-btn">${comIcone('caderno', 'Caderno de figurinos')}</button>
          <button class="backup-btn">${comIcone('backup', 'Backup do progresso')}</button>
        </div>
        <div class="controles">
          <div class="no-teclado"><h3>No teclado</h3><ul>
            <li><span class="cruz"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>andar (as setas também)</span></li>
            <li><span class="qual"><kbd>E</kbd></span><span>interagir e avançar a fala (Enter e espaço também)</span></li>
            <li><span class="qual"><kbd>Esc</kbd></span><span>fechar a tela aberta ou dizer “agora não”; sem nada aberto, pausar</span></li>
            <li><span class="qual"><kbd>T</kbd></span><span>trocar de personagem</span></li>
            <li><span class="qual"><kbd>Q</kbd><kbd>R</kbd></span><span>girar a câmera</span></li>
            <li><span class="qual">${ICONES.mouse}</span><span>a rodinha aproxima e afasta a câmera</span></li>
            <li><span class="qual"><kbd>H</kbd></span><span>dar a mão para quem está com você</span></li>
            <li><span class="qual"><kbd>I</kbd><kbd>Tab</kbd></span><span>abrir a mochila</span></li>
            <li><span class="qual"><kbd>J</kbd></span><span>abrir o diário de memórias</span></li>
            <li class="so-com-caderneta"><span class="qual"><kbd>O</kbd></span><span>ver o que fazer no resort</span></li>
            <li class="so-com-caderno"><span class="qual"><kbd>C</kbd></span><span>abrir o caderno de figurinos</span></li>
            <li><span class="qual"><kbd>F</kbd></span><span>segurar para carregar o frisbee, e soltar no traço da barra</span></li>
          </ul></div>
          <div class="no-celular"><h3>No celular</h3><ul>
            <li><span class="qual">${ICONES.dedo}</span><span>arrastar: andar para onde o dedo puxar</span></li>
            <li><span class="qual"><i class="botao-redondo">${ICONES.estrela}</i></span><span>interagir (segure para carregar o frisbee)</span></li>
            <li><span class="qual"><i class="botao-redondo">${ICONES.trocar}</i></span><span>trocar de personagem</span></li>
            <li><span class="qual"><i class="botao-redondo">${ICONES.mochila}</i></span><span>abrir a mochila</span></li>
            <li><span class="qual"><i class="botao-redondo">${ICONES.diario}</i></span><span>abrir o diário</span></li>
            <li class="so-com-caderno"><span class="qual"><i class="botao-redondo">${ICONES.caderno}</i></span><span>abrir o caderno de figurinos</span></li>
            <li><span class="qual"><i class="botao-redondo">${ICONES.girarEsquerda}</i><i class="botao-redondo">${ICONES.girarDireita}</i></span><span>girar a câmera, no alto da tela</span></li>
          </ul></div>
          <div class="carinho">
            <h3>Os dois juntos</h3>
            <p>Perto do outro, sem nada por perto para interagir, o <span class="no-teclado"><kbd>E</kbd></span><span class="no-celular"><i class="botao-redondo">${ICONES.estrela}</i></span> vira carinho:</p>
            <ul>
              <li>${ICONES.beijo}<span>de frente um para o outro, um beijinho</span></li>
              <li>${ICONES.maos}<span>lado a lado, saem de mãos dadas, e a cada tanto sobe um coração</span></li>
            </ul>
            <p>Para soltar as mãos, é só apertar de novo.</p>
          </div>
          <button class="voltar">Voltar</button>
        </div>
        <div class="backup">
          <h3>Backup do progresso</h3>
          <p class="explica">Sem entrar na conta, o progresso fica só neste aparelho, e o navegador pode apagar sozinho (o Safari do iPhone limpa depois de uma semana sem abrir o jogo). De vez em quando, copie o código e guarde numa conversa com você mesmo ou nas notas.</p>
          <button class="copiar">${comIcone('copiar', 'Copiar o meu progresso')}</button>
          <button class="baixar">${comIcone('baixar', 'Baixar como arquivo')}</button>
          <p class="estado" aria-live="polite"></p>
          <h3>Restaurar um backup</h3>
          <textarea class="codigo" rows="3" spellcheck="false" autocomplete="off" placeholder="Cole aqui o código do backup (começa com ARISTORY)"></textarea>
          <button class="restaurar">${comIcone('recomecar', 'Restaurar este progresso')}</button>
          <p class="aviso">Isso troca o progresso deste aparelho pelo do código. O de agora fica guardado como cópia.</p>
          <button class="voltar">Voltar</button>
        </div>
        <div class="confirma">
          <h3>Recomeçar do zero?</h3>
          <p>Isso apaga o diário de memórias e leva os dois de volta pro começo, na casa do Ari.</p>
          <div class="linha">
            <button class="sim">Recomeçar</button>
            <button class="nao">Cancelar</button>
          </div>
        </div>
        </div>
        <button class="recomecar">${comIcone('recomecar', 'Recomeçar o jogo do zero')}</button>
        </div>
      </div></div>
      <div class="mochila"><div class="sheet">
        <header class="tampa">
          <h2>Mochila <span class="dono"></span></h2>
          <div class="quem" role="group" aria-label="de quem é a mochila"></div>
          <button class="close fechar-x" title="Fechar (Esc)" aria-label="fechar"><span>Fechar</span>✕</button>
        </header>
        <div class="ziper"></div>
        <div class="dentro">
          <h3>Na mão <small>toque para escolher o que fica na mão</small></h3>
          <div class="slots maos"></div>
          <h3>No corpo <small>roupa se troca no guarda-roupa</small></h3>
          <div class="slots vestiveis"></div>
        </div>
        <div class="bolso">
          <div class="ficha" aria-live="polite"><b class="nome"></b><p class="nota"></p>
            <div class="descarte">
              <button class="descartar">${comIcone('lixo', 'Descartar')}</button>
              <button class="descartar-sim">Descartar mesmo?</button>
            </div>
          </div>
          <div class="carteira"><b class="saldo">R$ 0</b><small>dos dois</small></div>
          <button class="linha-do-chaveiro" hidden><span class="mini-slot"></span><b></b><small></small></button>
        </div>
      </div></div>
      <div class="armario"><div class="sheet">
        <header class="topo">
          <h2><span class="titulo">Guarda-roupa</span> <span class="dono"></span></h2>
          <div class="quem" role="group" aria-label="quem está se vestindo"></div>
          <button class="close fechar-x" title="Fechar (Esc)" aria-label="fechar"><span>Fechar</span>✕</button>
        </header>
        <div class="abas" role="tablist">
          <button data-aba="vestir" role="tab">👕 Guarda-roupa</button>
          <button data-aba="piscina" role="tab"><span class="aba-segunda">🩳 Roupas de piscina</span></button>
        </div>
        <div class="mesa">
          <div class="prova">
            <div class="palco">
              <div class="moldura"><canvas class="boneco"></canvas><span class="girar" aria-hidden="true">⟲ arraste para girar</span><button class="gancho" hidden><i></i><span class="chaveirinho"></span><b>Chaveiro</b></button></div>
              <div class="traje" role="group" aria-label="como o boneco aparece">
                <button data-traje="banho" title="como fica na piscina">${DESENHO_DAS_ONDAS}<span>na piscina</span></button>
                <button data-traje="normal" title="como fica na rua">${DESENHO_DA_PARTE[1]}<span>na rua</span></button>
              </div>
              <p class="legenda"></p>
            </div>
            <div class="corpo"></div>
            <div class="ficha">
              <p class="saldo"></p>
              <b class="nome"></b>
              <small class="nota"></small>
              <span class="preco"></span>
              <button class="agir"></button>
              <p class="aviso"></p>
            </div>
            <div class="atelie-ficha"></div>
          </div>
          <div class="lista">
            <div class="filtro" role="tablist" aria-label="parte do corpo"></div>
            <h3 class="rotulo-acervo">O que você tem</h3>
            <div class="acervo"></div>
            <div class="vitrine-piscina"></div>
            <div class="atelie-cartaz" hidden></div>
            <div class="atelie-pecas" hidden></div>
            <div class="atelie-cartela" hidden></div>
          </div>
        </div>
        <p class="sub"></p>
      </div></div>
      <div class="armario loja"><div class="sheet">
        <header class="topo">
          <h2><span class="arara"></span></h2>
          <div class="quem" role="group" aria-label="quem está provando"></div>
          <button class="close fechar-x" title="Fechar (Esc)" aria-label="fechar"><span>Fechar</span>✕</button>
        </header>
        <div class="mesa">
          <div class="prova">
            <div class="palco">
              <div class="moldura"><canvas class="boneco"></canvas><span class="girar" aria-hidden="true">⟲ arraste para girar</span></div>
              <i class="cortina esquerda"></i><i class="cortina direita"></i><i class="sanefa"></i>
            </div>
            <div class="ficha">
              <p class="saldo"></p>
              <b class="nome"></b>
              <small class="nota"></small>
              <span class="preco"></span>
              <button class="comprar"></button>
              <p class="aviso"></p>
            </div>
          </div>
          <div class="lista"><div class="vitrine"></div></div>
        </div>
      </div></div>
      <div class="cardapio">
        <div class="papel">
          <button class="close fechar-x no-canto" title="Fechar (Esc)" aria-label="fechar"><span>Fechar</span>✕</button>
          <p class="casa">Restaurante do Clube</p>
          <h2>Cardápio</h2>
          <p class="sub">a gente lê tudo e pede o de sempre</p>
          <div class="secoes"></div>
          <p class="rodape">serviço não incluso · sorriso incluso</p>
          <button class="pedir" disabled>escolha um prato</button>
        </div>
      </div>
      <div class="quadro-de-inscricoes">
        <div class="tabua">
          <button class="close fechar-x no-canto" title="Fechar (Esc)" aria-label="fechar"><span>Fechar</span>✕</button>
          <p class="casa">Arena do Villa Lobos</p>
          <h2>Inscrições</h2>
          <p class="sub">quem quiser jogar, prega o papel aqui</p>
          <div class="campeao"></div>
          <div class="fichas"></div>
          <p class="rodape">a mesa é de todo mundo · cinco pontos</p>
          <button class="desafiar" disabled>escolha um adversário</button>
        </div>
      </div>
      <div class="escala-do-walter"></div>
      <div class="xadrez"></div>
      <div class="portaria"></div>
      <div class="experiencia"><span class="nv">Nv <b>0</b></span><span class="trilho"><i class="enchido"></i></span><span class="conta">0/5</span></div>
      <div class="painel-jardim"><span class="onda">Onda <b>1</b><small>/5</small></span><span class="tanque" title="água no regador"><i class="agua"></i><i class="marcas"></i><em>💧 <b>12</b></em></span><span class="canteiros" title="canteiros de pé">🌱 <b>8</b><small>/8</small></span></div>
      <button class="ajuda-do-par" aria-label="chamar o par para ajudar"><span class="anel" aria-hidden="true"></span><span class="rosto" aria-hidden="true">💦</span><span class="rotulo"><b class="nome"></b><small class="estado"></small></span><kbd>F</kbd></button>
      <div class="cartas-do-jardim"></div>
      <div class="livro-de-cartas"></div>
      <div class="livro-de-cartas arsenal"></div>
      <div class="fim-do-jardim"></div>
      <div class="loja-da-josefina"></div>
      <div class="painel-do-quintal"></div>
      <div class="caderno-de-figurinos"></div>
      <div class="painel-de-chaveiros"></div>
      <div class="apostila"></div>
      <div class="bebito-book"></div>
      <div class="posicionador" role="toolbar"></div>
      <div class="memorias"><div class="sheet">
        <button class="folhear antes" aria-label="memória anterior">‹</button>
        <button class="folhear depois" aria-label="próxima memória">›</button>
        <div class="parede"><div class="moldura"><canvas class="quadro"></canvas><h2></h2></div></div>
        <div class="bilhete"><p class="sub"></p><p class="legenda"></p></div>
        <div class="pontos"></div>
        <button class="close fechar-x" title="Fechar (Esc)" aria-label="fechar"><span>Fechar</span>✕</button>
      </div></div>
      <div class="caderneta"></div>
      <div class="touch">
        <button class="action-btn" aria-label="interagir">${ICONES.estrela}</button>
        <button class="swap-btn" aria-label="trocar de personagem">${ICONES.trocar}</button>
        <button class="bag-btn" aria-label="mochila">${ICONES.mochila}</button>
        <button class="journal-btn" aria-label="diário">${ICONES.diario}</button>
        <button class="caderno-touch" aria-label="caderno de figurinos">${ICONES.caderno}</button>
        <button class="girar-btn esq" aria-label="girar a câmera para a esquerda">${ICONES.girarEsquerda}</button>
        <button class="girar-btn dir" aria-label="girar a câmera para a direita">${ICONES.girarDireita}</button>
      </div>
    `;
    root.appendChild(ui);

    const boot = document.createElement('div');
    boot.className = 'boot';
    boot.innerHTML = `<h1>AriStory</h1><p>montando o mundo…</p>`;
    root.appendChild(boot);
    this.boot = boot;

    this.card = ui.querySelector('.scene-card')!;
    this.prompt = ui.querySelector('.prompt')!;
    this.dialogue = ui.querySelector('.dialogue')!;
    this.dialogueWho = ui.querySelector('.dialogue .who')!;
    this.dialogueText = ui.querySelector('.dialogue .text')!;
    this.next = ui.querySelector('.dialogue .next')!;
    this.toasts = ui.querySelector('.toasts')!;
    this.journal = ui.querySelector('.journal')!;
    this.diario = new Diario(this.journal);
    this.diario.aoVirar = () => this.som?.('folhear');
    this.lembreteDoDiario = ui.querySelector('.journal .lembrete')!;
    this.hints = ui.querySelector('.hints')!;
    this.proximoPasso = ui.querySelector('.proximo-passo')!;
    this.proximoPasso.addEventListener('click', (e) => {
      e.stopPropagation();
      const fechar = !this.proximoPasso.classList.contains('fechado');
      this.proximoPasso.classList.toggle('fechado', fechar);
      if (!fechar) this.proximoPassoRestante = 8000;
    });
    this.veil = ui.querySelector('.veil')!;
    this.dica = ui.querySelector('.dica-3d')!;
    this.escolhas = ui.querySelector('.escolhas')!;
    this.carga = ui.querySelector('.carga')!;
    this.menu = ui.querySelector('.menu')!;
    this.placar = ui.querySelector('.placar')!;
    this.cesta = ui.querySelector('.cesta-de-balas')!;
    this.visor = ui.querySelector('.visor-de-foto')!;
    this.viagem = ui.querySelector('.painel-da-viagem')!;
    this.corrida = ui.querySelector('.painel-da-corrida')!;
    this.avisoDaViagem = ui.querySelector('.aviso-da-viagem')!;
    this.botaoDaViagemEl = ui.querySelector('.botao-da-viagem')!;
    // (o toque no botão não vira joystick nem clique no mundo)
    for (const ev of ['pointerdown', 'touchstart', 'mousedown']) this.botaoDaViagemEl.addEventListener(ev, (e) => e.stopPropagation());
    this.botaoDaViagemEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.aoTocarNoBotaoDaViagem?.();
    });
    this.horaCertaEl = ui.querySelector('.dialogue .hora-certa')!;
    this.turno = ui.querySelector('.turno')!;
    this.mochila = ui.querySelector('.mochila')!;
    this.slotsMao = ui.querySelector('.mochila .maos')!;
    this.slotsVestivel = ui.querySelector('.mochila .vestiveis')!;
    this.dono = ui.querySelector('.mochila .dono')!;
    this.descarte = ui.querySelector('.mochila .descarte')!;
    this.armario = ui.querySelector('.armario')!;
    this.boneco = ui.querySelector('.armario .boneco')!;
    this.corpo = ui.querySelector('.armario .corpo')!;
    this.acervo = ui.querySelector('.armario .acervo')!;
    this.donoArmario = ui.querySelector('.armario .dono')!;
    this.loja = ui.querySelector('.loja')!;
    this.bonecoDaLoja = ui.querySelector('.loja .boneco')!;
    this.vitrine = ui.querySelector('.loja .vitrine')!;
    this.vitrineDaPiscina = ui.querySelector('.armario .vitrine-piscina')!;
    this.listaDoArmario = ui.querySelector('.armario .lista')!;
    this.filtroDoArmario = ui.querySelector('.armario .filtro')!;
    this.atelie = new PainelDoAtelie(this.armario);
    this.cardapio = ui.querySelector('.cardapio')!;
    this.inscricoes = ui.querySelector('.quadro-de-inscricoes')!;
    this.fichasDoQuadro = ui.querySelector('.quadro-de-inscricoes .fichas')!;
    this.cardDoCampeao = ui.querySelector('.quadro-de-inscricoes .campeao')!;
    this.mesaDeXadrez = new MesaDeXadrez(ui.querySelector('.xadrez')!);
    this.mesaPortaria = new MesaDaPortaria(ui.querySelector('.portaria')!);
    this.mesaPortaria.som = (nome) => this.som?.(nome);
    this.mesaPortaria.aoMudar = () => this.marcarTelaAberta();
    this.telaDeCartas = new TelaDeCartas(ui.querySelector('.cartas-do-jardim')!);
    this.telaDeCartas.som = (nome) => this.som?.(nome);
    this.livroDeCartas = new LivroDeCartas(ui.querySelector('.livro-de-cartas')!);
    this.livroDeCartas.som = (nome) => this.som?.(nome);
    this.arsenal = new Arsenal(ui.querySelector('.livro-de-cartas.arsenal')!);
    this.arsenal.som = (nome) => this.som?.(nome);
    this.escala = new EscalaDoWalter(ui.querySelector('.escala-do-walter')!);
    this.escala.som = (nome) => this.som?.(nome);
    this.telaDoFim = new TelaDoFim(ui.querySelector('.fim-do-jardim')!);
    this.telaDoFim.som = (nome) => this.som?.(nome);
    this.lojaDaJosefina = new LojaDaJosefina(ui.querySelector('.loja-da-josefina')!);
    this.lojaDaJosefina.som = (nome) => this.som?.(nome);
    this.painelDoQuintal = new PainelDoQuintal(ui.querySelector('.painel-do-quintal')!);
    this.painelDoQuintal.som = (nome) => this.som?.(nome);
    this.chaveiros = new PainelDeChaveiros(ui.querySelector('.painel-de-chaveiros')!);
    this.chaveiros.som = (nome) => this.som?.(nome);
    ui.querySelector('.linha-do-chaveiro')!.addEventListener('click', () => this.onAbrirChaveiros?.());
    ui.querySelector('.gancho')!.addEventListener('click', () => this.onAbrirChaveiros?.());
    this.caderneta = new Caderneta(ui.querySelector('.caderneta')!);
    this.caderneta.som = (nome) => this.som?.(nome);
    this.botaoDaCaderneta = ui.querySelector('.caderneta-btn')!;
    this.botaoDaCaderneta.addEventListener('click', () => { this.botaoDaCaderneta.blur(); this.onAbrirCaderneta?.(); });
    ui.querySelector('.menu .oquefazer-btn')!.addEventListener('click', () => { this.closeMenu(); this.onAbrirCaderneta?.(); });
    this.caderno = new CadernoDeFigurinos(ui.querySelector('.caderno-de-figurinos')!);
    this.caderno.som = (nome) => this.som?.(nome);
    this.apostila = new Apostila(ui.querySelector('.apostila')!);
    this.apostila.som = (nome) => this.som?.(nome);
    this.bebitoBook = new BebitoBook(ui.querySelector('.bebito-book')!);
    this.bebitoBook.som = (nome) => this.som?.(nome);
    this.posicionador = ui.querySelector('.posicionador')!;
    this.posicionador.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button[data-botao]');
      if (b) this.aoBotaoDoPosicionador?.(b.dataset.botao as BotaoDoPosicionador);
    });
    this.experiencia = ui.querySelector('.experiencia')!;
    this.painelJardim = ui.querySelector('.painel-jardim')!;
    this.botaoAjuda = ui.querySelector('.ajuda-do-par')!;
    this.botaoAjuda.addEventListener('click', () => this.aoPedirAjuda?.());
    this.secoesDoCardapio = ui.querySelector('.cardapio .secoes')!;
    this.memorias = ui.querySelector('.memorias')!;
    this.quadro = ui.querySelector('.memorias .quadro')!;

    this.dialogue.addEventListener('click', (e) => {
      // clique num botão de escolha não deve avançar a fala junto
      if ((e.target as HTMLElement).closest('.escolhas')) return;
      this.advance?.();
    });
    window.addEventListener('keydown', this.navegarEscolha);
    window.addEventListener('keydown', this.teclaDoMenu, true);
    // clicou com o mouse num botão que mora por cima do jogo: ele solta o foco, senão o próximo Enter o apertaria de novo
    ui.addEventListener('click', (e) => {
      const foco = document.activeElement as HTMLElement | null;
      if (e.detail > 0 && foco?.closest('.posicionador, .proximo-passo, .girar-btn, .touch')) foco.blur();
    });
    ui.querySelector('.journal .close')!.addEventListener('click', () => this.closeJournal());
    this.journal.addEventListener('click', (e) => {
      if (e.target === this.journal) this.closeJournal();
    });
    /**
     * O BOTAO DE ACAO E TOQUE **OU** SEGURADA, NUNCA OS DOIS.
     *
     * Ele estava fazendo as duas coisas no mesmo dedo: o `pointerdown` ja
     * apertava o `KeyF` (a carga do frisbee) e o `click`, no fim, disparava o
     * `KeyE` (interagir). Quem tocasse o botao para beber agua, ler o placar ou
     * olhar a sacola DENTRO da quadra dava, sem querer, um aperta-e-solta de
     * `F` — e a cena le solta abaixo de `CARGA_MINIMA` como passe simples. O
     * disco saia da mao a cada interacao, e com ele a sequencia de trocas.
     * Foi o Renan quem viu: "quero poder interagir sem soltar o frisbee".
     *
     * Agora o `pointerdown` so ARMA. Se o dedo sair antes de `SEGURAR`, foi
     * toque: vale interagir, e o `KeyF` nunca chega a ser apertado. Se passar
     * de `SEGURAR`, virou carga: o `KeyF` desce e, ao soltar, NAO interage —
     * senao a mesma segurada que lanca o disco ainda dispararia a interacao de
     * qualquer coisa que estivesse por perto.
     *
     * 200 ms fica logo acima dos 156 ms que a cena precisa para chegar em
     * `CARGA_MINIMA` (0,12 de 1,3 s), entao nao existe faixa morta entre "isto
     * foi um toque" e "isto foi uma carga de verdade".
     */
    const acao = ui.querySelector('.action-btn')!;
    const SEGURAR = 200;
    let armado = false;
    let virouCarga = false;
    let relogio: number | undefined;

    acao.addEventListener('pointerdown', () => {
      armado = true;
      virouCarga = false;
      relogio = window.setTimeout(() => {
        if (!armado) return;
        virouCarga = true;
        this.onTouchHold?.(true);
      }, SEGURAR);
    });
    acao.addEventListener('pointerup', () => {
      if (!armado) return;
      window.clearTimeout(relogio);
      armado = false;
      if (virouCarga) {
        virouCarga = false;
        this.onTouchHold?.(false);
        return;
      }
      if (this.dialogueOpen) this.advance?.();
      else this.onTouchAction?.();
    });
    /*
     * NO MODO DE EDIÇÃO DOS ENFEITES, O PRÓPRIO "Mexer no…" É BOTÃO no celular
     * (o CSS só liga o clique nele ali): é o texto que a pessoa está olhando, e
     * tocar nele faz o mesmo que o ✨.
     */
    ui.querySelector('.prompt')!.addEventListener('click', () => {
      if (!this.posicionador.classList.contains('editando') || !this.posicionador.classList.contains('show')) return;
      if (this.dialogueOpen) return;
      this.onTouchAction?.();
    });
    // dedo que escorrega para fora do botao NAO vale como toque: solta a carga
    // (se houver) e nao interage com nada
    for (const ev of ['pointercancel', 'pointerleave']) {
      acao.addEventListener(ev, () => {
        if (!armado) return;
        window.clearTimeout(relogio);
        armado = false;
        if (virouCarga) {
          virouCarga = false;
          this.onTouchHold?.(false);
        }
      });
    }
    ui.querySelector('.swap-btn')!.addEventListener('click', () => this.onTouchSwap?.());
    ui.querySelector('.girar-btn.esq')!.addEventListener('click', () => this.onTouchGirar?.(-1));
    ui.querySelector('.girar-btn.dir')!.addEventListener('click', () => this.onTouchGirar?.(1));
    ui.querySelector('.journal-btn')!.addEventListener('click', () => this.toggleJournal());
    ui.querySelector('.caderno-touch')!.addEventListener('click', () => {
      if (this.caderno.aberto) this.fecharCaderno();
      else this.onAbrirCaderno?.();
    });
    ui.querySelector('.menu .caderno-btn')!.addEventListener('click', () => {
      this.closeMenu();
      this.onAbrirCaderno?.();
    });
    ui.querySelector('.bag-btn')!.addEventListener('click', () => this.toggleMochila());
    ui.querySelector('.mochila .close')!.addEventListener('click', () => this.closeMochila());
    ui.querySelector('.armario .close')!.addEventListener('click', () => this.fecharArmario());
    this.armario.addEventListener('click', (e) => {
      if (e.target === this.armario) this.fecharArmario();
    });
    ui.querySelector('.loja .close')!.addEventListener('click', () => this.fecharLoja());
    this.loja.addEventListener('click', (e) => {
      if (e.target === this.loja) this.fecharLoja();
    });
    /*
     * UM OUVINTE SÓ NA VITRINE, e não um por peça: a grade é redesenhada a
     * cada prova e a cada compra, e registrar quatro ouvintes por redesenho é
     * como se acumula vazamento em painel que reabre. É o mesmo padrão do
     * tabuleiro de xadrez.
     */
    this.vitrine.addEventListener('click', (e) => {
      const peca = (e.target as HTMLElement).closest<HTMLElement>('.peca');
      if (peca?.dataset.id) this.onProvarPeca?.(peca.dataset.id);
    });
    ui.querySelector('.loja .comprar')!.addEventListener('click', () => this.onComprarPeca?.());
    // o guarda-roupa em modo vestiário: as abas, o traje do boneco, a
    // vitrine de piscina e o botão da ficha — um ouvinte só por grupo, pelo
    // mesmo motivo da vitrine da Estella
    this.armario.querySelector('.abas')!.addEventListener('click', (e) => {
      const aba = (e.target as HTMLElement).closest<HTMLElement>('[data-aba]')?.dataset.aba;
      if (aba === 'vestir' || aba === 'piscina') this.onTrocarAbaDoArmario?.(aba);
    });
    this.armario.querySelector('.traje')!.addEventListener('click', (e) => {
      const traje = (e.target as HTMLElement).closest<HTMLElement>('[data-traje]')?.dataset.traje;
      if (traje === 'banho' || traje === 'normal') this.onTrajeDoBoneco?.(traje);
    });
    this.vitrineDaPiscina.addEventListener('click', (e) => {
      const peca = (e.target as HTMLElement).closest<HTMLElement>('.produto');
      if (peca?.dataset.id) this.onProvarNaPiscina?.(peca.dataset.id);
    });
    this.armario.querySelector('.ficha .agir')!.addEventListener('click', () => this.onAgirNaPiscina?.());
    this.filtroDoArmario.addEventListener('click', (e) => {
      const parte = (e.target as HTMLElement).closest<HTMLElement>('[data-filtro]')?.dataset.filtro;
      if (parte) this.filtrarArmario(parte as FiltroDoArmario);
    });
    for (const movel of [this.armario, this.loja, this.mochila]) movel.querySelector('.quem')!.addEventListener('click', (e) => {
      const botao = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (botao && !botao.classList.contains('ativo')) this.onTrocarPessoaNoArmario?.();
    });
    ui.querySelector('.cardapio .pedir')!.addEventListener('click', () => {
      if (this.pratoMarcado) this.fecharCardapio(this.pratoMarcado);
    });
    ui.querySelector('.cardapio .close')!.addEventListener('click', () => this.fecharCardapio());
    ui.querySelector('.quadro-de-inscricoes .desafiar')!.addEventListener('click', () => {
      if (this.desafianteMarcado) this.fecharQuadro(this.desafianteMarcado);
    });
    ui.querySelector('.quadro-de-inscricoes .close')!
      .addEventListener('click', () => this.fecharQuadro());
    this.inscricoes.addEventListener('click', (e) => {
      if (e.target === this.inscricoes) this.fecharQuadro();
    });
    this.cardapio.addEventListener('click', (e) => {
      if (e.target === this.cardapio) this.fecharCardapio();
    });
    ui.querySelector('.memorias .close')!.addEventListener('click', () => this.fecharMemorias());
    ui.querySelector('.memorias .antes')!.addEventListener('click', () => this.folhear(-1));
    ui.querySelector('.memorias .depois')!.addEventListener('click', () => this.folhear(1));
    this.memorias.addEventListener('click', (e) => {
      if (e.target === this.memorias) this.fecharMemorias();
    });
    this.ligarGiroDoBoneco();
    // Descartar pede dois toques. Prêmio e compra voltam no guarda-roupa, mas
    // um sorvete ou um suco descartado num toque sem querer não volta.
    ui.querySelector('.mochila .descartar')!.addEventListener('click', () => {
      this.som?.('escolha');
      this.descarte.classList.add('confirmando');
    });
    ui.querySelector('.mochila .descartar-sim')!.addEventListener('click', () => {
      const de = this.pegou;
      this.pegou = null;
      this.tipoNaPinca = undefined;
      this.marcarPego(null);
      if (de) this.onDescartar?.(de);
    });
    this.mochila.addEventListener('click', (e) => {
      if (e.target === this.mochila) this.closeMochila();
    });
    // Delegação: as vagas são redesenhadas a cada mudança, então os ouvintes
    // ficam nos dois contêineres e não em cada botão.
    for (const caixa of [this.slotsMao, this.slotsVestivel]) {
      caixa.addEventListener('click', (e) => this.tocarVaga(e));
      caixa.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && !this.pegou) { const v = (e.target as HTMLElement).closest('.slot.cheio'); this.mostrarFicha(v ? this.endereco(v as HTMLElement) : null); } });
      caixa.addEventListener('pointerleave', () => { if (!this.pegou) this.mostrarFicha(null); });
      caixa.addEventListener('dragstart', (e) => this.comecarArrasto(e as DragEvent));
      caixa.addEventListener('dragover', (e) => this.arrastarSobre(e as DragEvent));
      caixa.addEventListener('dragleave', (e) => {
        (e.target as HTMLElement).closest('.slot')?.classList.remove('alvo');
      });
      caixa.addEventListener('drop', (e) => this.soltarArrasto(e as DragEvent));
      caixa.addEventListener('dragend', () => this.limparArrasto());
    }

    // menu: o "recomeçar" pede confirmação antes, senão um clique sem querer
    // apaga o diário inteiro
    ui.querySelector('.menu-btn')!.addEventListener('click', () => { (document.activeElement as HTMLElement | null)?.blur?.(); this.toggleMenu(); });
    ui.querySelector('.menu .som-btn')!.addEventListener('click', () => this.onToggleSom?.());
    const volume = ui.querySelector<HTMLInputElement>('.menu .volume input')!;
    volume.addEventListener('input', () => this.onVolume?.(volume.valueAsNumber, false));
    volume.addEventListener('change', () => this.onVolume?.(volume.valueAsNumber, true));
    ui.querySelector('.menu .controles-btn')!.addEventListener('click', () => {
      this.som?.('escolha');
      this.menu.classList.add('vendo-controles');
    });
    ui.querySelector('.menu .controles .voltar')!.addEventListener('click', () => {
      this.som?.('escolha');
      this.menu.classList.remove('vendo-controles');
    });
    ui.querySelector('.menu .close')!.addEventListener('click', () => this.closeMenu());
    this.ligarBackup(ui);
    ui.querySelector('.menu .recomecar')!.addEventListener('click', () => {
      this.menu.classList.add('perguntando');
    });
    ui.querySelector('.menu .nao')!.addEventListener('click', () => {
      this.menu.classList.remove('perguntando');
    });
    ui.querySelector('.menu .sim')!.addEventListener('click', () => {
      this.closeMenu();
      this.onRestart?.();
    });
    this.menu.addEventListener('click', (e) => {
      if (e.target === this.menu) this.closeMenu();
    });

    if (matchMedia('(hover: none)').matches) { document.body.classList.add('touch-device'); this.next.textContent = this.rotuloDeSeguir; }
    this.showHints();
  }

  // ----------------------------------------------------------------- backup

  /**
   * O BACKUP DO PROGRESSO no menu: copiar o código (ou baixar como arquivo) e
   * colar um código para restaurar. Restaurar pede um segundo toque, troca o
   * save (o de antes fica numa cópia) e recarrega a página.
   */
  private ligarBackup(ui: HTMLElement): void {
    const caixa = ui.querySelector<HTMLElement>('.menu .backup')!;
    const estado = caixa.querySelector<HTMLElement>('.estado')!;
    const codigo = caixa.querySelector<HTMLTextAreaElement>('.codigo')!;
    const restaurar = caixa.querySelector<HTMLButtonElement>('.restaurar')!;
    const avisar = (texto: string, erro = false): void => {
      estado.textContent = texto;
      estado.classList.toggle('erro', erro);
    };
    let confirmando = false;
    const desconfirmar = (): void => {
      confirmando = false;
      restaurar.innerHTML = comIcone('recomecar', 'Restaurar este progresso');
      restaurar.classList.remove('confirmando');
    };
    ui.querySelector('.menu .backup-btn')!.addEventListener('click', () => {
      this.som?.('escolha');
      avisar('');
      desconfirmar();
      this.menu.classList.add('vendo-backup');
    });
    caixa.querySelector('.voltar')!.addEventListener('click', () => {
      this.som?.('escolha');
      this.menu.classList.remove('vendo-backup');
    });
    caixa.querySelector('.copiar')!.addEventListener('click', async () => {
      const texto = await this.onCopiarProgresso?.();
      if (!texto) return;
      codigo.value = '';
      try {
        await navigator.clipboard.writeText(texto);
        avisar('Copiado! Cole numa conversa com você mesmo ou nas notas para guardar.');
      } catch {
        // sem permissão de área de transferência: o código aparece no campo, selecionado, para copiar à mão
        codigo.value = texto;
        codigo.select();
        avisar('Não deu para copiar sozinho: o código está no campo abaixo, é só copiar.');
      }
      this.som?.('confirma');
    });
    caixa.querySelector('.baixar')!.addEventListener('click', async () => {
      const texto = await this.onCopiarProgresso?.();
      if (!texto) return;
      const hoje = new Date();
      const dia = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([texto], { type: 'text/plain' }));
      link.download = `aristory-backup-${dia}.txt`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
      avisar('Arquivo baixado. Para restaurar, abra o arquivo e cole o texto aqui.');
    });
    codigo.addEventListener('input', desconfirmar);
    restaurar.addEventListener('click', async () => {
      if (!codigo.value.trim()) {
        avisar('Cole o código do backup no campo acima.', true);
        return;
      }
      // o primeiro toque só pergunta: restaurar troca o progresso deste aparelho
      if (!confirmando) {
        confirmando = true;
        restaurar.textContent = 'Toque de novo para restaurar';
        restaurar.classList.add('confirmando');
        return;
      }
      desconfirmar();
      const deu = await this.onRestaurarProgresso?.(codigo.value);
      if (deu) {
        avisar('Progresso restaurado! O jogo vai recomeçar daqui a pouco…');
        this.som?.('memoria');
      } else avisar('Esse código não é um backup do AriStory (ou veio cortado). Confira se copiou tudo.', true);
    });
  }

  // ----------------------------------------------------------------- menu

  get menuOpen(): boolean {
    return this.menu.classList.contains('show');
  }

  toggleMenu(): void {
    this.som?.('menu');
    if (this.menuOpen) this.closeMenu();
    else {
      this.closeJournal();
      this.closeMochila();
      this.menu.classList.add('show');
      this.pausaDesde = performance.now();
    }
    this.marcarTelaAberta();
  }

  /** o Esc sem nada aberto: o menu, com o "Voltar pro jogo" já em foco para o teclado */
  pausar(): void {
    if (this.menuOpen) return;
    this.toggleMenu();
    this.menu.querySelector<HTMLElement>('.close')!.focus({ preventScroll: true });
  }

  /** o Esc no menu: de uma parte dele para o menu, e do menu para o jogo */
  voltarNoMenu(): void {
    const partes = { 'vendo-controles': 'controles-btn', 'vendo-backup': 'backup-btn', 'vendo-conta': 'conta-btn', perguntando: 'recomecar' };
    const parte = (Object.keys(partes) as (keyof typeof partes)[]).find((p) => this.menu.classList.contains(p));
    if (!parte) { this.toggleMenu(); return; }
    this.som?.('escolha');
    this.menu.classList.remove(parte);
    this.menu.querySelector<HTMLElement>(`.${partes[parte]}`)?.focus({ preventScroll: true });
  }

  /** no menu, ↑ ↓ (ou W S) andam pelos botões e o E e o espaço apertam, como o Enter; no volume, ← → (ou A D) mudam e o E é o mudo */
  private teclaDoMenu = (e: KeyboardEvent): void => {
    if (!this.menuOpen || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).matches?.('textarea, input:not([type=range])')) return;
    const passo = ({ ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1, Tab: e.shiftKey ? -1 : 1 } as Record<string, number>)[e.code];
    const botoes = [...this.menu.querySelectorAll<HTMLButtonElement>('button:not(:disabled):not([tabindex="-1"]), textarea, .volume input')].filter((b) => b.offsetParent);
    const onde = botoes.indexOf(document.activeElement as HTMLButtonElement);
    const volume = document.activeElement?.closest('.volume') ? this.menu.querySelector<HTMLInputElement>('.volume input') : null;
    const lado = ({ ArrowRight: 10, KeyD: 10, ArrowLeft: -10, KeyA: -10 } as Record<string, number>)[e.code];
    if (volume && lado) {
      this.onVolume?.(Math.min(100, Math.max(0, volume.valueAsNumber + lado)), true);
    } else if (volume && ['KeyE', 'Space', 'Enter'].includes(e.code)) {
      if (!e.repeat) this.onToggleSom?.();
    } else if (passo) {
      const proximo = onde < 0 ? (passo > 0 ? 0 : botoes.length - 1) : (onde + passo + botoes.length) % botoes.length;
      botoes[proximo]?.focus();
    } else if ((e.code === 'KeyE' || e.code === 'Space') && onde >= 0) {
      if (!e.repeat) botoes[onde].click();
    } else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };

  /** quanto tempo (ms) o jogo já ficou parado no menu: a espera das cenas (`Game.wait`) desconta */
  get tempoEmPausa(): number { return this.pausaSomada + (this.menuOpen ? performance.now() - this.pausaDesde : 0); }
  private pausaDesde = 0;
  private pausaSomada = 0;

  closeMenu(): void {
    this.pausaSomada = this.tempoEmPausa;
    // o foco não fica num botão escondido, senão o próximo Enter apertaria ele
    if (this.menuOpen) (document.activeElement as HTMLElement | null)?.blur?.();
    this.menu.classList.remove('show');
    this.menu.classList.remove('perguntando');
    this.menu.classList.remove('vendo-controles');
    this.menu.classList.remove('vendo-backup');
    this.menu.classList.remove('vendo-conta');
    this.marcarTelaAberta();
  }

  /**
   * Com menu ou diário abertos os botões de toque somem: eles ficam por cima do
   * painel (vêm depois no DOM) e dava para apertar o ✨ sem querer por trás.
   */
  private marcarTelaAberta(): void {
    document.body.classList.toggle(
      'tela-aberta',
      this.menuOpen || this.journalOpen || this.mochilaOpen || this.armarioOpen ||
      this.memoriasOpen || this.cardapioOpen || this.xadrezOpen ||
      this.lojaOpen || this.quadroOpen || this.cartasOpen || this.livroOpen || this.fimOpen ||
      this.lojaJosefinaOpen || this.apostilaOpen || this.bebitoOpen || this.quintalOpen || this.mesaPortaria.aberta ||
      this.cadernoOpen || this.chaveiros.aberto || this.caderneta.aberta,
    );
  }

  /** Põe o controle do menu no volume que se ouve (0 é mudo: o alto-falante riscado). */
  setVolume(volume: number): void {
    const linha = this.menu.querySelector<HTMLElement>('.volume')!, botao = linha.querySelector<HTMLElement>('.som-btn')!, controle = linha.querySelector('input')!;
    const texto = volume ? `${volume}%` : 'mudo', rotulo = volume ? 'Desligar o som' : 'Ligar o som';
    botao.innerHTML = ICONES[volume === 0 ? 'mudo' : volume < 45 ? 'somBaixo' : 'som'];
    botao.title = rotulo;
    botao.setAttribute('aria-label', rotulo);
    controle.value = String(volume);
    controle.setAttribute('aria-valuetext', texto);
    linha.querySelector('output')!.textContent = texto;
    linha.style.setProperty('--volume', String(volume / 100));
    linha.classList.toggle('desligado', volume === 0);
  }

  /** As teclas no canto, por doze segundos, só na primeira vez neste aparelho (depois elas moram no menu). */
  showHints(): void {
    if (jaSabe('teclas')) { this.hints.classList.add('hide'); return; }
    this.hints.classList.remove('hide');
    if (this.hintsTimer) window.clearTimeout(this.hintsTimer);
    this.hintsTimer = window.setTimeout(() => { this.hints.classList.add('hide'); aprendeu('teclas'); }, 12000);
  }

  hideBoot(): void {
    this.boot.classList.add('gone');
    window.setTimeout(() => this.boot.remove(), 700);
  }

  /** Escurece (on=true) ou clareia a tela, resolvendo no fim da transicao. */
  /**
   * A cortina da troca de cena. `'digital'` é o clarão de tela de computador
   * (entrar e sair do laboratório): a classe entra ANTES de a cortina subir e
   * só sai depois que ela desceu, senão a cor troca no meio do esmaecer.
   */
  fade(on: boolean, estilo?: 'digital' | 'sono' | 'pisca'): Promise<void> {
    if (on) {
      this.veil.classList.toggle('digital', estilo === 'digital');
      this.veil.classList.toggle('sono', estilo === 'sono');
      this.veil.classList.toggle('pisca', estilo === 'pisca');
      // (as pálpebras nascem abertas: sem este quadro elas já apareceriam fechadas)
      if (estilo === 'pisca') void this.veil.offsetWidth;
    }
    this.veil.classList.toggle('on', on);
    // o sono é devagar (o `transition` do `.veil.sono` no CSS)
    const espera = this.veil.classList.contains('sono') ? 1700 : this.veil.classList.contains('pisca') ? 170 : 360;
    return new Promise((resolve) =>
      window.setTimeout(() => {
        if (!on) this.veil.classList.remove('digital', 'sono', 'pisca');
        resolve();
      }, espera),
    );
  }

  /**
   * A DICA EM CIMA DA PEÇA APONTADA: `x`/`y` em pixels de tela, já convertidos
   * do mundo pelo apontador. `null` esconde.
   */
  mostrarDica(texto: string | null, x = 0, y = 0): void {
    if (!texto) {
      this.dica.classList.remove('show');
      return;
    }
    if (this.dica.textContent !== texto) this.dica.textContent = texto;
    this.dica.style.left = `${Math.round(x)}px`;
    this.dica.style.top = `${Math.round(y)}px`;
    this.dica.classList.add('show');
  }

  // ------------------------------------------------------------ cartao cena
  sceneCard(name: string, subtitle = ''): void {
    this.card.querySelector('b')!.textContent = name;
    this.card.querySelector('span')!.textContent = subtitle;
    this.card.classList.add('show');
    if (this.cardTimer) window.clearTimeout(this.cardTimer);
    this.cardTimer = window.setTimeout(() => this.card.classList.remove('show'), 2600);
  }

  // ---------------------------------------------------------------- prompt
  showPrompt(icon: string, label: string): void {
    const antes = this.prompt.querySelector('.label')!.textContent;
    this.prompt.querySelector('.icon')!.textContent = icon;
    this.prompt.querySelector('.label')!.textContent = label;
    // a gotinha toca quando o prompt entra ou troca de alvo, não a cada quadro
    if (!this.prompt.classList.contains('show') || antes !== label) this.som?.('prompt');
    this.prompt.classList.add('show');
  }

  hidePrompt(): void {
    this.prompt.classList.remove('show');
  }

  /** Placar do minigame, no alto da tela. `null` esconde. */
  showPlacar(dados: { eu: string; ele: string; meus: number; dele: number } | null): void {
    if (!dados) {
      this.placar.classList.remove('show');
      return;
    }
    this.placar.querySelector('.eu')!.textContent = dados.eu;
    this.placar.querySelector('.ele')!.textContent = dados.ele;
    this.placar.querySelector('.nums')!.textContent = `${dados.meus} × ${dados.dele}`;
    this.placar.classList.add('show');
  }

  /**
   * A CESTA DE BALAS da caça de doces ou travessuras (o especial de
   * Halloween): a abóbora, a bala e "7/25", no alto. Quando o número sobe,
   * ela dá um pulinho. `null` esconde.
   */
  mostrarCesta(dados: { balas: number; meta: number } | null): void {
    if (!dados) {
      this.cesta.classList.remove('show');
      return;
    }
    const nums = this.cesta.querySelector('.nums') as HTMLElement;
    const antes = Number(nums.textContent ?? '0');
    nums.textContent = String(dados.balas);
    (this.cesta.querySelector('.meta') as HTMLElement).textContent = `/${dados.meta}`;
    this.cesta.classList.toggle('cheia', dados.balas >= dados.meta);
    this.cesta.classList.add('show');
    if (dados.balas > antes) {
      this.cesta.classList.remove('pulo');
      void this.cesta.offsetWidth;
      this.cesta.classList.add('pulo');
    }
  }

  /**
   * O VISOR DA SESSÃO DE FOTOS: as quatro cantoneiras da câmera, o REC
   * piscando, a linha do ISO e o quadradinho do foco no meio. Por cima de tudo
   * menos da fala, e sem pegar clique (a fala avança no clique). Desligar leva
   * junto a pilha de fotos do canto.
   */
  visorDeFoto(ligado: boolean): void {
    this.visor.classList.toggle('show', ligado);
    // no celular, os botões de girar e os do lado (a dupla está presa na cena) saem da frente do visor
    this.visor.parentElement?.classList.toggle('com-visor', ligado);
    if (!ligado) {
      this.visor.querySelector('.pilha')!.innerHTML = '';
      this.visor.querySelector('.contador')!.textContent = '0';
    }
  }

  /**
   * O CLIQUE: o clarão branco do flash, o foco apertando, e a foto (a tela de
   * verdade, `url`) entrando na pilha de polaroides do canto, cada uma
   * tortinha para um lado. Guarda as seis últimas.
   */
  baterFotoNoVisor(url: string): void {
    const clarao = this.visor.querySelector('.clarao') as HTMLElement;
    clarao.classList.remove('flash');
    void clarao.offsetWidth;
    clarao.classList.add('flash');
    const foco = this.visor.querySelector('.foco') as HTMLElement;
    foco.classList.remove('aperta');
    void foco.offsetWidth;
    foco.classList.add('aperta');
    const contador = this.visor.querySelector('.contador') as HTMLElement;
    const n = Number(contador.textContent ?? '0') + 1;
    contador.textContent = String(n);
    const pilha = this.visor.querySelector('.pilha') as HTMLElement;
    const foto = document.createElement('div');
    foto.className = 'polaroide';
    foto.style.setProperty('--giro', `${((n * 37) % 15) - 7}deg`);
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    foto.appendChild(img);
    pilha.appendChild(foto);
    while (pilha.children.length > 6) pilha.firstElementChild!.remove();
  }

  /** O PAINEL DA CORRIDA DE CARRINHO: o lugar (com um pulinho quando muda), a volta e os dois no trilho até a bandeirada */
  painelDaCorrida(dados: DadosDaCorrida | null): void {
    const el = this.corrida, fala = el.nextElementSibling as HTMLElement; fala.classList.toggle('show', !!dados?.fala); this.avisoDaViagem.classList.toggle('na-corrida', !!dados);
    if (dados?.fala) { const [i, x] = fala.children; if (x.textContent !== dados.fala) { x.textContent = dados.fala; i.textContent = dados.quemFala ?? '📢'; fala.classList.remove('nova'); void fala.offsetWidth; fala.classList.add('nova'); } }
    if (!dados) { if (el.classList.contains('show')) this.avisoDaViagem.classList.remove('show'); el.classList.remove('show'); return; }
    const lugar = el.querySelector('.lugar') as HTMLElement, texto = dados.naFrente ? '1º' : '2º';
    if (lugar.textContent !== texto) { lugar.textContent = texto; el.classList.toggle('atras', !dados.naFrente); el.classList.remove('pulo'); void el.offsetWidth; el.classList.add('pulo'); }
    const volta = `Volta ${dados.volta} de ${dados.voltas}`, v = el.querySelector('.volta') as HTMLElement; if (v.textContent !== volta) v.textContent = volta;
    for (const [q, k] of [['.nos', dados.eu], ['.eles', dados.eles]] as const) (el.querySelector(q) as HTMLElement).style.left = `${(Math.max(0, Math.min(1, k)) * 100).toFixed(1)}%`;
    el.classList.add('show'); this.avisar(dados);
  }

  /** o aviso grande do meio da tela (a viagem e a corrida) */
  private avisar(dados: { aviso?: string; icone?: string; tom?: string }): void {
    const aviso = dados.aviso ?? '';
    const texto = this.avisoDaViagem.querySelector('.texto') as HTMLElement;
    if (aviso) {
      if (texto.textContent !== aviso) texto.textContent = aviso;
      const icone = this.avisoDaViagem.querySelector('.icone') as HTMLElement;
      if (icone.textContent !== (dados.icone ?? '')) icone.textContent = dados.icone ?? '';
      this.avisoDaViagem.dataset.tom = dados.tom ?? 'atencao';
    }
    this.avisoDaViagem.classList.toggle('show', aviso !== '');
  }

  /**
   * O PAINEL DA VIAGEM DE CARRO: no alto, os corações pegos e o carrinho
   * andando no trilho até o destino; no meio da tela, o aviso do que a pista
   * pede agora (some quando o texto vem vazio). O coração dá um pulinho
   * quando o número sobe. `null` esconde os dois.
   */
  painelDaViagem(dados: DadosDaViagem | null): void {
    if (!dados) {
      this.viagem.classList.remove('show');
      this.avisoDaViagem.classList.remove('show');
      return;
    }
    const nums = this.viagem.querySelector('.nums') as HTMLElement;
    const antes = Number(nums.textContent ?? '0');
    if (antes !== dados.coracoes) nums.textContent = String(dados.coracoes);
    const k = Math.max(0, Math.min(1, dados.progresso));
    (this.viagem.querySelector('.feito') as HTMLElement).style.width = `${(k * 100).toFixed(1)}%`;
    (this.viagem.querySelector('.carrinho') as HTMLElement).style.left = `${(k * 100).toFixed(1)}%`;
    const destino = this.viagem.querySelector('.destino') as HTMLElement;
    if (destino.textContent !== dados.destino) destino.textContent = dados.destino;
    this.viagem.classList.add('show');
    if (dados.coracoes > antes) {
      this.viagem.classList.remove('pulo');
      void this.viagem.offsetWidth;
      this.viagem.classList.add('pulo');
    }
    this.avisar(dados);
  }

  /**
   * O BOTÃO DA VIAGEM (o 👀 da visão do passageiro, sempre na tela durante a
   * viagem): `null` esconde. `ativo` o deixa marcado (a visão de dentro está ligada).
   */
  mostrarBotaoDaViagem(dados: { icone: string; rotulo: string; ativo: boolean } | null, aoTocar?: () => void): void {
    this.aoTocarNoBotaoDaViagem = aoTocar ?? null;
    if (!dados) {
      this.botaoDaViagemEl.classList.remove('show');
      return;
    }
    (this.botaoDaViagemEl.querySelector('.icone') as HTMLElement).textContent = dados.icone;
    this.botaoDaViagemEl.setAttribute('aria-label', dados.rotulo);
    this.botaoDaViagemEl.title = dados.rotulo;
    this.botaoDaViagemEl.classList.toggle('ativo', dados.ativo);
    this.botaoDaViagemEl.classList.add('show');
  }

  /**
   * A HORA CERTA: o mini-jogo de reflexo das travessuras (o Halloween). A
   * fala fica na caixa de sempre, e embaixo dela uma barra com a faixa certa
   * e uma agulha que vai e volta; quem joga aperta E (ou toca a caixa) para
   * parar a agulha. Resolve com o acerto, de 1 (no meio da faixa) a 0 (longe
   * dela), depois de mostrar onde parou.
   *
   * A agulha anda no relógio da PAREDE (`requestAnimationFrame`): é o tempo
   * que o dedo de quem joga sente, e não o do jogo.
   */
  horaCerta(texto: string, speaker = '', opts: { periodo?: number; zona?: number } = {}): Promise<number> {
    const periodo = opts.periodo ?? 1.5;
    const zona = opts.zona ?? 0.08;
    return new Promise((resolve) => {
      this.dialogueWho.textContent = speaker;
      this.dialogueWho.style.display = speaker ? '' : 'none';
      this.pintarVoz(speaker);
      this.dialogue.classList.add('show');
      this.type(texto);
      this.next.textContent = document.body.classList.contains('touch-device') ? 'na hora certa: toque ▸' : 'na hora certa: E / clique ▸';
      const barra = this.horaCertaEl;
      const faixa = barra.querySelector('.zona') as HTMLElement;
      const agulha = barra.querySelector('.agulha') as HTMLElement;
      // a faixa certa cai num lugar diferente a cada vez, longe das pontas
      const alvo = 0.25 + Math.random() * 0.5;
      faixa.style.left = `${(alvo - zona) * 100}%`;
      faixa.style.width = `${zona * 200}%`;
      barra.classList.remove('certa', 'errou');
      barra.classList.add('show');
      const t0 = performance.now();
      let pos = 0;
      let rodando = true;
      const andar = (): void => {
        if (!rodando) return;
        const fase = ((performance.now() - t0) / 1000 / periodo) % 2;
        pos = fase < 1 ? fase : 2 - fase;
        agulha.style.left = `${pos * 100}%`;
        requestAnimationFrame(andar);
      };
      requestAnimationFrame(andar);
      this.advance = () => {
        if (!rodando) return;
        if (this.typing !== null) {
          // a fala ainda escrevendo: o toque só completa o texto
          window.clearInterval(this.typing);
          this.typing = null;
          this.dialogueText.textContent = texto;
          return;
        }
        rodando = false;
        const d = Math.abs(pos - alvo);
        const acerto = d <= zona ? 1 - (d / zona) * 0.25 : Math.max(0, 0.75 - ((d - zona) / (zona * 3)) * 0.75);
        barra.classList.add(d <= zona ? 'certa' : 'errou');
        this.som?.(d <= zona ? 'confirma' : 'escolha');
        window.setTimeout(() => {
          barra.classList.remove('show', 'certa', 'errou');
          this.next.textContent = this.rotuloDeSeguir;
          this.dialogue.classList.remove('show');
          this.advance = null;
          resolve(acerto);
        }, 750);
      };
    });
  }

  /**
   * O PAINEL DO TURNO do Mania de Churrasco. `null` esconde.
   *
   * O `placar` nao servia: ele e "eu x ele", de partida entre dois. Aqui sao
   * tres numeros que mudam o tempo todo (relogio, dinheiro, coracoes) e uma
   * BANDEJA, que e a informacao mais importante da tela — o jogador precisa
   * saber o que esta carregando sem olhar para o boneco.
   *
   * A bandeja e redesenhada por inteiro a cada chamada porque ela tem no maximo
   * tres vagas: diffar tres `<i>` custaria mais linhas do que refazer.
   */
  showTurno(dados: {
    tempo: number;
    dinheiro: number;
    coracoes: number;
    bandeja: readonly { icone: string; titulo: string }[];
  } | null): void {
    if (!dados) {
      this.turno.classList.remove('show');
      return;
    }
    this.turno.classList.add('show');
    const seg = Math.max(0, Math.ceil(dados.tempo));
    const mm = Math.floor(seg / 60);
    const ss = `${seg % 60}`.padStart(2, '0');
    const relogio = this.turno.querySelector('.relogio') as HTMLElement;
    relogio.textContent = `${mm}:${ss}`;
    // o relogio fica vermelho no ultimo meio minuto: e o unico aviso de que a
    // porta vai fechar, e ele tem que dar para ver sem ler
    relogio.classList.toggle('acabando', seg <= 30);
    (this.turno.querySelector('.grana') as HTMLElement).textContent = `R$ ${dados.dinheiro}`;
    (this.turno.querySelector('.coracoes') as HTMLElement).textContent = `💛 ${dados.coracoes}`;

    const bandeja = this.turno.querySelector('.bandeja') as HTMLElement;
    bandeja.innerHTML = '';
    for (const vaga of dados.bandeja) {
      const el = document.createElement('i');
      el.textContent = vaga.icone;
      el.title = vaga.titulo;
      bandeja.appendChild(el);
    }
    bandeja.classList.toggle('vazia', dados.bandeja.length === 0);
  }

  /**
   * Barra de forca do lancamento. `null` esconde.
   *
   * `alvo` e onde na barra o parceiro esta: sem ele a barra so enche, e a
   * pessoa nao tem como saber quanta forca e a certa. A faixa em volta e a
   * zona do passe perfeito, e a largura dela tem que bater com a da cena.
   */
  showCharge(valor: number | null, alvo?: number | null, zona = 0.06): void {
    if (valor === null) {
      this.carga.classList.remove('show');
      return;
    }
    this.carga.classList.add('show');
    const barra = this.carga.querySelector('.barra') as HTMLDivElement;
    barra.style.width = `${Math.max(0, Math.min(1, valor)) * 100}%`;

    const marca = this.carga.querySelector('.alvo') as HTMLElement;
    const faixa = this.carga.querySelector('.zona') as HTMLElement;
    // fora da barra o alvo nao existe: e o caso de mirar para a grade que esta
    // logo ali, em que nenhuma carga alcanca o parceiro
    const vale = alvo != null && alvo > 0.02 && alvo < 0.99;
    marca.style.display = vale ? 'block' : 'none';
    faixa.style.display = vale ? 'block' : 'none';
    if (!vale) {
      // sem alvo nao ha zona certa: a moldura dourada tem que sair junto
      this.carga.classList.remove('certa');
      return;
    }
    const em = (v: number): string => `calc(3px + (100% - 6px) * ${Math.max(0, Math.min(1, v))})`;
    marca.style.left = em(alvo);
    faixa.style.left = em(alvo - zona);
    faixa.style.right = `calc(3px + (100% - 6px) * ${1 - Math.max(0, Math.min(1, alvo + zona))})`;
    const dentro = Math.abs(valor - alvo) <= zona;
    this.carga.classList.toggle('certa', dentro);
  }

  // ---------------------------------------------------------------- toasts
  toast(text: string, icon = '💛'): void {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${icon}</span><span></span>`;
    el.querySelector('span:last-child')!.textContent = text;
    this.toasts.appendChild(el);
    window.setTimeout(() => el.classList.add('fade'), 2600);
    window.setTimeout(() => el.remove(), 3200);
  }

  // --------------------------------------------------------------- dialogo
  get dialogueOpen(): boolean {
    return this.dialogue.classList.contains('show');
  }

  /**
   * As vozes do jogo (`characters/vozes.ts`): o Game entrega no começo. A Ui
   * não importa os personagens — só recebe nome e cor.
   */
  vozes: ReadonlyArray<VozDaFala> = [];

  /**
   * O ROSTINHO de quem fala, do lado do nome (`rostoDoElenco`: o modelo de verdade, fotografado uma vez). A primeira foto de cada um é
   * tirada DEPOIS de a fala aparecer, para o texto nunca esperar por ela; quem não é do elenco (um narrador, a voz do orelhão) fica sem.
   */
  private mostrarRosto(quem: string): void {
    const d = this.dialogue, img = d.querySelector<HTMLImageElement>('.rosto-da-fala img')!;
    const nome = NOMES_COM_ROSTO.includes(quem) ? quem : NOMES_COM_ROSTO.find((n) => quem.startsWith(`${n} `)) ?? '';
    d.dataset.rosto = nome;
    const por = (fonte: string): void => {
      if (d.dataset.rosto !== nome) return;
      if (img.getAttribute('src') !== fonte) img.src = fonte;
      d.classList.add('com-rosto');
    };
    if (!nome) { d.classList.remove('com-rosto'); return; }
    const pronta = this.rostos.get(nome);
    if (pronta !== undefined) { if (pronta) por(pronta); else d.classList.remove('com-rosto'); return; }
    d.classList.remove('com-rosto');
    window.setTimeout(() => {
      const fonte = this.rostos.get(nome) ?? rostoDoElenco(nome);
      this.rostos.set(nome, fonte);
      if (fonte) por(fonte);
    }, 90);
  }
  private readonly rostos = new Map<string, string>();

  /**
   * PINTA A CAIXA DE FALA COM A COR DE QUEM FALA (sugestão do Ari): a etiqueta
   * do nome e o pontilhado em volta do texto. Só isso muda — o vidro, a letra
   * e o resto da interface continuam iguais, para não virar circo.
   *
   * O nome tem que bater com o de uma voz; "Mano (de longe)" também acha o
   * Mano. Quem não está na lista (narrador, o "A dupla") fala no rosa de
   * sempre, que é o que o CSS tem por padrão.
   *
   * A letra da etiqueta é branca, como sempre foi, e só vira a tinta escura
   * nas cores claras demais para o branco (o azul claro do Mano, o amarelo da
   * Gina): contraste com o branco abaixo de 2,3.
   */
  private pintarVoz(quem: string): void {
    this.mostrarRosto(quem);
    const d = this.dialogue;
    const voz = this.vozes.find((v) => v.nome === quem) ??
      this.vozes.find((v) => quem.startsWith(`${v.nome} `));
    const props = ['--voz', '--voz-clara', '--voz-escura', '--voz-texto', '--voz-costura', '--voz-sombra', '--voz-tinta', '--voz-relevo'];
    if (!voz) {
      for (const p of props) d.style.removeProperty(p);
      delete d.dataset.voz;
      return;
    }
    const r = (voz.cor >> 16) & 255;
    const g = (voz.cor >> 8) & 255;
    const b = voz.cor & 255;
    const mistura = (alvo: number, t: number): string =>
      `rgb(${[r, g, b].map((c) => Math.round(c + (alvo - c) * t)).join(', ')})`;
    // luminância relativa (WCAG), para escolher a letra de maior contraste
    const lin = (c: number): number => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const tintaEscura = 1.05 / (lum + 0.05) < 2.3;
    d.dataset.voz = voz.nome;
    d.style.setProperty('--voz', `rgb(${r}, ${g}, ${b})`);
    d.style.setProperty('--voz-clara', mistura(255, 0.28));
    d.style.setProperty('--voz-escura', mistura(0, 0.16));
    // nas cores claras o pontilhado e o "clique / E" escurecem um tanto, senão somem no vidro
    d.style.setProperty('--voz-costura', `rgba(${r}, ${g}, ${b}, ${tintaEscura ? 0.8 : 0.5})`);
    d.style.setProperty('--voz-texto', mistura(0, tintaEscura ? 0.45 : 0.3));
    d.style.setProperty('--voz-sombra', `rgba(${r}, ${g}, ${b}, 0.38)`);
    d.style.setProperty('--voz-tinta', tintaEscura ? 'var(--ink)' : '#fff');
    d.style.setProperty('--voz-relevo', tintaEscura ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.25)');
  }

  /**
   * Tem balao aberto agora (uma fala ou uma pergunta)? Quem fala SOZINHO (um
   * comentario da dupla no caminho) espera: dois `say` ao mesmo tempo trocam
   * o `advance` e o primeiro nunca resolve.
   */
  get emFala(): boolean {
    return this.dialogue.classList.contains('show');
  }

  /** Mostra as falas em sequencia. Resolve quando a ultima e fechada. */
  /** fecha a fala que estiver aberta (o Pular de uma cena): a promessa dela resolve, e a cena decide o que faz depois */
  fecharFala(): void { for (let i = 0; i < 60 && this.dialogueOpen && this.advance; i++) this.advance(); }

  say(lines: string[], speaker = '', opcoes?: { rapido?: boolean }): Promise<void> {
    return new Promise((resolve) => {
      let i = 0;
      this.rapido = !!opcoes?.rapido;
      this.dialogue.classList.toggle('acelerada', this.rapido);
      this.dialogueWho.textContent = speaker;
      this.dialogueWho.style.display = speaker ? '' : 'none';
      this.pintarVoz(speaker);
      this.dialogue.classList.add('show');

      const show = (): void => {
        this.type(lines[i]);
      };

      this.advance = () => {
        if (this.typing !== null) {
          // primeiro clique completa o texto, o segundo avanca
          window.clearInterval(this.typing);
          this.typing = null;
          this.dialogueText.textContent = lines[i];
          return;
        }
        i += 1;
        if (i >= lines.length) {
          this.dialogue.classList.remove('show');
          this.dialogue.classList.remove('acelerada');
          this.rapido = false;
          this.advance = null;
          resolve();
          return;
        }
        show();
      };

      show();
    });
  }

  private type(text: string): void {
    if (this.typing !== null) window.clearInterval(this.typing);
    this.dialogueText.textContent = '';
    let n = 0;
    // a fala acelerada (o Noel ansioso): duas letras por tique, num tique mais curto
    const passo = this.rapido ? 2 : 1;
    this.typing = window.setInterval(() => {
      n += passo;
      // uma nota a cada três letras: uma por letra vira metralhadora
      if (n % 3 < passo && text[n - 1] !== ' ') this.som?.('fala');
      this.dialogueText.textContent = text.slice(0, n);
      if (n >= text.length) {
        window.clearInterval(this.typing!);
        this.typing = null;
      }
    }, this.rapido ? 12 : 18);
  }

  /**
   * Pergunta com botões. Resolve com o índice escolhido.
   * Funciona no clique, e no teclado com as setas para mover, E para confirmar e Esc para recusar.
   */
  ask(pergunta: string, opcoes: string[], speaker = ''): Promise<number> {
    return new Promise((resolve) => {
      this.dialogueWho.textContent = speaker;
      this.dialogueWho.style.display = speaker ? '' : 'none';
      this.pintarVoz(speaker);
      this.dialogue.classList.add('show');
      this.next.style.display = 'none';
      this.type(pergunta);

      this.escolhas.innerHTML = '';
      this.selecionada = 0;
      this.escolher = (i: number) => {
        this.som?.('confirma');
        this.escolher = null;
        this.advance = null;
        this.escolhas.innerHTML = '';
        this.escolhas.classList.remove('show');
        this.next.style.display = '';
        this.dialogue.classList.remove('show');
        resolve(i);
      };

      opcoes.forEach((texto, i) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        // escolha simples não leva emoji (ele continua no texto do botão, escondido: é por ele que os testes a acham)
        const figurinha = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D)+\s+/u.exec(texto)?.[0];
        if (figurinha && !/^[\u2190-\u21FF\u2B00-\u2B4F]/.test(figurinha)) {
          const e = document.createElement('span');
          e.hidden = true;
          e.textContent = figurinha;
          botao.append(e, texto.slice(figurinha.length));
          botao.setAttribute('aria-label', texto);
        } else botao.textContent = texto;
        botao.addEventListener('click', (e) => {
          /*
           * O clique PARA AQUI. Escolher limpa os botões e resolve a pergunta; se a
           * cena faz OUTRA pergunta logo em seguida (o "Vamos!" e depois o "Quem
           * dirige dessa vez?" do Bebito Mobile), o mesmo clique, ainda subindo,
           * chegava à caixa da fala com o botão já fora da página — o teste do
           * `.closest('.escolhas')` lá embaixo não reconhecia mais — e respondia a
           * pergunta nova sozinho, com a primeira opção.
           */
          e.stopPropagation();
          this.escolher?.(i);
        });
        this.escolhas.appendChild(botao);
      });
      this.escolhas.classList.add('show');
      this.marcarEscolha();

      // durante a pergunta, a tecla de ação confirma em vez de avançar — mas só com ela inteira na tela: quem passa
      // as falas depressa respondia a pergunta seguinte sem ler, com a primeira opção
      this.advance = () => {
        if (this.typing !== null) {
          window.clearInterval(this.typing);
          this.typing = null;
          this.dialogueText.textContent = pergunta;
          return;
        }
        this.escolher?.(this.selecionada);
      };
    });
  }

  /**
   * O Esc numa pergunta: a última opção, se ela for a de não fazer ("Agora não", "Daqui a pouco", "Levantar"…). `false` quando a
   * pergunta não tem essa saída (aí o Esc só pausa). Com o texto ainda sendo escrito, o primeiro Esc só o completa.
   */
  recusar(): boolean {
    if (!this.escolher || this.menuOpen) return false;
    const i = this.escolhas.childElementCount - 1;
    if (!RECUSA.test((this.escolhas.children[i]?.textContent ?? '').replace(/^[^\p{L}“]+/u, ''))) return false;
    if (this.typing !== null) this.advance?.(); else this.escolher(i);
    return true;
  }

  private marcarEscolha(): void {
    const botoes = [...this.escolhas.querySelectorAll('button')];
    botoes.forEach((b, i) => b.classList.toggle('sel', i === this.selecionada));
  }

  private navegarEscolha = (e: KeyboardEvent): void => {
    if (!this.escolher || this.menuOpen) return;
    const total = this.escolhas.childElementCount;
    if (total === 0) return;
    if (['ArrowLeft', 'KeyA', 'ArrowUp', 'KeyW'].includes(e.code)) {
      this.selecionada = (this.selecionada - 1 + total) % total;
      this.som?.('escolha');
      this.marcarEscolha();
    } else if (['ArrowRight', 'KeyD', 'ArrowDown', 'KeyS'].includes(e.code)) {
      this.selecionada = (this.selecionada + 1) % total;
      this.som?.('escolha');
      this.marcarEscolha();
    }
  };

  /** Encaminha a tecla de acao para o dialogo. Retorna true se consumiu. */
  handleAction(): boolean {
    if (!this.dialogueOpen) return false;
    this.advance?.();
    return true;
  }

  // ---------------------------------------------------------------- diario
  setMemories(memories: readonly SavedMemory[]): void { this.diario.definirMemorias(memories); }

  /**
   * O LEMBRETE do topo do diário: um cartão com o próximo passo de um evento (o caminho do Natal até a ceia), lido de
   * novo a cada vez que o diário abre. Genérico: quem sabe o que dizer é quem liga (`main.ts`).
   */
  definirLembrete(fn: (() => LembreteDoDiario | null) | null): void {
    this.lembrete = fn;
    if (this.journalOpen) this.desenharLembrete();
  }

  /**
   * O CARTÃOZINHO do próximo passo, no canto de cima da tela (pedido do Renan, 2026-12-04: "um cartãozinho de
   * próximo passo seria bom!"): lê o MESMO lembrete do diário (`definirLembrete`), no máximo a cada 0,4 s, e só
   * aparece com o jogo livre (`livre`: sem fala, cutscene, painel nem troca de cena). Quando o passo muda ele dá um
   * pulinho e abre; no celular fecha sozinho numa pílula depois de 8 s à vista, e um toque abre e fecha.
   */
  mostrarProximoPasso(livre: boolean): void {
    const agora = performance.now();
    if (agora - this.proximoPassoLidoEm > 400) {
      this.proximoPassoLidoEm = agora;
      const l = this.lembrete?.() ?? null;
      const texto = l ? `${l.icone}\n${l.titulo}\n${l.texto}\n${(l.itens ?? []).map((i) => `${i.feito}${i.texto}`).join('|')}` : '';
      if (texto !== this.proximoPassoTexto) {
        this.proximoPassoTexto = texto;
        if (l) {
          this.proximoPasso.querySelector('.icon')!.textContent = l.icone;
          this.proximoPasso.querySelector('b')!.textContent = l.titulo;
          this.proximoPasso.querySelector('.texto')!.textContent = l.texto;
          this.proximoPasso.querySelector('.curto')!.textContent = l.curto ?? '';
          this.proximoPasso.classList.toggle('tem-curto', !!l.curto);
          preencherItens(this.proximoPasso.querySelector('.itens')!, l.itensSoNoDiario ? { ...l, itens: undefined } : l);
          this.proximoPasso.classList.remove('fechado', 'novo');
          void this.proximoPasso.offsetWidth; // recomeça o pulinho
          this.proximoPasso.classList.add('novo');
          this.proximoPassoRestante = 8000;
        }
      }
    }
    // com placar na tela (a guerra de neve, o ping pong) ele some: no celular os dois disputavam o topo, e o placar
    // tapava o texto do cartão
    const mostra = livre && this.proximoPassoTexto !== '' && !this.placar.classList.contains('show') && !this.turno.classList.contains('show');
    this.proximoPasso.classList.toggle('show', mostra);
    const passou = agora - this.proximoPassoUltimo;
    this.proximoPassoUltimo = agora;
    if (mostra && document.body.classList.contains('touch-device') && !this.proximoPasso.classList.contains('fechado')) {
      this.proximoPassoRestante -= Math.min(passou, 100);
      if (this.proximoPassoRestante <= 0) this.proximoPasso.classList.add('fechado');
    }
  }

  private desenharLembrete(): void {
    const l = this.lembrete?.() ?? null;
    this.lembreteDoDiario.hidden = !l;
    if (!l) return;
    this.lembreteDoDiario.querySelector('.icon')!.textContent = l.icone;
    this.lembreteDoDiario.querySelector('b')!.textContent = l.titulo;
    this.lembreteDoDiario.querySelector('p')!.textContent = l.texto;
    preencherItens(this.lembreteDoDiario.querySelector('.itens')!, l);
  }

  get journalOpen(): boolean {
    return this.journal.classList.contains('show');
  }

  toggleJournal(): void {
    this.som?.('diario');
    if (this.journalOpen) this.closeJournal();
    else {
      this.closeMochila();
      this.desenharLembrete();
      this.diario.abrir();
      this.journal.classList.add('show');
    }
    this.marcarTelaAberta();
  }

  closeJournal(): void {
    this.journal.classList.remove('show');
    this.marcarTelaAberta();
  }

  // -------------------------------------------------------------- cardapio

  get cardapioOpen(): boolean {
    return this.cardapio.classList.contains('show');
  }

  /**
   * Abre o cardápio e SÓ RESOLVE quando ele fecha.
   *
   * A promessa é o que deixa a cutscene da mesa escrever a cena em linha reta:
   * senta, conversa, `await abrirCardapio()`, levanta. Sem ela a cena teria que
   * virar máquina de estados só para saber quando o painel sumiu — é o mesmo
   * motivo pelo qual `ask()` também devolve promessa.
   */
  abrirCardapio(secoes: readonly SecaoDoCardapio[], casa?: string): Promise<string | null> {
    return new Promise((resolve) => {
      if (this.cardapioOpen) {
        resolve(null);
        return;
      }
      // o nome da casa no alto da folha: o mesmo cardapio serve as duas salas
      const nomeDaCasa = this.cardapio.querySelector<HTMLElement>('.casa');
      if (nomeDaCasa) nomeDaCasa.textContent = casa ?? 'Restaurante do Clube';
      this.som?.('escolha');
      this.pratoMarcado = null;
      this.desenharCardapio(secoes);
      this.pintarBotaoDePedir();
      this.cardapio.classList.add('show');
      this.marcarTelaAberta();
      this.fecharCardapioResolve = resolve;
    });
  }

  // ---------------------------------------- as três cartas do jardim

  get cartasOpen(): boolean {
    return this.telaDeCartas.aberta;
  }

  // ------------------------------------------- a lojinha da Josefina

  get lojaJosefinaOpen(): boolean {
    return this.lojaDaJosefina.aberta;
  }

  /** A banca da Josefina; resolve com o que a dupla foi fazer (ver `SaidaDaLoja`). */
  abrirLojaDaJosefina(
    conteudo: ConteudoDaLoja, retrato: (id: string) => string, agir: (a: AcaoNaLoja) => ConteudoDaLoja,
  ): Promise<SaidaDaLoja> {
    const pedido = this.lojaDaJosefina.abrir(conteudo, retrato, agir);
    this.marcarTelaAberta();
    return pedido.then((saida) => {
      this.marcarTelaAberta();
      return saida;
    });
  }

  fecharLojaDaJosefina(): void {
    this.lojaDaJosefina.fechar();
  }

  // ---------------------- o caderno de figurinos da Estella (`docs/NATAL.md`, §3)

  get cadernoOpen(): boolean {
    return this.caderno.aberto;
  }

  /** o 📒 e o botão do menu só aparecem depois de a Estella dar o caderno */
  mostrarCaderno(sim: boolean): void {
    document.body.classList.toggle('com-caderno', sim);
  }

  abrirCaderno(conteudo: ConteudoDoCaderno, escolher: (etiqueta: string, look: string) => ConteudoDoCaderno): void {
    this.closeMenu();
    this.closeJournal();
    this.closeMochila();
    this.caderno.abrir(conteudo, escolher, () => this.marcarTelaAberta());
    this.marcarTelaAberta();
  }

  fecharCaderno(): void {
    this.caderno.fechar();
  }

  // ---------------------- a caderneta do que fazer (`caderneta.ts`)

  abrirCaderneta(c: ConteudoDaCaderneta): void { this.closeMenu(); this.closeJournal(); this.closeMochila(); this.caderneta.abrir(c, () => this.marcarTelaAberta()); }
  /** o botão do canto: só dentro da região e com o jogo livre; as contas são lidas a cada meio segundo */
  mostrarBotaoDaCaderneta(livre: boolean, ler: () => { feitas: number; total: number } | null, tem: () => boolean): void {
    const agora = performance.now(), b = this.botaoDaCaderneta; if (agora - this.lidoOQueFazerEm > 500) {
      this.lidoOQueFazerEm = agora; const r = ler(), t = r ? `${r.feitas} de ${r.total}` : ''; document.body.classList.toggle('com-caderneta', tem()); if (b.dataset.conta !== t) { b.dataset.conta = t; b.querySelector('b')!.textContent = t.replace(' de ', '/'); b.title = 'O que fazer (O)'; b.setAttribute('aria-label', `O que fazer: ${t} carimbos hoje`); }
    }
    b.classList.toggle('show', livre && !!b.dataset.conta);
  }
  /** o alfinete no meio da tela, com o nome do lugar que a câmera foi mostrar */
  alfinetar(nome: string | null): void { const a = document.querySelector('#ui .alfinete')!; a.classList.toggle('show', !!nome); if (nome) a.querySelector('b')!.textContent = nome; }

  // ---------------------- o computador do quarto e o baú da garagem (o quintal)

  get quintalOpen(): boolean {
    return this.painelDoQuintal.aberto;
  }

  abrirComputador(
    conteudo: ConteudoDoComputador, retrato: (id: string) => string, pedir: (id: string) => ConteudoDoComputador, codigos: CofreDeCodigos,
  ): Promise<SaidaDoComputador> {
    const pedido = this.painelDoQuintal.abrirComputador(conteudo, retrato, pedir, codigos);
    this.marcarTelaAberta();
    return pedido.then((saida) => {
      this.marcarTelaAberta();
      return saida;
    });
  }

  abrirBauDoQuintal(conteudo: ConteudoDoBau, retrato: (id: string) => string): Promise<SaidaDoBau> {
    const pedido = this.painelDoQuintal.abrirBau(conteudo, retrato);
    this.marcarTelaAberta();
    return pedido.then((saida) => {
      this.marcarTelaAberta();
      return saida;
    });
  }

  /** o Esc no computador ou no baú: um passo para trás */
  voltarNoQuintal(): void {
    this.painelDoQuintal.voltar();
  }

  /** o Esc na mesa da Portaria do Clube; `false` com ela guardada */
  voltarNaPortaria(): boolean {
    return this.mesaPortaria.voltar();
  }

  /** a barra do decorador está na tela (colocando ou arrumando um enfeite) */
  get posicionando(): boolean {
    return this.posicionador.classList.contains('show');
  }

  /**
   * A BARRA DO DECORADOR, embaixo da tela — a de colocar um enfeite e a do
   * modo de edição. Não é painel: a dupla anda com ela aberta (é andando que se
   * escolhe o lugar, e que se chega no enfeite a mexer), então ela não entra
   * em `tela-aberta`. Os botões são o caminho do celular; no teclado são G, E
   * e Esc (o X também).
   */
  mostrarPosicionador(estado: EstadoDoPosicionador | null, aoBotao: ((b: BotaoDoPosicionador) => void) | null): void {
    this.aoBotaoDoPosicionador = aoBotao;
    this.posicionador.classList.toggle('show', !!estado);
    this.posicionador.classList.toggle('editando', estado?.tipo === 'editar');
    if (!estado) return;
    let html: string;
    if (estado.tipo === 'editar') {
      const quantos = estado.postos === 1 ? '1 enfeite' : `${estado.postos} enfeites`;
      html = `
        <span class="enfeite"><span class="icone">✏️</span><b>Arrumando os enfeites</b>
          <small class="pode">${quantos} · chegue perto de um e ${document.body.classList.contains('touch-device') ? 'toque no ✨' : 'aperte E'}</small></span>
        <button data-botao="pronto" class="colocar">✓ pronto <kbd>Esc</kbd></button>`;
    } else {
      const aviso = estado.valido ? '✓ aqui dá' : `✗ ${escapar(estado.motivo ?? 'aqui não dá')}`;
      // a parede ganha ▲ e ▼ (o Ari escolhe a altura); a ponta a ponta diz qual ponta é
      const altura = estado.altura === undefined ? '' : `
        <span class="altura">${estado.altura.toFixed(2).replace('.', ',')} m</span>
        <button data-botao="subir">▲ <kbd>+</kbd></button>
        <button data-botao="descer">▼ <kbd>−</kbd></button>`;
      const ponta = estado.ponta ? ` <small class="ponta">· ${escapar(estado.ponta)}</small>` : '';
      html = `
        <span class="enfeite"><span class="icone">${estado.icone}</span><b>${escapar(estado.nome)}</b>${ponta}
          <small class="${estado.valido ? 'pode' : 'nao-pode'}">${aviso}</small></span>
        ${altura}
        ${estado.giravel === false ? '' : '<button data-botao="girar">↻ girar <kbd>G</kbd></button>'}
        <button data-botao="colocar" class="colocar" ${estado.valido ? '' : 'disabled'}>✓ colocar <kbd>E</kbd></button>
        <button data-botao="cancelar">✕ <kbd>Esc</kbd></button>`;
    }
    // redesenha só quando muda: a cena chama isto todo quadro
    if (this.posicionador.dataset.html !== html) {
      this.posicionador.dataset.html = html;
      this.posicionador.innerHTML = html;
    }
  }

  // ------------------------------------ o livro das cartas e o fim da rodada

  /** o livro da bancada OU o painel das armas: os dois são o mesmo livro por fora */
  get livroOpen(): boolean {
    return this.livroDeCartas.aberto || this.arsenal.aberto;
  }

  get fimOpen(): boolean {
    return this.telaDoFim.aberta;
  }

  /** Abre o livro das cartas; resolve quando ele fecha. Ver `livroDeCartas.ts`. */
  /** O livro da estufa; resolve com a onda do marco a resgatar, ou `null` */
  abrirLivro(
    cartas: readonly CartaNaTela[], vistas: ReadonlySet<string>,
    conteudo: ConteudoDoLivro | null = null, retrato: ((id: string) => string) | null = null,
  ): Promise<string | null> {
    const pedido = this.livroDeCartas.abrir(cartas, vistas, conteudo, retrato);
    this.marcarTelaAberta();
    return pedido.then((resgate) => {
      this.marcarTelaAberta();
      return resgate;
    });
  }

  fecharLivro(): void {
    this.livroDeCartas.fechar();
    this.arsenal.fechar();
  }

  // ------------------------------------------------ a apostila do Gatito

  get apostilaOpen(): boolean {
    return this.apostila.aberto;
  }

  /** Abre a apostila; resolve quando ela fecha, com as lições concluídas. Ver `apostila.ts`. */
  abrirApostila(pedido: PedidoDaApostila): Promise<ResultadoDaApostila> {
    const pedidoFeito = this.apostila.abrir(pedido);
    this.marcarTelaAberta();
    return pedidoFeito.then((r) => {
      this.marcarTelaAberta();
      return r;
    });
  }

  fecharApostila(): void {
    this.apostila.fechar();
  }

  // ------------------------------------------------ o Bebito book

  get bebitoOpen(): boolean {
    return this.bebitoBook.aberto;
  }

  /** Abre o caderninho da barraca; resolve quando ele fecha. Ver `bebitoBook.ts`. */
  abrirBebitoBook(pedido: PedidoDoBebitoBook): Promise<ResultadoDoBebitoBook> {
    const pedidoFeito = this.bebitoBook.abrir(pedido);
    this.marcarTelaAberta();
    return pedidoFeito.then((r) => {
      this.marcarTelaAberta();
      return r;
    });
  }

  fecharBebitoBook(): void {
    this.bebitoBook.fechar();
  }

  /** A escala do Walter, no Mania; resolve com o número do turno escolhido, ou `null`. Ver `escalaDoWalter.ts`. */
  abrirEscala(
    conteudo: ConteudoDaEscala,
    comprar: ((id: string) => ConteudoDaEscala | null) | null = null,
  ): Promise<number | null> {
    const pedido = this.escala.abrir(conteudo, comprar);
    this.marcarTelaAberta();
    return pedido.then((turno) => {
      this.marcarTelaAberta();
      return turno;
    });
  }

  /** O painel das armas da estufa; resolve com a arma mandada usar, ou `null`. Ver `arsenal.ts`. */
  abrirArsenal(conteudo: ConteudoDoArsenal, vistas: ReadonlySet<string>): Promise<string | null> {
    const pedido = this.arsenal.abrir(conteudo, vistas);
    this.marcarTelaAberta();
    return pedido.then((arma) => {
      this.marcarTelaAberta();
      return arma;
    });
  }

  /** Mostra a tela do fim da rodada do jardim; resolve quando a dupla volta. */
  mostrarFim(fim: FimDoJardim): Promise<void> {
    const pedido = this.telaDoFim.abrir(fim);
    this.marcarTelaAberta();
    return pedido.then(() => this.marcarTelaAberta());
  }

  fecharFim(): void {
    this.telaDoFim.fechar();
  }

  /**
   * Mostra as três cartas da subida de nível e SÓ RESOLVE com uma pega.
   *
   * Não existe `null` aqui, ao contrário do cardápio: subir de nível sem pegar
   * carta seria perder a melhoria, então a tela não fecha sem escolha. Ver
   * `telaDeCartas.ts`.
   */
  escolherCarta(cartas: readonly CartaNaTela[], contexto: ContextoDaEscolha): Promise<string> {
    const pedido = this.telaDeCartas.abrir(cartas, contexto);
    this.marcarTelaAberta();
    return pedido.then((id) => {
      this.marcarTelaAberta();
      return id;
    });
  }

  /**
   * As teclas da tela de cartas. Quem lê o teclado é o `Game`, que manda para
   * cá só com a tela aberta: 1/2/3 marcam direto, as setas andam, E pega.
   */
  teclaDasCartas(tecla: 'um' | 'dois' | 'tres' | 'esquerda' | 'direita' | 'pegar'): void {
    const t = this.telaDeCartas;
    if (tecla === 'um') t.marcar(0);
    else if (tecla === 'dois') t.marcar(1);
    else if (tecla === 'tres') t.marcar(2);
    else if (tecla === 'esquerda') t.mover(-1);
    else if (tecla === 'direita') t.mover(1);
    else t.confirmar();
  }

  /**
   * A BARRA DE EXPERIÊNCIA da rodada do jardim, no alto da tela.
   *
   * `null` esconde. Quando o nível SOBE entre duas chamadas a barra dá uma
   * piscada dourada: é o aviso de meio segundo antes de a tela das cartas
   * cobrir tudo — sem ele a tela aparece "do nada".
   */
  showExperiencia(dados: { nivel: number; noNivel: number; custo: number } | null): void {
    const el = this.experiencia;
    if (!dados) {
      el.classList.remove('show');
      this.nivelNaBarra = -1;
      return;
    }
    el.classList.add('show');
    el.querySelector('.nv b')!.textContent = String(dados.nivel);
    el.querySelector('.conta')!.textContent = `${dados.noNivel}/${dados.custo}`;
    const fracao = dados.custo > 0 ? Math.min(1, dados.noNivel / dados.custo) : 0;
    el.querySelector<HTMLElement>('.enchido')!.style.width = `${(fracao * 100).toFixed(1)}%`;
    if (this.nivelNaBarra >= 0 && dados.nivel > this.nivelNaBarra) {
      el.classList.remove('subiu');
      void el.offsetWidth;
      el.classList.add('subiu');
    }
    this.nivelNaBarra = dados.nivel;
  }

  /**
   * O PAINEL DA RODADA DO JARDIM, logo abaixo da barra de experiência: a onda,
   * a ÁGUA do regador e os canteiros de pé. A água é o número que mais importa
   * no meio da rodada — ela acaba, e acabar é o que manda a pessoa ao tonel —,
   * então ela é a peça maior, e pisca quando está no fim.
   */
  showJardim(dados: PainelDoJardim | null): void {
    const el = this.painelJardim;
    this.pintarAjuda(dados?.ajuda ?? null);
    if (!dados) {
      el.classList.remove('show');
      return;
    }
    el.classList.add('show');
    el.querySelector('.onda b')!.textContent = String(dados.onda);
    el.querySelector('.onda small')!.textContent = `/${dados.ondas}`;
    // a mangueira (`armas.ts`) é presa no tonel: a água nunca acaba, e o número vira ∞
    el.querySelector('.tanque em b')!.textContent = dados.infinita ? '∞' : String(Math.floor(dados.agua));
    el.classList.toggle('infinita', !!dados.infinita);
    const fracao = dados.tanque > 0 ? Math.max(0, Math.min(1, dados.agua / dados.tanque)) : 0;
    el.querySelector<HTMLElement>('.tanque .agua')!.style.width = `${(fracao * 100).toFixed(1)}%`;
    // um risquinho por jato: é a régua que diz "cabem mais quantos"
    const marcas = el.querySelector<HTMLElement>('.tanque .marcas')!;
    const passo = 100 / Math.max(1, dados.tanque);
    marcas.style.backgroundSize = `${passo}% 100%`;
    el.classList.toggle('seco', dados.agua < 1);
    el.classList.toggle('pouca', dados.agua >= 1 && fracao < 0.25);
    el.classList.toggle('enchendo', dados.enchendo);
    el.querySelector('.canteiros b')!.textContent = String(dados.canteiros);
    el.querySelector('.canteiros small')!.textContent = `/${dados.totalDeCanteiros}`;
    el.classList.toggle('perdendo', dados.canteiros < dados.totalDeCanteiros);
  }

  /**
   * O BOTÃO DA AJUDA DO PAR: um anel que enche com as gotas pegas; cheio, ele
   * brilha e diz "chamar!"; durante a ajuda, conta os segundos. No celular ele
   * mora ao lado do ✨, onde o polegar já está.
   */
  private pintarAjuda(ajuda: PainelDoJardim['ajuda'] | null): void {
    const b = this.botaoAjuda;
    if (!ajuda) {
      b.classList.remove('show');
      return;
    }
    b.classList.add('show');
    const ativa = ajuda.resta > 0;
    b.style.setProperty('--carga', String(ativa ? ajuda.resta / 10 : Math.max(0, Math.min(1, ajuda.carga))));
    b.classList.toggle('pronta', ajuda.pronta);
    b.classList.toggle('ativa', ativa);
    b.disabled = !ajuda.pronta;
    b.querySelector('.nome')!.textContent = ajuda.nome;
    b.querySelector('.estado')!.textContent = ativa
      ? `ajudando · ${Math.ceil(ajuda.resta)} s`
      : ajuda.pronta ? 'chamar!' : `${Math.floor(ajuda.carga * 100)}%`;
  }

  // ------------------------------------------------ quadro de inscrições

  /**
   * o quadro de inscrições da arena OU a escala do Walter: os dois são papel
   * pregado na parede que trava a dupla em pé na frente dele, e saem pela
   * mesma porta (o Escape, o "não estou ocupado" do motor)
   */
  get quadroOpen(): boolean {
    return this.inscricoes.classList.contains('show') || this.escala.aberto;
  }

  /**
   * Abre o quadro de inscrições da arena e SÓ RESOLVE quando ele fecha.
   *
   * Mesmo contrato do cardápio, e pelo mesmo motivo: a cena escreve "abre o
   * quadro, chama quem foi escolhido, joga" em linha reta, em vez de virar
   * máquina de estados só para saber quando o painel sumiu.
   *
   * Resolve com o `id` do desafiante, ou `null` — e `null` NÃO é erro: é sair
   * sem desafiar ninguém, pelo botão de baixo ou pelo Escape.
   *
   * @param quem a lista inteira, inclusive os que ainda não se inscreveram
   * @param inscritos os `id` que já estão no quadro; o resto vira ficha em branco
   * @param parceiro o nome de quem acompanha agora, para a linha da dupla
   */
  abrirQuadro(
    quem: readonly DesafianteDoQuadro[],
    inscritos: ReadonlySet<string>,
    parceiro: string,
    premios: PremiosDoQuadro,
  ): Promise<string | null> {
    return new Promise((resolve) => {
      if (this.inscricoes.classList.contains('show')) {
        resolve(null);
        return;
      }
      this.som?.('escolha');
      this.desafianteMarcado = null;
      this.desenharQuadro(quem, inscritos, parceiro, premios);
      this.pintarBotaoDeDesafiar();
      this.inscricoes.classList.add('show');
      this.marcarTelaAberta();
      this.fecharQuadroResolve = resolve;
    });
  }

  fecharQuadro(escolha: string | null = null): void {
    if (this.escala.aberto) {
      this.escala.fechar();
      return;
    }
    if (!this.inscricoes.classList.contains('show')) return;
    this.inscricoes.classList.remove('show');
    this.marcarTelaAberta();
    const avisar = this.fecharQuadroResolve;
    this.fecharQuadroResolve = null;
    avisar?.(escolha);
  }

  /**
   * O clique numa ficha: o PRIMEIRO marca, o SEGUNDO desafia.
   *
   * Dois tempos pelo mesmo motivo do cardápio — desafiar fecha a tela, e com
   * um clique só quem estivesse lendo as historinhas já teria entrado numa
   * partida sem querer.
   */
  private marcarDesafiante(id: string): void {
    if (this.desafianteMarcado === id) {
      this.fecharQuadro(id);
      return;
    }
    this.desafianteMarcado = id;
    this.som?.('escolha');
    for (const ficha of this.fichasDoQuadro.querySelectorAll('.ficha')) {
      ficha.classList.toggle('marcada', (ficha as HTMLElement).dataset.id === id);
    }
    this.pintarBotaoDeDesafiar();
  }

  private pintarBotaoDeDesafiar(): void {
    const botao = this.inscricoes.querySelector('.desafiar') as HTMLButtonElement;
    const nome = this.desafianteMarcado
      ? this.fichasDoQuadro.querySelector(`.ficha[data-id="${this.desafianteMarcado}"] b`)
      : null;
    botao.disabled = !nome;
    botao.textContent = nome ? `Desafiar ${nome.textContent}` : 'escolha um adversário';
  }

  /**
   * Desenha os papéis pregados no quadro.
   *
   * QUEM AINDA NÃO SE INSCREVEU VIRA UMA FICHA EM BRANCO, e não some da lista:
   * a vaga vazia conta que tem mais gente para chegar sem entregar quem é.
   */
  private desenharQuadro(
    quem: readonly DesafianteDoQuadro[],
    inscritos: ReadonlySet<string>,
    parceiro: string,
    premios: PremiosDoQuadro,
  ): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const LADO = Math.round(76 * dpr);
    this.desenharCampeao(premios);
    this.fichasDoQuadro.innerHTML = '';

    for (const [i, d] of quem.entries()) {
      const ficha = document.createElement('div');
      ficha.className = 'ficha';
      // cada papel entra com o seu próprio torto: fileira alinhada lê como
      // formulário, e isto é para ler como mural
      ficha.style.setProperty('--torto', `${((i * 37) % 9) / 9 * 1.8 - 0.9}deg`);

      if (!inscritos.has(d.id)) {
        ficha.classList.add('vazia');
        ficha.innerHTML =
          '<div class="foto"></div>'
          + '<div class="texto"><div class="titulo"><b>Vaga aberta</b></div>'
          + '<p>Ninguém pregou o papel nesta vaga ainda. Dizem que tem mais gente '
          + 'no parque com vontade de jogar.</p></div>';
        this.fichasDoQuadro.appendChild(ficha);
        continue;
      }

      ficha.dataset.id = d.id;
      const foto = document.createElement('canvas');
      foto.className = 'foto';
      foto.width = LADO;
      foto.height = LADO;
      const ctx = foto.getContext('2d');
      if (ctx) d.pintar(ctx, LADO);

      const texto = document.createElement('div');
      texto.className = 'texto';
      // a dupla é a única linha cujo nome muda: quem acompanha troca com o `T`
      const nome = d.id === 'parceiro' ? `A dupla · ${parceiro} e você` : d.nome;
      texto.innerHTML =
        `<div class="titulo"><b>${nome}</b><i></i><em>${d.apelido}</em></div>`
        + `<p>${d.historia}</p>`
        + `<span class="assinatura">${d.assinatura}</span>`;

      const premio = this.pregarPremio(d.id, premios, () => {
        this.desenharQuadro(quem, inscritos, parceiro, premios);
        this.pintarBotaoDeDesafiar();
      });
      if (premio) texto.appendChild(premio);

      ficha.append(foto, texto);
      ficha.addEventListener('click', () => this.marcarDesafiante(d.id));
      this.fichasDoQuadro.appendChild(ficha);
    }

    // o papel marcado sobrevive ao redesenho: sem isto, pegar o premio de um
    // desapontava a marca de quem estava escolhido e o botao de baixo mentia
    if (this.desafianteMarcado) {
      for (const f of this.fichasDoQuadro.querySelectorAll('.ficha')) {
        f.classList.toggle('marcada', (f as HTMLElement).dataset.id === this.desafianteMarcado);
      }
    }
  }

  /**
   * O CARD DO PRÊMIO DO CAMPEÃO, pregado acima de todos os papéis.
   *
   * Ele é o único item do quadro que não é uma inscrição: é o que sobra
   * quando não há mais ninguém para desafiar. Três estados, e o terceiro é o
   * prêmio em si — o card VIRA a foto de grupo, e fica pregada ali para
   * sempre, no lugar onde o trabalho aconteceu.
   *
   * O clique no estado `aberto` FECHA o quadro resolvendo com
   * `CAMPEAO_DO_QUADRO`: quem faz a festa é a cena, não a tela.
   */
  private desenharCampeao(premios: PremiosDoQuadro): void {
    const estado = premios.campeao();
    const [batidos, pegos, total] = premios.progresso();
    this.cardDoCampeao.className = `campeao ${estado}`;
    this.cardDoCampeao.innerHTML = '';

    if (estado === 'pego') {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const foto = document.createElement('canvas');
      foto.className = 'foto-do-grupo';
      // 2,1 de proporção: é uma foto DEITADA, e seis cabeças num quadrado
      // viram sopa de bolinha
      foto.width = Math.round(300 * dpr);
      foto.height = Math.round(143 * dpr);
      const ctx = foto.getContext('2d');
      if (ctx) retratoDoGrupo(ctx, foto.width, foto.height);
      const legenda = document.createElement('p');
      legenda.className = 'legenda';
      legenda.textContent = 'A festa na mesa de piquenique, no dia em que vocês '
        + 'ganharam de todo mundo. O Mano derrubou as casquinhas no caminho.';
      this.cardDoCampeao.append(foto, legenda);
      return;
    }

    const titulo = document.createElement('div');
    titulo.className = 'titulo';
    titulo.innerHTML = estado === 'aberto'
      ? '<b>🏆 Prêmio do Campeão</b><em>eles querem falar com vocês</em>'
      : '<b>🔒 Prêmio do Campeão</b><em>ganhe de todos e pegue os prêmios</em>';
    const linha = document.createElement('p');
    linha.textContent = estado === 'aberto'
      ? 'Vocês ganharam de todo mundo do quadro, e pegaram tudo que cada um deu. '
        + 'Tem gente esperando na mesa de piquenique.'
      : `Derrotados: ${batidos} de ${total} · prêmios pegos: ${pegos} de ${total}.`;
    this.cardDoCampeao.append(titulo, linha);

    if (estado === 'aberto') {
      this.cardDoCampeao.addEventListener('click', () => {
        this.fecharQuadro(CAMPEAO_DO_QUADRO);
      });
    }
  }

  /**
   * O PREMIO no pe do papel — a etiqueta da roupa que aquele desafiante da.
   *
   * Tres estados, e eles contam a historia inteira sem precisar de tela nova:
   *
   * - **fechado**: ainda nao ganharam dele. A etiqueta mostra o que esta em
   *   jogo, porque premio escondido nao convida ninguem a jogar;
   * - **aberto**: ja ganharam e a roupa esta pendurada esperando o clique. E o
   *   unico estado clicavel, e ele para o clique de subir — sem isso pegar a
   *   roupa marcaria o desafiante e, no segundo clique, comecaria uma partida;
   * - **pego**: a peca ja esta no guarda-roupa, e continua la para sempre.
   *
   * Quem nao da premio nenhum (a dupla) nao ganha etiqueta.
   */
  private pregarPremio(
    id: string, premios: PremiosDoQuadro, redesenhar: () => void,
  ): HTMLElement | null {
    const pecas = PREMIOS_DA_ARENA[id];
    if (!pecas || pecas.length === 0) return null;

    const caixa = document.createElement('div');
    caixa.className = 'premio';
    const nomes = pecas.map((p) => `${p.icone} ${p.nome}`).join(' · ');

    if (!premios.batido(id)) {
      caixa.classList.add('fechado');
      caixa.innerHTML = `<span class="rotulo">🔒 prêmio</span><span class="peca">${nomes}</span>`;
      return caixa;
    }
    if (premios.resgatado(id)) {
      caixa.classList.add('pego');
      caixa.innerHTML = `<span class="rotulo">✓ no guarda-roupa</span><span class="peca">${nomes}</span>`;
      return caixa;
    }

    caixa.classList.add('aberto');
    caixa.innerHTML = `<span class="rotulo">🎁 clique para pegar</span><span class="peca">${nomes}</span>`;
    caixa.addEventListener('click', (e) => {
      e.stopPropagation();
      if (premios.resgatar(id)) redesenhar();
    });
    return caixa;
  }

  // ---------------------------------------------------------------- a portaria

  /** a mesa da Portaria do Clube; a cena abre, desenha e fecha (ver `mesaDaPortaria.ts`) */
  mesaDaPortaria(): PainelDaPortaria {
    return this.mesaPortaria;
  }

  // ---------------------------------------------------------------- xadrez

  get xadrezOpen(): boolean {
    return this.mesaDeXadrez.aberta;
  }

  /**
   * Abre a mesa de xadrez e resolve quando a partida termina.
   *
   * Mesmo contrato do cardapio, e pelo mesmo motivo: a cena escreve "convida,
   * joga, comemora" em linha reta em vez de virar maquina de estados para saber
   * quando o painel sumiu.
   */
  abrirXadrez(motor: ChessEngine, convite: ConviteDeXadrez): Promise<FimDeXadrez> {
    this.som?.('escolha');
    const fim = this.mesaDeXadrez.abrir(motor, convite);
    this.marcarTelaAberta();
    return fim.then((r) => {
      this.marcarTelaAberta();
      return r;
    });
  }

  /** O Escape e o botao de desistir passam por aqui. */
  fecharXadrez(): void {
    this.mesaDeXadrez.desistir();
  }

  /**
   * Fecha o cardápio, resolvendo com o prato escolhido (ou `null`).
   *
   * O `null` NÃO é um caso de erro: é sair sem pedir, pelo botão de baixo ou
   * pelo Escape. A cutscene precisa saber a diferença — com prato ela chama o
   * garçom, sem prato ela só levanta os dois da mesa.
   */
  fecharCardapio(escolha: string | null = null): void {
    if (!this.cardapioOpen) return;
    this.cardapio.classList.remove('show');
    this.marcarTelaAberta();
    const avisar = this.fecharCardapioResolve;
    this.fecharCardapioResolve = null;
    avisar?.(escolha);
  }

  /**
   * O clique num prato: o PRIMEIRO marca, o SEGUNDO pede.
   *
   * Dois tempos em vez de um porque pedir fecha a tela — com um clique só, quem
   * estivesse rolando a lista e encostasse num prato já teria pedido, sem
   * chance de ler o resto. Marcado, o prato acende e o botão de baixo passa a
   * dizer o nome dele, que é a segunda porta para a mesma confirmação.
   */
  private marcarPrato(id: string): void {
    if (this.pratoMarcado === id) {
      this.fecharCardapio(id);
      return;
    }
    this.pratoMarcado = id;
    this.som?.('escolha');
    for (const linha of this.secoesDoCardapio.querySelectorAll('.prato')) {
      linha.classList.toggle('marcado', (linha as HTMLElement).dataset.id === id);
    }
    this.pintarBotaoDePedir();
  }

  /** O botão de pedir conta o que está marcado, e só liga quando há algo. */
  private pintarBotaoDePedir(): void {
    const botao = this.cardapio.querySelector('.pedir') as HTMLButtonElement;
    const linha = this.pratoMarcado
      ? this.secoesDoCardapio.querySelector(`.prato[data-id="${this.pratoMarcado}"] b`)
      : null;
    botao.disabled = !linha;
    botao.textContent = linha ? `Pedir ${linha.textContent}` : 'escolha um prato';
  }

  /**
   * Monta as seções, e pinta a miniatura de cada prato no canvas dela.
   *
   * A miniatura é desenhada UMA VEZ, na abertura, e não num rAF como o quadro
   * de memórias: prato não se mexe, e um laço de animação por linha do cardápio
   * só gastaria bateria.
   *
   * O canvas nasce QUADRADO em pixels de dispositivo (`LADO * dpr`) e o CSS o
   * encolhe para o tamanho da linha. É o mesmo cuidado do quadro: sem a
   * densidade da tela o desenho sai borrado no retina.
   */
  private desenharCardapio(secoes: readonly SecaoDoCardapio[]): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const LADO = Math.round(64 * dpr);
    this.secoesDoCardapio.innerHTML = '';

    for (const secao of secoes) {
      const bloco = document.createElement('section');
      bloco.className = 'secao';
      bloco.innerHTML =
        `<h3><span>${secao.titulo}</span></h3><p class="nota">${secao.nota}</p>`;

      for (const prato of secao.pratos) {
        const linha = document.createElement('div');
        linha.className = 'prato';
        linha.classList.toggle('destaque', !!prato.selo);
        linha.dataset.id = prato.id;

        const foto = document.createElement('canvas');
        foto.className = 'foto';
        foto.width = LADO;
        foto.height = LADO;
        const ctx = foto.getContext('2d');
        if (ctx) {
          // O desenho é AMPLIADO em torno do centro antes de pintar. As funções
          // de `cardapioData` desenham a comida com folga nas bordas (para dar
          // para usá-las grandes um dia); num thumbnail de 58 px essa folga era
          // metade do espaço, e a comida ficava minúscula. O zoom resolve isso
          // sem mexer em nenhum número lá dentro.
          ctx.translate(LADO / 2, LADO / 2);
          ctx.scale(1.22, 1.22);
          ctx.translate(-LADO / 2, -LADO / 2);
          prato.pintar(ctx, LADO);
        }

        const texto = document.createElement('div');
        texto.className = 'texto';
        // o "leader" pontilhado entre o nome e o preço é o que faz a linha
        // parecer cardápio de verdade, e ele é um <i> que estica sozinho
        texto.innerHTML =
          `<div class="titulo"><b>${prato.nome}</b><i></i><em>${prato.preco}</em></div>` +
          `<p>${prato.descricao}</p>` +
          (prato.selo ? `<span class="selo">★ ${prato.selo}</span>` : '');

        linha.append(foto, texto);
        linha.addEventListener('click', () => this.marcarPrato(prato.id));
        bloco.appendChild(linha);
      }
      this.secoesDoCardapio.appendChild(bloco);
    }
  }

  // ------------------------------------------------------ quadro de memorias

  get memoriasOpen(): boolean {
    return this.memorias.classList.contains('show');
  }

  /**
   * Abre o quadro no acervo inteiro, na peca `indice`.
   *
   * Recebe a LISTA, e nao uma memoria so: quem abre escolhe por onde comecar,
   * mas quem abriu o quadro veio ver o quadro — folhear dali sem fechar e
   * reabrir e o que faz dele um mural, e nao um cartaz.
   *
   * O desenho e ao vivo, nao uma imagem guardada: as luzinhas piscam e as
   * bandeirinhas balancam. Custa uma volta de `requestAnimationFrame` enquanto
   * o painel esta aberto, e nenhuma depois — ela se desliga sozinha ao fechar.
   */
  abrirMemorias(acervo: readonly MemoriaPintada[], indice = 0, aoFechar?: () => void): void {
    if (this.memoriasOpen || acervo.length === 0) {
      aoFechar?.();
      return;
    }
    this.aoFecharMemorias = aoFechar ?? null;
    this.som?.('diario');
    this.closeJournal();
    this.closeMochila();
    this.acervoDoQuadro = acervo;
    this.naMoldura = Math.min(Math.max(indice, 0), acervo.length - 1);
    montarOQuadro(this.memorias, acervo, (i) => this.folhear(i - this.naMoldura));
    this.mostrarMemoria();
    this.memorias.classList.add('show');
    this.marcarTelaAberta();
    this.abriuEm = performance.now();
    this.pintura = requestAnimationFrame(this.pintarQuadro);
  }

  fecharMemorias(): void {
    if (!this.memoriasOpen) return;
    this.memorias.classList.remove('show');
    this.acervoDoQuadro = [];
    if (this.pintura !== null) cancelAnimationFrame(this.pintura);
    this.pintura = null;
    this.marcarTelaAberta();
    // quem abriu esperando o fechamento (a carta da Estella) segue daqui
    const aoFechar = this.aoFecharMemorias;
    this.aoFecharMemorias = null;
    aoFechar?.();
  }

  /** quem está esperando o quadro fechar (`g.lerCarta`) */
  private aoFecharMemorias: (() => void) | null = null;

  /**
   * Passa para a memoria seguinte (1) ou anterior (-1), dando a volta.
   *
   * Da a volta de proposito: sao poucas pecas, e travar na ponta obrigaria a
   * voltar clicando tudo de novo para rever a primeira.
   */
  folhear(passo: number): void {
    if (!this.memoriasOpen || this.acervoDoQuadro.length < 2) return;
    const n = this.acervoDoQuadro.length;
    this.naMoldura = (this.naMoldura + passo + n) % n;
    this.som?.('escolha');
    this.mostrarMemoria();
    // o tempo recomeça: a memória nova entra do início da própria animação
    this.abriuEm = performance.now();
  }

  /** Põe na moldura o que `naMoldura` aponta: texto, proporção e os pontinhos. */
  private mostrarMemoria(): void {
    const memoria = this.acervoDoQuadro[this.naMoldura];
    if (!memoria) return;
    this.memorias.querySelector('h2')!.textContent = memoria.titulo;
    this.memorias.querySelector('.sub')!.textContent = memoria.lugar;
    this.memorias.querySelector('.legenda')!.textContent = memoria.legenda;
    // a folha reserva o espaco do quadro pela proporcao da propria memoria: uma
    // foto em pe e uma deitada nao cabem na mesma moldura
    this.quadro.style.aspectRatio = String(memoria.proporcao);
    this.quadro.style.setProperty('--proporcao', String(memoria.proporcao));

    marcarNoQuadro(this.memorias, this.naMoldura);
  }

  /**
   * Uma volta da pintura.
   *
   * O canvas segue o tamanho que o CSS deu, na densidade da tela — sem os dois
   * o desenho sai borrado no retina e esticado quando a janela muda. Redimensiona
   * so quando o numero muda, porque mexer em `width` limpa o canvas inteiro.
   */
  private pintarQuadro = (agora: number): void => {
    const memoria = this.acervoDoQuadro[this.naMoldura];
    if (!memoria || !this.memoriasOpen) {
      this.pintura = null;
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const larg = Math.round(this.quadro.clientWidth * dpr);
    const alt = Math.round(this.quadro.clientHeight * dpr);
    if (larg > 0 && alt > 0) {
      if (this.quadro.width !== larg || this.quadro.height !== alt) {
        this.quadro.width = larg;
        this.quadro.height = alt;
      }
      const ctx = this.quadro.getContext('2d');
      if (ctx) memoria.pintar(ctx, larg, alt, (agora - this.abriuEm) / 1000);
    }
    this.pintura = requestAnimationFrame(this.pintarQuadro);
  };

  // -------------------------------------------------------------- mochila

  get mochilaOpen(): boolean {
    return this.mochila.classList.contains('show');
  }

  toggleMochila(): void {
    this.som?.('diario');
    if (this.mochilaOpen) this.closeMochila();
    else {
      this.closeJournal();
      // Pinta AQUI, e não em quem chamou. O painel tem duas portas — a tecla I
      // e o botão 🎒 — e enquanto o desenho morava no lado do teclado, abrir
      // pelo dedo mostrava um painel sem vaga nenhuma.
      this.onAbrirMochila?.();
      this.mochila.classList.add('show');
    }
    this.marcarTelaAberta();
  }

  closeMochila(): void {
    this.mochila.classList.remove('show');
    this.marcarTelaAberta();
  }

  /**
   * Desenha as 9 vagas. Cada vaga existe SEMPRE, cheia ou vazia: a grade
   * parada e o que faz a mochila ser lida de relance, e e o que da endereco
   * fixo ao slot principal.
   *
   * @param ativo indice da vaga de mao que esta na mao
   */
  renderMochila(
    maos: ReadonlyArray<ItemDef | null>,
    vestiveis: ReadonlyArray<ItemDef | null>,
    ativo: number,
    dono: string,
    carteira = 0,
    outro = '',
    tintas: Readonly<Record<string, TintaDaPeca>> = {},
  ): void {
    this.dono.textContent = `do ${dono}`;
    this.mochila.dataset.dono = dono;
    if (outro) this.nomesNoAlto(this.mochila, dono, outro);
    this.mochila.classList.toggle('ja-sabe', jaSabe('mochila'));
    this.naMochila = { mao: maos, vestivel: vestiveis, ativo };
    this.mostrarFicha(null);
    /**
     * A CARTEIRA APARECE NAS DUAS MOCHILAS COM O MESMO NÚMERO, porque é uma
     * carteira só (`SaveState.carteira`). Ela fica no alto do painel, antes das
     * vagas: é o dado que o jogador vai querer conferir antes de qualquer
     * compra, e não um detalhe no rodapé.
     */
    (this.mochila.querySelector('.saldo') as HTMLElement).textContent = `R$ ${carteira}`;
    this.pegou = null;
    this.tipoNaPinca = undefined;
    this.funcionalNaPinca = false;
    this.mochila.classList.remove('movendo');
    this.descarte.classList.remove('show', 'confirmando');
    // as 4 vagas de vestimenta SÃO as 4 partes do corpo, na ordem de PARTES;
    // sem o rótulo, duas vagas vazias no meio não dizem o que falta
    const desenhar = (
      onde: HTMLElement,
      vagas: ReadonlyArray<ItemDef | null>,
      principal: number,
      partes = false,
    ): void => {
      onde.innerHTML = '';
      vagas.forEach((item, i) => {
        const vaga = document.createElement('button');
        vaga.className = 'slot';
        vaga.dataset.slot = String(i);
        vaga.classList.toggle('cheio', item !== null);
        vaga.classList.toggle('principal', i === principal);
        // Roupa cosmética vestida não sai daqui: só se troca no guarda-roupa.
        // Deixar ela arrastável seria oferecer um gesto que o save recusa.
        const preso = item !== null && item.tipo === 'vestivel' && item.funcional !== true;
        vaga.draggable = item !== null && !preso;
        vaga.classList.toggle('preso', preso);
        // a categoria viaja no DOM: é ela que a trava do toque consulta sem
        // precisar perguntar ao save
        if (item) {
          vaga.dataset.tipo = item.tipo;
          if (item.funcional) vaga.dataset.funcional = 'sim';
          else delete vaga.dataset.funcional;
        } else {
          delete vaga.dataset.tipo;
          delete vaga.dataset.funcional;
        }
        const rotulo = partes ? `<em class="parte">${PARTES[i]}</em>` : '';
        vaga.title = item?.nome ?? (partes ? PARTES[i] : 'bolso vazio');
        vaga.innerHTML = rotulo + (item
          ? `<span class="icone">${item.icone}</span><b>${item.nome}</b>${i === principal ? `<i class="mao">${ICONES.mao}</i>` : ''}`
          : `<span class="icone vazio">${partes ? DESENHO_DA_PARTE[i] : ''}</span><b>vazio</b>`);
        const retrato = vaga.querySelector<HTMLElement>('.icone')!;
        if (item) { if (item.tipo === 'vestivel') porRetrato(retrato, item, tintas[item.id]); else porRetratoDoItem(retrato, item); }
        onde.appendChild(vaga);
      });
    };
    desenhar(this.slotsMao, maos, ativo);
    // acessorio nao tem "principal": vestido e vestido
    desenhar(this.slotsVestivel, vestiveis, -1, true);
  }

  /** o que está desenhado na mochila agora, para a ficha do bolso da frente */
  private naMochila: { mao: ReadonlyArray<ItemDef | null>; vestivel: ReadonlyArray<ItemDef | null>; ativo: number } = { mao: [], vestivel: [], ativo: 0 };

  /** A FICHA no bolso da frente: o nome e o que é o item da vaga (sem vaga, o que está na mão). */
  private mostrarFicha(onde: Vaga | null): void {
    const { mao, ativo } = this.naMochila, item = onde ? this.naMochila[onde.lista][onde.indice] : mao[ativo];
    const nome = this.mochila.querySelector('.ficha .nome')!, nota = this.mochila.querySelector('.ficha .nota')!;
    if (!item) { nome.textContent = 'Mãos livres'; nota.textContent = mao.some(Boolean) ? 'Toque num item para levar na mão.' : 'O que vocês pegarem pelo caminho fica aqui.'; return; }
    nome.textContent = item.nome;
    const estado = onde?.lista === 'vestivel' ? 'no corpo' : !onde || onde.indice === ativo ? 'na mão' : 'guardado';
    nota.textContent = item.nota ? `${item.nota} · ${estado}` : estado;
  }

  /** O GANCHO no pé do espelho do guarda-roupa: o chaveiro da cintura, que abre a coleção por cima do armário; `null` esconde. */
  mostrarGancho(dados: { usa: string | null } | null): void {
    const g = this.armario.querySelector<HTMLElement>('.gancho')!; g.hidden = dados === null;
    if (!dados) return;
    const ficha = chaveiroPorId(dados.usa); g.classList.toggle('cheio', ficha !== null);
    g.querySelector('.chaveirinho')!.innerHTML = ficha ? `<img alt="" src="${retratoDoChaveiro(ficha.id)}">` : DESENHO_DA_ARGOLA;
    g.setAttribute('aria-label', ficha ? `Chaveiro na cintura: ${ficha.nome}. Trocar` : 'Pendurar um chaveiro na cintura');
    g.title = ficha ? ficha.nome : 'Pendurar um chaveiro na cintura';
  }

  /** O mini slot do chaveiro, no alto da mochila (no celular, à vista sem rolar); `null` esconde (o jogo sem a viagem). */
  mostrarMiniSlot(dados: { usa: string | null; temos: number } | null): void {
    const linha = this.mochila.querySelector<HTMLElement>('.linha-do-chaveiro')!;
    linha.hidden = dados === null;
    if (!dados) return;
    const ficha = chaveiroPorId(dados.usa);
    linha.classList.toggle('cheio', ficha !== null);
    linha.querySelector('.mini-slot')!.innerHTML = ficha ? `<img alt="" src="${retratoDoChaveiro(ficha.id)}">` : '';
    linha.querySelector('b')!.textContent = ficha ? ficha.nome : 'Chaveiro';
    linha.querySelector('small')!.textContent = ficha ? 'na cintura · toque para trocar' : dados.temos ? 'toque para pendurar um na cintura' : 'vocês ainda não têm nenhum';
  }

  /** Abre (ou repinta) a coleção de chaveiros por cima da mochila. */
  abrirChaveiros(c: ConteudoDosChaveiros): void {
    this.chaveiros.abrir(c);
    this.marcarTelaAberta();
  }

  telaMudou(): void { this.marcarTelaAberta(); }

  // ------------------------------------------------------------ guarda-roupa

  get armarioOpen(): boolean {
    return this.armario.classList.contains('show');
  }

  /**
   * Abre o guarda-roupa. No modo `vestiario` (o do clube) ele vira o
   * VESTIÁRIO: o mesmo painel, com outro nome, com as duas abas — o
   * guarda-roupa de sempre e a vitrine das roupas de piscina — e o botão que
   * troca o boneco entre o traje de banho e o de rua.
   *
   * No modo `escola` (o vestiário do ginásio da escola) a segunda aba é a dos
   * UNIFORMES: só as peças de uniforme, para vestir e tirar com um clique —
   * sem preço, sem traje de banho.
   */
  abrirArmario(modo: 'casa' | 'vestiario' | 'escola' | 'atelie' = 'casa'): void {
    if (this.armarioOpen) return;
    this.som?.('escolha');
    // o de casa é o MÓVEL: madeira, a porta com espelho, o varão e o retrato de cada peça (`guardaRoupa.css`)
    vestirOMovel(this.armario, ({ casa: 'casa', vestiario: 'clube', escola: 'escola', atelie: 'atelie' } as const)[modo]);
    this.armario.classList.toggle('ja-sabe', jaSabe('guarda-roupa'));
    this.armario.classList.toggle('modo-vestiario', modo === 'vestiario' || modo === 'escola');
    this.armario.classList.toggle('modo-escola', modo === 'escola');
    // o ATELIÊ DE TINGIMENTO é este mesmo painel: o boneco no palco, a lista
    // que rola, o filtro e os dois nomes (ver `ui/atelie.ts`)
    this.armario.classList.toggle('modo-atelie', modo === 'atelie');
    this.armario.classList.toggle('aba-vestir', modo !== 'atelie');
    if (modo === 'atelie') {
      this.armario.classList.remove('aba-piscina');
      this.armario.querySelector('.sub')!.innerHTML =
        'escolha uma roupa e toque numa tinta · arraste o boneco para girar · <b>T</b> pinta as do outro';
    }
    this.armario.querySelector('.titulo')!.textContent =
      modo === 'casa' ? 'Guarda-roupa' : modo === 'atelie' ? 'Ateliê de tingimento' : 'Vestiário';
    this.armario.querySelector('[data-aba="vestir"]')!.innerHTML = `${DESENHO_DO_CABIDE}Guarda-roupa`;
    this.armario.querySelector('.aba-segunda')!.parentElement!.innerHTML = modo === 'escola'
      ? `${DESENHO_DO_ESCUDO}<span class="aba-segunda">Uniformes</span>` : `${DESENHO_DAS_ONDAS}<span class="aba-segunda">Roupas de piscina</span>`;
    this.filtroArmario = this.filtroNaAbertura ?? 'tudo';
    this.filtroNaAbertura = null;
    this.recemVestida = null;
    this.conjuntoRecem = null;
    this.listaDoArmario.scrollTop = 0;
    this.rolagemDasPecasDoAtelie = 0;
    this.onAbrirArmario?.();
    this.armario.classList.add('show');
    this.marcarTelaAberta();
  }

  /** O painel está no modo ateliê de tingimento? */
  get armarioEhAtelie(): boolean {
    return this.armario.classList.contains('modo-atelie');
  }

  /** a rolagem da lista de peças do ateliê, para voltar a ela depois da cartela */
  private rolagemDasPecasDoAtelie = 0;

  /**
   * Desenha o ateliê de tingimento (`ui/atelie.ts`). A lista tem três telas
   * — o cartaz (antes de pagar), as peças e a cartela —, e a rolagem segue a
   * regra do guarda-roupa: pintar não mexe nela (`semPerderARolagem`); trocar
   * de tela vai ao alto, e voltar da cartela para as peças volta para onde a
   * pessoa estava na lista.
   */
  renderAtelie(d: ConteudoDoAtelie): void {
    this.donoArmario.textContent = `de ${d.dono}`;
    const lista = this.listaDoArmario;
    const antes = this.atelie.vista;
    if (antes === 'pecas') this.rolagemDasPecasDoAtelie = lista.scrollTop;
    this.semPerderARolagem(() => {
      const vista = this.atelie.render(d);
      lista.dataset.vista = vista;
      if (vista === 'pecas') this.pintarFiltro(PainelDoAtelie.contar(d.pecas));
    });
    const depois = this.atelie.vista;
    if (depois !== antes) lista.scrollTop = depois === 'pecas' ? this.rolagemDasPecasDoAtelie : 0;
  }

  /** O painel está no modo vestiário (o do clube ou o da escola)? */
  get armarioEhVestiario(): boolean {
    return this.armario.classList.contains('modo-vestiario');
  }

  /** O vestiário aberto é o da escola (a segunda aba é a dos uniformes)? */
  get armarioEhDaEscola(): boolean {
    return this.armario.classList.contains('modo-escola');
  }

  /**
   * Qual aba do vestiário aparece, e em que traje está o boneco. Fora do modo
   * vestiário, o painel é sempre o guarda-roupa, e isto só marca o botão.
   */
  mostrarAbaDoArmario(aba: 'vestir' | 'piscina', traje: 'normal' | 'banho'): void {
    const piscina = aba === 'piscina' && this.armarioEhVestiario;
    this.armario.classList.toggle('aba-piscina', piscina);
    this.armario.classList.toggle('aba-vestir', !piscina);
    for (const b of this.armario.querySelectorAll<HTMLElement>('.abas [data-aba]')) {
      const ativa = b.dataset.aba === (piscina ? 'piscina' : 'vestir');
      b.classList.toggle('ativa', ativa);
      b.setAttribute('aria-selected', String(ativa));
    }
    for (const b of this.armario.querySelectorAll<HTMLElement>('.traje [data-traje]')) {
      b.classList.toggle('ativo', b.dataset.traje === traje);
    }
    const escola = this.armarioEhDaEscola;
    this.armario.querySelector('.sub')!.innerHTML = piscina && escola
      ? 'clique numa peça do uniforme para <b>vestir ou tirar</b> · arraste o boneco para girar · <b>T</b> veste o outro'
      : piscina
        ? 'clique numa peça para <b>provar no boneco</b> · desbloqueada, ela vai para o guarda-roupa dos dois · <b>T</b> troca de pessoa'
        : 'clique numa peça para <b>vestir</b> · numa vaga do corpo para <b>tirar</b> · arraste o boneco para girar · <b>T</b> veste o outro';
    this.armario.querySelector('.rotulo-acervo')!.textContent = piscina ? (escola ? 'Uniformes' : 'Roupas de piscina') : 'O que você tem';
  }

  fecharArmario(): void {
    if (!this.armarioOpen) return;
    this.armario.classList.remove('show');
    this.marcarTelaAberta();
    this.onFecharArmario?.();
  }

  /**
   * O canvas do boneco 3D.
   *
   * O painel e HTML e o boneco e WebGL, e o boneco desenha no PROPRIO canvas,
   * dentro do painel. A primeira versao recortava um retangulo do canvas do
   * jogo com tesoura e o boneco saia fantasma, porque o canvas do jogo fica
   * atras do HTML e a folha translucida do painel passava por cima.
   */
  canvasDoBoneco(): HTMLCanvasElement {
    return this.boneco;
  }

  /**
   * Quem está se vestindo, e quem é o outro: os dois nomes no alto do painel.
   *
   * No celular não existe a tecla T, e o Ari joga pelo celular — os dois
   * botões são o jeito de vestir o outro sem fechar o guarda-roupa. O botão
   * injeta a MESMA troca do T (`onTrocarPessoaNoArmario` → `tapSwap`), então
   * as travas dela valem igual.
   */
  pessoasDoArmario(atual: string, outro: string): void {
    this.nomesNoAlto(this.armario, atual, outro);
  }

  /** Os dois nomes no alto de um móvel, sempre na mesma ordem: trocar de pessoa acende o outro, sem os botões pularem de lugar. */
  private nomesNoAlto(movel: HTMLElement, atual: string, outro: string): void {
    const quem = movel.querySelector<HTMLElement>('.quem')!;
    quem.innerHTML = '';
    for (const [nome, ativo] of ([[atual, true], [outro, false]] as [string, boolean][]).sort((a, b) => a[0].localeCompare(b[0]))) {
      const b = document.createElement('button');
      b.classList.toggle('ativo', ativo);
      b.setAttribute('aria-pressed', String(ativo));
      b.textContent = nome;
      quem.appendChild(b);
    }
  }

  /** Tocou no nome do outro, no alto do painel: veste o outro (o T do celular). */
  onTrocarPessoaNoArmario: (() => void) | null = null;

  /** Tocou num CONJUNTO INTEIRO no filtro Conjuntos: veste o conjunto todo (ou tira, se já está no corpo). */
  onVestirConjunto: ((id: string) => void) | null = null;

  /**
   * O filtro 👗 Conjuntos (era o 🎃 Fantasias; pedido do Renan, 2026-12-17 e
   * 2026-12-18) tem dois jeitos: o CONJUNTO INTEIRO (os cartões dos conjuntos
   * montados: um toque veste tudo) e PEÇA POR PEÇA (as peças soltas, como
   * antes). A escolha fica até fechar o jogo.
   */
  private modoConjunto: 'inteira' | 'pecas' = 'inteira';
  /** o conjunto que acabou de ser vestido inteiro (a legenda embaixo do boneco) */
  private conjuntoRecem: string | null = null;

  /**
   * O FILTRO POR PARTE DO CORPO, em cima da lista.
   *
   * Pedido do Ari, que joga pelo celular: com tanta roupa, a lista virou uma
   * parede, e achar o sapato era rolar por vinte chapéus. O filtro é só CSS
   * (`data-filtro` na lista esconde as outras seções) — a grade é a mesma, e
   * quem procura pelo nome continua achando a peça no "Tudo".
   */
  private filtroArmario: FiltroDoArmario = 'tudo';

  /**
   * A próxima abertura do guarda-roupa começa NESTE filtro (o provador de
   * Natal abre direto nos Conjuntos, no conjunto inteiro). Se ele estiver vazio, o
   * desenho volta ao "Tudo" sozinho (`pintarFiltro`).
   */
  abrirNoFiltro(parte: FiltroDoArmario): void {
    this.filtroNaAbertura = parte;
    if (parte === 'conjuntos') this.modoConjunto = 'inteira';
  }
  private filtroNaAbertura: FiltroDoArmario | null = null;

  private filtrarArmario(parte: FiltroDoArmario): void {
    if (this.filtroArmario !== parte) this.listaDoArmario.scrollTop = 0;
    this.filtroArmario = parte;
    this.listaDoArmario.dataset.filtro = parte;
    for (const b of this.filtroDoArmario.querySelectorAll<HTMLElement>('[data-filtro]')) {
      const ativo = b.dataset.filtro === parte;
      b.classList.toggle('ativo', ativo);
      b.setAttribute('aria-selected', String(ativo));
      // no celular a fileira rola de lado: o botão escolhido não pode ficar
      // escondido fora dela (redesenhar o painel, ou trocar de pessoa, deixava
      // a fileira parada onde estava)
      const f = this.filtroDoArmario;
      if (ativo && (b.offsetLeft < f.scrollLeft || b.offsetLeft + b.offsetWidth > f.scrollLeft + f.clientWidth)) {
        f.scrollLeft = Math.max(0, b.offsetLeft - 12);
      }
    }
  }

  /**
   * Desenha os botões do filtro com quantas peças há em cada parte.
   *
   * `conjuntos` é quantos CONJUNTOS (ou peças deles) a lista tem: com algum,
   * entra o botão 👗 Conjuntos logo depois do "Tudo" (era o 🎃 Fantasias;
   * pedido do Renan: achar as fantasias rápido, e depois todos os conjuntos).
   */
  private pintarFiltro(quantas: ReadonlyArray<number>, conjuntos = 0): void {
    // a parte filtrada ficou vazia (vestiu a última, trocou de aba): volta ao "Tudo"
    const i = SLOTS_ROUPA.indexOf(this.filtroArmario as SlotRoupa);
    if (i >= 0 && quantas[i] === 0) this.filtroArmario = 'tudo';
    if (this.filtroArmario === 'conjuntos' && conjuntos === 0) this.filtroArmario = 'tudo';
    const total = quantas.reduce((a, b) => a + b, 0), casa = this.armarioEhMovel;
    this.filtroDoArmario.innerHTML =
      `<button data-filtro="tudo" role="tab">${casa ? DESENHO_DO_CABIDE : ''}Tudo <span>${total}</span></button>` +
      (conjuntos > 0 ? `<button data-filtro="conjuntos" role="tab">${casa ? DESENHO_DO_CONJUNTO : '👗'} Conjuntos <span>${conjuntos}</span></button>` : '') +
      SLOTS_ROUPA.map((slot, k) =>
        `<button data-filtro="${slot}" role="tab"${quantas[k] === 0 ? ' disabled' : ''}>` +
        `${casa ? DESENHO_DA_PARTE[k] : ICONE_DA_PARTE[k]} ${PARTES[k]} <span>${quantas[k]}</span></button>`).join('');
    this.filtrarArmario(this.filtroArmario);
  }

  /**
   * A peça que acabou de ser vestida por um clique na lista. A legenda embaixo
   * do boneco diz o nome e a nota dela — a nota saiu dos cartões (eram eles
   * que poluíam a grade) e aparece aqui, no momento em que a peça entra no corpo.
   */
  private recemVestida: string | null = null;

  /**
   * Desenha o painel: as 6 partes do corpo em volta do boneco e o que a pessoa
   * tem para vestir.
   *
   * As 6 vagas aparecem SEMPRE, cheias ou vazias, pela mesma razao da mochila:
   * grade parada se le de relance, e a vaga vazia diz o que falta. Elas ficam
   * dos dois lados do boneco, cada uma na altura da parte do corpo dela
   * (cabeça e acessório no alto, tronco e mãos no meio, pernas e pés embaixo).
   */
  renderArmario(
    vestindo: ReadonlyArray<ItemDef | null>,
    guardados: ReadonlyArray<ItemDef>,
    dono: string,
    /** as peças que a pessoa pintou no ateliê: o retrato sai na cor dela */
    tintas: Readonly<Record<string, TintaDaPeca>> = {},
  ): void {
    this.tintasDoDono = tintas;
    this.semPerderARolagem(() => this.desenharArmario(vestindo, guardados, dono));
  }
  private tintasDoDono: Readonly<Record<string, TintaDaPeca>> = {};
  /** O painel já tem a cara do lugar (o móvel desenhado, com o retrato de cada peça)? */
  private get armarioEhMovel(): boolean { return this.armario.classList.contains('movel'); }
  /** O retrato de uma peça das vitrines dos vestiários (elas chegam só com o id). */
  private retratarProduto(moldura: HTMLElement, id: string): void {
    const ficha = fichaDoItem(id); if (!ficha) return;
    moldura.className = 'icone'; porRetrato(moldura, ficha, this.tintasDoDono[id]);
  }
  /** Troca o quadradinho com emoji pelo retrato da peça. */
  private retratar(dentro: HTMLElement, item: ItemDef): void {
    const moldura = dentro.querySelector<HTMLElement>('.icone')!;
    moldura.textContent = ''; porRetrato(moldura, item, this.tintasDoDono[item.id]);
  }

  /**
   * REDESENHAR NÃO PODE MANDAR A LISTA PARA O TOPO (o Ari reparou, e já
   * tinha pedido antes): vestir, tirar ou provar uma peça redesenha o painel
   * inteiro, e a lista voltava para cima — para provar a peça do lado era
   * preciso rolar tudo de novo.
   *
   * O porquê: o redesenho esvazia a lista (`innerHTML = ''`) e, antes de
   * enchê-la de novo, o filtro MEDE a tela (`offsetLeft`, para mostrar o
   * botão escolhido). Medir obriga o navegador a montar a página naquele
   * instante, com a lista vazia — e lista vazia não tem para onde rolar: a
   * rolagem vira 0, e fica 0 quando as peças voltam.
   *
   * A saída é guardar a rolagem antes e devolver depois. A exceção é quando o
   * FILTRO mudou durante o redesenho (a parte filtrada ficou vazia e ele
   * voltou ao "Tudo"): aí a lista é outra, e começar do alto é o certo.
   */
  private semPerderARolagem(desenhar: () => void): void {
    const lista = this.listaDoArmario;
    const rolagem = lista.scrollTop;
    const filtro = this.filtroArmario;
    desenhar();
    if (this.filtroArmario === filtro) lista.scrollTop = rolagem;
  }

  private desenharArmario(
    vestindo: ReadonlyArray<ItemDef | null>,
    guardados: ReadonlyArray<ItemDef>,
    dono: string,
  ): void {
    this.donoArmario.textContent = `de ${dono}`;

    this.corpo.innerHTML = '';
    vestindo.forEach((item, i) => {
      const vaga = document.createElement('button');
      vaga.className = 'parte';
      vaga.classList.toggle('cheio', item !== null);
      vaga.classList.toggle('nova', item !== null && item.id === this.recemVestida);
      vaga.dataset.parte = String(i);
      vaga.title = item ? `${item.nome} — toque para tirar` : `${PARTES[i]}: ver o que tem`;
      vaga.innerHTML =
        `<small>${PARTES[i]}</small>` +
        (item
          ? `<span class="icone" style="--cor:${corDaPeca(item)}">${item.icone}</span><b>${item.nome}</b><em>tirar</em>`
          : `<span class="icone vazio">${this.armarioEhMovel ? DESENHO_DA_PARTE[i] : ICONE_DA_PARTE[i]}</span><b>vazio</b>`);
      if (item && this.armarioEhMovel) this.retratar(vaga, item);
      this.corpo.appendChild(vaga);
    });

    // a legenda: o que acabou de entrar no corpo, ou a dica de como se usa
    const nova = vestindo.find((v) => v !== null && v.id === this.recemVestida) ?? null;
    const legenda = this.armario.querySelector<HTMLElement>('.legenda')!;
    legenda.classList.toggle('dica', nova === null);
    legenda.innerHTML = nova
      ? `<b>${this.armarioEhMovel ? '' : `${nova.icone} `}${nova.nome}</b>${nova.nota ? ` <small>${this.armarioEhMovel ? '' : '· '}${nova.nota}</small>` : ''}`
      : 'toque numa peça para vestir · na vaga, para tirar';

    // O acervo sai SEPARADO POR PARTE DO CORPO, na mesma ordem das vagas
    // acima. Tudo misturado numa grade só, achar a calça no meio de seis
    // vestidos era caçada; em divisões, a pessoa olha direto para a parte que
    // quer trocar. Parte sem nenhuma peça nem aparece — seção vazia é ruído.
    this.acervo.innerHTML = '';
    const quantas = SLOTS_ROUPA.map((slot) => guardados.filter((item) => item.slot === slot).length);
    // as FANTASIAS INTEIRAS que a pessoa tem (todas as peças, guardadas ou no corpo)
    const tem = new Set([...guardados.map((i) => i.id), ...vestindo.filter((v): v is ItemDef => v !== null).map((v) => v.id)]);
    const noCorpo = new Set(vestindo.filter((v): v is ItemDef => v !== null).map((v) => v.id));
    const inteiras = CONJUNTOS.filter((c) => c.pecas.every((p) => tem.has(p.id)));
    const soltas = guardados.filter((item) => ehDeConjunto(item.id)).length;
    this.pintarFiltro(quantas, inteiras.length || soltas);
    this.desenharConjuntosInteiros(inteiras, noCorpo, soltas);
    if (this.conjuntoRecem) {
      const c = inteiras.find((f) => f.id === this.conjuntoRecem);
      if (c && c.pecas.every((p) => noCorpo.has(p.id))) {
        legenda.classList.remove('dica');
        legenda.innerHTML = `<b>${c.icone} ${c.nome}</b> <small>· o conjunto inteiro</small>`;
      }
    }
    if (guardados.length === 0) {
      const vazio = document.createElement('p');
      vazio.className = 'nada';
      vazio.textContent = 'Nada guardado — está tudo no corpo.';
      this.acervo.appendChild(vazio);
      return;
    }
    SLOTS_ROUPA.forEach((slot, i) => {
      const doSlot = guardados.filter((item) => item.slot === slot).sort(porNome);
      if (doSlot.length === 0) return;
      const secao = document.createElement('section');
      secao.className = 'grupo';
      secao.dataset.slot = slot;
      // a seção que tem peça de conjunto continua de pé no filtro Conjuntos
      secao.classList.toggle('tem-conjunto', doSlot.some((item) => ehDeConjunto(item.id)));
      const titulo = document.createElement('h4');
      titulo.innerHTML = `${PARTES[i]} <span>${doSlot.length}</span>`;
      secao.appendChild(titulo);
      const grade = document.createElement('div');
      grade.className = 'pecas';
      for (const item of doSlot) {
        const peca = document.createElement('button');
        peca.className = 'peca';
        peca.classList.toggle('de-conjunto', ehDeConjunto(item.id));
        peca.dataset.id = item.id;
        // a nota inteira continua no cartão, para quem passa o mouse
        if (item.nota) peca.title = `${item.nome} — ${item.nota}`;
        peca.innerHTML =
          `<span class="icone" style="--cor:${corDaPeca(item)}">${item.icone}</span><b>${item.nome}</b>`;
        if (this.armarioEhMovel) this.retratar(peca, item);
        grade.appendChild(peca);
      }
      secao.appendChild(grade);
      this.acervo.appendChild(secao);
    });
  }

  /**
   * OS CONJUNTOS INTEIROS, no alto do filtro Conjuntos: a chave "Conjunto
   * inteiro / Peça por peça" e um cartão por conjunto montado — o ícone, as
   * cores das peças em fila, o nome e de onde veio. Tocar veste o conjunto todo;
   * o que já está no corpo tem o ✓ e tocar tira. Fora do filtro a seção não aparece
   * (CSS, `data-modo` na lista).
   */
  private desenharConjuntosInteiros(inteiras: readonly ConjuntoDeRoupa[], noCorpo: ReadonlySet<string>, soltas: number): void {
    const modo = inteiras.length === 0 ? 'pecas' : this.modoConjunto;
    this.listaDoArmario.dataset.modo = modo;
    if (inteiras.length === 0 && soltas === 0) return;
    const secao = document.createElement('section');
    secao.className = 'grupo conjuntos tem-conjunto';
    secao.dataset.slot = 'conjuntos';
    const chave = document.createElement('div');
    chave.className = 'modo-conjunto';
    chave.setAttribute('role', 'tablist');
    chave.innerHTML =
      `<button data-modo="inteira" role="tab"${inteiras.length === 0 ? ' disabled' : ''}>${this.armarioEhMovel ? '' : '🎭 '}Conjunto inteiro <span>${inteiras.length}</span></button>` +
      `<button data-modo="pecas" role="tab">${this.armarioEhMovel ? '' : '🧩 '}Peça por peça <span>${soltas}</span></button>`;
    for (const b of chave.querySelectorAll<HTMLElement>('[data-modo]')) {
      const ativo = b.dataset.modo === modo;
      b.classList.toggle('ativo', ativo);
      b.setAttribute('aria-selected', String(ativo));
    }
    secao.appendChild(chave);
    const grade = document.createElement('div');
    grade.className = 'conjuntos-inteiros';
    for (const c of inteiras) {
      const vestida = c.pecas.every((p) => noCorpo.has(p.id));
      const cartao = document.createElement('button');
      cartao.className = 'conjunto';
      cartao.classList.toggle('vestida', vestida);
      cartao.dataset.conjunto = c.id;
      cartao.title = `${c.nome} — ${c.pecas.map((p) => p.nome).join(', ')}`;
      cartao.innerHTML =
        `<span class="icone">${c.icone}</span>` +
        `<span class="amostras">${c.pecas.map((p) => `<i style="--cor:${corDaPeca(p)}"></i>`).join('')}</span>` +
        `<b>${c.nome}</b>` +
        `<small>${vestida ? '✓ vestido · tocar tira' : `${c.de} · ${c.pecas.length} peças`}</small>`;
      if (this.armarioEhMovel) {
        const moldura = cartao.querySelector<HTMLElement>('.icone')!;
        moldura.textContent = ''; porRetratoDoConjunto(moldura, c.id, c.pecas, this.tintasDoDono);
      }
      grade.appendChild(cartao);
    }
    secao.appendChild(grade);
    this.acervo.appendChild(secao);
  }

  /**
   * A ABA DE ROUPAS DE PISCINA do vestiário: a vitrine por parte do corpo,
   * a ficha da peça provada ao lado do boneco e a carteira.
   *
   * É a arara da Estella dentro do guarda-roupa, com uma diferença que vem da
   * própria aba: a peça já desbloqueada não some da vitrine — o botão da
   * ficha passa a VESTIR (ou tirar) ali mesmo, sem trocar de aba.
   *
   * PROVAR NÃO É DESBLOQUEAR: clicar na grade só veste o boneco; quem paga é
   * o botão da ficha, do outro lado do painel (mesmo motivo da Estella).
   */
  renderPiscina(dados: {
    dono: string;
    saldo: number;
    provando: string | null;
    /** as peças que a pessoa pintou no ateliê */
    tintas?: Readonly<Record<string, TintaDaPeca>>;
    /**
     * `uniforme`: a aba dos UNIFORMES do vestiário da escola — a peça não se
     * compra, se GANHA (`comoGanhar` diz onde), e o clique já veste ou tira.
     */
    uniforme?: boolean;
    pecas: ReadonlyArray<{
      id: string; nome: string; icone: string; nota?: string; slot: SlotRoupa;
      preco: number; cor: string; faixa?: string; pontos?: string; jaTem: boolean; vestida: boolean;
      comoGanhar?: string;
    }>;
  }): void {
    // vale aqui o mesmo que no guarda-roupa (`semPerderARolagem`)
    this.tintasDoDono = dados.tintas ?? {};
    this.semPerderARolagem(() => {
      if (dados.uniforme) this.renderUniformes(dados);
      else this.desenharPiscina(dados);
    });
  }

  private desenharPiscina(dados: Parameters<Ui['renderPiscina']>[0]): void {
    this.donoArmario.textContent = `de ${dados.dono}`;
    // o saldo mora no ALTO DA FICHA, que fica grudada ao lado do boneco: no pé
    // da vitrine (depois das 30 peças) ninguém chegava a ver quanto tinha
    this.armario.querySelector('.saldo')!.innerHTML = `<b>R$ ${dados.saldo}</b> <small>na carteira</small>`;

    // a vitrine por parte do corpo, na mesma ordem das vagas (como o acervo)
    this.vitrineDaPiscina.innerHTML = '';
    this.pintarFiltro(SLOTS_ROUPA.map((slot) => dados.pecas.filter((p) => p.slot === slot).length));
    SLOTS_ROUPA.forEach((slot, i) => {
      const doSlot = dados.pecas.filter((p) => p.slot === slot).sort(porNome);
      if (doSlot.length === 0) return;
      const secao = document.createElement('section');
      secao.className = 'grupo';
      secao.dataset.slot = slot;
      const titulo = document.createElement('h4');
      const tem = doSlot.filter((p) => p.jaTem).length;
      titulo.innerHTML = `${PARTES[i]} <span>${tem}/${doSlot.length}</span>`;
      secao.appendChild(titulo);
      const grade = document.createElement('div');
      grade.className = 'produtos';
      for (const p of doSlot) {
        const botao = document.createElement('button');
        botao.className = 'produto';
        botao.dataset.id = p.id;
        botao.classList.toggle('provando', p.id === dados.provando);
        botao.classList.toggle('ja-tem', p.jaTem);
        botao.classList.toggle('vestida', p.vestida);
        botao.classList.toggle('caro', !p.jaTem && p.preco > dados.saldo);
        const amostra = document.createElement('i');
        this.retratarProduto(amostra, p.id);
        botao.appendChild(amostra);
        const nome = document.createElement('b');
        nome.textContent = p.nome;
        botao.appendChild(nome);
        const etiqueta = document.createElement('em');
        etiqueta.textContent = p.vestida ? 'vestindo' : p.jaTem ? '✓ é de vocês' : `R$ ${p.preco}`;
        botao.appendChild(etiqueta);
        grade.appendChild(botao);
      }
      secao.appendChild(grade);
      this.vitrineDaPiscina.appendChild(secao);
    });

    // a ficha da peça provada, ao lado do boneco
    const escolhida = dados.pecas.find((p) => p.id === dados.provando) ?? null;
    const ficha = this.armario.querySelector<HTMLElement>('.ficha')!;
    const botao = ficha.querySelector<HTMLButtonElement>('.agir')!;
    ficha.classList.toggle('vazia', escolhida === null);
    ficha.querySelector('.nome')!.textContent = escolhida?.nome ?? 'Escolha uma peça';
    ficha.querySelector('.nota')!.textContent = escolhida?.nota ?? 'clique numa da vitrine para ver no corpo';
    ficha.querySelector('.preco')!.textContent =
      !escolhida ? '' : escolhida.jaTem ? '✓ é de vocês' : `R$ ${escolhida.preco}`;
    const falta = escolhida && !escolhida.jaTem ? escolhida.preco - dados.saldo : 0;
    botao.disabled = !escolhida || falta > 0;
    botao.classList.toggle('vestir', !!escolhida?.jaTem);
    botao.textContent = !escolhida
      ? 'Desbloquear'
      : escolhida.jaTem
        ? escolhida.vestida ? 'Tirar' : 'Vestir agora'
        : falta > 0
          ? `Faltam R$ ${falta}`
          : `Desbloquear por R$ ${escolhida.preco}`;
    ficha.querySelector('.aviso')!.textContent = falta > 0 ? 'O vestiário não fia. Nem para vocês.' : '';
  }

  /**
   * A ABA DOS UNIFORMES (vestiário da escola): a mesma vitrine por parte do
   * corpo, sem preço — cada peça diz se está vestida, se é só clicar para
   * vestir, ou onde se ganha. O clique na peça já VESTE ou TIRA (quem decide é
   * o Game); a ficha ao lado mostra a última peça clicada e repete o botão.
   */
  private renderUniformes(dados: Parameters<Ui['renderPiscina']>[0]): void {
    this.donoArmario.textContent = `de ${dados.dono}`;
    this.vitrineDaPiscina.innerHTML = '';
    this.pintarFiltro(SLOTS_ROUPA.map((slot) => dados.pecas.filter((p) => p.slot === slot).length));
    if (!dados.pecas.some((p) => p.jaTem)) {
      const nada = document.createElement('p');
      nada.className = 'nada';
      nada.textContent = 'Nenhum uniforme ainda: o Gatito entrega o dos Gatitos no fim da lição 3.';
      this.vitrineDaPiscina.appendChild(nada);
    }
    SLOTS_ROUPA.forEach((slot, i) => {
      const doSlot = dados.pecas.filter((p) => p.slot === slot).sort(porNome);
      if (doSlot.length === 0) return;
      const secao = document.createElement('section');
      secao.className = 'grupo';
      secao.dataset.slot = slot;
      const titulo = document.createElement('h4');
      titulo.innerHTML = `${PARTES[i]} <span>${doSlot.length}</span>`;
      secao.appendChild(titulo);
      const grade = document.createElement('div');
      grade.className = 'produtos';
      for (const p of doSlot) {
        const botao = document.createElement('button');
        botao.className = 'produto uniforme';
        botao.dataset.id = p.id;
        botao.classList.toggle('provando', p.id === dados.provando);
        botao.classList.toggle('ja-tem', p.jaTem);
        botao.classList.toggle('vestida', p.vestida);
        botao.classList.toggle('trancada', !p.jaTem);
        const amostra = document.createElement('i');
        this.retratarProduto(amostra, p.id);
        botao.appendChild(amostra);
        if (!p.jaTem) botao.insertAdjacentHTML('beforeend', `<span class="cadeado">${DESENHO_DO_CADEADO}</span>`);
        const nome = document.createElement('b');
        nome.textContent = p.nome;
        botao.appendChild(nome);
        const etiqueta = document.createElement('em');
        etiqueta.textContent = p.vestida ? '✓ vestindo' : p.jaTem ? 'vestir' : (p.comoGanhar ?? 'ainda não é sua');
        botao.appendChild(etiqueta);
        grade.appendChild(botao);
      }
      secao.appendChild(grade);
      this.vitrineDaPiscina.appendChild(secao);
    });

    const escolhida = dados.pecas.find((p) => p.id === dados.provando) ?? null;
    const ficha = this.armario.querySelector<HTMLElement>('.ficha')!;
    const botao = ficha.querySelector<HTMLButtonElement>('.agir')!;
    ficha.classList.toggle('vazia', escolhida === null);
    ficha.querySelector('.nome')!.textContent = escolhida?.nome ?? 'Os uniformes da escola';
    ficha.querySelector('.nota')!.textContent = escolhida?.nota ?? 'clique numa peça para vestir ou tirar';
    ficha.querySelector('.preco')!.textContent = !escolhida ? '' : escolhida.vestida ? '✓ vestindo' : escolhida.jaTem ? '✓ é de vocês' : '';
    botao.disabled = !escolhida || !escolhida.jaTem;
    botao.classList.toggle('vestir', !!escolhida?.jaTem);
    botao.textContent = !escolhida ? 'Vestir' : !escolhida.jaTem ? 'Ainda não é sua' : escolhida.vestida ? 'Tirar' : 'Vestir agora';
    ficha.querySelector('.aviso')!.textContent = escolhida && !escolhida.jaTem ? (escolhida.comoGanhar ?? '') : '';
  }

  /** Trocou de aba no vestiário. */
  onTrocarAbaDoArmario: ((aba: 'vestir' | 'piscina') => void) | null = null;
  /** Trocou o boneco entre o traje de banho e o de rua. */
  onTrajeDoBoneco: ((traje: 'normal' | 'banho') => void) | null = null;
  /** Clicou numa peça da vitrine de piscina: prova no boneco. */
  onProvarNaPiscina: ((id: string) => void) | null = null;
  /** Apertou o botão da ficha: desbloquear, vestir ou tirar a peça provada. */
  onAgirNaPiscina: (() => void) | null = null;

  /** Clicou numa das 4 partes do corpo para TIRAR o que está lá. */
  onTirarParte: ((indice: number) => void) | null = null;
  /** Clicou numa peça guardada para VESTIR. */
  onVestirPeca: ((id: string) => void) | null = null;
  /** O painel vai abrir: o Game desenha e prepara o boneco. */
  onAbrirArmario: (() => void) | null = null;
  onFecharArmario: (() => void) | null = null;
  /** Arrastou o boneco: quanto girar, em radianos. */
  onGirarBoneco: ((delta: number) => void) | null = null;

  /**
   * Arrastar o boneco para girar.
   *
   * `pointer*` e nao `mouse*`: e o mesmo caminho para dedo e para mouse, e o
   * jogo e mostrado no celular tanto quanto no computador. A captura garante
   * que soltar fora do buraco ainda encerre o giro.
   */
  private ligarGiroDoBoneco(): void {
    let arrastando = false;
    let ultimoX = 0;
    this.boneco.addEventListener('pointerdown', (e) => {
      arrastando = true;
      ultimoX = e.clientX;
      this.boneco.setPointerCapture(e.pointerId);
    });
    this.boneco.addEventListener('pointermove', (e) => {
      if (!arrastando) return;
      this.onGirarBoneco?.((e.clientX - ultimoX) * 0.012);
      ultimoX = e.clientX;
    });
    for (const ev of ['pointerup', 'pointercancel']) {
      this.boneco.addEventListener(ev, () => { arrastando = false; });
    }

    this.corpo.addEventListener('click', (e) => {
      const vaga = (e.target as HTMLElement).closest('.parte') as HTMLElement | null;
      if (!vaga?.dataset.parte) return;
      // a vaga VAZIA mostra o que tem para ela (o filtro daquela parte); a
      // cheia tira a peça, como sempre
      if (!vaga.classList.contains('cheio')) {
        const parte = SLOTS_ROUPA[Number(vaga.dataset.parte)];
        if (this.filtroDoArmario.querySelector(`[data-filtro="${parte}"]:not(:disabled)`)) this.filtrarArmario(parte);
        return;
      }
      this.onTirarParte?.(Number(vaga.dataset.parte));
    });
    this.acervo.addEventListener('click', (e) => {
      const alvo = e.target as HTMLElement;
      // a chave do filtro Conjuntos: o conjunto inteiro ou peça por peça (o BOTÃO: a lista também leva `data-modo`, e
      // qualquer toque dentro dela seria lido como a chave)
      const modo = alvo.closest<HTMLElement>('.modo-conjunto [data-modo]')?.dataset.modo;
      if (modo === 'inteira' || modo === 'pecas') {
        if (this.modoConjunto === modo) return;
        this.modoConjunto = modo;
        this.listaDoArmario.dataset.modo = modo;
        this.listaDoArmario.scrollTop = 0;
        for (const b of this.acervo.querySelectorAll<HTMLElement>('.modo-conjunto [data-modo]')) {
          const ativo = b.dataset.modo === modo;
          b.classList.toggle('ativo', ativo);
          b.setAttribute('aria-selected', String(ativo));
        }
        this.som?.('menu');
        return;
      }
      const conjunto = alvo.closest<HTMLElement>('.conjunto')?.dataset.conjunto;
      if (conjunto) {
        this.conjuntoRecem = conjunto;
        this.recemVestida = null;
        this.onVestirConjunto?.(conjunto);
        return;
      }
      const peca = alvo.closest('.peca') as HTMLElement | null;
      if (!peca?.dataset.id) return;
      this.recemVestida = peca.dataset.id;
      aprendeu('guarda-roupa');
      this.conjuntoRecem = null;
      this.onVestirPeca?.(peca.dataset.id);
    });
  }

  /* ====================================================================
   *                   A ARARA DA ESTELLA — provar e comprar
   * ==================================================================== */

  get lojaOpen(): boolean {
    return this.loja.classList.contains('show');
  }

  canvasDaLojaBoneco(): HTMLCanvasElement {
    return this.bonecoDaLoja;
  }

  abrirLoja(): void {
    if (this.lojaOpen) return;
    this.som?.('escolha');
    this.onAbrirLoja?.();
    this.loja.classList.add('show');
    this.marcarTelaAberta();
  }

  fecharLoja(): void {
    if (!this.lojaOpen) return;
    this.loja.classList.remove('show');
    this.marcarTelaAberta();
    this.onFecharLoja?.();
  }

  /**
   * Desenha a arara: a vitrine, a ficha da peça provada e o saldo.
   *
   * A PEÇA PROVADA NÃO É A COMPRADA. Clicar veste o boneco do painel e mais
   * nada — o dinheiro só sai no botão, e é por isso que a ficha e o botão
   * ficam ao lado do boneco em vez de um botãozinho por peça na grade: com
   * "comprar" em cada célula, provar e comprar viram o mesmo gesto a um pixel
   * de distância, e a compra aqui é irreversível (não há vender de volta).
   */
  renderLoja(dados: {
    arara: string;
    dono: string;
    /** quem espera a vez de provar (o outro nome no alto) */
    outro: string;
    /** de quem é a loja: a boutique da Estella ou a banca da Josefina */
    loja: 'boutique' | 'estufa';
    saldo: number;
    provando: string | null;
    tintas?: Readonly<Record<string, TintaDaPeca>>;
    pecas: ReadonlyArray<{ id: string; nome: string; nota?: string; preco: number; jaTem: boolean }>;
  }): void {
    // provar redesenha a vitrine inteira: a lista guarda onde estava, como o
    // guarda-roupa (`semPerderARolagem`) — senão provar a peça de baixo
    // levava a arara de volta para o alto
    const lista = this.loja.querySelector<HTMLElement>('.lista')!;
    const outraArara = this.loja.querySelector('.arara')!.textContent !== dados.arara;
    const rolagem = outraArara ? 0 : lista.scrollTop;
    this.desenharLoja(dados);
    lista.scrollTop = rolagem;
  }

  private desenharLoja(dados: Parameters<Ui['renderLoja']>[0]): void {
    vestirOMovel(this.loja, dados.loja);
    this.nomesNoAlto(this.loja, dados.dono, dados.outro);
    this.loja.querySelector('.arara')!.textContent = dados.arara;
    this.loja.querySelector('.saldo')!.innerHTML = `<b>R$ ${dados.saldo}</b> <small>na carteira</small>`;

    this.vitrine.innerHTML = '';
    for (const p of dados.pecas) {
      const botao = document.createElement('button');
      botao.className = 'peca';
      botao.classList.toggle('provando', p.id === dados.provando);
      botao.classList.toggle('ja-tem', p.jaTem);
      botao.classList.toggle('caro', !p.jaTem && p.preco > dados.saldo);
      botao.setAttribute('aria-pressed', String(p.id === dados.provando));
      botao.dataset.id = p.id;
      const amostra = document.createElement('i');
      const ficha = fichaDoItem(p.id);
      amostra.className = 'icone';
      if (ficha) porRetrato(amostra, ficha, dados.tintas?.[p.id]);
      botao.appendChild(amostra);
      const nome = document.createElement('b');
      nome.textContent = p.nome;
      botao.appendChild(nome);
      const etiqueta = document.createElement('em');
      etiqueta.textContent = p.jaTem ? '✓ é de vocês' : `R$ ${p.preco}`;
      botao.appendChild(etiqueta);
      this.vitrine.appendChild(botao);
    }

    const escolhida = dados.pecas.find((p) => p.id === dados.provando) ?? null;
    const ficha = this.loja.querySelector<HTMLElement>('.ficha')!;
    const comprar = this.loja.querySelector<HTMLButtonElement>('.comprar')!;
    ficha.classList.toggle('vazia', escolhida === null);
    this.loja.querySelector('.nome')!.textContent = escolhida?.nome ?? 'Escolha uma peça';
    this.loja.querySelector('.nota')!.textContent =
      escolhida?.nota ?? (escolhida ? '' : 'provar é de graça: toque numa peça e ela aparece no espelho');
    this.loja.querySelector('.preco')!.textContent =
      !escolhida ? '' : escolhida.jaTem ? '✓ é de vocês' : `R$ ${escolhida.preco}`;

    const falta = escolhida ? escolhida.preco - dados.saldo : 0;
    comprar.disabled = !escolhida || escolhida.jaTem || falta > 0;
    comprar.textContent = !escolhida
      ? 'Comprar'
      : escolhida.jaTem
        ? 'No guarda-roupa'
        : falta > 0
          ? `Faltam R$ ${falta}`
          : `Comprar por R$ ${escolhida.preco}`;
    this.loja.querySelector('.aviso')!.textContent =
      escolhida && !escolhida.jaTem && falta > 0
        ? (dados.loja === 'estufa' ? 'A Josefina não fia. Nem para vocês.' : 'A Estella não fia. Nem para vocês.')
        : '';
  }

  /** Clicou numa peça da arara: prova no boneco. */
  onProvarPeca: ((id: string) => void) | null = null;
  /** Apertou o botão de comprar a peça que está provada. */
  onComprarPeca: (() => void) | null = null;
  onAbrirLoja: (() => void) | null = null;
  onFecharLoja: (() => void) | null = null;


  /** Clique numa vaga da mão: quem decide o que fazer é o Game. */
  onEscolherSlot: ((indice: number) => void) | null = null;
  /** Item arrastado (ou tocado) de uma vaga para outra. */
  onMoverItem: ((de: Vaga, para: Vaga) => boolean) | null = null;
  /** Jogar fora o item de uma vaga. Não volta. */
  onDescartar: ((de: Vaga) => void) | null = null;
  /** Chamado toda vez que a mochila vai abrir, para o Game desenhar as vagas. */
  onAbrirMochila: (() => void) | null = null;

  // ------------------------------------------------ arrastar e tocar

  /**
   * A trava de categoria, do lado da tela.
   *
   * O `SaveState` já recusa sozinho — é ele quem manda. Isto existe só para a
   * recusa ter VOZ: sem o aviso, tocar o sorvete numa vaga de vestimenta não
   * fazia nada e parecia um toque que não pegou.
   */
  private podeIrPara(
    tipo: string | undefined,
    lista: 'mao' | 'vestivel',
    funcional = false,
  ): boolean {
    if (!tipo) return true;
    if (tipo === 'vestivel' && lista === 'mao') {
      // desequipar para a mochila só vale para vestimenta FUNCIONAL: roupa
      // cosmética não ocupa vaga de mão, e aqui a única saída dela é o descarte
      if (funcional) return true;
      this.toast('Roupa só se troca no guarda-roupa', '👗');
      return false;
    }
    if (tipo === 'mao' && lista === 'vestivel') {
      this.toast('Este item não pode ser vestido', '🚫');
      return false;
    }
    return true;
  }

  private endereco(el: HTMLElement): Vaga | null {
    const vaga = el.closest('.slot') as HTMLElement | null;
    if (!vaga?.dataset.slot) return null;
    return {
      lista: vaga.closest('.vestiveis') ? 'vestivel' : 'mao',
      indice: Number(vaga.dataset.slot),
    };
  }

  /**
   * O caminho do DEDO.
   *
   * A API de drag-and-drop do HTML5 não existe no toque — `dragstart` nunca
   * dispara num celular. Sem este toca-pega/toca-solta, desequipar um item
   * seria impossível no telefone, que é onde o jogo mais é mostrado.
   *
   * Na lista da mão o toque tem dois papéis: sem nada na pinça, ele escolhe o
   * slot principal; com algo na pinça, ele solta ali.
   */
  private tocarVaga(e: Event): void {
    const onde = this.endereco(e.target as HTMLElement);
    if (!onde) return;
    aprendeu('mochila');

    if (this.pegou) {
      const de = this.pegou;
      if (de.lista === onde.lista && de.indice === onde.indice) {
        this.pegou = null;
        this.marcarPego(null);
        return;
      }
      // categoria errada: o item CONTINUA na pinça, para a pessoa poder tocar
      // numa vaga válida em seguida em vez de recomeçar
      if (!this.podeIrPara(this.tipoNaPinca, onde.lista, this.funcionalNaPinca)) return;
      this.pegou = null;
      this.marcarPego(null);
      if (this.onMoverItem?.(de, onde)) this.som?.('escolha');
      return;
    }

    const vaga = (e.target as HTMLElement).closest('.slot') as HTMLElement;
    // vaga vazia da mão continua servindo para escolher o slot principal
    if (onde.lista === 'mao' && !vaga.classList.contains('cheio')) {
      this.som?.('escolha');
      this.onEscolherSlot?.(onde.indice);
      return;
    }
    if (!vaga.classList.contains('cheio')) return;

    // vaga cheia da mão: um toque põe na mão, o segundo entra no modo mover
    if (onde.lista === 'mao' && !vaga.classList.contains('principal')) {
      this.som?.('escolha');
      this.onEscolherSlot?.(onde.indice);
      return;
    }
    this.pegou = onde;
    this.tipoNaPinca = vaga.dataset.tipo;
    this.funcionalNaPinca = vaga.dataset.funcional === 'sim';
    this.marcarPego(vaga);
    this.som?.('escolha');
  }

  private marcarPego(vaga: HTMLElement | null): void {
    for (const el of this.mochila.querySelectorAll('.slot.pego')) el.classList.remove('pego');
    vaga?.classList.add('pego');
    this.mostrarFicha(vaga ? this.endereco(vaga) : null);
    this.mochila.classList.toggle('movendo', vaga !== null);
    /*
     * O descarte só existe com um item na pinça: sem seleção não há o que
     * jogar fora, e um botão solto ali só assusta.
     *
     * Vale para peça comprada também: descartar não perde a compra, o
     * guarda-roupa repõe o que já foi pago na próxima abertura.
     */
    this.descarte.classList.toggle('show', vaga !== null);
    this.descarte.classList.remove('confirmando');
    const alvo = this.descarte.querySelector('.descartar')!;
    const nome = vaga?.querySelector('b')?.textContent ?? '';
    alvo.textContent = nome ? `🗑 Descartar ${nome}` : '🗑 Descartar';
  }

  private comecarArrasto(e: DragEvent): void {
    const onde = this.endereco(e.target as HTMLElement);
    const vaga = (e.target as HTMLElement).closest('.slot') as HTMLElement | null;
    if (!onde || !vaga?.classList.contains('cheio')) {
      e.preventDefault();
      return;
    }
    e.dataTransfer?.setData('text/plain', JSON.stringify({
      vaga: onde,
      tipo: vaga.dataset.tipo,
      funcional: vaga.dataset.funcional === 'sim',
    }));
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    vaga.classList.add('pego');
  }

  private arrastarSobre(e: DragEvent): void {
    const vaga = (e.target as HTMLElement).closest('.slot');
    if (!vaga) return;
    // sem o preventDefault o navegador recusa a solta e o drop nunca chega
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    vaga.classList.add('alvo');
  }

  private soltarArrasto(e: DragEvent): void {
    e.preventDefault();
    const para = this.endereco(e.target as HTMLElement);
    const cru = e.dataTransfer?.getData('text/plain');
    this.limparArrasto();
    if (!para || !cru) return;
    try {
      const { vaga, tipo, funcional } = JSON.parse(cru) as
        { vaga: Vaga; tipo?: string; funcional?: boolean };
      if (!this.podeIrPara(tipo, para.lista, funcional === true)) return;
      if (this.onMoverItem?.(vaga, para)) this.som?.('escolha');
    } catch {
      /* arrasto de fora da mochila: ignora */
    }
  }

  private limparArrasto(): void {
    for (const el of this.mochila.querySelectorAll('.slot.pego, .slot.alvo')) {
      el.classList.remove('pego', 'alvo');
    }
  }
}
