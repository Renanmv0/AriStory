/**
 * A GUERRA DE NEVE NO CAMPINHO — as regras, sem gráfico (`docs/NATAL.md` §5.3).
 *
 * Dois times, cada um na sua metade do campinho de frisbee. Na neve do seu lado
 * se FAZ a bolinha (abaixado, sem poder desviar); com ela na mão se JOGA em quem
 * está do outro lado. A bolinha voa de verdade (sobe, cai e passa reto se o
 * alvo sair do caminho). Quem é acertado SAI; o time sem ninguém perde a
 * rodada; a partida é de melhor de três (`rodadasParaVencer`).
 *
 * Três decisões que a cena depende delas:
 *
 * 1. **A posição de cada um é ENTRADA, não é das regras.** No jogo quem anda é o
 *    motor (o jogador, o par) e os bichos (o Flynn e o Rocco), cada um no seu
 *    passo. A cena copia `x`/`z` para cá antes de cada `passo`, e a velocidade
 *    sai da diferença de um quadro para o outro. No teste sem navegador quem
 *    move é o `moverAtleta` da `simulacao.ts`, com as velocidades do motor.
 * 2. **O acerto não depende do quadro.** O jogo dá passos de até 1/20 s, e a
 *    10 m/s a bolinha anda meio metro num passo — mais que o corpo. A bolinha
 *    anda em passinhos fixos (`SUBPASSO`), e cada passinho é um SEGMENTO
 *    testado contra o cilindro de cada um.
 * 3. **A mira se faz na hora de SOLTAR**, e não na hora de apertar: entre o
 *    braço armar e a bolinha sair o alvo andou. O voo é pelo TEMPO (distância
 *    sobre a velocidade de lado), então sempre há solução, de perto ou do
 *    outro lado do campo inteiro.
 *
 * O dado vem de fora (`rng`): a mesma semente dá a mesma partida.
 */

export type Time = 'nos' | 'eles';

/** O retângulo do jogo, no mundo. O meio divide; cada fundo é a linha de trás de um time. */
export interface Campo {
  meio: number;
  fundoNos: number;
  fundoEles: number;
  zMin: number;
  zMax: number;
  /** ninguém encosta na risca do meio: a folga é o "meio-campo" vazio */
  folgaDoMeio: number;
}

/** O campinho de frisbee do Villa Lobos (`QUADRA` em `scenes/villaLobos.ts`): a dupla no lado da câmera. */
export const CAMPO_DO_CAMPINHO: Campo = { meio: 18, fundoNos: 25, fundoEles: 11, zMin: -10.4, zMax: 1.6, folgaDoMeio: 0.7 };

export const BOLA = {
  /** a velocidade de lado (m/s): o voo dura `distância / VEL_H` */
  VEL_H: 10,
  G: 9.8,
  RAIO: 0.08,
  /** de onde ela sai (a mão no alto do arremesso) */
  ALTURA_DA_MAO: 1.4,
  /** à frente do corpo, na direção do alvo */
  A_FRENTE: 0.3,
  /** onde se mira: esta fração da altura de quem leva */
  PEITO: 0.56,
  /** quanto tempo abaixado fazendo a bolinha */
  FAZER: 0.75,
  /** do braço armar até a bolinha sair (o `SOLTA_DO_ARREMESSO` × `ARREMESSO` do corpo) */
  SOLTA: 0.34,
  /** do soltar até poder andar de novo (o resto do gesto) */
  RECUPERA: 0.28,
} as const;

/** os passinhos da bolinha: o mesmo acerto a 20 ou a 60 quadros */
const SUBPASSO = 1 / 120;

export interface Atleta {
  id: string;
  time: Time;
  /** posição no chão (ENTRADA: a cena copia a cada quadro) */
  x: number;
  z: number;
  /** velocidade estimada pela própria partida, de um passo para o outro */
  vx: number;
  vz: number;
  /** altura do corpo (o cilindro do acerto) */
  altura: number;
  /** raio do corpo */
  raio: number;
  vivo: boolean;
  comBola: boolean;
  /** segundos que faltam de abaixado fazendo a bolinha (0 = não está fazendo) */
  fazendo: number;
  /** segundos que faltam até a bolinha sair da mão (0 = não está jogando) */
  armando: number;
  /** segundos que faltam do fim do gesto, depois de soltar */
  recuperando: number;
  /** em quem a bolinha armada vai */
  alvo: string | null;
  /**
   * em quem ele está de olho (o cérebro marca): os do mesmo time olham isto
   * para não irem todos no mesmo — sem ele, quatro contra quatro virava
   * quatro em cima de quem estivesse mais perto da risca
   */
  deOlhoEm: string | null;
  /** o erro do arremesso armado (o cérebro escolhe; quem joga de verdade, 0) */
  erro: ErroDoArremesso;
  /** para onde está virado (rad, 0 = +Z): a cena atualiza */
  olhar: number;
  /** quantos acertou na partida */
  acertos: number;
  /** quantas jogou na partida */
  jogadas: number;
}

