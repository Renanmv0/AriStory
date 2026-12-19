/**
 * DOIS PRATOS DA MESA DA CEIA refeitos com capricho (pedido do Renan: "deixe
 * lindos e bonitos"): o ARROZ NATALINO e as RABANADAS. Cada função recebe o
 * grupo do prato (`prato()` de `mesaDaCeia.ts`: o meio da louça, com o fundo
 * em `y ≈ 0,034`) e monta a comida em cima.
 *
 * - O arroz é a cúpula de arroz com a textura dos grãos (canvas), os
 *   pedacinhos de cenoura, ervilha, milho e uva-passa espalhados POR CIMA dela
 *   (quatro lotes), a salsinha em volta da base e, no alto, a ÁRVORE DE
 *   BRÓCOLIS: os buquês em cone (um lote, dois verdes), os tomatinhos de
 *   enfeite e a estrela de cenoura.
 * - A rabanada é a fatia oval de pão francês cortado na diagonal (forma
 *   extrudada com bisel): o miolo frito dourado, coberto de açúcar e canela
 *   (canvas), e a casquinha mais escura em volta. Cinco fatias em leque, os
 *   cristais de açúcar (lote), os paus de canela amarrados com a fita vermelha
 *   e duas estrelas de anis.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';

const FUNDO = 0.034;

function sorteio(semente: number): () => number {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

const texturas = new Map<string, THREE.CanvasTexture>();
function textura(chave: string, px: number, pintar: (c: CanvasRenderingContext2D, s: number, r: () => number) => void): THREE.CanvasTexture {
  let t = texturas.get(chave);
  if (t) return t;
  const tela = document.createElement('canvas');
  tela.width = px;
  tela.height = px;
  const c = tela.getContext('2d');
  if (c) pintar(c, px, sorteio(chave.length * 131 + px));
  t = new THREE.CanvasTexture(tela);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  texturas.set(chave, t);
  return t;
}

/** o grão do arroz: grãozinhos compridos deitados para todo lado, com a sombrinha de cada um */
function texturaDoArroz(): THREE.CanvasTexture {
  return textura('ceia-arroz-natalino', 256, (c, s, r) => {
    c.fillStyle = '#efe6d2';
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      const x = r() * s;
      const y = r() * s;
      const a = r() * Math.PI;
      c.fillStyle = 'rgba(170,150,115,0.45)';
      c.beginPath();
      c.ellipse(x + 1, y + 1.4, 5.2, 2, a, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = r() < 0.15 ? '#fbf1d7' : css(P.arrozCozido);
      c.beginPath();
      c.ellipse(x, y, 5, 1.8, a, 0, Math.PI * 2);
      c.fill();
    }
    // os pedacinhos miúdos de cor que a textura carrega (os grandes são de verdade)
    for (let i = 0; i < 70; i++) {
      const cores = [P.sopaCenoura, P.ervilha, P.sopaMilho, P.uvaPassa];
      c.fillStyle = css(cores[i % 4]);
      c.globalAlpha = 0.8;
      c.fillRect(r() * s, r() * s, 3, 3);
    }
    c.globalAlpha = 1;
  });
}

/**
 * O MIOLO FRITO DA RABANADA: dourado, mais tostado na beira, com os furinhos
 * do pão, a canela e o açúcar cristal por cima. O UV da tampa da forma
 * extrudada vai em metros (a fatia tem ~17 cm): o canvas é repetido.
 */
