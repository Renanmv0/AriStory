import * as THREE from 'three';
import { toon } from '../../../core/materials';
import { fundir, juntarPorCor } from '../../../world/fundir';
import { Bicho, type AreaDoBicho, type JeitoDoBicho, type PoseDoBicho } from '../Bicho';

/**
 * ====================================== O MOLDE DA TURMA DO AEROPORTO
 *
 * O Tião, a Agatha e a Dona Filó (`docs/VIAGEM-DOS-BEBITOS.md`) são bichos em pé, de tamanhos e
 * feitios bem diferentes, mas trabalham do mesmo jeito: têm um POSTO, uma pata que pega coisas e
 * uma cabeça que olha para quem chega. O que é comum mora aqui:
 *
 *  - o BRAÇO de dois ossos (ombro e cotovelo) que leva a pata a um PONTO (`levarMao`, a mesma conta
 *    da Tia Liz) ou balança solto;
 *  - a CABEÇA que persegue um alvo (`olhar.x`, `.y`, `.z`) sem estalo, e a piscada;
 *  - as ferramentas de montar: elipsoide, cápsula, tubo, o que POUSA na casca do crânio virado pela
 *    normal, e o REMENDO de pelo pintado nela (com a forma que se quiser).
 *
 * As medidas são em METROS do mundo (sem escala por fora). Cada um monta o corpo em `montar` e
 * chama `fechar(etiqueta)`: dá nome ao que se mexe e junta o resto (`fundir` e `juntarPorCor`).
 */

export interface Medidas {
  /** a altura do quadril (o comprimento da perna) e o afastamento das pernas */
  quadril: number;
  perna: number;
  /** o crânio: as meias-medidas, e a altura do meio dele */
  cranio: readonly [number, number, number];
  cabeca: readonly [number, number, number];
  /** o ombro (lado, altura, frente) e os dois ossos do braço */
  ombro: readonly [number, number, number];
  cima: number;
  baixo: number;
}

/** clareia (k > 1) ou escurece (k < 1) uma cor da paleta */
export function tom(cor: number, k: number): number {
  const c = new THREE.Color(cor);
  if (k >= 1) c.lerp(new THREE.Color(0xffffff), Math.min(1, k - 1)); else c.multiplyScalar(k);
  return c.getHex();
}

type Ponto = readonly [number, number, number];

/**
 * o PESCOÇO VIVO (a cegonha, o avestruz): um tubo que afina, refeito quando a cabeça muda de lugar. Vai da base (no
 * corpo) à nuca por uma curva de quatro pontos, e tem nome: a `fundir` não o junta.
 */
export class PescocoVivo {
  readonly malha: THREE.Mesh;
  private readonly curva = new THREE.CubicBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());
  private readonly antes = new THREE.Vector3(1e9, 0, 0);
  constructor(cor: number, private readonly raio: (u: number) => number, private readonly aneis = 18, private readonly lados = 16) {
    const g = new THREE.BufferGeometry(), n = (aneis + 1) * (lados + 1), id: number[] = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let i = 0; i < aneis; i++) for (let j = 0; j < lados; j++) { const a = i * (lados + 1) + j, b = a + lados + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setIndex(id); this.malha = new THREE.Mesh(g, toon(cor)); this.malha.name = 'pescoco'; this.malha.frustumCulled = false;
  }
  moldar(base: THREE.Vector3, sai: THREE.Vector3, chega: THREE.Vector3, nuca: THREE.Vector3): void {
    if (this.antes.distanceToSquared(nuca) < 1e-7) return; this.antes.copy(nuca);
    this.curva.v0.copy(base); this.curva.v1.copy(sai); this.curva.v2.copy(chega); this.curva.v3.copy(nuca);
    const pos = this.malha.geometry.attributes.position as THREE.BufferAttribute, nor = this.malha.geometry.attributes.normal as THREE.BufferAttribute;
    const p = new THREE.Vector3(), t = new THREE.Vector3(), x = new THREE.Vector3(1, 0, 0), n = new THREE.Vector3(); let k = 0;
    for (let i = 0; i <= this.aneis; i++) {
      const u = i / this.aneis; this.curva.getPoint(u, p); this.curva.getTangent(u, t); n.crossVectors(t, x).normalize(); const r = this.raio(u);
      for (let j = 0; j <= this.lados; j++) { const a = (j / this.lados) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.setXYZ(k, p.x + c * r, p.y + n.y * s * r, p.z + n.z * s * r); nor.setXYZ(k++, c, n.y * s, n.z * s); }
    }
    pos.needsUpdate = nor.needsUpdate = true;
  }
}