export interface ErroDoArremesso {
  /** rad: gira a direção da mira */
  angulo: number;
  /** fração: 0,1 = vai 10% mais longe */
  distancia: number;
}

export interface Bola {
  id: number;
  time: Time;
  dono: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** segundos no ar */
  idade: number;
  /** já acertou alguém ou caiu: não acerta mais */
  morta: boolean;
  /** para quem foi mirada (o cérebro usa para saber se é com ele) */
  alvo: string | null;
}

export type EventoDaGuerra =
  | { tipo: 'abaixou'; atleta: string }
  | { tipo: 'fez'; atleta: string }
  | { tipo: 'armou'; atleta: string; alvo: string | null }
  | { tipo: 'soltou'; atleta: string; bola: Bola }
  | { tipo: 'acertou'; bola: Bola; atleta: string; dono: string; restam: number; estava: 'livre' | 'abaixado' | 'armando' }
  | { tipo: 'caiu'; bola: Bola; x: number; z: number }
  | { tipo: 'fimDaRodada'; vencedor: Time; placar: Record<Time, number> }
  | { tipo: 'fim'; vencedor: Time; placar: Record<Time, number> };

export type FaseDaPartida = 'jogando' | 'intervalo' | 'fim';

export interface OpcoesDaPartida {
  campo?: Campo;
  /** quem joga, na ordem (os dois times podem ter tamanhos diferentes) */
  atletas: Array<{ id: string; time: Time; altura?: number; raio?: number }>;
  rodadasParaVencer?: number;
  rng: () => number;
}

/** O lado do time: +1 se o fundo dele fica em `x` maior que o meio. */
export const ladoDo = (campo: Campo, time: Time): number =>
  Math.sign((time === 'nos' ? campo.fundoNos : campo.fundoEles) - campo.meio);

/** O ponto mais perto de (x, z) que ainda é da metade do time. */
export function prenderNaMetade(campo: Campo, time: Time, x: number, z: number): { x: number; z: number } {
  const lado = ladoDo(campo, time);
  const fundo = time === 'nos' ? campo.fundoNos : campo.fundoEles;
  const perto = campo.meio + lado * campo.folgaDoMeio;
  const a = Math.min(perto, fundo), b = Math.max(perto, fundo);
  return { x: Math.min(b, Math.max(a, x)), z: Math.min(campo.zMax, Math.max(campo.zMin, z)) };
}

/** O tempo de voo e a velocidade de saída para ir de `de` até `ate` (pelo tempo: sempre há solução). */
export function lancamento(
  de: { x: number; y: number; z: number },
  ate: { x: number; y: number; z: number },
): { vx: number; vy: number; vz: number; tempo: number } {
  const dx = ate.x - de.x, dz = ate.z - de.z;
  const d = Math.max(0.5, Math.hypot(dx, dz));
  const tempo = d / BOLA.VEL_H;
  const vy = (ate.y - de.y + 0.5 * BOLA.G * tempo * tempo) / tempo;
  return { vx: (dx / d) * BOLA.VEL_H, vy, vz: (dz / d) * BOLA.VEL_H, tempo };
}

export class Partida {
  readonly campo: Campo;
  readonly atletas: Atleta[];
  readonly bolas: Bola[] = [];
  readonly rodadasParaVencer: number;
  readonly placar: Record<Time, number> = { nos: 0, eles: 0 };
  fase: FaseDaPartida = 'jogando';
  rodada = 1;
  /** segundos desde o começo da rodada */
  tempo = 0;
  vencedor: Time | null = null;
  private readonly rng: () => number;
  private proximaBola = 1;
  private readonly anterior = new Map<string, { x: number; z: number }>();
  private sobra = 0;

