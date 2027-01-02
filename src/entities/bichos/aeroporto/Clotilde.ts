import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom, type Casca } from './Funcionario';

/**
 * A CLOTILDE, a galinha copiloto (escolha do Renan, 2026-12-22: "acho que seria legal uma galinha copiloto, pois ela
 * também não voa"; o nome, o interior de São Paulo e o jeito são proposta minha, aceita por ele). Prática e
 * mandona: tem lista para tudo, corta os discursos do comandante e, na turbulência, bota ovo.
 *
 * É pequena e redonda, cor de creme com o colar de penas caramelo, a crista e a barbela vermelhas, os óculos de leitura
 * na correntinha e o colete de copiloto com três faixas. Na mão, a prancheta (e a caneta que aponta para tudo).
 */
const CORPO: readonly [number, number, number] = [0.2, 0.2, 0.225];
const MEIO = 0.31;
/** o quanto a cabeça baixa na bicada */
const OLHA = 0.35;

export class Clotilde extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Clotilde', cor: P.falaClotilde };
  tarefa: 'esperar' | 'pilotar' | 'lista' | 'bronca' | 'apontar' | 'espanto' | 'disfarcar' | 'comovida' | 'acenar' | 'pular' | 'empurrar' = 'esperar';
  /** a BICADA: `k` de 0 (em pé) a 1 (o bico no botão), que está `alto` metros acima do pé dela */
  readonly bicada = { k: 0, alto: 0.03 };
  /** o manche girado e puxado, como o do comandante */
  readonly manche = { rola: 0, puxa: 0 };
  private readonly prancheta = new THREE.Group();
  private readonly caneta = new THREE.Group();
  private readonly crista = new THREE.Group();
  private readonly barbela = new THREE.Group();
  private readonly lagrima: THREE.Mesh;

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 0.9, descansoMin: 2, descansoMax: 4, semente: 1932 }, {
      quadril: 0.12, perna: 0.075, cranio: [0.155, 0.15, 0.148], cabeca: [0, 0.625, 0.05], ombro: [0.18, 0.38, 0.02], cima: 0.115, baixo: 0.125,
    });
    this.lagrima = this.montar(); this.fechar('clotilde');
  }

  private montar(): THREE.Mesh {
    const c = this.corpo, h = this.cabeca, pe = P.clotildePena, es = P.clotildePenaEscura, cr = P.clotildeCrista;
    // ---- as patinhas amarelas
    this.pernas.forEach((p) => { this.capsula(p, P.clotildeBico, 0.017, 0.05, 0, -0.065, 0); for (const a of [-0.6, 0, 0.6]) { const d = this.capsula(p, P.clotildeBico, 0.0145, 0.055, Math.sin(a) * 0.036, -0.1055, 0.012 + Math.cos(a) * 0.036); d.rotation.set(Math.PI / 2, 0, -a); } const t = this.capsula(p, P.clotildeBico, 0.013, 0.02, 0, -0.107, -0.026); t.rotation.x = Math.PI / 2; });
    // ---- o corpo redondo, a saia de penas e o rabo empinado
    this.esfera(c, pe, ...CORPO, 0, MEIO, 0, 28);
    for (let f = 0; f < 2; f++) for (let i = 0; i < 18; i++) { const a = (i + f * 0.5) / 18 * Math.PI * 2, g = new THREE.Group(); this.esfera(g, f ? pe : tom(pe, 0.93), 0.036, 0.05, 0.016, 0, -0.012, 0, 10); this.pousar(g, a, -0.55 - f * 0.33, 0.002, c, CORPO); g.position.y += MEIO; g.rotateX(0.3); }
    for (let i = 0; i < 7; i++) { const k = (i - 3) / 3, f = this.esfera(c, i % 2 ? es : tom(es, 0.86), 0.032, 0.11, 0.02, k * 0.055, 0.47 - Math.abs(k) * 0.03, -0.235 + Math.abs(k) * 0.02, 12); f.rotation.set(-0.5, 0, -k * 0.5); }
    // ---- a blusa branca, o colete com os botões, o colar de penas por cima
    this.casca(c, CORPO, MEIO, { de: 0.3, ate: 1.5, folga: 1.035, painel: [-0.8, 0.8] }, 0xffffff, 18, 8);
    const ab = (k: number): number => 0.05 + 0.5 * Math.pow(Math.max(0, 1 - k / 0.6), 1.2), col: Casca = { de: 0.42, ate: 1.92, folga: (k) => 1.075 + k * 0.02, abre: ab }; this.casca(c, CORPO, MEIO, col, P.clotildeColete, 50, 15);
    for (const s of [-1, 1]) this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 18 }, (_, i) => this.naRoupa(CORPO, MEIO, col, i / 17, s * ab(i / 17)))), 32, 0.0048, 6), P.boutiqueOuro); this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => this.naRoupa(CORPO, MEIO, col, 1, i / 40 * Math.PI * 2)), true), 80, 0.005, 6, true), P.boutiqueOuro);
    for (let i = 0; i < 3; i++) { const p = this.naRoupa(CORPO, MEIO, col, 0.64 + i * 0.13, 0.13); this.esfera(c, P.boutiqueOuro, 0.0105, 0.0105, 0.006, p.x, p.y, p.z + 0.004, 12); }
    this.capsula(c, pe, 0.092, 0.05, 0, 0.5, 0.02); for (let f = 0; f < 2; f++) for (let i = 0; i < 16; i++) { const a = (i + f * 0.5) / 16 * Math.PI * 2, g = this.esfera(c, f ? es : tom(es, 1.15), 0.03, 0.052, 0.014, Math.sin(a) * (0.118 - f * 0.016), 0.475 + f * 0.032, 0.02 + Math.cos(a) * (0.114 - f * 0.016), 10); g.rotation.order = 'YXZ'; g.rotation.set(-0.5, a, 0); }
    // a gravatinha borboleta
    for (const s of [-1, 1]) { const g = this.malha(c, new THREE.ConeGeometry(0.026, 0.05, 12).rotateZ(s * Math.PI / 2).scale(1, 1, 0.5), cr, s * 0.027, 0.43, 0.183); g.rotation.y = s * 0.2; } this.esfera(c, tom(cr, 0.8), 0.013, 0.015, 0.012, 0, 0.43, 0.19, 10);
    // ---- as asas curtinhas, com as três faixas no ombro
    this.bracos.forEach((b, i) => {
      const s = i ? 1 : -1, a = this.antebracos[i], m = this.maos[i];
      this.esfera(b, 0xffffff, 0.052, 0.07, 0.066, 0, -0.03, 0, 16); const ep = new THREE.Group(); ep.position.set(-s * 0.004, 0.034, 0); ep.rotation.z = -s * 0.45; b.add(ep); this.malha(ep, new THREE.BoxGeometry(0.074, 0.01, 0.046), P.clotildeColete); for (let k = 0; k < 3; k++) this.malha(ep, new THREE.BoxGeometry(0.009, 0.014, 0.049), P.boutiqueOuro, s * (0.026 - k * 0.018), 0.001, 0);
      this.esfera(b, pe, 0.042, 0.062, 0.055, 0, -0.082, 0, 14); this.esfera(a, pe, 0.036, 0.08, 0.052, 0, -0.045, 0, 14); for (let k = 0; k < 3; k++) { const f = this.esfera(a, k % 2 ? tom(pe, 0.92) : es, 0.013, 0.052, 0.024, s * 0.012, -0.05 - k * 0.022, -0.036, 10); f.rotation.x = 0.45; }
      for (const k of [-1, 0, 1]) { const f = this.esfera(m, k ? pe : tom(pe, 0.93), 0.0165, 0.042, 0.021, 0, -0.01, 0.005 + k * 0.022, 10); f.rotation.x = -k * 0.3; }
    });
    // ---- a cabeça: a crista de quatro pontas, a barbela, o biquinho e os óculos na ponta dele
    this.esfera(h, pe, ...this.m.cranio, 0, 0, 0, 30);
    const k = this.crista; k.name = 'crista'; k.position.set(0, 0.128, 0.012); h.add(k); for (const [z, y, r] of [[0.066, 0.004, 0.03], [0.022, 0.032, 0.039], [-0.028, 0.026, 0.036], [-0.07, 0.0, 0.028]] as const) { this.esfera(k, cr, 0.019, r * 1.15, r, 0, y, z, 14); } this.esfera(k, tom(cr, 0.9), 0.0165, 0.026, 0.09, 0, -0.012, -0.002, 14);
    const bb = this.barbela; bb.name = 'barbela'; bb.position.set(0, -0.075, 0.13); h.add(bb); for (const s of [-1, 1]) { const g = this.esfera(bb, cr, 0.02, 0.034, 0.013, s * 0.018, -0.02, 0, 14); g.rotation.z = s * 0.16; }
    this.malha(h, new THREE.ConeGeometry(0.036, 0.085, 14).rotateX(Math.PI / 2).scale(1, 0.72, 1), P.clotildeBico, 0, -0.022, 0.18).rotation.x = 0.16; this.malha(h, new THREE.ConeGeometry(0.028, 0.055, 12).rotateX(Math.PI / 2).scale(1, 0.6, 1), tom(P.clotildeBico, 0.82), 0, -0.043, 0.165).rotation.x = 0.1;
    for (const s of [-1, 1] as const) { this.olho(s, 0.5, 0.16, 0.03, 0.039, { fora: 0.003, cilios: 2 }); this.bochecha(s, 0.86, -0.16, 0.031); const so = this.tubo(h, es, [[-0.034, -0.003, 0], [0.0, 0.007, 0.004], [0.034, 0.002, 0]], 0.0075, 8, 6); this.pousar(so, s * 0.46, 0.6, 0.005); so.rotateZ(s * 0.32); }
    // os óculos de leitura, baixos no bico, com a correntinha dourada
    const oc = new THREE.Group(); oc.position.set(0, 0.0, 0.163); oc.rotation.x = 0.12; h.add(oc); for (const s of [-1, 1]) { const g = this.malha(oc, new THREE.TorusGeometry(0.033, 0.0042, 7, 28).scale(1.12, 0.78, 1), P.aeroMarca, s * 0.047, 0, -0.012); g.rotation.y = s * 0.36; const v = this.malha(oc, new THREE.CircleGeometry(0.032, 22).scale(1.12, 0.78, 1), toon(0xdff2f5, { opacity: 0.24, doubleSide: true }), s * 0.047, 0, -0.012); v.rotation.y = s * 0.36; v.name = `lente-${s}`; this.tubo(h, P.aeroMarca, [[s * 0.082, 0.004, 0.135], [s * 0.13, 0.014, 0.085], [s * 0.155, 0.02, 0.015]], 0.004, 8, 5); this.tubo(h, P.boutiqueOuro, [[s * 0.15, 0.012, 0.02], [s * 0.175, -0.07, 0.0], [s * 0.13, -0.135, -0.05], [s * 0.04, -0.15, -0.115]], 0.0034, 14, 5); } this.tubo(oc, P.aeroMarca, [[-0.014, 0.003, 0], [0, 0.009, 0.002], [0.014, 0.003, 0]], 0.004, 6, 5);
    // ---- a prancheta (na esquerda) e a caneta (na direita)
    const pr = this.prancheta; pr.name = 'prancheta'; this.maos[1].add(pr); const L = new THREE.Group(); L.position.set(-0.05, 0.03, 0.03); pr.add(L); this.malha(L, new THREE.BoxGeometry(0.15, 0.195, 0.008), P.aeroRipado); this.malha(L, new THREE.BoxGeometry(0.13, 0.165, 0.004), 0xfffdf4, 0, -0.006, 0.0058); this.malha(L, new THREE.BoxGeometry(0.06, 0.022, 0.012), P.inox, 0, 0.09, 0.008);
    for (let i = 0; i < 6; i++) { this.malha(L, new THREE.BoxGeometry(0.066 - (i % 3) * 0.012, 0.006, 0.002), 0x9a9184, 0.012 - (i % 3) * 0.006, 0.058 - i * 0.023, 0.0086); this.malha(L, new THREE.BoxGeometry(0.012, 0.012, 0.002), i < 4 ? P.ramonPena : 0xd5cfc0, -0.046, 0.058 - i * 0.023, 0.0086); }
    const cn = this.caneta; cn.name = 'caneta'; this.maos[0].add(cn); this.malha(cn, new THREE.CylinderGeometry(0.0055, 0.0055, 0.085, 8), cr, 0, 0.02, 0.012); this.malha(cn, new THREE.ConeGeometry(0.0055, 0.014, 8).rotateX(Math.PI), P.aeroPreto, 0, -0.03, 0.012);
    this.aprumar(pr, 1, new THREE.Euler(-0.55, Math.PI + 0.25, 0)); this.aprumar(cn, 0, new THREE.Euler(0.4, 0, 0.5));
    const g = this.esfera(h, toon(0x9fdcf5, { glow: 0.25 }), 0.01, 0.016, 0.008, 0.09, 0, 0.13, 10); g.name = 'lagrima'; g.visible = false; return g;
  }

  /** o tombo do corpo que leva o bico à altura `alto`, e a que distância à frente dos pés ele bate */
  static tombo(alto: number): { dobra: number; frente: number } {
    const e = OLHA, y = 0.625 - 0.12 - 0.029 * Math.cos(e) - 0.222 * Math.sin(e), z = 0.05 + 0.222 * Math.cos(e) - 0.029 * Math.sin(e); let a = 0, b = 1.5;
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (0.12 + y * Math.cos(m) - z * Math.sin(m) > alto) a = m; else b = m; } return { dobra: a, frente: y * Math.sin(a) + z * Math.cos(a) };
  }
  /** a ponta do bico, no mundo */
  pontaDoBico(v = new THREE.Vector3()): THREE.Vector3 { this.group.updateMatrixWorld(true); return this.cabeca.localToWorld(v.set(0, -0.029, 0.222)); }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    void dt; const T = this.tarefa, pica = Math.max(0, Math.sin(t * 1.7) - 0.9) * 10; this.soltarAsMaos(); this.crista.rotation.z = Math.sin(t * 3) * 0.05 + (T === 'espanto' ? Math.sin(t * 34) * 0.09 : 0); this.barbela.rotation.x = Math.sin(t * 2.4) * 0.12;
    const comLista = T === 'lista' || T === 'esperar' || T === 'apontar'; this.prancheta.visible = comLista; this.caneta.visible = comLista;
    this.lagrima.visible = T === 'comovida'; { const k = (t * 0.45) % 1, e = Math.min(1, k * 6); this.lagrima.position.set(0.092 + k * 0.025, 0.0 - k * 0.075, 0.128 - k * 0.025); this.lagrima.scale.set(0.01 * e, 0.016 * e, 0.008); }
    if (this.bicada.k > 0) { const k = this.bicada.k; this.dobra = Clotilde.tombo(this.bicada.alto).dobra * k; this.olhar.x = OLHA * k; this.olhar.y = this.olhar.z = 0; this.pressaDoCorpo = this.pressaDoOlhar = 1e3; this.solto[0].x = this.solto[1].x = 0.9 * k; this.solto[0].z = -0.2 - 0.4 * k; this.solto[1].z = 0.2 + 0.4 * k; this.prancheta.visible = this.caneta.visible = false; return; }
    this.pressaDoOlhar = 5;
    if (andando) { this.olhar.x = pica * 0.2; return; }
    switch (T) {
      case 'pilotar': { const m = this.manche, s = Math.sin(m.rola) * 0.11, z = 0.27 - m.puxa * 0.07; this.levarMao(0, [-0.1, 0.38 - s, z]); this.levarMao(1, [0.1, 0.38 + s, z]); this.olhar.z = m.rola * 0.3; this.olhar.x -= m.puxa * 0.2; break; }
      case 'lista': this.levarMao(1, [0.12, 0.4, 0.22]); this.levarMao(0, [-0.03 + Math.sin(t * 6) * 0.015, 0.42 - ((t * 0.5) % 1) * 0.07, 0.25]); this.olhar.x = 0.26; this.olhar.y = 0.16; break;
      case 'bronca': this.levarMao(0, [-0.25, 0.27, 0.04]); this.levarMao(1, [0.25, 0.27, 0.04]); this.olhar.x = -0.12; this.olhar.z = Math.sin(t * 7) * 0.03; break;
      case 'apontar': this.levarMao(1, [0.14, 0.38, 0.2]); this.levarMao(0, [-0.21, 0.56 + Math.sin(t * 7) * 0.014, 0.18]); this.olhar.x = -0.08; break;
      case 'pular': this.pressaDoCorpo = 16; this.levarMao(0, [-0.34, 0.5 + Math.sin(t * 30) * 0.11, 0.0]); this.levarMao(1, [0.34, 0.5 + Math.sin(t * 30) * 0.11, 0.0]); this.olhar.x = -0.15; break;
      case 'empurrar': this.dobra = 0.42; this.olhar.x = -0.42; break;
      case 'espanto': this.levarMao(0, [-0.3, 0.54 + Math.sin(t * 16) * 0.05, 0.06]); this.levarMao(1, [0.3, 0.54 - Math.sin(t * 16) * 0.05, 0.06]); this.olhar.x = -0.12; break;
      case 'disfarcar': this.levarMao(0, [-0.09, 0.26, 0.24]); this.levarMao(1, [0.09, 0.26, 0.24]); this.olhar.y = 0.75; this.olhar.x = -0.18; break;
      case 'comovida': this.levarMao(1, [0.1, 0.56, 0.23]); this.levarMao(0, [-0.12, 0.3, 0.22]); this.olhar.y = -0.24; this.olhar.x = 0.08; break;
      case 'acenar': this.levarMao(0, [-0.28 + Math.sin(t * 9) * 0.05, 0.62, 0.1]); break;
      default: this.levarMao(1, [0.14, 0.36, 0.2]); this.levarMao(0, [-0.16, 0.33 + (this.conversando ? Math.sin(t * 3) * 0.04 : 0), 0.2]); if (!this.conversando) this.olhar.x = pica * 0.12; else this.olhar.y = 0;
    }
  }
}
