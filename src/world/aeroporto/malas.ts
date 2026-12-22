import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { por, torneado, tubo } from '../moveisDaBoutique';
import { atlasDosAdesivos, casaDoAdesivo, type Adesivo } from './adesivos';
import { caixa, comTextura, haste, juntas, pronta, rolo } from './kit';
import { novaTextura, sorteio } from '../texturasDeChao';

/**
 * ================================================== AS MALAS DOS BEBITOS
 *
 * As duas são diferentes e as duas são cheias de adesivo (pedido do Renan, 2026-12-22):
 *
 *  - a do ARI é retrô: casco amarelo-manteiga de quina bem redonda, cantoneiras e duas
 *    cintas de couro caramelo com fivela dourada, alça de couro e um lacinho preto;
 *  - a do RENAN é de viagem de hoje: casco grafite com nervuras em pé, zíper e cantos
 *    verdes, trava de número e uma etiqueta comprida.
 *
 * A base (as rodinhas no chão) é `y = 0`, a frente é `+Z`, e o puxador (grupo `puxador`)
 * sobe até a mão. Os adesivos de cada mala são UMA malha, todos do mesmo atlas.
 */

/** o que a cena usa: o tamanho por fora e a altura da mão no puxador esticado */
export const MALA = { largura: 0.5, fundura: 0.3, alto: 0.74, punho: 1.0 } as const;
export type DonoDaMala = 'ari' | 'renan';

interface Colado { id: Adesivo; face: 'frente' | 'costas' | 'direita' | 'esquerda'; x: number; y: number; t: number; giro: number }

const DO_ARI: readonly Colado[] = [
  { id: 'pelusa', face: 'frente', x: -0.105, y: 0.52, t: 0.21, giro: -0.12 },
  { id: 'estrela-do-ari', face: 'frente', x: 0.11, y: 0.56, t: 0.18, giro: 0.2 },
  { id: 'nome-ari', face: 'frente', x: 0.075, y: 0.415, t: 0.2, giro: 0.06 },
  { id: 'arepa', face: 'frente', x: -0.115, y: 0.33, t: 0.17, giro: 0.14 },
  { id: 'venezuela', face: 'frente', x: 0.1, y: 0.27, t: 0.17, giro: -0.12 },
  { id: 'girassol', face: 'frente', x: -0.045, y: 0.19, t: 0.15, giro: 0 },
  { id: 'laco-preto', face: 'costas', x: 0.1, y: 0.54, t: 0.19, giro: 0.15 },
  { id: 'arara', face: 'costas', x: -0.1, y: 0.49, t: 0.22, giro: -0.1 },
  { id: 'roda-gigante', face: 'costas', x: 0.09, y: 0.33, t: 0.21, giro: 0.08 },
  { id: 'morango', face: 'costas', x: -0.11, y: 0.28, t: 0.16, giro: 0.2 },
  { id: 'a-mais-r', face: 'costas', x: 0.0, y: 0.18, t: 0.13, giro: -0.1 },
  { id: 'a-mais-r', face: 'direita', x: 0, y: 0.47, t: 0.16, giro: -0.15 },
  { id: 'bebito-air', face: 'direita', x: 0, y: 0.27, t: 0.15, giro: 0.1 },
  { id: 'morango', face: 'esquerda', x: 0, y: 0.5, t: 0.14, giro: 0.12 },
  { id: 'estrela-do-ari', face: 'esquerda', x: 0, y: 0.3, t: 0.14, giro: -0.2 },
];
const DO_RENAN: readonly Colado[] = [
  { id: 'bebito-mobile', face: 'frente', x: -0.085, y: 0.55, t: 0.23, giro: -0.08 },
  { id: 'sao-paulo', face: 'frente', x: 0.12, y: 0.52, t: 0.19, giro: 0.12 },
  { id: 'walter', face: 'frente', x: -0.11, y: 0.365, t: 0.19, giro: 0.1 },
  { id: 'ping-pong', face: 'frente', x: 0.085, y: 0.335, t: 0.19, giro: -0.14 },
  { id: 'brasil', face: 'frente', x: -0.09, y: 0.21, t: 0.16, giro: -0.1 },
  { id: 'pao-de-queijo', face: 'frente', x: 0.105, y: 0.185, t: 0.15, giro: 0.1 },
  { id: 'nome-renan', face: 'costas', x: 0.02, y: 0.56, t: 0.23, giro: 0.02 },
  { id: 'kuduro', face: 'costas', x: -0.1, y: 0.4, t: 0.2, giro: -0.12 },
  { id: 'patins', face: 'costas', x: 0.11, y: 0.38, t: 0.19, giro: 0.1 },
  { id: 'fragil', face: 'costas', x: 0.03, y: 0.22, t: 0.24, giro: -0.05 },
  { id: 'a-mais-r', face: 'direita', x: 0, y: 0.5, t: 0.15, giro: 0.12 },
  { id: 'roda-gigante', face: 'direita', x: 0, y: 0.3, t: 0.17, giro: -0.06 },
  { id: 'bebito-air', face: 'esquerda', x: 0, y: 0.48, t: 0.16, giro: -0.15 },
  { id: 'pelusa', face: 'esquerda', x: 0, y: 0.29, t: 0.15, giro: 0.1 },
];

