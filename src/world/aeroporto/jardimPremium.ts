import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import type { Vento } from '../../core/shaders';
import { Lote } from '../lojaDeRoupas';
import { novaTextura, sorteio } from '../texturasDeChao';
import type { PeDePlanta } from '../plantasDeJardim';
import { caixa, comTextura } from './kit';

/**
 * ======================================= O JARDIM DO AEROPORTO (planta em MASSA)
 *
 * Paisagismo de lugar chique não é canteirinho: é faixa comprida da mesma planta, sebe
 * aparada na régua e pedrisco branco. As plantas de `world/plantasDeJardim.ts` são para
 * ver de perto (uma touceira de capim tem mil triângulos); estas são para FAIXA: a
 * touceira inteira é uma geometria só, de uma centena de triângulos, e a avenida planta
 * centenas num lote. As duas balançam no mesmo vento.
 */

const V = THREE.Vector3;
const CIMA = new V(0, 1, 0);

/** junta triângulos com a cor nos vértices; a normal puxa para cima (a planta toda pega a mesma luz macia) */
class Tufo {
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  private readonly cor: number[] = [];
  private readonly c = new THREE.Color();
  tri(a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3, ca: number, cb: number, cd: number, k = 1): void {
    const n = new V().subVectors(b, a).cross(new V().subVectors(d, a)).normalize();
    if (n.y < 0) n.negate();
    n.multiplyScalar(0.6).addScaledVector(CIMA, 0.6).normalize();
    for (const [p, h] of [[a, ca], [b, cb], [d, cd]] as const) {
      this.pos.push(p.x, p.y, p.z);
      this.nor.push(n.x, n.y, n.z);
      this.c.setHex(h);
      this.cor.push(this.c.r * k, this.c.g * k, this.c.b * k);
    }
  }
  /** uma lâmina de `raiz` até `ponta`, larga embaixo, com uma dobra no meio */
  lamina(raiz: THREE.Vector3, ponta: THREE.Vector3, larga: number, de: number, ate: number, k = 1): void {
    const fora = new V(ponta.x - raiz.x, 0, ponta.z - raiz.z);
    if (fora.lengthSq() < 1e-6) fora.set(1, 0, 0);
    const lado = new V(-fora.z, 0, fora.x).normalize().multiplyScalar(larga / 2);
    const meio = raiz.clone().lerp(ponta, 0.55);
    meio.y += (ponta.y - raiz.y) * 0.16;
    const a = raiz.clone().add(lado), b = raiz.clone().sub(lado), c = meio.clone().addScaledVector(lado, 0.8), d = meio.clone().addScaledVector(lado, -0.8);
    this.tri(a, b, c, de, de, ate, k);
    this.tri(b, d, c, de, ate, ate, k);
    this.tri(c, d, ponta, ate, ate, ate, k);
  }
  /** um fuso (a espiga, a pluma) de `n` lados entre dois pontos, gordo no meio */
  fuso(a: THREE.Vector3, b: THREE.Vector3, raio: number, corA: number, corB: number, n = 4, barriga = 0.4): void {
    const eixo = new V().subVectors(b, a), m = a.clone().addScaledVector(eixo, barriga);
    const u = new V(1, 0, 0).cross(eixo).normalize(), v = u.clone().cross(eixo).normalize();
    for (let i = 0; i < n; i++) {
      const p = (k: number): THREE.Vector3 => m.clone().addScaledVector(u, Math.cos((k / n) * Math.PI * 2) * raio).addScaledVector(v, Math.sin((k / n) * Math.PI * 2) * raio);
      this.tri(a, p(i), p(i + 1), corA, corA, corA, i % 2 ? 1 : 0.9);
      this.tri(b, p(i + 1), p(i), corB, corA, corA, i % 2 ? 1 : 0.9);
    }
  }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.cor, 3));
    return g;
  }
}

