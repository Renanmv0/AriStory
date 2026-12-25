import type { EventoDeApontar } from './Apontador';

/**
 * Entrada unificada: teclado, mouse e um joystick virtual para celular.
 * Ninguem mais no jogo le eventos de DOM. (A excecao e a camera livre do
 * laboratorio: o `OrbitControls` ouve o canvas sozinho enquanto esta no ar.)
 */
export class Input {
  private readonly down = new Set<string>();
  private readonly pressed = new Set<string>();
  /** setas soltas há pouco que ainda valem (ver `soltarSetaComFolga`): até quando, em ms */
  private readonly folga = new Map<string, number>();
  private stickX = 0;
  private stickY = 0;
  private stickId: number | null = null;
  private stickOrigin = { x: 0, y: 0 };
  /** ponteiro em coordenada de tela normalizada: -1..1, y para cima */
  private ponteiro = { x: 0, y: 0 };

  /** true enquanto o dialogo/menu esta aberto: movimento e ignorado */
  blocked = false;

  /**
   * O APONTADOR (`core/Apontador.ts`): cada evento de ponteiro passa por ele
   * primeiro. Quando ele responde `true` no aperto, o ponteiro era de uma
   * peca clicavel — e o dedo NAO vira joystick.
   */
  aoApontar: ((e: EventoDeApontar) => boolean) | null = null;
  /** o dedo que apertou um clicavel (e nao o joystick) */
  private apontadorId: number | null = null;
  /**
   * O MESMO dedo do joystick, visto pelos eventos de TOQUE (`touchmove`), e
   * nao pelos de ponteiro. Ver `onTouchStart`: e a rede de seguranca do iPhone.
   */
  private toqueDoManche: number | null = null;

  /**
   * OS GESTOS (a Cachoeira Acima): um toque curto é "para cima", arrastar é a direção, e as setas e o WASD são a mesma
   * coisa no teclado. Só existem enquanto a cena pede (`ligarGestos`): aí o dedo não vira joystick. Arrastar vale na
   * hora em que passa de `ARRASTO` pixels, sem esperar o dedo subir, e o mesmo dedo pode arrastar de novo sem soltar.
   */
  private gestos: DirecaoDoGesto[] | null = null;
  private gestoId: number | null = null;
  private gestoDe = { x: 0, y: 0 };
  private gestoValeu = false;
  /** o mesmo dedo visto pelos eventos de toque: se o Safari cancelar o ponteiro, é por aqui que ele continua */
  private toqueDoGesto: number | null = null;
  private gestoCancelado = false;
  /** a tecla de direção que está sendo segurada, e desde quando (segurar repete) */
  private segurada: { code: string; desde: number } | null = null;

  ligarGestos(sim: boolean): void {
    if (!sim && !this.gestos) return; // (toda troca de cena passa por aqui: sem gesto ligado, o joystick fica como está)
    this.gestos = sim ? [] : null;
    this.gestoId = null;
    this.toqueDoGesto = null;
    this.gestoCancelado = false;
    this.segurada = null;
    this.stickId = null;
    this.toqueDoManche = null;
    this.stickX = 0;
    this.stickY = 0;
  }

  /** o próximo gesto da fila; sem fila, a tecla segurada vale de novo */
  gesto(): DirecaoDoGesto | null {
    if (!this.gestos) return null;
    const q = this.gestos.shift();
    if (q) return q;
    if (this.segurada && this.down.has(this.segurada.code) && performance.now() - this.segurada.desde > 230) return DIRECAO_DA_TECLA[this.segurada.code] ?? null;
    return null;
  }

