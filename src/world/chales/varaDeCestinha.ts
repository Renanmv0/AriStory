import * as THREE from 'three';
import type { AguaDoRio } from '../../core/aguaDoRio';
import { mergulhar } from '../../core/aguaDoRio';
import { toon } from '../../core/materials';
import type { Carga, Tralha } from '../../minigames/pescaria';
import { PALETTE as P } from '../../palette';
import { Forja } from '../chaveiros/forja';
import { fundir } from '../fundir';
import { fichaDeMadeira, moedinhaDoRio } from './bolotas';
import { NIVEL } from './planta';

/**
 * A VARA SEM ANZOL: o bambu com o cabo enrolado, a linha, a boinha vermelha e, na ponta, uma CESTINHA de vime com a
 * migalha dentro. E o que os peixes trazem nela: a ficha, a moedinha e a tralha do fundo do rio.
 */
const PINTADO = (): THREE.MeshToonMaterial => toon(0xffffff, { corPorVertice: true });
const LONGO = 1.95;

/** a cestinha de vime: a trama em xadrez, a beira trançada e a alça em arco por onde a linha segura */
export function cestinha(): THREE.BufferGeometry {
  const f = new Forja(false), trama = (x: number, y: number, z: number): number => ((Math.floor((Math.atan2(z, x) / Math.PI + 1) * 9) + Math.floor(y / 0.032 + 9)) % 2 ? P.vimeClaro : P.vimeEscuro);
  f.torno(trama, [[0.0001, 0], [0.085, 0.0], [0.118, 0.032], [0.14, 0.064], [0.152, 0.096], [0.158, 0.118]], 36); f.torno(P.vimeEscuro, [[0.15, 0.118], [0.143, 0.092], [0.128, 0.058], [0.08, 0.018], [0.0001, 0.016]], 24);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; f.bola(i % 2 ? P.vimeClaro : P.vimeEscuro, [0.03, 0.018, 0.02], [Math.cos(a) * 0.156, 0.122, Math.sin(a) * 0.156], [0, -a + Math.PI / 2, 0.35], 8); }
  // o guardanapo xadrez, caindo por cima da beira: é ele que diz de longe onde está a cestinha
  const pano = new THREE.LatheGeometry([[0.0001, 0.05], [0.09, 0.062], [0.132, 0.1], [0.15, 0.136], [0.17, 0.134], [0.186, 0.098], [0.196, 0.062]].map(([x, y]) => new THREE.Vector2(x, y)), 48), q = pano.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z), k = Math.max(0, (r - 0.12) / 0.076), c = Math.cos(Math.atan2(z, x) * 8); q.setX(i, x * (1 + c * 0.05 * k)); q.setZ(i, z * (1 + c * 0.05 * k)); q.setY(i, q.getY(i) + (r > 0.165 ? c * 0.014 : 0)); } pano.computeVertexNormals();
  const xadrez = (x: number, y: number, z: number): number => { const g = Math.floor((Math.atan2(z, x) / Math.PI + 1) * 8), h = Math.floor((Math.hypot(x, z) - (y < 0.1 && Math.hypot(x, z) > 0.17 ? -0.04 : 0)) / 0.034); return g % 2 && h % 2 ? P.boinhaVermelha : g % 2 || h % 2 ? P.panoXadrezMeio : P.boiaBranca; };
  f.peca(pano, xadrez);
  f.tubo(P.vimeClaro, [[-0.152, 0.12, 0], [-0.14, 0.25, 0], [0, 0.33, 0], [0.14, 0.25, 0], [0.152, 0.12, 0]], 0.013, 18, 7);
  return f.geometria();
}
/** o miolinho de pão */
export function migalha(): THREE.BufferGeometry {
  const f = new Forja(false); f.peca(new THREE.SphereGeometry(1, 18, 12), (_x, y) => (y > 0.068 ? P.miolinhoCasca : P.miolinho), [0, 0.06, 0], [0, 0.6, 0], [0.082, 0.05, 0.062]); for (const s of [-1, 0, 1]) f.bola(P.miolinho, [0.011, 0.006, 0.034], [s * 0.034, 0.108 - Math.abs(s) * 0.007, 0], [0, 0.5, -s * 0.3], 8);
  f.bola(P.miolinho, [0.032, 0.026, 0.03], [0.055, 0.035, 0.03], undefined, 8); f.bola(P.miolinhoCasca, [0.024, 0.02, 0.022], [-0.05, 0.03, 0.045], undefined, 8); return f.geometria();
}

