/**
 * O CURLING NO RIO CONGELADO — as regras, sem gráfico (`docs/NATAL.md` §5.12).
 *
 * A pista é um retângulo de gelo: a dupla lança da LARGADA (o bloquinho, `s = 0`) e a pedra desliza até a CASA (os
 * anéis pintados, o botão em `s = PISTA.botao`). Tudo aqui é no quadro da PISTA, e não do mundo: `x` é o lado (positivo
 * à direita de quem lança, olhando a casa) e `s` é o comprimento (da largada para a casa). A cena converte.
 *
 * Três decisões que a cena e o teste dependem delas:
 *
 * 1. **O passo é FIXO** (`SUBPASSO`): o jogo dá quadros de 1/20 a 1/60 s, e a mesma pedra lançada do mesmo jeito tem
 *    que parar no mesmo lugar nos dois. O `Gelo` guarda o tempo que sobrou e anda em passinhos iguais.
 * 2. **O efeito (o "curl") é o da pedra de verdade:** ela anda reta enquanto está rápida e CURVA no fim, quando perde
 *    velocidade (`aceleração de lado ∝ 1 / (v + CURL_V)`). Girando para a direita, curva para a direita.
 * 3. **Varrer é uma entrada de 0 a 1 por pedra** (a cena traduz os toques; o cérebro do Rocco decide a dele). Varrida,
 *    a pedra freia menos (vai mais longe) e curva menos (vai mais reta) — é isso que o curling chama de varrer.
 *
 * As batidas são de discos iguais (a mesma massa), quase elásticas; a pedra batida perde o efeito.
 */

export type TimeDoCurling = 'nos' | 'eles';

export const PISTA = {
  /** de borda a borda (a pedra que encosta na borda sai) */
  largura: 4.4,
  raioDaPedra: 0.15,
  /** da largada ao botão (o centro da casa) */
  botao: 17,
  /** os anéis da casa, de fora para dentro (o último é o botão) */
  aneis: [1.5, 1.0, 0.5, 0.15] as const,
  /** onde a pedra sai da mão (depois do deslize do lançamento) */
  solta: 1.4,
  /** a linha que a pedra lançada tem que passar inteira (senão sai) */
  hog: 17 - 5.2,
  /** a pedra que passa inteira desta linha sai (é a linha do fundo da casa) */
  fundo: 17 + 1.5,
  /** a tabela do fim da pista: ninguém passa dela */
  tabela: 17 + 3.2,
} as const;

/** o raio da casa (o anel de fora) */
export const RAIO_DA_CASA = PISTA.aneis[0];

export const FISICA = {
  /** o passinho fixo (s) */
  SUBPASSO: 1 / 240,
  /** a freada do gelo, sem varrer (m/s²) */
  FREIO: 1.0,
  /** varrendo inteiro, a freada cai esta fração */
  FREIO_VARRIDO: 0.3,
  /** o efeito: a aceleração de lado é `CURL / (v + CURL_V)` */
  CURL: 0.42,
  CURL_V: 0.55,
  /** varrendo inteiro, o efeito cai esta fração */
  CURL_VARRIDO: 0.5,
  /** a batida: 1 é elástica perfeita */
  RESTITUICAO: 0.9,
  /** abaixo disto a pedra parou (m/s) */
  PAROU: 0.02,
  /** a força do lançamento (0 a 1) vira a velocidade de saída entre estas duas (m/s) */
  V_MIN: 4.2,
  V_MAX: 8.0,
  /** o giro visual da pedra (voltas por segundo no começo) */
  GIRO_VISUAL: 0.45,
} as const;

/** a força (0 a 1) que leva a pedra reta, sem varrer, até o botão: a marca na barra */
export const FORCA_DA_CASA = (Math.sqrt(2 * FISICA.FREIO * (PISTA.botao - PISTA.solta)) - FISICA.V_MIN) / (FISICA.V_MAX - FISICA.V_MIN);

