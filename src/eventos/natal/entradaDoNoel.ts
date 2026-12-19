import * as T from 'three';
import type { GameAPI } from '../../core/types';
import type { Noel } from '../../entities/bichos/Noel';
import { NuvemDeParticulas } from '../../core/shaders';
import { luzNoChao, tintaDeLuz, toon } from '../../core/materials';
import { haloDeLampada } from '../../world/furniture';
import { luzDoMomento } from '../../world/noite';
import { PALETTE as P } from '../../palette';
import { NOITE_DA_CEIA } from './clareiraDaCeia';
import type { CenaDaCeia } from './noiteDosPresentes';

/*
 * A ENTRADA DO NOEL NA NOITE DOS PRESENTES (`docs/NATAL.md` §2.1), pedido do Renan: "começa como show, mas na hora
 * de sair ele fica entalado". Depois do "Cadê ele?", em uns doze segundos de relógio:
 *
 *  1. as luzes da festa BAIXAM e a câmera vai até a árvore da esquerda (a ÁRVORE DO NOEL, `clareiraDaCeia.ts`): um
 *     clarão quente atrás dela, a poça de luz no pé, e a ESTRELA PISCA três vezes;
 *  2. o gorro dele espia de um lado da árvore, depois do outro, com o saco aparecendo;
 *  3. ele tenta sair pela frente e fica ENTALADO nos galhos, pela barriga, com o saco preso atrás: as patas chutando
 *     o ar em cima dos presentes, as asas batendo; três puxões, e a cada um a árvore inteira balança e solta agulha e
 *     neve;
 *  4. no último, ele ESCAPA: voa para fora (em câmera lenta), cai rolando na neve e para SENTADO, de gorro torto e
 *     tonto; se sacode como passarinho, levanta e faz o "Ho, ho, ho!" com o leque aberto, o confete e as luzes da
 *     festa acendendo de volta.
 *
 * Tudo é uma conta do relógio da cena (`C`, em segundos com a câmera lenta já dentro): a pose do Noel, a árvore, a
 * luz, as partículas e a câmera. O teste para o relógio num instante (`parar`) e fotografa, pelo gancho
 * `w.root.userData.entradaDoNoel`. Com o movimento reduzido, a cena vai direto para o fim.
 */

/** o pé da árvore do Noel (o centro do tronco, no chão) */
const ARVORE = { x: -6.45, z: -3.65 };
/**
 * por onde ele sai: a frente-esquerda da árvore. À direita estão os pacotes, o poste do varal de luzes (−6,2; −1,9) e
 * a mesa da Tia Liz; na frente, a barraquinha de chocolate: o canto livre é entre a árvore e a cerca da esquerda
 */
const SAIDA = new T.Vector2(-0.55, 0.835).normalize();
const YAW_SAIDA = Math.atan2(SAIDA.x, SAIDA.y);
/** o meio do corpo dele, acima do chão: o pivô de tudo (o rolamento gira em volta dele) */
const MEIO = 0.42;
/** onde ele fica entalado: a barriga na casca dos galhos de baixo, as patas penduradas por cima dos pacotes */
const PRESO = { r: 0.8, y: 0.82 };
const VOO = 0.75;
const ROLA = 0.55;
const SENTADO = {
  x: ARVORE.x + SAIDA.x * (PRESO.r + VOO + ROLA),
  z: ARVORE.z + SAIDA.y * (PRESO.r + VOO + ROLA),
};
/** de onde a câmera do show olha a árvore: da frente-esquerda, por cima da cerca */
const CAMERA_DO_SHOW = { x: -9.75, y: 2.0, z: .6 };
const PARA_O_SHOW = new T.Vector2(CAMERA_DO_SHOW.x - ARVORE.x, CAMERA_DO_SHOW.z - ARVORE.z).normalize();
const YAW_SHOW = Math.atan2(PARA_O_SHOW.x, PARA_O_SHOW.y);
/**
 * o CANTO LIVRE entre a cerca da esquerda e a barraquinha de chocolate: é para lá que ele voa, e dali a câmera o vê
 * tonto e no "Ho, ho, ho" (virado para ela, com a árvore, o poste do varal e a festa atrás dele)
 */
const CANTO = { x: -8.3, z: -.45 };
const YAW_FIM = Math.atan2(CANTO.x - SENTADO.x, CANTO.z - SENTADO.z);

