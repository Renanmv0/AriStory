import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { fundir, juntarCores } from '../fundir';
import { por } from '../moveisDaBoutique';
import { novaTextura, sorteio } from '../texturasDeChao';
import { FumacaDeChamine, Obra, blocoDePedra, coracao, gradeDeToras, janela, lampiao, parede, paredeDeTabuas, porta, vidroAceso } from './construcao';
import { aguaDeTelhado, pedra, tabua, tora, v3 } from './kit';
import { CHALE } from './planta';

/**
 * OS CHALEZINHOS do condomínio: o chalé em "A", de telhado até quase o chão, com a varandinha na frente, a porta, a
 * janela com jardineira, a janelinha do mezanino e a claraboia. Cada um tem as suas cores, as suas flores e uma
 * plaquinha com o desenho dele (o dos bebitos é o do coração).
 *
 * O quadro: a frente para `+Z`, o chão em `y = 0`, centrado na casa (a varanda passa dela).
 */
export type Simbolo = 'coracao' | 'pinha' | 'folha' | 'cogumelo' | 'flor' | 'castor';
export interface JeitoDoChale { telha: number; porta: number; veneziana: number; parede?: 'tabua' | 'clara' | 'reboco'; flores: readonly number[]; simbolo: Simbolo; chamine?: boolean; musgo?: number; semente: number; /** sem a folha da porta: quem usa põe uma que abre (o último chalé da Villa Koisa) */ semPorta?: boolean }

export const JEITOS: Readonly<Record<string, JeitoDoChale>> = {
  bebitos: { telha: P.chaleTelhaVinho, porta: P.chalePortaVermelha, veneziana: P.chalePortaVermelha, flores: [P.florDaMataRosa, P.florDaMataBranca, P.chalePortaVermelha], simbolo: 'coracao', chamine: true, musgo: 0.15, semente: 1 },
  pinha: { telha: P.chaleTelhaVerde, porta: P.chalePortaAmarela, veneziana: P.chalePortaVerde, parede: 'clara', flores: [P.florDaMataAmarela, P.florDaMataBranca], simbolo: 'pinha', musgo: 0.45, semente: 2 },
  folha: { telha: P.chaleTelha, porta: P.chalePortaVerde, veneziana: P.chalePortaVerde, parede: 'reboco', flores: [P.florDaMataLilas, P.florDaMataBranca, P.florDaMataAzul], simbolo: 'folha', chamine: true, musgo: 0.4, semente: 3 },
  cogumelo: { telha: P.chaleTelhaVinho, porta: P.chalePortaAzul, veneziana: P.chalePortaAzul, parede: 'reboco', flores: [P.florDaMataAzul, P.florDaMataBranca], simbolo: 'cogumelo', musgo: 0.3, semente: 4 },
  flor: { telha: P.chaleTelhaAzul, porta: P.chalePortaLilas, veneziana: P.chalePortaLilas, parede: 'clara', flores: [P.florDaMataLilas, P.florDaMataRosa], simbolo: 'flor', chamine: true, musgo: 0.25, semente: 5 },
  castor: { telha: P.chaleTelhaVerde, porta: P.chalePortaVermelha, veneziana: P.chalePortaAmarela, flores: [P.florDaMataAmarela, P.chalePortaVermelha], simbolo: 'castor', musgo: 0.5, semente: 6 },
};

const { largura, altura: H } = CHALE, M = largura / 2, FUNDO = -2.7, PAREDE = 1.55, BEIRAL = 2.85, DEQUE = 0.32;
const CAI = (H - 0.3) / M, noTelhado = (x: number): number => H - Math.abs(x) * CAI;