const geos = new Map<string, THREE.BufferGeometry>();
const uma = (nome: string, faz: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  let g = geos.get(nome);
  if (!g) geos.set(nome, g = faz());
  return g;
};

/** o CAPIM DO TEXAS: a touceira redonda de lâminas arqueadas e as plumas claras por cima (altura 1) */
const capim = (): THREE.BufferGeometry => uma('capim', () => {
  const t = new Tufo(), r = sorteio(311);
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39996, d = Math.sqrt(i / 34), fora = 0.1 + d * 0.5;
    t.lamina(new V(Math.cos(a) * d * 0.13, 0, Math.sin(a) * d * 0.13), new V(Math.cos(a) * fora, 0.74 - d * 0.3 + r() * 0.12, Math.sin(a) * fora), 0.05, P.capimVerde, r() < 0.3 ? P.capimPalha : P.leafLight, 0.92 + r() * 0.12);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + r() * 0.4, inc = 0.12 + r() * 0.22, h = 0.72 + r() * 0.1;
    const base = new V(Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05), pe = new V(Math.cos(a) * inc, h, Math.sin(a) * inc), ponta = new V(Math.cos(a) * inc * 1.75, h + 0.27, Math.sin(a) * inc * 1.75);
    t.lamina(base, pe, 0.016, P.capimVerde, P.capimPalha);
    t.fuso(pe, ponta, 0.042, P.capimPluma, 0xffffff, 4, 0.45);
  }
  return t.geo();
});

/** a LAVANDA de faixa: a almofada cinza-verde e as espigas roxas em leque (altura 1) */
const lavanda = (): THREE.BufferGeometry => uma('lavanda', () => {
  const t = new Tufo(), r = sorteio(733);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.39996, d = Math.sqrt(i / 18);
    t.lamina(new V(Math.cos(a) * d * 0.2, 0, Math.sin(a) * d * 0.2), new V(Math.cos(a) * (0.14 + d * 0.42), 0.46 - d * 0.16, Math.sin(a) * (0.14 + d * 0.42)), 0.1, P.lavandaFolha, P.lavandaFolha, 0.9 + r() * 0.16);
  }
  for (let i = 0; i < 17; i++) {
    const a = i * 2.39996 + 0.5, d = Math.sqrt((i + 0.5) / 17), x = Math.cos(a) * d * 0.4, z = Math.sin(a) * d * 0.4, h = 0.92 - d * 0.22 + r() * 0.08;
    const pe = new V(x * 0.86, h - 0.34, z * 0.86), ponta = new V(x * 1.12, h + 0.02, z * 1.12);
    t.lamina(new V(x * 0.4, 0.15, z * 0.4), pe, 0.018, P.lavandaFolha, P.lavandaFolha);
    t.fuso(pe, ponta, 0.052, P.lavandaEspiga, P.lavandaEspiga, 4, 0.35);
  }
  return t.geo();
});

/** o AGAPANTO branco: folhas de fita e as hastes altas com a bola de flor (altura 1) */
const agapanto = (): THREE.BufferGeometry => uma('agapanto', () => {
  const t = new Tufo(), r = sorteio(977);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.39996, d = 0.24 + 0.3 * Math.sqrt(i / 16);
    t.lamina(new V(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05), new V(Math.cos(a) * d, 0.42 - d * 0.35 + r() * 0.08, Math.sin(a) * d), 0.075, P.leafDark, P.bush, 0.95 + r() * 0.12);
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + r() * 0.5, d = i ? 0.17 + r() * 0.12 : 0.02, h = 0.78 + r() * 0.12;
    const topo = new V(Math.cos(a) * d, h, Math.sin(a) * d);
    t.lamina(new V(Math.cos(a) * d * 0.25, 0.05, Math.sin(a) * d * 0.25), topo, 0.024, P.bush, P.leafLight);
    // a bola: raios curtos saindo do meio, cada um uma florzinha
    for (let k = 0; k < 15; k++) {
      const y = 1 - (k / 14) * 1.75, rr = Math.sqrt(Math.max(0, 1 - y * y)), b = k * 2.39996;
      const n = new V(Math.cos(b) * rr, y, Math.sin(b) * rr), p = topo.clone().addScaledVector(n, 0.1);
      const u = new V(0, 1, 0.01).cross(n).normalize().multiplyScalar(0.05), v = u.clone().cross(n).normalize().multiplyScalar(0.05);
      t.tri(p.clone().add(u), p.clone().addScaledVector(u, -0.6).add(v), p.clone().addScaledVector(u, -0.6).sub(v), 0xffffff, P.aeroVasoBranco, P.aeroVidro);
    }
  }
  return t.geo();
});

