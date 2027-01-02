import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AguaDoOfuro, ceuDoOfuro } from '../../core/aguaDoOfuro';
import { brilhoEmLote, toon } from '../../core/materials';
import { HOSPEDES, TINA } from '../../minigames/ofuro';
import { PALETTE as P } from '../../palette';
import { LoteVivo } from '../chales/cachoeiraAcima/medidas';
import { PINTADA, geoPedra, tabua } from '../chales/kit';
import { bichinhoSolto } from '../chales/ofuro/bichinhos';
import { BEIRA, CHAO_DE_BAIXO, CHAO_DE_CIMA, FUNDO_DA_TINA, VIDRO, lanternaDePapel, tinaDeHinoki } from '../chales/ofuro/cenario';
import { fundir, juntarCores } from '../fundir';
import { repintar } from '../halloween/repintar';
import { por } from '../moveisDaBoutique';
import { retratoDe } from '../retrato';
import { sorteio } from '../texturasDeChao';
import { CarpaDoCeu } from './carpaDoCeu';
import { doAvesso } from './cores';
import { gigante } from './mata';

/**
 * A VARANDA DO OFURÔ VAZIO (`docs/O-AVESSO.md`, §11): a mesma do Ofurô Lotado, do lado de lá. A tina está de PONTA-CABEÇA e quer ir
 * embora para cima: quatro cordas prendem ela no deque. A serra pende do teto do céu, as lanternas de papel são balões amarrados no chão.
 *
 * Tudo o que obedece à física da tina (a água, os hóspedes, os respingos, o vapor) mora em `virado`, que é ela girada meia volta: lá
 * dentro as contas são as do Lotado, sem mudar nada.
 */
/** onde fica o fundo da tina (que é o teto dela) */
export const TETO = 6.2;
const M = TINA.meia, H = TINA.alto;

/** a tinta dos hóspedes de lá: o vermelho e o azul trocam de lugar. Cada um continua diferente dos outros, e nenhum é da cor que se lembra */
export function tintaDoAvesso(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = geo.clone(), c = g.getAttribute('color'); if (!c) return g; const a = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) { const r = c.getX(i), v = c.getY(i), b = c.getZ(i), x = b * 0.9 + r * 0.1, y = v * 0.9 + Math.min(r, b) * 0.08, z = r * 0.94 + b * 0.12, m = (x + y + z) / 3, k = 1.45; a[i * 3] = THREE.MathUtils.clamp(m + (x - m) * k, 0, 1); a[i * 3 + 1] = THREE.MathUtils.clamp(m + (y - m) * k, 0, 1); a[i * 3 + 2] = THREE.MathUtils.clamp(m + (z - m) * k, 0, 1); } // (e um tanto mais vivos: a água roxa come a cor)
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export function hospedeDoAvesso(n: number, humor: Parameters<typeof bichinhoSolto>[2] = 'normal', abre = 0.15): THREE.Group { const g = bichinhoSolto(n, PINTADA(), humor, abre); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry = tintaDoAvesso(m.geometry); }); return g; }
export const retratoDoAvesso = (n: number): string => retratoDe(`vazio-${HOSPEDES[n]}`, () => hospedeDoAvesso(n), 0.12);
/** a tina repintada (em metros de jogo, com a boca em `y = TINA.alto`, como a de cá) */
export function tinaDoAvesso(): THREE.Group { const g = new THREE.Group().add(tinaDeHinoki()); repintar(g, doAvesso); return fundir(juntarCores(g)); }

export class CenarioDoVazio {
  readonly grupo = new THREE.Group(); readonly virado = new THREE.Group();
  readonly agua = new AguaDoOfuro(M, [FUNDO_DA_TINA + 0.02, VIDRO - 0.03], 84, { raso: P.avessoRioCrista, fundo: P.avessoRioMeio, luz: P.avessoBruma, espuma: P.avessoRioEspuma });
  /** quanto a tina subiu (0 no lugar) e o balanço dela (radianos) */
  voo = 0; balanco = 0;
  private vBalanco = 0; private t = 0;
  private readonly ceu: THREE.ShaderMaterial; private readonly carpa = new CarpaDoCeu();
  private readonly vapor: LoteVivo; private readonly balao: LoteVivo; private readonly halo: LoteVivo; private readonly estrelas: LoteVivo; private readonly cordas: LoteVivo;
  private readonly ceuCheio: ReadonlyArray<readonly [number, number, number, number]>;
  private readonly cor = new THREE.Color(); private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly a = new THREE.Vector3(); private readonly b = new THREE.Vector3(); private readonly s = new THREE.Vector3(); private readonly cima = new THREE.Vector3(0, 1, 0);
  private readonly baloes = [[-5.3, 5.5, 0], [-3.0, 4.7, 1], [3.05, 5.2, 2], [5.2, 4.4, 3]] as const;