/** a CASCA de roupa: que pedaço do elipsoide ela cobre */
export interface Casca {
  /** de que altura a que altura (0 é o alto do elipsoide, π é o fundo) */
  de: number; ate: number;
  /** quanto maior que o corpo (um número, ou uma conta pela descida `k` e pelo ângulo) */
  folga: number | ((k: number, a: number) => number);
  /** a abertura da frente (meio ângulo), que pode mudar com a descida */
  abre?: number | ((k: number) => number);
  /** ou só um painel, de um ângulo a outro (0 é a frente, positivo é o `+X`) */
  painel?: readonly [number, number];
  uv?: number;
}

export abstract class Funcionario extends Bicho {
  protected readonly corpo = new THREE.Group();
  readonly cabeca = new THREE.Group();
  protected readonly pernas: THREE.Group[] = [];
  protected readonly bracos: THREE.Group[] = [];
  protected readonly antebracos: THREE.Group[] = [];
  /** onde a pata segura as coisas (0 = `−X`, a direita dele; 1 = `+X`) */
  readonly maos: THREE.Group[] = [];
  protected readonly olhos: THREE.Group[] = [];
  /** para onde a cabeça vai: `x` baixa, `y` vira, `z` tomba */
  protected readonly olhar = { x: 0, y: 0, z: 0 };
  protected pressaDoOlhar = 5;
  /** a pressa do corpo e dos braços (alta: a pose do quadro vale na hora, para a bicada acertar o botão) */
  protected pressaDoCorpo = 7;
  /** de olho fechado (a cena manda) */
  olhosFechados = false;
  /** o que cada pata AGARRA, num ponto do mundo que a cena mexe (a manete, o manche): ganha da tarefa */
  readonly agarra: [THREE.Vector3 | null, THREE.Vector3 | null] = [null, null];
  private readonly agarrado = [new THREE.Vector3(), new THREE.Vector3()];
  /** quanto o tronco dobra para a frente */
  protected dobra = 0;
  /** os braços soltos: o quanto cada um abre e avança (radianos), e o cotovelo */
  protected readonly solto = [{ x: 0, z: -0.16, c: -0.25 }, { x: 0, z: 0.16, c: -0.25 }];
  private readonly alvoDaMao: Array<THREE.Vector3 | null> = [null, null];
  private piscada = 2.4;
  protected relogio = 0;
  /** falando com a dupla: a cena liga, e o bicho larga o serviço */
  conversando = false;
  /** sentado (na poltrona do avião): as pernas vão para a frente */
  sentado = false;
  private readonly v = new THREE.Vector3();
  private readonly aprumados: Array<{ obj: THREE.Object3D; mao: 0 | 1; giro: THREE.Euler }> = [];
  private readonly qa = new THREE.Quaternion();
  private readonly qb = new THREE.Quaternion();

  constructor(area: AreaDoBicho, jeito: JeitoDoBicho, protected readonly m: Medidas) {
    super(area, { chanceDeSentar: 0, somCadaMin: 1e6, somCadaMax: 1e6, ...jeito });
    this.corpo.name = 'corpo'; this.cabeca.name = 'cabeca';
    this.group.add(this.corpo);
    this.cabeca.position.set(...m.cabeca);
    this.corpo.add(this.cabeca);
    for (const lado of [-1, 1] as const) {
      const perna = new THREE.Group(); perna.name = `perna-${lado}`; perna.position.set(lado * m.perna, m.quadril, 0); this.corpo.add(perna); this.pernas.push(perna);
      const braco = new THREE.Group(); braco.name = `braco-${lado}`; braco.position.set(lado * m.ombro[0], m.ombro[1], m.ombro[2]); this.corpo.add(braco); this.bracos.push(braco);
      const ante = new THREE.Group(); ante.name = `antebraco-${lado}`; ante.position.y = -m.cima; braco.add(ante); this.antebracos.push(ante);
      const mao = new THREE.Group(); mao.name = `mao-${lado}`; mao.position.y = -m.baixo; ante.add(mao); this.maos.push(mao);
    }
  }