let materialDosAdesivos: THREE.MeshToonMaterial | null = null;
function vinil(): THREE.MeshToonMaterial {
  if (!materialDosAdesivos) {
    materialDosAdesivos = toon(0xffffff, { mapa: atlasDosAdesivos() });
    materialDosAdesivos.alphaTest = 0.45;
  }
  return materialDosAdesivos;
}

/** os adesivos de uma mala numa malha: cada um um fio acima do anterior (um cobre a ponta do outro, como na vida) */
function adesivos(lista: readonly Colado[], meiaL: number, meiaP: number): THREE.Mesh {
  const geos = lista.map((a, i) => {
    const c = casaDoAdesivo(a.id);
    const geo = new THREE.PlaneGeometry(a.t, a.t);
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, c.u0 + uv.getX(k) * c.du, c.v0 + uv.getY(k) * c.dv);
    geo.rotateZ(a.giro);
    const fora = 0.004 + i * 0.0007;
    if (a.face === 'frente') geo.translate(a.x, a.y, meiaP + fora);
    else if (a.face === 'costas') { geo.translate(a.x, a.y, meiaP + fora); geo.rotateY(Math.PI); }
    else if (a.face === 'direita') { geo.translate(a.x, a.y, meiaL + fora); geo.rotateY(Math.PI / 2); }
    else { geo.translate(a.x, a.y, meiaL + fora); geo.rotateY(-Math.PI / 2); }
    return geo;
  });
  const m = new THREE.Mesh(juntas(geos), vinil());
  m.name = 'adesivos';
  m.userData.semSombra = true;
  return m;
}

/** o couro: poros e riscos de uso, quase branco */
export function couro(lado = 0.3): THREE.CanvasTexture {
  return novaTextura(`aero-couro:${lado}`, lado, (ctx, s) => {
    const rnd = sorteio(63);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = `rgba(70,34,10,${0.03 + rnd() * 0.06})`;
      ctx.beginPath(); ctx.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 7, 1.5 + rnd() * 5, rnd() * 3, 0, 7); ctx.fill();
    }
  }, 128);
}

function rodinhas(g: THREE.Group, meiaL: number, meiaP: number, cor: number): void {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (meiaL - 0.065), z = sz * (meiaP - 0.055);
    por(g, torneado([[0, 0.1], [0.034, 0.1], [0.03, 0.068], [0, 0.066]].reverse() as [number, number][], 10), cor, x, 0, z);
    por(g, caixa(0.052, 0.04, 0.03, 0.01, 1), cor, x, 0.055, z);
    for (const d of [-1, 1]) rolo(g, P.malaRoda, 0.03, 0.017, 'x', x + d * 0.018, 0.03, z, 12);
    rolo(g, P.aeroAluminio, 0.012, 0.06, 'x', x, 0.03, z, 8);
  }
}

/** o puxador telescópico: dois tubos em dois gomos e o punho; o grupo desce para dentro do casco */
function puxador(topo: number, z: number, corPunho: number): THREE.Group {
  const a = new THREE.Group();
  a.name = 'puxador';
  a.position.set(0, topo, z);
  const alto = MALA.punho - topo;
  for (const s of [-1, 1]) {
    haste(a, P.aeroAluminio, 0.013, alto * 0.55, s * 0.085, 0, 0, 8);
    haste(a, P.inox, 0.0095, alto * 0.5, s * 0.085, alto * 0.48, 0, 8);
    por(a, caixa(0.036, 0.016, 0.03, 0.005, 1), P.aeroGrafite, s * 0.085, 0.006, 0);
    por(a, caixa(0.03, 0.02, 0.026, 0.006, 1), P.aeroGrafite, s * 0.085, alto * 0.55, 0);
  }
  por(a, caixa(0.225, 0.042, 0.038, 0.018, 3), corPunho, 0, alto, 0);
  por(a, caixa(0.05, 0.014, 0.022, 0.006, 1), P.aeroAluminio, 0, alto + 0.022, 0);
  return a;
}

