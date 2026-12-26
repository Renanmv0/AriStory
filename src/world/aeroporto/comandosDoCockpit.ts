import * as THREE from 'three';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { por, texturaDePlaca } from '../moveisDaBoutique';
import { lateral } from './cabineDoAviao';
import { caixa, haste, impressa, juntas } from './kit';
import { letra } from './texturasDoAeroporto';

/**
 * ================================ OS COMANDOS DO PAINEL (o que se aperta de verdade)
 *
 * Os botões do console (os da Clotilde, que os BICA), o painel do alto com as chaves e as duas partidas de tampinha
 * vermelha (os do Themba, que chega lá de pescoço), a alavanca do flape, a do trem de pouso (com uma rodinha na ponta)
 * e os limpadores do para-brisa. Cada botão é um lugar no mundo: afunda, volta e acende uma luzinha. As tampas e as luzes
 * são dois lotes para o painel inteiro.
 */
export interface Botao { p: THREE.Vector3; q: THREE.Quaternion; cor: number; chave: boolean; aceso: boolean; fundo: number; desce: boolean }

/** os do console: 6 colunas para a frente por 4 fileiras. Os que a lista chama pelo nome: */
export const CONSOLE = { x0: 9.27, passo: 0.062, z0: -0.111, vao: 0.074, y: 0.62 } as const;
export const BOTAO = { bateria: 2, luz: 5, ar: 10, radio: 9, cafe: 14, cinto: 17, microfone: 6 } as const;
/** no painel do alto: as três bombas, a da chuva (que o comandante aperta sem querer) e as partidas */
export const CHAVE = { bomba1: 24, bomba2: 25, bomba3: 26, chuva: 27, luzes: 28, gelo: 29, motor1: 30, motor2: 31 } as const;
export const ALTO = { x: 9.97, y: 1.7, z: -1.14 } as const;

const APAGADO = new THREE.Color(0x2b333b);

export class ComandosDoCockpit {
  readonly botoes: Botao[] = [];
  readonly flape = new THREE.Group(); readonly trem = new THREE.Group();
  readonly tampinhas: THREE.Group[] = []; readonly limpadores: THREE.Group[] = [];
  /** os limpadores varrendo? */
  chuva = false;
  private readonly capas: THREE.InstancedMesh; private readonly luzes: THREE.InstancedMesh;
  private varre = 0; private mudou = true;

  constructor(g: THREE.Group, vidros: { baixo: readonly THREE.Vector3[]; cima: readonly THREE.Vector3[] }) {
    const cores = [0x7be8b4, P.aeroPlaca, P.aeroCoral, 0x8fd6ff];
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) this.botoes.push({ p: new THREE.Vector3(CONSOLE.x0 + i * CONSOLE.passo, CONSOLE.y + 0.02, CONSOLE.z0 + k * CONSOLE.vao), q: new THREE.Quaternion(), cor: cores[(i * 3 + k * 2) % 4], chave: false, aceso: false, fundo: 0, desce: false });

