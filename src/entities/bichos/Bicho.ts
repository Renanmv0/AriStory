import * as THREE from 'three';

/**
 * A base de todo bicho que mora numa cena do AriStory.
 *
 * Ela guarda o CEREBRO — passear por uma area, contornar movel, parar, sentar,
 * fazer barulho de vez em quando e receber carinho — e deixa para a subclasse
 * so o que e daquele bicho: o CORPO (`montar`) e a POSE (`animar`). Um cachorro
 * novo, um passarinho, um peixe: cada um e um arquivo de aparencia, nao um
 * cerebro novo.
 *
 * Por que aqui e nao em `world/`: `world/` e o kit de peças de cenario, e peça
 * de cenario e geometria parada que a cena posiciona. Bicho tem estado, decide
 * para onde vai e muda sozinho de um quadro para o outro — isso e ator, que e o
 * que `entities/` guarda (o Frisbee e o PingPong ja moram la pela mesma razao).
 *
 * Ele tambem NAO usa o `CharacterRig`: aquele monta gente em pe (cabeca grande,
 * dois bracos, duas pernas em capsula), e nada ali serve para quatro patas.
 */

/** o que ele esta fazendo agora */
export type EstadoDoBicho = 'andando' | 'parado' | 'sentado';

/** onde ele pode pisar, e o que tem que contornar */
export interface AreaDoBicho {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /**
   * circulos onde ele NAO entra (movel, planta, buraco).
   *
   * A cena repete aqui os moveis que ja bloqueiam a dupla em vez de o bicho ler
   * o colisor do mundo, e de proposito: ele e menor e passa em vao que gente
   * nao passa, entao quem decide o que e obstaculo PARA ELE e quem monta a cena.
   */
  proibido?: Array<{ x: number; z: number; r: number }>;
  /**
   * A FORMA da área, quando ela não é um retângulo: o pato só nada onde é
   * água, e o lago é redondo e torto. O retângulo continua valendo como caixa
   * em volta (é nele que o destino é sorteado); isto aqui recusa o que cair
   * fora da forma.
   */
  dentro?: (x: number, z: number) => boolean;
}

export interface JeitoDoBicho {
  /** unidades por segundo andando */
  velocidade?: number;
  /** quanto tempo ele fica parado ou sentado, entre um passeio e outro */
  descansoMin?: number;
  descansoMax?: number;
  /** chance de o descanso ser SENTADO em vez de so parado (0 a 1) */
  chanceDeSentar?: number;
  /** intervalo entre dois sons espontaneos */
  somCadaMin?: number;
  somCadaMax?: number;
  /** quanto tempo ele fica quieto depois de receber carinho */
  duracaoDoCarinho?: number;
  /** semente do sorteio: mesma semente, mesmo passeio em todo build */
  semente?: number;
  /**
   * NADAR EM CURVA (rad/s): quem tem isto não gira no lugar — ele segue em
   * frente virando no máximo este tanto por segundo, e diminui o passo
   * enquanto a curva é fechada. É o jeito de pato e de peixe: na água ninguém
   * dá meia-volta parado. 0 (o padrão) é o andar de sempre, que aponta e vai.
   */
  curva?: number;
}

/** o que a subclasse recebe para desenhar a pose do quadro */
export interface PoseDoBicho {
  andando: boolean;
  sentado: boolean;
  /** 0 a 1: o quanto ele ainda esta contente com o carinho recebido */
  carinho: number;
  /** relogio proprio dele, em segundos, para os senos da animacao */
  fase: number;
}

export abstract class Bicho {
  readonly group = new THREE.Group();

  /**
   * Chamado quando ele resolve fazer barulho sozinho.
   *
   * A cena liga isto no `g.som(...)`: o bicho sabe QUANDO fazer barulho, mas
   * nao conhece o motor de audio.
   */
  aoSoar: (() => void) | null = null;

  get x(): number {
    return this.group.position.x;
  }
  get z(): number {
    return this.group.position.z;
  }
  get estado(): EstadoDoBicho {
    return this.humor;
  }
  /**
   * Se a cena está no comando (ronda, cutscene). Existe para um gesto da
   * subclasse — o six seven do Gatito — saber se deve tirar o bicho do passeio
   * e devolver depois, ou se a cena já está mandando e é só não atrapalhar.
   */
  protected get deServico(): boolean {
    return this.servindo;
  }
  /** se alguém mandou ele a algum lugar (`irPara`/`seguir`) e ele ainda não chegou */
  get temMissao(): boolean {
    return this.missao !== null;
  }