/** a etiqueta de bagagem presa na alça: o papel comprido com o código de barras */
export function etiquetaDeBagagem(cor: number): THREE.Group {
  const e = new THREE.Group();
  const papel = por(e, new THREE.BoxGeometry(0.052, 0.17, 0.004), 0xffffff, 0, -0.085, 0);
  papel.material = toon(P.aeroTaxi);
  por(e, new THREE.BoxGeometry(0.052, 0.03, 0.006), cor, 0, -0.03, 0);
  for (let i = 0; i < 6; i++) por(e, new THREE.BoxGeometry(0.036, i % 2 ? 0.004 : 0.009, 0.0064), P.aeroPreto, 0, -0.07 - i * 0.014, 0);
  return e;
}

function malaDoAri(): THREE.Group {
  const g = new THREE.Group();
  const { largura: L, fundura: F } = MALA;
  const y0 = 0.09, H = 0.6, yc = y0 + H / 2;
  const couroMapa = couro();
  const deCouro = (geo: THREE.BufferGeometry, x: number, y: number, z: number): THREE.Mesh => {
    const m = comTextura(geo, couroMapa, P.malaDoAriQuina);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  por(g, caixa(L, H, F, 0.085, 5), P.malaDoAri, 0, yc, 0);
  // a boca da mala: o aro dourado em volta, no meio da fundura
  por(g, caixa(L + 0.012, H + 0.012, 0.026, 0.09, 4), P.boutiqueOuro, 0, yc, 0);
  por(g, caixa(L + 0.016, H + 0.016, 0.008, 0.09, 4), P.malaDoAriQuina, 0, yc, 0);
  // as cantoneiras: a quina da própria mala, um fio maior e cortada (uma caixa macia em cada canto)
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const c = new THREE.SphereGeometry(0.098, 10, 8, 0, Math.PI / 2, 0, Math.PI / 2);
    // o oitavo de esfera nasce em −X/+Y/+Z: gira até a quina dele
    const m = deCouro(c, sx * (L / 2 - 0.088), yc + sy * (H / 2 - 0.088), sz * (F / 2 - 0.088));
    const alvo = new THREE.Vector3(sx, sy, sz).normalize();
    m.quaternion.setFromUnitVectors(new THREE.Vector3(-1, 1, 1).normalize(), alvo);
    // três rebites no couro
    const r = por(g, new THREE.SphereGeometry(0.008, 6, 5), P.boutiqueOuro);
    r.position.set(sx * (L / 2 - 0.088), yc + sy * (H / 2 - 0.088), sz * (F / 2 - 0.088)).addScaledVector(alvo, 0.099);
  }
  // as duas cintas de couro e as fivelas
  for (const sx of [-1, 1]) {
    deCouro(caixa(0.04, H + 0.022, F + 0.02, 0.09, 4), sx * 0.2, yc, 0).scale.x = 1;
    const fx = sx * 0.2, fy = yc + 0.12, fz = F / 2 + 0.014;
    for (const [w, h, dx, dy] of [[0.056, 0.009, 0, 0.026], [0.056, 0.009, 0, -0.026], [0.009, 0.06, 0.025, 0], [0.009, 0.06, -0.025, 0], [0.006, 0.05, 0, 0]] as const) {
      por(g, caixa(w, h, 0.01, 0.003, 1), P.boutiqueOuro, fx + dx, fy + dy, fz);
    }
  }
  rodinhas(g, L / 2, F / 2, P.malaDoAriQuina);
  // a alça de mão em arco, e o lacinho preto nela
  const topo = y0 + H;
  deCouro(tubo([[-0.085, topo, 0.06], [-0.075, topo + 0.036, 0.06], [0, topo + 0.05, 0.06], [0.075, topo + 0.036, 0.06], [0.085, topo, 0.06]], 0.013, 16, 8), 0, 0, 0);
  for (const s of [-1, 1]) por(g, caixa(0.032, 0.02, 0.04, 0.007, 1), P.boutiqueOuro, s * 0.085, topo + 0.006, 0.06);
  for (const s of [-1, 1]) {
    const aba = por(g, new THREE.SphereGeometry(1, 10, 8), P.aeroPreto, s * 0.036, topo + 0.066, 0.086);
    aba.scale.set(0.036, 0.024, 0.014); aba.rotation.z = s * 0.32;
    const fita = por(g, caixa(0.018, 0.058, 0.006, 0.002, 1), P.aeroPreto, s * 0.02, topo + 0.032, 0.09);
    fita.rotation.z = s * 0.36;
  }
  por(g, new THREE.SphereGeometry(0.015, 8, 6), P.aeroPreto, 0, topo + 0.066, 0.092);
  g.add(puxador(topo, -0.08, P.malaDoAriQuina));
  g.add(adesivos(DO_ARI.map((a) => ({ ...a, x: a.x * (a.face === 'frente' || a.face === 'costas' ? 0.86 : 1) })), L / 2 + 0.002, F / 2 + 0.002));
  return pronta(g, 'mala-do-ari');
}

