import * as THREE from 'three';
import type { ItemDef } from '../../core/types';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir, juntarCores } from '../fundir';
import { haloDeLampada, pocaDeLuz } from '../furniture';
import { quina } from '../lojaDeRoupas';
import { por, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { CALCADOS, PENDURA, Vitrine, pendurar, roupaSolta, sentar, tipoNaArara, type TipoNaArara } from '../roupasNaArara';
import { novaTextura } from '../texturasDeChao';
import { coracao, parede } from './construcao';
import { madeira, tabua, tora, v3 } from './kit';

/**
 * ================================================== OS GUARDA-ROUPAS DOS CHALÉS
 *
 * "na villa koi, possui algum lugar com guarda roupa? se não seria legal um lugar dentro dos chales!" (pedido do Renan,
 * 2026-12-28). Um em cada chalé em que se entra: o do CORAÇÃO é um armário azul de coraçãozinho furado, que acompanha a
 * inclinação do telhado e abre a porta sozinho para quem chega; o do VIP é um closet aberto de cedro e aço, com espelho de
 * corpo inteiro e a luz que acende sozinha. O que pendura neles é a roupa DE VERDADE da dupla (`RoupasNoArmario`).
 *
 * As peças têm a base em `y = 0` e olham para `+Z`; as medidas que as cenas usam moram em `ARMARIO` e `CLOSET`.
 */
export const ARMARIO = { meia: 0.67, fundo: 0.56, alto: 2.2 } as const;
export const CLOSET = { meia: 0.8, fundo: 0.6, alto: 2.56 } as const;

type Ponto = readonly [number, number];
const curva = (de: Ponto, r: number, n = 14): Ponto[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [de[0] + (Math.sin(t) ** 3) * r, de[1] + ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16) * r] as const; });
const caixa = (x0: number, y0: number, x1: number, y1: number): Ponto[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** o ESPELHO pintado: o céu clarinho e os dois riscos de brilho (nada reflete de verdade: é a cara do jogo) */
function vidroDeEspelho(): THREE.MeshToonMaterial {
  return toon(0xffffff, { mapa: texturaDePlaca('espelho-dos-chales', 128, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f1fafb'); g.addColorStop(0.5, '#cfe6ea'); g.addColorStop(1, '#b3d3db'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.6)'; for (const [y, a] of [[0.34, 0.1], [0.5, 0.035]] as const) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * (y - 0.26)); c.lineTo(w, h * (y - 0.26 + a)); c.lineTo(0, h * (y + a)); c.fill(); }
  }) });
}
/** o papel de forro do armário: listrinha com um coração em cada duas */
function papelDeForro(): THREE.MeshToonMaterial {
  return toon(0xffffff, { mapa: novaTextura('papel-do-armario', 0.3, (c, s) => {
    c.fillStyle = '#fbf1e2'; c.fillRect(0, 0, s, s); c.fillStyle = '#f3dfc8'; for (let i = 0; i < 4; i++) c.fillRect(s * (i / 4 + 0.07), 0, s * 0.11, s);
    c.fillStyle = '#d98a7c'; for (const [x, y] of [[0.25, 0.25], [0.75, 0.75]] as const) { const r = s * 0.075, X = s * x, Y = s * y; c.beginPath(); c.moveTo(X, Y + r); c.bezierCurveTo(X - r * 1.6, Y - r * 0.1, X - r * 0.95, Y - r * 1.25, X, Y - r * 0.45); c.bezierCurveTo(X + r * 0.95, Y - r * 1.25, X + r * 1.6, Y - r * 0.1, X, Y + r); c.fill(); }
  }) });
}
/** as plaquinhas de esmalte das três gavetas, numa tira só */
function plaquinhas(): THREE.MeshToonMaterial {
  return toon(0xffffff, { mapa: texturaDePlaca('gavetas-do-rancho', 512, 256 * 1.5, (c, w, h) => {
    ['ARI', 'RENAN', 'MEIAS SEM PAR'].forEach((t, i) => {
      const y = (h / 3) * i, a = h / 3; c.fillStyle = '#fffaf0'; c.fillRect(0, y, w, a); c.strokeStyle = '#4f86a8'; c.lineWidth = 9; c.strokeRect(12, y + 12, w - 24, a - 24);
      c.fillStyle = '#2f5a78'; c.font = `900 ${i === 2 ? 56 : 84}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, y + a / 2 + 4);
    });
  }) });
}
/** um plano que mostra só a fatia `i` de `n` (de cima para baixo) da textura */
function fatia(l: number, a: number, i: number, n: number): THREE.PlaneGeometry { const g = new THREE.PlaneGeometry(l, a), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / n); return g; }

/** o ROUPÃO de peixinho bordado, no cabide (a origem é o gancho; de frente para `+Z`) */
function roupao(vivo: number): THREE.Group {
  const g = roupaSolta('casaco', P.vipLinho, vivo), f = new THREE.Shape(); f.moveTo(-0.05, 0); f.quadraticCurveTo(-0.012, 0.034, 0.03, 0.004); f.lineTo(0.058, 0.026); f.lineTo(0.05, 0); f.lineTo(0.058, -0.026); f.lineTo(0.03, -0.004); f.quadraticCurveTo(-0.012, -0.034, -0.05, 0);
  por(g, new THREE.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: false, curveSegments: 6 }), P.koiLaranja, 0.105, -0.27, 0.036); return g;
}

// ================================================================== o armário do chalé do coração

/** o ARMÁRIO AZUL: a carcaça oca que segue o telhado, a porta com o coração furado e o espelho por dentro, e a torre das gavetas */
export class ArmarioDoRancho {
  readonly group = new THREE.Group(); private readonly folha = new THREE.Group(); private aberta = 0;
  /** onde a roupa da dupla entra */
  readonly dentro = new THREE.Group();
  constructor() {
    const g = this.group, M = ARMARIO.meia, F = ARMARIO.fundo, A = ARMARIO.alto, azul = madeira(P.chalePortaAzul), c = new THREE.Group(); g.userData.peca = 'armario-do-rancho'; g.add(c);
    // ---- a carcaça é UMA forma: o contorno que sobe com o telhado, com os três vãos (o do varão e os dois nichos) furados
    const vao: Ponto[] = [[-M + 0.05, 0.16], [0, 0.16], [0, A - 0.05], [-0.2, A - 0.05], [-M + 0.05, 1.6]];
    parede(c, [[-M, 0.1], [M, 0.1], [M, A], [-0.222, A], [-M, 1.62]], azul, [vao, caixa(0.055, 1.09, M - 0.05, 1.6), caixa(0.055, 1.65, M - 0.05, A - 0.05)], F).position.z = F / 2;
    const forro = por(c, new THREE.ShapeGeometry(new THREE.Shape([[-M + 0.02, 0.12], [M - 0.02, 0.12], [M - 0.02, A - 0.02], [-0.21, A - 0.02], [-M + 0.02, 1.6]].map(([x, y]) => new THREE.Vector2(x, y)))), papelDeForro(), 0, 0, -F / 2 + 0.012); forro.receiveShadow = true;
    // a cornija de madeira clara, que dobra com o telhado, o rodapé e os quatro pezinhos de bola
    const sobe = Math.atan2(A - 1.62, M - 0.222), l = Math.hypot(A - 1.62, M - 0.222); tabua(c, l + 0.1, 0.055, F + 0.075, P.chaleTabuaClara, -(M + 0.222) / 2 - 0.02, (1.62 + A) / 2 + 0.012, 0.012, [0, 0, sobe]); tabua(c, M + 0.222 + 0.06, 0.055, F + 0.09, P.chaleTabuaClara, (M - 0.222) / 2 + 0.024, A + 0.026, 0.012);
    tabua(c, M * 2 + 0.05, 0.07, F + 0.05, P.chaleTabuaClara, 0, 0.11, 0.006); for (const x of [-1, 1]) for (const z of [-1, 1]) por(c, new THREE.SphereGeometry(0.06, 12, 9), P.chaleTora, x * (M - 0.09), 0.05, z * (F / 2 - 0.09));
    // ---- o vão: o varão de latão, o fio de luz morna no alto e a cestinha no chão
    tora(c, v3(-M + 0.04, 1.45, 0), v3(0.01, 1.45, 0), 0.014, P.chaleLatao, { gomos: 10, semPontas: true }); por(c, new THREE.BoxGeometry(0.17, 0.02, 0.03), toon(P.chaleVidroAceso, { glow: 0.95 }), -0.1, A - 0.06, 0.2);
    // ---- a torre: a colcha dobrada e as toalhas no nicho do meio; embaixo, as três gavetas com plaquinha e puxador de coração
    const nx = (0.055 + M - 0.05) / 2; [P.chalePortaVermelha, P.vipLinho, P.chalePortaAmarela, P.florDaMataRosa].forEach((cor, i) => { por(c, quina(0.44 - i * 0.012, 0.085, 0.36, 0.036), cor, nx - 0.02 + (i % 2) * 0.014, 1.09 + 0.045 + i * 0.083, 0.03); });
    const placa = plaquinhas(); for (let i = 0; i < 3; i++) {
      const y = 0.93 - i * 0.295; por(c, quina(0.55, 0.265, 0.035, 0.012), madeira(P.chaleTabuaClara), nx, y, F / 2 + 0.013); por(c, fatia(i === 2 ? 0.27 : 0.19, i === 2 ? 0.072 : 0.07, i, 3), placa, nx, y + 0.068, F / 2 + 0.034);
      por(c, coracao(0.036, 0.022), P.chalePortaVermelha, nx, y - 0.045, F / 2 + 0.03);
    }
    // ---- em cima: a caixa de chapéu com o laço e a cestinha de vime
    por(c, new THREE.CylinderGeometry(0.19, 0.19, 0.2, 24), P.florDaMataRosa, 0.42, A + 0.154, -0.02); por(c, new THREE.CylinderGeometry(0.202, 0.202, 0.055, 24), P.vipLinho, 0.42, A + 0.262, -0.02); por(c, new THREE.CylinderGeometry(0.1935, 0.1935, 0.03, 24), P.chalePortaVermelha, 0.42, A + 0.15, -0.02);
    for (const s of [-1, 1]) por(c, new THREE.SphereGeometry(1, 10, 8).scale(0.055, 0.022, 0.035), P.chalePortaVermelha, 0.42 + s * 0.05, A + 0.306, -0.02).rotation.z = s * 0.35; por(c, new THREE.SphereGeometry(0.02, 8, 6), P.chalePortaVermelha, 0.42, A + 0.304, -0.02);
    por(c, torneado([[0.0001, 0], [0.12, 0], [0.155, 0.13], [0.168, 0.13], [0.168, 0.15], [0.14, 0.15], [0.11, 0.03], [0.0001, 0.02]], 18), P.vimeClaro, 0.0, A + 0.054, -0.02); por(c, quina(0.2, 0.09, 0.2, 0.04), P.chalePortaAmarela, 0.0, A + 0.165, -0.02);
    // ---- de lado, para quem vem do fogareiro: os dois roupões no cabideiro
    tabua(c, 0.035, 0.09, F - 0.1, P.chaleTabuaClara, M + 0.014, 1.86, 0); for (const [z, vivo, d] of [[-0.09, P.chalePortaAzul, 0.055], [0.1, P.chalePortaVermelha, 0.115]] as const) { tora(c, v3(M + 0.03, 1.86, z), v3(M + d + 0.03, 1.88, z), 0.012, P.chaleLatao, { gomos: 8 }); const r = roupao(vivo); r.scale.setScalar(0.82); r.rotation.y = Math.PI / 2; r.position.set(M + d, 1.865, z); r.name = `peixinho-${vivo === P.chalePortaAzul ? 'azul' : 'vermelho'}`; c.add(r); }
    fundir(juntarCores(c));

    // ---- a PORTA: a dobradiça na beira baixa, o coração furado e o espelho do lado de dentro
    const q = this.folha; q.name = 'porta-do-armario'; q.position.set(-M + 0.012, 0, F / 2 + 0.004); g.add(q); const L = 0.7, T = 1.565, H: Ponto = [0.35, 1.37]; // (reta em cima: aberta, a ponta passa por baixo do telhado; o triângulo do alto fica à vista)
    const contorno = (r: number): Ponto[] => caixa(r, 0.165 + r, L - r, T - r);
    parede(q, contorno(0), azul, [curva(H, 0.105)], 0.032).position.z = 0.032; parede(q, contorno(0), azul, [contorno(0.07)], 0.014).position.z = 0.046;
    por(q, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva(H, 0.11, 30).map(([x, y]) => v3(x, y, 0.032)), true), 44, 0.012, 6, true), P.chalePortaVermelha); por(q, coracao(0.045, 0.03), P.chaleLatao, L - 0.036, 1.02, 0.046);
    for (const y of [0.42, 1.36]) por(q, new THREE.CylinderGeometry(0.014, 0.014, 0.1, 10), P.chaleLatao, -0.004, y, 0.02);
    const costas = new THREE.Group(); costas.rotation.y = Math.PI; costas.position.set(L / 2, 0, 0); q.add(costas); parede(costas, caixa(-0.25, 0.26, 0.25, 1.19), madeira(P.chaleTabuaClara), [caixa(-0.205, 0.305, 0.205, 1.145)], 0.024).position.z = 0.024; por(costas, new THREE.PlaneGeometry(0.42, 0.85), vidroDeEspelho(), 0, 0.725, 0.008);
    const lenco = por(costas, quina(0.1, 0.3, 0.018, 0.008), P.chalePortaAmarela, 0.185, 1.07, 0.034); lenco.rotation.z = 0.04; fundir(juntarCores(q)); g.add(this.dentro); this.girar();
  }
  private girar(): void { this.folha.rotation.y = -(0.95 + this.aberta * 0.85); }
  /** entreaberta de longe; quem chega perto a encontra aberta */
  update(dt: number, perto: boolean): void { const alvo = perto ? 1 : 0; if (Math.abs(alvo - this.aberta) < 0.002) return; this.aberta += (alvo - this.aberta) * (1 - Math.exp(-dt * 4.5)); this.girar(); }
}

// ================================================================== o closet do Chalé VIP

/** o CLOSET do VIP: cedro, aço escuro, o espelho de corpo inteiro e a luz em fio que acende para quem chega */
export class ClosetDoVip {
  readonly group = new THREE.Group(); readonly dentro = new THREE.Group(); private readonly fios = new THREE.Group(); private readonly halo: THREE.Object3D; private luz = 0;
  constructor() {
    const g = this.group, M = CLOSET.meia, F = CLOSET.fundo, A = CLOSET.alto, c = new THREE.Group(), aco = P.vipAco, claro = P.vipCedroClaro; g.userData.peca = 'closet-do-vip'; g.add(c); const D = -0.27; // (D: o montante entre o espelho e o vão)
    // ---- a caixa de cedro, o fundo de ripas e o esqueleto de aço por fora
    por(c, new THREE.BoxGeometry(M * 2 - 0.05, A - 0.12, 0.03), madeira(P.vipManta), 0, A / 2 + 0.02, -F / 2 + 0.02); for (let i = 0; i < 17; i++) tabua(c, 0.045, A - 0.13, 0.025, claro, D + 0.05 + i * 0.0625, A / 2 + 0.02, -F / 2 + 0.045);
    for (const x of [-M + 0.02, M - 0.02]) tabua(c, 0.04, A - 0.06, F - 0.03, claro, x, A / 2, -0.004); tabua(c, 0.04, A - 0.16, F - 0.05, claro, D, A / 2, -0.006); tabua(c, M * 2 + 0.03, 0.06, F + 0.03, claro, 0, A - 0.01, 0); tabua(c, M * 2 - 0.02, 0.09, F - 0.06, aco, 0, 0.045, -0.01); tabua(c, M * 2 - 0.05, 0.035, F - 0.03, claro, 0, 0.106, 0);
    for (const x of [-M + 0.012, D, M - 0.012]) tabua(c, 0.034, A - 0.08, 0.034, aco, x, A / 2 - 0.005, F / 2 - 0.004); tabua(c, M * 2 + 0.05, 0.036, 0.05, aco, 0, A - 0.06, F / 2 + 0.004);
    // ---- o ESPELHO de corpo inteiro, com a moldura de aço e um fio de latão
    const ex = (-M + D) / 2, el = D + M - 0.08; por(c, new THREE.BoxGeometry(el, A - 0.32, 0.03), aco, ex, A / 2, F / 2 - 0.05); por(c, new THREE.PlaneGeometry(el - 0.07, A - 0.39), vidroDeEspelho(), ex, A / 2, F / 2 - 0.032); parede(c, caixa(ex - el / 2 + 0.022, 0.183, ex + el / 2 - 0.022, A - 0.183), toon(P.chaleLatao), [caixa(ex - el / 2 + 0.034, 0.195, ex + el / 2 - 0.034, A - 0.195)], 0.012).position.z = F / 2 - 0.022;
    // ---- o vão: a prateleira dos chapéus, o varão, a cômoda das gavetas com o tampo de couro e a prateleira dos sapatos
    const vx = (D + M) / 2 - 0.002, vl = M - D - 0.062; tabua(c, vl, 0.035, F - 0.08, claro, vx, 2.06, -0.02); tora(c, v3(D, 1.95, 0), v3(M - 0.02, 1.95, 0), 0.015, P.chaleLatao, { gomos: 10, semPontas: true });
    por(c, new THREE.BoxGeometry(vl, 0.5, F - 0.09), madeira(claro), vx, 0.61, -0.02); por(c, quina(vl - 0.004, 0.035, F - 0.05, 0.012), P.vipManta, vx, 0.876, -0.006);
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const x = vx + s * vl / 4, y = 0.735 - j * 0.245; por(c, quina(vl / 2 - 0.022, 0.225, 0.03, 0.01), madeira(P.vipCedro), x, y, F / 2 - 0.053); tora(c, v3(x - 0.085, y + 0.02, F / 2 - 0.016), v3(x + 0.085, y + 0.02, F / 2 - 0.016), 0.009, P.chaleLatao, { gomos: 8 }); for (const d of [-0.07, 0.07]) tora(c, v3(x + d, y + 0.02, F / 2 - 0.045), v3(x + d, y + 0.02, F / 2 - 0.016), 0.007, P.chaleLatao, { gomos: 6, semPontas: true }); }
    // no tampo: a bandeja com o relógio e o vidrinho, e as toalhas enroladas
    por(c, torneado([[0.0001, 0], [0.13, 0], [0.145, 0.022], [0.137, 0.022], [0.125, 0.008], [0.0001, 0.008]], 26), P.chaleLatao, vx - 0.27, 0.894, 0.09); por(c, torneado([[0.0001, 0], [0.032, 0], [0.036, 0.05], [0.014, 0.068], [0.014, 0.085], [0.0001, 0.085]], 14), P.vipAguaFunda, vx - 0.31, 0.902, 0.07); por(c, new THREE.SphereGeometry(0.018, 10, 8), P.chaleLatao, vx - 0.31, 1.0, 0.07); por(c, new THREE.TorusGeometry(0.032, 0.008, 6, 18).rotateX(-1.2), P.vipManta, vx - 0.22, 0.925, 0.11);
    for (const [x, y, cor] of [[0.2, 0.935, P.vipLinho], [0.29, 0.935, P.vipManta], [0.245, 1.012, P.vipLinho]] as const) { por(c, new THREE.CylinderGeometry(0.045, 0.045, 0.24, 16).rotateX(Math.PI / 2), cor, vx + x, y, 0.06); por(c, new THREE.TorusGeometry(0.022, 0.006, 5, 14), P.chaleReboco, vx + x, y, 0.181); }
    // ---- os dois roupões de peixinho, de frente, na ponta do varão
    for (const [x, z, vivo] of [[M - 0.27, -0.07, P.chalePortaAzul], [M - 0.225, 0.06, P.chalePortaVermelha]] as const) { const r = roupao(vivo); r.scale.setScalar(0.9); r.position.set(x, 1.952, z); r.name = `peixinho-${vivo === P.chalePortaAzul ? 'azul' : 'vermelho'}`; c.add(r); }
    // as pantufas, na prateleira dos sapatos
    for (const [k, cor] of [[0, P.chalePortaAzul], [1, P.chalePortaVermelha]] as const) {
      const par = new THREE.Group(); par.name = `peixinho-${k ? 'vermelho' : 'azul'}`; c.add(par);
      for (const s of [0, 1]) { const x = M - 0.33 + k * 0.17 + s * 0.075; por(par, new THREE.SphereGeometry(1, 12, 8).scale(0.032, 0.02, 0.09), P.vipLinho, x, 0.142, 0.1); por(par, new THREE.SphereGeometry(1, 14, 10).scale(0.034, 0.034, 0.066), cor, x, 0.153, 0.133); for (const d of [-1, 1]) { por(par, new THREE.SphereGeometry(0.0115, 9, 7), 0xffffff, x + d * 0.015, 0.182, 0.163); por(par, new THREE.SphereGeometry(0.007, 7, 5), P.koiPreto, x + d * 0.015, 0.186, 0.171); } }
    }
    fundir(juntarCores(c));

    // ---- a luz: os fios (em volta do espelho, embaixo da prateleira e em cima dos sapatos), o halo e a poça no chão
    const f = this.fios, fio = toon(P.chaleVidroAceso, { glow: 0.95 }); f.name = 'luz-do-closet'; g.add(f); por(f, new THREE.BoxGeometry(vl - 0.04, 0.016, 0.022), fio, vx, 2.034, F / 2 - 0.09); por(f, new THREE.BoxGeometry(vl - 0.04, 0.014, 0.02), fio, vx, 0.352, F / 2 - 0.09); por(f, new THREE.BoxGeometry(M * 2 - 0.14, 0.018, 0.022), fio, 0, A - 0.09, F / 2 - 0.02); for (const s of [-1, 1]) por(f, new THREE.BoxGeometry(0.012, A - 0.42, 0.014), fio, ex + s * (el / 2 - 0.008), A / 2, F / 2 - 0.024);
    const chao = pocaDeLuz(1.15, P.chaleVidroAceso, 0.34); chao.position.set(0.1, 0.03, F / 2 + 0.45); f.add(chao); const costas = pocaDeLuz(0.62, P.chaleVidroAceso, 0.4, true); costas.position.set(vx, 1.75, -F / 2 + 0.07); f.add(costas); fundir(f);
    const h = this.halo = haloDeLampada(1, P.chaleVidroAceso, 0.32); h.position.set(vx, 2.02, F / 2 - 0.02); g.add(h);
    g.add(this.dentro); this.acender(0);
  }
  private acender(k: number): void { this.fios.visible = k > 0.04; this.halo.visible = k > 0.02; this.halo.scale.setScalar(0.35 + 0.6 * k); }
  /** apagado de longe (só um brilhinho): acende quando a dupla chega */
  update(dt: number, perto: boolean): void { const alvo = perto ? 1 : 0; if (Math.abs(alvo - this.luz) < 0.002) return; this.luz += (alvo - this.luz) * (1 - Math.exp(-dt * 5)); this.acender(this.luz); }
}

// ================================================================== a roupa de verdade da dupla

/** onde cabe a roupa: o trecho do varão, a prateleira dos chapéus e a dos sapatos */
export interface VaoDeRoupa { varao: { x0: number; x1: number; y: number }; passo: number; escala: number; chapeus: { x: ReadonlyArray<number>; y: number; z: number }; sapatos: { x: ReadonlyArray<number>; y: number; z: number } }
export const VAO_DO_RANCHO: VaoDeRoupa = { varao: { x0: -0.55, x1: -0.06, y: 1.45 }, passo: 0.07, escala: 0.8, chapeus: { x: [0.21, 0.47], y: 1.652, z: 0.05 }, sapatos: { x: [-0.47, -0.2], y: 0.163, z: 0.08 } };
export const VAO_DO_VIP: VaoDeRoupa = { varao: { x0: -0.17, x1: 0.31, y: 1.95 }, passo: 0.066, escala: 0.86, chapeus: { x: [-0.1, 0.16, 0.42, 0.65], y: 2.079, z: 0.02 }, sapatos: { x: [-0.12, 0.08, 0.28], y: 0.125, z: 0.06 } };

const COMPRIDA: Partial<Record<TipoNaArara, number>> = { vestidoLongo: 5, casaco: 4, jardineira: 4, calca: 4, vestido: 3, saia: 2 };
const pinta = (i: ItemDef): ItemDef => ({ ...i, cor: i.cor ?? i.corBanho ?? i.amostra ?? P.vipLinho });
const matiz = (i: ItemDef): number => { const h = { h: 0, s: 0, l: 0 }; new THREE.Color(i.cor ?? 0xffffff).getHSL(h); return h.s < 0.12 ? 2 + h.l : h.h; };
/** quando a dupla ainda não tem quase nada guardado: as peças que o chalé empresta para o armário não ficar pelado */
const DE_REFORCO = [['camisa', P.chalePortaAmarela, P.vipLinho], ['camisa', P.vipLinho, P.chalePortaAzul], ['calca', P.chalePortaAzul, P.vipLinho], ['camisa', P.chalePortaVerde, P.vipLinho], ['camisa', P.florDaMataRosa, P.vipLinho], ['calca', P.chaleTora, P.vipLinho]] as const;

/** A ROUPA DE VERDADE da dupla no varão, por comprimento e por cor; os chapéus e os sapatos nas prateleiras */
export class RoupasNoArmario {
  private grupo: THREE.Group | null = null; private chave = '-';
  constructor(private readonly pai: THREE.Object3D, private readonly vao: VaoDeRoupa) {}
  /** refaz só se mudou (a lista de cada um) */
  mostrar(listas: ReadonlyArray<ReadonlyArray<ItemDef>>): void {
    const chave = listas.map((l) => l.map((i) => `${i.id}:${i.cor}:${i.corDetalhe}`).join()).join('|'); if (chave === this.chave) return; this.chave = chave;
    if (this.grupo) { this.pai.remove(this.grupo); this.grupo.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); }); }
    const g = this.grupo = new THREE.Group(), v = new Vitrine(), V = this.vao, e = V.escala; g.name = 'roupas-da-dupla'; g.scale.setScalar(e); this.pai.add(g);
    // uma de cada um, revezando, sem repetir a mesma peça (os dois costumam ter as mesmas)
    const usadas = new Set<string>(), pegar = (cabe: (t: TipoNaArara) => boolean, n: number): ItemDef[] => { const filas = listas.map((l) => l.filter((i) => i.tipo === 'vestivel' && cabe(tipoNaArara(i)))), r: ItemDef[] = []; for (let k = 0; r.length < n && filas.some((f) => k < f.length); k++) for (const f of filas) { const i = f[f.length - 1 - k]; if (i && r.length < n && !usadas.has(i.id)) { usadas.add(i.id); r.push(pinta(i)); } } return r; };
    const n = Math.floor((V.varao.x1 - V.varao.x0) / V.passo) + 1, pende = pegar((t) => PENDURA.has(t), n);
    for (let i = 0; pende.length < Math.min(n, 5); i++) { const [t, cor, corDetalhe] = DE_REFORCO[i]; pende.push({ id: `reforco-${i}`, nome: '', icone: '', tipo: 'vestivel', slot: t === 'calca' ? 'pernas' : 'tronco', cor, corDetalhe } as ItemDef); }
    pende.sort((a, b) => (COMPRIDA[tipoNaArara(a)] ?? 1) - (COMPRIDA[tipoNaArara(b)] ?? 1) || matiz(a) - matiz(b));
    pende.forEach((i, k) => pendurar(v, i, (V.varao.x0 + (V.varao.x1 - V.varao.x0) * (pende.length > 1 ? k / (pende.length - 1) : 0.5)) / e, V.varao.y / e, 0, true, Math.sin(k * 5.3) * 0.07));
    const senta = (tipos: ReadonlySet<TipoNaArara>, em: { x: ReadonlyArray<number>; y: number; z: number }): void => pegar((t) => tipos.has(t), em.x.length).forEach((i, k) => sentar(v, i, em.x[k] / e, em.y / e, em.z / e, Math.sin(k * 3.1) * 0.12));
    senta(new Set<TipoNaArara>(['gorro', 'chapeu', 'fedora', 'bolsa']), V.chapeus); senta(CALCADOS, V.sapatos); v.montar(g); g.userData.pecas = v.pecas;
  }
}
