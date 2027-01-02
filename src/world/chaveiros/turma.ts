import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import type { FiguraDaTurma } from '../chaveirosData';
import { Forja, coracao, halos, lacinho, naCasca, rosto, type Monta, type P3 } from './forja';

/**
 * A SEGUNDA COLEÇÃO (pedido do Renan, 2026-12-28: "o Ari acabou de me pedir um chaveiro do Noel"): os do Noel, a Hello
 * Kitty, a Rubina (a melhor amiga do Ari) e o resto da turma. Quem os pesca é a segunda roda d'água, a da vovó.
 *
 * Ao contrário dos bichos da primeira leva (quase todos só a cabeça), estes são bonequinhos INTEIROS: a cabeça grande
 * na origem, o corpo embaixo dela e os pés perto de −0,75. O rosto olha para `+Z`.
 */
const O: P3 = [0, 0, 0];

/** um risco pousado na casca da cabeça (boca, sobrancelha, cílio): os pontos são ângulos [para o lado, para cima] */
function risco(f: Forja, C: P3, R: P3, cor: number, pontos: ReadonlyArray<readonly [number, number]>, r: number, r1 = r, folga = 0.004): void {
  f.tubo(cor, pontos.map(([a, b]) => naCasca(C, R, a, b, folga).onde), r, Math.max(6, pontos.length * 4), 5, r1);
}
/** uma bolinha achatada pousada na casca (nariz, botão, bolinha do vestido) */
function pinta(f: Forja, C: P3, R: P3, cor: number, ax: number, ay: number, r: P3, folga = 0, gomos = 10): void {
  const q = naCasca(C, R, ax, ay, folga); f.bola(cor, r, q.onde, q.giro, gomos);
}
/** uma forma chata (coração, estrela) pousada na casca */
function colada(f: Forja, C: P3, R: P3, cor: number, forma: THREE.Shape, ax: number, ay: number, grossura: number, folga = 0.004, giraZ = 0): void {
  const q = naCasca(C, R, ax, ay, folga), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...q.giro)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), giraZ)));
  f.chapa(cor, forma, grossura, grossura * 0.3, q.onde, [e.x, e.y, e.z]);
}
function estrela(r: number, dentro = 0.48, pontas = 5): THREE.Shape {
  const s = new THREE.Shape(); for (let i = 0; i < pontas * 2; i++) { const a = Math.PI / 2 + (i / (pontas * 2)) * Math.PI * 2, q = i % 2 ? r * dentro : r; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s;
}
function caixinha(l: number, a: number, r: number): THREE.Shape {
  const s = new THREE.Shape(), x = l / 2, y = a / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
}
/** um anel deitado (gola, cinto, barra), achatado no fundo como o corpo */
const anel = (f: Forja, cor: number | ((x: number, y: number, z: number) => number), r: number, t: number, onde: P3, giro: P3 = O, fundo = 1, gomos = 26): void => { f.peca(new THREE.TorusGeometry(r, t, 8, gomos).rotateX(Math.PI / 2), cor, onde, giro, [1, 1, fundo]); };

// ================================================================== O NOEL

/** a pena do leque: a orla clara, o miolo escuro e a nervura, uma na frente da outra */
function pena(f: Forja, cx: number, cy: number, cz: number, giro: number, l: number, w: number, miolo: number): void {
  const forma = (k: number, kl: number): THREE.Shape => { const s = new THREE.Shape(), b = w * 0.3 * k, m = w * 0.5 * k, L = l * kl; s.moveTo(-b, 0); s.quadraticCurveTo(-m * 1.05, L * 0.55, -m, L - m); s.absarc(0, L - m, m, Math.PI, 0, true); s.quadraticCurveTo(m * 1.05, L * 0.55, b, 0); s.closePath(); return s; };
  const g: P3 = [-0.12, 0, -giro];
  f.chapa(P.peruBarra, forma(1, 1), 0.03, 0.008, [cx, cy, cz], g, undefined, 7); f.chapa(miolo, forma(0.8, 0.88), 0.044, 0.008, [cx, cy, cz + 0.004], g, undefined, 7); f.chapa(P.peruCarunculo, forma(0.42, 0.66), 0.056, 0.006, [cx, cy, cz + 0.006], g, undefined, 7);
}
/** o LEQUE inteiro atrás dele */
function leque(f: Forja, cy: number, l: number, abre = 2.75, penas = 11, cz = -0.2): void {
  for (let i = 0; i < penas; i++) { const k = i / (penas - 1) - 0.5; pena(f, Math.sin(k * abre) * 0.1, cy + Math.cos(k * abre) * 0.1, cz - (i % 2) * 0.03, k * abre, l - Math.abs(k) * l * 0.12, 0.2, i % 2 ? P.peruPenaClara : P.peruPena); }
}
const CN: P3 = [0, -0.02, 0.06], RN: P3 = [0.27, 0.265, 0.25];
/** a cabeça dele: azulada, o bico, a pelanca caída de lado e a papada em dois gomos */
function cabecaDoNoel(f: Forja, o: { olhos?: boolean; nariz?: number; papada?: boolean } = {}): void {
  f.bola(P.peruCabeca, RN, CN, undefined, 24);
  f.peca(new THREE.ConeGeometry(0.082, 0.2, 14), P.peruBico, [0, -0.055, 0.375], [Math.PI / 2 + 0.16, 0, 0], [1, 1, 0.8]);
  f.tubo(P.churrascoTijolo, [[-0.06, -0.075, 0.355], [0, -0.083, 0.4], [0.06, -0.075, 0.355]], 0.007, 8, 4);
  if (!o.nariz) f.rolo(P.peruCarunculo, [[0.0, 0.015, 0.3], [0.035, 0.018, 0.36], [0.07, -0.05, 0.385], [0.072, -0.125, 0.37]], 0.03, 0.037, 12, 10);
  if (o.papada !== false) { f.bola(P.peruCarunculo, [0.062, 0.1, 0.05], [-0.032, -0.24, 0.3], [0.1, 0, -0.16], 14); f.bola(P.peruCarunculo, [0.052, 0.082, 0.045], [0.04, -0.23, 0.295], [0.1, 0, 0.2], 14); }
  if (o.olhos !== false) rosto(f, CN, RN, { ax: 0.6, ay: 0.1, tam: 0.052, by: -0.2, bx: 1.0 });
  if (o.nariz) f.bola(o.nariz, [0.062, 0.06, 0.06], [0, -0.035, 0.475], undefined, 14);
}
const BN: P3 = [0, -0.47, 0], RB: P3 = [0.31, 0.275, 0.28];
function patasDoNoel(f: Forja, y = -0.8, z = 0.06, cor: number = P.peruPata): void {
  for (const s of [-1, 1]) { f.tubo(cor, [[s * 0.12, -0.68, z - 0.02], [s * 0.13, y + 0.02, z]], 0.028, 4, 8); for (const [dx, dz] of [[0, 0.13], [-0.085, 0.09], [0.085, 0.09]] as const) f.rolo(cor, [[s * 0.13, y + 0.01, z], [s * 0.13 + dx * 0.6, y, z + dz * 0.6], [s * 0.13 + dx, y - 0.005, z + dz]], 0.03, 0.022, 5, 8); }
}
const asasDoNoel = (f: Forja, cor: number, abre = 0.3, ponta: number = P.peruBarra): void => { for (const s of [-1, 1]) { f.bola(cor, [0.085, 0.19, 0.14], [s * 0.31, -0.43, 0.03], [0, 0, s * abre], 16); for (let i = 0; i < 3; i++) f.bola(ponta, [0.03, 0.06, 0.035], [s * (0.325 + 0.17 * Math.sin(abre)), -0.585 + 0.02 * i, 0.09 - i * 0.075], [0, 0, s * abre], 8); } };

/** o gorro de Papai Noel: a barra de pelúcia, o cone que cai para o lado e o pompom */
function gorroDeNatal(f: Forja, C: P3, r: number, y: number, para = 1, e = 1): void {
  f.tubo(P.chaveiroSanta, [[C[0], y - 0.02, C[2] - 0.02], [C[0] + para * 0.02 * e, y + 0.15 * e, C[2] - 0.03], [C[0] + para * 0.13 * e, y + 0.27 * e, C[2] - 0.03], [C[0] + para * 0.27 * e, y + 0.2 * e, C[2]]], r, 16, 18, 0.045 * e);
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; f.bola(P.chaveiroNeve, [r * 0.3, r * 0.26, r * 0.3], [C[0] + Math.cos(a) * r, y, C[2] - 0.02 + Math.sin(a) * r], undefined, 9); }
  f.bola(P.chaveiroNeve, [0.075 * e, 0.075 * e, 0.075 * e], [C[0] + para * 0.3 * e, y + 0.14 * e, C[2] + 0.01], undefined, 12);
}

