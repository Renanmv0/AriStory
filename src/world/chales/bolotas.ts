import * as THREE from 'three';
import { flat, polido, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir } from '../fundir';
import { por, torneado } from '../moveisDaBoutique';
import { coracao } from './construcao';
import { casca, corte, madeira, pintada, v3 } from './kit';

/**
 * AS BOLOTAS DO RIO: a cápsula da roda da sorte. É uma bolota de carvalho com o chapeuzinho que salta — boia, rola na
 * calha e tem um segredo dentro. E o que a roda come e o que ela devolve: a FICHA de madeira (um corte de galho com o
 * coração entalhado) e a MOEDINHA de cobre dos repetidos (com a pata do castor).
 *
 * As medidas são em unidades da bolota (o corpo tem raio 1); no mundo ela tem `RAIO_DA_BOLOTA`.
 */
export const RAIO_DA_BOLOTA = 0.17;

const CORPO: ReadonlyArray<readonly [number, number]> = [[0.0001, -1.32], [0.07, -1.27], [0.2, -1.17], [0.46, -1.0], [0.72, -0.74], [0.9, -0.4], [0.97, -0.06], [0.93, 0.16]];
/** o corpo, com o biquinho embaixo */
export const corpoDaBolota = (gomos = 28): THREE.BufferGeometry => torneado(CORPO, gomos);

/** o CHAPÉU: a cúpula de escamas em losango, com a aba virada para dentro e o cabinho torto (origem na borda) */
export function chapeuDaBolota(gomos = 44, aneis = 15): THREE.BufferGeometry {
  const perfil = new THREE.SplineCurve([[0.9, 0.02], [1.08, -0.03], [1.17, 0.1], [1.13, 0.34], [0.95, 0.6], [0.62, 0.8], [0.26, 0.9], [0.0001, 0.92]].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(aneis);
  const g = torneado(perfil.map((q) => [Math.max(0.0001, q.x), q.y] as const), gomos), p = g.attributes.position as THREE.BufferAttribute, cor = new Float32Array(p.count * 3), a = new THREE.Color(P.bolotaChapeu), b = new THREE.Color(P.bolotaChapeuClaro), k = new THREE.Color(), escamas = Math.round(gomos / 4);
  // as escamas: a cada fiada elas andam meia, e a ponta de cada uma levanta e clareia
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), giro = Math.atan2(z, x), fiada = y * 5.2, n = Math.floor(fiada), f = fiada - n, onda = 0.5 + 0.5 * Math.cos(giro * escamas + (n % 2) * Math.PI), alto = y > 0.04 && y < 0.86 ? Math.max(0, onda * 1.25 - f * 0.9) : 0, q = 1 + alto * 0.075;
    p.setXYZ(i, x * q, y * (1 + alto * 0.02), z * q); k.copy(a).lerp(b, alto * 0.95); cor.set([k.r, k.g, k.b], i * 3);
  }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  return g;
}
const cabinho = (): THREE.BufferGeometry => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0, 0.84, 0), v3(0.02, 1.06, 0.02), v3(0.12, 1.24, 0.03)]), 6, 0.095, 7);
const PINTADO = (): THREE.MeshToonMaterial => toon(0xffffff, { corPorVertice: true });

/** as cores das bolotas que ficam boiando no rio */
export const CORES_DAS_BOLOTAS = [P.bolotaCoral, P.bolotaAzul, P.bolotaAmarela, P.bolotaVerde, P.bolotaLilas, P.bolotaMenta] as const;

/** um lote de bolotas inteiras: o corpo tingido por cópia e o chapéu, com a mesma matriz */
export class LoteDeBolotas {
  readonly grupo = new THREE.Group();
  private readonly corpos: THREE.InstancedMesh;
  private readonly chapeus: THREE.InstancedMesh;
  constructor(readonly quantas: number, cores: readonly number[] = CORES_DAS_BOLOTAS) {
    this.corpos = new THREE.InstancedMesh(corpoDaBolota(14), toon(0xffffff), quantas); this.chapeus = new THREE.InstancedMesh(chapeuDaBolota(20, 8), PINTADO(), quantas);
    const c = new THREE.Color();
    for (let i = 0; i < quantas; i++) this.corpos.setColorAt(i, c.set(cores[i % cores.length]));
    for (const m of [this.corpos, this.chapeus]) { m.frustumCulled = false; m.castShadow = true; this.grupo.add(m); }
    this.grupo.name = 'bolotas-boiando';
  }
  por(i: number, m: THREE.Matrix4): void { this.corpos.setMatrixAt(i, m); this.chapeus.setMatrixAt(i, m); }
  pronto(): void { this.corpos.instanceMatrix.needsUpdate = true; this.chapeus.instanceMatrix.needsUpdate = true; }
}

/**
 * A BOLOTA DA VEZ, de perto: o corpo laqueado (a cor muda no caminho), o aro de metal, e o chapéu que salta. O quadro
 * dela é o meio do corpo; `abrir(k)` de 0 a 1 levanta o chapéu com a volta, e a luz sai pela boca.
 */
