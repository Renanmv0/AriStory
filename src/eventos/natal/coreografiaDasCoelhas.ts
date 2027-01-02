/*
 * A COREOGRAFIA DE NATAL DAS COELHINHAS (docs/NATAL.md §5.15, pedido do Renan, 2026-12-18): "queria que as coelhinhas
 * tivessem realmente uma coreografia de natal, uma animação bem feita … quero que foque em deixar a animação da
 * coreografia bem fluida e bonita … a maioria da coreografia será só das coelhinhas, mas no final elas ensaiaram algo
 * com o Noel também".
 *
 * Tudo aqui é uma CONTA do relógio do show (`t`, em segundos, a 120 por minuto: um tempo a cada meio segundo): onde
 * cada uma está NO TABLADO, para onde olha e a pose do corpo inteiro. Nada de three.js, nada de jogo — a cena
 * (`apresentacaoDasCoelhas.ts`) põe isto no mundo, e o teste sem navegador (`scripts/coreografiaDasCoelhas.mjs`) varre
 * o relógio inteiro de 5 em 5 milésimos atrás de tranco, de esbarrão e de pé fora do tablado.
 *
 * O REFERENCIAL DO TABLADO: o meio dele no chão dele; `+Z` é a frente (a plateia), `+X` é o lado direito da tela na
 * câmera de sempre. O `giro` de cada uma é o do mundo dentro do tablado (0 olha para a plateia).
 *
 * POR QUE É FLUIDA: cada trecho (o "passo") é uma conta suave do relógio, e a troca de um passo para o outro é uma
 * MISTURA de meio segundo (as duas contas valem ao mesmo tempo, e o peso passa de uma para a outra pela curva suave).
 * As orelhas e os pompons chegam DEPOIS do corpo: elas olham o próprio passo um tico atrás no tempo (o atraso é a
 * mesma conta lida antes, e não uma mola — assim a foto de um instante parado é sempre a mesma).
 *
 *  1. DORMINDO (1 s): as três agachadas, abraçando os pompons, de cabeça baixa — três flocos dormindo.
 *  2. ACORDANDO em cânone: a Estrella, a Luna e a Sol pulam de pé uma de cada vez, com uma volta e o V no alto.
 *  3. OS SINOS: o passo de lado com os pompons balançando no alto como sinos, a cabeça e o quadril acompanhando.
 *  4. A ONDA: os braços em roda, uma depois da outra.
 *  5. A TROCA: saltitando para o triângulo.
 *  6. O FLOCO: a roda girando, as três viradas para fora com os braços abertos (as pontas do floco), cada uma dando a
 *     sua volta no meio do caminho.
 *  7. OS DESTAQUES: o salto da Sol, a pirueta dupla da Luna e a estrelinha da Estrella.
 *  8. A FILA DOS CHUTES, primeiro juntas e depois em onda.
 *  9. O CHAMADO: as três viram para a plateia e chamam o Noel — ele finge surpresa ("eu?"), corre e sobe no tablado.
 * 10. O TRENÓ: as três de renas, em fila, galopando em volta do tablado, e o Noel atrás segurando as rédeas.
 * 11. A ÁRVORE: o Noel no meio abre o leque — é a árvore —, a Sol e a Estrella "penduram" os pompons nele no tempo da
 *     música, e a Luna pula na frente dele de estrela aberta: a estrela da ponta.
 * 12. A PIRUETA DO NOEL (o engraçado): todo prosa, ele gira duas voltas de leque aberto… fica tonto, cambaleia, e as três
 *     tapam a cara. Ele senta no tablado de uma vez.
 * 13. O FINAL: elas pulam em volta dele na pose, ele levanta a asa de onde caiu, e os quatro agradecem.
 */

// ------------------------------------------------------------------------------------------ o tablado e o tempo
/** o tablado (as medidas que a peça, a cena e o teste usam) */
export const TABLADO = { largura: 4.6, fundo: 3.2, altura: 0.2 } as const;
/** onde quem dança pode pisar (o meio do corpo): a borda do tablado menos a folga do corpo */
export const PISO_DA_DANCA = { x: TABLADO.largura / 2 - 0.32, z: TABLADO.fundo / 2 - 0.3 } as const;
/** a batida (a música da apresentação é a mesma, `coreografia-das-coelhas`) */
export const BPM_DAS_COELHAS = 120;
const TEMPO = 60 / BPM_DAS_COELHAS;

export type Papel = 'luna' | 'sol' | 'estrella';
export const PAPEIS: readonly Papel[] = ['estrella', 'luna', 'sol'];

/** as partes, no relógio do show (o teste e a câmera leem daqui) */
export const PARTES = {
  dorme: 1.0, acorda: 2.6, sinos: 5.0, onda: 9.0, troca: 13.0, floco: 16.0, rumoAosDestaques: 20.0, destaques: 21.0,
  rumoAosChutes: 25.0, chutes: 26.0, chamado: 30.0, fila: 31.5, treno: 32.5, arvore: 37.5, pirueta: 41.4, tonto: 43.0,
  sentou: 44.6, final: 45.0, agradece: 47.5, levanta: 49.0,
} as const;
/** o fim (os quatro de pé, parados, na pose de sempre) */
export const FIM_DA_COREOGRAFIA = 50.2;

/** os momentos (a cena dispara som, brilho e corte de câmera neles; o teste fotografa cada um) */
export const MARCOS_DAS_COELHAS = {
  acordaEstrella: 2.8, acordaLuna: 3.3, acordaSol: 3.8,
  saltoDaSol: 21.83, piruetaDaLuna: 22.9, estrelinha: 24.05,
  surpresaDoNoel: 30.2, noelSobe: 32.05,
  enfeites: [38.5, 39.0, 39.5, 40.0] as readonly number[],
  estrela: 40.62, giraNoel: 41.6, tonto: 43.2, tombo: 44.75, tchan: 45.45, mesura: 47.8,
} as const;

// ------------------------------------------------------------------------------------------ contas pequenas
const PI = Math.PI;
const limita = (u: number): number => Math.max(0, Math.min(1, u));
/** de 0 a 1, devagar nas duas pontas (velocidade contínua) */
const suave = (u: number): number => { const k = limita(u); return k * k * (3 - 2 * k); };
/** a mesma, mais macia ainda (a aceleração também contínua): é a das viagens */
const macia = (u: number): number => { const k = limita(u); return k * k * k * (k * (6 * k - 15) + 10); };
const entre = (t: number, a: number, b: number): number => suave((t - a) / (b - a));
/** o sino de um gesto: 0 antes de `a`, sobe até 1 em `b`, fica, e desce de `c` a `d` */
const janela = (t: number, a: number, b: number, c: number, d: number): number => entre(t, a, b) * (1 - entre(t, c, d));
/** o quique: 0 nas batidas e 1 no meio, sem quina (sen²) */
const quique = (t: number, porSegundo: number): number => Math.sin(PI * porSegundo * t) ** 2;
/** o positivo de um seno, ao quadrado: um lado só, sem quina no zero */
const meiaOnda = (x: number): number => Math.max(0, x) ** 2;
/** o giro mais perto de `alvo` que é igual a `g` */
const desenrolar = (g: number, alvo: number): number => g + Math.round((alvo - g) / (2 * PI)) * 2 * PI;
/** de 0 a 1 com a velocidade subindo em `a` (fração do tempo), constante no meio e descendo no fim */
function rampa(u: number, a: number): number {
  const k = limita(u);
  const v = 1 / (1 - a);
  if (k < a) return (v * k * k) / (2 * a);
  if (k > 1 - a) { const r = 1 - k; return 1 - (v * r * r) / (2 * a); }
  return v * (k - a / 2);
}
/** o giro de -π a π (o que sai daqui; o teste compara pelo ângulo, e o motor gira o grupo direto) */
const embrulhar = (g: number): number => Math.atan2(Math.sin(g), Math.cos(g));

