import * as T from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { NuvemDeParticulas } from '../../core/shaders';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { plaquinhaDeNota } from '../../world/natal/palcoDoGelo';
import { circuloEncosta } from '../../world/collision';
import {
  BRILHOS_DA_DANCA, FIM_DA_DANCA, MARCOS_DA_DANCA, PAUSA_DO_TOMBO, distanciaNaDanca, estadoDaDanca, ritmoDaDanca,
  type CorpoNaDanca, type EstadoDaDanca,
} from './coreografiaNoGelo';
import { KIT_DA_DANCA, MEMORIA_DO_SHOW, darKitDoJeanLuc, type LagoDoShow, type PalcoDoGelo, type PlateiaDoShow } from './showNoGelo';

/*
 * A DANÇA DOS DOIS NO GELO (docs/NATAL.md §5.11, parte 3; pedido do Renan: "animações muito fluidas, muito bonitas.
 * Que a câmera seja usada corretamente… Pode ter um momento engraçado no meio. E só é liberada a dança depois do show
 * do Jean-Luc no lago congelado").
 *
 * Depois do show (a memória `MEMORIA_DO_SHOW`), o meio do lago ganha o "Dançar no gelo". Os holofotes do show acendem
 * de novo, a turma se arruma na beira (a plateia do show), e os dois patinam uma valsa de ~73 s numa volta grande do
 * lago: a entrada de mãos dadas, as remadas lado a lado, a valsa girando, a espiral, a pirueta a dois, o SALTO
 * LANÇADO em câmera lenta — e o momento engraçado: o Renan, embalado, gira de pião, faz o moinho com os braços e cai
 * sentado, escorregando de bunda para trás; a conversa; ela volta, puxa ele, e ele faz um "tchan" como se fosse de
 * propósito —, o avião (ela no colo, duas voltas), a voltinha por baixo do braço, o mergulho e a reverência para a
 * plateia. No fim, os jurados (o Gatito, a Valentina e o Rocco) levantam as plaquinhas.
 *
 * A COREOGRAFIA é uma conta pura (`coreografiaNoGelo.ts`, testada sem navegador pelo `scripts/dancaNoGelo.mjs`): o
 * estado dos dois em cada segundo do relógio, no referencial do par. Aqui ela vira mundo: uma ÂNCORA anda pela volta
 * do lago (a distância andada é a integral da velocidade da coreografia) e os dois montam nela, com a pose livre do
 * rig (`characters/poseLivre.ts`) escrita a cada quadro.
 *
 * O TEMPO CERTO (o "brilho"): no pico da pirueta, no lançamento e no mergulho, a barrinha de força do jogo enche até a
 * marquinha dourada; o E (ou o botão) na hora soma na nota dos jurados. NÃO é a agulha do `horaCerta`: aquela abre
 * uma fala e para o jogo, e a dança não pode parar no meio de um giro. Errar ou não apertar não muda a dança.
 *
 * Os papéis vão pelo NOME (o Renan conduz e cai; o Ari é lançado e voa), seja quem for que o jogador controla; as
 * falas, como em todo o Natal, com os nomes fixos (`ARI.name`, `RENAN.name`).
 */

export const MEMORIA_DA_DANCA = 'natal-2026-valsa-no-gelo';

type V2 = { x: number; z: number };
type Quem = 'jogador' | 'parceiro';
interface Plano { nome: string; de: T.Vector3; para: T.Vector3; fov: number }

const suave = (t: number): number => T.MathUtils.smoothstep(t, 0, 1);
const entre = (C: number, a: number, b: number): number => T.MathUtils.clamp((C - a) / (b - a), 0, 1);

/** o ritmo do relógio (o teste acelera) */
export const ritmoDaDancaNoGelo = { vezes: 1 };

