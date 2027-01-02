import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilhoEmLote, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';

/**
 * OS ENFEITES DA BEIRA DOS CAMINHOS NEVADOS (pedido do Renan, 2026-12-02: "umas
 * decorações de natal nas junções grama-rua"). No dia de Natal, na neve
 * amontoada onde a grama encontra o caminho varrido, de tantos em tantos
 * metros, um de quatro enfeites, todos virados para o caminho:
 *
 *  - o PINHEIRINHO num vasinho vermelho: três saias de galho com a neve em
 *    cima de cada uma, três bolinhas, o laço vermelho na frente e a estrela;
 *  - o BICO-DE-PAPAGAIO (a flor do Natal) num vaso de papel dourado: as
 *    folhas verdes embaixo, as brácteas vermelhas em estrela e o miolinho
 *    amarelo;
 *  - a LANTERNA de ferro com a vela acesa: o vidro brilha (luz pintada, sem
 *    luz de verdade), um halo que tremula, e um gorro de neve no telhadinho;
 *  - o PRESENTE esquecido na neve, com a fita dourada e a neve em cima da
 *    tampa — a caixa muda de cor de um para o outro.
 *
 * TUDO EM LOTE: cada enfeite é uma geometria juntada com a cor por vértice e
 * um `InstancedMesh` para o parque inteiro (o vidro aceso e a caixa do
 * presente, que mudam de material ou de cor, num lote próprio; os halos num
 * `brilhoEmLote`). Sete desenhos para quase duzentos enfeites.
 */

export type TipoDeEnfeite = 'pinheirinho' | 'poinsetia' | 'lanterna' | 'presente';

export interface EnfeiteNaBeira {
  x: number;
  z: number;
  /** o `rotation.y`: a frente (`+Z` do enfeite) para o caminho */
  giro: number;
  tipo: TipoDeEnfeite;
}

/** uma geometria pintada de uma cor só (o atributo `color`), sem UV, pronta para juntar */
function pintada(geo: THREE.BufferGeometry, cor: number, m?: THREE.Matrix4): THREE.BufferGeometry {
  const g = geo;
  g.deleteAttribute('uv');
  if (m) g.applyMatrix4(m);
  const c = new THREE.Color(cor);
  const n = g.getAttribute('position').count;
  const cores = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    cores[i * 3] = c.r;
    cores[i * 3 + 1] = c.g;
    cores[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  return g;
}

const mat = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1): THREE.Matrix4 =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz),
  );

const juntar = (partes: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const g = mergeGeometries(partes.map((p) => (p.index ? p.toNonIndexed() : p)));
  g.computeBoundingSphere();
  return g;
};

/** o pinheirinho num vaso: ~80 cm */
function geoDoPinheirinho(): THREE.BufferGeometry {
  const p: THREE.BufferGeometry[] = [];
  // o vaso vermelho com a borda dourada e a terra
  p.push(pintada(new THREE.CylinderGeometry(0.13, 0.105, 0.15, 14), P.saiaDaArvore, mat(0, 0.075, 0)));
  p.push(pintada(new THREE.TorusGeometry(0.128, 0.014, 6, 16), P.festaoDourado, mat(0, 0.15, 0, Math.PI / 2)));
  p.push(pintada(new THREE.CylinderGeometry(0.035, 0.04, 0.1, 6), P.troncoDaArvoreGrande, mat(0, 0.19, 0)));
  // as três saias de galho, cada uma com a neve em cima (um cone mais baixo e mais fechado)
  const saias: Array<[number, number, number, number]> = [
    [0.27, 0.32, 0.22, P.arvoreGrandeEscura],
    [0.21, 0.28, 0.4, P.arvoreGrandeClara],
    [0.145, 0.24, 0.56, P.arvoreGrandeEscura],
  ];
  for (const [r, h, y, cor] of saias) {
    p.push(pintada(new THREE.ConeGeometry(r, h, 10), cor, mat(0, y + h / 2, 0, 0, y * 3)));
    p.push(pintada(new THREE.ConeGeometry(r * 0.8, h * 0.52, 10), P.neveNosGalhos, mat(0, y + h * 0.74 + 0.012, 0, 0, y * 3 + 0.3)));
  }
  // as bolinhas, a estrela e o laço da frente
  for (const [x, y, z, cor] of [
    [0.17, 0.3, 0.12, P.bolaDourada], [-0.15, 0.33, 0.14, P.bolaAzul], [0.03, 0.47, 0.17, P.bolaVermelha],
  ] as const) {
    p.push(pintada(new THREE.SphereGeometry(0.03, 8, 6), cor, mat(x, y, z)));
  }
  p.push(pintada(new THREE.OctahedronGeometry(0.055, 0), P.festaoDourado, mat(0, 0.84, 0, 0, 0, 0, 1, 1.25, 0.5)));
  for (const lado of [-1, 1]) {
    p.push(pintada(new THREE.SphereGeometry(1, 8, 6), P.bolaVermelha, mat(lado * 0.045, 0.27, 0.235, 0, 0, lado * 0.5, 0.05, 0.03, 0.02)));
    p.push(pintada(new THREE.BoxGeometry(0.016, 0.07, 0.01), P.bolaVermelha, mat(lado * 0.025, 0.225, 0.236, 0, 0, lado * 0.35)));
  }
  p.push(pintada(new THREE.SphereGeometry(0.018, 6, 5), P.bolaVermelha, mat(0, 0.27, 0.245)));
  return juntar(p);
}

