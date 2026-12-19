import { delta, espelhar, misturar, pose, poseNaFila, somar, POSE_NEUTRA, type ChaveDePose, type PoseLivre } from '../../characters/poseLivre';

/*
 * A COREOGRAFIA DA VALSA NO GELO (`docs/NATAL.md` §5.11, parte 3): o pedido do Renan — "animações muito fluidas, muito
 * bonitas… pode ter um momento engraçado no meio".
 *
 * Tudo aqui é uma CONTA do relógio da dança (`C`, em segundos): onde cada um está, para onde olha e a pose do corpo
 * inteiro (`characters/poseLivre.ts`). Nada de three.js, nada de jogo — a cena (`dancaNoGelo.ts`) põe isto no mundo, e o
 * teste sem navegador (`scripts/dancaNoGelo.mjs`) varre o relógio inteiro atrás de tranco.
 *
 * O REFERENCIAL DO PAR: a âncora anda pela volta do lago; `+Z` é para onde o par desliza, `+X` é para FORA da volta.
 * O `giro` de cada um é dentro dele (0 olha para a frente; positivo vira para o `+X`). O Renan conduz (é o mais alto, o
 * que segura na cintura na dança lenta) — pelo NOME, não por quem está jogando.
 *
 *  1. A ENTRADA: os dois parados de mãos dadas, de cabeça baixa; os holofotes acendem neles; um olha para o outro.
 *  2. LADO A LADO: as remadas juntas, a curva deitada, o braço de fora subindo (o port de bras).
 *  3. A VALSA: de frente, no abraço de valsa, girando duas voltas enquanto a volta do lago continua.
 *  4. A ESPIRAL: o Ari de perna no alto (o arabesco), o Renan segurando a mão; depois os dois juntos, espelhados.
 *  5. A PIRUETA A DOIS: as quatro mãos dadas, deitados para trás, seis voltas que aceleram e desaceleram.
 *  6. O SALTO LANÇADO: o Renan lança o Ari, três voltas no ar em câmera lenta, o pouso perfeito… e o Renan, levado
 *     pelo embalo, gira como pião, sacode os braços e cai sentado, deslizando de costas. (O MOMENTO ENGRAÇADO.) O Ari
 *     volta, estende as mãos, puxa ele de pé — e ele faz o "tchan", como se fosse de propósito.
 *  7. O AVIÃO: agora sim, ele levanta o Ari no colo, deitada no ar, e gira duas voltas.
 *  8. O FINAL: o Ari põe o pé no gelo, dá a voltinha por baixo do braço dele e cai no MERGULHO, o Renan debruçado.
 *     Depois os dois de pé, de frente para a plateia, a reverência.
 */

/** um dos dois, no referencial do par */
export interface CorpoNaDanca {
  x: number;
  y: number;
  z: number;
  giro: number;
  pose: PoseLivre;
}

export interface EstadoDaDanca {
  renan: CorpoNaDanca;
  ari: CorpoNaDanca;
  /** a velocidade da âncora na volta do lago (m/s) */
  velocidade: number;
  /** 0 a 1: o quanto as lâminas raspam o gelo agora (a neve que levanta) */
  raspa: number;
  /**
   * As mãos dadas (0 a 1, a cena junta as mãos de verdade pelo `maosDadasNaCena`): `dentro` é a esquerda dele na
   * direita dela (lado a lado, na valsa, na espiral, na voltinha e na reverência); `fora`, a direita dele na esquerda
   * dela (as quatro mãos da pirueta e do puxão)
   */
  maos: { dentro: number; fora: number };
}

/** as paradas do relógio para a conversa (a cena para ali e fala) */
export const PAUSA_DO_TOMBO = 49.8;
/** o fim da coreografia (os dois agradecendo, parados) */
export const FIM_DA_DANCA = 72.6;

/** os momentos (o teste fotografa cada um; a cena dispara os sons e a câmera por eles) */
export const MARCOS_DA_DANCA = {
  luzes: 0.4,
  olhar: 4.6,
  remada: 8.5,
  portDeBras: 14.4,
  valsa: 21.0,
  espiral: 30.0,
  espiralADois: 33.2,
  pirueta: 39.4,
  preparo: 44.4,
  lancamento: 45.4,
  noAr: 45.75,
  pouso: 46.35,
  moinho: 46.8,
  tombo: 47.45,
  deslizando: 48.4,
  susto: PAUSA_DO_TOMBO,
  volta: 51.3,
  puxa: 53.0,
  tchan: 54.2,
  retoma: 56.4,
  aviao: 60.5,
  voltinha: 64.8,
  mergulho: 67.4,
  reverencia: 71.8,
} as const;

/** os três momentos de acertar o tempo (o brilho): o pico da pirueta, a hora do lançamento e o mergulho */
export const BRILHOS_DA_DANCA = [39.6, 45.0, 66.4] as const;

/** o tempo da cena: a câmera lenta do salto lançado (o relógio anda 0,38 do normal no ar) */
export function ritmoDaDanca(C: number): number {
  const entra = suave(entre(C, 45.05, 45.3)), sai = suave(entre(C, 46.05, 46.45));
  return 1 - 0.62 * entra * (1 - sai);
}

// ------------------------------------------------------------------------------------------ contas pequenas
const suave = (u: number): number => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};
const entre = (C: number, a: number, b: number): number => Math.max(0, Math.min(1, (C - a) / (b - a)));
const PI = Math.PI;

