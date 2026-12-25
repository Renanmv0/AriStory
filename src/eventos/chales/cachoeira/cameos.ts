import * as THREE from 'three';
import { brilhoEmLote, luzNoChao, toon } from '../../../core/materials';
import { Aquino } from '../../../entities/bichos/chales/Aquino';
import { Castor, FICHA_DO_GRAVETINHO } from '../../../entities/bichos/chales/Castor';
import { PALETTE as P } from '../../../palette';
import { PINTADA, geoPedra, pintada, tabua } from '../../../world/chales/kit';
import { DEGRAU } from '../../../world/chales/cachoeiraAcima/medidas';
import { fundir } from '../../../world/fundir';
import { Particulas } from '../../../world/particulas';

/**
 * QUEM SE VÊ PELO CAMINHO (só na primeira volta da subida, cada um na altura dele): o Gravetinho com a placa de até onde ele
 * já veio, o Seu Aquino torcendo de terno, e uma pedra vazia com uma luzinha acesa e uma xícara quente do lado. Essa última
 * é a PISTA do hóspede do último chalé: ninguém explica (decisão do Renan: "não vamos revelar, só num grande momento").
 * A marca dele (a luzinha e a xícara) é PROVISÓRIA, até o Renan escolher.
 */
export const ALTURA_DO_GRAVETINHO = 12, ALTURA_DO_AQUINO = 26, ALTURA_DA_PISTA = 35;
export const PISTA_NA_CACHOEIRA = 'chales:pista-cachoeira';
const aqui = { minX: -0.05, maxX: 0.05, minZ: -0.05, maxZ: 0.05 };

export class Cameos {
  readonly grupo = new THREE.Group();
  private readonly lugares: Array<{ r: number; g: THREE.Group; tique?: (dt: number, perto: number) => void }> = [];
  private readonly vapor = new Particulas(24, 0.3, 1, 6);
  private t = 0;
  readonly gravetinho = new Castor(aqui, FICHA_DO_GRAVETINHO);
  readonly aquino = new Aquino(aqui);

