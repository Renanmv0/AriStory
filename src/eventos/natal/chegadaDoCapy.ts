import { ARI } from '../../characters/cast';
import * as T from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { flat, luzNoChao, toon } from '../../core/materials';
import { haloDeLampada } from '../../world/furniture';
import { PALETTE as P } from '../../palette';
import { MotoDoCapy } from '../../world/motoDoCapy';
import { capaceteNoBanco, enfeitarAMotoDeNatal, gorroNoCapacete, type MotoDeNatal } from '../../world/natal/motoDeNatal';
import { montinhoDeNeve } from '../../world/natal/montinhoDeNeve';
import { arvore } from '../../world/arvores';
import { fundirComoFundo } from '../../world/fundir';
import { CHEGADA_DO_CAPY } from '../Natal';
import type { ModeloDeVisitante } from '../../world/visitantesDaPortaria';
import { lugarNaMesa } from './mesaDaCeia';
import {
  C_EMENDA, C_INI, MARCOS_DO_PRELUDIO, SEM_ESTILO, SONS_DO_PRELUDIO, escalaNoPreludio, estiloNoPreludio, flocosDoPreludio,
  montarOBosque, planoNoPreludio, poseNoPreludio, type FlocoDaChegada,
} from './preludioDaChegada';

/*
 * A CHEGADA DO CAPY DE MOTO NA CEIA DE NATAL (ideia do Renan, 2026-12-03: "Antes das cutscenes da ceia, uma cutscene
 * do Cap chegando na moto dele, a moto dele enfeitada para o Natal, e ele chegando a milhão com vários ângulos de
 * câmera diferentes. Aí quando ele vai frear, estilo Akira, de lado, fazendo um drift, ele escorrega e sai voando e
 * cai em um montinho de neve. Aí ele levanta e fala que tá tudo bem e é por isso que tem que usar capacete." — e
 * depois: "A Josefina fica preocupada, o Flynn e o Rocco acham maneiro e falam tipo, 'Que daora'").
 *
 * A cena toca sozinha na primeira vez que a dupla chega à ceia (antes do globo do Mano); depois, a moto fica
 * ESTACIONADA na frente da festa, enfeitada, com o capacete em cima do banco, o montinho com o buraco e a
 * marca da derrapagem na neve — e "Rever a chegada do Capy" passa tudo de novo.
 *
 * O MOVIMENTO É UMA CONTA DO TEMPO DA CENA (`C`): a moto, o Capy, a neve que espirra e a câmera saem de `poseEm(C)`,
 * sem guardar nada de um quadro para o outro. O relógio anda mais devagar na derrapagem (a câmera lenta é só ele
 * andar a 30%) e PARA nas falas; o teste para o relógio em qualquer instante (`parar`) e fotografa.
 *
 *  - o caminho: a reta do portão da clareira (`x = 0`, vindo de `z = 34`), um quarto de volta para a esquerda de raio
 *    1,3 entre as lanternas, e a derrapagem de lado (a moto vira 90° em relação ao caminho e deita) até parar em
 *    `PARADA`; lá ela tranca, levanta de uma vez (o "highside") e catapulta o Capy;
 *  - o voo: o Capy num pivô no meio do corpo, numa parábola, dando uma cambalhota e meia, até entrar de cabeça no
 *    montinho; ele esperneia lá dentro, sai num mortal de costas, cai de pé, sacode a neve e faz o "tudo bem".
 *
 * ANTES DISSO, O PRELÚDIO (`preludioDaChegada.ts`, pedido do Renan em 2026-12-13): o relógio começa em `C_INI`, com
 * ele vindo pelo bosque atrás da ceia dando drifts, e emenda nesta cena em `C_EMENDA` (−0,6), na moto e na conta
 * daqui. Nada do que vem depois da emenda mudou.
 */

/** a velocidade do relógio da cena (o teste acelera) */
export const ritmoDaChegada = { vezes: 1 };

const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
const suave = (t: number): number => { const k = T.MathUtils.clamp(t, 0, 1); return k * k * (3 - 2 * k); };

// ------------------------------------------------------------------ o caminho
const Z0 = 34, ZC = 3.7, R = 1.3;
const L1 = Z0 - ZC, L2 = (R * Math.PI) / 2, L3 = 2.2;
/** onde ela para, de frente para `+Z`, deitada no descanso */
export const PARADA = { x: -R - L3, z: ZC - R };
/**
 * onde ela FICA depois da chegada (pedido do Renan, 2026-12-20: "estacionada perto da cerca de madeira bem no canto
 * para não atrapalhar o caminho"): no canto da frente-esquerda, encostada na cerca do lado, de frente para a da
 * frente. A cena continua parando em `PARADA`; quando ela acaba, a estacionada aparece aqui (com a câmera voltando).
 */