    // ---- o painel do alto, pendurado no trilho do para-brisa: virado para o comandante
    const alto = new THREE.Group(); alto.position.set(ALTO.x, ALTO.y, ALTO.z); alto.lookAt(ALTO.x - 0.88, ALTO.y - 0.3, ALTO.z + 0.36); g.add(alto); alto.updateMatrixWorld(true);
    por(alto, caixa(0.6, 0.38, 0.08, 0.03, 2), P.aeroGrafite, 0, 0, -0.045); por(alto, caixa(0.64, 0.03, 0.1, 0.012, 1), P.aeroCoral, 0, 0.2, -0.045); por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[9.98, 2.17, -lateral(9.98, 2.17) + 0.04], [9.99, 2.12, -1.9], [10.0, 2.02, -1.4], [10.0, 1.88, -1.17]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 22, 0.028, 9), P.aeroAco);
    impressa(alto, texturaDePlaca('aero-painel-do-alto', 768, 480, (c, w, h) => {
      c.fillStyle = '#39434d'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#5d6b77'; c.lineWidth = 4; for (const [x, y, l, a] of [[18, 18, 480, 212], [18, 250, 480, 212], [518, 18, 232, 444]]) { c.beginPath(); c.roundRect(x, y, l, a, 22); c.stroke(); }
      c.fillStyle = '#f5ead2'; c.font = letra(30, 800); c.fillText('BOMBAS', 258, 46); c.fillText('ACORDAR', 634, 46); c.font = letra(25, 800); ['CHUVA', 'LUZES', 'GELO'].forEach((t, i) => c.fillText(t, 108 + i * 150, 278)); c.fillStyle = '#ffc72c'; c.font = letra(40, 900); c.fillText('1', 540, 170); c.fillText('2', 540, 350);
    }), 0.57, 0.356, 0, 0, 0.0005);
    const no = (x: number, y: number): void => { const p = new THREE.Vector3(x, y, 0.004).applyMatrix4(alto.matrixWorld); this.botoes.push({ p, q: alto.quaternion.clone(), cor: 0x7be8b4, chave: true, aceso: false, fundo: 0, desce: false }); };
    for (const y of [0.075, -0.1]) for (const x of [-0.205, -0.094, 0.018]) no(x, y); for (const y of [0.045, -0.09]) no(0.185, y);
    // as tampinhas vermelhas das partidas, com a dobradiça em cima
    for (const [i, y] of [[1, 0.045], [2, -0.09]] as const) { const t = new THREE.Group(); t.name = `tampinha-${i}`; t.position.set(0.185, y + 0.052, 0.01); alto.add(t); por(t, caixa(0.092, 0.1, 0.05, 0.012, 2), toon(0xe2483f), 0, -0.05, 0.024); por(t, caixa(0.05, 0.014, 0.012, 0.004, 1), P.aeroPlaca, 0, -0.082, 0.052); this.tampinhas.push(t); }

    // ---- as alavancas: o flape no console, o trem no beiço do painel
    const fl = this.flape; fl.name = 'alavanca-do-flape'; fl.position.set(9.7, 0.6, -0.14); g.add(fl); haste(fl, P.inox, 0.009, 0.14, 0, 0, 0, 8); por(fl, caixa(0.075, 0.024, 0.044, 0.01, 2), 0xffffff, 0, 0.15, 0); por(g, caixa(0.2, 0.012, 0.028, 0.004, 1), P.aeroPreto, 9.7, 0.622, -0.14);
    const tr = this.trem; tr.name = 'alavanca-do-trem'; tr.position.set(10.0, 0.86, 0.36); g.add(tr); const h = haste(tr, P.inox, 0.011, 0.13, 0, 0, 0, 8); h.rotation.z = Math.PI / 2; h.position.set(-0.065, 0, 0); por(tr, new THREE.TorusGeometry(0.028, 0.014, 8, 20), P.aeroPreto, -0.14, 0, 0); por(tr, new THREE.CylinderGeometry(0.018, 0.018, 0.022, 14).rotateX(Math.PI / 2), 0xffffff, -0.14, 0, 0); por(g, caixa(0.016, 0.22, 0.05, 0.006, 1), P.aeroPreto, 9.992, 0.86, 0.36);

    // ---- os limpadores: o braço e a borracha, deitados na beira do vidro
    for (const i of [3, 4]) {
      const b = vidros.baixo[i].clone().lerp(vidros.baixo[i + 1], 0.5), u = vidros.cima[i].clone().lerp(vidros.cima[i + 1], 0.5).sub(b).normalize(), v = vidros.baixo[i + 1].clone().sub(vidros.baixo[i]).normalize(), n = new THREE.Vector3().crossVectors(v, u).normalize(); u.crossVectors(n, v);
      const f = new THREE.Group(); f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v, u, n)); if (n.x < 0) n.negate(); f.position.copy(b).addScaledVector(n, 0.05); g.add(f); const l = new THREE.Group(); l.name = `limpador-${i - 3}`; f.add(l); por(l, caixa(0.03, 0.44, 0.02, 0.008, 1), P.aeroGrafite, 0, 0.22, 0); por(l, caixa(0.022, 0.62, 0.026, 0.008, 1), P.aeroPreto, 0, 0.5, 0); por(l, new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14).rotateX(Math.PI / 2), P.aeroGrafite); this.limpadores.push(l);
    }

    // ---- os dois lotes: a capa (o botão ou a chavinha) e a luzinha
    const N = this.botoes.length, capa = juntas([caixa(0.044, 0.024, 0.052, 0.009, 2)]);
    this.capas = new THREE.InstancedMesh(capa, toon(0xffffff), N); this.capas.name = 'capas'; this.luzes = new THREE.InstancedMesh(caixa(0.026, 0.008, 0.012, 0.003, 1), flat(0xffffff), N); this.luzes.name = 'luzes'; this.luzes.userData.semSombra = true; this.capas.userData.semSombra = true;
    this.botoes.forEach((b, i) => this.capas.setColorAt(i, new THREE.Color(b.chave ? 0xe8e4da : i % 5 === 0 ? 0x5f6f7c : 0x4a5661))); g.add(this.capas, this.luzes); this.posicionar(0);
  }

  /** o ponto onde se encosta (no mundo do cockpit) */
  ponto(i: number, v = new THREE.Vector3()): THREE.Vector3 { const b = this.botoes[i]; return b.chave ? v.set(0, 0, 0.03).applyQuaternion(b.q).add(b.p) : v.copy(b.p).setY(b.p.y + 0.008); }
  /** afunda e volta; a luz acende (ou apaga, com `false`) */
  apertar(i: number, acende = true): void { const b = this.botoes[i]; b.desce = true; b.aceso = acende; this.mudou = true; }
  acender(sim: boolean, quais?: (i: number) => boolean): void { this.botoes.forEach((b, i) => { if (!quais || quais(i)) b.aceso = sim; }); this.mudou = true; }

  update(dt: number): void {
    for (const b of this.botoes) { if (b.desce) { b.fundo = Math.min(1, b.fundo + dt * 16); if (b.fundo >= 1) b.desce = false; this.mudou = true; } else if (b.fundo > 0 && !(b.chave && b.aceso)) { b.fundo = Math.max(0, b.fundo - dt * 7); this.mudou = true; } }
    if (this.mudou) this.posicionar(dt);
    // os limpadores terminam a varrida antes de deitar
    if (this.chuva || this.varre % 1 > 0.02) { const antes = Math.floor(this.varre); this.varre += dt * 0.95; if (!this.chuva && Math.floor(this.varre) > antes) this.varre = 0; } const k = (1 - Math.cos((this.varre % 1) * Math.PI * 2)) / 2; for (const l of this.limpadores) l.rotation.z = 1.42 - k * 2.3;
  }

  private posicionar(_dt: number): void {
    const o = new THREE.Object3D(), c = new THREE.Color(), v = new THREE.Vector3();
    this.botoes.forEach((b, i) => {
      if (b.chave) { // a chavinha: um bastão que tomba de baixo para cima
        o.quaternion.copy(b.q); o.rotateX(-0.75 + b.fundo * 1.5); o.scale.set(0.46, 2.0, 0.5); o.position.copy(v.set(0, 0, 0.022).applyQuaternion(b.q).add(b.p)); o.rotateX(Math.PI / 2); o.updateMatrix(); this.capas.setMatrixAt(i, o.matrix);
        o.quaternion.copy(b.q); o.scale.setScalar(1.1); o.position.copy(v.set(0, 0.052, 0.004).applyQuaternion(b.q).add(b.p)); o.rotateX(Math.PI / 2);
      } else { o.quaternion.identity(); o.scale.setScalar(1); o.position.copy(b.p); o.position.y -= b.fundo * 0.013 + 0.006; o.updateMatrix(); this.capas.setMatrixAt(i, o.matrix); o.position.y += 0.0125; }
      o.updateMatrix(); this.luzes.setMatrixAt(i, o.matrix); this.luzes.setColorAt(i, b.aceso ? c.set(b.cor) : APAGADO);
    });
    this.capas.instanceMatrix.needsUpdate = this.luzes.instanceMatrix.needsUpdate = true; if (this.luzes.instanceColor) this.luzes.instanceColor.needsUpdate = true; this.mudou = false;
  }
}
