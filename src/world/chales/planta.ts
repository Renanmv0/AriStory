import * as THREE from 'three';

/**
 * ================================================== A PLANTA DOS CHALÉS DO RIO
 *
 * O destino da viagem dos bebitos (`docs/CHALES.md`): um condomínio de chalés na floresta, com um rio grande
 * passando no meio e a casa principal POR CIMA dele, uma perna em cada margem.
 *
 * O RIO É UMA CONTA. Uma curva só (`PONTOS`) diz por onde ele passa e com que largura, e tudo o que precisa saber
 * "onde é a água?" pergunta aqui: a malha e a correnteza (o shader anda em `s`, o quanto se desceu do rio, e `l`,
 * o lado), a margem em relevo, a altura em que cada um pisa, os colisores, as pedras, as folhas que descem
 * boiando, o castor que nada e o passeio de boia.
 *
 *   a cachoeira (lá em cima, atrás e à direita) → o poço e o cais da boia → por baixo da CASA GRANDE → a ponte →
 *   o remanso → a BARRAGEM dos castores → o rio de baixo, 60 cm mais fundo, que some na floresta.
 *
 * O chão que se anda é `y = 0`. A água corre 40 cm abaixo dele, e a margem desce até ela num barranco de 2,4 m em
 * que se pisa (o motor pergunta a altura por `g.relevo`): dá para chegar com o pé na beira.
 */

/** por onde o rio passa: [x, z, meia largura] */
const PONTOS: ReadonlyArray<readonly [number, number, number]> = [
  [3.2, -50, 3.0], [3.2, -40, 3.0], [3.2, -33, 4.4], [3.0, -28.6, 6.3], [1.2, -22.2, 4.7], [0, -14, 4.0], [-1.4, -5, 4.3],
  [-5.4, 3.6, 4.5], [-5.0, 12, 5.3], [0.2, 19.2, 7.6], [4.2, 25.2, 7.0], [6.6, 31.4, 4.6], [5.4, 42, 4.7], [-3, 56, 5.2], [-16, 76, 5.6], [-30, 100, 6],
];

/** até onde a margem sobe da água ao chão de andar */
export const BARRANCO = 2.4;
/** o nível da água antes e depois da barragem */
export const NIVEL = { alto: -0.4, baixo: -1.0 } as const;

const PASSO = 0.25;

export interface PontoDoRio { x: number; z: number; /** para onde a água vai */ tx: number; tz: number; /** o lado: `+l` */ nx: number; nz: number; meia: number }

function amostrar(): PontoDoRio[] {
  // a meia largura vai de carona no `y` da curva
  const curva = new THREE.CatmullRomCurve3(PONTOS.map(([x, z, m]) => new THREE.Vector3(x, m, z)), false, 'centripetal');
  const finos: THREE.Vector3[] = curva.getPoints(2400);
  const saida: PontoDoRio[] = [];
  let andou = 0, proximo = 0;
  for (let i = 1; i < finos.length; i++) {
    const a = finos[i - 1], b = finos[i], d = Math.hypot(b.x - a.x, b.z - a.z);
    while (proximo <= andou + d) {
      const k = (proximo - andou) / d, tx = (b.x - a.x) / d, tz = (b.z - a.z) / d;
      saida.push({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, tx, tz, nx: tz, nz: -tx, meia: a.y + (b.y - a.y) * k });
      proximo += PASSO;
    }
    andou += d;
  }
  return saida;
}

const AMOSTRAS = amostrar();
export const COMPRIMENTO_DO_RIO = (AMOSTRAS.length - 1) * PASSO;

/** o rio a `s` metros da nascente */
export function noRio(s: number, alvo: PontoDoRio = { x: 0, z: 0, tx: 0, tz: 1, nx: 1, nz: 0, meia: 4 }): PontoDoRio {
  const k = Math.max(0, Math.min(AMOSTRAS.length - 1.001, s / PASSO)), i = Math.floor(k), f = k - i, a = AMOSTRAS[i], b = AMOSTRAS[i + 1];
  alvo.x = a.x + (b.x - a.x) * f; alvo.z = a.z + (b.z - a.z) * f; alvo.meia = a.meia + (b.meia - a.meia) * f;
  const tx = a.tx + (b.tx - a.tx) * f, tz = a.tz + (b.tz - a.tz) * f, t = Math.hypot(tx, tz) || 1;
  alvo.tx = tx / t; alvo.tz = tz / t; alvo.nx = alvo.tz; alvo.nz = -alvo.tx;
  return alvo;
}

