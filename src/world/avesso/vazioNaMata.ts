import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AguaDoOfuro } from '../../core/aguaDoOfuro';
import { brilhoEmLote, toon } from '../../core/materials';
import { HOSPEDES, RAIOS, TINA } from '../../minigames/ofuro';
import { PALETTE as P } from '../../palette';
import { PINTADA, tabua, tora, v3 } from '../chales/kit';
import { LoteVivo } from '../chales/cachoeiraAcima/medidas';
import { bichinho } from '../chales/ofuro/bichinhos';
import { FUNDO_DA_TINA, VIDRO } from '../chales/ofuro/cenario';
import { fundir, juntarCores } from '../fundir';
import { repintar } from '../halloween/repintar';
import { por } from '../moveisDaBoutique';
import { doAvesso } from './cores';
import { tinaDoAvesso, tintaDoAvesso } from './ofuroVazio';

/**
 * A TINA DO OFURÔ VAZIO na mata da Villa Koisa, no lugar do Ofurô Lotado: de ponta-cabeça, meio metro acima do tablado, presa por quatro
 * cordas, com nove hóspedes encostados no fundo (que é o teto). A plaquinha diz VAZIO, e embaixo: (é mentira).
 */
const ESCALA = 0.45, NIVEL = 2.9, ALTO = 3.0;
const PILHA: ReadonlyArray<readonly [number, number, number, number]> = [[7, -1.16, 0.84, 0], [6, 1.28, 0.72, 0.01], [4, 0.14, 1.19, 0.02], [5, -1.39, 2.27, 0.01], [3, 1.58, 1.82, -0.03], [2, -0.46, 1.79, -0.02], [1, 0.81, 1.59, -0.04], [0, -0.58, 2.32, 0.04], [1, -1.73, 3.08, -0.03]];

