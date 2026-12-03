import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { haloDeLampada } from '../furniture';
import { veludo } from '../roupasDaBoutique';
import { geoLaco, geoPinha, LoteMontavel, suaveSaida } from './arvoreDaSala';

/*
 * OS ENFEITES DA CASA NA MONTAGEM DE NATAL (`eventos/natal/montagemDaCasa.ts`): o que a dupla tira da caixa e põe
 * em cada canto da sala, além da árvore (`arvoreDaSala.ts`).
 *
 *  - a CAIXA DE ENFEITES de papelão, com as quatro abas que abrem, a fita adesiva e o que espia lá de dentro;
 *  - o PISCA EMBOLADO, o novelo de fio que o Renan tenta desembolar (vai na mão dele e encolhe);
 *  - a GUIRLANDA da porta da rua: o aro de agulhas em lote, as bolinhas, as pinhas e o laço de veludo;
 *  - o CENTRO DE MESA: a coroa de galhos com pinhas e frutinhas e as três velas, que acendem uma a uma;
 *  - o PISCA DA JANELA: o fio em arcos no alto e descendo nos lados, com as lâmpadas acendendo;
 *  - o BANQUINHO em que o Ari sobe para pôr a estrela.
 *
 * Contrato de peça: base em `y = 0`, frente para `+Z`, nada de colisor. As peças que se montam aos poucos têm
 * `etapa(k)` (0 nada, 1 inteira), com o mesmo pulinho da árvore.
 */

const pop = (obj: THREE.Object3D, f: number): void => {
  const e = f <= 0 ? 0.0001 : suaveSaida(Math.min(1, f));
  obj.scale.setScalar(e);
  obj.visible = f > 0;
};

function malha(geo: THREE.BufferGeometry, mat: THREE.Material, pai: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  pai.add(m);
  return m;
}

// ------------------------------------------------- a caixa de enfeites

export interface CaixaDeEnfeites {
  group: THREE.Group;
  /** as abas: 0 fechadas (com a fita), 1 abertas para fora */
  abrir(k: number): void;
  /** o que espia lá de dentro vai saindo (0 cheia, 1 vazia) */
  esvaziar(k: number): void;
}