  /** o dedo andou até aqui: passou da conta, é arrasto (e vale na hora) */
  private gestoEm(x: number, y: number, conta = this.gestoValeu ? ARRASTO * 2.6 : ARRASTO): boolean {
    const dx = x - this.gestoDe.x;
    const dy = y - this.gestoDe.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < conta) return false;
    this.porGesto(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'direita' : 'esquerda') : dy > 0 ? 'baixo' : 'cima');
    this.gestoValeu = true;
    this.gestoDe = { x, y };
    return true;
  }
  /**
   * O dedo saiu da tela. Num arrasto rápido o celular junta os movimentos e só conta onde o dedo chegou AQUI: sem olhar
   * esta última posição, o arrasto virava toque, e quem queria ir de lado pulava para cima (foi o que o Renan pegou).
   */
  private gestoAcaba(x: number, y: number): void {
    if (!this.gestoValeu && !this.gestoEm(x, y, ARRASTO_CURTO)) this.porGesto('cima');
  }

  private porGesto(d: DirecaoDoGesto): void {
    // dois na fila bastam: mais que isso é o dedo correndo na frente do olho
    if (this.gestos && this.gestos.length < 2) this.gestos.push(d);
  }

  constructor(private readonly surface: HTMLElement) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    surface.addEventListener('pointerdown', this.onPointerDown);
    surface.addEventListener('pointermove', this.onPointerMove);
    surface.addEventListener('pointerup', this.onPointerUp);
    surface.addEventListener('pointercancel', this.onPointerUp);
    surface.addEventListener('pointerleave', this.onPointerLeave);
    // `passive: false` e o que deixa o `preventDefault` valer (ver `onTouchStart`)
    surface.addEventListener('touchstart', this.onTouchStart, { passive: false });
    surface.addEventListener('touchmove', this.onTouchMove, { passive: false });
    surface.addEventListener('touchend', this.onTouchEnd);
    surface.addEventListener('touchcancel', this.onTouchEnd);
    surface.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /**
   * O JOYSTICK QUE SÓ VIRAVA O CORPO, no iPhone.
   *
   * Andando, a pessoa parava com o dedo encostado e, ao voltar a arrastar, o
   * corpo virava para o lado certo mas não saía do lugar — e só voltava a
   * andar depois de tirar o dedo e encostar de novo. No computador nunca
   * acontecia.
   *
   * Era o Safari: dedo parado por um instante é o começo de um TOQUE LONGO
   * (arrastar a imagem, a lupa de texto, o menu), e quando o dedo volta a
   * andar ele decide que aquilo é gesto dele e manda `pointercancel`. O
   * `touch-action: none` do canvas não cobre o toque longo. O jogo zerava o
   * manche no cancelamento e, dali em diante, o navegador não manda mais
   * nenhum `pointermove` daquele dedo: sobrava o primeiro quadro de direção,
   * que vira o corpo, e mais nada.
   *
   * Duas medidas, e uma segura a outra:
   *  - `preventDefault` no `touchstart`/`touchmove` do canvas: é o jeito de
   *    dizer ao Safari que o toque é do jogo, e o toque longo nem começa;
   *  - o manche também é lido pelos eventos de TOQUE. Se mesmo assim chegar
   *    um `pointercancel`, o `touchmove` continua chegando, e o manche segue.
   *
   * Os eventos de ponteiro vêm antes dos de toque, então quando o `touchstart`
   * chega o `pointerdown` já decidiu se o dedo é manche ou clique numa peça —
   * aqui só se acha QUAL toque é o do manche, pela posição de origem.
   */
  private onTouchStart = (e: TouchEvent): void => {
    e.preventDefault();
    if (this.gestos) {
      const t = e.changedTouches[0];
      if (t && this.gestoId !== null) this.toqueDoGesto = t.identifier;
      return;
    }
    if (this.stickId === null || this.toqueDoManche !== null) return;
    let melhor: Touch | null = null;
    let perto = Infinity;
    for (const t of Array.from(e.changedTouches)) {
      const d = Math.hypot(t.clientX - this.stickOrigin.x, t.clientY - this.stickOrigin.y);
      if (d < perto) {
        perto = d;
        melhor = t;
      }
    }
    if (melhor && perto < 24) this.toqueDoManche = melhor.identifier;
  };

  private onTouchMove = (e: TouchEvent): void => {
    e.preventDefault();
    if (this.gestos && this.gestoCancelado) for (const t of Array.from(e.changedTouches)) if (t.identifier === this.toqueDoGesto) this.gestoEm(t.clientX, t.clientY);
    if (this.toqueDoManche === null) return;
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier === this.toqueDoManche) this.mancheEm(t.clientX, t.clientY);
    }
  };

  private onTouchEnd = (e: TouchEvent): void => {
    if (this.gestos && this.gestoCancelado) {
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier !== this.toqueDoGesto) continue;
        // (cancelado e parado foi um toque longo: não é pulo)
        if (e.type === 'touchend' && !this.gestoValeu) this.gestoEm(t.clientX, t.clientY, ARRASTO_CURTO);
        this.toqueDoGesto = null;
        this.gestoCancelado = false;
      }
    }
    if (this.toqueDoManche === null) return;
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier !== this.toqueDoManche) continue;
      this.toqueDoManche = null;
      this.stickId = null;
      this.stickX = 0;
      this.stickY = 0;
    }
  };

  /** o manche a partir de onde o dedo está agora (a origem é onde ele encostou) */
  private mancheEm(x: number, y: number): void {
    const max = 60;
    const dx = Math.max(-max, Math.min(max, x - this.stickOrigin.x));
    const dy = Math.max(-max, Math.min(max, y - this.stickOrigin.y));
    this.stickX = dx / max;
    this.stickY = dy / max;
  }

  /** o ponteiro em -1..1 e em pixels, do jeito que o apontador quer */
  private apontar(tipo: EventoDeApontar['tipo'], e: PointerEvent): boolean {
    const r = this.surface.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = 1 - ((e.clientY - r.top) / r.height) * 2;
    return this.aoApontar?.({ tipo, x, y, px: e.clientX, py: e.clientY, toque: e.pointerType !== 'mouse' }) ?? false;
  }

  private onPointerLeave = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse') this.apontar('sai', e);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    /*
     * TECLA DIGITADA NUM CAMPO DE TEXTO É DO CAMPO (a apostila do Gatito tem
     * exercício de escrever). Sem isto o `preventDefault` de baixo engolia o
     * "e", o "t", o "j" e o espaço — e o "j" ainda abria o diário no meio da
     * palavra. Só o Escape passa: ele fecha o painel até com o cursor no campo.
     */
    const alvo = e.target as HTMLElement | null;
    const campo = alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable);
    if (campo && e.code !== 'Escape') return;
    const code = e.code;
    if (MOVEMENT_KEYS.has(code) || ACTION_KEYS.has(code)) e.preventDefault();
    if (!this.down.has(code)) {
      this.pressed.add(code);
      const d = DIRECAO_DA_TECLA[code];
      if (this.gestos && d) {
        this.porGesto(d);
        this.segurada = { code, desde: performance.now() };
      }
    }
    this.down.add(code);
    // seta nova no mesmo eixo de uma que está na folga: a da folga perde
    const eixo = EIXO_DA_TECLA[code];
    if (eixo) for (const c of [...this.folga.keys()]) if (EIXO_DA_TECLA[c] === eixo) this.folga.delete(c);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.down.delete(e.code);
    this.soltarSetaComFolga(e.code);
  };

  /**
   * A FOLGA DA DIAGONAL, no teclado.
   *
   * Para ficar parado olhando na diagonal (cima e esquerda, por exemplo) era
   * preciso soltar as duas setas NO MESMO quadro: soltando uma um tiquinho
   * antes, o último quadro andava reto, e o corpo parava olhando reto. Agora a
   * seta que sobe com a do outro eixo ainda apertada continua valendo por
   * `FOLGA_DA_DIAGONAL` segundos. Se a outra sobe dentro dessa janela, as duas
   * param juntas e o corpo fica na diagonal; se não sobe, a soltada some e ele
   * segue reto (um décimo de segundo a mais de diagonal, que não se nota).
   * Só o teclado, e só para ANDAR (`move`): o joystick do celular já dá
   * qualquer ângulo, e o volante do carro e o olhar da cabine (`moveCru`)
   * soltam na hora.
   */
  private soltarSetaComFolga(code: string): void {
    const eixo = EIXO_DA_TECLA[code];
    if (!eixo) return;
    const agora = performance.now();
    const outroEixoApertado = [...this.down].some(c => EIXO_DA_TECLA[c] && EIXO_DA_TECLA[c] !== eixo);
    if (outroEixoApertado) {
      this.folga.set(code, agora + FOLGA_DA_DIAGONAL * 1000);
      return;
    }
    // a última seta de verdade subiu: a diagonal que estava na folga para junto
    this.folga.clear();
  }

  /** a tecla vale: apertada de verdade, ou ainda na folga da diagonal */
  private seta(code: string, agora: number): boolean {
    if (this.down.has(code)) return true;
    const ate = this.folga.get(code);
    if (ate === undefined) return false;
    if (ate > agora) return true;
    this.folga.delete(code);
    return false;
  }

  private onBlur = (): void => {
    this.down.clear();
    this.folga.clear();
    this.stickId = null;
    this.toqueDoManche = null;
    this.stickX = 0;
    this.stickY = 0;
  };

  private onPointerDown = (e: PointerEvent): void => {
    // um clicavel debaixo do ponteiro fica com ele: o dedo nao vira joystick
    if (this.apontar('desce', e)) {
      this.apontadorId = e.pointerId;
      this.surface.setPointerCapture(e.pointerId);
      return;
    }
    if (this.gestos) {
      // (dois polegares: o segundo encosta antes de o primeiro sair, e o toque do primeiro vale)
      if (this.gestoId !== null && !this.gestoValeu) this.porGesto('cima');
      this.gestoCancelado = false;
      this.gestoId = e.pointerId;
      this.gestoDe = { x: e.clientX, y: e.clientY };
      this.gestoValeu = false;
      this.surface.setPointerCapture(e.pointerId);
      return;
    }
    if (e.pointerType === 'mouse') return;
    this.stickId = e.pointerId;
    this.stickOrigin = { x: e.clientX, y: e.clientY };
    this.toqueDoManche = null;
    this.surface.setPointerCapture(e.pointerId);
  };

  private onPointerMove = (e: PointerEvent): void => {
    // a posição do ponteiro é anotada sempre, mouse ou dedo: quem usa é o
    // minigame de ping pong, que move a raquete com ela
    const r = this.surface.getBoundingClientRect();
    this.ponteiro.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    this.ponteiro.y = 1 - ((e.clientY - r.top) / r.height) * 2;
    if (e.pointerType === 'mouse' || e.pointerId === this.apontadorId) this.apontar('move', e);

    if (this.gestos && e.pointerId === this.gestoId) {
      this.gestoEm(e.clientX, e.clientY);
      return;
    }
    if (e.pointerId !== this.stickId) return;
    this.mancheEm(e.clientX, e.clientY);
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse' || e.pointerId === this.apontadorId) {
      this.apontar('sobe', e);
      if (e.pointerId === this.apontadorId) this.apontadorId = null;
    }
    if (e.pointerId === this.gestoId) {
      if (e.type === 'pointercancel') this.gestoCancelado = this.toqueDoGesto !== null;
      else this.gestoAcaba(e.clientX, e.clientY);
      this.gestoId = null;
      return;
    }
    if (e.pointerId !== this.stickId) return;
    // cancelado pelo navegador com o dedo ainda na tela: quem segue o manche
    // agora são os eventos de toque (ver `onTouchStart`), e ele não zera
    if (e.type === 'pointercancel' && this.toqueDoManche !== null) return;
    this.stickId = null;
    this.toqueDoManche = null;
    this.stickX = 0;
    this.stickY = 0;
  };

  /**
   * Onde o ponteiro está, em coordenada de tela: -1..1 nos dois eixos, com
   * `y` para cima. Serve para mira contínua — no ping pong é a raquete.
   */
  pointer(): { x: number; y: number } {
    return { x: this.ponteiro.x, y: this.ponteiro.y };
  }

  /** Vetor de movimento na tela: x = direita, y = para cima da tela. */
  move(): { x: number; y: number } {
    if (this.blocked) return { x: 0, y: 0 };
    // só o ANDAR tem a folga da diagonal: o volante do carro e o olhar da
    // cabine leem o `moveCru`, e lá soltar a seta tem que soltar na hora
    return this.vetor(true);
  }

  /**
   * O mesmo manche, lido CRU: chega mesmo com o movimento travado.
   *
   * O `move()` cala durante dialogo e cutscene — e o que impede de sair
   * andando no meio de uma fala. Mas na cabine da roda gigante a cutscene TIRA
   * o andar e devolve o OLHAR, no mesmo manche: setas, WASD ou o dedo no
   * joystick. Quem chama aqui esta assumindo que sabe o que fazer com isso.
   */
  moveCru(): { x: number; y: number } {
    return this.vetor(false);
  }

  private vetor(comFolga: boolean): { x: number; y: number } {
    let x = this.stickX;
    let y = -this.stickY;
    const agora = performance.now();
    const vale = (code: string): boolean => (comFolga ? this.seta(code, agora) : this.down.has(code));
    if (vale('KeyA') || vale('ArrowLeft')) x -= 1;
    if (vale('KeyD') || vale('ArrowRight')) x += 1;
    if (vale('KeyW') || vale('ArrowUp')) y += 1;
    if (vale('KeyS') || vale('ArrowDown')) y -= 1;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  isDown(code: string): boolean {
    return this.down.has(code);
  }

  /** true apenas no frame em que a tecla desceu */
  justPressed(code: string): boolean {
    return this.pressed.has(code);
  }

  /** botao virtual do HUD tocado neste frame */
  tapAction(): void {
    this.pressed.add('KeyE');
  }

  /** botao virtual de trocar de personagem */
  tapSwap(): void {
    this.pressed.add('KeyT');
  }

  /**
   * Botao virtual de girar a camera. -1 gira para um lado, 1 para o outro.
   *
   * Injeta a MESMA tecla do teclado em vez de chamar a camera direto: assim as
   * travas que ja existem (dialogo aberto, menu, troca de cena) valem para o
   * dedo sem precisar de uma segunda copia da regra.
   */
  tapGirar(dir: -1 | 1): void {
    this.pressed.add(dir < 0 ? 'KeyQ' : 'KeyR');
  }

  /** Segura/solta uma tecla virtual — usado pelo botao de acao no celular. */
  setVirtualDown(code: string, down: boolean): void {
    if (down) {
      if (!this.down.has(code)) this.pressed.add(code);
      this.down.add(code);
    } else {
      this.down.delete(code);
    }
  }

  endFrame(): void {
    this.pressed.clear();
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }
}