function placa(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200; const x = c.getContext('2d')!; x.fillStyle = `#${new THREE.Color(P.avessoPapel).getHexString()}`; x.fillRect(0, 0, 320, 200); x.textAlign = 'center'; x.fillStyle = `#${new THREE.Color(P.avessoMadeira).getHexString()}`;
  x.save(); x.translate(160, 86); x.rotate(0.04); x.font = '900 74px Nunito, "Trebuchet MS", sans-serif'; x.fillText('VAZIO', 0, 0); x.restore(); x.font = '800 34px Nunito, "Trebuchet MS", sans-serif'; x.fillText('(é mentira)', 160, 150); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class OfuroVazioNaMata {
  readonly group = new THREE.Group(); private readonly tina = new THREE.Group();
  private readonly agua = new AguaDoOfuro(TINA.meia, [FUNDO_DA_TINA + 0.02, VIDRO - 0.03], 40, { raso: P.avessoRioCrista, fundo: P.avessoRioMeio, luz: P.avessoBruma, espuma: P.avessoRioEspuma });
  private readonly gente: Array<{ g: THREE.Group; aberto: THREE.Mesh; fechado: THREE.Mesh; y: number; a: number; i: number }> = [];
  private readonly vapor: LoteVivo; private readonly cordas: LoteVivo; private readonly cor = new THREE.Color(); private t = 0; private tranco = 0;
  private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly a = new THREE.Vector3(); private readonly b = new THREE.Vector3(); private readonly s = new THREE.Vector3(); private readonly cima = new THREE.Vector3(0, 1, 0);

  constructor() {
    const g = this.group, pinta = PINTADA(), base = new THREE.Group(), T = this.tina; g.name = 'ofuro-vazio'; g.userData.peca = 'ofuro-vazio';
    for (let i = 0; i < 6; i++) tabua(base, 2.62 - (i % 2) * 0.1, 0.08, 0.33, i % 3 === 1 ? P.chaleTabuaClara : P.chaleTabua, 0, 0.0, -0.74 + i * 0.345); tora(base, v3(1.98, -0.1, 0.35), v3(1.98, 1.72, 0.35), 0.065, P.chaleTora); tora(base, v3(1.98, 1.55, 0.35), v3(1.98, 1.55, 0.86), 0.04, P.chaleTora);
    for (const x of [-1.14, 1.14]) for (const z of [-0.5, 0.72]) por(base, new THREE.TorusGeometry(0.055, 0.02, 6, 14), P.ofuroCobre, x, 0.08, z); const fora = new THREE.Group().add(base); repintar(fora, doAvesso); g.add(fundir(juntarCores(fora)));
    const tabuleta = new THREE.Group(); tabuleta.name = 'plaquinha'; tabuleta.position.set(1.98, 1.5, 0.62); tabua(tabuleta, 0.86, 0.54, 0.05, P.avessoMadeira, 0, -0.36, 0); const papel = por(tabuleta, new THREE.PlaneGeometry(0.8, 0.5), toon(0xffffff, { mapa: placa(), decal: true }), 0, -0.36, 0.027); papel.userData.semSombra = true; for (const s of [-1, 1]) por(tabuleta, new THREE.CylinderGeometry(0.008, 0.008, 0.12, 5), P.esqLiga, s * 0.3, -0.04, 0); g.add(tabuleta);
    T.name = 'tina-virada'; T.scale.setScalar(ESCALA); T.rotation.z = Math.PI; g.add(T); T.add(tinaDoAvesso(), this.agua.grupo);
    const simples = (l: THREE.BufferGeometry[]): THREE.BufferGeometry[] => l.map((k) => { const m = k.index ? k.toNonIndexed() : k; for (const at of Object.keys(m.attributes)) if (!['position', 'normal', 'color'].includes(at)) m.deleteAttribute(at); return m; });
    PILHA.forEach(([n, x, y, a], i) => {
      const b = bichinho(HOSPEDES[n], 0.62), q = new THREE.Group(), r = RAIOS[n], corpo: THREE.BufferGeometry[] = [b.corpo]; for (const s of [-1, 1]) corpo.push(b.braco.clone().applyMatrix4(new THREE.Matrix4().compose(v3(s * b.ombro[0], b.ombro[1], b.ombro[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.4, 0, s * (b.repouso + 0.2))), v3(1, 1, 1))));
      q.name = `no-teto-${HOSPEDES[n]}`; q.position.set(x, y, (1.25 - r) * 0.24); q.rotation.z = Math.PI + a; q.scale.setScalar(r);
      const inteiro = (rosto: THREE.BufferGeometry): THREE.Mesh => { const m = new THREE.Mesh(tintaDoAvesso(mergeGeometries(simples([...corpo, rosto]))), pinta); m.castShadow = m.receiveShadow = true; return m; }, aberto = inteiro(b.rosto[i % 3 ? 'feliz' : 'normal']), fechado = inteiro(b.rosto.sono); fechado.visible = false; q.add(aberto, fechado); T.add(q); this.gente.push({ g: q, aberto, fechado, y, a: Math.PI + a, i });
    });
    this.vapor = new LoteVivo(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.avessoBruma, 0.14), 8, { sombra: false, cor: true }); this.cordas = new LoteVivo(new THREE.CylinderGeometry(1, 1, 1, 6), toon(P.esqLiga), 4, { nome: 'cordas' }); for (const l of [this.vapor, this.cordas]) { l.malha.frustumCulled = true; l.malha.boundingSphere = new THREE.Sphere(v3(0, 1.7, 0), 2.8); } g.add(this.vapor.malha, this.cordas.malha); this.update(0);
  }
  oi(): void { this.tranco = 1; }

  update(dt: number): void {
    this.t += dt; this.tranco = Math.max(0, this.tranco - dt * 0.7); const t = this.t, k = this.tranco, T = this.tina, em = (x: number): number => NIVEL + Math.sin(x * 2.3 + t * 1.6) * (0.03 + k * 0.16) + Math.sin(x * 4.1 - t * 2.3) * (0.018 + k * 0.07); this.agua.quadro(em, dt, k * 0.6);
    T.position.y = ALTO + Math.sin(t * 1.3) * 0.02; T.rotation.z = Math.PI + Math.sin(t * 0.9) * 0.008 + k * Math.sin(t * 7) * 0.03; T.updateMatrix(); this.cordas.limpa();
    for (const s of [-1, 1]) for (const z of [-0.5, 0.72]) { const a = this.a.set(-s * (TINA.meia + 0.16), TINA.alto + 0.02, z / ESCALA * 0.9).applyMatrix4(T.matrix), b = this.b.set(s * 1.14, 0.1, z), d = this.s.copy(b).sub(a), l = d.length(); this.q.setFromUnitVectors(this.cima, d.divideScalar(l)); this.cordas.porMatriz(this.m.compose(a.add(b).multiplyScalar(0.5), this.q, this.s.set(0.016, l, 0.016))); } this.cordas.fim();
    for (const q of this.gente) { const s = Math.sin(t * 1.2 + q.i * 1.7), sono = q.i % 4 === 3 ? (t * 0.05 + q.i * 0.3) % 1 > 0.35 : (t * 0.23 + q.i * 0.31) % 1 > 0.965; q.g.position.y = q.y + s * 0.018 + k * Math.abs(Math.sin(t * 9 + q.i * 1.3)) * 0.12; q.g.rotation.z = q.a + Math.sin(t * 0.9 + q.i * 2.1) * 0.045 + k * Math.sin(t * 12 + q.i) * 0.1; q.fechado.visible = sono && k < 0.05; q.aberto.visible = !q.fechado.visible; }
    this.vapor.limpa(); for (let i = 0; i < 8; i++) { const f = (t * 0.13 + i * 0.125) % 1; this.vapor.por(-0.75 + ((i * 5) % 8) * 0.2 + Math.sin(t * 0.7 + i) * 0.06, 1.5 - f * 1.25, 0.05, 0, 0.4 + f * 0.7, 0, 0, undefined, undefined, this.cor.setScalar(Math.sin(f * Math.PI) * 0.5)); } this.vapor.fim();
  }
}