/** uma fila de números no tempo, pela mesma conta das poses (Hermite que não passa do ponto) */
type Fila = ReadonlyArray<readonly [number, number]>;
function naFila(f: Fila, t: number): number {
  if (t <= f[0][0]) return f[0][1];
  const n = f.length;
  if (t >= f[n - 1][0]) return f[n - 1][1];
  let i = 0;
  while (i + 1 < n && t >= f[i + 1][0]) i++;
  const incl = (j: number): number => {
    if (j <= 0 || j >= n - 1) return 0;
    const a = f[j][1] - f[j - 1][1], b = f[j + 1][1] - f[j][1];
    if (a * b <= 0) return 0;
    // Fritsch–Carlson: no máximo 3× a reta de cada lado, para a curva nunca passar da chave
    const m = (f[j + 1][1] - f[j - 1][1]) / (f[j + 1][0] - f[j - 1][0]);
    const teto = 3 * Math.min(Math.abs(a / (f[j][0] - f[j - 1][0])), Math.abs(b / (f[j + 1][0] - f[j][0])));
    return Math.sign(m) * Math.min(Math.abs(m), teto);
  };
  const d = f[i + 1][0] - f[i][0];
  const u = (t - f[i][0]) / d, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * f[i][1] + (u3 - 2 * u2 + u) * d * incl(i) + (-2 * u3 + 3 * u2) * f[i + 1][1] + (u3 - u2) * d * incl(i + 1);
}

/**
 * A rampa de giro: de 0 a 1 com a velocidade subindo em `a` (fração do tempo), constante no meio e descendo no fim —
 * as voltas da valsa, da pirueta e do avião não arrancam nem freiam de uma vez.
 */
function rampa(u: number, a: number): number {
  const k = Math.max(0, Math.min(1, u));
  const v = 1 / (1 - a); // a velocidade do meio, para a área dar 1
  if (k < a) return (v * k * k) / (2 * a);
  if (k > 1 - a) { const r = 1 - k; return 1 - (v * r * r) / (2 * a); }
  return v * (k - a / 2);
}

/** o giro mais perto de `alvo` que é igual a `g` (para misturar dois giros sem dar voltas de mais) */
const desenrolar = (g: number, alvo: number): number => g + Math.round((alvo - g) / (2 * PI)) * 2 * PI;

// ------------------------------------------------------------------------------------------ as poses
/** metade da distância lado a lado (mãos dadas no meio) e de frente (o abraço de valsa) */
const LADO = 0.42, FRENTE = 0.34;

// o Renan fica no +X (fora da volta): a mão de DENTRO dele é a E; a do Ari, a D
const PRONTO_R = pose({ tronco: { frente: 0.16 }, cabeca: { frente: -0.05 }, bracoE: { frente: 0.12, abre: 0.5 }, bracoD: { frente: 0.25, abre: 0.55 } });
const PRONTO_A = espelhar(PRONTO_R);
const CABECA_BAIXA_R = pose({ tronco: { frente: 0.06 }, cabeca: { frente: 0.45 }, olhos: 0.55, bracoE: { frente: 0.08, abre: 0.5 }, bracoD: { abre: 0.14 } });
const OLHAR_R = pose({ tronco: { frente: 0.08 }, cabeca: { frente: -0.06, torce: -0.6, lado: -0.08 }, bracoE: { frente: 0.1, abre: 0.5 }, bracoD: { abre: 0.2 } });

/** a remada: a perna de empurrar sai para trás e para fora, o corpo pende para a de apoio (por cima da pose) */
function remada(fase: number, forca: number): PoseLivre {
  const s = Math.sin(2 * PI * fase);
  const d = s > 0 ? s * s : 0, e = s < 0 ? s * s : 0;
  return delta({
    tronco: { lado: (e - d) * 0.07 * forca, frente: 0.06 * forca },
    pernaD: { frente: -0.45 * d * forca, abre: 0.3 * d * forca },
    pernaE: { frente: -0.45 * e * forca, abre: 0.3 * e * forca },
    cabeca: { lado: (d - e) * 0.03 * forca },
    sobe: -0.012 * (d + e) * forca,
  });
}

// a valsa: o Renan no +X olhando para o −X; a mão E dele e a D do Ari dadas, abertas para o lado (o mesmo lado do
// mundo para os dois); a outra dele nas costas dela, a outra dela no ombro dele
const VALSA_R = pose({
  tronco: { frente: -0.05 }, cabeca: { frente: -0.06, lado: 0.08 },
  bracoE: { frente: 0.3, abre: 0.95, torce: 0.55 }, bracoD: { frente: 1.25, abre: -0.2 },
});
const VALSA_A = pose({
  tronco: { frente: -0.04 }, cabeca: { frente: -0.16, lado: -0.1 },
  bracoD: { frente: 0.3, abre: 0.95, torce: 0.55 }, bracoE: { frente: 1.6, abre: -0.16 },
});