/** o que o rio guarda: cada tralha tem uns 26 cm e fica deitada na cestinha */
export function tralha(qual: Tralha): THREE.Group {
  const f = new Forja(false);
  if (qual === 'bota') {
    f.torno(P.tralhaBota, [[0.062, 0.05], [0.066, 0.12], [0.074, 0.215], [0.079, 0.225], [0.07, 0.226], [0.062, 0.2], [0.05, 0.08]], 20, [0, 0, -0.03]); f.bola(P.tralhaBota, [0.064, 0.052, 0.112], [0, 0.05, 0.05]); f.chapa(P.tralhaBotaSola, sola(), 0.026, 0.008, [0, 0.008, 0.02], [Math.PI / 2, 0, 0]);
    f.peca(new THREE.TorusGeometry(0.076, 0.012, 6, 22), P.boinhaVermelha, [0, 0.218, -0.03], [Math.PI / 2, 0, 0]); f.bola(P.lojaGorroMusgo, [0.03, 0.012, 0.024], [0.03, 0.098, 0.085], [0.6, 0, -0.4], 8);
  } else if (qual === 'colher') { f.bola(P.tralhaLata, [0.05, 0.016, 0.068], [0, 0.03, 0.11]); f.bola(P.tralhaBotaSola, [0.036, 0.01, 0.052], [0, 0.041, 0.11]); f.tubo(P.tralhaLata, [[0, 0.03, 0.05], [0, 0.045, -0.03], [0, 0.036, -0.14]], 0.013, 10, 7, 0.02); f.bola(P.tralhaLata, [0.026, 0.011, 0.03], [0, 0.036, -0.15]); }
  else if (qual === 'patinho') {
    f.bola(P.tralhaPatinho, [0.085, 0.066, 0.105], [0, 0.062, 0]); f.bola(P.tralhaPatinho, [0.06, 0.06, 0.06], [0, 0.152, 0.05]); f.bola(P.tralhaBico, [0.032, 0.013, 0.034], [0, 0.142, 0.112]); f.peca(new THREE.ConeGeometry(0.038, 0.07, 10), P.tralhaPatinho, [0, 0.098, -0.1], [-0.9, 0, 0]);
    for (const s of [-1, 1]) { f.bola(P.peixeOlho, [0.012, 0.015, 0.009], [s * 0.033, 0.165, 0.098], undefined, 8); f.bola(P.vimeClaro, [0.02, 0.036, 0.055], [s * 0.078, 0.072, -0.012], [0, 0, s * 0.2]); }
  } else if (qual === 'oculos') { for (const s of [-1, 1]) { f.peca(new THREE.TorusGeometry(0.052, 0.012, 8, 26), P.boinhaVermelha, [s * 0.066, 0.062, 0], [-0.5, 0, 0]); f.peca(new THREE.CylinderGeometry(0.046, 0.046, 0.008, 22), P.tralhaLente, [s * 0.066, 0.062, 0], [Math.PI / 2 - 0.5, 0, 0]); f.tubo(P.boinhaVermelha, [[s * 0.12, 0.066, 0], [s * 0.126, 0.05, -0.07], [s * 0.118, 0.026, -0.13]], 0.009, 8, 6); } f.tubo(P.boinhaVermelha, [[-0.018, 0.07, 0.005], [0, 0.08, 0.008], [0.018, 0.07, 0.005]], 0.01, 6, 6); }
  else if (qual === 'xicara') { f.torno((_x, y) => (y > 0.07 && y < 0.092 ? 0xffffff : P.tralhaXicara), [[0.0001, 0.004], [0.042, 0.004], [0.05, 0.014], [0.072, 0.05], [0.0755, 0.0699], [0.0756, 0.0701], [0.0785, 0.0919], [0.0786, 0.0921], [0.082, 0.125], [0.076, 0.127], [0.066, 0.06], [0.0001, 0.024]], 26); f.peca(new THREE.TorusGeometry(0.036, 0.011, 7, 18), P.tralhaXicara, [0.096, 0.07, 0], undefined, [0.85, 1, 1]); f.bola(P.tralhaXicara, [0.02, 0.011, 0.02], [-0.022, 0.028, 0.03], undefined, 8); }
  else { f.torno((x, _y, z) => (Math.floor((Math.atan2(z, x) / Math.PI + 1) * 6) % 2 ? P.tralhaGuarda : 0xfff4e4), [[0.0001, 0.17], [0.05, 0.155], [0.1, 0.122], [0.132, 0.09], [0.098, 0.116], [0.0001, 0.158]], 24, [0, 0, 0], [0, 0, 0.35]); f.tubo(P.vimeClaro, [[0.06, 0.0, 0], [-0.062, 0.18, 0]], 0.008, 3, 6); f.bola(P.tralhaPatinho, [0.014, 0.014, 0.014], [-0.066, 0.186, 0], undefined, 8); }
  const g = new THREE.Group(); g.add(new THREE.Mesh(f.geometria(), PINTADO())); g.name = `tralha-${qual}`; return g;
}
function sola(): THREE.Shape { const s = new THREE.Shape(); s.absellipse(0, 0.012, 0.068, 0.142, 0, Math.PI * 2, false, 0); return s; }