/** o ponto do mundo a `s` metros da nascente e `l` metros do meio (`+l` é o lado do `+X` quando a água vai para o `+Z`) */
export function naAgua(s: number, l: number): { x: number; z: number } {
  const p = noRio(s);
  return { x: p.x + p.nx * l, z: p.z + p.nz * l };
}

/** o `s` e o `l` de um ponto do mundo, e quanto ele está FORA da água (negativo: dentro) */
export function doRio(x: number, z: number): { s: number; l: number; fora: number; meia: number } {
  let melhor = 0, d2 = Infinity;
  for (let i = 0; i < AMOSTRAS.length; i += 6) {
    const a = AMOSTRAS[i], d = (x - a.x) ** 2 + (z - a.z) ** 2;
    if (d < d2) { d2 = d; melhor = i; }
  }
  const de = Math.max(0, melhor - 6), ate = Math.min(AMOSTRAS.length - 1, melhor + 6);
  for (let i = de; i <= ate; i++) {
    const a = AMOSTRAS[i], d = (x - a.x) ** 2 + (z - a.z) ** 2;
    if (d < d2) { d2 = d; melhor = i; }
  }
  const a = AMOSTRAS[melhor], dx = x - a.x, dz = z - a.z, l = dx * a.nx + dz * a.nz, s = melhor * PASSO + dx * a.tx + dz * a.tz;
  return { s, l, fora: Math.abs(l) - a.meia, meia: a.meia };
}

/** o `s` do ponto do rio mais perto de (x, z) */
export const sDe = (x: number, z: number): number => doRio(x, z).s;

// ================================================================== os lugares

/** onde fica cada coisa ao longo do rio (em `s`) */
export const S = {
  cachoeira: sDe(3.2, -33.4),
  cais: sDe(3, -27.2),
  casa: sDe(0, -14),
  pedras: sDe(-1.9, -3.4),
  ponte: sDe(-5.4, 4.6),
  remanso: sDe(0.2, 19.2),
  barragem: sDe(4.8, 26.6),
} as const;

/** a barragem: quanto ela engrossa para cada lado e a altura do alto dela */
export const BARRAGEM = { meia: 0.95, topo: 0.18 } as const;

/** a barragem é um ARCO com a barriga contra a correnteza: quanto ela recua (em `s`) a `l` metros do meio */
export const arcoDaBarragem = (l: number): number => { const m = 8.5; return -(1 - Math.min(1, l / m) ** 2) * 1.1; };

/** o nível da água em `s` (o degrau é debaixo da barragem) */
export const nivel = (s: number, l = 0): number => { const k = THREE.MathUtils.smoothstep(s - S.barragem - arcoDaBarragem(l), -0.35, 0.35); return NIVEL.alto + (NIVEL.baixo - NIVEL.alto) * k; };

/** a casa grande: as pernas (uma em cada margem), o vão por onde o rio passa e a varanda por cima dele */
export const CASA = {
  x: 0, z: -14, /** meia fundura */ fundo: 4.6, /** a perna: de `dentro` a `fora`, em `x` */ dentro: 4.65, fora: 9.0,
  /** o piso de cima, a cumeeira e o tanto que a varanda avança */ piso: 3.3, cumeeira: 11.4, varanda: 2.3,
} as const;

/** a ponte: o vão entre as cabeceiras (em `l`), a largura e quanto o arco sobe */
export const PONTE = { meia: 7.3, largura: 2.3, arco: 0.95 } as const;

export interface LugarDoChale { x: number; z: number; giro: number; nome: string }
/**
 * os chalezinhos: o primeiro é o dos bebitos, e o ÚLTIMO é o do hóspede que ninguém vê, um pouco afastado dos outros, no fim
 * de uma trilha só dele (pedido do Renan, 2027-01-01: "um pouco mais afastado, de forma que dê curiosidade de ir lá ver")
 */