const OS_DO_NOEL: Record<'noel' | 'noel-natal' | 'noel-prova', Monta> = {
  // o Noel de todo dia: o avental do bar de sucos, a viseira e o leque; na rara, de férias (óculos escuros e o suco de laranja)
  noel: (f, rara) => {
    leque(f, -0.42, rara ? 0.86 : 0.82, rara ? 3.0 : 2.75, rara ? 13 : 11);
    f.bola(P.peruPena, RB, BN, undefined, 24); asasDoNoel(f, P.peruPena, rara ? 0.5 : 0.3); patasDoNoel(f);
    // o avental: o peitilho, a orla e o bolso com o crachá
    f.bola(P.aventalDoNoel, [0.265, 0.25, 0.2], [0, -0.475, 0.105], undefined, 22); f.chapa(P.aventalFaixa, caixinha(0.2, 0.105, 0.03), 0.03, 0.006, [0, -0.545, 0.29], [0.2, 0, 0]); f.chapa(P.laranjaCasca, coracao(0.036), 0.024, 0.004, [0, -0.545, 0.31], [0.2, 0, 0]);
    for (const s of [-1, 1]) f.tubo(P.aventalDoNoel, [[s * 0.14, -0.33, 0.255], [s * 0.19, -0.25, 0.15], [s * 0.16, -0.23, 0]], 0.026, 6, 6);
    cabecaDoNoel(f, { olhos: !rara });
    // a viseira: a faixa e a aba
    f.torno(P.aventalDoNoel, [[0.225, 0], [0.262, 0.005], [0.255, 0.085], [0.215, 0.09]], 26, [0, 0.135, 0.045], [-0.16, 0, 0], [0.95, 1, 0.95]);
    f.peca(new THREE.CylinderGeometry(0.255, 0.27, 0.026, 22, 1, false, -Math.PI / 2, Math.PI), P.aventalDoNoel, [0, 0.185, 0.2], [0.02, 0, 0], [0.86, 1, 0.75]); f.torno(P.aventalFaixa, [[0.262, 0], [0.27, 0.004], [0.268, 0.024], [0.26, 0.026]], 26, [0, 0.16, 0.044], [-0.16, 0, 0], [0.95, 1, 0.95]);
    if (!rara) return { topo: 0.38, z: -0.16 };
    // os óculos escuros de coração e o copo de suco com a rodela, o canudo e o guarda-chuvinha
    for (const s of [-1, 1]) { f.chapa(P.chaveiroOlho, coracao(0.088), 0.04, 0.009, [s * 0.108, 0.012, 0.305], [0, s * 0.26, 0]); f.chapa(P.chaveiroSanta, coracao(0.105), 0.026, 0.006, [s * 0.108, 0.012, 0.298], [0, s * 0.26, 0]); f.chapa(0xffffff, caixinha(0.012, 0.055, 0.005), 0.01, 0.002, [s * 0.108 - 0.034, 0.04, 0.33], [0, s * 0.26, -0.5]); f.tubo(P.chaveiroSanta, [[s * 0.2, 0.03, 0.27], [s * 0.265, 0.03, 0.12]], 0.012, 4, 5); }
    const x = -0.37, z = 0.2; f.torno((_a, y) => (y > -0.36 ? 0xffffff : P.chaveiroSuco), [[0, 0], [0.062, 0], [0.088, 0.2], [0.08, 0.205], [0, 0.17]], 18, [x, -0.55, z]); f.bola(P.peruPena, [0.08, 0.06, 0.07], [x + 0.055, -0.46, z + 0.01], undefined, 12);
    f.peca(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 18).rotateX(Math.PI / 2), P.laranjaCasca, [x - 0.05, -0.33, z + 0.03]); f.peca(new THREE.CylinderGeometry(0.057, 0.057, 0.028, 18).rotateX(Math.PI / 2), P.laranjaPolpa, [x - 0.05, -0.33, z + 0.03]); for (let i = 0; i < 3; i++) f.peca(new THREE.BoxGeometry(0.108, 0.007, 0.032), P.chaveiroNeve, [x - 0.05, -0.33, z + 0.03], [0, 0, (i * Math.PI) / 3]);
    f.tubo(P.chaveiroSanta, [[x + 0.01, -0.5, z], [x + 0.045, -0.24, z], [x + 0.11, -0.2, z + 0.02]], 0.013, 8, 6);
    return { topo: 0.44, z: -0.16 };
  },

  // o Papai Noel da ceia, com o saco; na rara, ENTALADO na árvore, como na entrada dele
  'noel-natal': (f, rara) => {
    if (rara) {
      const andar = (y: number, r: number, a: number, cor: number, semente: number): void => { const n = 9, p: THREE.Vector2[] = [new THREE.Vector2(0.0001, a), new THREE.Vector2(r * 0.42, a * 0.5), new THREE.Vector2(r, 0), new THREE.Vector2(r * 0.7, -0.03), new THREE.Vector2(0.0001, 0.02)].reverse(), g = new THREE.LatheGeometry(p, n * 4), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), d = Math.hypot(x, z), k = Math.min(1, d / r) ** 2, o = 1 + Math.cos(Math.atan2(z, x) * n + semente) * 0.1 * k; q.setXYZ(i, x * o, q.getY(i) - k * 0.03 * (1 + Math.cos(Math.atan2(z, x) * n + semente)), z * o); } g.computeVertexNormals(); f.peca(g, cor, [0, y, 0]); };
      f.peca(new THREE.CylinderGeometry(0.07, 0.085, 0.16, 12), P.chaveiroGalhada, [0, -0.86, 0]);
      andar(-0.8, 0.45, 0.4, P.chaveiroPinheiro, 0); andar(-0.54, 0.38, 0.4, P.chaveiroPinheiroClaro, 1.4); andar(0.06, 0.29, 0.42, P.chaveiroPinheiro, 0.6);
      f.chapa(P.chaveiroEstrelona, estrela(0.12), 0.05, 0.014, [0, 0.53, 0]);
      // só a cara, as asas e as patas para fora
      const C: P3 = [0, -0.13, 0.17], sobe = (g: (h: Forja) => void): void => g(f); sobe(() => { f.bola(P.peruCabeca, [0.225, 0.22, 0.2], C, undefined, 22); });
      f.peca(new THREE.ConeGeometry(0.068, 0.17, 14), P.peruBico, [0, -0.16, 0.425], [Math.PI / 2 + 0.1, 0, 0]); f.rolo(P.peruCarunculo, [[0, -0.1, 0.36], [-0.03, -0.095, 0.41], [-0.058, -0.15, 0.425], [-0.06, -0.21, 0.41]], 0.025, 0.031, 10, 9); f.bola(P.peruCarunculo, [0.05, 0.08, 0.04], [0.02, -0.32, 0.345], undefined, 12);
      rosto(f, C, [0.225, 0.22, 0.2], { ax: 0.62, ay: 0.12, tam: 0.05, by: -0.2, bx: 1.02 });
      for (const s of [-1, 1]) risco(f, C, [0.225, 0.22, 0.2], P.peruPena, [[s * 0.34, 0.62], [s * 0.6, 0.72], [s * 0.86, 0.6]], 0.013);
      gorroDeNatal(f, [C[0], 0, C[2] - 0.02], 0.15, 0.06, -1, 0.82);
      for (const s of [-1, 1]) { f.rolo(P.chaveiroSanta, [[s * 0.2, -0.3, 0.16], [s * 0.36, -0.26, 0.24], [s * 0.47, -0.15, 0.26]], 0.062, 0.058, 8, 10); anel(f, P.chaveiroNeve, 0.052, 0.026, [s * 0.475, -0.145, 0.262], [0, 0, -s * 0.85], 1, 14); for (let i = -1; i <= 1; i++) f.bola(P.peruPena, [0.025, 0.06, 0.024], [s * (0.515 + 0.012 * i), -0.085, 0.265 + i * 0.036], [i * 0.3, 0, -s * 0.6], 8); }
      // as patas laranja espetadas para fora, abertas, com a barra da calça
      for (const s of [-1, 1]) { f.rolo(P.chaveiroSanta, [[s * 0.1, -0.52, 0.26], [s * 0.16, -0.55, 0.4]], 0.056, 0.056, 4, 10); anel(f, P.chaveiroNeve, 0.05, 0.026, [s * 0.165, -0.55, 0.42], [Math.PI / 2 - 0.2, 0, -s * 0.35], 1, 14); f.tubo(P.peruPata, [[s * 0.165, -0.55, 0.42], [s * 0.185, -0.535, 0.5]], 0.026, 4, 8); for (const [dx, dy] of [[0, 0.115], [-0.085, 0.07], [0.085, 0.07], [0, -0.06]] as const) f.rolo(P.peruPata, [[s * 0.185, -0.54, 0.5], [s * 0.185 + dx * 0.6, -0.54 + dy * 0.6, 0.52], [s * 0.185 + dx, -0.54 + dy, 0.51]], 0.028, 0.022, 5, 8); }
      const cores = [P.chaveiroSanta, P.chaveiroFita, P.gatitosAzul, P.florDaMataRosa]; let n = 0; for (const [y, r, q] of [[-0.78, 0.43, 9], [-0.52, 0.36, 7], [0.09, 0.27, 6]] as const) for (let i = 0; i < q; i++) { const a = (i / q) * Math.PI * 2 + 0.5 + y; f.bola(cores[n++ % 4], [0.036, 0.036, 0.036], [Math.sin(a) * r, y - 0.01, Math.cos(a) * r], undefined, 10); }
      return { topo: 0.63, extra: (raiz) => halos(raiz, P.chaveiroFita, [[0, 0.53, 0.04, 0.4], [-0.3, -0.74, 0.32, 0.16], [0.33, -0.5, 0.2, 0.16], [0.1, 0.12, 0.28, 0.16]], 'halo') };
    }
    leque(f, -0.42, 0.78); f.bola(P.chaveiroSanta, RB, BN, undefined, 24); asasDoNoel(f, P.chaveiroSanta, 0.32, P.peruPena); patasDoNoel(f, -0.8, 0.06, P.chaveiroOlho);
    for (const s of [-1, 1]) { f.bola(P.chaveiroOlho, [0.085, 0.06, 0.11], [s * 0.125, -0.775, 0.09], undefined, 14); anel(f, P.chaveiroNeve, 0.062, 0.028, [s * 0.122, -0.7, 0.045], O, 1, 14); }
    // a orla de pelúcia, o cinto com a fivela e a gola
    for (let i = 0; i < 7; i++) f.bola(P.chaveiroNeve, [0.04, 0.04, 0.03], [0, -0.3 - i * 0.055, 0.225 + Math.sin((i / 6) * Math.PI) * 0.062], undefined, 10);
    anel(f, P.chaveiroOlho, 0.3, 0.034, [0, -0.52, 0], O, 0.93); f.chapa(P.chaveiroFita, caixinha(0.14, 0.12, 0.024), 0.03, 0.006, [0, -0.52, 0.305]); f.chapa(P.chaveiroOlho, caixinha(0.075, 0.056, 0.01), 0.04, 0.004, [0, -0.52, 0.305]);
    anel(f, P.chaveiroNeve, 0.19, 0.05, [0, -0.265, 0.03], [0.12, 0, 0], 0.9);
    cabecaDoNoel(f, { papada: false });
    // a barba de algodão (só ela e a pelanca), e o gorro
    for (const [x, y, r] of [[-0.15, -0.14, 0.07], [-0.09, -0.215, 0.085], [0, -0.255, 0.095], [0.09, -0.215, 0.085], [0.15, -0.14, 0.07]] as const) f.bola(P.chaveiroNeve, [r, r, r * 0.8], [x, y, 0.24], undefined, 12); f.bola(P.chaveiroNeve, [0.075, 0.09, 0.06], [0, -0.33, 0.28], undefined, 12);
    gorroDeNatal(f, CN, 0.205, 0.15);
    // o saco dos presentes
    f.bola(P.palhaEscura, [0.16, 0.18, 0.15], [-0.41, -0.62, 0.12], [0, 0, 0.12], 16); f.torno(P.palha, [[0.03, 0], [0.1, 0.09], [0.075, 0.085], [0.0001, 0.03]], 12, [-0.4, -0.47, 0.12], [0, 0, 0.12]); anel(f, P.chaveiroSanta, 0.05, 0.02, [-0.4, -0.455, 0.12], [0, 0, 0.12], 1, 12); f.chapa(P.chaveiroSanta, estrela(0.07), 0.03, 0.006, [-0.415, -0.63, 0.265], [0, -0.08, 0]);
    return { topo: 0.42, z: -0.14 };
  },

  // as provas da boutique: a rena (de nariz aceso) e, na rara, o PRESENTE
  'noel-prova': (f, rara, _lado, ouro) => {
    if (rara) {
      leque(f, -0.36, 0.72, 2.5, 9, -0.12);
      const c = P.chaveiroPresente, F = P.chaveiroFita; f.chapa(c, caixinha(0.66, 0.5, 0.03), 0.5, 0.02, [0, -0.55, 0.02]);
      for (const s of [-1, 1]) { f.chapa(F, caixinha(0.12, 0.51, 0.008), 0.02, 0.004, [0, -0.55, 0.02 + s * 0.255]); f.chapa(F, caixinha(0.12, 0.51, 0.008), 0.02, 0.004, [s * 0.335, -0.55, 0.02], [0, Math.PI / 2, 0]); }
      for (const [x, y] of [[-0.21, -0.42], [0.2, -0.46], [-0.19, -0.68], [0.22, -0.7], [-0.27, -0.55]] as const) f.chapa(P.chaveiroNeve, estrela(0.036), 0.012, 0.003, [x, y, 0.272]);
      lacinho(f, F, [0, -0.5, 0.31], 0.19); for (const s of [-1, 1]) f.tubo(F, [[s * 0.02, -0.52, 0.31], [s * 0.07, -0.6, 0.32], [s * 0.06, -0.68, 0.3]], 0.022, 6, 6, 0.028);
      asasDoNoel(f, P.peruPena, 0.7); patasDoNoel(f, -0.88);
      cabecaDoNoel(f);
      // a tampa na cabeça, com o laço
      f.chapa(c, caixinha(0.5, 0.12, 0.02), 0.46, 0.014, [0, 0.25, 0.04], [-0.05, 0, 0.06]); f.chapa(F, caixinha(0.11, 0.13, 0.008), 0.475, 0.004, [0, 0.25, 0.04], [-0.05, 0, 0.06]); f.chapa(F, caixinha(0.515, 0.13, 0.008), 0.11, 0.004, [0, 0.25, 0.04], [-0.05, 0, 0.06]);
      lacinho(f, F, [-0.02, 0.37, 0.05], 0.22, 0.06); for (const s of [-1, 1]) f.peca(new THREE.TorusGeometry(0.066, 0.026, 7, 14), F, [-0.02 + s * 0.03, 0.4, 0.0], [0, s * 0.9, 0.06]);
      return { topo: 0.47, z: -0.06 };
    }
    leque(f, -0.42, 0.78); f.bola(P.chaveiroRena, RB, BN, undefined, 24); f.bola(P.chaveiroRenaClara, [0.2, 0.2, 0.12], [0, -0.48, 0.185], undefined, 18); asasDoNoel(f, P.chaveiroRena, 0.32, P.chaveiroGalhada); patasDoNoel(f);
    // o cachecol com o guizo
    anel(f, (x, _y, z) => (Math.floor(Math.atan2(x, z) * 3.2 + 20) % 2 ? P.chaveiroSanta : P.chaveiroNeve), 0.2, 0.055, [0, -0.28, 0.03], [0.1, 0, 0], 0.92, 40); f.bola(P.gatoSino, [0.062, 0.062, 0.062], [0, -0.355, 0.265], undefined, 14); f.bola(P.chaveiroOlho, [0.014, 0.018, 0.012], [0, -0.38, 0.322], undefined, 6);
    // o capuz de rena: a casca marrom por fora da cabeça, as orelhas, os chifres e o nariz vermelho
    cabecaDoNoel(f, { papada: false, nariz: P.chaveiroSanta });
    f.peca(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.56).rotateX(-0.72), P.chaveiroRena, CN, O, [RN[0] * 1.1, RN[1] * 1.12, RN[2] * 1.12]);
    for (const s of [-1, 1]) {
      f.bola(P.chaveiroRena, [0.12, 0.062, 0.045], [s * 0.33, 0.1, 0.02], [0, 0, s * 0.35], 14); f.bola(P.chaveiroRenaClara, [0.082, 0.038, 0.03], [s * 0.335, 0.1, 0.045], [0, 0, s * 0.35], 12);
      f.rolo(P.chaveiroGalhada, [[s * 0.12, 0.2, 0.02], [s * 0.2, 0.34, 0.0], [s * 0.31, 0.42, 0.0], [s * 0.35, 0.56, 0.0]], 0.036, 0.024, 12, 9); f.rolo(P.chaveiroGalhada, [[s * 0.21, 0.34, 0.01], [s * 0.17, 0.44, 0.03], [s * 0.18, 0.51, 0.04]], 0.028, 0.02, 6, 8); f.rolo(P.chaveiroGalhada, [[s * 0.3, 0.41, 0.0], [s * 0.4, 0.42, 0.02], [s * 0.45, 0.47, 0.03]], 0.026, 0.019, 6, 8);
      f.bola([P.chaveiroFita, P.gatitosAzul][s > 0 ? 0 : 1], [0.03, 0.038, 0.03], [s * 0.35, 0.36, 0.05], undefined, 8); f.bola([P.florDaMataRosa, P.chaveiroSanta][s > 0 ? 0 : 1], [0.03, 0.038, 0.03], [s * 0.2, 0.27, 0.06], undefined, 8);
    }
    return { topo: 0.31, z: -0.02, extra: (raiz) => halos(raiz, ouro ? P.chaveiroOuroClaro : P.chaveiroSanta, [[0, -0.035, 0.5, 0.3]], 'halo') };
  },
};

