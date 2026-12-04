import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { brilhoEmLote, flat, toon } from '../../core/materials';
import { sorteio } from '../texturasDeChao';
import { geoLaco } from './arvoreDaSala';

/*
 * A CERCA DA CEIA DE NATAL (pedido do Renan, 2026-12-04: "o ambiente está um lugar muito vazio em volta, sem nada,
 * meio triste"; ele escolheu a "cerca com pisca-pisca"). `docs/NATAL.md` §1.5.
 *
 *  - a CERCA de fazenda: mourões de tronco com uma capinha de neve, duas ripas por vão (cada uma um tico torta) e a
 *    neve fofa deitada em cima de cada ripa;
 *  - o PISCA-PISCA: o fio caindo de mourão a mourão por cima da ripa de cima, com as lâmpadas grandes (para se verem
 *    da isométrica) e o halo de cada uma, nas quatro cores respirando devagar;
 *  - o ARCO DE ENTRADA (`arcoDeEntrada`), no caminho das lanternas: dois mourões grossos, a viga em curva, o festão de
 *    pinheiro com o pisca, os laços de veludo e a placa pendurada — alto o bastante para a moto do Capy passar por
 *    baixo dele na chegada.
 *
 * Bonito e leve: tudo que se repete é LOTE — os mourões, as capinhas, as ripas, a neve das ripas, as lâmpadas e os
 * halos são seis `InstancedMesh` para a cerca inteira; o fio é uma malha só. O que pisca é a cor de cada cópia.
 *
 * Contrato: `cercaDeNatal(trechos)` recebe os trechos já no lugar (em metros, no quadro da cena, de chão em y = 0) e
 * o miolo do cercado (as ripas vão na face de FORA de cada mourão); o arco segue o de peça — base em y = 0,
 * centrado, de frente para +Z.
 */

/** um lado da cerca, de (x1, z1) a (x2, z2) */
export type TrechoDeCerca = [x1: number, z1: number, x2: number, z2: number];

export interface PecaQuePisca {
  group: THREE.Group;
  /** corre o pisca */
  update(dt: number): void;
  dispose(): void;
}

const ALTO_DO_MOURAO = 0.9;
const RIPAS = [0.36, 0.68];
const CORES = [P.luzDoPiscaVermelha, P.luzDoPiscaVerde, P.luzDoPiscaAmarela, P.luzDoPiscaAzul];

/** as lâmpadas e os halos de um pisca: dois lotes, a cor de cada cópia respirando */
export class Pisca {
  readonly lampadas: THREE.InstancedMesh;
  readonly halos: THREE.InstancedMesh;
  private readonly cores = CORES.map((c) => new THREE.Color(c));
  private readonly cor = new THREE.Color();
  private relogio = 0;
  private espera = 0;

  constructor(pontos: THREE.Vector3[], nome: string, tamanho = 0.05, halo = 0.36) {
    const geo = new THREE.SphereGeometry(1, 9, 7);
    geo.scale(tamanho * 0.75, tamanho, tamanho * 0.75);
    // `flat` branco: brilha no escuro (o toon apaga de noite) e a cor de cada lâmpada é a da cópia
    this.lampadas = new THREE.InstancedMesh(geo, flat(0xffffff), pontos.length);
    this.lampadas.name = nome;
    this.halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.9), pontos.length);
    this.halos.name = nome + '-halos';
    this.halos.renderOrder = 3;
    const m = new THREE.Matrix4();
    pontos.forEach((p, i) => {
      this.lampadas.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z));
      this.halos.setMatrixAt(i, m.makeScale(halo, halo, halo).setPosition(p.x, p.y, p.z));
    });
    for (const l of [this.lampadas, this.halos]) {
      l.instanceMatrix.needsUpdate = true;
      l.computeBoundingSphere();
      l.castShadow = false;
      l.userData.semSombra = true;
    }
    this.pintar();
  }

  /** a corrida: cada cor respira na sua vez, devagar (pisca de verdade, e não estrobo) */
  private pintar(): void {
    const n = this.lampadas.count;
    for (let i = 0; i < n; i++) {
      const c = this.cores[i % 4];
      const respira = 0.55 + 0.45 * Math.max(0, Math.sin(this.relogio * 1.6 - (i % 4) * (Math.PI / 2)));
      this.lampadas.setColorAt(i, this.cor.copy(c).multiplyScalar(0.7 + 0.3 * respira));
      this.halos.setColorAt(i, this.cor.copy(c).multiplyScalar(0.25 + 0.55 * respira));
    }
    this.lampadas.instanceColor!.needsUpdate = true;
    this.halos.instanceColor!.needsUpdate = true;
  }

  update(dt: number): void {
    this.relogio += dt;
    // a cada décimo de segundo basta: o respiro é lento
    this.espera -= dt;
    if (this.espera > 0) return;
    this.espera = 0.1;
    this.pintar();
  }

  dispose(): void {
    // (os materiais são do kit, cacheados: só as geometrias saem)
    this.lampadas.geometry.dispose();
    this.halos.geometry.dispose();
  }
}