/*
 * A BARRA DE FORÇA DE QUEM JOGA (pedido do Renan, 2026-12-16: "um pequeno erro já faz a pedra ir muito longe ou muito
 * perto"). A barra que se vê NÃO é a força: com as duas iguais e a barra num cosseno de 2,1 s, o trecho que leva a
 * pedra até a casa era um quinto da barra e passava no ponto mais rápido dela — um décimo de segundo de atraso no E
 * mudava a parada em uns 3 m, e a casa inteira tem 3 m de diâmetro.
 *
 * Agora a barra anda RETO (o mesmo passo no meio e nas pontas: a parada do cosseno nas pontas não servia para nada),
 * um tico mais devagar, e a conta da barra para a força é em três trechos: o do meio (da frente da casa até passar do
 * fundo dela) ocupa METADE da barra; embaixo ficam as guardas, em cima as batidas fortes. A física da pedra e o
 * cérebro do Rocco não mudam: só o que a mão de quem joga consegue acertar. O mesmo décimo de segundo agora mexe
 * ~0,7 m na parada.
 */
/** [barra, força]: as quinas dos três trechos (de 0 a 1 nas duas) */
const TRECHOS_DA_BARRA: ReadonlyArray<readonly [number, number]> = [[0, 0], [0.2, 0.25], [0.7, 0.48], [1, 1]];

/** a força (0 a 1) que a barra (0 a 1) solta */
export function forcaDaBarra(barra: number): number {
  const b = Math.min(1, Math.max(0, barra));
  for (let i = 1; i < TRECHOS_DA_BARRA.length; i++) {
    const [b0, f0] = TRECHOS_DA_BARRA[i - 1];
    const [b1, f1] = TRECHOS_DA_BARRA[i];
    if (b <= b1) return f0 + ((b - b0) / (b1 - b0)) * (f1 - f0);
  }
  return 1;
}

/** onde na barra fica uma força (a volta da conta de cima) */
export function barraDaForca(forca: number): number {
  const f = Math.min(1, Math.max(0, forca));
  for (let i = 1; i < TRECHOS_DA_BARRA.length; i++) {
    const [b0, f0] = TRECHOS_DA_BARRA[i - 1];
    const [b1, f1] = TRECHOS_DA_BARRA[i];
    if (f <= f1) return b0 + ((f - f0) / (f1 - f0)) * (b1 - b0);
  }
  return 1;
}

/** a marquinha na barra: onde ela solta a força da casa */
export const BARRA_DA_CASA = barraDaForca(FORCA_DA_CASA);

/** a ida e a volta inteiras da barra (s) */
export const VOLTA_DA_BARRA = 2.8;

/** onde a barra está `t` segundos depois de começar do zero: sobe reto até 1 e desce reto até 0 */
export function posicaoDaBarra(t: number): number {
  const k = (((t / VOLTA_DA_BARRA) % 1) + 1) % 1;
  return k < 0.5 ? k * 2 : 2 - k * 2;
}

export interface Pedra {
  readonly id: number;
  readonly time: TimeDoCurling;
  /** o número da pedra no time (0 a 3) */
  readonly n: number;
  x: number;
  s: number;
  vx: number;
  vs: number;
  /** o efeito: +1 curva para a direita, −1 para a esquerda, 0 sem efeito (a batida tira) */
  giro: number;
  /** o ângulo visual da pedra girando (rad) e a velocidade dele */
  angulo: number;
  rotacao: number;
  /** de 0 a 1, posto pela cena (os toques) ou pelo cérebro */
  varrer: number;
  /** fora do jogo (encostou na borda, passou do fundo, não passou o hog) */
  fora: boolean;
  /** a que foi lançada agora (só ela é cobrada no hog) */
  lancada: boolean;
}

export interface Lance {
  /** o ângulo da saída em relação ao meio da pista (rad, positivo para a direita) */
  mira: number;
  /** de 0 a 1 */
  forca: number;
  /** +1 ou −1 (curva para o lado que gira), ou 0: reta, sem efeito (pedido do Renan) */
  giro: 1 | 0 | -1;
}

export type EventoDoGelo =
  | { tipo: 'batida'; a: number; b: number; forca: number; x: number; s: number }
  | { tipo: 'fora'; pedra: number; por: 'borda' | 'fundo' | 'hog' }
  | { tipo: 'parou'; pedra: number };

export const velocidadeDaForca = (forca: number): number => FISICA.V_MIN + Math.min(1, Math.max(0, forca)) * (FISICA.V_MAX - FISICA.V_MIN);

