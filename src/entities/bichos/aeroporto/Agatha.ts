import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { novaTextura, sorteio } from '../../../world/texturasDeChao';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom } from './Funcionario';

/**
 * A AGATHA, a coruja-das-torres da segurança (a coruja é escolha do Renan, 2026-12-22; o nome e o
 * jeito são proposta minha, aceita por ele). Inglesa e detetive: olha o raio-X de uma mala e
 * deduz a vida inteira do dono, de lupa na asa.
 *
 * O que faz ler coruja-das-torres: o CORAÇÃO branco da cara (um remendo na casca do crânio, com a
 * borda caramelo), os olhos pretos grandes, o biquinho no meio, e o corpo em gota com o peito claro
 * de pintinhas. O tweed é o dela: a capa curta de ombro e o boné de duas abas. A cabeça gira quase
 * a volta inteira (`girarACabeca`), que é a piada da raça.
 */

/** o tweed: a trama em espinha de peixe, quase branca, com os fiozinhos soltos */
function tweed(): THREE.CanvasTexture {
  return novaTextura('aero-tweed', 0.2, (c, s) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); const r = sorteio(77), n = 4, l = s / n; c.lineWidth = s * 0.028;
    for (let k = 0; k < n; k++) for (let i = -2; i < 12; i++) { const y = i * s / 10; c.strokeStyle = `rgba(46,54,24,${0.26 + r() * 0.1})`; c.beginPath(); c.moveTo(k * l, y + (k % 2 ? 0 : l * 0.8)); c.lineTo((k + 1) * l, y + (k % 2 ? l * 0.8 : 0)); c.stroke(); }
    for (let i = 0; i < 46; i++) { c.fillStyle = ['rgba(190,96,40,0.5)', 'rgba(255,246,210,0.8)'][i % 2]; c.fillRect(r() * s, r() * s, 5, 3); }
  }, 256);
}

const CORPO: readonly [number, number, number] = [0.225, 0.31, 0.2];
const MEIO = 0.46;

