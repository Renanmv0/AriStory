import * as T from 'three';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { SomNome } from '../../audio/efeitos';
import { flat, luzNoChao, tintaDeLuz, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { arvore } from '../../world/arvores';
import { fundirComoFundo } from '../../world/fundir';
import { lampiaoDaCeia } from '../../world/natal/enfeitesDaCeia';
import { estrela } from '../../world/natal/decoracoesDeNatal';
import { bola } from './mesaDaCeia';
import { nevar } from './neve';

/*
 * O PRELÚDIO DA CHEGADA DO CAPY (pedido do Renan, 2026-12-13: "não quero que mude ela, mas queria que aumentasse o
 * tamanho da cutscene no começo e andando na neve dando uns drifts estilosos, mas quero que seja muito bem animada e
 * detalhada"). Antes de o farol aparecer na alameda, o Capy vem pelo BOSQUE de pinheiros atrás da ceia, de noite,
 * nevando: sai do meio das árvores, faz dois drifts em S entre os pinheiros, um grampo de lado em volta do pinheiro
 * enfeitado (em câmera lenta), um GIRO de 360° no lugar com a pata no alto, empina saindo dele e entra na alameda numa
 * curva longa, endireitando até a reta — e ali emenda, sem corte de movimento, no começo de sempre da cena.
 *
 * O CONTRATO É O DA CENA: tudo é conta do relógio `C` (a moto, o Capy, a neve que espirra, o pó, a fumacinha do
 * escapamento, as marcas dos pneus e a câmera), nada guardado de um quadro para o outro. O prelúdio inteiro mora em
 * `C < C_EMENDA`; dali em diante nada daqui aparece, e a cena é a de antes, conta por conta.
 *
 *  - O CAMINHO é integrado de trás para a frente a partir da emenda (a moto de `chegadaDoCapy.ts` em `C = −0,6`:
 *    `(0; 42,4)`, rumo `π`, a 14 m/s), por trechos de curvatura que sobe e desce em rampa — a curvatura contínua é o
 *    que deixa o drift entrar e sair macio. O drift é o ângulo da moto contra o caminho (`desvio`, a traseira saindo
 *    para fora) e a inclinação para dentro (`deita`), os dois filtrados no tempo (a traseira demora a voltar).
 *  - O GIRO é a moto rodando em volta da roda da frente, parada no lugar (a traseira risca um círculo na neve).
 *  - A EMPINADA é a moto girando em volta do ponto da roda de trás no chão.
 */

const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
const suave = (t: number): number => { const k = T.MathUtils.clamp(t, 0, 1); return k * k * (3 - 2 * k); };
/** um morro de 0 a 1 e de volta, entre `a` e `b`, com rampas de `r` */
const janela = (C: number, a: number, b: number, r: number): number => suave((C - a) / r) * (1 - suave((C - b) / r));

// ------------------------------------------------------------------ a emenda (o começo da cena de sempre)
/** o instante da emenda: dali em diante é a cena de sempre (o `C = −0,6` de `chegadaDoCapy.ts`) */
export const C_EMENDA = -.6;
/** a moto de `chegadaDoCapy.ts` nesse instante: na alameda, em `x = 0`, `z = 34 + 0,6 · 14`, rumo `π`, a 14 m/s */
const Z_EMENDA = 34 + .6 * 14, V_EMENDA = 14, S_EMENDA = -.6 * 14;
/** meia distância entre os eixos (as rodas em `z = ±1,02` na moto) */
const EIXO = 1.02;

// ------------------------------------------------------------------ o caminho
/** os trechos, em ordem: [comprimento, curvatura no começo, no fim] (curvatura > 0 vira para o `+X` da moto) */
const TRECHOS: ReadonlyArray<readonly [number, number, number]> = [
  [11, 0, 0],                       // a entrada: sai do meio dos pinheiros do fundo, à direita
  [3, 0, .32], [3, .32, 0],         // o primeiro drift, em volta do pinheiro de dentro
  [3.4, 0, -.32], [3.4, -.32, 0],   // o segundo, para o outro lado
  [2.5, 0, 0],
  [2.5, 0, -.33], [6.4, -.33, -.33], [2.5, -.33, 0], // o grampo em volta do pinheiro enfeitado
  [1.5, 0, 0],                      // freia: o giro é no fim deste trecho
  [2, 0, 0],                        // a empinada
  [1.5, 0, 1 / 6], [7.4, 1 / 6, 1 / 6], [1.5, 1 / 6, 0], // a curva longa até a alameda
  [5, 0, 0],                        // a reta: endireita e acelera até a emenda
];
const L = TRECHOS.reduce((a, t) => a + t[0], 0);
/** onde ele para e gira */
const S_GIRO = TRECHOS.slice(0, 10).reduce((a, t) => a + t[0], 0);
const DS = .02;
const N = Math.round(L / DS);

function curvatura(s: number): number {
  let ate = 0;
  for (const [len, k0, k1] of TRECHOS) {
    if (s <= ate + len) return k0 + (k1 - k0) * T.MathUtils.clamp((s - ate) / len, 0, 1);
    ate += len;
  }
  return 0;
}

/**
 * a velocidade pelo caminho: [s, m/s], antes e depois do giro. Mais devagar nos drifts e no grampo (o Renan achou a
 * primeira versão rápida demais, 2026-12-13): dá tempo de ver a traseira sair e o Capy pilotando.
 */
const VEL_ANTES: ReadonlyArray<readonly [number, number]> = [
  [0, 8], [11, 8], [12.5, 5.6], [23.8, 5.6], [25.5, 6], [28, 4.6], [31.5, 4.1], [35.2, 4.4], [37.4, 3], [S_GIRO, 1.2],
];
/**
 * a velocidade que DESENHA o drift (o quanto a traseira sai e a moto deita): a da primeira versão, para os drifts
 * continuarem largos com a moto mais devagar
 */
const VEL_DO_ESTILO: ReadonlyArray<readonly [number, number]> = [
  [0, 9.5], [11, 9.5], [12.5, 8.4], [23.8, 8.4], [25.5, 9.2], [28, 6.6], [31.5, 5.9], [35.2, 6.3], [37.4, 4.2], [S_GIRO, 1.5],
];
const VEL_DEPOIS: ReadonlyArray<readonly [number, number]> = [
  [S_GIRO, 1.2], [S_GIRO + 1.4, 4.8], [S_GIRO + 3.5, 7.4], [S_GIRO + 10.9, 8.8], [S_GIRO + 12.4, 10.2], [L, V_EMENDA],
];
function velocidade(s: number, estilo = false): number {
  const tabela = s < S_GIRO ? (estilo ? VEL_DO_ESTILO : VEL_ANTES) : VEL_DEPOIS;
  for (let i = 1; i < tabela.length; i++) {
    const [s0, v0] = tabela[i - 1], [s1, v1] = tabela[i];
    if (s <= s1) return T.MathUtils.lerp(v0, v1, suave((s - s0) / (s1 - s0)));
  }
  return tabela[tabela.length - 1][1];
}

// as tabelas: posição, rumo e curvatura por amostra, integradas de trás para a frente a partir da emenda
const PX = new Float64Array(N + 1), PZ = new Float64Array(N + 1), PH = new Float64Array(N + 1);
{
  let x = 0, z = Z_EMENDA, h = Math.PI;
  for (let i = N; i >= 0; i--) {
    PX[i] = x; PZ[i] = z; PH[i] = h;
    if (i > 0) {
      const k = curvatura((i - .5) * DS), meio = h - k * DS / 2;
      x -= Math.sin(meio) * DS; z -= Math.cos(meio) * DS; h -= k * DS;
    }
  }
}
// o tempo em cada amostra (sem o giro), e o drift e a inclinação filtrados no tempo
const TT = new Float64Array(N + 1), DESVIO = new Float64Array(N + 1), DEITA = new Float64Array(N + 1);
{
  let sl = 0, ln = 0;
  for (let i = 0; i <= N; i++) {
    const s = i * DS, vel = velocidade(s), k = curvatura(s), ve = velocidade(s, true);
    const dt = i ? DS / ((vel + velocidade(s - DS)) / 2) : 0;
    TT[i] = i ? TT[i - 1] + dt : 0;
    // o drift: a traseira sai para fora em proporção à curva e à velocidade; a moto deita para dentro
    const alvoSl = T.MathUtils.clamp(k * ve * .36, -1.1, 1.1);
    const alvoLn = -T.MathUtils.clamp(Math.atan(ve * ve * k / 9.8) * .62, -.8, .8);
    sl += (alvoSl - sl) * (1 - Math.exp(-dt / .2));
    ln += (alvoLn - ln) * (1 - Math.exp(-dt / .14));
    // chegando na emenda, tudo endireita (lá a moto da cena vem reta)
    const fim = suave((L - s) / 2.5);
    DESVIO[i] = sl * fim;
    DEITA[i] = ln * fim;
  }
}

// ------------------------------------------------------------------ o relógio do prelúdio
/** quanto tempo ele ainda vem escondido no meio dos pinheiros antes do começo do caminho (a 9,5 m/s) */
const ENTRADA = 1.4;
const T_GIRO = 2.3;
/** quanto dura a empinada saindo do giro */
const T_EMPINA = 1.05;
const I_GIRO = Math.round(S_GIRO / DS);
const T_ANTES = TT[I_GIRO];
/** o começo do prelúdio: o relógio da cena começa aqui */
export const C_INI = C_EMENDA - (ENTRADA + TT[N] + T_GIRO);
const C_CAMINHO = C_INI + ENTRADA;
const C_GIRO = C_CAMINHO + T_ANTES;
const C_GIRO_FIM = C_GIRO + T_GIRO;

/** o instante em que ele passa pelo ponto `s` do caminho */
function quando(s: number): number {
  const i = T.MathUtils.clamp(s / DS, 0, N), a = Math.floor(i), b = Math.min(N, a + 1);
  const t = T.MathUtils.lerp(TT[a], TT[b], i - a);
  return C_CAMINHO + t + (s > S_GIRO ? T_GIRO : 0);
}
/** o ponto do caminho no tempo `t` do caminho (sem o giro) */
function sDoTempo(t: number): number {
  let a = 0, b = N;
  while (b - a > 1) { const m = (a + b) >> 1; if (TT[m] <= t) a = m; else b = m; }
  const k = TT[b] > TT[a] ? (t - TT[a]) / (TT[b] - TT[a]) : 0;
  return (a + T.MathUtils.clamp(k, 0, 1)) * DS;
}

interface Estado { s: number; giro: number; desde: number }
function estado(C: number): Estado {
  const t = C - C_CAMINHO;
  if (t < 0) return { s: t * velocidade(0), giro: -1, desde: -1 };
  if (t < T_ANTES) return { s: sDoTempo(t), giro: -1, desde: -1 };
  if (t < T_ANTES + T_GIRO) return { s: S_GIRO, giro: (t - T_ANTES) / T_GIRO, desde: -1 };
  return { s: Math.min(L, sDoTempo(t - T_GIRO)), giro: -1, desde: t - T_ANTES - T_GIRO };
}
interface Amostra { x: number; z: number; h: number; desvio: number; deita: number }
function amostra(s: number): Amostra {
  if (s <= 0) {
    // antes do caminho: a reta da entrada, para trás
    return { x: PX[0] + Math.sin(PH[0]) * s, z: PZ[0] + Math.cos(PH[0]) * s, h: PH[0], desvio: 0, deita: 0 };
  }
  const i = Math.min(N, s / DS), a = Math.floor(i), b = Math.min(N, a + 1), k = i - a;
  return {
    x: T.MathUtils.lerp(PX[a], PX[b], k), z: T.MathUtils.lerp(PZ[a], PZ[b], k), h: T.MathUtils.lerp(PH[a], PH[b], k),
    desvio: T.MathUtils.lerp(DESVIO[a], DESVIO[b], k), deita: T.MathUtils.lerp(DEITA[a], DEITA[b], k),
  };
}

/** o quanto a moto rodou do giro (de 0 a −2π, devagar nas pontas e ligeiro no meio) */
const rodaDoGiro = (u: number): number => -(u - Math.sin(2 * Math.PI * u) / (2 * Math.PI)) * Math.PI * 2;

/** a moto no prelúdio: a mesma forma da pose de `chegadaDoCapy.ts`, mais a empinada e o drift */
export interface PoseNoPreludio {
  x: number; z: number; yaw: number; deita: number; pula: number; s: number;
  /** o nariz para cima (negativo) na empinada */
  pitch: number;
  /** o rumo do caminho (sem o drift) */
  h: number;
  /** o drift de agora (no giro, o de mentira: a traseira saindo para fora do círculo) */
  desvio: number;
  giro: number;
  desde: number;
}
export function poseNoPreludio(C: number): PoseNoPreludio {
  const e = estado(C), a = amostra(e.s);
  let yaw = a.h + a.desvio, deita = a.deita + Math.sin(C * 5) * .02, x = a.x, z = a.z, pitch = 0, pula = 0;
  let desvio = a.desvio;
  // a moto quica de leve na neve fofa quando a traseira está solta
  const odo = e.giro >= 0 ? S_GIRO + 10 * e.giro - 10 : e.desde >= 0 ? e.s : e.s - 10;
  pula = .016 * Math.abs(Math.sin(odo * 2.3)) * Math.min(1, Math.abs(a.desvio) * 2);
  if (e.giro >= 0) {
    // o giro: a roda da frente parada no lugar, a moto rodando em volta dela, deitada para dentro
    const u = e.giro, rumo0 = a.h + a.desvio;
    const fx = a.x + Math.sin(rumo0) * EIXO, fz = a.z + Math.cos(rumo0) * EIXO;
    yaw = rumo0 + rodaDoGiro(u);
    x = fx - Math.sin(yaw) * EIXO; z = fz - Math.cos(yaw) * EIXO;
    const forca = Math.sin(Math.PI * u) ** .6;
    deita += .45 * forca;
    desvio = -.95 * forca;
  } else if (e.desde >= 0 && e.desde < T_EMPINA) {
    // a empinada: a moto gira em volta do ponto da roda de trás no chão
    pitch = -.32 * Math.sin(Math.PI * e.desde / T_EMPINA) ** .7;
    pula += -EIXO * Math.sin(pitch);
    const recua = EIXO * (1 - Math.cos(pitch));
    x -= Math.sin(yaw) * recua; z -= Math.cos(yaw) * recua;
  }
  // o odômetro emenda no `s` da cena de sempre (−8,4 na emenda): as rodas não pulam
  return { x, z, yaw, deita, pula, s: odo - L + S_EMENDA, pitch, h: a.h, desvio, giro: e.giro, desde: e.desde };
}

/** o jeito de pilotar (o Capy, `Capy.estiloNaMoto`) */
export interface EstiloNaMoto { inclina: number; olha: number; pe: number; aceno: number }
export const SEM_ESTILO: EstiloNaMoto = { inclina: 0, olha: 0, pe: 0, aceno: 0 };
/** o Capy no prelúdio: inclina o corpo para dentro, olha para onde vai, põe o pé na neve no drift e acena no giro */
export function estiloNoPreludio(C: number, m: PoseNoPreludio): EstiloNaMoto {
  const d = m.desvio;
  return {
    inclina: m.deita * .35,
    olha: T.MathUtils.clamp(d * .8, -.7, .7),
    pe: Math.sign(d) * suave((Math.abs(d) - .4) / .35),
    // a pata no alto do meio do giro até o fim da empinada
    aceno: janela(C, C_GIRO + .3 * T_GIRO, C_GIRO_FIM + T_EMPINA + .15, .25),
  };
}

/** o ZOOM no Capy, no segundo drift: de `quando(S_ZOOM[0])` até o grampo, o ápice no pinheiro do S */
const S_ZOOM = [16.9, 20.4, 23.2] as const;
/** a câmera lenta: no ápice do zoom e no do grampo, o relógio anda mais devagar */
export function escalaNoPreludio(C: number): number {
  if (C >= C_EMENDA) return 1;
  return 1 - .55 * janela(C, quando(28.6), quando(33.6), .35) - .6 * janela(C, quando(18.8), quando(21.6), .4);
}

/** o mesmo formato do plano de `chegadaDoCapy.ts` */
export interface PlanoDoPreludio { nome: string; de: T.Vector3; para: T.Vector3; k: number }

/** o rumo do caminho, mais calmo (a média em volta de `s`), para a câmera que acompanha não sacudir */
function rumoCalmo(s: number, raio: number): number {
  let sx = 0, sz = 0;
  for (let i = -4; i <= 4; i++) { const h = amostra(s + (i / 4) * raio).h; sx += Math.sin(h); sz += Math.cos(h); }
  return Math.atan2(sx, sz);
}

/** a câmera do grampo, rente à neve do lado de fora da curva (nenhum pinheiro em volta dela) */
const CAMERA_DO_GRAMPO = v(-20.2, .75, 56.6);
const C_DRIFT = quando(12.5), C_GRAMPO = quando(25), C_DE_CIMA = quando(36.4);
// o ponto em volta do qual ele gira, e o ponto da câmera da empinada
const NO_GIRO = amostra(S_GIRO);
const FRENTE_DO_GIRO = v(NO_GIRO.x + Math.sin(NO_GIRO.h + NO_GIRO.desvio) * EIXO, 0, NO_GIRO.z + Math.cos(NO_GIRO.h + NO_GIRO.desvio) * EIXO);

/** a câmera de cada momento do prelúdio */
export function planoNoPreludio(C: number, m: PoseNoPreludio): PlanoDoPreludio {
  const naMoto = v(m.x, .85 + m.pula, m.z);
  if (C < C_DRIFT) {
    // 1. o bosque de noite, do alto: a câmera desce devagar, e o farol acende no meio dos pinheiros do fundo
    const u = suave((C - C_INI) / (C_DRIFT - C_INI));
    const segue = suave((C - C_CAMINHO + .2) / 1.4) * .75;
    return {
      nome: 'bosque',
      de: v(-3.2, 8.2, 40.5).lerp(v(-1.2, 3.1, 45.2), u),
      para: v(9.5, 1.2, 57).lerp(naMoto, segue),
      k: .4,
    };
  }
  const s = estado(C).s;
  if (C >= quando(S_ZOOM[0]) && C < C_GRAMPO) {
    // 2b. o ZOOM no Capy, no segundo drift: a câmera vai do lado de DENTRO da curva (para onde ele olha), um pouco à
    //     frente e acima da cabeça — por cima da carenagem, que de frente tapa ele — e fecha nele em câmera lenta até o
    //     ápice: o pé na neve, o corpo deitado para ela, a cabeça virada; depois abre de novo, chegando no grampo. O
    //     rumo dela fica no meio do caminho e da moto: a traseira escorregando ainda se vê no quadro.
    const h = estado(C).s >= 0 ? amostra(s).h + m.desvio * .5 : m.yaw;
    const f = v(Math.sin(h), 0, Math.cos(h)), lado = v(Math.cos(h), 0, -Math.sin(h));
    const dentro = Math.sign(curvatura(S_ZOOM[1]));
    const p = v(m.x, 0, m.z);
    const fecha = suave((s - S_ZOOM[0]) / (S_ZOOM[1] - S_ZOOM[0])) * (1 - suave((s - S_ZOOM[1] - .4) / (S_ZOOM[2] - S_ZOOM[1])));
    // a cabeça dele: deitada com o corpo para dentro da curva, ~27 cm do meio da moto
    const capy = noMundo(m, v(dentro * .27, 1.53, -.3));
    return {
      nome: 'zoom',
      de: p.clone().addScaledVector(f, 1.9 - .5 * fecha).addScaledVector(lado, dentro * (3.4 - .6 * fecha)).add(v(0, 2.15 - .25 * fecha, 0)),
      para: capy.lerp(v(m.x, .6, m.z), .4 * (1 - fecha)),
      k: T.MathUtils.lerp(.4, .29, fecha),
    };
  }
  if (C < C_GRAMPO) {
    // 2. os drifts em S, acompanhando do lado da festa, num carrinho que anda com ele: a traseira saindo, a neve
    //    espirrando e os pinheiros do fundo passando atrás (de onde a câmera está, nenhum na frente)
    const p = v(m.x, 0, m.z);
    return { nome: 'drift', de: p.clone().add(v(2.3, 1.45, -7.6)), para: p.clone().add(v(-1.1, .55, .5)), k: .32 };
  }
  if (C < C_DE_CIMA) {
    // 3. o grampo em câmera lenta, rente ao chão, de fora da curva: ela vem de lado na direção da câmera
    return { nome: 'grampo', de: CAMERA_DO_GRAMPO.clone(), para: naMoto.clone().add(v(0, -.1, 0)), k: .3 };
  }
  if (C < C_GIRO_FIM + .05) {
    // 4. o giro visto de cima: a traseira riscando o círculo na neve, a poça do lampião ao lado
    return { nome: 'giro', de: FRENTE_DO_GIRO.clone().add(v(.7, 11.5, 3.3)), para: FRENTE_DO_GIRO.clone().add(v(-.2, 0, -.3)), k: .5 };
  }
  if (C < C_GIRO_FIM + .95) {
    // 5. a empinada de pertinho, de frente e de lado: a pata no alto
    const h = NO_GIRO.h, f = v(Math.sin(h), 0, Math.cos(h)), lado = v(Math.cos(h), 0, -Math.sin(h));
    const p = v(NO_GIRO.x, 0, NO_GIRO.z);
    return {
      nome: 'empinada',
      de: p.clone().addScaledVector(f, 6.6).addScaledVector(lado, -3.5).add(v(0, .9, 0)),
      para: naMoto.clone().add(v(0, .25, 0)),
      k: .3,
    };
  }
  // 6. atrás dele, na curva longa: a alameda e as luzes da festa aparecem lá na frente
  const h = rumoCalmo(s, 3.5), f = v(Math.sin(h), 0, Math.cos(h));
  const p = v(m.x, 0, m.z);
  return {
    nome: 'perseguicao',
    de: p.clone().addScaledVector(f, -7.4).add(v(0, 2.4, 0)),
    para: p.clone().addScaledVector(f, 6).add(v(0, .7, 0)),
    k: .36,
  };
}

/** os sons do prelúdio, em ordem (dois roncos: o par mantém o de perto e o de longe da cena de sempre) */
export const SONS_DO_PRELUDIO: ReadonlyArray<readonly [number, SomNome]> = ([
  [C_INI + .15, 'roncoDaMoto'],
  [quando(11), 'derrapagemNaNeve'],
  [quando(15.6), 'aceleradaDaMoto'],
  [quando(17.2), 'derrapagemNaNeve'],
  [quando(24.2), 'aceleradaDaMoto'],
  [quando(26.3), 'derrapagemNaNeve'],
  [quando(36.6), 'aceleradaDaMoto'],
  [C_GIRO, 'derrapagemNaNeve'],
  [C_GIRO + T_GIRO * .55, 'aceleradaDaMoto'],
  [C_GIRO_FIM - .05, 'roncoDaMoto'],
] as Array<[number, SomNome]>).sort((a, b) => a[0] - b[0]);

/** os marcos, para o teste parar o relógio em cada momento */
export const MARCOS_DO_PRELUDIO = {
  C_INI, C_CAMINHO, C_DRIFT, C_GRAMPO, C_DE_CIMA, C_GIRO, C_GIRO_FIM, C_EMENDA,
  /** o ápice de cada drift, do grampo e do giro */
  C_DRIFT_1: quando(14), C_DRIFT_2: quando(S_ZOOM[1]), C_ZOOM: quando(S_ZOOM[0]), C_APICE: quando(31), C_EMPINADA: C_GIRO_FIM + T_EMPINA / 2,
};

/** um floco da neve que voa (o formato da lista de `chegadaDoCapy.ts`) */
export interface FlocoDaChegada { t0: number; p: T.Vector3; vel: T.Vector3; vida: number; s: number; ate?: number }

// a moto inteira num quadro, para levar um ponto dela ao mundo (o escapamento, a roda de trás)
const moldura = new T.Object3D();
moldura.rotation.order = 'YXZ';
function noMundo(m: PoseNoPreludio, local: T.Vector3): T.Vector3 {
  moldura.position.set(m.x, m.pula, m.z);
  moldura.rotation.set(m.pitch, m.yaw, m.deita);
  moldura.updateMatrix();
  return local.clone().applyMatrix4(moldura.matrix);
}
const RODA_DE_TRAS = v(0, .08, -EIXO), ESCAPAMENTO = v(.42, .66, -1.1);

/**
 * A NEVE QUE A RODA DE TRÁS JOGA: onde a traseira está solta (o drift e o giro), os flocos saem da roda para trás e
 * para fora da curva, e sobem. Sorteados uma vez só, cada um com o seu instante (o mesmo jeito da derrapagem de
 * sempre). Somem na emenda.
 */
export function flocosDoPreludio(rnd: () => number): FlocoDaChegada[] {
  const passo = .012, lista: FlocoDaChegada[] = [];
  const peso = (C: number): number => {
    const m = poseNoPreludio(C);
    if (m.giro >= 0) return 2.4 * Math.sin(Math.PI * m.giro) ** .5;
    return Math.max(0, Math.abs(m.desvio) - .25) * 2.6;
  };
  let total = 0;
  for (let C = C_CAMINHO; C < C_EMENDA - .9; C += passo) total += peso(C);
  const porUnidade = 330 / Math.max(1e-6, total);
  let acumula = 0;
  for (let C = C_CAMINHO; C < C_EMENDA - .9; C += passo) {
    acumula += peso(C) * porUnidade;
    while (acumula >= 1) {
      acumula -= 1;
      const m = poseNoPreludio(C), roda = noMundo(m, RODA_DE_TRAS);
      const tras = v(-Math.sin(m.yaw), 0, -Math.cos(m.yaw));
      let fora: T.Vector3;
      if (m.giro >= 0) fora = roda.clone().sub(FRENTE_DO_GIRO).setY(0).normalize();
      else fora = v(Math.cos(m.yaw), 0, -Math.sin(m.yaw)).multiplyScalar(-Math.sign(m.desvio));
      const vel = tras.multiplyScalar(1.4 + rnd() * 2.6).addScaledVector(fora, .9 + rnd() * 1.9).add(v((rnd() - .5) * .8, 1.3 + rnd() * 2.4, (rnd() - .5) * .8));
      lista.push({ t0: C, p: roda.add(v((rnd() - .5) * .25, 0, (rnd() - .5) * .25)), vel, vida: .5 + rnd() * .45, s: .55 + rnd() * .9, ate: C_EMENDA });
    }
  }
  return lista;
}

/**
 * O BOSQUE DA CHEGADA: os pinheiros atrás da ceia por onde ele vem (com a neve no pé), o pinheiro enfeitado do grampo,
 * os lampiões com a poça morna na neve, a neve caindo, o chão de neve estendido para além da clareira (para o
 * horizonte não aparecer), as marcas dos pneus, o pó de neve e a fumacinha do escapamento. Só aparece no prelúdio.
 */
export interface BosqueDaChegada {
  mostrar(sim: boolean): void;
  /** o pó, a fumacinha e as marcas no instante `C` */
  atualizar(C: number): void;
}
export function montarOBosque(w: WorldBuilder): BosqueDaChegada {
  const raiz = new T.Group();
  raiz.name = 'bosque-da-chegada';
  raiz.visible = false;
  w.add(raiz);
  let semente = 91;
  const rnd = (): number => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };

  // ------------------------------------------------ o que fica parado (uma malha por material)
  const parado = new T.Group();
  parado.name = 'bosque-parado';
  // o chão de neve além da clareira (o chão da ceia acaba em ±65): três faixas em volta, sem sobrepor o de lá
  const chao = toon(P.chaoDeNeveDaCeia);
  for (const [x, z, lx, lz] of [[0, 112, 360, 94], [-112, -47.5, 94, 225], [112, -47.5, 94, 225]] as const) {
    const faixa = new T.Mesh(new T.PlaneGeometry(lx, lz), chao);
    faixa.rotation.x = -Math.PI / 2;
    faixa.position.set(x, 0, z);
    faixa.receiveShadow = true;
    parado.add(faixa);
  }
  // os pinheiros: longe do caminho, do círculo do giro e das câmeras
  const longeDoCaminho = (x: number, z: number, folga: number): boolean => {
    for (let i = 0; i <= N; i += 10) if (Math.hypot(PX[i] - x, PZ[i] - z) < folga) return false;
    if (Math.hypot(FRENTE_DO_GIRO.x - x, FRENTE_DO_GIRO.z - z) < 2.04 + folga) return false;
    return Math.hypot(x - CAMERA_DO_GRAMPO.x, z - CAMERA_DO_GRAMPO.z) > 3.2;
  };
  const pinheiro = (x: number, z: number, escala: number): void => {
    const p = arvore('pinheiro', escala, rnd());
    p.position.set(x, 0, z);
    p.rotation.y = rnd() * Math.PI * 2;
    parado.add(p);
    bola(parado, x, .1, z, .95 * escala, .16, .85 * escala, P.neveFofa);
  };
  // o fundo (três fileiras), os lados, e alguns soltos no meio para dar fundura
  for (let fileira = 0; fileira < 3; fileira++) {
    for (let x = -30; x <= 30; x += 2.9) {
      const px = x + (rnd() - .5) * 1.6 + fileira * 1.1, pz = 63.5 + fileira * 3.1 + (rnd() - .5) * 1.4;
      if (longeDoCaminho(px, pz, 2.4)) pinheiro(px, pz, 1.15 + rnd() * .55);
    }
  }
  for (const lado of [-1, 1]) {
    for (let z = 38; z <= 62; z += 2.8) {
      for (let k = 0; k < 2; k++) {
        const px = lado * (18 + k * 3.3 + (rnd() - .5) * 1.4), pz = z + (rnd() - .5) * 1.5 + k * 1.2;
        if (longeDoCaminho(px, pz, 2.4)) pinheiro(px, pz, 1.05 + rnd() * .55);
      }
    }
  }
  for (const [x, z, e] of [[11.5, 50.5, 1.1], [13.5, 45, 1.25], [-11.8, 46.6, 1.15], [-15.5, 50.5, 1.2], [8.2, 47.2, .9], [-7.4, 46.8, .95], [14.6, 60.2, 1.2]] as const) {
    if (longeDoCaminho(x, z, 2.4)) pinheiro(x, z, e);
  }
  // os dois pinheiros do S: um do lado de dentro de cada drift
  const dentro = (s: number, afasta: number): [number, number] => {
    const a = amostra(s), lado = Math.sign(curvatura(s));
    return [a.x + Math.cos(a.h) * lado * afasta, a.z - Math.sin(a.h) * lado * afasta];
  };
  // o segundo fica do lado de FORA: o de dentro é o lugar da câmera do zoom, e daqui ele fica no fundo, atrás do Capy
  for (const [s, afasta] of [[14, 2.7], [20.4, -3.1]] as const) { const [x, z] = dentro(s, afasta); pinheiro(x, z, .95); }
  // o pinheiro enfeitado no meio do grampo
  const [ex, ez] = dentro(31, 1 / .33);
  const enfeitado = arvore('pinheiro', 1.02, .37);
  enfeitado.position.set(ex, 0, ez);
  parado.add(enfeitado);
  bola(parado, ex, .1, ez, 1.05, .18, .95, P.neveFofa);
  const altoDoEnfeitado = new T.Box3().setFromObject(enfeitado).max.y;
  const estrelaNoTopo = estrela(.26, .07, toon(P.fogoDourado, { glow: .9 }));
  estrelaNoTopo.position.set(ex, altoDoEnfeitado + .12, ez);
  parado.add(estrelaNoTopo);
  // os lampiões, com a poça morna na neve (a luz pintada: o toon apaga de noite)
  const lampioes: Array<[number, number]> = [];
  const perto = (s: number, afasta: number): [number, number] => {
    const a = amostra(s);
    return [a.x - Math.cos(a.h) * afasta, a.z + Math.sin(a.h) * afasta];
  };
  for (const [s, afasta] of [[5, 2.6], [22.5, -2.9], [45.5, -3.1], [53.5, 2.6]] as const) lampioes.push(perto(s, afasta));
  lampioes.push([FRENTE_DO_GIRO.x + .4, FRENTE_DO_GIRO.z - 3.4]);
  for (const [x, z] of lampioes) {
    const l = lampiaoDaCeia();
    l.position.set(x, 0, z);
    parado.add(l);
  }
  raiz.add(fundirComoFundo(parado));

  // ------------------------------------------------ a luz pintada no chão: a tinta morna e o brilho por cima
  const poca = new T.PlaneGeometry(2, 2);
  poca.rotateX(-Math.PI / 2);
  const tinta = new T.InstancedMesh(poca, tintaDeLuz(P.luzDasLanternas, .5), lampioes.length);
  const brilho = new T.InstancedMesh(poca, luzNoChao(P.luzDasLanternas, .3), lampioes.length);
  tinta.name = 'tinta-dos-lampioes-do-bosque';
  brilho.name = 'luz-dos-lampioes-do-bosque';
  const M = new T.Matrix4();
  lampioes.forEach(([x, z], i) => {
    tinta.setMatrixAt(i, M.makeScale(3.3, 1, 3.3).setPosition(x, .016, z));
    brilho.setMatrixAt(i, M.makeScale(2.3, 1, 2.3).setPosition(x, .018, z));
  });
  for (const [lote, ordem] of [[tinta, 1], [brilho, 2]] as const) {
    lote.renderOrder = ordem;
    lote.userData.semSombra = true;
    lote.computeBoundingSphere();
    raiz.add(lote);
  }

  // ------------------------------------------------ as luzinhas do pinheiro enfeitado (piscando, em lote)
  const NL = 46;
  const luzinhas = new T.InstancedMesh(new T.SphereGeometry(.045, 8, 6), flat(0xffffff), NL);
  luzinhas.name = 'luzinhas-do-pinheiro-do-bosque';
  const cores = [P.luzinhaQuente, P.luzinhaRosa, P.luzinhaAgua, P.luzDoPiscaVermelha];
  const fase: number[] = [];
  const cor = new T.Color();
  for (let i = 0; i < NL; i++) {
    const k = i / NL, y = .55 + k * (altoDoEnfeitado - .9), r = (1.25 - k * 1.05) * 1.02 + .04;
    const a = k * Math.PI * 2 * 4.3;
    luzinhas.setMatrixAt(i, M.makeTranslation(ex + Math.sin(a) * r, y, ez + Math.cos(a) * r));
    luzinhas.setColorAt(i, cor.setHex(cores[i % cores.length]));
    fase.push(rnd() * Math.PI * 2);
  }
  raiz.add(luzinhas);

  // ------------------------------------------------ a neve caindo no bosque
  const nevando = new T.Group();
  nevando.position.set(-1, 0, 53);
  raiz.add(nevando);
  nevar(w, nevando, 40, 7, 26, 320);

  // ------------------------------------------------ as marcas dos pneus (as duas rodas, reveladas pelo relógio)
  const AMOSTRAS = 480;
  const instantes: number[] = [];
  const trilhas: T.Vector3[][] = [[], []];
  const larguras: number[][] = [[], []];
  for (let i = 0; i <= AMOSTRAS; i++) {
    const C = C_CAMINHO + (i / AMOSTRAS) * (C_EMENDA - C_CAMINHO);
    instantes.push(C);
    const m = poseNoPreludio(C);
    const dir = v(Math.sin(m.yaw), 0, Math.cos(m.yaw));
    // a roda de trás é a que ara (mais larga quando está solta); a da frente sobe na empinada
    trilhas[0].push(v(m.x, .013, m.z).addScaledVector(dir, -EIXO * Math.cos(m.pitch)));
    larguras[0].push(.12 + .1 * Math.min(1, Math.abs(m.desvio)));
    trilhas[1].push(v(m.x, .013, m.z).addScaledVector(dir, EIXO * Math.cos(m.pitch)));
    larguras[1].push(m.pitch < -.04 ? 0 : .1);
  }
  const pontos: number[] = [];
  for (let i = 0; i < AMOSTRAS; i++) {
    for (const j of [0, 1]) {
      const a = trilhas[j][i], b = trilhas[j][i + 1], d = b.clone().sub(a);
      if (d.lengthSq() < 1e-8) d.set(Math.sin(i), 0, Math.cos(i));
      const lado = v(-d.z, 0, d.x).normalize();
      const la = lado.clone().multiplyScalar(larguras[j][i] / 2), lb = lado.clone().multiplyScalar(larguras[j][i + 1] / 2);
      const a1 = a.clone().add(la), a2 = a.clone().sub(la), b1 = b.clone().add(lb), b2 = b.clone().sub(lb);
      for (const p of [a1, a2, b1, b1, a2, b2]) pontos.push(p.x, p.y, p.z);
    }
  }
  const geoMarca = new T.BufferGeometry();
  geoMarca.setAttribute('position', new T.Float32BufferAttribute(pontos, 3));
  geoMarca.computeVertexNormals();
  const marca = new T.Mesh(geoMarca, toon(P.neveFunda, { decal: true, doubleSide: true }));
  marca.name = 'marca-do-preludio';
  marca.userData.semSombra = true;
  marca.receiveShadow = true;
  raiz.add(marca);

  // ------------------------------------------------ o pó de neve (nuvens que crescem e baixam) e a fumacinha
  interface Bolinha { t0: number; p: T.Vector3; vel: T.Vector3; vida: number; s0: number; s1: number }
  const pos: Bolinha[] = [], fumaca: Bolinha[] = [];
  for (let C = C_CAMINHO; C < C_EMENDA - 1.3; C += .05) {
    const m = poseNoPreludio(C);
    const solto = m.giro >= 0 ? Math.sin(Math.PI * m.giro) : Math.max(0, Math.abs(m.desvio) - .35) * 1.6;
    if (rnd() < solto * .9) {
      const roda = noMundo(m, RODA_DE_TRAS);
      pos.push({ t0: C, p: roda, vel: v((rnd() - .5) * .9, .3 + rnd() * .35, (rnd() - .5) * .9), vida: 1.1 + rnd() * .6, s0: .35, s1: .95 + rnd() * .6 });
    }
  }
  for (let C = C_INI + .4; C < C_EMENDA - 1.1; C += .13) {
    const m = poseNoPreludio(C);
    const tras = v(-Math.sin(m.yaw), 0, -Math.cos(m.yaw));
    fumaca.push({ t0: C, p: noMundo(m, ESCAPAMENTO), vel: tras.multiplyScalar(.5 + rnd() * .4).add(v((rnd() - .5) * .2, .32 + rnd() * .2, (rnd() - .5) * .2)), vida: 1 + rnd() * .4, s0: .35, s1: 1.1 + rnd() * .5 });
  }
  const lote = (geo: T.BufferGeometry, mat: T.Material, n: number, nome: string): T.InstancedMesh => {
    const l = new T.InstancedMesh(geo, mat, n);
    l.name = nome;
    l.frustumCulled = false;
    l.userData.semSombra = true;
    raiz.add(l);
    return l;
  };
  const nuvens = lote(new T.IcosahedronGeometry(.2, 2), flat(P.neveFofa, .32), pos.length, 'po-da-chegada');
  const fumacinha = lote(new T.IcosahedronGeometry(.1, 1), flat(P.bafoDeFrio, .42), fumaca.length, 'fumacinha-da-chegada');
  const zero = new T.Matrix4().makeScale(0, 0, 0), q = new T.Quaternion(), escala = v(1, 1, 1), onde = v(0, 0, 0);
  const desenhar = (malha: T.InstancedMesh, lista: Bolinha[], C: number): void => {
    lista.forEach((b, i) => {
      const a = C - b.t0;
      if (a < 0 || a > b.vida) { malha.setMatrixAt(i, zero); return; }
      const k = a / b.vida;
      onde.copy(b.p).addScaledVector(b.vel, a);
      const s = T.MathUtils.lerp(b.s0, b.s1, Math.sqrt(k)) * (1 - suave((k - .65) / .35));
      malha.setMatrixAt(i, M.compose(onde, q, escala.set(s, s * .8, s)));
    });
    malha.instanceMatrix.needsUpdate = true;
  };

  w.aoDesmontar(() => { geoMarca.dispose(); poca.dispose(); luzinhas.geometry.dispose(); nuvens.geometry.dispose(); fumacinha.geometry.dispose(); });
  let livre = 0;
  w.onUpdate((dt) => {
    if (!raiz.visible) return;
    livre += dt;
    // as luzinhas piscam, cada uma no seu tempo
    for (let i = 0; i < NL; i++) {
      const k = .55 + .45 * Math.max(0, Math.sin(livre * 2.3 + fase[i]));
      luzinhas.setColorAt(i, cor.setHex(cores[i % cores.length]).multiplyScalar(k));
    }
    if (luzinhas.instanceColor) luzinhas.instanceColor.needsUpdate = true;
  });
  return {
    mostrar(sim) { raiz.visible = sim; nevando.visible = sim; },
    atualizar(C) {
      // as marcas até o instante de agora
      let n = 0;
      while (n < AMOSTRAS && instantes[n + 1] <= C) n++;
      geoMarca.setDrawRange(0, n * 12);
      marca.visible = n > 0;
      desenhar(nuvens, pos, C);
      desenhar(fumacinha, fumaca, C);
    },
  };
}
