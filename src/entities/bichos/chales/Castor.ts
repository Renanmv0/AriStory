import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { geoBarquinho, papelDoMapa } from '../../../world/chales/barquinho';
import { novaTextura } from '../../../world/texturasDeChao';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom, type Medidas } from '../aeroporto/Funcionario';

/**
 * OS CASTORES DO RIO (o pedido do Renan: "alguns castores construindo barragem, mordendo lenhas em volta"). Uma
 * classe e uma ficha para cada um da família: o SEU TOCO, o pai, de capacete de obra e lápis na orelha, que rói as
 * árvores; a DONA TORA, a mãe, de lenço xadrez, que assenta o barro da barragem com o rabo; e o GRAVETINHO, o
 * filhote (e "recepcionista oficial" do condomínio), de BARQUINHO DE PAPEL na cabeça, dobrado do mapa do lugar, com uma
 * folha de vela, as BOINHAS DE BRAÇO que a mãe obriga ("mas eu sou um CASTOR!") e um dentão que já nasceu e outro ainda no
 * caminho. Os nomes são PROVISÓRIOS (o Renan ainda vai dizer).
 *
 * O que faz ler CASTOR, e nada parecido com rato (o Ari tem fobia): o corpo de pera fofo, a cara larga e redonda de
 * bochecha gorda, o nariz grande, os dois dentões juntos, a orelha miudinha e redonda no alto e, principalmente, o
 * RABO DE REMO: largo, chato, xadrez, deitado no chão.
 */
export interface FichaDeCastor { nome: string; etiqueta: string; voz: VozDaFala; escala: number; adereco: 'capacete' | 'lenco' | 'barquinho' | /** o do avesso: óculos, o barquinho dobrado em gravata e a pasta */ 'gravata'; pelo: number; semente: number; cilios?: number; /** filhote: a cabeça maior, as boinhas de braço e o dente nascendo */ filhote?: boolean }

const MEDIDAS: Medidas = { quadril: 0.17, perna: 0.125, cranio: [0.205, 0.178, 0.185], cabeca: [0, 0.83, 0.04], ombro: [0.215, 0.6, 0.06], cima: 0.14, baixo: 0.15 };
const CORPO: readonly [number, number, number] = [0.255, 0.29, 0.235], MEIO = 0.425;