/** a plaquinha de madeira com o desenho do chalé queimado nela */
function plaquinha(qual: Simbolo): THREE.CanvasTexture {
  const t = novaTextura(`chales-placa-${qual}`, 1, (c, s) => {
    c.fillStyle = '#f2d3a2'; c.fillRect(0, 0, s, s); c.strokeStyle = 'rgba(150,95,50,0.35)'; c.lineWidth = 2; for (let y = 10; y < s; y += 17) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(s * 0.3, y + 6, s * 0.6, y - 6, s, y + 2); c.stroke(); }
    c.fillStyle = '#6b3d22'; c.strokeStyle = '#6b3d22'; c.lineWidth = s * 0.03; c.lineCap = 'round'; c.lineJoin = 'round'; c.translate(s / 2, s / 2); const u = s * 0.3, el = (x: number, y: number, a: number, b: number, g = 0): void => { c.beginPath(); c.ellipse(x * u, y * u, a * u, b * u, g, 0, 7); c.fill(); };
    if (qual === 'coracao') { c.fillStyle = '#c9483f'; c.beginPath(); c.moveTo(0, u); c.bezierCurveTo(-u * 1.7, -u * 0.1, -u * 0.95, -u * 1.25, 0, -u * 0.4); c.bezierCurveTo(u * 0.95, -u * 1.25, u * 1.7, -u * 0.1, 0, u); c.fill(); }
    if (qual === 'folha') { c.beginPath(); c.moveTo(0, u); c.quadraticCurveTo(-u * 1.3, u * 0.1, 0, -u * 1.1); c.quadraticCurveTo(u * 1.3, u * 0.1, 0, u); c.fill(); c.strokeStyle = '#f2d3a2'; c.lineWidth = s * 0.018; c.beginPath(); c.moveTo(0, u * 1.0); c.lineTo(0, -u * 0.8); for (const y of [-0.4, 0, 0.4]) { c.moveTo(0, y * u); c.lineTo(-u * 0.4, (y - 0.28) * u); c.moveTo(0, y * u); c.lineTo(u * 0.4, (y - 0.28) * u); } c.stroke(); }
    if (qual === 'pinha') { for (let j = 0; j < 5; j++) for (let i = 0; i <= 4 - Math.abs(j - 1.6) * 1.1; i++) { const n = 4 - Math.abs(j - 1.6) * 1.1; el((i - n / 2) * 0.32, -0.75 + j * 0.4, 0.2, 0.27); } c.beginPath(); c.moveTo(0, -u); c.lineTo(0, -u * 1.35); c.stroke(); }
    if (qual === 'cogumelo') { c.beginPath(); c.moveTo(-u, u * 0.1); c.quadraticCurveTo(-u * 0.9, -u * 1.1, 0, -u * 1.1); c.quadraticCurveTo(u * 0.9, -u * 1.1, u, u * 0.1); c.closePath(); c.fill(); c.fillRect(-u * 0.28, u * 0.05, u * 0.56, u * 0.85); c.fillStyle = '#f2d3a2'; el(-0.35, -0.35, 0.16, 0.16); el(0.3, -0.55, 0.13, 0.13); el(0.45, -0.12, 0.11, 0.11); }
    if (qual === 'flor') { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; el(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.4, 0.27, a); } c.fillStyle = '#f2d3a2'; el(0, 0, 0.27, 0.27); }
    if (qual === 'castor') { el(0, 0.12, 0.85, 0.72); el(-0.62, -0.55, 0.24, 0.24); el(0.62, -0.55, 0.24, 0.24); c.fillStyle = '#f2d3a2'; el(-0.32, -0.08, 0.11, 0.14); el(0.32, -0.08, 0.11, 0.14); el(0, 0.38, 0.42, 0.26); c.fillStyle = '#6b3d22'; el(0, 0.24, 0.15, 0.1); c.fillStyle = '#fffaf0'; c.fillRect(-u * 0.13, u * 0.56, u * 0.26, u * 0.26); }
  }, 128);
  t.repeat.set(1, 1);
  return t;
}

export class Chalezinho {
  readonly group: THREE.Group;
  private readonly fumaca: FumacaDeChamine | null = null;
  private readonly luz: THREE.Group;
  private t: number;