export const CHALES: readonly LugarDoChale[] = [
  { x: -16.4, z: -4.6, giro: 0.86, nome: 'bebitos' },
  { x: -25.6, z: -13.5, giro: 0.7, nome: 'pinha' },
  { x: -26.4, z: 6.4, giro: 0.98, nome: 'folha' },
  { x: 16.2, z: -11.9, giro: 0.42, nome: 'cogumelo' },
  { x: 26.0, z: -1.6, giro: 0.5, nome: 'flor' },
  { x: 26.0, z: 25.6, giro: 0.36, nome: 'castor' },
];
/** o tamanho do chalezinho por fora (com a varandinha da frente) */
export const CHALE = { largura: 5.4, fundura: 5.2, varanda: 1.9, altura: 5.5 } as const;

/**
 * O CHALÉ VIP (`chaleVip.ts`), o do prêmio secreto: no alto da margem de lá, com os pinheiros atrás e a cachoeira do lado.
 * As medidas estão no quadro dele (a frente é o `+Z`): o "A" grande, a ala de pedra encostada à direita e o deque.
 */
export const VIP = {
  x: 21.2, z: -21.6, giro: 0.36, /** o alto do deque */ deque: 0.42,
  /** o "A": meia largura no pé, a cumeeira, a parede da frente, a de trás e a ponta do beiral */ meia: 3.7, alto: 8.3, frente: 2.3, fundo: -3.9, beiral: 3.8,
  /** a ala: de `x0` a `x1`, de `z0` a `z1`, até `alto` */ ala: { x0: 2.0, x1: 7.0, z0: -3.4, z1: 1.6, alto: 3.1 },
  /** o deque são dois retângulos: o da entrada e o da banheira [x0, z0, x1, z1] */
  deques: [[-3.7, 2.3, 3.0, 6.4], [3.0, 1.6, 6.9, 5.3]] as ReadonlyArray<readonly [number, number, number, number]>,
  /** a escadinha (o meio), o sofá do fogo, a mesa de fogo e a banheira */
  escada: { x: 0.9, meia: 1.15, fundo: 0.95 }, sofa: { x: -2.2, z: 4.55 }, fogo: { x: -2.2, z: 5.75 }, banheira: { x: 5.45, z: 3.5, meia: 1.1 },
} as const;
/** do quadro do Chalé VIP para o mundo, e a volta */
export const doVip = (x: number, z: number): [number, number] => [VIP.x + Math.cos(VIP.giro) * x + Math.sin(VIP.giro) * z, VIP.z - Math.sin(VIP.giro) * x + Math.cos(VIP.giro) * z];
export const noVip = (x: number, z: number): [number, number] => { const dx = x - VIP.x, dz = z - VIP.z, c = Math.cos(VIP.giro), s = Math.sin(VIP.giro); return [c * dx - s * dz, s * dx + c * dz]; };
/** a altura do deque dele em (x, z), subindo pela escadinha (0 fora) */
export function dequeDoVip(x: number, z: number): number {
  const [a, b] = noVip(x, z); for (const [x0, z0, x1, z1] of VIP.deques) if (a > x0 - 0.05 && a < x1 + 0.05 && b > z0 - 0.4 && b < z1 + 0.05) return VIP.deque;
  const E = VIP.escada, f = b - VIP.deques[0][3]; return Math.abs(a - E.x) < E.meia + 0.1 && f >= 0 && f < E.fundo ? VIP.deque * (1 - f / E.fundo) : 0;
}