export const ESTACIONADA = { x: -7.75, z: 4.15 };
/** o montinho de neve em que ele cai */
export const MONTINHO = { x: -6.2, z: 2.5 };
/** onde ele cai de pé quando sai do montinho */
const POUSO = { x: -4.6, z: 4.5 };
/** quanto ele tem de altura, na escala da moto (o centro do corpo, do chão) */
const ESCALA = 2.4, MEIO_DO_CORPO = v(0, .28 * ESCALA, .05 * ESCALA);
/** o pivô do Capy no espaço da moto (o grupo dele em (0; 0,46; -0,35)) */
const PIVO_NA_MOTO = v(0, .46, -.35).add(MEIO_DO_CORPO);

// ------------------------------------------------------------------ o relógio da moto
const V_RETA = 14, V_CURVA = 7, FREIA = 6;
const C1 = (L1 - FREIA) / V_RETA;
const C2 = C1 + FREIA / ((V_RETA + V_CURVA) / 2);
const C3 = C2 + L2 / V_CURVA;
const C4 = C3 + (2 * L3) / V_CURVA;
/** a traseira começa a sair de lado ainda na freada da reta, antes da curva (pedido do Renan: deslizar mais cedo) */
const C_DESLIZA = C2 - .26;
/** o Capy sai da moto um tico depois de ela trancar (ela já está quase em pé: o salto é contínuo) */
const C_SALTO = C4 + .12;
const C_IMPACTO = C_SALTO + .85;
/** o fim da primeira parte (o esperneio de cabeça na neve) e o começo da saída do montinho */
const C_SAI = C_IMPACTO + 1.6;
const C_SACODE = C_SAI + .8;
const C_TUDO_BEM = C_SACODE + 1.3;
const C_FIM = C_TUDO_BEM + .6;

/** quanto a moto andou no tempo `C` */
function andou(C: number): number {
  if (C <= 0) return C * V_RETA;
  if (C <= C1) return C * V_RETA;
  if (C <= C2) { const a = (V_RETA - V_CURVA) / (C2 - C1), t = C - C1; return L1 - FREIA + V_RETA * t - a * t * t / 2; }
  if (C <= C3) return L1 + (C - C2) * V_CURVA;
  if (C <= C4) { const a = V_CURVA / (C4 - C3), t = C - C3; return L1 + L2 + V_CURVA * t - a * t * t / 2; }
  return L1 + L2 + L3;
}

interface PoseDaMoto { x: number; z: number; yaw: number; deita: number; pula: number; s: number }
/** a moto no tempo `C`: onde, para onde aponta, quanto deita, e o pulinho do highside */
function moto(C: number): PoseDaMoto {
  const s = andou(C);
  let x = 0, z = Z0 - s, rumo = Math.PI, deita = 0, desvio = 0, pula = 0;
  if (s > L1 + L2) {
    x = -R - (s - L1 - L2); z = ZC - R; rumo = Math.PI * 1.5;
  } else if (s > L1) {
    const th = -(s - L1) / R;
    x = -R + R * Math.cos(th); z = ZC + R * Math.sin(th); rumo = Math.PI - th;
  }
  if (C > C_DESLIZA && C <= C3) {
    // a traseira saindo: ainda na reta ela começa a atravessar, e entra na curva já de lado, deitando
    const k = (C - C_DESLIZA) / (C3 - C_DESLIZA);
    deita = -.62 * suave(k);
    desvio = .95 * suave(k);
  } else if (C > C3 && C <= C4) {
    // a derrapagem: a traseira sai até a moto ficar de lado (90°), e ela deita até quase o chão
    const u = (C - C3) / (C4 - C3);
    desvio = .95 + (Math.PI / 2 - .95) * suave(u / .5);
    deita = -.62 - .4 * suave(u / .45) + .1 * suave((u - .8) / .2);
  } else if (C > C4) {
    desvio = Math.PI / 2;
    // o highside: tranca, levanta de uma vez passando do ponto, e balança até assentar no descanso
    const a = C - C4;
    deita = a < .2 ? T.MathUtils.lerp(-.92, .38, suave(a / .2)) : .12 + .26 * Math.exp(-4 * (a - .2)) * Math.cos(10 * (a - .2));
    pula = a < .4 ? .13 * Math.sin(Math.PI * a / .4) : 0;
  } else if (C > C1) {
    // freando forte na reta: a moto balança um tico
    deita = Math.sin((C - C1) * 18) * .03;
  } else {
    deita = Math.sin(C * 5) * .02;
  }
  return { x, z, yaw: rumo + desvio, deita, pula, s };
}

/** a câmera (`k` é a meia-tangente vertical da lente numa tela deitada) */
interface Plano { nome: string; de: T.Vector3; para: T.Vector3; k: number }

export interface CenaDaChegada {
  g: GameAPI;
  w: WorldBuilder;
  /** os convidados vivos (a Josefina, na mesa do meio) */
  destaques: Map<string, ModeloDeVisitante>;
  /** acorda quem é fundo, para gesticular (o Flynn e o Rocco); devolve quem desfaz */
  acordar(ids: readonly string[]): () => void;
  /** esconde (ou mostra) o Capy sentado à mesa (fundido) */
  esconderOCapy(sim: boolean): void;
  viva(): boolean;
  reduz: boolean;
  /** a turma toda na mesa enquanto a chegada toca (quem fica de pé na festa, `turmaDePe.ts`, volta à cadeira: os
   *  planos da chegada são os de antes da etapa 3 da ceia viva, e a Gina do arco não tapa o voo); `false` desfaz */
  turmaNaMesa?(sim: boolean): void;
}