  constructor() {
    this.grupo.name = 'quem-se-ve-na-subida'; const pinta = PINTADA();
    /** a pedra chata na beira, com o tampo em `y = 0` (no celular em pé, mais perto da água: a tela é estreita) */
    const emPe = innerWidth / innerHeight < 0.8, perto = emPe ? -0.05 : 0.95, lugar = (r: number, lado: 1 | -1, raio: number, sobe = 0.62): THREE.Group => { const g = new THREE.Group(); g.position.set(lado * (DEGRAU.meia + perto), r * DEGRAU.alto + sobe, -r * DEGRAU.fundo); const p = new THREE.Mesh(geoPedra(emPe ? raio * 0.72 : raio, r, { achata: 0.55, musgo: 0.35 }).translate(0, -raio * (emPe ? 0.4 : 0.52), 0), pinta); p.castShadow = p.receiveShadow = true; g.add(p); this.grupo.add(g); return g; };
    // ---- o Gravetinho e a placa
    { const g = lugar(ALTURA_DO_GRAVETINHO, -1, 1.25), c = this.gravetinho; c.entrarEmServico(); c.tarefa = 'acenar'; c.group.position.set(0.42, 0.02, 0.3); c.group.rotation.y = 0.45; c.group.scale.multiplyScalar(1.25); g.add(c.group);
      const placa = new THREE.Group(); tabua(placa, 0.1, 1.5, 0.07, P.chaleTora, 0, 0.55, -0.05, [0, 0, 0.06]); tabua(placa, 1.5, 0.72, 0.07, P.chaleTabuaClara, 0.02, 1.2, 0, [0, 0, -0.07]); const papel = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.66), toon(0xffffff, { mapa: rabisco(), decal: true })); papel.position.set(0.02, 1.2, 0.042); papel.rotation.z = -0.07; papel.renderOrder = 2; papel.name = 'rabisco'; placa.add(papel); placa.position.set(-0.45, 0, -0.35); placa.rotation.y = 0.2; g.add(fundir(placa));
      this.lugares.push({ r: ALTURA_DO_GRAVETINHO, g, tique: (dt, perto) => { c.tarefa = perto > -1.5 ? 'acenar' : 'feliz'; c.update(dt); } }); }
    // ---- o Seu Aquino, de terno no meio do mato, torcendo
    { const g = lugar(ALTURA_DO_AQUINO, 1, 1.5, 0.7), c = this.aquino; c.entrarEmServico(); c.group.rotation.y = -0.5; g.add(c.group); this.lugares.push({ r: ALTURA_DO_AQUINO, g, tique: (dt, perto) => { c.tarefa = perto > 4 ? 'animado' : 'aplaudir'; c.update(dt); } }); }
    // ---- a pista
    { const g = lugar(ALTURA_DA_PISTA, -1, 1.15), luz = new THREE.Group(), xicara = new THREE.Group(), pe = (geo: THREE.BufferGeometry, cor: number): THREE.Mesh => { const m = new THREE.Mesh(pintada(geo, cor), pinta); m.castShadow = true; return m; };
      // o lampiãozinho: a base, os quatro ferros, o vidro aceso e a argola
      luz.add(pe(new THREE.CylinderGeometry(0.17, 0.2, 0.07, 8).translate(0, 0.035, 0), P.chaleFerro), pe(new THREE.ConeGeometry(0.2, 0.13, 8).translate(0, 0.44, 0), P.chaleFerro), pe(new THREE.TorusGeometry(0.06, 0.013, 5, 12).translate(0, 0.56, 0), P.chaleFerro), ...[0, 1, 2, 3].map((i) => pe(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 4).translate(Math.cos(i * 1.571 + 0.785) * 0.14, 0.22, Math.sin(i * 1.571 + 0.785) * 0.14), P.chaleFerro)));
      const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.28, 8).translate(0, 0.21, 0), toon(P.subidaLuz, { glow: 0.9 })); vidro.name = 'vidro-aceso'; luz.add(vidro); luz.position.set(-0.24, 0.02, 0.12); luz.scale.setScalar(1.25);
      xicara.add(pe(new THREE.CylinderGeometry(0.13, 0.09, 0.15, 12).translate(0, 0.11, 0), 0xffffff), pe(new THREE.TorusGeometry(0.05, 0.016, 5, 10).translate(0.15, 0.11, 0), 0xffffff), pe(new THREE.CylinderGeometry(0.2, 0.14, 0.03, 14).translate(0, 0.015, 0), 0xffffff), pe(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 12).translate(0, 0.183, 0), P.casaca)); xicara.position.set(0.34, 0.08, 0.3); xicara.scale.setScalar(1.25);
      const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.subidaLuz, 0.9), 1), poca = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24).rotateX(-Math.PI / 2), luzNoChao(P.subidaLuz, 0.62)), M = new THREE.Matrix4(); halo.userData.semSombra = poca.userData.semSombra = true; halo.frustumCulled = false; halo.setColorAt(0, new THREE.Color(0xffffff)); poca.position.set(-0.05, 0.05, 0.15); g.add(fundir(luz), fundir(xicara), halo, poca);
      this.lugares.push({ r: ALTURA_DA_PISTA, g, tique: (dt) => { const v = 1.9 + Math.sin(this.t * 5.3) * 0.06 + Math.sin(this.t * 8.9) * 0.04; halo.setMatrixAt(0, M.makeScale(v, v, v).setPosition(-0.24, 0.3, 0.2)); halo.instanceMatrix.needsUpdate = true; if (Math.random() < dt * 2.6) this.vapor.emitir({ x: g.position.x + 0.34 + (Math.random() - 0.5) * 0.08, y: g.position.y + 0.3, z: g.position.z + 0.3, vy: 0.42, vx: (Math.random() - 0.5) * 0.12, gravidade: -0.12, vida: 1.5, tamanho: 0.02, cresce: 1.3, cor: 0xffffff }); } }); }
    this.vapor.malha.userData.semSombra = true; this.vapor.malha.castShadow = false; this.grupo.add(this.vapor.malha);
  }
  /** `alto` é a fileira de quem joga; só anda e só aparece quem está por perto */
  quadro(alto: number, dt: number): void { this.t += dt; for (const l of this.lugares) { const perto = l.r - alto; l.g.visible = perto > -9 && perto < 23; if (l.g.visible) l.tique?.(dt, perto); } this.vapor.update(dt); }
}

/** a placa que o Gravetinho escreveu: a letra dele, cada uma de um tamanho */
function rabisco(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 512; c.height = 238; const x = c.getContext('2d')!; x.fillStyle = '#fff6df'; x.fillRect(0, 0, 512, 238); x.fillStyle = `#${P.chaleToraEscura.toString(16).padStart(6, '0')}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const linha = (t: string, y: number, corpo: number): void => { let px = 256 - (t.length - 1) * corpo * 0.31; [...t].forEach((l, i) => { x.save(); x.translate(px, y + Math.sin(i * 2.7) * 6); x.rotate(Math.sin(i * 1.9) * 0.13); x.font = `900 ${corpo + Math.sin(i * 3.1) * 7}px "Comic Sans MS", "Trebuchet MS", sans-serif`; x.fillText(l, 0, 0); x.restore(); px += corpo * 0.62; }); };
  linha('ATÉ AQUI', 62, 74); linha('EU JÁ VIM', 142, 74); linha('(de boinha)', 210, 38); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
