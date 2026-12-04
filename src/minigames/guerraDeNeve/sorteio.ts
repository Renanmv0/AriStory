/**
 * O SORTEIO DOS TIMES da guerra de neve (pedido do Renan: "pode ser times
 * aleatórios"). A dupla joga sempre junta; dos seis da turma, dois caem com ela
 * e quatro vão para o outro lado, sorteados a cada partida (a revanche sorteia
 * de novo, sem repetir a dupla de bichos da anterior).
 *
 * O sorteio mexe muito no jogo: as coelhinhas são alvo pequeno e difícil, o
 * Rocco e a Tia Liz são alvo grande (e ela é devagar para sair do caminho).
 * Medido com quem joga prestando atenção (160 partidas por escalação, no
 * `scripts/guerraDeNeve.mjs`): ~33% de vitórias com o Rocco e a Tia Liz do nosso
 * lado, ~82% com a Luna e a Estrella. Para todo sorteio ser justo, a MIRA se acerta em silêncio: o time
 * que saiu favorecido erra um pouco mais, e o outro um pouco menos — quem
 * joga não muda, só os cérebros. Os números saem do `scripts/guerraDeNeve.mjs`.
 */
import type { JeitoNaGuerra } from './cerebro';

/** os seis da turma que entram no sorteio, na ordem de sempre */
export const SORTEADOS = ['flynn', 'luna', 'rocco', 'sol', 'estrella', 'liz'] as const;
export type Sorteado = (typeof SORTEADOS)[number];

export interface TimesSorteados {
  /** os dois que jogam com a dupla */
  nos: [Sorteado, Sorteado];
  /** os quatro do outro lado */
  eles: [Sorteado, Sorteado, Sorteado, Sorteado];
}

/**
 * Quanto cada um, do lado da dupla, muda a chance de ganhar (em pontos
 * percentuais, em volta da média de 58,5%): medido nas 15 composições sem
 * acerto de mira e ajustado em `média + força(a) + força(b)`.
 */
export const FORCA_NO_NOSSO_TIME: Record<Sorteado, number> = {
  flynn: 1.6,
  luna: 10.1,
  rocco: -10.9,
  sol: 7.9,
  estrella: 6.9,
  liz: -15.9,
};
const MEDIA = 58.5;
/** onde o acerto mira: quem presta atenção ganha bem mais da metade, sem ser de graça */
const ALVO = 68;
/** quantos pontos percentuais cada 1,0 de multiplicador na mira move (medido: ~12 a cada 0,25) */
const PONTOS_POR_MIRA = 48;

/** a chance prevista de a dupla ganhar com esses dois do lado dela, sem acerto */
export function chancePrevista(nos: readonly Sorteado[]): number {
  return MEDIA + nos.reduce((s, id) => s + FORCA_NO_NOSSO_TIME[id], 0);
}

/**
 * O multiplicador do ERRO de mira do outro time (o nosso leva o inverso):
 * acima de 1 quando o sorteio saiu contra a dupla, abaixo quando saiu a favor.
 */
export function miraDoSorteio(nos: readonly Sorteado[]): number {
  const k = 1 + (ALVO - chancePrevista(nos)) / PONTOS_POR_MIRA;
  return Math.min(1.6, Math.max(0.8, k));
}

/** o jeito com a mira acertada pelo sorteio (o erro multiplicado por `k`) */
export function comMira(j: JeitoNaGuerra, k: number): JeitoNaGuerra {
  if (k === 1) return j;
  return { ...j, erroAngulo: j.erroAngulo * k, erroDistancia: j.erroDistancia * k };
}

/**
 * Sorteia os times. Com `anterior`, nunca repete os mesmos dois do lado da
 * dupla (a revanche é com outro time). `rng` dá números em [0, 1).
 */
export function sortearTimes(rng: () => number, anterior?: TimesSorteados | null): TimesSorteados {
  const mesmos = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((x) => b.includes(x));
  for (let tentativa = 0; ; tentativa++) {
    const ordem: Sorteado[] = [...SORTEADOS];
    for (let i = ordem.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
    }
    const nos = [ordem[0], ordem[1]] as [Sorteado, Sorteado];
    if (anterior && mesmos(nos, anterior.nos) && tentativa < 20) continue;
    return { nos, eles: [ordem[2], ordem[3], ordem[4], ordem[5]] };
  }
}