/** um lote de peças iguais, posto por matrizes */
function lote(geo: THREE.BufferGeometry, cor: number, matrizes: THREE.Matrix4[], nome: string): THREE.InstancedMesh {
  const l = new THREE.InstancedMesh(geo, toon(cor), matrizes.length);
  l.name = nome;
  matrizes.forEach((m, i) => l.setMatrixAt(i, m));
  l.instanceMatrix.needsUpdate = true;
  l.computeBoundingSphere();
  return l;
}

/**
 * A cerca em volta da festa. `miolo` é o centro do cercado: a ripa vai do lado de FORA de cada mourão (quem chega
 * pela frente vê as ripas por cima dos troncos, como numa cerca de fazenda de verdade).
 */
export function cercaDeNatal(trechos: TrechoDeCerca[], miolo: [x: number, z: number] = [0, 0]): PecaQuePisca {
  const g = new THREE.Group();
  g.name = 'cerca-de-natal';
  g.userData.peca = 'cerca-de-natal';
  const rnd = sorteio(2412);
  const mourao: THREE.Matrix4[] = [];
  const capinha: THREE.Matrix4[] = [];
  const ripa: THREE.Matrix4[] = [];
  const neve: THREE.Matrix4[] = [];
  const fios: THREE.BufferGeometry[] = [];
  const lampadas: THREE.Vector3[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const pos = new THREE.Vector3();
  const esc = new THREE.Vector3();
  const desce = new THREE.Vector3();
  const quinas = new Map<string, THREE.Vector3>();

  for (const [x1, z1, x2, z2] of trechos) {
    const dx = x2 - x1, dz = z2 - z1;
    const comprido = Math.hypot(dx, dz);
    const vaos = Math.max(1, Math.round(comprido / 1.6));
    const rumo = Math.atan2(-dz, dx); // o giro em y que leva +X para o rumo do trecho
    // a normal do trecho, virada para longe do miolo
    let nx = -dz / comprido, nz = dx / comprido;
    if (nx * ((x1 + x2) / 2 - miolo[0]) + nz * ((z1 + z2) / 2 - miolo[1]) < 0) { nx = -nx; nz = -nz; }
    const fora = 0.075;
    const topos: THREE.Vector3[] = [];
    for (let i = 0; i <= vaos; i++) {
      const k = i / vaos;
      const alto = ALTO_DO_MOURAO * (0.94 + rnd() * 0.1);
      const x = x1 + dx * k, z = z1 + dz * k;
      // na quina, o mourão é o mesmo para os dois trechos (dois no mesmo lugar brigariam face com face)
      const chave = `${x.toFixed(2)}|${z.toFixed(2)}`;
      const jaTem = quinas.get(chave);
      if (jaTem) {
        topos.push(jaTem);
        continue;
      }
      // o mourão um tico torto, para não parecer régua
      e.set((rnd() - 0.5) * 0.06, rnd() * Math.PI, (rnd() - 0.5) * 0.06);
      q.setFromEuler(e);
      mourao.push(new THREE.Matrix4().compose(pos.set(x, alto / 2, z), q, esc.set(1, alto, 1)));
      capinha.push(new THREE.Matrix4().compose(pos.set(x, alto - 0.012, z), q.identity(), esc.set(1, 1, 1)));
      const topo = new THREE.Vector3(x, alto + 0.005, z);
      topos.push(topo);
      quinas.set(chave, topo);
    }
    // as ripas: de mourão a mourão, um tico além de cada um, encostadas na face de fora dos troncos
    for (let i = 0; i < vaos; i++) {
      const a = topos[i], b = topos[i + 1];
      const vao = Math.hypot(b.x - a.x, b.z - a.z);
      const cx = (a.x + b.x) / 2 + nx * fora, cz = (a.z + b.z) / 2 + nz * fora;
      for (const y of RIPAS) {
        e.set(0, rumo, (rnd() - 0.5) * 0.05);
        q.setFromEuler(e);
        const yy = y + (rnd() - 0.5) * 0.03;
        ripa.push(new THREE.Matrix4().compose(pos.set(cx, yy, cz), q, esc.set(vao + 0.16, 1, 1)));
        // a neve deitada em cima da ripa: mais curta que ela, fofa nas pontas
        neve.push(new THREE.Matrix4().compose(pos.set(cx, yy + 0.062, cz), q, esc.set(vao * (0.8 + rnd() * 0.12), 1, 1)));
      }
      // o fio do pisca: cai de topo a topo, por cima da ripa de cima
      const pontos: THREE.Vector3[] = [];
      const cai = 0.1 + rnd() * 0.04;
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        pontos.push(new THREE.Vector3().lerpVectors(a, b, u).add(desce.set(0, -cai * Math.sin(Math.PI * u), 0)));
      }
      fios.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 12, 0.009, 4, false));
      // as lâmpadas penduradas do fio, uma a cada ~33 cm (sem a do mourão)
      const cada = Math.max(3, Math.round(vao / 0.33));
      for (let k = 1; k < cada; k++) {
        const u = k / cada;
        lampadas.push(new THREE.Vector3().lerpVectors(a, b, u).add(desce.set(0, -cai * Math.sin(Math.PI * u) - 0.05, 0)));
      }
    }
  }

  // ------------------------------------------------ as peças, em lote
  const geoMourao = new THREE.CylinderGeometry(0.068, 0.082, 1, 8);
  g.add(lote(geoMourao, P.cercaDaCeia, mourao, 'mouroes'));
  // a capinha de neve: meia bolota achatada que transborda um pouco o topo do tronco
  const geoCapinha = new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  geoCapinha.scale(0.1, 0.075, 0.1);
  g.add(lote(geoCapinha, P.neveEmCima, capinha, 'capinhas-de-neve'));
  const geoRipa = new THREE.BoxGeometry(1, 0.1, 0.045);
  g.add(lote(geoRipa, P.cercaDaCeiaRipa, ripa, 'ripas'));
  // a neve da ripa: uma cápsula deitada e achatada (fofa nas pontas, e não um tijolo branco)
  const geoNeve = new THREE.CapsuleGeometry(0.03, 0.94, 3, 8);
  geoNeve.rotateZ(Math.PI / 2);
  geoNeve.scale(1, 0.9, 1.25);
  g.add(lote(geoNeve, P.neveEmCima, neve, 'neve-nas-ripas'));
  const fio = new THREE.Mesh(mergeGeometries(fios)!, toon(P.fioDoPiscaDaSala));
  fios.forEach((f) => f.dispose());
  fio.name = 'fio-do-pisca-da-cerca';
  g.add(fio);
  const pisca = new Pisca(lampadas, 'pisca-da-cerca');
  g.add(pisca.lampadas, pisca.halos);
  g.userData.lampadas = lampadas.length;

  return {
    group: g,
    update: (dt) => pisca.update(dt),
    dispose: () => {
      pisca.dispose();
      for (const o of [geoMourao, geoCapinha, geoRipa, geoNeve, fio.geometry]) o.dispose();
    },
  };
}