  constructor(op: OpcoesDaPartida) {
    this.campo = op.campo ?? CAMPO_DO_CAMPINHO;
    this.rodadasParaVencer = op.rodadasParaVencer ?? 2;
    this.rng = op.rng;
    this.atletas = op.atletas.map((a) => ({
      id: a.id, time: a.time, x: 0, z: 0, vx: 0, vz: 0,
      altura: a.altura ?? 1.75, raio: a.raio ?? 0.32,
      vivo: true, comBola: false, fazendo: 0, armando: 0, recuperando: 0,
      alvo: null, deOlhoEm: null, erro: { angulo: 0, distancia: 0 }, olhar: 0, acertos: 0, jogadas: 0,
    }));
    this.arrumar();
  }

  // ------------------------------------------------------------- consultas

  atleta(id: string): Atleta {
    const a = this.atletas.find((x) => x.id === id);
    if (!a) throw new Error(`guerra de neve: ninguém chamado ${id}`);
    return a;
  }

  lado(time: Time): number {
    return ladoDo(this.campo, time);
  }

  adversario(time: Time): Time {
    return time === 'nos' ? 'eles' : 'nos';
  }

  vivosDo(time: Time): Atleta[] {
    return this.atletas.filter((a) => a.time === time && a.vivo);
  }

  prender(time: Time, x: number, z: number): { x: number; z: number } {
    return prenderNaMetade(this.campo, time, x, z);
  }

  /** pode andar? (abaixado fazendo e no meio do arremesso, não) */
  livre(a: Atleta): boolean {
    return a.vivo && a.fazendo <= 0 && a.armando <= 0 && a.recuperando <= 0;
  }

  /** Onde cada um começa a rodada: no meio da sua metade, espalhados no comprido. */
  posicaoInicial(a: Atleta): { x: number; z: number; olhar: number } {
    const doTime = this.atletas.filter((b) => b.time === a.time);
    const i = doTime.indexOf(a), n = doTime.length;
    const lado = this.lado(a.time);
    const c = this.campo;
    const meioZ = (c.zMin + c.zMax) / 2;
    const vao = Math.min(5, (c.zMax - c.zMin - 2) / Math.max(1, n - 1));
    const z = meioZ + (i - (n - 1) / 2) * vao;
    return { x: c.meio + lado * 4.2, z, olhar: lado > 0 ? -Math.PI / 2 : Math.PI / 2 };
  }

  /** Onde fica quem saiu: atrás da linha de fundo do seu lado, um do lado do outro. */
  posicaoDeFora(a: Atleta): { x: number; z: number; olhar: number } {
    const lado = this.lado(a.time);
    const fundo = a.time === 'nos' ? this.campo.fundoNos : this.campo.fundoEles;
    const fora = this.atletas.filter((b) => b.time === a.time);
    const i = fora.indexOf(a);
    const meioZ = (this.campo.zMin + this.campo.zMax) / 2;
    return { x: fundo + lado * 1.5, z: meioZ + (i - (fora.length - 1) / 2) * 1.6, olhar: lado > 0 ? -Math.PI / 2 : Math.PI / 2 };
  }