// a espiral (o arabesco): a perna de fora no alto atrás, o tronco deitado para a frente, o braço de fora em asa
const ESPIRAL_A = pose({
  tronco: { frente: 1.05, lado: 0.06 }, cabeca: { frente: -0.95 },
  pernaE: { frente: -1.5, abre: 0.1 },
  bracoE: { abre: 1.5, torce: 0.3 }, bracoD: { frente: 0.2, abre: 0.75 },
});
const ESPIRAL_R = espelhar(ESPIRAL_A);
/** o Renan segurando a mão dela na espiral, em pé */
const SEGURA_ESPIRAL_R = pose({ tronco: { frente: 0.12, lado: -0.05 }, cabeca: { torce: -0.35, frente: 0.1 }, bracoE: { frente: 0.15, abre: 0.62 }, bracoD: { frente: 0.35, abre: 1.2 } });

// a pirueta: as quatro mãos dadas para a frente, deitados para trás
const PIRUETA_R = pose({ tronco: { frente: -0.28 }, cabeca: { frente: -0.18 }, bracoE: { frente: 1.42, abre: 0.25 }, bracoD: { frente: 1.42, abre: 0.25 } });
const PIRUETA_A = pose({ tronco: { frente: -0.32 }, cabeca: { frente: -0.2 }, bracoE: { frente: 1.45, abre: 0.25 }, bracoD: { frente: 1.45, abre: 0.25 } });
/** no pico, a perna solta sai para a frente e os olhos fecham (felizes e tontos) */
const PICO = delta({ pernaE: { frente: 0.45, abre: 0.15 }, olhos: 0.4, tronco: { frente: -0.06 } });

// o salto lançado
const PREPARO_R = pose({ tronco: { frente: 0.3 }, bracoE: { frente: 1.1, abre: 0.02 }, bracoD: { frente: 1.1, abre: 0.02 }, pernaD: { frente: -0.4, abre: 0.1 } });
const LANCOU_R = pose({ tronco: { frente: 0.05 }, cabeca: { frente: -0.3 }, bracoE: { frente: 2.4, abre: 0.3 }, bracoD: { frente: 2.4, abre: 0.3 } });
const PREPARO_A = pose({ tronco: { frente: 0.25 }, bracoE: { frente: 1.0, abre: -0.48 }, bracoD: { frente: 1.0, abre: -0.48 }, pernaE: { frente: -0.25, abre: 0.05 } });
const NO_AR_A = pose({ cabeca: { frente: 0.05 }, olhos: 0.3, bracoE: { frente: 1.3, abre: -0.62 }, bracoD: { frente: 1.3, abre: -0.62 }, pernaE: { frente: 0.1, abre: -0.08 }, pernaD: { frente: -0.06, abre: -0.05 } });
const POUSO_A = pose({ tronco: { frente: 0.3 }, cabeca: { frente: -0.4 }, bracoE: { frente: 0.35, abre: 1.45 }, bracoD: { frente: 0.35, abre: 1.45 }, pernaE: { frente: -1.0, abre: 0.3 } });
const OLHA_PRA_TRAS_A = pose({ tronco: { frente: 0.1, torce: 0.35 }, cabeca: { torce: 1.1, frente: -0.05 }, bracoE: { frente: 0.3, abre: 0.9 }, bracoD: { frente: 0.3, abre: 0.9 } });
const MAOS_NA_BOCA_A = pose({ tronco: { frente: -0.08 }, cabeca: { frente: 0.05 }, bracoE: { frente: 2.3, abre: -0.36 }, bracoD: { frente: 2.3, abre: -0.36 } });
const ESTENDE_A = pose({ tronco: { frente: 0.28 }, cabeca: { frente: 0.15 }, bracoE: { frente: 1.2, abre: 0.1 }, bracoD: { frente: 1.2, abre: 0.1 } });
const PUXA_A = pose({ tronco: { frente: -0.22 }, cabeca: { frente: 0.05 }, bracoE: { frente: 1.32, abre: 0.1 }, bracoD: { frente: 1.32, abre: 0.1 }, pernaD: { frente: 0.35 } });
const PALMAS_A = pose({ tronco: { frente: 0.04 }, cabeca: { frente: -0.08, lado: 0.12 }, bracoE: { frente: 1.4, abre: -0.36 }, bracoD: { frente: 1.4, abre: -0.36 } });
/** o tombo: sentado no gelo, as pernas para o alto, as mãos atrás, tonto */
const SENTADO_R = pose({
  tronco: { frente: -0.5 }, cabeca: { frente: 0.18, lado: 0.15 }, olhos: 0.75, sobe: 0.04,
  pernaE: { frente: 1.35, abre: 0.2 }, pernaD: { frente: 1.28, abre: 0.25 },
  bracoE: { frente: -0.75, abre: 0.42 }, bracoD: { frente: -0.75, abre: 0.42 },
});
const SENTADO_ESTENDE_R = pose({
  tronco: { frente: -0.3 }, cabeca: { frente: -0.2 }, sobe: 0.04,
  pernaE: { frente: 1.3, abre: 0.2 }, pernaD: { frente: 1.25, abre: 0.22 },
  bracoE: { frente: 1.65, abre: 0.12 }, bracoD: { frente: 1.65, abre: 0.12 },
});
const LEVANTA_R = pose({ tronco: { frente: 0.25 }, cabeca: { frente: -0.1 }, bracoE: { frente: 1.35, abre: 0.1 }, bracoD: { frente: 1.35, abre: 0.1 }, pernaE: { frente: 0.2 } });
// (os braços em V para os lados, e não para a frente: para a frente eles passavam na frente do rosto)
const TCHAN_R = pose({ tronco: { lado: 0.08, frente: -0.05 }, cabeca: { frente: -0.1, lado: 0.12 }, olhos: 0.45, bracoE: { frente: 0.35, abre: 2.25 }, bracoD: { frente: 0.35, abre: 2.25 }, pernaE: { frente: -0.3, abre: 0.15 } });