// ================================================================== AS AMIGAS

const AS_AMIGAS: Record<'hello-kitty' | 'rubina', Monta> = {
  'hello-kitty': (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.44, 0.335, 0.32], W = P.kittyBranco;
    f.bola(W, R, C, undefined, 30);
    for (const s of [-1, 1]) f.torno(rara ? P.kittyMorango : W, [[0.16, -0.06], [0.138, 0.04], [0.098, 0.13], [0.06, 0.19], [0.03, 0.213], [0.0001, 0.218]], 20, [s * 0.262, 0.215, 0], [0, 0, -s * 0.5], [1, 1, 0.72]);
    // os olhos bem separados, o nariz amarelo e os bigodes
    for (const s of [-1, 1]) {
      pinta(f, C, R, P.chaveiroOlho, s * 0.6, -0.1, [0.034, 0.054, 0.022], 0, 14);
      for (const [y0, y1, dz] of [[-0.03, 0.02, 0], [-0.095, -0.09, 0], [-0.16, -0.2, 0]] as const) f.tubo(P.chaveiroOlho, [[s * 0.37, y0, 0.17 + dz], [s * 0.45, (y0 + y1) / 2, 0.15], [s * 0.54, y1, 0.1]], 0.0095, 5, 5);
      if (rara) pinta(f, C, R, P.chaveiroBlush, s * 0.86, -0.36, [0.06, 0.04, 0.012], 0.002);
    }
    pinta(f, C, R, P.kittyNariz, 0, -0.24, [0.048, 0.034, 0.028], 0.002, 14);
    if (rara) { // a touca de moranguinho: a casca vermelha com as sementes, e a folha em cima
      f.peca(new THREE.SphereGeometry(1, 34, 18, 0, Math.PI * 2, 0, Math.PI * 0.6).rotateX(-0.62), P.kittyMorango, C, O, [R[0] * 1.055, R[1] * 1.075, R[2] * 1.09]);
      const Q: P3 = [R[0] * 1.055, R[1] * 1.075, R[2] * 1.09]; for (const [a, b] of [[0, 1.02], [-0.55, 0.9], [0.55, 0.9], [-0.3, 1.24], [-1.15, 0.62], [1.15, 0.62], [-1.5, 0.2], [1.5, 0.2], [3.14, 0.5], [2.5, 0.2], [-2.5, 0.2], [2.2, 0.75], [-2.2, 0.75], [3.14, -0.1]] as const) pinta(f, C, Q, P.kittySemente, a, b, [0.014, 0.023, 0.01], 0.002, 7);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; f.bola(P.kittyFolha, [0.042, 0.018, 0.105], [Math.sin(a) * 0.085, 0.352, Math.cos(a) * 0.085], [0.3, a, 0], 10); } f.rolo(P.kittyFolha, [[0, 0.36, 0], [0.01, 0.42, 0]], 0.022, 0.026, 3, 8);
    }
    // o laço na orelha: duas abas gordas, o nó e o friso
    const L = rara ? P.kittyLacoRosa : P.kittyLaco, bx = 0.275, by = 0.27, bz = 0.19, g = -0.5;
    for (const s of [-1, 1]) { const x = bx + Math.cos(g) * s * 0.115, y = by + Math.sin(g) * s * 0.115; f.bola(L, [0.105, 0.088, 0.055], [x, y, bz], [0, 0, g + s * 0.12], 16); f.bola(L, [0.05, 0.1, 0.05], [x + Math.cos(g) * s * 0.05, y + Math.sin(g) * s * 0.05, bz], [0, 0, g], 12); }
    f.bola(L, [0.05, 0.058, 0.058], [bx, by, bz + 0.035], [0, 0, g], 14);
    // o corpinho: a blusa e o macacão com os botões (na rara, o vestidinho de babado)
    if (rara) {
      f.torno(P.kittyLacoRosa, [[0.0001, -0.3], [0.255, -0.3], [0.265, -0.27], [0.19, -0.1], [0.14, 0.02], [0.0001, 0.04]], 26, [0, -0.34, 0], O, [1, 1, 0.86]);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; f.bola(P.kittyBranco, [0.05, 0.036, 0.05], [Math.cos(a) * 0.245, -0.63, Math.sin(a) * 0.21], undefined, 8); }
      f.chapa(P.kittyMorango, coracao(0.06), 0.03, 0.006, [0, -0.46, 0.17], [-0.3, 0, 0]);
    } else {
      f.bola(P.kittyLaco, [0.185, 0.17, 0.16], [0, -0.4, 0], undefined, 20); f.torno(P.kittyMacacao, [[0.0001, -0.19], [0.17, -0.19], [0.2, -0.1], [0.196, 0.02], [0.175, 0.06], [0.0001, 0.06]], 24, [0, -0.48, 0], O, [1, 1, 0.86]); f.chapa(P.kittyMacacao, caixinha(0.2, 0.15, 0.03), 0.03, 0.008, [0, -0.395, 0.158], [-0.16, 0, 0]);
      for (const s of [-1, 1]) { f.tubo(P.kittyMacacao, [[s * 0.085, -0.33, 0.155], [s * 0.115, -0.29, 0.09], [s * 0.11, -0.29, -0.06]], 0.022, 6, 6); f.bola(P.kittyNariz, [0.026, 0.026, 0.014], [s * 0.078, -0.345, 0.175], undefined, 10); }
    }
    for (const s of [-1, 1]) { f.rolo(rara ? P.kittyLacoRosa : P.kittyLaco, [[s * 0.14, -0.36, 0.03], [s * 0.25, -0.43, 0.07]], 0.062, 0.062, 5, 10); f.bola(W, [0.062, 0.062, 0.058], [s * 0.285, -0.455, 0.085], undefined, 12); f.bola(W, [0.088, 0.07, 0.105], [s * 0.1, -0.7, 0.05], undefined, 14); }
    return { topo: rara ? 0.42 : 0.32 };
  },

  // a Rubina: os cachos pretos com a franjinha, o delineado, o piercing e o medalhão de coração; na rara, a maquiagem de palhacinha dela
  rubina: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.325, 0.33, 0.3], pele = rara ? P.rubinaPo : P.rubinaPele, H = P.rubinaCabelo, L = P.rubinaCabeloLuz;
    f.bola(pele, R, C, undefined, 28);
    // ---- o cabelo: a calota, os cachos em volta (até o ombro) e a franjinha curta
    f.peca(new THREE.SphereGeometry(1, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.62).rotateX(-0.66), H, [0, 0.012, -0.02], O, [0.365, 0.37, 0.35]);
    const cacho = (x: number, y: number, z: number, r: number, i: number): void => { f.bola(H, [r, r * 0.92, r], [x, y, z], undefined, 9); const d = Math.hypot(x, y * 0.7, z) || 1, e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x / d, (y * 0.7) / d, z / d).normalize())); f.peca(new THREE.TorusGeometry(r * 0.55, r * 0.17, 4, 8, Math.PI * 1.35).rotateZ(i * 1.9), L, [x + (x / d) * r * 0.74, y + ((y * 0.7) / d) * r * 0.74, z + (z / d) * r * 0.74], [e.x, e.y, e.z]); };
    let n = 0;
    for (const [y, r, quantos, de, t] of [[0.3, 0.2, 8, 0, 0.115], [0.17, 0.35, 12, 0.72, 0.115], [0.02, 0.41, 12, 0.98, 0.115], [-0.13, 0.43, 11, 1.06, 0.115], [-0.27, 0.41, 10, 1.12, 0.108], [-0.39, 0.34, 8, 1.3, 0.095]] as const) for (let i = 0; i < quantos; i++) { const a = de + ((Math.PI * 2 - de * 2) * (i + (de ? 0 : 0.5))) / (de ? quantos - 1 : quantos), o = Math.sin(n * 2.4) * 0.018; cacho(Math.sin(a) * (r + o), y + Math.cos(n * 1.7) * 0.02, Math.cos(a) * (r + o) * 0.92 - 0.03, t * (0.94 + 0.12 * Math.sin(n * 3.1)), n); n++; }
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.5, q = naCasca(C, R, a, 0.6 + Math.cos(i * 2.3) * 0.055, 0.03); f.bola(H, [0.052, 0.066, 0.045], q.onde, q.giro, 10); if (i % 2) { const e = naCasca(C, R, a, 0.72, 0.082); f.peca(new THREE.TorusGeometry(0.036, 0.011, 5, 11, Math.PI * 1.35).rotateZ(i * 1.3), L, e.onde, e.giro); } }
    // ---- o rosto
    for (const s of [-1, 1]) {
      pinta(f, C, R, P.rubinaSombra, s * 0.42, 0.13, [0.082, 0.06, 0.014], 0.001, 14); pinta(f, C, R, 0xffffff, s * 0.42, 0.02, [0.07, 0.058, 0.02], 0, 14); pinta(f, C, R, P.chaveiroOlho, s * 0.41, 0.02, [0.046, 0.057, 0.028], 0.002, 14); pinta(f, C, R, 0xffffff, s * 0.41 - 0.05, 0.085, [0.017, 0.019, 0.01], 0.026, 8);
      risco(f, C, R, P.rubinaPreto, [[s * 0.2, 0.05], [s * 0.28, 0.16], [s * 0.44, 0.205], [s * 0.6, 0.14], [s * 0.78, 0.25]], 0.017, 0.004, 0.012);
      pinta(f, C, R, P.chaveiroBlush, s * 0.7, -0.24, rara ? [0.05, 0.042, 0.01] : [0.082, 0.056, 0.012], 0.002, 12);
      if (rara) { const t = new THREE.Shape(); t.moveTo(-0.022, 0); t.lineTo(0.022, 0); t.lineTo(0, -0.12); t.closePath(); colada(f, C, R, P.rubinaPreto, t, s * 0.44, -0.13, 0.012, 0.002); risco(f, C, R, P.rubinaPreto, [[s * 0.24, -0.03], [s * 0.42, -0.15], [s * 0.6, -0.02]], 0.01, 0.01, 0.006); }
    }
    if (rara) { pinta(f, C, R, P.rubinaNariz, 0, -0.13, [0.05, 0.045, 0.045], 0.012, 16); pinta(f, C, R, 0xffffff, -0.05, -0.08, [0.014, 0.012, 0.008], 0.056, 8); } else pinta(f, C, R, P.chaveiroBlush, 0, -0.13, [0.03, 0.022, 0.022], 0.004, 10);
    // a boca de coração, com o piercing no meio
    const boca = rara ? P.rubinaBocaEscura : P.rubinaBoca; for (const s of [-1, 1]) pinta(f, C, R, boca, s * 0.075, -0.4, [0.034, 0.02, 0.016], 0.004, 10); pinta(f, C, R, boca, 0, -0.45, [0.05, 0.024, 0.018], 0.004, 12);
    if (rara) for (const s of [-1, 1]) risco(f, C, R, P.rubinaPreto, [[s * 0.12, -0.41], [s * 0.24, -0.39], [s * 0.36, -0.33]], 0.011, 0.004, 0.006);
    pinta(f, C, R, P.rubinaPrata, 0, -0.485, [0.0085, 0.0085, 0.0085], 0.02, 8); pinta(f, C, R, P.rubinaPrata, 0, -0.555, [0.0125, 0.0125, 0.0125], 0.008, 8);
    // ---- o corpo: a camisa listrada de gola grande e a saia preta (na rara, tudo preto)
    const listra = (x: number, _y: number, z: number): number => (rara || Math.floor(((Math.atan2(x, z) + Math.PI) / (Math.PI * 2)) * 60) % 4 === 0 ? P.rubinaPreto : P.rubinaPano);
    f.bola(pele, [0.1, 0.1, 0.09], [0, -0.33, 0], undefined, 12);
    const tronco = new THREE.LatheGeometry(([[0.0001, -0.2], [0.165, -0.19], [0.158, -0.1], [0.185, 0.0], [0.15, 0.08], [0.0001, 0.1]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 60); f.peca(tronco, listra, [0, -0.44, 0], O, [1, 1, 0.84]);
    f.torno(P.rubinaPreto, [[0.0001, -0.2], [0.27, -0.2], [0.275, -0.18], [0.17, 0], [0.0001, 0.01]], 26, [0, -0.59, 0], O, [1, 1, 0.86]);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; f.bola(P.rubinaPreto, [0.03, 0.028, 0.03], [Math.cos(a) * 0.168, -0.535, Math.sin(a) * 0.142], undefined, 7); }
    const V = new THREE.Shape(); V.moveTo(-0.085, 0.07); V.lineTo(0.085, 0.07); V.lineTo(0, -0.09); V.closePath(); f.chapa(pele, V, 0.02, 0.003, [0, -0.415, 0.142], [-0.12, 0, 0]);
    if (!rara) for (const s of [-1, 1]) { const G = new THREE.Shape(); G.moveTo(0, 0); G.lineTo(s * 0.17, 0.05); G.lineTo(s * 0.21, -0.03); G.lineTo(s * 0.04, -0.11); G.closePath(); const g = new THREE.ExtrudeGeometry(G, { depth: 0.014, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 3 }); f.peca(g, P.rubinaPano, [s * 0.045, -0.345, 0.135], [-0.35, s * 0.5, 0]); f.tubo(P.rubinaPreto, [[s * 0.085, -0.37, 0.185], [s * 0.165, -0.345, 0.15], [s * 0.225, -0.355, 0.09]], 0.007, 5, 4); }
    for (const s of [-1, 1]) {
      const t = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.15, -0.4, 0.01), new THREE.Vector3(s * 0.225, -0.49, 0.05), new THREE.Vector3(s * 0.235, -0.57, 0.1)]), g = new THREE.TubeGeometry(t, 14, 0.052, 10); f.peca(g, rara ? P.rubinaPreto : P.rubinaPano);
      if (!rara) for (const [dx, dz] of [[s * 0.05, 0.016], [s * 0.026, 0.046], [-s * 0.012, 0.052], [s * 0.044, -0.03]] as const) f.tubo(P.rubinaPreto, [[s * 0.15 + dx, -0.385, 0.01 + dz], [s * 0.225 + dx, -0.485, 0.05 + dz], [s * 0.235 + dx, -0.565, 0.1 + dz]], 0.0075, 10, 4);
      f.bola(pele, [0.046, 0.05, 0.044], [s * 0.236, -0.605, 0.12], undefined, 11); f.rolo(rara ? P.rubinaPreto : pele, [[s * 0.075, -0.74, 0.02], [s * 0.078, -0.83, 0.03]], 0.045, 0.043, 4, 10); f.bola(P.rubinaPreto, [0.062, 0.058, 0.09], [s * 0.08, -0.88, 0.055], undefined, 14);
    }
    // ---- as joias: o cordão com o medalhão de prata; na rara, a gargantilha com o coração de rubi
    if (rara) { anel(f, P.rubinaPreto, 0.112, 0.024, [0, -0.33, 0.005], [0.1, 0, 0], 0.95, 20); f.chapa(P.rubinaPrata, coracao(0.066), 0.03, 0.007, [0, -0.425, 0.17]); f.chapa(P.rubinaRubi, coracao(0.046), 0.044, 0.008, [0, -0.425, 0.17]); f.bola(P.rubinaPrata, [0.013, 0.02, 0.013], [0, -0.51, 0.17], undefined, 8); }
    else {
      f.tubo(P.rubinaPrata, [[-0.085, -0.33, 0.1], [-0.05, -0.39, 0.158], [0, -0.43, 0.172], [0.05, -0.39, 0.158], [0.085, -0.33, 0.1]], 0.0075, 14, 5); f.chapa(P.rubinaPrata, coracao(0.066), 0.034, 0.009, [0, -0.485, 0.175]); f.chapa(0xffffff, coracao(0.03), 0.044, 0.006, [0, -0.482, 0.175]);
      for (let i = 0; i <= 14; i++) { const k = i / 14, a = (k - 0.5) * 2; f.bola(P.rubinaPreto, [0.011, 0.011, 0.011], [a * 0.115 + 0.01, -0.35 - (1 - a * a) * 0.245, 0.135 + (1 - a * a) * 0.035], undefined, 6); }
    }
    return { topo: 0.4, z: -0.02 };
  },
};