/** o bico-de-papagaio num vaso de papel dourado: ~40 cm */
function geoDaPoinsetia(): THREE.BufferGeometry {
  const p: THREE.BufferGeometry[] = [];
  p.push(pintada(new THREE.CylinderGeometry(0.125, 0.095, 0.17, 8), P.festaoDourado, mat(0, 0.085, 0)));
  p.push(pintada(new THREE.CylinderGeometry(0.112, 0.112, 0.012, 12), P.terraDoVaso, mat(0, 0.168, 0)));
  // as folhas verdes, abertas embaixo
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.2;
    p.push(pintada(new THREE.SphereGeometry(1, 8, 5), P.folhaDePoinsetia,
      mat(Math.sin(a) * 0.12, 0.2, Math.cos(a) * 0.12, 0.35, a, 0, 0.05, 0.012, 0.12)));
  }
  // as brácteas vermelhas, em duas voltas de estrela
  for (let volta = 0; volta < 2; volta++) {
    const n = volta ? 6 : 8;
    const r = volta ? 0.075 : 0.115;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + volta * 0.4;
      p.push(pintada(new THREE.SphereGeometry(1, 8, 5), P.bicoDePapagaio,
        mat(Math.sin(a) * r, 0.25 + volta * 0.035, Math.cos(a) * r, 0.25 - volta * 0.2, a, 0, 0.042, 0.011, r + 0.005)));
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    p.push(pintada(new THREE.SphereGeometry(0.012, 6, 4), P.festaoDourado, mat(Math.sin(a) * 0.018, 0.3, Math.cos(a) * 0.018)));
  }
  return juntar(p);
}

/** a lanterna de ferro (sem o vidro, que é outro lote): ~42 cm */
function geoDaLanterna(): THREE.BufferGeometry {
  const p: THREE.BufferGeometry[] = [];
  const F = P.lanternaDeFerro;
  p.push(pintada(new THREE.BoxGeometry(0.2, 0.035, 0.2), F, mat(0, 0.0175, 0)));
  p.push(pintada(new THREE.BoxGeometry(0.17, 0.02, 0.17), F, mat(0, 0.045, 0)));
  // as quatro colunas do vidro
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    p.push(pintada(new THREE.BoxGeometry(0.018, 0.2, 0.018), F, mat(x * 0.072, 0.155, z * 0.072)));
  }
  // o telhadinho, o gorro de neve e a argola
  p.push(pintada(new THREE.BoxGeometry(0.18, 0.02, 0.18), F, mat(0, 0.265, 0)));
  p.push(pintada(new THREE.ConeGeometry(0.135, 0.09, 4), F, mat(0, 0.32, 0, 0, Math.PI / 4)));
  p.push(pintada(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), P.neveNosGalhos, mat(0, 0.3, 0, 0, 0, 0, 0.11, 0.06, 0.11)));
  p.push(pintada(new THREE.TorusGeometry(0.035, 0.008, 5, 12), F, mat(0, 0.39, 0)));
  // a neve que juntou no pé da lanterna
  p.push(pintada(new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), P.neveAmontoada, mat(0.03, 0, 0.02, 0, 0, 0, 0.16, 0.035, 0.13)));
  return juntar(p);
}

/** o vidro da lanterna (aceso) */
function geoDoVidro(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(0.13, 0.19, 0.13);
  g.translate(0, 0.155, 0);
  return g;
}

/** a caixa do presente (o lote que muda de cor) */
function geoDaCaixa(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(0.26, 0.2, 0.26);
  g.translate(0, 0.1, 0);
  return g;
}

