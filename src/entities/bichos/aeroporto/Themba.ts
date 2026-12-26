import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { novaTextura, sorteio } from '../../../world/texturasDeChao';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, PescocoVivo, tom, type Casca } from './Funcionario';

/**
 * O COMANDANTE THEMBA, o avestruz piloto (o avestruz é escolha do Renan, 2026-12-22; o nome, a África do Sul e o
 * jeito são proposta minha, aceita por ele). Ave que não voa, e por isso mesmo comandante: sonhador, de discurso
 * épico, e com um defeito — no nervoso, enfia a cabeça embaixo do painel.
 *
 * O pescoço é vivo (`PescocoVivo`): a cabeça vai aonde a tarefa manda e ele acompanha. O corpo é uma bola de plumas
 * escuras com o rabo e as pontas das asas brancos; o uniforme é camisa branca com as quatro faixas no ombro, a
 * gravata de geometria colorida (a das contas do país dele) e o quepe grande demais.
 */
const CORPO: readonly [number, number, number] = [0.25, 0.24, 0.27];
const MEIO = 0.84;
const CABECA = new THREE.Vector3(0, 1.5, 0.2);

function contas(): THREE.CanvasTexture {
  return novaTextura('aero-gravata-do-themba', 0.2, (c, s) => {
    const cor = ['#ffd23f', '#e2483f', '#2f9d63', '#2f6fc4', '#ffffff']; c.fillStyle = '#1d2030'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 5; i++) { const y = i * s / 5, h = s / 5; c.fillStyle = cor[i]; c.beginPath(); c.moveTo(s * 0.5, y + 2); c.lineTo(s * 0.92, y + h / 2); c.lineTo(s * 0.5, y + h - 2); c.lineTo(s * 0.08, y + h / 2); c.fill(); c.fillStyle = cor[(i + 2) % 5]; c.beginPath(); c.moveTo(s * 0.5, y + h * 0.28); c.lineTo(s * 0.7, y + h / 2); c.lineTo(s * 0.5, y + h * 0.72); c.lineTo(s * 0.3, y + h / 2); c.fill(); }
  }, 160);
}