// ------------------------------------------------------------------------------------------ a pose (coelha)
/** os canais da pose de uma coelha, todos números (para misturar dois passos) */
const CANAIS = [
  'x', 'z', 'giro', 'y', 'agacha', 'frente', 'lado', 'rola', 'quadril',
  'bEa', 'bEf', 'bDa', 'bDf', 'pEa', 'pEf', 'pDa', 'pDf', 'cF', 'cL', 'cV', 'sacode', 'estica', 'olhos',
] as const;
type Canal = (typeof CANAIS)[number];
type Corpo = Record<Canal, number>;
type Parcial = Partial<Corpo>;

/**
 * A pose que a coelha veste (`CoelhaDaTorcida.danca`). Ângulos em radianos; distâncias no MUNDO (o tablado).
 * - `y`: quanto o grupo sobe acima do tablado (os pulos);
 * - `agacha` (0 a 1): os joelhos dobrando (as pernas vão para a frente e o corpo desce o que elas subiram);
 * - `frente`/`lado`: o tronco inclinando em volta do QUADRIL (as pernas ficam em pé); `rola`: a estrelinha, em volta do
 *   meio do corpo; `quadril`: o rebolado (o corpo de lado, em unidades do corpo);
 * - os braços: `abre` é o `rotation.z` sem o sinal do lado (0,45 em pé, 2,7 o V no alto, π reto para cima), `frente`
 *   o `rotation.x` (negativo levanta para a frente); as pernas igual, mas `frente` é medido contra o CHÃO (a cena
 *   desconta a inclinação do tronco);
 * - a cabeça (`frente` positivo olha para baixo, `lado` inclina, `vira` vira), as orelhas (o atraso), os pompons
 *   (`sacode`, `estica` — os 7 cm do braço curto no alto — e o `ritmo` do chacoalho) e os olhos (1 abertos).
 */
export interface PoseDeCoelhaNaDanca {
  x: number; z: number; giro: number; y: number;
  agacha: number; frente: number; lado: number; rola: number; quadril: number;
  bracos: [{ abre: number; frente: number }, { abre: number; frente: number }];
  pernas: [{ abre: number; frente: number }, { abre: number; frente: number }];
  cabeca: { frente: number; lado: number; vira: number };
  orelhas: { tras: number; lado: number; abre: number };
  sacode: number; estica: number; ritmo: number; olhos: number;
}

/** em pé, parada: a pose de sempre dela (o show começa e acaba nela) */
const REPOUSO: Corpo = {
  x: 0, z: 0, giro: 0, y: 0, agacha: 0, frente: 0, lado: 0, rola: 0, quadril: 0,
  bEa: 0.45, bEf: -0.3, bDa: 0.45, bDf: -0.3, pEa: 0, pEf: 0, pDa: 0, pDf: 0,
  cF: 0, cL: 0, cV: 0, sacode: 0, estica: 0, olhos: 1,
};
const V_ALTO: Parcial = { bEa: 2.7, bEf: -0.1, bDa: 2.7, bDf: -0.1, estica: 1, sacode: 0.7, cF: -0.15 };
const completo = (p: Parcial): Corpo => ({ ...REPOUSO, ...p });
function misturar(a: Corpo, b: Corpo, k: number): Corpo {
  const r = { ...a };
  for (const c of CANAIS) {
    // o giro vai pelo caminho curto (uma volta inteira de diferença é a mesma pose)
    const alvo = c === 'giro' || c === 'rola' ? desenrolar(b[c], a[c]) : b[c];
    r[c] = a[c] + (alvo - a[c]) * k;
  }
  return r;
}

interface Ponto { x: number; z: number; g: number }
/** o giro para olhar de `de` para `para` */
const olhar = (de: { x: number; z: number }, para: { x: number; z: number }): number => Math.atan2(para.x - de.x, para.z - de.z);

/** um passo: a pose inteira num instante (com x, z e giro) */
type Passo = (t: number) => Parcial;
/** a fila de passos de quem dança: o começo de cada um e a meia mistura da entrada dele */
type Fila<P> = ReadonlyArray<readonly [number, P, number?]>;
const MISTURA = 0.25;

function naFila<C>(fila: Fila<(t: number) => Partial<C>>, t: number, completar: (p: Partial<C>) => C, mix: (a: C, b: C, k: number) => C): C {
  let n = 0;
  while (n + 1 < fila.length && t >= fila[n + 1][0]) n++;
  const aqui = completar(fila[n][1](t));
  // a entrada deste passo (a mistura com o anterior)
  const meia = fila[n][2] ?? MISTURA;
  if (n > 0 && t < fila[n][0] + meia) {
    const k = suave((t - (fila[n][0] - meia)) / (2 * meia));
    return mix(completar(fila[n - 1][1](t)), aqui, k);
  }
  // a saída para o próximo
  if (n + 1 < fila.length) {
    const meiaProx = fila[n + 1][2] ?? MISTURA;
    if (t > fila[n + 1][0] - meiaProx) {
      const k = suave((t - (fila[n + 1][0] - meiaProx)) / (2 * meiaProx));
      return mix(aqui, completar(fila[n + 1][1](t)), k);
    }
  }
  return aqui;
}

// ------------------------------------------------------------------------------------------ os passos
const em = (p: Ponto, extra: Parcial = {}): Parcial => ({ x: p.x, z: p.z, giro: p.g, ...extra });
const parada = (p: Ponto, extra: Parcial = {}): Passo => () => em(p, extra);

/** três flocos dormindo: agachada, abraçando os pompons, de cabeça baixa e olho fechado, respirando */
const DORMINDO: Parcial = {
  agacha: 1, frente: 0.3, bEa: 0.18, bEf: -1.2, bDa: 0.18, bDf: -1.2, cF: 0.42, cL: 0.06, olhos: 0.1, sacode: 0,
};
const dormindo = (p: Ponto): Passo => (t) => em(p, { ...DORMINDO, frente: 0.3 + 0.03 * Math.sin(PI * t) });

/** acorda em `t0`: o pulinho com uma volta inteira, abrindo no V do alto, e o olho abrindo */
const acordar = (p: Ponto, t0: number): Passo => (t) => {
  const k = entre(t, t0, t0 + 0.5);
  const base = misturar(completo(em(p, DORMINDO)), completo(em(p, V_ALTO)), k);
  const u = (t - t0 - 0.05) / 0.5;
  const pulo = u > 0 && u < 1 ? 0.17 * 4 * u * (1 - u) : 0;
  const volta = 2 * PI * rampa((t - t0 - 0.02) / 0.55, 0.35);
  return {
    ...base, y: pulo, giro: p.g + volta, olhos: 0.1 + 0.9 * entre(t, t0 + 0.08, t0 + 0.28),
    sacode: 0.7 * entre(t, t0 + 0.3, t0 + 0.7), cF: base.cF - 0.12 * janela(t, t0 + 0.1, t0 + 0.35, t0 + 0.6, t0 + 1.0),
  };
};

/**
 * OS SINOS: o passo de lado (para a direita em dois tempos, para a esquerda em dois), o corpo deitando para o lado do
 * passo, os dois pompons no alto balançando juntos como sino (o do lado do passo desce, o outro passa da cabeça), o
 * quique em cada tempo, a cabeça inclinando um tico depois e a perna do passo abrindo.
 */
const sinos = (p: Ponto, t0: number, largura = 0.24): Passo => (t) => {
  const th = PI * (t - t0);
  const sw = Math.sin(th);
  return em(p, {
    x: p.x + largura * sw, giro: p.g + 0.12 * sw,
    y: 0.032 * quique(t - t0, 2), lado: -0.1 * sw, quadril: 0.025 * sw,
    bEa: 2.55 + 0.5 * sw, bDa: 2.55 - 0.5 * sw, bEf: -0.15, bDf: -0.15,
    pEa: 0.1 * (1 - sw) / 2, pDa: 0.1 * (1 + sw) / 2,
    cL: 0.2 * Math.sin(th - 0.5), cF: -0.08, sacode: 0.65, estica: 1,
  });
};

/** A ONDA: os dois braços em roda (de baixo, pela frente, até o alto, e de volta por trás), duas rodas, com `atraso` */
const onda = (p: Ponto, t0: number, atraso: number): Passo => (t) => {
  const th = PI * Math.max(0, t - t0 - atraso);
  const alto = (1 - Math.cos(th)) / 2;
  const a = 1.55 - 1.1 * Math.cos(th);
  const f = -0.3 - 0.5 * Math.sin(th);
  return em(p, {
    bEa: a, bDa: a, bEf: f, bDf: f, y: 0.03 * alto, frente: -0.06 * alto, cF: -0.18 * alto, cV: 0.1 * Math.sin(th),
    sacode: 0.25 + 0.5 * alto, estica: alto, quadril: 0.015 * Math.sin(2 * th),
  });
};