export const LUGARES = {
  /** onde o táxi deixa os dois, e o pórtico de troncos */
  portico: { x: -26.5, z: 21.5, giro: Math.PI / 2 },
  fogueira: { x: 12.2, z: 6.6 },
  ofuro: { x: -11.9, z: -7.6 },
  /** a tina do Ofurô Lotado (o minigame), na clareirinha atrás do ofurô: de frente para a trilha e para a câmera */
  lotado: { x: -14.3, z: -11.2, giro: 0.72 },
  rede: { x: -20.2, z: 8.0, giro: 0.72 },
  /** a prainha do remanso, de onde se vê a barragem */
  prainha: { x: -7.4, z: 21.6 },
  /** a árvore que o castor rói */
  roendo: { x: 16.2, z: 25.4 },
  mirante: { x: 11.6, z: 17.4 },
  /** o mural dos chaveiros, na chegada: de costas para a mata, de frente para a trilha e para a câmera */
  mural: { x: -24.5, z: 15.5, giro: 0.74 },
  /** os dois peixes de fora, do Seu Aquino (`peixesDoAquino.ts`): as carpas de pano na beira do rio (o vento delas sopra para `giro`), e a fonte, do lado de lá */
  carpas: { x: -12.5, z: 8.4, giro: 0.72 },
  fonte: { x: 14.3, z: -1.3, giro: 0.5 },
} as const;

/**
 * A RODA DA SORTE (`rodaDaSorte.ts`), na margem de lá, logo depois da varanda da casa grande: o meio da roda dentro
 * d'água, o deque da margem até a beira, e onde ficam o castor de madeira que come a ficha e o ninho em que a bolota cai
 * (tudo no mundo: o quadro da peça é o meio da roda, sem giro).
 */
export const RODA_DA_SORTE = {
  x: 2.0, z: -5.5, raio: 1.72, eixo: NIVEL.alto + 1.72 - 0.47,
  deque: { x0: 2.85, x1: 6.7, z0: -6.95, z1: -3.55, y: 0.06 },
  totem: { x: 5.25, z: -6.45, giro: 0.55 },
  poste: { x: 4.0, z: -6.35 },
  ninho: { x: 3.55, z: -4.15, y: 0.42 },
} as const;
/**
 * A RODA DA VOVÓ, a segunda (pedido do Renan, 2026-12-28): a MESMA máquina, levada inteira para a margem de lá depois da
 * ponte, antes do remanso. O quadro dela é o da primeira, andado e girado para acompanhar a água: quem pergunta por um
 * lugar dela passa o ponto da primeira roda por `daVovo`, e a volta é `noVovo`.
 */
export const RODA_DA_VOVO = ((): { x: number; z: number; giro: number } => {
  const fora = doRio(RODA_DA_SORTE.x, RODA_DA_SORTE.z).fora, p = noRio(sDe(-5.1, 12.4)), l = p.meia + fora;
  return { x: p.x + p.nx * l, z: p.z + p.nz * l, giro: Math.atan2(p.tx, p.tz) + 0.05 };
})();
const COS_V = Math.cos(RODA_DA_VOVO.giro), SEN_V = Math.sin(RODA_DA_VOVO.giro);
export const daVovo = (x: number, z: number): [number, number] => { const a = x - RODA_DA_SORTE.x, b = z - RODA_DA_SORTE.z; return [RODA_DA_VOVO.x + COS_V * a + SEN_V * b, RODA_DA_VOVO.z - SEN_V * a + COS_V * b]; };
export const noVovo = (x: number, z: number): [number, number] => { const a = x - RODA_DA_VOVO.x, b = z - RODA_DA_VOVO.z; return [RODA_DA_SORTE.x + COS_V * a - SEN_V * b, RODA_DA_SORTE.z + SEN_V * a + COS_V * b]; };
const noDequeDaRoda = (x: number, z: number, m = 0): boolean => { const D = RODA_DA_SORTE.deque; return x > D.x0 - m && x < D.x1 + m && z > D.z0 - m && z < D.z1 + m; };

/** até onde se anda */
export const LIMITES = { x0: -30.5, z0: -28.6, x1: 30, z1: 32.5 } as const;

// ================================================================== a altura do chão

/** o barranco: 0 na água, 1 no chão de andar — íngreme na beira e chegando manso em cima */
export const subida = (fora: number): number => { const t = Math.max(0, Math.min(1, fora / BARRANCO)); return 1 - (1 - t) * (1 - t); };

