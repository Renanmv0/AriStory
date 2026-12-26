import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { CAMADA_DO_REFLEXO } from '../../core/espelhoDagua';
import { sorteio } from '../texturasDeChao';
import { juntas } from './kit';

/**
 * ================================================== AS NUVENS DO AEROPORTO
 *
 * Quem chega olhando avião olha para o céu, e ele era uma cor só. São nuvens fofas em lotes, em roda e bem longe: só as câmeras baixas (a estrada, a chegada, o banco do mirante) as veem.
 *
 * A LIÇÃO DA FRENTE DA CASA: nuvem na altura da câmera isométrica passa entre ela e a dupla. Aquela câmera fica a
 * 60 m de quem joga e corta o que está atrás dela; estas começam a 150 m, então nenhuma cai no quadro, em giro nenhum.
 *
 * A outra (`NuvensNaAgua`) é o contrário: só existe para o espelho d'água. Da câmera de sempre a lâmina olha
 * para um pedacinho do alto do céu, e é por ali que elas passam, devagar.
 */

/** bolotas numa malha só, a barriga chata; branca em cima e azulada embaixo (a cor nos vértices) */
let geometria: THREE.BufferGeometry | null = null;
function geoNuvem(): THREE.BufferGeometry {
  if (geometria) return geometria;
  const bolotas = [[0, 0.3, 0, 1.2], [1.25, 0.06, 0.25, 0.88], [-1.3, 0.02, -0.1, 0.94], [2.25, -0.18, 0.05, 0.58], [-2.35, -0.18, 0.1, 0.64], [0.55, 0.78, -0.25, 0.72], [-0.6, 0.6, 0.3, 0.7], [0.1, -0.02, 0.85, 0.74]] as const;
  const g = juntas(bolotas.map(([x, y, z, r]) => new THREE.SphereGeometry(r, 11, 8).scale(1, 0.8, 1).translate(x, y, z)));
  const p = g.attributes.position, cor = new Float32Array(p.count * 3), c = new THREE.Color(), baixo = new THREE.Color(P.nuvemPorBaixo), cima = new THREE.Color(P.nuvemPorCima);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < -0.32) p.setY(i, -0.32 + (y + 0.32) * 0.22);
    c.copy(baixo).lerp(cima, THREE.MathUtils.smoothstep(y, -0.55, 0.75)).toArray(cor, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  return (geometria = g);
}

/** sem névoa: a 200 m ela as apagaria (o tom do longe já vem na cor de cada uma) */
let pano: THREE.Material | null = null;
function material(): THREE.Material {
  if (pano) return pano;
  const m = toon(0xffffff, { corPorVertice: true, glow: 0.2 }).clone();
  m.fog = false;
  return (pano = m);
}

function lote(quantas: number): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(geoNuvem(), material(), quantas);
  m.name = 'nuvens-ao-longe';
  m.frustumCulled = false; // (em volta de quem olha)
  m.userData.semSombra = true;
  return m;
}

const eixo = new THREE.Object3D();

interface NuvemAoLonge { a: number; d: number; y: number; e: number; l: number; v: number }

export class NuvensAoLonge {
  readonly group = new THREE.Group();
  /** cinco fatias do horizonte, um lote cada: a que está fora da tela não é desenhada */
  private readonly fatias: Array<{ malha: THREE.InstancedMesh; nuvens: NuvemAoLonge[] }> = [];
  private static readonly POR_FATIA = 4;

  constructor(fatias = 5, semente = 4107) {
    const r = sorteio(semente), tom = new THREE.Color(), longe = new THREE.Color(P.nuvemLonge), perto = new THREE.Color(0xffffff);
    const { POR_FATIA } = NuvensAoLonge, quantas = fatias * POR_FATIA;
    this.group.name = 'nuvens-ao-longe';
    for (let f = 0; f < fatias; f++) {
      const malha = lote(POR_FATIA), nuvens: NuvemAoLonge[] = [];
      malha.frustumCulled = true;
      malha.layers.enable(CAMADA_DO_REFLEXO);
      for (let k = 0; k < POR_FATIA; k++) {
        // uma em cada pedaço do horizonte, umas rentes a ele e outras altas; a mais longe puxa para a cor do céu
        const i = f * POR_FATIA + k, afasta = r(), d = 165 + afasta * 130, sobe = i % 3 === 0 ? 0.055 + r() * 0.05 : 0.13 + r() * 0.2;
        nuvens.push({ a: ((i + 0.15 + r() * 0.7) / quantas) * Math.PI * 2, d, y: d * sobe, e: (5.2 + r() * 5.4) * (d / 200), l: 0.9 + r() * 0.7, v: (0.5 + r() * 0.6) / d });
        malha.setColorAt(k, tom.copy(perto).lerp(longe, afasta));
      }
      this.fatias.push({ malha, nuvens });
      this.group.add(malha);
    }
    this.update(0, 0, 0);
  }

  /** a roda acompanha quem olha (`x`, `z`): nuvem não tem paralaxe, e nunca se chega nela */
  update(dt: number, x: number, z: number): void {
    this.group.position.set(x, 0, z);
    for (const { malha, nuvens } of this.fatias) {
      nuvens.forEach((n, k) => {
        n.a += n.v * dt;
        eixo.position.set(Math.sin(n.a) * n.d, n.y, Math.cos(n.a) * n.d);
        eixo.rotation.set(0, n.a, 0);
        eixo.scale.set(n.e * n.l, n.e * 0.86, n.e);
        eixo.updateMatrix();
        malha.setMatrixAt(k, eixo.matrix);
      });
      malha.instanceMatrix.needsUpdate = true;
      malha.computeBoundingSphere();
    }
  }
}

/** as que passam no espelho d'água, da câmera de sempre (moram na camada do reflexo: na tela elas não existem) */
export class NuvensNaAgua {
  readonly malha: THREE.InstancedMesh;
  private readonly lista: Array<{ x: number; z: number; e: number; l: number; v: number }> = [];
  private static readonly ALTO = 58;
  private static readonly VAO = 74;

  constructor(private readonly agua: { x: number; z: number }, quantas = 8, semente = 919) {
    const r = sorteio(semente);
    this.malha = lote(quantas);
    this.malha.layers.set(CAMADA_DO_REFLEXO);
    for (let i = 0; i < quantas; i++) this.lista.push({ x: (i / quantas - 0.5) * NuvensNaAgua.VAO + r() * 4, z: -7 + r() * 14, e: 0.85 + r() * 0.8, l: 1 + r() * 0.5, v: 0.34 + r() * 0.16 });
  }

  /** `angulo` é o giro da isométrica: o pedaço de céu que a água mostra fica do outro lado dela, a 34° */
  update(dt: number, angulo: number): void {
    const { ALTO, VAO } = NuvensNaAgua, longe = ALTO * 1.48;
    this.malha.position.set(this.agua.x - Math.sin(angulo) * longe, ALTO, this.agua.z - Math.cos(angulo) * longe);
    this.malha.rotation.y = angulo;
    this.lista.forEach((n, i) => {
      n.x += n.v * dt;
      if (n.x > VAO / 2) n.x -= VAO;
      eixo.position.set(n.x, 0, n.z);
      eixo.rotation.set(0, 0, 0);
      eixo.scale.set(n.e * n.l, n.e * 0.8, n.e);
      eixo.updateMatrix();
      this.malha.setMatrixAt(i, eixo.matrix);
    });
    this.malha.instanceMatrix.needsUpdate = true;
  }
}
