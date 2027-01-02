import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AguaDoOfuro } from '../../../core/aguaDoOfuro';
import { brilhoEmLote, toon } from '../../../core/materials';
import { HOSPEDES, RAIOS, TINA } from '../../../minigames/ofuro';
import { PALETTE as P } from '../../../palette';
import { fundir, juntarCores } from '../../fundir';
import { por } from '../../moveisDaBoutique';
import { LoteVivo } from '../cachoeiraAcima/medidas';
import { PINTADA, tabua, tora, v3 } from '../kit';
import { bichinho } from './bichinhos';
import { FUNDO_DA_TINA, VIDRO, tinaDeHinoki } from './cenario';

/**
 * A TINA DO OFURÔ LOTADO na mata dos chalés (`docs/CHALES.md`): a mesma do minigame, em tamanho de resort, com dez hóspedes de
 * molho. Eles estão empilhados como a física os deixou; boiam de leve, um piscando de cada vez.
 */
const ESCALA = 0.45, NIVEL = 2.55;
/** quem está de molho: [tamanho, x, y, giro] (saiu da própria física) */
const PILHA: ReadonlyArray<readonly [number, number, number, number]> = [[7, 1.16, 0.84, 0], [6, -1.28, 0.72, 0.01], [4, -0.14, 1.19, 0.02], [5, 1.39, 2.27, 0.01], [3, -1.58, 1.82, -0.03], [2, 0.46, 1.79, -0.02], [1, -0.81, 1.59, -0.04], [0, 0.58, 2.32, 0.04], [0, -1.8, 2.4, 0.06], [1, 1.73, 3.08, -0.03]];