function texturaDaRabanada(): THREE.CanvasTexture {
  return textura('ceia-rabanada-miolo', 256, (c, s, r) => {
    c.fillStyle = '#e8b56e';
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 60; i++) {
      c.fillStyle = r() < 0.5 ? 'rgba(196,120,52,0.28)' : 'rgba(250,214,150,0.3)';
      c.beginPath();
      c.ellipse(r() * s, r() * s, 8 + r() * 22, 6 + r() * 14, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    // os furinhos do miolo
    for (let i = 0; i < 220; i++) {
      c.fillStyle = 'rgba(150,85,35,0.45)';
      c.beginPath();
      c.ellipse(r() * s, r() * s, 1 + r() * 2.4, 0.8 + r() * 1.6, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    // a canela
    for (let i = 0; i < 1300; i++) {
      c.fillStyle = r() < 0.6 ? css(P.canela) : '#6d3a17';
      c.globalAlpha = 0.25 + r() * 0.45;
      c.fillRect(r() * s, r() * s, 1.6, 1.6);
    }
    // o açúcar cristal, com o brilho
    for (let i = 0; i < 420; i++) {
      c.fillStyle = '#fffaf0';
      c.globalAlpha = 0.55 + r() * 0.45;
      const x = r() * s;
      const y = r() * s;
      c.fillRect(x, y, 2.2, 2.2);
    }
    c.globalAlpha = 1;
  });
}

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v = new THREE.Vector3();
const sc = new THREE.Vector3();

/** um lote, preenchido por uma função que devolve a matriz de cada cópia */
function lote(geo: THREE.BufferGeometry, cor: number, n: number, matriz: (i: number, m: THREE.Matrix4) => void, cores?: (i: number) => number): THREE.InstancedMesh {
  const l = new THREE.InstancedMesh(geo, toon(cores ? 0xffffff : cor), n);
  for (let i = 0; i < n; i++) {
    matriz(i, m4.identity());
    l.setMatrixAt(i, m4);
    if (cores) l.setColorAt(i, new THREE.Color(cores(i)));
  }
  l.instanceMatrix.needsUpdate = true;
  return l;
}

/** um ponto e a normal na superfície de cima da cúpula (elipsoide), `u` em volta e `alt` de 0 (base) a 1 (topo) */
function naCupula(rx: number, ry: number, rz: number, ang: number, alt: number, ponto: THREE.Vector3, normal: THREE.Vector3): void {
  const lat = alt * Math.PI / 2;
  const x = Math.cos(lat) * Math.cos(ang);
  const z = Math.cos(lat) * Math.sin(ang);
  const y = Math.sin(lat);
  ponto.set(rx * x, FUNDO + ry * y, rz * z);
  normal.set(x / rx, y / ry, z / rz).normalize();
}

/** um buquê de brócolis: a bola amassada pela posição (as bolinhas da flor) */
function geoDoBuque(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + 0.13 * Math.sin(v.x * 9.1 + v.y * 4.3) * Math.sin(v.z * 8.7 - v.y * 3.1);
    pos.setXYZ(i, v.x * k, v.y * k * 0.85, v.z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

/** a estrela (a de cenoura, de cinco pontas, no alto da árvore; o anis tem oito) */
function geoDaEstrela(raio: number, funda: number, pontas = 5, miolo = 0.45): THREE.BufferGeometry {
  const f = new THREE.Shape();
  for (let i = 0; i < pontas * 2; i++) {
    const r = i % 2 ? raio * miolo : raio;
    const a = Math.PI / 2 + (i * Math.PI) / pontas;
    if (i === 0) f.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else f.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  f.closePath();
  const geo = new THREE.ExtrudeGeometry(f, { depth: funda, bevelEnabled: true, bevelThickness: funda * 0.4, bevelSize: raio * 0.08, bevelSegments: 2 });
  geo.translate(0, 0, -funda / 2);
  return geo;
}

// ================================================================== o arroz

/** o ARROZ NATALINO no prato (oval) da mesa da ceia */
export function arrozNatalino(p: THREE.Object3D): void {
  const rx = 0.285;
  const ry = 0.105;
  const rz = 0.2;
  // a cúpula de arroz: meia esfera achatada, um tico enterrada no fundo da louça
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xffffff, { mapa: texturaDoArroz() }));
  cupula.scale.set(rx, ry, rz);
  cupula.position.y = FUNDO - 0.004;
  p.add(cupula);

  // os pedacinhos espalhados por cima (a espiral de Fibonacci, fora do pé da árvore)
  const r = sorteio(77);
  const pontos: Array<{ p: THREE.Vector3; n: THREE.Vector3 }> = [];
  for (let i = 0; i < 112; i++) {
    const alt = Math.min(0.8, Math.sqrt((i + 0.5) / 112) * 0.78 + (r() - 0.5) * 0.05);
    const ang = i * 2.399963 + (r() - 0.5) * 0.35;
    const ponto = new THREE.Vector3();
    const normal = new THREE.Vector3();
    naCupula(rx, ry, rz, ang, 1 - alt, ponto, normal);
    pontos.push({ p: ponto, n: normal });
  }
  const ondeEnfiar = (i: number, m: THREE.Matrix4, escala: THREE.Vector3, afunda: number): void => {
    const { p: ponto, n } = pontos[i];
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    e.set(0, r() * Math.PI * 2, 0);
    q.multiply(new THREE.Quaternion().setFromEuler(e));
    v.copy(ponto).addScaledVector(n, -afunda);
    m.compose(v, q, escala);
  };
  const tipos = pontos.map((_, i) => (i * 7) % 4);
  const deTipo = (t: number): number[] => tipos.map((x, i) => (x === t ? i : -1)).filter((i) => i >= 0);
  const cenouras = deTipo(0);
  const ervilhas = deTipo(1);
  const milhos = deTipo(2);
  const passas = deTipo(3);
  p.add(lote(new RoundedBoxGeometry(1, 1, 1, 1, 0.18), P.sopaCenoura, cenouras.length, (k, m) => ondeEnfiar(cenouras[k], m, sc.set(0.017, 0.015, 0.017), 0.003)));
  p.add(lote(new THREE.SphereGeometry(1, 8, 6), P.ervilha, ervilhas.length, (k, m) => ondeEnfiar(ervilhas[k], m, sc.set(0.0095, 0.0095, 0.0095), 0.002)));
  p.add(lote(new THREE.SphereGeometry(1, 8, 6), P.sopaMilho, milhos.length, (k, m) => ondeEnfiar(milhos[k], m, sc.set(0.011, 0.007, 0.009), 0.002)));
  p.add(lote(new THREE.IcosahedronGeometry(1, 0), P.uvaPassa, passas.length, (k, m) => ondeEnfiar(passas[k], m, sc.set(0.011, 0.006, 0.008), 0.001)));

  // a salsinha em volta da base: folhinhas de três lóbulos, em tufos
  const folhas: THREE.Matrix4[] = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + r() * 0.1;
    const bx = Math.cos(a) * (rx + 0.012);
    const bz = Math.sin(a) * (rz + 0.012);
    for (let k = 0; k < 3; k++) {
      const giro = a + (k - 1) * 0.7;
      e.set(-0.55 - r() * 0.3, -giro + Math.PI / 2, 0, 'YXZ');
      q.setFromEuler(e);
      v.set(bx + Math.cos(giro) * 0.012, FUNDO + 0.006 + k * 0.002, bz + Math.sin(giro) * 0.012);
      folhas.push(new THREE.Matrix4().compose(v.clone(), q.clone(), new THREE.Vector3(0.011, 0.0025, 0.016)));
    }
  }
  p.add(lote(new THREE.SphereGeometry(1, 8, 5), 0, folhas.length, (k, m) => m.copy(folhas[k]), (k) => (k % 2 ? P.sopaCoentro : P.brocolisClaro)));

  // a ÁRVORE DE BRÓCOLIS no alto: os buquês em anéis cada vez menores
  const topo = FUNDO + ry;
  const buques: Array<{ x: number; y: number; z: number; r: number }> = [];
  const andares = [[7, 0.06, 0.032], [6, 0.046, 0.029], [5, 0.033, 0.026], [4, 0.02, 0.023], [1, 0, 0.022]] as const;
  andares.forEach(([n, raio, tam], k) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + k * 0.6;
      buques.push({ x: Math.cos(a) * raio, y: topo + 0.018 + k * 0.034, z: Math.sin(a) * raio, r: tam });
    }
  });
  p.add(lote(geoDoBuque(), 0, buques.length, (k, m) => {
    const b = buques[k];
    e.set(r() * 0.4, r() * 6, r() * 0.4);
    m.compose(v.set(b.x, b.y, b.z), q.setFromEuler(e), sc.setScalar(b.r));
  }, (k) => (k % 3 === 0 ? P.brocolisClaro : P.brocolis)));
  // o tronquinho de cenoura que segura a árvore
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.05, 10), toon(P.sopaCenoura));
  tronco.position.y = topo + 0.012;
  p.add(tronco);
  // os tomatinhos de enfeite (pendurados entre os buquês) e o milho de pisca-pisca
  const enfeites: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 9; i++) {
    const k = i % 3;
    const a = i * 2.1 + 0.4;
    const raio = [0.07, 0.054, 0.04][k];
    enfeites.push([Math.cos(a) * raio, topo + 0.028 + k * 0.034, Math.sin(a) * raio, i % 4 === 3 ? 1 : 0]);
  }
  p.add(lote(new THREE.SphereGeometry(1, 10, 8), 0, enfeites.length, (k, m) => {
    const [x, y, z, milho] = enfeites[k];
    m.compose(v.set(x, y, z), q.identity(), sc.setScalar(milho ? 0.008 : 0.011));
  }, (k) => (enfeites[k][3] ? P.sopaMilho : P.tomatinho)));
  // a estrela de cenoura, de frente para quem olha a mesa
  const estrela = new THREE.Mesh(geoDaEstrela(0.026, 0.008), toon(P.sopaCenoura));
  estrela.position.set(0, topo + 0.2, 0.004);
  p.add(estrela);
}