/** a distância da pedra ao botão */
export const aoBotao = (p: { x: number; s: number }): number => Math.hypot(p.x, p.s - PISTA.botao);
/** a pedra está na casa (encostando no anel de fora vale) */
export const naCasa = (p: Pedra): boolean => !p.fora && aoBotao(p) - PISTA.raioDaPedra <= RAIO_DA_CASA;

/**
 * O GELO: as pedras da pista e a física delas. `passo(dt)` anda o tempo em passinhos fixos e devolve o que aconteceu
 * (batidas, pedras saindo, a pedra que parou).
 */
export class Gelo {
  readonly pedras: Pedra[] = [];
  private sobra = 0;
  private proximoId = 0;

  /** uma cópia (o cérebro simula lances nela sem mexer na de verdade) */
  copia(): Gelo {
    const g = new Gelo();
    for (const p of this.pedras) g.pedras.push({ ...p });
    g.proximoId = this.proximoId;
    return g;
  }

  /** as pedras que ainda estão no jogo */
  emJogo(): Pedra[] {
    return this.pedras.filter((p) => !p.fora);
  }

  /** alguma pedra ainda andando? */
  andando(): boolean {
    return this.pedras.some((p) => !p.fora && (p.vx !== 0 || p.vs !== 0));
  }

  /** lança uma pedra nova da largada */
  lancar(time: TimeDoCurling, n: number, lance: Lance): Pedra {
    for (const p of this.pedras) p.lancada = false;
    const v = velocidadeDaForca(lance.forca);
    const pedra: Pedra = {
      id: this.proximoId++, time, n,
      x: 0, s: PISTA.solta,
      vx: Math.sin(lance.mira) * v, vs: Math.cos(lance.mira) * v,
      giro: lance.giro, angulo: 0, rotacao: lance.giro * FISICA.GIRO_VISUAL * Math.PI * 2,
      varrer: 0, fora: false, lancada: true,
    };
    this.pedras.push(pedra);
    return pedra;
  }

  /** põe uma pedra parada (o teste e a pose de quem espera) */
  por(time: TimeDoCurling, n: number, x: number, s: number): Pedra {
    const pedra: Pedra = {
      id: this.proximoId++, time, n, x, s, vx: 0, vs: 0, giro: 0, angulo: 0, rotacao: 0, varrer: 0, fora: false, lancada: false,
    };
    this.pedras.push(pedra);
    return pedra;
  }

  /** anda `dt` segundos (em passinhos fixos); devolve o que aconteceu */
  passo(dt: number): EventoDoGelo[] {
    const eventos: EventoDoGelo[] = [];
    this.sobra += dt;
    const h = FISICA.SUBPASSO;
    while (this.sobra >= h) {
      this.sobra -= h;
      this.subpasso(h, eventos);
    }
    return eventos;
  }

  /**
   * Anda até tudo parar (o cérebro e o teste); `cada` é chamado a cada passinho. `h` é o passinho: o do jogo, ou um
   * maior para o cérebro procurar depressa (ele confere o lance escolhido de novo com o do jogo).
   */
  ateParar(limite = 30, cada?: (g: Gelo, t: number) => void, h: number = FISICA.SUBPASSO): EventoDoGelo[] {
    const eventos: EventoDoGelo[] = [];
    let t = 0;
    while (this.andando() && t < limite) {
      cada?.(this, t);
      this.subpasso(h, eventos);
      t += h;
    }
    return eventos;
  }