/**
 * SALTITANDO de um lugar a outro (o "skip"): o caminho é uma curva (de `de` a `para`, puxada por `meio`), a velocidade
 * macia nas pontas, um pulinho por tempo com a perna da vez dobrando para a frente, os braços em T balançando, e o
 * corpo virando um tico para onde vai (e voltando para o giro final na chegada).
 */
const saltitar = (de: Ponto, para: Ponto, t0: number, t1: number, meio?: { x: number; z: number }): Passo => {
  const m = meio ?? { x: (de.x + para.x) / 2, z: (de.z + para.z) / 2 };
  const naCurva = (u: number) => ({
    x: (1 - u) ** 2 * de.x + 2 * u * (1 - u) * m.x + u * u * para.x,
    z: (1 - u) ** 2 * de.z + 2 * u * (1 - u) * m.z + u * u * para.z,
  });
  const gPara = desenrolar(para.g, de.g);
  return (t) => {
    const lin = limita((t - t0) / (t1 - t0));
    const u = macia(lin);
    const p = naCurva(u);
    const q = naCurva(Math.min(1, u + 0.02));
    const ida = Math.hypot(q.x - p.x, q.z - p.z) > 1e-6 ? Math.atan2(q.x - p.x, q.z - p.z) : gPara;
    const base = de.g + (gPara - de.g) * u;
    // vira um tico para onde vai: a mistura é de DIREÇÕES (vetores), e não de ângulos — com o peso até 0,4 a soma nunca
    // zera, e o ângulo não pula quando a ida fica do lado oposto
    const w = 0.4 * Math.sin(PI * lin);
    const vx = (1 - w) * Math.sin(base) + w * Math.sin(ida), vz = (1 - w) * Math.cos(base) + w * Math.cos(ida);
    const giro = base + Math.atan2(Math.cos(base) * vx - Math.sin(base) * vz, Math.sin(base) * vx + Math.cos(base) * vz);
    const psi = 2 * PI * (t - t0);
    const en = entre(lin, 0, 0.18) * (1 - entre(lin, 0.82, 1));
    return {
      x: p.x, z: p.z, giro, y: 0.06 * quique(t - t0, 2) * en,
      pEf: -0.5 * meiaOnda(Math.sin(psi)) * en, pDf: -0.5 * meiaOnda(-Math.sin(psi)) * en,
      bEa: 1.45 + 0.25 * Math.sin(psi), bDa: 1.45 - 0.25 * Math.sin(psi), bEf: -0.2, bDf: -0.2,
      lado: 0.06 * Math.sin(psi) * en, sacode: 0.5, estica: 0.4, cF: -0.05,
    };
  };
};

/** a roda do floco: o centro, o raio e o ângulo de cada uma (0 é a frente) */
const RODA = { x: 0, z: -0.2, r: 0.95 } as const;
const naRoda = (a: number, r: number = RODA.r): { x: number; z: number } => ({ x: RODA.x + r * Math.sin(a), z: RODA.z + r * Math.cos(a) });
const GIRO_DO_FLOCO = (4 * PI) / 3;
/**
 * O FLOCO: a roda girando dois terços de volta (cada uma vai para o lugar da outra), as três viradas para FORA com os
 * braços abertos — as pontas do floco —, o passo de lado (o chassé) e, no meio do caminho, cada uma dá a sua volta com
 * os pompons no alto.
 */
const floco = (a0: number, t0: number, t1: number): Passo => (t) => {
  const lin = limita((t - t0) / (t1 - t0));
  const a = a0 + GIRO_DO_FLOCO * rampa(lin, 0.3);
  const p = naRoda(a);
  const meio = (t0 + t1) / 2;
  const volta = 2 * PI * rampa((t - meio + 0.55) / 1.1, 0.3);
  const naVolta = janela(t, meio - 0.6, meio - 0.3, meio + 0.3, meio + 0.6);
  const psi = 2 * PI * (t - t0);
  const en = entre(lin, 0, 0.12) * (1 - entre(lin, 0.88, 1));
  const abre = 1.85 + 0.2 * Math.sin(psi);
  return {
    x: p.x, z: p.z, giro: a + volta, y: 0.05 * quique(t - t0, 2) * en * (1 - naVolta) + 0.03 * naVolta,
    bEa: abre + (2.75 - abre) * naVolta, bDa: abre + (2.75 - abre) * naVolta, bEf: -0.2 * (1 - naVolta), bDf: -0.2 * (1 - naVolta),
    pEa: 0.12 * meiaOnda(Math.sin(psi)) * en, pDa: 0.12 * meiaOnda(-Math.sin(psi)) * en,
    lado: 0.07 * Math.sin(psi) * en, sacode: 0.55 + 0.3 * naVolta, estica: 0.5 + 0.5 * naVolta, cF: -0.1 * naVolta,
  };
};

/** torcendo pela irmã: os pompons alto-e-baixo trocando a cada tempo, o quique, a cabeça para quem brilha */
const torcer = (p: Ponto, olharPara?: { x: number; z: number }): Passo => (t) => {
  const tr = Math.sin(2 * PI * t);
  return em(p, {
    giro: olharPara ? desenrolar(olhar(p, olharPara), p.g) * 0.35 + p.g * 0.65 : p.g,
    bEa: 1.6 + 1.05 * tr, bDa: 1.6 - 1.05 * tr, bEf: -0.15, bDf: -0.15,
    y: 0.03 * quique(t, 2), sacode: 0.85, estica: 0.8, cL: 0.12 * Math.sin(PI * t),
  });
};

/** O SALTO DA SOL (o "toe touch"): agacha, sobe 60 cm, abre as pernas para os lados no alto com os braços em T, e pousa */
const saltoAberto = (p: Ponto, t0: number, altura = 0.6): Passo => (t) => {
  const u = t - t0;
  const agacha = janela(u, 0, 0.22, 0.24, 0.32) + janela(u, 1.14, 1.22, 1.28, 1.55);
  const noAr = u > 0.28 && u < 1.18 ? (u - 0.28) / 0.9 : -1;
  const y = noAr >= 0 ? altura * 4 * noAr * (1 - noAr) : 0;
  const abre = janela(u, 0.42, 0.62, 0.88, 1.05);
  const sobe = janela(u, 0.22, 0.4, 1.1, 1.4);
  const braco = 0.3 * agacha + 2.55 * sobe * (1 - abre) + 1.75 * abre;
  return em(p, {
    y, agacha: 0.8 * agacha, frente: 0.15 * agacha, bEa: braco, bDa: braco, bEf: 0.45 * agacha - 0.1 * sobe, bDf: 0.45 * agacha - 0.1 * sobe,
    pEa: 1.3 * abre, pDa: 1.3 * abre, pEf: -0.35 * abre, pDf: -0.35 * abre,
    cF: -0.22 * sobe, sacode: 0.4 + 0.5 * sobe, estica: sobe,
  });
};

/** A PIRUETA DUPLA DA LUNA: prepara (braços em T, joelho dobrado), duas voltas na ponta do pé com a perna em "4" e os pompons fechados no alto, e abre no tchã */
const pirueta = (p: Ponto, t0: number): Passo => (t) => {
  const prepara = janela(t, t0 - 0.35, t0 - 0.1, t0 - 0.02, t0 + 0.12);
  const girando = janela(t, t0 - 0.05, t0 + 0.12, t0 + 1.05, t0 + 1.25);
  const tcha = janela(t, t0 + 1.1, t0 + 1.3, t0 + 1.7, t0 + 2.1);
  const volta = 4 * PI * rampa((t - t0) / 1.2, 0.28);
  return em(p, {
    giro: p.g + volta, y: 0.04 * girando, agacha: 0.5 * prepara,
    bEa: 0.45 + 1.1 * prepara + 2.45 * girando + 1.75 * tcha, bDa: 0.45 + 1.1 * prepara + 2.45 * girando + 1.75 * tcha,
    bEf: -0.3 + 0.2 * girando - 0.35 * tcha, bDf: -0.3 + 0.2 * girando - 0.35 * tcha,
    pDf: -0.85 * girando, pDa: 0.55 * girando, cF: -0.1 * girando - 0.15 * tcha, sacode: 0.3 + 0.6 * tcha, estica: girando + tcha,
  });
};

