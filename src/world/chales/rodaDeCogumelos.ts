import * as THREE from 'three';
import { brilhoEmLote, flat, luzNoChao, toon } from '../../core/materials';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { ANEL, type CogumeloDaRoda } from './floresta';

/**
 * A LUZ DA RODA DE COGUMELOS da mata (`docs/O-AVESSO.md`, §3): os quinze cogumelos são os de sempre, da floresta; aqui mora a
 * casca acesa de cada um (o chapéu e as pintas), o brilho, a luz no chão e o pó de luz que sobe. Um por um, e cada um com a força
 * dele: os que a coleção acordou ficam acesos e respiram; a brincadeira de entrar na roda acende todos por um instante.
 *
 * Seis lotes, desligados enquanto não há nenhum aceso.
 */
const PO = 3;
export class RodaDeCogumelos {
  static readonly QUANTOS = 15;
  readonly group = new THREE.Group();
  /** quantos estão acordados (os primeiros da volta) */
  acordados = 0;
  /** a brincadeira: 0 nada, 1 todos acesos, um atrás do outro */
  brincando = 0;
  /** a travessia: 1 apaga todos e reacende de trás para a frente, e a cor de cada um vira a da passagem */
  passagem = 0; private readonly daPassagem = new THREE.Color(P.cogumeloAzul);
  corDaPassagem(c: number): void { this.daPassagem.setHex(c); for (const l of this.chapeus) { const m = l.material as THREE.MeshToonMaterial; m.color.setHex(c); m.emissive.setHex(c); } }
  /** quanto do clarão do chão aparece (a água aberta no meio apaga o dela) */ clarao = 1;
  /** (a Villa Koisa) só a luz, sem a casca do chapéu: os cogumelos da roda de lá são outros */
  soALuz(): void { for (const l of [...this.chapeus, this.pintas]) l.visible = false; }
  private readonly forca = new Float32Array(RodaDeCogumelos.QUANTOS);
  private readonly chapeus: THREE.InstancedMesh[];
  private readonly pintas: THREE.InstancedMesh; private readonly halos: THREE.InstancedMesh; private readonly chao: THREE.InstancedMesh; private readonly po: THREE.InstancedMesh;
  private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly p = new THREE.Vector3(); private readonly s = new THREE.Vector3(); private readonly cor = new THREE.Color();
  private readonly cores = [new THREE.Color(P.cogumeloAzul), new THREE.Color(P.cogumeloLilas)];
  private t = 0;