export function montarDancaNoGelo(w: WorldBuilder, lago: LagoDoShow, plateia: PlateiaDoShow, palco: PalcoDoGelo): void {
  const g0 = w.game;
  const A = ARI.name, R = RENAN.name;
  const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { f, s, Pa } = palco;

  // ------------------------------------------------- a VOLTA no lago
  /*
   * Um círculo no meio do gelo, recuado do trapiche (a ponta dele fica do lado do camarote), e o par andando nele.
   * O sentido: o `+X` do par (o lado de fora, o do Renan) aponta para FORA do círculo. O par anda pelo `+Z` dele; o
   * `+X` local vai no mundo a (cos ψ, −sen ψ).
   */
  const CENTRO_A = -1.6;
  const centro = Pa(CENTRO_A, 0);
  const pontoDaVolta = (raio: number, th: number): V2 => Pa(CENTRO_A + raio * Math.cos(th), raio * Math.sin(th));
  const rumo = (th: number, sentido: number): number => {
    const tx = sentido * (-Math.sin(th) * f.x + Math.cos(th) * s.x), tz = sentido * (-Math.sin(th) * f.z + Math.cos(th) * s.z);
    return Math.atan2(tx, tz);
  };
  const SENTIDO = (() => {
    const psi = rumo(0, 1);
    return Math.cos(psi) * f.x - Math.sin(psi) * f.z > 0 ? 1 : -1;
  })();
  // termina (a âncora para aos 64 s) no ponto da volta mais perto do camarote: a reverência é de frente para a plateia
  const TOTAL = distanciaNaDanca(FIM_DA_DANCA);
  const ancoraNoRaio = (C: number, raio: number): { x: number; z: number; giro: number } => {
    const th = SENTIDO * (distanciaNaDanca(C) - TOTAL) / raio;
    const p = pontoDaVolta(raio, th);
    return { x: p.x, z: p.z, giro: rumo(th, SENTIDO) };
  };
  /*
   * O RAIO sai de uma busca pela dança INTEIRA, e não só pela volta: o maior (até 4,6 m) em que os dois, em todo
   * segundo (no tombo ele escorrega 2,4 m para trás em linha reta, e a reta sai da volta), ficam com uns 80 cm de gelo
   * em volta, longe da ponta do trapiche e a uns 60 cm de tudo o que tem colisor em cima do gelo (o tronco, a pedra, o
   * taboal).
   */
  const cabeNoGelo = (raio: number): boolean => {
    for (let C = 0; C <= FIM_DA_DANCA; C += 0.2) {
      const an = ancoraNoRaio(C, raio);
      const e = estadoDaDanca(C, 0);
      const c = Math.cos(an.giro), sn = Math.sin(an.giro);
      for (const corpo of [e.renan, e.ari]) {
        const x = an.x + corpo.x * c + corpo.z * sn, z = an.z - corpo.x * sn + corpo.z * c;
        const dx = x - palco.O.x, dz = z - palco.O.z, l = Math.hypot(dx, dz) || 1;
        if (lago.fundura(x + (dx / l) * 0.8, z + (dz / l) * 0.8) < 0.05) return false;
        // e longe do que fica em cima do gelo (o tronco, a pedra grande, o taboal): nada de sentar encostado nela
        if (circuloEncosta(x, z, 0.6, w.colliders)) return false;
        const pp = palco.naoPalco(x, z);
        if (pp.a > palco.fl - 1.3 && Math.abs(pp.b) < 1.5) return false;
      }
    }
    return true;
  };
  let RAIO = 4.6;
  while (RAIO > 2.4 && !cabeNoGelo(RAIO)) RAIO -= 0.1;
  const ancoraEm = (C: number): { x: number; z: number; giro: number } => ancoraNoRaio(C, RAIO);
  // para onde fica a plateia, no referencial do par, na hora da reverência
  const FIM = ancoraEm(FIM_DA_DANCA);
  const CAMAROTE = Pa(palco.fl + 0.4, 0);
  const GIRO_DA_PLATEIA = Math.atan2(CAMAROTE.x - FIM.x, CAMAROTE.z - FIM.z) - FIM.giro;

  const ancora = new T.Object3D();
  ancora.name = 'ancora-da-danca';
  w.root.add(ancora);
  /** um ponto do referencial do par levado ao mundo (com a âncora como está agora) */
  const noMundo = (lx: number, ly: number, lz: number): T.Vector3 => {
    const c = Math.cos(ancora.rotation.y), sn = Math.sin(ancora.rotation.y);
    return v(ancora.position.x + lx * c + lz * sn, ly, ancora.position.z - lx * sn + lz * c);
  };

  // ------------------------------------------------- o relógio e o estado
  let C = 0, ate = 0, rodando = false, dancando = false, tReal = 0;
  let pronto: (() => void) | null = null;
  let parada: number | null = null;
  let estado: EstadoDaDanca = estadoDaDanca(0, GIRO_DA_PLATEIA);
  let plano = '';
  let quemR: Quem = 'jogador', quemA: Quem = 'parceiro';

  // ------------------------------------------------- a CÂMERA, plano por plano
  /*
   * A regra (as fotos do show ensinaram): o rosto de frente ou de três quartos, um tico de cima; corte seco entre
   * planos longe um do outro, e mistura só entre vizinhos. Quase tudo é no referencial do PAR (a câmera anda junto na
   * volta do lago, pelo lado de dentro, onde não tem plateia nem holofote na frente).
   */
  const meio = (): { x: number; z: number } => ({ x: (estado.renan.x + estado.ari.x) / 2, z: (estado.renan.z + estado.ari.z) / 2 });
  const doPar = (nome: string, de: [number, number, number], para: [number, number, number], fov: number) => (): Plano => {
    const m = meio();
    return { nome, de: noMundo(m.x + de[0], de[1], m.z + de[2]), para: noMundo(m.x + para[0], para[1], m.z + para[2]), fov };
  };
  /** em volta do meio do par: o ângulo (0 é a frente do par, positivo vai para o lado de fora), o raio e a altura */
  const emVolta = (nome: string, ang: (C: number) => number, raio: number, altura: number, alvo: number, fov: number) => (C: number): Plano => {
    const m = meio(), a = ang(C);
    return { nome, de: noMundo(m.x + Math.sin(a) * raio, altura, m.z + Math.cos(a) * raio), para: noMundo(m.x, alvo, m.z), fov };
  };
  const deUm = (quem: 'renan' | 'ari', nome: string, de: [number, number, number], alvo: number, fov: number) => (): Plano => {
    const c = estado[quem];
    return { nome, de: noMundo(c.x + de[0], c.y + de[1], c.z + de[2]), para: noMundo(c.x, c.y + alvo, c.z), fov };
  };
  /*
   * O RETRATO: a câmera que ACHA o lado dos rostos. As tomadas cravadas no referencial do par erravam sempre que a
   * coreografia virava os dois (o tchan saiu de costas; na espiral e no avião o cabelo dela tapava ele inteiro). Aqui,
   * no instante que interessa (`tRef`), a conta varre a volta inteira em torno deles e fica com a direção em que os
   * rostos olham para a câmera (os dois, ou o de `quem`) e em que um não fica atrás do outro — e que cai em cima do
   * gelo, longe de tronco, pedra e taboal, do começo ao fim da tomada. A direção fica presa no referencial do par: a
   * câmera anda junto com eles, sem girar.
   */
  /** o que cada retrato escolheu (para o teste: o ângulo, a nota e quantas direções o gelo e os colisores recusaram) */
  const escolhas: Array<{ quem: string; tRef: number; grau: number; nota: number; recusados: number[] }> = [];
  const ladoDoRetrato = (
    quem: 'dois' | 'renan' | 'ari', tRef: number, dist: number, altura: number, janela: [number, number], perfil: number,
  ): number => {
    const e = estadoDaDanca(tRef, GIRO_DA_PLATEIA);
    /*
     * A cabeça e o rosto de cada um, de conta (no referencial do par): o quadril sobe com o corpo (o `sobe` do salto e
     * do avião), o tronco inclina pelo `frente` (o mergulho dela deita para trás; ele debruça), e o rosto olha para o
     * giro do corpo mais a torção do tronco e da cabeça, para baixo ou para cima pelo quanto os dois se inclinam.
     */
    const cabeca = (c: CorpoNaDanca, h: number): { p: T.Vector3; f: T.Vector3; r: number } => {
      const inc = c.pose.tronco.frente, yawT = c.giro + c.pose.tronco.torce;
      // (no ar, o `sobe` já é a altura do quadril: é o colo dele que a segura)
      const quadril = c.y + c.pose.sobe + 0.42 * h * (1 - c.pose.noAr) + 0.1 * c.pose.noAr, tronco = 0.33 * h;
      const p = v(c.x + Math.sin(yawT) * Math.sin(inc) * tronco, quadril + Math.cos(inc) * tronco, c.z + Math.cos(yawT) * Math.sin(inc) * tronco);
      const yaw = yawT + c.pose.cabeca.torce, pitch = inc + c.pose.cabeca.frente;
      const f = v(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
      return { p, f, r: 0.17 * h };
    };
    const R = cabeca(e.renan, RENAN.height), A = cabeca(e.ari, ARI.height);
    A.r *= 1.25; // a juba
    const fm = { x: R.f.x + A.f.x, z: R.f.z + A.f.z }, lm = Math.hypot(fm.x, fm.z) || 1;
    const meioR = { x: (e.renan.x + e.ari.x) / 2, z: (e.renan.z + e.ari.z) / 2 };
    const ate = new T.Vector3(), ua = new T.Vector3(), ub = new T.Vector3();
    let melhor = 0, nota = -Infinity;
    const recusados: number[] = [];
    for (let grau = 0; grau < 360; grau += 3) {
      const a = (grau * Math.PI) / 180, dx = Math.sin(a), dz = Math.cos(a);
      const cam = v(meioR.x + dx * dist, altura, meioR.z + dz * dist);
      // o quanto cada rosto olha para a câmera (1 de frente, 0 de perfil), e quão longe um do outro na tela, em raios
      const olhar = (c: { p: T.Vector3; f: T.Vector3 }): number => c.f.dot(ate.copy(cam).sub(c.p).normalize());
      const dR = cam.distanceTo(R.p), dA = cam.distanceTo(A.p);
      ua.copy(R.p).sub(cam).normalize(); ub.copy(A.p).sub(cam).normalize();
      const folga = Math.acos(T.MathUtils.clamp(ua.dot(ub), -1, 1)) / (R.r / dR + A.r / dA);
      const oR = olhar(R), oA = olhar(A);
      // de três quartos vale o mesmo que de frente (0,75 ≈ 40°): quem desempata é o resto
      const rosto = Math.min(0.75, quem === 'dois' ? Math.min(oR, oA) : quem === 'renan' ? oR : oA);
      /*
       * Um rosto em cima do outro na tela. No de um só, é ruim quando o outro está mais perto (tapa). Nos dois, pesa
       * menos: de rosto colado (o avião, a voltinha) eles SEMPRE se encostam na tela, e aí vale mais os dois olhando.
       */
      const tapaO = quem === 'renan' ? dA < dR : quem === 'ari' ? dR < dA : false;
      let n = rosto + 0.5 * Math.min(1, folga / 1.6) - (quem === 'dois' ? 1.2 * Math.max(0, 0.8 - folga) : tapaO && folga < 1 ? 3 * (1 - folga) : 0);
      // de lado, para a linha do corpo aparecer (a perna da espiral): o quanto a câmera sai da frente dos dois
      n += perfil * Math.min(0.7, Math.abs((fm.x / lm) * dz - (fm.z / lm) * dx));
      // em cima do gelo, longe do que tem colisor, e nada no caminho até eles, em toda a tomada
      fora: for (let t = janela[0]; t <= janela[1] + 1e-6; t += 0.5) {
        const an = ancoraEm(t), es = estadoDaDanca(t, GIRO_DA_PLATEIA);
        const ox = (es.renan.x + es.ari.x) / 2, oz = (es.renan.z + es.ari.z) / 2;
        const c = Math.cos(an.giro), sn = Math.sin(an.giro);
        for (let k = 0; k <= dist - 0.7; k += 0.3) {
          const mx = ox + dx * (dist - k), mz = oz + dz * (dist - k);
          const x = an.x + mx * c + mz * sn, z = an.z - mx * sn + mz * c;
          if ((k === 0 && lago.fundura(x, z) < 0.35) || circuloEncosta(x, z, k === 0 ? 0.45 : 0.25, w.colliders)) { n -= 5; break fora; }
        }
      }
      if (n > nota) { nota = n; melhor = a; }
      if (n < -3) recusados.push(grau);
    }
    escolhas.push({ quem, tRef, grau: Math.round((melhor * 180) / Math.PI), nota: Math.round(nota * 100) / 100, recusados });
    return melhor;
  };
  const retrato = (
    nome: string, quem: 'dois' | 'renan' | 'ari', tRef: number, janela: [number, number],
    dist: number, altura: number, alvo: number, fov: number, perfil = 0,
  ): ((C: number) => Plano) => {
    const a = ladoDoRetrato(quem, tRef, dist, altura, janela, perfil);
    const dx = Math.sin(a) * dist, dz = Math.cos(a) * dist;
    return () => {
      const c = quem === 'dois' ? { ...meio(), y: 0 } : estado[quem];
      return { nome, de: noMundo(c.x + dx, c.y + altura, c.z + dz), para: noMundo(c.x, c.y + alvo, c.z), fov };
    };
  };
  const doPalco = (nome: string, a: number, b: number, y: number, alvo: number, fov: number) => (): Plano => {
    const p = Pa(a, b), m = meio();
    return { nome, de: v(p.x, y, p.z), para: noMundo(m.x, alvo, m.z), fov };
  };
  type Tomada = [number, (C: number) => Plano, number];
  const TOMADAS: Tomada[] = [
    // a entrada: do lado do camarote, alto, o lago inteiro e os holofotes achando os dois
    [0, doPalco('abertura', palco.fl + 1.6, 2.2, 3.4, 0.7, 48), 0],
    // e a câmera desce devagar até os dois de mãos dadas, de frente
    [2.4, doPar('rostos', [0.55, 1.5, 2.5], [0, 1.25, 0], 34), 2.2],
    // lado a lado: pela frente e por dentro da volta
    [6.4, doPar('acompanha', [-2.6, 1.75, 3.4], [0, 0.9, 0.5], 44), 1.3],
    [13.0, retrato('port-de-bras', 'dois', MARCOS_DA_DANCA.portDeBras, [13.0, 16.9], 2.8, 1.45, 1.15, 40), 1.0],
    // a valsa: a câmera dá a volta neles devagar, na contramão do giro
    [16.9, emVolta('valsa', (c) => -1.0 - 0.16 * (c - 16.9), 3.0, 1.4, 1.0, 42), 1.1],
    // a espiral: de três quartos pela frente, baixo, o rosto dela e a perna desenhando a linha
    [26.8, retrato('espiral', 'dois', MARCOS_DA_DANCA.espiral, [26.8, 31.6], 3.3, 1.1, 0.85, 46, 0.5), 0],
    [31.6, retrato('espiral-a-dois', 'dois', MARCOS_DA_DANCA.espiralADois, [31.6, 35.0], 3.2, 1.2, 0.9, 46), 1.0],
    // a pirueta: rente ao gelo, girando ao contrário deles; no pico, de cima (o desenho das quatro mãos)
    [35.0, emVolta('pirueta', (c) => -0.9 + 0.45 * (c - 35), 2.5, 0.55, 0.8, 50), 0],
    [38.9, doPar('de-cima', [0.02, 6.2, 0.45], [0, 0, 0], 40), 0.7],
    [40.9, doPar('pirueta-sai', [-1.4, 1.05, 2.8], [0, 0.95, 0.1], 44), 0.9],
    // o salto: de lado e de longe, para caber o voo inteiro; no ar, junto dela, em câmera lenta
    [43.4, doPar('preparo', [-4.6, 1.3, 1.0], [0, 0.95, 1.2], 48), 0],
    [45.05, deUm('ari', 'voo', [-3.3, 0.75, -1.2], 0.45, 50), 0.45],
    // o tombo: nele (o pião, o moinho e a queda sentado), pela frente e por dentro; ela pousou lá na frente
    [46.45, deUm('renan', 'tombo', [-2.4, 1.15, 1.9], 0.55, 48), 0],
    // a conversa: por cima do ombro dela, olhando ele sentado no gelo (cabe no celular em pé também)
    [49.3, () => {
      const a = estado.ari, r = estado.renan;
      return { nome: 'susto', de: noMundo(a.x - 0.75, 1.55, a.z + 1.35), para: noMundo(r.x, 0.4, r.z), fov: 44 };
    }, 0.6],
    // ela volta e puxa ele: de lado, os dois
    [52.4, doPar('puxa', [-2.6, 1.2, 0.2], [0, 0.6, 0], 46), 0.7],
    // o tchan: de lado e um tico pela frente dele (ela fica fora do caminho)
    [53.85, retrato('tchan', 'renan', MARCOS_DA_DANCA.tchan, [53.85, 55.2], 2.5, 1.2, 1.0, 44), 0],
    [55.2, retrato('retoma', 'dois', MARCOS_DA_DANCA.retoma, [55.2, 57.7], 3.4, 1.6, 0.95, 44), 1.0],
    // o avião: baixo, olhando para cima, a câmera rodando junto
    // (parada: os dois giram no meio do quadro; uma câmera girando junto com eles deixaria o fundo rodando)
    [57.7, retrato('aviao', 'dois', MARCOS_DA_DANCA.aviao, [59.4, 62.0], 3.0, 1.0, 1.3, 46), 0.9],
    [63.2, retrato('voltinha', 'dois', MARCOS_DA_DANCA.voltinha, [63.2, 66.0], 2.9, 1.4, 1.1, 42), 0.8],
    // o mergulho: de lado, um tico de cima, os dois rostos
    // (no mergulho ela vira o rosto para a plateia: a câmera acha o lado em que os dois rostos aparecem)
    [66.0, retrato('mergulho', 'dois', MARCOS_DA_DANCA.mergulho, [66.0, 69.9], 2.6, 1.2, 0.95, 42), 0],
    // a reverência: de onde a plateia olha, longe e fechado
    [69.9, doPalco('agradece', palco.fl + 0.6, 1.1, 1.9, 0.95, 30), 0],
  ];
  const mistura = (a: Plano, b: Plano, k: number): Plano => ({
    nome: b.nome, de: a.de.clone().lerp(b.de, k), para: a.para.clone().lerp(b.para, k), fov: T.MathUtils.lerp(a.fov, b.fov, k),
  });
  const planoEm = (c: number): Plano => {
    let n = 0;
    while (n + 1 < TOMADAS.length && c >= TOMADAS[n + 1][0]) n++;
    const [t0, fn, borda] = TOMADAS[n];
    const atual = fn(c);
    if (n === 0 || borda <= 0 || c >= t0 + borda) return atual;
    return mistura(TOMADAS[n - 1][1](c), atual, suave((c - t0) / borda));
  };
  /*
   * O CELULAR EM PÉ: os planos foram compostos numa tela deitada (~1,4 de largura por altura), e o `fov` é o da
   * altura — em pé, a largura encolhe e os rostos saem pelos lados. Aqui o plano guarda a LARGURA do deitado (a lente
   * de sempre das cenas do Natal, `k · 1,4 · altura/largura`), abrindo até 72°; o que ainda faltar, a câmera recua na
   * mesma linha, sem deformar os rostos.
   */
  const paraATela = (pl: Plano): Plano => {
    const larg = typeof innerWidth === 'number' && innerWidth > 0 ? innerWidth : 1150;
    const alt = typeof innerHeight === 'number' && innerHeight > 0 ? innerHeight : 820;
    const k = Math.tan(T.MathUtils.degToRad(pl.fov) / 2);
    const precisa = k * 1.4 * (alt / larg);
    if (precisa <= k) return pl;
    const teto = Math.tan(T.MathUtils.degToRad(72) / 2);
    const lente = Math.min(precisa, teto);
    const recua = precisa / lente;
    const de = recua > 1 ? pl.para.clone().lerp(pl.de, recua) : pl.de;
    return { ...pl, de, fov: T.MathUtils.radToDeg(2 * Math.atan(lente)) };
  };
  /** a câmera de fora do relógio (os jurados): quando não é `null`, manda */
  let planoFixo: Plano | null = null;

  // ------------------------------------------------- os HOLOFOTES seguindo os dois
  /*
   * Os oito do show. Os pares seguem o Renan e os ímpares o Ari (duas poças que viram uma quando os dois estão
   * juntos); no tombo um só fica nele, sentado no gelo (a graça); no mergulho a luz esquenta e na reverência vêm as
   * cores do final. Quem opera vai atrás com um tico de atraso, como numa luz de seguir de verdade.
   */
  const N = palco.pes.length;
  const mira = Array.from({ length: N }, () => ({ x: centro.x, z: centro.z, raio: 1.2 }));
  const acesoEm = (i: number, c: number): number =>
    suave(entre(c, 0.5 + i * 0.22, 0.7 + i * 0.22)) * (1 - 0.6 * suave(entre(c, FIM_DA_DANCA + 0.4, FIM_DA_DANCA + 1.6)));
  const corEm = (i: number, c: number): number => {
    if (c >= 70.8 + 0.08 * i) return palco.coresDoFinal[i % palco.coresDoFinal.length];
    if (c >= 66.2 && c < 70.8) return i % 2 ? P.luzDoShowDourada : P.luzDoShowRosa;
    return P.luzDoShowBranca;
  };
  const alvoDoHolofote = (i: number, c: number): { x: number; z: number; raio: number; grupo: number } => {
    const r = noMundo(estado.renan.x, 0, estado.renan.z), a = noMundo(estado.ari.x, 0, estado.ari.z);
    // no tombo: dois ficam nele (um de cada lado), o resto vai com ela
    const noTombo = c > 47.2 && c < 55.4;
    const nele = noTombo ? i === 2 || i === 5 : i % 2 === 0;
    const p = nele ? r : a;
    const juntos = Math.hypot(r.x - a.x, r.z - a.z) < 1.1;
    if (juntos && !noTombo) { const m = noMundo(meio().x, 0, meio().z); return { x: m.x, z: m.z, raio: 1.5, grupo: 0 }; }
    return { x: p.x, z: p.z, raio: 1.05, grupo: nele ? 1 : 2 };
  };
  const posarHolofotes = (c: number, dtReal: number): void => {
    const k = dtReal > 0 ? 1 - Math.exp(-dtReal * 4.5) : 1;
    const alvos = Array.from({ length: N }, (_, i) => alvoDoHolofote(i, c));
    for (let i = 0; i < N; i++) {
      const alvo = alvos[i];
      const m = mira[i];
      m.x += (alvo.x - m.x) * k;
      m.z += (alvo.z - m.z) * k;
      m.raio += (alvo.raio - m.raio) * k;
      /*
       * As poças que caem no mesmo alvo se somam: as oito juntas a 0,3 cada já dão o branco certo, e mais estoura. Quem
       * divide os holofotes com menos (as duas no Renan sentado, as quatro de cada um na espiral) pinta mais forte, para
       * o alvo ficar com a mesma claridade: 1 − 0,7^(8/n).
       */
      const n = alvos.filter((a) => a.grupo === alvo.grupo).length;
      const aceso = acesoEm(i, c);
      const poca = 1 - Math.pow(0.7, N / Math.max(1, n));
      palco.apontar(i, m.x + Math.sin(tReal * 1.7 + i) * 0.03, m.z + Math.cos(tReal * 1.3 + i * 2) * 0.03, 0.6, m.raio, corEm(i, c), aceso, aceso * poca);
    }
  };

  // ------------------------------------------------- a neve das lâminas e os riscos
  const neve = new NuvemDeParticulas(200, P.neveDoChao);
  neve.malha.userData.semSombra = true;
  neve.malha.visible = false;
  w.root.add(neve.malha);
  const borrifo = (x: number, z: number, quantos: number, forca: number, giro?: number): void => {
    for (let i = 0; i < quantos; i++) {
      const a = giro === undefined ? Math.random() * Math.PI * 2 : giro + (Math.random() - 0.5) * 1.3;
      const r = (0.5 + Math.random() * 1.1) * forca;
      neve.soltar(v(x, 0.05, z), v(Math.sin(a) * r, 0.5 + Math.random() * 0.9 * forca, Math.cos(a) * r), 0.5 + Math.random() * 0.4, 0.035 + Math.random() * 0.04, -3.2, 0.95);
    }
  };
  const laminas: Record<'renan' | 'ari', V2 | null> = { renan: null, ari: null };
  const sentadoNoGelo = (c: CorpoNaDanca): boolean => c.pose.pernaE.frente > 0.8 && c.pose.pernaD.frente > 0.8;
  const riscar = (): void => {
    for (const q of ['renan', 'ari'] as const) {
      const c = estado[q];
      if (c.y > 0.02 || c.pose.noAr > 0.5 || sentadoNoGelo(c)) { laminas[q] = null; continue; }
      const p = noMundo(c.x, 0, c.z);
      const ant = laminas[q];
      if (ant && Math.hypot(p.x - ant.x, p.z - ant.z) > 0.03) { lago.riscar(ant.x, ant.z, p.x, p.z, 0.5); laminas[q] = { x: p.x, z: p.z }; }
      else if (!ant) laminas[q] = { x: p.x, z: p.z };
    }
  };

  // ------------------------------------------------- o TEMPO CERTO (o brilho)
  /** a barrinha enche em 1,1 s e passa da marquinha 0,25 s depois do brilho */
  const ANTES = 1.1, DEPOIS = 0.28;
  const ALVO = ANTES / (ANTES + DEPOIS);
  const ZONA = 0.075;
  const acertos: Array<number | null> = BRILHOS_DA_DANCA.map(() => null);
  let jaAvisou = false;
  const brilhoAgora = (c: number): number => BRILHOS_DA_DANCA.findIndex((t) => c >= t - ANTES && c < t + DEPOIS);
  const brilhar = (i: number, nota: number): void => {
    acertos[i] = nota;
    g0.showCharge(null);
    if (nota >= 0.8) {
      g0.som('sino');
      // o acerto acende os holofotes num lampejo e a neve sobe em volta dos dois
      const m = noMundo(meio().x, 0, meio().z);
      borrifo(m.x, m.z, 22, 1.0);
    } else g0.som('clique');
  };
  const cuidarDoBrilho = (c: number): void => {
    const i = brilhoAgora(c);
    if (i < 0) {
      for (const [k, t] of BRILHOS_DA_DANCA.entries()) if (c >= t + DEPOIS && acertos[k] === null) acertos[k] = 0;
      g0.showCharge(null);
      return;
    }
    if (acertos[i] !== null) return;
    const valor = (c - (BRILHOS_DA_DANCA[i] - ANTES)) / (ANTES + DEPOIS);
    g0.showCharge(valor, ALVO, ZONA);
    if (!jaAvisou) {
      jaAvisou = true;
      g0.toast('Na marquinha dourada: aperte na hora certa!', '✨');
    }
    if (g0.acaoCrua()) brilhar(i, T.MathUtils.clamp(1 - Math.max(0, Math.abs(valor - ALVO) - ZONA) / 0.25, 0, 1));
  };

  // ------------------------------------------------- a plateia
  const lugares = new Map<Bicho, V2>();
  let olhar = 0;
  const REACOES: Array<[number, () => void]> = [
    [MARCOS_DA_DANCA.valsa - 3, () => plateia.liz.acenar(1.6)],
    [BRILHOS_DA_DANCA[0] + 0.3, () => { plateia.flynn.comemorar(1.4); plateia.irmas[0]?.dancarAFesta(); }],
    [MARCOS_DA_DANCA.pouso + 0.1, () => { plateia.valentina.posar(2); plateia.pietro.abrirLeque(true); }],
    [MARCOS_DA_DANCA.tombo + 0.15, () => {
      (plateia.rocco as Bicho & { comemorar?(s: number): void }).comemorar?.(2.2);
      plateia.walter?.gesto('latir', 3);
      plateia.pietro.abrirLeque(false);
    }],
    [MARCOS_DA_DANCA.tchan + 0.2, () => {
      plateia.flynn.comemorar(1.6);
      plateia.gatito.sixSeven();
      plateia.liz.acenar(1.6);
    }],
    [MARCOS_DA_DANCA.mergulho, () => { plateia.irmas.forEach((c) => c.dancarAFesta()); plateia.valentina.posar(2.2); }],
    [71.7, () => {
      plateia.flynn.comemorar(3);
      (plateia.rocco as Bicho & { comemorar?(s: number): void }).comemorar?.(3);
      plateia.irmas.forEach((c) => c.dancarAFesta());
      plateia.liz.acenar(3);
      plateia.pietro.abrirLeque(true);
      plateia.walter?.gesto('latir', 2, 'reverencia');
      for (const b of plateia.todos) (b as Bicho & { receberCarinho?(): void }).receberCarinho?.();
    }],
  ];
  type Som = Parameters<GameAPI['som']>[0];
  const SONS: Array<[number, Som]> = [
    ...Array.from({ length: N }, (_, i) => [0.5 + i * 0.22, 'tranco'] as [number, Som]),
    [MARCOS_DA_DANCA.preparo + 0.4, 'gelo'], [BRILHOS_DA_DANCA[1], 'lancar'],
    [MARCOS_DA_DANCA.pouso, 'tranco'], [MARCOS_DA_DANCA.pouso + 0.02, 'gelo'], [MARCOS_DA_DANCA.pouso + 0.15, 'aplausos'],
    [46.7, 'apitoDeQueda'], [47.3, 'pofNaNeve'], [47.35, 'gelo'],
    [MARCOS_DA_DANCA.tchan, 'sino'], [MARCOS_DA_DANCA.tchan + 0.2, 'aplausos'],
    [MARCOS_DA_DANCA.mergulho, 'aplausos'],
    [71.6, 'surpresa'], [71.7, 'aplausos'],
  ];
  const SPRAYS: Array<[number, () => void]> = [
    [MARCOS_DA_DANCA.pouso, () => { const p = noMundo(estado.ari.x, 0, estado.ari.z); borrifo(p.x, p.z, 36, 1.3); }],
    [47.3, () => { const p = noMundo(estado.renan.x, 0, estado.renan.z); borrifo(p.x, p.z, 30, 1.15); }],
    [MARCOS_DA_DANCA.pirueta - 1.4, () => { const p = noMundo(meio().x, 0, meio().z); borrifo(p.x, p.z, 18, 0.9); }],
  ];

  // ------------------------------------------------- os JURADOS e as plaquinhas
  interface Jurado { b: Bicho; nome: string; plaquinha: T.Group | null }
  const jurados: Jurado[] = [
    { b: plateia.gatito, nome: 'Gatito', plaquinha: null },
    { b: plateia.valentina, nome: 'Valentina', plaquinha: null },
    { b: plateia.rocco, nome: 'Rocco', plaquinha: null },
  ];
  /** as notas, de 0 a 6 (a régua antiga da patinação): a técnica sai dos brilhos; o Rocco dá 6 pelo tombo, sempre */
  const notas = (): number[] => {
    const media = acertos.reduce<number>((t, a) => t + (a ?? 0), 0) / acertos.length;
    const tecnica = Math.round((5.4 + 0.6 * media) * 10) / 10;
    return [tecnica, Math.min(6, Math.round((tecnica + 0.1) * 10) / 10), 6];
  };
  const formatar = (n: number): string => n.toFixed(1).replace('.', ',');
  let erguer = 0;
  /** o alto do que se VÊ do bicho (a caixa do three conta também o que está escondido: a esponja, o leque fechado) */
  const caixaTmp = new T.Box3();
  const altoVisivel = (o: T.Object3D): number => {
    let alto = -Infinity;
    o.updateMatrixWorld(true);
    o.traverseVisible((m) => {
      const malha = m as T.Mesh;
      if (!malha.isMesh || !malha.geometry || malha.userData.semSombra) return;
      if (!malha.geometry.boundingBox) malha.geometry.computeBoundingBox();
      caixaTmp.copy(malha.geometry.boundingBox!).applyMatrix4(malha.matrixWorld);
      alto = Math.max(alto, caixaTmp.max.y);
    });
    return Number.isFinite(alto) ? alto : o.position.y + 1.2;
  };
  const posarPlaquinhas = (dtReal: number): void => {
    erguer = Math.min(1, erguer + dtReal * 2.2);
    for (const [i, j] of jurados.entries()) {
      if (!j.plaquinha) continue;
      // cada uma sobe com um pulinho, um tico depois da outra
      const k = T.MathUtils.clamp(erguer * 1.6 - i * 0.3, 0, 1);
      const pulo = Math.sin(k * Math.PI) * 0.18 * (1 - k * 0.5);
      const alto = altoVisivel(j.b.group);
      const p = j.b.group.position;
      j.plaquinha.position.set(p.x, alto - 0.25 + 0.45 * suave(k) + pulo, p.z);
      j.plaquinha.scale.setScalar(Math.max(0.001, 1.45 * suave(k)));
      // viradas para o meio do lago (de onde os dois e a câmera das notas olham)
      j.plaquinha.rotation.y = Math.atan2(palco.O.x - p.x, palco.O.z - p.z);
    }
  };
  const tirarPlaquinhas = (): void => {
    for (const j of jurados) {
      if (j.plaquinha) { j.plaquinha.removeFromParent(); j.plaquinha = null; }
    }
  };

  /*
   * A MESA DOS JURADOS: os três lado a lado na primeira fila da beira, de um lado do trapiche (quem estava ali troca
   * de lugar com eles). Assim a câmera das notas pega os três e as três plaquinhas num quadro só.
   */
  const anguloDoTrapiche = Math.atan2(f.z, f.x);
  /** nada com colisor (a pedra grande, o taboal, o tronco) entre a câmera `c` e cada um dos três */
  const vistaDe = (c: V2, vagas: readonly V2[]): boolean => {
    if (lago.fundura(c.x, c.z) < 0.35) return false;
    return vagas.every((v) => {
      const l = Math.hypot(v.x - c.x, v.z - c.z);
      for (let d = 0; d < l - 0.55; d += 0.2) {
        const k = d / l;
        if (circuloEncosta(c.x + (v.x - c.x) * k, c.z + (v.z - c.z) * k, 0.25, w.colliders)) return false;
      }
      return true;
    });
  };
  /**
   * De onde a câmera das notas olha os três: do gelo, na frente deles. Primeiro na direção do meio do lago; se a pedra
   * ou o taboal ficarem no caminho, ela abre para um lado ou para o outro (e chega mais perto ou se afasta) até a vista
   * dos três ficar limpa. `null` se nenhum ponto serve.
   */
  const cameraDosJurados = (vagas: readonly V2[]): V2 | null => {
    const mx = vagas.reduce((t, p) => t + p.x, 0) / vagas.length, mz = vagas.reduce((t, p) => t + p.z, 0) / vagas.length;
    const base = Math.atan2(palco.O.x - mx, palco.O.z - mz);
    for (const da of [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.8, -0.8]) {
      for (const d of [3.7, 3.2, 4.3, 2.8]) {
        const c = { x: mx + Math.sin(base + da) * d, z: mz + Math.cos(base + da) * d };
        if (vistaDe(c, vagas)) return c;
      }
    }
    return null;
  };
  const vagasDosJurados = (): V2[] | null => {
    let reserva: V2[] | null = null;
    for (const da of [0.42, -0.42, 0.55, -0.55, 0.32, -0.32, 0.68, -0.68, 0.8, -0.8, 0.95, -0.95]) {
      for (const recuo of [-0.8, -1.2]) {
        const vagas = [-0.13, 0, 0.13].map((k) => lago.naBeira(anguloDoTrapiche + da + k, recuo));
        if (!vagas.every((v) => lago.fundura(v.x, v.z) < -0.25 && !circuloEncosta(v.x, v.z, 0.42, w.colliders))) continue;
        if (cameraDosJurados(vagas)) return vagas;
        reserva ??= vagas;
      }
    }
    return reserva;
  };
  const sentarJurados = (): void => {
    const vagas = vagasDosJurados();
    if (!vagas) return;
    for (const [i, j] of jurados.entries()) {
      const v = vagas[i];
      const antes = lugares.get(j.b);
      // quem estava na vaga vai para o lugar do jurado (ou fica sem lugar e só assiste de onde estava)
      for (const [b, p] of lugares) {
        if (b === j.b || Math.hypot(p.x - v.x, p.z - v.z) > 0.95) continue;
        if (antes) lugares.set(b, antes);
        else lugares.delete(b);
      }
      lugares.set(j.b, v);
    }
  };

  // ------------------------------------------------- os patos do lago, de plateia no gelo
  /*
   * Os patos andam no gelo do dia 25 e atravessavam a dança. Na dança, a pata, os patinhos e os dois soltos ficam em
   * fila no gelo do lado do camarote, fora da volta, olhando os dois (como no show, o laço do lago fica parado).
   */
  const { mae, patinhos, outros } = lago.patos;
  const patos = [mae, ...patinhos.slice(0, 4), ...outros.slice(0, 2)];
  const ondeOsPatos = (): Array<V2 | null> => {
    const a = Math.min(palco.fl - 1.1, CENTRO_A + RAIO + 1.4);
    return patos.map((_, k) => {
      const lado = k % 2 ? -1 : 1;
      for (const b of [1.6, 2.0, 2.4, 2.8, 3.2]) {
        const p = Pa(a - 0.1 * Math.floor(k / 2), lado * (b + 0.42 * Math.floor(k / 2)));
        if (lago.fundura(p.x, p.z) > 0.2) return p;
      }
      return null;
    });
  };

  // ------------------------------------------------- a pose de tudo num instante
  const posar = (c: number, dtReal: number): void => {
    estado = estadoDaDanca(c, GIRO_DA_PLATEIA);
    const an = ancoraEm(c);
    ancora.position.set(an.x, 0, an.z);
    ancora.rotation.y = an.giro;
    ancora.updateMatrixWorld();
    for (const [quem, corpo] of [[quemR, estado.renan], [quemA, estado.ari]] as const) {
      g0.moverNaCena(quem, corpo.x, corpo.y, corpo.z, corpo.giro);
      g0.poseLivreNaCena(quem, corpo.pose);
    }
    // as mãos dadas de verdade (a pose leva perto; o encontro é medido nos dois corpos, cada um da sua altura)
    g0.maosDadasNaCena([
      { a: quemR, ladoA: 'E', b: quemA, ladoB: 'D', peso: estado.maos.dentro },
      { a: quemR, ladoA: 'D', b: quemA, ladoB: 'E', peso: estado.maos.fora },
    ]);
    palco.luzDoPalco(suave(entre(c, 0.2, 1.6)));
    posarHolofotes(c, dtReal);
    const pl = paraATela(planoFixo ?? planoEm(c));
    plano = pl.nome;
    g0.setCameraOmbro(pl.de, pl.para, pl.fov);
  };

  const tique = (dtReal: number): void => {
    if (!dancando) {
      if (neve.malha.visible) neve.malha.visible = false;
      return;
    }
    tReal += dtReal;
    const antesC = C;
    if (rodando) {
      let novo = Math.min(ate, C + dtReal * ritmoDaDancaNoGelo.vezes * ritmoDaDanca(C));
      if (parada !== null && novo >= parada && C <= parada) novo = parada;
      C = novo;
    }
    const andou = C > antesC;
    if (C - antesC < 0.5) {
      for (const [t, som] of SONS) if (antesC < t && C >= t) g0.som(som);
      for (const [t, fn] of SPRAYS) if (antesC < t && C >= t) fn();
      for (const [t, fn] of REACOES) if (antesC < t && C >= t) fn();
    }
    if (antesC < 0.6 && C >= 0.6) g0.trocarMusica('valsa-no-gelo');
    posar(C, dtReal);
    if (rodando && C < FIM_DA_DANCA) cuidarDoBrilho(C);
    // a plateia acompanha os dois com a cabeça
    olhar -= dtReal;
    if (olhar <= 0) {
      olhar = 0.4;
      const m = noMundo(meio().x, 0, meio().z);
      for (const b of lugares.keys()) b.encarar(m.x, m.z);
    }
    // a neve das lâminas e os riscos
    const dtc = andou ? dtReal * ritmoDaDancaNoGelo.vezes * ritmoDaDanca(C) : 0;
    neve.tique(dtc);
    neve.malha.visible = neve.vivas > 0;
    if (andou) {
      riscar();
      if (estado.raspa > 0.35 && Math.random() < dtc * 16 * estado.raspa) {
        for (const q of ['renan', 'ari'] as const) {
          const c = estado[q];
          if (c.y > 0.02) continue;
          const p = noMundo(c.x, 0, c.z);
          borrifo(p.x, p.z, 2, 0.45, ancora.rotation.y + c.giro + Math.PI);
        }
      }
    }
    posarPlaquinhas(dtReal);
    if (C >= ate && pronto) { const p = pronto; pronto = null; p(); }
  };
  w.onUpdate(tique);
  const rodarAte = (fim: number): Promise<void> => new Promise<void>((r) => {
    ate = fim;
    if (reduz) C = fim;
    rodando = true;
    pronto = r;
  });

  // ------------------------------------------------- o gancho do teste
  w.root.userData.dancaNoGelo = {
    ritmo: ritmoDaDancaNoGelo,
    plano: () => plano,
    relogio: () => C,
    dancando: () => dancando,
    parar: (em: number | null) => { parada = em; },
    marcos: MARCOS_DA_DANCA,
    brilhos: BRILHOS_DA_DANCA,
    acertos: () => [...acertos],
    notas: () => notas(),
    raio: RAIO,
    centro,
    /** a volta inteira no mundo (o teste confere que é tudo gelo e longe do trapiche) */
    volta: () => Array.from({ length: 96 }, (_, i) => pontoDaVolta(RAIO, (i / 96) * Math.PI * 2)),
    ancora: () => ({ x: ancora.position.x, z: ancora.position.z, giro: ancora.rotation.y }),
    papeis: () => ({ renan: quemR, ari: quemA }),
    plaquinhas: () => jurados.filter((j) => j.plaquinha).map((j) => j.nome),
    /** a turma e os patos como estão agora (o teste compara antes e depois: de serviço, visível, onde) */
    quemAssiste: () => [...plateia.todos, ...patos].map((b) => ({
      x: b.group.position.x, z: b.group.position.z, visivel: b.group.visible,
      servindo: (b as unknown as { servindo: boolean }).servindo,
    })),
    pausaDosPatos: () => lago.patos.pausa.ativa,
    retratos: () => escolhas,
    /** os DOIS CORPOS na dança inteira (de 0,1 em 0,1 s): a menor fundura de gelo embaixo e a menor folga de colisor */
    folgaDosCorpos: () => {
      let gelo = Infinity, colisor = Infinity;
      for (let C = 0; C <= FIM_DA_DANCA; C += 0.1) {
        const an = ancoraEm(C), e = estadoDaDanca(C, GIRO_DA_PLATEIA);
        const c = Math.cos(an.giro), sn = Math.sin(an.giro);
        for (const corpo of [e.renan, e.ari]) {
          const x = an.x + corpo.x * c + corpo.z * sn, z = an.z - corpo.x * sn + corpo.z * c;
          gelo = Math.min(gelo, lago.fundura(x, z));
          let r = 0;
          while (r < 1.5 && !circuloEncosta(x, z, r + 0.05, w.colliders)) r += 0.05;
          colisor = Math.min(colisor, r);
        }
      }
      return { gelo, colisor };
    },
  };

  // ------------------------------------------------- dançar
  const conversa = async (g: GameAPI, falas: Array<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) await g.say([texto], quem);
  };
  const dancar = async (g: GameAPI): Promise<void> => {
    plateia.ocupado.ativa = true;
    g.lockPlayer(true);
    g.bloquearTroca(true);
    const soltas = w.root.userData.bolinhasDeNeve as { ocupado?: () => boolean } | undefined;
    for (let i = 0; i < 60 && soltas?.ocupado?.(); i++) await g.wait(0.1);
    await g.escurecerTela(true);

    palco.prepararLuz();
    interface Guardado { b: Bicho; pos: T.Vector3; giro: number; visivel: boolean }
    const guardados: Guardado[] = plateia.todos.map((b) => ({ b, pos: b.group.position.clone(), giro: b.group.rotation.y, visivel: b.group.visible }));
    const patosAntes = patos.map((p) => ({ pos: p.group.position.clone(), giro: p.group.rotation.y }));
    quemR = g.playerName() === RENAN.name ? 'jogador' : 'parceiro';
    quemA = quemR === 'jogador' ? 'parceiro' : 'jogador';
    const primeiraVez = !g.flag(MEMORIA_DA_DANCA);

    try {
      // ---------------- a plateia na beira (os mesmos lugares do show), olhando os dois
      plateia.corrida(false);
      lugares.clear();
      for (const [b, p] of palco.lugaresDaPlateia()) lugares.set(b, p);
      sentarJurados();
      for (const b of plateia.todos) {
        const p = lugares.get(b);
        b.entrarEmServico();
        if (!p) continue;
        b.group.visible = true;
        b.group.position.set(p.x, 0, p.z);
        b.group.rotation.y = Math.atan2(centro.x - p.x, centro.z - p.z);
        b.encarar(centro.x, centro.z);
      }
      // ---------------- os patos em fila no gelo, olhando
      lago.patos.pausa.ativa = true;
      for (const [k, p] of ondeOsPatos().entries()) {
        const pato = patos[k];
        pato.entrarEmServico();
        if (!p) continue;
        pato.group.position.set(p.x, 0, p.z);
        pato.group.rotation.y = Math.atan2(centro.x - p.x, centro.z - p.z);
      }
      // ---------------- os dois de patins, montados na âncora
      C = 0; ate = 0; parada = null; tReal = 0;
      acertos.fill(null);
      jaAvisou = false;
      laminas.renan = laminas.ari = null;
      planoFixo = null;
      erguer = 0;
      const an = ancoraEm(0);
      ancora.position.set(an.x, 0, an.z);
      ancora.rotation.y = an.giro;
      g.patinsNaCena(true);
      g.ridePlayer(ancora, v(0, 0, 0), 1, 0);
      g.rideCompanion(ancora, v(0, 0, 0), 1, 0);
      for (const [k, m] of mira.entries()) { const p = noMundo(0, 0, 0); m.x = p.x + Math.sin(k) * 3; m.z = p.z + Math.cos(k) * 3; m.raio = 1.4; }
      dancando = true;
      posar(0, 0);
      await g.wait(0.3);
      await g.escurecerTela(false);

      // ---------------- a entrada: as luzes, e os dois se olhando
      await rodarAte(5.0);
      await conversa(g, [
        [R, 'Me concede essa dança?'],
        [A, 'Só se você não me derrubar.'],
        [R, 'Prometo. Hoje ninguém cai.'],
      ]);
      // ---------------- a valsa até o tombo
      await rodarAte(PAUSA_DO_TOMBO);
      await conversa(g, [
        [A, 'Amor?! Você tá bem?!'],
        [R, '…Isso foi de propósito. O pião com pouso sentado. Muito difícil.'],
        ['Rocco', 'AHÁ! Pouso de bunda! Valeu o ingresso!'],
        [A, 'Fica aí que eu te busco.'],
      ]);
      // ---------------- o resto: o tchan, o avião, o mergulho e a reverência
      await rodarAte(FIM_DA_DANCA + 0.4);
      g.showCharge(null);

      // ---------------- os jurados: a câmera vira para a beira e as plaquinhas sobem
      const ns = notas();
      for (const [i, j] of jurados.entries()) {
        if (!lugares.has(j.b)) continue;
        const pl = plaquinhaDeNota(formatar(ns[i]), j.nome);
        w.root.add(pl);
        j.plaquinha = pl;
      }
      const comPlaquinha = jurados.filter((j) => j.plaquinha);
      if (comPlaquinha.length) {
        const ps = comPlaquinha.map((j) => ({ x: j.b.group.position.x, z: j.b.group.position.z }));
        const mx = ps.reduce((t, p) => t + p.x, 0) / ps.length, mz = ps.reduce((t, p) => t + p.z, 0) / ps.length;
        // do gelo, na frente dos três, olhando a fila (as plaquinhas em cima das cabeças, acima da caixa de fala)
        const dx = palco.O.x - mx, dz = palco.O.z - mz, l = Math.hypot(dx, dz) || 1;
        const c = cameraDosJurados(ps) ?? { x: mx + (dx / l) * 3.7, z: mz + (dz / l) * 3.7 };
        // (um tico de cima: por cima da pedra grande e das taboas da beira)
        planoFixo = { nome: 'jurados', de: v(c.x, 1.95, c.z), para: v(mx, 1.3, mz), fov: 56 };
      }
      g.som('tranco');
      await g.wait(1.4);
      const perfeito = ns[0] >= 6;
      await conversa(g, [
        ['Gatito', perfeito ? 'Seis! Técnica perfeita. Eu não tenho nem o que corrigir.' : `${formatar(ns[0])}. Bonito… mas dá pra acertar mais o tempo.`],
        ['Valentina', 'Eu dou nota pelo look e pela entrada. O mergulho? Capa de revista.'],
        ['Rocco', 'Seis. Pelo tombo. Melhor tombo que eu já vi na vida.'],
        [R, 'Viu? O tombo era a parte mais difícil.'],
        [A, 'Foi a dança mais linda do mundo. Mesmo com você de bunda no gelo.'],
      ]);
      g.soltarCoracoes(6);
      // o kit cisne de inverno: o figurino do número do cisne do Jean-Luc, que a Valentina entrega por ele
      if (!g.flag(KIT_DA_DANCA.flag)) {
        await conversa(g, [
          ['Valentina', 'E tem mais: o Jean-Luc mandou entregar depois de uma valsa dessas. O figurino do cisne dele!'],
          ['Valentina', 'O capuz com o bico, as asinhas que batem, o tutu de penas e as botinhas de gala. Um cisne branco e um cisne negro.'],
          [A, 'Asinhas que batem! Eu vou andar pela casa batendo asa.'],
          [R, 'Eu fico com o cisne negro. Obrigado, Valentina!'],
        ]);
        darKitDoJeanLuc(g, KIT_DA_DANCA);
      }
      if (primeiraVez) {
        g.setFlag(MEMORIA_DA_DANCA);
        g.unlock({
          id: MEMORIA_DA_DANCA, title: 'A valsa no gelo', place: 'Parque Villa Lobos', icon: '⛸️',
          note: 'Depois do show do Jean-Luc, o lago foi nosso: os holofotes acesos, a turma na beira e uma valsa inteira no gelo — a pirueta, o salto lançado, o avião e o mergulho. E no meio o Renan girou de pião e caiu sentado. "Foi de propósito."',
        });
      }
      await g.escurecerTela(true);
    } finally {
      // ---------------- tudo de volta
      dancando = false;
      rodando = false;
      pronto = null;
      g.showCharge(null);
      g.trocarMusica(null);
      g.setCameraOmbro(null);
      palco.devolverLuz(g);
      palco.apagarHolofotes();
      tirarPlaquinhas();
      planoFixo = null;
      for (const { b, pos, giro, visivel } of guardados) {
        b.group.position.copy(pos);
        b.group.rotation.y = giro;
        b.group.visible = visivel;
        b.pararDeEncarar();
        if (plateia.deServico.has(b)) b.entrarEmServico();
        else b.voltarAPassear();
      }
      plateia.pietro.abrirLeque(false);
      plateia.corrida(true);
      lugares.clear();
      for (const [k, p] of patos.entries()) {
        p.group.position.copy(patosAntes[k].pos);
        p.group.rotation.y = patosAntes[k].giro;
        if (k === 0 || k >= 5) p.voltarAPassear();
      }
      lago.patos.pausa.ativa = false;
      // os dois de pé no gelo, onde terminaram, de frente para o camarote
      g.poseLivreNaCena('jogador', null);
      g.poseLivreNaCena('parceiro', null);
      g.patinsNaCena(false);
      const eu = noMundo(estado[quemR === 'jogador' ? 'renan' : 'ari'].x, 0, estado[quemR === 'jogador' ? 'renan' : 'ari'].z);
      const ele = noMundo(estado[quemR === 'jogador' ? 'ari' : 'renan'].x, 0, estado[quemR === 'jogador' ? 'ari' : 'renan'].z);
      const olhando = Math.atan2(CAMAROTE.x - eu.x, CAMAROTE.z - eu.z);
      g.releasePlayer(eu.x, eu.z, olhando);
      g.releaseCompanion(ele.x, ele.z, olhando);
      g.freeCompanion();
      g.bloquearTroca(false);
      plateia.ocupado.ativa = false;
      await g.wait(0.2);
      await g.escurecerTela(false);
      g.lockPlayer(false);
    }
  };

  // ------------------------------------------------- o convite: no meio do lago, só depois do show
  const prompt = w.interact({
    id: 'natal:dia:danca-no-gelo',
    x: centro.x, z: centro.z, radius: 1.8,
    label: 'Dançar no gelo', icon: '⛸️', priority: 2,
    onInteract: async (g) => {
      if (plateia.ocupado.ativa || dancando || palco.tocando() || !g.flag(MEMORIA_DO_SHOW)) return;
      const i = await g.ask(g.flag(MEMORIA_DA_DANCA) ? 'Dançar de novo no gelo?' : 'Os holofotes estão prontos. Dançar no gelo?', ['Dançar', 'Daqui a pouco']);
      if (i !== 0) return;
      await dancar(g);
    },
  });
  w.onUpdate(() => {
    const n = (w.root.userData.fotoNaArvore as { noite?: number } | undefined)?.noite ?? 0;
    prompt.enabled = g0.flag(MEMORIA_DO_SHOW) && !plateia.ocupado.ativa && !dancando && !palco.tocando() && (n < 0.01 || n > 0.99);
  });
}