/** A ESTRELINHA DA ESTRELLA: a volta de lado de `de` até `para` (andando no `x` do tablado, de frente para a plateia) */
const estrelinha = (de: Ponto, para: Ponto, t0: number): Passo => (t) => {
  const u = t - t0;
  const s = Math.sign(para.x - de.x) || 1;
  const prepara = entre(u, 0, 0.3);
  const volta = entre(u, 0.35, 1.3);
  const aberta = janela(u, 0.3, 0.45, 1.25, 1.45);
  const pose = janela(u, 1.3, 1.45, 1.55, 1.7);
  const braco = 2.45 * Math.max(prepara, pose) * (1 - aberta) + 2.35 * aberta + 0.45 * (1 - Math.max(prepara, pose, aberta));
  return {
    x: de.x + (para.x - de.x) * volta, z: de.z + (para.z - de.z) * volta, giro: de.g,
    // a volta é negativa para o +X dela (o mesmo sinal da estrelinha do treino)
    rola: -s * (prepara * 0.26 * (1 - volta) + volta * 2 * PI), y: Math.sin(volta * PI) * 0.05,
    bEa: braco, bDa: braco, bEf: 0, bDf: 0, pEa: 0.85 * aberta, pDa: 0.85 * aberta, sacode: 0.5, estica: aberta,
  };
};

/**
 * A FILA DOS CHUTES: os braços em T (como quem abraça a irmã do lado), um chute por tempo trocando a perna, o corpo
 * deitando para trás um tico a cada chute — primeiro as três juntas, e na segunda metade em onda (`atraso`).
 */
const chutes = (p: Ponto, t0: number, atraso: number): Passo => (t) => {
  const desloca = atraso * entre(t, t0 + 1.8, t0 + 2.2);
  const tau = Math.max(0, t - t0 - desloca);
  const batida = tau * 2;
  const n = Math.floor(batida);
  const A = Math.sin(PI * (batida - n)) ** 2;
  const esquerda = n % 2 === 0;
  return em(p, {
    bEa: 1.5, bDa: 1.5, bEf: -0.12, bDf: -0.12,
    pEf: esquerda ? -1.2 * A : 0, pDf: esquerda ? 0 : -1.2 * A,
    frente: -0.12 * A, y: 0.02 * A, lado: (esquerda ? 0.05 : -0.05) * A, cF: -0.1 * A, sacode: 0.45, estica: 0.3,
  });
};

/** chamando o Noel: viradas para ele, um pompom acenando "vem!" e a outra pata na cintura, a cabeça de lado */
const chamar = (p: Ponto, quem: { x: number; z: number }): Passo => (t) => em(p, {
  giro: desenrolar(olhar(p, quem), p.g), bDa: 0.35, bDf: -1.3 + 0.42 * Math.sin(4 * PI * t), bEa: 1.0, bEf: 0.5,
  y: 0.025 * quique(t, 2), sacode: 0.85, estica: 0.6, cL: 0.2, cF: -0.08,
});

/** a roda do trenó (um pouco maior que a do floco) */
const TRENO = { x: 0, z: -0.1, r: 1.15 } as const;
const naRodaDoTreno = (a: number): { x: number; z: number } => ({ x: TRENO.x + TRENO.r * Math.sin(a), z: TRENO.z + TRENO.r * Math.cos(a) });
/** o lugar de cada um na fila do trenó (o ângulo na roda no começo; a roda anda para o −X pela frente) */
const NA_FILA: Record<Papel | 'noel', number> = { sol: -0.85, luna: -0.31, estrella: 0.23, noel: 0.93 };
const anguloNoTreno = (quem: Papel | 'noel', t: number): number =>
  NA_FILA[quem] - 2 * PI * rampa((t - PARTES.treno) / (PARTES.arvore - PARTES.treno), 0.18);
/** andando com o ângulo diminuindo, quem anda olha para `a − π/2` */
const giroNoTreno = (a: number): number => a - PI / 2;
const pontoNoTreno = (quem: Papel | 'noel', t: number): Ponto => {
  const a = anguloNoTreno(quem, t);
  return { ...naRodaDoTreno(a), g: giroNoTreno(a) };
};
/** DE RENA: galopando (três pulinhos por segundo), as pernas indo e vindo, as patas para a frente segurando o arreio, deitando para dentro da roda */
const rena = (quem: Papel): Passo => (t) => {
  const p = pontoNoTreno(quem, t);
  const lin = limita((t - PARTES.treno) / (PARTES.arvore - PARTES.treno));
  const en = entre(lin, 0, 0.08) * (1 - entre(lin, 0.92, 1));
  const g = 6 * PI * (t - PARTES.treno);
  return em(p, {
    y: 0.07 * quique(t - PARTES.treno, 3) * en, pEf: -0.55 * Math.sin(g) * en, pDf: -0.55 * Math.sin(g + 0.9) * en,
    bEa: 0.25, bDa: 0.25, bEf: -1.25 + 0.15 * Math.sin(g), bDf: -1.25 + 0.15 * Math.sin(g),
    frente: 0.18 * en, lado: 0.15 * en, cF: -0.12, sacode: 0.35, estica: 0,
  });
};

/** penduram o enfeite: a pata do pompom vai até a árvore (o Noel) no tempo `tb`, na ponta do pé, um passinho para ele */
const enfeitar = (p: Ponto, arvore: { x: number; z: number }, batidas: readonly number[]): Passo => (t) => {
  let R = 0;
  for (const tb of batidas) if (t >= tb && t <= tb + 0.5) R = Math.max(R, Math.sin((PI * (t - tb)) / 0.5) ** 2);
  const g = olhar(p, arvore);
  const passo = 0.12 * R;
  return {
    x: p.x + Math.sin(g) * passo, z: p.z + Math.cos(g) * passo, giro: desenrolar(g, p.g),
    bEa: 0.35 + 0.4 * R, bDa: 0.35 + 0.4 * R, bEf: -0.6 - 1.0 * R, bDf: -0.6 - 1.0 * R,
    y: 0.03 * R + 0.02 * quique(t, 2) * (1 - R), sacode: 0.4 + 0.5 * R, estica: 0.5 * R, cF: -0.15 * R,
  };
};

/** A ESTRELA DA PONTA (a Luna): agacha, pula de estrela aberta — braços e pernas em X — e pousa */
const estrelaDaPonta = (p: Ponto, t0: number): Passo => (t) => {
  const u = t - t0;
  const agacha = janela(u, 0, 0.18, 0.2, 0.26) + janela(u, 0.98, 1.06, 1.12, 1.4);
  const noAr = u > 0.24 && u < 1.0 ? (u - 0.24) / 0.76 : -1;
  const y = noAr >= 0 ? 0.62 * 4 * noAr * (1 - noAr) : 0;
  const estrela = janela(u, 0.35, 0.52, 0.78, 0.95);
  return em(p, {
    y, agacha: 0.8 * agacha, bEa: 0.3 * agacha + 2.4 * estrela + 2.7 * (1 - estrela) * entre(u, 0.1, 0.36) * (1 - entre(u, 0.95, 1.3)),
    bDa: 0.3 * agacha + 2.4 * estrela + 2.7 * (1 - estrela) * entre(u, 0.1, 0.36) * (1 - entre(u, 0.95, 1.3)),
    bEf: 0.4 * agacha, bDf: 0.4 * agacha, pEa: 0.85 * estrela, pDa: 0.85 * estrela, cF: -0.25 * estrela,
    sacode: 0.5 + 0.5 * estrela, estica: estrela,
  });
};

/** batendo palmas para o Noel (os pompons se encontrando na frente) */
const palmas = (p: Ponto, quem: { x: number; z: number }): Passo => (t) => {
  const c = Math.sin(4 * PI * t) ** 2;
  return em(p, {
    giro: desenrolar(olhar(p, quem), p.g), bEa: 0.05 + 0.3 * c, bDa: 0.05 + 0.3 * c, bEf: -1.25, bDf: -1.25,
    y: 0.02 * quique(t, 2), sacode: 0.3, cL: 0.1,
  });
};