/** uma direção da tela: o toque é para cima, o arrasto e a seta dizem qual */
export type DirecaoDoGesto = 'cima' | 'baixo' | 'esquerda' | 'direita';
/** quantos pixels o dedo anda para o toque virar arrasto */
const ARRASTO = 18;
/** e quantos bastam quando o dedo já saiu da tela (um toque de verdade treme menos que isto) */
const ARRASTO_CURTO = 12;
const DIRECAO_DA_TECLA: Record<string, DirecaoDoGesto | undefined> = {
  ArrowUp: 'cima', KeyW: 'cima', Space: 'cima', ArrowDown: 'baixo', KeyS: 'baixo',
  ArrowLeft: 'esquerda', KeyA: 'esquerda', ArrowRight: 'direita', KeyD: 'direita',
};

/** quanto a seta solta ainda vale, com a do outro eixo apertada (s) */
const FOLGA_DA_DIAGONAL = 0.15;
/** o eixo de cada tecla de andar: as de um eixo cruzam com as do outro na diagonal */
const EIXO_DA_TECLA: Record<string, 'x' | 'y' | undefined> = {
  KeyA: 'x', KeyD: 'x', ArrowLeft: 'x', ArrowRight: 'x',
  KeyW: 'y', KeyS: 'y', ArrowUp: 'y', ArrowDown: 'y',
};

const MOVEMENT_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const ACTION_KEYS = new Set(['Space', 'KeyE', 'KeyQ', 'KeyR', 'KeyJ', 'KeyT', 'KeyF', 'KeyH', 'KeyI', 'Tab']);