// o avião: ela deitada no ar, de asas abertas; ele segurando pela cintura, um tico para trás (o contrapeso)
const SEGURA_R = pose({ tronco: { frente: -0.12 }, cabeca: { frente: 0.1 }, bracoE: { frente: 1.3, abre: -0.12 }, bracoD: { frente: 1.3, abre: -0.12 }, pernaD: { frente: 0.1 } });
const AVIAO_A = pose({
  noAr: 1, sobe: 0.98, olhos: 0.1,
  tronco: { frente: 1.45 }, cabeca: { frente: -1.1 },
  pernaE: { frente: -1.62, abre: 0.28 }, pernaD: { frente: -1.5, abre: 0.1 },
  bracoE: { abre: 1.5, torce: 0.35 }, bracoD: { abre: 1.5, torce: 0.35 },
});
const DE_FRENTE_A = pose({ tronco: { frente: 0.05 }, cabeca: { frente: -0.18 }, bracoE: { frente: 1.1, abre: -0.05 }, bracoD: { frente: 1.1, abre: -0.05 } });

// o final: a voltinha por baixo do braço, o mergulho e a reverência
const BRACO_ALTO_R = pose({ tronco: { frente: 0.02 }, cabeca: { frente: -0.2 }, bracoD: { frente: 2.75, abre: 0.15 }, bracoE: { frente: 0.3, abre: 0.6 } });
const VOLTINHA_A = pose({ cabeca: { frente: -0.15 }, bracoE: { frente: 2.9, abre: 0.1 }, bracoD: { frente: 0.2, abre: 0.85 } });
const MERGULHO_A = pose({
  // deitada para trás no braço dele, o rosto virado para a plateia (para o lado do braço solto, o de fora da volta)
  tronco: { frente: -0.9, lado: 0.1 }, cabeca: { frente: -0.1, torce: -0.85 }, olhos: 0.35,
  pernaD: { frente: 0.75, abre: 0.1 },
  bracoE: { frente: 0.6, abre: 1.7 }, bracoD: { frente: 1.7, abre: -0.2 },
});
const MERGULHO_R = pose({
  tronco: { frente: 0.5 }, cabeca: { frente: 0.35 }, olhos: 0.25,
  pernaD: { frente: -0.5, abre: 0.1 },
  bracoD: { frente: 1.45, abre: -0.2 }, bracoE: { frente: 0.45, abre: 1.35, torce: 0.2 },
});
const DE_PE_R = pose({ tronco: { frente: 0.02 }, bracoE: { frente: 0.1, abre: 0.5 }, bracoD: { abre: 0.3 } });
const DE_PE_A = espelhar(DE_PE_R);
const REVERENCIA_R = pose({ tronco: { frente: 0.55 }, cabeca: { frente: 0.2 }, bracoE: { frente: 0.15, abre: 0.45 }, bracoD: { frente: 0.9, abre: -0.35 }, pernaD: { frente: -0.25 } });
const REVERENCIA_A = pose({ tronco: { frente: 0.35 }, cabeca: { frente: 0.25 }, bracoE: { frente: 0.25, abre: 0.75 }, bracoD: { frente: 0.12, abre: 0.5 }, pernaE: { frente: -0.4, abre: -0.15 } });

// ------------------------------------------------------------------------------------------ a velocidade da âncora
const VELOCIDADE: Fila = [
  [0, 0], [6.2, 0], [8.5, 1.9], [13, 2.1], [16.8, 2.0], [18.5, 1.5], [26.5, 1.5], [28.5, 1.8], [34.2, 1.8], [36.4, 0],
  [42.2, 0], [43.8, 1.7], [44.9, 2.0], [46.4, 1.7], [48.6, 0.35], [49.4, 0], [55.0, 0], [57.6, 1.6], [58.8, 1.3],
  [59.4, 0.5], [62.9, 0.5], [64.0, 0],
];

// ------------------------------------------------------------------------------------------ as fases
type Dupla = { renan: CorpoNaDanca; ari: CorpoNaDanca };
const corpo = (x: number, z: number, giro: number, p: PoseLivre, y = 0): CorpoNaDanca => ({ x, y, z, giro, pose: p });

/** 1. a entrada, parados de mãos dadas */
const FILA_ENTRADA_R: ChaveDePose[] = [
  { t: 0, p: CABECA_BAIXA_R }, { t: 3.4, p: CABECA_BAIXA_R }, { t: 4.6, p: OLHAR_R }, { t: 5.6, p: OLHAR_R }, { t: 6.6, p: PRONTO_R },
];
const FILA_ENTRADA_A: ChaveDePose[] = FILA_ENTRADA_R.map((k) => ({ t: k.t + (k.t > 3 && k.t < 6 ? 0.25 : 0), p: espelhar(k.p) }));
function entrada(C: number): Dupla {
  return {
    renan: corpo(LADO, 0, 0, poseNaFila(FILA_ENTRADA_R, C)),
    ari: corpo(-LADO, 0, 0, poseNaFila(FILA_ENTRADA_A, C)),
  };
}