/** a fita, o laço e a neve em cima da tampa */
function geoDaFita(): THREE.BufferGeometry {
  const p: THREE.BufferGeometry[] = [];
  const D = P.festaoDourado;
  p.push(pintada(new THREE.BoxGeometry(0.05, 0.205, 0.266), D, mat(0, 0.1, 0)));
  p.push(pintada(new THREE.BoxGeometry(0.266, 0.205, 0.05), D, mat(0, 0.1, 0)));
  p.push(pintada(new THREE.BoxGeometry(0.27, 0.03, 0.27), P.neveNosGalhos, mat(0, 0.212, 0)));
  p.push(pintada(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), P.neveNosGalhos, mat(0.03, 0.226, -0.02, 0, 0, 0, 0.12, 0.035, 0.1)));
  for (const lado of [-1, 1]) {
    p.push(pintada(new THREE.TorusGeometry(0.045, 0.014, 6, 12), D, mat(lado * 0.04, 0.27, 0, 0, Math.PI / 2, lado * 0.5)));
  }
  p.push(pintada(new THREE.SphereGeometry(0.022, 8, 6), D, mat(0, 0.25, 0)));
  return juntar(p);
}

const ESCALA = 1.35;
const ESCALA_DA_LANTERNA = 1.55;

const CORES_DO_PRESENTE = [P.bolaVermelha, P.presenteVerde, P.presenteAzul, P.bolaRosa];

export class EnfeitesDaBeira {
  readonly grupo = new THREE.Group();
  readonly quantos: Record<TipoDeEnfeite, number>;
  readonly lugares: readonly EnfeiteNaBeira[];
  private readonly halos: THREE.InstancedMesh | null = null;
  private readonly fases: number[] = [];
  private tempo = 0;

  constructor(enfeites: readonly EnfeiteNaBeira[]) {
    this.grupo.name = 'enfeites-da-beira';
    this.lugares = enfeites;
    const por = (t: TipoDeEnfeite) => enfeites.filter((e) => e.tipo === t);
    this.quantos = {
      pinheirinho: por('pinheirinho').length,
      poinsetia: por('poinsetia').length,
      lanterna: por('lanterna').length,
      presente: por('presente').length,
    };
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const um = new THREE.Vector3(1, 1, 1);
    const eixoY = new THREE.Vector3(0, 1, 0);
    // um tico maior que o de verdade: na isométrica, de longe, o enfeite de 40 cm vira um ponto
    const lote = (geo: THREE.BufferGeometry, material: THREE.Material, lista: readonly EnfeiteNaBeira[], nome: string, escala = ESCALA): THREE.InstancedMesh | null => {
      if (!lista.length) return null;
      const l = new THREE.InstancedMesh(geo, material, lista.length);
      lista.forEach((e, i) => {
        q.setFromAxisAngle(eixoY, e.giro);
        l.setMatrixAt(i, m.compose(new THREE.Vector3(e.x, 0, e.z), q, um.clone().multiplyScalar(escala)));
      });
      l.instanceMatrix.needsUpdate = true;
      l.computeBoundingSphere();
      l.name = nome;
      this.grupo.add(l);
      return l;
    };
    const vertice = toon(0xffffff, { corPorVertice: true });
    lote(geoDoPinheirinho(), vertice, por('pinheirinho'), 'pinheirinhos');
    lote(geoDaPoinsetia(), vertice, por('poinsetia'), 'bicos-de-papagaio');
    const lanternas = por('lanterna');
    lote(geoDaLanterna(), vertice, lanternas, 'lanternas', ESCALA_DA_LANTERNA);
    const vidro = lote(geoDoVidro(), toon(P.luzDaVela, { glow: 0.9 }), lanternas, 'vidros-acesos', ESCALA_DA_LANTERNA);
    if (vidro) vidro.userData.semSombra = true;
    const presentes = por('presente');
    const caixas = lote(geoDaCaixa(), toon(0xffffff), presentes, 'presentes-da-beira');
    if (caixas) {
      const c = new THREE.Color();
      presentes.forEach((e, i) => caixas.setColorAt(i, c.setHex(CORES_DO_PRESENTE[Math.abs(Math.round(e.x * 7 + e.z * 3)) % CORES_DO_PRESENTE.length])));
      if (caixas.instanceColor) caixas.instanceColor.needsUpdate = true;
    }
    lote(geoDaFita(), vertice, presentes, 'fitas-da-beira');

    // os halos das velas: luz pintada, tremulando cada um no seu tempo
    if (lanternas.length) {
      const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.luzDaVela, 0.75), lanternas.length);
      lanternas.forEach((e, i) => {
        halos.setMatrixAt(i, m.compose(new THREE.Vector3(e.x, 0.155 * ESCALA_DA_LANTERNA, e.z), q.identity(), um.clone().multiplyScalar(0.5 * ESCALA_DA_LANTERNA)));
        halos.setColorAt(i, new THREE.Color(1, 1, 1));
        this.fases.push((e.x * 12.9898 + e.z * 78.233) % 6.283);
      });
      halos.instanceMatrix.needsUpdate = true;
      halos.computeBoundingSphere();
      halos.frustumCulled = false;
      halos.userData.semSombra = true;
      halos.castShadow = false;
      halos.name = 'halos-das-lanternas';
      this.grupo.add(halos);
      this.halos = halos;
    }
  }

  /** a chama tremulando (a força do halo, pela cor da cópia) */
  update(dt: number): void {
    const h = this.halos;
    if (!h) return;
    this.tempo += dt;
    const t = this.tempo;
    const c = new THREE.Color();
    for (let i = 0; i < this.fases.length; i++) {
      const f = this.fases[i];
      const k = 0.78 + 0.14 * Math.sin(t * 7.3 + f) + 0.08 * Math.sin(t * 13.1 + f * 2.7);
      h.setColorAt(i, c.setScalar(k));
    }
    if (h.instanceColor) h.instanceColor.needsUpdate = true;
  }
}