export class BolotaDaVez {
  readonly group = new THREE.Group();
  /** o que gira, treme e achata (o `group` só diz onde ela está) */
  readonly miolo = new THREE.Group();
  readonly chapeu = new THREE.Group();
  private readonly laca = polido(P.bolotaCrua, { brilho: 0.42 }).clone();
  private readonly metal = polido(P.chaveiroAco, { brilho: 0.5 }).clone();
  private readonly fresta = flat(P.chaveiroOuroClaro).clone();
  private readonly luz: THREE.Mesh;
  constructor() {
    const e = RAIO_DA_BOLOTA, m = this.miolo;
    this.group.name = 'bolota-da-vez'; this.chapeu.name = 'chapeu'; m.scale.setScalar(e); this.group.add(m);
    por(m, corpoDaBolota(36), this.laca).name = 'corpo';
    // (a boca por dentro: escura, um dedo abaixo da borda)
    por(m, new THREE.CylinderGeometry(0.88, 0.6, 0.3, 24, 1, true), madeira(P.chaleSombraQueimada)).material = madeira(P.chaleSombraQueimada);
    por(m, new THREE.CircleGeometry(0.86, 24).rotateX(-Math.PI / 2), P.chaleSombraQueimada, 0, 0.02, 0);
    por(m, torneado([[0.94, 0.02], [1.02, 0.04], [1.04, 0.1], [1.02, 0.17], [0.93, 0.19]], 36), this.metal).name = 'aro';
    this.luz = por(m, new THREE.CylinderGeometry(0.985, 0.985, 0.05, 28, 1, true), this.fresta, 0, 0.195, 0); this.luz.name = 'fresta'; this.luz.visible = false;
    const c = this.chapeu; c.position.y = 0.17; por(c, chapeuDaBolota(), PINTADO()); por(c, cabinho(), P.bolotaChapeu); por(c, new THREE.CircleGeometry(0.98, 28).rotateX(Math.PI / 2), P.chaleSombraQueimada, 0, 0.06, 0); m.add(c);
    this.group.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
    this.group.visible = false;
  }
  cor(laca: THREE.Color | number, metal: THREE.Color | number, brilho = 0): void { this.laca.color.set(laca); this.laca.emissive.set(laca); this.laca.emissiveIntensity = 0.16 + brilho * 0.5; this.metal.color.set(metal); this.metal.emissive.set(metal); this.metal.emissiveIntensity = 0.16 + brilho * 0.4; }
  /** a luz na fresta antes de abrir (0 a 1) */
  vazar(k: number, cor: number): void { this.luz.visible = k > 0.01; this.fresta.color.set(cor); this.luz.scale.set(1 + k * 0.07, 0.4 + k * 1.5, 1 + k * 0.07); this.chapeu.position.y = 0.17 + k * 0.07; }
  fechar(): void { this.vazar(0, P.chaveiroOuroClaro); this.chapeu.position.set(0, 0.17, 0); this.chapeu.rotation.set(0, 0, 0); this.chapeu.visible = true; this.miolo.scale.setScalar(RAIO_DA_BOLOTA); this.miolo.rotation.set(0, 0, 0); this.miolo.position.set(0, 0, 0); }
}

/** o DISCO com alguma coisa em relevo dos dois lados */
export function disco(r: number, grosso: number, tampa: THREE.Material, beira: THREE.Material, desenho: (lado: 1 | -1) => THREE.Object3D): THREE.Group {
  const g = new THREE.Group();
  por(g, new THREE.CylinderGeometry(r, r, grosso, 28, 1, true).rotateX(Math.PI / 2), beira);
  for (const s of [1, -1] as const) { const f = por(g, new THREE.CircleGeometry(r, 28), tampa, 0, 0, s * grosso / 2); if (s < 0) f.rotation.y = Math.PI; const d = desenho(s); d.position.z += s * grosso / 2; if (s < 0) d.rotation.y = Math.PI; g.add(d); }
  return g;
}

/** a FICHA: um corte de galho, com a casca na beira, os anéis e o coração (em pé, de frente para `+Z`) */
export function fichaDeMadeira(r = 0.105): THREE.Group {
  const g = disco(r, r * 0.36, corte(), casca(P.casaca), () => { const q = new THREE.Group(); por(q, coracao(r * 0.52, r * 0.1), P.chalePortaVermelha, 0, -r * 0.04, -r * 0.03); return q; });
  g.name = 'ficha'; return fundir(g);
}

/** a MOEDINHA de cobre: a borda em cordão e a pata do castor em relevo */
export function moedinhaDoRio(r = 0.1): THREE.Group {
  const claro = polido(P.moedinhaDoRioClara, { brilho: 0.4 }), cobre = polido(P.moedinhaDoRio, { brilho: 0.4 });
  const g = disco(r, r * 0.26, cobre, claro, () => { const q = new THREE.Group(); por(q, new THREE.TorusGeometry(r * 0.88, r * 0.1, 7, 28), claro); por(q, new THREE.SphereGeometry(r * 0.3, 14, 9).scale(1.1, 0.9, 0.35), claro, 0, -r * 0.2, 0); for (const [x, y] of [[-0.42, 0.12], [-0.17, 0.36], [0.17, 0.36], [0.42, 0.12]] as const) por(q, new THREE.SphereGeometry(r * 0.13, 10, 7).scale(0.9, 1.25, 0.4), claro, x * r, y * r, 0); return q; });
  g.name = 'moedinha'; return fundir(g);
}
void pintada;
