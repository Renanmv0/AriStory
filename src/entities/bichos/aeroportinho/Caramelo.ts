import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { novaTextura } from '../../../world/texturasDeChao';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom } from '../aeroporto/Funcionario';

/**
 * O CARAMELO, o vira-lata que É o aeroporto da cidadezinha (`docs/CHALES.md`; o nome, a espécie, o jeito e as falas são
 * provisórios, meus): controla a torre, puxa as malas, carimba a alfândega, passa o café e dirige o táxi. Cada serviço
 * tem um CHAPÉU, e trocar de chapéu é trocar de cargo (`vestir`): ele jura que são cinco pessoas.
 *
 * O que faz ler vira-lata caramelo: o pelo dourado, o focinho claro com o narigão, uma orelha em pé de ponta dobrada e a
 * outra caída, o peito claro e o rabo enrolado para cima, que não para. No pescoço, o lenço vermelho de bolinha.
 */
export type ChapeuDoCaramelo = 'torre' | 'malas' | 'alfandega' | 'cafe' | 'taxi';

function bolinhas(): THREE.CanvasTexture {
  return novaTextura('lenco-do-caramelo', 0.09, (c, s) => { c.fillStyle = '#d8453a'; c.fillRect(0, 0, s, s); c.fillStyle = '#fff0dc'; for (const [x, y] of [[0.25, 0.25], [0.75, 0.75]]) { c.beginPath(); c.arc(x * s, y * s, s * 0.13, 0, 7); c.fill(); } }, 64);
}
function xadrezDaBoina(): THREE.CanvasTexture {
  return novaTextura('boina-do-caramelo', 0.11, (c, s) => { c.fillStyle = '#a89470'; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(92,72,44,0.5)'; c.fillRect(0, 0, s * 0.5, s); c.fillRect(0, 0, s, s * 0.5); c.fillStyle = 'rgba(255,240,206,0.65)'; c.fillRect(s * 0.72, 0, s * 0.05, s); c.fillRect(0, s * 0.72, s, s * 0.05); }, 64);
}

const CORPO: readonly [number, number, number] = [0.2, 0.275, 0.182];
const MEIO = 0.53;

export class Caramelo extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Caramelo', cor: P.falaCaramelo };
  tarefa: 'esperar' | 'acenar' | 'sinalizar' | 'carimbar' | 'orgulho' | 'apontar' | 'manivela' | 'servir' | 'dirigir' | 'continencia' | 'cochichar' | 'susto' | 'procurar' | 'radio' | 'empurrar' = 'esperar';
  /** falando agora: a boca abre e fecha, a cabeça marca (a cena liga em cada fala dele) */
  falando = false;
  readonly chapeus = {} as Record<ChapeuDoCaramelo, THREE.Group>;
  private readonly topo = new THREE.Group();
  private readonly rabo: THREE.Group[] = [];
  private readonly orelhas: THREE.Group[] = [];
  private readonly boca = new THREE.Group();
  /** as duas raquetes de sinalizar o avião */
  private readonly raquetes: THREE.Group[] = [];
  private usando: ChapeuDoCaramelo = 'malas';
  private troca = 1;
  /** NAS QUATRO PATAS: é como ele corre de um serviço para o outro (`galope`); parado, fica em pé de novo */
  quatroPatas = false;
  private deitado = 0;
  /** o ângulo da manivela (a cena gira a peça com ele) */
  giroDaManivela = 0;
  /** o punho da manivela, no quadro DELE: o centro e o raio da volta */
  manivela = { x: -0.02, y: 0.6, z: 0.34, r: 0.09 };

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 1.5, descansoMin: 2, descansoMax: 5, semente: 5150 }, {
      quadril: 0.29, perna: 0.1, cranio: [0.196, 0.178, 0.184], cabeca: [0, 0.965, 0.045], ombro: [0.188, 0.685, 0.03], cima: 0.17, baixo: 0.175,
    });
    this.montar(); this.fechar('caramelo');
  }

  private montar(): void {
    const c = this.corpo, h = this.cabeca, pelo = P.carameloPelo, claro = P.carameloClaro, escuro = P.carameloEscuro, preto = P.carameloNariz;
    // ---- as pernas com a meia clara e os dedinhos
    this.pernas.forEach((p) => { this.capsula(p, pelo, 0.07, 0.1, 0, -0.1, 0); this.esfera(p, claro, 0.078, 0.052, 0.105, 0, -0.238, 0.026, 16); for (const k of [-1, 0, 1]) this.esfera(p, claro, 0.024, 0.026, 0.028, k * 0.036, -0.25, 0.112, 9); });
    // ---- o tronco, o peito claro e a gola fofa
    this.esfera(c, pelo, ...CORPO, 0, MEIO, 0, 26); this.capsula(c, pelo, 0.1, 0.08, 0, 0.79, 0.015);
    this.remendo(0, 0.05, (a) => 0.7 + 0.12 * Math.sin(a) + 0.035 * Math.cos(a * 9), claro, 0.01, c, CORPO).position.y = MEIO;
    // ---- o rabo enrolado para cima: gomos encadeados, a ponta clara
    let pai: THREE.Object3D = c; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.name = `rabo-${i}`; g.position.set(0, i ? 0.075 : 0.4, i ? 0 : -0.155); g.rotation.x = i ? 0.62 : -1.15; pai.add(g); this.rabo.push(g); const r = [0.045, 0.055, 0.06, 0.052, 0.038][i]; this.esfera(g, i > 2 ? claro : pelo, r, r * 1.15, r, 0, 0.035, 0, 13); pai = g; }
    // ---- o lenço de bolinha: a volta e o bico no peito, com o nó do lado
    const pano = toon(0xffffff, { mapa: bolinhas(), doubleSide: true });
    const volta = this.malha(c, new THREE.TorusGeometry(0.112, 0.024, 9, 30).rotateX(Math.PI / 2 - 0.2), pano, 0, 0.79, 0.018); { const uv = volta.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.72, uv.getY(i) * 0.18); }
    { const f = new THREE.Shape(); f.moveTo(-0.115, 0.02); f.quadraticCurveTo(0, -0.02, 0.115, 0.02); f.quadraticCurveTo(0.06, -0.09, 0, -0.16); f.quadraticCurveTo(-0.06, -0.09, -0.115, 0.02); const g = new THREE.ShapeGeometry(f, 10), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -x * x * 3.4 + Math.max(0, -y) * 0.42); } g.computeVertexNormals(); this.malha(c, g, pano, 0, 0.765, 0.156); }
    for (const s of [-1, 1]) { const n = this.esfera(c, P.carameloLenco, 0.04, 0.018, 0.02, 0.112, 0.79 + s * 0.016, 0.075 - s * 0.018, 10); n.rotation.set(0.3, 0, -0.5 + s * 0.6); }
    // ---- os braços e as patas claras
    this.bracos.forEach((b, i) => {
      this.capsula(b, pelo, 0.05, this.m.cima, 0, -this.m.cima / 2, 0); const a = this.antebracos[i]; this.capsula(a, pelo, 0.046, this.m.baixo - 0.03, 0, -this.m.baixo / 2 + 0.01, 0);
      const m = this.maos[i]; this.esfera(m, claro, 0.055, 0.055, 0.055, 0, 0, 0, 14); for (const k of [-1, 0, 1]) this.esfera(m, claro, 0.02, 0.024, 0.022, k * 0.03, -0.044, 0.016, 8);
      // a raquete de sinalizar: laranja, com o miolo branco
      const r = new THREE.Group(); r.name = `raquete-${i}`; r.visible = false; r.position.set(0, -0.03, 0.03); m.add(r); this.raquetes.push(r); this.aprumar(r, i as 0 | 1, new THREE.Euler(-0.1, 0, 0));
      this.malha(r, new THREE.CylinderGeometry(0.013, 0.013, 0.13, 7), P.estacaoMadeira, 0, 0.03, 0); this.malha(r, new THREE.CylinderGeometry(0.095, 0.095, 0.016, 22).rotateX(Math.PI / 2), P.birutaListra, 0, 0.18, 0); this.malha(r, new THREE.CylinderGeometry(0.056, 0.056, 0.022, 18).rotateX(Math.PI / 2), P.birutaClara, 0, 0.18, 0);
    });
    // ---- a cabeça: o crânio, as bochechas, o focinho claro comprido e macio, o narigão
    this.esfera(h, pelo, ...this.m.cranio, 0, 0, 0, 30);
    for (const s of [-1, 1]) { this.esfera(h, pelo, 0.088, 0.078, 0.085, s * 0.098, -0.056, 0.03, 18); this.esfera(h, claro, 0.06, 0.05, 0.072, s * 0.036, -0.066, 0.186, 18); }
    this.esfera(h, claro, 0.072, 0.062, 0.12, 0, -0.045, 0.135, 20); this.remendo(0, 0.5, (a) => 0.2 + 0.17 * Math.max(0, Math.sin(a)) ** 3, claro, 0.004);
    this.esfera(h, preto, 0.041, 0.031, 0.03, 0, -0.022, 0.25, 16); this.esfera(h, 0xffffff, 0.012, 0.007, 0.005, -0.012, -0.007, 0.272, 8);
    this.tubo(h, preto, [[0, -0.05, 0.258], [0, -0.075, 0.256]], 0.0045, 4, 5); this.tubo(h, preto, [[-0.082, -0.056, 0.236], [-0.066, -0.084, 0.243], [-0.036, -0.1, 0.244], [0, -0.078, 0.254], [0.036, -0.1, 0.244], [0.066, -0.084, 0.243], [0.082, -0.056, 0.236]], 0.0048, 22, 5);
    const b = this.boca; b.name = 'boca'; b.position.set(0, -0.098, 0.198); h.add(b); this.esfera(b, 0x7c3238, 0.04, 0.036, 0.032, 0, -0.01, 0, 14); this.esfera(b, P.carameloLingua, 0.026, 0.014, 0.036, 0.004, -0.028, 0.016, 12); b.scale.y = 0.3;
    for (const s of [-1, 1] as const) {
      this.olho(s, 0.44, 0.13, 0.031, 0.042, { fora: 0.002 }); this.bochecha(s, 0.72, -0.2, 0.028, 0.03);
      const sob = this.esfera(h, escuro, 0.026, 0.0115, 0.006, 0, 0, 0, 10); this.pousar(sob, s * 0.38, 0.5, 0.003); sob.rotateZ(-s * 0.25);
      // a orelha: em pé de ponta dobrada (a direita dele) e a caída (a esquerda)
      const o = new THREE.Group(); o.name = `orelha-${s}`; h.add(o); this.orelhas.push(o);
      const aba = (L: number, l: number, dobra: number): void => {
        for (const [k, cor, z] of [[1, escuro, 0], [0.62, P.carameloLingua, 0.013]] as const) {
          const f = new THREE.Shape(); f.moveTo(-l * k, 0); f.quadraticCurveTo(-l * k * 1.15, L * 0.55, 0, L * (k === 1 ? 1 : 0.62)); f.quadraticCurveTo(l * k * 1.15, L * 0.55, l * k, 0); f.closePath();
          const g = new THREE.ExtrudeGeometry(f, { depth: k === 1 ? 0.014 : 0.004, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.007, bevelSegments: 2, curveSegments: 10, steps: 1 }), p = g.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < p.count; i++) { const y = p.getY(i), q = Math.max(0, y / L - dobra) / (1 - dobra), a = q * 2.1, raio = L * (1 - dobra) / 2.1; if (q > 0) { const zz = p.getZ(i); p.setY(i, L * dobra + Math.sin(a) * (raio - zz)); p.setZ(i, raio - Math.cos(a) * (raio - zz)); } }
          g.computeVertexNormals(); this.malha(o, g, toon(cor, { doubleSide: true }), 0, 0, z);
        }
      };
      if (s < 0) { o.position.set(-0.115, 0.115, -0.02); o.rotation.set(-0.1, -0.35, 0.42); aba(0.17, 0.056, 0.55); } else { o.position.set(0.135, 0.12, -0.012); o.rotation.set(0.1, 0.45, -0.95); aba(0.2, 0.06, 0.12); }
    }
    this.montarChapeus();
  }

  private montarChapeus(): void {
    const t = this.topo; t.name = 'topo'; t.position.set(0, 0.105, -0.005); t.rotation.x = -0.1; this.cabeca.add(t);
    const novo = (q: ChapeuDoCaramelo): THREE.Group => { const g = new THREE.Group(); g.name = `chapeu-${q}`; g.visible = false; t.add(g); this.chapeus[q] = g; return g; };
    const copa = (r: number, a: number, k = 1.35): THREE.LatheGeometry => new THREE.LatheGeometry(Array.from({ length: 9 }, (_, i) => { const q = i / 8 * Math.PI / 2; return new THREE.Vector2(Math.cos(q) ** (1 / k) * r, Math.sin(q) * a); }).map((p) => (p.x < 1e-4 ? new THREE.Vector2(0, p.y) : p)), 26);
    const pala = (r: number, L: number, cor: number, pai: THREE.Object3D, y = 0.004): void => { const f = new THREE.Shape(); f.absarc(0, 0, r, 0.42, Math.PI - 0.42, false); f.bezierCurveTo(-r * 0.86, r + L * 1.15, r * 0.86, r + L * 1.15, Math.cos(0.42) * r, Math.sin(0.42) * r); const g = new THREE.ExtrudeGeometry(f, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 1, curveSegments: 14 }), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getX(i) ** 2 * 2.2); g.rotateX(Math.PI / 2); g.computeVertexNormals(); this.malha(pai, g, toon(cor, { doubleSide: true }), 0, y, 0); };
    { // o boné das malas: laranja, com a maletinha branca
      const g = novo('malas'), cor = P.boneDeMalas; this.malha(g, copa(0.16, 0.1), toon(cor, { doubleSide: true })); pala(0.15, 0.085, tom(cor, 0.88), g); this.esfera(g, tom(cor, 0.8), 0.014, 0.01, 0.014, 0, 0.101, 0, 8);
      const e = new THREE.Group(); e.position.set(0, 0.052, 0.146); e.rotation.x = -0.4; g.add(e); this.malha(e, new THREE.BoxGeometry(0.062, 0.042, 0.008), 0xffffff); this.malha(e, new THREE.TorusGeometry(0.014, 0.004, 5, 12, Math.PI), 0xffffff, 0, 0.021, 0); this.malha(e, new THREE.BoxGeometry(0.063, 0.008, 0.0095), P.estacaoFaixa);
    }
    { // o fone da torre: o arco, as duas conchas e o microfone
      const g = novo('torre'), cor = P.foneDaTorre; this.malha(g, new THREE.TorusGeometry(0.2, 0.014, 8, 30, Math.PI), cor, 0, -0.105, 0.01); this.malha(g, new THREE.TorusGeometry(0.2, 0.022, 8, 14, 0.8).rotateZ(Math.PI / 2 - 0.4), P.birutaListra, 0, -0.105, 0.01);
      for (const s of [-1, 1]) { this.malha(g, new THREE.CylinderGeometry(0.056, 0.056, 0.034, 20).rotateZ(Math.PI / 2), P.birutaListra, s * 0.212, -0.115, 0.014); this.malha(g, new THREE.TorusGeometry(0.044, 0.016, 8, 20).rotateY(Math.PI / 2), cor, s * 0.196, -0.115, 0.014); }
      this.tubo(g, cor, [[-0.22, -0.14, 0.03], [-0.2, -0.2, 0.14], [-0.11, -0.205, 0.235]], 0.0065, 14, 6); this.esfera(g, cor, 0.02, 0.016, 0.02, -0.1, -0.205, 0.242, 10);
    }
    { // o quepe da alfândega: a copa larga, a faixa, a pala e o emblema
      const g = novo('alfandega'), cor = P.quepeDaAlfandega; this.malha(g, new THREE.LatheGeometry([[0.152, 0], [0.152, 0.05], [0.205, 0.086], [0.2, 0.1], [0.1, 0.118], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y)), 28), toon(cor, { doubleSide: true })); this.malha(g, new THREE.CylinderGeometry(0.156, 0.156, 0.026, 28, 1, true), P.taxiAmarelo, 0, 0.026, 0); pala(0.148, 0.055, P.taxiPreto, g, 0.002); this.esfera(g, P.taxiAmarelo, 0.024, 0.026, 0.009, 0, 0.066, 0.176, 12); this.esfera(g, cor, 0.011, 0.013, 0.006, 0, 0.066, 0.183, 9);
    }
    { // a touca do café: o rolo de babado
      const g = novo('cafe'), cor = P.toucaDoCafe; this.malha(g, copa(0.165, 0.13, 1.7), toon(cor, { doubleSide: true })); const f = new THREE.TorusGeometry(0.168, 0.024, 8, 44).rotateX(Math.PI / 2), p = f.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 11) * 0.06; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } f.computeVertexNormals(); this.malha(g, f, cor); this.malha(g, new THREE.TorusGeometry(0.163, 0.01, 6, 30).rotateX(Math.PI / 2), P.estacaoFaixa, 0, 0.026, 0);
    }
    { // a boina do táxi: xadrez, caída para o lado
      const g = novo('taxi'), pano = toon(0xffffff, { mapa: xadrezDaBoina(), doubleSide: true }); g.rotation.z = 0.12; const f = new THREE.LatheGeometry([[0.148, 0], [0.176, 0.03], [0.19, 0.058], [0.16, 0.088], [0.08, 0.104], [0, 0.106]].map(([x, y]) => new THREE.Vector2(x, y)), 28), uv = f.attributes.uv as THREE.BufferAttribute, p = f.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); this.malha(g, f, pano); pala(0.142, 0.05, P.boinaDoTaxi, g, 0.012); this.esfera(g, P.boinaDoTaxi, 0.016, 0.011, 0.016, 0, 0.107, 0, 8);
    }
    this.chapeus.malas.visible = true;
  }

  get chapeu(): ChapeuDoCaramelo { return this.usando; }
  /** TROCA DE CARGO: o chapéu velho pula da cabeça e o novo cai no lugar (`ja`: sem a graça) */
  vestir(q: ChapeuDoCaramelo, ja = false): void { if (q === this.usando) return; this.usando = q; if (ja) { this.troca = 1; this.mostrarChapeu(); } else this.troca = 0; }
  private mostrarChapeu(): void { for (const k of Object.keys(this.chapeus) as ChapeuDoCaramelo[]) this.chapeus[k].visible = k === this.usando; }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    this.soltarAsMaos(); const q = this.tarefa, sinal = q === 'sinalizar'; for (const r of this.raquetes) r.visible = sinal;
    if (this.troca < 1) { const antes = this.troca; this.troca = Math.min(1, this.troca + dt / 0.55); if (antes < 0.5 && this.troca >= 0.5) this.mostrarChapeu(); this.pressaDoCorpo = 14; this.levarMao(0, [-0.15, 1.12, 0.12]); this.levarMao(1, [0.15, 1.12, 0.12]); this.olhar.x = 0.12; return; }
    if (sinal) { const a = Math.sin(t * 5.2), b = (a + 1) / 2; this.pressaDoCorpo = 12; this.levarMao(0, [-0.42 + b * 0.36, 0.86 + b * 0.24, 0.2]); this.levarMao(1, [0.42 - b * 0.36, 0.86 + b * 0.24, 0.2]); this.olhar.x = -0.24; if (!andando) this.dobra = -0.05; return; }
    if (q === 'manivela') { this.giroDaManivela += dt * 6.4; const m = this.manivela, a = this.giroDaManivela; this.pressaDoCorpo = 20; this.levarMao(0, [m.x, m.y + Math.cos(a) * m.r, m.z + Math.sin(a) * m.r]); this.levarMao(1, [0.24, 0.5, 0.18]); this.dobra = 0.1 + Math.sin(a) * 0.05; this.olhar.x = 0.16; this.olhar.y = 0.4 * Math.sin(t * 0.8); return; }
    if (q === 'dirigir') { this.olhar.x = -0.04; this.olhar.y = Math.sin(t * 0.8) * 0.1; if (this.falando) this.olhar.y = 0.42; this.falar(t); return; }
    if (q === 'empurrar') { this.levarMao(0, [-0.13, 0.66, 0.36]); this.levarMao(1, [0.13, 0.66, 0.36]); this.dobra = 0.24; this.olhar.x = -0.2; return; }
    if (andando) { this.dobra = 0.1; this.olhar.x = -0.06; return; }
    switch (q) {
      case 'acenar': this.levarMao(0, [-0.37 + Math.sin(t * 9) * 0.07, 0.98, 0.14]); this.olhar.z = 0.1; break;
      case 'carimbar': { const c = (t * 1.5) % 1, d = c < 0.35 ? 1 : c < 0.5 ? 1 - (c - 0.35) / 0.15 : (c - 0.5) / 0.5; this.pressaDoCorpo = 18; this.levarMao(0, [-0.08, 0.66 + d * 0.16, 0.34]); this.levarMao(1, [0.12, 0.66, 0.32]); this.olhar.x = 0.3; break; }
      case 'orgulho': this.levarMao(0, [-0.27, 0.5, 0.06]); this.levarMao(1, [0.27, 0.5, 0.06]); this.olhar.x = -0.16; this.dobra = -0.06; break;
      case 'apontar': this.levarMao(1, [0.46, 0.8, 0.2]); this.levarMao(0, [-0.26, 0.5, 0.08]); this.olhar.y = 0.45; break;
      case 'servir': this.levarMao(0, [-0.13, 0.68, 0.33]); this.levarMao(1, [0.13, 0.68, 0.33]); this.olhar.x = 0.08; break;
      case 'continencia': this.pressaDoCorpo = 12; this.levarMao(0, [-0.21, 1.0, 0.17]); this.levarMao(1, [0.24, 0.4, 0.0]); this.olhar.x = -0.08; break;
      case 'cochichar': this.levarMao(0, [-0.13, 0.9, 0.31]); this.dobra = 0.16; this.olhar.z = 0.14; this.olhar.y = -0.2; break;
      case 'susto': this.pressaDoCorpo = 16; this.levarMao(0, [-0.12, 0.92, 0.27]); this.levarMao(1, [0.12, 0.92, 0.27]); this.dobra = -0.08; this.olhar.x = -0.2; break;
      case 'procurar': this.levarMao(0, [-0.12, 1.05, 0.24]); this.olhar.x = -0.18; this.olhar.y = Math.sin(t * 1.3) * 0.7; break;
      case 'radio': this.levarMao(0, [-0.1, 0.84, 0.32]); this.levarMao(1, [0.25, 0.52, 0.1]); this.olhar.x = -0.12; this.olhar.y = 0.2; break;
      default: { const c = t % 10; if (this.conversando) { const g = Math.sin(t * 2.8); this.levarMao(1, [0.27, 0.66 + g * 0.06, 0.24]); this.olhar.y = 0; } else if (c > 6.4 && c < 8) { this.levarMao(0, [-0.17, 1.12, 0.14]); this.olhar.x = 0.1; } else if (c > 2.5 && c < 4) this.olhar.y = 0.6; }
    }
    this.falar(t);
  }
  private falar(t: number): void { if (this.falando) { this.olhar.x += Math.sin(t * 15) * 0.05; this.olhar.z += Math.sin(t * 4.2) * 0.05; this.pressaDoOlhar = 12; } else this.pressaDoOlhar = 5; }

  protected override animar(dt: number, pose: PoseDoBicho): void {
    super.animar(dt, pose); this.nasQuatro(dt, pose); const t = this.relogio, contente = this.tarefa === 'orgulho' || this.tarefa === 'acenar' || this.falando;
    this.rabo.forEach((g, i) => { g.rotation.z = Math.sin(t * (contente ? 13 : 7) - i * 0.7) * (0.12 + i * 0.05) * (contente ? 1.5 : 1); });
    const passo = pose.andando ? Math.abs(Math.sin(pose.fase * 9 - 0.8)) : 0; this.orelhas.forEach((o, i) => { const alvo = (i ? -0.95 : 0.42) + (i ? 1 : -1) * passo * 0.22 + Math.sin(t * 1.4 + i * 2) * 0.04; o.rotation.z += (alvo - o.rotation.z) * Math.min(1, dt * 14); });
    const abre = this.falando ? 0.75 + Math.sin(t * 19) * 0.45 : this.tarefa === 'susto' ? 1.15 : pose.andando ? 0.8 : 0.32; this.boca.scale.y += (abre - this.boca.scale.y) * Math.min(1, dt * 18);
    const k = this.troca, salto = k < 1 ? Math.abs(Math.sin(k * Math.PI * 2)) * 0.16 + 0.02 : 0; this.topo.position.y = 0.105 + salto; this.topo.rotation.z = k < 1 ? Math.sin(k * Math.PI * 2) * 0.5 : 0;
  }

  /** o corpo dobra no quadril até as patas da frente chegarem ao chão; a cabeça e o rabo desfazem a dobra */
  private nasQuatro(dt: number, pose: PoseDoBicho): void {
    this.deitado += ((this.quatroPatas ? 1 : 0) - this.deitado) * (1 - Math.exp(-dt * 9)); const k = this.deitado; if (k < 0.004) { this.rabo[0].rotation.x = -1.15; return; }
    const f = pose.fase * 13, vai = pose.andando ? 1 : 0, balanca = Math.sin(f) * 0.13 * vai, d = 1.33 + balanca, h = this.m.quadril, c = this.corpo, m = (a: number, b: number): number => a + (b - a) * k;
    c.rotation.x = m(c.rotation.x, d); c.position.set(0, m(c.position.y, h * (1 - Math.cos(d)) + vai * Math.max(0, Math.sin(f + 0.6)) * 0.07), m(c.position.z, -h * Math.sin(d) + 0.02));
    this.cabeca.rotation.x = m(this.cabeca.rotation.x, -d * 0.9 + 0.05); this.cabeca.position.set(0, m(0.965, 0.93), m(0.045, -0.055));
    this.pernas.forEach((p, i) => { p.rotation.x = m(p.rotation.x, -d + Math.sin(f + (i ? 0.45 : 0)) * 0.75 * vai); });
    this.bracos.forEach((b, i) => { b.rotation.x = m(b.rotation.x, -d - 0.06 + Math.sin(f + 2.5 + (i ? 0.45 : 0)) * 0.8 * vai); b.rotation.z = m(b.rotation.z, 0); this.antebracos[i].rotation.x = m(this.antebracos[i].rotation.x, -0.12 * (1 - vai) - Math.max(0, Math.cos(f + 2.5 + (i ? 0.45 : 0))) * 0.6 * vai); });
    this.rabo[0].rotation.x = m(-1.15, -1.9);
  }
}