/** tapando a cara (o Noel tonto): as patas no rosto, as orelhas para trás, o corpo recuando */
const tapar = (p: Ponto, quem: { x: number; z: number }): Passo => (t) => em(p, {
  giro: desenrolar(olhar(p, quem), p.g), bEa: -0.18, bDa: -0.18, bEf: -1.95, bDf: -1.95,
  frente: -0.12, cF: 0.18, cL: 0.12 * Math.sin(2.2 * t), sacode: 0.1, y: 0,
});

/** o final: o pulinho até a pose, a pose (os braços dela, a perna de lado) e o pompom sacudindo */
const poseFinal = (de: Ponto, para: Ponto, t0: number, bracos: [number, number], perna: 'E' | 'D' | null): Passo => (t) => {
  const u = (t - t0) / 0.5;
  const k = macia(u);
  const pulo = u > 0 && u < 1 ? 0.12 * 4 * u * (1 - u) : 0;
  const pose = entre(t, t0 + 0.3, t0 + 0.55);
  return {
    x: de.x + (para.x - de.x) * k, z: de.z + (para.z - de.z) * k, giro: de.g + (desenrolar(para.g, de.g) - de.g) * k, y: pulo,
    bEa: 0.45 + (bracos[0] - 0.45) * pose, bDa: 0.45 + (bracos[1] - 0.45) * pose, bEf: -0.3 + 0.2 * pose, bDf: -0.3 + 0.2 * pose,
    pEa: perna === 'E' ? 0.38 * pose : 0, pDa: perna === 'D' ? 0.38 * pose : 0,
    lado: (perna === 'E' ? 0.06 : perna === 'D' ? -0.06 : 0) * pose, cL: (perna === 'E' ? -0.12 : perna === 'D' ? 0.12 : 0) * pose,
    sacode: 0.9 * pose, estica: pose, cF: -0.1 * pose,
  };
};

/** a mesura: o tronco para a frente, os braços pendurados, a cabeça baixa */
const mesura = (p: Ponto, t0: number): Passo => (t) => {
  const k = janela(t, t0 + 0.15, t0 + 0.6, t0 + 1.0, t0 + 1.45);
  return em(p, { frente: 0.55 * k, bEa: 0.45 - 0.2 * k, bDa: 0.45 - 0.2 * k, bEf: -0.3 + 0.65 * k, bDf: -0.3 + 0.65 * k, cF: 0.3 * k, sacode: 0.1 });
};

// ------------------------------------------------------------------------------------------ os lugares
const P0 = PARTES;
/** o começo: em linha, no fundo (a Estrella à esquerda da tela, a Luna no meio, a Sol à direita) */
const LINHA: Record<Papel, Ponto> = { estrella: { x: -1.3, z: -0.35, g: 0 }, luna: { x: 0, z: -0.35, g: 0 }, sol: { x: 1.3, z: -0.35, g: 0 } };
/** o triângulo do floco: a Sol na frente, a Estrella atrás à esquerda, a Luna atrás à direita (o ângulo na roda) */
const NO_FLOCO: Record<Papel, number> = { sol: 0, estrella: (-2 * PI) / 3, luna: (2 * PI) / 3 };
const pontoDoFloco = (quem: Papel, depois: boolean): Ponto => {
  const a = NO_FLOCO[quem] + (depois ? GIRO_DO_FLOCO : 0);
  return { ...naRoda(a), g: a };
};
/** os lugares dos destaques */
const DESTAQUE: Record<Papel, Ponto> = { sol: { x: -1.45, z: 0.0, g: 0 }, luna: { x: -0.1, z: 0.45, g: 0 }, estrella: { x: 1.55, z: -0.05, g: 0 } };
const FIM_DA_ESTRELINHA: Ponto = { x: 0.55, z: -0.05, g: 0 };
/** a fila dos chutes */
const NA_LINHA_DOS_CHUTES: Record<Papel, Ponto> = { sol: { x: -1.2, z: 0.35, g: 0 }, luna: { x: 0, z: 0.35, g: 0 }, estrella: { x: 1.2, z: 0.35, g: 0 } };
/** onde o Noel assiste (no chão, na frente do tablado, do lado direito da dupla) */
export const NOEL_NA_PLATEIA = { x: 2.35, z: 2.6 } as const;
/**
 * a árvore: o Noel no meio, a Sol e a Estrella dos lados, e a Luna ATRÁS dele — escondida pelo leque até pular: de
 * frente, ela aparece por cima da árvore, de braços e pernas abertos, que é a estrela da ponta. No final ela fica lá
 * atrás, de V no alto por cima do Noel sentado (na frente, ela tapava o Noel de toda câmera de frente).
 */
const ARVORE = { x: 0, z: -0.35 } as const;
const NA_ARVORE: Record<Papel, Ponto> = {
  sol: { x: -1.15, z: 0.2, g: olhar({ x: -1.15, z: 0.2 }, ARVORE) },
  estrella: { x: 1.0, z: 0.1, g: olhar({ x: 1.0, z: 0.1 }, ARVORE) },
  luna: { x: 0, z: -1.02, g: 0 },
};
const NO_FINAL: Record<Papel, Ponto> = { sol: { x: -0.82, z: 0.05, g: 0 }, luna: { x: 0, z: -0.98, g: 0 }, estrella: { x: 0.82, z: 0.05, g: 0 } };
const BRACOS_DO_FINAL: Record<Papel, [number, number]> = { luna: [2.7, 2.7], sol: [0.2, 2.7], estrella: [2.7, 0.2] };
const PERNA_DO_FINAL: Record<Papel, 'E' | 'D' | null> = { luna: null, sol: 'E', estrella: 'D' };
const ACORDA: Record<Papel, number> = { estrella: MARCOS_DAS_COELHAS.acordaEstrella, luna: MARCOS_DAS_COELHAS.acordaLuna, sol: MARCOS_DAS_COELHAS.acordaSol };
const ATRASO: Record<Papel, number> = { estrella: 0, luna: 0.25, sol: 0.5 };
const fila = (quem: Papel): Ponto => ({ ...naRodaDoTreno(NA_FILA[quem]), g: giroNoTreno(NA_FILA[quem]) });
const noelNoTreno = (): { x: number; z: number } => naRodaDoTreno(NA_FILA.noel);

/** quem está onde na hora de virar para o Noel (o chamado olha para a plateia; depois, para o Noel no tablado) */
const noelEm = (t: number): { x: number; z: number } => { const n = poseDoNoelBase(t); return { x: n.x, z: n.z }; };