function placa(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200; const x = c.getContext('2d')!; x.fillStyle = `#${new THREE.Color(P.hinokiClaro).getHexString()}`; x.fillRect(0, 0, 320, 200); x.textAlign = 'center'; x.fillStyle = `#${new THREE.Color(P.ofuroPlaca).getHexString()}`;
  x.save(); x.translate(160, 84); x.rotate(-0.03); x.font = '900 68px Nunito, "Trebuchet MS", sans-serif'; x.fillText('LOTADO', 0, 0); x.restore(); x.font = '800 33px Nunito, "Trebuchet MS", sans-serif'; x.fillText('(cabe mais um)', 160, 148);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class OfuroLotadoNaMata {
  readonly group = new THREE.Group();
  private readonly agua = new AguaDoOfuro(TINA.meia, [FUNDO_DA_TINA + 0.02, VIDRO - 0.03], 40, { raso: P.ofuroAguaRasa, fundo: P.ofuroAguaFunda, luz: P.ofuroAguaLuz, espuma: P.ofuroEspuma });
  private readonly gente: Array<{ g: THREE.Group; aberto: THREE.Mesh; fechado: THREE.Mesh; y: number; a: number; i: number }> = [];
  private readonly vapor: LoteVivo; private readonly cor = new THREE.Color();
  private t = 0; private tranco = 0;

  constructor() {
    const g = this.group, pinta = PINTADA(), base = new THREE.Group(), tina = new THREE.Group(); g.userData.peca = 'ofuro-lotado'; g.name = 'ofuro-lotado';
    // o tabladinho, com um degrau na frente
    for (let i = 0; i < 6; i++) tabua(base, 2.62 - (i % 2) * 0.1, 0.08, 0.33, i % 3 === 1 ? P.chaleTabuaClara : P.chaleTabua, 0, 0.0, -0.74 + i * 0.345);
    // o poste da plaquinha: um tronquinho com a tábua pendurada
    tora(base, v3(1.98, -0.1, 0.35), v3(1.98, 1.72, 0.35), 0.065, P.chaleTora); tora(base, v3(1.98, 1.55, 0.35), v3(1.98, 1.55, 0.86), 0.04, P.chaleTora); g.add(fundir(juntarCores(base)));
    const tabuleta = new THREE.Group(); tabuleta.name = 'plaquinha'; tabuleta.position.set(1.98, 1.5, 0.62); tabua(tabuleta, 0.86, 0.54, 0.05, P.hinoki, 0, -0.36, 0); const papel = por(tabuleta, new THREE.PlaneGeometry(0.8, 0.5), toon(0xffffff, { mapa: placa(), decal: true }), 0, -0.36, 0.027); papel.userData.semSombra = true; for (const s of [-1, 1]) por(tabuleta, new THREE.CylinderGeometry(0.008, 0.008, 0.12, 5), P.ofuroCorda, s * 0.3, -0.04, 0); g.add(tabuleta);
    tina.scale.setScalar(ESCALA); tina.position.y = 0.16; g.add(tina); tina.add(fundir(juntarCores(tinaDeHinoki())), this.agua.grupo);
    PILHA.forEach(([n, x, y, a], i) => {
      const b = bichinho(HOSPEDES[n], 0.62), q = new THREE.Group(), r = RAIOS[n], corpo: THREE.BufferGeometry[] = [b.corpo]; for (const s of [-1, 1]) corpo.push(b.braco.clone().applyMatrix4(new THREE.Matrix4().compose(v3(s * b.ombro[0], b.ombro[1], b.ombro[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.4, 0, s * (b.repouso + 0.2))), v3(1, 1, 1))));
      const simples = (l: THREE.BufferGeometry[]): THREE.BufferGeometry[] => l.map((k) => { const m = k.index ? k.toNonIndexed() : k; for (const at of Object.keys(m.attributes)) if (!['position', 'normal', 'color'].includes(at)) m.deleteAttribute(at); return m; }); q.name = `de-molho-${HOSPEDES[n]}`; q.position.set(x, y, (1.25 - r) * 0.24); q.rotation.z = a; q.scale.setScalar(r);
      // (corpo e rosto numa malha só, uma de olho aberto e outra de olho fechado: um desenho por hóspede)
      const inteiro = (rosto: THREE.BufferGeometry): THREE.Mesh => { const m = new THREE.Mesh(mergeGeometries(simples([...corpo, rosto])), pinta); m.castShadow = m.receiveShadow = true; return m; }, aberto = inteiro(b.rosto[i % 3 ? 'feliz' : 'normal']), fechado = inteiro(b.rosto.sono); fechado.visible = false; q.add(aberto, fechado); tina.add(q); this.gente.push({ g: q, aberto, fechado, y, a, i });
    });
    this.vapor = new LoteVivo(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vaporClaro, 0.14), 9, { sombra: false, cor: true }); g.add(this.vapor.malha); this.update(0);
  }
  /** alguém chegou perto: todo mundo se sacode e a água balança */
  oi(): void { this.tranco = 1; }

  update(dt: number): void {
    this.t += dt; this.tranco = Math.max(0, this.tranco - dt * 0.7); const t = this.t, k = this.tranco, em = (x: number): number => NIVEL + Math.sin(x * 2.3 + t * 1.6) * (0.03 + k * 0.16) + Math.sin(x * 4.1 - t * 2.3) * (0.018 + k * 0.07); this.agua.quadro(em, dt, k * 0.6);
    for (const q of this.gente) { const s = Math.sin(t * 1.2 + q.i * 1.7), sono = q.i % 4 === 3 ? (t * 0.05 + q.i * 0.3) % 1 > 0.35 : (t * 0.23 + q.i * 0.31) % 1 > 0.965; q.g.position.y = q.y + s * 0.018 + k * Math.abs(Math.sin(t * 9 + q.i * 1.3)) * 0.12; q.g.rotation.z = q.a + Math.sin(t * 0.9 + q.i * 2.1) * 0.045 + k * Math.sin(t * 12 + q.i) * 0.1; q.fechado.visible = sono && k < 0.05; q.aberto.visible = !q.fechado.visible; }
    this.vapor.limpa(); for (let i = 0; i < 9; i++) { const f = (t * 0.13 + i * 0.111) % 1; this.vapor.por(-0.75 + ((i * 5) % 9) * 0.19 + Math.sin(t * 0.7 + i) * 0.06, 1.5 + f * 1.35, 0.05, 0, 0.45 + f * 0.8, 0, 0, undefined, undefined, this.cor.setScalar(Math.sin(f * Math.PI) * 0.5)); } this.vapor.fim();
  }
}
