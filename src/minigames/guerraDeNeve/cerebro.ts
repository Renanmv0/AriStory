/**
 * O CÉREBRO de quem a guerra de neve controla — o Flynn, o Rocco, o par da
 * dupla e, no teste, o "piloto" que faz as vezes de quem joga.
 *
 * Um cérebro só, com um JEITO por pessoa (reação, chance de desviar, erro da
 * mira, pausa entre uma bolinha e outra). Ele decide para ONDE andar (a cena
 * leva o corpo até lá, no passo de cada um) e chama `fazer`/`jogar` da partida
 * — a cena só escuta os eventos para animar.
 *
 * O ciclo de cada um: andar até um ponto da sua metade → abaixar e fazer →
 * escolher em quem jogar e chegar à distância de tiro → jogar → de novo. Quando
 * uma bolinha vem na direção dele, ele PERCEBE depois do tempo de reação e, se o
 * dado deixar, sai para o lado (o lado que afasta da linha dela). Abaixado
 * fazendo a bolinha e no meio do arremesso não dá para desviar — é o risco de
 * cada gesto.
 *
 * Contra o empate eterno, o CANSAÇO: passado meio minuto de rodada, o desvio
 * piora e a mira melhora, devagar. Nenhuma rodada fica para sempre.
 */
import { BOLA, type Atleta, type Bola, type ErroDoArremesso, type Partida } from './regras';

export interface JeitoNaGuerra {
  nome: string;
  /** do soltar da bolinha até ele perceber (s) */
  reacao: [number, number];
  /** de 0 a 1: percebendo, a chance de sair do caminho */
  desvio: number;
  /** o desvio-padrão do giro da mira (rad) */
  erroAngulo: number;
  /** o desvio-padrão do erro de distância (fração) */
  erroDistancia: number;
  /** a pausa antes de cada gesto (s) */
  pausa: [number, number];
  /** de quantos metros da risca do meio ele gosta de jogar */
  distanciaDeTiro: [number, number];
  /** a velocidade de andar (a cena usa no corpo; o teste, no `moverAtleta`) */
  velocidade: number;
  /** a de correr para desviar */
  correndo: number;
  /** de 0 a 1: o gosto por mirar em quem está abaixado ou armando */
  oportunista: number;
  /** de 0 a 1: a chance de ir fazer a bolinha atrás de uma mureta livre do time */
  abrigo: number;
}

/** Os jeitos de cada um. Os números saem do `scripts/guerraDeNeve.mjs` (medidos em centenas de partidas). */
export const JEITOS: Record<string, JeitoNaGuerra> = {
  /** o Flynn: atleta, rápido para perceber, mira boa */
  flynn: {
    nome: 'flynn', reacao: [0.3, 0.5], desvio: 0.62, erroAngulo: 0.075, erroDistancia: 0.085,
    pausa: [0.9, 1.9], distanciaDeTiro: [2.5, 5], velocidade: 3.6, correndo: 4.4, oportunista: 0.5, abrigo: 0.55,
  },
  /** o Rocco: marrento, chega mais perto e joga com mais força que jeito */
  rocco: {
    nome: 'rocco', reacao: [0.35, 0.6], desvio: 0.52, erroAngulo: 0.095, erroDistancia: 0.11,
    pausa: [0.7, 1.5], distanciaDeTiro: [1.5, 3.5], velocidade: 3.5, correndo: 4.3, oportunista: 0.7, abrigo: 0.55,
  },
  /** o par da dupla, quando o jogo o controla */
  par: {
    nome: 'par', reacao: [0.3, 0.5], desvio: 0.65, erroAngulo: 0.08, erroDistancia: 0.09,
    pausa: [0.8, 1.6], distanciaDeTiro: [2, 4.5], velocidade: 4.4, correndo: 5.0, oportunista: 0.5, abrigo: 0.6,
  },
  /** a Luna: tímida, mas atenta — joga de longe, desvia bem */
  luna: {
    nome: 'luna', reacao: [0.32, 0.55], desvio: 0.6, erroAngulo: 0.09, erroDistancia: 0.1,
    pausa: [1.0, 2.0], distanciaDeTiro: [3, 5.5], velocidade: 3.1, correndo: 3.8, oportunista: 0.3, abrigo: 0.75,
  },
  /** a Sol: elétrica, chega perto e joga rápido, mira de qualquer jeito */
  sol: {
    nome: 'sol', reacao: [0.3, 0.5], desvio: 0.55, erroAngulo: 0.11, erroDistancia: 0.12,
    pausa: [0.6, 1.3], distanciaDeTiro: [1.5, 3.5], velocidade: 3.4, correndo: 4.1, oportunista: 0.6, abrigo: 0.6,
  },
  /** a Estrella: serena, devagar e de mira boa */
  estrella: {
    nome: 'estrella', reacao: [0.4, 0.65], desvio: 0.5, erroAngulo: 0.065, erroDistancia: 0.075,
    pausa: [1.2, 2.2], distanciaDeTiro: [3, 5], velocidade: 2.9, correndo: 3.6, oportunista: 0.4, abrigo: 0.7,
  },
  /** a Tia Liz: devagar para sair do caminho, mas com braço de quem sova massa */
  liz: {
    nome: 'liz', reacao: [0.5, 0.8], desvio: 0.38, erroAngulo: 0.075, erroDistancia: 0.085,
    pausa: [1.3, 2.4], distanciaDeTiro: [2.5, 4.5], velocidade: 2.2, correndo: 2.8, oportunista: 0.5, abrigo: 0.65,
  },
  /** no teste: quem joga, prestando atenção (um jogador comum) */
  piloto: {
    nome: 'piloto', reacao: [0.3, 0.55], desvio: 0.7, erroAngulo: 0.07, erroDistancia: 0.08,
    pausa: [0.3, 0.8], distanciaDeTiro: [2, 4.5], velocidade: 4.4, correndo: 4.4, oportunista: 0.5, abrigo: 0.6,
  },
  /** no teste: quem joga sem olhar para nada (nunca desvia, mira mal) */
  distraido: {
    nome: 'distraido', reacao: [9, 9], desvio: 0, erroAngulo: 0.16, erroDistancia: 0.16,
    pausa: [0.8, 1.6], distanciaDeTiro: [3, 6], velocidade: 4.4, correndo: 4.4, oportunista: 0, abrigo: 0,
  },
  /** no teste da tela: quem não desvia nem joga bem (a partida curta) */
  parado: {
    nome: 'parado', reacao: [9, 9], desvio: 0, erroAngulo: 0.4, erroDistancia: 0.3,
    pausa: [2.5, 3.5], distanciaDeTiro: [5, 6.5], velocidade: 3, correndo: 3, oportunista: 0, abrigo: 0,
  },
};