// ------------------------------------------------------------------------------------------ a fila de cada uma
function filaDe(quem: Papel): Fila<Passo> {
  const linha = LINHA[quem];
  const flocoAntes = pontoDoFloco(quem, false);
  const flocoDepois = pontoDoFloco(quem, true);
  const destaque = DESTAQUE[quem];
  const chute = NA_LINHA_DOS_CHUTES[quem];
  const naFilaDoTreno = fila(quem);
  const noTrenoFim = pontoNoTreno(quem, P0.arvore);
  const naArvore = NA_ARVORE[quem];
  const noFinal = NO_FINAL[quem];
  const depoisDoDestaque = quem === 'estrella' ? FIM_DA_ESTRELINHA : destaque;
  const destaques: Array<readonly [number, Passo, number?]> =
    quem === 'sol' ? [
      [P0.destaques, saltoAberto(destaque, 21.1), 0.2],
      [22.75, torcer(destaque, DESTAQUE.luna), 0.25],
      [23.9, torcer(destaque, FIM_DA_ESTRELINHA), 0.3],
    ] : quem === 'luna' ? [
      [P0.destaques, torcer(destaque, DESTAQUE.sol), 0.25],
      [22.3, pirueta(destaque, 22.6), 0.3],
      [24.1, torcer(destaque, FIM_DA_ESTRELINHA), 0.3],
    ] : [
      [P0.destaques, torcer(destaque, DESTAQUE.sol), 0.25],
      [22.75, torcer(destaque, DESTAQUE.luna), 0.25],
      [23.35, estrelinha(destaque, FIM_DA_ESTRELINHA, 23.35), 0.2],
    ];
  // a árvore: quem vai para onde, e quando (a Estrella espera o Noel passar)
  // (a Estrella dá a volta pela frente, depois de o Noel sair do caminho dela; a Luna dá a volta por trás da Sol e
  // do Noel até as costas dele, onde fica escondida)
  const rumoArvore: readonly [number, number] = quem === 'estrella' ? [P0.arvore + 0.2, P0.arvore + 1.1] : quem === 'luna' ? [P0.arvore, P0.arvore + 1.8] : [P0.arvore, P0.arvore + 0.7];
  const naArvoreDaVez: Array<readonly [number, Passo, number?]> = quem === 'luna'
    ? [[P0.arvore + 1.8, torcer(naArvore), 0.25], [40.0, estrelaDaPonta(naArvore, 40.0), 0.12], [41.45, palmas(naArvore, ARVORE), 0.25]]
    : [[rumoArvore[1], enfeitar(naArvore, ARVORE, quem === 'sol' ? [38.5, 39.5] : [39.0, 40.0]), 0.2], [41.2, palmas(naArvore, ARVORE), 0.25]];
  return [
    [0, parada(linha)],
    [P0.dorme, dormindo(linha), 0.45],
    [P0.acorda, acordar(linha, ACORDA[quem]), 0.1],
    [P0.sinos, sinos(linha, P0.sinos), 0.3],
    [P0.onda, onda(linha, P0.onda, ATRASO[quem]), 0.35],
    [P0.troca, saltitar(linha, { ...flocoAntes }, P0.troca, P0.floco - 0.15, quem === 'sol' ? { x: 1.35, z: 0.75 } : undefined), 0.3],
    [P0.floco, floco(NO_FLOCO[quem], P0.floco, P0.rumoAosDestaques), 0.25],
    [P0.rumoAosDestaques, saltitar(flocoDepois, destaque, P0.rumoAosDestaques, P0.destaques), 0.25],
    ...destaques,
    [P0.rumoAosChutes, saltitar(depoisDoDestaque, chute, P0.rumoAosChutes, P0.chutes), 0.25],
    [P0.chutes, chutes(chute, P0.chutes, ATRASO[quem]), 0.25],
    [P0.chamado, chamar(chute, NOEL_NA_PLATEIA), 0.3],
    [P0.fila, saltitar({ ...chute, g: desenrolar(olhar(chute, NOEL_NA_PLATEIA), 0) }, naFilaDoTreno, P0.fila, P0.treno), 0.25],
    [P0.treno, rena(quem), 0.2],
    [P0.arvore, saltitar(noTrenoFim, naArvore, rumoArvore[0], rumoArvore[1], quem === 'estrella' ? { x: 1.05, z: 1.05 } : quem === 'luna' ? { x: -1.15, z: -0.75 } : undefined), 0.25],
    ...naArvoreDaVez,
    [P0.tonto, tapar(naArvore, ARVORE), 0.3],
    [P0.final, poseFinal(naArvore, noFinal, P0.final, BRACOS_DO_FINAL[quem], PERNA_DO_FINAL[quem]), 0.12],
    [P0.agradece, mesura(noFinal, P0.agradece), 0.2],
    [P0.levanta, parada(noFinal), 0.5],
  ];
}
const FILAS: Record<Papel, Fila<Passo>> = { luna: filaDe('luna'), sol: filaDe('sol'), estrella: filaDe('estrella') };

/** o corpo de uma no instante `t`, sem o atraso das orelhas */
const corpoDe = (quem: Papel, t: number): Corpo => naFila(FILAS[quem], Math.max(0, Math.min(FIM_DA_COREOGRAFIA, t)), completo, misturar);

/** quanto o corpo andou e girou num tico de tempo (as orelhas e os pompons chegam depois) */
function pose(c: Corpo, antes: Corpo, depois: Corpo, t: number, dt: number): PoseDeCoelhaNaDanca {
  const sobe = (c.y - antes.y) / dt;
  const deita = (c.frente - antes.frente) / dt;
  const gira = (desenrolar(c.giro, antes.giro) - antes.giro) / dt;
  return {
    x: c.x, z: c.z, giro: embrulhar(c.giro), y: c.y,
    agacha: c.agacha, frente: c.frente, lado: c.lado, rola: embrulhar(c.rola), quadril: c.quadril,
    bracos: [{ abre: c.bEa, frente: c.bEf }, { abre: c.bDa, frente: c.bDf }],
    pernas: [{ abre: c.pEa, frente: c.pEf }, { abre: c.pDa, frente: c.pDf }],
    cabeca: { frente: c.cF, lado: c.cL, vira: c.cV },
    orelhas: {
      // subindo, elas ficam para trás; descendo, sobem; o tronco deitando joga para a frente — tudo com o atraso
      tras: Math.max(-0.9, Math.min(0.45, -0.32 * sobe - 0.25 * deita)),
      lado: -0.8 * depois.lado,
      abre: Math.min(0.5, 0.04 * Math.abs(gira)),
    },
    sacode: c.sacode, estica: c.estica, ritmo: t, olhos: c.olhos,
  };
}
/** o atraso das orelhas (s) */
const ATRASO_DA_ORELHA = 0.09;

/** A POSE DE UMA DAS TRÊS no instante `t` do show */
export function poseDaCoelha(quem: Papel, t: number): PoseDeCoelhaNaDanca {
  const c = corpoDe(quem, t);
  const antes = corpoDe(quem, t - ATRASO_DA_ORELHA);
  const maisAntes = corpoDe(quem, t - 2 * ATRASO_DA_ORELHA);
  // as orelhas são as do corpo um tico antes (`antes` contra `maisAntes`): chegam depois
  return { ...pose(c, antes, antes, t, ATRASO_DA_ORELHA), orelhas: pose(antes, maisAntes, antes, t, ATRASO_DA_ORELHA).orelhas };
}

// ------------------------------------------------------------------------------------------ o ensaio (fora do show)
/**
 * O ENSAIO DE SEMPRE no tablado (o dia inteiro, quando ninguém pediu o show): parada um tico, os sinos por oito
 * tempos, a onda por mais oito, e de volta parada — em loop de 12 s, começando e acabando na pose de sempre.
 */
export const VOLTA_DO_ENSAIO = 12;
const ENSAIO: Record<Papel, Fila<Passo>> = Object.fromEntries(PAPEIS.map((quem) => [quem, [
  [0, parada(LINHA[quem])],
  [1.0, sinos(LINHA[quem], 1.0, 0.18), 0.45],
  [5.0, onda(LINHA[quem], 5.0, ATRASO[quem]), 0.35],
  [9.25, parada(LINHA[quem]), 0.6],
] as Fila<Passo>])) as Record<Papel, Fila<Passo>>;
const corpoNoEnsaio = (quem: Papel, t: number): Corpo => naFila(ENSAIO[quem], ((t % VOLTA_DO_ENSAIO) + VOLTA_DO_ENSAIO) % VOLTA_DO_ENSAIO, completo, misturar);
export function poseNoEnsaio(quem: Papel, t: number): PoseDeCoelhaNaDanca {
  const c = corpoNoEnsaio(quem, t);
  const antes = corpoNoEnsaio(quem, t - ATRASO_DA_ORELHA);
  const maisAntes = corpoNoEnsaio(quem, t - 2 * ATRASO_DA_ORELHA);
  return { ...pose(c, antes, antes, t, ATRASO_DA_ORELHA), orelhas: pose(antes, maisAntes, antes, t, ATRASO_DA_ORELHA).orelhas };
}
/** onde cada uma fica no tablado entre um ensaio e outro (e onde a cena as põe antes do show) */
export const LUGAR_NO_TABLADO: Readonly<Record<Papel, Readonly<Ponto>>> = LINHA;

// ------------------------------------------------------------------------------------------ o Noel
const CANAIS_N = [
  'x', 'z', 'giro', 'y', 'sentar', 'frente', 'lado', 'aEa', 'aEf', 'aDa', 'aDf', 'leque', 'lequeInc',
  'pF', 'pV', 'pL', 'cF', 'cL', 'patE', 'patD', 'olhos',
] as const;
type CanalN = (typeof CANAIS_N)[number];
type CorpoN = Record<CanalN, number>;
type ParcialN = Partial<CorpoN>;