  /** `soBrilho`: a brincadeira de sempre, com o brilho de vaga-lume e mais nada (enquanto a Villa Koisa está guardada) */
  constructor(private readonly postos: readonly CogumeloDaRoda[], soBrilho = false) {
    const n = RodaDeCogumelos.QUANTOS, lote = (geo: THREE.BufferGeometry, mat: THREE.Material, quantos: number, ordem = 0): THREE.InstancedMesh => {
      const l = new THREE.InstancedMesh(geo, mat, quantos); l.frustumCulled = false; l.userData.semSombra = true; l.renderOrder = ordem; this.group.add(l); return l;
    };
    // (o chapéu de cada um tem a altura do que está embaixo: o vermelho é mais alto que o caramelo)
    const casca = new THREE.SphereGeometry(0.0875, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.46);
    this.chapeus = [P.cogumeloAzul, P.cogumeloLilas].map((c) => lote(casca, toon(c, { glow: 0.72 }).clone(), n));
    const bolinhas: THREE.BufferGeometry[] = []; for (const [a, b, r] of [[0, 0.16, 0.019], [1.1, 0.72, 0.014], [2.5, 0.64, 0.017], [3.7, 0.8, 0.013], [5.0, 0.62, 0.016]] as const) bolinhas.push(new THREE.SphereGeometry(r, 7, 5).translate(Math.cos(a) * Math.sin(b) * 0.088, Math.cos(b) * 0.088, Math.sin(a) * Math.sin(b) * 0.088));
    this.pintas = lote(mergeGeometries(bolinhas), flat(P.cogumeloPinta), n);
    this.chao = lote(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), luzNoChao(0xffffff, 0.5), n + 1, 3);
    this.halos = lote(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.75, 0.6), n, 4);
    this.po = lote(new THREE.PlaneGeometry(1, 1), brilhoEmLote(0xffffff, 0.9), n * PO, 5);
    if (soBrilho) { this.cores.forEach((c) => c.set(P.vagaLume)); for (const l of [...this.chapeus, this.pintas, this.chao, this.po]) l.visible = false; }
    this.group.name = 'luz-dos-cogumelos'; this.group.visible = false; this.escrever();
  }

  update(dt: number): void {
    const n = RodaDeCogumelos.QUANTOS; let algum = false; this.t += dt;
    for (let i = 0; i < n; i++) {
      const q = this.passagem, alvo = q > 0 ? THREE.MathUtils.clamp((q - 0.12) * 1.14 * (n + 2) - (n - 1 - i), 0, 1) : Math.max(i < this.acordados ? 1 : 0, THREE.MathUtils.clamp(this.brincando * (n + 2) - i, 0, 1));
      this.forca[i] += (alvo - this.forca[i]) * (1 - Math.exp(-dt * (alvo > this.forca[i] ? 5 : 2.6))); if (this.forca[i] < 0.004 && !alvo) this.forca[i] = 0; algum ||= this.forca[i] > 0;
    }
    this.group.visible = algum; if (algum) this.escrever();
  }

  private escrever(): void {
    const { m, q, p, s, cor } = this; let soma = 0; q.identity();
    this.postos.forEach((c, i) => {
      const f = this.forca[i], tom = i % 2, cheia = this.passagem > 0 ? this.daPassagem : this.cores[tom], alto = (c.tipo < 0.55 ? 0.95 : 0.7) * c.alto, respira = 0.86 + 0.14 * Math.sin(this.t * 1.5 - i * 0.84), y = -0.01 + 0.106 * c.e * c.alto; soma += f * respira;
      const liga = Math.min(1, f * 2.2), e = c.e * liga * 1.04 + 0.0001; q.setFromAxisAngle(CIMA, c.giro); m.compose(p.set(c.x, y, c.z), q, s.set(e, e * alto, e));
      this.chapeus[tom].setMatrixAt(i, m); this.chapeus[1 - tom].setMatrixAt(i, NADA); this.pintas.setMatrixAt(i, m);
      const h = (0.62 + 0.22 * c.e) * (0.9 + 0.1 * respira); this.halos.setMatrixAt(i, m.makeScale(h, h, h).setPosition(c.x, y + 0.05 * c.e, c.z)); this.halos.setColorAt(i, cor.copy(cheia).multiplyScalar(f * respira * 0.46));
      const r = 1.15 + c.e * 0.3; this.chao.setMatrixAt(i, m.makeScale(r, 1, r).setPosition(c.x, 0.022, c.z)); this.chao.setColorAt(i, cor.copy(cheia).multiplyScalar(f * respira * 0.34 * (this.passagem > 0 ? 0.62 : 1) * (0.35 + 0.65 * this.clarao)));
      for (let j = 0; j < PO; j++) {
        const k = (this.t * (0.16 + ((i * 7 + j * 3) % 5) * 0.018) + i * 0.37 + j / PO) % 1, a = i * 2.4 + j * 2.1 + k * 2.2, l = 0.05 + k * 0.14, t = 0.055 + ((i + j) % 3) * 0.016;
        this.po.setMatrixAt(i * PO + j, m.makeScale(t, t, t).setPosition(c.x + Math.cos(a) * l, y + 0.06 + k * 0.85, c.z + Math.sin(a) * l)); this.po.setColorAt(i * PO + j, cor.copy(cheia).lerp(BRANCO, 0.45).multiplyScalar(f * Math.sin(k * Math.PI)));
      }
    });
    // o clarão do meio da roda, que cresce com os acesos: é ele que se vê da trilha
    const n = RodaDeCogumelos.QUANTOS, k = soma / n, g = 3.4 + k * 2.2; this.chao.setMatrixAt(n, m.makeScale(g, 1, g).setPosition(ANEL.x, 0.018, ANEL.z)); this.chao.setColorAt(n, cor.copy(this.cores[0]).lerp(this.cores[1], 0.5 + 0.5 * Math.sin(this.t * 0.4)).multiplyScalar(this.clarao * k * k * 0.34));
    for (const l of [...this.chapeus, this.pintas, this.halos, this.chao, this.po]) { l.instanceMatrix.needsUpdate = true; if (l.instanceColor) l.instanceColor.needsUpdate = true; }
  }
}
const CIMA = new THREE.Vector3(0, 1, 0), BRANCO = new THREE.Color(0xffffff), NADA = new THREE.Matrix4().makeScale(0, 0, 0);