// ================================================================ as rabanadas

/** separa as duas partes da forma extrudada: a tampa (grupo 0) e a volta (grupo 1) */
function partes(geo: THREE.ExtrudeGeometry): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const fatiar = (inicio: number, quantos: number): THREE.BufferGeometry => {
    const g = new THREE.BufferGeometry();
    for (const nome of ['position', 'normal', 'uv'] as const) {
      const a = geo.getAttribute(nome) as THREE.BufferAttribute;
      g.setAttribute(nome, new THREE.BufferAttribute(a.array.slice(inicio * a.itemSize, (inicio + quantos) * a.itemSize), a.itemSize));
    }
    return g;
  };
  const [tampa, volta] = geo.groups;
  return [fatiar(tampa.start, tampa.count), fatiar(volta.start, volta.count)];
}

/** as RABANADAS no prato (oval) da mesa da ceia */
export function rabanadas(p: THREE.Object3D): void {
  // a fatia: um oval de pão francês cortado na diagonal, com bisel (a casca arredonda)
  const forma = new THREE.Shape();
  const a = 0.09;
  const b = 0.05;
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    // um lado um tico mais reto (a base do pão)
    const y = Math.sin(t) * b * (Math.sin(t) < 0 ? 0.86 : 1);
    if (i === 0) forma.moveTo(Math.cos(t) * a, y);
    else forma.lineTo(Math.cos(t) * a, y);
  }
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 40 });
  geo.translate(0, 0, -0.015);
  const [tampa, volta] = partes(geo);
  // o UV da tampa vai em metros: a fatia (~17 cm) cobre ~1,4 da textura
  const uv = tampa.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5 + 0.5, uv.getY(i) * 5 + 0.5);
  const miolo = toon(0xffffff, { mapa: texturaDaRabanada() });
  const casca = toon(P.rabanadaCasca);

  // a PILHA: quatro fatias deitadas lado a lado embaixo, três atravessadas por
  // cima e uma no alto — pão grosso empilhado, com a casca à mostra
  const pilha: Array<[number, number, number, number, number]> = [
    [-0.15, 0, 0.0, 0.25, 0.05], [-0.05, 0, 0.012, 0.15, -0.04], [0.05, 0, -0.006, 0.3, 0.03], [0.15, 0, 0.01, 0.2, -0.05],
    [-0.09, 1, 0.0, 1.35, 0.06], [0.0, 1, 0.006, 1.5, -0.04], [0.09, 1, -0.004, 1.42, 0.05],
    [-0.01, 2, 0.0, 0.55, 0.04],
  ];
  const ESPESSURA = 0.046;
  for (const [x, andar, z, giro, tomba] of pilha) {
    const f = new THREE.Group();
    f.position.set(x, FUNDO + ESPESSURA / 2 + andar * (ESPESSURA - 0.008), z);
    f.rotation.order = 'YXZ';
    f.rotation.set(-Math.PI / 2 + tomba, giro, tomba * 0.6);
    f.add(new THREE.Mesh(tampa, miolo), new THREE.Mesh(volta, casca));
    p.add(f);
  }

  // os cristais de açúcar e o açúcar de confeiteiro caído no prato
  const r = sorteio(19);
  const cristais: THREE.Matrix4[] = [];
  for (let i = 0; i < 70; i++) {
    const ang = r() * Math.PI * 2;
    const d = 0.17 + r() * 0.08;
    e.set(r() * 3, r() * 3, r() * 3);
    cristais.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(ang) * d * 1.15, FUNDO + 0.003, Math.sin(ang) * d * 0.72), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3().setScalar(0.0035 + r() * 0.002)));
  }
  p.add(lote(new THREE.BoxGeometry(1, 1, 1), P.acucarDeConfeiteiro, cristais.length, (k, m) => m.copy(cristais[k])));

  // os paus de canela amarrados com a fita vermelha, deitados na frente
  const canela = toon(P.canela);
  const feixe = new THREE.Group();
  feixe.position.set(0.12, FUNDO + 0.012, 0.13);
  feixe.rotation.y = 0.5;
  p.add(feixe);
  for (const [dx, dy] of [[-0.011, 0], [0.011, 0], [0, 0.016]] as const) {
    const pau = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.15, 10), canela);
    pau.rotation.z = Math.PI / 2;
    pau.position.set(0, dy, dx);
    feixe.add(pau);
    // a ponta enrolada: o rolinho mais escuro de cada lado
    for (const s of [-1, 1]) {
      const ponta = new THREE.Mesh(new THREE.TorusGeometry(0.0055, 0.0028, 6, 12), toon(P.anisEstrelado));
      ponta.rotation.y = Math.PI / 2;
      ponta.position.set(s * 0.0752, dy, dx);
      feixe.add(ponta);
    }
  }
  const fita = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.004, 8, 24), toon(P.loucaDeNatal));
  fita.rotation.y = Math.PI / 2;
  fita.position.set(0, 0.006, 0);
  fita.scale.set(1, 1, 1.12);
  feixe.add(fita);
  for (const s of [-1, 1]) {
    const laco = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0035, 6, 16), toon(P.loucaDeNatal));
    laco.position.set(0, 0.03, s * 0.012);
    laco.rotation.set(0, Math.PI / 2, s * 0.6);
    feixe.add(laco);
  }

  // duas estrelas de anis no canto
  const anis = new THREE.Mesh(geoDaEstrela(0.022, 0.006, 8, 0.38), toon(P.anisEstrelado));
  for (const [x, z, g] of [[-0.19, 0.12, 0.3], [-0.15, 0.15, 1.2]] as const) {
    const s = anis.clone();
    s.rotation.set(-Math.PI / 2, 0, g);
    s.position.set(x, FUNDO + 0.006, z);
    p.add(s);
  }
}