  constructor(j: JeitoDoChale) {
    const o = new Obra(), g = o.group, rnd = sorteio(j.semente * 501), n = Math.hypot(1, CAI), clara = j.parede === 'clara', mat = j.parede === 'reboco' ? toon(P.chaleReboco) : paredeDeTabuas(clara ? P.chaleTabuaClara : P.chaleTabua);
    this.t = j.semente * 1.7;
    // ------------------------------------------------ a base de pedra e o assoalho
    for (const s of [-1, 1]) for (let z = FUNDO + 0.2; z < BEIRAL - 0.3; z += 0.5 + rnd() * 0.14) pedra(g, 0.24 + rnd() * 0.08, rnd() * 40, s * (M - 0.34), -0.05, z, { achata: 0.8, musgo: 0.45 });
    tabua(g, M * 2 - 0.5, 0.2, PAREDE - FUNDO - 0.1, P.chaleViga, 0, DEQUE - 0.12, (PAREDE + FUNDO) / 2);
    // ------------------------------------------------ a parede da frente, a porta e as janelas
    const f = o.quadro(0, 0, PAREDE, 0), borda = (y: number): number => (H - 0.14 - y) / CAI;
    parede(f, [[-borda(DEQUE), DEQUE], [borda(DEQUE), DEQUE], [0, H - 0.14]], mat);
    if (j.parede === 'reboco') { // o enxaimel: as vigas aparentes no reboco claro
      tabua(f, borda(2.72) * 2 + 0.1, 0.16, 0.07, P.chaleViga, 0, 2.72, 0.02); tabua(f, 0.13, 2.4, 0.065, P.chaleViga, -0.02, 1.52, 0.016);
      for (const s of [-1, 1]) { tabua(f, 0.12, 1.7, 0.06, P.chaleViga, s * 1.72, 1.15, 0.014); tabua(f, 0.1, 1.05, 0.055, P.chaleViga, s * 0.86, 3.2, 0.012, [0, 0, s * 0.5]); }
    } else tabua(f, borda(2.72) * 2 + 0.05, 0.14, 0.07, P.chaleViga, 0, 2.72, 0.02);
    porta(f, -0.82, DEQUE, 0.98, 1.98, j.porta, true, !j.semPorta);
    janela(o, f, 0.92, DEQUE + 0.78, { largura: 1.0, alto: 1.1, jeito: j.semente % 2, folhas: j.parede === 'reboco' ? null : j.veneziana, flores: j.flores, semente: j.semente * 3 });
    janela(o, f, 0, 3.08, { largura: 0.92, alto: 0.95, jeito: (j.semente + 1) % 2, flores: j.flores, semente: j.semente * 3 + 1 });
    por(f, coracao(0.13), j.simbolo === 'coracao' ? P.chalePortaVermelha : P.chaleViga, 0, 4.55, 0.01);
    // o fundo, liso, com uma janela
    const t = o.quadro(0, 0, FUNDO, Math.PI); parede(t, [[-borda(DEQUE), DEQUE], [borda(DEQUE), DEQUE], [0, H - 0.14]], mat); janela(o, t, 0, 1.2, { largura: 1.2, alto: 1.0, jeito: 0 });
    // ------------------------------------------------ o telhado em "A"
    for (const s of [-1, 1]) {
      aguaDeTelhado(g, o.telhas, { alto: v3(0, H, FUNDO - 0.35), ao: v3(0, 0, 1), comprimento: BEIRAL - FUNDO + 0.35, desce: v3(s / n, -CAI / n, 0), queda: (M + 0.08) * n, cor: j.telha, semente: j.semente * 2 + s, fiada: 0.5, largura: 0.43, musgo: j.musgo ?? 0.3 });
      for (const z of [BEIRAL + 0.02, FUNDO - 0.37]) tabua(g, (M + 0.1) * n + 0.06, 0.2, 0.09, P.chaleViga, s * (M + 0.1) / 2, H - (M + 0.1) * CAI / 2 - 0.05, z, [0, 0, -s * Math.atan2(CAI, 1)]);
      tabua(g, (M + 0.06) * n, 0.07, 0.05, P.chaleCaixilho, s * (M + 0.1) / 2 + s * 0.05, H - (M + 0.1) * CAI / 2 + 0.04, BEIRAL + 0.05, [0, 0, -s * Math.atan2(CAI, 1)]);
    }
    tora(g, v3(0, H + 0.05, FUNDO - 0.5), v3(0, H + 0.05, BEIRAL + 0.2), 0.11, P.chaleTora);
    // a claraboia, na água de cá (a que a câmera vê)
    for (const [s, z] of [[1, -0.7], [-1, 0.2]] as const) {
      const c = new THREE.Group(), fora = v3(s * CAI / n, 1 / n, 0), desce = v3(s / n, -CAI / n, 0), ao = v3(0, 0, s === 1 ? -1 : 1);
      c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ao, desce.clone().multiplyScalar(-1), fora)); c.position.set(s * 1.35, noTelhado(1.35), z).addScaledVector(fora, 0.075); g.add(c);
      por(c, new THREE.PlaneGeometry(0.92, 0.92), vidroAceso(1), 0, 0, 0.012); for (const d of [-1, 1]) { tabua(c, 0.09, 1.1, 0.12, P.chaleViga, d * 0.5, 0, 0); tabua(c, 1.08, 0.09, 0.11, P.chaleViga, 0, d * 0.5, 0.004); } tabua(c, 0.05, 0.92, 0.05, P.chaleViga, 0, 0, 0.02);
    }
    // ------------------------------------------------ a varandinha
    const z0 = PAREDE, z1 = PAREDE + CHALE.varanda, mx = M - 0.35, quantas = 8, w = (z1 - z0) / quantas;
    for (let i = 0; i < quantas; i++) tabua(g, mx * 2 + ((i * 5) % 3) * 0.04, 0.07, w - 0.018, i % 3 === 1 ? P.chaleTabuaClara : P.chaleTabua, 0, DEQUE - 0.035, z0 + w * (i + 0.5));
    for (const x of [-mx + 0.15, 0, mx - 0.15]) for (const z of [z0 + 0.4, z1 - 0.15]) tora(g, v3(x, -0.05, z), v3(x, DEQUE - 0.07, z), 0.1, P.chaleTora);
    const zg = z1 - 0.1, pe = (x: number, z: number): THREE.Vector3 => v3(x, DEQUE, z);
    gradeDeToras(g, pe(-0.05, zg), pe(mx - 0.08, zg), { alto: 0.78, vao: 1.15 }); gradeDeToras(g, pe(-mx + 0.08, zg), pe(-1.62, zg), { alto: 0.78, vao: 1.15 });
    gradeDeToras(g, pe(mx - 0.08, zg), pe(mx - 0.08, z0 + 0.75), { alto: 0.78, vao: 1.2, semPonta: 'a' }); gradeDeToras(g, pe(-mx + 0.08, zg), pe(-mx + 0.08, z0 + 0.75), { alto: 0.78, vao: 1.2, semPonta: 'a' });
    const q = o.quadro(0, 0, zg + 0.06, 0); o.jardineira(q, 1.18, DEQUE + 0.7, 1.7, j.flores, j.semente * 3 + 2);
    // os dois degraus, na frente da porta
    for (const [y, z] of [[0.2, z1 + 0.16], [0.09, z1 + 0.46]] as const) { tabua(g, 1.36, 0.06, 0.32, P.chaleTabuaClara, -0.83, y, z); for (const s of [-1, 1]) tora(g, v3(-0.83 + s * 0.55, -0.04, z), v3(-0.83 + s * 0.55, y - 0.02, z), 0.06, P.chaleTora, { gomos: 7, semPontas: true }); }
    // a cadeira de balanço, a plaquinha pendurada e o lampião
    this.balanco(g, 1.35, DEQUE, z0 + 0.95, 0.15 + rnd() * 0.3, j.porta);
    const yb = noTelhado(0.95) - 0.55, placa = new THREE.Group(); placa.position.set(-0.95, yb, BEIRAL - 0.18); g.add(placa);
    for (const s of [-1, 1]) tora(placa, v3(s * 0.2, 0, 0), v3(s * 0.2, 0.62, 0), 0.008, P.chaleFerro, { gomos: 4, semPontas: true });
    tabua(placa, 0.58, 0.58, 0.05, P.chaleViga, 0, -0.24, 0); por(placa, new THREE.PlaneGeometry(0.5, 0.5), toon(0xffffff, { mapa: plaquinha(j.simbolo) }), 0, -0.24, 0.03);
    this.luz = lampiao(g, 0.35, noTelhado(0.35) - 0.28, BEIRAL - 0.2, 1.1, 1.4); this.luz.name = 'lampiao';
    tora(g, v3(-0.95, noTelhado(0.95) - 0.02, BEIRAL - 0.18), v3(0.95, noTelhado(0.95) - 0.02, BEIRAL - 0.18), 0.075, P.chaleTora);
    // ------------------------------------------------ a chaminé de pedra
    if (j.chamine) { const x = -1.35, y0 = 2.0, a = H + 0.55 - y0; blocoDePedra(g, 0.78, a, 0.78, x, y0, -1.2, j.semente); tabua(g, 0.98, 0.12, 0.98, P.chalePedraClara, x, y0 + a + 0.05, -1.2); this.fumaca = new FumacaDeChamine(8, 0.85, j.semente * 0.21); this.fumaca.malha.position.set(x, y0 + a + 0.12, -1.2); g.add(this.fumaca.malha); }
    // os vasinhos no degrau e a flor no pé da parede
    this.group = o.fechar('chalezinho');
    fundir(juntarCores(this.group));
  }

  private balanco(g: THREE.Object3D, x: number, y: number, z: number, giro: number, cor: number): void {
    const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = giro; g.add(c);
    for (const s of [-1, 1]) {
      const arco: THREE.Vector3[] = []; for (let i = 0; i <= 6; i++) { const a = -0.62 + i * 0.207; arco.push(v3(s * 0.25, 0.75 - Math.cos(a) * 0.72, Math.sin(a) * 0.72)); }
      for (let i = 0; i < 6; i++) tora(c, arco[i], arco[i + 1], 0.024, P.chaleViga, { gomos: 6, semPontas: true });
      for (const [zz, h] of [[0.2, 0.52], [-0.2, 0.86]] as const) tora(c, v3(s * 0.24, 0.07, zz), v3(s * 0.24, h, zz - (zz < 0 ? 0.14 : 0)), 0.024, P.chaleViga, { gomos: 6 });
      tabua(c, 0.07, 0.03, 0.46, P.chaleViga, s * 0.24, 0.53, 0.0);
    }
    tabua(c, 0.48, 0.035, 0.44, P.chaleTabuaClara, 0, 0.32, 0); por(c, new THREE.BoxGeometry(0.42, 0.06, 0.38), cor, 0, 0.365, 0.01);
    for (let i = -2; i <= 2; i++) tabua(c, 0.05, 0.52, 0.022, P.chaleTabuaClara, i * 0.09, 0.62, -0.27, [-0.26, 0, 0]);
    tabua(c, 0.52, 0.09, 0.03, P.chaleViga, 0, 0.88, -0.34, [-0.26, 0, 0]);
  }

  update(dt: number): void { this.t += dt; this.fumaca?.update(dt); this.luz.rotation.z = Math.sin(this.t * 1.15) * 0.05; }
}
