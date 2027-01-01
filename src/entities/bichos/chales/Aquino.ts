import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { novaTextura } from '../../../world/texturasDeChao';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom } from '../aeroporto/Funcionario';

/**
 * O SEU AQUINO, o dono do condomínio dos chalés (pedido do Renan, 2026-12-24): "um Ursão alto e bem vestido, que é viciado
 * em peixes […] ele não come, só adora eles […] parece intimidador mas é gente boa, fala sério sobre o condomínio mas mais
 * animado falando sobre peixes". O nome é provisório.
 *
 * Dois metros e meio de urso escuro de costeleta e sobrancelha prateadas (a Tia Liz, a outra ursa do jogo, é cor de mel e
 * cacheada). O terno risca de giz com lapela, o colete vinho com a corrente do relógio, a gravata verde-água de peixinhos,
 * o alfinete de peixe na lapela e o lenço no bolso, dobrado em rabo de peixe.
 *
 * O ROSTO conta o jeito dele: a sobrancelha fechada e a boca reta falando do condomínio; a sobrancelha lá em cima e a boca
 * aberta falando de peixe (`animo`, de 0 a 1, anda sozinho para o que a tarefa pede).
 */
type Meias = readonly [number, number, number];
const CORPO: Meias = [0.5, 0.56, 0.41], MEIO = 1.12, TAU = Math.PI * 2;

