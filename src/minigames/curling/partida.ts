/**
 * A PARTIDA DE CURLING (`docs/NATAL.md` §5.12): a dupla contra a Cabana (o Rocco e a Josefina).
 *
 * Quatro pedras para cada time por END, alternando os times; dois ends, e se empatar um end extra (no terceiro, se
 * ainda empatar, fica empate). Quem começa o primeiro end é a Cabana: a última pedra do end (o "martelo", a melhor
 * vantagem do curling) é da dupla. No end seguinte, quem marcou começa — o martelo fica com quem não marcou (a regra
 * de verdade); se ninguém marcou, a ordem continua.
 *
 * A partida não lança nada sozinha: a cena (ou o teste) pergunta `vez()`, monta o lance (os toques de quem joga, ou o
 * cérebro do Rocco) e chama `lancar`; anda o gelo com `passo`; e, quando tudo para, `fecharOLance` cobra o hog, passa a
 * vez e, no fim do end, faz a conta.
 */
import { Gelo, pontuar, type Lance, type Pedra, type Placar, type TimeDoCurling } from './regras';

export interface OpcoesDaPartida {
  ends?: number;
  pedrasPorTime?: number;
  /** quem lança a primeira pedra do primeiro end */
  primeiro?: TimeDoCurling;
  /** o end extra, se empatar (no máximo) */
  extras?: number;
}

export const outro = (t: TimeDoCurling): TimeDoCurling => (t === 'nos' ? 'eles' : 'nos');

export interface FimDoLance {
  /** o end acabou com este lance (e a conta dele) */
  fimDoEnd: Placar | null;
  /** a partida acabou */
  fimDaPartida: boolean;
}

export class Partida {
  gelo = new Gelo();
  readonly ends: number;
  readonly pedrasPorTime: number;
  readonly extras: number;
  end = 1;
  placar: Record<TimeDoCurling, number> = { nos: 0, eles: 0 };
  /** a conta de cada end, na ordem */
  readonly historico: Placar[] = [];
  /** quantas cada time já lançou neste end */
  lancadas: Record<TimeDoCurling, number> = { nos: 0, eles: 0 };
  /** quem começou este end */
  primeiroDoEnd: TimeDoCurling;
  private acabada = false;

  constructor(o: OpcoesDaPartida = {}) {
    this.ends = o.ends ?? 2;
    this.pedrasPorTime = o.pedrasPorTime ?? 4;
    this.extras = o.extras ?? 1;
    this.primeiroDoEnd = o.primeiro ?? 'eles';
  }

  /** de quem é a vez agora, e qual pedra do time (0…), ou null se o end ou a partida acabou */
  vez(): { time: TimeDoCurling; n: number } | null {
    if (this.acabada) return null;
    const total = this.lancadas.nos + this.lancadas.eles;
    if (total >= this.pedrasPorTime * 2) return null;
    const time = total % 2 === 0 ? this.primeiroDoEnd : outro(this.primeiroDoEnd);
    return { time, n: this.lancadas[time] };
  }

  /** quem tem a última pedra deste end */
  martelo(): TimeDoCurling {
    return outro(this.primeiroDoEnd);
  }

  /** quantas pedras ainda faltam neste end (dos dois times) */
  faltam(): number {
    return this.pedrasPorTime * 2 - this.lancadas.nos - this.lancadas.eles;
  }

  lancar(lance: Lance): Pedra {
    const v = this.vez();
    if (!v) throw new Error('não é a vez de ninguém');
    this.lancadas[v.time]++;
    return this.gelo.lancar(v.time, v.n, lance);
  }

  passo(dt: number) {
    return this.gelo.passo(dt);
  }

  /** depois que tudo parou: o hog, e (se acabou o end) a conta */
  fecharOLance(): FimDoLance & { hog: ReturnType<Gelo['cobrarHog']> } {
    const hog = this.gelo.cobrarHog();
    if (this.vez()) return { hog, fimDoEnd: null, fimDaPartida: false };
    const conta = pontuar(this.gelo.pedras);
    this.historico.push(conta);
    if (conta.time) this.placar[conta.time] += conta.pontos;
    const jogados = this.historico.length;
    const empatado = this.placar.nos === this.placar.eles;
    this.acabada = jogados >= this.ends && (!empatado || jogados >= this.ends + this.extras);
    return { hog, fimDoEnd: conta, fimDaPartida: this.acabada };
  }

  /** limpa o gelo para o end seguinte (quem marcou começa) */
  novoEnd(): void {
    const ultimo = this.historico[this.historico.length - 1];
    if (ultimo?.time) this.primeiroDoEnd = ultimo.time;
    this.end++;
    this.gelo = new Gelo();
    this.lancadas = { nos: 0, eles: 0 };
  }

  get acabou(): boolean {
    return this.acabada;
  }

  /** quem ganhou (null: empate, ou não acabou) */
  vencedor(): TimeDoCurling | null {
    if (!this.acabada || this.placar.nos === this.placar.eles) return null;
    return this.placar.nos > this.placar.eles ? 'nos' : 'eles';
  }

  /** o end de agora é o extra */
  get endExtra(): boolean {
    return this.end > this.ends;
  }
}