export class Agatha extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Agatha', cor: P.falaAgatha };
  tarefa: 'esperar' | 'investigar' | 'deduzir' | 'apontar' | 'espanto' | 'acenar' = 'esperar';
  /** para onde ela aponta e examina, no referencial DELA (a cena pode trocar) */
  readonly pista = new THREE.Vector3(0.3, 0.75, 0.4);
  private readonly olhoNaLente = new THREE.Group();
  private readonly giroDaLupa: THREE.Euler;
  private volta = 0;
  private alvoDaVolta = 0;
  private voltaAntes = 0;

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 0.8, descansoMin: 3, descansoMax: 6, semente: 1890 }, {
      quadril: 0.16, perna: 0.085, cranio: [0.255, 0.225, 0.21], cabeca: [0, 0.925, 0.02], ombro: [0.2, 0.62, 0.02], cima: 0.17, baixo: 0.19,
    });
    this.giroDaLupa = this.montar(); this.fechar('agatha');
  }

  private montar(): THREE.Euler {
    const c = this.corpo, h = this.cabeca, pena = P.agathaPena, esc = P.agathaPenaEscura, cara = P.agathaCara, pano = tweed();
    // ---- as perninhas: a coxa de pena e o pé de três dedos
    this.pernas.forEach((p) => {
      this.esfera(p, cara, 0.068, 0.075, 0.07, 0, -0.035, 0, 14); this.capsula(p, P.agathaPata, 0.018, 0.06, 0, -0.1, 0);
      for (const a of [-0.5, 0, 0.5]) { const d = this.capsula(p, P.agathaPata, 0.017, 0.06, Math.sin(a) * 0.045, -0.142, 0.02 + Math.cos(a) * 0.045); d.rotation.set(Math.PI / 2, 0, -a); this.esfera(p, esc, 0.011, 0.01, 0.016, Math.sin(a) * 0.09, -0.146, 0.02 + Math.cos(a) * 0.09, 8); }
    });
    // ---- o corpo em gota: as costas douradas, o peito claro com pintinhas
    this.esfera(c, pena, ...CORPO, 0, MEIO, 0, 28);
    this.remendo(0, -0.12, (a) => 0.92 + 0.12 * Math.cos(2 * a), cara, 0.004, c, CORPO).position.y = MEIO;
    for (let i = 0; i < 5; i++) for (let k = 0; k < 4 + (i % 2); k++) { const x = (k - (3 + (i % 2)) / 2) * 0.24, y = -0.02 - i * 0.17; if (Math.hypot(x / 0.75, (y + 0.3) / 0.72) > 1) continue; const g = new THREE.Group(); this.esfera(g, P.agathaPinta, 0.0085, 0.0125, 0.003, 0, 0, 0, 8); this.pousar(g, x, y, 0.004, c, CORPO); g.position.y += MEIO; }
    // o dorso com pontinhos brancos e o rabo de três penas
    for (let i = 0; i < 4; i++) for (let k = -2; k <= 2; k++) { const g = new THREE.Group(); this.esfera(g, i % 2 ? cara : esc, 0.009, 0.013, 0.003, 0, 0, 0, 7); this.pousar(g, Math.PI + (k + (i % 2) * 0.5) * 0.3, -0.12 - i * 0.2, 0.001, c, CORPO); g.position.y += MEIO; }
    for (const k of [-1, 0, 1]) { const r = this.esfera(c, k ? esc : pena, 0.052, 0.15, 0.018, k * 0.05, 0.235, -0.175 + Math.abs(k) * 0.006, 12); r.rotation.set(0.62, 0, k * 0.2); }
    // ---- a capa curta de ombro, aberta na frente, com a gola, a barra e os dois botões
    const perfil: ReadonlyArray<readonly [number, number]> = [[0.316, 0.5], [0.322, 0.512], [0.318, 0.56], [0.3, 0.63], [0.258, 0.7], [0.2, 0.75], [0.15, 0.775]];
    const abre = 0.42, capa = new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 48, abre, Math.PI * 2 - abre * 2), q = capa.attributes.position, uv = capa.attributes.uv;
    for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getX(i), q.getZ(i)), b = Math.max(0, (0.72 - q.getY(i)) / 0.22), o = 1 + Math.cos(a * 9) * 0.026 * b; q.setX(i, q.getX(i) * o); q.setZ(i, q.getZ(i) * o * 0.88); uv.setXY(i, a * 0.28, q.getY(i) * 1.1); }
    capa.computeVertexNormals(); this.malha(c, capa, toon(P.agathaTweed, { mapa: pano, doubleSide: true }));
    const naBarra = (a: number, y: number, r: number): readonly [number, number, number] => { const o = 1 + Math.cos(a * 9) * 0.026 * Math.max(0, (0.72 - y) / 0.22); return [Math.sin(a) * r * o, y, Math.cos(a) * r * o * 0.88]; };
    this.tubo(c, P.agathaTweedEscuro, Array.from({ length: 61 }, (_, i) => naBarra(abre + (Math.PI * 2 - abre * 2) * i / 60, 0.503, 0.319)), 0.009, 120, 6);
    for (const s of [-1, 1]) this.tubo(c, P.agathaTweedEscuro, perfil.map(([r, y]) => naBarra(s * abre, y, r + 0.002)), 0.008, 18, 6);
    this.malha(c, new THREE.TorusGeometry(0.15, 0.03, 9, 34).rotateX(Math.PI / 2).scale(1.05, 1, 0.95), P.agathaTweedEscuro, 0, 0.77, 0.005);
    // o distintivo da segurança, preso na aba esquerda
    const d = new THREE.Group(); d.position.set(0.155, 0.625, 0.232); d.rotation.set(-0.5, 0.6, 0); c.add(d); this.malha(d, new THREE.CylinderGeometry(0.036, 0.036, 0.01, 6).rotateX(Math.PI / 2), P.boutiqueOuro); this.malha(d, new THREE.CylinderGeometry(0.024, 0.024, 0.014, 18).rotateX(Math.PI / 2), P.aeroMarca); this.esfera(d, P.aeroPlaca, 0.01, 0.01, 0.005, 0, 0, 0.007, 8);
    // ---- as asas: dois ossos cobertos de penas, com as três pontas por mão
    this.bracos.forEach((b, i) => {
      const s = i ? 1 : -1, a = this.antebracos[i], m = this.maos[i];
      this.esfera(b, pena, 0.06, 0.135, 0.085, 0, -0.075, -0.01, 16); this.esfera(a, pena, 0.045, 0.13, 0.07, 0, -0.085, -0.008, 16);
      for (let k = 0; k < 4; k++) { const f = this.esfera(a, k % 2 ? esc : tom(pena, 0.9), 0.015, 0.085, 0.032, s * 0.018, -0.05 - k * 0.035, -0.05 - k * 0.004, 10); f.rotation.x = 0.5; }
      for (const k of [-1, 0, 1]) { const f = this.esfera(m, k ? pena : tom(pena, 1.18), 0.02, 0.058, 0.026, k * 0.004, -0.018, 0.012 + k * 0.03, 10); f.rotation.x = -k * 0.3; }
      for (let k = 0; k < 5; k++) this.esfera(k > 2 ? a : b, cara, 0.007, 0.011, 0.012, s * (k > 2 ? 0.043 : 0.057), -0.03 - (k % 3) * 0.045, (k % 2) * 0.03 - 0.01, 7);
    });
    // ---- a cabeça: redonda e larga, o coração da cara
    this.esfera(h, pena, ...this.m.cranio, 0, 0, 0, 30);
    // o coração em radianos de casca: dois lobos em cima (com o vinco) e a ponta embaixo
    const coracao = (e: number) => (a: number): number => { const sx = Math.cos(a), sy = Math.sin(a), lobo = 0.72 + 0.2 * Math.abs(sx) - 0.34 * Math.exp(-((a - Math.PI / 2) ** 2) / 0.07), baixo = sy < 0 ? -0.06 * sy * sy : 0; return (lobo + baixo) * e; };
    this.remendo(0, -0.1, coracao(1.1), P.agathaBorda, 0.004, h, undefined, 72); this.remendo(0, -0.1, coracao(1), cara, 0.008, h, undefined, 72, 0.0055);
    // o sulco macio do meio (a ponte entre os olhos) e o bico
    const ponte = new THREE.Group(); this.esfera(ponte, tom(cara, 0.94), 0.026, 0.085, 0.014, 0, 0, 0, 12); this.pousar(ponte, 0, 0.02, 0.005);
    const bico = this.malha(h, new THREE.ConeGeometry(0.028, 0.085, 14).scale(1, 1, 0.8), P.agathaBico, 0, -0.06, 0.23); bico.rotation.x = Math.PI - 0.42; this.esfera(h, tom(P.agathaBico, 1.3), 0.029, 0.02, 0.022, 0, -0.027, 0.219, 12);
    for (const s of [-1, 1] as const) { this.olho(s, 0.4, 0.0, 0.048, 0.055, { fora: 0.009, cilios: 3 }); this.remendo(s * 0.6, -0.4, (a) => 0.145 - 0.035 * Math.abs(Math.sin(a)), 0xf5a3a6, 0.0095, h, undefined, 24, 0.0088); }
    // ---- o boné de detetive: a copa em gomos, as duas abas e as orelheiras amarradas em cima
    const bo = new THREE.Group(); bo.name = 'bone'; bo.position.set(0, 0.128, -0.035); bo.rotation.x = -0.24; bo.scale.setScalar(0.9); h.add(bo);
    const copa = new THREE.SphereGeometry(1, 36, 12, 0, Math.PI * 2, 0, Math.PI / 2), cu = copa.attributes.uv; for (let i = 0; i < cu.count; i++) cu.setXY(i, cu.getX(i) * 1.3, cu.getY(i) * 0.4); copa.scale(0.238, 0.168, 0.202); this.malha(bo, copa, toon(P.agathaTweed, { mapa: pano }));
    this.malha(bo, new THREE.TorusGeometry(1, 0.045, 7, 40).rotateX(Math.PI / 2).scale(0.236, 0.24, 0.2), P.agathaTweedEscuro, 0, 0.006, 0);
    for (const f of [1, -1]) { // as abas: meia-lua curva
      const g = new THREE.BufferGeometry(), pos: number[] = [], u: number[] = [], id: number[] = []; const N = 20, M = 5;
      for (const lado of [0, 1]) for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N - 0.5) * 2.1, k = j / M, av = Math.cos(a * 1.42) * 0.085 * k; const x = Math.sin(a) * (0.232 + av * 0.5), z = (Math.cos(a) * (0.196 + 0) + av) * f; pos.push(x, -0.045 * k * k + 0.012 - lado * 0.011 - Math.abs(Math.sin(a)) * 0.014 * k, z); u.push(x, z); }
      const n1 = (M + 1) * (N + 1); for (const lado of [0, 1]) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = lado * n1 + j * (N + 1) + i, b = a + N + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
      for (let i = 0; i < N; i++) { const a = M * (N + 1) + i, b = n1 + a; id.push(a, b, a + 1, a + 1, b, b + 1); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(id); g.computeVertexNormals(); this.malha(bo, g, toon(P.agathaTweedEscuro, { mapa: pano, doubleSide: true }));
    }
    for (const s of [-1, 1]) { const o = this.esfera(bo, P.agathaTweedEscuro, 0.02, 0.09, 0.075, s * 0.185, 0.095, 0, 14); o.rotation.z = s * 0.72; }
    for (const s of [-1, 1]) { const l = this.esfera(bo, P.aeroCoral, 0.034, 0.018, 0.02, s * 0.032, 0.178, 0, 12); l.rotation.z = s * 0.35; this.tubo(bo, P.aeroCoral, [[0, 0.174, 0.004], [s * 0.03, 0.166, 0.03], [s * 0.045, 0.15, 0.062]], 0.0065, 8, 5); } this.esfera(bo, tom(P.aeroCoral, 0.85), 0.015, 0.015, 0.015, 0, 0.177, 0, 10);
    // ---- a lupa, na asa direita: cabo de madeira, aro dourado, a lente — e o olho enorme por trás dela
    const l = new THREE.Group(); l.name = 'lupa'; this.maos[0].add(l);
    this.malha(l, new THREE.CylinderGeometry(0.014, 0.018, 0.12, 12), 0x7a4620, 0, 0.0, 0.035); this.malha(l, new THREE.CylinderGeometry(0.011, 0.011, 0.05, 10), P.boutiqueOuro, 0, 0.08, 0.035);
    this.malha(l, new THREE.TorusGeometry(0.086, 0.011, 9, 36), P.boutiqueOuro, 0, 0.188, 0.035);
    const vidro = this.malha(l, new THREE.CircleGeometry(0.082, 30), toon(P.agathaVidroDaLupa, { opacity: 0.34, doubleSide: true }), 0, 0.188, 0.036); vidro.name = 'lente'; vidro.renderOrder = 3;
    const o = this.olhoNaLente; o.name = 'olho-na-lente'; o.visible = false; o.position.set(0, 0.188, 0.04); l.add(o);
    this.esfera(o, cara, 0.079, 0.079, 0.006, 0, 0, 0, 24); this.esfera(o, 0x231c1c, 0.056, 0.063, 0.006, 0, 0, 0.004, 20); this.esfera(o, 0xffffff, 0.021, 0.021, 0.004, -0.018, 0.025, 0.0085, 12); this.esfera(o, 0xffffff, 0.01, 0.01, 0.004, 0.02, -0.022, 0.0085, 10);
    return this.aprumar(l, 0);
  }

  /** a cabeça dá a volta (quase) inteira e volta: a piada da coruja */
  girarACabeca(): void { this.alvoDaVolta = 1; }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    // a volta da cabeça anda por fora do olhar (senão o alvo de 2π seria um atalho para o zero)
    if (this.alvoDaVolta) { this.volta += dt / 2.6; if (this.volta >= 1) { this.volta = 0; this.alvoDaVolta = 0; } }
    const k = this.volta, suave = (x: number): number => x * x * (3 - 2 * x), giro = k < 0.42 ? suave(k / 0.42) : k < 0.6 ? 1 : 1 - suave((k - 0.6) / 0.4), v = giro * 4.7;
    this.cabeca.rotation.y += v - this.voltaAntes; this.voltaAntes = v; if (k > 0) this.olhar.y = v;
    this.soltarAsMaos(); this.giroDaLupa.set(0, 0, 0); let lente = false;
    if (andando) { this.giroDaLupa.x = 0.5; return; }
    switch (this.tarefa) {
      case 'investigar': { // a lupa na frente do olho direito, debruçada na pista
        this.dobra = 0.14; this.olhar.x = 0.12; this.olhar.z = -0.05 + Math.sin(t * 1.6) * 0.03; if (k === 0) this.olhar.y = Math.sin(t * 0.9) * 0.1;
        this.levarMao(0, [-0.13, 0.735, 0.27]); this.giroDaLupa.set(-0.02, -0.12, 0.05); lente = true; break;
      }
      case 'deduzir': this.levarMao(1, [0.05, 0.79, 0.29 + Math.sin(t * 2.2) * 0.01]); this.levarMao(0, [-0.24, 0.5, 0.16]); if (k === 0) this.olhar.y = -0.22; this.olhar.x = -0.12; this.olhar.z = 0.12; break;
      case 'apontar': this.levarMao(0, [-0.24, 0.5, 0.16]); this.levarMao(1, this.pista); if (k === 0) this.olhar.y = Math.atan2(this.pista.x, this.pista.z) * 0.6; break;
      case 'espanto': this.levarMao(0, [-0.36, 0.78, 0.16]); this.levarMao(1, [0.36, 0.78, 0.16]); this.olhar.x = -0.14; break;
      case 'acenar': this.levarMao(1, [0.36 + Math.sin(t * 9) * 0.06, 0.92, 0.12]); this.olhar.z = -0.08; break;
      default: {
        const c = t % 10; this.levarMao(0, [-0.2, 0.56, 0.24]); this.giroDaLupa.z = 0.25;
        if (this.conversando) { this.levarMao(1, [0.24, 0.62 + Math.sin(t * 2.4) * 0.05, 0.24]); if (k === 0) this.olhar.y = 0; } else if (k === 0) this.olhar.y = c < 3 ? 0.9 : c < 5.5 ? -0.9 : c < 7.5 ? 0.3 : -0.2;
      }
    }
    this.olhoNaLente.visible = lente && Math.abs(this.bracos[0].rotation.x + 1) < 1.4 && this.corpo.rotation.x > 0.1;
  }
}
