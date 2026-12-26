/**
 * A POSE LIVRE: o corpo inteiro escrito pela cena, quadro a quadro (a dança no gelo, `docs/NATAL.md` §5.11 parte 3).
 *
 * Ela existe porque coreografia não cabe em pose pronta: a espiral, a pirueta, o salto lançado e o tombo são números
 * que a cena interpola, e o rig só obedece (`CharacterRig.setPoseLivre`). As regras do corpo chibi continuam valendo:
 * braço e perna têm UM pivô (nada de cotovelo ou joelho), então toda pose é de membro reto.
 *
 * Os ângulos são em radianos e SIMÉTRICOS — `abre` positivo é para FORA nos dois lados (a pegadinha do sinal fica
 * num lugar só, no rig: o esquerdo nasce em −X):
 *
 * - `tronco`: em relação ao MUNDO. `frente` debruça (o peito vai para onde ele olha), `lado` deita para o +X dele,
 *   `torce` gira em volta da espinha. O tronco gira em volta do QUADRIL (o rig compensa a posição).
 * - `bracoE`/`bracoD`: em relação ao TRONCO (o braço vai junto quando o corpo debruça). Na ordem: `abre` abre para o
 *   lado (π/2 é o braço na horizontal), `frente` levanta para a frente (π/2 é reto para a frente, π é reto para
 *   cima), e `torce` gira em volta do vertical, levando o braço aberto PARA A FRENTE (negativo, para trás).
 * - `cabeca.frente` positivo abaixa o queixo (olha para baixo).
 * - `pernaE`/`pernaD`: em relação ao MUNDO (a perna de apoio fica em pé com o corpo debruçado). `frente` chuta para a
 *   frente; negativo leva a perna para TRÁS (a espiral). O rig põe o pé mais baixo no gelo sozinho.
 * - `sobe`: metros além do pé no gelo (o salto); `olhos`: 0 abertos, 1 fechados.
 * - `noAr` (0 a 1): com 1, nenhum pé encosta — o quadril fica a `sobe` metros do chão (quem é levantado no colo).
 */
export interface Giro3 {
  frente: number;
  lado: number;
  torce: number;
}

export interface Membro {
  frente: number;
  abre: number;
  torce: number;
}

export interface PoseLivre {
  tronco: Giro3;
  cabeca: Giro3;
  bracoE: Membro;
  bracoD: Membro;
  pernaE: Membro;
  pernaD: Membro;
  sobe: number;
  olhos: number;
  noAr: number;
}

const giro = (frente = 0, lado = 0, torce = 0): Giro3 => ({ frente, lado, torce });
const membro = (frente = 0, abre = 0, torce = 0): Membro => ({ frente, abre, torce });

/** em pé, parado: os braços soltos um tico para fora (o `BRACO_SOLTO` do rig) */
export const POSE_NEUTRA: PoseLivre = {
  tronco: giro(),
  cabeca: giro(),
  bracoE: membro(0, 0.17),
  bracoD: membro(0, 0.17),
  pernaE: membro(),
  pernaD: membro(),
  sobe: 0,
  olhos: 0,
  noAr: 0,
};

/** monta uma pose a partir da neutra, só com o que muda */
export function pose(p: {
  tronco?: Partial<Giro3>;
  cabeca?: Partial<Giro3>;
  bracoE?: Partial<Membro>;
  bracoD?: Partial<Membro>;
  pernaE?: Partial<Membro>;
  pernaD?: Partial<Membro>;
  sobe?: number;
  olhos?: number;
  noAr?: number;
}): PoseLivre {
  const N = POSE_NEUTRA;
  return {
    tronco: { ...N.tronco, ...p.tronco },
    cabeca: { ...N.cabeca, ...p.cabeca },
    bracoE: { ...N.bracoE, ...p.bracoE },
    bracoD: { ...N.bracoD, ...p.bracoD },
    pernaE: { ...N.pernaE, ...p.pernaE },
    pernaD: { ...N.pernaD, ...p.pernaD },
    sobe: p.sobe ?? N.sobe,
    olhos: p.olhos ?? N.olhos,
    noAr: p.noAr ?? N.noAr,
  };
}

