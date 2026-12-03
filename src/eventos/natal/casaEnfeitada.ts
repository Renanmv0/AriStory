import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { fundir, fundirComoFundo } from '../../world/fundir';
import type { SceneAmbient } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { guirlandaDaPorta } from '../../world/natal/enfeitesDaSala';
import {
  almofadaDeNatal, bicoDePapagaioNoVaso, biscoitosELeite, casinhaDeBiscoito, festaoDeCasa, flocoDePapel, meiaDeNatal,
  piscaPelaCasa, type TrechoDePisca,
} from '../../world/natal/casaDeNatal';

/*
 * A CASA INTEIRA COM CARA DE NATAL (pedido do Renan, 2026-12-03): depois da montagem, além da árvore, da guirlanda
 * da rua, do centro de mesa e do pisca da janela, a casa ganha — sem animação de pôr, tudo de uma vez no escuro do fim
 * da montagem — os pisca-piscas pelo alto das paredes, pela beirada da fachada e em cima das muretas, o festão com
 * luzinhas no armário da cozinha, as três meias na prateleira (a do Ari, a do Renan e a do Pelusa), os bicos-de-
 * papagaio, a casinha de biscoito na bancada, os biscoitos e o leite na mesinha, os flocos de papel nas janelas, a
 * almofada de tricô no sofá, as guirlandas nas portas de dentro — e a LUZ DA CASA um pouco mais baixa e mais morna,
 * para as luzinhas aparecerem.
 */

/** a luz da casa enfeitada: um pouco mais baixa e mais morna que a de sempre (1,4 / 1,0 → 1,14 / 0,8) */
export const LUZ_DA_CASA_DE_NATAL: Partial<SceneAmbient> = {
  ambientIntensity: 1.14,
  ambientColor: 0xf7e4cc,
  sunIntensity: 0.8,
};

export interface CasaParaEnfeitar {
  /** a porta da Rubi (no fundo) e a do quarto do Ari (na parede da esquerda): as guirlandas de dentro */
  portasDeDentro: Array<{ porta: THREE.Object3D; largura: number; alto: number }>;
  /** o sofá da sala (a almofada de tricô mora nele) */
  sofa: THREE.Object3D;
}

export interface CasaEnfeitada {
  /** põe tudo à vista (e os colisores dos vasos) e abaixa a luz */
  mostrar(): void;
  /** a mesma luz da árvore: colorida ou dourada */
  acender(colorida: boolean): void;
}

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const CIMA_ = V(0, 1, 0);

/** os pregos de `a` a `b`, um a cada `passo` metros (no mínimo um vão) */
function pregos(a: THREE.Vector3, b: THREE.Vector3, passo: number): THREE.Vector3[] {
  const n = Math.max(1, Math.round(a.distanceTo(b) / passo));
  return Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3().lerpVectors(a, b, i / n));
}