/**
 * A pose que o Noel veste (`Noel.danca`). `y` é a altura do grupo acima do TABLADO (na plateia ele está no chão:
 * `−TABLADO.altura`); `sentar` de 0 a 1 é o sentado no chão da cena da entrada; as asas como os braços das coelhas
 * (`abre` é o `rotation.z` sem o sinal, `frente` o `rotation.x`); `leque` é a abertura (0,55 a de sempre, 1,12 a inteira)
 * e `lequeInclina` o `rotation.x` dele; o pescoço (`frente`, `vira`, `lado`), a cabeça, as patas (o `rotation.x` de
 * cada uma) e os olhos.
 */
export interface PoseDoNoelNaDanca {
  x: number; z: number; giro: number; y: number; sentar: number; frente: number; lado: number;
  asas: [{ abre: number; frente: number }, { abre: number; frente: number }];
  leque: number; lequeInclina: number;
  pescoco: { frente: number; vira: number; lado: number };
  cabeca: { frente: number; lado: number };
  patas: [number, number];
  olhos: number;
}
/** em pé, quieto: a pose de sempre do Noel */
const REPOUSO_N: CorpoN = {
  x: 0, z: 0, giro: 0, y: 0, sentar: 0, frente: 0, lado: 0, aEa: 0.1, aEf: 0, aDa: 0.1, aDf: 0, leque: 0.55, lequeInc: -0.42,
  pF: -0.28, pV: 0, pL: 0, cF: 0.3, cL: 0, patE: 0, patD: 0, olhos: 1,
};
const completoN = (p: ParcialN): CorpoN => ({ ...REPOUSO_N, ...p });
function misturarN(a: CorpoN, b: CorpoN, k: number): CorpoN {
  const r = { ...a };
  for (const c of CANAIS_N) {
    const alvo = c === 'giro' ? desenrolar(b.giro, a.giro) : b[c];
    r[c] = a[c] + (alvo - a[c]) * k;
  }
  return r;
}
type PassoN = (t: number) => ParcialN;
const H = TABLADO.altura;
const PLATEIA_N: Ponto = { ...NOEL_NA_PLATEIA, g: olhar(NOEL_NA_PLATEIA, { x: 0, z: 0 }) };

/** assistindo da plateia: o pescoço marcando o tempo, o leque respirando e, nos aplausos, as asas batendo */
const assistindo: PassoN = (t) => {
  let aplaude = 0;
  for (const [a, b] of [[4.6, 5.6], [21.9, 22.6], [23.5, 24.2], [25.0, 25.7], [29.3, 30.0]] as const) aplaude = Math.max(aplaude, janela(t, a, a + 0.15, b - 0.15, b));
  const bate = Math.sin(8 * PI * t) ** 2;
  return {
    x: PLATEIA_N.x, z: PLATEIA_N.z, giro: PLATEIA_N.g, y: -H,
    pF: -0.28 + 0.1 * quique(t, 2), pV: 0.08 * Math.sin(PI * t * 0.5), cF: 0.3 - 0.06 * quique(t, 2),
    leque: 0.55 + 0.08 * Math.sin(PI * t * 0.5), lado: 0.03 * Math.sin(PI * t),
    aEa: 0.1 + aplaude * (0.25 + 0.45 * bate), aDa: 0.1 + aplaude * (0.25 + 0.45 * bate), aEf: -0.7 * aplaude, aDf: -0.7 * aplaude,
  };
};
/** "eu?": a asa no peito, o pescoço esticando para trás e virando para quem chamou, os olhos arregalados */
const eu: PassoN = (t) => ({
  x: PLATEIA_N.x, z: PLATEIA_N.z, giro: PLATEIA_N.g, y: -H,
  aDa: 0.25, aDf: 1.05, aEa: 0.2, pF: -0.05, pV: 0.35 * Math.sin(1.5 * PI * (t - 30)), cF: 0.1, olhos: 1.3,
  leque: 0.75 + 0.2 * Math.sin(6 * PI * t),
});
/** correndo até a beira do tablado e subindo de um pulo */
const ATE_A_BEIRA = { x: 1.55, z: 1.95 } as const;
const PISOU = { x: 1.22, z: 1.08 } as const;
const correrESubir: PassoN = (t) => {
  const corre = macia((t - 30.8) / (31.8 - 30.8));
  const pulo = limita((t - 31.8) / 0.45);
  const k = macia(pulo);
  const x = pulo > 0 ? ATE_A_BEIRA.x + (PISOU.x - ATE_A_BEIRA.x) * k : PLATEIA_N.x + (ATE_A_BEIRA.x - PLATEIA_N.x) * corre;
  const z = pulo > 0 ? ATE_A_BEIRA.z + (PISOU.z - ATE_A_BEIRA.z) * k : PLATEIA_N.z + (ATE_A_BEIRA.z - PLATEIA_N.z) * corre;
  const arco = pulo > 0 && pulo < 1 ? 0.32 * 4 * pulo * (1 - pulo) : 0;
  const y = -H + H * suave(pulo) + arco;
  const ida = olhar(PLATEIA_N, ATE_A_BEIRA);
  const pernas = 18 * (t - 30.8);
  const correndo = (1 - entre(t, 31.65, 31.85));
  const noAr = pulo > 0 && pulo < 1 ? Math.sin(PI * pulo) : 0;
  return {
    x, z, y, giro: desenrolar(ida, PLATEIA_N.g), frente: 0.22 * correndo,
    patE: Math.sin(pernas) * 1.0 * correndo + 0.9 * noAr, patD: Math.sin(pernas + PI) * 1.0 * correndo + 0.9 * noAr,
    aEa: 0.8 * correndo + 1.15 * noAr, aDa: 0.8 * correndo + 1.15 * noAr, aEf: -0.45 * correndo, aDf: -0.45 * correndo,
    pF: -0.75 * correndo - 0.45 * noAr, cF: 0.5, leque: 0.3 + 0.55 * noAr, olhos: 1.3,
  };
};
/** o passo até o lugar na fila do trenó, virando para a roda */
const naFilaN: PassoN = (t) => {
  const k = macia((t - 32.25) / 0.3);
  const alvo = noelNoTreno();
  const gAlvo = giroNoTreno(NA_FILA.noel);
  const g0 = desenrolar(olhar(PLATEIA_N, ATE_A_BEIRA), PLATEIA_N.g);
  return {
    x: PISOU.x + (alvo.x - PISOU.x) * k, z: PISOU.z + (alvo.z - PISOU.z) * k, giro: g0 + (desenrolar(gAlvo, g0) - g0) * k,
    patE: 0.5 * Math.sin(PI * k), aEa: 0.3, aDa: 0.3, aEf: -0.9, aDf: -0.9, pF: -0.5, cF: 0.4,
  };
};
/** o Papai Noel do trenó: as asas para a frente nas rédeas, o trote, o pescoço esticado, rindo */
const cocheiro: PassoN = (t) => {
  const p = pontoNoTreno('noel', t);
  const lin = limita((t - P0.treno) / (P0.arvore - P0.treno));
  const en = entre(lin, 0, 0.08) * (1 - entre(lin, 0.92, 1));
  const g = 6 * PI * (t - P0.treno);
  const redea = 0.15 * Math.sin(g);
  return {
    x: p.x, z: p.z, giro: p.g, y: 0.05 * quique(t - P0.treno, 3) * en,
    patE: 0.6 * Math.sin(g) * en, patD: 0.6 * Math.sin(g + 0.9) * en, frente: 0.1 * en, lado: 0.12 * en,
    aEa: 0.3, aDa: 0.3, aEf: -0.95 + redea, aDf: -0.95 + redea, pF: -0.62, cF: 0.45, pV: 0.15 * Math.sin(PI * t),
    leque: 0.6 + 0.1 * Math.sin(g), olhos: 1.1,
  };
};
/** para o meio do tablado, virando para a plateia */
const fimDoTrenoN = (): Ponto => pontoNoTreno('noel', P0.arvore);
const paraOMeio: PassoN = (t) => {
  const de = fimDoTrenoN();
  const k = macia((t - P0.arvore) / 0.7);
  const passo = 11 * (t - P0.arvore);
  const anda = Math.sin(PI * limita((t - P0.arvore) / 0.7));
  return {
    x: de.x + (ARVORE.x - de.x) * k, z: de.z + (ARVORE.z - de.z) * k, giro: de.g + (desenrolar(0, de.g) - de.g) * k,
    patE: 0.6 * Math.sin(passo) * anda, patD: -0.6 * Math.sin(passo) * anda, lado: 0.09 * Math.sin(passo) * anda,
  };
};
/**
 * A ÁRVORE: o leque abre inteiro (é a árvore), as asas descem um pouco abertas (os galhos), o peito estufa e ele fica
 * DURO — só os olhos arregalados e o pescoço mexendo; a cada enfeite pendurado ele dá um tremidinho de cócegas.
 */