/** o espelho: o lado esquerdo vira o direito (e o tronco e a cabeça deitam e torcem para o outro lado) */
export function espelhar(p: PoseLivre): PoseLivre {
  const g = (q: Giro3): Giro3 => ({ frente: q.frente, lado: -q.lado, torce: -q.torce });
  // (o `abre` e o `torce` dos membros já são simétricos: os dois lados abrem para fora e torcem para a frente)
  const m = (q: Membro): Membro => ({ ...q });
  return {
    tronco: g(p.tronco), cabeca: g(p.cabeca),
    bracoE: m(p.bracoD), bracoD: m(p.bracoE), pernaE: m(p.pernaD), pernaD: m(p.pernaE),
    sobe: p.sobe, olhos: p.olhos, noAr: p.noAr,
  };
}

const l = (a: number, b: number, k: number): number => a + (b - a) * k;
const lg = (a: Giro3, b: Giro3, k: number): Giro3 => ({ frente: l(a.frente, b.frente, k), lado: l(a.lado, b.lado, k), torce: l(a.torce, b.torce, k) });
const lm = (a: Membro, b: Membro, k: number): Membro => ({ frente: l(a.frente, b.frente, k), abre: l(a.abre, b.abre, k), torce: l(a.torce, b.torce, k) });

/** a mistura em linha reta de duas poses (k de 0 a 1) */
export function misturar(a: PoseLivre, b: PoseLivre, k: number): PoseLivre {
  return {
    tronco: lg(a.tronco, b.tronco, k), cabeca: lg(a.cabeca, b.cabeca, k),
    bracoE: lm(a.bracoE, b.bracoE, k), bracoD: lm(a.bracoD, b.bracoD, k),
    pernaE: lm(a.pernaE, b.pernaE, k), pernaD: lm(a.pernaD, b.pernaD, k),
    sobe: l(a.sobe, b.sobe, k), olhos: l(a.olhos, b.olhos, k), noAr: l(a.noAr, b.noAr, k),
  };
}

/** soma por cima (o balanço, o tremido): os ângulos de `b` multiplicados por `k` somados aos de `a` */
export function somar(a: PoseLivre, b: PoseLivre, k = 1): PoseLivre {
  const sg = (x: Giro3, y: Giro3): Giro3 => ({ frente: x.frente + y.frente * k, lado: x.lado + y.lado * k, torce: x.torce + y.torce * k });
  const sm = (x: Membro, y: Membro): Membro => ({ frente: x.frente + y.frente * k, abre: x.abre + y.abre * k, torce: x.torce + y.torce * k });
  return {
    tronco: sg(a.tronco, b.tronco), cabeca: sg(a.cabeca, b.cabeca),
    bracoE: sm(a.bracoE, b.bracoE), bracoD: sm(a.bracoD, b.bracoD),
    pernaE: sm(a.pernaE, b.pernaE), pernaD: sm(a.pernaD, b.pernaD),
    sobe: a.sobe + b.sobe * k, olhos: a.olhos + b.olhos * k, noAr: a.noAr + b.noAr * k,
  };
}

/** uma pose de diferença (para `somar`): tudo zero menos o que se pede */
export function delta(p: Parameters<typeof pose>[0]): PoseLivre {
  const z = { tronco: giro(), cabeca: giro(), bracoE: membro(), bracoD: membro(), pernaE: membro(), pernaD: membro() };
  return {
    tronco: { ...z.tronco, ...p.tronco }, cabeca: { ...z.cabeca, ...p.cabeca },
    bracoE: { ...z.bracoE, ...p.bracoE }, bracoD: { ...z.bracoD, ...p.bracoD },
    pernaE: { ...z.pernaE, ...p.pernaE }, pernaD: { ...z.pernaD, ...p.pernaD },
    sobe: p.sobe ?? 0, olhos: p.olhos ?? 0, noAr: p.noAr ?? 0,
  };
}