/** a caixa de papelão dos enfeites: 0,62 × 0,4 × 0,44, as abas presas nas bordas de cima, o que espia lá de dentro */
export function caixaDeEnfeites(): CaixaDeEnfeites {
  const g = new THREE.Group();
  g.name = 'caixa-de-enfeites';
  g.userData.peca = 'caixa-de-enfeites';
  const L = 0.62, A = 0.4, F = 0.44, E = 0.012;
  const papelao = toon(P.caixaDePapelao);
  const escuro = toon(P.caixaDePapelaoEscura, { doubleSide: true });
  // as quatro paredes e o fundo, com a borda ondulada do corte (o papelão tem espessura)
  const paredes: Array<[number, number, number, number, number]> = [
    [0, A / 2, F / 2 - E / 2, L, 0], [0, A / 2, -F / 2 + E / 2, L, 0], [L / 2 - E / 2, A / 2, 0, F - E * 2, Math.PI / 2], [-L / 2 + E / 2, A / 2, 0, F - E * 2, Math.PI / 2],
  ];
  for (const [x, y, z, comp, giro] of paredes) {
    const parede = malha(new THREE.BoxGeometry(comp, A, E), papelao, g, x, y, z);
    parede.rotation.y = giro;
  }
  malha(new THREE.BoxGeometry(L - E * 2, E, F - E * 2), escuro, g, 0, E / 2 + 0.004, 0);
  // o "FRÁGIL" de carimbo e a setinha: duas tiras de tinta vermelha numa lateral
  const tinta = toon(P.velaVermelha);
  malha(new THREE.BoxGeometry(0.2, 0.035, 0.004), tinta, g, -0.08, 0.26, F / 2 + 0.002);
  malha(new THREE.BoxGeometry(0.12, 0.022, 0.004), tinta, g, -0.08, 0.21, F / 2 + 0.002);
  // as abas: um pivô na borda de cima de cada parede (o grupo com nome gira, a `fundir` junta por dentro)
  const abas: Array<{ pivo: THREE.Group; fechada: number; aberta: number; eixo: 'x' | 'z' }> = [];
  const aba = (nome: string, x: number, z: number, comp: number, larg: number, eixo: 'x' | 'z', sinal: number, sobe: number): void => {
    const pivo = new THREE.Group();
    pivo.name = nome;
    pivo.position.set(x, A + sobe, z);
    const folha = malha(new THREE.BoxGeometry(eixo === 'x' ? comp : larg, E * 0.9, eixo === 'x' ? larg : comp), escuro, pivo);
    // a aba sai do pivô para dentro da caixa (fechada, deitada por cima da boca), 3 mm para dentro da face da parede
    if (eixo === 'x') folha.position.z = -sinal * (larg / 2 + 0.003);
    else folha.position.x = -sinal * (larg / 2 + 0.003);
    g.add(pivo);
    abas.push({ pivo, fechada: 0, aberta: sinal * (Math.PI * 0.5 + 0.55), eixo });
  };
  // como numa caixa de verdade, as dos lados dobram primeiro (por baixo) e a da frente e a de trás por cima
  aba('aba-frente', 0, F / 2, L - 0.01, F / 2 - 0.004, 'x', 1, 0.008);
  aba('aba-tras', 0, -F / 2, L - 0.01, F / 2 - 0.004, 'x', -1, 0.008);
  aba('aba-direita', L / 2, 0, F - 0.03, L / 2 - 0.06, 'z', 1, -0.002);
  aba('aba-esquerda', -L / 2, 0, F - 0.03, L / 2 - 0.06, 'z', -1, -0.002);
  // a fita adesiva atravessando a boca (some quando abre)
  const fita = malha(new THREE.BoxGeometry(0.07, 0.004, F + 0.02), toon(P.cachecolCreme, { opacity: 0.85 }), g, 0, A + 0.016, 0);
  fita.name = 'fita-da-caixa';
  // o que espia lá de dentro: bolas, um rolo de festão, uma pinha e o laço
  const dentro = new THREE.Group();
  dentro.name = 'dentro-da-caixa';
  const bola = new THREE.SphereGeometry(1, 12, 9);
  const coresDentro = [P.bolaVermelha, P.bolaDourada, P.bolaTurquesa, P.bolaLilas, P.bolaMenta, P.bolaRosa, P.bolaCoral];
  for (let i = 0; i < 7; i++) {
    const m = malha(bola, toon(coresDentro[i]), dentro, -0.21 + (i % 4) * 0.14 + (i > 3 ? 0.07 : 0), A - 0.06 + (i > 3 ? 0.035 : 0), -0.09 + (i > 3 ? 0.1 : 0) + (i % 2) * 0.03);
    m.scale.setScalar(0.055);
  }
  const rolo = malha(new THREE.TorusGeometry(0.075, 0.03, 8, 18), toon(P.festaoDourado, { glow: 0.1 }), dentro, 0.17, A - 0.02, 0.1);
  rolo.rotation.set(1.1, 0.3, 0);
  const pinha = malha(geoPinha(), toon(P.pinha), dentro, -0.18, A - 0.03, 0.12);
  pinha.scale.setScalar(0.045);
  pinha.rotation.z = 1.2;
  const laco = malha(geoLaco(), toon(P.fitaDeVeludo, { mapa: veludo() }), dentro, 0.02, A + 0.0, 0.14);
  laco.scale.setScalar(0.07);
  laco.rotation.x = -0.9;
  g.add(dentro);
  const abrir = (k: number): void => {
    for (const a of abas) {
      const ang = a.fechada + (a.aberta - a.fechada) * THREE.MathUtils.smootherstep(k, 0, 1);
      if (a.eixo === 'x') a.pivo.rotation.x = ang;
      else a.pivo.rotation.z = -ang;
    }
    fita.visible = k <= 0;
    dentro.visible = k > 0.25;
  };
  abrir(0);
  return {
    group: g,
    abrir,
    esvaziar(k: number): void {
      dentro.children.forEach((c, i) => { c.visible = k < 1 - i / dentro.children.length; });
    },
  };
}

// ------------------------------------------------- o pisca embolado