  constructor() {
    const g = this.grupo, v = this.virado, rnd = sorteio(311), pinta = PINTADA(); g.name = 'varanda-do-vazio'; v.name = 'tina-virada'; v.rotation.z = Math.PI; g.add(v); v.add(tinaDoAvesso(), this.agua.grupo);
    const risco = (x: number, l: number): THREE.BufferGeometry => { const s = new THREE.Shape(); s.moveTo(x, 0.25); s.lineTo(x + l, 0.25); s.lineTo(x + l + 1.05, H - 0.2); s.lineTo(x + 1.05, H - 0.2); return new THREE.ShapeGeometry(s); };
    const vidro = por(v, mergeGeometries([risco(-1.75, 0.34), risco(-1.2, 0.1)]), toon(0xffffff, { opacity: 0.1, glow: 0.4 }), 0, 0, VIDRO + 0.01); vidro.renderOrder = 8; vidro.userData.semSombra = true; vidro.name = 'brilho-do-vidro';
    // o céu, a carpa, e a serra pendurada no alto dele
    this.ceu = ceuDoOfuro({ alto: P.avessoCeuAlto, meio: P.avessoCeu, baixo: P.avessoHorizonte, sol: P.avessoBruma, nuvem: P.avessoNevoa }, [90, 90]); const c = new THREE.Mesh(new THREE.PlaneGeometry(90, 50).translate(0, 8, 0), this.ceu); c.position.set(0, -3.5, -34); c.renderOrder = -5; c.userData.semSombra = true; g.add(c);
    const serra = (z: number, base: number, alto: number, cor: number, k: number): THREE.BufferGeometry => {
      const s = new THREE.Shape(); s.moveTo(-34, 30); for (let i = 0; i <= 120; i++) { const x = -34 + i * 0.567; s.lineTo(x, base - alto * (0.5 + 0.28 * Math.sin(x * 0.19 + k) + 0.17 * Math.sin(x * 0.43 + k * 2.1) + 0.06 * Math.sin(x * 1.3 + k * 5)) - 0.05 * Math.sin(x * 7.1 + k)); } s.lineTo(34, 30);
      const m = new THREE.ShapeGeometry(s).translate(0, 0, z), p = m.attributes.position, cs = new Float32Array(p.count * 3), a = new THREE.Color(cor), b = new THREE.Color(P.avessoCeuAlto), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, Math.min(0.6, Math.max(0, (p.getY(i) - base + alto * 0.5) * 0.14))); cs.set([q.r, q.g, q.b], i * 3); } m.setAttribute('color', new THREE.BufferAttribute(cs, 3)); m.deleteAttribute('uv'); return m;
    };
    const longe = por(g, mergeGeometries([serra(-30, 12.2, 5.6, P.avessoNevoa, 0.7), serra(-26, 12.6, 4.6, P.avessoRioFundo, 2.6), serra(-22, 12.6, 3.4, P.avessoCeuAlto, 5.1)]), toon(0xffffff, { corPorVertice: true })); longe.userData.semSombra = true; longe.name = 'serra';
    this.carpa.group.position.set(-9.2, 2.2, -24); this.carpa.group.scale.setScalar(2.5); this.carpa.group.lookAt(0, 3, 30); g.add(this.carpa.group);
    // o deque, a beira de pedra e o deque de baixo (os de cá, repintados)
    const chao = new THREE.Group(), tons = [P.ofuroDeque, P.ofuroDequeClaro, P.ofuroDeque, P.ofuroDequeEscuro]; for (let i = 0; i < 17; i++) tabua(chao, 21, 0.1, 0.375, tons[(i * 3) % 4], (i % 2) * 0.2, CHAO_DE_CIMA - 0.22, -4.2 + i * 0.385); for (let i = 0; i < 8; i++) tabua(chao, 21, 0.1, 0.4, tons[(i * 3 + 1) % 4], 0, CHAO_DE_BAIXO - 0.05, BEIRA + 0.5 + i * 0.41); tabua(chao, 21, 0.24, 0.14, P.ofuroDequeEscuro, 0, CHAO_DE_CIMA - 0.34, BEIRA + 0.02);
    for (const x of [-3.15, 3.15]) for (const z of [-0.9, 1.25]) { por(chao, new THREE.CylinderGeometry(0.07, 0.09, 0.5, 10), P.chaleTora, x, CHAO_DE_CIMA + 0.02, z); por(chao, new THREE.TorusGeometry(0.1, 0.035, 7, 16).rotateX(Math.PI / 2), P.ofuroCordaVermelha, x, CHAO_DE_CIMA + 0.1, z); } // (as estacas das cordas)
    const pedras: THREE.BufferGeometry[] = []; for (let i = 0; i < 108; i++) { const fila = i % 4, x = -8.2 + (i >> 2) * 0.62 + (fila % 2) * 0.31 + rnd() * 0.12; pedras.push(geoPedra(0.33 + rnd() * 0.09, i * 1.7, { achata: 0.82, musgo: fila === 3 ? 0.8 : 0.16 + rnd() * 0.3, detalhe: 2 }).translate(x, CHAO_DE_BAIXO + 0.2 + fila * 0.43, BEIRA - 0.02 - fila * 0.05)); }
    chao.add(new THREE.Mesh(junto(pedras), pinta)); const fora = new THREE.Group().add(chao); repintar(fora, doAvesso); g.add(fundir(juntarCores(fora)));
    // os cogumelos-árvore atrás do deque, com o forro aceso
    const chapeus = [P.avessoChapeu, P.avessoChapeuRosa, P.avessoChapeuAzul].map(gigante), acesos = [P.avessoAceso, P.avessoAcesoRosa, P.avessoAcesoAzul], corpos: THREE.BufferGeometry[] = [], forros: THREE.BufferGeometry[][] = [[], [], []];
    for (const [x, z, alto, k] of [[-4.7, -4.4, 3.0, 2], [-6.6, -4.8, 4.7, 0], [-9.0, -4.6, 3.6, 1], [4.5, -4.5, 3.5, 1], [6.7, -4.9, 4.9, 2], [9.0, -4.4, 3.2, 0], [-3.1, -5.4, 1.7, 1], [3.1, -5.2, 1.5, 0]] as const) { const e = new THREE.Matrix4().makeRotationY(x).scale(new THREE.Vector3(alto * 1.05, alto, alto * 1.05)).setPosition(x, CHAO_DE_CIMA - 0.3, z); corpos.push(chapeus[k].corpo.clone().applyMatrix4(e)); forros[k].push(chapeus[k].lamelas.clone().applyMatrix4(e)); }
    const mata = new THREE.Mesh(mergeGeometries(corpos), toon(0xffffff, { corPorVertice: true, glow: 0.06 })); mata.name = 'cogumelos-arvore'; mata.castShadow = mata.receiveShadow = true; g.add(mata); forros.forEach((f, k) => { const m = new THREE.Mesh(mergeGeometries(f), toon(acesos[k], { glow: 0.75 })); m.userData.semSombra = true; g.add(m); });
    // o que se mexe
    const quad = new THREE.PlaneGeometry(1, 1), papel = lanternaDePapel(), L = new THREE.Group().add(new THREE.Mesh(papel, pinta)); repintar(L, doAvesso);
    this.balao = new LoteVivo((L.children[0] as THREE.Mesh).geometry, toon(0xffffff, { corPorVertice: true, glow: 0.4 }), 4, { nome: 'lanternas-balao', sombra: false }); this.halo = new LoteVivo(quad, brilhoEmLote(0xffffff, 0.5), 14, { sombra: false, cor: true }); this.vapor = new LoteVivo(quad, brilhoEmLote(P.avessoBruma, 0.14), 16, { sombra: false, cor: true }); this.vapor.malha.renderOrder = 7; this.estrelas = new LoteVivo(quad, brilhoEmLote(P.avessoEstrela, 1), 90, { sombra: false, cor: true }); this.estrelas.malha.renderOrder = -4;
    this.cordas = new LoteVivo(new THREE.CylinderGeometry(1, 1, 1, 7), toon(P.esqLiga), 8, { nome: 'cordas', sombra: true }); g.add(this.balao.malha, this.halo.malha, this.estrelas.malha, this.cordas.malha); v.add(this.vapor.malha);
    this.ceuCheio = Array.from({ length: 90 }, () => [(rnd() - 0.5) * 44, -3 + rnd() * 12, 0.25 + Math.pow(rnd(), 4) * 0.7, rnd() * 6.28] as const); this.quadro(0, () => 1.5, 0);
  }
  /** um tranco de lado na tina inteira */
  empurrar(forca: number): void { this.vBalanco += forca; }
  private corda(a: THREE.Vector3, b: THREE.Vector3, r: number): void { const d = this.s.copy(b).sub(a), l = d.length(); this.q.setFromUnitVectors(this.cima, d.divideScalar(l || 1)); this.cordas.porMatriz(this.m.compose(a.add(b).multiplyScalar(0.5), this.q, this.s.set(r, l, r))); }

  quadro(dt: number, em: (x: number) => number, agito: number, aperto = 0): void {
    this.t += dt; const t = this.t, v = this.virado; for (let k = Math.ceil(dt * 120), h = dt / (k || 1); k > 0; k--) { this.vBalanco += (-34 * this.balanco - 3.4 * this.vBalanco) * h; this.balanco += this.vBalanco * h; }
    // (ela puxa as cordas para cima o tempo todo: sobe e desce um dedo)
    v.position.set(Math.sin(this.balanco) * -1.4, TETO + this.voo + Math.sin(t * 1.3) * 0.022, 0); v.rotation.z = Math.PI + this.balanco + Math.sin(t * 0.9) * 0.0035; v.updateMatrixWorld();
    this.ceu.uniforms.uTempo.value = t; this.agua.quadro(em, dt, agito); this.carpa.update(dt); this.carpa.group.position.x = Math.sin(t * 0.045 - 0.7) * 13; for (const l of [this.balao, this.halo, this.vapor, this.estrelas, this.cordas]) l.limpa();
    for (const s of [-1, 1]) for (const z of [-0.9, 1.25]) { this.a.set(s * (M + 0.16), H + 0.02, z).applyMatrix4(v.matrixWorld); this.corda(this.a, this.b.set(-s * 3.15, CHAO_DE_CIMA + 0.12, z), 0.028); }
    for (const [x, y, i] of this.baloes) { const b = Math.sin(t * 0.8 + i * 1.7) * 0.05, bx = x + Math.sin(t * 0.6 + i * 2.1) * 0.12, by = y + Math.sin(t * 0.9 + i) * 0.06; this.balao.por(bx, by, -1.9, t * 0.1 + i, 1, 0, b); this.halo.por(bx, by, -1.6, 0, 2.5, 0, 0, 2.5, 1, this.cor.setHex(P.avessoAceso).multiplyScalar(0.3 + Math.sin(t * 2.1 + i * 2.3) * 0.05)); this.corda(this.a.set(bx, by - 0.6, -1.9), this.b.set(x * 1.02, CHAO_DE_CIMA - 0.16, -1.9), 0.009); }
    for (const [x, y, k] of [[-6.6, 2.9, 0], [6.7, 3.0, 2], [4.5, 2.0, 1], [-4.7, 1.7, 2]] as const) this.halo.por(x, y, -4.2, 0, 3.0, 0, 0, 2.0, 1, this.cor.setHex([P.avessoAceso, P.avessoAcesoRosa, P.avessoAcesoAzul][k]).multiplyScalar(0.26 + Math.sin(t * 0.9 + k * 2) * 0.05));
    for (const [x, y, e, f] of this.ceuCheio) this.estrelas.por(x, y, -33, 0, e, 0, 0, e, 1, this.cor.setScalar(0.5 + 0.35 * Math.sin(t * (0.7 + (f % 1)) + f)));
    for (let i = 0; i < 16; i++) { const k = (t * 0.11 + i * 0.0625 + (i % 3) * 0.02) % 1, x = -1.7 + ((i * 7) % 16) * 0.227 + Math.sin(t * 0.5 + i) * 0.16, s = 0.7 + k * 1.5; this.vapor.por(x, em(x) + 0.1 + k * (1.4 + aperto), -0.7, 0, s, 0, 0, s * 1.15, 1, this.cor.setScalar(Math.sin(k * Math.PI) * (0.5 + aperto * 0.3))); }
    for (const l of [this.balao, this.halo, this.vapor, this.estrelas, this.cordas]) l.fim();
  }
}
const junto = (gs: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(gs.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'color'].includes(a)) n.deleteAttribute(a); return n; }));