/** o xadrez do rabo */
function xadrezDoRabo(): THREE.CanvasTexture {
  return novaTextura('castor-rabo', 0.13, (c, s) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); c.strokeStyle = 'rgba(38,26,22,0.55)'; c.lineWidth = s * 0.045;
    for (let k = -4; k <= 8; k++) { c.beginPath(); c.moveTo(k * s / 4, 0); c.lineTo(k * s / 4 + s, s); c.stroke(); c.beginPath(); c.moveTo(k * s / 4, 0); c.lineTo(k * s / 4 - s, s); c.stroke(); }
  }, 128);
}
/** o xadrez do lenço */
function xadrezDoLenco(): THREE.CanvasTexture {
  return novaTextura('castor-lenco', 0.09, (c, s) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(216,88,76,0.55)'; c.fillRect(0, 0, s / 2, s); c.fillRect(0, 0, s, s / 2); }, 64);
}

export type TarefaDoCastor = 'esperar' | 'roer' | 'barro' | 'carregar' | 'acenar' | 'feliz' | 'nadar' | 'empurrar' | 'pensar' | 'discursar' | 'apontar' | 'grande' | 'puxar-ar' | 'folego' | 'emburrado' | 'continencia' | 'escondido' | /** o Senhor Graveto: as duas mãos na alça da pasta; conferindo a lista; fechando a pasta depressa */ 'pasta' | 'lista' | 'fechar' | /** tirando um galho da barragem com jeito */ 'catar';

export class Castor extends Funcionario {
  readonly nome: string;
  /** o que a cena pede agora */
  tarefa: TarefaDoCastor = 'esperar';
  /** o rabo: a origem na raiz, deitado para trás (`rotation.x` positivo levanta a ponta) */
  readonly rabo = new THREE.Group();
  /** o galho que ele leva na boca (nadando) ou nos braços */
  readonly galhoNaBoca = new THREE.Group();
  readonly galhoNosBracos = new THREE.Group();
  /** onde os dentes encostam (para as lascas voarem dali) */
  readonly dentes = new THREE.Object3D();
  private readonly orelhas: THREE.Group[] = [];
  private nado = 0;
  private vela: THREE.Object3D | null = null;
  /** a batida do rabo: vai a 1 na pancada (a cena ouve por `aoBater`) */
  private batida = 0;
  private cicloDoRabo = 0;
  /** falando com a boca cheia de pressa: a cabeça e o chapéu acompanham (a cena liga) */
  falando = false;
  /** o barquinho na cabeça do filhote: a cena pode mandar um PULINHO nele (`pularOChapeu`) */
  private readonly chapeu = new THREE.Group();
  private pulo = 1; private ergue = 0; private readonly boca = new THREE.Group();
  /** uma pancada só, já (a rabada do Ofurô Lotado): `aoBater` toca quando o rabo chega */
  baterORabo(): void { this.batida = 1; }
  aoBater: (() => void) | null = null;
  aoRoer: (() => void) | null = null;
  private mordida = 0;

  constructor(area: AreaDoBicho, readonly ficha: FichaDeCastor) {
    super(area, { velocidade: 0.8 * Math.sqrt(ficha.escala), descansoMin: 2, descansoMax: 6, semente: ficha.semente }, MEDIDAS);
    this.nome = ficha.nome;
    this.montar(); this.group.scale.setScalar(ficha.escala); this.fechar(ficha.etiqueta);
  }

  private montar(): void {
    const c = this.corpo, h = this.cabeca, pelo = this.ficha.pelo, escuro = P.castorPeloEscuro, barriga = P.castorBarriga, [cx, cy, cz] = MEDIDAS.cranio;
    // ---- as pernas curtas e o pezão de pele entre os dedos
    this.pernas.forEach((p) => {
      this.capsula(p, pelo, 0.085, 0.03, 0, -0.045, 0);
      const pe = new THREE.Shape(); pe.moveTo(-0.05, -0.03); pe.lineTo(-0.105, 0.13); pe.quadraticCurveTo(-0.085, 0.165, -0.055, 0.135); pe.quadraticCurveTo(-0.03, 0.12, -0.028, 0.15); pe.quadraticCurveTo(0, 0.2, 0.028, 0.15); pe.quadraticCurveTo(0.03, 0.12, 0.055, 0.135); pe.quadraticCurveTo(0.085, 0.165, 0.105, 0.13); pe.lineTo(0.05, -0.03); pe.closePath();
      const g = new THREE.ExtrudeGeometry(pe, { depth: 0.018, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 5 }).rotateX(Math.PI / 2);
      this.malha(p, g, P.castorPe, 0, -0.132, 0.01);
    });
    // ---- o corpo de pera, a barriga clara e a gola fofa
    this.esfera(c, pelo, ...CORPO, 0, MEIO, 0, 26);
    this.esfera(c, pelo, 0.285, 0.19, 0.262, 0, 0.32, -0.005, 26);
    this.remendo(0, -0.1, (a) => 0.72 + 0.08 * Math.sin(a) + 0.03 * Math.cos(a * 9), barriga, 0.012, c, [0.27, 0.27, 0.25]).position.y = 0.39;
    // ---- o rabo de remo: chato, largo, xadrez
    const r = this.rabo; r.name = 'rabo'; r.position.set(0, 0.12, -0.2); c.add(r);
    const remo = new THREE.SphereGeometry(1, 22, 12), p = remo.attributes.position as THREE.BufferAttribute, uv = remo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), larg = 0.155 * (0.62 + 0.38 * Math.min(1, (1 - z) * 0.9)); p.setXYZ(i, x * larg, y * 0.032 + (z < 0 ? z * z * 0.03 : 0), z * 0.27 - 0.25); uv.setXY(i, x * larg, z * 0.27); }
    remo.computeVertexNormals(); this.malha(r, remo, toon(P.castorRabo, { mapa: xadrezDoRabo() }));
    this.esfera(r, pelo, 0.095, 0.075, 0.11, 0, 0.015, 0.0, 14);
    // ---- os braços curtos com a mãozinha escura
    this.bracos.forEach((b, i) => { const a = this.antebracos[i]; this.capsula(b, pelo, 0.062, MEDIDAS.cima - 0.02, 0, -MEDIDAS.cima / 2, 0); this.capsula(a, pelo, 0.054, MEDIDAS.baixo - 0.04, 0, -MEDIDAS.baixo / 2 + 0.01, 0); this.esfera(this.maos[i], P.castorPe, 0.054, 0.05, 0.054); for (const k of [-1, 0, 1]) this.esfera(this.maos[i], P.castorPe, 0.018, 0.03, 0.018, k * 0.028, -0.042, 0.022, 8); });
    // ---- a cabeça larga: as bochechas gordas de pelo, o focinho claro, o narigão e os dentões
    this.capsula(c, pelo, 0.13, 0.04, 0, 0.69, 0.02);
    this.esfera(h, pelo, cx, cy, cz, 0, 0, 0, 28);
    for (const s of [-1, 1] as const) {
      this.esfera(h, P.castorBochecha, 0.1, 0.092, 0.095, s * 0.128, -0.062, 0.06, 18);
      for (const [k, y, a] of [[0, -0.03, 0.25], [1, -0.075, -0.05], [2, -0.115, -0.4]] as const) { const t = this.malha(h, new THREE.ConeGeometry(0.036, 0.085, 6), P.castorBochecha, s * (0.212 - k * 0.012), y, 0.045); t.rotation.z = -s * (Math.PI / 2 - a); }
      this.esfera(h, P.castorFocinho, 0.076, 0.062, 0.066, s * 0.048, -0.066, 0.158, 18);
      const o = new THREE.Group(); o.name = `orelha-${s}`; o.position.set(s * 0.142, 0.128, -0.02); o.rotation.z = -s * 0.5; h.add(o); this.orelhas.push(o);
      this.esfera(o, escuro, 0.05, 0.052, 0.028, 0, 0.022, 0, 14); this.esfera(o, tom(barriga, 0.92), 0.031, 0.033, 0.014, 0, 0.021, 0.02, 12);
      this.olho(s, 0.43, 0.16, 0.031, 0.041, { fora: 0.002, cilios: this.ficha.cilios ?? 0 }); this.bochecha(s, 0.86, -0.1, 0.034, 0.03);
      const sob = this.malha(h, new THREE.CapsuleGeometry(0.008, 0.034, 3, 7).rotateZ(Math.PI / 2 + s * (this.ficha.filhote ? -0.1 : 0.2)), escuro); this.pousar(sob, s * 0.42, this.ficha.filhote ? 0.52 : 0.47, 0.003);
    }
    this.esfera(h, P.castorFocinho, 0.055, 0.045, 0.05, 0, -0.104, 0.15, 14);
    this.esfera(h, P.castorNariz, 0.046, 0.034, 0.03, 0, -0.022, 0.215, 16); this.esfera(h, 0xffffff, 0.013, 0.008, 0.005, -0.014, -0.008, 0.24, 8);
    this.tubo(h, P.castorNariz, [[0, -0.05, 0.226], [0, -0.078, 0.226]], 0.005, 4, 5);
    // (o filhote ri de orelha a orelha: os cantos bem mais altos, e a boquinha que abre quando ele fala)
    const k = this.ficha.filhote; this.tubo(h, P.castorNariz, k ? [[-0.092, -0.046, 0.2145], [-0.068, -0.084, 0.221], [-0.034, -0.103, 0.2155], [0, -0.09, 0.2215], [0.034, -0.103, 0.2155], [0.068, -0.084, 0.221], [0.092, -0.046, 0.2145]] : [[-0.062, -0.082, 0.206], [-0.03, -0.1, 0.216], [0, -0.084, 0.222], [0.03, -0.1, 0.216], [0.062, -0.082, 0.206]], 0.0055, k ? 22 : 14, 5);
    if (k) { const b = this.boca; b.name = 'boca'; b.position.set(0, -0.104, 0.185); h.add(b); this.esfera(b, P.castorBoca, 0.042, 0.042, 0.026, 0, -0.012, 0, 16); this.esfera(b, P.castorLingua, 0.026, 0.016, 0.02, 0.004, -0.036, 0.004, 10); b.scale.y = 0.4; }
    // os dois dentões, juntos, na cor de dente de castor
    for (const s of [-1, 1]) { const curto = this.ficha.filhote && s > 0, d = this.malha(h, new THREE.BoxGeometry(curto ? 0.024 : 0.03, curto ? 0.03 : 0.056, 0.014), tom(P.castorDente, 1.42), s * 0.0158, curto ? -0.111 : -0.122, k ? 0.2125 : 0.206); d.rotation.x = 0.08; }
    this.dentes.position.set(0, -0.14, 0.23); h.add(this.dentes);
    // ---- o adereço de cada um
    if (this.ficha.adereco === 'capacete') this.capacete(h); else if (this.ficha.adereco === 'lenco') this.lenco(h); else if (this.ficha.adereco === 'gravata') this.escritorio(h); else this.barquinho(h);
    if (this.ficha.filhote) { this.bracos.forEach((b, i) => this.boinha(b, i ? 1 : -1)); h.scale.setScalar(1.1); }
    // ---- os galhos que ele leva
    const g = this.galhoNaBoca; g.name = 'galho-na-boca'; g.visible = false; g.position.set(0, -0.115, 0.235); h.add(g); this.galho(g, 0.62, 0.021);
    const b = this.galhoNosBracos; b.name = 'galho-nos-bracos'; b.visible = false; b.position.set(0, 0.52, 0.33); c.add(b);
    for (const [y, z, giro, L] of [[0, 0, 0.05, 0.6], [0.05, 0.02, -0.12, 0.54], [0.035, -0.04, 0.16, 0.5]] as const) { const q = new THREE.Group(); q.position.set(0, y, z); q.rotation.set(0, giro, giro * 0.6); b.add(q); this.galho(q, L, 0.024); }
  }

  /** um galho roído, deitado no `x`: a casca e as duas pontas claras */
  private galho(pai: THREE.Object3D, L: number, r: number): void {
    this.malha(pai, new THREE.CylinderGeometry(r, r * 1.12, L, 7).rotateZ(Math.PI / 2), P.gravetoMarrom);
    for (const s of [-1, 1]) this.malha(pai, new THREE.ConeGeometry(r * 1.05, r * 2.2, 7).rotateZ(-s * Math.PI / 2), P.roidoClaro, s * (L / 2 + r), 0, 0);
    this.malha(pai, new THREE.CylinderGeometry(r * 0.5, r * 0.6, 0.1, 5), P.gravetoMarrom, L * 0.2, 0.05, 0).rotation.z = -0.5; this.esfera(pai, P.castorFolha, 0.036, 0.012, 0.022, L * 0.2 + 0.05, 0.105, 0, 8);
  }

  private capacete(h: THREE.Object3D): void {
    const g = new THREE.Group(); g.position.set(0, 0.095, -0.004); g.rotation.x = -0.1; h.add(g); const cor = P.castorCapacete, perfil = [[0.0, 0.128], [0.06, 0.122], [0.115, 0.1], [0.15, 0.062], [0.163, 0.012], [0.164, 0.0]].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
    this.malha(g, new THREE.LatheGeometry(perfil, 26), toon(cor, { doubleSide: true }));
    // a aba (mais comprida na frente) e os três frisos
    const aba = new THREE.LatheGeometry([[0.158, 0.004], [0.198, -0.006], [0.2, 0.004], [0.158, 0.016]].map(([x, y]) => new THREE.Vector2(x, y)), 28), q = aba.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i); if (z > 0.05) { q.setZ(i, z + (z - 0.05) * 0.38); q.setY(i, q.getY(i) - (z - 0.05) * 0.12); } } aba.computeVertexNormals(); this.malha(g, aba, toon(cor, { doubleSide: true }));
    for (const x of [-0.052, 0, 0.052]) { const f = this.malha(g, new THREE.TorusGeometry(Math.sqrt(0.139 ** 2 - x * x), 0.0095, 6, 18, Math.PI).rotateY(Math.PI / 2), tom(cor, 1.25), x, 0.004, 0); f.scale.y = 0.95; }
    // o castorzinho-emblema (uma pata) e o lápis na orelha
    this.esfera(g, 0xffffff, 0.026, 0.028, 0.006, 0, 0.052, 0.156, 14).rotation.x = -0.42; this.esfera(g, P.castorPelo, 0.013, 0.012, 0.005, 0, 0.049, 0.163, 10).rotation.x = -0.42;
    const l = new THREE.Group(); l.position.set(0.196, 0.055, 0.0); l.rotation.set(1.35, 0, 0.12); h.add(l); this.malha(l, new THREE.CylinderGeometry(0.0095, 0.0095, 0.15, 6), P.chalePortaVermelha); this.malha(l, new THREE.ConeGeometry(0.0095, 0.024, 6), P.roidoClaro, 0, 0.087, 0); this.malha(l, new THREE.ConeGeometry(0.004, 0.009, 5), P.castorNariz, 0, 0.096, 0); this.malha(l, new THREE.CylinderGeometry(0.0105, 0.0105, 0.018, 6), P.florDaMataRosa, 0, -0.082, 0);
  }
  private lenco(h: THREE.Object3D): void {
    // o lenço xadrez amarrado no alto: a faixa, o laço de duas pontas e a mecha que escapa
    const pano = toon(P.castorLencoClaro, { mapa: xadrezDoLenco(), doubleSide: true }), [cx, cy, cz] = MEDIDAS.cranio;
    const g = new THREE.SphereGeometry(1, 26, 8, 0, Math.PI * 2, 0.12, 0.98), uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.1, uv.getY(i) * 0.5);
    const f = this.malha(h, g, pano, 0, 0.004, -0.028); f.scale.set(cx * 1.05, cy * 1.07, cz * 1.05); f.rotation.x = -0.42;
    for (const s of [-1, 1]) { const o = this.malha(h, new THREE.SphereGeometry(1, 12, 8), toon(P.castorLenco), s * 0.052, 0.192, 0.052); o.scale.set(0.055, 0.032, 0.022); o.rotation.z = s * 0.5; }
    this.esfera(h, tom(P.castorLenco, 0.9), 0.021, 0.021, 0.021, 0, 0.183, 0.056, 10);
    for (const [x, a] of [[-0.018, 0.5], [0.012, -0.15], [0.035, -0.6]] as const) { const t = this.malha(h, new THREE.ConeGeometry(0.018, 0.06, 6), this.ficha.pelo, x, 0.15, 0.13); t.rotation.set(1.15, 0, a); }
  }
  /** o BARQUINHO DE PAPEL na cabeça, um tico torto, com uma folha de vela no bico */
  private barquinho(h: THREE.Object3D): void {
    const g = this.chapeu; g.name = 'barquinho'; h.add(g); this.porOChapeu(0, 0);
    this.malha(g, geoBarquinho(0.5), papelDoMapa());
    // a vela: a folha de bico, em pé num gravetinho, com a nervura
    const v = new THREE.Group(); v.name = 'folha'; v.position.set(0.004, 0.225, 0); g.add(v);
    this.tubo(v, P.gravetoMarrom, [[0, -0.03, 0], [0.004, 0.03, 0], [0, 0.075, 0]], 0.0062, 6, 5);
    const f = new THREE.Shape(); f.moveTo(0, 0.045); f.bezierCurveTo(0.085, 0.055, 0.088, 0.14, 0.018, 0.2); f.bezierCurveTo(-0.062, 0.15, -0.075, 0.07, 0, 0.045);
    const q = new THREE.ShapeGeometry(f, 9), p = q.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) - 0.045; p.setZ(i, -Math.abs(x) * 0.4 + y * y * 1.4); } q.computeVertexNormals();
    this.malha(v, q, toon(P.castorFolha, { doubleSide: true })); this.tubo(v, tom(P.castorFolha, 0.72), [[0, 0.045, 0.003], [0.004, 0.11, 0.009], [0.014, 0.185, 0.03]], 0.0045, 8, 5);
  }
  /** o SENHOR GRAVETO: o risco do cabelo, os óculos redondos, o barquinho de papel que virou gravata, a pasta e a lista */
  readonly pasta = new THREE.Group(); readonly lista = new THREE.Group();
  private escritorio(h: THREE.Object3D): void {
    // o pelo penteado de lado, para tapar o que falta
    for (let i = 0; i < 6; i++) { const t = (i - 2.5) * 0.034; this.tubo(h, i % 2 ? this.ficha.pelo : P.castorPeloEscuro, [[-0.12, 0.118, 0.06 + t], [-0.05, 0.185, 0.045 + t], [0.05, 0.19, 0.03 + t], [0.135, 0.125, 0.012 + t]], 0.0125, 12, 6); }
    // os óculos, na ponta do focinho de quem lê contrato
    for (const s of [-1, 1]) { const a = new THREE.Group(); this.pousar(a, s * 0.43, 0.13, 0.016); h.add(a); this.malha(a, new THREE.TorusGeometry(0.052, 0.0065, 7, 26), P.castorNariz); this.tubo(h, P.castorNariz, [[s * 0.125, 0.03, 0.148], [s * 0.19, 0.045, 0.06], [s * 0.2, 0.05, -0.03]], 0.005, 8, 5); } this.tubo(h, P.castorNariz, [[-0.035, 0.026, 0.198], [0, 0.036, 0.204], [0.035, 0.026, 0.198]], 0.0058, 8, 5);
    // a gravata: o nó e o mesmo barquinho, dobrado comprido, de ponta para baixo
    const c = this.corpo, g = new THREE.Group(); g.position.set(0, 0.64, 0.226); g.rotation.x = -0.08; c.add(g); for (const s of [-1, 1]) this.malha(c, new THREE.ConeGeometry(0.05, 0.1, 3).rotateZ(s * 1.9).scale(1, 1, 0.3), P.castorDente, s * 0.055, 0.69, 0.19); this.esfera(g, P.papelDoMapa, 0.03, 0.026, 0.02, 0, 0.012, 0.012, 10);
    const f = new THREE.Shape([[-0.018, 0], [0.018, 0], [0.05, -0.19], [0, -0.27], [-0.05, -0.19]].map(([x, y]) => new THREE.Vector2(x, y))), geo = new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: false }), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = -p.getY(i); p.setZ(i, p.getZ(i) + Math.sin(Math.min(1, y / 0.27) * 2.4) * 0.05 - Math.abs(p.getX(i)) * 0.35); } geo.computeVertexNormals(); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 1.6 + 0.3, p.getY(i) * 1.6 + 0.35); this.malha(g, geo, papelDoMapa(), 0, 0, 0.004);
    for (const s of [-1, 1]) this.tubo(g, P.mapaTrilha, [[s * 0.03, -0.1, 0.05], [0, -0.14, 0.058], [s * -0.03, -0.1, 0.05]], 0.0028, 6, 4);
    // a pasta (na mão esquerda dele) e a lista (na direita)
    const k = this.pasta; k.name = 'pasta'; k.position.set(0, -0.045, 0.02); this.maos[1].add(k); const corpo = new THREE.Group(); k.add(corpo); this.malha(corpo, new THREE.BoxGeometry(0.3, 0.2, 0.075, 1, 1, 1), P.avessoPasta, 0, -0.145, 0); this.malha(corpo, new THREE.BoxGeometry(0.312, 0.07, 0.085), tom(P.avessoPasta, 1.18), 0, -0.078, 0); for (const s of [-1, 1]) { this.malha(corpo, new THREE.BoxGeometry(0.03, 0.045, 0.01), P.avessoCoroa, s * 0.085, -0.118, 0.045); for (const y of [-0.05, -0.236]) this.esfera(corpo, P.avessoCoroa, 0.014, 0.014, 0.014, s * 0.145, y, 0.038, 7); }
    this.malha(corpo, new THREE.TorusGeometry(0.042, 0.011, 6, 14, Math.PI), P.castorNariz, 0, -0.045, 0); this.aprumar(k, 1);
    const l = this.lista; l.name = 'lista'; l.visible = false; l.position.set(0, -0.02, 0.05); this.maos[0].add(l); this.malha(l, new THREE.BoxGeometry(0.17, 0.235, 0.012), P.avessoPasta, 0, 0.06, 0); this.malha(l, new THREE.BoxGeometry(0.148, 0.2, 0.006), P.avessoPapel, 0, 0.052, 0.009); this.malha(l, new THREE.BoxGeometry(0.06, 0.022, 0.016), P.avessoCoroa, 0, 0.166, 0.012); for (let i = 0; i < 7; i++) this.malha(l, new THREE.BoxGeometry(0.1 - (i % 3) * 0.018, 0.005, 0.002), P.avessoTinta, -0.008, 0.13 - i * 0.025, 0.0135); this.aprumar(l, 0, new THREE.Euler(-0.95, 0.15, 0));
  }
  /** o Senhor Graveto com o barquinho de papel NA CABEÇA (a lua cheia): `alto` é quanto ele ainda está acima dela */
  vestirOBarquinho(alto = 0): void { if (!this.chapeu.parent) this.barquinho(this.cabeca); this.porOChapeu(alto, 0.04); }
  private porOChapeu(alto: number, torto: number): void { this.chapeu.position.set(0.004, 0.118 + alto, -0.012); this.chapeu.rotation.set(-0.12, 0.1, -0.1 + torto); }
  /** o chapéu salta da cabeça e volta (o susto, a surpresa) */
  pularOChapeu(): void { this.pulo = 0; }

  /** a BOINHA DE BRAÇO: dois gomos gordos com a faixa branca no meio, as bolinhas e o pino de encher */
  private boinha(b: THREE.Object3D, lado: -1 | 1): void {
    const g = new THREE.Group(); g.position.set(0, -0.082, 0); b.add(g);
    const gomo = (cor: number, y: number, r: number, t: number, alto: number): void => { const m = this.malha(g, new THREE.TorusGeometry(r, t, 9, 22).rotateX(Math.PI / 2), cor, 0, y, 0); m.scale.y = alto / t; };
    gomo(P.boinhaCoral, 0.036, 0.071, 0.034, 0.032); gomo(P.boinhaCoral, -0.036, 0.069, 0.034, 0.032); gomo(P.boinhaBranca, 0, 0.076, 0.031, 0.022);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3; for (const y of [0.04, -0.04]) this.esfera(g, P.boinhaBranca, 0.011, 0.011, 0.011, Math.sin(a + (y > 0 ? 0 : 0.45)) * 0.102, y, Math.cos(a + (y > 0 ? 0 : 0.45)) * 0.102, 6); }
    this.malha(g, new THREE.CylinderGeometry(0.0085, 0.011, 0.026, 7).rotateZ(-lado * Math.PI / 2), P.boinhaBico, lado * 0.112, 0.004, 0.03);
  }

  /** o rabo dá uma pancada no chão */
  bater(): void { this.batida = 1; }

  protected trabalhar(_dt: number, t: number, { andando, carinho }: PoseDoBicho): void {
    this.soltarAsMaos();
    this.galhoNosBracos.visible = this.tarefa === 'carregar'; this.lista.visible = this.tarefa === 'lista'; this.ergue = 0;
    if (this.ficha.filhote) { this.solto[0].z = -0.56; this.solto[1].z = 0.56; } // (a boinha não deixa o braço encostar)
    this.orelhas.forEach((o, i) => { const s = i ? 1 : -1, tique = Math.max(0, Math.sin(t * 0.9 + i * 2.1) - 0.93) * 9; o.rotation.z = -s * 0.5 + Math.sin(t * 22) * 0.16 * tique; });
    if (this.conversando && this.tarefa !== 'feliz' && this.tarefa !== 'acenar') { const g = Math.sin(t * 2.4); this.levarMao(0, [-0.26, 0.5 + g * 0.05, 0.24]); this.olhar.x = -0.12 + (this.falando ? Math.sin(t * 15) * 0.06 : 0); this.olhar.y = 0; return; }
    if (this.tarefa === 'carregar') { this.levarMao(0, [-0.15, 0.47, 0.31]); this.levarMao(1, [0.15, 0.47, 0.31]); this.dobra = -0.06; this.olhar.x = -0.04; return; }
    if (andando) return;
    switch (this.tarefa) {
      case 'roer': { // as duas patas no tronco, a cabeça mordendo depressa, em rajadas
        const c = t % 5.2, rajada = c < 3.9, m = rajada ? Math.sin(t * 17) : 0;
        this.levarMao(0, [-0.13, 0.62, 0.37]); this.levarMao(1, [0.13, 0.66, 0.37]); this.dobra = rajada ? 0.13 : 0.02; this.pressaDoOlhar = 22; this.olhar.x = rajada ? 0.12 + m * 0.09 : -0.12; this.olhar.y = rajada ? Math.sin(t * 1.3) * 0.16 : 0.5 * Math.sin((c - 3.9) * 2.4); this.olhar.z = rajada ? Math.sin(t * 2.1) * 0.12 : 0;
        const antes = this.mordida; this.mordida = m; if (rajada && antes < 0.9 && m >= 0.9) this.aoRoer?.();
        break;
      }
      case 'barro': { // dá três pancadas de rabo no barro e olha para trás, conferindo
        const c = t % 6.5, n = Math.floor(c / 0.62); this.levarMao(0, [-0.2, 0.36, 0.2]); this.levarMao(1, [0.2, 0.36, 0.2]);
        if (c < 1.86) { if (n !== this.cicloDoRabo) { this.cicloDoRabo = n; this.bater(); } this.dobra = 0.12; } else { this.cicloDoRabo = -1; this.olhar.y = c < 3.6 ? 1.0 : 0; this.olhar.x = c < 3.6 ? 0.18 : -0.05; if (c > 4.2 && c < 5.8) { this.levarMao(0, [-0.12, 0.3, 0.32]); this.levarMao(1, [0.12, 0.3, 0.32]); this.dobra = 0.42; } }
        break;
      }
      case 'acenar': this.levarMao(0, [-0.37 + Math.sin(t * 9) * 0.07, 0.86, 0.14]); this.olhar.z = 0.1; break;
      case 'feliz': { const b = Math.sin(t * 11); this.levarMao(0, [-0.06 - Math.max(0, b) * 0.1, 0.66, 0.3]); this.levarMao(1, [0.06 + Math.max(0, b) * 0.1, 0.66, 0.3]); this.olhar.x = -0.12; this.olhar.z = Math.sin(t * 5.5) * 0.14; break; }
      case 'empurrar': this.levarMao(0, [-0.14, 0.6, 0.36]); this.levarMao(1, [0.14, 0.6, 0.36]); break;
      case 'pensar': this.levarMao(0, [-0.03, 0.66, 0.27]); this.levarMao(1, [0.13, 0.48, 0.22]); this.olhar.x = 0.08; this.olhar.z = 0.14; break;
      case 'nadar': break;
      // ---- o recepcionista
      case 'discursar': { const g = Math.sin(t * 7.2), q = Math.sin(t * 4.1); this.levarMao(0, [-0.36 - g * 0.03, 0.62 + g * 0.13, 0.2 + q * 0.06]); this.levarMao(1, [0.36 - g * 0.03, 0.62 - g * 0.13, 0.2 - q * 0.06]); this.olhar.y = q * 0.18; this.olhar.x = -0.1; this.olhar.z = g * 0.05; this.ergue = Math.abs(Math.sin(t * 7.2)) * 0.035; break; }
      case 'apontar': this.levarMao(1, [0.48, 0.74, 0.2]); this.levarMao(0, [-0.27, 0.45, 0.1]); this.olhar.y = 0.5 + Math.sin(t * 5) * 0.1; this.olhar.x = -0.08; this.ergue = Math.abs(Math.sin(t * 6)) * 0.03; break;
      case 'grande': this.pressaDoCorpo = 11; this.levarMao(0, [-0.42, 0.88, 0.08]); this.levarMao(1, [0.42, 0.88, 0.08]); this.dobra = -0.05; this.olhar.x = -0.32; this.ergue = 0.06 + Math.sin(t * 9) * 0.012; break;
      case 'puxar-ar': this.pressaDoCorpo = 4; this.levarMao(0, [-0.42, 0.55, -0.02]); this.levarMao(1, [0.42, 0.55, -0.02]); this.dobra = -0.16; this.olhar.x = -0.3; this.ergue = 0.03; break;
      case 'folego': { const f = Math.sin(t * 8.5); this.dobra = 0.4 + f * 0.05; this.levarMao(0, [-0.15, 0.24, 0.34]); this.levarMao(1, [0.15, 0.24, 0.34]); this.olhar.x = -0.2 + f * 0.05; break; }
      case 'emburrado': this.levarMao(0, [-0.38, 0.46, 0.12]); this.levarMao(1, [0.38, 0.46, 0.12]); this.olhar.x = 0.3; this.olhar.y = Math.sin(t * 1.6) * 0.42; this.olhar.z = -0.1; break;
      // o esconde-esconde: as mãos nos olhos ("se eu não vejo, ninguém me vê"), e uma espiadinha de vez em quando
      case 'escondido': { const c = t % 6, espia = c > 4.4 && c < 5.3 ? 1 : 0; this.pressaDoCorpo = 9; this.levarMao(0, [-0.085, 0.87 - espia * 0.12, 0.27]); this.levarMao(1, [0.085, 0.87, 0.27]); this.olhar.x = 0.1; this.olhar.y = espia * 0.25; this.dobra = 0.05; break; }
      case 'catar': { const q = Math.sin(t * 2.6); this.dobra = 0.5 + q * 0.07; this.levarMao(0, [-0.13, 0.2 + q * 0.03, 0.36]); this.levarMao(1, [0.13, 0.2 + q * 0.03, 0.36]); this.olhar.x = 0.1; break; }
      case 'pasta': this.levarMao(1, [0.07, 0.43, 0.27]); this.levarMao(0, [-0.05, 0.43, 0.29]); this.olhar.y = Math.sin(t * 0.5) * 0.22; break;
      case 'lista': this.levarMao(0, [-0.06, 0.55, 0.31]); this.levarMao(1, [0.3, 0.42, 0.05]); this.olhar.x = 0.24 + Math.sin(t * 2.2) * 0.07; this.olhar.y = -0.12; break;
      case 'fechar': this.pressaDoCorpo = 16; this.levarMao(1, [0.05, 0.5, 0.29]); this.levarMao(0, [-0.03, 0.5, 0.33]); this.dobra = 0.16; this.olhar.x = -0.12; break;
      case 'continencia': this.pressaDoCorpo = 12; this.levarMao(0, [-0.24, 0.93, 0.2]); this.levarMao(1, [0.27, 0.36, 0.02]); this.olhar.x = -0.12; this.ergue = 0.02; break;
      default: { const c = t % 11; if (c > 7 && c < 8.8) { this.levarMao(0, [-0.13, 0.55, 0.22]); this.levarMao(1, [0.13, 0.55 + Math.sin(t * 12) * 0.03, 0.22]); this.olhar.x = 0.2; } else if (c > 3 && c < 4.6) this.olhar.y = 0.6; }
    }
    if (this.falando) { this.olhar.x += Math.sin(t * 15) * 0.07; this.pressaDoOlhar = 14; }
    if (carinho > 0.2) { this.olhar.x = -0.18; this.olhar.z = Math.sin(t * 4) * 0.12; }
  }

  protected override animar(dt: number, pose: PoseDoBicho): void {
    super.animar(dt, pose);
    const t = this.relogio, noBarro = this.tarefa === 'barro' ? 0.34 : this.tarefa === 'feliz' ? 0.2 + Math.sin(t * 11) * 0.2 : 0;
    // o rabo: deitado no chão, arrastando de lado quando anda; a pancada sobe e desce depressa
    if (this.batida > 0) { const antes = this.batida; this.batida = Math.max(0, this.batida - dt * 2.6); if (antes > 0.42 && this.batida <= 0.42) this.aoBater?.(); }
    const b = this.batida, sobe = b > 0.42 ? Math.sin((1 - b) / 0.58 * Math.PI) * 0.95 : 0, desce = this.corpo.rotation.x;
    this.rabo.rotation.x = -desce + (b > 0 ? sobe : noBarro * 0) + (this.tarefa === 'feliz' ? noBarro : 0); this.rabo.rotation.y = pose.andando ? Math.sin(pose.fase * 9) * 0.22 : Math.sin(t * 1.1) * 0.07;
    // nadando: o corpo deita de barriga, só a cabeça, as costas e o rabo por cima d'água
    this.nado += ((this.tarefa === 'nadar' || this.tarefa === 'empurrar' ? 1 : 0) - this.nado) * (1 - Math.exp(-dt * 5));
    if (this.nado > 0.01) {
      const k = this.nado, chute = Math.sin(t * 7), q = this.corpo;
      q.rotation.x = q.rotation.x * (1 - k) + 1.18 * k; q.position.set(0, q.position.y * (1 - k) + (-0.24 + Math.sin(t * 1.9) * 0.018) * k, -0.42 * k); q.rotation.z = Math.sin(t * 1.9 + 0.8) * 0.04 * k;
      this.cabeca.rotation.x = this.cabeca.rotation.x * (1 - k) + (-1.02 + this.olhar.x) * k; this.pernas.forEach((p, i) => { p.rotation.x = p.rotation.x * (1 - k) + (0.5 + (i ? -1 : 1) * chute * 0.45) * k; });
      this.rabo.rotation.x = (1 - k) * this.rabo.rotation.x + k * (-0.3 + Math.sin(t * 5.2) * 0.2);
      if (this.tarefa === 'nadar') this.bracos.forEach((a, i) => { a.rotation.x += ((-0.5 + (i ? -1 : 1) * chute * 0.4) - a.rotation.x) * Math.min(1, dt * 8); });
    }
    if (this.ergue > 0) this.corpo.position.y += this.ergue;
    if (this.ficha.filhote) { const quer = this.falando ? 0.75 + Math.sin(t * 19) * 0.45 : this.tarefa === 'grande' ? 1.25 : this.tarefa === 'folego' ? 0.95 : 0.4; this.boca.scale.y += (quer - this.boca.scale.y) * Math.min(1, dt * 20); }
    if (this.ficha.adereco === 'barquinho') {
      // a vela balança; o barquinho sacode um tico atrás da cabeça, e no susto salta e volta
      if (!this.vela) this.vela = this.chapeu.getObjectByName('folha') ?? null; const passo = pose.andando ? Math.sin(pose.fase * 9 - 0.8) : 0;
      if (this.vela) this.vela.rotation.z = Math.sin(t * 2.3) * 0.09 + passo * 0.16;
      this.pulo = Math.min(1, this.pulo + dt / 0.62); const k = this.pulo; this.porOChapeu(Math.sin(k * Math.PI) * 0.2 + (this.falando ? Math.abs(Math.sin(t * 15 - 0.9)) * 0.008 : 0), passo * 0.07 + Math.sin(k * Math.PI * 2) * 0.3);
    }
  }
}