/** 2. lado a lado: as remadas, a curva e o port de bras */
function ladoALado(C: number): Dupla {
  const forca = suave(entre(C, 6.6, 7.8)) * (1 - suave(entre(C, 16.3, 17.4)));
  const fase = (C - 6.6) / 1.45;
  // os dois deitam para dentro da volta (−X)
  const curva = delta({ tronco: { lado: -0.07 * forca } });
  // o braço de fora sobe devagar e desce, os olhos acompanhando a mão
  const port = Math.sin(PI * entre(C, 13.4, 16.4));
  const braco = (lado: 'E' | 'D'): PoseLivre => delta({
    [lado === 'D' ? 'bracoD' : 'bracoE']: { frente: 0.25 * port, abre: 1.75 * port },
    cabeca: { torce: (lado === 'D' ? 0.35 : -0.35) * port, frente: -0.25 * port },
  });
  const r = somar(somar(somar(PRONTO_R, remada(fase, forca)), curva), braco('D'), 1);
  const a = somar(somar(somar(PRONTO_A, remada(fase, forca)), curva), braco('E'), 1);
  return { renan: corpo(LADO, 0, 0, r), ari: corpo(-LADO, 0, 0, a) };
}

/** o ângulo das duas voltas da valsa */
const voltasDaValsa = (C: number): number => 4 * PI * rampa(entre(C, 17.4, 27.0), 0.16);

/** 3. a valsa: de frente, girando enquanto deslizam */
function valsa(C: number): Dupla {
  const psi = voltasDaValsa(C);
  const c = Math.cos(psi), s = Math.sin(psi);
  // o sobe e desce da valsa (o "um" de cada compasso mais alto) e a perna solta deslizando
  const t = (C - 17.4) / 2.05;
  const ondula = delta({ sobe: 0.0125 * (1 + Math.sin(2 * PI * t)), pernaE: { frente: -0.18 * Math.max(0, Math.sin(PI * t)) }, pernaD: { frente: -0.18 * Math.max(0, -Math.sin(PI * t)) } });
  return {
    renan: corpo(FRENTE * c, FRENTE * s, -PI / 2 - psi, somar(VALSA_R, ondula)),
    ari: corpo(-FRENTE * c, -FRENTE * s, PI / 2 - psi, somar(VALSA_A, ondula)),
  };
}

/** 4. a espiral */
const FILA_ESPIRAL_R: ChaveDePose[] = [
  { t: 27.0, p: PRONTO_R }, { t: 28.6, p: SEGURA_ESPIRAL_R }, { t: 31.6, p: SEGURA_ESPIRAL_R }, { t: 32.8, p: ESPIRAL_R },
  { t: 34.2, p: ESPIRAL_R }, { t: 35.3, p: PRONTO_R },
];
const FILA_ESPIRAL_A: ChaveDePose[] = [
  { t: 27.0, p: PRONTO_A }, { t: 29.0, p: ESPIRAL_A }, { t: 34.2, p: ESPIRAL_A }, { t: 35.3, p: PRONTO_A },
];
function espiral(C: number): Dupla {
  // o Ari um tico à frente (a perna dela no alto passa atrás da mão dele)
  const frente = 0.22 * suave(entre(C, 27.4, 28.8)) * (1 - suave(entre(C, 34.2, 35.3)));
  return {
    renan: corpo(LADO, -0.05, 0, somar(poseNaFila(FILA_ESPIRAL_R, C), delta({ tronco: { lado: -0.06 } }))),
    ari: corpo(-LADO, frente, 0, somar(poseNaFila(FILA_ESPIRAL_A, C), delta({ tronco: { lado: -0.06 } }))),
  };
}

/**
 * 5. a pirueta a dois: SEIS voltas, a velocidade subindo de 36,6 a 38,8, inteira até 40,4 e caindo até 42,2 (a conta
 * de cada trecho é a área do trapézio, para as seis voltas fecharem certinho)
 */
const VOLTAS_DA_PIRUETA = 6 * 2 * PI;
function anguloDaPirueta(C: number): number {
  const a = 36.6, b = 38.8, c = 40.4, d = 42.2;
  const w = VOLTAS_DA_PIRUETA / ((b - a) / 2 + (c - b) + (d - c) / 2);
  if (C <= a) return 0;
  if (C <= b) { const u = C - a; return (w * u * u) / (2 * (b - a)); }
  const ab = (w * (b - a)) / 2;
  if (C <= c) return ab + w * (C - b);
  const bc = ab + w * (c - b);
  if (C <= d) { const u = C - c; return bc + w * u - (w * u * u) / (2 * (d - c)); }
  return VOLTAS_DA_PIRUETA;
}
function pirueta(C: number): Dupla {
  const psi = anguloDaPirueta(C);
  const forte = suave(entre(C, 37.6, 38.8)) * (1 - suave(entre(C, 40.4, 41.8)));
  const r = 0.335 + 0.05 * forte;
  const c = Math.cos(psi), s = Math.sin(psi);
  return {
    renan: corpo(r * c, r * s, -PI / 2 - psi, somar(PIRUETA_R, PICO, forte)),
    ari: corpo(-r * c, -r * s, PI / 2 - psi, somar(PIRUETA_A, espelhar(PICO), forte)),
  };
}