  protected readonly area: AreaDoBicho;
  private readonly jeito: Required<JeitoDoBicho>;

  private humor: EstadoDoBicho = 'parado';
  /** quanto falta do estado atual, em segundos */
  private aguarda = 1.2;
  private readonly alvo = new THREE.Vector3();
  private fase = 0;
  private ateSoar: number;
  private carinho = 0;
  private semente: number;

  /**
   * A ORDEM QUE A CENA DEU: um ponto para onde ir e a promessa que resolve
   * quando ele chegar. Enquanto existe, o passeio nao decide nada.
   */
  private missao: {
    x: number; z: number; velocidade: number;
    /** `null` em missao de SEGUIR: chegar so limpa a missao, sem avisar ninguem */
    pronto: (() => void) | null;
  } | null = null;
  /** de servico: ele fica parado esperando a proxima ordem em vez de passear */
  private servindo = false;
  /** para onde ele deve virar quando esta PARADO; `null` = olha para onde anda */
  private encarando: { x: number; z: number } | null = null;

  constructor(area: AreaDoBicho, jeito: JeitoDoBicho = {}) {
    this.area = area;
    this.jeito = {
      velocidade: jeito.velocidade ?? 0.62,
      descansoMin: jeito.descansoMin ?? 1.4,
      descansoMax: jeito.descansoMax ?? 4.4,
      chanceDeSentar: jeito.chanceDeSentar ?? 0.35,
      somCadaMin: jeito.somCadaMin ?? 9,
      somCadaMax: jeito.somCadaMax ?? 20,
      duracaoDoCarinho: jeito.duracaoDoCarinho ?? 3.4,
      semente: jeito.semente ?? 20260902,
      curva: jeito.curva ?? 0,
    };
    this.semente = this.jeito.semente >>> 0 || 1;
    this.ateSoar = this.jeito.somCadaMin * 0.7;
    this.group.position.set((area.minX + area.maxX) / 2, 0, (area.minZ + area.maxZ) / 2);
    this.alvo.copy(this.group.position);
  }

  /**
   * A CABEÇA do bicho, para quem precisa saber onde ela anda (o bafo no frio do
   * Natal, `eventos/natal/vidaNaNeve.ts`). Quase todo bicho guarda a dele num
   * campo `cabeca`; quem não guarda devolve `null` e fica de fora.
   */
  get cabecaDoBicho(): THREE.Object3D | null {
    const c = (this as unknown as { cabeca?: unknown }).cabeca;
    return c instanceof THREE.Object3D ? c : null;
  }

  /** Membro que segura os papéis na portaria; a cena assume só durante o gesto. */
  get membroDeEntrega(): THREE.Object3D | null { return null; }

  /**
   * Monta o corpo. A subclasse chama isto no fim do proprio construtor — nao
   * daqui: um metodo abstrato chamado pelo construtor da base roda ANTES de os
   * campos da subclasse existirem, e as listas de malha sairiam vazias.
   */
  protected prontoParaAparecer(etiqueta: string): void {
    this.group.userData.peca = etiqueta;
    // quem acha o corpo pela etiqueta (a camada de um evento) acha o bicho também
    this.group.userData.bicho = this;
    this.group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
  }

  /** A pose do quadro. Cada bicho desenha a sua. */
  protected abstract animar(dt: number, pose: PoseDoBicho): void;

  // --------------------------------------------------------------- cerebro

  /** Sorteio repetivel: mesma semente, mesmo passeio. */
  protected sorte(): number {
    let s = this.semente;
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    this.semente = s >>> 0;
    return (this.semente % 100000) / 100000;
  }

  private cabe(x: number, z: number): boolean {
    const a = this.area;
    if (x < a.minX || x > a.maxX || z < a.minZ || z > a.maxZ) return false;
    if (a.dentro && !a.dentro(x, z)) return false;
    for (const p of a.proibido ?? []) {
      if (Math.hypot(x - p.x, z - p.z) < p.r) return false;
    }
    return true;
  }