/**
 * A CHAVE DE UMA FILA: em que segundo a pose vale. A fila é interpolada por Hermite com as inclinações de
 * Catmull-Rom (ver `inclinacao`): passa por toda chave com a velocidade contínua, que é o que tira o tranco de uma
 * pose para a outra. Duas chaves iguais seguidas seguram a pose parada (o "pose e respira").
 */
export interface ChaveDePose {
  t: number;
  p: PoseLivre;
}

/**
 * A inclinação de um valor numa chave, em unidades por segundo: a de Catmull-Rom (a reta entre a chave de antes e a
 * de depois), ZERO nas pontas da fila e onde o valor vira (sobe e desce, ou fica parado de um lado) — é o que impede
 * a curva de passar do ponto e tremer numa pose segurada. A mesma conta dos dois lados de cada chave: a velocidade
 * não dá salto.
 */
const inclinacao = (fila: readonly ChaveDePose[], vals: readonly number[], i: number): number => {
  if (i <= 0 || i >= fila.length - 1) return 0;
  const antes = vals[i] - vals[i - 1], depois = vals[i + 1] - vals[i];
  if (antes * depois <= 0) return 0;
  // Fritsch–Carlson: no máximo 3× a reta de cada lado, para a pose nunca passar da chave (sem ricochete)
  const m = (vals[i + 1] - vals[i - 1]) / (fila[i + 1].t - fila[i - 1].t);
  const teto = 3 * Math.min(Math.abs(antes / (fila[i].t - fila[i - 1].t)), Math.abs(depois / (fila[i + 1].t - fila[i].t)));
  return Math.sign(m) * Math.min(Math.abs(m), teto);
};

const achatar = (p: PoseLivre): number[] => [
  p.tronco.frente, p.tronco.lado, p.tronco.torce, p.cabeca.frente, p.cabeca.lado, p.cabeca.torce,
  p.bracoE.frente, p.bracoE.abre, p.bracoE.torce, p.bracoD.frente, p.bracoD.abre, p.bracoD.torce,
  p.pernaE.frente, p.pernaE.abre, p.pernaE.torce, p.pernaD.frente, p.pernaD.abre, p.pernaD.torce,
  p.sobe, p.olhos, p.noAr,
];
const montar = (v: number[]): PoseLivre => ({
  tronco: giro(v[0], v[1], v[2]), cabeca: giro(v[3], v[4], v[5]),
  bracoE: membro(v[6], v[7], v[8]), bracoD: membro(v[9], v[10], v[11]),
  pernaE: membro(v[12], v[13], v[14]), pernaD: membro(v[15], v[16], v[17]),
  sobe: v[18], olhos: Math.max(0, Math.min(1, v[19])), noAr: Math.max(0, Math.min(1, v[20])),
});

/** a pose da fila no segundo `t` (antes da primeira chave, a primeira; depois da última, a última) */
export function poseNaFila(fila: readonly ChaveDePose[], t: number): PoseLivre {
  if (t <= fila[0].t) return fila[0].p;
  const n = fila.length;
  if (t >= fila[n - 1].t) return fila[n - 1].p;
  let i = 0;
  while (i + 1 < n && t >= fila[i + 1].t) i++;
  const b = fila[i], c = fila[i + 1];
  const d = c.t - b.t;
  const u = (t - b.t) / d, u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const vals = fila.map((ch) => achatar(ch.p));
  const nv = vals[0].length;
  const saida: number[] = [];
  for (let k = 0; k < nv; k++) {
    const col = vals.map((v) => v[k]);
    saida.push(h00 * col[i] + h10 * d * inclinacao(fila, col, i) + h01 * col[i + 1] + h11 * d * inclinacao(fila, col, i + 1));
  }
  return montar(saida);
}
