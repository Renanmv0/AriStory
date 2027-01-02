import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { novaTextura, sorteio } from '../../../world/texturasDeChao';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom } from './Funcionario';

/**
 * O TIÃO, o tatu-bola do despacho de malas (o tatu é escolha do Renan, 2026-12-22; o nome e o jeito
 * são proposta minha, aceita por ele). Cearense, sério e caprichoso: trata mala como gente. Com
 * elogio ele vira BOLINHA de vergonha e sai rolando pela esteira.
 *
 * O que faz ler tatu, e não outro bicho: o CASCO em placas (os dois escudos e as três cintas que se
 * cobrem, cada uma com a borda grossa), o capacete de placa na testa, a orelha de folha e o rabo
 * CURTO e gordo de anéis. (Rabo fino e focinho comprido lembram rato — o Ari tem fobia: aqui o
 * focinho é curto e redondo, e a cor é dourada.) Por cima, o chapéu de couro de vaqueiro, o colete
 * do pátio com a faixa refletiva e o crachá.
 *
 * A BOLINHA (`virarBola`) é outra malha: os mesmos escudos fechados numa esfera, com a placa da
 * testa e a do rabo encaixadas lado a lado — o chapéu fica por cima, sem rolar junto.
 */

/** o desenho das placas do casco: rosetas de seis lados, quase brancas (multiplicam a cor) */
function escamas(): THREE.CanvasTexture {
  return novaTextura('aero-casco-do-tatu', 0.24, (c, s) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); const r = sorteio(12), L = s / 4, A = s / 4;
    for (let l = -1; l < 5; l++) for (let k = -1; k < 5; k++) {
      const x = (k + (l % 2 ? 0.5 : 0)) * L + L / 2, y = l * A + A / 2; c.fillStyle = `rgba(110,66,26,${0.34 + r() * 0.05})`;
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; c.lineTo(x + Math.cos(a) * L * 0.6, y + Math.sin(a) * A * 0.62); } c.fill();
      c.fillStyle = ['#ffffff', '#f7ecdc', '#fff6e8'][Math.floor(r() * 3)]; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; c.lineTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * A * 0.5); } c.fill();
    }
  }, 256);
}
/** o risco em pé das cintas */
function riscos(): THREE.CanvasTexture {
  return novaTextura('aero-cinta-do-tatu', 0.2, (c, s) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 5; i++) { const x = (i + 0.5) * s / 5; c.fillStyle = 'rgba(110,66,26,0.3)'; c.fillRect(x - s * 0.012, 0, s * 0.024, s); c.fillStyle = 'rgba(255,236,200,0.6)'; c.fillRect(x + s * 0.014, 0, s * 0.02, s); }
  }, 128);
}

const CORPO: readonly [number, number, number] = [0.235, 0.27, 0.205];
const MEIO = 0.5;