/** 6. o salto lançado e o tombo (o momento engraçado) */
const T_LANCA = 45.0, T_POUSO = 46.35;
const FILA_SALTO_A: ChaveDePose[] = [
  { t: 42.2, p: PIRUETA_A }, { t: 43.6, p: PRONTO_A }, { t: 44.3, p: PREPARO_A }, { t: 44.85, p: PREPARO_A },
  { t: 45.12, p: NO_AR_A }, { t: 46.15, p: NO_AR_A }, { t: 46.45, p: POUSO_A }, { t: 48.4, p: POUSO_A },
  { t: 48.9, p: OLHA_PRA_TRAS_A }, { t: 49.5, p: MAOS_NA_BOCA_A }, { t: PAUSA_DO_TOMBO, p: MAOS_NA_BOCA_A },
  { t: 50.5, p: PRONTO_A }, { t: 52.2, p: ESTENDE_A }, { t: 52.6, p: ESTENDE_A }, { t: 53.3, p: PUXA_A },
  { t: 53.9, p: PALMAS_A }, { t: 54.9, p: PALMAS_A }, { t: 55.8, p: PRONTO_A },
];
const FILA_SALTO_R: ChaveDePose[] = [
  { t: 42.2, p: PIRUETA_R }, { t: 43.6, p: PRONTO_R }, { t: 44.3, p: PREPARO_R }, { t: 44.95, p: PREPARO_R },
  { t: 45.35, p: LANCOU_R }, { t: 45.8, p: LANCOU_R },
  // (de 45,8 a 47,3 o moinho manda: ver `tombo`)
  { t: 47.3, p: SENTADO_R }, { t: 51.6, p: SENTADO_R }, { t: 52.4, p: SENTADO_ESTENDE_R }, { t: 52.7, p: SENTADO_ESTENDE_R },
  { t: 53.5, p: LEVANTA_R }, { t: 54.0, p: TCHAN_R }, { t: 54.9, p: TCHAN_R }, { t: 55.8, p: PRONTO_R },
];
/** o moinho: os braços rodando, o corpo balançando — de 45,8 até a queda em 47,3 */
function moinho(C: number): PoseLivre {
  const t = C - 45.8;
  return pose({
    tronco: { frente: -0.08 - 0.12 * entre(C, 46.6, 47.2), lado: 0.28 * Math.sin(t * 7) },
    cabeca: { lado: -0.2 * Math.sin(t * 7), frente: -0.15 }, olhos: 0.2,
    bracoE: { frente: 1.7 + 1.35 * Math.sin(t * 11), abre: 0.75 },
    bracoD: { frente: 1.7 + 1.35 * Math.sin(t * 11 + PI), abre: 0.75 },
    pernaE: { frente: 0.35 * Math.sin(t * 6.5), abre: 0.18 }, pernaD: { frente: -0.25 * Math.sin(t * 6.5), abre: 0.18 },
  });
}
const POS_SALTO_A = {
  // levantado ele, ela dá um passo para o LADO e se vira para a plateia batendo palmas: o tchan é dele, e ela o apresenta
  x: [[42.2, -FRENTE], [43.6, 0], [53.55, 0], [54.15, -0.72], [55.0, -0.72], [57.2, -LADO]] as Fila,
  z: [[42.2, 0], [43.6, 0.3], [T_LANCA, 0.3], [T_POUSO, 1.75], [PAUSA_DO_TOMBO, 1.75], [52.2, -1.82], [53.55, -1.86], [54.15, -2.2], [55.0, -2.2], [57.2, 0]] as Fila,
  // três voltas no ar; depois meia volta para olhar para trás; depois meia volta para a frente (de lado para ele) e reta
  giro: [[42.2, PI / 2], [43.6, 0], [T_LANCA + 0.05, 0], [46.25, 6 * PI], [48.7, 6 * PI], [49.6, 7 * PI], [53.55, 7 * PI], [54.15, 8 * PI + 0.55], [54.9, 8 * PI + 0.55], [56.0, 8 * PI]] as Fila,
};
const POS_SALTO_R = {
  x: [[42.2, FRENTE], [43.6, 0], [55.0, 0], [57.2, LADO]] as Fila,
  z: [[42.2, 0], [43.6, -0.3], [T_LANCA, -0.3], [45.4, -0.42], [46.0, -0.9], [47.0, -1.6], [47.4, -1.85], [48.4, -2.2], [49.4, -2.38], [PAUSA_DO_TOMBO, -2.4], [55.0, -2.4], [57.2, 0]] as Fila,
  // o pião: duas voltas embaladas, e sentado o corpo ainda roda um tico e volta
  giro: [[42.2, -PI / 2], [43.6, 0], [45.3, 0], [46.95, 4 * PI], [47.6, 4 * PI + 0.35], [48.6, 4 * PI - 0.2], [49.4, 4 * PI], [55.0, 4 * PI], [56.0, 4 * PI]] as Fila,
};
function saltoETombo(C: number): Dupla {
  const voo = entre(C, T_LANCA, T_POUSO);
  const y = C > T_LANCA && C < T_POUSO ? 4 * 1.15 * voo * (1 - voo) : 0;
  let poseR = poseNaFila(FILA_SALTO_R, C);
  // o moinho entra e sai por mistura (os braços rodando não podem começar nem acabar de uma vez)
  const peso = suave(entre(C, 45.75, 46.05)) * (1 - suave(entre(C, 46.85, 47.4)));
  if (peso > 0) poseR = misturar(poseR, moinho(C), peso);
  // a remadinha de volta do Ari até ele
  const voltando = suave(entre(C, 50.3, 50.8)) * (1 - suave(entre(C, 51.8, 52.2)));
  const poseA = somar(poseNaFila(FILA_SALTO_A, C), remada((C - 50.3) / 0.9, voltando));
  return {
    renan: corpo(naFila(POS_SALTO_R.x, C), naFila(POS_SALTO_R.z, C), naFila(POS_SALTO_R.giro, C), poseR),
    ari: corpo(naFila(POS_SALTO_A.x, C), naFila(POS_SALTO_A.z, C), naFila(POS_SALTO_A.giro, C), poseA, y),
  };
}