/** o novelo de pisca-pisca que o Renan desembola (origem no meio dele: vai na mão) */
export function piscaEmbolado(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'pisca-embolado';
  // um fio que dá voltas numa bola, cada volta num plano (o nó de verdade)
  const pontos: THREE.Vector3[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = (i / 160) * Math.PI * 2 * 7;
    const r = 0.085 + 0.018 * Math.sin(t * 1.7);
    pontos.push(new THREE.Vector3(r * Math.cos(t) * Math.cos(t * 0.37), r * Math.sin(t * 0.37 + 0.6) * 1.05, r * Math.sin(t) * Math.cos(t * 0.21)));
  }
  // e a ponta solta caindo (é por ela que se puxa)
  const ult = pontos[pontos.length - 1];
  for (let i = 1; i <= 10; i++) pontos.push(new THREE.Vector3(ult.x + i * 0.012, ult.y - i * 0.022, ult.z + Math.sin(i) * 0.01));
  malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 340, 0.005, 4, false), toon(P.fioDoPiscaDaSala), g);
  const cores = [P.luzDoPiscaVermelha, P.luzDoPiscaVerde, P.luzDoPiscaAmarela, P.luzDoPiscaAzul];
  const lamp = new THREE.SphereGeometry(1, 7, 5);
  lamp.scale(0.013, 0.02, 0.013);
  const lote = new THREE.InstancedMesh(lamp, flat(0xffffff), 26);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  for (let i = 0; i < 26; i++) {
    const p = pontos[Math.floor((i + 0.5) * 6.1)];
    q.setFromEuler(e.set(i * 1.3, i * 0.7, i * 2.1));
    lote.setMatrixAt(i, M.compose(p, q, s));
    lote.setColorAt(i, c.setHex(cores[i % 4]));
  }
  lote.userData.semSombra = true;
  g.add(lote);
  return g;
}

// ------------------------------------------------- a guirlanda da porta

/** a guirlanda (diâmetro ~0,46; pendurada pela fita: a origem é o prego, o aro cai abaixo, de frente para `+Z`) */
export function guirlandaDaPorta(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'guirlanda-da-porta';
  g.userData.peca = 'guirlanda-da-porta';
  const R = 0.18, Y = -0.27;
  // o aro de base escondido (dá corpo por trás das agulhas)
  const aro = malha(new THREE.TorusGeometry(R, 0.05, 8, 28), toon(P.arvoreDaSalaEscura), g, 0, Y, 0);
  aro.scale.z = 0.6;
  // as agulhas: tufos em três fileiras em volta do aro, num lote só
  const tufo = new THREE.ConeGeometry(0.03, 0.12, 5);
  tufo.rotateX(Math.PI / 2);
  const N = 84;
  const tufos = new THREE.InstancedMesh(tufo, toon(0xffffff), N);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const fila = i % 3;
    const a = (i / N) * Math.PI * 2 + fila * 0.4;
    const rr = R + (fila - 1) * 0.04;
    const p = new THREE.Vector3(Math.cos(a) * rr, Y + Math.sin(a) * rr, 0.015 + (fila === 1 ? 0.02 : 0));
    // cada tufo deitado na direção da volta, apontando um tico para fora e para a frente
    q.setFromEuler(e.set(-0.35 + fila * 0.25, 0, a + Math.PI / 2 + (fila - 1) * 0.5, 'ZYX'));
    const t = 0.85 + ((i * 7) % 5) * 0.07;
    tufos.setMatrixAt(i, M.compose(p, q, s.set(t, t, t)));
    tufos.setColorAt(i, c.setHex([P.arvoreDaSalaClara, P.arvoreDaSalaPonta, P.arvoreDaSalaEscura][(i * 5) % 3]));
  }
  g.add(tufos);
  // as bolinhas e as frutinhas, em lote, e três pinhas
  const bolinhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), toon(0xffffff), 16);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.2;
    const fruta = i % 2 === 1;
    const rr = R + (fruta ? 0.035 : -0.01);
    const r = fruta ? 0.014 : 0.026;
    bolinhas.setMatrixAt(i, M.compose(new THREE.Vector3(Math.cos(a) * rr, Y + Math.sin(a) * rr, 0.06), q.identity(), s.setScalar(r)));
    bolinhas.setColorAt(i, c.setHex(fruta ? P.bolaVermelha : [P.bolaDourada, P.fitaDeVeludo, P.bolaPrateada][i % 3]));
  }
  g.add(bolinhas);
  const pinha = geoPinha();
  for (const a of [-0.6, -1.3, -2.0]) {
    const m = malha(pinha, toon(P.pinha), g, Math.cos(a) * R, Y + Math.sin(a) * R, 0.055);
    m.scale.setScalar(0.03);
    m.rotation.set(1.2, 0, a + Math.PI / 2);
  }
  // o laço de veludo embaixo, e a fita subindo até o prego
  const laco = malha(geoLaco(), toon(P.fitaDeVeludo, { mapa: veludo() }), g, 0, Y - R + 0.01, 0.07);
  laco.scale.setScalar(0.12);
  const fita = malha(new THREE.BoxGeometry(0.035, -Y - R + 0.03, 0.005), toon(P.fitaDeVeludo, { mapa: veludo() }), g, 0, (Y + R) / 2 + 0.01, -0.01);
  fita.name = '';
  malha(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 6).rotateX(Math.PI / 2), toon(P.festaoDourado), g, 0, 0, 0.0);
  return g;
}