/**
 * AS TRÊS DE LONGE (a mais de ~70 m a planta tem seis pixels): a mesma silhueta e as mesmas cores com um quinto dos triângulos.
 * Quem troca é a avenida (`userData.longe`), pela distância do trecho: a foto é a mesma.
 */
const capimDeLonge = (): THREE.BufferGeometry => uma('capim-de-longe', () => {
  const t = new Tufo();
  for (let i = 0; i < 9; i++) { const a = i * 2.39996, f = 0.24 + 0.3 * Math.sqrt(i / 9); t.lamina(new V(Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06), new V(Math.cos(a) * f, 0.72 - f * 0.4, Math.sin(a) * f), 0.13, P.capimVerde, i % 3 ? P.leafLight : P.capimPalha); }
  for (let i = 0; i < 5; i++) { const a = i * 1.26, k = 0.2; t.fuso(new V(Math.cos(a) * k * 0.9, 0.68, Math.sin(a) * k * 0.9), new V(Math.cos(a) * k * 1.8, 1.02, Math.sin(a) * k * 1.8), 0.05, P.capimPluma, 0xffffff, 3, 0.45); }
  return t.geo();
});
const lavandaDeLonge = (): THREE.BufferGeometry => uma('lavanda-de-longe', () => {
  const t = new Tufo();
  for (let i = 0; i < 6; i++) { const a = i * 1.047; t.lamina(new V(0, 0, 0), new V(Math.cos(a) * 0.5, 0.36, Math.sin(a) * 0.5), 0.3, P.lavandaFolha, P.lavandaFolha, 0.94); }
  for (let i = 0; i < 7; i++) { const a = i * 2.39996, d = Math.sqrt(i / 7) * 0.4, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.94 - d * 0.55; t.fuso(new V(x * 0.8, h - 0.36, z * 0.8), new V(x * 1.12, h + 0.02, z * 1.12), 0.082, P.lavandaEspiga, P.lavandaEspiga, 3, 0.4); }
  return t.geo();
});
const agapantoDeLonge = (): THREE.BufferGeometry => uma('agapanto-de-longe', () => {
  const t = new Tufo();
  for (let i = 0; i < 6; i++) { const a = i * 1.047; t.lamina(new V(0, 0, 0), new V(Math.cos(a) * 0.46, 0.3, Math.sin(a) * 0.46), 0.22, P.leafDark, P.bush); }
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3, d = i ? 0.22 : 0.02, h = 0.8 + (i % 2) * 0.06, x = Math.cos(a) * d, z = Math.sin(a) * d; t.fuso(new V(x, h - 0.12, z), new V(x, h + 0.12, z), 0.12, P.aeroVasoBranco, 0xffffff, 4, 0.5); }
  return t.geo();
});

