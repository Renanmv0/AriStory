import { chaveDaFoto, guardarFoto } from './fotosDasMemorias';
import * as THREE from 'three';
import { IsoCamera } from './IsoCamera';
import { Input } from './Input';
import { SaveState, type PontoDeVolta } from './SaveState';
import { matrizSoQuandoMexe } from './matrizSoQuandoMexe';
import { Ui, type LembreteDoDiario } from '../ui/Ui';
import { Player } from '../entities/Player';
import { Companion } from '../entities/Companion';
import { Beijo } from '../entities/Beijo';
import { BeijoDeitado } from '../entities/BeijoDeitado';
import { DancaLenta } from '../entities/DancaLenta';
import { Coracoes } from '../entities/Coracoes';
import { MaosDadas } from '../entities/MaosDadas';
import { Som } from '../audio/Som';
import type { SomNome } from '../audio/efeitos';
import { CharacterRig } from '../characters/CharacterRig';
import type { PoseLivre } from '../characters/poseLivre';
import { Previa } from '../characters/Previa';
import { TESTE_DO_AEROPORTO, chaveirosNestaPagina } from '../eventos/ViagemDosBebitos';
import { RECEBIDOS } from '../eventos/chales/acesso';
import { hoje, type OQueSaiu } from '../minigames/rodaDagua';
import type { OQueEspirrou } from '../minigames/cogumelao';
import type { RodaDagua } from '../world/chaveirosData';
import { chaveirosQueChamam, conheceOsEsquisitos } from '../eventos/Avesso';
import { VOZES } from '../characters/vozes';
import {
  FLAG_DO_ATELIE, PRECO_DO_ATELIE, chaveDaTinta, corAtual, podeTingir, temDetalhe, type ParteDaTinta,
} from '../world/tintas';
import { WorldBuilder } from '../world/WorldBuilder';
import type { Interactable } from '../world/Interactable';
import {
  SLOTS_ROUPA,
  type Coleta,
  type DadosDaCorrida, type DadosDaViagem,
  type Bounds,
  type DecoracaoNoSave,
  type CarrinhoNaMao,
  type GameAPI,
  type HoldPose,
  type ItemDef,
  type Loadout,
  type Memory,
  type SceneAmbient,
  type SceneDef,
  type SlotRoupa,
  type Sosia,
  type Vaga,
} from './types';
import {
  CONJUNTOS, ITENS, MODA_PRAIA, MODA_PRAIA_ANTIGA, PECAS_DE_SEMPRE, PREMIOS_DA_APOSTILA, PREMIOS_DA_ARENA, PREMIOS_DA_PORTARIA, UNIFORMES_DA_ESCOLA, definirEstiloDoRegador, fichaDoItem, modeloDoItem, poseNaMao,
} from '../world/itens';
import type {
  AcaoNaLoja, BotaoDoPosicionador, CartaNaTela, ConteudoDaLoja, ConteudoDoArsenal, ConteudoDoLivro, ContextoDaEscolha,
  EstadoDoPosicionador, FimDoJardim, SaidaDaLoja,
} from '../minigames/jardim/tela';
import type { ConteudoDaCaderneta } from '../ui/caderneta';
import type { ConteudoDoCaderno } from '../ui/cadernoDeFigurinos';
import { CADERNO_DE_FIGURINOS, FIGURINOS, lookAberto, vestirFigurinos, guardarLook, lookGuardado, nuvemDeBrilho, trocarLook, turmaNaCena } from '../eventos/figurinos';
import type { Bicho } from '../entities/bichos/Bicho';
import type { ConteudoDoBau, ConteudoDoComputador, SaidaDoBau, SaidaDoComputador } from '../ui/painelDoQuintal';
import type { CofreDeCodigos } from '../ui/appSecreto';
import { Oclusao, type VigiaDaOclusao } from './Oclusao';
import { PosProcessamento, type EfeitosDeTela } from './posProcessamento';
import { Apontador } from './Apontador';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { EstiloDeRegador } from '../world/regador';
import { MEMORIAS, type MemoriaPintada } from '../world/memoriasData';
import { retratoDePraga } from '../world/retratoDePraga';
import { retratoDoFalante, rostoDoElenco } from '../world/retratoDoElenco';
import type { BebitoBookNoSave, Escritor } from '../minigames/bebitoBook';
import type { ResultadoDoBebitoBook } from '../ui/bebitoBook';
import { MODULOS, moduloAtual, moduloDaLicao } from '../minigames/aula/apostila';
import type { ProgressoDaApostila, ResultadoDaApostila } from '../minigames/aula/tipos';
import { ARI, RENAN } from '../characters/cast';
import { retratoDaDecoracao } from '../world/decoracoes';
import { ChessEngine, type Cor } from '../entities/ChessEngine';
import type { ConviteDeXadrez, FimDeXadrez } from '../ui/mesaDeXadrez';
import type { PainelDaPortaria } from '../ui/mesaDaPortaria';
import { codigoDoSave, saveDoCodigo } from './codigoDoSave';
import { CARDAPIO } from '../world/cardapioData';
import { INSCRITOS } from '../world/adversariosData';
import { CHAVE, MELHORIAS, ROSTO_DO_CLIENTE, TURNOS, comprarMelhoria, turnoAberto } from '../minigames/turnosDoMania';
import type { ConteudoDaEscala, TurnoNaEscala } from '../ui/escalaDoWalter';
import type { CharacterSpec } from '../characters/spec';
import type { FichaDoBebitoMobile } from '../world/bebitoMobile/ficha';
import { ChaveiroNaCintura } from '../characters/ChaveiroNaCintura';
import type { JeitoDeSentar } from '../characters/CharacterRig';
import type { Nuvem } from './nuvem/Nuvem';
import { PainelDaConta } from '../ui/painelDaConta';

interface LoadedScene {
  def: SceneDef;
  world: WorldBuilder;
}

/**
 * Orquestrador: cuida do renderer, das luzes, do loop e da troca de cena.
 * Cenas e interativos so conversam com ele pela interface GameAPI.
 */
export class Game implements GameAPI {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly iso = new IsoCamera();
  private readonly input: Input;
  private readonly ui: Ui;
  private readonly save = new SaveState();
  /** o boneco do painel do guarda-roupa; corpo proprio, cena e canvas proprios */
  private readonly previa: Previa;
  /**
   * O BONECO DA ARARA é um SEGUNDO `Previa`, e não o mesmo do guarda-roupa.
   *
   * Um `WebGLRenderer` vive amarrado a UM canvas, e os dois paineis tem o seu
   * — mover o canvas de um para o outro na hora de abrir seria trocar o
   * contexto de lugar a cada interacao. Montar um rig e barato (e geometria
   * procedural, o jogo ja monta dois no comeco), entao a copia sai mais
   * simples e nao pode quebrar o painel do quarto.
   */
  private readonly previaDaLoja: Previa;
  /** o boneco da coleção de chaveiros, de perto na cintura; nasce na primeira vez que o painel abre */
  private previaDaCintura: Previa | null = null;
  private readonly player: Player;
  private readonly parceiro: Companion;
  private readonly clock = new THREE.Clock();
  private readonly coracoes: Coracoes;
  private readonly beijo: Beijo;
  /** o beijo DEITADO (a barraca da clareira): da cena, por `beijarDeitados` */
  private readonly beijoDeitado: BeijoDeitado;
  private readonly dancaLentaDaDupla = new DancaLenta();
  /** os dois de patins na marra, durante uma cena (a dança no gelo): ver `patinsNaCena` */
  private patinsDaCena = false;
  /** o id da cena de agora — já vale DURANTE o `build` dela (o `current` só muda no fim) */
  private idDaCena = '';
  private readonly maos: MaosDadas;
  private readonly audio = new Som();

  private readonly hemi: THREE.HemisphereLight;
  private readonly sun: THREE.DirectionalLight;
  /** a altura do piso onde a cena tem relevo (o trapiche do lago); `null` = chão em `y = 0` */
  /** o céu de base de um evento por cima do `ambient` da cena (o inverno do dia de Natal); some na troca de cena */
  private ceuDeBase: Partial<SceneAmbient> | null = null;
  private relevoDaCena: ((x: number, z: number) => number) | null = null;
  /** o chão que anda (a esteira do aeroporto): a velocidade em cada ponto */
  private correntezaDaCena: ((x: number, z: number) => { x: number; z: number } | null) | null = null;

  private current: LoadedScene | null = null;
  private hot: Interactable | null = null;
  private cameraTarget: THREE.Object3D | null = null;
  private transitioning = false;
  /** algum painel ou fala por cima do jogo, no último quadro */
  private ocupado = false;
  /** o beijo esta ao alcance neste frame (checado no fim do frame anterior) */
  private podeBeijar = false;
  /**
   * COMENDO O QUE ESTÁ NA MÃO (um lanche da máquina da escola): o braço leva
   * à boca por pouco mais de um segundo e só então o item some da mochila.
   * `null` fora disso.
   */
  private comendo: { resta: number; item: ItemDef } | null = null;
  /** o prompt na tela agora é o de comer (e não o de um interativo) */
  private promptDeComer = false;
  /** id do item que cada rig esta segurando agora, para nao reconstruir a malha */
  private readonly naMao = new Map<string, string | null>();
  /** distância andada desde o último passo ouvido */
  private trilha = 0;
  private elapsed = 0;
  private shadowSpan = 0;
  private traje: 'normal' | 'banho' = 'normal';
  /** o traje de cada corpo, quando os dois estão diferentes (no clube nevado, só quem está na água fica de banho) */
  private readonly trajeDoCorpo = new Map<object, 'normal' | 'banho'>();

  private readonly moveDir = new THREE.Vector3();
  private readonly camAim = new THREE.Vector3();
  /** camera de perspectiva do ping pong; só nasce quando alguém pede */
  private camOmbro: THREE.PerspectiveCamera | null = null;
  /**
   * O PÓS-PROCESSAMENTO (`core/posProcessamento.ts`): só nasce quando uma cena
   * pede efeito de tela, e só desenha enquanto estiver `ativo`. Sem ele o
   * quadro sai pelo `renderer.render()` puro, como sempre saiu.
   */
  private pos: PosProcessamento | null = null;
  /** clicar, passar o mouse e arrastar no mundo (`core/Apontador.ts`) */
  private readonly apontador: Apontador;
  /**
   * A CÂMERA LIVRE do laboratório: perspectiva + `OrbitControls`. Enquanto
   * existe, é ela que desenha (ganha até da câmera de cutscene).
   */
  private drone: { camera: THREE.PerspectiveCamera; controles: OrbitControls } | null = null;
  /**
   * De onde o sol vem, em relação a quem a câmera segue. É o `(14, 20, 9)` de
   * sempre; só o `luzDoCeu({ sunDir })` muda, e a troca de cena devolve.
   */
  private readonly dirDoSol = DIR_DO_SOL.clone();

  constructor(
    private readonly root: HTMLElement,
    private readonly scenes: Record<string, SceneDef>,
    private readonly dupla: readonly CharacterSpec[],
    /** onde o jogo começa quando não há progresso salvo */
    private readonly cenaInicial = Object.keys(scenes)[0],
  ) {
    // (o chaveiro da orelha toca sozinho na cintura, e nunca por cima de uma conversa)
    ChaveiroNaCintura.aoTocar = (qual) => { if (!this.emDialogo()) this.audio.play(qual); };
    // peça parada não refaz a matriz a cada frame (ver o arquivo)
    matrizSoQuandoMexe();
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    root.appendChild(this.renderer.domElement);

    this.ui = new Ui(root);
    // a cor da fala de cada personagem (a etiqueta do nome e o pontilhado)
    this.ui.vozes = VOZES;
    this.previa = new Previa(this.ui.canvasDoBoneco());
    this.previaDaLoja = new Previa(this.ui.canvasDaLojaBoneco());
    this.ui.setMemories(this.save.memories);
    this.ui.onTouchAction = () => this.input.tapAction();
    this.ui.onTouchSwap = () => this.input.tapSwap();
    this.ui.onAbrirCaderno = () => this.abrirCaderno();
    this.ui.onAbrirCaderneta = () => this.abrirCaderneta();
    this.ui.caderneta.aoMostrar = (ponto, nome) => void this.mostrarLugar(ponto, nome);
    this.ui.aoPedirAjuda = () => { if (this.jardimNaTela) this.ajudaPedida = true; };
    this.ui.onTouchGirar = (dir) => this.input.tapGirar(dir);
    // clique numa vaga da mochila escolhe qual item fica na mao
    this.ui.onEscolherSlot = (i) => this.setActiveHandSlot(i);
    this.ui.onMoverItem = (de, para) => this.moveItem(de, para);
    this.ui.onDescartar = (de) => this.descartarDaVaga(de);
    this.ui.onAbrirMochila = () => this.pintarMochila();
    this.ui.onAbrirChaveiros = () => this.abrirChaveiros();
    this.ui.chaveiros.aoEscolher = (id) => this.pendurarChaveiro(id);
    this.ui.chaveiros.aoTrocar = (id) => this.trocarMoedinhas(id);
    this.ui.chaveiros.aoTrocarPessoa = () => this.input.tapSwap();
    this.ui.chaveiros.aoGirar = (d) => this.previaDaCintura?.girar(d);
    this.ui.chaveiros.aoFechar = () => { this.trocandoMoedinhas = false; this.pintarMochila(); if (this.ui.armarioOpen) this.pintarArmario(); this.ui.telaMudou(); const f = this.fecharamOsChaveiros; this.fecharamOsChaveiros = null; f?.(); };
    this.ui.onAbrirArmario = () => this.pintarArmario();
    this.ui.onGirarBoneco = (d) => this.previa.girar(d);
    // o nome do outro, no alto do guarda-roupa: o T de quem joga no celular
    this.ui.onTrocarPessoaNoArmario = () => this.input.tapSwap();
    this.ui.onProvarPeca = (id) => this.provarPeca(id);
    this.ui.onComprarPeca = () => this.comprarProvada();
    this.ui.onTirarParte = (i) => {
      if (!this.tirarPeca(this.playerId(), i)) return;
      this.audio.play('escolha');
      this.pintarArmario();
    };
    this.ui.onVestirPeca = (id) => {
      if (!this.vestirPeca(this.playerId(), id)) return;
      this.audio.play('escolha');
      this.pintarArmario();
    };
    // a FANTASIA INTEIRA do filtro 🎃: um toque veste tudo (ou tira)
    this.ui.onVestirConjunto = (id) => {
      if (!this.vestirConjuntoInteiro(id)) return;
      this.audio.play('escolha');
      this.pintarArmario();
    };

    // O VESTIÁRIO DO CLUBE é este mesmo guarda-roupa, com outro nome e uma
    // aba a mais (pedido do Renan): a das roupas de piscina, que se provam no
    // boneco e se desbloqueiam pagando. Vestir e tirar continuam passando
    // pelos mesmos dois métodos — um jeito só de vestir, um jeito só de tirar.
    this.ui.onTrocarAbaDoArmario = (aba) => {
      if (this.abaDoArmario === aba) return;
      this.abaDoArmario = aba;
      this.provandoNaPiscina = null;
      this.audio.play('menu');
      this.pintarArmario();
    };
    this.ui.onTrajeDoBoneco = (traje) => {
      this.trajeDoBoneco = traje;
      this.previa.vestirTraje(traje);
      this.audio.play('escolha');
      this.pintarArmario();
    };
    this.ui.onProvarNaPiscina = (id) => this.provarNaPiscina(id);
    // O ATELIÊ DE TINGIMENTO: o mesmo painel, em outro modo (`abrirAtelie`)
    this.ui.atelie.onEscolher = (id) => {
      this.atelieEscolhida = id;
      this.atelieParte = 'cor';
      this.audio.play(id ? 'escolha' : 'menu');
      this.pintarArmario();
    };
    this.ui.atelie.onParte = (parte) => {
      if (this.atelieParte === parte) return;
      this.atelieParte = parte;
      this.audio.play('escolha');
      this.pintarArmario();
    };
    this.ui.atelie.onPintar = (cor) => this.pintarNoAtelie(cor);
    this.ui.atelie.onDesbloquear = () => this.desbloquearAtelie();
    this.ui.atelie.onVestir = () => {
      if (!this.atelieEscolhida || !this.vestirPeca(this.playerId(), this.atelieEscolhida)) return;
      this.audio.play('escolha');
      this.pintarArmario();
    };
    this.ui.onAgirNaPiscina = () => this.agirNaPiscina();
    // SEGURAR o ✨ é segurar uma tecla, e qual depende de onde se está: fora
    // da rodada é o F (a carga do frisbee); na rodada do jardim é o E, que é o
    // que a carta do Balde lê (segurar derrama o tanque). Lá o F chamaria o
    // par, e o dedo que queria o balde pedia ajuda sem querer. Soltar solta as
    // duas: a rodada pode ter começado ou acabado no meio da segurada.
    this.ui.onTouchHold = (down) => {
      if (down) this.input.setVirtualDown(this.jardimNaTela ? 'KeyE' : 'KeyF', true);
      else {
        this.input.setVirtualDown('KeyE', false);
        this.input.setVirtualDown('KeyF', false);
      }
    };
    this.ui.onRestart = () => this.restart();
    // o backup do progresso no menu: copiar o código e restaurar um colado
    this.ui.onCopiarProgresso = () => codigoDoSave(this.save.emTexto());
    this.ui.onRestaurarProgresso = async (codigo) => {
      const texto = await saveDoCodigo(codigo);
      if (!texto || !this.save.substituirPor(texto)) return false;
      // o save novo já está gravado (e o jogo congelado): recarregar põe ele em tudo
      setTimeout(() => location.reload(), 1200);
      return true;
    };
    this.ui.som = (nome) => this.audio.play(nome);
    this.ui.onToggleSom = () => {
      this.audio.setMudo(this.audio.ligado);
      this.ui.setVolume(this.audio.volume);
      if (this.audio.ligado) this.audio.play('menu');
    };
    this.ui.onVolume = (volume, soltou) => {
      this.audio.setVolume(volume);
      this.ui.setVolume(this.audio.volume);
      if (soltou) this.audio.play('menu');
    };
    this.ui.setVolume(this.audio.volume);
    this.input = new Input(this.renderer.domElement);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8aa06a, 1.05);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff2d0, 1.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 220;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    const cam = this.sun.shadow.camera;
    cam.left = -22;
    cam.right = 22;
    cam.top = 22;
    cam.bottom = -22;
    cam.updateProjectionMatrix();
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    this.player = new Player(new CharacterRig(dupla[0]));
    this.scene.add(this.player.object);

    this.coracoes = new Coracoes(this.scene);
    this.beijo = new Beijo(this.coracoes);
    this.beijo.onSom = (nome) => this.audio.play(nome);
    this.beijoDeitado = new BeijoDeitado(this.coracoes);
    this.beijoDeitado.onSom = (nome) => this.audio.play(nome);
    this.maos = new MaosDadas(this.coracoes);
    this.maos.onSom = (nome) => this.audio.play(nome);

    this.parceiro = new Companion(new CharacterRig(dupla[1] ?? dupla[0]));
    this.parceiro.setVisible(dupla.length > 1);
    this.scene.add(this.parceiro.object);