// ------------------------------------------------- o centro de mesa com as velas

export interface CentroDeMesa {
  group: THREE.Group;
  /** a coroa e as velas entram (0 a 1) */
  etapa(k: number): void;
  /** quantas velas estão acesas (0 a 3, fracionário acende a próxima) */
  acender(velas: number): void;
  update(dt: number): void;
  dispose(): void;
}

/** a coroa de galhos (0,7 × 0,36) com as pinhas e as frutinhas, e as três velas de alturas diferentes */
export function centroDeMesa(): CentroDeMesa {
  const g = new THREE.Group();
  g.name = 'centro-de-mesa';
  g.userData.peca = 'centro-de-mesa';
  const coroa = new THREE.Group();
  g.add(coroa);
  // a bandeja dourada oval
  const bandeja = malha(new THREE.CylinderGeometry(1, 1, 0.014, 32), toon(P.festaoDourado), coroa, 0, 0.007, 0);
  bandeja.scale.set(0.3, 1, 0.14);
  // os galhos: tufos deitados em volta, num lote
  const tufo = new THREE.ConeGeometry(0.026, 0.13, 5);
  tufo.rotateX(Math.PI / 2);
  const N = 46;
  const tufos = new THREE.InstancedMesh(tufo, toon(0xffffff), N);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const p = new THREE.Vector3(Math.cos(a) * 0.29 * (0.9 + (i % 3) * 0.06), 0.03 + (i % 2) * 0.014, Math.sin(a) * 0.12 * (0.9 + (i % 3) * 0.1));
    q.setFromEuler(e.set(-0.25, Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI / 2 + ((i * 3) % 5 - 2) * 0.2, 0, 'YXZ'));
    tufos.setMatrixAt(i, M.compose(p, q, s.setScalar(0.9 + (i % 4) * 0.08)));
    tufos.setColorAt(i, c.setHex([P.arvoreDaSalaClara, P.arvoreDaSalaPonta, P.arvoreDaSalaEscura][i % 3]));
  }
  coroa.add(tufos);
  const pinha = geoPinha();
  for (const [x, z, r] of [[-0.25, 0.04, 0.4], [0.22, -0.05, -0.5], [0.06, 0.11, 1.4]] as const) {
    const m = malha(pinha, toon(P.pinha), coroa, x, 0.045, z);
    m.scale.setScalar(0.03);
    m.rotation.set(Math.PI / 2, 0, r);
  }
  const frutas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), toon(P.bolaVermelha), 12);
  for (let i = 0; i < 12; i++) {
    const a = i * 0.53 + 0.3;
    frutas.setMatrixAt(i, M.compose(new THREE.Vector3(Math.cos(a) * 0.24, 0.06, Math.sin(a) * 0.1), q.identity(), s.setScalar(0.013)));
  }
  coroa.add(frutas);
  // as velas: o corpo, a cera escorrida no topo, o pavio e a chama (que acende)
  const velas: THREE.Group[] = [];
  const chamas: THREE.Mesh[] = [];
  const halos: THREE.Sprite[] = [];
  const matChama = new THREE.MeshBasicMaterial({ color: P.chamaDaVela });
  const geoChama = new THREE.SphereGeometry(1, 10, 8);
  geoChama.translate(0, 1, 0);
  geoChama.scale(0.012, 0.03, 0.012);
  const ALTURAS = [0.16, 0.22, 0.13];
  [-0.11, 0, 0.11].forEach((x, i) => {
    const v = new THREE.Group();
    v.position.set(x, 0.014, i === 1 ? 0 : 0.015);
    const h = ALTURAS[i];
    const corpo = malha(new THREE.CylinderGeometry(0.03, 0.032, h, 16), toon(P.velaVermelha), v, 0, h / 2, 0);
    corpo.name = '';
    // a cera derretida: um anel gordinho na boca e duas gotas escorrendo
    malha(new THREE.TorusGeometry(0.026, 0.008, 6, 16).rotateX(Math.PI / 2), toon(P.velaVermelha), v, 0, h - 0.003, 0);
    for (const a of [0.6, 2.4]) {
      const gota = malha(new THREE.CapsuleGeometry(0.006, 0.03 + i * 0.01, 3, 6), toon(P.velaVermelha), v, Math.cos(a) * 0.031, h - 0.025, Math.sin(a) * 0.031);
      gota.name = '';
    }
    malha(new THREE.CylinderGeometry(0.0025, 0.0025, 0.016, 5), toon(P.troncoDaArvoreGrande), v, 0, h + 0.008, 0);
    const chama = new THREE.Mesh(geoChama, matChama);
    chama.position.y = h + 0.012;
    chama.visible = false;
    chama.userData.semSombra = true;
    v.add(chama);
    chamas.push(chama);
    const halo = haloDeLampada(0.22, P.luzDaVela, 0.55);
    halo.position.y = h + 0.05;
    halo.visible = false;
    v.add(halo);
    halos.push(halo);
    // a base de bronze
    malha(new THREE.CylinderGeometry(0.042, 0.046, 0.012, 16), toon(P.festaoDourado), v, 0, 0.006, 0);
    velas.push(v);
    g.add(v);
  });
  let relogio = 0;
  let acesas = 0;
  return {
    group: g,
    etapa(k: number): void {
      pop(coroa, k * 2.2);
      velas.forEach((v, i) => pop(v, (k * 2.2 - 1 - i * 0.35) * 1.6));
    },
    acender(n: number): void {
      acesas = n;
      chamas.forEach((ch, i) => { ch.visible = n > i; halos[i].visible = n > i; });
    },
    update(dt: number): void {
      if (acesas <= 0) return;
      relogio += dt;
      chamas.forEach((ch, i) => {
        if (!ch.visible) return;
        // o tremor da chama: estica, encolhe e dança um tico para os lados
        const k = Math.min(1, (acesas - i) * 2);
        ch.scale.set(k * (1 + Math.sin(relogio * 13 + i) * 0.08), k * (1 + Math.sin(relogio * 9.3 + i * 2) * 0.16), k);
        ch.rotation.z = Math.sin(relogio * 6 + i * 1.7) * 0.08;
      });
    },
    dispose(): void {
      matChama.dispose();
    },
  };
}