export interface ChegadaDoCapy {
  /** toca a cena (a primeira vez grava a flag e a memória) */
  tocar(): Promise<void>;
  /** a cena está tocando */
  readonly tocando: boolean;
}

export function chegadaDoCapy(c: CenaDaChegada): ChegadaDoCapy {
  const { g, w } = c;

  // ------------------------------------------------ o que fica: a moto estacionada, o montinho e a marca no chão
  const estacionada = new MotoDoCapy(true);
  const enfeitesParados = enfeitarAMotoDeNatal(estacionada);
  const capacete = capaceteNoBanco();
  estacionada.group.add(capacete);
  estacionada.group.position.set(ESTACIONADA.x, 0, ESTACIONADA.z);
  estacionada.group.rotation.set(0, 0, .12, 'YXZ');
  estacionada.group.name = 'moto-de-natal-estacionada';
  w.add(estacionada.group);
  const montinho = montinhoDeNeve();
  montinho.group.position.set(MONTINHO.x, 0, MONTINHO.z);
  montinho.group.rotation.y = 0;
  montinho.group.name = 'montinho-da-chegada';
  w.add(montinho.group);
  const marcas = marcaDaDerrapagem();
  w.add(marcas.malha);
  // a alameda de pinheiros do caminho por onde ele vem (só aparece na cena: no jogo, a câmera de sempre não vai lá)
  const alameda = new T.Group();
  alameda.name = 'alameda-da-chegada';
  for (let i = 0; i < 18; i++) {
    const lado = i % 2 ? 1 : -1, z = 9.5 + Math.floor(i / 2) * 2.9 + (i % 3) * .5;
    const pinheiro = arvore('pinheiro', .95 + ((i * 7) % 5) * .12, i * .05);
    pinheiro.position.set(lado * (3.3 + ((i * 5) % 4) * .45), 0, z);
    pinheiro.rotation.y = i * 1.7;
    alameda.add(pinheiro);
  }
  w.add(fundirComoFundo(alameda));
  alameda.visible = false;
  // o bosque do prelúdio (os pinheiros, os lampiões, as marcas, o pó e a fumacinha): só enquanto o prelúdio toca
  const bosque = montarOBosque(w);
  w.onUpdate((dt) => { if (estacionada.group.visible) enfeitesParados.update(dt, 0); });
  w.aoDesmontar(() => { enfeitesParados.dispose(); marcas.dispose(); });
  const colidir = (): void => {
    w.blockBox(ESTACIONADA.x, ESTACIONADA.z, .55, 1.5);
    w.blockCircle(MONTINHO.x, MONTINHO.z, 1.0);
  };
  /** o depois: tudo no lugar */
  const depois = (sim: boolean): void => {
    estacionada.group.visible = sim;
    capacete.visible = sim;
    montinho.furar(sim);
    marcas.revelar(sim ? 1 : 0);
  };
  depois(g.flag(CHEGADA_DO_CAPY));
  if (g.flag(CHEGADA_DO_CAPY)) colidir();

  // ------------------------------------------------ a neve que voa (um lote; cada floco é uma conta do tempo)
  // os flocos do prelúdio, com sorteio próprio (o sorteio da cena de sempre continua o mesmo, floco por floco)
  let sementeDoPreludio = 23;
  const flocosDoComeco = flocosDoPreludio(() => { sementeDoPreludio = (sementeDoPreludio * 16807) % 2147483647; return sementeDoPreludio / 2147483647; });
  const N = 170 + flocosDoComeco.length;
  const flocos = new T.InstancedMesh(new T.IcosahedronGeometry(.045, 1), flat(P.neveFofa), N);
  flocos.name = 'neve-da-chegada';
  flocos.frustumCulled = false;
  flocos.visible = false;
  w.add(flocos);
  w.aoDesmontar(() => flocos.geometry.dispose());
  const lista: FlocoDaChegada[] = [];
  let semente = 7;
  const rnd = (): number => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  const boca = montinho.boca.clone().add(v(MONTINHO.x, 0, MONTINHO.z));
  const pivoNaNeve = boca.clone().add(v(.24, .1, 0));
  const pivoDePe = v(POUSO.x, 0, POUSO.z).add(MEIO_DO_CORPO);
  // a derrapagem: a neve arada pelos pneus voa para a frente da moto (o lado de -X) e para cima
  for (let i = 0; i < 70; i++) {
    const t0 = C_DESLIZA + .06 + (i / 70) * (C4 - C_DESLIZA - .06);
    const m = moto(t0), ao = (rnd() - .5) * 1.6;
    const p = v(m.x + Math.sin(m.yaw) * ao, .06, m.z + Math.cos(m.yaw) * ao);
    lista.push({ t0, p, vel: v(-1.4 - rnd() * 2.6, 1.3 + rnd() * 2.4, (rnd() - .5) * 1.8), vida: .55 + rnd() * .35, s: .6 + rnd() * .9 });
  }
  // o pof no montinho
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2, r = 1.2 + rnd() * 2.2;
    lista.push({ t0: C_IMPACTO, p: boca.clone(), vel: v(Math.cos(a) * r + .6, 2.4 + rnd() * 2.8, Math.sin(a) * r), vida: .8 + rnd() * .5, s: .7 + rnd() * 1.1 });
  }
  // saindo do montinho
  for (let i = 0; i < 24; i++) {
    const a = rnd() * Math.PI * 2, r = .8 + rnd() * 1.4;
    lista.push({ t0: C_SAI, p: boca.clone(), vel: v(Math.cos(a) * r, 2 + rnd() * 2.2, Math.sin(a) * r), vida: .7 + rnd() * .3, s: .6 + rnd() * .8 });
  }
  // a sacudida: de um lado e do outro do corpo
  for (let i = 0; i < 30; i++) {
    const lado = i % 2 ? 1 : -1;
    lista.push({ t0: C_SACODE + .05 + rnd() * 1.0, p: pivoDePe.clone().add(v(lado * .35, (rnd() - .3) * .5, (rnd() - .5) * .6)),
      vel: v(lado * (1.6 + rnd() * 2), .6 + rnd() * 1.2, (rnd() - .5) * 1.4), vida: .4 + rnd() * .2, s: .5 + rnd() * .5 });
  }
  lista.push(...flocosDoComeco);
  const M = new T.Matrix4(), q = new T.Quaternion(), um = v(1, 1, 1), zero = new T.Matrix4().makeScale(0, 0, 0);
  const pos = new T.Vector3();
  const neveEm = (C: number): void => {
    let algum = false;
    lista.forEach((f, i) => {
      const a = C - f.t0;
      if (a < 0 || a > f.vida || (f.ate !== undefined && C >= f.ate)) { flocos.setMatrixAt(i, zero); return; }
      algum = true;
      pos.copy(f.p).addScaledVector(f.vel, a);
      pos.y = Math.max(.03, pos.y - 4.9 * a * a);
      const s = f.s * (1 - (a / f.vida) ** 3);
      flocos.setMatrixAt(i, M.compose(pos, q, um.set(s, s * .85, s)));
    });
    flocos.instanceMatrix.needsUpdate = true;
    flocos.visible = algum;
  };

  // ------------------------------------------------ a câmera de cada momento
  const lente = (k: number): number => T.MathUtils.radToDeg(2 * Math.atan(Math.max(k, k * 1.4 * innerHeight / innerWidth)));
  let tremor = 0;
  const camera = (p: Plano): void => {
    const de = p.de.clone();
    if (tremor > 0) de.add(v(Math.sin(tremor * 61) * .05, Math.sin(tremor * 47) * .05, 0).multiplyScalar(tremor));
    g.setCameraOmbro(de, p.para, lente(p.k));
  };
  const planoEm = (C: number, m: PoseDaMoto): Plano => {
    if (C < C_EMENDA) return planoNoPreludio(C, poseNoPreludio(C));
    const naMoto = v(m.x, .85, m.z);
    if (C < 1.5) {
      // 1. entre os dois, por cima dos ombros: o farol lá longe, na alameda de pinheiros
      const k = suave((C + .6) / 2.1);
      return { nome: 'longe', de: v(1.34, 2.3, .25).lerp(v(1.32, 2.2, .7), k), para: v(0, .95, T.MathUtils.clamp(m.z, 9, 30)), k: .24 };
    }
    if (C < 2.05) {
      // 2. correndo junto, na frente e do lado: a moto enfeitada inteira
      return { nome: 'lado', de: v(m.x + 3.3, 1.2, m.z - 3.9), para: naMoto.clone().add(v(0, .2, .6)), k: .3 };
    }
    if (C < 2.4) {
      // 3. rente ao chão, ao lado da lanterna: ela passa raspando (de dentro da cerca da ceia: de fora, a ripa e o
      //    lampião do arco ficavam entre a câmera e a moto)
      return { nome: 'lanterna', de: v(-2.6, .45, 6.3), para: v(m.x, .85, m.z), k: .36 };
    }
    if (C < C4 + .06) {
      // 4. a derrapagem em câmera lenta, de frente e de lado, baixinho
      return { nome: 'derrapagem', de: v(-7.1, .5, 5.9), para: naMoto.clone().add(v(-.2, -.05, 0)), k: .27 };
    }
    if (C < C_IMPACTO + .9) {
      // 5. o voo inteiro, de longe: da moto ao montinho
      return { nome: C < C_IMPACTO ? 'voo' : 'pof', de: v(-1.7, 2.3, 10.1), para: v(-4.95, 1.55, 2.6), k: .36 };
    }
    if (C < C_SAI) return { nome: 'montinho', de: v(-4.3, 1.45, 4.75), para: v(-5.95, .95, 2.45), k: .3 };
    // (de dentro da cerca e mais perto: de fora, no celular em pé, o pinheirinho dos enfeites da frente tapava
    //  metade da tela)
    if (C < C_SACODE) return { nome: 'saindo', de: v(-3.85, 1.95, 6.55), para: v(-5.3, 1.7, 3.3), k: .5 };
    // (também de dentro da cerca, que passa em z 6,8: de 3,6 m, um mourão dela ficava na frente do Capy no celular;
    //  e de lado, com a lente mais aberta, para caber inteiro na tela deitada do computador)
    return { nome: C < C_TUDO_BEM ? 'sacudindo' : 'tudo-bem', de: v(POUSO.x - 1.45, 1.45, 6.5), para: v(POUSO.x, .8, POUSO.z), k: .5 };
  };

  // ------------------------------------------------ o relógio
  let C = C_INI, livre = 0, rodando = false, parada: number | null = null, ate = 0;
  let tocando = false, plano = '', fala = '';
  const passos: Array<(dt: number) => void> = [];
  const escala = (k: number): number => (1 - .7 * suave((k - 2.2) / .12) * (1 - suave((k - C_SALTO - .1) / .3))) * escalaNoPreludio(k);
  w.onUpdate((dtReal) => {
    const dt = dtReal * ritmoDaChegada.vezes;
    livre += dt;
    if (tremor > 0) tremor = Math.max(0, tremor - dtReal * 2.2);
    if (rodando) {
      let novo = Math.min(ate, C + dt * escala(C));
      if (parada !== null && novo >= parada && C <= parada) novo = parada;
      C = novo;
    }
    for (const p of [...passos]) p(dt);
  });

  /** roda o relógio da cena até `fim` (na hora, com o movimento reduzido) */
  const rodarAte = (fim: number): Promise<void> => {
    ate = fim;
    if (c.reduz) C = fim;
    rodando = true;
    return new Promise<void>((pronto) => {
      const p = (): void => {
        if (C >= fim || !c.viva()) {
          passos.splice(passos.indexOf(p), 1);
          rodando = false;
          pronto();
        }
      };
      passos.push(p);
    });
  };
  /** os sons, na hora em que o relógio passa por eles */
  const SONS: Array<[number, Parameters<GameAPI['som']>[0]]> = [
    ...SONS_DO_PRELUDIO.map(([quando, som]) => [quando, som] as [number, Parameters<GameAPI['som']>[0]]),
    [-.35, 'roncoDaMoto'], [1.95, 'roncoDaMoto'], [C_DESLIZA - .04, 'derrapagemNaNeve'], [C4, 'freadaDoBebito'],
    [C_SALTO, 'lancar'], [C_SALTO + .04, 'apitoDeQueda'], [C_IMPACTO, 'pofNaNeve'],
    [C_SAI, 'pofNaNeve'], [C_SACODE + .1, 'sacudida'], [C_SACODE + .6, 'sacudida'], [C_TUDO_BEM, 'apito'],
  ];

  async function tocar(): Promise<void> {
    if (tocando) return;
    tocando = true;
    const primeira = !g.flag(CHEGADA_DO_CAPY);
    // ---------------------------------------- quem entra: a moto andando, o Capy nela de gorro no capacete
    const andando = new MotoDoCapy();
    const enfeites: MotoDeNatal = enfeitarAMotoDeNatal(andando);
    const capy = andando.capy;
    capy.comCapacete = true;
    capy.group.name = 'capy-da-chegada';
    capy.apoioDoCapacete.add(gorroNoCapacete());
    andando.group.rotation.order = 'YXZ';
    w.add(andando.group);
    // O FAROL ACESO (a ceia é de noite, NATAL.md §1.5): o halo nos dois faróis e o facho pintado na neve à frente —
    // no chão, fora da moto, para não deitar junto com ela na derrapagem
    for (const lado of [-1, 1]) {
      const halo = haloDeLampada(.62, P.farolDaMoto, .85);
      halo.position.set(lado * .21, 1.23, 1.16);
      andando.group.add(halo);
    }
    const facho = new T.Mesh(new T.PlaneGeometry(1, 1), luzNoChao(P.farolDaMoto, .62));
    facho.geometry.rotateX(-Math.PI / 2);
    facho.scale.set(1.9, 1, 4.2);
    facho.renderOrder = 2;
    facho.userData.semSombra = true;
    facho.name = 'facho-do-farol';
    w.add(facho);
    const voo = new T.Group();
    voo.rotation.order = 'YXZ';
    w.add(voo);
    c.esconderOCapy(true);
    depois(false);
    alameda.visible = true;
    // ---------------------------------------- a dupla, de pé na frente da festa, olhando para o portão
    const postos = [new T.Group(), new T.Group()];
    postos[0].position.set(.95, 0, 1.95);
    postos[1].position.set(1.72, 0, 1.62);
    postos.forEach((p) => w.add(p));
    g.lockPlayer(true);
    g.ridePlayer(postos[0], v(0, 0, 0), 1, 0);
    g.rideCompanion(postos[1], v(0, 0, 0), 1, 0);
    let olharPara = v(0, 0, Z0);
    let distAntes = poseNoPreludio(C_INI).s;
    // as rodas começam o prelúdio giradas para trás o tanto que ele anda: na emenda, elas estão onde a cena de sempre
    // as punha (o giro da roda é a soma do caminho)
    andando.update(0, distAntes - moto(C_EMENDA).s, false);
    let saltou = false, furou = false;
    let deixaDoJosefina: (() => void) | null = null;
    let lazoDoTudoBem = 0;
    const naMoto = (): T.Vector3 => andando.group.localToWorld(PIVO_NA_MOTO.clone());
    let pivoDoSalto = v(0, 0, 0), deitaNoSalto = 0;

    const poseEm = (dt: number): void => {
      // no prelúdio, a moto do bosque (os drifts, o giro e a empinada); da emenda em diante, a de sempre
      const noPreludio = C < C_EMENDA;
      const pre = noPreludio ? poseNoPreludio(C) : null;
      const m = pre ?? moto(Math.min(C, C4 + 2));
      andando.group.position.set(m.x, m.pula, m.z);
      andando.group.rotation.set(pre ? pre.pitch : C > C1 && C < C2 ? .035 : 0, m.yaw, m.deita);
      capy.estiloNaMoto = pre ? estiloNoPreludio(C, pre) : SEM_ESTILO;
      bosque.mostrar(noPreludio);
      if (noPreludio) bosque.atualizar(C);
      const anda = m.s - distAntes;
      distAntes = m.s;
      andando.update(dt, anda, false);
      // o facho vai 2,6 m à frente da moto, no rumo dela, e apaga quando ela deita de vez
      facho.position.set(m.x + Math.sin(m.yaw) * 2.6, .014, m.z + Math.cos(m.yaw) * 2.6);
      facho.rotation.y = m.yaw;
      facho.visible = C < C_SALTO;
      enfeites.update(dt, C < C4 ? Math.max(0, anda / Math.max(1e-4, dt)) : 0);
      // a marca na neve vai aparecendo atrás dela
      marcas.revelar(T.MathUtils.clamp((C - C_DESLIZA) / (C4 - C_DESLIZA), 0, 1));
      // ---------------------------------------- o Capy
      if (C >= C_SALTO && !saltou) {
        saltou = true;
        pivoDoSalto = naMoto();
        deitaNoSalto = moto(C_SALTO).deita;
        capy.pilotando = false;
        voo.add(capy.group);
        capy.group.position.copy(MEIO_DO_CORPO).negate();
        capy.group.rotation.set(0, 0, 0);
      }
      if (saltou) {
        if (C < C_IMPACTO) {
          const u = (C - C_SALTO) / (C_IMPACTO - C_SALTO);
          voo.position.lerpVectors(pivoDoSalto, pivoNaNeve, u).add(v(0, 4 * 1.75 * u * (1 - u), 0));
          voo.rotation.set(Math.PI * 2.5 * u, -Math.PI / 2 * suave(u / .55), deitaNoSalto * (1 - u));
          capy.acrobacia = { nome: 'voando', t: livre };
        } else if (C <= C_SAI) {
          const a = C - C_IMPACTO;
          // o tranco do mergulho: afunda um tico e volta
          voo.position.copy(pivoNaNeve).add(v(0, -.08 * Math.exp(-6 * a) * Math.cos(a * 14), 0));
          voo.rotation.set(Math.PI / 2, -Math.PI / 2, 0);
          capy.acrobacia = { nome: 'enterrado', t: livre };
        } else if (C < C_SACODE) {
          // sai num mortal de costas e cai de pé, de frente para a festa
          const u = (C - C_SAI) / (C_SACODE - C_SAI);
          voo.position.lerpVectors(pivoNaNeve, pivoDePe, suave(u)).add(v(0, 4 * 1.25 * u * (1 - u), 0));
          voo.rotation.set(T.MathUtils.lerp(Math.PI / 2, -Math.PI * 2, u), T.MathUtils.lerp(-Math.PI / 2, 0, suave(u)), 0);
          capy.acrobacia = { nome: 'voando', t: livre };
        } else if (C < C_TUDO_BEM) {
          voo.position.copy(pivoDePe);
          voo.rotation.set(0, 0, 0);
          capy.acrobacia = { nome: 'sacudindo', t: C - C_SACODE };
        } else {
          voo.position.copy(pivoDePe);
          voo.rotation.set(0, 0, 0);
          lazoDoTudoBem ||= livre;
          capy.acrobacia = { nome: 'tudoBem', t: livre - lazoDoTudoBem };
        }
      }
      if (C >= C_IMPACTO && !furou) {
        furou = true;
        montinho.furar(true);
        if (!c.reduz) tremor = 1;
      }
      neveEm(C);
      // ---------------------------------------- a dupla acompanha com o corpo
      olharPara = !saltou ? v(m.x, 0, m.z) : C < C_SACODE ? voo.position.clone() : pivoDePe.clone();
      for (const p of postos) {
        const alvo = Math.atan2(olharPara.x - p.position.x, olharPara.z - p.position.z);
        let d = alvo - p.rotation.y;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        p.rotation.y += d * Math.min(1, (dt / Math.max(.01, ritmoDaChegada.vezes)) * 7);
      }
      // ---------------------------------------- a câmera (nas falas, quem manda é a fala)
      if (!fala) {
        const p = planoEm(C, m);
        plano = p.nome;
        camera(p);
      }
    };
    let somFeito = -1;
    const tocarSons = (): void => {
      SONS.forEach(([quando, som], i) => { if (i > somFeito && C >= quando) { somFeito = i; if (!c.reduz) g.som(som); } });
    };
    // a troca para a mesa no MESMO quadro em que a câmera de cena entra (na isométrica ninguém some)
    let naMesa = false;
    const quadro = (dt: number): void => {
      tocarSons(); poseEm(dt);
      if (!naMesa) { naMesa = true; c.turmaNaMesa?.(true); }
    };
    passos.push(quadro);
    C = C_INI;
    livre = 0;
    const dizer = async (quem: string, texto: string, p: Plano): Promise<void> => {
      if (!c.viva()) return;
      fala = p.nome;
      plano = p.nome;
      camera(p);
      await g.say(texto, quem);
    };
    let desacordar: (() => void) | null = null;
    try {
      await rodarAte(C_SAI);
      if (!c.viva()) return;
      // ---------------------------------------- as reações da mesa
      const josefina = c.destaques.get('josefina');
      if (josefina) {
        const antes = josefina.group.rotation.y;
        josefina.gesticular(1.6);
        deixaDoJosefina = () => { josefina.group.rotation.y = antes; };
        josefina.group.rotation.y = antes - .55;
      }
      // a câmera de lado, na altura da mesa: de frente para ela o rocambole tapa tudo; daqui o rosto aparece e o bolo fica
      // no canto (o rosto da tartaruga é para onde a cabeça sai do casco)
      josefina?.group.updateMatrixWorld(true);
      const cabeca = josefina?.group.getObjectByName('cabeca');
      const corpo = josefina ? josefina.group.getWorldPosition(v(0, 0, 0)) : v(lugarNaMesa(1) - 0.02, 0, -1.03);
      const rosto = cabeca ? cabeca.getWorldPosition(v(0, 0, 0)) : corpo.clone().add(v(0, .8, .3));
      const frente = rosto.clone().sub(corpo).setY(0);
      if (frente.lengthSq() < 1e-4) frente.set(0, 0, 1);
      frente.normalize();
      const aoLado = v(frente.z, 0, -frente.x);
      await dizer('Josefina', 'CAPY! Ai, meu Deus do céu, ele sumiu dentro da neve! Alguém ajuda ele!',
        { nome: 'josefina', de: rosto.clone().addScaledVector(aoLado, 1.6).addScaledVector(frente, .25).add(v(0, .55, 0)),
          para: rosto.clone().add(v(0, .02, 0)), k: .45 });
      deixaDoJosefina?.();
      deixaDoJosefina = null;
      if (!c.viva()) return;
      desacordar = c.acordar(['flynn', 'rocco']);
      for (const id of ['flynn', 'rocco']) c.destaques.get(id)?.gesticular(1.5);
      const entreAsMesas: Plano = { nome: 'flynn-e-rocco', de: v(1.38, 1.36, -2.6), para: v(1.25, 1.05, -3.89), k: .3 };
      await dizer('Flynn', 'Que daora!! Ele freou DE LADO!', entreAsMesas);
      if (!c.viva()) return;
      c.destaques.get('rocco')?.gesticular(1.5);
      await dizer('Rocco', 'Muito maneiro, cara! Igualzinho filme! Faz de novo, faz de novo!', { ...entreAsMesas, nome: 'rocco' });
      desacordar?.();
      desacordar = null;
      fala = '';
      if (!c.viva()) return;
      // ---------------------------------------- ele sai do montinho, sacode e faz o "tudo bem"
      await rodarAte(C_FIM);
      if (!c.viva()) return;
      const deFrente: Plano = { nome: 'capy', de: v(POUSO.x + .55, 1.35, POUSO.z + 2.95), para: v(POUSO.x, .95, POUSO.z), k: .3 };
      await dizer('Capy', 'Tô bem! Tô bem! Ninguém precisa me resgatar, o salva-vidas aqui sou eu!', deFrente);
      if (!c.viva()) return;
      await dizer('Capy', 'Viram só? É por isso que tem que usar capacete. Sempre!', { ...deFrente, de: v(POUSO.x + .35, 1.45, POUSO.z + 2.3), para: v(POUSO.x, 1.1, POUSO.z), nome: 'capacete' });
      if (!c.viva()) return;
      await dizer(ARI.name, 'Dez pela chegada. Zero pela freada.',
        { nome: 'dupla', de: v(.3, 1.55, 5.25), para: v(1.33, 1.2, 1.78), k: .27 });
      if (!c.viva()) return;
      await dizer('Capy', 'A freada eu treino no ano que vem. Agora, cadê aquela rabanada?', deFrente);
      if (!c.viva()) return;
      if (primeira) {
        g.setFlag(CHEGADA_DO_CAPY);
        g.unlock({ id: 'natal-2026-chegada-do-capy', title: 'De capacete, sempre', place: 'Ceia no Villa-Lobos', icon: '🏍️',
          note: 'O Capy chegou à ceia numa moto enfeitada de pisca-pisca, freou de lado igual filme e foi parar de cabeça num montinho de neve. Levantou de gorro e tudo: é por isso que tem que usar capacete.' });
        colidir();
      }
    } finally {
      passos.splice(passos.indexOf(quadro), 1);
      deixaDoJosefina?.();
      desacordar?.();
      rodando = false;
      fala = '';
      plano = 'fim';
      tocando = false;
      andando.group.removeFromParent();
      voo.removeFromParent();
      facho.removeFromParent();
      facho.geometry.dispose();
      enfeites.dispose();
      flocos.visible = false;
      alameda.visible = false;
      bosque.mostrar(false);
      capy.estiloNaMoto = SEM_ESTILO;
      andando.group.traverse((o) => (o as T.Mesh).geometry?.dispose());
      capy.group.traverse((o) => (o as T.Mesh).geometry?.dispose());
      if (c.viva()) {
        depois(true);
        c.esconderOCapy(false);
        if (naMesa) c.turmaNaMesa?.(false);
        const fim = postos.map((p) => [p.position.x, p.position.z, p.rotation.y] as const);
        g.releasePlayer(fim[0][0], fim[0][1], fim[0][2]);
        g.releaseCompanion(fim[1][0], fim[1][1], fim[1][2]);
        g.setCameraOmbro(null);
        g.lockPlayer(false);
      }
      postos.forEach((p) => p.removeFromParent());
    }
  }

  // o gancho de teste: o momento, o relógio, e parar o relógio num instante para a foto
  w.root.userData.chegadaDoCapy = {
    ritmo: ritmoDaChegada,
    plano: () => plano,
    relogio: () => C,
    tocando: () => tocando,
    parar: (em: number | null) => { parada = em; },
    marcos: { C1, C2, C_DESLIZA, C3, C4, C_SALTO, C_IMPACTO, C_SAI, C_SACODE, C_TUDO_BEM, C_FIM, ...MARCOS_DO_PRELUDIO },
  };

  return {
    tocar,
    get tocando() { return tocando; },
  };
}