/** 7. o avião: duas voltas com ela no colo */
const T_SOBE = 58.5, T_GIRA = 59.4, T_GIROU = 62.9, T_DESCE = 64.0;
const voltasDoAviao = (C: number): number => 4 * PI * rampa(entre(C, T_GIRA, T_GIROU), 0.22);
const FILA_AVIAO_R: ChaveDePose[] = [
  { t: 56.0, p: PRONTO_R }, { t: 57.6, p: PREPARO_R }, { t: T_SOBE, p: SEGURA_R }, { t: T_DESCE - 0.3, p: SEGURA_R }, { t: T_DESCE + 0.3, p: BRACO_ALTO_R },
];
const FILA_AVIAO_A: ChaveDePose[] = [
  { t: 56.0, p: PRONTO_A }, { t: 57.6, p: PRONTO_A }, { t: T_SOBE - 0.3, p: DE_FRENTE_A }, { t: T_GIRA, p: AVIAO_A },
  { t: T_GIROU, p: AVIAO_A }, { t: T_DESCE, p: DE_FRENTE_A },
];
function aviao(C: number): Dupla {
  const psi = voltasDoAviao(C);
  // ela vai para a frente dele (de 57,2 a 58,5) e fica a 0,45 enquanto gira
  const chega = suave(entre(C, 56.6, 58.2));
  const raio = 0.45 * chega;
  const ax = -LADO * (1 - chega) + raio * Math.sin(psi), az = raio * Math.cos(psi);
  const rx = LADO * (1 - chega);
  // o giro dela: para a frente (0), depois de lado no colo (a tangente da volta: ψ + π/2), e no fim de frente para ele
  const giroA = naFila([[56.0, 8 * PI], [57.6, 8 * PI], [T_SOBE, 8 * PI + PI / 2], [T_DESCE, 8 * PI + PI]] as Fila, C) + psi;
  return {
    renan: corpo(rx, 0, psi + 8 * PI, poseNaFila(FILA_AVIAO_R, C)),
    ari: corpo(ax, az, giroA, poseNaFila(FILA_AVIAO_A, C)),
  };
}

/** 8. o final: a voltinha, o mergulho e a reverência (`giroDaPlateia`: para onde é a plateia, no referencial do par) */
const FILA_FINAL_R: ChaveDePose[] = [
  { t: 63.7, p: BRACO_ALTO_R }, { t: 65.6, p: BRACO_ALTO_R }, { t: 66.6, p: MERGULHO_R }, { t: 69.4, p: MERGULHO_R },
  { t: 70.6, p: DE_PE_R }, { t: 71.6, p: REVERENCIA_R }, { t: 72.4, p: REVERENCIA_R },
];
const FILA_FINAL_A: ChaveDePose[] = [
  { t: 64.0, p: DE_FRENTE_A }, { t: 64.4, p: VOLTINHA_A }, { t: 65.6, p: VOLTINHA_A }, { t: 66.6, p: MERGULHO_A },
  { t: 69.4, p: MERGULHO_A }, { t: 70.6, p: DE_PE_A }, { t: 71.6, p: REVERENCIA_A }, { t: 72.4, p: REVERENCIA_A },
];
function final(C: number, giroDaPlateia: number): Dupla {
  const fim = 4 * PI + 8 * PI; // onde o avião deixou o giro do Renan
  const plateia = desenrolar(giroDaPlateia, fim);
  // ela olha para ele (+π), dá uma volta inteira por baixo do braço e cai no mergulho; no fim os dois de pé para a plateia
  const giroA = naFila([[63.7, fim + PI], [64.3, fim + PI], [65.6, fim + 3 * PI], [69.6, fim + 3 * PI], [70.8, plateia + 2 * PI]] as Fila, C);
  const giroR = naFila([[63.7, fim], [69.6, fim], [70.8, plateia]] as Fila, C);
  const lado = suave(entre(C, 69.6, 70.8));
  // de frente (ela a 0,42 na frente dele) → lado a lado de frente para a plateia (o par gira junto: o lado é o +X dela)
  const sx = Math.cos(plateia), sz = -Math.sin(plateia);
  // na voltinha ela sai um palmo para o lado do braço dele (gira por baixo dele, e não colada no rosto dele)
  const passo = suave(entre(C, 64.0, 64.4)) * (1 - suave(entre(C, 65.5, 66.2)));
  const ari = { x: lado * (-LADO * sx) + 0.2 * passo, z: 0.42 * (1 - lado) + lado * (-LADO * sz) };
  const renan = { x: lado * (LADO * sx), z: -0.1 * (1 - lado) + lado * (LADO * sz) };
  return {
    renan: corpo(renan.x, renan.z, giroR, poseNaFila(FILA_FINAL_R, C)),
    ari: corpo(ari.x, ari.z, giroA, poseNaFila(FILA_FINAL_A, C)),
  };
}