  /**
   * O CAMINHO ATE LA TAMBEM PRECISA CABER, e nao so o destino.
   *
   * O passeio anda em LINHA RETA do ponto atual ate o alvo. Testar so o alvo
   * deixa passar a reta que corta um obstaculo pelo meio: dois pontos livres
   * dos dois lados de uma mesa, e o bicho atravessa a mesa para ir de um ao
   * outro. Era assim que o Walter raspava as cadeiras do Mania — o
   * `scripts/garcom.mjs` pegava, e a culpa nunca foi da area dele.
   *
   * A conta e a distancia do centro do circulo ao SEGMENTO (e nao a reta
   * infinita, que acusaria obstaculo atras das costas dele).
   *
   * O circulo que ja contem o ponto de partida e IGNORADO: se ele acordou
   * dentro de um (a cena o pos la com `irPara`, ou o movel nasceu depois),
   * exigir caminho livre o trancaria ali para sempre. Melhor deixar sair.
   */
  private caminhoLivre(x: number, z: number): boolean {
    const x0 = this.x;
    const z0 = this.z;
    const dx = x - x0;
    const dz = z - z0;
    const comprimento = dx * dx + dz * dz;
    for (const p of this.area.proibido ?? []) {
      // ja estou dentro deste: ele nao pode me prender
      if (Math.hypot(x0 - p.x, z0 - p.z) < p.r) continue;
      const t = comprimento > 0
        ? Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.z - z0) * dz) / comprimento))
        : 0;
      if (Math.hypot(x0 + t * dx - p.x, z0 + t * dz - p.z) < p.r) return false;
    }
    return true;
  }

  /** Escolhe o proximo destino, ou desiste e fica parado mais um pouco. */
  private novoDestino(): void {
    // 24 tentativas, e nao 12: exigir tambem o caminho livre derruba metade dos
    // sorteios num salao cheio de mesa, e bicho que desiste demais vira estatua
    for (let tentativa = 0; tentativa < 24; tentativa++) {
      const x = this.area.minX + this.sorte() * (this.area.maxX - this.area.minX);
      const z = this.area.minZ + this.sorte() * (this.area.maxZ - this.area.minZ);
      // um destino colado onde ele ja esta nao vira caminhada nenhuma
      const dist = Math.hypot(x - this.x, z - this.z);
      if (this.cabe(x, z) && dist > 0.7 && this.caminhoLivre(x, z)) {
        this.alvo.set(x, 0, z);
        this.humor = 'andando';
        // O RELOGIO PRECISA SER RENOVADO AQUI. Sem isto `aguarda` continua
        // negativo, o quadro seguinte cai de novo no mesmo `if`, ve que ele
        // esta "andando" e o declara cansado na hora: o bicho da um passo de um
        // frame e passa o resto da vida parado. Foi bug real no Pelusa.
        //
        // E teto, nao duracao: quem encerra a caminhada de verdade e chegar.
        this.aguarda = dist / this.jeito.velocidade + 2;
        return;
      }
    }
    this.humor = 'parado';
    this.aguarda = 1.5;
  }

  /**
   * PARA ONDE ESTÁ por uns segundos (de pé, sem sentar), para um gesto não sair andando — o latido com a mesura
   * do Walter. De serviço não muda nada: quem manda é a cena.
   */
  protected pararUmPouco(segundos: number): void {
    if (this.servindo) return;
    this.humor = 'parado';
    this.aguarda = Math.max(this.aguarda, segundos);
  }

  /**
   * Carinho: ele para onde esta, senta e fica contente.
   *
   * A cena chama no `onInteract`. O contentamento decai sozinho, entao nao ha
   * nada para a cena desligar depois.
   */
  receberCarinho(): void {
    this.humor = 'sentado';
    this.aguarda = this.jeito.duracaoDoCarinho;
    this.carinho = 1;
    // e ele responde: o proximo som sai logo, e nao daqui a vinte segundos
    this.ateSoar = Math.min(this.ateSoar, 2.2);
  }

  // ------------------------------------------------- o bicho a servico da cena

  /**
   * VIRA PARA UM PONTO, devagar, ENQUANTO ESTIVER PARADO.
   *
   * A cena chama antes de falar com ele: bicho que atende de perfil parece que
   * nao viu o cliente chegar.
   *
   * ELE SO VALE PARADO, e isso e a correcao de um bug que o Renan viu na
   * Estella. O alvo era aplicado TODO QUADRO, por cima da rotacao que o
   * `passo()` acabara de escrever — e aí a ovelha atravessava a loja inteira
   * apontada para o cliente, andando de lado como caranguejo. Quem anda olha
   * para onde anda; o alvo e para quem esta de pe.
   */
  encarar(x: number, z: number): void {
    this.encarando = { x, z };
  }

  /** Larga o alvo: ele volta a olhar para onde anda. */
  pararDeEncarar(): void {
    this.encarando = null;
  }

  /** Vira um tanto na direcao do alvo, sem estalo. */
  private mirarNoAlvo(dt: number): void {
    if (!this.encarando) return;
    const alvo = Math.atan2(this.encarando.x - this.x, this.encarando.z - this.z);
    let d = alvo - this.group.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    this.group.rotation.y += d * Math.min(1, dt * 4);
  }

  /**
   * TIRA ELE DO PASSEIO e poe a cena no comando.
   *
   * Existe porque bicho que participa de cutscene nao pode continuar decidindo
   * para onde vai: o garcom do Mania de Churrasco precisa ir a cozinha e voltar
   * na hora certa, e o cerebro dele sortearia um destino no meio do caminho.
   *
   * A cena chama `entrarEmServico()`, encadeia quantos `irPara()` quiser, e
   * devolve ele com `voltarAPassear()`. Enquanto esta de servico ele NAO senta
   * nem sorteia destino — mas continua respirando, virando e fazendo barulho,
   * porque parar de viver no meio de uma cutscene e o que faz boneco parecer
   * boneco.
   */
  entrarEmServico(): void {
    this.servindo = true;
    this.missao = null;
    this.humor = 'parado';
    /*
     * E LARGA O ALVO DE ENCARAR. De servico quem manda e a cena, e ela escreve
     * o `rotation.y` na mao — um alvo velho, deixado pela ultima conversa,
     * continuaria girando o bicho por baixo. Foi assim que a Estella jogou uma
     * partida inteira de ping pong de perfil para a mesa: ela ainda estava
     * encarando a rua da porta da loja, a quarenta unidades dali.
     */
    this.encarando = null;
  }

  /**
   * SENTA ELE NUM PONTO e o deixa la ate mandarem levantar.
   *
   * E o que o turno do Mania precisa para os clientes: sentar numa cadeira,
   * olhando para a mesa, e ficar. Sem isto o unico jeito de um bicho sentar e
   * ele mesmo sortear `chanceDeSentar` — que e o contrario de uma ordem.
   *
   * `aguarda` vai para um numero absurdo de proposito: de servico o relogio nao
   * decide nada, mas se alguem devolver o bicho ao passeio sem chamar
   * `levantar()`, ele nao acorda no quadro seguinte achando que descansou.
   */
  sentarEm(x: number, z: number, olhandoPara: number, altura = 0): void {
    this.servindo = true;
    this.missao = null;
    this.group.position.set(x, altura, z);
    this.group.rotation.y = olhandoPara;
    this.humor = 'sentado';
    this.aguarda = 1e9;
  }

  /** Tira ele da cadeira, mas continua de servico: quem manda ainda e a cena. */
  levantar(): void {
    this.humor = 'parado';
    this.aguarda = 0;
  }

  voltarAPassear(): void {
    this.servindo = false;
    this.missao = null;
    this.humor = 'parado';
    this.aguarda = 0.4;
  }

  /**
   * Manda ele a um ponto; a promessa resolve quando ele chega.
   *
   * O caminho e RETO e ignora a area e os obstaculos de propósito: aqui quem
   * conhece o cenario e a cena, e ela desvia por partes (ate o vao de serviço,
   * depois para dentro da cozinha). Passeio e uma coisa, ordem e outra.
   */
  irPara(x: number, z: number, velocidade = this.jeito.velocidade): Promise<void> {
    this.servindo = true;
    return new Promise<void>((pronto) => {
      this.missao = { x, z, velocidade, pronto };
    });
  }

  /**
   * Anda em direcao a um ponto SEM promessa: e o que serve para seguir alguem.
   *
   * `irPara` nao serve: ele devolve uma promessa por chamada, e seguir um
   * jogador que anda quer dizer trocar o destino a cada poucos quadros — seriam
   * dezenas de promessas por segundo, todas menos a ultima sem nunca resolver.
   * Aqui chegar so limpa a missao, e quem segue manda de novo no quadro
   * seguinte.
   */
  seguir(x: number, z: number, velocidade = this.jeito.velocidade): void {
    this.servindo = true;
    this.missao = { x, z, velocidade, pronto: null };
  }

  update(dt: number): void {
    this.fase += dt;
    this.aguarda -= dt;
    this.ateSoar -= dt;
    if (this.carinho > 0) this.carinho = Math.max(0, this.carinho - dt * 0.42);

    // ---------------------------------------------------------- o barulho
    // Espontaneo e ESPACADO: bicho que faz barulho a cada dois segundos vira
    // alarme, nao companhia.
    if (this.ateSoar <= 0) {
      const j = this.jeito;
      this.ateSoar = j.somCadaMin + this.sorte() * (j.somCadaMax - j.somCadaMin);
      this.aoSoar?.();
      // e ele para para fazer barulho, como bicho de verdade
      if (this.humor === 'andando') {
        this.humor = 'parado';
        this.aguarda = 0.9;
      }
    }

    // ------------------------------------------------------- o que fazer
    // De servico ele nao sorteia nada: quem manda e a cena, via `irPara`.
    if (this.aguarda <= 0 && !this.servindo) {
      if (this.humor === 'andando') {
        const j = this.jeito;
        this.humor = this.sorte() < j.chanceDeSentar ? 'sentado' : 'parado';
        this.aguarda = j.descansoMin + this.sorte() * (j.descansoMax - j.descansoMin);
      } else {
        this.novoDestino();
      }
    }

    let andando = false;
    if (this.missao) {
      const dx = this.missao.x - this.x;
      const dz = this.missao.z - this.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.08) {
        const pronto = this.missao.pronto;
        this.missao = null;
        pronto?.();
      } else {
        andando = this.passo(dx, dz, dist, this.missao.velocidade, dt);
      }
    } else if (this.humor === 'andando') {
      const dx = this.alvo.x - this.x;
      const dz = this.alvo.z - this.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.08) {
        /**
         * A PAUSA DE CHEGADA USA O `descanso` DA FICHA, e nao um numero cravado.
         *
         * Ela era `1,2 + sorte * 2,5`, fixa para todo bicho — e essa e a pausa
         * que mais acontece, porque quase toda caminhada termina chegando. O
         * efeito: `descansoMin`/`descansoMax` quase nao valiam nada, e um bicho
         * configurado como eletrico (o Noel, com 0,2-0,7) descansava os mesmos
         * 1,2-3,7 s do gato. Media do Noel antes: 1,06 de caminhada em 17 s.
         */
        const j = this.jeito;
        this.humor = 'parado';
        this.aguarda = j.descansoMin + this.sorte() * (j.descansoMax - j.descansoMin);
      } else {
        andando = this.passo(dx, dz, dist, this.jeito.velocidade, dt);
      }
    }

    // QUEM ANDA OLHA PARA ONDE ANDA: o alvo de `encarar` so entra com o bicho
    // parado, depois de o `passo()` ter escrito a rotacao da caminhada
    if (!andando) this.mirarNoAlvo(dt);

    this.animar(dt, {
      andando,
      sentado: this.humor === 'sentado',
      carinho: this.carinho,
      fase: this.fase,
    });
  }

  /** Um passo na direcao dada, virando para onde anda sem estalo. */
  private passo(dx: number, dz: number, dist: number, velocidade: number, dt: number): boolean {
    if (this.jeito.curva > 0) return this.passoEmCurva(dx, dz, dist, velocidade, dt);
    const anda = Math.min(dist, velocidade * dt);
    this.group.position.x += (dx / dist) * anda;
    this.group.position.z += (dz / dist) * anda;
    const alvoAng = Math.atan2(dx, dz);
    let d = alvoAng - this.group.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    this.group.rotation.y += d * Math.min(1, dt * 7);
    return true;
  }

  /**
   * O passo de quem nada: vira no máximo `curva` por segundo e anda para a
   * FRENTE dele, e não reto para o alvo. Com a curva fechada (alvo de lado ou
   * atrás) o passo encolhe até um quinto — é isso que faz o pato descrever um
   * arco em vez de orbitar o alvo sem nunca chegar.
   */
  private passoEmCurva(dx: number, dz: number, dist: number, velocidade: number, dt: number): boolean {
    const alvoAng = Math.atan2(dx, dz);
    let d = alvoAng - this.group.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    // perto do alvo a curva aperta, senão o raio mínimo passa por cima dele
    const giro = this.jeito.curva * (dist < 0.6 ? 2.5 : 1) * dt;
    this.group.rotation.y += Math.max(-giro, Math.min(giro, d));
    const alinhado = Math.max(0.2, Math.cos(d));
    const anda = Math.min(dist, velocidade * alinhado * dt);
    this.group.position.x += Math.sin(this.group.rotation.y) * anda;
    this.group.position.z += Math.cos(this.group.rotation.y) * anda;
    return true;
  }
}