/** o que o parque diz para a beira ser achada */
export interface BeiraDoParque {
  /** a distância com sinal até a beira dos caminhos (negativa dentro deles) */
  caminho: (x: number, z: number) => number;
  caixa: { x0: number; z0: number; x1: number; z1: number };
  /** onde a beira pode ter enfeite (fora da praça de pedrinha, da calçada da loja e do vão da cerca) */
  livre: (x: number, z: number) => boolean;
}

/** a que distância da beira do caminho, na neve, e de quanto em quanto */
const NA_NEVE = 0.85;
const ESPACO = 2.2;

/**
 * Os lugares dos enfeites: a linha a 85 cm da beira (achada na grade e
 * puxada até ela pelo gradiente da distância), um a cada ~2,4 m, fora do que
 * `ocupado` recusar. Tudo determinístico: a mesma conta dá sempre o mesmo parque.
 */
export function lugaresNaBeira(beira: BeiraDoParque, ocupado: (x: number, z: number) => boolean): EnfeiteNaBeira[] {
  const { caminho, caixa, livre } = beira;
  const h = 0.05;
  const grad = (x: number, z: number): [number, number] => {
    const gx = (caminho(x + h, z) - caminho(x - h, z)) / (2 * h);
    const gz = (caminho(x, z + h) - caminho(x, z - h)) / (2 * h);
    const n = Math.hypot(gx, gz) || 1;
    return [gx / n, gz / n];
  };
  const passo = 0.4;
  const aceitos: EnfeiteNaBeira[] = [];
  for (let z = caixa.z0 - 1; z <= caixa.z1 + 1; z += passo) {
    for (let x = caixa.x0 - 1; x <= caixa.x1 + 1; x += passo) {
      let d = caminho(x, z) - NA_NEVE;
      if (Math.abs(d) > passo * 0.75) continue;
      let px = x, pz = z;
      for (let k = 0; k < 3 && Math.abs(d) > 0.01; k++) {
        const [gx, gz] = grad(px, pz);
        px -= gx * d;
        pz -= gz * d;
        d = caminho(px, pz) - NA_NEVE;
      }
      if (Math.abs(d) > 0.05) continue;
      if (aceitos.some((a) => Math.hypot(a.x - px, a.z - pz) < ESPACO)) continue;
      if (!livre(px, pz) || ocupado(px, pz)) continue;
      const [gx, gz] = grad(px, pz);
      // um sorteio pela posição: lanterna, pinheirinho, bico-de-papagaio e presente
      const s = Math.abs(Math.sin(px * 12.9898 + pz * 78.233) * 43758.5453) % 1;
      const tipo: TipoDeEnfeite = s < 0.34 ? 'lanterna' : s < 0.64 ? 'pinheirinho' : s < 0.82 ? 'poinsetia' : 'presente';
      // a frente para o caminho (o gradiente aponta para fora dele), com um tico de torto
      const giro = Math.atan2(-gx, -gz) + (s - 0.5) * 0.5;
      aceitos.push({ x: px, z: pz, giro, tipo });
    }
  }
  return aceitos;
}