/** planta em faixa: um lote só, com o vento da cena; `escala` é a altura em metros */
function faixa(geo: THREE.BufferGeometry, deLonge: THREE.BufferGeometry, pes: readonly PeDePlanta[], vento: Vento, tons: readonly number[], nome: string): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = nome;
  const lote = new Lote(geo, vento.material(0xffffff, { corPorVertice: true }));
  const q = new THREE.Quaternion();
  pes.forEach((pe, i) => {
    const r = sorteio(1200 + Math.round((pe.semente ?? i) * 91));
    q.setFromAxisAngle(CIMA, r() * Math.PI * 2);
    const a = pe.escala ?? 1, l = a * (0.94 + r() * 0.2);
    lote.por(null, new V(pe.x, 0, pe.z), q, new V(l, a * (0.92 + r() * 0.16), l), tons[Math.floor(r() * tons.length)]);
  });
  lote.montar(g);
  // a de longe divide as mesmas matrizes e cores: é só outra geometria
  const perto = g.children[0] as THREE.InstancedMesh, longe = new THREE.InstancedMesh(deLonge, perto.material, 0);
  longe.instanceMatrix = perto.instanceMatrix;
  longe.instanceColor = perto.instanceColor;
  longe.count = perto.count;
  longe.visible = false;
  longe.name = `${nome}:longe`;
  g.add(longe);
  g.userData.aLonge = (sim: boolean): void => { perto.visible = !sim; longe.visible = sim; };
  g.traverse((o) => { o.userData.semSombra = true; });
  return g;
}

export const capimEmFaixa = (pes: readonly PeDePlanta[], vento: Vento): THREE.Group => faixa(capim(), capimDeLonge(), pes, vento, [0xffffff, 0xfff6e0, 0xf1f7e2], 'capim-em-faixa');
export const lavandaEmFaixa = (pes: readonly PeDePlanta[], vento: Vento): THREE.Group => faixa(lavanda(), lavandaDeLonge(), pes, vento, [0xffffff, 0xf0eaff, 0xffeefc], 'lavanda-em-faixa');
export const agapantoEmFaixa = (pes: readonly PeDePlanta[], vento: Vento): THREE.Group => faixa(agapanto(), agapantoDeLonge(), pes, vento, [0xffffff, 0xf4fbff], 'agapanto-em-faixa');

/** FOLHAGEM APARADA: folhinhas miúdas umas por cima das outras, com o vão escuro entre elas (quase branca: o verde é do material) */
export function folhagemAparada(lado = 0.9): THREE.CanvasTexture {
  return novaTextura(`folhagem-aparada:${lado}`, lado, (c, s) => {
    const r = sorteio(5150);
    c.fillStyle = '#a9b59c';
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      const x = r() * s, y = r() * s, g = r() * Math.PI, k = i / 900, l = 214 + k * 34 + r() * 8, t = s * (0.02 + r() * 0.011);
      c.fillStyle = `rgb(${l},${Math.min(255, l + 6)},${l - 16})`;
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
        if (x + dx < -9 || x + dx > s + 9 || y + dy < -9 || y + dy > s + 9) continue;
        c.beginPath();
        c.ellipse(x + dx, y + dy, t, t * 0.55, g, 0, 7);
        c.fill();
      }
    }
  }, 256);
}

/** a SEBE APARADA na régua: comprimento em X, o topo reto com a quina quebrada */
export function sebeAparada(comprimento: number, alto = 0.5, fundo = 0.55, cor: number = P.bush): THREE.Mesh {
  const m = comTextura(caixa(comprimento, alto, fundo, 0.06, 1), folhagemAparada(), cor);
  m.position.y = alto / 2 - 0.02;
  return m;
}

/** a BOLA de topiaria, com a mesma folhagem */
export function bolaAparada(raio = 0.45, cor: number = P.bush): THREE.Mesh {
  const m = comTextura(new THREE.IcosahedronGeometry(raio, 3), folhagemAparada(), cor);
  m.position.y = raio * 0.92;
  return m;
}

/** o material da folhagem para quem monta as sebes num lote (a via curva) */
export const materialDaSebe = (cor: number = P.bush): THREE.MeshToonMaterial => toon(cor, { mapa: folhagemAparada() });
