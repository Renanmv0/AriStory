import * as THREE from 'three';
import type { WorldBuilder } from '../WorldBuilder';
import { PALETTE as P } from '../../palette';
import { fundirComoFundo } from '../fundir';
import { arvoreDaSala } from './arvoreDaSala';
import { bicoDePapagaioNoVaso, festaoDeCasa, piscaPelaCasa, type TrechoDePisca } from './casaDeNatal';
import { guirlandaDaPorta } from './enfeitesDaSala';
import { gorroDeNoel, embrulho, anelFofo } from './papaiNoel';
import { pinheirinho, presentinhoMini } from './decoracoesDeNatal';
import type { PecasDaBoutique } from '../../eventos/halloween/naBoutique';

/*
 * A BOUTIQUE ENFEITADA PARA O NATAL (`docs/NATAL.md` §5.13): desde a primeira neve, a loja da Estella por dentro.
 *
 * - no TÉRREO: o pinheiro no canto do fundo (no lugar da figueira de trás do caixa — que vai descansar no depósito),
 *   o festão com pisca no alto das duas paredes altas e em cima das muretas da frente, a guirlanda na parede do
 *   fundo entre as estantes, os dois bustos do pódio de gorro e os presentes em volta dele, e os bicos-de-papagaio
 *   na porta;
 * - no MEZANINO: o festão com pisca no corrimão do guarda-corpo e um pinheirinho de presentes no lugar da figueira
 *   do canto do espelho.
 *
 * TUDO ALTO FICA NO FUNDO (`-X`/`-Z`): a câmera vem de `+X/+Z`, e o que fica na frente de uma coisa tapa ela. O que
 * é parado (o festão, os presentes, os vasos) vira fundo juntado (`fundirComoFundo`); o pisca e a árvore piscam.
 */

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** um festão em barriguinhas de `a` a `b` (o caminho e os pregos do pisca enrolado nele) */
function barriguinhas(a: THREE.Vector3, b: THREE.Vector3, vaos: number, cai: number, fora: THREE.Vector3): THREE.Vector3[] {
  const caminho: THREE.Vector3[] = [];
  const N = Math.max(24, vaos * 16);
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const barriga = Math.abs(Math.sin(u * Math.PI * vaos));
    caminho.push(new THREE.Vector3().lerpVectors(a, b, u).add(V(0, -cai * barriga, 0)).addScaledVector(fora, 0.02 * barriga));
  }
  return caminho;
}

/** esconde a peça do kit `peca` mais perto de `(x, z)` (a figueira que dá lugar à árvore) */
function esconderPeca(raiz: THREE.Object3D, peca: string, x: number, z: number): void {
  raiz.updateMatrixWorld(true);
  let melhor: THREE.Object3D | null = null, dist = 0.6;
  const p = new THREE.Vector3();
  raiz.traverse((o) => {
    if (o.userData.peca !== peca) return;
    o.getWorldPosition(p);
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < dist) { dist = d; melhor = o; }
  });
  if (melhor) (melhor as THREE.Object3D).visible = false;
}