/** a altura do terreno em (x, z), sem ponte nem pedra: o barranco e, por baixo d'água, o leito */
export function alturaDoTerreno(x: number, z: number): number {
  const r = doRio(x, z);
  if (r.fora >= BARRANCO) return 0;
  return alturaDaMargem(r.s, r.fora);
}
export function alturaDaMargem(s: number, fora: number): number {
  // (o degrau de um nível para o outro corre em 3 m, por baixo da barragem)
  const k = THREE.MathUtils.smoothstep(s, S.barragem - 1.2, S.barragem + 1.2), y = NIVEL.alto + (NIVEL.baixo - NIVEL.alto) * k;
  if (fora < 0) return y + Math.max(fora * 0.62, -1.2);
  return y * (1 - subida(fora));
}

/** o quadro da ponte: o meio dela, para onde ela atravessa e o giro */
export const EIXO_DA_PONTE = ((): { x: number; z: number; ux: number; uz: number; giro: number } => {
  const p = noRio(S.ponte);
  return { x: p.x, z: p.z, ux: p.nx, uz: p.nz, giro: Math.atan2(-p.nz, p.nx) };
})();

/** a altura do tabuleiro da ponte a `a` metros do meio dela */
export const arcoDaPonte = (a: number): number => { const t = Math.min(1, Math.abs(a) / PONTE.meia); return 0.05 + PONTE.arco * (1 - t * t); };

/** a barragem no mundo: o meio e o sentido em que ela atravessa */
export const EIXO_DA_BARRAGEM = ((): { x: number; z: number; ux: number; uz: number; meia: number } => { const p = noRio(S.barragem); return { x: p.x, z: p.z, ux: p.nx, uz: p.nz, meia: p.meia }; })();

/** as pedras de atravessar: [s, l, raio] — a trilha de pedra em pedra, da margem de cá à de lá */
export const PEDRAS_DE_PULAR: ReadonlyArray<readonly [number, number, number]> = ((): Array<readonly [number, number, number]> => {
  const lista: Array<readonly [number, number, number]> = [], quantas = 9, meia = noRio(S.pedras).meia + 0.35;
  for (let i = 0; i < quantas; i++) { const t = i / (quantas - 1); lista.push([S.pedras + Math.sin(t * Math.PI * 2.2) * 0.42, -meia + t * meia * 2, 0.47 + ((i * 7) % 5) * 0.022]); }
  return lista;
})();
export const TOPO_DAS_PEDRAS = 0.0;

/** a linha das pedras: quanto (x, z) está longe dela (em `s`), para o caminho de quem atravessa */
function nasPedras(x: number, z: number): boolean {
  const r = doRio(x, z);
  if (r.fora > 0.6 || Math.abs(r.s - S.pedras) > 1.5) return false;
  const meia = r.meia + 0.35, t = Math.max(0, Math.min(1, (r.l + meia) / (2 * meia))), eixo = S.pedras + Math.sin(t * Math.PI * 2.2) * 0.42;
  return Math.abs(r.s - eixo) < 0.75;
}

/** a altura em que se PISA (o relevo da cena): o terreno, a ponte e as pedras */
export function pisoEm(x: number, z: number): number {
  if (x > 14 && z < -12) return dequeDoVip(x, z);
  if (noDequeDaRoda(x, z, 0.12) || noDequeDaRoda(...noVovo(x, z), 0.12)) return RODA_DA_SORTE.deque.y;
  const dx = x - EIXO_DA_PONTE.x, dz = z - EIXO_DA_PONTE.z, a = dx * EIXO_DA_PONTE.ux + dz * EIXO_DA_PONTE.uz, b = -dx * EIXO_DA_PONTE.uz + dz * EIXO_DA_PONTE.ux;
  if (Math.abs(b) < PONTE.largura / 2 + 0.05 && Math.abs(a) < PONTE.meia + 0.4) return Math.max(arcoDaPonte(a), 0);
  if (nasPedras(x, z)) { const r = doRio(x, z); return Math.max(TOPO_DAS_PEDRAS - THREE.MathUtils.smoothstep(r.fora, -0.3, 0.6) * 0.12, r.fora > 0 ? alturaDaMargem(r.s, r.fora) : -1); }
  return Math.min(0, alturaDoTerreno(x, z));
}