const arvore: PassoN = (t) => {
  const abre = entre(t, P0.arvore + 0.6, P0.arvore + 1.1);
  let coceguinha = 0;
  for (const tb of MARCOS_DAS_COELHAS.enfeites) coceguinha = Math.max(coceguinha, janela(t, tb + 0.15, tb + 0.25, tb + 0.35, tb + 0.55));
  const estrela = janela(t, MARCOS_DAS_COELHAS.estrela - 0.35, MARCOS_DAS_COELHAS.estrela - 0.1, MARCOS_DAS_COELHAS.estrela + 0.2, MARCOS_DAS_COELHAS.estrela + 0.6);
  return {
    x: ARVORE.x, z: ARVORE.z, giro: 0,
    leque: 0.55 + 0.57 * abre, lequeInc: -0.42 + 0.22 * abre, frente: -0.12 * abre,
    aEa: 0.1 + 0.6 * abre, aDa: 0.1 + 0.6 * abre, aEf: 0, aDf: 0,
    lado: 0.04 * Math.sin(40 * t) * coceguinha, pF: -0.1 - 0.15 * estrela, pV: 0.3 * Math.sin(1.7 * t) * (1 - estrela),
    cF: 0.05 - 0.35 * estrela, olhos: 1.3,
  };
};
/** todo prosa: duas voltas de leque aberto, as asas abertas, a cabeça erguida */
const piruetaDoNoel: PassoN = (t) => {
  const volta = 4 * PI * rampa((t - MARCOS_DAS_COELHAS.giraNoel) / 1.4, 0.3);
  return {
    x: ARVORE.x, z: ARVORE.z, giro: volta, leque: 1.12, lequeInc: -0.2, frente: -0.12, aEa: 1.2, aDa: 1.2, aEf: 0.2, aDf: 0.2,
    pF: -0.12, cF: 0.05, olhos: 0.7, patD: 0.25 * entre(t, P0.pirueta + 0.1, P0.pirueta + 0.35),
  };
};
/**
 * TONTO: o giro balança para lá e para cá, o corpo deita de um lado para o outro, ele cambaleia de lado (e volta ao meio
 * na hora de cair), o pescoço rodando, o leque murchando — e SENTA de uma vez no tablado.
 */
const tonto: PassoN = (t) => {
  const u = t - P0.tonto;
  const forca = entre(t, P0.tonto, P0.tonto + 0.25);
  const senta = entre(t, P0.sentou, P0.sentou + 0.22);
  const balanca = 1 - 0.5 * senta;
  return {
    x: ARVORE.x + 0.25 * Math.sin((2 * PI * u) / 1.6) * forca * (1 - senta), z: ARVORE.z,
    giro: 4 * PI + 0.45 * Math.sin(2 * PI * 1.25 * u) * forca * balanca,
    lado: 0.22 * Math.sin(2 * PI * 1.1 * u) * forca * (1 - senta), sentar: senta, y: -0.03 * janela(t, P0.sentou + 0.2, P0.sentou + 0.26, P0.sentou + 0.3, P0.sentou + 0.45),
    leque: 1.12 - 0.4 * forca, lequeInc: -0.2 - 0.15 * forca,
    aEa: 0.5 + 0.3 * Math.abs(Math.sin(5 * u)) * (1 - senta), aDa: 0.5 + 0.3 * Math.abs(Math.cos(5 * u)) * (1 - senta),
    patE: 0.4 * Math.sin(2 * PI * 1.1 * u) * (1 - senta), patD: -0.4 * Math.sin(2 * PI * 1.1 * u) * (1 - senta),
    pF: -0.3 + 0.16 * Math.cos(3.4 * u), pV: 0.38 * Math.sin(3.4 * u), cF: 0.3, cL: 0.3 * Math.sin(3.4 * u + 1), olhos: 0.45,
  };
};
/** sentado onde caiu: a cabeça ainda rodando devagar, e no tchã a asa da direita lá no alto, de leque aberto */
const sentadoTchan: PassoN = (t) => {
  const u = t - P0.tonto;
  const tcha = janela(t, MARCOS_DAS_COELHAS.tchan - 0.25, MARCOS_DAS_COELHAS.tchan, P0.agradece + 0.1, P0.agradece + 0.5);
  const tchau = janela(t, P0.agradece + 0.4, P0.agradece + 0.6, P0.levanta - 0.2, P0.levanta);
  const roda = 1 - 0.6 * entre(t, P0.final, P0.agradece);
  return {
    x: ARVORE.x, z: ARVORE.z, giro: 4 * PI, sentar: 1,
    leque: 0.72 + 0.3 * tcha, lequeInc: -0.35,
    aDa: 0.5 + 0.85 * tcha + (1.2 + 0.3 * Math.sin(8 * t)) * tchau, aDf: 0.35 * tcha, aEa: 0.5,
    pF: -0.3 + 0.16 * Math.cos(3.4 * u) * roda, pV: 0.38 * Math.sin(3.4 * u) * roda, cF: 0.3 - 0.15 * tcha, cL: 0.3 * Math.sin(3.4 * u + 1) * roda,
    olhos: 0.45 + 0.4 * tcha,
  };
};
/** levantando (o `sentar` volta a zero), e em pé na pose de sempre */
const levantando: PassoN = (t) => {
  const k = entre(t, P0.levanta, P0.levanta + 0.9);
  return { x: ARVORE.x, z: ARVORE.z, giro: 4 * PI, sentar: 1 - k, aEa: 0.1 + 0.6 * Math.sin(PI * k), aDa: 0.1 + 0.6 * Math.sin(PI * k) };
};

const FILA_DO_NOEL: Fila<PassoN> = [
  [0, assistindo],
  [30.05, eu, 0.2],
  [30.8, correrESubir, 0.2],
  [32.25, naFilaN, 0.08],
  [P0.treno, cocheiro, 0.15],
  [P0.arvore, paraOMeio, 0.15],
  [P0.arvore + 0.7, arvore, 0.2],
  [P0.pirueta, piruetaDoNoel, 0.15],
  [P0.tonto, tonto, 0.15],
  [P0.final, sentadoTchan, 0.2],
  [P0.levanta, levantando, 0.15],
];
function poseDoNoelBase(t: number): CorpoN {
  return naFila(FILA_DO_NOEL, Math.max(0, Math.min(FIM_DA_COREOGRAFIA, t)), completoN, misturarN);
}
/** A POSE DO NOEL no instante `t` do show */
export function poseDoNoel(t: number): PoseDoNoelNaDanca {
  const c = poseDoNoelBase(t);
  return {
    x: c.x, z: c.z, giro: embrulhar(c.giro), y: c.y, sentar: c.sentar, frente: c.frente, lado: c.lado,
    asas: [{ abre: c.aEa, frente: c.aEf }, { abre: c.aDa, frente: c.aDf }],
    leque: c.leque, lequeInclina: c.lequeInc, pescoco: { frente: c.pF, vira: c.pV, lado: c.pL }, cabeca: { frente: c.cF, lado: c.cL },
    patas: [c.patE, c.patD], olhos: c.olhos,
  };
}

// os ganchos que o teste usa para conferir as contas sem a cena
export const PARA_O_TESTE = { noelEm, TEMPO, LINHA, ARVORE };