// ================================================================== O RESTO DA TURMA

type Coelhinha = { pelo: number; claro: number; dentro: number; blush: number; bravinha?: boolean };
const COELHAS: Record<'luna' | 'sol' | 'estrella', Coelhinha> = {
  luna: { pelo: P.lunaPelo, claro: P.lunaPeloClaro, dentro: P.lunaOrelhaDentro, blush: P.lunaBochecha, bravinha: true },
  sol: { pelo: P.solPelo, claro: P.solPeloClaro, dentro: P.solOrelhaDentro, blush: P.solBochecha },
  estrella: { pelo: P.estrellaPelo, claro: P.estrellaPeloClaro, dentro: P.estrellaOrelhaDentro, blush: P.estrellaBochecha },
};
/** as três irmãs têm o mesmo corpo de torcida; o que muda é o pelo, a orelha, o enfeite e, na rara, o céu atrás de cada uma */
function coelhinha(f: Forja, quem: 'luna' | 'sol' | 'estrella', rara: boolean): void {
  const c = COELHAS[quem], C: P3 = [0, 0, 0], R: P3 = [0.33, 0.3, 0.29], AZ = P.lunaUniforme, AM = P.lunaUniformeFaixa;
  f.bola(c.pelo, R, C, undefined, 26); f.bola(c.claro, [0.17, 0.13, 0.12], [0, -0.115, 0.2], undefined, 16);
  // as orelhas: em pé na Sol, uma dobrada na Luna, caídas na Estrella
  const orelha = (s: number, p: readonly P3[], frente = 0.045): void => { f.rolo(c.pelo, p, 0.075, 0.07, 14, 12); f.rolo(c.dentro, p.slice(quem === 'estrella' ? 1 : 0).map(([x, y, z], i): P3 => [x, y + (i === 0 && quem !== 'estrella' ? 0.1 : 0), z + frente]), 0.038, 0.036, 12, 10); void s; };
  if (quem === 'estrella') for (const s of [-1, 1]) orelha(s, [[s * 0.2, 0.2, -0.03], [s * 0.38, 0.22, 0.0], [s * 0.5, 0.05, 0.04], [s * 0.52, -0.16, 0.07]], 0.05);
  else for (const s of [-1, 1]) orelha(s, quem === 'luna' && s > 0 ? [[0.13, 0.22, -0.03], [0.17, 0.42, -0.03], [0.24, 0.55, 0.0], [0.38, 0.5, 0.06]] : [[s * 0.13, 0.22, -0.03], [s * 0.16, 0.42, -0.04], [s * 0.19, 0.62, -0.04]]);
  rosto(f, C, R, { ax: 0.46, ay: 0.06, tam: 0.056, olho: P.lunaOlho, blush: c.blush, by: -0.2, bx: 0.84 });
  for (const s of [-1, 1]) { risco(f, C, R, P.lunaOlho, [[s * 0.6, 0.2], [s * 0.72, 0.3]], 0.0085, 0.004, 0.012); if (c.bravinha) risco(f, C, R, P.lunaOlho, [[s * 0.28, 0.36], [s * 0.42, 0.42], [s * 0.56, 0.47]], 0.012); }
  f.bola(P.lunaNariz, [0.034, 0.024, 0.024], [0, -0.075, 0.315], undefined, 10);
  for (const s of [-1, 1]) f.tubo(P.lunaOlho, [[0, -0.115, 0.318], [s * 0.022, -0.142, 0.316], [s * 0.058, c.bravinha ? -0.135 : -0.128, 0.305]], 0.0085, 6, 5); if (!c.bravinha) f.bola(P.chaveiroBlush, [0.024, 0.026, 0.012], [0, -0.152, 0.31], undefined, 8);
  // o enfeite de cada uma
  if (quem === 'luna') { lacinho(f, P.lunaLaco, [-0.16, 0.27, 0.12], 0.15, 0.2); } else if (quem === 'sol') { const x = -0.17, y = 0.245, z = 0.17; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; f.bola(P.solPresilha, [0.028, 0.028, 0.016], [x + Math.cos(a) * 0.058, y + Math.sin(a) * 0.058, z], undefined, 8); } f.bola(P.solPresilhaMiolo, [0.045, 0.045, 0.026], [x, y, z + 0.01], undefined, 12); } else f.chapa(P.estrellaEstrela, estrela(0.09, 0.52), 0.034, 0.009, [-0.08, 0.29, 0.13], [-0.4, 0, 0.18]);
  // o uniforme: o top com a medalha, a barriguinha e a saia de pregas
  f.bola(c.pelo, [0.165, 0.19, 0.145], [0, -0.45, 0], undefined, 18); f.torno(AZ, [[0.13, -0.07], [0.172, -0.06], [0.172, 0.05], [0.12, 0.11]], 24, [0, -0.39, 0], O, [1, 1, 0.88]); anel(f, AM, 0.172, 0.014, [0, -0.445, 0], O, 0.88);
  f.chapa(AM, estrela(0.05, 0.55), 0.02, 0.004, [0, -0.385, 0.155]);
  { const g = new THREE.CylinderGeometry(0.155, 0.27, 0.15, 48, 1, true), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), k = q.getY(i) < 0 ? 1 + Math.cos(a * 12) * 0.06 : 1; q.setXYZ(i, q.getX(i) * k, q.getY(i), q.getZ(i) * k); } g.computeVertexNormals(); f.peca(g, AZ, [0, -0.565, 0], O, [1, 1, 0.9]); f.peca(new THREE.CircleGeometry(0.262, 28).rotateX(Math.PI / 2), P.gatitosAzulEscuro, [0, -0.632, 0], O, [1, 1, 0.9]); anel(f, AM, 0.268, 0.015, [0, -0.638, 0], O, 0.9); anel(f, AM, 0.158, 0.015, [0, -0.492, 0], O, 0.9); }
  for (const s of [-1, 1]) { f.rolo(c.pelo, [[s * 0.082, -0.63, 0.01], [s * 0.085, -0.73, 0.02]], 0.05, 0.05, 4, 10); f.bola(P.lunaUniformeBranco, [0.068, 0.055, 0.092], [s * 0.088, -0.775, 0.045], undefined, 12); const alto = rara; f.rolo(c.pelo, alto ? [[s * 0.15, -0.36, 0.03], [s * 0.27, -0.33, 0.1], [s * 0.36, -0.22, 0.14]] : [[s * 0.15, -0.36, 0.03], [s * 0.25, -0.44, 0.1], [s * 0.3, -0.48, 0.15]], 0.045, 0.045, 6, 10);
    const px = alto ? 0.4 : 0.32, py = alto ? -0.16 : -0.5, pz = alto ? 0.16 : 0.17; for (let i = 0; i < 17; i++) { const y = 1 - (i / 16) * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; f.bola(i % 2 ? P.lunaPomponAmarelo : P.lunaPomponAzul, [0.046, 0.046, 0.046], [s * px + Math.cos(a) * r * 0.08, py + y * 0.08, pz + Math.sin(a) * r * 0.08], undefined, 8); } }
}