export function enfeitarABoutique(w: WorldBuilder, pecas: PecasDaBoutique): void {
  const { terreo, superior, planta } = pecas;
  const { x0, z0, W, D, H, ALTURA } = planta;
  const DENTRO_X = x0 + 0.17, DENTRO_Z = z0 + 0.17;
  const FORA_X = V(1, 0, 0), FORA_Z = V(0, 0, 1), CIMA = V(0, 1, 0);

  const enfeite = new THREE.Group();
  enfeite.name = 'natal-na-boutique';
  terreo.add(enfeite);
  const parado = new THREE.Group();
  parado.name = 'enfeites-parados-da-boutique';
  enfeite.add(parado);

  // ------------------------------------------------- a árvore, no canto de trás do caixa
  const ARVORE = { x: 5.8, z: -3.55 };
  esconderPeca(terreo, 'figueira', 6.0, -3.6);
  const arvore = arvoreDaSala({ montada: true });
  arvore.group.position.set(ARVORE.x, 0, ARVORE.z);
  arvore.group.rotation.y = -Math.PI / 4;
  enfeite.add(arvore.group);
  arvore.acender(1, true);
  // montada de vez: as bolas, as pelúcias e os presentes viram poucas malhas (a luz e a estrela continuam vivas)
  arvore.fundirParado();
  w.blockCircle(ARVORE.x, ARVORE.z, 0.5);
  w.aoDesmontar(() => arvore.dispose());

  // ------------------------------------------------- o festão e o pisca no alto das paredes e nas muretas
  const ALTO = H - 0.42;
  const trechos: TrechoDePisca[] = [];
  const festao = (a: THREE.Vector3, b: THREE.Vector3, fora: THREE.Vector3, vaos: number, pai: THREE.Object3D): void => {
    const caminho = barriguinhas(a, b, vaos, 0.12, fora);
    pai.add(festaoDeCasa(caminho, fora, 0.62));
    trechos.push({ pregos: caminho.map((p, i) => p.clone().add(V(0, 0.012 * Math.sin(i * 1.9), 0)).addScaledVector(fora, 0.03)), fora, pronto: true, cada: 0.09, folga: 0.03 });
  };
  // a parede do fundo: só do pé da escada para a direita (atrás da escada o festão sumiria)
  festao(V(2.05, ALTO, DENTRO_Z), V(W / 2 - 0.2, ALTO, DENTRO_Z), FORA_Z, 4, parado);
  // a parede da esquerda, por cima dos provadores e do cantinho
  festao(V(DENTRO_X, ALTO, -2.8), V(DENTRO_X, ALTO, D / 2 - 0.25), FORA_X, 8, parado);
  // deitado em cima das muretas da frente e da direita (a porta fica livre)
  const MURETA = 0.45;
  trechos.push(
    { pregos: [V(W / 2 - 0.02, MURETA, -1.0), V(W / 2 - 0.02, MURETA, D / 2 - 0.02), V(4.95, MURETA, D / 2 - 0.02)], fora: CIMA, caida: 0, cada: 0.11 },
    { pregos: [V(3.25, MURETA, D / 2 - 0.02), V(x0 + 0.2, MURETA, D / 2 - 0.02)], fora: CIMA, caida: 0, cada: 0.11 },
  );

  // ------------------------------------------------- a guirlanda no fundo, entre as estantes acesas
  const guirlanda = guirlandaDaPorta();
  guirlanda.position.set(4.52, 2.3, DENTRO_Z + 0.02);
  guirlanda.scale.setScalar(0.85);
  parado.add(guirlanda);

  // ------------------------------------------------- o pódio: os bustos de gorro e os presentes em volta
  const podio = planta.podio;
  terreo.updateMatrixWorld(true);
  const p = new THREE.Vector3();
  terreo.traverse((o) => {
    if (o.userData.peca !== 'manequim-de-loja') return;
    const caixa = new THREE.Box3().setFromObject(o);
    o.getWorldPosition(p);
    const gorro = gorroDeNoel(0.075);
    gorro.position.set(p.x, caixa.max.y - 0.02, p.z);
    gorro.rotation.set(-0.2, 0.6, -0.15);
    parado.add(gorro);
    // o cachecol de pelúcia no pescoço do busto (a gola de baixo do gorro, no meio do busto)
    const gola = anelFofo(0.1, 0.1, 0.022);
    gola.position.set(p.x, caixa.max.y - 0.32, p.z);
    parado.add(gola);
  });
  // na frente do pódio, do lado da mureta (baixos: não tapam nada)
  const PRESENTES: Array<[number, number, number, number, number, number]> = [
    // dx, dz (do pódio), lado, giro, papel, fita
    [0.05, 1.12, 0.3, 0.4, P.presenteAzul, P.festaoDourado],
    [0.4, 1.05, 0.22, -0.3, P.fitaDeVeludo, P.festaoDourado],
    [-0.25, 1.3, 0.2, 0.9, P.presenteVerde, P.fitaDeVeludo],
  ];
  for (const [dx, dz, lado, giro, papel, fita] of PRESENTES) {
    const caixa = embrulho(lado, papel, fita);
    caixa.position.set(podio.x + dx, 0, podio.z + dz);
    caixa.rotation.y = giro;
    parado.add(caixa);
  }
  w.blockCircle(podio.x - 0.05, podio.z + 1.2, 0.3);

  // ------------------------------------------------- os bicos-de-papagaio dos dois lados da porta
  for (const [x, semente] of [[planta.porta.x - 1.05, 3], [planta.porta.x + 1.0, 8]] as const) {
    const vaso = bicoDePapagaioNoVaso(semente);
    vaso.position.set(x, 0, D / 2 - 0.42);
    parado.add(vaso);
    w.blockCircle(x, D / 2 - 0.42, 0.2);
  }

  // ------------------------------------------------- o MEZANINO
  const emCima = new THREE.Group();
  emCima.name = 'natal-no-mezanino';
  superior.add(emCima);
  const paradoEmCima = new THREE.Group();
  emCima.add(paradoEmCima);
  // o festão no corrimão do guarda-corpo (as bordas de +X e de +Z) e o pisca enrolado nele
  const CORRIMAO = ALTURA + 0.9;
  const trechosDeCima: TrechoDePisca[] = [];
  const festaoDeCima = (a: THREE.Vector3, b: THREE.Vector3, fora: THREE.Vector3, vaos: number): void => {
    const caminho = barriguinhas(a, b, vaos, 0.1, fora);
    paradoEmCima.add(festaoDeCasa(caminho, fora, 0.66));
    trechosDeCima.push({ pregos: caminho.map((q) => q.clone().addScaledVector(fora, 0.03)), fora, pronto: true, cada: 0.09, folga: 0.03 });
  };
  festaoDeCima(V(W / 2 - 0.1, CORRIMAO, z0 + 0.4), V(W / 2 - 0.1, CORRIMAO, D / 2 - 0.2), FORA_X, 9);
  festaoDeCima(V(x0 + 0.4, CORRIMAO, D / 2 - 0.1), V(W / 2 - 0.25, CORRIMAO, D / 2 - 0.1), FORA_Z, 11);
  // o pinheirinho de presentes no canto do espelho (no lugar da figueira de lá)
  esconderPeca(superior, 'figueira', 5.85, z0 + 0.5);
  const pinheiro = pinheirinho(1.6, false);
  pinheiro.position.set(5.75, ALTURA, z0 + 0.62);
  paradoEmCima.add(pinheiro);
  for (const [dx, dz, lado, cor] of [[-0.45, 0.25, 0.22, P.presenteAzul], [0.1, 0.5, 0.18, P.fitaDeVeludo], [-0.15, 0.55, 0.15, P.presenteVerde]] as const) {
    const presente = presentinhoMini(lado, cor);
    presente.position.set(5.75 + dx, ALTURA, z0 + 0.62 + dz);
    paradoEmCima.add(presente);
  }

  // ------------------------------------------------- juntar o parado e ligar os piscas
  fundirComoFundo(parado);
  fundirComoFundo(paradoEmCima);
  const pisca = piscaPelaCasa(trechos);
  enfeite.add(pisca.group);
  pisca.acender(1, true);
  const piscaDeCima = piscaPelaCasa(trechosDeCima);
  emCima.add(piscaDeCima.group);
  piscaDeCima.acender(1, true);
  w.aoDesmontar(() => { pisca.dispose(); piscaDeCima.dispose(); });
  w.onUpdate((dt) => {
    if (enfeite.parent && terreo.visible) { pisca.update(dt); arvore.update(dt); }
    if (superior.visible) piscaDeCima.update(dt);
  });
}