  /** o fim da montagem: a sombra, a etiqueta e a junção */
  protected fechar(etiqueta: string): void {
    // (a `juntarPorCor` não entra em grupo com nome: cada parte que se mexe junta as cores dela)
    const partes: THREE.Group[] = []; this.group.traverse((o) => { if ((o as THREE.Group).isGroup && (o === this.group || o.name)) partes.push(o as THREE.Group); });
    for (const p of partes) juntarPorCor(p);
    fundir(this.group);
    this.prontoParaAparecer(etiqueta);
  }

  // ================================================================ as peças

  protected malha(pai: THREE.Object3D, geo: THREE.BufferGeometry, cor: number | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
    const m = new THREE.Mesh(geo, typeof cor === 'number' ? toon(cor) : cor); m.position.set(x, y, z); pai.add(m); return m;
  }
  protected esfera(pai: THREE.Object3D, cor: number | THREE.Material, sx: number, sy: number, sz: number, x = 0, y = 0, z = 0, seg = 18): THREE.Mesh {
    const m = this.malha(pai, new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.7))), cor, x, y, z); m.scale.set(sx, sy, sz); return m;
  }
  protected capsula(pai: THREE.Object3D, cor: number, r: number, comp: number, x = 0, y = 0, z = 0): THREE.Mesh {
    return this.malha(pai, new THREE.CapsuleGeometry(r, comp, 5, 14), cor, x, y, z);
  }
  protected tubo(pai: THREE.Object3D, cor: number, pontos: readonly Ponto[], raio: number, segs = 16, radial = 7): THREE.Mesh {
    return this.malha(pai, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map(([x, y, z]) => new THREE.Vector3(x, y, z))), segs, raio, radial, false), cor);
  }
  /** um ponto na casca de um elipsoide (a direção em ângulos: `ax` de lado, `ay` para cima) e a normal dele */
  protected naCasca(ax: number, ay: number, meias: Ponto = this.m.cranio): { p: THREE.Vector3; n: THREE.Vector3 } {
    const [cx, cy, cz] = meias;
    const p = new THREE.Vector3(Math.sin(ax) * Math.cos(ay) * cx, Math.sin(ay) * cy, Math.cos(ax) * Math.cos(ay) * cz);
    return { p, n: new THREE.Vector3(p.x / (cx * cx), p.y / (cy * cy), p.z / (cz * cz)).normalize() };
  }
  /** pousa `obj` na casca do crânio, virado para fora pela normal */
  protected pousar<T extends THREE.Object3D>(obj: T, ax: number, ay: number, fora = 0.001, pai: THREE.Object3D = this.cabeca, meias?: Ponto): T {
    const { p, n } = this.naCasca(ax, ay, meias);
    obj.position.copy(p).addScaledVector(n, fora); obj.lookAt(obj.position.clone().add(n)); pai.add(obj); return obj;
  }
  /**
   * um REMENDO pintado na casca (a mancha, a cara clara, o coração da coruja): a forma é `raio(a)`, em
   * radianos de casca para cada direção `a`, em volta do ponto (`ax`, `ay`)
   */
  protected remendo(ax: number, ay: number, raio: (a: number) => number, cor: number | THREE.Material, fora = 0.003, pai: THREE.Object3D = this.cabeca, meias?: Ponto, gomos = 40, beira = fora * 0.2): THREE.Mesh {
    const ANEIS = 6, pos: number[] = [], idx: number[] = [], nor: number[] = [];
    for (let i = 0; i <= ANEIS; i++) for (let k = 0; k <= gomos; k++) {
      const a = (k / gomos) * Math.PI * 2, r = raio(a) * (i / ANEIS);
      const { p, n } = this.naCasca(ax + Math.cos(a) * r, ay + Math.sin(a) * r, meias);
      p.addScaledVector(n, i === ANEIS ? beira : fora); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z);
      if (i < ANEIS && k < gomos) { const q = i * (gomos + 1) + k, b = q + gomos + 1; idx.push(q, b, q + 1, q + 1, b, b + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx);
    return this.malha(pai, g, cor);
  }
  /** o ponto da casca de roupa, no ângulo `a` e na descida `k` (0 a 1) */
  protected naRoupa(meias: Ponto, meio: number, c: Casca, k: number, a: number): THREE.Vector3 {
    const t = c.de + (c.ate - c.de) * k, f = typeof c.folga === 'number' ? c.folga : c.folga(k, a), s = Math.sin(t);
    return new THREE.Vector3(Math.sin(a) * s * meias[0] * f, meio + Math.cos(t) * meias[1] * (typeof c.folga === 'number' ? f : 1.03), Math.cos(a) * s * meias[2] * f);
  }
  /** a ROUPA de casca: um pano justo por cima do elipsoide, com a abertura da frente ou só um painel */
  protected casca(pai: THREE.Object3D, meias: Ponto, meio: number, c: Casca, cor: number | THREE.Material, colunas = 44, linhas = 12): THREE.Mesh {
    const pos: number[] = [], uv: number[] = [], id: number[] = [];
    for (let j = 0; j <= linhas; j++) {
      const k = j / linhas, ab = c.abre === undefined ? 0 : typeof c.abre === 'number' ? c.abre : c.abre(k), a0 = c.painel?.[0] ?? ab, a1 = c.painel?.[1] ?? Math.PI * 2 - ab;
      for (let i = 0; i <= colunas; i++) { const a = a0 + (a1 - a0) * i / colunas, p = this.naRoupa(meias, meio, c, k, a); pos.push(p.x, p.y, p.z); uv.push(a * (c.uv ?? 0.3), p.y); if (j < linhas && i < colunas) { const q = j * (colunas + 1) + i, b = q + colunas + 1; id.push(q, b, q + 1, q + 1, b, b + 1); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
    return this.malha(pai, g, typeof cor === 'number' ? toon(cor, { doubleSide: true }) : cor);
  }
  /** o OLHO colado na cara: o oval escuro, dois brilhos e, se quiser, os cílios */
  protected olho(lado: -1 | 1, ax: number, ay: number, l: number, a: number, op: { fora?: number; cilios?: number; cor?: number; contorno?: number } = {}): THREE.Group {
    const o = new THREE.Group(); o.name = `olho-${lado}`;
    const e = op.cor ?? 0x231c1c;
    if (op.contorno !== undefined) this.esfera(o, op.contorno, l * 1.2, a * 1.16, l * 0.2, 0, 0, 0, 18); // (o olho em cima de mancha escura)
    this.esfera(o, e, l, a, l * 0.3, 0, 0, 0, 16);
    this.esfera(o, 0xffffff, l * 0.36, l * 0.36, l * 0.14, lado * l * 0.28, a * 0.38, l * 0.24, 10);
    this.esfera(o, 0xffffff, l * 0.17, l * 0.17, l * 0.1, -lado * l * 0.3, -a * 0.34, l * 0.25, 8);
    for (let k = 0; k < (op.cilios ?? 0); k++) {
      const t = 0.35 + k * 0.42;
      this.tubo(o, e, [[lado * Math.cos(t) * l * 0.95, Math.sin(t) * a * 0.95, 0], [lado * Math.cos(t) * l * 1.35, Math.sin(t) * a * 1.25, l * 0.12], [lado * Math.cos(t - 0.1) * l * 1.62, Math.sin(t) * a * 1.62, l * 0.1]], l * 0.085, 6, 5);
    }
    this.pousar(o, lado * ax, ay, op.fora ?? 0.002); this.olhos.push(o); return o;
  }
  protected bochecha(lado: -1 | 1, ax: number, ay: number, r: number, fora = 0.003): void {
    const b = this.esfera(this.cabeca, 0xf5a3a6, r, r * 0.66, r * 0.16, 0, 0, 0, 12); this.pousar(b, lado * ax, ay, fora);
  }

  // ================================================================ mandar nele

  /** leva a pata `lado` (0 = a direita dele, `−X`; 1 = a esquerda) a um ponto no referencial do GRUPO dele; `null` solta o braço */
  levarMao(lado: 0 | 1, alvo: THREE.Vector3 | Ponto | null): void {
    this.alvoDaMao[lado] = alvo === null ? null : alvo instanceof THREE.Vector3 ? alvo : (this.alvoDaMao[lado] ?? new THREE.Vector3()).set(alvo[0], alvo[1], alvo[2]);
  }
  soltarAsMaos(): void { this.levarMao(0, null); this.levarMao(1, null); }

  /** o que a pata segura fica com o giro `giro` em relação ao CORPO, seja qual for o ângulo do braço (a cena pode mexer no `giro`) */
  protected aprumar(obj: THREE.Object3D, mao: 0 | 1, giro = new THREE.Euler()): THREE.Euler { this.aprumados.push({ obj, mao, giro }); return giro; }

  private braco(i: number, alvo: THREE.Vector3): { ox: number; oz: number; cx: number } {
    const L1 = this.m.cima, L2 = this.m.baixo, v = this.v.copy(alvo).sub(this.corpo.position).sub(this.bracos[i].position);
    const max = L1 + L2 - 0.004, min = Math.abs(L1 - L2) + 0.05; let D = v.length();
    if (D > max) { v.multiplyScalar(max / D); D = max; } if (D < min) { v.multiplyScalar(min / Math.max(D, 1e-4)); D = min; }
    const cx = -Math.acos(THREE.MathUtils.clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
    const vy = -L1 - L2 * Math.cos(cx), vz = -L2 * Math.sin(cx);
    const oz = Math.asin(THREE.MathUtils.clamp(-v.x / vy, -1, 1));
    let ox = Math.atan2(v.z, v.y) - Math.atan2(vz, vy * Math.cos(oz)); while (ox > Math.PI) ox -= Math.PI * 2; while (ox < -Math.PI) ox += Math.PI * 2;
    return { ox, oz, cx };
  }

  /** o que cada um faz neste quadro: mexe em `olhar`, `solto`, `dobra` e nas mãos */
  protected abstract trabalhar(dt: number, t: number, pose: PoseDoBicho): void;

  protected animar(dt: number, pose: PoseDoBicho): void {
    this.relogio += dt; const t = this.relogio; this.pressaDoCorpo = 7;
    this.olhar.x = Math.sin(t * 0.7) * 0.03; this.olhar.y = Math.sin(t * 0.37) * 0.1; this.olhar.z = Math.sin(t * 0.45) * 0.03;
    this.solto[0].x = this.solto[1].x = 0; this.solto[0].z = -0.16; this.solto[1].z = 0.16; this.solto[0].c = this.solto[1].c = -0.25; this.dobra = 0;
    const passo = pose.andando ? Math.sin(pose.fase * 9) : 0;
    if (pose.andando) { this.solto[0].x = -passo * 0.45; this.solto[1].x = passo * 0.45; }
    this.trabalhar(dt, t, pose); const k = Math.min(1, dt * this.pressaDoCorpo);
    this.agarra.forEach((p, i) => { if (p) this.levarMao(i as 0 | 1, this.group.worldToLocal(this.agarrado[i].copy(p))); });
    this.pernas.forEach((p, i) => { p.rotation.x += ((this.sentado ? -1.42 : (i ? -1 : 1) * passo * 0.55) - this.dobra - p.rotation.x) * Math.min(1, dt * Math.max(11, this.pressaDoCorpo)); });
    const d = this.corpo.rotation.x + (this.dobra - this.corpo.rotation.x) * k, h = this.m.quadril;
    this.corpo.rotation.x = d; this.corpo.position.set(0, h * (1 - Math.cos(d)) + (pose.andando ? Math.abs(Math.cos(pose.fase * 9)) * 0.022 : Math.sin(t * 2.1) * 0.003), -h * Math.sin(d));
    for (let i = 0; i < 2; i++) {
      const alvo = this.alvoDaMao[i], s = this.solto[i], r = alvo ? this.braco(i, alvo) : { ox: s.x, oz: s.z, cx: s.c }, b = this.bracos[i], a = this.antebracos[i];
      b.rotation.x += (r.ox - b.rotation.x) * k; b.rotation.z += (r.oz - b.rotation.z) * k; a.rotation.x += (r.cx - a.rotation.x) * k;
    }
    for (const { obj, mao, giro } of this.aprumados) obj.quaternion.copy(this.qa.copy(this.bracos[mao].quaternion).multiply(this.antebracos[mao].quaternion).invert().multiply(this.qb.setFromEuler(giro)));
    const q = Math.min(1, dt * this.pressaDoOlhar); const c = this.cabeca.rotation; c.x += (this.olhar.x - c.x) * q; c.y += (this.olhar.y - c.y) * q; c.z += (this.olhar.z - c.z) * q;
    this.piscada -= dt; if (this.piscada < 0) this.piscada = 2.2 + ((t * 7.3) % 3);
    for (const o of this.olhos) o.scale.y = this.olhosFechados || this.piscada < 0.13 ? 0.12 : 1;
  }
}