/** o que o cérebro quer do corpo neste quadro */
export interface Intencao {
  /** para onde andar (null = ficar) */
  x: number;
  z: number;
  andar: boolean;
  correr: boolean;
}

/** uma normal de média 0 e desvio 1, do dado da partida */
function normal(rng: () => number): number {
  const u = Math.max(1e-6, rng()), v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

interface Percepcao {
  /** quando ele percebe (na idade da bolinha) */
  notaEm: number;
  /** se percebendo ele vai desviar */
  vai: boolean;
}

export class Cerebro {
  private espera = 0;
  private ponto: { x: number; z: number } | null = null;
  private alvo: string | null = null;
  private desviando: { x: number; z: number; ate: number } | null = null;
  private relogio = 0;
  private readonly vistas = new Map<number, Percepcao>();
  /** quanto tempo até desistir de chegar ao ponto (preso, esbarrando) */
  private paciencia = 0;
  /** o ponto de agora é atrás de uma mureta (chegar é mais justo) */
  private abrigando = false;
  /** feita a bolinha atrás da mureta, joga dali mesmo (de pé atrás dela) */
  private jogarDoAbrigo = false;

  constructor(
    readonly partida: Partida,
    readonly id: string,
    public jeito: JeitoNaGuerra,
    private readonly rng: () => number = () => partida.sorte(),
  ) {
    this.espera = this.entre(this.jeito.pausa) * 0.6;
  }

  /** em quem ele está de olho agora (a cena vira o corpo para lá antes do arremesso) */
  get alvoAtual(): string | null {
    return this.alvo;
  }

  /** a mureta em que ele vai se abrigar agora (a cena encosta o par nela), ou null */
  get abrigoAtual(): number | null {
    return this.abrigando ? this.partida.atleta(this.id).abrigo : null;
  }

  /** começa a rodada do zero (a partida já arrumou as posições) */
  reiniciar(): void {
    this.abrigando = false;
    this.jogarDoAbrigo = false;
    this.ponto = null;
    this.alvo = null;
    this.desviando = null;
    this.vistas.clear();
    this.espera = this.entre(this.jeito.pausa) * 0.6;
  }

  private entre([a, b]: [number, number]): number {
    return a + (b - a) * this.rng();
  }

  /** o cansaço da rodada: 0 até meio minuto, sobe até 1 em mais um minuto */
  private cansaco(): number {
    return Math.min(1, Math.max(0, (this.partida.tempo - 30) / 60));
  }

  /** Um quadro de pensamento. Devolve para onde o corpo deve ir. */
  pensar(dt: number): Intencao {
    const i = this.pensarDeVerdade(dt);
    const eu = this.partida.atleta(this.id);
    eu.deOlhoEm = eu.vivo ? this.alvo : null;
    return i;
  }

  private pensarDeVerdade(dt: number): Intencao {
    const p = this.partida;
    const eu = p.atleta(this.id);
    this.relogio += dt;
    const ficar: Intencao = { x: eu.x, z: eu.z, andar: false, correr: false };
    if (!eu.vivo || p.fase !== 'jogando') { this.desviando = null; return ficar; }

    // 1. a bolinha que vem: percebe, e talvez desvie
    const ameaca = this.ameaca(eu);
    if (ameaca && !this.desviando && p.livre(eu)) {
      const v = this.vistas.get(ameaca.bola.id)!;
      if (v.vai && ameaca.bola.idade >= v.notaEm) this.desviando = this.pontoDeDesvio(eu, ameaca.bola);
    }
    if (this.desviando) {
      const d = this.desviando;
      if (this.relogio > d.ate || Math.hypot(d.x - eu.x, d.z - eu.z) < 0.15) this.desviando = null;
      else return { x: d.x, z: d.z, andar: true, correr: true };
    }
    if (!p.livre(eu)) return ficar;

    // 2. o ciclo: fazer, mirar, jogar
    this.espera -= dt;
    if (!eu.comBola) {
      if (!this.ponto) {
        const muro = this.rng() < this.jeito.abrigo * (1 - 0.5 * this.cansaco()) ? this.muretaLivre(eu) : null;
        if (muro) {
          // atrás da mureta: abaixado ali, a bolinha de lá bate nos blocos
          eu.abrigo = muro.id;
          this.abrigando = true;
          this.ponto = p.abrigoAtras(muro, eu, (this.rng() - 0.5) * 1.2);
          this.paciencia = 4;
        } else {
          // um ponto da metade para fazer: um pouco para trás da linha de tiro
          eu.abrigo = null;
          this.abrigando = false;
          const lado = p.lado(eu.time);
          const dist = this.entre(this.jeito.distanciaDeTiro) + 1.2 + this.rng() * 1.5;
          const z = eu.z + (this.rng() - 0.5) * 4;
          this.ponto = p.prender(eu.time, p.campo.meio + lado * dist, z);
          this.paciencia = 2.5;
        }
      }
      // a mureta caiu no caminho: escolhe outro lugar
      if (this.abrigando && eu.abrigo !== null && p.barricadas[eu.abrigo].vida <= 0) { this.ponto = null; this.abrigando = false; eu.abrigo = null; return this.indo(eu); }
      if (this.chegou(eu, dt) && this.espera <= 0 && !ameaca) {
        if (p.fazer(this.id)) {
          this.jogarDoAbrigo = this.abrigando && this.rng() < 0.5;
          this.ponto = null;
          this.abrigando = false;
          this.espera = this.entre(this.jeito.pausa);
        }
      }
      return this.indo(eu);
    }

    // com a bolinha na mão: em quem?
    const alvo = this.escolherAlvo(eu);
    if (!alvo) return ficar;
    if (!this.ponto && this.jogarDoAbrigo) {
      // de pé atrás da mureta, joga dali (o peito passa dela: é o risco)
      this.ponto = { x: eu.x, z: eu.z };
      this.paciencia = 0.5;
    }
    if (!this.ponto) {
      eu.abrigo = null;
      const lado = p.lado(eu.time);
      const dist = this.entre(this.jeito.distanciaDeTiro) * (1 - 0.4 * this.cansaco());
      // na direção do alvo, mas não exatamente na frente: se mexendo
      const z = alvo.z + (this.rng() - 0.5) * 3;
      this.ponto = p.prender(eu.time, p.campo.meio + lado * dist, z);
      this.paciencia = 2.5;
    }
    if (this.chegou(eu, dt) && this.espera <= 0) {
      if (p.jogar(this.id, alvo.id, this.erro())) { this.ponto = null; this.alvo = null; this.jogarDoAbrigo = false; eu.abrigo = null; this.espera = this.entre(this.jeito.pausa); }
    }
    return this.indo(eu);
  }

  private indo(eu: Atleta): Intencao {
    if (!this.ponto) return { x: eu.x, z: eu.z, andar: false, correr: false };
    // a mureta no meio do caminho: passa pela ponta dela
    const passa = this.partida.contornar(eu.x, eu.z, this.ponto.x, this.ponto.z, eu.raio);
    const ir = passa ?? this.ponto;
    return { x: ir.x, z: ir.z, andar: passa !== null || Math.hypot(this.ponto.x - eu.x, this.ponto.z - eu.z) > 0.12, correr: false };
  }

  /** a mureta do time mais perto que ninguém do time pegou (e que ainda está de pé) */
  private muretaLivre(eu: Atleta) {
    const p = this.partida;
    const tomadas = new Set(p.atletas.filter((a) => a.vivo && a.id !== eu.id && a.time === eu.time && a.abrigo !== null).map((a) => a.abrigo));
    let melhor = null, d = Infinity;
    for (const b of p.barricadasDePe()) {
      if (b.time !== eu.time || tomadas.has(b.id)) continue;
      const di = Math.hypot(b.x - eu.x, b.z - eu.z);
      if (di < d && di < 7) { d = di; melhor = b; }
    }
    return melhor;
  }

  /** chegou ao ponto (ou cansou de tentar: esbarrou em alguém) */
  private chegou(eu: Atleta, dt: number): boolean {
    if (!this.ponto) return true;
    this.paciencia -= dt;
    // 0,65: o par do jogo (o `Companion`) para a 55 cm do ponto que mandaram
    // (atrás da mureta a cena o manda encostar nela, e o ponto é justo)
    return Math.hypot(this.ponto.x - eu.x, this.ponto.z - eu.z) < (this.abrigando ? 0.3 : 0.65) || this.paciencia <= 0;
  }

  private erro(): ErroDoArremesso {
    const melhora = 1 - 0.45 * this.cansaco();
    return {
      angulo: normal(this.rng) * this.jeito.erroAngulo * melhora,
      distancia: normal(this.rng) * this.jeito.erroDistancia * melhora,
    };
  }

  private escolherAlvo(eu: Atleta): Atleta | null {
    const p = this.partida;
    const vivos = p.vivosDo(p.adversario(eu.time));
    if (!vivos.length) return null;
    const atual = this.alvo ? vivos.find((a) => a.id === this.alvo) : undefined;
    // quem está abaixado ou armando é presa fácil: o oportunista troca de alvo
    const ocupado = vivos.find((a) => (a.fazendo > 0.25 || a.armando > 0) && a !== atual);
    if (ocupado && this.rng() < this.jeito.oportunista * 0.08) { this.alvo = ocupado.id; return ocupado; }
    if (atual) return atual;
    /*
     * o mais perto, mas sem ir todo mundo no mesmo: cada colega de olho num
     * alvo pesa como uns dois metros a mais até ele (e um pouco de sorte)
     */
    const colegas = p.atletas.filter((b) => b.time === eu.time && b.id !== eu.id && b.vivo);
    let escolhido = vivos[0], nota = Infinity;
    for (const a of vivos) {
      const olhando = colegas.filter((b) => b.deOlhoEm === a.id).length;
      const n = Math.hypot(a.x - eu.x, a.z - eu.z) + olhando * 2.2 + this.rng() * 1.6;
      if (n < nota) { nota = n; escolhido = a; }
    }
    this.alvo = escolhido.id;
    return escolhido;
  }

  /** a bolinha do outro time que vai passar perto dele, a mais urgente */
  private ameaca(eu: Atleta): { bola: Bola; chega: number } | null {
    const p = this.partida;
    let pior: { bola: Bola; chega: number } | null = null;
    for (const b of p.bolas) {
      if (b.morta || b.time === eu.time) continue;
      const v2 = b.vx * b.vx + b.vz * b.vz;
      if (v2 < 1e-6) continue;
      const t = ((eu.x - b.x) * b.vx + (eu.z - b.z) * b.vz) / v2;
      if (t < 0 || t > 1.6) continue;
      const cx = b.x + b.vx * t - eu.x, cz = b.z + b.vz * t - eu.z;
      if (Math.hypot(cx, cz) > eu.raio + BOLA.RAIO + 0.55) continue;
      if (!this.vistas.has(b.id)) {
        const cansado = 1 - 0.5 * this.cansaco();
        this.vistas.set(b.id, { notaEm: b.idade + this.entre(this.jeito.reacao), vai: this.rng() < this.jeito.desvio * cansado });
      }
      if (!pior || t < pior.chega) pior = { bola: b, chega: t };
    }
    return pior;
  }

  /** sair da linha da bolinha: para o lado que afasta dela, e para onde tem campo */
  private pontoDeDesvio(eu: Atleta, b: Bola): { x: number; z: number; ate: number } {
    const p = this.partida;
    const vl = Math.hypot(b.vx, b.vz);
    const px = -b.vz / vl, pz = b.vx / vl;
    // de que lado da linha ele já está
    const lado = Math.sign((eu.x - b.x) * px + (eu.z - b.z) * pz) || (this.rng() < 0.5 ? 1 : -1);
    const passo = 1.5;
    let alvo = p.prender(eu.time, eu.x + px * lado * passo, eu.z + pz * lado * passo);
    // sem campo desse lado (encostado na grade): o outro
    if (Math.hypot(alvo.x - eu.x, alvo.z - eu.z) < passo * 0.6) alvo = p.prender(eu.time, eu.x - px * lado * passo, eu.z - pz * lado * passo);
    return { ...alvo, ate: this.relogio + 0.9 };
  }
}