const A_TURMA: Record<Exclude<FiguraDaTurma, 'noel' | 'noel-natal' | 'noel-prova' | 'hello-kitty' | 'rubina'>, Monta> = {
  mano: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.33, 0.315, 0.3], B: P3 = [0, -0.46, 0];
    f.bola(P.pinguimCasaco, R, C, undefined, 26); for (const s of [-1, 1]) f.bola(P.pinguimBarriga, [0.165, 0.185, 0.12], [s * 0.115, -0.03, 0.195], undefined, 18); f.bola(P.pinguimBarriga, [0.2, 0.12, 0.12], [0, -0.13, 0.19], undefined, 16);
    for (const s of [-1, 1]) { const M: P3 = [s * 0.115, -0.03, 0.195], Q: P3 = [0.165, 0.185, 0.12]; pinta(f, M, Q, P.chaveiroOlho, s * 0.12, 0.2, [0.05, 0.066, 0.026], 0, 14); pinta(f, M, Q, 0xffffff, s * 0.12 - 0.12, 0.42, [0.018, 0.02, 0.01], 0.022, 8); pinta(f, M, Q, P.pinguimBochecha, s * 0.62, -0.42, [0.052, 0.036, 0.012], 0.002, 10); }
    f.peca(new THREE.ConeGeometry(0.066, 0.13, 12), P.pinguimBico, [0, -0.07, 0.36], [Math.PI / 2 + 0.12, 0, 0], [1.15, 1, 0.75]); f.bola(P.pinguimBicoEscuro, [0.055, 0.016, 0.05], [0, -0.108, 0.33], [0.2, 0, 0], 10);
    f.bola(P.pinguimCasaco, [0.27, 0.27, 0.24], B, undefined, 24); f.bola(P.pinguimBarriga, [0.2, 0.225, 0.13], [0, -0.44, 0.125], undefined, 18);
    f.torno(P.aventalDoMano, [[0.0001, -0.2], [0.2, -0.19], [0.23, -0.06], [0.205, 0.05], [0.13, 0.12], [0.0001, 0.13]], 24, [0, -0.47, 0.082], O, [1, 1, 0.95]); f.chapa(P.aventalDoManoFaixa, caixinha(0.17, 0.09, 0.03), 0.02, 0.005, [0, -0.535, 0.305]); f.chapa(P.cerejaDoMano, coracao(0.034), 0.03, 0.005, [0, -0.535, 0.31]);
    for (const s of [-1, 1]) { f.bola(P.pinguimCasacoLuz, [0.062, 0.19, 0.1], [s * 0.275, -0.42, 0.03], [0.1, 0, s * (rara ? 0.95 : 0.34)], 14); if (!rara) f.bola(P.pinguimBico, [0.09, 0.042, 0.13], [s * 0.12, -0.725, 0.09], undefined, 14); }
    // a casquinha de chapéu, com a cereja
    f.torno((x, y, z) => (Math.abs((((Math.atan2(x, z) * 2.6 + y * 9) % 1) + 1) % 1) < 0.18 || Math.abs((((Math.atan2(x, z) * 2.6 - y * 9) % 1) + 1) % 1) < 0.18 ? P.casquinhaGrelha : P.casquinhaWaffle), [[0.15, 0], [0.165, 0.01], [0.2, 0.17], [0.17, 0.18]], 40, [0, 0.265, 0]); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; f.bola(P.morango, [0.06, 0.045, 0.06], [Math.cos(a) * 0.165, 0.44, Math.sin(a) * 0.165], undefined, 10); } f.bola(P.morango, [0.185, 0.16, 0.185], [0, 0.5, 0], undefined, 18); f.bola(P.cerejaDoMano, [0.058, 0.058, 0.058], [0.02, 0.665, 0.03], undefined, 12);
    for (const [x, y, z, k] of [[0.1, 0.57, 0.12, 0], [-0.1, 0.55, 0.13, 1], [0.0, 0.52, 0.185, 2], [-0.03, 0.62, 0.11, 3], [0.15, 0.48, 0.1, 1]] as const) f.bola([P.chaveiroFita, P.gatitosAzul, P.kittyFolha, 0xffffff][k], [0.011, 0.024, 0.011], [x, y, z], [0.8, k, k * 1.3], 6);
    if (rara) { // na pista: o cachecol voando, os patins e o gelo
      anel(f, P.chaveiroPresente, 0.2, 0.052, [0, -0.275, 0.02], [0.08, 0, 0], 0.92); f.rolo(P.chaveiroPresente, [[0.16, -0.29, 0.1], [0.34, -0.26, 0.02], [0.5, -0.32, -0.06]], 0.048, 0.056, 8, 9); for (let i = 0; i < 3; i++) f.bola(P.chaveiroNeve, [0.03, 0.018, 0.018], [0.55, -0.31 - i * 0.03, -0.09 + i * 0.03], undefined, 6);
      f.torno(P.chaveiroGelo, [[0.0001, 0], [0.32, 0.005], [0.36, 0.035], [0.34, 0.07], [0.0001, 0.075]], 30, [0, -0.92, 0.04]); for (const [a, r] of [[0.3, 0.2], [1.6, 0.26], [3.3, 0.22]] as const) f.peca(new THREE.TorusGeometry(r, 0.006, 4, 14, 1.3).rotateX(Math.PI / 2), 0xffffff, [0, -0.843, 0.04], [0, a, 0]);
      for (const s of [-1, 1]) { f.bola(0xffffff, [0.078, 0.075, 0.1], [s * 0.12, -0.73, 0.06], undefined, 14); anel(f, P.aventalDoMano, 0.06, 0.026, [s * 0.12, -0.675, 0.03], O, 1, 14); f.chapa(P.rubinaPrata, caixinha(0.24, 0.028, 0.012), 0.02, 0.004, [s * 0.12, -0.825, 0.06], [0, Math.PI / 2, 0]); for (const z of [0.0, 0.12]) f.peca(new THREE.BoxGeometry(0.018, 0.05, 0.018), P.rubinaPrata, [s * 0.12, -0.8, z]); }
    }
    return { topo: 0.71 };
  },

  estella: (f, rara) => {
    const C: P3 = [0, 0, 0.05], R: P3 = [0.245, 0.27, 0.24]; f.bola(P.ovelhaCara, R, C, undefined, 24); f.bola(P.ovelhaCaraClara, [0.15, 0.12, 0.1], [0, -0.13, 0.235], undefined, 16); f.bola(P.ovelhaFocinho, [0.05, 0.032, 0.026], [0, -0.095, 0.33], undefined, 12); for (const s of [-1, 1]) f.tubo(P.ovelhaCasco, [[0, -0.135, 0.333], [s * 0.025, -0.165, 0.33], [s * 0.065, -0.155, 0.315]], 0.0085, 6, 5);
    // a lã: o corpo de nuvem e o topete
    const la = (cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, n: number, r: number, se = (_x: number, _y: number, _z: number): boolean => true): void => { f.bola(P.ovelhaLa, [rx * 0.96, ry * 0.96, rz * 0.96], [cx, cy, cz], undefined, 16); for (let i = 0; i < n; i++) { const y = 1 - ((i + 0.5) / n) * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996; if (se(Math.cos(a) * q, y, Math.sin(a) * q)) f.bola(i % 5 === 0 ? P.ovelhaLaSombra : P.ovelhaLa, [r, r, r], [cx + Math.cos(a) * q * rx, cy + y * ry, cz + Math.sin(a) * q * rz], undefined, 9); } };
    la(0, -0.46, -0.02, 0.27, 0.22, 0.24, 34, 0.095);
    if (!rara) la(0, 0.2, 0.0, 0.2, 0.12, 0.18, 18, 0.085, (_x, y, z) => y > -0.5 || z < 0);
    for (const s of [-1, 1]) { f.rolo(P.ovelhaCara, [[s * 0.2, 0.08, 0.03], [s * 0.33, 0.06, 0.05], [s * 0.42, -0.04, 0.07]], 0.05, 0.058, 8, 10); f.bola(P.ovelhaFocinho, [0.05, 0.03, 0.02], [s * 0.37, 0.0, 0.115], [0, 0, -s * 0.7], 10); f.rolo(P.ovelhaCara, [[s * 0.12, -0.64, 0.04], [s * 0.125, -0.75, 0.05]], 0.055, 0.05, 4, 10); f.bola(P.ovelhaCasco, [0.066, 0.05, 0.075], [s * 0.126, -0.795, 0.06], undefined, 12); }
    rosto(f, C, R, { ax: 0.46, ay: 0.08, tam: 0.05, blush: P.ovelhaFocinho, by: -0.26, bx: 0.86 }); for (const s of [-1, 1]) risco(f, C, R, P.ovelhaCasco, [[s * 0.64, 0.22], [s * 0.8, 0.34]], 0.009, 0.004, 0.012);
    // os óculos redondos e a fita métrica no pescoço
    for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.46, 0.08, 0.035); f.peca(new THREE.TorusGeometry(0.092, 0.012, 6, 22), P.ovelhaOculos, q.onde, q.giro); } f.tubo(P.ovelhaOculos, [[-0.045, 0.04, 0.33], [0, 0.055, 0.34], [0.045, 0.04, 0.33]], 0.011, 6, 5);
    f.tubo(P.ovelhaFita, [[-0.15, -0.6, 0.28], [-0.17, -0.42, 0.31], [-0.13, -0.29, 0.2], [0, -0.26, 0.12], [0.13, -0.29, 0.2], [0.17, -0.42, 0.31], [0.15, -0.54, 0.3]], 0.026, 26, 7); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) f.peca(new THREE.BoxGeometry(0.036, 0.008, 0.014), P.ovelhaCasco, [s * 0.16, -0.42 - i * 0.04, 0.334 - i * 0.004]);
    if (!rara) { lacinho(f, P.lojaToldo, [0.13, 0.3, 0.12], 0.15, -0.3); return { topo: 0.38 }; }
    // de lambreta: o capacete, os óculos de aviador na testa e o lenço
    f.peca(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55).rotateX(-0.34), P.chaveiroCapacete, [0, 0.03, 0.03], O, [0.3, 0.31, 0.3]); f.tubo(P.chaveiroNeve, [[0, 0.33, -0.12], [0, 0.345, 0.05], [0, 0.29, 0.2]], 0.026, 10, 7);
    for (const s of [-1, 1]) { const q = naCasca([0, 0.03, 0.03], [0.3, 0.31, 0.3], s * 0.34, 0.6, 0.02); f.peca(new THREE.TorusGeometry(0.076, 0.022, 7, 20), P.ovelhaOculos, q.onde, q.giro); f.bola(P.chaveiroGelo, [0.066, 0.066, 0.022], q.onde, q.giro, 14); } f.tubo(P.ovelhaCasco, [[-0.31, 0.12, 0.05], [-0.23, 0.2, 0.2], [0, 0.235, 0.27], [0.23, 0.2, 0.2], [0.31, 0.12, 0.05]], 0.02, 18, 6);
    f.rolo(P.lojaToldo, [[0.12, -0.27, 0.0], [0.34, -0.22, -0.12], [0.52, -0.3, -0.2]], 0.05, 0.062, 9, 9); f.rolo(P.kittyLacoRosa, [[0.12, -0.3, -0.03], [0.3, -0.33, -0.16], [0.44, -0.44, -0.2]], 0.042, 0.05, 8, 9);
    return { topo: 0.36 };
  },

  gina: (f, rara) => {
    const C: P3 = [0, 0, 0.03], R: P3 = [0.235, 0.22, 0.23], G = P.girafaPelo; f.bola(G, R, C, undefined, 22); f.bola(P.girafaClaro, [0.165, 0.125, 0.165], [0, -0.105, 0.2], undefined, 18); for (const s of [-1, 1]) f.bola(P.girafaCasco, [0.013, 0.017, 0.009], [s * 0.055, -0.07, 0.355], undefined, 6); f.tubo(P.girafaCasco, [[-0.07, -0.145, 0.34], [0, -0.17, 0.358], [0.07, -0.145, 0.34]], 0.0085, 8, 5);
    rosto(f, C, R, { ax: 0.62, ay: 0.12, tam: 0.05, by: -0.3, bx: 0.98 }); for (const s of [-1, 1]) for (const k of [0, 1]) risco(f, C, R, P.girafaCasco, [[s * (0.76 + k * 0.06), 0.26 - k * 0.1], [s * (0.94 + k * 0.08), 0.36 - k * 0.12]], 0.0085, 0.004, 0.014);
    for (const s of [-1, 1]) { f.bola(G, [0.115, 0.055, 0.035], [s * 0.3, 0.06, 0.0], [0, s * -0.2, s * 0.25], 14); f.bola(P.girafaClaro, [0.075, 0.032, 0.022], [s * 0.305, 0.06, 0.022], [0, s * -0.2, s * 0.25], 10); }
    // o pescoço comprido, a crina e as manchas
    f.rolo(G, [[0, -0.6, -0.03], [0, -0.36, -0.03], [0, -0.1, 0.0]], 0.135, 0.105, 10, 16); f.tubo(P.girafaCrina, [[0, 0.17, -0.18], [0, -0.05, -0.215], [0, -0.3, -0.165], [0, -0.52, -0.17]], 0.035, 14, 7); f.bola(G, [0.235, 0.195, 0.2], [0, -0.68, -0.02], undefined, 20);
    for (const [x, y, z, r] of [[-0.09, -0.27, 0.06, 0.042], [0.07, -0.33, 0.082, 0.038], [-0.04, -0.4, 0.095, 0.034], [0.1, -0.47, 0.055, 0.036], [-0.17, -0.63, 0.115, 0.05], [0.17, -0.68, 0.12, 0.052], [-0.2, -0.75, 0.03, 0.045], [0.06, -0.76, 0.17, 0.042], [0.22, -0.6, 0.0, 0.04], [-0.07, -0.72, 0.18, 0.036]] as const) { const d = Math.hypot(x, z + 0.03) || 1; f.bola(P.girafaMancha, [r, r * 1.1, 0.016], [x, y, z], [0, Math.atan2(x / d, (z + 0.03) / d), 0], 8); }
    for (const s of [-1, 1]) { f.rolo(G, [[s * 0.11, -0.79, 0.03], [s * 0.115, -0.9, 0.03]], 0.055, 0.05, 4, 10); f.bola(P.girafaCasco, [0.062, 0.045, 0.066], [s * 0.116, -0.945, 0.04], undefined, 12); }
    // o quepe de porteira e a gravata-borboleta
    for (const s of [-1, 1]) { f.rolo(G, [[s * 0.1, 0.16, -0.05], [s * 0.125, 0.33, -0.06]], 0.028, 0.026, 5, 8); f.bola(P.girafaCrina, [0.045, 0.045, 0.045], [s * 0.127, 0.365, -0.06], undefined, 10); }
    f.torno(P.portaoFerro, [[0.17, 0], [0.18, 0.01], [0.178, 0.055], [0.215, 0.11], [0.19, 0.145], [0.0001, 0.155]], 24, [0, 0.145, 0.06], [0.05, 0, 0]); f.torno(P.gold, [[0.181, 0], [0.188, 0.004], [0.187, 0.03], [0.18, 0.034]], 24, [0, 0.16, 0.06], [0.05, 0, 0]); f.bola(P.portaoFerro, [0.15, 0.018, 0.1], [0, 0.145, 0.22], [0.3, 0, 0], 14); f.chapa(P.gold, estrela(0.04), 0.02, 0.004, [0, 0.235, 0.255], [-0.3, 0, 0]);
    lacinho(f, P.gravataBorboleta, [0, -0.5, 0.115], 0.16);
    if (rara) { // o carimbo de sócio, e o selo carimbado
      f.rolo(G, [[-0.19, -0.6, 0.05], [-0.3, -0.56, 0.16], [-0.33, -0.48, 0.24]], 0.05, 0.05, 7, 10); f.torno(P.girafaCrina, [[0.0001, 0], [0.09, 0], [0.09, 0.05], [0.035, 0.075], [0.03, 0.14], [0.052, 0.17], [0.04, 0.21], [0.0001, 0.225]], 18, [-0.33, -0.56, 0.27]); f.torno(P.gravataBorboleta, [[0.0001, -0.012], [0.08, -0.012], [0.082, 0], [0.0001, 0]], 18, [-0.33, -0.56, 0.27]);
      f.torno(P.chaveiroNeve, [[0.0001, 0], [0.155, 0], [0.155, 0.02], [0.0001, 0.02]], 26, [0.29, -0.62, 0.22], [Math.PI / 2 - 0.15, 0, -0.2]); f.peca(new THREE.TorusGeometry(0.125, 0.012, 5, 26), P.gravataBorboleta, [0.292, -0.617, 0.244], [-0.15, 0, 0]); f.chapa(P.gravataBorboleta, coracao(0.066), 0.02, 0.004, [0.292, -0.617, 0.244], [-0.15, 0, 0.2]);
    }
    return { topo: 0.3 };
  },

  gatito: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.4, 0.34, 0.33], cr = P.gatitoCreme, ca = P.gatitoCaramelo, ch = P.gatitoChocolate;
    // a pelúcia de retalhos: caramelo de um lado, chocolate do outro, a máscara creme no meio
    f.peca(new THREE.SphereGeometry(1, 40, 26), (x, y, z) => { const a = x / R[0], b = y / R[1]; if (z > 0 && Math.abs(a) < 0.16 + Math.max(0, 0.3 - b) * 0.75) return cr; if (b < -0.4647) return cr; return x > 0 ? ca : b > 0 ? ch : cr; }, C, O, R);
    for (const s of [-1, 1]) { const cor = s > 0 ? ca : ch; f.peca(new THREE.ConeGeometry(0.135, 0.24, 14), cor, [s * 0.245, 0.31, 0], [0, 0, -s * 0.32], [1, 1, 0.6]); f.peca(new THREE.ConeGeometry(0.085, 0.16, 12), P.lunaOrelhaDentro, [s * 0.24, 0.295, 0.055], [0.05, 0, -s * 0.32], [1, 1, 0.4]); f.bola(cr, [0.1, 0.08, 0.075], [s * 0.068, -0.12, 0.29], undefined, 14); for (const k of [0, 1, 2]) f.tubo(P.gatitoBordado, [[s * 0.25, -0.08 - k * 0.045, 0.27], [s * 0.4, -0.055 - k * 0.065, 0.22]], 0.0075, 4, 4); }
    f.bola(P.gatitoBordado, [0.044, 0.03, 0.026], [0, -0.075, 0.362], undefined, 12); f.bola(P.gatitoLingua, [0.044, 0.062, 0.02], [0, -0.215, 0.335], [0.15, 0, 0], 12); f.tubo(P.gatitoBordado, [[-0.1, -0.15, 0.335], [-0.05, -0.182, 0.355], [0, -0.145, 0.365], [0.05, -0.182, 0.355], [0.1, -0.15, 0.335]], 0.0095, 14, 5);
    rosto(f, C, R, { ax: 0.5, ay: 0.08, tam: 0.054, by: -0.22, bx: 0.88 });
    // a costura no alto da cabeça e o corpinho sentado
    for (let i = 0; i < 6; i++) { const q = naCasca(C, R, 0, 0.78 + i * 0.17, 0.003); f.bola(P.gatitoBordado, [0.024, 0.0065, 0.006], q.onde, q.giro, 6); }
    f.bola(cr, [0.225, 0.22, 0.19], [0, -0.47, 0], undefined, 20); f.bola(ca, [0.13, 0.15, 0.1], [0.13, -0.5, -0.09], undefined, 14); f.rolo(ca, [[0.14, -0.6, -0.12], [0.33, -0.6, -0.12], [0.4, -0.42, -0.1], [0.36, -0.28, -0.08]], 0.048, 0.052, 12, 10);
    for (const s of [-1, 1]) { f.bola(cr, [0.07, 0.14, 0.075], [s * 0.115, -0.5, 0.135], [-0.15, 0, s * 0.08], 12); f.bola(s > 0 ? cr : ch, [0.085, 0.066, 0.115], [s * 0.135, -0.66, 0.13], undefined, 14); }
    if (!rara) { anel(f, P.gatitosAzul, 0.18, 0.032, [0, -0.325, 0.01], [0.08, 0, 0], 0.9); f.bola(P.gatoSino, [0.055, 0.055, 0.055], [0, -0.385, 0.185], undefined, 14); f.bola(P.gatitoBordado, [0.012, 0.016, 0.01], [0, -0.405, 0.236], undefined, 6); return { topo: 0.33 }; }
    // o professor: os óculos, o capelo e a apostila
    for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.5, 0.08, 0.034); f.peca(new THREE.TorusGeometry(0.096, 0.014, 6, 22), P.gatitoOculos, q.onde, q.giro); } f.tubo(P.gatitoOculos, [[-0.09, 0.045, 0.36], [0, 0.065, 0.375], [0.09, 0.045, 0.36]], 0.012, 6, 5);
    f.torno(P.gatitosAzulEscuro, [[0.17, 0], [0.18, 0.01], [0.16, 0.1], [0.0001, 0.11]], 20, [0, 0.295, 0]); f.chapa(P.gatitosAzulEscuro, caixinha(0.42, 0.42, 0.02), 0.035, 0.008, [0, 0.42, 0], [Math.PI / 2, 0, Math.PI / 4]); f.bola(P.gatitosAmarelo, [0.026, 0.018, 0.026], [0, 0.445, 0], undefined, 8); f.tubo(P.gatitosAmarelo, [[0, 0.447, 0], [-0.13, 0.446, 0.12], [-0.17, 0.42, 0.16], [-0.175, 0.31, 0.17]], 0.011, 12, 5); f.torno(P.gatitosAmarelo, [[0.012, 0], [0.03, -0.09], [0.0001, -0.09]], 10, [-0.175, 0.32, 0.17]);
    f.chapa(P.gatitosAzul, caixinha(0.28, 0.21, 0.014), 0.05, 0.006, [0, -0.5, 0.25], [-0.25, 0, 0]); f.chapa(P.chaveiroNeve, caixinha(0.262, 0.195, 0.01), 0.036, 0.003, [0.012, -0.5, 0.248], [-0.25, 0, 0]); f.chapa(P.gatitosAmarelo, estrela(0.055), 0.066, 0.004, [0, -0.5, 0.25], [-0.25, 0, 0]); for (const s of [-1, 1]) f.bola(cr, [0.055, 0.05, 0.05], [s * 0.15, -0.53, 0.25], undefined, 10);
    return { topo: 0.44 };
  },

  flynn: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.34, 0.295, 0.28]; f.bola(P.flynnPelo, R, C, undefined, 26);
    for (const s of [-1, 1]) { f.bola(P.flynnPeloClaro, [0.17, 0.125, 0.12], [s * 0.17, -0.12, 0.155], [0, s * 0.3, -s * 0.35], 16); f.peca(new THREE.ConeGeometry(0.062, 0.15, 10), P.flynnPeloClaro, [s * 0.335, -0.12, 0.06], [0, 0, -s * 1.9], [1, 1, 0.7]); f.peca(new THREE.ConeGeometry(0.125, 0.27, 14), (_x, y) => (y > 0.36 ? P.flynnPeloEscuro : P.flynnPelo), [s * 0.2, 0.31, -0.02], [0, 0, -s * 0.22], [1, 1, 0.6]); f.peca(new THREE.ConeGeometry(0.075, 0.17, 12), P.flynnOrelhaDentro, [s * 0.197, 0.285, 0.035], [0.06, 0, -s * 0.22], [1, 1, 0.4]); }
    f.bola(P.flynnPeloClaro, [0.115, 0.085, 0.15], [0, -0.11, 0.27], undefined, 16); f.bola(P.flynnNariz, [0.042, 0.032, 0.03], [0, -0.062, 0.415], undefined, 12); f.tubo(P.flynnNariz, [[-0.06, -0.15, 0.385], [0, -0.168, 0.4], [0.075, -0.13, 0.375]], 0.0095, 8, 5);
    rosto(f, C, R, { ax: 0.5, ay: 0.09, tam: 0.05, olho: P.flynnPupila, blush: P.flynnBochecha, by: -0.16, bx: 0.98 }); for (const s of [-1, 1]) risco(f, C, R, P.flynnPeloEscuro, [[s * 0.34, 0.32], [s * 0.52, 0.38], [s * 0.68, 0.34]], 0.013, 0.008);
    // a testeira de atleta
    f.torno((_x, y) => (Math.abs(y - 0.165) < 0.014 ? P.gatitosAmarelo : P.gatitosAzul), [[0.3, -0.045], [0.317, -0.035], [0.317, -0.014], [0.317, 0.014], [0.305, 0.035], [0.288, 0.045]], 30, [0, 0.165, 0], O, [1, 1, 0.84]);
    // a regata, o short, o apito e os tênis
    f.bola(P.flynnPelo, [0.17, 0.2, 0.14], [0, -0.44, 0], undefined, 18); f.torno(P.gatitosAzul, [[0.0001, -0.16], [0.182, -0.15], [0.185, 0.02], [0.14, 0.11], [0.0001, 0.12]], 24, [0, -0.41, 0], O, [1, 1, 0.84]); anel(f, P.gatitosAmarelo, 0.186, 0.012, [0, -0.545, 0], O, 0.84); f.chapa(P.gatitosBranco, estrela(0.066), 0.02, 0.004, [0, -0.44, 0.157]);
    for (const s of [-1, 1]) { f.torno(P.gatitosAzulEscuro, [[0.0001, -0.1], [0.105, -0.1], [0.1, 0.03], [0.0001, 0.04]], 16, [s * 0.082, -0.59, 0]); anel(f, P.gatitosAmarelo, 0.105, 0.0105, [s * 0.082, -0.68, 0], O, 1, 18); f.rolo(P.flynnPelo, [[s * 0.085, -0.68, 0.01], [s * 0.09, -0.78, 0.01]], 0.046, 0.045, 4, 10); anel(f, P.gatitosBranco, 0.043, 0.02, [s * 0.09, -0.785, 0.01], O, 1, 14); f.bola(P.gatitosBranco, [0.07, 0.06, 0.105], [s * 0.092, -0.845, 0.045], undefined, 14); f.bola(P.flynnTenisFaixa, [0.073, 0.018, 0.075], [s * 0.092, -0.845, 0.06], undefined, 12); }
    f.tubo(P.flynnCordao, [[-0.1, -0.3, 0.06], [-0.05, -0.34, 0.15], [0.0, -0.37, 0.165], [0.05, -0.34, 0.15], [0.1, -0.3, 0.06]], 0.0095, 12, 5); f.bola(P.flynnApito, [0.034, 0.026, 0.026], [0.0, -0.385, 0.178], undefined, 10);
    f.rolo(P.flynnPelo, [[-0.06, -0.6, -0.12], [-0.26, -0.62, -0.2], [-0.4, -0.46, -0.2]], 0.07, 0.1, 10, 12); f.bola(P.flynnPeloClaro, [0.088, 0.13, 0.085], [-0.425, -0.385, -0.2], [0, 0, 0.25], 14);
    f.rolo(P.flynnPelo, [[-0.165, -0.35, 0.02], [-0.25, -0.44, 0.06], [-0.24, -0.52, 0.13]], 0.05, 0.05, 7, 10);
    if (!rara) { f.rolo(P.flynnPelo, [[0.165, -0.35, 0.02], [0.25, -0.44, 0.06], [0.24, -0.52, 0.13]], 0.05, 0.05, 7, 10); return { topo: 0.3 }; }
    f.rolo(P.flynnPelo, [[0.165, -0.35, 0.02], [0.32, -0.35, 0.1], [0.39, -0.2, 0.15]], 0.05, 0.05, 8, 10); f.rolo(P.flynnPelo, [[0.392, -0.2, 0.15], [0.412, -0.08, 0.15]], 0.024, 0.02, 3, 8);
    const X: P3 = [0.42, 0.09, 0.15]; f.bola(P.laranja, [0.165, 0.165, 0.165], X, undefined, 22); for (const g of [[0, 0, 0.3], [0, Math.PI / 2, 0.3], [Math.PI / 2, 0.2, 0]] as const) f.peca(new THREE.TorusGeometry(0.1655, 0.0068, 5, 34), P.flynnNariz, X, g as P3); for (const s of [-1, 1]) f.peca(new THREE.TorusGeometry(0.13, 0.0068, 5, 28), P.flynnNariz, [X[0] + s * 0.103 * Math.cos(0.3), X[1] + s * 0.103 * Math.sin(0.3), X[2]], [0, Math.PI / 2, 0.3]);
    for (const [a, b] of [[0.9, 1.7], [2.5, 3.2]] as const) f.peca(new THREE.TorusGeometry(0.22, 0.01, 5, 12, b - a), P.chaveiroNeve, X, [0.5, 0, a]);
    return { topo: 0.3 };
  },

  valentina: (f, rara) => {
    const C: P3 = [0.02, 0, 0.08], R: P3 = [0.21, 0.2, 0.2], pk = P.valentinaPena; f.bola(pk, R, C, undefined, 22);
    // o bico de flamingo: a base clara e a ponta preta, caindo
    f.rolo(P.valentinaBico, [[0.02, -0.03, 0.24], [0.02, -0.05, 0.36], [0.02, -0.12, 0.42]], 0.072, 0.055, 8, 12); f.rolo(P.valentinaBicoPonta, [[0.02, -0.105, 0.415], [0.02, -0.175, 0.405]], 0.056, 0.03, 5, 12);
    if (!rara) { rosto(f, C, R, { ax: 0.72, ay: 0.14, tam: 0.05, olho: P.valentinaPupila, blush: P.valentinaBochecha, by: -0.24, bx: 1.02 }); for (const s of [-1, 1]) for (const k of [0, 1, 2]) risco(f, C, R, P.valentinaDelineado, [[s * (0.72 + k * 0.11), 0.42 - k * 0.09], [s * (0.76 + k * 0.17), 0.6 - k * 0.12]], 0.0095, 0.004, 0.012); }
    // o pescoço em S, o corpo de ovo com as asas e a cauda, e a perna só
    f.tubo(pk, [[0.02, -0.08, -0.02], [-0.06, -0.19, -0.1], [-0.02, -0.33, -0.06], [0.06, -0.43, 0.06], [0.02, -0.52, 0.03]], 0.066, 26, 12, 0.09); f.bola(pk, [0.225, 0.195, 0.27], [0, -0.58, -0.05], [-0.16, 0, 0], 22);
    for (const s of [-1, 1]) { f.bola(P.valentinaPenaForte, [0.06, 0.13, 0.21], [s * 0.2, -0.56, -0.07], [-0.25, 0, s * 0.12], 14); for (let i = 0; i < 3; i++) f.bola(P.valentinaPenaPonta, [0.026, 0.035, 0.085], [s * 0.212, -0.6 - i * 0.035, -0.24 + i * 0.02], [-0.4, 0, 0], 8); } for (let i = -1; i <= 1; i++) f.bola(P.valentinaPenaClara, [0.055, 0.045, 0.12], [i * 0.07, -0.5, -0.32], [0.6, i * 0.35, 0], 10);
    f.tubo(P.valentinaPerna, [[0.05, -0.72, 0.0], [0.045, -0.87, 0.02], [0.05, -1.0, 0.0]], 0.023, 8, 8); f.bola(P.valentinaPenaForte, [0.036, 0.036, 0.036], [0.045, -0.87, 0.02], undefined, 10); f.bola(P.valentinaPerna, [0.08, 0.02, 0.1], [0.05, -1.01, 0.045], undefined, 12); f.tubo(P.valentinaPerna, [[-0.06, -0.72, 0.02], [-0.075, -0.84, 0.1], [-0.02, -0.8, 0.0]], 0.022, 10, 8);
    // as pérolas; na rara, os óculos gatinho, o chapelão e a polaroid
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; f.bola(P.valentinaPerola, [0.026, 0.026, 0.026], [0.045 + Math.cos(a) * 0.105, -0.42 - Math.sin(a) * 0.02, 0.04 + Math.sin(a) * 0.105], undefined, 8); }
    if (!rara) { f.bola(P.valentinaPenaForte, [0.05, 0.07, 0.05], [0.0, 0.2, 0.02], [-0.5, 0, 0.3], 10); f.bola(pk, [0.04, 0.075, 0.04], [0.05, 0.215, 0.0], [-0.6, 0, -0.3], 10); lacinho(f, P.gatitosAzul, [0.02, -0.48, 0.17], 0.13); return { topo: 0.2 }; }
    for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.62, 0.14, 0.03), o = new THREE.Shape(); o.moveTo(-0.085, 0.02); o.quadraticCurveTo(-0.08, -0.07, 0, -0.066); o.quadraticCurveTo(0.085, -0.06, 0.09, 0.02); o.lineTo(0.125, 0.092); o.quadraticCurveTo(0.03, 0.06, -0.085, 0.045); o.closePath(); const g = (k: number, gr: number): THREE.BufferGeometry => new THREE.ExtrudeGeometry(o, { depth: gr, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, -gr / 2).scale(k, k, 1).rotateY(s < 0 ? Math.PI : 0); f.peca(g(1.08, 0.02), P.valentinaOuro, q.onde, q.giro); f.peca(g(0.84, 0.034), P.valentinaLente, q.onde, q.giro); }
    f.tubo(P.valentinaOuro, [[-0.04, 0.03, 0.29], [0.02, 0.045, 0.305], [0.08, 0.03, 0.29]], 0.011, 5, 5);
    f.torno(P.valentinaPerola, [[0.0001, 0.17], [0.12, 0.165], [0.155, 0.12], [0.165, 0.03], [0.34, 0.0], [0.345, -0.014], [0.16, 0.0], [0.0001, 0.0]].reverse() as Array<[number, number]>, 30, [0.02, 0.135, 0.05], [-0.12, 0, 0.08]); f.torno(P.valentinaPenaPonta, [[0.165, 0], [0.174, 0.004], [0.166, 0.05], [0.158, 0.054]], 28, [0.018, 0.165, 0.048], [-0.12, 0, 0.08]);
    f.chapa(P.valentinaPerola, caixinha(0.19, 0.22, 0.012), 0.02, 0.004, [0.25, -0.52, 0.13], [0, 0.1, -0.22]); f.chapa(P.chaveiroGelo, caixinha(0.15, 0.145, 0.006), 0.028, 0.003, [0.255, -0.498, 0.13], [0, 0.1, -0.22]); f.chapa(P.valentinaPenaForte, coracao(0.044), 0.036, 0.004, [0.255, -0.498, 0.13], [0, 0.1, -0.22]);
    return { topo: 0.29 };
  },

  'tia-liz': (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.33, 0.3, 0.285]; f.bola(P.lizPelo, R, C, undefined, 26); for (const s of [-1, 1]) { f.bola(P.lizPelo, [0.1, 0.1, 0.06], [s * 0.27, 0.22, 0], undefined, 14); f.bola(P.lizOrelhaDentro, [0.062, 0.062, 0.03], [s * 0.272, 0.222, 0.045], undefined, 12); f.peca(new THREE.TorusGeometry(0.052, 0.012, 6, 16), P.lizOuro, [s * 0.345, -0.13, 0.06], [0, s * 0.6, 0]); }
    f.bola(P.lizFocinho, [0.145, 0.105, 0.115], [0, -0.105, 0.225], undefined, 18); f.bola(P.lizNariz, [0.048, 0.034, 0.03], [0, -0.055, 0.335], undefined, 12); f.bola(P.lizBoca, [0.058, 0.04, 0.02], [0, -0.148, 0.325], [0.2, 0, 0], 12); f.bola(P.lizLingua, [0.036, 0.018, 0.014], [0, -0.165, 0.335], [0.2, 0, 0], 10);
    rosto(f, C, R, { ax: 0.5, ay: 0.07, tam: 0.05, olho: P.lizOlho, blush: P.lizBochecha, by: -0.18, bx: 0.94 }); for (const s of [-1, 1]) for (const k of [0, 1]) risco(f, C, R, P.lizOlho, [[s * (0.62 + k * 0.05), 0.22 - k * 0.09], [s * (0.76 + k * 0.08), 0.32 - k * 0.11]], 0.0085, 0.004, 0.012);
    // os cachos loiros: o topete e as molinhas dos lados
    let n = 0; const m = (x: number, y: number, z: number, r: number): void => { f.bola(n % 3 === 0 ? P.lizCabeloLuz : P.lizCabelo, [r, r, r], [x, y, z], undefined, 9); n++; };
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.3; m(Math.sin(a) * 0.285, 0.18 + Math.cos(a) * 0.12, 0.13 - Math.abs(a) * 0.05, 0.078); } for (let i = 0; i < 8; i++) { const a = (i / 7 - 0.5) * 2.4; m(Math.sin(a) * 0.22, 0.27 + Math.cos(a) * 0.06, -0.02, 0.09); } for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8 - 0.5) * 2.5; m(Math.sin(a) * 0.3, 0.09, Math.cos(a) * 0.27, 0.085); } for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6 - 0.5) * 2.2; m(Math.sin(a) * 0.29, -0.08, Math.cos(a) * 0.26, 0.082); }
    // a blusa verde, o avental com a fita da Venezuela, a calça e os tamancos
    f.bola(P.lizBlusa, [0.235, 0.24, 0.2], [0, -0.45, 0], undefined, 22); f.torno(P.lizCalca, [[0.0001, -0.12], [0.2, -0.12], [0.225, 0], [0.0001, 0.02]], 22, [0, -0.62, 0], O, [1, 1, 0.86]); f.torno(P.lizAvental, [[0.0001, -0.24], [0.2, -0.235], [0.215, -0.1], [0.185, 0.02], [0.12, 0.1], [0.0001, 0.12]], 26, [0, -0.5, 0.055], O, [1, 1, 0.88]);
    [P.venezuelaAmarelo, P.venezuelaAzul, P.venezuelaVermelho].forEach((c, i) => anel(f, c, 0.206 - i * 0.002, 0.0125, [0, -0.675 - i * 0.021, 0.055], O, 0.9)); f.chapa(P.lizAventalBolso, caixinha(0.14, 0.09, 0.02), 0.02, 0.005, [0, -0.565, 0.24]); f.chapa(P.venezuelaVermelho, coracao(0.03), 0.028, 0.004, [0, -0.565, 0.243]);
    for (const s of [-1, 1]) { f.bola(P.lizTamanco, [0.085, 0.062, 0.115], [s * 0.115, -0.785, 0.05], undefined, 14); f.bola(P.lizTamancoSola, [0.088, 0.022, 0.118], [s * 0.115, -0.83, 0.05], undefined, 12); f.bola(P.lizBlusa, [0.085, 0.09, 0.08], [s * 0.225, -0.37, 0.02], undefined, 12); }
    if (!rara) { for (const s of [-1, 1]) { f.rolo(P.lizPelo, [[s * 0.24, -0.4, 0.04], [s * 0.3, -0.5, 0.07], [s * 0.22, -0.56, 0.15]], 0.056, 0.052, 8, 10); f.bola(P.lizUnha, [0.016, 0.016, 0.012], [s * 0.19, -0.565, 0.2], undefined, 6); } return { topo: 0.4 }; }
    // servindo a sopita: o caldeirãozinho fumegando
    f.torno(P.venezuelaVermelho, [[0.0001, 0], [0.15, 0], [0.185, 0.07], [0.185, 0.16], [0.205, 0.17], [0.2, 0.185], [0.17, 0.18], [0.0001, 0.16]], 26, [0, -0.56, 0.32]); f.torno(P.chaveiroSopa, [[0.0001, 0], [0.172, 0], [0.0001, 0.02]].reverse() as Array<[number, number]>, 22, [0, -0.395, 0.32]); for (const [x, z, c] of [[-0.06, 0.03, P.kittyFolha], [0.07, 0.05, P.chaveiroFita], [0.02, -0.06, P.laranja], [-0.09, -0.05, P.chaveiroFita], [0.09, -0.04, P.kittyFolha]] as const) f.bola(c, [0.032, 0.02, 0.032], [x, -0.385, 0.32 + z], undefined, 8);
    for (const s of [-1, 1]) { f.peca(new THREE.TorusGeometry(0.042, 0.015, 6, 14), P.lizNariz, [s * 0.215, -0.42, 0.32], [0, 0, 0]); f.rolo(P.lizPelo, [[s * 0.24, -0.4, 0.04], [s * 0.32, -0.46, 0.16], [s * 0.235, -0.45, 0.28]], 0.056, 0.052, 9, 10); } f.tubo(P.girafaCrina, [[0.06, -0.4, 0.3], [0.13, -0.28, 0.34], [0.17, -0.2, 0.37]], 0.016, 6, 7);
    f.tubo(P.chaveiroNeve, [[-0.06, -0.34, 0.36], [-0.1, -0.28, 0.38], [-0.055, -0.23, 0.4], [-0.09, -0.17, 0.42]], 0.012, 14, 5, 0.004);
    return { topo: 0.4 };
  },

  luna: (f, rara) => {
    coelhinha(f, 'luna', rara); if (!rara) return { topo: 0.27, z: -0.05 };
    const s = new THREE.Shape(), g0 = 0.42, [sx, sy] = [0.344, 0.491], d = 0.22, r2 = Math.hypot(sx - d, sy), w = Math.atan2(sy, sx - d), u = Math.atan2(sy, sx); s.absarc(0, 0, 0.6, u, Math.PI * 2 - u, false); s.absarc(d, 0, r2, Math.PI * 2 - w, w, true); s.closePath(); f.chapa(P.chaveiroLuaCheia, s, 0.12, 0.03, [0, -0.2, -0.2], [0, 0, g0], undefined, 24); for (const [x, y, r] of [[-0.4, -0.05, 0.05], [-0.42, -0.35, 0.035], [-0.27, -0.54, 0.045]] as const) f.bola(P.lunaLua, [r, r, 0.015], [x, y - 0.02, -0.135], undefined, 12);
    return { topo: 0.36, z: -0.2, extra: (r) => halos(r, P.chaveiroLuaCheia, [[-0.36, -0.3, -0.1, 0.9]], 'halo') };
  },
  sol: (f, rara) => {
    coelhinha(f, 'sol', rara); if (!rara) return { topo: 0.27, z: -0.05 };
    const n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, l = i % 2 ? 0.17 : 0.23; f.peca(new THREE.ConeGeometry(0.075, l, 4), i % 2 ? P.chaveiroSolRaio : P.chaveiroSolMiolo, [Math.sin(a) * (0.47 + l / 2), -0.17 + Math.cos(a) * (0.47 + l / 2), -0.2], [0, 0, -a], [1, 1, 0.5]); }
    f.torno(P.chaveiroSolMiolo, [[0.0001, -0.05], [0.46, -0.05], [0.49, 0], [0.46, 0.05], [0.0001, 0.06]], 40, [0, -0.17, -0.2], [Math.PI / 2, 0, 0]); f.peca(new THREE.TorusGeometry(0.4, 0.016, 5, 40), P.chaveiroSolRaio, [0, -0.17, -0.142]);
    return { topo: 0.52, z: -0.2, extra: (r) => halos(r, P.chaveiroSolMiolo, [[0, -0.17, -0.12, 1.3]], 'halo') };
  },
  estrella: (f, rara) => {
    coelhinha(f, 'estrella', rara); if (!rara) return { topo: 0.28, z: 0 };
    f.chapa(P.chaveiroEstrelona, estrela(0.74, 0.56), 0.12, 0.035, [0, -0.2, -0.2]); f.chapa(P.chaveiroLuaCheia, estrela(0.56, 0.56), 0.15, 0.02, [0, -0.2, -0.2]);
    return { topo: 0.53, z: -0.2, extra: (r) => halos(r, P.chaveiroEstrelona, [[0, 0.44, -0.1, 0.34], [-0.62, 0.02, -0.1, 0.26], [0.62, 0.02, -0.1, 0.26], [0, -0.2, -0.12, 1.1]], 'halo') };
  },

  aquino: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.31, 0.3]; f.bola(P.ursaoPelo, R, C, undefined, 26); for (const s of [-1, 1]) { f.bola(P.ursaoPelo, [0.1, 0.1, 0.06], [s * 0.27, 0.235, 0], undefined, 14); f.bola(P.ursaoPeloClaro, [0.06, 0.06, 0.03], [s * 0.272, 0.237, 0.045], undefined, 12); for (let i = 0; i < 4; i++) f.bola(P.ursaoPrata, [0.055, 0.058, 0.055], [s * (0.33 - i * 0.022), 0.02 - i * 0.07, 0.07 + i * 0.03], undefined, 9); }
    f.bola(P.ursaoFocinho, [0.165, 0.12, 0.13], [0, -0.1, 0.235], undefined, 18); f.bola(P.ursaoNariz, [0.062, 0.044, 0.038], [0, -0.035, 0.35], undefined, 14); f.bola(0xffffff, [0.018, 0.01, 0.008], [-0.02, -0.013, 0.382], undefined, 6); for (const s of [-1, 1]) f.tubo(P.ursaoNariz, [[0, -0.075, 0.362], [s * 0.03, -0.12, 0.36], [s * 0.085, -0.108, 0.34]], 0.0095, 8, 5);
    rosto(f, C, R, { ax: 0.48, ay: 0.12, tam: 0.046, by: -0.12, bx: 0.94 }); for (const s of [-1, 1]) risco(f, C, R, P.ursaoPrata, [[s * 0.3, 0.38], [s * 0.48, 0.45], [s * 0.66, 0.4]], 0.022, 0.014);
    // o terno: o paletó, o colete, a camisa e a gravata com o prendedor de peixe
    f.bola(P.ursaoTerno, [0.29, 0.265, 0.235], [0, -0.47, 0], undefined, 24); f.bola(P.ursaoColete, [0.16, 0.225, 0.12], [0, -0.475, 0.135], undefined, 18); const V = new THREE.Shape(); V.moveTo(-0.1, 0.06); V.lineTo(0.1, 0.06); V.lineTo(0, -0.12); V.closePath(); f.chapa(P.ursaoCamisa, V, 0.03, 0.004, [0, -0.345, 0.222], [-0.3, 0, 0]);
    for (const s of [-1, 1]) { const L = new THREE.Shape(); L.moveTo(s * 0.1, 0.1); L.lineTo(s * 0.17, 0.03); L.lineTo(s * 0.12, 0.01); L.lineTo(s * 0.135, -0.03); L.lineTo(s * 0.02, -0.2); L.closePath(); f.peca(new THREE.ExtrudeGeometry(L, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }), P.ursaoTernoLapela, [0, -0.4, 0.225], [-0.14, 0, 0]); f.rolo(P.ursaoTerno, rara ? [[s * 0.25, -0.38, 0.03], [s * 0.35, -0.48, 0.12], [s * 0.22, -0.53, 0.27]] : [[s * 0.25, -0.38, 0.03], [s * 0.34, -0.5, 0.07], [s * 0.31, -0.59, 0.12]], 0.08, 0.072, 8, 12); f.bola(P.ursaoPelo, [0.068, 0.068, 0.064], rara ? [s * 0.18, -0.545, 0.32] : [s * 0.3, -0.64, 0.145], undefined, 12); f.torno(P.ursaoTerno, [[0.0001, -0.08], [0.09, -0.08], [0.1, 0.03], [0.0001, 0.04]], 16, [s * 0.12, -0.72, 0]); f.bola(P.ursaoSapato, [0.09, 0.055, 0.125], [s * 0.125, -0.825, 0.05], undefined, 14); }
    if (!rara) { f.bola(P.ursaoGravata, [0.036, 0.032, 0.024], [0, -0.32, 0.27], undefined, 10); const g = new THREE.Shape(); g.moveTo(-0.022, 0); g.lineTo(0.022, 0); g.lineTo(0.048, -0.17); g.lineTo(0, -0.22); g.lineTo(-0.048, -0.17); g.closePath(); f.chapa(P.ursaoGravata, g, 0.024, 0.006, [0, -0.335, 0.27], [-0.02, 0, 0]); const y = -0.44; f.bola(P.ursaoOuro, [0.036, 0.018, 0.012], [0, y, 0.292], undefined, 10); f.peca(new THREE.ConeGeometry(0.02, 0.034, 3), P.ursaoOuro, [0.044, y, 0.292], [0, 0, Math.PI / 2], [1, 1, 0.5]); for (let i = 0; i < 2; i++) f.bola(P.ursaoOuro, [0.014, 0.014, 0.01], [0, -0.585 - i * 0.055, 0.25 - i * 0.012], undefined, 8); return { topo: 0.3 }; }
    // com o Nemésio no aquário: a água, a areia, a alga e o peixinho de óculos
    lacinho(f, P.ursaoGravata, [0, -0.33, 0.25], 0.13); const Q: P3 = [0, -0.5, 0.36];
    f.torno((_x, y) => (y < -0.605 ? P.margemAreia : P.chaveiroAquario), [[0.0001, -0.155], [0.09, -0.155], [0.165, -0.09], [0.182, 0.0], [0.16, 0.075], [0.0001, 0.08]], 28, Q); anel(f, 0xffffff, 0.135, 0.014, [Q[0], Q[1] + 0.135, Q[2]], O, 1, 26); f.torno(0xffffff, [[0.162, 0.07], [0.168, 0.075], [0.138, 0.135], [0.13, 0.132]], 28, Q);
    // (de perfil: o corpo comprido, a listra, a cauda, as barbatanas e o olho atrás do óculos redondo)
    const pz = Q[2] + 0.148; f.bola((x) => (Math.abs(x - 0.012) < 0.014 ? P.chaveiroNeve : P.chaveiroPeixinho), [0.098, 0.056, 0.05], [-0.012, -0.5, pz], undefined, 22); for (const s of [-1, 1]) f.bola(P.chaveiroPeixinho, [0.05, 0.024, 0.014], [0.112, -0.5 + s * 0.026, pz - 0.028], [0, 0.3, s * 0.65], 10); f.peca(new THREE.ConeGeometry(0.032, 0.056, 3), P.chaveiroPeixinho, [0.005, -0.44, pz - 0.005], undefined, [1.4, 1, 0.4]);
    f.bola(0xffffff, [0.022, 0.024, 0.01], [-0.062, -0.488, pz + 0.038], [0, -0.4, 0], 10); f.bola(P.chaveiroOlho, [0.013, 0.016, 0.008], [-0.066, -0.488, pz + 0.046], undefined, 8); f.peca(new THREE.TorusGeometry(0.03, 0.006, 5, 16), P.ursaoOuro, [-0.063, -0.488, pz + 0.048], [0, -0.35, 0]); f.bola(0xffffff, [0.013, 0.013, 0.01], [-0.112, -0.445, pz - 0.022], undefined, 7); f.bola(0xffffff, [0.009, 0.009, 0.008], [-0.118, -0.415, pz - 0.04], undefined, 6);
    return { topo: 0.3 };
  },
};

export const TURMA: Record<FiguraDaTurma, Monta> = { ...OS_DO_NOEL, ...AS_AMIGAS, ...A_TURMA };