/**
 * O ARCO DE ENTRADA da festa: `largura` é o vão entre os dois mourões (o caminho das lanternas e a moto passam
 * por ele), `alto` a altura dos mourões (a viga sobe um palmo no meio). A placa é de quem chama, pendurada embaixo
 * da viga.
 */
export function arcoDeEntrada(largura: number, alto = 2.6, placa: THREE.Object3D | null = null): PecaQuePisca {
  const g = new THREE.Group();
  g.name = 'arco-de-entrada';
  g.userData.peca = 'arco-de-entrada';
  const meio = largura / 2;
  const geos: THREE.BufferGeometry[] = [];
  // os dois mourões grossos
  for (const lado of [-1, 1]) {
    const m = new THREE.CylinderGeometry(0.11, 0.13, alto, 10);
    m.translate(lado * meio, alto / 2, 0);
    geos.push(m);
  }
  // a viga em curva, de um mourão ao outro, subindo no meio
  const viga = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-meio - 0.12, alto - 0.14, 0), new THREE.Vector3(0, alto + 0.5, 0), new THREE.Vector3(meio + 0.12, alto - 0.14, 0),
  );
  geos.push(new THREE.TubeGeometry(viga, 28, 0.085, 8, false));
  const pecaMadeira = new THREE.Mesh(mergeGeometries(geos.map((x) => x.toNonIndexed()))!, toon(P.cercaDaCeia));
  geos.forEach((x) => x.dispose());
  g.add(pecaMadeira);
  // a neve em cima da viga: um tubo um tico acima dela (o de baixo dele fica dentro da madeira), e a capinha de cada
  // mourão
  const neveDaViga = new THREE.TubeGeometry(viga, 28, 0.066, 6, false);
  neveDaViga.translate(0, 0.06, 0);
  const capas: THREE.BufferGeometry[] = [neveDaViga];
  for (const lado of [-1, 1]) {
    const c = new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    c.scale(0.155, 0.1, 0.155);
    c.translate(lado * meio, alto - 0.02, 0);
    capas.push(c);
  }
  const neve = new THREE.Mesh(mergeGeometries(capas.map((c) => c.toNonIndexed()))!, toon(P.neveEmCima));
  capas.forEach((x) => x.dispose());
  g.add(neve);

  // o FESTÃO de pinheiro: tufos de agulha em lote ao longo da viga e descendo um palmo pelos mourões, na frente
  const caminho: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) caminho.push(viga.getPoint(i / 40).add(new THREE.Vector3(0, -0.05, 0.1)));
  for (const lado of [-1, 1]) for (let i = 1; i <= 8; i++) caminho.push(new THREE.Vector3(lado * meio, alto - 0.18 - i * 0.12, 0.12));
  const rnd = sorteio(1712);
  const tufo = new THREE.ConeGeometry(0.075, 0.2, 5);
  tufo.translate(0, 0.07, 0);
  const tufos = new THREE.InstancedMesh(tufo, toon(0xffffff), caminho.length * 4);
  tufos.name = 'festao-do-arco';
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), esc = new THREE.Vector3(), c = new THREE.Color();
  const mexe = new THREE.Vector3();
  const verdes = [P.pinheiroFundo, P.pinheiroClaro, P.pinheiroFundo].map((x) => new THREE.Color(x));
  let n = 0;
  for (const p of caminho) for (let k = 0; k < 4; k++) {
    e.set((rnd() - 0.5) * 2.6, rnd() * Math.PI * 2, (rnd() - 0.5) * 2.6);
    const s = 0.8 + rnd() * 0.5;
    mexe.set((rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.05).add(p);
    tufos.setMatrixAt(n, m.compose(mexe, q.setFromEuler(e), esc.set(s, s, s)));
    tufos.setColorAt(n, c.copy(verdes[n % 3]).multiplyScalar(0.9 + rnd() * 0.2));
    n++;
  }
  tufos.instanceMatrix.needsUpdate = true;
  tufos.instanceColor!.needsUpdate = true;
  tufos.computeBoundingSphere();
  g.add(tufos);

  // os laços de veludo no alto de cada mourão e no meio da viga
  const laco = geoLaco();
  const lacos: THREE.BufferGeometry[] = [];
  for (const [x, y, s] of [[-meio, alto - 0.12, 0.3], [meio, alto - 0.12, 0.3], [0, alto + 0.36, 0.36]] as const) {
    const l = laco.clone();
    l.scale(s, s, s);
    l.translate(x, y, 0.22);
    lacos.push(l.index ? l.toNonIndexed() : l);
  }
  laco.dispose();
  const pecaLacos = new THREE.Mesh(mergeGeometries(lacos)!, toon(P.lacoDoArco));
  lacos.forEach((x) => x.dispose());
  pecaLacos.name = 'lacos-do-arco';
  g.add(pecaLacos);

  // o pisca do festão: as lâmpadas de 2 em 2 tufos, um tico para fora
  const luzes: THREE.Vector3[] = [];
  caminho.forEach((p, i) => { if (i % 2 === 0) luzes.push(p.clone().add(new THREE.Vector3(0, -0.06, 0.09))); });
  const pisca = new Pisca(luzes, 'pisca-do-arco', 0.055, 0.42);
  g.add(pisca.lampadas, pisca.halos);

  let pecaCordas: THREE.Mesh | null = null;
  if (placa) {
    placa.position.set(0, alto - 0.36, 0.04);
    g.add(placa);
    // as duas cordinhas, da viga até a placa
    const cordas: THREE.BufferGeometry[] = [];
    for (const x of [-0.5, 0.5]) {
      // (a viga passa em x = ±0,5 a uns 16 cm acima de `alto`, e o topo da placa fica 19 cm abaixo)
      const corda = new THREE.CylinderGeometry(0.008, 0.008, 0.38, 4);
      corda.translate(x, alto - 0.01, 0.03);
      cordas.push(corda);
    }
    pecaCordas = new THREE.Mesh(mergeGeometries(cordas)!, toon(P.fioDoPiscaDaSala));
    cordas.forEach((x) => x.dispose());
    g.add(pecaCordas);
  }

  return {
    group: g,
    update: (dt) => pisca.update(dt),
    dispose: () => {
      pisca.dispose();
      tufo.dispose();
      for (const o of [pecaMadeira, neve, pecaLacos, pecaCordas]) o?.geometry.dispose();
    },
  };
}