  /** Quem está na frente de `a`, olhando para `olhar` (o mais perto do meio da mira); se ninguém, o mais perto. */
  alvoNaFrente(id: string, olhar: number, cone = 0.9): Atleta | null {
    const a = this.atleta(id);
    let melhor: Atleta | null = null, nota = Infinity;
    for (const b of this.vivosDo(this.adversario(a.time))) {
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      let da = Math.atan2(dx, dz) - olhar;
      da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)));
      const n = (da <= cone ? 0 : 100) + d * 0.15 + da * 2;
      if (n < nota) { nota = n; melhor = b; }
    }
    return melhor;
  }

  // ------------------------------------------------------------- ações

  /** Abaixar e fazer a bolinha. Devolve se começou. */
  fazer(id: string): boolean {
    const a = this.atleta(id);
    if (this.fase !== 'jogando' || !this.livre(a) || a.comBola) return false;
    a.fazendo = BOLA.FAZER;
    this.eventos.push({ tipo: 'abaixou', atleta: id });
    return true;
  }

  /** Armar o arremesso em `alvo` (a mira se faz na hora de soltar). Devolve se armou. */
  jogar(id: string, alvo: string | null, erro: ErroDoArremesso = { angulo: 0, distancia: 0 }): boolean {
    const a = this.atleta(id);
    if (this.fase !== 'jogando' || !this.livre(a) || !a.comBola) return false;
    a.armando = BOLA.SOLTA;
    a.alvo = alvo;
    a.erro = erro;
    this.eventos.push({ tipo: 'armou', atleta: id, alvo });
    return true;
  }

  // ------------------------------------------------------------- o tempo

  private eventos: EventoDaGuerra[] = [];

  /**
   * Um quadro: estima a velocidade de cada um pela posição (que a cena já
   * copiou), anda os gestos, solta as bolinhas e voa com elas. Devolve o que
   * aconteceu, na ordem.
   */
  passo(dt: number): EventoDaGuerra[] {
    const saida = this.eventos;
    this.eventos = [];
    if (dt <= 0) return saida;
    for (const a of this.atletas) {
      const ant = this.anterior.get(a.id);
      if (ant) {
        const vx = (a.x - ant.x) / dt, vz = (a.z - ant.z) / dt;
        // um teleporte (a arrumação) não é velocidade
        if (Math.hypot(vx, vz) < 12) { a.vx += (vx - a.vx) * Math.min(1, dt * 12); a.vz += (vz - a.vz) * Math.min(1, dt * 12); }
        else { a.vx = 0; a.vz = 0; }
      }
      this.anterior.set(a.id, { x: a.x, z: a.z });
    }
    if (this.fase === 'jogando') this.tempo += dt;

    // os gestos
    for (const a of this.atletas) {
      if (!a.vivo) continue;
      if (a.fazendo > 0) {
        a.fazendo -= dt;
        if (a.fazendo <= 0) { a.fazendo = 0; a.comBola = true; saida.push({ tipo: 'fez', atleta: a.id }); }
      }
      if (a.armando > 0) {
        a.armando -= dt;
        if (a.armando <= 0) {
          a.armando = 0;
          a.recuperando = BOLA.RECUPERA;
          const bola = this.soltar(a);
          if (bola) saida.push({ tipo: 'soltou', atleta: a.id, bola });
        }
      } else if (a.recuperando > 0) {
        a.recuperando = Math.max(0, a.recuperando - dt);
      }
    }

    // o voo, em passinhos fixos
    this.sobra += dt;
    while (this.sobra >= SUBPASSO) {
      this.sobra -= SUBPASSO;
      this.voar(SUBPASSO, saida);
    }
    for (let i = this.bolas.length - 1; i >= 0; i--) if (this.bolas[i].morta) this.bolas.splice(i, 1);
    return saida;
  }

  /** a bolinha sai da mão, mirada AGORA (com a antecipação de quem corre) */
  private soltar(a: Atleta): Bola | null {
    if (!a.comBola) return null;
    a.comBola = false;
    a.jogadas += 1;
    const alvo = a.alvo ? this.atletas.find((b) => b.id === a.alvo && b.vivo) ?? null : null;
    const outro = alvo ?? this.alvoNaFrente(a.id, a.olhar);
    let ponto: { x: number; z: number; y: number };
    if (outro) {
      // antecipa duas vezes: o tempo de voo depende de onde ele vai estar
      let px = outro.x, pz = outro.z;
      for (let k = 0; k < 2; k++) {
        const t = Math.hypot(px - a.x, pz - a.z) / BOLA.VEL_H;
        const p = this.prender(outro.time, outro.x + outro.vx * t, outro.z + outro.vz * t);
        px = p.x; pz = p.z;
      }
      ponto = { x: px, z: pz, y: outro.altura * BOLA.PEITO };
    } else {
      // ninguém do outro lado (não acontece em jogo): joga reto para a frente
      ponto = { x: a.x + Math.sin(a.olhar) * 7, z: a.z + Math.cos(a.olhar) * 7, y: 0.9 };
    }
    // o erro de quem jogou: gira a direção e encurta ou alonga
    const dx0 = ponto.x - a.x, dz0 = ponto.z - a.z;
    const ang = Math.atan2(dx0, dz0) + a.erro.angulo;
    const dist = Math.hypot(dx0, dz0) * (1 + a.erro.distancia);
    a.olhar = Math.atan2(dx0, dz0);
    const sx = Math.sin(ang), sz = Math.cos(ang);
    const de = { x: a.x + sx * BOLA.A_FRENTE, y: BOLA.ALTURA_DA_MAO, z: a.z + sz * BOLA.A_FRENTE };
    const ate = { x: a.x + sx * dist, y: ponto.y, z: a.z + sz * dist };
    const v = lancamento(de, ate);
    const bola: Bola = {
      id: this.proximaBola++, time: a.time, dono: a.id,
      x: de.x, y: de.y, z: de.z, vx: v.vx, vy: v.vy, vz: v.vz,
      idade: 0, morta: false, alvo: outro?.id ?? null,
    };
    this.bolas.push(bola);
    a.alvo = null;
    a.erro = { angulo: 0, distancia: 0 };
    return bola;
  }

  private voar(h: number, saida: EventoDaGuerra[]): void {
    for (const b of this.bolas) {
      if (b.morta) continue;
      const x0 = b.x, y0 = b.y, z0 = b.z;
      b.vy -= BOLA.G * h;
      b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
      b.idade += h;
      // o segmento deste passinho contra o cilindro de cada um do outro time
      if (this.fase === 'jogando') {
        const sx = b.x - x0, sz = b.z - z0, l2 = sx * sx + sz * sz;
        let quem: Atleta | null = null, tQuem = Infinity;
        for (const a of this.atletas) {
          if (!a.vivo || a.time === b.time) continue;
          const t = l2 > 0 ? Math.min(1, Math.max(0, ((a.x - x0) * sx + (a.z - z0) * sz) / l2)) : 0;
          const cx = x0 + sx * t - a.x, cz = z0 + sz * t - a.z;
          const y = y0 + (b.y - y0) * t;
          if (Math.hypot(cx, cz) <= a.raio + BOLA.RAIO && y >= 0.05 && y <= a.altura && t < tQuem) { quem = a; tQuem = t; }
        }
        if (quem) {
          b.x = x0 + sx * tQuem; b.y = y0 + (b.y - y0) * tQuem; b.z = z0 + sz * tQuem;
          b.morta = true;
          this.acertar(quem, b, saida);
          continue;
        }
      }
      if (b.y <= BOLA.RAIO) {
        b.y = BOLA.RAIO;
        b.morta = true;
        saida.push({ tipo: 'caiu', bola: b, x: b.x, z: b.z });
      }
    }
  }

  private acertar(a: Atleta, b: Bola, saida: EventoDaGuerra[]): void {
    const estava = a.fazendo > 0 ? 'abaixado' : a.armando > 0 || a.recuperando > 0 ? 'armando' : 'livre';
    a.vivo = false;
    a.comBola = false;
    a.fazendo = 0; a.armando = 0; a.recuperando = 0; a.alvo = null; a.deOlhoEm = null;
    const dono = this.atletas.find((x) => x.id === b.dono);
    if (dono) dono.acertos += 1;
    const restam = this.vivosDo(a.time).length;
    saida.push({ tipo: 'acertou', bola: b, atleta: a.id, dono: b.dono, restam, estava });
    if (restam > 0) return;
    const vencedor = this.adversario(a.time);
    this.placar[vencedor] += 1;
    if (this.placar[vencedor] >= this.rodadasParaVencer) {
      this.fase = 'fim';
      this.vencedor = vencedor;
      saida.push({ tipo: 'fimDaRodada', vencedor, placar: { ...this.placar } });
      saida.push({ tipo: 'fim', vencedor, placar: { ...this.placar } });
    } else {
      this.fase = 'intervalo';
      saida.push({ tipo: 'fimDaRodada', vencedor, placar: { ...this.placar } });
    }
  }

  /** Começa a próxima rodada: todo mundo de volta, sem bolinha, no lugar de começo. */
  novaRodada(): void {
    if (this.fase === 'fim') return;
    if (this.fase === 'intervalo') this.rodada += 1;
    this.fase = 'jogando';
    this.tempo = 0;
    this.bolas.length = 0;
    this.arrumar();
  }

  private arrumar(): void {
    for (const a of this.atletas) {
      const p = this.posicaoInicial(a);
      a.x = p.x; a.z = p.z; a.olhar = p.olhar; a.vx = 0; a.vz = 0;
      a.vivo = true; a.comBola = false; a.fazendo = 0; a.armando = 0; a.recuperando = 0; a.alvo = null; a.deOlhoEm = null;
    }
    this.anterior.clear();
  }

  /** um número de 0 a 1 do dado da partida (para quem precisar de sorte ligada à semente) */
  sorte(): number {
    return this.rng();
  }
}