// ------------------------------------------------- o pisca da janela

export interface PiscaDaJanela {
  group: THREE.Group;
  /** o fio vai sendo pendurado (0 a 1), do canto de baixo da esquerda, subindo, pelo alto e descendo do outro lado */
  etapa(k: number): void;
  /** 0 apagado, 1 aceso (as lâmpadas acordam em fila) */
  acender(t: number): void;
  update(dt: number): void;
  dispose(): void;
}

/**
 * O pisca da janela: o fio preso no caixilho, descendo pelos dois lados e fazendo três arcos caídos no alto, com
 * uma lâmpada a cada ~6 cm. Origem no meio do peitoril (`y0`), de frente para `+Z` (para dentro da sala).
 */
export function piscaDaJanela(largura: number, alto: number): PiscaDaJanela {
  const g = new THREE.Group();
  g.name = 'pisca-da-janela';
  const hx = largura / 2 + 0.03;
  const pontos: THREE.Vector3[] = [];
  // sobe pela esquerda
  for (let i = 0; i <= 12; i++) pontos.push(new THREE.Vector3(-hx + Math.sin(i * 1.3) * 0.008, 0.06 + (i / 12) * (alto - 0.08), 0));
  // três arcos pelo alto
  const arcos = 3;
  for (let a = 0; a < arcos; a++) {
    for (let i = 1; i <= 14; i++) {
      const t = i / 14;
      const x = -hx + ((a + t) / arcos) * 2 * hx;
      pontos.push(new THREE.Vector3(x, alto - 0.02 - Math.sin(t * Math.PI) * 0.12, 0.02 * Math.sin(t * Math.PI)));
    }
  }
  // desce pela direita
  for (let i = 1; i <= 12; i++) pontos.push(new THREE.Vector3(hx + Math.sin(i * 1.1) * 0.008, alto - 0.02 - (i / 12) * (alto - 0.08), 0));
  const curva = new THREE.CatmullRomCurve3(pontos);
  const geoFio = new THREE.TubeGeometry(curva, 360, 0.005, 4, false);
  const fio = malha(geoFio, toon(P.fioDoPiscaDaSala), g);
  const totalDoFio = geoFio.index!.count;
  const N = Math.round(curva.getLength() / 0.065);
  const geoLamp = new THREE.SphereGeometry(1, 8, 6);
  geoLamp.scale(0.0135, 0.021, 0.0135);
  geoLamp.translate(0, -0.024, 0);
  const matLampadas = new THREE.MeshBasicMaterial();
  const lampadas = new LoteMontavel(geoLamp, matLampadas, 'luzes-da-janela', N);
  const soquete = new THREE.CylinderGeometry(0.011, 0.013, 0.024, 7);
  soquete.translate(0, -0.006, 0);
  const soquetes = new LoteMontavel(soquete, toon(P.fioDoPiscaDaSala), 'soquetes-da-janela', N);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < N; i++) {
    const p = curva.getPointAt((i + 0.5) / N);
    q.setFromEuler(e.set(0.45 + ((i * 7) % 3) * 0.12, 0, ((i * 5) % 3 - 1) * 0.2));
    lampadas.por(p.clone().add(new THREE.Vector3(0, 0, 0.01)), q, s, P.luzDoPiscaApagada);
    soquetes.por(p.clone().add(new THREE.Vector3(0, 0, 0.01)), q, s);
  }
  lampadas.fechar();
  soquetes.fechar();
  lampadas.malha.userData.semSombra = true;
  g.add(soquetes.malha, lampadas.malha);
  const cores = [P.luzDoPiscaVermelha, P.luzDoPiscaVerde, P.luzDoPiscaAmarela, P.luzDoPiscaAzul].map((c) => new THREE.Color(c));
  const repouso = new THREE.Color(P.luzDoPiscaApagada);
  const tinta = new THREE.Color();
  let ligado = 0;
  let relogio = 0;
  const pintar = (): void => {
    for (let i = 0; i < N; i++) {
      const atraso = (i / Math.max(1, N - 1)) * 0.7;
      const k = THREE.MathUtils.smoothstep(ligado, atraso, atraso + 0.25);
      // aceso, o pisca PISCA: uma cor de cada vez respira mais forte (a corrida de luz de pisca de verdade)
      const corrida = ligado >= 1 ? 0.7 + 0.3 * Math.max(0, Math.sin(relogio * 2.4 - (i % 4) * (Math.PI / 2))) : 1;
      lampadas.malha.setColorAt(i, tinta.copy(repouso).lerp(cores[i % 4], k).multiplyScalar(k > 0 ? corrida : 1));
    }
    lampadas.malha.instanceColor!.needsUpdate = true;
  };
  pintar();
  return {
    group: g,
    etapa(k: number): void {
      const n = Math.floor((totalDoFio / 6) * Math.min(1, k * 1.05)) * 6;
      geoFio.setDrawRange(0, k >= 1 ? Infinity : n);
      fio.visible = n > 0;
      lampadas.revelar(k);
      soquetes.revelar(k);
    },
    acender(t: number): void {
      ligado = t;
      pintar();
    },
    update(dt: number): void {
      relogio += dt;
      if (ligado >= 1) pintar();
    },
    dispose(): void {
      matLampadas.dispose();
      lampadas.malha.dispose();
      soquetes.malha.dispose();
    },
  };
}

// ------------------------------------------------- o banquinho

/** o banquinho de madeira em que o Ari sobe para pôr a estrela (assento torneado a 0,4) */
export function banquinhoDeSubir(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'banquinho-da-estrela';
  g.userData.peca = 'banquinho-da-estrela';
  const madeira = toon(P.wood);
  const escura = toon(P.woodDark);
  const assento = new THREE.LatheGeometry([[0, 0.37], [0.17, 0.37], [0.185, 0.38], [0.19, 0.395], [0.18, 0.41], [0.0, 0.412]].map(([r, y]) => new THREE.Vector2(r, y)), 24);
  malha(assento, madeira, g);
  const pernas: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const perna = new THREE.CylinderGeometry(0.018, 0.024, 0.38, 8);
    perna.translate(0, 0.19, 0);
    perna.rotateZ(-0.12);
    perna.rotateY(-a);
    perna.translate(Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11);
    pernas.push(perna);
  }
  malha(mergeGeometries(pernas)!, escura, g);
  const anel = malha(new THREE.TorusGeometry(0.12, 0.01, 6, 20).rotateX(Math.PI / 2), escura, g, 0, 0.14, 0);
  anel.name = '';
  return g;
}