  private subpasso(h: number, eventos: EventoDoGelo[]): void {
    const r = PISTA.raioDaPedra;
    for (const p of this.pedras) {
      if (p.fora) continue;
      p.angulo += p.rotacao * h;
      const v = Math.hypot(p.vx, p.vs);
      if (v === 0) continue;
      const dx = p.vx / v, ds = p.vs / v;
      const freio = FISICA.FREIO * (1 - FISICA.FREIO_VARRIDO * p.varrer);
      const nova = Math.max(0, v - freio * h);
      // o efeito: empurra para o lado (perpendicular ao caminho), mais forte quanto mais devagar
      const lado = p.giro === 0 ? 0 : (p.giro * FISICA.CURL * (1 - FISICA.CURL_VARRIDO * p.varrer)) / (v + FISICA.CURL_V);
      // a perpendicular à direita do caminho: (ds, −dx)
      let vx = dx * nova + ds * lado * h;
      let vs = ds * nova - dx * lado * h;
      const vn = Math.hypot(vx, vs);
      if (vn < FISICA.PAROU || nova === 0) {
        vx = 0; vs = 0;
        eventos.push({ tipo: 'parou', pedra: p.id });
      } else if (vn > nova && nova > 0) {
        // o efeito muda a direção, não a velocidade
        vx *= nova / vn; vs *= nova / vn;
      }
      p.vx = vx; p.vs = vs;
      p.x += vx * h;
      p.s += vs * h;
      // o giro visual vai morrendo com a velocidade
      p.rotacao *= 1 - 0.08 * h;
      // a borda e o fundo
      if (Math.abs(p.x) + r > PISTA.largura / 2) {
        p.fora = true; p.vx = 0; p.vs = 0;
        eventos.push({ tipo: 'fora', pedra: p.id, por: 'borda' });
      } else if (p.s - r > PISTA.fundo) {
        p.fora = true; p.vx = 0; p.vs = 0;
        eventos.push({ tipo: 'fora', pedra: p.id, por: 'fundo' });
      } else if (p.s + r > PISTA.tabela) {
        p.s = PISTA.tabela - r; p.vx = 0; p.vs = 0;
      }
    }
    // as batidas: discos iguais, quase elásticos
    const ativas = this.pedras.filter((p) => !p.fora);
    for (let i = 0; i < ativas.length; i++) {
      for (let j = i + 1; j < ativas.length; j++) {
        const a = ativas[i], b = ativas[j];
        const ex = b.x - a.x, es = b.s - a.s;
        const d = Math.hypot(ex, es);
        if (d >= 2 * r || d === 0) continue;
        const nx = ex / d, ns = es / d;
        // separa (metade para cada)
        const entra = (2 * r - d) / 2;
        a.x -= nx * entra; a.s -= ns * entra;
        b.x += nx * entra; b.s += ns * entra;
        const rel = (b.vx - a.vx) * nx + (b.vs - a.vs) * ns;
        if (rel >= 0) continue;
        const jj = (-(1 + FISICA.RESTITUICAO) * rel) / 2;
        a.vx -= jj * nx; a.vs -= jj * ns;
        b.vx += jj * nx; b.vs += jj * ns;
        // a batida tira o efeito das duas, e a batida faz a de antes girar um tico
        a.giro = 0; b.giro = 0;
        b.rotacao += (a.rotacao - b.rotacao) * 0.3;
        eventos.push({ tipo: 'batida', a: a.id, b: b.id, forca: -rel, x: (a.x + b.x) / 2, s: (a.s + b.s) / 2 });
      }
    }
  }

  /** depois que tudo parou: a pedra lançada que não passou o hog sai (só ela) */
  cobrarHog(): EventoDoGelo[] {
    const eventos: EventoDoGelo[] = [];
    for (const p of this.pedras) {
      if (p.fora || !p.lancada) continue;
      if (p.s + PISTA.raioDaPedra < PISTA.hog) {
        p.fora = true;
        eventos.push({ tipo: 'fora', pedra: p.id, por: 'hog' });
      }
    }
    return eventos;
  }
}

export interface Placar {
  /** quem marcou (null: ninguém na casa) */
  time: TimeDoCurling | null;
  pontos: number;
}

/**
 * A CONTA DO END: o time da pedra mais perto do botão marca um ponto por pedra dele que estiver mais perto que a
 * melhor do outro time — só as da casa contam.
 */
export function pontuar(pedras: readonly Pedra[]): Placar {
  const naCasaOrdem = pedras.filter(naCasa).sort((a, b) => aoBotao(a) - aoBotao(b));
  if (!naCasaOrdem.length) return { time: null, pontos: 0 };
  const time = naCasaOrdem[0].time;
  let pontos = 0;
  for (const p of naCasaOrdem) {
    if (p.time !== time) break;
    pontos++;
  }
  return { time, pontos };
}

/** o dado com semente (a mesma semente, a mesma partida) */
export function dadoComSemente(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** um número com a distribuição normal (Box–Muller), pelo dado */
export function normal(rng: () => number): number {
  const u = Math.max(1e-9, rng()), v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