// ----------------------------------------------------------------- os marcos do relógio
const C_CORTE = .85;
const C_SHOW = 1.3;
const C_PISCA = [1.6, 2.25, 2.9] as const;
const C_ESPIA_E = [1.9, 2.8] as const;
const C_ESPIA_D = [3.0, 3.8] as const;
const C_EMPURRA = 3.85;
const C_ENTALA = 4.45;
const C_PUXOES = [5.0, 6.0, 6.95] as const;
const C_SOLTA = 7.45;
const C_POUSA = 8.25;
const C_SENTA = 9.2;
const C_SACODE = 10.2;
const C_LEVANTA = 10.9;
const C_HO = 11.5;
const C_FIM = 12.3;
const C_CONFETE_FIM = 14.6;
export const MARCOS_DA_ENTRADA = {
  C_SHOW, C_PISCA: C_PISCA[0], C_ESPIA_E: C_ESPIA_E[0] + .45, C_ESPIA_D: C_ESPIA_D[0] + .4, C_EMPURRA, C_ENTALA,
  C_PUXAO: C_PUXOES[1] + .25, C_SOLTA, C_POUSA, C_SENTA, C_SACODE, C_LEVANTA, C_HO, C_FIM,
};

const suave = (t: number): number => T.MathUtils.smoothstep(t, 0, 1);
const entre = (C: number, a: number, b: number): number => T.MathUtils.clamp((C - a) / (b - a), 0, 1);
/** 1 dentro de [a, b], subindo e descendo em `borda` segundos */
const janela = (C: number, a: number, b: number, borda: number): number => suave((C - a + borda) / borda) * suave((b + borda - C) / borda);
/** a câmera lenta: o voo para fora da árvore anda a 45% */
const escala = (C: number): number => 1 - .55 * janela(C, C_SOLTA, C_POUSA + .15, .2);

/** o quanto a árvore está puxada para a frente (para a saída) num puxão que começou há `tau` s */
function puxao(tau: number, forca: number): number {
  if (tau < 0) return 0;
  if (tau < .3) return forca * suave(tau / .3);
  const u = tau - .3;
  return forca * Math.cos(u * 11) * Math.exp(-u * 3.4);
}

/** quanto ele está para fora (do tronco) entalado: puxa, a árvore segura e ele volta */
function forDoPreso(C: number): number {
  let fora = PRESO.r;
  for (const t of C_PUXOES) {
    const tau = C - t;
    if (tau < 0 || tau > .7) continue;
    fora += .15 * Math.sin(Math.PI * Math.min(1, tau / .45)) * (tau < .45 ? 1 : 0);
  }
  return fora;
}

/** a pose do pivô do Noel (o meio do corpo) */
interface PoseDoNoel { visivel: boolean; x: number; y: number; z: number; yaw: number; pitch: number; roll: number }

function poseDoNoel(C: number): PoseDoNoel {
  // as duas espiadas, por trás da árvore (de quem olha pela câmera do show): o corpo inclina para fora da beirada e volta
  const escondido = { x: ARVORE.x - PARA_O_SHOW.x * .85, z: ARVORE.z - PARA_O_SHOW.y * .85 };
  const direita = { x: PARA_O_SHOW.y, z: -PARA_O_SHOW.x };
  // (as duas pelo lado de fora: do outro lado da árvore estão a mesa e a turma, e ali ele sumia atrás delas) — a
  // primeira só o gorro e o bico; na segunda ele se debruça inteiro, de frente, e o saco balança para fora
  for (const [ini, fim, lado, longe, avanca] of [[C_ESPIA_E[0], C_ESPIA_E[1], -1, 1.0, .1], [C_ESPIA_D[0], C_ESPIA_D[1], -1, 1.3, .45]] as const) {
    if (C >= ini && C < fim) {
      const u = (C - ini) / (fim - ini);
      // sai depressa, fica um tico olhando e volta depressa
      const k = suave(u / .3) * suave((1 - u) / .3);
      const d = lado * (.3 + (longe - .3) * k);
      return {
        visivel: true, x: escondido.x + direita.x * d + PARA_O_SHOW.x * avanca * k, y: MEIO, z: escondido.z + direita.z * d + PARA_O_SHOW.y * avanca * k,
        yaw: YAW_SHOW + lado * (.55 - avanca) * k, pitch: 0, roll: -lado * .5 * k,
      };
    }
  }
  if (C < C_ENTALA) return { visivel: false, x: escondido.x, y: MEIO, z: escondido.z, yaw: 0, pitch: 0, roll: 0 };
  if (C < C_SOLTA) {
    // a barriga passa pelos galhos num tranco (sai de dentro com um pulinho) e fica presa
    const passa = suave(entre(C, C_ENTALA, C_ENTALA + .18));
    const r = T.MathUtils.lerp(.45, forDoPreso(C), passa) + .05 * Math.sin(Math.PI * entre(C, C_ENTALA, C_ENTALA + .35));
    const se = Math.sin(C * 17) * .03;
    return {
      visivel: true, x: ARVORE.x + SAIDA.x * r, y: PRESO.y + se * .3, z: ARVORE.z + SAIDA.y * r,
      yaw: YAW_SAIDA + Math.sin(C * 7) * .12, pitch: .25, roll: se * 2,
    };
  }
  if (C < C_POUSA) {
    // o voo: um arco para fora, girando para a frente (cai de costas, quase de cabeça)
    const u = entre(C, C_SOLTA, C_POUSA);
    const d = PRESO.r + VOO * u;
    return {
      visivel: true, x: ARVORE.x + SAIDA.x * d, y: T.MathUtils.lerp(PRESO.y, MEIO, u) + 4 * .55 * u * (1 - u),
      z: ARVORE.z + SAIDA.y * d, yaw: YAW_SAIDA, pitch: Math.PI * 1.25 * u, roll: 0,
    };
  }
  if (C < C_SENTA) {
    // rolando na neve até parar: freia, e no fim gira de lado até ficar de frente para a mesa
    const u = entre(C, C_POUSA, C_SENTA);
    const e = 1 - (1 - u) ** 2;
    const d = PRESO.r + VOO + ROLA * e;
    return {
      visivel: true, x: ARVORE.x + SAIDA.x * d, y: MEIO + .06 * Math.abs(Math.sin(e * Math.PI * 2)),
      z: ARVORE.z + SAIDA.y * d, yaw: T.MathUtils.lerp(YAW_SAIDA, YAW_FIM, suave(entre(u, .35, 1))),
      pitch: Math.PI * (1.25 + .75 * e), roll: 0,
    };
  }
  // sentado (o pulinho do traseiro na neve) e depois de pé
  const tau = C - C_SENTA;
  return {
    visivel: true, x: SENTADO.x, y: MEIO + .11 * Math.exp(-tau * 7) * Math.abs(Math.cos(tau * 13)), z: SENTADO.z,
    yaw: YAW_FIM, pitch: 0, roll: 0,
  };
}