/**
 * A MARCA DA DERRAPAGEM na neve do chão: as duas trilhas dos pneus (a da frente e a de trás, que se abrem quando a
 * moto vira de lado), um decalque azul de neve funda. `revelar(k)` mostra o trecho até `k` do caminho.
 */
function marcaDaDerrapagem(): { malha: T.Mesh; revelar(k: number): void; dispose(): void } {
  const N = 48, LARG = .13;
  const pontos: number[] = [];
  const trilhas: T.Vector3[][] = [[], []];
  for (let i = 0; i <= N; i++) {
    const m = moto(C_DESLIZA + (i / N) * (C4 - C_DESLIZA));
    for (const [j, ao] of [[0, 1.02], [1, -1.02]] as const) trilhas[j].push(v(m.x + Math.sin(m.yaw) * ao, .012, m.z + Math.cos(m.yaw) * ao));
  }
  // os segmentos das duas trilhas, intercalados (para revelar as duas juntas)
  for (let i = 0; i < N; i++) {
    for (const t of trilhas) {
      const a = t[i], b = t[i + 1];
      const d = b.clone().sub(a);
      const lado = v(-d.z, 0, d.x).normalize().multiplyScalar(LARG / 2 * (.7 + .3 * Math.sin(i * .4)));
      const a1 = a.clone().add(lado), a2 = a.clone().sub(lado), b1 = b.clone().add(lado), b2 = b.clone().sub(lado);
      for (const p of [a1, a2, b1, b1, a2, b2]) pontos.push(p.x, p.y, p.z);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pontos, 3));
  geo.computeVertexNormals();
  const malha = new T.Mesh(geo, toon(P.neveFunda, { decal: true, doubleSide: true }));
  malha.name = 'marca-da-derrapagem';
  malha.userData.semSombra = true;
  malha.receiveShadow = true;
  const porSegmento = 12;
  return {
    malha,
    revelar(k) {
      const n = Math.round(T.MathUtils.clamp(k, 0, 1) * N);
      geo.setDrawRange(0, n * porSegmento);
      malha.visible = n > 0;
    },
    dispose() { geo.dispose(); },
  };
}