export function montarCasaEnfeitada(w: WorldBuilder, casa: CasaParaEnfeitar, montada: boolean): CasaEnfeitada {
  const g = w.game;
  const tudo = new THREE.Group();
  tudo.name = 'casa-enfeitada';
  w.add(tudo);
  const presos: THREE.Object3D[] = [];
  // o que é só enfeite parado (ninguém acha pelo nome, nada mexe): um grupo, juntado por material no fim
  const parado = new THREE.Group();
  parado.name = 'enfeites-parados';
  tudo.add(parado);

  // ------------------------------------------------- os pisca-piscas
  // as paredes altas por dentro (a da esquerda e a do fundo) param nos vãos das portas, que vão até o teto
  const ALTO = 2.62, X_ESQ = -5.85, Z_FUNDO = -4.35;
  const FORA_X = V(1, 0, 0), FORA_Z = V(0, 0, 1);
  const trechos: TrechoDePisca[] = [
    { pregos: pregos(V(X_ESQ, ALTO, -4.32), V(X_ESQ, ALTO, -1.74), 0.62), fora: FORA_X, caida: 0.13 },
    { pregos: pregos(V(X_ESQ, ALTO, -0.66), V(X_ESQ, ALTO, 4.4), 0.62), fora: FORA_X, caida: 0.13 },
    { pregos: pregos(V(-5.82, ALTO, Z_FUNDO), V(0.97, ALTO, Z_FUNDO), 0.62), fora: FORA_Z, caida: 0.13 },
    { pregos: pregos(V(2.03, ALTO, Z_FUNDO), V(3.77, ALTO, Z_FUNDO), 0.58), fora: FORA_Z, caida: 0.13 },
    { pregos: pregos(V(4.83, ALTO, Z_FUNDO), V(5.85, ALTO, Z_FUNDO), 0.5), fora: FORA_Z, caida: 0.13 },
  ];
  // a beirada da fachada por fora (o que a câmera vê da rua): baixa nas asas, sobe no degrau em volta da porta
  const Z_FACHADA = 4.65, ASA = 1.64, MEIO = 2.34;
  trechos.push({
    pregos: [
      ...pregos(V(-4.66, ASA, Z_FACHADA), V(-1.42, ASA, Z_FACHADA), 0.54),
      V(-1.42, MEIO, Z_FACHADA),
      ...pregos(V(-1.42, MEIO, Z_FACHADA), V(1.42, MEIO, Z_FACHADA), 0.48).slice(1),
      V(1.42, ASA, Z_FACHADA),
      ...pregos(V(1.42, ASA, Z_FACHADA), V(4.66, ASA, Z_FACHADA), 0.54).slice(1),
    ],
    fora: FORA_Z, caida: 0.1,
  });
  // deitado em cima das muretas: a da direita e a ponta da frente que vira a quina, e a pontinha da esquerda
  trechos.push(
    { pregos: [V(6, 0.45, -4.3), V(6, 0.45, 4.5), V(4.76, 0.45, 4.5)], fora: CIMA_, caida: 0, cada: 0.11 },
    { pregos: [V(-5.8, 0.45, 4.5), V(-4.76, 0.45, 4.5)], fora: CIMA_, caida: 0, cada: 0.11 },
  );
  // o festão do armário da cozinha (a beirada de cima da frente), em barriguinhas, com o pisca enrolado
  const FESTAO = { x0: -4.66, x1: -2.14, y: 2.3, z: -3.98, vaos: 4, cai: 0.1 };
  const caminho: THREE.Vector3[] = [];
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = THREE.MathUtils.lerp(FESTAO.x0, FESTAO.x1, u);
    const barriga = Math.abs(Math.sin(u * Math.PI * FESTAO.vaos));
    caminho.push(V(x, FESTAO.y - FESTAO.cai * barriga, FESTAO.z + 0.02 * barriga));
  }
  const festao = festaoDeCasa(caminho, FORA_Z, 0.63);
  parado.add(festao);
  trechos.push({
    pregos: caminho.map((p, i) => p.clone().add(V(0, 0.012 * Math.sin(i * 1.9), 0.03))),
    fora: FORA_Z, pronto: true, cada: 0.085, folga: 0.03,
  });
  const pisca = piscaPelaCasa(trechos);
  tudo.add(pisca.group);
  w.aoDesmontar(() => pisca.dispose());
  w.onUpdate((dt) => { if (tudo.visible) pisca.update(dt); });

  // ------------------------------------------------- as meias na prateleira da sala
  const PRAT = { x: -1.6, y: 1.778, z: -4.115 };
  const meias: Array<[number, number, number, string, number]> = [
    [-1.98, P.meiaDeNatalVermelha, P.meiaDeNatalVerde, 'A', 1],
    [-1.6, P.meiaDeNatalVerde, P.meiaDeNatalVermelha, 'R', 1],
    [-1.25, P.meiaDeNatalVermelha, P.punhoDaMeia, 'pata', 0.72],
  ];
  meias.forEach(([x, cor, det, marca, tam], i) => {
    const m = meiaDeNatal(cor, det, marca, tam);
    m.position.set(x, PRAT.y, PRAT.z);
    m.rotation.z = (i - 1) * 0.04;
    parado.add(m);
  });

  // ------------------------------------------------- os bicos-de-papagaio (no chão, nos cantos que estavam vazios)
  const vasos: Array<[number, number, number]> = [[-5.5, 2.0, 0], [5.42, -3.72, 1], [2.55, -3.95, 2]];
  for (const [x, z, s] of vasos) {
    const v = bicoDePapagaioNoVaso(s + 3);
    v.position.set(x, 0, z);
    v.rotation.y = s * 1.7;
    parado.add(v);
  }

  // ------------------------------------------------- a casinha de biscoito e os biscoitos com leite
  const casinha = casinhaDeBiscoito();
  casinha.position.set(-3.02, 0.94, -3.98);
  casinha.rotation.y = 0.18;
  parado.add(casinha);
  const biscoitos = biscoitosELeite();
  biscoitos.position.set(-2.46, 0.5, 0.32);
  biscoitos.rotation.y = Math.PI / 2;
  parado.add(biscoitos);

  // ------------------------------------------------- os flocos de papel nas janelas
  // a da sala (na parede da esquerda, de frente para +X) e a da rua sem pisca (de frente para a sala, −Z)
  const flocos: Array<[number, number, number, number, number]> = [
    [-5.82, 2.05, 2.0, Math.PI / 2, 0.18], [-5.82, 1.6, 2.85, Math.PI / 2, 0.14], [-5.82, 1.3, 2.15, Math.PI / 2, 0.11],
    [-3.15, 1.38, 4.49, Math.PI, 0.16], [-2.4, 1.0, 4.49, Math.PI, 0.13], [-2.55, 1.48, 4.49, Math.PI, 0.1],
  ];
  flocos.forEach(([x, y, z, giro, tam], i) => {
    const f = flocoDePapel(tam, i + 1);
    f.position.set(x, y, z);
    f.rotation.set(0, giro, i * 0.4);
    parado.add(f);
  });

  fundirComoFundo(parado);

  // ------------------------------------------------- a almofada de tricô no meio do sofá
  const almofada = almofadaDeNatal();
  almofada.position.set(0, 0.64, -0.05);
  almofada.rotation.set(-0.3, 0, 0.06);
  casa.sofa.add(almofada);
  presos.push(almofada);

  // ------------------------------------------------- as guirlandas das portas de dentro
  for (const { porta, largura, alto } of casa.portasDeDentro) {
    const guirlanda = guirlandaDaPorta();
    guirlanda.name = 'guirlanda-de-dentro';
    guirlanda.scale.setScalar(0.82);
    guirlanda.position.set(largura / 2, alto - 0.24, 0.07);
    (porta.getObjectByName('dobradica') ?? porta).add(fundir(guirlanda));
    presos.push(guirlanda);
  }

  // ------------------------------------------------- mostrar e acender
  let vista = false;
  const mostrar = (): void => {
    if (vista) return;
    vista = true;
    tudo.visible = true;
    for (const p of presos) p.visible = true;
    for (const [x, z] of vasos) w.blockCircle(x, z, 0.28);
    g.ceuDaCena(LUZ_DA_CASA_DE_NATAL);
  };
  tudo.visible = false;
  for (const p of presos) p.visible = false;
  if (montada) mostrar();
  return {
    mostrar,
    acender(colorida: boolean): void {
      pisca.acender(1, colorida);
    },
  };
}

