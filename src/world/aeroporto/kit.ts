import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { juntarPorCor } from '../fundir';
import { uvEmMetros, uvEmMetrosPorTriangulo } from '../acabamento';
import { por } from '../moveisDaBoutique';

/**
 * O KIT MIÚDO DO AEROPORTO: caixa macia de quina bem redonda, cilindro posto, a tela
 * impressa, a chapa com textura em metros e o fecho da peça (a etiqueta e a junção das
 * cores lisas numa malha só — ver `world/fundir.ts`).
 */

/** caixa de quina redonda; `gomos` é quantos degraus a quina tem */
export function caixa(l: number, a: number, p: number, raio = 0.03, gomos = 2): THREE.BufferGeometry {
  return new RoundedBoxGeometry(l, a, p, gomos, Math.min(raio, l / 2 - 0.001, a / 2 - 0.001, p / 2 - 0.001));
}

/** cilindro em pé com a base em `y` */
export function haste(pai: THREE.Object3D, mat: THREE.Material | number, r: number, alto: number, x: number, y: number, z: number, gomos = 12, r2 = r): THREE.Mesh {
  return por(pai, new THREE.CylinderGeometry(r2, r, alto, gomos), mat, x, y + alto / 2, z);
}

/** cilindro deitado: `eixo` é a direção do comprimento */
export function rolo(pai: THREE.Object3D, mat: THREE.Material | number, r: number, comprimento: number, eixo: 'x' | 'z', x: number, y: number, z: number, gomos = 12): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(r, r, comprimento, gomos);
  if (eixo === 'x') geo.rotateZ(Math.PI / 2); else geo.rotateX(Math.PI / 2);
  return por(pai, geo, mat, x, y, z);
}

/** a caixa com a textura em METROS (o grão do mesmo tamanho na peça grande e na pequena) */
export function comTextura(geo: THREE.BufferGeometry, mapa: THREE.Texture, cor: number): THREE.Mesh {
  let g = geo;
  if (geo instanceof THREE.BoxGeometry) uvEmMetros(geo); else g = uvEmMetrosPorTriangulo(geo);
  return new THREE.Mesh(g, toon(cor, { mapa }));
}

/** a impressão (placa, tela, cartaz) num plano olhando para `+Z`; `acesa` brilha por conta própria */
export function impressa(pai: THREE.Object3D, mapa: THREE.Texture, l: number, a: number, x: number, y: number, z: number, giroY = 0): THREE.Mesh {
  const m = por(pai, new THREE.PlaneGeometry(l, a), toon(0xffffff, { mapa }), x, y, z);
  m.rotation.y = giroY;
  return m;
}

const telas = new Map<string, THREE.MeshBasicMaterial>();
/** o material de uma tela ACESA: a imagem sem luz nem sombra por cima (tela não escurece na sombra) */
export function telaAcesa(mapa: THREE.Texture): THREE.MeshBasicMaterial {
  let m = telas.get(mapa.uuid);
  if (!m) telas.set(mapa.uuid, m = new THREE.MeshBasicMaterial({ map: mapa, fog: true }));
  return m;
}

export function tela(pai: THREE.Object3D, mapa: THREE.Texture, l: number, a: number, x: number, y: number, z: number, giroY = 0, giroX = 0): THREE.Mesh {
  const m = por(pai, new THREE.PlaneGeometry(l, a), telaAcesa(mapa), x, y, z);
  m.rotation.order = 'YXZ';
  m.rotation.set(giroX, giroY, 0);
  m.userData.semSombra = true;
  return m;
}

/** o VIDRO do terminal: quase nada de cor, sem gravar profundidade (o que está atrás continua aparecendo) */
let vidroMat: THREE.MeshToonMaterial | null = null;
export function vidro(cor: number, opacidade = 0.22): THREE.MeshToonMaterial {
  if (vidroMat && vidroMat.color.getHex() === cor && vidroMat.opacity === opacidade) return vidroMat;
  const m = toon(cor, { opacity: opacidade, doubleSide: true });
  m.depthWrite = false;
  vidroMat = m;
  return m;
}

/** junta geometrias soltas numa só (sem índice, com os mesmos atributos) */
export function juntas(lista: readonly THREE.BufferGeometry[]): THREE.BufferGeometry {
  const planas = lista.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const a of Object.keys(n.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'uv') n.deleteAttribute(a);
    return n;
  });
  return mergeGeometries(planas) ?? planas[0];
}

/** fecha a peça: a etiqueta e as cores lisas numa malha só */
export function pronta<T extends THREE.Group>(g: T, nome: string): T {
  g.userData.peca = nome;
  juntarPorCor(g);
  return g;
}