/** a carga no tamanho em que o peixe a leva */
export function modeloDaCarga(c: Carga): THREE.Group {
  if (c.tipo === 'tralha') return tralha(c.qual);
  if (c.tipo === 'moedinha') { const g = new THREE.Group(), m = moedinhaDoRio(0.085); m.position.y = 0.085; g.add(m); g.userData.deitada = true; return g; }
  const g = new THREE.Group(); for (let i = 0; i < c.quantas; i++) { const f = fichaDeMadeira(0.095); f.position.set((i - (c.quantas - 1) / 2) * 0.13, 0.095 + (i % 2) * 0.03, (i % 2) * -0.03); f.rotation.z = (i - (c.quantas - 1) / 2) * -0.24; g.add(f); } g.userData.deitada = true; return g;
}
export const chaveDaCarga = (c: Carga): string => (c.tipo === 'ficha' ? `ficha-${c.quantas}` : c.tipo === 'moedinha' ? 'moedinha' : c.qual);

export class VaraDeCestinha {
  readonly group = new THREE.Group();
  readonly cesta = new THREE.Group(); readonly miolo: THREE.Mesh; readonly ponta = new THREE.Vector3();
  private readonly vara = new THREE.Group(); private readonly linha: THREE.Mesh; private readonly fio: THREE.Mesh; private readonly boinha: THREE.Mesh;
  private readonly molhados = new Map<THREE.Material, THREE.Material>();
  private readonly a = new THREE.Vector3(); private readonly b = new THREE.Vector3(); private readonly q = new THREE.Quaternion(); private balanco = 0; private relogio = 0;