export const FICHA_DO_TOCO: FichaDeCastor = { nome: 'Seu Toco', etiqueta: 'castor-toco', voz: { nome: 'Seu Toco', cor: P.falaToco }, escala: 1.12, adereco: 'capacete', pelo: P.castorPelo, semente: 411 };
export const FICHA_DA_TORA: FichaDeCastor = { nome: 'Dona Tora', etiqueta: 'castor-tora', voz: { nome: 'Dona Tora', cor: P.falaTora }, escala: 1.04, adereco: 'lenco', pelo: 0xa86c40, semente: 822, cilios: 2 };
export const FICHA_DO_GRAVETINHO: FichaDeCastor = { nome: 'Gravetinho', etiqueta: 'castor-gravetinho', voz: { nome: 'Gravetinho', cor: P.falaGravetinho }, escala: 0.72, adereco: 'barquinho', pelo: 0xb27a4c, semente: 133, filhote: true };
/** o Gravetinho do lado de lá (`docs/O-AVESSO.md`, §7): adulto, do mesmo tamanho, e fala com ponto final */
export const FICHA_DO_SENHOR_GRAVETO: FichaDeCastor = { nome: 'Senhor Graveto', etiqueta: 'senhor-graveto', voz: { nome: 'Senhor Graveto', cor: P.falaSenhorGraveto }, escala: 0.74, adereco: 'gravata', pelo: 0xb27a4c, semente: 331 };