function riscaDeGiz(): THREE.CanvasTexture {
  return novaTextura('ursao-risca-de-giz', 0.16, (c, s) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(255,255,255,1)'; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(20,26,44,0.1)'; c.fillRect(0, 0, s, s); c.fillStyle = '#ffffff'; for (const x of [0.25, 0.75]) c.fillRect(s * x - 3, 0, 6, s); }, 128);
}
function peixinhos(): THREE.CanvasTexture {
  return novaTextura('ursao-gravata', 0.1, (c, s) => {
    c.fillStyle = `#${new THREE.Color(P.ursaoGravata).getHexString()}`; c.fillRect(0, 0, s, s); c.fillStyle = `#${new THREE.Color(P.ursaoOuro).getHexString()}`;
    for (const [x, y, v] of [[0.26, 0.26, 1], [0.76, 0.76, -1]] as const) { c.save(); c.translate(s * x, s * y); c.scale(v, 1); c.beginPath(); c.ellipse(-3, 0, s * 0.13, s * 0.075, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(s * 0.07, 0); c.lineTo(s * 0.19, -s * 0.09); c.lineTo(s * 0.19, s * 0.09); c.fill(); c.restore(); }
  }, 128);
}

export type TarefaDoAquino = 'costas' | 'mesa' | 'serio' | 'animado' | 'tamanho' | 'chave' | 'emocionado' | 'aplaudir' | 'acenar' | 'pensar' | 'encostar' | /** de mão para trás, no puxador do carrinho de chá (também andando) */ 'puxar';

/** o que muda em quem veste o mesmo terno: a cor da pata, e se a cabeça é a dele (o Doutor Nemésio, do avesso, põe um aquário) */
export interface JeitoDoTerno { pata?: number; semCabeca?: boolean; etiqueta?: string }

export class Aquino extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Seu Aquino', cor: P.falaAquino };
  tarefa: TarefaDoAquino = 'mesa';
  /** com a palavra (a cena liga): a boca abre e fecha */
  falando = false;
  /** a chave que ele estende na tarefa `chave` (a cena põe o modelo aqui) */
  readonly naPata = new THREE.Group();
  private readonly sobrancelhas: THREE.Group[] = [];
  private readonly orelhas: THREE.Group[] = [];
  private readonly boca = new THREE.Group();
  private readonly labio = new THREE.Group();
  private readonly lenco = new THREE.Group();
  private animo = 0; private abre = 0;

  constructor(area: AreaDoBicho, jeito: JeitoDoTerno = {}) {
    super(area, { velocidade: 0.55, descansoMin: 6, descansoMax: 12, semente: 77 }, {
      quadril: 0.62, perna: 0.2, cranio: [0.4, 0.355, 0.345], cabeca: [0, 1.98, 0.07], ombro: [0.435, 1.41, 0.02], cima: 0.35, baixo: 0.36,
    });
    this.montar(jeito.pata ?? P.ursaoPelo, !jeito.semCabeca); this.fechar(jeito.etiqueta ?? 'seu-aquino');
  }

  /** uma tira de roupa na casca, com os dois ângulos mudando com a descida `k` */
  private tira(a0: (k: number) => number, a1: (k: number) => number, de: number, ate: number, folga: (k: number, a: number) => number, cor: number | THREE.Material, colunas = 12, linhas = 16): THREE.Mesh {
    const pos: number[] = [], uv: number[] = [], id: number[] = [];
    for (let j = 0; j <= linhas; j++) { const k = j / linhas, x0 = a0(k), x1 = a1(k); for (let i = 0; i <= colunas; i++) { const a = x0 + ((x1 - x0) * i) / colunas, p = this.naRoupa(CORPO, MEIO, { de, ate, folga }, k, a); pos.push(p.x, p.y, p.z); uv.push(a * 0.46, p.y); if (j < linhas && i < colunas) { const q = j * (colunas + 1) + i, b = q + colunas + 1; id.push(q, b, q + 1, q + 1, b, b + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
    return this.malha(this.corpo, g, typeof cor === 'number' ? toon(cor, { doubleSide: true }) : cor);
  }

  private montar(pelo: number, comCabeca: boolean): void {
    const c = this.corpo, pano = toon(P.ursaoTerno, { mapa: riscaDeGiz(), doubleSide: true });
    /** o paletó cai reto da barriga para baixo (a casca fecharia no quadril) */
    const reto = (de: number, ate: number, f: number) => (k: number): number => { const t = de + (ate - de) * k; return t > 1.62 ? (f / Math.sin(t)) * (1 - (t - 1.62) * 0.09) : f; };
    // ---- as pernas: a calça com o vinco e o sapato engraxado
    this.pernas.forEach((p) => {
      this.malha(p, new THREE.CylinderGeometry(0.175, 0.145, 0.56, 20), pano, 0, -0.24, 0); this.malha(p, new THREE.TorusGeometry(0.143, 0.02, 6, 22).rotateX(Math.PI / 2), P.ursaoTernoLapela, 0, -0.51, 0);
      const s = this.esfera(p, P.ursaoSapato, 0.135, 0.095, 0.22, 0, -0.545, 0.07, 20); s.position.y = -0.54; this.esfera(p, tom(P.ursaoSapato, 1.45), 0.05, 0.02, 0.05, -0.03, -0.462, 0.17, 10); this.malha(p, new THREE.CylinderGeometry(0.13, 0.135, 0.04, 20).scale(1, 1, 1.55), 0x241a18, 0, -0.6, 0.065);
    });
    // ---- o tronco: a camisa, o colete, a calça em cima e o paletó aberto em V
    this.esfera(c, P.ursaoCamisa, CORPO[0] * 0.99, CORPO[1] * 0.99, CORPO[2] * 0.99, 0, MEIO, 0, 30);
    this.tira(() => 0, () => TAU, 1.62, 2.75, reto(1.62, 2.75, 0.985), pano, 40, 8);
    const veVe = (k: number): number => 0.5 * Math.max(0.0, 1 - k * 2.6); // (o decote do colete)
    for (const s of [1, -1]) this.tira((k) => s * veVe(k), () => s * 1.1, 0.42, 1.98, reto(0.42, 1.98, 1.035), P.ursaoColete, 10, 18);
    const V = (k: number): number => (k < 0.52 ? 0.72 - k * 1.06 : 0.169 + (k - 0.52) * 0.5), DE = 0.3, ATE = 2.6, F = reto(DE, ATE, 1.09);
    this.tira((k) => V(k), (k) => TAU - V(k), DE, ATE, (k) => F(k), pano, 56, 22);
    // a barra, a lapela de bico e os dois botões do paletó
    const L = DE + (ATE - DE) * 0.52; for (const s of [1, -1]) { const v = (k: number): number => V(k * 0.52); this.tira((k) => s * v(k), (k) => s * (v(k) + 0.34 * Math.sin(Math.min(1, (1 - k) * 1.5) * Math.PI * 0.5) * (k < 0.34 ? 1 : 0.86) + 0.012), DE + 0.04, L, () => 1.115, P.ursaoTernoLapela, 8, 20); }
    for (const y of [0.985, 0.87]) this.esfera(c, P.ursaoOuro, 0.022, 0.022, 0.012, 0.125, y, 0.433, 12);
    for (const y of [1.23, 1.12, 1.01, 0.9]) this.esfera(c, P.ursaoOuro, 0.016, 0.016, 0.01, 0, y, 0.429 - Math.abs(y - 1.12) * 0.09, 10);
    // a corrente do relógio, de um lado ao outro do colete
    this.tubo(c, P.ursaoOuro, [[-0.11, 1.0, 0.432], [-0.055, 0.945, 0.447], [0.01, 0.95, 0.449], [0.02, 0.99, 0.445]], 0.0085, 22, 6); this.esfera(c, P.ursaoOuro, 0.033, 0.033, 0.012, -0.055, 0.918, 0.442, 14);
    // o colarinho, o nó e a gravata de peixinhos
    this.capsula(c, pelo, 0.2, 0.12, 0, 1.68, 0.04); this.malha(c, new THREE.CylinderGeometry(0.2, 0.24, 0.1, 26, 1, true), toon(P.ursaoCamisa, { doubleSide: true }), 0, 1.645, 0.045);
    for (const s of [-1, 1]) { const f = new THREE.Shape([[0, 0.07], [0.15, 0.05], [0.11, -0.075], [0.015, 0]].map(([x, y]) => new THREE.Vector2(s * x, y))); const m = this.malha(c, new THREE.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: false }), P.ursaoCamisa, s * 0.012, 1.63, 0.262); m.rotation.set(-0.5, s * 0.5, 0); }
    const gr = toon(0xffffff, { mapa: peixinhos(), doubleSide: true }), no = this.malha(c, new THREE.CylinderGeometry(0.062, 0.04, 0.085, 4).rotateY(Math.PI / 4).scale(1, 1, 0.6), P.ursaoGravata, 0, 1.585, 0.318); no.rotation.x = -0.35;
    this.tira((k) => -0.09 - k * 0.075, (k) => 0.09 + k * 0.075, 0.68, 1.36, () => 1.052, gr, 6, 12);
    // o lenço em rabo de peixe e o alfinete de peixe da lapela
    const bolso = this.naRoupa(CORPO, MEIO, { de: DE, ate: ATE, folga: 1.105 }, 0.47, 0.82), b = new THREE.Group(); b.position.copy(bolso); b.rotation.set(-0.12, 0.72, 0); c.add(b); for (const s of [-1, 1]) this.malha(b, new THREE.ConeGeometry(0.05, 0.115, 4).scale(1, 1, 0.3), P.coralLaranja, s * 0.036, 0.045, 0).rotation.z = Math.PI - s * 0.45; this.malha(b, new THREE.BoxGeometry(0.15, 0.022, 0.012), P.ursaoTernoLapela, 0, -0.015, 0);
    const pin = new THREE.Group(); pin.position.copy(this.naRoupa(CORPO, MEIO, { de: DE, ate: ATE, folga: 1.14 }, 0.3, -0.62)); pin.rotation.set(-0.35, -0.62, 0.25); c.add(pin); this.esfera(pin, P.ursaoOuro, 0.04, 0.026, 0.012, 0, 0, 0, 14); this.malha(pin, new THREE.ConeGeometry(0.027, 0.036, 3).scale(1, 1, 0.4), P.ursaoOuro, -0.048, 0, 0).rotation.z = -Math.PI / 2; this.esfera(pin, 0x2b2440, 0.006, 0.006, 0.006, 0.02, 0.006, 0.011, 6);
    // o rabinho, por baixo do paletó
    if (comCabeca) this.esfera(c, pelo, 0.085, 0.08, 0.075, 0, 0.74, -0.43, 14);
    // ---- os braços: a manga larga, o punho com a abotoadura e a pata com as almofadas
    this.bracos.forEach((br, i) => {
      const s = i ? 1 : -1; this.esfera(br, pano, 0.155, 0.15, 0.16, 0, -0.015, 0, 20); this.malha(br, new THREE.CylinderGeometry(0.152, 0.138, 0.32, 20), pano, 0, -0.18, 0);
      const a = this.antebracos[i]; this.esfera(a, pano, 0.14, 0.13, 0.14, 0, 0, 0, 18); this.malha(a, new THREE.CylinderGeometry(0.14, 0.125, 0.25, 20), pano, 0, -0.13, 0); this.malha(a, new THREE.CylinderGeometry(0.112, 0.112, 0.06, 20), P.ursaoCamisa, 0, -0.275, 0); this.esfera(a, P.ursaoOuro, 0.018, 0.018, 0.018, s * 0.11, -0.28, 0.02, 10);
      const m = this.maos[i]; this.esfera(m, pelo, 0.125, 0.115, 0.13, 0, -0.03, 0.0, 20); for (const [x, z] of [[-0.06, 0.09], [0, 0.112], [0.06, 0.09]] as const) this.esfera(m, pelo, 0.042, 0.045, 0.045, x, -0.075, z, 12); this.esfera(m, pelo, 0.042, 0.052, 0.045, -s * 0.105, -0.02, 0.04, 12);
      this.esfera(m, P.ursaoFocinho, 0.062, 0.022, 0.05, 0, -0.135, 0.0, 14);
    });
    if (comCabeca) this.montarACabeca(pelo);
    // ---- o que vai na pata: a chave (a cena põe) e o lenço
    this.naPata.name = 'na-pata'; this.naPata.position.set(0, -0.12, 0.1); this.naPata.visible = false; this.maos[0].add(this.naPata); this.aprumar(this.naPata, 0);
    const l = this.lenco; l.name = 'lenco'; l.visible = false; l.position.set(0, -0.06, 0.12); this.maos[1].add(l); const g = new THREE.PlaneGeometry(0.26, 0.26, 7, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * 0.02 + Math.cos(p.getY(i) * 24) * 0.016); g.computeVertexNormals(); this.malha(l, g, toon(P.coralLaranja, { doubleSide: true })); this.aprumar(l, 1);
  }

  /** a cabeça: o crânio largo, as orelhas, o focinho e as costeletas prateadas */
  private montarACabeca(pelo: number): void {
    const h = this.cabeca;
    this.esfera(h, pelo, ...this.m.cranio, 0, 0, 0, 32); this.esfera(h, P.ursaoPeloClaro, 0.2, 0.1, 0.13, 0, 0.215, 0.165, 18);
    for (const s of [-1, 1] as const) {
      const o = new THREE.Group(); o.name = `orelha-${s}`; o.position.set(s * 0.295, 0.27, -0.02); o.rotation.set(0.05, s * 0.25, -s * 0.28); h.add(o); this.orelhas.push(o); this.esfera(o, pelo, 0.135, 0.13, 0.075, 0, 0.03, 0, 20); this.esfera(o, P.ursaoFocinho, 0.08, 0.076, 0.03, 0, 0.022, 0.06, 16);
      // a costeleta: tufos que descem da têmpora até o queixo
      for (let i = 0; i < 6; i++) { const k = i / 5, q = this.esfera(h, i % 2 ? P.ursaoPrata : tom(P.ursaoPrata, 0.9), 0.055 + Math.sin(k * 3.14) * 0.028, 0.085, 0.05, 0, 0, 0, 12); this.pousar(q, s * (1.42 - k * 0.34), 0.06 - k * 0.72, -0.012); q.rotation.z += s * (0.5 - k * 0.7); }
      this.olho(s, 0.42, 0.12, 0.047, 0.06, { fora: 0.004 }); this.bochecha(s, 0.86, -0.2, 0.056);
      // a sobrancelha grossa: três tufos num pivô
      const b = new THREE.Group(); b.name = `sobrancelha-${s}`; this.pousar(b, s * 0.44, 0.44, 0.018); h.add(b); this.sobrancelhas.push(b); const M = new THREE.Group(); b.add(M); for (const [x, r, a] of [[-0.052, 0.036, 0.1], [0.0, 0.042, 0], [0.055, 0.034, -0.16]] as const) { const t = this.esfera(M, P.ursaoPrata, 0.05, r, 0.032, s * x, 0, 0, 12); t.rotation.z = s * a; }
    }
    this.esfera(h, P.ursaoFocinho, 0.205, 0.15, 0.155, 0, -0.105, 0.265, 28); this.esfera(h, P.ursaoNariz, 0.076, 0.053, 0.05, 0, -0.018, 0.402, 18); this.esfera(h, 0xffffff, 0.022, 0.012, 0.01, -0.024, 0.008, 0.44, 8); this.malha(h, new THREE.CapsuleGeometry(0.0065, 0.05, 3, 6), P.ursaoNariz, 0, -0.092, 0.42).rotation.x = 0.12;
    // o cavanhaque
    for (const [x, y, r] of [[0, -0.27, 0.06], [-0.05, -0.245, 0.045], [0.05, -0.245, 0.045]] as const) this.esfera(h, x ? tom(P.ursaoPrata, 0.92) : P.ursaoPrata, r, r * 1.15, r * 0.8, x, y, 0.27, 12);
    // a boca séria (um traço que desce nas pontas) e a de quem achou um peixe
    this.labio.name = 'labio'; this.labio.position.set(0, -0.15, 0.405); h.add(this.labio); for (const s of [-1, 1]) this.tubo(this.labio, P.ursaoNariz, [[0, 0.022, 0.012], [s * 0.04, 0.0, 0.004], [s * 0.085, 0.004, -0.024], [s * 0.112, 0.026, -0.052]], 0.0068, 10, 6);
    this.boca.name = 'boca'; this.boca.position.set(0, -0.148, 0.37); h.add(this.boca); this.esfera(this.boca, P.ursaoBoca, 0.092, 0.062, 0.05, 0, -0.018, 0, 20); this.esfera(this.boca, P.ursaoLingua, 0.055, 0.03, 0.036, 0, -0.044, 0.022, 14); this.boca.visible = false;
  }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    const T = this.tarefa, feliz = T === 'animado' || T === 'tamanho' || T === 'aplaudir' || T === 'acenar', alvo = feliz ? 1 : T === 'emocionado' ? 0.55 : T === 'chave' ? 0.4 : 0;
    this.animo += (alvo - this.animo) * (1 - Math.exp(-dt * 7)); const a = this.animo, k = 1 - Math.exp(-dt * 16);
    // a boca: aberta e viva quando se anima; séria, ela só entreabre no ritmo da fala
    const mexe = this.falando ? 0.5 + Math.abs(Math.sin(t * 9.4) * Math.sin(t * 4.1 + 1)) * 0.75 : 0; this.abre += ((feliz ? 0.62 + mexe * 0.5 : mexe * 0.55) - this.abre) * k; this.boca.visible = this.abre > 0.08; this.boca.scale.set(0.72 + a * 0.32, Math.max(0.05, this.abre), 1); this.labio.visible = !feliz || a < 0.5; this.labio.position.y = -0.15 + this.abre * 0.035;
    this.sobrancelhas.forEach((b, i) => { const s = i ? 1 : -1, m = b.children[0]; m.rotation.z = -s * (0.34 - a * 0.62 - (T === 'emocionado' ? 0.55 : 0)); m.position.y = -0.026 + a * 0.062 + (feliz ? Math.sin(t * 5) * 0.008 : 0); });
    const tic = Math.max(0, Math.sin(t * 0.71 + 2) - 0.94) * 12; this.orelhas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = -s * (0.28 - a * 0.12) + s * Math.sin(t * 17) * 0.13 * tic; });
    this.naPata.visible = T === 'chave'; this.lenco.visible = T === 'emocionado'; this.soltarAsMaos(); if (T === 'puxar') { this.levarMao(1, [0.3, 0.94, -0.5]); this.dobra = andando ? 0.07 : 0.03; } if (andando) return;
    if (this.falando) this.olhar.x += Math.sin(t * 3.3) * 0.035;
    switch (T) {
      case 'costas': this.levarMao(0, [-0.12, 0.98, -0.53]); this.levarMao(1, [0.1, 1.02, -0.55]); this.olhar.y = Math.sin(t * 0.33) * 0.28; this.olhar.x = -0.05 + Math.sin(t * 0.21) * 0.06; break;
      case 'mesa': this.levarMao(0, [-0.4, 1.08, 0.56]); this.levarMao(1, [0.4, 1.08, 0.56]); this.dobra = 0.09; this.olhar.x += 0.06; break;
      case 'encostar': this.levarMao(0, [-0.4, 1.08, 0.56]); this.levarMao(1, [0.34, 1.12, 0.5]); this.dobra = 0.24; this.olhar.x = 0.16; break;
      case 'serio': this.levarMao(0, [-0.16, 1.27 + Math.sin(t * 2.4) * 0.02, 0.5]); this.levarMao(1, [0.12, 1.0, -0.53]); break;
      case 'pensar': this.levarMao(0, [-0.1, 1.68, 0.5]); this.levarMao(1, [0.02, 1.16, 0.5]); this.olhar.x = -0.06; this.olhar.z = 0.09; break;
      case 'animado': { const p = Math.sin(t * 4.6), q = Math.sin(t * 4.6 + 1.3); this.levarMao(0, [-0.62 - p * 0.05, 1.5 + p * 0.1, 0.36]); this.levarMao(1, [0.62 + q * 0.05, 1.5 + q * 0.1, 0.36]); this.olhar.x = -0.09 + Math.sin(t * 4.6) * 0.05; this.olhar.z = Math.sin(t * 2.3) * 0.08; this.corpo.position.y += 0; break; }
      case 'tamanho': { const l = 0.3 + (0.5 + 0.5 * Math.sin(t * 1.7)) * 0.26; this.levarMao(0, [-l, 1.34, 0.52]); this.levarMao(1, [l, 1.34, 0.52]); this.olhar.x = 0.07; break; }
      case 'aplaudir': { const p = Math.abs(Math.sin(t * 7.2)); this.levarMao(0, [-0.07 - p * 0.17, 1.42, 0.55]); this.levarMao(1, [0.07 + p * 0.17, 1.44, 0.55]); this.olhar.z = Math.sin(t * 3.6) * 0.06; break; }
      case 'acenar': this.levarMao(1, [0.66 + Math.sin(t * 6) * 0.09, 1.86, 0.24]); this.levarMao(0, [-0.4, 1.08, 0.5]); this.olhar.z = -0.08; break;
      case 'chave': this.levarMao(0, [-0.12, 1.34, 0.66]); this.levarMao(1, [0.1, 1.0, -0.53]); this.olhar.x = 0.14; break;
      case 'emocionado': this.levarMao(1, [0.17, 1.96 + Math.sin(t * 5) * 0.012, 0.42]); this.levarMao(0, [-0.13, 1.3, 0.5]); this.olhar.x = 0.14; this.olhar.z = 0.08; break;
    }
  }
}