function malaDoRenan(): THREE.Group {
  const g = new THREE.Group();
  const { largura: L, fundura: F } = MALA;
  const y0 = 0.09, H = 0.62, yc = y0 + H / 2;
  por(g, caixa(L, H, F, 0.06, 4), P.malaDoRenan, 0, yc, 0);
  // as nervuras em pé, na frente, nas costas e nos lados
  for (let i = 0; i < 7; i++) {
    const x = -0.168 + i * 0.056;
    por(g, caixa(0.026, H - 0.11, F + 0.014, 0.012, 2), P.malaDoRenan, x, yc, 0);
  }
  for (const z of [-0.085, 0, 0.085]) if (z) por(g, caixa(L + 0.012, H - 0.13, 0.03, 0.012, 2), P.malaDoRenan, 0, yc, z);
  // o zíper: a fita verde em volta e os dois cursores
  por(g, caixa(L + 0.01, H + 0.01, 0.03, 0.062, 4), P.aeroPreto, 0, yc, 0);
  por(g, caixa(L + 0.018, H + 0.018, 0.011, 0.065, 4), P.malaDoRenanQuina, 0, yc, 0);
  // os cantos de borracha verde
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const m = por(g, new THREE.SphereGeometry(0.069, 9, 7, 0, Math.PI / 2, 0, Math.PI / 2), P.malaDoRenanQuina,
      sx * (L / 2 - 0.06), yc + sy * (H / 2 - 0.06), sz * (F / 2 - 0.06));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(-1, 1, 1).normalize(), new THREE.Vector3(sx, sy, sz).normalize());
  }
  // a trava de número na lateral
  por(g, caixa(0.026, 0.11, 0.075, 0.01, 2), P.aeroGrafite, L / 2 + 0.012, yc + 0.02 + 0.2, 0);
  for (let i = 0; i < 3; i++) por(g, caixa(0.012, 0.016, 0.028, 0.004, 1), P.aeroAluminio, L / 2 + 0.024, yc + 0.2 + i * 0.022, 0);
  rodinhas(g, L / 2, F / 2, P.aeroGrafite);
  const topo = y0 + H;
  por(g, caixa(0.2, 0.024, 0.05, 0.012, 2), P.aeroGrafite, 0, topo + 0.024, 0.06);
  for (const s of [-1, 1]) por(g, caixa(0.03, 0.03, 0.052, 0.01, 2), P.aeroGrafite, s * 0.088, topo + 0.008, 0.06);
  // a etiqueta de nome pendurada: capinha verde
  const tira = por(g, caixa(0.05, 0.085, 0.01, 0.01, 2), P.malaDoRenanQuina, 0.07, topo - 0.035, F / 2 + 0.03);
  tira.rotation.z = 0.2;
  por(g, caixa(0.034, 0.045, 0.012, 0.004, 1), P.aeroTaxi, 0.068, topo - 0.042, F / 2 + 0.031).rotation.z = 0.2;
  g.add(puxador(topo, -0.085, P.aeroPreto));
  g.add(adesivos(DO_RENAN, L / 2 + 0.007, F / 2 + 0.008));
  return pronta(g, 'mala-do-renan');
}

export function mala(de: DonoDaMala): THREE.Group {
  return de === 'ari' ? malaDoAri() : malaDoRenan();
}
