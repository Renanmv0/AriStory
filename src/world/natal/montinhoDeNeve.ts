import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';

/*
 * O MONTINHO DE NEVE em que o Capy mergulha de cabeça na chegada de moto da ceia de Natal
 * (`eventos/natal/chegadaDoCapy.ts`). Fofo e torto (o ruído é pela POSIÇÃO, para os triângulos vizinhos não
 * rasgarem), com duas caras: inteiro, e com o BURACO que ele deixou ao sair — a cratera afunda os vértices perto do
 * ponto de entrada e pinta o fundo de azul de sombra (cor por vértice). Em volta, os torrões que voaram no impacto
 * (um lote, que só aparece depois dele).
 *
 * Contrato de peça: base em `y = 0`, centrado; o buraco fica do lado `+X` do topo (por onde ele entrou).
 */

export interface MontinhoDeNeve {
  readonly group: THREE.Group;
  /** 0: inteiro; 1: com o buraco e os torrões em volta */
  furar(furado: boolean): void;
  /** o ponto de entrada, no espaço do montinho (onde a cabeça dele afunda) */
  readonly boca: THREE.Vector3;
}

/** ruído pela posição arredondada: o mesmo canto recebe o mesmo empurrão em todos os triângulos */
function ruido(x: number, y: number, z: number): number {
  const s = Math.sin(Math.round(x * 40) * 12.9898 + Math.round(y * 40) * 78.233 + Math.round(z * 40) * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

function monte(rx: number, alto: number, rz: number, boca: THREE.Vector3 | null): THREE.BufferGeometry {
  // uma grade polar (anéis × gomos), com índice: as normais saem lisas e o toon desenha a neve fofa, sem facetas
  const ANEIS = 22, GOMOS = 56;
  const pos: number[] = [], cores: number[] = [], indice: number[] = [];
  const topo = new THREE.Color(P.neveFofa), pe = new THREE.Color(P.neveSombra), fundo = new THREE.Color(P.neveFunda);
  const c = new THREE.Color();
  for (let i = 0; i <= ANEIS; i++) {
    const r = i / ANEIS;
    for (let j = 0; j < GOMOS; j++) {
      const a = (j / GOMOS) * Math.PI * 2;
      // o contorno ondulado (calombos grandes) e a altura de cúpula fofa: alta no meio, a saia descendo macia até o chão
      const borda = 1 + .09 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5 - .7);
      const x = Math.cos(a) * r * rx * borda, z = Math.sin(a) * r * rz * borda;
      let y = alto * Math.pow(Math.max(0, 1 - r * r), .62) * (1 + .07 * Math.sin(a * 4 + r * 5) * r);
      c.copy(topo).lerp(pe, Math.min(1, Math.max(0, .55 - y / alto) * 1.3));
      if (boca) {
        // a cratera: um poço redondo onde ele entrou, e a beira levantada em volta (a neve empurrada)
        const d = Math.hypot(x - boca.x, z - boca.z) / .42;
        if (d < 1.5) {
          const poco = d < 1 ? Math.cos((d * Math.PI) / 2) ** 1.4 : 0;
          const beira = Math.exp(-(((d - 1.05) / .22) ** 2)) * .09;
          y = Math.max(.05, y - poco * alto * .55 + beira);
          c.lerp(fundo, poco * .9);
        }
      }
      pos.push(x, y, z);
      cores.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < ANEIS; i++) for (let j = 0; j < GOMOS; j++) {
    const a = i * GOMOS + j, b = i * GOMOS + ((j + 1) % GOMOS), c2 = a + GOMOS, d2 = b + GOMOS;
    indice.push(a, b, c2, b, d2, c2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  geo.setIndex(indice);
  geo.computeVertexNormals();
  return geo;
}

export function montinhoDeNeve(rx = 1.05, alto = .85, rz = .95): MontinhoDeNeve {
  const g = new THREE.Group();
  g.userData.peca = 'montinho-de-neve';
  const boca = new THREE.Vector3(rx * .2, alto * .93, rz * .02);
  const mat = toon(0xffffff, { corPorVertice: true });
  const inteiro = new THREE.Mesh(monte(rx, alto, rz, null), mat);
  inteiro.name = 'montinho-inteiro';
  const furado = new THREE.Mesh(monte(rx, alto, rz, boca), mat);
  furado.name = 'montinho-furado';
  furado.visible = false;
  g.add(inteiro, furado);
  // os torrões que voaram: em volta do montinho, mais para o lado do buraco
  const geoTorrao = new THREE.IcosahedronGeometry(1, 1);
  const n = 16;
  const torroes = new THREE.InstancedMesh(geoTorrao, toon(P.neveFofa), n);
  torroes.name = 'torroes-de-neve';
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + ruido(i, 1, 2) * .5;
    const r = 1.05 + ruido(i, 3, 4) * .7 + Math.max(0, Math.cos(a)) * .5;
    const s = .05 + ruido(i, 5, 6) * .07;
    e.set(ruido(i, 7, 8) * 3, ruido(i, 9, 1) * 3, 0);
    M.compose(new THREE.Vector3(Math.cos(a) * r * rx, s * .55, Math.sin(a) * r * rz), q.setFromEuler(e), new THREE.Vector3(s * 1.2, s * .8, s));
    torroes.setMatrixAt(i, M);
  }
  torroes.instanceMatrix.needsUpdate = true;
  torroes.computeBoundingSphere();
  torroes.visible = false;
  g.add(torroes);
  return {
    group: g,
    boca,
    furar(sim) { inteiro.visible = !sim; furado.visible = sim; torroes.visible = sim; },
  };
}