export class Tiao extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Tião', cor: P.falaTiao };
  /** a bolinha: gira no `x` rolando; o chapéu dela fica quieto por cima */
  private readonly bola = new THREE.Group();
  private readonly miolo = new THREE.Group();
  readonly RAIO_DA_BOLA = 0.3;
  private fechado = 0;
  private alvoFechado = 0;
  /** o que a cena pede agora */
  tarefa: 'esperar' | 'etiquetar' | 'orgulho' | 'vergonha' | 'acenar' = 'esperar';
  private readonly orelhas: THREE.Group[] = [];

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 0.95, descansoMin: 2, descansoMax: 5, semente: 1911 }, {
      quadril: 0.25, perna: 0.115, cranio: [0.185, 0.17, 0.175], cabeca: [0, 0.9, 0.05], ombro: [0.225, 0.65, 0.05], cima: 0.15, baixo: 0.16,
    });
    this.montar(); this.montarBola(); this.fechar('tiao');
  }

  /** uma placa do casco: a casca de `t0` a `t1` (0 é o alto) dando a volta pelas costas, com a borda de baixo grossa */
  private placa(pai: THREE.Object3D, t0: number, t1: number, folga: number, mapa: THREE.Texture, cor: number, abre = 0.34): void {
    const G = 30, F = 9, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    // o perfil: desce pela casca de fora, dobra a borda e volta um tico por dentro
    const perfil: Array<[number, number]> = []; for (let i = 0; i <= F; i++) perfil.push([t0 + (t1 - t0) * (i / F), folga + 0.012 * Math.sin((i / F) * Math.PI * 0.5)]); perfil.push([t1 + 0.012, folga - 0.004], [t1 - 0.01, folga - 0.022]);
    const p0 = Math.PI / 2 - abre, p1 = Math.PI * 1.5 + abre;
    let desce = 0;
    perfil.forEach(([t, f], i) => {
      if (i) desce += Math.abs(t - perfil[i - 1][0]) * 0.27;
      for (let k = 0; k <= G; k++) {
        const a = p0 + (p1 - p0) * (k / G), beira = Math.min(1, Math.min(k, G - k) / 3), ff = f * (0.35 + 0.65 * beira), s = Math.sin(t), rx = CORPO[0] + 0.03 + ff, rz = CORPO[2] + 0.045 + ff, ry = CORPO[1] + 0.05 + ff;
        pos.push(Math.sin(a) * s * rx, Math.cos(t) * ry, Math.cos(a) * s * rz); uv.push((a - p0) * 0.25, desce);
      }
    });
    const N = perfil.length; for (let i = 0; i < N - 1; i++) for (let k = 0; k < G; k++) { const a = i * (G + 1) + k, b = a + G + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    this.malha(pai, g, toon(cor, { mapa, doubleSide: true }), 0, MEIO, -0.012);
  }

  private chapeu(pai: THREE.Object3D, e = 1): void {
    // o chapéu de couro de vaqueiro: a copa redonda, a aba curta que vira na beira, os pespontos e o cordão
    const g = new THREE.Group(); g.scale.setScalar(e); pai.add(g);
    const couro = P.tiaoCouro, esc = P.tiaoCouroEscuro;
    this.malha(g, new THREE.LatheGeometry([[0.0, 0.13], [0.05, 0.129], [0.1, 0.115], [0.135, 0.08], [0.15, 0.03], [0.152, 0.0]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 30), couro);
    const aba = new THREE.LatheGeometry([[0.146, 0.004], [0.19, -0.004], [0.226, 0.002], [0.244, 0.022], [0.238, 0.03], [0.222, 0.014], [0.19, 0.008], [0.146, 0.016]].map(([x, y]) => new THREE.Vector2(x, y)), 34);
    const q = aba.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z); q.setY(i, q.getY(i) + Math.max(0, (r - 0.15) / 0.1) * 0.03 * (x * x - z * z) / (r * r)); } aba.computeVertexNormals();
    this.malha(g, aba, toon(couro, { doubleSide: true }));
    this.malha(g, new THREE.TorusGeometry(0.152, 0.009, 7, 34).rotateX(Math.PI / 2), esc, 0, 0.018, 0);
    for (const a of [0, Math.PI / 2]) { const t = this.malha(g, new THREE.TorusGeometry(0.1535, 0.004, 5, 30, Math.PI), P.tiaoUnha, 0, 0, 0); t.scale.y = 0.87; t.rotation.y = a; }
    // a estrelinha na frente
    const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.014 : 0.032; if (i) f.lineTo(Math.cos(a) * r, Math.sin(a) * r); else f.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const st = this.malha(g, new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 }), P.tiaoRefletivo, 0, 0.066, 0.142); st.rotation.x = -0.3;
  }

  private montar(): void {
    const c = this.corpo, h = this.cabeca, pele = P.tiaoPele, casco = P.tiaoCasco, placas = escamas();
    // ---- pernas curtas e fortes, o pé com três unhas
    this.pernas.forEach((p) => {
      this.capsula(p, pele, 0.075, 0.1, 0, -0.1, 0); this.esfera(p, tom(casco, 1.12), 0.088, 0.075, 0.09, 0, -0.045, -0.012);
      this.esfera(p, pele, 0.082, 0.045, 0.115, 0, -0.205, 0.035); for (const k of [-1, 0, 1]) this.esfera(p, P.tiaoUnha, 0.02, 0.018, 0.034, k * 0.043, -0.22, 0.135 - Math.abs(k) * 0.012, 10);
    });
    // ---- o tronco: a barriga macia com as dobrinhas, e o casco nas costas
    this.esfera(c, pele, ...CORPO, 0, MEIO, 0, 26);
    for (const y of [-0.12, -0.17]) this.tubo(c, tom(pele, 0.86), Array.from({ length: 9 }, (_, i) => { const x = (i / 8 - 0.5) * 0.2, k = Math.sqrt(Math.max(0, 1 - (x / CORPO[0]) ** 2 - (y / CORPO[1]) ** 2)); return [x, MEIO + y, CORPO[2] * k + 0.001] as const; }), 0.0045, 14, 5);
    this.placa(c, 0.36, 1.12, 0.02, placas, casco);
    for (let i = 0; i < 3; i++) this.placa(c, 1.05 + i * 0.19, 1.27 + i * 0.19, 0.008 + i * 0.003, riscos(), i % 2 ? tom(casco, 1.1) : tom(casco, 0.96));
    this.placa(c, 1.62, 2.55, 0.012, placas, casco);
    // ---- o rabo: curto e gordo, de anéis
    const r = new THREE.Group(); r.name = 'rabo'; r.position.set(0, 0.3, -0.21); r.rotation.x = -2.35; c.add(r);
    for (let i = 0; i < 5; i++) { const a = 0.068 - i * 0.0115; this.malha(r, new THREE.LatheGeometry([[0, 0], [a, 0.003], [a * 1.06, 0.018], [a * 0.9, 0.044], [0, 0.046]].map(([x, y]) => new THREE.Vector2(x, y)), 18), i % 2 ? tom(casco, 0.86) : casco, 0, i * 0.036, 0); }
    // ---- o colete do pátio: dois panos na frente, a faixa refletiva e o crachá
    const pano = (p0: number, p1: number, t0: number, t1: number, k: number, cor: number): void => { this.esferaParte(c, cor, p0, p1, t0, t1, k); };
    for (const s of [-1, 1]) {
      const a0 = s < 0 ? Math.PI / 2 + 0.26 : -0.02, a1 = s < 0 ? Math.PI + 0.02 : Math.PI / 2 - 0.26;
      pano(a0, a1, 0.42, 1.78, 1.055, P.tiaoColete); pano(a0, a1, 1.18, 1.36, 1.075, P.tiaoRefletivo); pano(a0, a1, 1.52, 1.66, 1.075, P.tiaoRefletivo);
    }
    this.tubo(c, P.aeroMarca, [[-0.09, 0.735, 0.1], [-0.085, 0.65, 0.185], [-0.055, 0.56, 0.222]], 0.006, 12, 5); this.tubo(c, P.aeroMarca, [[0.09, 0.735, 0.1], [0.02, 0.64, 0.19], [-0.05, 0.56, 0.222]], 0.006, 12, 5);
    const cr = new THREE.Group(); cr.position.set(-0.052, 0.515, 0.232); cr.rotation.set(-0.02, -0.2, 0.05); c.add(cr);
    this.malha(cr, new THREE.BoxGeometry(0.075, 0.095, 0.008), 0xffffff); this.malha(cr, new THREE.BoxGeometry(0.075, 0.026, 0.0095), P.aeroCoral, 0, 0.035, 0.0005); this.esfera(cr, casco, 0.018, 0.02, 0.004, 0, 0.0, 0.005, 10); this.malha(cr, new THREE.BoxGeometry(0.046, 0.007, 0.0095), P.aeroGrafite, 0, -0.033, 0.0005);
    // ---- os braços: a ombreira de placa, a pata com três unhas redondas
    this.bracos.forEach((b, i) => {
      const s = i ? 1 : -1; this.esfera(b, tom(casco, 1.05), 0.078, 0.08, 0.078, s * 0.004, -0.02, -0.004, 16); this.capsula(b, pele, 0.05, this.m.cima, 0, -this.m.cima / 2, 0);
      const a = this.antebracos[i]; this.capsula(a, pele, 0.048, this.m.baixo - 0.02, 0, -this.m.baixo / 2 + 0.01, 0); const m = this.maos[i]; this.esfera(m, pele, 0.058, 0.055, 0.058); for (const k of [-1, 0, 1]) this.esfera(m, P.tiaoUnha, 0.015, 0.03, 0.017, k * 0.033, -0.047, 0.02, 9);
    });
    // ---- a cabeça: a cara redonda, o focinho curto, o capacete de placa e as orelhas de folha
    const [cx, cy, cz] = this.m.cranio;
    this.capsula(c, pele, 0.095, 0.05, 0, 0.76, 0.02);
    this.esfera(h, pele, cx, cy, cz, 0, 0, 0, 26);
    this.esfera(h, tom(pele, 1.35), 0.098, 0.074, 0.105, 0, -0.058, 0.135, 20);
    this.esfera(h, 0x5a3a34, 0.034, 0.025, 0.022, 0, -0.024, 0.235, 12); this.esfera(h, 0xffffff, 0.009, 0.006, 0.004, -0.01, -0.013, 0.254, 6);
    const boca = this.malha(h, new THREE.TorusGeometry(0.032, 0.0055, 6, 16, Math.PI), 0x5a3a34, 0, -0.072, 0.222); boca.rotation.set(0.25, 0, Math.PI);
    this.remendo(0, 1.02, (a) => 0.62 + 0.1 * Math.cos(a * 2) - 0.13 * Math.max(0, -Math.sin(a)) + 0.02 * Math.cos(a * 8), toon(casco), 0.014);
    this.remendo(Math.PI, 0.12, (a) => 1.0 + 0.1 * Math.cos(a * 2) + 0.02 * Math.cos(a * 10), toon(casco), 0.01); for (let i = 0; i < 4; i++) for (let k = -2; k <= 2; k++) { const d = this.esfera(h, i % 2 ? tom(casco, 0.86) : tom(casco, 1.18), 0.021, 0.018, 0.005, 0, 0, 0, 8); this.pousar(d, Math.PI + (k + (i % 2) * 0.5 - 0.25) * 0.33, 0.32 - i * 0.24, 0.0105); }
    for (let i = 0; i < 3; i++) for (let k = -1; k <= 1; k++) { if (i === 2 && k) continue; const d = this.esfera(h, i % 2 ? tom(casco, 0.86) : tom(casco, 1.18), 0.022, 0.019, 0.005, 0, 0, 0, 8); this.pousar(d, k * (0.24 - i * 0.05), 0.62 + i * 0.13 - Math.abs(k) * 0.05, 0.014); }
    for (const s of [-1, 1] as const) {
      const o = new THREE.Group(); o.name = `orelha-${s}`; o.position.set(s * 0.145, 0.085, -0.03); o.rotation.set(-0.1, s * 0.35, -s * 0.85); h.add(o); this.orelhas.push(o);
      this.esfera(o, tom(casco, 1.08), 0.055, 0.105, 0.02, 0, 0.082, 0, 16); this.esfera(o, P.tiaoOrelha, 0.036, 0.077, 0.012, 0, 0.078, 0.014, 14);
      this.olho(s, 0.42, 0.14, 0.03, 0.038, { fora: 0.003 }); this.bochecha(s, 0.72, -0.2, 0.034);
      const sob = this.malha(h, new THREE.CapsuleGeometry(0.0075, 0.035, 3, 7).rotateZ(Math.PI / 2 + s * 0.14), P.tiaoCouroEscuro); this.pousar(sob, s * 0.4, 0.43, 0.01); sob.rotateZ(s * 0.05);
    }
    const ch = new THREE.Group(); ch.position.set(0, 0.105, -0.018); ch.rotation.x = -0.12; h.add(ch); this.chapeu(ch, 1.0);
    this.tubo(h, P.tiaoCouroEscuro, [[-0.15, 0.08, 0.03], [-0.172, -0.04, 0.05], [-0.09, -0.155, 0.075], [0, -0.178, 0.085], [0.09, -0.155, 0.075], [0.172, -0.04, 0.05], [0.15, 0.08, 0.03]], 0.0055, 26, 5);
    // ---- o carimbador de etiqueta na pata direita: a etiqueta comprida pendurada
    const et = new THREE.Group(); et.name = 'etiqueta'; et.visible = false; et.position.set(0, -0.06, 0.03); this.maos[0].add(et);
    this.aprumar(et, 0, new THREE.Euler(-0.25, 0, 0));
    this.malha(et, new THREE.BoxGeometry(0.05, 0.17, 0.004), 0xffffff, 0, -0.05, 0); this.malha(et, new THREE.BoxGeometry(0.051, 0.04, 0.006), P.aeroCoral, 0, 0.0, 0);
  }

  /** um pedaço da casca do tronco (o pano do colete): os ângulos do `SphereGeometry`, um tico maior que a barriga */
  private esferaParte(pai: THREE.Object3D, cor: number, p0: number, p1: number, t0: number, t1: number, k: number): void {
    const g = new THREE.SphereGeometry(1, 14, 14, p0, p1 - p0, t0, t1 - t0); const m = this.malha(pai, g, toon(cor, { doubleSide: true }), 0, MEIO, 0); m.scale.set(CORPO[0] * k, CORPO[1] * k, CORPO[2] * k);
  }

  private montarBola(): void {
    const R = this.RAIO_DA_BOLA; this.bola.name = 'bolinha'; this.miolo.name = 'miolo'; this.bola.position.y = R; this.bola.visible = false; this.bola.add(this.miolo); this.group.add(this.bola);
    this.esfera(this.miolo, P.tiaoCascoEscuro, R * 0.95, R * 0.95, R * 0.95, 0, 0, 0, 24);
    // os gomos: fatias de esfera em volta do eixo `x` (o de rolar), cada uma um tico mais alta que a de trás
    const gomo = (a0: number, larg: number, k: number, cor: number, mapa: THREE.Texture | null): void => {
      const g = new THREE.SphereGeometry(R * k, 16, 18, a0, larg, 0.12, Math.PI - 0.24).rotateZ(Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * larg * R, uv.getY(i) * Math.PI * R);
      this.malha(this.miolo, g, mapa ? toon(cor, { mapa }) : cor);
    };
    const pl = escamas(), ri = riscos();
    gomo(0.02, 1.72, 1.0, P.tiaoCasco, pl); for (let i = 0; i < 3; i++) gomo(1.76 + i * 0.36, 0.34, 1.015 - i * 0.005, i % 2 ? tom(P.tiaoCasco, 1.1) : tom(P.tiaoCasco, 0.96), ri); gomo(2.86, 1.72, 1.0, P.tiaoCasco, pl);
    gomo(4.62, 0.78, 0.985, tom(P.tiaoCasco, 1.14), pl); gomo(5.44, 0.76, 0.985, tom(P.tiaoCasco, 0.88), ri);
    for (const s of [-1, 1]) this.esfera(this.miolo, P.tiaoCascoEscuro, 0.012, 0.06, 0.06, s * R * 0.985, 0, 0, 14);
    const ch = new THREE.Group(); ch.name = 'chapeu-da-bolinha'; ch.position.y = R * 0.92; ch.rotation.z = 0.14; this.bola.add(ch); this.chapeu(ch, 1.02);
  }

  /** fecha em bolinha (ou abre): o corpo encolhe para dentro dela num pulinho */
  virarBola(sim: boolean): void { this.alvoFechado = sim ? 1 : 0; }
  get ehBola(): boolean { return this.fechado > 0.98; }
  get aberto(): boolean { return this.fechado < 0.02; }
  /** rola `metros` para a frente (a cena anda com o grupo) */
  rolar(metros: number): void { this.miolo.rotation.x += metros / this.RAIO_DA_BOLA; }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    this.fechado += Math.sign(this.alvoFechado - this.fechado) * Math.min(Math.abs(this.alvoFechado - this.fechado), dt * 2.6);
    const f = this.fechado, q = f * f * (3 - 2 * f);
    this.corpo.visible = f < 0.6; this.bola.visible = f > 0.4;
    this.corpo.scale.setScalar(1 - 0.72 * Math.min(1, q * 1.5)); this.bola.scale.setScalar(0.55 + 0.45 * Math.min(1, Math.max(0, (q - 0.3) / 0.5)));
    this.bola.position.y = this.RAIO_DA_BOLA + Math.sin(Math.min(1, f) * Math.PI) * 0.16;
    const et = this.maos[0].getObjectByName('etiqueta'); if (et) et.visible = this.tarefa === 'etiquetar';
    const orelha = this.tarefa === 'vergonha' ? 0.5 : 0; this.orelhas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z += (-s * (0.85 + orelha) + Math.sin(t * 1.3 + i) * 0.05 - o.rotation.z) * Math.min(1, dt * 6); });
    this.soltarAsMaos(); if (andando) return;
    switch (this.tarefa) {
      case 'etiquetar': // as duas patas na etiqueta, na altura da alça da mala
        this.levarMao(0, [-0.08, 0.6, 0.31]); this.levarMao(1, [0.07, 0.58 + Math.abs(Math.sin(t * 7)) * 0.05, 0.3]); this.olhar.x = 0.32; this.olhar.y = 0; this.dobra = 0.08; break;
      case 'orgulho': // as patas na cintura, o peito para a frente
        this.levarMao(0, [-0.27, 0.45, 0.06]); this.levarMao(1, [0.27, 0.45, 0.06]); this.olhar.x = -0.16; this.dobra = -0.05; break;
      case 'vergonha': // tapa a cara com as patinhas
        this.levarMao(0, [-0.075, 0.83, 0.3]); this.levarMao(1, [0.075, 0.83, 0.3]); this.olhar.x = 0.3; this.olhar.y = Math.sin(t * 5) * 0.12; break;
      case 'acenar': this.levarMao(0, [-0.36 + Math.sin(t * 9) * 0.07, 0.92, 0.14]); this.olhar.z = 0.1; break;
      default: { // de plantão: confere a esteira, ajeita a aba do chapéu
        const c = t % 9; if (c > 6 && c < 7.6 && !this.conversando) { this.levarMao(0, [-0.17, 1.0, 0.2]); this.olhar.x = 0.12; } else if (c > 3 && c < 5 && !this.conversando) { this.olhar.y = 0.55; this.olhar.x = 0.2; }
        if (this.conversando) { const g = Math.sin(t * 2.6); this.levarMao(1, [0.24, 0.6 + g * 0.05, 0.24]); this.olhar.y = 0; }
      }
    }
  }
}