    // o apontador: o Input repassa cada evento de ponteiro, e o clique vira
    // uma chamada da peça com o próprio jogo como GameAPI
    this.apontador = new Apontador(
      this.renderer.domElement,
      (alvo, ponto) => alvo.def.aoClicar?.(this, ponto),
      (texto, x, y) => this.ui.mostrarDica(texto, x, y),
    );
    this.input.aoApontar = (e) => this.apontador.evento(e);

    window.addEventListener('resize', this.onResize);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: false });
  }

  // ------------------------------------------------------------------ boot

  async start(sceneId?: string, entry?: string): Promise<void> {
    const id = sceneId ?? (this.scenes[this.save.scene] ? this.save.scene : this.cenaInicial);
    this.build(id, entry);
    this.iso.snapTo(this.player.chest);
    this.renderer.render(this.scene, this.iso.camera);
    this.ui.hideBoot();
    this.renderer.setAnimationLoop(this.tick);
  }

  /**
   * Apaga o progresso e volta para o começo — é o "recomeçar" do menu, para
   * mostrar o jogo do zero para alguém. Zera diário, flags e contadores, põe o
   * Ari de volta no comando e leva os dois para a cena inicial.
   */
  /**
   * A CONTA NA NUVEM troca o save por este (o da conta, que veio de outro
   * aparelho): o de agora fica na cópia `…antes` e o jogo congela até a página
   * recarregar (`core/nuvem/Nuvem.ts`).
   */
  trocarSaveDaNuvem(texto: string, guardarCopia = true): boolean {
    return this.save.substituirPor(texto, guardarCopia);
  }

  /**
   * Ninguém no meio de nada? Só nessa hora a conta na nuvem troca o save (a página recarrega) ou abre a pergunta dela. O menu
   * aberto vale, desde que não seja a pausa de um minigame ou de uma cena.
   */
  horaCalma(): boolean {
    if (this.transitioning || !this.current || this.player.locked || this.trocaBloqueada || this.cameraDeCena()) return false;
    return this.ui.menuOpen || !this.ocupado;
  }

  /** outra aba do jogo gravou por cima desta? (`SaveState.outraAbaGravou`) */
  get abaVelha(): boolean { return this.save.abaVelha; }
  outraAbaGravou(): boolean { return this.save.outraAbaGravou(); }

  /** o painel "☁️ Conta" no menu (`ui/painelDaConta.ts`) */
  ligarPainelDaConta(nuvem: Nuvem): void {
    new PainelDaConta(this.ui, nuvem, (nome) => this.audio.play(nome));
  }

  restart(): void {
    this.save.reset();
    this.ui.setMemories(this.save.memories);
    if (this.player.rig.spec.id !== this.dupla[0].id) this.swapCharacters();
    this.ui.showHints();
    this.goTo(this.cenaInicial);
    this.audio.play('recomecar');
    this.ui.toast('Do começo, então', '🔄');
  }

  // ---------------------------------------------------------------- cenas

  private build(id: string, entry?: string): void {
    const def = this.scenes[id];
    if (!def) throw new Error(`cena desconhecida: ${id}`);

    if (this.current) {
      this.scene.remove(this.current.world.root);
      this.current.world.dispose();
    }
    // nenhum efeito de tela, câmera livre, luz mexida ou clique pela metade
    // atravessa a troca. ANTES do `def.build()`: é na montagem que a cena nova
    // pede os efeitos dela (o laboratório liga o brilho ali)
    this.pos?.configurar(null, this.iso.camera);
    this.cameraLivre(null);
    this.dirDoSol.copy(DIR_DO_SOL);
    this.apontador.soltarTudo();
    // o relevo (o trapiche do lago) é da cena: a próxima começa no chão
    this.relevoDaCena = null;
    this.correntezaDaCena = null;
    this.input.ligarGestos(false);
    // o céu de base trocado por um evento (o inverno do dia de Natal) também é da cena
    this.ceuDeBase = null;

    const world = new WorldBuilder(this);
    world.setSeed(hashSeed(id));
    // a cena que está de pé (ou subindo): quem pergunta no meio do `build` quer esta, e não a velha
    this.idDaCena = id;
    def.build(world);
    if (def.figurinos) vestirFigurinos(world);
    this.scene.add(world.root);
    this.current = { def, world };

    this.applyAmbient(this.ambienteDaCena(def.ambient));

    const spawn = (entry && def.entries?.[entry]) || def.spawn;
    /*
     * NENHUMA CARONA ATRAVESSA A TROCA DE CENA. Quem está numa âncora (o
     * `ridePlayer`) é FILHO dela, e a âncora mora no mundo que acabou de ser
     * jogado fora — sem voltar para a cena, o corpo some junto. A travessia do
     * computador do Ari é a primeira cutscene a trocar de cena com os dois
     * ainda na âncora (encolhidos dentro da tela); o motor devolve os dois aqui.
     */
    for (const corpo of [this.player.object, this.parceiro.object]) {
      if (corpo.parent !== this.scene) this.scene.add(corpo);
      corpo.scale.setScalar(1);
    }
    this.player.teleport(spawn.x, spawn.z, spawn.facing ?? 0);
    this.player.locked = false;
    this.player.riding = false;
    // a pose de carro morre com a cena (rede de segurança: nenhum dos dois sai de volante na mão)
    this.player.rig.setNoCarro(null);
    this.parceiro.rig.setNoCarro(null);
    // e a cabeça (a câmera de dentro do carro a esconde): nenhum dos dois entra em outra cena sem rosto
    this.player.rig.mostrarCabeca(true);
    this.parceiro.rig.mostrarCabeca(true);
    this.player.setVisible(true);
    // o que a rodada do jardim liga morre com a cena
    this.player.mira = null;
    this.player.multiplicador = 1;
    this.player.carrinho = null;
    this.player.rig.lavar(null);
    this.parceiro.rig.lavar(null);
    this.trocaBloqueada = false;
    this.limitesDoJogador = null;
    // a bandeja e o tênis do turno são da cena: não atravessam a porta
    if (this.naMaoDaCena.size || this.roupaDaCena.size) {
      for (const quem of this.naMaoDaCena.keys()) this.naMao.delete(quem);
      this.naMaoDaCena.clear();
      this.roupaDaCena.clear();
    }
    this.ui.showJardim(null);

    // o parceiro chega junto, um passo atras
    const atras = (spawn.facing ?? 0) + Math.PI;
    this.parceiro.riding = false;
    this.parceiro.teleport(
      spawn.x + Math.sin(atras) * 1.3,
      spawn.z + Math.cos(atras) * 1.3,
      spawn.facing ?? 0,
    );
    this.parceiro.setVisible(true);
    this.cameraTarget = null;
    this.hot = null;
    this.beijo.cancelar(this.player, this.parceiro);
    this.beijoDeitado.cancelar(this.player, this.parceiro);
    this.dancaLentaDaDupla.cancelar(this.player, this.parceiro);
    // a pose livre e os patins da cena não sobrevivem a uma troca de cena
    this.player.rig.setPoseLivre(null);
    this.parceiro.rig.setPoseLivre(null);
    for (const q of ['jogador', 'parceiro'] as const) { this.chaveiroFlutua(q, 0); this.chaveiroAcende(q, 0); this.arrepiarCabelo(q, 0); }
    this.patinsDaCena = false;
    this.maos.soltar(this.player, this.parceiro);
    this.coracoes.limpar();
    this.podeBeijar = false;
    this.camOmbro = null; // nenhum minigame sobrevive a uma troca de cena
    this.ui.showPlacar(null);
    this.ui.showTurno(null);
    this.ui.mostrarCesta(null);
    this.ui.visorDeFoto(false);
    this.ui.painelDaViagem(null);
    this.ui.painelDaCorrida(null);
    this.ui.mostrarBotaoDaViagem(null);
    this.parceiro.clearOrder();
    this.setSitting(false);
    // nenhuma pose de cutscene atravessa uma troca de cena: sair da praca de
    // gelo comendo nao pode deixar os dois lambendo o ar no cenario seguinte
    this.setSaboreando(false);
    this.comendo = null;
    this.promptDeComer = false;
    this.setOutfit((typeof def.outfit === 'function' ? def.outfit(this) : def.outfit) ?? 'normal');
    this.ui.hidePrompt();
    if (!def.semCartao) this.ui.sceneCard(def.name, def.subtitle);
    this.audio.setClima(this.climaDaCena(def));
    // o mundo novo não tem as malhas esmaecidas do velho
    this.oclusao.esquecer();
    // a barra do modo de decorar é da cena que saiu
    this.ui.mostrarPosicionador(null, null);
    this.reporChapeuDeCampeao();
    this.aplicarPremios();
    this.save.scene = id;
  }

  /**
   * Prêmios que ficam no corpo do personagem. O chapéu de campeão do ping pong
   * é do RIG, não do slot: ele viaja junto quando o T troca os corpos, porque
   * quem ganhou foi o personagem, não "o jogador".
   */
  private aplicarPremios(): void {
    this.sincronizarVestiveis();
  }

  /**
   * O CHAPEU DE CAMPEAO E DE QUEM GANHOU, PARA SEMPRE.
   *
   * A flag `chapeu-ping-pong:<id>` e o direito ao chapeu — a cena grava na
   * vitoria contra o parceiro. Quem tem a flag e nao tem o chapeu em lugar
   * nenhum (descartou, ou ganhou com a cabeca ocupada por outra peca) recebe
   * ele de volta no GUARDA-ROUPA, e nao na cabeca: e o mesmo padrao das
   * compras e dos premios do quadro, e arrancar o gorro de alguem para por o
   * chapeu no lugar seria o jogo vestindo a pessoa sozinho.
   *
   * E so dele, nao dos dois (diferente dos premios do quadro): quem ganhou
   * foi o personagem que estava jogando.
   */
  private reporChapeuDeCampeao(): void {
    for (const rig of [this.player.rig, this.parceiro.rig]) {
      const quem = rig.spec.id;
      if (!this.save.flag(`chapeu-ping-pong:${quem}`)) continue;
      this.save.guardar(quem, ITENS.chapeuPingPong);
    }
  }

  private indoor = false;

  /** A sombra tem que cobrir tudo que aparece na tela, senao objetos altos
   *  (a roda gigante) projetam sombras cortadas no chao. */
  private setShadowSpan(span: number): void {
    if (Math.abs(span - this.shadowSpan) < 1.5) return;
    this.shadowSpan = span;
    // quanto maior a area coberta, mais grosso o texel da sombra: sem escalar o
    // normalBias junto aparecem aqueles triangulos de acne em volta do jogador
    this.sun.shadow.normalBias = 0.04 * (span / 22);
    const cam = this.sun.shadow.camera;
    cam.left = -span;
    cam.right = span;
    cam.top = span;
    cam.bottom = -span;
    cam.updateProjectionMatrix();
  }

  private applyAmbient(a: SceneAmbient): void {
    this.scene.background = new THREE.Color(a.sky);
    this.scene.fog = a.fog !== undefined
      ? new THREE.Fog(a.fog, a.fogNear ?? 95, a.fogFar ?? 200)
      : null;

    this.hemi.color.setHex(a.ambientColor ?? a.sky);
    this.hemi.intensity = a.ambientIntensity ?? (a.indoor ? 1.35 : 1.0);

    this.sun.color.setHex(a.sunColor ?? 0xfff2d0);
    this.sun.intensity = a.sunIntensity ?? (a.indoor ? 0.85 : 1.6);
    const dir = a.sunDir ?? [14, 20, 9];
    this.sun.position.set(dir[0], dir[1], dir[2]);

    this.indoor = a.indoor === true;
    this.setShadowSpan(a.indoor ? 12 : 22);
    this.iso.setViewSize(a.indoor ? 10 : 14);
  }

  // ----------------------------------------------------------------- loop

  private tick = (): void => {
    const dt = Math.min(this.clock.getDelta(), 1 / 20);
    const world = this.current?.world;
    if (!world) return;
    /**
     * O MENU PAUSA O JOGO DE VERDADE (pedido do Renan: o Ari abriu o menu no
     * meio da rodada do jardim e os bichos continuaram comendo). Antes ele só
     * travava os controles; a cena seguia rodando por baixo. Agora, com ele
     * aberto, nada do mundo anda: nem a dupla, nem a cena (`world.updaters` —
     * a rodada do jardim, o turno do Mania, o ping pong, os bichos, as
     * animações), nem o relógio `elapsed`. Só a câmera e o desenho continuam,
     * para a tela não congelar num quadro velho. Fechou, tudo segue de onde
     * parou.
     */
    const pausado = this.ui.menuOpen;
    if (!pausado) this.elapsed += dt;

    // ------------------------------------------------------------ entrada
    const busy =
      this.ui.dialogueOpen ||
      this.ui.journalOpen ||
      this.ui.menuOpen ||
      this.ui.mochilaOpen ||
      this.ui.armarioOpen ||
      this.ui.memoriasOpen ||
      this.ui.cardapioOpen ||
      this.ui.quadroOpen ||
      this.ui.lojaOpen ||
      this.ui.cartasOpen ||
      this.ui.livroOpen ||
      this.ui.fimOpen ||
      this.ui.lojaJosefinaOpen ||
      this.ui.quintalOpen ||
      this.ui.apostilaOpen ||
      this.ui.bebitoOpen ||
      this.ui.cadernoOpen ||
      this.ui.chaveiros.aberto ||
      this.ui.caderneta.aberta ||
      this.transitioning;
    this.ocupado = busy;
    this.input.blocked = busy || this.player.locked;
    this.ui.mostrarProximoPasso(!busy && !this.player.locked && !this.cameraDeCena());

    this.ui.mostrarBotaoDaCaderneta(!busy && !this.player.locked && !this.cameraDeCena(), () => this.oQueFazer?.resumo() ?? null, () => this.oQueFazer?.tem() ?? false);

    if (this.input.justPressed('Escape')) this.aoEsc();
    // o J e o I abrem com o jogo livre e trocam um pelo outro; por cima de uma fala, de um livro ou de uma loja, não
    const { journalOpen, mochilaOpen, armarioOpen } = this.ui;
    if (this.input.justPressed('KeyJ') && (!busy || journalOpen || mochilaOpen)) this.ui.toggleJournal();
    if (
      (this.input.justPressed('KeyI') || this.input.justPressed('Tab')) &&
      (!busy || journalOpen || mochilaOpen || armarioOpen || this.ui.chaveiros.aberto)
    ) {
      if (this.ui.chaveiros.aberto) this.ui.chaveiros.fechar();
      else if (this.ui.armarioOpen) this.ui.fecharArmario();
      else if (this.ui.mochilaOpen) this.ui.closeMochila();
      else this.abrirMochila();
    }
    // a caderneta do que fazer: o O abre e fecha
    if (this.input.justPressed('KeyO')) { if (this.ui.caderneta.aberta) this.ui.caderneta.fechar(); else if (!busy) this.abrirCaderneta(); }
    // o caderno de figurinos da Estella: o C abre e fecha
    this.ui.mostrarCaderno(this.flag(CADERNO_DE_FIGURINOS));
    if (this.ui.cadernoOpen && this.input.justPressed('KeyC')) this.ui.fecharCaderno();
    else if (this.input.justPressed('KeyC') && !busy && !this.player.locked) this.abrirCaderno();
    /**
     * A TELA DAS CARTAS DO JARDIM tem o teclado inteiro para ela: 1/2/3 marcam,
     * as setas andam, E/espaço/Enter pegam. E ela NÃO tem Escape — ao contrário
     * de todas as outras telas (`aoEsc`): subir de nível sem pegar carta seria perder a
     * melhoria por acidente. O `return` depois é o que impede o mesmo E de
     * chegar no diálogo ou numa interação do cenário no mesmo quadro.
     */
    if (this.ui.cartasOpen) {
      const i = this.input;
      if (i.justPressed('Digit1') || i.justPressed('Numpad1')) this.ui.teclaDasCartas('um');
      if (i.justPressed('Digit2') || i.justPressed('Numpad2')) this.ui.teclaDasCartas('dois');
      if (i.justPressed('Digit3') || i.justPressed('Numpad3')) this.ui.teclaDasCartas('tres');
      if (i.justPressed('ArrowLeft') || i.justPressed('KeyA')) this.ui.teclaDasCartas('esquerda');
      if (i.justPressed('ArrowRight') || i.justPressed('KeyD')) this.ui.teclaDasCartas('direita');
      if (i.justPressed('KeyE') || i.justPressed('Space') || i.justPressed('Enter')) {
        this.ui.teclaDasCartas('pegar');
      }
    }
    // as setas folheiam o quadro; com ele fechado elas continuam sendo andar
    if (this.ui.memoriasOpen) {
      if (this.input.justPressed('ArrowLeft')) this.ui.folhear(-1);
      if (this.input.justPressed('ArrowRight')) this.ui.folhear(1);
    }
    // O T vale TAMBÉM com a mochila ou o guarda-roupa abertos.
    //
    // As duas telas mostram o inventário de quem está sendo controlado, então
    // trocar é como se vê — e se veste — o outro. O subtítulo da mochila já
    // prometia "T vê a do outro" e não funcionava: o `busy` engolia a tecla.
    const emTela =
      this.ui.mochilaOpen || this.ui.armarioOpen || this.ui.lojaOpen || this.ui.chaveiros.aberto;
    const podeTrocar = emTela
      ? !this.ui.dialogueOpen && !this.ui.menuOpen && !this.transitioning
      : !busy;
    // (a coleção aberta pelo mural ou pela roda está no meio de uma cena, que trava quem joga: ali a troca vale assim mesmo)
    if (podeTrocar && !this.trocaBloqueada && (!this.player.locked || this.ui.chaveiros.aberto) && this.input.justPressed('KeyT')) this.swapCharacters();
    if (!busy) {
      if (this.input.justPressed('KeyQ')) this.iso.rotate(-1);
      if (this.input.justPressed('KeyR')) this.iso.rotate(1);
    }

    if (!busy && !this.player.locked && this.input.justPressed('KeyH')) this.maoNaMao();
    // a ajuda do par, na rodada do jardim: o F (no celular, o botão do painel)
    if (this.jardimNaTela && !busy && this.input.justPressed('KeyF')) this.ajudaPedida = true;

    const acted =
      !this.ui.cartasOpen && !this.ui.menuOpen && !this.ui.journalOpen && (this.input.justPressed('KeyE') || this.input.justPressed('Space'));
    if (acted && this.ui.handleAction()) {
      // o dialogo consumiu a tecla
    } else if (acted && !busy && this.hot && !this.player.locked) {
      // qualquer interacao do cenario solta as maos: nao da para abrir a
      // geladeira com as duas maos ocupadas
      this.maos.soltar(this.player, this.parceiro);
      this.audio.play('interagir');
      void this.hot.trigger(this);
    } else if (acted && !busy && this.podeBeijar && !this.player.locked) {
      this.maos.soltar(this.player, this.parceiro);
      this.beijo.iniciar(this.player, this.parceiro, this.iso.angle);
    } else if (acted && !busy && !this.player.locked && !this.comendo && this.comivelNaMao()) {
      // com um lanche na mão e nada por perto, o E (o ✨ no celular) come
      this.comecarAComer();
    } else if (acted && !busy && !this.player.locked && this.leituraNaMao()) {
      // com um papel na mão (o mapinha da Estella) e nada por perto, o E lê
      const papel = this.leituraNaMao();
      if (papel?.leitura) {
        this.audio.play('interagir');
        void this.lerCarta(papel.leitura(this));
      }
    } else if (acted && !busy && !this.player.locked) {
      // sem interativo por perto e sem estar de frente um para o outro, o E
      // vira o carinho de contexto: de lado a lado, da a mao. E o que permite
      // a mecanica existir no celular sem mais um botao na tela.
      this.maoNaMao();
    }

    if (!pausado) this.simular(dt, world);
    this.acompanharCamera(dt, world, pausado);
  };

  /**
   * O ESC, NUM LUGAR SÓ (pedido do Renan, 2026-12-28: as teclas que todo mundo já espera). Ele volta UM passo por vez, da tela de
   * cima para a de baixo: a parte do menu, a tela aberta, a pergunta (respondida com o "Agora não" dela); e, sem nada para fechar,
   * PAUSA: abre o menu, que para o jogo de verdade. Tela nova que trava o jogo entra na lista daqui.
   */
  private aoEsc(): void {
    const ui = this.ui;
    // colocando ou arrumando um enfeite, o Esc é o X do decorador, que o lê sozinho
    if (ui.posicionando && !ui.menuOpen && !ui.dialogueOpen && !ui.journalOpen && !ui.mochilaOpen) return;
    this.input.consumir('Escape');
    const telas: ReadonlyArray<readonly [boolean, () => void]> = [
      [ui.menuOpen, () => ui.voltarNoMenu()],
      // a foto na mão devolve antes, em `ui/diario.ts`
      [ui.journalOpen, () => ui.closeJournal()],
      [ui.chaveiros.aberto, () => ui.chaveiros.fechar()],
      [ui.armarioOpen, () => ui.fecharArmario()],
      [ui.mochilaOpen, () => ui.closeMochila()],
      [ui.cadernoOpen, () => ui.fecharCaderno()],
      [ui.caderneta.aberta, () => ui.caderneta.fechar()],
      [ui.memoriasOpen, () => ui.fecharMemorias()],
      // quem espera pelo cardápio, pelo quadro e pela mesa é uma cutscene: sem esta saída a dupla ficava presa
      [ui.cardapioOpen, () => ui.fecharCardapio()],
      [ui.quadroOpen, () => ui.fecharQuadro()],
      [ui.xadrezOpen, () => ui.fecharXadrez()],
      [ui.lojaOpen, () => ui.fecharLoja()],
      [ui.livroOpen, () => ui.fecharLivro()],
      [ui.fimOpen, () => ui.fecharFim()],
      [ui.lojaJosefinaOpen, () => ui.fecharLojaDaJosefina()],
      // no computador, do aplicativo para a área de trabalho, e dela para o quarto
      [ui.quintalOpen, () => ui.voltarNoQuintal()],
      [ui.apostilaOpen, () => ui.fecharApostila()],
      [ui.bebitoOpen, () => ui.fecharBebitoBook()],
      // subir de nível sem pegar a carta seria perder a melhoria sem querer
      [ui.cartasOpen || this.transitioning, () => undefined],
    ];
    const aberta = telas.find(([sim]) => sim);
    if (aberta) aberta[1]();
    else if (!ui.recusar() && !ui.voltarNaPortaria()) ui.pausar();
  }

  /** Um passo do mundo: os corpos, os interativos e a cena. Não roda em pausa. */
  private simular(dt: number, world: WorldBuilder): void {
    this.mastigar(dt);
    // os dois rodam antes do movimento: sao eles que mandam nos corpos
    this.beijo.update(dt, this.player, this.parceiro);
    this.beijoDeitado.update(dt, this.player, this.parceiro);
    this.dancaLentaDaDupla.update(dt, this.player, this.parceiro);
    this.maos.update(dt, this.player, this.parceiro); for (const q of [this.player, this.parceiro]) { const c = q.rig.chaveiroNaCintura; if (c) c.deMaos = this.maos.ativo; }

    // ---------------------------------------------------------- movimento
    const m = this.input.move();
    this.iso.screenToWorld(m.x, m.y, this.moveDir);
    if (this.correntezaDaCena) for (const quem of [this.player, this.parceiro]) {
      const v = quem.riding ? null : this.correntezaDaCena(quem.position.x, quem.position.z);
      if (v) { quem.position.x += v.x * dt; quem.position.z += v.z * dt; }
    }
    const antes = this.player.position.clone();
    this.player.update(this.moveDir, dt, world.colliders, this.limitesDoJogador ?? world.bounds);
    this.ouvirPassos(antes);
    this.parceiro.update(this.player.position, dt, world.colliders, world.bounds);
    // o piso de cada um, onde a cena tem relevo (o trapiche do lago): cada um
    // no seu — um pode estar na tábua e o outro ainda na areia
    if (this.relevoDaCena) {
      for (const quem of [this.player, this.parceiro]) {
        if (!quem.riding) quem.position.y = this.relevoDaCena(quem.position.x, quem.position.z);
      }
    }

    this.coracoes.update(dt);
    this.sincronizarMaos();
    this.sincronizarVestiveis();

    // ------------------------------------------------------- interativos
    this.updateHot(world);
    this.updateBeijo();

    // ------------------------------------------------------------- cena
    for (const fn of world.updaters) fn(dt, this.elapsed);
  }

  /** A câmera, a sombra, a oclusão e o desenho: rodam sempre, até em pausa. */
  private acompanharCamera(dt: number, world: WorldBuilder, pausado: boolean): void {
    // ------------------------------------------------------------ camera
    if (this.cameraTarget) this.cameraTarget.getWorldPosition(this.camAim);
    else this.camAim.copy(this.player.chest);
    this.iso.update(dt, this.camAim);

    const span = this.indoor ? 12 : Math.max(22, this.iso.currentViewSize * 1.7);
    this.setShadowSpan(span);
    const k = span / 22;
    this.sun.target.position.copy(this.camAim);
    this.sun.position.set(
      this.camAim.x + this.dirDoSol.x * k,
      this.camAim.y + this.dirDoSol.y * k,
      this.camAim.z + this.dirDoSol.z * k,
    );

    // o que tapa quem importa fica translúcido (só com alguém vigiando: a rodada)
    const eu = this.player.position;
    const outro = this.parceiro.position;
    if (!pausado) this.oclusao.update(dt, this.iso.camera, world.root, [this.player.rig.group, this.parceiro.rig.group], [
      { x: eu.x, y: 0.9, z: eu.z }, { x: outro.x, y: 0.9, z: outro.z },
    ]);

    // a câmera do quadro: o drone ganha da cutscene, que ganha da isométrica
    if (this.drone) this.drone.controles.update(dt);
    const camera = this.drone?.camera ?? this.camOmbro ?? this.iso.camera;

    // o mouse e o dedo no mundo: nada de clique com painel, fala, troca de
    // cena, cutscene ou drone no ar
    const ocupado =
      pausado || this.transitioning || this.drone !== null ||
      (this.player.locked && !world.clicaveis.some(c => c.def.duranteTrava && c.ligado)) ||
      this.ui.dialogueOpen || this.ui.journalOpen || this.ui.mochilaOpen || this.ui.armarioOpen ||
      this.ui.memoriasOpen || this.ui.cardapioOpen || this.ui.quadroOpen || this.ui.lojaOpen ||
      this.ui.cartasOpen || this.ui.livroOpen || this.ui.fimOpen || this.ui.lojaJosefinaOpen ||
      this.ui.apostilaOpen || this.ui.xadrezOpen || this.ui.bebitoOpen || this.ui.quintalOpen || this.ui.chaveiros.aberto;
    this.apontador.atualizar(camera, this.player.locked ? world.clicaveis.filter(c => c.def.duranteTrava) : world.clicaveis, ocupado);

    if (this.pos?.ativo) {
      this.pos.desenhar(camera, dt);
      // o flashback desbotou sozinho: sem nada mais na fila, volta o desenho puro
      if (this.pos.lembrancaAcabou) this.pos.configurar(null, camera);
    }
    else this.renderer.render(this.scene, camera);
    // a foto da tela: lida AGORA, no mesmo quadro do desenho (sem `preserveDrawingBuffer` o buffer some depois)
    for (const chave of this.fotosParaODiario.splice(0)) guardarFoto(chave, this.renderer.domElement);
    if (this.pedidosDeFoto.length) {
      let url = '';
      try { url = this.renderer.domElement.toDataURL('image/jpeg', 0.92); } catch { url = ''; }
      for (const pronta of this.pedidosDeFoto.splice(0)) pronta(url);
    }

    // O boneco tem canvas proprio, dentro do painel; so gasta quadro quando o
    // painel esta aberto
    if (this.ui.armarioOpen) {
      this.previa.update(dt);
      this.previa.desenhar();
    }
    if (this.ui.lojaOpen) {
      this.previaDaLoja.update(dt);
      this.previaDaLoja.desenhar();
    }
    if (this.ui.chaveiros.aberto && this.previaDaCintura) {
      this.previaDaCintura.update(dt);
      this.previaDaCintura.desenhar();
    }

    this.input.endFrame();
  };

  /**
   * O beijo esta ao alcance? Sem prompt na tela: carinho nao anuncia, e mais um
   * balao ali competindo com o dos interativos so polui. Quem nao souber
   * descobre na aba Controles do menu.
   */
  private updateBeijo(): void {
    this.podeBeijar =
      !this.ui.dialogueOpen &&
      !this.ui.journalOpen &&
      !this.ui.menuOpen &&
      !this.player.locked &&
      !this.player.carrinho &&
      this.beijo.disponivel(this.player, this.parceiro);
  }

  /** Liga ou solta as maos. E o toggle, do H e do E de contexto. */
  /**
   * O CADERNO DE FIGURINOS (`docs/NATAL.md`, §3): a lista da turma com o look
   * guardado de cada um, quem está nesta cena primeiro. Escolher guarda no save
   * e, se a pessoa está aqui (e a cena é um lugar onde a roupa vale), troca na
   * hora, com a nuvenzinha de brilho.
   */
  /** o menu do que fazer: quem sabe o que há em cada região é `eventos/oQueFazer/` (ligado no `main.ts`) */
  private oQueFazer: { resumo(): { feitas: number; total: number } | null; tem(): boolean; abrir(): ConteudoDaCaderneta | null } | null = null;
  definirOQueFazer(o: NonNullable<Game['oQueFazer']>): void { this.oQueFazer = o; }
  private abrirCaderneta(): void { if (this.transitioning || this.player.locked || this.cameraDeCena() || this.ui.caderneta.aberta) return; const c = this.oQueFazer?.abrir(); if (c) this.ui.abrirCaderneta(c); }
  /** a câmera vai até uma interação da cena, mostra com o alfinete e volta para a dupla */
  private async mostrarLugar(ponto: string, nome: string): Promise<void> {
    const mundo = this.current?.world, it = mundo?.interactables.find((q) => q.id === ponto); if (!it || this.player.locked || this.transitioning) return;
    const alvo = new THREE.Object3D(); alvo.position.set(it.x, 0.6, it.z); alvo.updateMatrixWorld(); this.lockPlayer(true); this.focusCamera(alvo); await this.wait(0.55); this.ui.alfinetar(nome); await this.wait(2.3); this.ui.alfinetar(null);
    if (this.current?.world !== mundo) return; this.focusCamera(null); await this.wait(0.45); this.lockPlayer(false);
  }

  private abrirCaderno(): void {
    if (!this.flag(CADERNO_DE_FIGURINOS) || this.transitioning || this.player.locked || this.ui.cadernoOpen) return;
    // só nos passeios: no meio da rodada do jardim, do turno do Mania ou da estrada a
    // folha travaria os comandos sem pausar o jogo
    if (!this.current?.world.root.userData.figurinosValem) {
      this.ui.toast('O caderno de figurinos abre nos passeios: o parque, o clube, a escola, a casa…', '📒');
      return;
    }
    const montar = (): { conteudo: ConteudoDoCaderno; aqui: Map<string, Bicho> } => {
      const raiz = this.current?.world.root;
      const vale = !!raiz?.userData.figurinosValem;
      const aqui = vale && raiz ? turmaNaCena(raiz) : new Map<string, Bicho>();
      return {
        aqui,
        conteudo: {
          valeAqui: vale,
          linhas: FIGURINOS.map((f) => ({
            etiqueta: f.etiqueta, nome: f.nome, icone: f.icone, aqui: aqui.has(f.etiqueta),
            atual: lookGuardado(this, f.etiqueta), looks: f.looks.filter((l) => lookAberto(this, l)).map((l) => ({ id: l.id, nome: l.nome, icone: l.icone })),
          })),
        },
      };
    };
    this.ui.abrirCaderno(montar().conteudo, (etiqueta, look) => {
      guardarLook(this, etiqueta, look);
      const bicho = montar().aqui.get(etiqueta);
      if (bicho && trocarLook(bicho, look)) {
        nuvemDeBrilho(bicho.group);
        this.audio.play('constelacao');
      } else this.audio.play('confirma');
      return montar().conteudo;
    });
  }

  private maoNaMao(): void {
    if (this.player.carrinho) return; // (as duas estão na barra)
    if (this.maos.ativo) {
      this.maos.soltar(this.player, this.parceiro);
      this.audio.play('escolha');
    } else if (this.maos.disponivel(this.player, this.parceiro)) {
      this.maos.ligar(this.player, this.parceiro);
    }
  }

  /**
   * Passo por distância andada, não por tempo: assim o som acompanha a
   * velocidade sozinho e não sai passo nenhum quando o jogador está parado.
   */
  private ouvirPassos(antes: THREE.Vector3): void {
    if (this.player.riding || this.player.locked) return;
    const andou = Math.hypot(this.player.position.x - antes.x, this.player.position.z - antes.z);
    if (andou < 0.0005) {
      this.trilha = 0;
      return;
    }
    this.trilha += andou;
    const passada = this.player.submersion > 0.05 ? 1.05 : 0.62;
    if (this.trilha >= passada) {
      this.trilha = 0;
      this.audio.play(this.player.submersion > 0.05 ? 'nadar' : 'passo');
    }
  }

  private updateHot(world: WorldBuilder): void {
    let best: Interactable | null = null;
    let bestDist = Infinity;
    let bestPriority = -Infinity;
    const px = this.player.position.x;
    const pz = this.player.position.z;

    for (const it of world.interactables) {
      if (!it.available || (this.player.carrinho && !this.player.carrinho.valem.includes(it.id))) continue;
      const d = it.distanceTo(px, pz);
      if (d > it.radius) continue;
      if (it.priority < bestPriority) continue;
      if (it.priority === bestPriority && d >= bestDist) continue;
      best = it;
      bestDist = d;
      bestPriority = it.priority;
    }

    if (best !== this.hot) {
      this.hot = best;
      if (best && !this.player.locked) this.ui.showPrompt(best.icon, best.label);
      else this.ui.hidePrompt();
    }
    if (this.player.locked || this.ui.dialogueOpen) {
      this.ui.hidePrompt();
      this.promptDeComer = false;
    } else if (this.hot) {
      this.ui.showPrompt(this.hot.icon, this.hot.label);
      this.promptDeComer = false;
    } else {
      // nada do cenário por perto: com um lanche na mão, o prompt é o de comer
      const lanche = this.comendo ? null : this.comivelNaMao();
      if (lanche) {
        this.ui.showPrompt(lanche.icone, `${lanche.comivel === 'beber' ? 'Beber' : 'Comer'} ${lanche.artigo ?? 'o'} ${this.nomeMiudo(lanche)}`);
        this.promptDeComer = true;
      } else if (this.leituraNaMao()) {
        const papel = this.leituraNaMao()!;
        this.ui.showPrompt(papel.icone, `Ler ${papel.artigo ?? 'o'} ${this.nomeMiudo(papel)}`);
        this.promptDeComer = true;
      } else if (this.promptDeComer) {
        this.ui.hidePrompt();
        this.promptDeComer = false;
      }
    }
  }

  // ---------------------------------------------------------------- comer

  /** O item da mão de quem joga, se der para comer (ou beber). */
  private comivelNaMao(): ItemDef | null {
    const item = this.player.carrinho ? null : this.getActiveHandItem(); // (empurrando, as mãos estão na barra)
    return item?.comivel ? item : null;
  }

  /** O item da mão de quem joga, se for um papel de ler (o mapinha). */
  private leituraNaMao(): ItemDef | null {
    const item = this.player.carrinho ? null : this.getActiveHandItem();
    return item?.leitura ? item : null;
  }

  /** "Chocolatinho" vira "chocolatinho" no meio da frase. */
  private nomeMiudo(item: ItemDef): string {
    return item.nome.charAt(0).toLowerCase() + item.nome.slice(1);
  }

  /**
   * O GESTO DE COMER: duas mordidas, o braço levando o lanche à boca
   * (`morder`, no corpo) — e o item só sai da mochila no fim — até lá ele está na
   * mão, que é onde a pessoa está olhando. O artigo é "o", a não ser que o item
   * diga outro (`artigo`: a arepita da Tia Liz é "a").
   */
  private comecarAComer(): void {
    const item = this.comivelNaMao();
    if (!item) return;
    this.maos.soltar(this.player, this.parceiro);
    this.player.rig.morder(1.4);
    this.comendo = { resta: 1.4, item };
    this.audio.play('nhac');
  }

  private mastigar(dt: number): void {
    if (!this.comendo) return;
    const { item } = this.comendo;
    // trocou de vaga no meio: não comeu nada, o lanche continua na mochila
    if (this.getActiveHandItem()?.id !== item.id) {
      this.player.rig.morder(0);
      this.comendo = null;
      return;
    }
    this.comendo.resta -= dt;
    if (this.comendo.resta > 0) return;
    this.comendo = null;
    this.removeItem(item.id);
    this.audio.play('nhac');
    const fez = item.comivel === 'beber' ? 'bebeu' : 'comeu';
    this.ui.toast(`${this.player.name} ${fez} ${item.artigo ?? 'o'} ${this.nomeMiudo(item)}`, '😋');
  }

  // ------------------------------------------------------------- GameAPI

  /** o id da cena que está no ar (o lembrete do diário das férias do Capy muda com o lugar) */
  get cenaNoAr(): string {
    return this.current?.def.id ?? '';
  }

  get companionObject(): THREE.Object3D {
    return this.parceiro.object;
  }

  say(lines: string | string[], speaker?: string, opcoes?: { rapido?: boolean }): Promise<void> {
    return this.ui.say(Array.isArray(lines) ? lines : [lines], speaker ?? this.player.name, opcoes);
  }

  visorDeFoto(ligado: boolean): void {
    this.ui.visorDeFoto(ligado);
  }

  async baterFoto(): Promise<void> {
    this.audio.play('obturador');
    const url = await this.fotografarATela();
    this.ui.baterFotoNoVisor(url);
  }

  emDialogo(): boolean {
    return this.ui.emFala;
  }

  ask(pergunta: string, opcoes: string[], speaker?: string): Promise<number> {
    return this.ui.ask(pergunta, opcoes, speaker ?? this.player.name);
  }

  toast(text: string, icon?: string): void {
    this.audio.play('toast');
    this.ui.toast(text, icon);
  }

  som(nome: SomNome, qual?: number): void {
    this.audio.play(nome, qual);
  }

  goTo(sceneId: string, entry?: string, veu?: 'digital' | 'pisca'): void {
    if (this.transitioning) return;
    this.transitioning = true;
    // o clarão digital tem o som dele, que a cena toca; a porta é das portas
    if (!veu) this.audio.play('porta');
    void (async () => {
      await this.ui.fade(true, veu);
      this.build(sceneId, entry);
      this.iso.snapTo(this.player.chest);
      await this.ui.fade(false, veu);
      this.transitioning = false;
    })();
  }

  focusCamera(target: THREE.Object3D | null): void {
    this.cameraTarget = target;
  }

  /**
   * Troca a isométrica por uma perspectiva parada em `de`, olhando para `para`.
   *
   * Perspectiva (e não ortográfica) de propósito: num jogo em que a bolinha vem
   * na sua direção, é a convergência das linhas que diz se ela está perto ou
   * longe — em ortográfica a bolinha do outro lado da mesa tem exatamente o
   * mesmo tamanho da que está no seu nariz.
   */
  setCameraOmbro(de: THREE.Vector3 | null, para?: THREE.Vector3, campoDeVisao = 58, rolar = 0): void {
    if (!de) {
      this.camOmbro = null;
      return;
    }
    if (!this.camOmbro) {
      this.camOmbro = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 400);
    }
    this.camOmbro.fov = campoDeVisao;
    this.camOmbro.aspect = window.innerWidth / window.innerHeight;
    this.camOmbro.position.copy(de);
    if (para) this.camOmbro.lookAt(para);
    // o plano HOLANDÊS (a câmera torta das cenas de pânico): gira em volta do próprio eixo de visão
    if (rolar) this.camOmbro.rotateZ(rolar);
    this.camOmbro.updateProjectionMatrix();
  }

  /**
   * A câmera de cena (a perspectiva) quando alguma cutscene está no comando, e
   * `null` com a isométrica no ar. Gancho de teste, como o `debugPlace`: é por
   * aqui que o teste da roda gigante prova que a volta é mesmo em primeira
   * pessoa, e que a câmera foi DEVOLVIDA quando os dois desceram.
   */
  cameraDeCena(): THREE.PerspectiveCamera | null {
    return this.camOmbro;
  }

  pointer(): { x: number; y: number } {
    return this.input.pointer();
  }

  showTurno(dados: {
    tempo: number;
    dinheiro: number;
    coracoes: number;
    bandeja: readonly { icone: string; titulo: string }[];
  } | null): void {
    this.ui.showTurno(dados);
  }

  showPlacar(dados: { eu: string; ele: string; meus: number; dele: number } | null): void {
    this.ui.showPlacar(dados);
  }

  mostrarCesta(dados: { balas: number; meta: number } | null): void {
    this.ui.mostrarCesta(dados);
  }

  painelDaCorrida(dados: DadosDaCorrida | null): void {
    this.ui.painelDaCorrida(dados);
  }

  painelDaViagem(dados: DadosDaViagem | null): void {
    this.ui.painelDaViagem(dados);
  }

  botaoDaViagem(dados: { icone: string; rotulo: string; ativo: boolean } | null, aoTocar?: () => void): void {
    this.ui.mostrarBotaoDaViagem(dados, aoTocar);
  }

  acaoCrua(): boolean {
    if (this.telaDeLeitura || this.ui.dialogueOpen) return false;
    return this.input.justPressed('KeyE') || this.input.justPressed('Space');
  }

  horaCerta(texto: string, speaker?: string, opts?: { periodo?: number; zona?: number }): Promise<number> {
    return this.ui.horaCerta(texto, speaker ?? this.player.name, opts);
  }

  setZoom(viewSize: number): void {
    this.iso.setViewSize(viewSize);
  }

  enquadrar(largura: number, altura: number, opcoes?: { rente?: boolean }): void {
    this.iso.setViewSizeParaCaber(largura, altura, opcoes?.rente ?? false);
  }

  lockPlayer(locked: boolean): void {
    this.player.locked = locked;
    if (locked) this.ui.hidePrompt();
  }

  setPlayerVisible(visible: boolean): void {
    this.player.setVisible(visible);
  }

  /**
   * O LEMBRETE do topo do diário (o próximo passo de um evento, `ui/Ui.ts`). Não é da cena: quem liga é o `main.ts`
   * (o caminho do Natal, `eventos/natal/proximoPasso.ts`).
   */
  definirLembreteDoDiario(fn: (() => LembreteDoDiario | null) | null): void {
    this.ui.definirLembrete(fn);
  }

  flag(key: string): boolean {
    return this.save.flag(key);
  }

  setFlag(key: string, value = true): void {
    this.save.setFlag(key, value);
  }

  bump(key: string, by = 1): number {
    return this.save.bump(key, by);
  }

  stat(key: string): number {
    return this.save.stat(key);
  }

  // --------------------------------------------------------------- mochila
  // Cada personagem tem a sua. `quem` omitido = quem esta sendo controlado.
  // Nenhum item FAZ nada aqui: quem age e a cena, lendo `getActiveHandItem()`.

  addItem(item: ItemDef, quem = this.playerId()): Coleta {
    const como = this.save.pegar(quem, item);
    if (como === 'cheio') this.ui.toast('Mochila cheia', '🎒');
    if (como === 'mao' || como === 'guardado') this.repintarMochila();
    return como;
  }

  ganharPeca(peca: ItemDef): boolean {
    const nova = !this.save.ganhouPremio(peca.id);
    this.save.registrarPremio(peca.id);
    for (const quem of [this.playerId(), this.companionId()]) this.storeItem(peca, quem);
    return nova;
  }

  storeItem(item: ItemDef, quem = this.playerId()): Coleta {
    const r = this.save.guardar(quem, item);
    if (r !== 'cheio' && r !== 'repetido') this.repintarMochila();
    return r;
  }

  removeItem(id: string, quem = this.playerId()): boolean {
    const saiu = this.save.largar(quem, id);
    if (saiu) this.repintarMochila();
    return saiu;
  }

  carteira(): number {
    return this.save.carteira;
  }

  ganhar(quanto: number): number {
    const saldo = this.save.ganhar(quanto);
    this.repintarMochila();
    return saldo;
  }

  gastar(quanto: number): boolean {
    const deu = this.save.gastar(quanto);
    if (deu) this.repintarMochila();
    return deu;
  }

  hasItem(id: string, quem = this.playerId()): boolean {
    return this.save.achouItem(quem, id);
  }

  getActiveHandItem(quem = this.playerId()): ItemDef | null {
    return this.save.itemAtivo(quem);
  }

  setActiveHandSlot(indice: number, quem = this.playerId()): void {
    this.save.setSlotAtivo(quem, indice);
    this.repintarMochila();
  }

  activeHandSlot(quem = this.playerId()): number {
    return this.save.slotAtivo(quem);
  }

  equipWearable(item: ItemDef, quem = this.playerId()): boolean {
    const vestiu = this.save.vestir(quem, item);
    if (vestiu) this.repintarMochila();
    return vestiu;
  }

  vestirConjunto(pecas: readonly ItemDef[], quem = this.playerId()): void {
    // o corpo inteiro vai para o armário (a funcional, para a mochila)
    for (let vaga = 0; vaga < SLOTS_ROUPA.length; vaga++) this.tirarPeca(quem, vaga);
    const corpo = this.save.vestiveis(quem);
    for (const peca of pecas) {
      const vaga = peca.slot ? SLOTS_ROUPA.indexOf(peca.slot) : -1;
      // a vaga que não deu para esvaziar (mochila cheia para os patins) fica
      // como está: trocar ali sumiria com a peça de antes
      if (vaga < 0 || corpo[vaga]) continue;
      this.storeItem(peca, quem);
      this.vestirPeca(quem, peca.id);
    }
    this.repintarMochila();
  }

  /**
   * Veste o CONJUNTO INTEIRO (`CONJUNTOS`, o filtro Conjuntos do
   * guarda-roupa): o corpo vai para o armário e cada peça do conjunto entra na
   * vaga dela. Se o conjunto já está todo no corpo, o toque TIRA as peças dele
   * (o resto do corpo fica). Só vale com todas as peças: nada se ganha aqui.
   */
  vestirConjuntoInteiro(id: string, quem = this.playerId()): boolean {
    const fantasia = CONJUNTOS.find((f) => f.id === id);
    if (!fantasia) return false;
    const corpo = this.save.vestiveis(quem);
    const noCorpo = (pid: string): boolean => corpo.some((v) => v?.id === pid);
    if (fantasia.pecas.every((p) => noCorpo(p.id))) {
      corpo.forEach((v, vaga) => {
        if (v && fantasia.pecas.some((p) => p.id === v.id)) this.tirarPeca(quem, vaga);
      });
      this.repintarMochila();
      return true;
    }
    if (!fantasia.pecas.every((p) => this.save.achouItem(quem, p.id))) return false;
    this.vestirConjunto(fantasia.pecas, quem);
    return true;
  }

  unequipWearable(slot: number, quem = this.playerId()): void {
    this.save.despir(quem, slot);
    this.repintarMochila();
  }

  moveItem(de: Vaga, para: Vaga, quem = this.playerId()): boolean {
    const mexeu = this.save.mover(quem, de, para);
    if (mexeu) this.repintarMochila();
    return mexeu;
  }

  handItems(quem = this.playerId()): ReadonlyArray<ItemDef | null> {
    return this.save.maos(quem);
  }

  wearables(quem = this.playerId()): ReadonlyArray<ItemDef | null> {
    return this.save.vestiveis(quem);
  }

  wardrobeItems(quem = this.playerId()): ReadonlyArray<ItemDef> {
    return this.save.acervo(quem);
  }

  /** Joga fora o item de uma vaga. Nao volta de lugar nenhum. */
  private descartarDaVaga(de: Vaga): void {
    const quem = this.playerId();
    const vagas = de.lista === 'mao' ? this.save.maos(quem) : this.save.vestiveis(quem);
    const item = vagas[de.indice];
    if (!item) return;
    /*
     * DESCARTAR ROUPA COMPRADA PODE, e nao custa a compra. Quem paga uma peca
     * na boutique compra o DIREITO a ela, anotado em `save.compradas`, e o
     * guarda-roupa repoe tudo que esta la a cada abertura — exatamente como
     * `ROUPAS_DO_ARMARIO` repoe as pecas do armario do Ari. Tirar do corpo e
     * jogar fora e so arrumacao; a peca volta no proximo armario aberto.
     */
    this.save.largar(quem, item.id);
    this.audio.play('escolha');
    this.ui.toast(`${item.nome} foi descartado`, '🗑');
    this.pintarMochila();
  }

  /** Redesenha as vagas. So custa alguma coisa com o painel aberto. */
  private repintarMochila(): void {
    if (!this.ui.mochilaOpen) return;
    this.pintarMochila();
  }

  private pintarMochila(): void {
    const quem = this.playerId();
    this.ui.renderMochila(
      this.save.maos(quem),
      this.save.vestiveis(quem),
      this.save.slotAtivo(quem),
      this.player.name,
      this.save.carteira,
      this.parceiro.name,
      this.save.tintasDe(quem),
    );
    // (o mini slot só aparece quando os chaveiros já fazem sentido: depois que o Gravetinho recebe os dois nos chalés, onde eles
    // moram, ou com o primeiro na coleção. Antes disso seriam 127 sombras de uma coisa de que ninguém falou)
    this.ui.mostrarMiniSlot(this.conhecemOsChaveiros() ? { usa: this.save.chaveiroDe(quem), temos: Object.keys(this.save.chaveiros).length } : null);
  }

  // ------------------------------------------------------- os chaveiros da cintura

  private conhecemOsChaveiros(): boolean {
    return chaveirosNestaPagina() && (this.save.flag(RECEBIDOS) || Object.keys(this.save.chaveiros).length > 0 || TESTE_DO_AEROPORTO);
  }

  ganharChaveiro(id: string): number {
    const n = this.save.ganharChaveiro(id);
    this.repintarMochila();
    return n;
  }

  quantosChaveiros(id: string): number {
    return this.save.chaveiros[id] ?? 0;
  }

  private fecharamOsChaveiros: (() => void) | null = null;
  /** a coleção aberta para TROCAR moedinhas (no mural e na roda), e não para pendurar */
  private trocandoMoedinhas = false;
  abrirColecaoDeChaveiros(trocando = false, esquisitos = false): Promise<void> {
    return new Promise((pronto) => { this.trocandoMoedinhas = trocando; this.ui.chaveiros.comecarNos(esquisitos ? 'esquisitos' : 'nossos'); this.fecharamOsChaveiros = pronto; this.abrirChaveiros(); });
  }

  pendurarNaCintura(id: string | null): void {
    if (this.save.pendurarChaveiro(this.playerId(), id)) this.repintarMochila();
  }

  roda(): { fichas: number; moedinhas: number; giros: number; girosDaVovo: number; doDia: boolean } {
    const { fichas, moedinhas, giros, vovo, dia } = this.save.roda;
    return { fichas, moedinhas, giros, girosDaVovo: vovo?.giros ?? 0, doDia: dia !== hoje() };
  }

  ganharFichas(n: number): number { return this.save.ganharFichas(n); }
  ganharMoedinhas(n: number): number { return this.save.ganharMoedinhas(n); }
  pegarFichaDoDia(): boolean { return this.save.pegarFichaDoDia(); }

  girarARoda(qual: RodaDagua = 'vovô'): OQueSaiu | null {
    const saiu = this.save.girarARoda(qual);
    this.repintarMochila();
    return saiu;
  }

  avesso(): { koisinhas: number; cocegas: number; repetidos: number; doDia: boolean } { const { koisinhas, cocegas, repetidos, dia } = this.save.avesso; return { koisinhas, cocegas, repetidos, doDia: dia !== hoje() }; }
  ganharKoisinhas(n: number): number { return this.save.ganharKoisinhas(n); }
  pegarKoisinhaDoDia(): boolean { return this.save.pegarKoisinhaDoDia(); }
  fazerCocega(): OQueEspirrou | null { const veio = this.save.fazerCocega(); this.repintarMochila(); return veio; }

  /** a coleção, com o boneco de quem joga de perto (abrir de novo repinta) */
  private abrirChaveiros(): void {
    const quem = this.playerId();
    if (!this.previaDaCintura) { this.previaDaCintura = new Previa(this.ui.chaveiros.canvas); this.previaDaCintura.focarNaCintura(); }
    this.previaDaCintura.mostrar(this.player.rig.spec);
    this.previaDaCintura.vestir(this.save.loadout(quem), this.save.tintasDe(quem));
    this.previaDaCintura.pendurar(this.save.chaveiroDe(quem));
    this.ui.abrirChaveiros({
      atual: this.player.name, outro: this.companionName(), tem: this.save.chaveiros, chama: chaveirosQueChamam(this),
      usa: this.save.chaveiroDe(quem), usaOOutro: this.save.chaveiroDe(this.companionId()),
      fichas: this.save.roda.fichas, moedinhas: this.save.roda.moedinhas, trocando: this.trocandoMoedinhas,
      koisinhas: conheceOsEsquisitos(this) && !this.trocandoMoedinhas ? this.save.avesso.koisinhas : null,
    });
  }

  private trocarMoedinhas(id: string): boolean {
    if (!this.save.trocarMoedinhas(id)) return false;
    this.repintarMochila(); this.abrirChaveiros();
    return true;
  }

  private pendurarChaveiro(id: string | null): void {
    if (!this.save.pendurarChaveiro(this.playerId(), id)) return;
    this.audio.play(id ? 'moeda' : 'escolha');
    this.abrirChaveiros();
  }

  private abrirMochila(): void {
    // quem pinta e a propria Ui, ao abrir: assim o botao 🎒 do celular e a
    // tecla I passam exatamente pelo mesmo caminho
    this.ui.toggleMochila();
  }

  /**
   * Poe na mao de cada um o que estiver na vaga principal DELE.
   *
   * Roda todo quadro, mas so mexe em alguma coisa quando o id muda — e isso que
   * faz o T funcionar de graca: o modelo e filho do RIG, e o rig viaja junto com
   * a pessoa quando os corpos trocam de lugar.
   */
  /**
   * O chapeu de campeao aparece SE, E SO SE, estiver numa vaga de acessorio.
   *
   * E o que faz o arrastar valer para vestimenta tambem: tirou o chapeu da
   * vaga de acessorio na tela, ele sai da cabeca no mesmo quadro.
   */
  private sincronizarVestiveis(): void {
    // percorre as PESSOAS, não os rigs: os patins mexem no corpo (o rig) e na
    // física (o Player/Companion), e as duas pontas leem a mesma vaga
    for (const quem of [this.player, this.parceiro]) {
      const id = quem.rig.spec.id;
      const vagas = this.save.vestiveis(id);

      quem.rig.setChaveiro(chaveirosNestaPagina() ? this.save.chaveiroDe(id) : null);

      const chapeu = vagas.some((i) => i?.id === ITENS.chapeuPingPong.id);
      if (quem.rig.campeao !== chapeu) quem.rig.setCampeao(chapeu);

      /*
       * DE PATINS QUEM ESTIVER COM QUALQUER PAR. Existem dois — o da lojinha e
       * o premio do Mano —, e os dois dao a mesma 1,3x. Por isso a pergunta
       * aqui e "tem vestimenta FUNCIONAL na vaga dos pes?" e nao "e aquele id
       * ali": com o id cravado, calcar o premio deixava a pessoa andando no
       * chao com um par de patins invisivel.
       */
      const calcado = vagas.find(
        (i) => i?.tipo === 'vestivel' && i.slot === 'pes' && i.funcional === true,
      ) ?? null;
      quem.patins = calcado !== null;
      // a cena pode calçar os dois na marra (a dança no gelo): sem par no pé, o da lojinha
      // no gelo (o piso escorregadio que a cena diz, ou a dança, que calça na marra) o par vira a bota de lâmina
      const noGelo = this.patinsDaCena || quem.derrapagem > 0.5;
      quem.rig.setPatins(calcado !== null || this.patinsDaCena, calcado ?? (this.patinsDaCena ? ITENS.patins : null), noGelo);

      // A roupa sai das MESMAS vagas: a vaga é o loadout, não há um segundo
      // armazenamento. Com o cache, `vestirRoupa` só roda quando algo mudou —
      // sem ele a geometria do gorro e das botas seria refeita a 60 fps.
      // a roupa DA CENA (o tênis de garçom no turno) vai por cima da do save,
      // sem gravar nada: acabou a cena, volta o que a pessoa estava vestindo
      const loadout = { ...this.save.loadout(id), ...this.roupaDaCena.get(id) };
      // a tinta do ateliê entra na chave: pintar a peça vestida refaz só ela
      const tintas = this.save.tintasDe(id);
      const chave = SLOTS_ROUPA.map((s) => `${loadout[s] ?? ''}${chaveDaTinta(tintas[loadout[s] ?? ''])}`).join('|');
      if (this.roupaAplicada.get(id) === chave) continue;
      this.roupaAplicada.set(id, chave);
      quem.rig.vestirRoupa(loadout, tintas);
    }
  }

  private sincronizarMaos(): void {
    for (const rig of [this.player.rig, this.parceiro.rig]) {
      const quem = rig.spec.id;
      // o que a CENA pôs na mão (a bandeja do turno) ganha do item da mochila
      const daCena = this.naMaoDaCena.get(quem);
      if (daCena) {
        const chave = `cena:${daCena.obj.uuid}`;
        if (this.naMao.get(quem) === chave) continue;
        this.naMao.set(quem, chave);
        rig.segurar(daCena.obj, daCena.pose);
        continue;
      }
      const item = this.save.itemAtivo(quem);
      const id = item?.id ?? null;
      if (this.naMao.get(quem) === id) continue;
      this.naMao.set(quem, id);
      rig.segurar(id ? modeloDoItem(id) : null, poseNaMao(item ?? null));
    }
  }

  /** o que a cena pôs na mão de cada um (`segurarNaCena`), pelo id da pessoa */
  private readonly naMaoDaCena = new Map<string, { obj: THREE.Object3D; pose: HoldPose }>();
  /** a roupa que a cena veste por cima do save (`vestirNaCena`), pelo id da pessoa */
  private readonly roupaDaCena = new Map<string, Loadout>();

  segurarNaCena(quem: string, obj: THREE.Object3D | null, pose: HoldPose = 'upright'): void {
    if (obj) this.naMaoDaCena.set(quem, { obj, pose });
    else this.naMaoDaCena.delete(quem);
    // esquece o que estava na mão: o próximo `sincronizarMaos` monta de novo
    this.naMao.delete(quem);
  }

  vestirNaCena(quem: string, slot: SlotRoupa, peca: ItemDef | null): void {
    const l = { ...this.roupaDaCena.get(quem) };
    if (peca) l[slot] = peca.id;
    else delete l[slot];
    if (Object.keys(l).length) this.roupaDaCena.set(quem, l);
    else this.roupaDaCena.delete(quem);
  }

  /** o loadout que cada corpo ja esta vestindo, serializado, para o diff */
  private readonly roupaAplicada = new Map<string, string>();

  /**
   * Veste uma peca que a pessoa TEM, trocando o que estiver naquela vaga.
   *
   * O `save.vestir` recusa vaga ocupada de proposito — ele nao sobrescreve
   * nada —, entao quem quer TROCAR tira a antiga antes. E o que sai do corpo
   * volta para o armario: trocar de roupa nunca joga peca fora.
   *
   * O painel do armario e o do vestiario passam os dois por aqui.
   */
  private vestirPeca(quem: string, id: string): boolean {
    // a peca vem do ARMARIO; a funcional (patins) pode estar na mochila
    const peca = this.save.acervo(quem).find((i) => i.id === id)
      ?? this.save.maos(quem).find((i) => i?.id === id)
      ?? null;
    if (!peca) return false;
    const vaga = peca.slot ? SLOTS_ROUPA.indexOf(peca.slot) : -1;
    if (vaga < 0) return false;
    const antigo = this.save.vestiveis(quem)[vaga];
    this.save.largar(quem, id);
    if (antigo) this.save.despir(quem, vaga);
    this.save.vestir(quem, peca);
    if (antigo) this.save.guardar(quem, antigo);
    return true;
  }

  /**
   * Tira o que esta numa vaga do corpo.
   *
   * Tirar NAO joga fora: a peca volta para o armario (ou, se for funcional,
   * para a mochila). Mochila cheia recusa e desfaz, em vez de sumir com ela.
   *
   * `guardar` e nao `pegar`: o `pegar` VESTE o acessorio de volta na hora,
   * entao tirar pelo painel nao tirava nada — a peca saia da vaga e voltava
   * para ela no mesmo clique.
   */
  private tirarPeca(quem: string, vaga: number): boolean {
    const peca = this.save.vestiveis(quem)[vaga];
    if (!peca) return false;
    this.save.despir(quem, vaga);
    if (this.save.guardar(quem, peca) === 'cheio') {
      this.save.vestir(quem, peca);
      this.ui.toast('Mochila cheia', '🎒');
      return false;
    }
    return true;
  }

  /**
   * Abre o painel do guarda-roupa.
   *
   * O armario da cena chama isto, mas o painel nao depende dele: ele mostra o
   * inventario, e as pecas sao itens. Um dia o `I` pode abrir daqui tambem.
   */
  abrirGuardaRoupa(opts: { conjuntos?: boolean } = {}): void {
    if (opts.conjuntos) this.ui.abrirNoFiltro('conjuntos');
    this.herdarModaPraia();
    this.reporCompras();
    this.reporPremios();
    this.reporChapeuDeCampeao();
    // o de casa é sempre o guarda-roupa, com o boneco de roupa de rua
    this.abaDoArmario = 'vestir';
    this.trajeDoBoneco = 'normal';
    this.provandoNaPiscina = null;
    this.previa.vestirTraje('normal');
    this.previa.mostrar(this.player.rig.spec);
    this.ui.abrirArmario('casa');
    this.pintarArmario();
  }

  /**
   * Abre o ATELIÊ DE TINGIMENTO (o balcão de tinta do mezanino da boutique):
   * o painel do guarda-roupa em outro modo, com a lista das roupas que se
   * pintam, a cartela e o boneco sempre à vista. As regras moram em
   * `world/tintas.ts`; o menu, em `ui/atelie.ts`.
   */
  abrirAtelie(): void {
    this.herdarModaPraia();
    this.reporCompras();
    this.reporPremios();
    this.reporChapeuDeCampeao();
    this.abaDoArmario = 'vestir';
    this.trajeDoBoneco = 'normal';
    this.provandoNaPiscina = null;
    this.atelieEscolhida = null;
    this.atelieParte = 'cor';
    this.previa.vestirTraje('normal');
    this.previa.mostrar(this.player.rig.spec);
    this.ui.abrirArmario('atelie');
    this.pintarArmario();
  }

  /** a peça escolhida no ateliê (só no boneco; vestir é o botão da ficha) */
  private atelieEscolhida: string | null = null;
  /** o que a cartela pinta: a cor principal ou os detalhes */
  private atelieParte: ParteDaTinta = 'cor';

  /** As roupas desta pessoa que se pintam: no corpo, no armário e na mochila. */
  private roupasTingiveis(quem: string): ItemDef[] {
    const todas = new Map<string, ItemDef>();
    const onde = [...this.save.vestiveis(quem), ...this.save.acervo(quem), ...this.save.maos(quem)];
    for (const i of onde) {
      // a ficha do CATÁLOGO, e não a cópia do save (a cópia envelhece)
      const ficha = i ? fichaDoItem(i.id) : null;
      if (ficha && podeTingir(ficha)) todas.set(ficha.id, ficha);
    }
    return [...todas.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  private pintarAtelie(): void {
    const quem = this.playerId();
    const tintas = this.save.tintasDe(quem);
    const vestindo = this.save.vestiveis(quem);
    const pecas = this.roupasTingiveis(quem);
    // trocou de pessoa (T) e a outra não tem a peça: volta para a lista
    if (this.atelieEscolhida && !pecas.some((p) => p.id === this.atelieEscolhida)) this.atelieEscolhida = null;
    const escolhida = pecas.find((p) => p.id === this.atelieEscolhida) ?? null;
    if (escolhida && !temDetalhe(escolhida)) this.atelieParte = 'cor';
    const css = (cor: number | null): string => `#${(cor ?? 0xcccccc).toString(16).padStart(6, '0')}`;
    const vestida = (id: string): boolean => vestindo.some((v) => v?.id === id);
    const desbloqueado = this.save.flag(FLAG_DO_ATELIE);
    this.ui.renderAtelie({
      tintas,
      dono: this.player.name,
      saldo: this.save.carteira,
      preco: PRECO_DO_ATELIE,
      desbloqueado,
      pecas: pecas.map((p) => ({
        id: p.id, nome: p.nome, icone: p.icone, slot: p.slot ?? 'tronco',
        cor: css(corAtual(p, 'cor', tintas[p.id])),
        detalhe: temDetalhe(p) ? css(corAtual(p, 'detalhe', tintas[p.id])) : null,
        pintada: tintas[p.id] !== undefined,
        vestida: vestida(p.id),
      })),
      escolhida: escolhida && desbloqueado ? {
        id: escolhida.id, nome: escolhida.nome, icone: escolhida.icone, nota: escolhida.nota,
        temDetalhe: temDetalhe(escolhida),
        parte: this.atelieParte,
        cor: corAtual(escolhida, 'cor', tintas[escolhida.id]) ?? 0,
        corOriginal: corAtual(escolhida, 'cor') ?? 0,
        detalhe: temDetalhe(escolhida) ? corAtual(escolhida, 'detalhe', tintas[escolhida.id]) : null,
        detalheOriginal: temDetalhe(escolhida) ? corAtual(escolhida, 'detalhe') : null,
        vestida: vestida(escolhida.id),
      } : null,
    });
    // o boneco veste o que a pessoa está usando, com a peça escolhida POR
    // CIMA na vaga dela — e com as tintas dela, que é o que se está vendo mudar
    const loadout = { ...this.save.loadout(quem) };
    if (escolhida?.slot && desbloqueado) loadout[escolhida.slot] = escolhida.id;
    this.previa.vestir(loadout, tintas);
  }

  /** Um toque numa tinta: pinta a parte escolhida da peça escolhida. */
  private pintarNoAtelie(cor: number | null): void {
    const id = this.atelieEscolhida;
    const peca = id ? fichaDoItem(id) : null;
    if (!peca || !podeTingir(peca) || !this.save.flag(FLAG_DO_ATELIE)) return;
    const parte: ParteDaTinta = this.atelieParte === 'detalhe' && temDetalhe(peca) ? 'detalhe' : 'cor';
    // pintar com a própria cor original é o mesmo que voltar a ela
    const original = corAtual(peca, parte);
    this.save.pintar(this.playerId(), peca.id, parte, cor === original ? null : cor);
    this.audio.play('agua');
    this.pintarArmario();
  }

  /** Paga o ateliê (uma vez só, decisão do Renan). */
  private desbloquearAtelie(): void {
    if (this.save.flag(FLAG_DO_ATELIE)) return;
    if (!this.gastar(PRECO_DO_ATELIE)) {
      this.audio.play('errou');
      this.pintarArmario();
      return;
    }
    this.save.setFlag(FLAG_DO_ATELIE);
    this.audio.play('caixa');
    this.ui.toast('Ateliê aberto! Agora é só escolher a cor', '🎨');
    this.pintarArmario();
  }

  /*
   * O GUARDA-ROUPA EM MODO VESTIÁRIO: a aba aberta, o traje do boneco e a
   * peça de piscina provada. Provar, como na Estella, NÃO mexe no save — só
   * no boneco do painel.
   */
  private abaDoArmario: 'vestir' | 'piscina' = 'vestir';
  private trajeDoBoneco: 'normal' | 'banho' = 'normal';
  private provandoNaPiscina: ItemDef | null = null;

  /**
   * AS PEÇAS DO VESTIÁRIO ANTIGO CONTINUAM DE QUEM JÁ TINHA.
   *
   * O vestiário de antes dava o óculos e as quatro bermudas de graça a quem
   * entrasse; agora elas se desbloqueiam pagando. Quem já tem alguma no
   * guarda-roupa (ou no corpo) não paga de novo: ela vira COMPRADA, e daí em
   * diante é reposta em todo guarda-roupa como qualquer compra.
   */
  private herdarModaPraia(): void {
    const quem = [this.playerId(), this.companionId()];
    for (const peca of MODA_PRAIA_ANTIGA) {
      if (this.save.comprou(peca.id)) continue;
      if (quem.some((q) => this.save.achouItem(q, peca.id))) this.save.registrarCompra(peca.id);
    }
  }

  /**
   * Repoe no guarda-roupa tudo que ja foi comprado na boutique.
   *
   * E o mesmo padrao do armario do Ari (`ROUPAS_DO_ARMARIO`, em `quarto.ts`):
   * o armario nao guarda o que sobrou, ele ESTOCA o que e de vocês. Peca paga
   * entra nessa lista para sempre, entao descartar uma so tira ela do corpo —
   * na proxima abertura ela esta la de novo, como qualquer outra peca.
   *
   * Repoe para OS DOIS, como o armario do quarto: quem pagou foi o casal (a
   * carteira e uma so), entao a peca e dos dois. E de graca repetir: `guardar`
   * devolve 'repetido' e nao escreve quando a peca ja esta la.
   */
  private reporCompras(): void {
    for (const id of this.save.compradas) {
      const peca = fichaDoItem(id);
      if (!peca) continue; // id de uma peca que saiu do catalogo: ignora
      for (const quem of [this.playerId(), this.companionId()]) this.storeItem(peca, quem);
    }
  }

  /**
   * Repoe no guarda-roupa todo premio ja resgatado no quadro da arena.
   *
   * Gemeo do `reporCompras`, e pela mesma razao: o armario ESTOCA o que e de
   * voces em vez de guardar o que sobrou. A peca de premio nao esta no
   * `ROUPAS_DO_ARMARIO` do quarto (ela nao e do acervo do Ari, foi ganha) e
   * nem numa arara (ela nao esta a venda), entao este e o unico caminho de
   * volta dela — e ele vale tanto para o armario do quarto quanto para o
   * espelho do mezanino da Estella, que abrem o mesmo painel.
   */
  private reporPremios(): void {
    // Quem já tinha três estrelas antes dos presentes ganha as peças ao abrir qualquer armário.
    for (const [dia, pecas] of Object.entries(PREMIOS_DA_PORTARIA)) {
      if (this.save.stat(`portaria:dia:${dia}:estrelas`) < 3) continue;
      for (const p of pecas) this.save.registrarPremio(p.id);
    }
    // O prêmio de lição da apostila vale para quem já tinha concluído a lição
    // antes de ele existir: a lição com estrela conta como prêmio entregue
    for (const [licao, pecas] of Object.entries(PREMIOS_DA_APOSTILA)) {
      if (!this.save.apostila.estrelas[licao]) continue;
      for (const p of pecas) this.save.registrarPremio(p.id);
    }
    for (const id of this.save.premios) {
      const peca = fichaDoItem(id);
      if (!peca) continue;
      for (const quem of [this.playerId(), this.companionId()]) this.storeItem(peca, quem);
    }
    // e o que sempre foi da dupla (a mochila do Renan), em qualquer guarda-roupa
    for (const peca of PECAS_DE_SEMPRE) {
      for (const quem of [this.playerId(), this.companionId()]) this.storeItem(peca, quem);
    }
  }

  /** Redesenha o painel e o boneco a partir do save. */
  private pintarArmario(): void {
    this.ui.pessoasDoArmario(this.player.name, this.parceiro.name);
    if (this.ui.armarioEhAtelie) {
      this.pintarAtelie();
      return;
    }
    this.ui.mostrarAbaDoArmario(this.abaDoArmario, this.trajeDoBoneco);
    if (this.abaDoArmario === 'piscina' && this.ui.armarioEhVestiario) {
      if (this.ui.armarioEhDaEscola) this.pintarUniformes();
      else this.pintarPiscina();
      return;
    }
    const quem = this.playerId();
    const vestindo = this.save.vestiveis(quem);
    // O que da para vestir sai do ARMARIO. A vestimenta funcional que estiver
    // na mochila entra junto: os patins tambem sao dos pes, e escondê-los aqui
    // faria a vaga dos pes parecer quebrada quando eles estao na mochila.
    const guardados: ItemDef[] = [
      ...this.save.acervo(quem),
      ...this.save.maos(quem).filter((i): i is ItemDef => i !== null && i.tipo === 'vestivel'),
    ];
    this.ui.renderArmario(vestindo, guardados, this.player.name, this.save.tintasDe(quem));
    this.previa.vestir(this.save.loadout(quem), this.save.tintasDe(quem));
    this.previa.pendurar(chaveirosNestaPagina() ? this.save.chaveiroDe(quem) : null);
    // o gancho no pé do espelho abre a coleção ali mesmo (pedido do Ari, 2026-12-28)
    this.ui.mostrarGancho(this.conhecemOsChaveiros() ? { usa: this.save.chaveiroDe(quem) } : null);
  }

  /**
   * Abre o VESTIÁRIO DO CLUBE: o guarda-roupa com outro nome e duas abas — o
   * guarda-roupa de sempre e as roupas de piscina (pedido do Renan).
   *
   * Não há armazenamento novo nenhum: as peças de piscina são itens como
   * qualquer outro, desbloquear é comprar (`comprarPeca`, a mesma da Estella
   * e da Josefina), e a peça comprada vira estoque de TODO guarda-roupa dos
   * dois — o do quarto, o espelho da Estella e este.
   *
   * O boneco abre de TRAJE DE BANHO, que é como a peça vai ficar na piscina; o
   * botão embaixo dele troca para a roupa de rua.
   */
  abrirVestiario(): void {
    this.herdarModaPraia();
    this.reporCompras();
    this.reporPremios();
    this.reporChapeuDeCampeao();
    this.trajeDoBoneco = 'banho';
    this.provandoNaPiscina = null;
    // quem ainda não tem NADA de piscina chega direto na vitrine: é o que
    // veio fazer aqui
    if (!MODA_PRAIA.some((p) => this.jaTemPeca(p.id))) this.abaDoArmario = 'piscina';
    this.previa.vestirTraje('banho');
    this.previa.mostrar(this.player.rig.spec);
    this.ui.abrirArmario('vestiario');
    this.pintarArmario();
  }

  /**
   * Abre o VESTIÁRIO DA ESCOLA (a porta do fundo do ginásio): o mesmo painel
   * do vestiário do clube, com a segunda aba dos UNIFORMES em vez das roupas
   * de piscina (pedido do Renan). Lá cada peça de uniforme se veste e se tira
   * com um clique; a aba do guarda-roupa é a de sempre. O boneco é de roupa de
   * rua — uniforme não vai para a piscina.
   */
  abrirVestiarioDaEscola(): void {
    this.herdarModaPraia();
    this.reporCompras();
    this.reporPremios();
    this.reporChapeuDeCampeao();
    // chega direto nos uniformes: é o que veio fazer aqui
    this.abaDoArmario = 'piscina';
    this.trajeDoBoneco = 'normal';
    this.provandoNaPiscina = null;
    this.previa.vestirTraje('normal');
    this.previa.mostrar(this.player.rig.spec);
    this.ui.abrirArmario('escola');
    this.pintarArmario();
  }

  /** A peça de uniforme é da dupla? (ganha e anotada, ou guardada no armário) */
  private temUniforme(id: string): boolean {
    return this.save.ganhouPremio(id) || this.save.achouItem(this.playerId(), id);
  }

  /** Redesenha a aba dos uniformes e o boneco, com o que a pessoa está vestindo. */
  private pintarUniformes(): void {
    const quem = this.playerId();
    const vestindo = this.save.vestiveis(quem);
    const css = (cor: number): string => `#${cor.toString(16).padStart(6, '0')}`;
    this.ui.renderPiscina({
      dono: this.player.name,
      saldo: this.save.carteira,
      tintas: this.save.tintasDe(quem),
      provando: this.provandoNaPiscina?.id ?? null,
      uniforme: true,
      pecas: UNIFORMES_DA_ESCOLA.map(({ peca: p, comoGanhar }) => ({
        id: p.id,
        nome: p.nome,
        icone: p.icone,
        nota: p.nota,
        slot: p.slot ?? 'tronco',
        preco: 0,
        cor: css(p.tintaDoModelo ?? p.cor ?? p.corBanho ?? p.amostra ?? 0xcccccc),
        jaTem: this.temUniforme(p.id),
        vestida: vestindo.some((v) => v?.id === p.id),
        comoGanhar,
      })),
    });
    this.previa.vestir(this.save.loadout(quem), this.save.tintasDe(quem));
    this.previa.pendurar(chaveirosNestaPagina() ? this.save.chaveiroDe(quem) : null);
  }

  /**
   * UM CLIQUE NUMA PEÇA DE UNIFORME: marca ela na ficha e, se ela é da dupla,
   * já VESTE (ou TIRA, se estava vestida) — "vestir cada uma delas que
   * quisermos ou tirá-las", pedido do Renan.
   */
  private alternarUniforme(id: string): void {
    const entrada = UNIFORMES_DA_ESCOLA.find((u) => u.peca.id === id);
    if (!entrada) return;
    const peca = entrada.peca;
    this.provandoNaPiscina = peca;
    const quem = this.playerId();
    if (this.temUniforme(peca.id)) {
      const vaga = peca.slot ? SLOTS_ROUPA.indexOf(peca.slot) : -1;
      if (vaga >= 0 && this.save.vestiveis(quem)[vaga]?.id === peca.id) {
        this.tirarPeca(quem, vaga);
      } else {
        // é dos dois, mas pode ter sido descartada: repõe antes de vestir
        this.storeItem(peca, quem);
        this.vestirPeca(quem, peca.id);
      }
    }
    this.audio.play('escolha');
    this.pintarArmario();
  }

  /** A peça de piscina aparece no traje de banho? (senão o boneco vai para a rua) */
  private apareceNoBanho(peca: ItemDef): boolean {
    return peca.slot === 'cabeca' || peca.slot === 'acessorio' || peca.praia === true
      || (peca.slot === 'pernas' && peca.corBanho !== undefined);
  }

  /** Redesenha a aba de roupas de piscina e o boneco, com a peça provada por cima. */
  private pintarPiscina(): void {
    const quem = this.playerId();
    const vestindo = this.save.vestiveis(quem);
    const css = (cor: number): string => `#${cor.toString(16).padStart(6, '0')}`;
    this.ui.renderPiscina({
      dono: this.player.name,
      saldo: this.save.carteira,
      tintas: this.save.tintasDe(quem),
      provando: this.provandoNaPiscina?.id ?? null,
      pecas: MODA_PRAIA.map((p) => ({
        id: p.id,
        nome: p.nome,
        icone: p.icone,
        nota: p.nota,
        slot: p.slot ?? 'tronco',
        preco: p.preco ?? 0,
        cor: css(p.corBanho ?? p.cor ?? p.amostra ?? 0xcccccc),
        // a amostra da bermuda leva a estampa dela: listra para a de faixas e a
        // de marinheiro, pontinho para as de desenho (bolinha, fruta, flor, onda)
        faixa: p.estampaBanho !== undefined ? css(p.estampaBanho)
          : p.id === 'bermuda-listrada' && p.corDetalhe !== undefined ? css(p.corDetalhe) : undefined,
        pontos: p.corBanho !== undefined && p.corDetalhe !== undefined && p.id !== 'bermuda-listrada'
          ? css(p.corDetalhe) : undefined,
        // "é de vocês" é PAGOU (ou herdou do vestiário antigo), e não "está
        // no inventário agora": descartar do corpo não faz cobrar de novo
        jaTem: this.save.comprou(p.id) || this.save.achouItem(quem, p.id),
        vestida: vestindo.some((v) => v?.id === p.id),
      })),
    });
    // o boneco veste o que a pessoa está usando, com a peça provada POR CIMA,
    // na vaga dela — provar um chinelo não tira a bermuda
    const loadout = { ...this.save.loadout(quem) };
    if (this.provandoNaPiscina?.slot) loadout[this.provandoNaPiscina.slot] = this.provandoNaPiscina.id;
    this.previa.vestir(loadout, this.save.tintasDe(quem));
  }

  private provarNaPiscina(id: string): void {
    if (this.ui.armarioEhDaEscola) {
      this.alternarUniforme(id);
      return;
    }
    const peca = MODA_PRAIA.find((p) => p.id === id) ?? null;
    if (!peca) return;
    // clicar de novo na mesma TIRA a prova, como na arara da Estella
    this.provandoNaPiscina = this.provandoNaPiscina?.id === peca.id ? null : peca;
    // camiseta e boné não aparecem no traje de banho: para ver a peça, o
    // boneco vai para a roupa de rua
    if (this.provandoNaPiscina && !this.apareceNoBanho(peca) && this.trajeDoBoneco === 'banho') {
      this.trajeDoBoneco = 'normal';
      this.previa.vestirTraje('normal');
    }
    this.audio.play('escolha');
    this.pintarArmario();
  }

  /**
   * O BOTÃO DA FICHA: desbloqueia a peça provada (paga, e ela vai para o
   * guarda-roupa dos dois) ou, se ela já é de vocês, veste ou tira ali mesmo.
   */
  private agirNaPiscina(): void {
    const peca = this.provandoNaPiscina;
    if (!peca) return;
    if (this.ui.armarioEhDaEscola) {
      this.alternarUniforme(peca.id);
      return;
    }
    const quem = this.playerId();
    const vaga = peca.slot ? SLOTS_ROUPA.indexOf(peca.slot) : -1;
    if (!this.jaTemPeca(peca.id)) {
      if (this.comprarPeca(peca) !== 'comprou') return;
    } else if (vaga >= 0 && this.save.vestiveis(quem)[vaga]?.id === peca.id) {
      if (!this.tirarPeca(quem, vaga)) return;
      this.audio.play('escolha');
    } else {
      // ela é dos dois, mas pode ter sido descartada: repõe antes de vestir
      this.storeItem(peca, quem);
      if (!this.vestirPeca(quem, peca.id)) return;
      this.audio.play('escolha');
    }
    this.pintarArmario();
  }
  /* ====================================================================
   *              A ARARA DA ESTELLA: provar no corpo e comprar
   * ==================================================================== */

  /** o que a arara aberta vende, e qual peça está provada no boneco */
  private arara: { titulo: string; pecas: readonly ItemDef[] } | null = null;
  private provando: ItemDef | null = null;

  /**
   * Abre uma arara da boutique.
   *
   * PROVAR NÃO MEXE NO SAVE. A peça provada entra no `loadout` que vai para o
   * boneco do painel e para lugar nenhum mais — não é vestida, não é guardada,
   * e fechar a arara sem comprar não deixa rastro. Isso é o que deixa provar
   * ser de graça e sem arrependimento, que é o ponto de uma loja de roupa.
   *
   * Quem compra é `comprarProvada`, e ela é o único caminho que escreve.
   */
  abrirLoja(titulo: string, pecas: readonly ItemDef[]): void {
    this.arara = { titulo, pecas };
    this.provando = null;
    this.previaDaLoja.mostrar(this.player.rig.spec);
    this.pintarLoja();
    this.ui.abrirLoja();
  }

  private pintarLoja(): void {
    if (!this.arara) return;
    const quem = this.playerId();
    this.ui.renderLoja({
      arara: this.arara.titulo,
      dono: this.player.name,
      outro: this.parceiro.name,
      loja: this.arara.titulo === 'Roupas da Josefina' ? 'estufa' : 'boutique',
      saldo: this.save.carteira,
      provando: this.provando?.id ?? null,
      tintas: this.save.tintasDe(quem),
      pecas: this.arara.pecas.map((p) => ({
        id: p.id,
        nome: p.nome,
        nota: p.nota,
        preco: p.preco ?? 0,
        // "já é seu" é PAGOU, não "está no inventário agora": descartar a peça
        // do corpo não pode fazer a arara cobrar de novo por ela
        jaTem: this.save.comprou(p.id) || this.save.achouItem(quem, p.id),
      })),
    });

    /*
     * O BONECO VESTE O `loadout` DE QUEM ESTÁ NO COMANDO, COM A PEÇA PROVADA
     * POR CIMA — e a peça entra na vaga DELA, não numa vaga qualquer: provar
     * uma bota não pode tirar o vestido, e provar um vestido tem que cobrir a
     * calça, que é o que o `slot` já resolve no resto do jogo.
     */
    const loadout = { ...this.save.loadout(quem) };
    if (this.provando?.slot) loadout[this.provando.slot] = this.provando.id;
    this.previaDaLoja.vestir(loadout, this.save.tintasDe(quem));
  }

  private provarPeca(id: string): void {
    const peca = this.arara?.pecas.find((p) => p.id === id) ?? null;
    if (!peca) return;
    // clicar de novo na mesma peça TIRA: é como se experimenta, vestindo e
    // tirando, e sem isso não havia como ver o corpo sem ela de novo
    this.provando = this.provando?.id === peca.id ? null : peca;
    this.audio.play('escolha');
    this.pintarLoja();
  }

  /**
   * Compra a peça provada.
   *
   * O DÉBITO E A ENTREGA SÃO A MESMA DECISÃO: `gastar` devolve `false` e não
   * tira nada quando falta dinheiro, então não há o caminho de "cobrou e não
   * entregou" nem o de "entregou e não cobrou". O botão já nasce desligado sem
   * saldo; esta checagem é a que vale, porque o saldo pode ter mudado.
   */
  private comprarProvada(): void {
    const peca = this.provando;
    if (!peca) return;
    if (this.comprarPeca(peca) === 'comprou') this.pintarLoja();
  }

  jaTemPeca(id: string): boolean {
    return this.save.comprou(id) || this.save.achouItem(this.playerId(), id);
  }

  /**
   * COMPRA UMA PEÇA DE ROUPA: debita da carteira do casal e guarda nos dois.
   * É o caminho único de compra de roupa — a arara da boutique e a lojinha da
   * Josefina passam os dois por aqui, com os mesmos avisos.
   */
  comprarPeca(peca: ItemDef): 'comprou' | 'ja-tem' | 'sem-dinheiro' | 'sem-espaco' | 'sem-preco' {
    if (peca.preco === undefined) return 'sem-preco';
    const quem = this.playerId();
    if (this.jaTemPeca(peca.id)) return 'ja-tem';
    if (!this.gastar(peca.preco)) {
      this.ui.toast(`Faltam R$ ${peca.preco - this.save.carteira}`, '💸');
      return 'sem-dinheiro';
    }
    /*
     * A PEÇA VAI PARA O GUARDA-ROUPA, e não para a mochila: `storeItem` é quem
     * sabe a diferença (roupa cosmética não ocupa vaga de mão), e é a mesma
     * chamada que o armário do Ari usa. Comprar aqui é encher o guarda-roupa
     * de casa — e é no espelho do mezanino que dá para vestir na hora.
     *
     * E SE A ENTREGA FALHAR, O DINHEIRO VOLTA. Hoje não falha (o guarda-roupa
     * não tem tamanho), mas o dia em que alguém puser preço numa peça
     * FUNCIONAL ela passa a ir para a mochila — que tem dez vagas e enche. O
     * estorno é o que garante que não existe o caminho "pagou e não levou",
     * em vez de contar com uma propriedade de outro arquivo.
     */
    const foi = this.storeItem(peca, quem);
    if (foi === 'cheio') {
      this.ganhar(peca.preco);
      this.ui.toast('Sem espaço para levar — o dinheiro voltou', '🎒');
      return 'sem-espaco';
    }
    /*
     * PAGOU, É DE VOCÊS PARA SEMPRE. A anotação é o que separa "a peça está no
     * inventário agora" de "a peça foi comprada": descartar tira do corpo, mas
     * o guarda-roupa repõe (`reporCompras`) na próxima abertura — a peça virou
     * estoque da casa, como as do armário do Ari.
     *
     * E vale para os DOIS, no mesmo movimento: a carteira é do casal.
     */
    this.save.registrarCompra(peca.id);
    this.storeItem(peca, this.companionId());
    this.audio.play('caixa');
    this.ui.toast(`${peca.nome} — R$ ${peca.preco}`, '🛍️');
    return 'comprou';
  }

  // ------------------------------------------------ a lojinha da Josefina

  decoracoes(): readonly DecoracaoNoSave[] {
    return this.save.decoracoes;
  }

  salvarDecoracoes(lista: readonly DecoracaoNoSave[]): void {
    this.save.salvarDecoracoes(lista);
  }

  abrirLojaDaJosefina(conteudo: ConteudoDaLoja, agir: (a: AcaoNaLoja) => ConteudoDaLoja): Promise<SaidaDaLoja> {
    // o retrato de cada enfeite é o próprio modelo, fotografado na hora (e guardado)
    return this.ui.abrirLojaDaJosefina(conteudo, retratoDaDecoracao, agir);
  }

  abrirComputador(conteudo: ConteudoDoComputador, pedir: (id: string) => ConteudoDoComputador, codigos: CofreDeCodigos): Promise<SaidaDoComputador> {
    return this.ui.abrirComputador(conteudo, retratoDaDecoracao, pedir, codigos);
  }

  guardarMemorias(lista: readonly Memory[]): number {
    const novas = lista.filter((m) => !this.save.hasMemory(m.id));
    for (const m of novas) this.save.addMemory(m);
    if (novas.length) this.ui.setMemories(this.save.memories);
    return novas.length;
  }
  jaGanhou(id: string): boolean { return this.save.ganhouPremio(id); }
  guardarPonto(nome: string): boolean { return this.save.guardarPonto(nome); }
  pontoDeVolta(flag: (nome: string) => string): PontoDeVolta | null { return this.save.pontoDeVolta(flag); }
  voltarAoPonto(): boolean {
    if (!this.save.voltarAoPonto()) return false;
    setTimeout(() => location.reload(), 900);
    return true;
  }

  abrirBauDoQuintal(conteudo: ConteudoDoBau): Promise<SaidaDoBau> {
    return this.ui.abrirBauDoQuintal(conteudo, retratoDaDecoracao);
  }

  posicionador(estado: EstadoDoPosicionador | null, aoBotao?: (b: BotaoDoPosicionador) => void): void {
    this.ui.mostrarPosicionador(estado, aoBotao ?? null);
  }

  /**
   * Abre o quadro de memorias numa memoria.
   *
   * O Game nao sabe desenhar memoria nenhuma: ele so acha a ficha no catalogo e
   * entrega para a UI, que e quem tem o canvas. A pintura em si mora inteira em
   * `world/memoriasData.ts`.
   */
  lerCarta(carta: MemoriaPintada): Promise<void> {
    return new Promise((fechou) => this.ui.abrirMemorias([carta], 0, fechou));
  }

  /** quem espera a foto do próximo quadro (`fotografarATela`) */
  private pedidosDeFoto: Array<(url: string) => void> = [];
  /** as memórias que nasceram agora e esperam a foto (`core/fotosDasMemorias.ts`) */
  private fotosParaODiario: string[] = [];
  fotografarATela(): Promise<string> {
    return new Promise((pronta) => this.pedidosDeFoto.push(pronta));
  }

  abrirMemoria(id: string): void {
    // a memória ganha jogando só entra no quadro depois de ganha (`trava`)
    const acervo = MEMORIAS.filter((m) => !m.trava || this.save.flag(m.trava));
    const onde = acervo.findIndex((m) => m.id === id);
    if (onde >= 0) this.ui.abrirMemorias(acervo, onde);
  }

  /**
   * Abre o cardapio. O Game nao sabe desenhar prato nenhum: ele so entrega o
   * catalogo para a UI, que tem os canvas. A pintura mora inteira em
   * `world/cardapioData.ts`, do mesmo jeito que a das memorias.
   */
  escolherCartaDoJardim(cartas: readonly CartaNaTela[], contexto: ContextoDaEscolha): Promise<string> {
    return this.ui.escolherCarta(cartas, contexto);
  }

  desbloquearCartaDoJardim(id: string): boolean {
    return this.save.desbloquearCarta(id);
  }

  cartasDoLivro(): readonly string[] {
    return this.save.livro;
  }

  retomada(chave: string): unknown {
    return this.save.retomada(chave);
  }

  guardarRetomada(chave: string, dados: unknown): void {
    this.save.guardarRetomada(chave, dados);
  }

  abrirLivroDeCartas(cartas: readonly CartaNaTela[], conteudo: ConteudoDoLivro | null = null): Promise<string | null> {
    // o retrato das pragas é o modelo 3D fotografado na hora (e guardado)
    return this.ui.abrirLivro(cartas, new Set(this.save.livro), conteudo, retratoDePraga);
  }

  abrirArsenal(conteudo: ConteudoDoArsenal): Promise<string | null> {
    return this.ui.abrirArsenal(conteudo, new Set(this.save.livro));
  }

  mostrarFimDoJardim(fim: FimDoJardim): Promise<void> {
    return this.ui.mostrarFim(fim);
  }

  /**
   * A APOSTILA DO GATITO. A aula passa `licao`: ela vira "dada" no save antes
   * de o livro abrir, e o livro abre nela. Cada lição concluída é salva na
   * hora, pelo `aoConcluir` — fechar a aba no meio não perde a estrela.
   */
  abrirApostila(o: { licao?: string } = {}): Promise<ResultadoDaApostila> {
    if (o.licao) this.save.abrirLicao(o.licao);
    // o livro é o do módulo da lição da aula; fora dela, o do módulo em que a dupla está
    const progresso = this.progressoDaApostila();
    return this.ui.abrirApostila({
      modulo: (o.licao ? moduloDaLicao(o.licao) : null) ?? moduloAtual(progresso),
      modulos: MODULOS,
      progresso: this.progressoDaApostila(),
      licao: o.licao,
      nomes: {
        ari: ARI.name, renan: RENAN.name, gatito: 'Gatito', luna: 'Luna', sol: 'Sol', estrella: 'Estrella',
        walter: 'Walter', josefina: 'Josefina', valentina: 'Valentina',
      },
      retrato: retratoDoFalante,
      aoConcluir: (id, estrelas) => {
        this.save.concluirLicao(id, estrelas);
      },
      anotacoes: { ...this.save.apostila.anotacoes },
      aoAnotar: (id, texto) => this.save.anotarLicao(id, texto),
    });
  }

  /**
   * O BEBITO BOOK (`ui/bebitoBook.ts`): o caderninho dos planos, aberto na
   * barraca. A caneta começa na mão de quem está sendo controlado; o caderno
   * é gravado inteiro um tiquinho depois de cada letra (`aoSalvar`), então
   * fechar a aba no meio de uma frase não perde a frase.
   */
  fichaDoBebitoMobile(): FichaDoBebitoMobile {
    return this.save.fichaDoBebitoMobile();
  }

  salvarFichaDoBebitoMobile(ficha: FichaDoBebitoMobile): void {
    this.save.salvarFichaDoBebitoMobile(ficha);
  }

  vagaLumesSoltos(): ReadonlyArray<{ x: number; z: number; n: number }> {
    return this.save.vagaLumesSoltos.filter((p) => p.cena === this.idDaCena);
  }

  soltarVagaLumes(x: number, z: number, n: number): void {
    if (this.idDaCena) this.save.soltarVagaLumes({ cena: this.idDaCena, x, z, n });
  }

  abrirBebitoBook(): Promise<ResultadoDoBebitoBook> {
    const caneta: Escritor = this.player.rig.spec.id === RENAN.id ? 'renan' : 'ari';
    return this.ui.abrirBebitoBook({
      caderno: structuredClone(this.save.bebitoBook) as BebitoBookNoSave,
      nomes: { ari: ARI.name, renan: RENAN.name },
      caneta,
      retrato: (quem) => retratoDoFalante(quem),
      aoSalvar: (caderno) => this.save.salvarBebitoBook(caderno),
    });
  }

  progressoDaApostila(): ProgressoDaApostila {
    const p = this.save.apostila;
    return { estrelas: { ...p.estrelas }, abertas: [...p.abertas] };
  }

  showExperiencia(dados: { nivel: number; noNivel: number; custo: number } | null): void {
    this.ui.showExperiencia(dados);
  }

  /** a rodada do jardim está com o painel na tela (só aí o F chama o par) */
  private jardimNaTela = false;
  private ajudaPedida = false;

  /** o que tapa os bichos e as gotas fica translúcido (ver `Oclusao.ts`) */
  readonly oclusao = new Oclusao();

  vigiarOclusao(vigia: VigiaDaOclusao | null): void {
    this.oclusao.vigiar(vigia);
  }

  trocarMusica(clima: string | null): void {
    const cena = this.scenes[this.save.scene];
    this.audio.setClima(clima ?? (cena ? this.climaDaCena(cena) : this.save.scene));
  }

  /** o clima de uma cena: a conta dela (`SceneDef.musica`, relida agora) ou o id */
  private climaDaCena(def: SceneDef): string {
    return def.musica?.(this) ?? def.id;
  }

  /** o clima da música tocando agora — o teste confere a troca por aqui */
  get climaDaMusica(): string {
    return this.audio.clima;
  }

  pedidoDeAjudaDoPar(): boolean {
    const pediu = this.ajudaPedida;
    this.ajudaPedida = false;
    return pediu;
  }

  showJardim(dados: Parameters<GameAPI['showJardim']>[0]): void {
    this.jardimNaTela = dados !== null;
    if (!dados) this.ajudaPedida = false;
    this.ui.showJardim(dados);
  }

  mirarJogador(alvo: { x: number; z: number } | null): void {
    this.player.mira = alvo ? { x: alvo.x, z: alvo.z } : null;
  }

  setVelocidadeDoJogador(multiplicador: number): void {
    this.player.multiplicador = multiplicador;
  }

  objetoNaMao(quem?: string): THREE.Object3D | null {
    const rig = quem && quem === this.parceiro.rig.spec.id ? this.parceiro.rig : this.player.rig;
    return rig.objetoNaMao;
  }

  anguloDaCamera(): number {
    return this.iso.angle;
  }

  emCameraDeCena(): boolean {
    return !!this.camOmbro || !!this.drone;
  }

  pularJogador(altura?: number, duracao?: number): void {
    this.player.pular(altura, duracao);
  }

  /** a rodada do jardim trava o T (ver `GameAPI.bloquearTroca`) */
  private trocaBloqueada = false;

  /** o retângulo só de quem é controlado (ver `GameAPI.limitarJogador`) */
  private limitesDoJogador: Bounds | null = null;

  limitarJogador(limites: Bounds | null): void {
    this.limitesDoJogador = limites ? { ...limites } : null;
  }

  bloquearTroca(bloqueado: boolean): void {
    this.trocaBloqueada = bloqueado;
  }

  empurrarCarrinho(carrinho: CarrinhoNaMao | null): void {
    this.maos.soltar(this.player, this.parceiro);
    this.player.carrinho = carrinho;
  }

  soltarCoracoes(quantos = 3, quem: 'jogador' | 'parceiro' = 'jogador'): void {
    /*
     * Em cima da CABEÇA, no mundo — e não do `player.position`. Montado numa
     * âncora (deitado na barraca, sentado no banco), a posição do corpo é
     * LOCAL a ela: os corações dos abraçadinhos da clareira nasciam perto do
     * meio do mapa, longe de tudo. E a altura sai da cabeça, para valer de pé
     * (a mesma de antes, ~1,7), deitado ou num andar de cima.
     */
    const p = this.cabecaDe(quem);
    for (let i = 0; i < quantos; i++) {
      const a = (i / Math.max(1, quantos)) * Math.PI * 2 + Math.random() * 0.6;
      this.coracoes.soltar(p, Math.cos(a) * 0.35, Math.sin(a) * 0.35, p.y + 0.4 + i * 0.12);
    }
    this.audio.play('coracao');
  }

  vestirRegador(estilo: Partial<EstiloDeRegador> | null): void {
    definirEstiloDoRegador(estilo);
    // a mao so e refeita quando o ITEM muda; aqui o item e o mesmo e o que
    // mudou foi o desenho, entao esquece o que estava na mao dos dois e o
    // proximo `sincronizarMaos` monta o regador de novo
    this.naMao.clear();
  }

  /**
   * A ESCALA DO WALTER se monta inteira do save e da tabela de turnos
   * (`minigames/turnosDoMania.ts`): a cena só diz "abre" e recebe o número do
   * turno escolhido. As estrelas, o recorde e os petiscos são contadores
   * (`turno:2:estrelas`, `mania:petiscos`), e a trava é a do Renan — três
   * estrelas no anterior.
   */
  abrirEscalaDoWalter(): Promise<number | null> {
    // comprar é com o pote de petiscos, e a escala volta redesenhada
    const comprar = (id: string): ConteudoDaEscala | null => {
      const r = comprarMelhoria(this.save, id);
      if (r !== 'comprou') return null;
      const m = MELHORIAS.find((x) => x.id === id);
      const nivel = this.save.stat(CHAVE.melhoria(id));
      this.ui.toast(`Comprado: ${m?.nome ?? id}${(m?.precos.length ?? 1) > 1 ? ` (nível ${nivel})` : ''}`, m?.icone ?? '🛠️');
      return this.conteudoDaEscala();
    };
    return this.ui.abrirEscala(this.conteudoDaEscala(), comprar);
  }

  private conteudoDaEscala(): ConteudoDaEscala {
    const turnos: TurnoNaEscala[] = TURNOS.map((t) => {
      const estrelas = this.save.stat(CHAVE.estrelas(t.numero));
      return {
        numero: t.numero,
        nome: t.nome,
        novidade: t.novidade,
        duracao: t.duracao,
        quem: t.quem.map((id) => ({
          icone: ROSTO_DO_CLIENTE[id]?.icone ?? '❔',
          nome: ROSTO_DO_CLIENTE[id]?.nome ?? id,
          novo: t.novos.includes(id),
        })),
        estrelas,
        recorde: this.save.stat(CHAVE.recorde(t.numero)),
        vezes: this.save.stat(CHAVE.vezes(t.numero)),
        metas: t.metas,
        // o prêmio vem na primeira vez das três estrelas: ter as três É ter ganho
        premio: { ...t.premio, ganho: estrelas >= 3 },
        estado: !turnoAberto(this.save, t.numero) ? 'trancado' : t.pronto ? 'aberto' : 'em-preparo',
      };
    });
    // abre marcado no primeiro turno jogável que ainda não tem as três
    const jogaveis = turnos.filter((t) => t.estado === 'aberto');
    const sugerido = (jogaveis.find((t) => t.estrelas < 3) ?? jogaveis[jogaveis.length - 1])?.numero ?? 1;
    return {
      turnos,
      melhorias: MELHORIAS.map((m) => ({ ...m, nivel: this.save.stat(CHAVE.melhoria(m.id)) })),
      petiscos: this.save.stat(CHAVE.petiscos),
      lojaAberta: true,
      sugerido,
    };
  }

  abrirQuadroDeInscricoes(): Promise<string | null> {
    // quem ja se inscreveu sai do save: ficha com `inscreveSe` vazio esta la
    // desde sempre, e o resto entra quando a flag dele existir
    const inscritos = new Set(
      INSCRITOS.filter((d) => !d.inscreveSe || this.save.flag(d.inscreveSe)).map((d) => d.id),
    );
    return this.ui.abrirQuadro(INSCRITOS, inscritos, this.parceiro.name, {
      batido: (id) => this.save.flag(`batido-${id}`),
      resgatado: (id) => (PREMIOS_DA_ARENA[id] ?? []).every((p) => this.save.ganhouPremio(p.id)),
      resgatar: (id) => this.resgatarPremio(id),
      campeao: () => {
        if (this.save.flag('campeao-da-arena')) return 'pego';
        const [batidos, pegos, total] = this.progressoDaArena();
        return batidos === total && pegos === total ? 'aberto' : 'fechado';
      },
      progresso: () => this.progressoDaArena(),
    });
  }

  /**
   * Quanto falta para o Prêmio do Campeão: [derrotados, prêmios pegos, total].
   *
   * O TOTAL SAI DE `PREMIOS_DA_ARENA`, e não de um número escrito à mão: no dia
   * em que entrar um quinto desafiante com prêmio, a meta cresce sozinha e
   * ninguém fica campeão sem ter ganhado dele.
   *
   * São DUAS contas, e não uma, porque o Renan pediu as duas etapas: ganhar
   * de todos e pegar o que cada um deu. Quem ganhou de todo mundo e deixou uma
   * roupa pendurada no quadro ainda tem o que fazer.
   */
  private progressoDaArena(): readonly [number, number, number] {
    const ids = Object.keys(PREMIOS_DA_ARENA);
    const batidos = ids.filter((id) => this.save.flag(`batido-${id}`)).length;
    const pegos = ids.filter(
      (id) => (PREMIOS_DA_ARENA[id] ?? []).every((p) => this.save.ganhouPremio(p.id)),
    ).length;
    return [batidos, pegos, ids.length];
  }

  /**
   * Pega o premio de um desafiante ja batido.
   *
   * ELE VAI PARA O GUARDA-ROUPA DOS DOIS na hora, e nao so para o de quem
   * jogou: a peca e do casal, como tudo que se ganha aqui. E o id fica anotado
   * em `save.premios`, que e o que faz a peca voltar a cada abertura do
   * armario — descartar uma peca de premio tira ela do corpo, nunca da vida.
   *
   * Recusa em silencio o que ainda nao foi ganho: quem decide isso e a flag da
   * vitoria, e a tela so mostra o que o save ja permite.
   */
  private resgatarPremio(id: string): boolean {
    if (!this.save.flag(`batido-${id}`)) return false;
    const pecas = PREMIOS_DA_ARENA[id] ?? [];
    if (pecas.length === 0) return false;
    if (pecas.every((p) => this.save.ganhouPremio(p.id))) return false;
    for (const peca of pecas) {
      this.save.registrarPremio(peca.id);
      for (const quem of [this.playerId(), this.companionId()]) this.storeItem(peca, quem);
    }
    this.som('memoria');
    this.ui.toast(
      pecas.length > 1 ? `${pecas.length} peças no guarda-roupa` : `${pecas[0].nome} é de vocês`,
      pecas[0].icone,
    );
    return true;
  }

  abrirCardapio(casa?: string): Promise<string | null> {
    return this.ui.abrirCardapio(CARDAPIO, casa);
  }

  /**
   * Abre a mesa de xadrez. O Game nao sabe uma regra de xadrez: ele so junta o
   * motor (que a cena criou) com a tela, do mesmo jeito que faz com o cardapio.
   *
   * O SOM ENTRA AQUI, e nao na tela: a mesa avisa "peca", "captura" ou "fala" e
   * quem conhece o motor de audio e o Game.
   */
  mesaDaPortaria(): PainelDaPortaria {
    return this.ui.mesaDaPortaria();
  }

  abrirXadrez(motor: ChessEngine, convite: ConviteDeXadrez): Promise<FimDeXadrez> {
    return this.ui.abrirXadrez(motor, {
      ...convite,
      retrato: rostoDoElenco(convite.nome),
      rostoDeQuemJoga: rostoDoElenco(this.playerName()),
      som: (nome) => this.audio.play(
        nome === 'captura' ? 'pegar' : nome === 'fala' ? 'balido' : 'escolha',
      ),
    });
  }

  /**
   * Um motor de xadrez novo, para o teste medir as REGRAS sem abrir tela.
   *
   * Gancho de teste, como o `debugPlace` e o `cameraDeCena`: e por aqui que o
   * `scripts/xadrez.mjs` carrega posicao montada (mate do pastor, en passant,
   * peca cravada) e confere lance a lance dentro do navegador, onde o codigo
   * que roda e exatamente o que o jogo publica.
   */
  motorDeXadrez(minhaCor: Cor = 'brancas', semente?: number): ChessEngine {
    return new ChessEngine(minhaCor, semente);
  }

  /**
   * A altura do PISO em que a dupla anda. Ver `GameAPI.elevarDupla`.
   *
   * A camera acompanha de graca: ela mira no `chest`, que e a posicao do
   * jogador mais um metro.
   */
  correnteza(fn: ((x: number, z: number) => { x: number; z: number } | null) | null): void {
    this.correntezaDaCena = fn;
  }

  relevo(fn: ((x: number, z: number) => number) | null): void {
    this.relevoDaCena = fn;
    if (!fn) {
      for (const quem of [this.player, this.parceiro]) if (!quem.riding) quem.position.y = 0;
    }
  }

  arremessar(quem: 'jogador' | 'parceiro'): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.arremessar();
  }

  abaixarParaPegar(quem: 'jogador' | 'parceiro'): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.abaixarParaPegar();
  }

  elevarDupla(altura: number): void {
    /*
     * QUEM ESTÁ DE CARONA NÃO SE ELEVA, e isto é a correção de um defeito que
     * aparecia no meio da escada rolante.
     *
     * `ridePlayer` REPARENTA o corpo para dentro da âncora, então enquanto a
     * viagem dura o `position` dele não é o mundo — é um deslocamento dentro da
     * âncora. Escrever 3,9 ali não põe a dupla no piso do mezanino: põe ela 3,9
     * metros ACIMA da escada, boiando, até a viagem acabar e o `releasePlayer`
     * devolver o corpo à cena.
     *
     * Era exatamente o que a boutique fazia: a troca de andar acontece a 55% da
     * subida, e a partir dali os dois subiam o resto do lance flutuando.
     *
     * Quem manda na altura de um passageiro é a âncora, sempre. Ignorar aqui é
     * mais seguro do que lembrar disso em cada cena que tiver uma carona.
     */
    if (this.player.riding) return;
    this.player.position.y = altura;
    this.parceiro.position.y = altura;
  }

  temMemoria(id: string): boolean { return this.save.hasMemory(id); }

  unlock(memory: Memory): void {
    if (this.save.addMemory(memory)) {
      // a foto deste momento, para o diário: a cena do próximo quadro, sem a tela por cima
      const m = this.save.memories.find((x) => x.id === memory.id);
      if (m) this.fotosParaODiario.push(chaveDaFoto(m));
      this.audio.play('memoria');
      this.ui.setMemories(this.save.memories);
      this.ui.toast(`Nova memória: ${memory.title}`, memory.icon);
      this.player.rig.cheer();
    }
  }

  /**
   * Coloca a dupla num ponto da cena. Existe para depuracao: e o que o
   * parametro ?em=x,z da URL usa para tirar retrato longe de parede.
   */
  debugPlace(x: number, z: number, facing = Math.PI / 4): void {
    this.player.teleport(x, z, facing);
    this.parceiro.teleport(x - 1.2, z - 0.4, facing);
    this.iso.snapTo(this.player.chest);
  }

  /**
   * Alguma tela de LER esta por cima do jogo.
   *
   * As duas teclas que a cena le passam por aqui: com uma delas aberta, o F do
   * frisbee nao pode carregar por tras do painel.
   */
  private get telaDeLeitura(): boolean {
    return (
      this.ui.dialogueOpen || this.ui.journalOpen || this.ui.menuOpen || this.ui.memoriasOpen
    );
  }

  keyPressed(code: string, mesmoTravado = false): boolean {
    if (this.telaDeLeitura || (this.player.locked && !mesmoTravado)) return false;
    return this.input.justPressed(code);
  }

  keyDown(code: string): boolean {
    if (this.telaDeLeitura || this.player.locked) return false;
    return this.input.isDown(code);
  }

  /**
   * O manche cru, para a cutscene que devolve ALGUM controle ao jogador.
   *
   * Existe por causa da cabine da roda gigante: lá o jogador está travado (não
   * anda) mas olha em volta, e olhar tem que funcionar inclusive com uma fala
   * na tela — é justamente enquanto os dois conversam que dá vontade de virar
   * a cabeça para ver o parque.
   */
  gestosNaCena(ligar: boolean, toque: 'cima' | 'baixo' = 'cima'): void {
    this.input.ligarGestos(ligar, toque);
  }

  gesto(): 'cima' | 'baixo' | 'esquerda' | 'direita' | null {
    return this.input.gesto();
  }

  olharLivre(): { x: number; y: number } {
    return this.input.moveCru();
  }

  showCharge(valor: number | null, alvo?: number | null, zona?: number): void {
    this.audio.carga(valor);
    this.ui.showCharge(valor, alvo, zona);
  }

  wait(seconds: number): Promise<void> {
    // o relógio é o de parede, mas o tempo com o menu aberto não conta: a cena também espera a pausa acabar
    return new Promise((resolve) => {
      const esperar = (ms: number, pausaDe: number): void => {
        window.setTimeout(() => {
          const devo = this.ui.tempoEmPausa - pausaDe;
          if (devo > 0 || this.ui.menuOpen) esperar(Math.max(devo, 40), pausaDe + devo);
          else resolve();
        }, ms);
      };
      esperar(seconds * 1000, this.ui.tempoEmPausa);
    });
  }

  /**
   * Onde o jogador esta NO MUNDO.
   *
   * Dentro de um veiculo, banco ou cabine o objeto dele passa a ser filho da
   * ancora, e `position` vira coordenada local — perto da origem. Devolver isso
   * fazia a cena achar que ele estava em outro lugar: sentado num banco do
   * parque, a regra de camera da roda gigante disparava como se ele estivesse
   * na praca dela.
   */
  playerPosition(): THREE.Vector3 {
    if (!this.player.riding) return this.player.position.clone();
    this.player.object.updateWorldMatrix(true, false);
    return this.player.object.getWorldPosition(new THREE.Vector3());
  }

  playerFacing(): number {
    return this.player.rig.group.rotation.y;
  }

  playerName(): string {
    return this.player.name;
  }

  playerId(): string {
    return this.player.rig.spec.id;
  }

  companionId(): string {
    return this.parceiro.rig.spec.id;
  }

  companionName(): string {
    return this.parceiro.name;
  }

  companionPosition(): THREE.Vector3 {
    if (!this.parceiro.riding) return this.parceiro.position.clone();
    this.parceiro.object.updateWorldMatrix(true, false);
    return this.parceiro.object.getWorldPosition(new THREE.Vector3());
  }

  companionFacing(): number {
    return this.parceiro.rig.facing;
  }

  /** Troca os corpos entre quem anda e quem acompanha. Ninguem sai do lugar. */
  swapCharacters(): void {
    if (this.player.riding || this.parceiro.riding) return;
    const doJogador = this.player.rig;
    this.player.swapRig(this.parceiro.rig);
    this.parceiro.swapRig(doJogador);
    // cada corpo continua com o traje dele (quem estava na água segue de banho)
    for (const rig of [this.player.rig, this.parceiro.rig]) rig.setOutfit(this.trajeDoCorpo.get(rig) ?? this.traje);
    this.maos.trocouCorpos(this.player, this.parceiro);
    this.audio.play('trocar');
    this.ui.toast(`Agora você é ${this.player.name}`, '🔁');

    // as telas abertas mostram o inventário de quem é controlado, então elas
    // trocam de dono junto — inclusive o boneco do guarda-roupa
    if (this.ui.mochilaOpen) this.pintarMochila();
    if (this.ui.chaveiros.aberto) this.abrirChaveiros();
    if (this.ui.armarioOpen) {
      this.previa.mostrar(this.player.rig.spec);
      this.pintarArmario();
    }
    // a arara mostra a peca no corpo de quem esta no comando: o T troca o
    // corpo do boneco junto, e a peca provada continua provada no outro
    if (this.ui.lojaOpen) {
      this.previaDaLoja.mostrar(this.player.rig.spec);
      this.pintarLoja();
    }
  }

  setSaboreando(ativo: boolean): void {
    this.player.rig.setSaboreando(ativo);
    this.parceiro.rig.setSaboreando(ativo);
  }

  setEscorregadio(valor: number): void {
    const v = THREE.MathUtils.clamp(valor, 0, 1);
    this.player.derrapagem = v;
    this.parceiro.derrapagem = v;
  }

  submergePlayer(valor: number): void {
    this.player.submersion = THREE.MathUtils.clamp(valor, 0, 1);
  }

  submergeCompanion(valor: number): void {
    this.parceiro.submersion = THREE.MathUtils.clamp(valor, 0, 1);
  }

  rideCompanion(host: THREE.Object3D, local: THREE.Vector3, scale = 1, facing = Math.PI): void {
    this.beijoDeitado.cancelar(this.player, this.parceiro);
    host.add(this.parceiro.object);
    this.parceiro.object.position.copy(local);
    this.parceiro.object.scale.setScalar(scale);
    this.parceiro.rig.group.rotation.y = facing;
    this.parceiro.rig.setFacing(facing);
    this.parceiro.riding = true;
  }

  setCompanionVisible(visible: boolean): void {
    this.parceiro.setVisible(visible);
  }

  poseNoCarro(quem: 'jogador' | 'parceiro', pose: 'dirigindo' | 'passageiro' | 'carrinho' | null, volante = 0): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.setNoCarro(pose, volante);
  }

  cabecaDe(quem: 'jogador' | 'parceiro'): THREE.Vector3 {
    return (quem === 'jogador' ? this.player : this.parceiro).rig.cabecaNoMundo(new THREE.Vector3());
  }

  encostarNoCarro(quem: 'jogador' | 'parceiro', quanto: number): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.encostarNoCarro(quanto);
  }

  bracoPelaJanela(quem: 'jogador' | 'parceiro', quanto: number, tapa = 0): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.bracoPelaJanela(quanto, tapa);
  }

  lavarNaCena(quem: 'jogador' | 'parceiro', pose: 'esponja' | 'mangueira' | 'empurrar' | null, alto = 0): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.lavar(pose, alto);
  }

  curlingNaCena(quem: 'jogador' | 'parceiro', pose: 'varrer' | 'lancar' | null, forca = 0): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.curling(pose, forca);
  }

  maosDe(quem: 'jogador' | 'parceiro', soADireita = false): THREE.Vector3 {
    const rig = (quem === 'jogador' ? this.player : this.parceiro).rig;
    return soADireita ? rig.maoDireitaNoMundo(new THREE.Vector3()) : rig.maosNoMundo(new THREE.Vector3());
  }

  maosDadasNaCena(pares: ReadonlyArray<{ a: 'jogador' | 'parceiro'; ladoA: 'E' | 'D'; b: 'jogador' | 'parceiro'; ladoB: 'E' | 'D'; peso: number }>): void {
    const rig = (q: 'jogador' | 'parceiro') => (q === 'jogador' ? this.player : this.parceiro).rig;
    for (const par of pares) CharacterRig.darAsMaos(rig(par.a), par.ladoA, rig(par.b), par.ladoB, par.peso);
  }

  fecharFala(): void { this.ui.fecharFala(); }

  cartaoDaCena(nome: string, subtitulo = ''): void { this.ui.sceneCard(nome, subtitulo); }

  chaveiroDe(quem: 'jogador' | 'parceiro'): string | null { return this.save.chaveiroDe(quem === 'jogador' ? this.playerId() : this.companionId()); }

  chaveiroFlutua(quem: 'jogador' | 'parceiro', k: number): void { const c = (quem === 'jogador' ? this.player : this.parceiro).rig.chaveiroNaCintura; if (c) c.flutua = k; }

  chaveiroAcende(quem: 'jogador' | 'parceiro', k: number): void { const c = (quem === 'jogador' ? this.player : this.parceiro).rig.chaveiroNaCintura; if (c) c.acende = k; }

  sosiaNaCena(quem: 'jogador' | 'parceiro'): Sosia {
    const dono = (quem === 'jogador' ? this.player : this.parceiro).rig, id = dono.spec.id, rig = new CharacterRig(dono.spec), roupa = this.save.loadout(id);
    rig.vestirRoupa(roupa, this.save.tintasDe(id)); rig.setCampeao(roupa.cabeca === ITENS.chapeuPingPong.id); rig.setChaveiro(this.save.chaveiroDe(id));
    return { grupo: rig.group, pose: (p) => rig.setPoseLivre(p), update: (dt) => rig.update(dt, 0), dispose: () => { rig.group.removeFromParent(); rig.dispose(); } };
  }

  poseLivreNaCena(quem: 'jogador' | 'parceiro', p: PoseLivre | null): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.setPoseLivre(p);
  }

  arrepiarCabelo(quem: 'jogador' | 'parceiro', k: number): void { (quem === 'jogador' ? this.player : this.parceiro).rig.arrepiar(k); }

  moverNaCena(quem: 'jogador' | 'parceiro', x: number, y: number, z: number, giro: number): void {
    const c = quem === 'jogador' ? this.player : this.parceiro;
    if (!c.riding) return;
    c.object.position.set(x, y, z);
    c.rig.group.rotation.y = giro;
    c.rig.setFacing(giro);
    c.rig.sombraEmbaixo(y);
  }

  patinsNaCena(sim: boolean): void {
    this.patinsDaCena = sim;
  }

  alturaDoQuadrilDe(quem: 'jogador' | 'parceiro'): number {
    return (quem === 'jogador' ? this.player : this.parceiro).rig.alturaDoQuadril;
  }

  comemorar(quem: 'jogador' | 'parceiro'): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.cheer();
  }

  cocurutoDe(quem: 'jogador' | 'parceiro'): THREE.Vector3 {
    return (quem === 'jogador' ? this.player : this.parceiro).rig.cocurutoNoMundo(new THREE.Vector3());
  }

  andandoLivre(quem: 'jogador' | 'parceiro'): boolean {
    if (this.player.locked) return false;
    const e = quem === 'jogador' ? this.player : this.parceiro;
    return !e.riding && e.rig.cabecaAVista;
  }

  emCena(quem: 'jogador' | 'parceiro'): boolean {
    const e = quem === 'jogador' ? this.player : this.parceiro;
    return !e.riding && e.rig.cabecaAVista;
  }

  sacudirNeve(quem: 'jogador' | 'parceiro'): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.sacudirNeve();
  }

  maoDaJanela(quem: 'jogador' | 'parceiro'): THREE.Vector3 {
    return (quem === 'jogador' ? this.player : this.parceiro).rig.maoEsquerdaNoMundo(new THREE.Vector3());
  }

  mostrarCabeca(quem: 'jogador' | 'parceiro', sim: boolean): void {
    (quem === 'jogador' ? this.player : this.parceiro).rig.mostrarCabeca(sim);
  }

  commandCompanion(x: number, z: number): void {
    this.parceiro.goTo(x, z);
  }

  freeCompanion(): void {
    this.parceiro.clearOrder();
  }

  holdCompanion(olharX: number, olharZ: number): void {
    this.parceiro.hold(olharX, olharZ);
  }

  aconchegar(sim: boolean): void {
    // de que lado o outro está sai do lugar dos dois na âncora (o banco, o sofá)
    const lado = Math.sign(this.parceiro.object.position.x - this.player.object.position.x);
    const ariJoga = this.playerId() === 'ari';
    this.player.rig.aconchegar(sim ? lado * (ariJoga ? 1 : 0.4) : 0);
    this.parceiro.rig.aconchegar(sim ? -lado * (ariJoga ? 0.4 : 1) : 0);
  }

  /**
   * Os dois sentam — e sentam sempre DE MAOS DADAS.
   *
   * De que lado cada um esta sai da geometria, e nao de quem chamou: sentados
   * numa ancora (banco, sofa) a posicao de mundo vem da matriz do pai, e o
   * `facing` do rig e local. Por isso o eixo lateral e tirado do quaternion de
   * mundo do proprio rig, que ja carrega a rotacao da ancora junto.
   */
  setSitting(sentados: boolean, jeito: JeitoDeSentar = 'banco'): void {
    if (sentados) this.audio.play('sentar');
    this.player.rig.setSitting(sentados, jeito);
    this.parceiro.rig.setSitting(sentados, jeito);

    if (!sentados) {
      // de pe as maos so ficam dadas se a mecanica propria estiver ligada
      if (!this.maos.ativo) {
        this.player.rig.setHoldingHands(0);
        this.parceiro.rig.setHoldingHands(0);
      }
      return;
    }

    const a = this.player.rig.group;
    const b = this.parceiro.rig.group;
    a.updateWorldMatrix(true, false);
    b.updateWorldMatrix(true, false);
    const pa = new THREE.Vector3();
    const pb = new THREE.Vector3();
    a.getWorldPosition(pa);
    b.getWorldPosition(pb);
    const paraOLado = new THREE.Vector3(1, 0, 0).applyQuaternion(a.getWorldQuaternion(new THREE.Quaternion()));
    const lado = paraOLado.dot(pb.sub(pa)) < 0 ? -1 : 1;
    this.player.rig.setHoldingHands(lado);
    this.parceiro.rig.setHoldingHands(lado === 1 ? -1 : 1);
  }

  /**
   * Os dois deitam — e deitam JUNTOS, como o `setSitting`.
   *
   * Aqui nao ha o calculo de lado do sentar, porque deitados eles nao ficam de
   * maos dadas: o gesto e o balanco dos bracos ao longo do corpo. Levantar
   * devolve as maos ao estado da mecanica propria, e nao ao chao.
   */
  setLying(deitados: boolean): void {
    if (!deitados) this.beijoDeitado.cancelar(this.player, this.parceiro);
    if (deitados) this.audio.play('sentar');
    this.player.rig.setLying(deitados);
    this.parceiro.rig.setLying(deitados);
    if (!deitados && !this.maos.ativo) {
      this.player.rig.setHoldingHands(0);
      this.parceiro.rig.setHoldingHands(0);
    }
  }

  virarDeitados(deFrente: boolean): Promise<void> {
    return this.beijoDeitado.virar(deFrente, this.player, this.parceiro);
  }

  beijarDeitados(): Promise<void> {
    return this.beijoDeitado.beijar(this.player, this.parceiro);
  }

  deitarDeConchinha(quemAbraca: string): Promise<void> {
    return this.beijoDeitado.conchinha(quemAbraca, this.player, this.parceiro);
  }

  dancaLenta(naCintura: string | null): void {
    if (naCintura) this.dancaLentaDaDupla.comecar(naCintura, this.player, this.parceiro);
    else this.dancaLentaDaDupla.parar();
  }

  voltinhaNaDanca(): Promise<void> {
    return this.dancaLentaDaDupla.voltinha();
  }

  escurecerTela(escuro: boolean, estilo?: 'sono' | 'pisca'): Promise<void> {
    return this.ui.fade(escuro, estilo);
  }

  setOutfit(traje: 'normal' | 'banho'): void {
    this.player.rig.setOutfit(traje);
    this.parceiro.rig.setOutfit(traje);
    this.trajeDoCorpo.set(this.player.rig, traje);
    this.trajeDoCorpo.set(this.parceiro.rig, traje);
    this.traje = traje;
  }

  vestirTraje(quem: 'jogador' | 'parceiro', traje: 'normal' | 'banho'): void {
    const rig = quem === 'jogador' ? this.player.rig : this.parceiro.rig;
    rig.setOutfit(traje);
    this.trajeDoCorpo.set(rig, traje);
  }

  releaseCompanion(x: number, z: number, facing = 0): void {
    this.beijoDeitado.cancelar(this.player, this.parceiro);
    this.dancaLentaDaDupla.cancelar(this.player, this.parceiro);
    this.scene.add(this.parceiro.object);
    this.parceiro.object.scale.setScalar(1);
    this.parceiro.riding = false;
    this.parceiro.teleport(x, z, facing);
  }

  /**
   * @param facing angulo do rig DENTRO da ancora (padrao Math.PI, que e o
   * -Z local dela)
   *
   * O `setFacing` nao e enfeite: sem ele so a rotacao atual e escrita, e no
   * quadro seguinte o `update` do rig puxa tudo de volta para o angulo-alvo
   * antigo — o de antes de sentar. Era por isso que a dupla sentava no banco
   * olhando cada um para um lado: o parceiro ja fixava o alvo aqui e o jogador
   * nao.
   */
  ridePlayer(host: THREE.Object3D, local: THREE.Vector3, scale = 1, facing = Math.PI): void {
    this.beijoDeitado.cancelar(this.player, this.parceiro);
    host.add(this.player.object);
    this.player.object.position.copy(local);
    this.player.object.scale.setScalar(scale);
    this.player.rig.group.rotation.y = facing;
    this.player.rig.setFacing(facing);
    this.player.riding = true;
    this.player.locked = true;
    this.ui.hidePrompt();
  }

  releasePlayer(x: number, z: number, facing = 0): void {
    this.beijoDeitado.cancelar(this.player, this.parceiro);
    this.dancaLentaDaDupla.cancelar(this.player, this.parceiro);
    this.scene.add(this.player.object);
    this.player.object.scale.setScalar(1);
    this.player.riding = false;
    this.player.teleport(x, z, facing);
    this.player.locked = false;
  }

  // ----------------------------------------------------------------- misc

  private onResize = (): void => {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.iso.resize(window.innerWidth, window.innerHeight);
    for (const cam of [this.camOmbro, this.drone?.camera]) {
      if (!cam) continue;
      cam.aspect = window.innerWidth / window.innerHeight;
      cam.updateProjectionMatrix();
    }
    this.pos?.setSize(window.innerWidth, window.innerHeight);
  };

  private onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    // com o drone no ar, a rodinha é dele (o OrbitControls aproxima)
    if (this.drone) return;
    this.iso.zoomBy(Math.sign(e.deltaY) * 1.1);
  };

  // ------------------------------------------------- tela, céu e drone

  telaComEfeitos(efeitos: EfeitosDeTela | null): void {
    if (!efeitos && !this.pos) return;
    this.pos ??= new PosProcessamento(this.renderer, this.scene);
    this.pos.configurar(efeitos, this.drone?.camera ?? this.camOmbro ?? this.iso.camera);
  }

  efeitosDeTela(): { efeitos: EfeitosDeTela | null; passes: readonly string[]; lembranca: number | null } {
    return { efeitos: this.pos?.efeitos ?? null, passes: this.pos?.passes ?? [], lembranca: this.pos?.forcaDaLembranca ?? null };
  }

  /** o `ambient` da cena com o céu de base do evento por cima (`ceuDaCena`) */
  private ambienteDaCena(a: SceneAmbient): SceneAmbient {
    return this.ceuDeBase ? { ...a, ...this.ceuDeBase } : a;
  }

  ceuDaCena(ajuste: Partial<SceneAmbient> | null): void {
    this.ceuDeBase = ajuste;
    // no `build` o motor ainda vai aplicar o céu da cena (e já com este por cima);
    // depois dele, a troca vale na hora
    if (this.current && this.idDaCena === this.current.def.id && this.current.world.root.parent) this.applyAmbient(this.ambienteDaCena(this.current.def.ambient));
  }

  luzDoCeu(ajuste: Partial<SceneAmbient> | null): void {
    const cena = this.current?.def.ambient;
    if (!cena) return;
    const base = this.ambienteDaCena(cena);
    const a: SceneAmbient = ajuste ? { ...base, ...ajuste } : base;
    // sem alocar nada: isto pode rodar todo quadro (o ciclo do dia)
    const fundo = this.scene.background;
    if (fundo instanceof THREE.Color) fundo.setHex(a.sky);
    if (this.scene.fog instanceof THREE.Fog && a.fog !== undefined) this.scene.fog.color.setHex(a.fog);
    this.hemi.color.setHex(a.ambientColor ?? a.sky);
    this.hemi.intensity = a.ambientIntensity ?? (a.indoor ? 1.35 : 1.0);
    this.sun.color.setHex(a.sunColor ?? 0xfff2d0);
    this.sun.intensity = a.sunIntensity ?? (a.indoor ? 0.85 : 1.6);
    // a direção só vale quando o AJUSTE pede: o `sunDir` das cenas nunca moveu
    // a sombra (ela sempre veio de 14, 20, 9), e não é aqui que isso muda
    if (ajuste?.sunDir) this.dirDoSol.set(...ajuste.sunDir).setLength(DIR_DO_SOL.length());
    else this.dirDoSol.copy(DIR_DO_SOL);
  }

  nevoaAte(perto: number, longe: number): void {
    if (this.scene.fog instanceof THREE.Fog) { this.scene.fog.near = perto; this.scene.fog.far = longe; }
  }

  cameraLivre(alvo: THREE.Vector3 | null): void {
    if (!alvo) {
      if (!this.drone) return;
      this.drone.controles.dispose();
      this.drone = null;
      return;
    }
    if (this.drone) {
      this.drone.controles.target.copy(alvo);
      return;
    }
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 400);
    // nasce do lado de onde a isométrica olha, um pouco mais baixa: a troca
    // de câmera não vira o mundo de ponta-cabeça
    const giro = this.iso.angle;
    camera.position.set(alvo.x + Math.sin(giro) * 15, alvo.y + 10, alvo.z + Math.cos(giro) * 15);
    const controles = new OrbitControls(camera, this.renderer.domElement);
    controles.target.copy(alvo);
    controles.enableDamping = true;
    controles.dampingFactor = 0.08;
    controles.minDistance = 4;
    controles.maxDistance = 42;
    // nunca por baixo do chão: o laboratório flutua, mas o chão não é de vidro
    controles.maxPolarAngle = Math.PI * 0.47;
    controles.enablePan = false;
    // gira sozinho até a pessoa encostar
    controles.autoRotate = true;
    controles.autoRotateSpeed = 0.8;
    controles.addEventListener('start', () => { controles.autoRotate = false; });
    controles.update();
    this.drone = { camera, controles };
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    this.pos?.dispose();
    this.cameraLivre(null);
    window.removeEventListener('resize', this.onResize);
    this.input.dispose();
    this.renderer.dispose();
    this.root.replaceChildren();
  }
}

/** de onde o sol vem, relativo a quem a câmera segue (ver `dirDoSol`) */
const DIR_DO_SOL = new THREE.Vector3(14, 20, 9);

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