/** a pose de cena dele (`Noel.cena`) */
function cenaDoNoel(C: number): Noel['cena'] {
  if (C < C_ENTALA) return null;
  if (C < C_SOLTA) return { nome: 'entalado', t: C };
  if (C < C_SENTA - .12) return { nome: 'voando', t: C };
  if (C < C_SACODE) return { nome: 'tonto', t: C - C_SENTA };
  if (C < C_LEVANTA) return { nome: 'sacudindo', t: C - C_SACODE };
  if (C < C_HO) return { nome: 'levantando', t: entre(C, C_LEVANTA, C_HO - .05) };
  return null;
}

/** a luz da festa (1 é a de sempre): baixa para o show, volta meio quando ele entala e inteira no "Ho, ho, ho" */
function luzDaFesta(C: number): number {
  return 1 - .74 * suave(C / .8) + .4 * suave(entre(C, C_ENTALA - .1, C_ENTALA + .5)) + .34 * suave(entre(C, C_HO - .2, C_FIM - .1));
}

/** o show: o clarão atrás da árvore e a poça no pé (0 a 1) */
function show(C: number): number {
  return suave(entre(C, .2, 1.2)) * (1 - suave(entre(C, C_HO - .3, C_FIM)));
}

/** a estrela: três piscadas no show, e uma no "Ho, ho, ho" */
function piscaDaEstrela(C: number): number {
  let p = 0;
  for (const t of [...C_PISCA, C_HO]) p = Math.max(p, Math.exp(-(((C - t) / .14) ** 2)));
  return p;
}

/** o balanço da árvore: para a saída (`frente`) e de lado (`lado`), em radianos */
function balancoDaArvore(C: number): { frente: number; lado: number } {
  let frente = 0, lado = 0;
  // ele empurrando por dentro, antes de passar a barriga
  frente += .018 * Math.sin(C * 31) * janela(C, C_EMPURRA, C_ENTALA, .08);
  const forcas = [.05, .07, .085];
  C_PUXOES.forEach((t, i) => {
    frente += puxao(C - t, forcas[i]);
    lado += .4 * forcas[i] * Math.sin(Math.max(0, C - t) * 8.3) * Math.exp(-Math.max(0, C - t) * 3);
  });
  // a soltura: a árvore vem com ele e volta para trás, balançando um tempão
  const u = C - C_SOLTA;
  if (u > -.25) {
    frente += u < 0 ? .13 * suave((u + .25) / .25) : .13 * Math.cos(u * 9) * Math.exp(-u * 1.5);
    if (u > 0) lado += .05 * Math.sin(u * 7.1) * Math.exp(-u * 1.4);
  }
  return { frente, lado };
}