// ------------------------------------------------------------------------------------------ a fila das fases
/** [começo, fase, quanto tempo a fase anterior leva para dar lugar a ela] */
type Fase = readonly [number, (C: number, plateia: number) => Dupla, number];
const FASES: readonly Fase[] = [
  [0, entrada, 0],
  [6.6, ladoALado, 0.6],
  [16.9, valsa, 1.3],
  [26.8, espiral, 1.4],
  [35.2, pirueta, 1.6],
  [42.2, saltoETombo, 1.4],
  [56.0, aviao, 1.2],
  [63.7, final, 0.6],
];

const misturarCorpo = (a: CorpoNaDanca, b: CorpoNaDanca, k: number): CorpoNaDanca => ({
  x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k,
  giro: a.giro + (b.giro - a.giro) * k,
  pose: misturar(a.pose, b.pose, k),
});

/**
 * As voltas que cada fase herda da anterior: cada fase conta o giro do zero, e sem isto, na troca, o giro saltaria
 * de 12π para 0 (a mesma direção, mas quem amacia o giro daria seis voltas de ré). Medido no começo de cada troca,
 * pela volta inteira mais perto.
 */
const VOLTAS_HERDADAS: { renan: number; ari: number }[] = [{ renan: 0, ari: 0 }];
for (let n = 1; n < FASES.length; n++) {
  const t0 = FASES[n][0];
  const antes = FASES[n - 1][1](t0, 0), agora = FASES[n][1](t0, 0);
  const herda = (q: 'renan' | 'ari'): number => {
    const a = antes[q].giro + VOLTAS_HERDADAS[n - 1][q];
    return desenrolar(agora[q].giro, a) - agora[q].giro;
  };
  VOLTAS_HERDADAS.push({ renan: herda('renan'), ari: herda('ari') });
}
const comVoltas = (d: Dupla, n: number): Dupla => ({
  renan: { ...d.renan, giro: d.renan.giro + VOLTAS_HERDADAS[n].renan },
  ari: { ...d.ari, giro: d.ari.giro + VOLTAS_HERDADAS[n].ari },
});

/**
 * O ESTADO DA DANÇA no segundo `C` do relógio. `giroDaPlateia` é para onde fica a plateia no referencial do par na
 * hora da reverência (a cena sabe; a conta não).
 */
export function estadoDaDanca(C: number, giroDaPlateia = 0): EstadoDaDanca {
  let n = 0;
  while (n + 1 < FASES.length && C >= FASES[n + 1][0]) n++;
  const [t0, fn, borda] = FASES[n];
  let d = comVoltas(fn(C, giroDaPlateia), n);
  if (n > 0 && borda > 0 && C < t0 + borda) {
    const antes = comVoltas(FASES[n - 1][1](C, giroDaPlateia), n - 1);
    const k = suave((C - t0) / borda);
    d = { renan: misturarCorpo(antes.renan, d.renan, k), ari: misturarCorpo(antes.ari, d.ari, k) };
  }
  const velocidade = naFila(VELOCIDADE, C);
  // a neve das lâminas: deslizando forte, na pirueta, no pouso e no tombo
  const raspa = Math.min(1, velocidade / 2.2 + 0.9 * suave(entre(C, 37.6, 38.8)) * (1 - suave(entre(C, 40.4, 42))) +
    (C > T_POUSO && C < T_POUSO + 0.5 ? 1 : 0) + (C > 47.25 && C < 49.4 ? 0.8 : 0));
  return { renan: d.renan, ari: d.ari, velocidade, raspa, maos: { dentro: naFila(MAOS_DENTRO, C), fora: naFila(MAOS_FORA, C) } };
}

/** as mãos dadas no tempo: soltam para o salto, o tombo e o avião, e voltam para o puxão, a voltinha e o fim */
const MAOS_DENTRO: Fila = [
  [0, 1], [43.3, 1], [43.9, 0], [52.3, 0], [52.75, 1], [53.55, 1], [53.85, 0], [56.3, 0], [57.0, 1], [57.9, 1], [58.4, 0],
  [63.9, 0], [64.3, 1], [69.6, 1], [70.0, 0.4], [70.6, 1],
];
const MAOS_FORA: Fila = [[35.2, 0], [36.2, 1], [41.9, 1], [42.6, 0], [52.3, 0], [52.75, 1], [53.45, 1], [53.75, 0]];

/** a distância andada pela âncora até `C` (a conta da velocidade somada a cada centésimo de segundo, guardada) */
const PASSO = 0.01;
const ANDADO: number[] = [0];
for (let t = PASSO; t <= FIM_DA_DANCA + 1; t += PASSO) ANDADO.push(ANDADO[ANDADO.length - 1] + naFila(VELOCIDADE, t - PASSO / 2) * PASSO);
export function distanciaNaDanca(C: number): number {
  const i = Math.max(0, Math.min(ANDADO.length - 2, Math.floor(C / PASSO)));
  const k = Math.max(0, Math.min(1, C / PASSO - i));
  return ANDADO[i] + (ANDADO[i + 1] - ANDADO[i]) * k;
}

/** a pose de antes e de depois da dança (em pé, parados) — o teste confere que a dança começa e acaba nela */
export const POSE_DE_PE = POSE_NEUTRA;