export class Themba extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Comandante Themba', cor: P.falaThemba };
  tarefa: 'esperar' | 'pilotar' | 'discursar' | 'enfiar' | 'chorar' | 'orgulho' | 'acenar' | 'voar' | 'manete' = 'esperar';
  /**
   * O BICO NO BOTÃO: o ponto do mundo que ele vai apertar, para onde a cabeça aponta (`x` baixa, `y` vira) e o quanto já
   * chegou (0 é a um palmo, examinando; 1 é encostado). O pescoço vai atrás.
   */
  mira: { p: THREE.Vector3; x: number; y: number; k: number } | null = null;
  /** o manche girado (radianos) e puxado (0 a 1): as asas vão junto */
  readonly manche = { rola: 0, puxa: 0 };
  private readonly giroDaMira = new THREE.Quaternion(); private readonly eulerDaMira = new THREE.Euler(); private readonly bicoDele = new THREE.Vector3();
  private readonly tuboDoPescoco = new PescocoVivo(P.thembaPele, (u) => 0.062 + 0.05 * Math.pow(1 - u, 3.2) + 0.012 * Math.pow(u, 6), 20, 16);
  private readonly aonde = CABECA.clone();
  private readonly lagrimas: THREE.Mesh[] = [];
  private readonly fios = new THREE.Group();
  private readonly nos = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  /** a cabeça já está lá embaixo? (a cena espera por isto) */
  get escondido(): boolean { return this.cabeca.position.y < 1.0; }

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 1.1, descansoMin: 3, descansoMax: 6, semente: 1994 }, {
      quadril: 0.62, perna: 0.11, cranio: [0.165, 0.145, 0.16], cabeca: [CABECA.x, CABECA.y, CABECA.z], ombro: [0.235, 0.93, 0.05], cima: 0.18, baixo: 0.2,
    });
    this.montar(); this.corpo.add(this.tuboDoPescoco.malha); this.esticar(); this.fechar('themba');
  }

  private esticar(): void {
    const [a, b, c, d] = this.nos, h = this.cabeca.position, baixo = THREE.MathUtils.clamp((1.4 - h.y) / 0.6, 0, 1);
    a.set(0, 0.95, 0.12); b.set(0, 1.12 + baixo * 0.22, 0.2 + baixo * 0.12); c.copy(h).add(new THREE.Vector3(0, -0.2 + baixo * 0.42, -0.06 - baixo * 0.06)); d.copy(h).add(new THREE.Vector3(0, -0.07 + baixo * 0.1, -0.035)); this.tuboDoPescoco.moldar(a, b, c, d);
  }

  private montar(): void {
    const c = this.corpo, h = this.cabeca, pl = P.thembaPluma, pc = P.thembaPlumaClara, br = P.thembaBranco, pele = P.thembaPele, r = sorteio(67);
    // ---- as pernonas de corredor: a coxa forte, a canela fina e os dois dedos
    this.pernas.forEach((p) => {
      this.esfera(p, pele, 0.082, 0.16, 0.09, 0, -0.1, 0, 18); this.tubo(p, P.thembaPeleEscura, [[0, -0.2, 0.0], [0, -0.33, -0.025], [0, -0.45, -0.012], [0, -0.59, 0]], 0.027, 16, 10); this.esfera(p, P.thembaPeleEscura, 0.038, 0.042, 0.04, 0, -0.32, -0.022, 14);
      const d1 = this.capsula(p, P.thembaPeleEscura, 0.026, 0.11, 0.008, -0.594, 0.06); d1.rotation.x = Math.PI / 2; const d2 = this.capsula(p, P.thembaPeleEscura, 0.018, 0.06, 0.05, -0.602, 0.03); d2.rotation.set(Math.PI / 2, 0, -0.35); this.esfera(p, 0x4b3b38, 0.018, 0.016, 0.022, 0.008, -0.597, 0.135, 10);
    });
    // ---- a bola de plumas: o miolo e os tufos em volta (por baixo da camisa eles não entram)
    this.esfera(c, pl, ...CORPO, 0, MEIO, 0, 26);
    for (let i = 0; i < 46; i++) { const ay = -0.95 + (i / 46) * 1.35, ax = i * 2.4; if (Math.cos(ax) > -0.5 && ay > -0.36) continue; const g = new THREE.Group(), l = 0.075 + r() * 0.03; this.esfera(g, i % 3 ? pl : pc, l * 0.8, l * 1.05, l * 0.5, 0, -0.02, 0, 10); this.pousar(g, ax, ay, 0.004, c, CORPO); g.position.y += MEIO; g.rotateX(0.35); }
    // o rabo branco, um leque de plumas fofas
    for (let i = 0; i < 9; i++) { const k = (i - 4) / 4, f = this.esfera(c, i % 2 ? br : tom(br, 0.93), 0.062, 0.115, 0.045, k * 0.13, 0.92 - Math.abs(k) * 0.05, -0.31 + Math.abs(k) * 0.05, 12); f.rotation.set(-0.72, 0, -k * 0.6); }
    // ---- a camisa branca de piloto, a gola, as faixas do ombro e a gravata
    const cam: Casca = { de: 0.2, ate: 1.72, folga: (k) => 1.085 + k * 0.02, painel: [-1.95, 1.95] }; this.casca(c, CORPO, MEIO, cam, P.thembaCamisa, 44, 14);
    const barra = [-1.95, 1.95]; for (const a of barra) this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => this.naRoupa(CORPO, MEIO, cam, i / 13, a))), 26, 0.008, 6), tom(0xffffff, 0.86)); this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => this.naRoupa(CORPO, MEIO, cam, 1, -1.95 + 3.9 * i / 29))), 56, 0.008, 6), tom(0xffffff, 0.86));
    this.malha(c, new THREE.LatheGeometry([[0.135, -0.05], [0.118, 0.0], [0.104, 0.034], [0.112, 0.036], [0.128, 0.0]].map(([x, y]) => new THREE.Vector2(x, y)), 34).rotateX(0.32), toon(P.thembaCamisa, { doubleSide: true }), 0, 1.045, 0.1); for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(s * 0.095, 0.035); f.lineTo(s * 0.07, -0.05); f.closePath(); const g = this.malha(c, new THREE.ExtrudeGeometry(f, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }), P.thembaCamisa, 0, 1.02, 0.232); g.rotation.x = -0.45; }
    const gr = toon(0xffffff, { mapa: contas(), doubleSide: true }), NG = 12, pos: number[] = [], uv: number[] = [], id: number[] = []; for (let i = 0; i <= NG; i++) { const k = i / NG, larg = 0.075 + 0.1 * k - (k > 0.86 ? (k - 0.86) * 1.15 : 0), kk = 0.34 + k * 0.62; for (const s of [-1, 0, 1]) { const p = this.naRoupa(CORPO, MEIO, { ...cam, folga: 1.125 }, kk, s * larg / Math.max(0.35, Math.sin(cam.de + (cam.ate - cam.de) * kk))); pos.push(p.x, p.y, p.z + (s ? 0 : 0.006)); uv.push((s + 1) * 0.1, -p.y); } if (i < NG) for (const q of [0, 1]) { const a = i * 3 + q, b = a + 3; id.push(a, b, a + 1, a + 1, b, b + 1); } }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(id); gg.computeVertexNormals(); this.malha(c, gg, gr); const no = this.malha(c, new THREE.CapsuleGeometry(0.024, 0.018, 4, 10), P.ramonVermelho, 0, 1.012, 0.252); no.rotation.x = -0.4;
    // ---- as asas: a manga curta, as faixas douradas, a pluma e a ponta branca
    this.bracos.forEach((b, i) => {
      const s = i ? 1 : -1, a = this.antebracos[i], m = this.maos[i];
      this.esfera(b, P.thembaCamisa, 0.075, 0.105, 0.085, 0, -0.045, 0, 18); const ep = new THREE.Group(); ep.position.set(-s * 0.012, 0.052, 0); ep.rotation.z = -s * 0.42; b.add(ep); this.malha(ep, new THREE.BoxGeometry(0.115, 0.012, 0.062), P.thembaQuepe); for (let k = 0; k < 4; k++) this.malha(ep, new THREE.BoxGeometry(0.011, 0.016, 0.066), P.boutiqueOuro, s * (0.044 - k * 0.022), 0.001, 0);
      this.esfera(b, pl, 0.055, 0.08, 0.062, 0, -0.14, 0, 14); this.esfera(a, pl, 0.05, 0.12, 0.062, 0, -0.07, 0, 16); for (let k = 0; k < 5; k++) { const f = this.esfera(a, k > 2 ? br : k % 2 ? pc : pl, 0.026, 0.075, 0.034, s * 0.018, -0.04 - k * 0.032, -0.045, 10); f.rotation.x = 0.5; }
      for (const k of [-1, 0, 1]) { const f = this.esfera(m, k ? br : tom(br, 0.94), 0.024, 0.062, 0.028, 0, -0.018, 0.008 + k * 0.03, 10); f.rotation.x = -k * 0.35; }
    });
    // ---- a cabeça: pequena para um avestruz e enorme para um chibi; os olhões de cílio, o bico chato
    this.esfera(h, pele, ...this.m.cranio, 0, 0, 0, 30); this.esfera(h, tom(pele, 1.16), 0.105, 0.075, 0.09, 0, -0.05, 0.085, 18);
    const B = new THREE.Group(); B.position.set(0, -0.045, 0.135); B.rotation.x = 0.1; h.add(B); this.esfera(B, P.thembaBico, 0.072, 0.024, 0.088, 0, 0.012, 0.035, 20); this.esfera(B, tom(P.thembaBico, 0.82), 0.064, 0.02, 0.076, 0, -0.016, 0.03, 18); for (const s of [-1, 1]) this.esfera(B, tom(P.thembaBico, 0.55), 0.006, 0.004, 0.012, s * 0.024, 0.032, 0.06, 8);
    for (const s of [-1, 1] as const) { const an = new THREE.Group(); this.esfera(an, 0xfffaf2, 0.062, 0.068, 0.012, 0, 0, 0, 20); this.pousar(an, s * 0.56, 0.24, 0.0005); this.olho(s, 0.56, 0.24, 0.043, 0.052, { fora: 0.0105, cilios: 4, cor: 0x33211b }); this.bochecha(s, 0.95, -0.12, 0.034); const so = this.tubo(h, pl, [[-0.045, 0, 0], [0.0, 0.014, 0.006], [0.046, -0.004, 0]], 0.0075, 10, 6); this.pousar(so, s * 0.5, 0.74, 0.006); so.rotateZ(s * 0.16); }
    // os fiapos de cabelo que escapam do quepe
    const fi = this.fios; fi.name = 'fios'; h.add(fi); for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * 0.34; this.tubo(fi, pc, [[Math.sin(a) * 0.12, 0.085, Math.cos(a) * 0.115], [Math.sin(a) * 0.17, 0.1 + (i % 3) * 0.02, Math.cos(a) * 0.165], [Math.sin(a) * 0.2, 0.075 + (i % 2) * 0.05, Math.cos(a) * 0.2]], 0.006, 8, 5); }
    // o quepe: a copa larga, a faixa com o cordão, a pala e o brevê com coração
    const q = new THREE.Group(); q.position.set(0, 0.115, -0.012); q.rotation.set(-0.12, 0, 0.07); h.add(q);
    this.malha(q, new THREE.LatheGeometry([[0, 0.115], [0.09, 0.118], [0.175, 0.098], [0.196, 0.075], [0.188, 0.055], [0.15, 0.03], [0.147, -0.012], [0, -0.012]].map(([x, y]) => new THREE.Vector2(x, y)), 40).scale(1, 1, 0.94), toon(0xffffff, { doubleSide: true })); this.malha(q, new THREE.CylinderGeometry(0.1505, 0.1535, 0.044, 40, 1, true).scale(1, 1, 0.94), toon(P.thembaQuepe, { doubleSide: true }), 0, 0.01, 0);
    this.malha(q, new THREE.TorusGeometry(0.154, 0.0055, 7, 40, Math.PI * 0.86).rotateX(Math.PI / 2).rotateY(-Math.PI * 0.07).scale(1, 1, 0.94), P.boutiqueOuro, 0, -0.004, 0);
    { const N = 22, M = 4, ps: number[] = [], u: number[] = [], ix: number[] = []; for (const lado of [0, 1]) for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N - 0.5) * 2.2, k = j / M, av = Math.pow(Math.cos(a * 1.4), 0.8) * 0.085 * k; ps.push(Math.sin(a) * (0.152 + av * 0.6), -0.012 - 0.05 * k * k - lado * 0.008, (Math.cos(a) * 0.143 + av)); u.push(0, 0); } const n1 = (M + 1) * (N + 1); for (const lado of [0, 1]) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = lado * n1 + j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } for (let i = 0; i < N; i++) { const a = M * (N + 1) + i, b = n1 + a; ix.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); this.malha(q, g, toon(P.aeroPreto, { doubleSide: true })); }
    const bv = new THREE.Group(); bv.position.set(0, 0.052, 0.157); bv.rotation.x = 0.28; q.add(bv); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const f = this.esfera(bv, P.boutiqueOuro, 0.026 - i * 0.005, 0.0065, 0.005, s * (0.032 + i * 0.001), 0.008 - i * 0.01, 0, 10); f.rotation.z = s * (0.3 - i * 0.1); } this.esfera(bv, P.aeroCoral, 0.013, 0.013, 0.007, 0, 0.002, 0.004, 12);
    for (const s of [-1, 1]) { const g = this.esfera(h, toon(0x9fdcf5, { glow: 0.25 }), 0.013, 0.021, 0.01, s * 0.1, 0, 0.15, 10); g.name = `lagrima-${s}`; g.visible = false; this.lagrimas.push(g); }
  }

  /** a ponta do bico, no mundo */
  pontaDoBico(v = new THREE.Vector3()): THREE.Vector3 { this.group.updateMatrixWorld(true); return this.cabeca.localToWorld(v.set(0, -0.045, 0.257)); }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    const T = this.tarefa, chora = T === 'chorar', a = this.aonde; this.soltarAsMaos(); a.copy(CABECA); this.pressaDoOlhar = 5; let pressa = 5;
    this.lagrimas.forEach((l, i) => { l.visible = chora; const k = (t * 0.6 + i * 0.5) % 1, s = i ? 1 : -1; l.position.set(s * (0.1 + k * 0.035), 0.012 - k * 0.09, 0.148 - k * 0.03); const e = Math.min(1, k * 6); l.scale.set(0.013 * e, 0.021 * e, 0.01); });
    this.fios.rotation.z = Math.sin(t * 2.7) * 0.05;
    if (andando) a.z += Math.sin(t * 9) * 0.05;
    else switch (T) {
      case 'pilotar': { const m = this.manche, s = Math.sin(m.rola) * 0.15, z = 0.4 - m.puxa * 0.09; this.levarMao(0, [-0.13, 0.86 - s, z]); this.levarMao(1, [0.13, 0.86 + s, z]); a.y += Math.sin(t * 0.9) * 0.012 + m.puxa * 0.05; a.x -= m.rola * 0.09; a.z -= m.puxa * 0.05; this.olhar.x = 0.02 - m.puxa * 0.22; this.olhar.z = m.rola * 0.3; break; }
      case 'manete': this.dobra = 0.28; a.set(-0.03, 1.46, 0.27); this.olhar.y = -0.18; break;
      case 'discursar': { const k = Math.sin(t * 0.9); this.levarMao(0, [-0.42, 1.22 + k * 0.05, 0.24]); this.levarMao(1, [0.04, 0.97, 0.31]); a.set(0.03, 1.56, 0.16); this.olhar.x = -0.2; this.olhar.y = -0.32 + k * 0.1; break; }
      case 'enfiar': this.dobra = 0.2; if (this.sentado) a.set(0, 0.56, 0.78); else a.set(0, 0.78, 0.6); this.olhar.x = 1.5; this.levarMao(0, [-0.24, 1.0, 0.36]); this.levarMao(1, [0.24, 1.0, 0.36]); pressa = 9; this.pressaDoOlhar = 9; break;
      case 'chorar': this.levarMao(0, [-0.05, 0.99, 0.32]); a.y += Math.sin(t * 5) * 0.01; this.olhar.x = -0.06; this.olhar.z = 0.12; break;
      case 'orgulho': this.levarMao(0, [-0.33, 0.8, 0.08]); this.levarMao(1, [0.33, 0.8, 0.08]); a.set(0, 1.55, 0.15); this.olhar.x = -0.14; break;
      case 'voar': { const k = Math.sin(t * 2.6) * 0.1; this.levarMao(0, [-0.6, 1.06 + k, 0.06]); this.levarMao(1, [0.6, 1.06 + k, 0.06]); a.set(0, 1.55, 0.22); this.olhar.x = -0.1; this.olhar.z = Math.sin(t * 1.3) * 0.1; break; }
      case 'acenar': this.levarMao(0, [-0.42 + Math.sin(t * 8) * 0.06, 1.3, 0.14]); this.olhar.z = 0.08; break;
      default: if (this.conversando) { this.levarMao(0, [-0.3, 0.97 + Math.sin(t * 2) * 0.05, 0.28]); this.olhar.y = 0; } else a.x = Math.sin(t * 0.5) * 0.02;
    }
    if (this.mira) { // a cabeça vai aonde o bico precisa, e o pescoço acompanha
      const m = this.mira; this.olhar.x = m.x; this.olhar.y = m.y; this.olhar.z = (1 - m.k) * 0.16; pressa = this.pressaDoOlhar = 9 + m.k * m.k * 60; this.giroDaMira.setFromEuler(this.eulerDaMira.set(m.x, m.y, this.olhar.z)); this.group.worldToLocal(a.copy(m.p)).sub(this.corpo.position); a.sub(this.bicoDele.set(0, -0.045, 0.257 + 0.12 * (1 - m.k)).applyQuaternion(this.giroDaMira));
    }
    this.cabeca.position.lerp(a, Math.min(1, dt * pressa)); this.esticar();
  }
}