  constructor(private readonly agua: AguaDoRio, private readonly tinta: { agua: number; luz: number } = { agua: P.rioFundo, luz: P.rioCrista }) {
    const g = this.group; g.name = 'vara-de-cestinha'; g.visible = false;
    // o bambu: nasce na mão e aponta para o +Y dele, curvado para a ponta
    const f = new Forja(false), curva: Array<readonly [number, number, number]> = []; for (let i = 0; i <= 9; i++) { const k = i / 9; curva.push([0, -0.34 + k * (LONGO + 0.34), Math.pow(k, 2.6) * 0.2]); }
    f.tubo(P.bambu, curva, 0.024, 30, 9, 0.009); for (let i = 1; i < 9; i++) { const c = curva[i]; f.bola(P.bambuNo, [0.027 - i * 0.0019, 0.011, 0.027 - i * 0.0019], [c[0], c[1], c[2]], undefined, 10); }
    f.tubo(P.chaleTelhaVinho, [[0, -0.3, 0], [0, 0.12, 0.001]], 0.031, 4, 10); for (let i = 0; i < 9; i++) f.peca(new THREE.TorusGeometry(0.031, 0.006, 5, 14), P.boiaBranca, [0, -0.27 + i * 0.045, 0], [Math.PI / 2 + 0.16, 0, 0]); f.bola(P.bambuNo, [0.032, 0.026, 0.032], [0, -0.335, 0], undefined, 12);
    this.vara.add(new THREE.Mesh(f.geometria(), PINTADO())); this.vara.traverse((o) => { o.castShadow = true; });
    const fininho = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true).translate(0, 0.5, 0); this.linha = new THREE.Mesh(fininho, toon(P.linhaDePesca, { glow: 0.25 })); this.fio = new THREE.Mesh(fininho, this.molhar(toon(P.linhaDePesca, { glow: 0.25 })));
    const b = new Forja(false); b.torno((_x, y) => (y > 0.004 ? P.boinhaVermelha : 0xffffff), [[0.0001, -0.07], [0.03, -0.055], [0.052, -0.012], [0.054, 0.004], [0.048, 0.03], [0.02, 0.058], [0.012, 0.09], [0.0001, 0.094]], 20); this.boinha = new THREE.Mesh(b.geometria(), PINTADO());
    this.cesta.add(new THREE.Mesh(cestinha(), this.molhar(toon(0xffffff, { corPorVertice: true, doubleSide: true })))); this.miolo = new THREE.Mesh(migalha(), this.molhar(PINTADO())); this.miolo.position.y = 0.04; this.cesta.add(this.miolo); this.cesta.name = 'cestinha';
    g.add(this.vara, this.linha, this.fio, this.boinha, this.cesta); for (const o of [this.linha, this.fio, this.cesta]) o.traverse((x) => { x.userData.semSombra = true; });
  }
  /** o mesmo material, visto através da água */
  molhar(m: THREE.Material): THREE.Material { let q = this.molhados.get(m); if (!q) { q = mergulhar(m, { nivel: NIVEL.alto, agua: this.tinta.agua, luz: this.tinta.luz, tempo: this.agua.uniforms.uTempo, tinge: 0.26 }); this.molhados.set(m, q); } return q; }
  molharTudo(o: THREE.Object3D): void { o.traverse((x) => { if (x instanceof THREE.Mesh) { x.material = Array.isArray(x.material) ? x.material.map((m) => this.molhar(m)) : this.molhar(x.material); x.castShadow = false; x.userData.semSombra = true; } }); }

  private esticar(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number): void { this.b.copy(b).sub(a); const L = this.b.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(CIMA, this.b.divideScalar(Math.max(L, 0.001))); m.scale.set(r, L, r); m.visible = L > 0.01; }

  /** `mao` é a empunhadura; `alvo`, onde está o fundo da cestinha; `mira`, para onde a ponta da vara vai */
  update(dt: number, mao: THREE.Vector3, alvo: THREE.Vector3, mira: THREE.Vector3, corre: THREE.Vector3): void {
    this.relogio += dt; this.a.copy(mira).sub(mao).normalize(); const cima = this.b.set(0, 1, 0).addScaledVector(this.a, -this.a.y).normalize();
    // (o quadro da vara: o +Y dela aponta para a mira, e a barriga do bambu cai para baixo)
    const z = cima.clone().negate(), x = new THREE.Vector3().crossVectors(this.a, z); BASE.makeBasis(x, this.a, z); this.vara.position.copy(mao); this.vara.quaternion.slerp(this.q.setFromRotationMatrix(BASE), 1 - Math.exp(-dt * 14)); this.vara.updateMatrixWorld(true);
    this.ponta.set(0, LONGO, 0.2).applyMatrix4(this.vara.matrixWorld); if (this.group.parent) this.group.parent.worldToLocal(this.ponta);
    // a cestinha fica um tico para trás de quem a leva, e assenta balançando
    this.balanco += (Math.hypot(corre.x, corre.z) * 0.3 - this.balanco) * (1 - Math.exp(-dt * 5)); const incl = Math.min(0.5, this.balanco), giro = Math.atan2(corre.x, corre.z);
    this.cesta.position.copy(alvo); this.q.setFromAxisAngle(EIXO.set(Math.cos(giro), 0, -Math.sin(giro)), -incl); this.cesta.quaternion.slerp(this.q, 1 - Math.exp(-dt * 8)); this.cesta.rotation.z += Math.sin(this.relogio * 1.7) * 0.0016;
    const alca = ALCA.set(0, 0.33, 0).applyQuaternion(this.cesta.quaternion).add(alvo), nivel = NIVEL.alto + 0.012;
    if (alca.y < nivel) { this.boinha.position.set(alca.x, nivel + Math.sin(this.relogio * 2.4) * 0.008, alca.z); this.boinha.rotation.set(Math.sin(this.relogio * 1.9) * 0.07 + corre.z * 0.16, 0, Math.cos(this.relogio * 1.6) * 0.07 - corre.x * 0.16); TOPO.copy(this.boinha.position).y += 0.085; this.esticar(this.fio, alca, this.boinha.position, 0.006); }
    else { TOPO.copy(this.ponta).sub(alca); const L = TOPO.length(); TOPO.multiplyScalar(Math.min(0.32, L * 0.5) / L).add(alca); this.boinha.position.copy(TOPO); this.boinha.rotation.set(0, 0, 0); this.esticar(this.fio, alca, TOPO, 0.006); }
    this.esticar(this.linha, TOPO, this.ponta, 0.0052);
  }
}
const CIMA = new THREE.Vector3(0, 1, 0), EIXO = new THREE.Vector3(), BASE = new THREE.Matrix4(), ALCA = new THREE.Vector3(), TOPO = new THREE.Vector3(); void fundir;