interface Plano { nome: string; de: T.Vector3; alvo: T.Vector3; abre: number }

export interface EntradaDoNoel {
  /** roda a entrada até o "Ho, ho, ho" (com o leque aberto); devolve a vista em que a câmera ficou */
  tocar(): Promise<{ de: T.Vector3; alvo: T.Vector3; abre: number } | null>;
  /** desfaz o que a entrada mexeu (a luz, a árvore, o Noel de volta ao mundo, as partículas): pode chamar sempre */
  desfazer(): void;
}

/**
 * Monta a entrada. `de` é a vista de onde a câmera sai (a cadeira vazia). O saco já está nas costas dele, e volta
 * para o mesmo lugar no fim (é dali que ele desce no palco).
 */
export function entradaDoNoel(c: CenaDaCeia, noel: Noel, saco: T.Object3D, de: { de: T.Vector3; alvo: T.Vector3; abre?: number }): EntradaDoNoel {
  const { g, w } = c;
  const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arvore = w.root.getObjectByName('arvore-do-noel');
  const estrela = arvore?.getObjectByName('estrela-da-arvore-do-noel');
  const baseDaLuz = luzDoMomento(NOITE_DA_CEIA);
  // o gorro (da roupa de Papai Noel), o saco nas costas e onde o Noel mora: guardados quando a entrada TOCA (ele se
  // veste e pega o saco depois de a entrada ser montada)
  let gorro: T.Object3D | undefined, giroDoGorro: T.Euler | undefined, posDoGorro: T.Vector3 | undefined;
  const sacoP = new T.Vector3(), sacoR = new T.Euler();
  let paiDoNoel: T.Object3D = w.root;

  // ------------------------------------------------ o que entra só na cena
  const pecas: T.Object3D[] = [];
  const pivo = new T.Group();
  pivo.name = 'pivo-do-noel';
  pivo.rotation.order = 'YXZ';
  w.root.add(pivo);
  pecas.push(pivo);
  // o clarão atrás da árvore: é ele que faz a árvore e a espiada virarem silhueta
  const clarao = haloDeLampada(1, P.luzDasLanternas, .75);
  clarao.position.set(ARVORE.x + .2, 1.55, ARVORE.z - 1.5);
  clarao.renderOrder = 1;
  clarao.visible = false;
  w.root.add(clarao);
  pecas.push(clarao);
  // a poça do "holofote" no pé da árvore, na frente: tinge a neve e soma um brilho (`tintaDeLuz` + `luzNoChao`)
  const pocas = [tintaDeLuz(P.luzDasLanternas, .5), luzNoChao(P.luzDasLanternas, .42)].map((mat, i) => {
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), mat);
    m.geometry.rotateX(-Math.PI / 2);
    m.position.set(ARVORE.x + SAIDA.x * .9, .016 + i * .002, ARVORE.z + SAIDA.y * .9);
    m.renderOrder = 3;
    m.userData.semSombra = true;
    m.visible = false;
    w.root.add(m);
    pecas.push(m);
    return m;
  });
  // o brilho da estrela (pisca com ela)
  const brilhoDaEstrela = haloDeLampada(1, P.fivelaDourada, .9);
  brilhoDaEstrela.position.set(ARVORE.x, 2.99, ARVORE.z + .05);
  brilhoDaEstrela.visible = false;
  w.root.add(brilhoDaEstrela);
  pecas.push(brilhoDaEstrela);
  // as agulhas e a neve que caem da árvore a cada puxão, e o pó de neve onde ele cai
  const neve = new NuvemDeParticulas(160, P.neveDoGalhoDaCeia);
  const agulhas = new NuvemDeParticulas(120, P.agulhaDaArvoreDaCeia);
  const nuvens = [neve, agulhas];
  // (cada nuvem é um desenho por quadro mesmo vazia: fica escondida enquanto não tem bolinha no ar)
  for (const n of nuvens) { n.malha.userData.semSombra = true; n.malha.visible = false; w.root.add(n.malha); }
  // o confete do "Ho, ho, ho": papeizinhos nas cores do casaco, um lote só, posto pela conta do relógio
  const N_CONFETE = 70;
  const geoConfete = new T.PlaneGeometry(.06, .04);
  const confete = new T.InstancedMesh(geoConfete, toon(0xffffff, { doubleSide: true }) /* branco-base: a cor é por cópia, da paleta */, N_CONFETE);
  confete.name = 'confete-do-noel';
  confete.frustumCulled = false;
  confete.userData.semSombra = true;
  const coresDoConfete = [P.papaiNoelVeludo, P.fivelaDourada, P.cachecolPinho, P.peluciaBranca, P.luzinhaRosa];
  const cor = new T.Color();
  const sorte = (i: number, k: number): number => T.MathUtils.euclideanModulo(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453, 1);
  for (let i = 0; i < N_CONFETE; i++) confete.setColorAt(i, cor.setHex(coresDoConfete[i % coresDoConfete.length]));
  confete.visible = false;
  w.root.add(confete);
  pecas.push(confete);
  const mConfete = new T.Matrix4(), qConfete = new T.Quaternion(), eConfete = new T.Euler(), sConfete = new T.Vector3(1, 1, 1), pConfete = new T.Vector3();
  const posarConfete = (C: number): void => {
    const tau = C - C_HO;
    confete.visible = tau > 0 && tau < C_CONFETE_FIM - C_HO;
    if (!confete.visible) return;
    const boca = v(SENTADO.x, 1.0, SENTADO.z);
    for (let i = 0; i < N_CONFETE; i++) {
      // o leque do confete abre mais para a frente dele (para a câmera) e para os lados, e não alto demais: no plano do
      // "Ho, ho, ho" ele cai em volta do Noel, dentro do quadro
      const a = YAW_FIM + (sorte(i, 1) - .5) * Math.PI * 1.6, sobe = .55 + sorte(i, 2) * .5, abre = .45 + sorte(i, 3) * .9;
      // sobe num leque, freia no ar e cai flutuando, balançando de lado
      const t = Math.min(tau, 3);
      const queda = Math.max(0, t - .45);
      pConfete.set(
        boca.x + Math.sin(a) * abre * (1 - Math.exp(-t * 2.2)) + Math.sin(t * 4 + i) * .06 * queda,
        boca.y + sobe * (1 - Math.exp(-t * 4)) - .22 * queda * queda - .28 * queda,
        boca.z + Math.cos(a) * abre * (1 - Math.exp(-t * 2.2)) + Math.cos(t * 3.4 + i) * .06 * queda,
      );
      pConfete.y = Math.max(.02, pConfete.y);
      eConfete.set(t * (5 + sorte(i, 4) * 6), t * (3 + sorte(i, 5) * 4), i);
      qConfete.setFromEuler(eConfete);
      sConfete.setScalar(tau > C_CONFETE_FIM - C_HO - .4 ? (C_CONFETE_FIM - C_HO - tau) / .4 : 1);
      confete.setMatrixAt(i, mConfete.compose(pConfete, qConfete, sConfete));
    }
    confete.instanceMatrix.needsUpdate = true;
  };

  // ------------------------------------------------ a câmera, plano por plano
  const lado = v(SAIDA.y, 0, -SAIDA.x); // à direita de quem sai (o lado da mesa)
  const frente = v(SAIDA.x, 0, SAIDA.y);
  const naSaida = (r: number, y: number): T.Vector3 => v(ARVORE.x + SAIDA.x * r, y, ARVORE.z + SAIDA.y * r);
  const ondeSentado = v(SENTADO.x, 0, SENTADO.z);
  const paraOCanto = v(Math.sin(YAW_FIM), 0, Math.cos(YAW_FIM));
  const aoLado = v(-paraOCanto.z, 0, paraOCanto.x);
  const PLANOS: Record<string, Plano> = {
    // o show: a árvore inteira, da frente-esquerda e de cima da cerca (o poste do varal e a barraquinha ficam fora)
    show: { nome: 'show', alvo: v(ARVORE.x, 1.72, ARVORE.z), de: v(CAMERA_DO_SHOW.x, CAMERA_DO_SHOW.y, CAMERA_DO_SHOW.z), abre: 1.05 },
    showPerto: { nome: 'show', alvo: v(ARVORE.x - .1, 1.4, ARVORE.z + .1), de: v(-9.25, 1.8, -.2), abre: 1 },
    // entalado: de perto, da frente-esquerda, um tico de baixo (as patas chutando o ar)
    entalado: { nome: 'entalado', alvo: naSaida(.95, .88), de: naSaida(.95, .88).addScaledVector(frente, 1.55).addScaledVector(lado, -.75).add(v(0, .2, 0)), abre: .8 },
    // a árvore inteira balançando com ele preso, de fora da cerca, com a mesa da turma atrás
    balanca: { nome: 'arvore-balanca', alvo: v(ARVORE.x - .35, 1.35, ARVORE.z + .5), de: v(-10.3, 2.25, -.9), abre: 1 },
    entalado2: { nome: 'entalado', alvo: naSaida(.95, .92), de: naSaida(.95, .92).addScaledVector(frente, 1.3).addScaledVector(lado, -.4).add(v(0, .38, 0)), abre: .75 },
    // tonto, sentado na neve: de frente, na altura dele
    tonto: { nome: 'tonto', alvo: ondeSentado.clone().setY(.55), de: ondeSentado.clone().addScaledVector(paraOCanto, 1.45).addScaledVector(aoLado, .15).setY(.85), abre: .6 },
    // o "Ho, ho, ho": um tico de baixo, mais aberto (o leque e o confete cabem)
    ho: { nome: 'ho-ho-ho', alvo: ondeSentado.clone().setY(.68), de: ondeSentado.clone().addScaledVector(paraOCanto, 2.5).addScaledVector(aoLado, -.45).setY(.6), abre: .85 },
  };
  const inicio: Plano = { nome: 'apaga', alvo: de.alvo.clone(), de: de.de.clone(), abre: de.abre ?? 1 };
  /**
   * o plano do voo: ele voa NA DIREÇÃO da câmera (que está adiante, no canto entre a cerca e a barraquinha, e recua um
   * tico), girando no ar em câmera lenta; o alvo segue o meio dele, atrasado um tico
   */
  const voo = (C: number): Plano => {
    const p = poseDoNoel(Math.max(C_SOLTA, C - .1));
    const alvo = v(p.x, Math.max(.45, p.y), p.z);
    const recua = suave(entre(C, C_SOLTA, C_SENTA));
    return { nome: 'voo', alvo, de: v(CANTO.x + .05 * recua, 1.25 + .1 * recua, CANTO.z - .3 + .2 * recua), abre: .92 };
  };
  const mistura = (a: Plano, b: Plano, k: number, nome = b.nome): Plano => ({
    nome, alvo: a.alvo.clone().lerp(b.alvo, k), de: a.de.clone().lerp(b.de, k), abre: T.MathUtils.lerp(a.abre, b.abre, k),
  });
  const planoEm = (C: number): Plano => {
    const P_ = PLANOS;
    // a luz baixa ainda na cadeira vazia, e CORTA para a árvore (um pan até lá atravessava a turma de pé)
    if (C < C_CORTE) return { ...inicio, nome: 'apaga' };
    if (C < C_EMPURRA) return mistura(P_.show, P_.showPerto, suave(entre(C, C_CORTE, C_EMPURRA)), 'show');
    if (C < C_PUXOES[1] - .25) return mistura(P_.showPerto, P_.entalado, suave(entre(C, C_EMPURRA, C_ENTALA + .15)), C < C_ENTALA ? 'show' : 'entalado');
    if (C < C_PUXOES[2] - .2) return mistura(P_.entalado, P_.balanca, suave(entre(C, C_PUXOES[1] - .25, C_PUXOES[1] + .1)));
    if (C < C_SOLTA) return mistura(P_.balanca, P_.entalado2, suave(entre(C, C_PUXOES[2] - .2, C_PUXOES[2] + .15)));
    if (C < C_SENTA) return mistura(P_.entalado2, voo(C), suave(entre(C, C_SOLTA, C_SOLTA + .35)), 'voo');
    if (C < C_LEVANTA) return mistura(voo(C_SENTA), P_.tonto, suave(entre(C, C_SENTA, C_SENTA + .55)), 'tonto');
    return mistura(P_.tonto, P_.ho, suave(entre(C, C_LEVANTA, C_HO + .3)), C < C_HO ? 'levanta' : 'ho-ho-ho');
  };

  // ------------------------------------------------ a pose de tudo num instante
  const eixoDoLado = v(SAIDA.y, 0, -SAIDA.x); // girar em volta dele leva o topo para a saída
  const qa = new T.Quaternion(), qb = new T.Quaternion();
  let plano = '';
  const posar = (C: number): void => {
    // a luz da festa
    const L = luzDaFesta(C);
    g.luzDoCeu({ ambientIntensity: (baseDaLuz.ambientIntensity ?? 1) * L, sunIntensity: (baseDaLuz.sunIntensity ?? 1) * L, sunDir: baseDaLuz.sunDir });
    // o show
    const s = show(C);
    clarao.visible = s > .01;
    clarao.scale.setScalar(4.6 * s * (1 + .04 * Math.sin(C * 5)));
    pocas.forEach((m) => { m.visible = s > .01; m.scale.setScalar(1.25 * s); });
    const pisca = piscaDaEstrela(C);
    brilhoDaEstrela.visible = s > .01 || pisca > .01;
    brilhoDaEstrela.scale.setScalar(.55 * s + 1.9 * pisca);
    estrela?.scale.setScalar(1 + .55 * pisca);
    if (estrela) estrela.rotation.y = pisca * .6;
    // a árvore balança em volta do pé
    if (arvore) {
      const b = balancoDaArvore(C);
      qa.setFromAxisAngle(eixoDoLado, b.frente);
      qb.setFromAxisAngle(frente, b.lado);
      arvore.quaternion.copy(qa.multiply(qb));
    }
    // o Noel
    const p = poseDoNoel(C);
    noel.group.visible = p.visivel;
    pivo.position.set(p.x, p.y, p.z);
    pivo.rotation.set(p.pitch, p.yaw, p.roll);
    noel.group.position.set(0, -MEIO, 0);
    noel.group.rotation.set(0, 0, 0);
    noel.cena = cenaDoNoel(C);
    // o saco preso nos galhos atrás dele: esticado para trás a cada puxão, e solta no voo
    const preso = C >= C_ENTALA && C < C_SOLTA ? 1 : 0;
    const estica = preso * (.12 + .1 * (forDoPreso(C) - PRESO.r) / .15);
    saco.position.set(sacoP.x, sacoP.y + .1 * preso, sacoP.z - estica);
    saco.rotation.set(sacoR.x - .5 * preso, sacoR.y, sacoR.z);
    // o gorro: torto desde o tombo, quase tapando um olho, e ele ajeita ao levantar
    if (gorro && giroDoGorro && posDoGorro) {
      const torto = suave(entre(C, C_POUSA, C_POUSA + .3)) * (1 - suave(entre(C, C_LEVANTA + .15, C_HO - .05)));
      gorro.rotation.set(giroDoGorro.x + .35 * torto, giroDoGorro.y, giroDoGorro.z + .8 * torto);
      gorro.position.set(posDoGorro.x + .012 * torto, posDoGorro.y - .006 * torto, posDoGorro.z);
    }
    posarConfete(C);
    // a câmera
    const pl = planoEm(C);
    plano = pl.nome;
    c.camera({ de: pl.de, alvo: pl.alvo, abre: pl.abre });
  };

  // ------------------------------------------------ o relógio
  let C = 0, ate = 0, rodando = false, parada: number | null = null, ativo = false, desfeito = false;
  let pronto: (() => void) | null = null;
  const SONS: Array<[number, Parameters<GameAPI['som']>[0]]> = [
    [.08, 'clique'], ...C_PISCA.map((t) => [t, 'sino'] as [number, 'sino']), [C_ESPIA_E[0] + .15, 'gluglu'], [C_ESPIA_D[0] + .15, 'gluglu'],
    [C_EMPURRA, 'sacudida'], [C_ENTALA, 'tranco'], [C_ENTALA + .2, 'gluglu'],
    ...C_PUXOES.flatMap((t) => [[t + .05, 'sacudida'], [t + .3, 'tranco']] as Array<[number, 'sacudida' | 'tranco']>),
    [C_PUXOES[1] + .5, 'gluglu'], [C_SOLTA, 'estouro'], [C_SOLTA + .05, 'apitoDeQueda'], [C_POUSA, 'pofNaNeve'],
    [C_SENTA, 'quique'], [C_SACODE + .05, 'sacudida'], [C_HO - .2, 'luzesAcendendo'], [C_HO, 'asas'], [C_HO + .02, 'surpresa'],
  ];
  /** o que solta partícula quando o relógio passa */
  const SOLTAS: Array<[number, number]> = [[C_EMPURRA + .1, .4], ...C_PUXOES.map((t, i) => [t + .32, .7 + i * .25] as [number, number]), [C_SOLTA, 1.4], [C_POUSA, -1], [C_SENTA, -.6]];
  const soltar = (forca: number): void => {
    if (forca < 0) {
      // o pó de neve onde ele bate no chão
      const p = poseDoNoel(C);
      for (let i = 0; i < 26 * -forca; i++) {
        const a = Math.random() * Math.PI * 2, r = .4 + Math.random() * .9;
        neve.soltar(v(p.x, .08, p.z), v(Math.cos(a) * r, .8 + Math.random() * 1.1, Math.sin(a) * r), .7 + Math.random() * .5, .07 + Math.random() * .07, -3.4, .95);
      }
      return;
    }
    // a árvore sacudida: neve dos andares e agulhas soltas, caindo em volta da saia
    for (let i = 0; i < 22 * forca; i++) {
      const a = Math.random() * Math.PI * 2, y = .9 + Math.random() * 1.9, r = (1.04 - (y - .3) * .33) * (.7 + Math.random() * .3);
      const o = v(ARVORE.x + Math.cos(a) * r, y, ARVORE.z + Math.sin(a) * r);
      neve.soltar(o, v(Math.cos(a) * .5, .3 + Math.random() * .5, Math.sin(a) * .5), 1 + Math.random() * .6, .05 + Math.random() * .06, -2.6, .95);
      if (i % 2 === 0) agulhas.soltar(o, v(Math.cos(a) * .7, .2 + Math.random() * .4, Math.sin(a) * .7), 1.1 + Math.random() * .5, .035 + Math.random() * .025, -2.2, 1);
    }
  };
  const tique = (dtReal: number): void => {
    if (!ativo) {
      for (const n of nuvens) n.malha.visible = false;
      return;
    }
    const dt = dtReal * ritmoDaEntrada.vezes;
    const antes = C;
    if (rodando) {
      let novo = Math.min(ate, C + dt * escala(C));
      if (parada !== null && novo >= parada && C <= parada) novo = parada;
      C = novo;
    }
    const andou = C > antes;
    // (com o movimento reduzido o relógio pula para o fim: sem a fila de sons de uma vez)
    if (C - antes < .5) {
      for (const [t, som] of SONS) if (antes < t && C >= t) g.som(som);
      for (const [t, f] of SOLTAS) if (antes < t && C >= t) soltar(f);
    }
    // o leque abre inteiro e as asas batem no "Ho, ho, ho" (o carinho dele)
    if (antes < C_HO && C >= C_HO) noel.receberCarinho();
    // as partículas andam com o relógio da cena (paradas na foto)
    const dtc = andou ? dt * escala(C) : 0;
    neve.tique(dtc);
    agulhas.tique(dtc);
    for (const n of nuvens) n.malha.visible = n.vivas > 0;
    if (!desfeito) posar(C);
    if (C >= ate && pronto) { const p = pronto; pronto = null; p(); }
    if (!c.viva() && pronto) { const p = pronto; pronto = null; p(); }
  };
  w.onUpdate(tique);
  const rodarAte = (fim: number): Promise<void> => new Promise<void>((r) => {
    ate = fim;
    if (reduz) C = fim;
    rodando = true;
    pronto = r;
  });

  // o gancho de teste: o plano, o relógio, e parar o relógio num instante para a foto
  w.root.userData.entradaDoNoel = {
    ritmo: ritmoDaEntrada,
    plano: () => plano,
    relogio: () => C,
    tocando: () => ativo && !desfeito && C < C_FIM,
    parar: (em: number | null) => { parada = em; },
    marcos: MARCOS_DA_ENTRADA,
    noel: () => ({ x: pivo.position.x, y: pivo.position.y, z: pivo.position.z, cena: noel.cena?.nome ?? null, visivel: noel.group.visible }),
  };

  const desfazer = (): void => {
    if (desfeito) return;
    desfeito = true;
    if (!ativo) { for (const o of pecas) o.removeFromParent(); for (const n of [neve, agulhas]) { n.malha.removeFromParent(); n.dispose(); } return; }
    // o Noel de volta ao mundo, em pé, onde estava; o saco e o gorro como vieram
    ativo = false;
    pivo.remove(noel.group);
    paiDoNoel.add(noel.group);
    const p = paiDoNoel.worldToLocal(v(SENTADO.x, 0, SENTADO.z));
    noel.group.position.copy(p);
    noel.group.rotation.set(0, YAW_FIM, 0);
    noel.group.visible = true;
    noel.cena = null;
    saco.position.copy(sacoP);
    saco.rotation.copy(sacoR);
    if (gorro && giroDoGorro && posDoGorro) { gorro.rotation.copy(giroDoGorro); gorro.position.copy(posDoGorro); }
    arvore?.quaternion.identity();
    estrela?.scale.setScalar(1);
    if (estrela) estrela.rotation.y = 0;
    g.luzDoCeu(null);
    for (const o of pecas) o.removeFromParent();
    pocas.forEach((m) => m.geometry.dispose());
    geoConfete.dispose();
    confete.dispose();
    for (const n of [neve, agulhas]) { n.malha.removeFromParent(); n.dispose(); }
  };

  return {
    async tocar() {
      ativo = true;
      gorro = noel.cabecaDoNoel.getObjectByName('gorro-de-noel');
      giroDoGorro = gorro?.rotation.clone();
      posDoGorro = gorro?.position.clone();
      sacoP.copy(saco.position);
      sacoR.copy(saco.rotation);
      paiDoNoel = noel.group.parent ?? w.root;
      paiDoNoel.remove(noel.group);
      pivo.add(noel.group);
      posar(0);
      await rodarAte(C_FIM);
      if (!c.viva()) return null;
      // o relógio continua andando (o confete caindo) enquanto a fala do "Ho, ho, ho" está na tela
      void rodarAte(C_CONFETE_FIM);
      const fim = planoEm(C_FIM);
      return { de: fim.de, alvo: fim.alvo, abre: fim.abre };
    },
    desfazer,
  };
}

/** o ritmo da entrada (o teste acelera) */
export const ritmoDaEntrada = { vezes: 1 };