/**
 * A FACHADA DA BOUTIQUE NO NATAL (no parque, desde a primeira neve): a guirlanda na bandeira da porta, o festão em
 * barriguinhas por cima dela, o pisca correndo pela faixa entre os andares e pela cornija, e os dois pinheirinhos de
 * neve com presentes dos lados da porta. `fachadaX` é o plano da vitrine (no mundo), `meioZ` o eixo da porta. A
 * Estella, a cestinha e a mesinha de xadrez ficam na calçada, longe de tudo isto.
 */
export function enfeitarAFachadaDaBoutique(w: WorldBuilder, fachadaX: number, meioZ: number): void {
  const tudo = new THREE.Group();
  tudo.name = 'natal-na-fachada-da-boutique';
  w.add(tudo);
  const parado = new THREE.Group();
  tudo.add(parado);
  const FORA = V(1, 0, 0);
  const X = fachadaX + 0.06;
  // a guirlanda na bandeira, de frente para a rua
  const guirlanda = guirlandaDaPorta();
  guirlanda.position.set(X + 0.04, 3.05, meioZ);
  guirlanda.rotation.y = Math.PI / 2;
  parado.add(guirlanda);
  // o festão por cima da porta, e o pisca enrolado nele
  const trechos: TrechoDePisca[] = [];
  const caminho = barriguinhas(V(X + 0.05, 3.5, meioZ - 1.45), V(X + 0.05, 3.5, meioZ + 1.45), 3, 0.16, FORA);
  parado.add(festaoDeCasa(caminho, FORA, 0.6));
  trechos.push({ pregos: caminho.map((p) => p.clone().addScaledVector(FORA, 0.03)), fora: FORA, pronto: true, cada: 0.09, folga: 0.03 });
  // o pisca pela faixa dos andares e pela cornija, de ponta a ponta da fachada
  const linha = (y: number, passo: number): THREE.Vector3[] => {
    const n = Math.round(11 / passo);
    return Array.from({ length: n + 1 }, (_, i) => V(X + 0.12, y, meioZ - 5.5 + (i / n) * 11));
  };
  trechos.push({ pregos: linha(3.86, 0.6), fora: FORA, caida: 0.14 });
  trechos.push({ pregos: linha(6.42, 0.6), fora: FORA, caida: 0.12 });
  // os pinheirinhos de neve com os presentes, nas duas pontas da fachada (rentes à parede, longe da porta, da
  // Estella e da mesinha de xadrez)
  for (const lado of [-1, 1] as const) {
    const z = meioZ + lado * 5.05;
    const x = fachadaX - 0.2;
    const pinheiro = pinheirinho(1.45, true);
    pinheiro.position.set(x, 0, z);
    parado.add(pinheiro);
    w.blockCircle(x, z, 0.4);
    for (const [dx, dz, l, cor] of [[0.42, -0.3, 0.2, lado < 0 ? P.fitaDeVeludo : P.presenteAzul], [0.3, -0.62, 0.15, P.presenteVerde]] as const) {
      const presente = presentinhoMini(l, cor);
      presente.position.set(x + dx, 0, z + dz * lado);
      presente.rotation.y = lado * 0.5;
      parado.add(presente);
    }
  }
  fundirComoFundo(parado);
  const pisca = piscaPelaCasa(trechos);
  tudo.add(pisca.group);
  pisca.acender(1, true);
  w.aoDesmontar(() => pisca.dispose());
  w.onUpdate((dt) => pisca.update(dt));
}
