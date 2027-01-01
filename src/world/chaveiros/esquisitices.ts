import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { brilhoEmLote, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import type { FiguraEsquisita } from '../chaveirosData';
import { PRIMEIRA_LEVA } from './figuras';
import { Forja, coracao, girarRodas, lacinho, naCasca, rosto, type Bobo, type Monta, type P3 } from './forja';

/**
 * AS ESQUISITICES, o resto da coleção do avesso (`docs/O-AVESSO.md`, §11): uma coisa conhecida do jogo com UMA coisa errada. O modelo é
 * caprichado como o dos outros, de propósito: o que faz rir é estar bem feito e estar errado. Cada uma tem um MOVIMENTO BOBO só dela
 * (`Montada.bobo`), que a cintura, o quadro e o prêmio tocam.
 */
const O: P3 = [0, 0, 0], limite = THREE.MathUtils.clamp, suave = (k: number): number => { const q = limite(k, 0, 1); return q * q * (3 - 2 * q); };
/** um gesto que volta a cada `ciclo` segundos e leva `dura` (fora dele, 0 antes e 1 depois) */
const vez = (t: number, ciclo: number, dura: number): { n: number; k: number } => { const n = Math.floor(t / ciclo); return { n, k: limite((t - n * ciclo) / dura, 0, 1) }; };
const risco = (f: Forja, C: P3, R: P3, cor: number, pontos: ReadonlyArray<readonly [number, number]>, r: number, folga = 0.004): void => { f.tubo(cor, pontos.map(([a, b]) => naCasca(C, R, a, b, folga).onde), r, Math.max(6, pontos.length * 4), 5); };
function quadrado(l: number, a: number, r: number): THREE.Shape { const s = new THREE.Shape(), x = l / 2, y = a / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; }
const PINTA = (): THREE.Material => toon(0xffffff, { corPorVertice: true });
/** um pedaço que se mexe sozinho: outra forja, num grupo com nome e o pivô no lugar dele */
function solta(raiz: THREE.Group, nome: string, onde: P3, monta: (f: Forja) => void): THREE.Group { const f = new Forja(false), g = new THREE.Group(); monta(f); g.add(new THREE.Mesh(f.geometria(), PINTA())); g.name = nome; g.position.set(...onde); raiz.add(g); return g; }
const acha = (o: THREE.Object3D | null, nome: string): THREE.Object3D | null => o?.getObjectByName(nome) ?? null;
/** gira o corpo inteiro em torno de um ponto dele, e não do gancho */
const emVolta = (corpo: THREE.Object3D, y: number, giro: number): void => { corpo.rotation.z = giro; corpo.position.x = Math.sin(giro) * y; corpo.position.y = (corpo.userData.y as number) + y - Math.cos(giro) * y; };

/** o cabelo de cachos: bolinhas espalhadas numa casca, só onde `vale` deixa */
function cachos(f: Forja, C: P3, R: P3, cor: number, claro: number, n: number, r: number, vale: (x: number, y: number, z: number) => boolean): void {
  for (let i = 0; i < n; i++) { const y = 1 - ((i + 0.5) / n) * 2, a = i * 2.39996, q = Math.sqrt(1 - y * y), x = Math.cos(a) * q, z = Math.sin(a) * q; if (!vale(x, y, z)) continue; const k = r * (0.86 + ((i * 0.618) % 1) * 0.3); f.bola((i * 7) % 5 === 0 ? claro : cor, [k, k * 0.95, k], [C[0] + x * R[0], C[1] + y * R[1], C[2] + z * R[2]], undefined, 9); }
}
/** um dos dois, do peito para cima: o rosto é dele, o cabelo é do outro */
function trocado(f: Forja, quem: 'ari' | 'renan'): void {
  const C: P3 = [0, 0, 0], R: P3 = [0.24, 0.235, 0.22], ari = quem === 'ari', pele = ari ? P.esqPeleAri : P.esqPeleRenan; f.bola(pele, R, C, undefined, 24);
  for (const s of [-1, 1]) f.bola(pele, [0.038, 0.05, 0.03], [s * 0.236, -0.02, 0], undefined, 10);
  rosto(f, C, R, { ax: 0.42, ay: -0.06, tam: 0.034, olho: ari ? P.esqOlhoAri : P.chaveiroOlho, by: -0.34, bx: 0.72 }); risco(f, C, R, P.chaveiroOlho, ari ? [[-0.16, -0.43], [0, -0.48], [0.16, -0.43]] : [[-0.15, -0.44], [-0.03, -0.475], [0.13, -0.45]], 0.0075);
  for (const s of [-1, 1]) risco(f, C, R, ari ? P.esqCabeloAri : P.esqCabeloRenan, [[s * 0.26, 0.17], [s * 0.42, 0.23], [s * 0.58, 0.17]], 0.0095);
  // o Ari com os cachos curtos e o topete preto do Renan; o Renan com a juba castanha do Ari, e a estrelinha
  if (ari) { f.peca(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.46).rotateX(-0.5), P.esqCabeloRenan, C, undefined, [R[0] * 1.05, R[1] * 1.06, R[2] * 1.08]); cachos(f, [0, 0.055, -0.01], [0.215, 0.2, 0.2], P.esqCabeloRenan, P.esqCabeloRenanLuz, 74, 0.062, (_x, y, z) => y > 0.42 && z < 0.86); for (const [x, y, z] of [[-0.11, 0.205, 0.145], [-0.02, 0.235, 0.155], [0.08, 0.22, 0.15], [0.03, 0.285, 0.09]] as const) f.bola(P.esqCabeloRenan, [0.06, 0.055, 0.055], [x, y, z], undefined, 10); }
  else { f.peca(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55).rotateX(-0.62), P.esqCabeloAri, C, undefined, [R[0] * 1.06, R[1] * 1.06, R[2] * 1.1]); cachos(f, [0, 0.0, -0.05], [0.285, 0.27, 0.24], P.esqCabeloAri, P.esqCabeloAriLuz, 120, 0.082, (x, y, z) => (z < 0.2 || y > 0.62) && y > -0.72 && !(z > 0.45 && y < 0.8 && Math.abs(x) < 0.5)); for (const [x, y, z] of [[-0.13, 0.2, 0.15], [-0.04, 0.225, 0.17], [0.07, 0.215, 0.17], [0.15, 0.18, 0.14]] as const) f.bola(P.esqCabeloAri, [0.065, 0.058, 0.055], [x, y, z], undefined, 10);
    const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i / 10) * Math.PI * 2, q = i % 2 ? 0.026 : 0.054; if (i) e.lineTo(Math.cos(a) * q, Math.sin(a) * q); else e.moveTo(Math.cos(a) * q, Math.sin(a) * q); } e.closePath(); f.chapa(P.capyCreme, e, 0.022, 0.006, [0.215, 0.155, 0.155], [-0.2, 0.75, 0]); }
  // (a roupa é a de cada um: a branca com o laço preto, e o moletom aberto em cima da cinza)
  f.torno(ari ? P.esqCamisaAri : P.esqMoletom, [[0.0001, -0.235], [0.155, -0.235], [0.185, -0.17], [0.15, -0.06], [0.085, 0], [0.0001, 0.005]], 24, [0, -0.215, 0], O, [1, 1, 0.82]);
  for (const s of [-1, 1]) { f.rolo(ari ? P.esqCamisaAri : P.esqMoletom, [[s * 0.13, -0.275, 0.01], [s * 0.19, -0.345, 0.03], [s * 0.2, -0.38, 0.045]], 0.05, 0.05, 6, 10); f.bola(pele, [0.042, 0.045, 0.04], [s * 0.202, -0.425, 0.055], undefined, 10); }
  if (ari) lacinho(f, P.chaveiroFitilho, [0, -0.255, 0.115], 0.085); else { const t = new THREE.Shape(); t.moveTo(-0.03, 0.07); t.lineTo(0.03, 0.07); t.lineTo(0.05, -0.13); t.lineTo(-0.05, -0.13); t.closePath(); f.chapa(P.esqCamisaRenan, t, 0.03, 0.006, [0, -0.3, 0.125], [-0.12, 0, 0]); }
}

/** a CAPIVARINHA da boia do unicórnio: a cabeça dela na frente do anel */
function cabecinhaDeCapy(f: Forja, x: number, y: number, z: number, e: number): void {
  const p = (a: number, b: number, c: number): P3 => [x + a * e, y + b * e, z + c * e], r = (a: number, b: number, c: number): P3 => [a * e, b * e, c * e];
  f.rolo(P.capivaraPelo, [p(0, -0.3, -0.06), p(0, -0.1, 0), p(0, 0.02, 0.02)], 0.15 * e, 0.15 * e, 6, 14); f.bola(P.capivaraPelo, r(0.22, 0.19, 0.2), p(0, 0.06, 0.03), O, 18); f.peca(new THREE.CapsuleGeometry(0.105, 0.09, 5, 12).rotateZ(Math.PI / 2), P.capivaraPelo, p(0, -0.0, 0.19), O, [e, e, e * 0.9]); f.bola(P.capivaraFocinho, r(0.085, 0.036, 0.035), p(0, 0.055, 0.275), O, 12);
  for (const s of [-1, 1]) { f.bola(P.capivaraEscuro, r(0.05, 0.052, 0.03), p(s * 0.15, 0.22, -0.02), [0, 0, -s * 0.4], 10); f.bola(P.chaveiroOlho, r(0.026, 0.032, 0.015), p(s * 0.135, 0.11, 0.185), [0, s * 0.5, 0], 9); f.bola(0xffffff, r(0.009, 0.01, 0.006), p(s * 0.13, 0.124, 0.198), O, 6); }
}

/** os pés do cogumelo, a raquete, a orelha: o que se mexe em cada um fica aqui, junto do modelo */
const balanca: Bobo = (t, c) => { c.rotation.z = Math.sin(t * 2.1) * 0.08; };

type Nova = Exclude<FiguraEsquisita, 'drooling-capy' | 'bunni' | 'bunni-rainha' | 'drooling-capy-bobo'>;
export const ESQUISITICES: Record<Nova, Monta> = {
  // ================================================================== os ESQUISITOS
  'pibble-cubo': (f) => {
    const L = 0.66, h = L / 2; f.peca(new RoundedBoxGeometry(L, L, L, 4, 0.085), (x, y, z) => (y < -0.02 && z > h * 0.9 && Math.abs(x) < 0.13 ? P.pibblePelo : P.pibblePelo), O);
    for (const s of [-1, 1]) { // as orelhas dobradas, também de esquadro
      f.peca(new RoundedBoxGeometry(0.16, 0.2, 0.06, 3, 0.025), P.pibblePelo, [s * 0.385, 0.2, 0.02], [0, 0, s * 0.3]); f.peca(new RoundedBoxGeometry(0.1, 0.13, 0.03, 2, 0.012), P.pibbleRosa, [s * 0.388, 0.19, 0.046], [0, 0, s * 0.3]);
      f.peca(new RoundedBoxGeometry(0.2, 0.17, 0.09, 3, 0.04), P.pibblePelo, [s * 0.098, -0.125, h + 0.015]);
      f.tubo(P.pibbleTraco, [[0.002, -0.14, h + 0.068], [s * 0.04, -0.175, h + 0.066], [s * 0.1, -0.185, h + 0.064], [s * 0.15, -0.165, h + 0.062], [s * 0.178, -0.12, h + 0.056]], 0.0095, 12, 5);
      f.bola(P.chaveiroOlho, [0.075, 0.075, 0.026], [s * 0.165, 0.06, h + 0.002], undefined, 16); f.bola(0xffffff, [0.027, 0.027, 0.01], [s * 0.165 - 0.024, 0.088, h + 0.024], undefined, 8); f.bola(0xffffff, [0.014, 0.014, 0.008], [s * 0.165 + 0.03, 0.03, h + 0.023], undefined, 6);
      // as patas, quatro dadinhos embaixo; e uma patinha carimbada de cada lado, feito face de dado
      for (const z of [-1, 1]) f.peca(new RoundedBoxGeometry(0.17, 0.1, 0.17, 2, 0.03), P.pibblePata, [s * 0.19, -h - 0.03, z * 0.18]);
      f.bola(P.pibbleRosa, [0.014, 0.078, 0.09], [s * (h + 0.002), -0.06, 0], undefined, 14); for (const [y, z] of [[0.05, -0.1], [0.095, -0.035], [0.095, 0.035], [0.05, 0.1]] as const) f.bola(P.pibbleRosa, [0.012, 0.03, 0.026], [s * (h + 0.002), y, z], undefined, 9);
    }
    f.bola(P.pibblePeloEscuro, [0.062, 0.044, 0.034], [0, -0.04, h + 0.05], undefined, 12); f.tubo(P.pibbleTraco, [[0, -0.07, h + 0.06], [0, -0.14, h + 0.066]], 0.0085, 3, 5); f.bola(P.pibbleRosa, [0.13, 0.13, 0.012], [0, 0, -h - 0.002], undefined, 16); f.chapa(P.pibblePelo, coracao(0.07), 0.016, 0.003, [0, 0.005, -h - 0.01], [0, Math.PI, 0]);
    // ele rola feito dado, um quarto de volta por vez, e fica onde cair
    return { topo: 0.33, bobo: (t, c) => { const { n, k } = vez(t, 3.2, 0.55), q = (n + suave(k)) * (Math.PI / 2); emVolta(c, 0, 0); c.rotation.z = -(q % (Math.PI * 2)); c.position.y = (c.userData.y as number) - 0.13 * Math.abs(Math.sin(q * 2)) ; } };
  },
  'casquinha-pra-cima': (f) => {
    const C: P3 = [0, -0.2, 0], r = 0.29; f.peca(new THREE.CylinderGeometry(0.27, 0.03, 0.6, 24, 1, false), P.casquinhaWaffle, [0, -0.68, 0]);
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) f.tubo(P.casquinhaGrelha, Array.from({ length: 8 }, (_, i): P3 => { const q = i / 7, a = k * Math.PI / 4 + s * q * 1.5, raio = 0.272 - q * 0.236; return [Math.sin(a) * raio, -0.39 - q * 0.575, Math.cos(a) * raio]; }), 0.0095, 9, 4);
    f.torno(P.casquinhaWaffle, [[0.255, -0.42], [0.29, -0.405], [0.295, -0.36], [0.262, -0.345]], 24); f.bola(P.florDaMataLilas, [r, r * 0.95, r], C, undefined, 24);
    // as escorridas: gordas na raiz, subindo retinhas pro céu, cada uma de um tamanho
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.2, l = 0.12 + ((i * 5) % 9) * 0.028, q = 0.2; f.rolo(P.florDaMataLilas, [[Math.sin(a) * q, -0.06, Math.cos(a) * q], [Math.sin(a) * q * 1.06, 0.04, Math.cos(a) * q * 1.06], [Math.sin(a) * q * 1.04, 0.05 + l, Math.cos(a) * q * 1.04]], 0.066, 0.036, 8, 10); }
    f.rolo(P.florDaMataLilas, [[0, 0.02, 0], [0, 0.16, 0], [0, 0.34, 0]], 0.085, 0.034, 10, 12);
    for (let i = 0; i < 10; i++) { const q = naCasca(C, [r, r * 0.95, r], i * 2.4, -0.1 - 0.5 * ((i * 0.618) % 1), 0.004); f.peca(new THREE.CapsuleGeometry(0.0125, 0.036, 2, 5), [P.fabricBlue, P.gold, P.chaveiroPistache, 0xffffff][i % 4], q.onde, [q.giro[0], q.giro[1], i * 1.3]); }
    rosto(f, C, [r, r, r], { ax: 0.34, ay: 0.16, tam: 0.04, by: -0.12, bx: 0.66 }); f.bola(P.chaveiroOlho, [0.024, 0.03, 0.01], [0, -0.245, 0.285], undefined, 10); f.bola(P.florDaMataLilas, [0.03, 0.045, 0.03], [0.2, 0.02, 0.2], undefined, 9);
    return { topo: 0.36, extra: (raiz) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), toon(P.florDaMataLilas), 4); m.name = 'pingos'; m.frustumCulled = false; raiz.add(m); }, bobo: (() => { const q = new THREE.Matrix4(); return ((t, _c, x) => { const m = acha(x, 'pingos') as THREE.InstancedMesh | null; if (!m) return; for (let i = 0; i < 4; i++) { const k = (t * 0.42 + i * 0.27) % 1, a = i * 1.9 + 0.4, s = 0.042 * Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (1 - suave((k - 0.7) / 0.3)); m.setMatrixAt(i, q.makeScale(s + 1e-4, s * 1.35 + 1e-4, s + 1e-4).setPosition(Math.sin(a) * 0.22, 0.14 + k * k * 0.5, Math.cos(a) * 0.2)); } m.instanceMatrix.needsUpdate = true; }) satisfies Bobo; })() };
  },
  'frisbee-quadrado': (f) => {
    f.chapa(P.frisbee, quadrado(0.84, 0.84, 0.07), 0.1, 0.035); for (const z of [-1, 1]) { const moldura = (l: number, r: number): void => { const d = l / 2; for (const [x, y, w, h] of [[0, d, l, 0], [0, -d, l, 0], [d, 0, 0, l], [-d, 0, 0, l]] as const) f.peca(new THREE.CapsuleGeometry(r, w || h, 3, 7).rotateZ(w ? Math.PI / 2 : 0), r > 0.015 ? P.chaveiroPena : P.chaveiroFrisbeeSulco, [x, y, z * 0.046]); };
      moldura(0.73, 0.02); moldura(0.57, 0.0095); moldura(0.48, 0.0095); f.chapa(P.chaveiroPena, quadrado(0.37, 0.37, 0.03), 0.024, 0.006, [0, 0, z * 0.05]);
      // o coração também é de esquadro: três quadradinhos e uma ponta
      const c = new THREE.Shape(); for (const [i, [x, y]] of ([[0, -0.13], [0.065, -0.065], [0.13, 0], [0.13, 0.1], [0.045, 0.1], [0.045, 0.05], [-0.045, 0.05], [-0.045, 0.1], [-0.13, 0.1], [-0.13, 0], [-0.065, -0.065]] as const).entries()) if (i) c.lineTo(x, y); else c.moveTo(x, y); c.closePath(); f.chapa(P.chaveiroCoracao, c, 0.03, 0.006, [0, 0.01, z * 0.068]); }
    // ele tenta girar: um tranco por vez, e para de quina
    return { topo: 0.42, bobo: (t, c) => { const { n, k } = vez(t, 1.7, 0.42); emVolta(c, 0, 0); c.rotation.z = -(((n % 8) + suave(k)) * (Math.PI / 4)); c.position.y = (c.userData.y as number) - 0.14 * Math.abs(Math.sin(c.rotation.z * 2)); } };
  },
  'bebito-de-roda-quadrada': (f) => {
    PRIMEIRA_LEVA.bebito(f, false, null, false); const L = 0.25;
    return { topo: 0.25, extra: (raiz) => {
      const r = new Forja(false); r.chapa(P.bebitoPneu, quadrado(L, L, 0.04), 0.1, 0.018); for (const s of [-1, 1]) { r.chapa(P.bebitoBandaBranca, quadrado(0.165, 0.165, 0.02), 0.014, 0.003, [0, 0, s * 0.05]); r.chapa(P.bebitoCromo, quadrado(0.115, 0.115, 0.014), 0.016, 0.004, [0, 0, s * 0.058]); for (let i = 0; i < 4; i++) r.bola(P.bebitoChassi, [0.012, 0.012, 0.008], [(i % 2 ? 1 : -1) * 0.034, (i > 1 ? 1 : -1) * 0.034, s * 0.068], undefined, 6); }
      const m = new THREE.InstancedMesh(r.geometria(), PINTA(), 4); m.name = 'rodas-quadradas'; m.userData.onde = [[-0.32, 0.2], [0.33, 0.2], [-0.32, -0.2], [0.33, -0.2]]; m.userData.y = -0.36; m.frustumCulled = false; raiz.add(m); girarRodas(m, 0);
    }, bobo: (t, c, x) => { const g = t * 1.5, q = g % (Math.PI / 2), alto = (L / 2) * (Math.abs(Math.sin(q)) + Math.abs(Math.cos(q)) - 1); const m = acha(x, 'rodas-quadradas') as THREE.InstancedMesh | null; if (m) girarRodas(m, g); c.position.y = (c.userData.y as number) + alto * 1.5; c.rotation.z = Math.sin(g * 4) * 0.02; } };
  },
  'seven-six': (f) => {
    const r = 0.092; f.rolo(P.gatitosAmarelo, [[-0.47, 0.3, 0], [-0.27, 0.3, 0], [-0.07, 0.3, 0]], r, r, 8, 14); f.rolo(P.gatitosAmarelo, [[-0.11, 0.34, 0], [-0.19, 0.08, 0], [-0.28, -0.12, 0], [-0.35, -0.4, 0]], r, r, 16, 14); f.tubo(P.chaveiroPena, [[-0.43, 0.33, 0.085], [-0.29, 0.332, 0.087], [-0.17, 0.33, 0.085]], 0.014, 8, 6);
    for (const s of [-1, 1]) f.bola(P.chaveiroOlho, [0.02, 0.028, 0.014], [-0.27 + s * 0.055, 0.3, 0.09], undefined, 9); f.tubo(P.chaveiroOlho, [[-0.295, 0.262, 0.088], [-0.27, 0.252, 0.088], [-0.245, 0.262, 0.088]], 0.007, 6, 4);
    return { topo: 0.38, extra: (raiz) => { solta(raiz, 'seis', O, (s) => { s.rolo(P.gatitosAzul, [[0.37, 0.34, 0], [0.18, 0.25, 0], [0.06, 0.03, 0], [0.05, -0.18, 0]], r, r, 18, 14); s.peca(new THREE.TorusGeometry(0.17, r, 14, 34), P.gatitosAzul, [0.22, -0.17, 0]); s.tubo(P.chaveiroPena, [[0.27, 0.325, 0.083], [0.15, 0.225, 0.085], [0.075, 0.08, 0.087]], 0.014, 12, 6); for (const q of [-1, 1]) s.bola(P.chaveiroOlho, [0.02, 0.028, 0.014], [0.22 + q * 0.055, -0.325, 0.09], undefined, 9); s.tubo(P.chaveiroOlho, [[0.195, -0.363, 0.088], [0.22, -0.373, 0.088], [0.245, -0.363, 0.088]], 0.007, 6, 4); }); },
      // o gesto do six seven: uma mão sobe, a outra desce
      bobo: (t, _c, x, fig) => { const s = Math.sin(t * 5.2) * 0.055 * (Math.sin(t * 0.9) > -0.2 ? 1 : 0.15); fig.position.y = (fig.userData.y as number) + s; const q = acha(x, 'seis'); if (q) q.position.y = -s; } };
  },
  'cogumelo-com-joelho': (f) => {
    const C: P3 = [0, -0.02, 0], R: P3 = [0.4, 0.33, 0.38]; f.torno(P.avessoPe, [[0, -0.46], [0.17, -0.455], [0.215, -0.4], [0.205, -0.26], [0.18, -0.12], [0.185, -0.04]], 22); f.torno(P.avessoLamela, [[0.14, -0.06], [0.29, -0.095], [0.385, -0.065]], 26);
    f.peca(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), P.avessoChapeu, C, undefined, R); f.peca(new THREE.TorusGeometry(0.38, 0.034, 8, 28).rotateX(Math.PI / 2), P.avessoChapeu, [0, -0.066, 0], undefined, [1.02, 1, 0.97]);
    for (const [ax, ay, t] of [[0, 0.62, 0.085], [0.95, 0.42, 0.07], [-0.9, 0.35, 0.075], [1.9, 0.7, 0.08], [-2.0, 0.55, 0.07], [3.0, 0.4, 0.085], [0.5, 1.15, 0.06], [-0.55, 0.12, 0.04]] as const) { const q = naCasca(C, R, ax, ay, 0.002); f.bola(P.cogumeloPinta, [t, t, 0.02], q.onde, q.giro, 12); }
    rosto(f, [0, -0.27, 0], [0.207, 0.28, 0.207], { ax: 0.42, ay: 0.04, tam: 0.034, by: -0.2, bx: 0.8 }); f.tubo(P.chaveiroOlho, [[-0.03, -0.31, 0.204], [0, -0.325, 0.207], [0.03, -0.31, 0.204]], 0.0075, 6, 4);
    // as pernas de gente: a coxa, o JOELHO (de bochecha corada), a canela e a meia listrada. Uma é dele, a outra cruza por cima
    const perna = (q: Forja, x: number, m: P3, pe: P3): void => { q.rolo(P.avessoPe, [[x, 0, 0], [x + m[0] * 0.5, m[1] * 0.5, m[2] * 0.5], m.map((v, i) => v + (i ? 0 : x)) as unknown as P3], 0.062, 0.058, 6, 11); const J: P3 = [x + m[0], m[1], m[2]]; q.bola(P.avessoPe, [0.078, 0.078, 0.078], J, undefined, 14); q.bola(P.chaveiroBlush, [0.046, 0.04, 0.02], [J[0], J[1] + 0.014, J[2] + 0.066], [-0.2, 0, 0], 11); q.rolo(P.avessoPe, [J, [x + pe[0], pe[1], pe[2]]], 0.055, 0.05, 6, 11);
      for (const [k, cor] of [[0.5, P.avessoMeia], [0.64, P.capyCreme], [0.78, P.avessoMeia], [0.9, P.capyCreme]] as const) q.bola(cor, [0.063, 0.036, 0.063], [J[0] + (x + pe[0] - J[0]) * k, J[1] + (pe[1] - J[1]) * k, J[2] + (pe[2] - J[2]) * k], undefined, 12); q.rolo(P.avessoSapato, [[x + pe[0], pe[1] - 0.02, pe[2] - 0.02], [x + pe[0], pe[1] - 0.025, pe[2] + 0.1]], 0.06, 0.062, 4, 11); };
    { const g = new Forja(false); perna(g, 0, [-0.02, 0.01, 0.27], [-0.02, -0.28, 0.27]); f.juntar(g, new THREE.Matrix4().makeTranslation(-0.1, -0.43, 0.05)); }
    return { topo: 0.31, extra: (raiz) => { solta(raiz, 'perna', [0.1, -0.41, 0.05], (q) => perna(q, 0, [0.04, 0.06, 0.26], [0.03, -0.21, 0.3])); }, bobo: (t, _c, x) => { const q = acha(x, 'perna'); if (q) q.rotation.x = -Math.max(0, Math.sin(t * 2.6)) * 0.42 * (Math.sin(t * 0.55) > -0.3 ? 1 : 0.1); } };
  },
  'patinho-de-ponta-cabeca': (f) => {
    // a poça é em cima, e ele boia por baixo dela
    f.torno((_x, y) => (y > 0.055 ? P.esqAguaClara : P.esqAgua), [[0.0001, 0.02], [0.34, 0.02], [0.4, 0.045], [0.36, 0.085], [0.0001, 0.09]], 34); for (const [r, t] of [[0.26, 0.011], [0.33, 0.008]] as const) f.peca(new THREE.TorusGeometry(r, t, 6, 34).rotateX(Math.PI / 2), 0xffffff, [0, 0.02, 0], undefined, [1, 1, 1]);
    const g = new Forja(false); g.bola(P.chaveiroPatinho, [0.29, 0.21, 0.26], [0, 0.1, 0], undefined, 22); g.bola(P.chaveiroPatinho, [0.215, 0.205, 0.2], [0, 0.39, 0.08], undefined, 20); g.peca(new THREE.ConeGeometry(0.1, 0.2, 12), P.chaveiroPatinho, [0, 0.2, -0.27], [-0.95, 0, 0], [1.2, 1, 0.6]);
    for (const s of [-1, 1]) g.bola(P.chaveiroPatinho, [0.05, 0.11, 0.155], [s * 0.27, 0.12, -0.02], [0.25, 0, -s * 0.2], 14); g.bola(P.patoBico, [0.092, 0.036, 0.1], [0, 0.35, 0.28], [0.1, 0, 0], 14); g.bola(P.patoBicoEscuro, [0.075, 0.022, 0.07], [0, 0.322, 0.26], undefined, 12);
    rosto(g, [0, 0.39, 0.08], [0.215, 0.205, 0.2], { ax: 0.5, ay: 0.14, tam: 0.038, by: -0.2, bx: 0.86 }); g.rolo(P.chaveiroPatinho, [[0, 0.58, 0.04], [0.02, 0.65, 0.02], [0.07, 0.68, 0.03]], 0.035, 0.018, 6, 8);
    f.juntar(g, new THREE.Matrix4().makeRotationZ(Math.PI)); return { topo: 0.1, bobo: (t, c) => { c.rotation.z = Math.sin(t * 2.3) * 0.11; c.rotation.y = Math.sin(t * 0.8) * 0.35; } };
  },
  'xicara-quente': (f) => {
    const V = P.avessoXicaraLilas; f.torno(V, [[0.0001, -0.46], [0.15, -0.46], [0.155, -0.42], [0.25, -0.34], [0.3, -0.18], [0.315, 0.0], [0.33, 0.02], [0.315, 0.035], [0.29, 0.02], [0.275, -0.16]], 34); f.torno(P.avessoOuro, [[0.316, 0.006], [0.336, 0.016], [0.332, 0.036], [0.3, 0.036]], 34); f.torno(P.esqMolho, [[0.0001, -0.035], [0.29, -0.035]], 28);
    f.peca(new THREE.TorusGeometry(0.115, 0.032, 9, 22, Math.PI * 1.25), V, [0.335, -0.16, 0], [0, 0, -Math.PI * 0.62]); f.torno(P.avessoXicaraAzul, [[0.0001, -0.5], [0.2, -0.5], [0.42, -0.445], [0.46, -0.42], [0.45, -0.405], [0.2, -0.45], [0.0001, -0.455]], 36); f.peca(new THREE.TorusGeometry(0.455, 0.012, 6, 40).rotateX(Math.PI / 2), P.avessoOuro, [0, -0.413, 0]);
    for (const s of [-1, 1]) f.chapa(P.avessoMeia, coracao(0.07), 0.02, 0.005, [0, -0.17, s * 0.298], [s * 0.16, s < 0 ? Math.PI : 0, Math.PI]); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; f.bola(P.avessoXicaraRosa, [0.021, 0.021, 0.01], [Math.sin(a) * 0.3, -0.04, Math.cos(a) * 0.3], [0, a, 0], 8); }
    f.rolo(P.avessoOuro, [[-0.12, -0.415, 0.34], [0.1, -0.41, 0.37], [0.27, -0.4, 0.33]], 0.013, 0.013, 8, 7); f.bola(P.avessoOuro, [0.06, 0.016, 0.04], [-0.17, -0.41, 0.325], [0, 0.2, 0], 12);
    return { topo: 0.045, extra: (raiz) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.avessoEstrela, 0.5), 5); m.name = 'fumaca'; m.frustumCulled = false; m.renderOrder = 4; m.userData.semSombra = true; for (let i = 0; i < 5; i++) m.setColorAt(i, new THREE.Color(0)); raiz.add(m); },
      bobo: (() => { const q = new THREE.Matrix4(), c0 = new THREE.Color(); return ((t, _c, x) => { const m = acha(x, 'fumaca') as THREE.InstancedMesh | null; if (!m) return; for (let i = 0; i < 5; i++) { const k = (t * 0.3 + i * 0.2) % 1, s = 0.16 + k * 0.3; m.setMatrixAt(i, q.makeScale(s, s, s).setPosition(Math.sin(t * 1.3 + i * 2 + k * 4) * 0.09, 0.02 + k * 0.5, 0.06)); m.setColorAt(i, c0.setScalar(Math.sin(k * Math.PI) * 0.34)); } m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; }) satisfies Bobo; })() };
  },
  'abobora-envergonhada': (f) => {
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + Math.PI / 2; f.bola(i % 2 ? P.abobora : P.aboboraClara, [0.2, 0.33, 0.2], [Math.cos(a) * 0.235, -0.08, Math.sin(a) * 0.2], undefined, 16); } f.bola(P.aboboraFunda, [0.3, 0.3, 0.27], [0, -0.08, 0], undefined, 16);
    // as mãos de folha tampando o rosto, com um olho espiando por uma fresta; a boca em onda e as bochechas pegando fogo
    for (const s of [-1, 1]) { f.bola(P.esqAboboraBlush, [0.1, 0.07, 0.03], [s * 0.245, -0.135, 0.325], [0, s * 0.6, 0], 14); f.tubo(P.aboboraFolha, [[s * 0.4, -0.16, 0.06], [s * 0.45, -0.06, 0.22], [s * 0.3, 0.02, 0.36]], 0.026, 10, 7); f.bola(P.aboboraFolha, [0.1, 0.075, 0.03], [s * 0.165, 0.025, 0.405], [0, s * 0.3, s * 0.2], 14); for (const k of [-1, 0, 1]) f.rolo(P.aboboraFolha, [[s * (0.15 - k * 0.012), 0.05 + k * 0.02, 0.41], [s * (0.06 + Math.abs(k) * 0.02), 0.06 + k * 0.05, 0.43]], 0.026, 0.019, 4, 8); }
    f.bola(P.aboboraOco, [0.024, 0.03, 0.012], [0.235, 0.1, 0.368], [0, 0.5, 0], 9); f.bola(0xffffff, [0.008, 0.009, 0.006], [0.238, 0.112, 0.38], undefined, 6); f.tubo(P.aboboraOco, [[-0.07, -0.17, 0.392], [-0.035, -0.15, 0.4], [0, -0.17, 0.402], [0.035, -0.15, 0.4], [0.07, -0.17, 0.392]], 0.01, 16, 5); f.bola(P.esqAgua, [0.026, 0.04, 0.018], [-0.28, 0.17, 0.27], [0, -0.5, 0.2], 10);
    f.tubo(P.aboboraCabinho, [[0, 0.18, 0], [0.0, 0.29, 0], [0.05, 0.36, 0.01]], 0.056, 8, 8, 0.036); f.tubo(P.aboboraFolha, [[0.05, 0.22, 0.05], [0.18, 0.31, 0.08], [0.27, 0.25, 0.11], [0.24, 0.18, 0.15]], 0.012, 12, 5);
    // espia, e vira de costas de vergonha
    return { topo: 0.36, bobo: (t, c) => { const q = (t % 6.4) / 6.4, vira = suave((q - 0.45) / 0.09) - suave((q - 0.86) / 0.09); c.rotation.y = vira * Math.PI * 0.92; c.rotation.z = Math.sin(t * 15) * 0.014 * (q > 0.3 && q < 0.5 ? 1 : 0.2); } };
  },
  'chave-de-nada': (f) => {
    const M = P.esqChumbo, c = P.esqChumboClaro; // a cabeça é um ponto de interrogação, e a haste desistiu no meio do caminho
    f.rolo(M, [[-0.15, 0.02, 0], [-0.13, 0.15, 0], [0, 0.22, 0], [0.14, 0.14, 0], [0.13, -0.01, 0], [0.02, -0.1, 0], [0, -0.22, 0]], 0.052, 0.048, 30, 12); f.tubo(c, [[0, -0.2, 0], [0.02, -0.25, 0], [0, -0.3, 0]], 0.016, 5, 7); f.bola(M, [0.06, 0.06, 0.06], [0, -0.335, 0], undefined, 14); for (const [y, r] of [[-0.42, 0.066], [-0.465, 0.05]] as const) f.peca(new THREE.TorusGeometry(r * 0.72, 0.025, 8, 18).rotateX(Math.PI / 2), c, [0, y, 0]);
    f.rolo(M, [[0, -0.44, 0], [0, -0.62, 0], [0.06, -0.72, 0], [0.02, -0.82, 0], [0.07, -0.95, 0]], 0.042, 0.04, 18, 11); f.tubo(c, [[-0.17, 0.05, 0.03], [-0.13, 0.16, 0.045], [-0.02, 0.22, 0.05]], 0.012, 10, 5);
    f.rolo(M, [[0.05, -0.83, 0], [0.16, -0.82, 0], [0.2, -0.86, 0]], 0.03, 0.026, 7, 9); f.rolo(M, [[0.07, -0.93, 0], [0.2, -0.95, 0], [0.24, -0.91, 0]], 0.03, 0.026, 7, 9); for (const s of [-1, 1]) f.bola(P.chaveiroOlho, [0.014, 0.019, 0.01], [s * 0.022, -0.33, 0.056], undefined, 8);
    const e = quadrado(0.26, 0.17, 0.03); f.chapa(P.avessoPapel, e, 0.03, 0.006, [-0.2, -0.56, 0.05], [0, 0, 0.14]); f.tubo(P.avessoMeia, [[-0.13, -0.5, 0.055], [-0.08, -0.44, 0.06], [-0.02, -0.41, 0.06]], 0.011, 8, 5); for (const z of [0.068, 0.032]) { for (const s of [-1, 1]) f.peca(new THREE.CapsuleGeometry(0.009, 0.075, 3, 6), P.avessoCarimbo, [-0.2, -0.56, z], [0, 0, 0.14 + s * 0.785]); }
    // tenta a fechadura para um lado, para o outro, e balança a cabeça
    return { topo: 0.25, bobo: (t, c0) => { const q = t % 5; c0.rotation.y = q < 0.5 ? suave(q / 0.5) * 1.5 : q < 1.1 ? 1.5 - suave((q - 0.5) / 0.6) * 3 : q < 1.6 ? -1.5 + suave((q - 1.1) / 0.5) * 1.5 : q > 2 && q < 3.2 ? Math.sin((q - 2) * 15.7) * 0.4 * (1 - (q - 2) / 1.2) : 0; } };
  },

  // ================================================================== os ESQUISITÍSSIMOS
  'peixe-de-sapato': (f) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.3, 0.27, 0.26]; f.bola((_x, y, z) => (y < -0.06 && z > 0 ? P.nemesioBarriga : P.nemesioEscama), R, C, undefined, 28); for (let i = 0; i < 14; i++) { const q = naCasca(C, R, 1.1 + (i % 7) * 0.68, 0.45 - Math.floor(i / 7) * 0.5, 0.001); f.bola(P.nemesioEscamaClara, [0.05, 0.04, 0.01], q.onde, q.giro, 9); }
    for (const s of [-1, 1]) { f.bola(P.nemesioVeu, [0.03, 0.1, 0.07], [s * 0.3, -0.05, 0.03], [0.4, 0, s * 0.9], 12); f.rolo(P.nemesioVeu, [[0, 0.0, -0.22], [s * 0.09, 0.1, -0.36], [s * 0.12, 0.2, -0.42]], 0.05, 0.075, 8, 10); } f.rolo(P.nemesioVeu, [[0, 0.2, 0.06], [0, 0.31, -0.02], [0, 0.3, -0.14]], 0.045, 0.06, 8, 10);
    rosto(f, C, R, { ax: 0.48, ay: 0.12, tam: 0.052, olho: P.peixeOlho, by: -0.16, bx: 0.86 }); f.peca(new THREE.TorusGeometry(0.032, 0.013, 7, 16), P.peixeBoca, [0, -0.075, 0.252], [0.2, 0, 0]);
    // a gravata, a cintura da calça que ele não usa, e os suspensórios de meia
    const g = new THREE.Shape(); g.moveTo(-0.03, 0.08); g.lineTo(0.03, 0.08); g.lineTo(0.055, -0.08); g.lineTo(0, -0.13); g.lineTo(-0.055, -0.08); g.closePath(); f.chapa(P.nemesioGravata, g, 0.024, 0.006, [0, -0.21, 0.225], [0.35, 0, 0]); f.bola(P.nemesioGravata, [0.038, 0.028, 0.026], [0, -0.135, 0.25], undefined, 9); f.torno(P.capyCreme, [[0.16, -0.235], [0.185, -0.225], [0.2, -0.2], [0.19, -0.185]], 24, [0, 0.03, 0], [0.12, 0, 0]);
    return { topo: 0.33, extra: (raiz) => { for (const s of [-1, 1]) solta(raiz, s < 0 ? 'pe-e' : 'pe-d', [s * 0.105, -0.22, 0.01], (q) => { q.rolo(P.nemesioBarriga, [[0, 0.03, 0], [0, -0.1, 0.005], [0, -0.2, 0]], 0.036, 0.034, 6, 10); q.rolo(P.koiNoite, [[0, -0.14, 0], [0, -0.3, 0]], 0.042, 0.042, 4, 11); q.torno(P.esqLiga, [[0.043, -0.02], [0.05, -0.012], [0.05, 0.012], [0.043, 0.02]], 16, [0, -0.15, 0]);
      // o sapato: a gáspea, o bico lustroso, o salto e o cadarço
      q.rolo(P.koiOlho, [[0, -0.325, -0.035], [0, -0.335, 0.05], [0, -0.345, 0.15]], 0.055, 0.05, 8, 12); q.bola(0xffffff, [0.018, 0.008, 0.026], [-0.015, -0.3, 0.15], [0.3, 0, 0], 8); q.peca(new THREE.BoxGeometry(0.085, 0.03, 0.06), P.chaleTora, [0, -0.392, -0.05]); q.chapa(P.chaleTora, quadrado(0.09, 0.25, 0.042), 0.014, 0.003, [0, -0.392, 0.06], [Math.PI / 2, 0, 0]); for (const z of [0.045, 0.075]) q.tubo(P.capyCreme, [[-0.03, -0.29, z], [0, -0.28, z], [0.03, -0.29, z]], 0.006, 5, 4); }); },
      bobo: (t, c, x) => { const liga = Math.sin(t * 0.7) > -0.35 ? 1 : 0; for (const [nome, d] of [['pe-e', 0], ['pe-d', Math.PI]] as const) { const q = acha(x, nome); if (q) q.rotation.x = -Math.max(0, Math.sin(t * 7 + d)) * 0.55 * liga; } c.position.y = (c.userData.y as number) + Math.abs(Math.sin(t * 7)) * 0.02 * liga; } };
  },
  'unicornio-de-capivara': (f) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.33, 0.31, 0.3], rosa = P.unicornioClaro; f.bola(rosa, R, C, undefined, 26); f.bola(P.unicornioRosa, [0.2, 0.15, 0.13], [0, -0.13, 0.235], undefined, 18); for (const s of [-1, 1]) f.bola(P.unicornioCrina, [0.016, 0.02, 0.01], [s * 0.06, -0.1, 0.358], undefined, 7); f.tubo(P.unicornioCrina, [[-0.055, -0.175, 0.34], [0, -0.198, 0.35], [0.055, -0.175, 0.34]], 0.0085, 8, 5);
    rosto(f, C, R, { ax: 0.56, ay: 0.08, tam: 0.054, by: -0.18, bx: 0.95 }); for (const s of [-1, 1]) { risco(f, C, R, P.chaveiroOlho, [[s * 0.68, 0.24], [s * 0.82, 0.34]], 0.008, 0.01); f.peca(new THREE.ConeGeometry(0.075, 0.18, 12), rosa, [s * 0.2, 0.3, -0.01], [0, 0, -s * 0.35], [1, 1, 0.6]); f.peca(new THREE.ConeGeometry(0.04, 0.11, 10), P.unicornioRosa, [s * 0.198, 0.29, 0.032], [0, 0, -s * 0.35], [1, 1, 0.5]); }
    f.peca(new THREE.ConeGeometry(0.062, 0.34, 16).translate(0, 0.15, 0), P.boutiqueOuro, [0, 0.27, 0.12], [0.3, 0, 0]); f.tubo(P.capyCreme, Array.from({ length: 30 }, (_, i): P3 => { const k = i / 29, r = 0.061 * (1 - k * 0.94) + 0.003, a = k * Math.PI * 7, y = k * 0.3, z = Math.cos(a) * r; return [Math.sin(a) * r, 0.27 + y * Math.cos(0.3) - z * Math.sin(0.3), 0.12 + y * Math.sin(0.3) + z * Math.cos(0.3)]; }), 0.0105, 60, 5);
    [[-0.05, 0.3, 0.11], [0.07, 0.31, 0.06], [0.0, 0.33, -0.03], [-0.08, 0.28, -0.12], [0.05, 0.23, -0.2], [-0.05, 0.11, -0.26], [0.05, -0.02, -0.28], [-0.04, -0.15, -0.25]].forEach(([x, y, z], i) => f.bola([P.unicornioCrina, P.unicornioLilas, P.esqAgua][i % 3], [0.085, 0.085, 0.08], [x, y, z], undefined, 11));
    // a boia dele: uma capivara de encher, com a carinha de quem não liga
    f.peca(new THREE.TorusGeometry(0.31, 0.11, 14, 40).rotateX(Math.PI / 2), P.capivaraPelo, [0, -0.4, 0], undefined, [1.15, 1, 0.92]); f.peca(new THREE.TorusGeometry(0.31, 0.045, 8, 40).rotateX(Math.PI / 2), P.capivaraFocinho, [0, -0.318, 0], undefined, [1.1, 0.5, 0.88]); cabecinhaDeCapy(f, 0.4, -0.25, 0.24, 0.8); f.bola(P.capivaraEscuro, [0.045, 0.04, 0.045], [-0.47, -0.36, -0.06], undefined, 9);
    return { topo: 0.5, bobo: (t, c) => { c.rotation.z = Math.sin(t * 1.7) * 0.09; c.position.y = (c.userData.y as number) + Math.sin(t * 2.3) * 0.02; } };
  },
  'cinnamoroll-de-costas': (f) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.4, 0.33, 0.33], W = P.chaveiroCinna; f.bola(W, R, C, undefined, 28); for (const s of [-1, 1]) f.rolo(W, [[s * 0.14, 0.17, 0], [s * 0.42, 0.31, 0], [s * 0.6, 0.12, 0], [s * 0.63, -0.3, 0]], 0.085, 0.142, 20, 16);
    f.bola(W, [0.23, 0.2, 0.19], [0, -0.42, 0], undefined, 20); for (const s of [-1, 1]) { f.bola(W, [0.07, 0.11, 0.07], [s * 0.21, -0.4, 0], [0, 0, s * 0.5], 12); f.bola(W, [0.085, 0.065, 0.09], [s * 0.11, -0.6, 0], undefined, 12);
      // o rabinho enrolado, dos DOIS lados: não existe a frente dele
      const q: P3[] = []; for (let i = 0; i < 22; i++) { const k = i / 21, a = k * Math.PI * 3.6, r = 0.125 * (1 - k * 0.82); q.push([Math.cos(a) * r * s, -0.4 + Math.sin(a) * r, s * (0.2 + k * 0.06)]); } f.rolo(W, [[0, -0.47, s * 0.13], ...q], 0.046, 0.03, 44, 10); f.tubo(P.chaveiroNuvemFundo, q.map(([x, y, z]): P3 => [x, y, z + s * 0.03]), 0.009, 44, 5); }
    return { topo: 0.33, bobo: (t, c) => { const { n, k } = vez(t, 3.4, 0.7); c.rotation.y = ((n % 2) + suave(k)) * Math.PI; } };
  },
  'gina-sem-pescoco': (f) => {
    const C: P3 = [0, 0, 0.03], R: P3 = [0.3, 0.27, 0.28], G = P.girafaPelo; f.bola(G, R, C, undefined, 24); f.bola(P.girafaClaro, [0.21, 0.155, 0.2], [0, -0.125, 0.24], undefined, 20); for (const s of [-1, 1]) f.bola(P.girafaCasco, [0.016, 0.021, 0.01], [s * 0.065, -0.08, 0.43], undefined, 7); f.tubo(P.girafaCasco, [[-0.065, -0.19, 0.415], [0, -0.175, 0.432], [0.065, -0.19, 0.415]], 0.0095, 8, 5);
    rosto(f, C, R, { ax: 0.6, ay: 0.12, tam: 0.06, by: -0.3, bx: 0.98 }); for (const s of [-1, 1]) { risco(f, C, R, P.girafaMancha, [[s * 0.42, 0.36], [s * 0.58, 0.46], [s * 0.76, 0.44]], 0.0115, 0.01); f.bola(G, [0.13, 0.062, 0.04], [s * 0.37, 0.07, 0.0], [0, s * -0.2, s * 0.25], 14); f.bola(P.girafaClaro, [0.085, 0.036, 0.025], [s * 0.375, 0.07, 0.025], [0, s * -0.2, s * 0.25], 10); f.rolo(G, [[s * 0.12, 0.2, -0.04], [s * 0.15, 0.37, -0.05]], 0.032, 0.03, 5, 8); f.bola(P.girafaCrina, [0.05, 0.05, 0.05], [s * 0.152, 0.41, -0.05], undefined, 10); }
    f.torno(P.portaoFerro, [[0.2, 0], [0.212, 0.012], [0.21, 0.06], [0.25, 0.125], [0.22, 0.165], [0.0001, 0.175]], 26, [0, 0.195, 0.07], [0.05, 0, 0]); f.torno(P.gold, [[0.213, 0], [0.221, 0.004], [0.22, 0.034], [0.212, 0.04]], 26, [0, 0.212, 0.07], [0.05, 0, 0]); f.bola(P.portaoFerro, [0.175, 0.02, 0.115], [0, 0.195, 0.26], [0.3, 0, 0], 14);
    // direto no corpo: a gravata ficou embaixo do queixo
    f.bola(G, [0.27, 0.22, 0.23], [0, -0.42, -0.02], undefined, 22); for (const [x, y, z, r] of [[-0.19, -0.37, 0.12, 0.055], [0.2, -0.42, 0.11, 0.058], [-0.22, -0.51, 0.03, 0.05], [0.05, -0.55, 0.16, 0.05], [0.24, -0.33, 0.0, 0.044], [-0.08, -0.5, 0.19, 0.04], [0.14, -0.4, -0.22, 0.055], [-0.1, -0.42, -0.235, 0.06]] as const) { const d = Math.hypot(x, z + 0.02) || 1; f.bola(P.girafaMancha, [r, r * 1.05, 0.018], [x, y, z], [0, Math.atan2(x / d, (z + 0.02) / d), 0], 9); }
    for (const s of [-1, 1]) { f.rolo(G, [[s * 0.12, -0.56, 0.03], [s * 0.125, -0.68, 0.03]], 0.06, 0.055, 4, 10); f.bola(P.girafaCasco, [0.068, 0.05, 0.072], [s * 0.126, -0.725, 0.04], undefined, 12); } lacinho(f, P.gravataBorboleta, [0, -0.3, 0.27], 0.19);
    // ela estica, estica, e desiste
    return { topo: 0.36, bobo: (t, c) => { const q = t % 4.2, k = q < 1.3 ? suave(q / 1.3) : q < 1.7 ? 1 + Math.sin((q - 1.3) * 60) * 0.06 : q < 2.05 ? 1 - suave((q - 1.7) / 0.35) * 1.35 : q < 2.5 ? -0.35 * (1 - suave((q - 2.05) / 0.45)) : 0; c.scale.set(1 - k * 0.05, 1 + k * 0.13, 1 - k * 0.05); } };
  },
  'raquete-de-boina': (f) => {
    const forma = new THREE.Shape(); forma.absellipse(0, 0, 0.36, 0.38, -Math.PI / 2 + 0.42, Math.PI * 1.5 - 0.42, false, 0); forma.lineTo(-0.07, -0.47); forma.lineTo(0.07, -0.47); forma.closePath(); f.chapa(P.hinokiClaro, forma, 0.09, 0.02, O, O, undefined, 26);
    const pano = new THREE.Shape(); pano.absellipse(0, 0.01, 0.335, 0.35, -Math.PI / 2 + 0.95, Math.PI * 1.5 - 0.95, false, 0); pano.closePath(); for (const [s, cor] of [[1, P.chaveiroCoracao], [-1, P.azulFranca]] as const) f.chapa(cor, pano, 0.02, 0.005, [0, 0, s * 0.052], O, undefined, 26);
    f.rolo(P.hinokiEscuro, [[0, -0.42, 0], [0, -0.7, 0]], 0.066, 0.07, 6, 12); for (let i = 0; i < 4; i++) f.torno(i % 2 ? P.capyCreme : P.azulFranca, [[0.069, -0.02], [0.076, -0.012], [0.076, 0.012], [0.069, 0.02]], 16, [0, -0.5 - i * 0.055, 0]);
    // a cara de quem acha tudo isso normal: pálpebra baixa, bigode de ponta virada
    for (const s of [-1, 1]) { f.bola(0xffffff, [0.066, 0.058, 0.02], [s * 0.12, 0.06, 0.066], undefined, 14); f.bola(P.chaveiroOlho, [0.03, 0.034, 0.014], [s * 0.115, 0.045, 0.084], undefined, 11); f.bola(P.chaveiroCoracaoVivo, [0.072, 0.034, 0.026], [s * 0.12, 0.096, 0.07], [0, 0, -s * 0.14], 13); f.rolo(P.chaveiroOlho, [[s * 0.012, -0.095, 0.075], [s * 0.1, -0.115, 0.078], [s * 0.18, -0.08, 0.072], [s * 0.185, -0.03, 0.07]], 0.03, 0.01, 12, 9); } f.bola(P.hinokiClaro, [0.035, 0.03, 0.035], [0, -0.045, 0.08], undefined, 10);
    f.bola(P.azulFranca, [0.34, 0.1, 0.2], [0.06, 0.37, 0], [0, 0, -0.2], 24); f.torno(P.azulFranca, [[0.2, 0], [0.215, 0.02], [0.21, 0.06]], 22, [-0.005, 0.305, 0], [0, 0, -0.12], [1, 1, 0.6]); f.peca(new THREE.CylinderGeometry(0.016, 0.02, 0.09, 6), P.azulFranca, [0.085, 0.49, 0], [0, 0, -0.3]);
    return { topo: 0.44, bobo: (t, c) => { const q = t % 3.1, k = q < 0.35 ? -suave(q / 0.35) * 0.3 : q < 0.55 ? -0.3 + suave((q - 0.35) / 0.2) * 0.95 : q < 1.3 ? 0.65 * (1 - suave((q - 0.55) / 0.75)) : 0; c.rotation.z = k * 0.55; c.rotation.y = -k * 0.5; } };
  },
  orelhona: (f) => {
    // o orelhão ao pé da letra: uma orelha enorme, com o telefone pendurado
    const s = new THREE.Shape(new THREE.CatmullRomCurve3(([[-0.1, 0.36], [0.12, 0.43], [0.31, 0.32], [0.36, 0.1], [0.28, -0.12], [0.16, -0.27], [0.06, -0.45], [-0.08, -0.5], [-0.2, -0.42], [-0.21, -0.22], [-0.24, 0.0], [-0.22, 0.2]] as const).map(([x, y]) => new THREE.Vector3(x, y, 0)), true).getPoints(70).map((p) => new THREE.Vector2(p.x, p.y)));
    f.chapa(P.esqPele, s, 0.17, 0.06, O, O, undefined, 12); f.rolo(P.esqPeleClara, [[-0.2, 0.06, 0.09], [-0.17, 0.27, 0.1], [0.02, 0.38, 0.105], [0.22, 0.31, 0.105], [0.3, 0.11, 0.1], [0.24, -0.08, 0.095], [0.13, -0.23, 0.085]], 0.045, 0.036, 34, 11);
    f.rolo(P.esqPeleClara, [[0.17, 0.17, 0.095], [0.06, 0.24, 0.1], [-0.05, 0.16, 0.1], [0.05, 0.07, 0.1], [0.13, -0.02, 0.095], [0.09, -0.14, 0.09]], 0.036, 0.03, 30, 10); f.bola(P.esqPeleFunda, [0.1, 0.13, 0.03], [-0.03, 0.0, 0.082], [0, 0, -0.3], 16); f.bola(P.aboboraOco, [0.05, 0.07, 0.022], [-0.055, 0.015, 0.1], [0, 0, -0.3], 14); f.bola(P.esqPeleClara, [0.05, 0.075, 0.05], [-0.155, 0.0, 0.1], undefined, 12); f.bola(P.esqPeleClara, [0.1, 0.11, 0.07], [-0.075, -0.38, 0.045], undefined, 16);
    f.chapa(P.gold, coracao(0.055), 0.03, 0.008, [-0.085, -0.395, 0.125]);
    return { topo: 0.42, z: 0.02, extra: (raiz) => { solta(raiz, 'fone', [0.12, -0.3, 0.1], (q) => { q.rolo(P.aeroPreto, [[-0.02, -0.06, 0.03], [0.07, -0.16, 0.06], [0.05, -0.32, 0.04]], 0.034, 0.034, 10, 10); for (const [x, y, z] of [[-0.03, -0.055, 0.02], [0.04, -0.33, 0.025]] as const) q.bola(P.aeroPreto, [0.066, 0.055, 0.055], [x, y, z], undefined, 13); });
      const fio = new Forja(false); fio.tubo(P.aeroGrafite, Array.from({ length: 30 }, (_, i): P3 => { const k = i / 29, a = i * 1.9; return [0.17 - k * 0.24 + Math.cos(a) * 0.02, -0.62 - Math.sin(k * Math.PI) * 0.12 + k * 0.15, 0.1 - k * 0.1 + Math.sin(a) * 0.02]; }), 0.0095, 70, 4); raiz.add(new THREE.Mesh(fio.geometria(), PINTA())); },
      // toca, treme, e espera atender
      bobo: (t, c, x) => { const q = t % 7, toca = (q < 0.85 || (q > 1.1 && q < 1.95)) ? 1 : 0, k = toca * Math.sin(t * 62) * 0.035; c.rotation.z = k; const a = acha(x, 'fone'); if (a) { a.rotation.z = k * 3.2; a.position.y = -0.3 + toca * Math.abs(Math.sin(t * 31)) * 0.03; } }, toca: { som: 'telefoneTocando', cada: 42 } };
  },

  // ================================================================== O QUE É ISSO?
  koisa: (f) => {
    // ninguém sabe. Ela tem um olho, uma orelha, um pé de meia e uma barriga que brilha
    const C: P3 = [0, -0.1, 0], R: P3 = [0.34, 0.37, 0.31], a = new THREE.Color(P.esqKoisaClara), b = new THREE.Color(P.esqKoisa), d = new THREE.Color(P.esqKoisaFunda), q = new THREE.Color(); const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), o = 1 + 0.035 * Math.sin(x * 2.6 + y * 1.6) + 0.03 * Math.sin(y * 3.1 - z * 2 + 1) - Math.max(0, y) * (0.1 + x * 0.05); p.setXYZ(i, x * o, y * (1 + 0.1 * x), z * o); } g.computeVertexNormals();
    f.peca(g, (_x, y) => { const k = limite((y + 0.45) / 0.72, 0, 1); return q.copy(k < 0.5 ? d : b).lerp(k < 0.5 ? b : a, k < 0.5 ? k * 2 : k * 2 - 1).getHex(); }, C, undefined, R);
    f.bola(P.esqKoisaBarriga, [0.17, 0.15, 0.05], [-0.02, -0.25, 0.262], [0.25, 0, 0], 18); f.rolo(P.esqKoisa, [[-0.17, 0.17, 0], [-0.24, 0.34, 0.01], [-0.16, 0.43, 0.02]], 0.07, 0.045, 10, 12); f.bola(P.avessoAcesoRosa, [0.058, 0.058, 0.058], [-0.13, 0.45, 0.02], undefined, 12);
    f.rolo(P.esqKoisaFunda, [[0.06, -0.42, 0.02], [0.07, -0.58, 0.02]], 0.07, 0.062, 5, 12); for (const [y, cor] of [[-0.55, P.capyCreme], [-0.59, P.avessoMeia], [-0.63, P.capyCreme]] as const) f.bola(cor, [0.078, 0.034, 0.078], [0.07, y, 0.02], undefined, 14); f.rolo(P.avessoMeia, [[0.07, -0.655, 0.0], [0.07, -0.665, 0.09]], 0.064, 0.064, 4, 12);
    f.rolo(P.esqKoisa, [[0.27, -0.14, 0.06], [0.42, -0.08, 0.1], [0.46, 0.03, 0.12]], 0.05, 0.04, 9, 11); for (const k of [-1, 0, 1]) f.rolo(P.esqKoisaClara, [[0.46, 0.03, 0.12], [0.46 + k * 0.05, 0.095 - Math.abs(k) * 0.02, 0.125]], 0.022, 0.018, 4, 8); f.tubo(P.esqKoisaFunda, [[-0.1, -0.115, 0.306], [-0.05, -0.14, 0.31], [0.0, -0.12, 0.318], [0.05, -0.14, 0.31], [0.1, -0.115, 0.3]], 0.0095, 12, 5);
    return { topo: 0.3, extra: (raiz) => {
      solta(raiz, 'olho', [0.01, 0.03, 0.235], (o) => { o.bola(0xffffff, [0.15, 0.15, 0.075], O, undefined, 20); o.bola(P.esqKoisaBarriga, [0.09, 0.09, 0.03], [0, 0, 0.058], undefined, 16); o.bola(P.koiOlho, [0.052, 0.062, 0.022], [0, 0, 0.078], undefined, 14); o.bola(0xffffff, [0.022, 0.024, 0.01], [-0.022, 0.03, 0.096], undefined, 8); });
      solta(raiz, 'palpebra', [0.01, 0.03, 0.235], (o) => { o.peca(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(0), P.esqKoisaClara, O, undefined, [0.158, 0.158, 0.085]); });
    }, bobo: (t, c, x) => { const q = acha(x, 'palpebra'), o = acha(x, 'olho'), k = t % 4.6, pisca = k < 0.34 ? Math.sin((k / 0.34) * Math.PI) : k > 2.2 && k < 2.9 ? 0.55 * Math.sin(((k - 2.2) / 0.7) * Math.PI) : 0; if (q) { q.scale.set(1, 0.34 + pisca * 0.66, 1); q.position.y = 0.03 + (1 - pisca) * 0.098 - pisca * 0.16 + pisca * 0.0; q.rotation.x = pisca * 0.35; } if (o) o.rotation.y = Math.sin(t * 0.6) * 0.22; c.scale.set(1 + Math.sin(t * 2) * 0.012, 1 - Math.sin(t * 2) * 0.016, 1); } };
  },
  cadeira: (f) => {
    // só uma cadeira. Não faz nada, e é a mais rara de todas
    const W = P.hinoki, c = P.hinokiClaro, e = P.hinokiEscuro; f.peca(new RoundedBoxGeometry(0.5, 0.055, 0.46, 2, 0.02), c, [0, -0.42, 0]); for (let i = -2; i <= 2; i++) f.peca(new THREE.BoxGeometry(0.006, 0.004, 0.43), e, [i * 0.095, -0.392, 0]);
    for (const s of [-1, 1]) { f.peca(new THREE.CylinderGeometry(0.026, 0.02, 0.42, 10), W, [s * 0.205, -0.645, 0.185], [-0.05, 0, s * 0.05]); f.peca(new THREE.CylinderGeometry(0.026, 0.02, 0.42, 10), W, [s * 0.205, -0.645, -0.185], [0.05, 0, s * 0.05]); f.rolo(W, [[s * 0.205, -0.43, -0.2], [s * 0.205, -0.16, -0.225], [s * 0.2, 0.1, -0.27]], 0.027, 0.024, 8, 10); f.peca(new THREE.CylinderGeometry(0.014, 0.014, 0.37, 8).rotateX(Math.PI / 2), e, [s * 0.212, -0.69, 0]); }
    f.peca(new THREE.CylinderGeometry(0.014, 0.014, 0.41, 8).rotateZ(Math.PI / 2), e, [0, -0.69, 0]); for (const y of [0.04, -0.12]) f.peca(new RoundedBoxGeometry(0.4, 0.085, 0.03, 2, 0.012), y > 0 ? c : W, [0, y, -0.235 + (0.04 - y) * 0.15 - 0.025], [-0.15, 0, 0]); for (const x of [-0.1, 0, 0.1]) f.peca(new THREE.CylinderGeometry(0.011, 0.011, 0.21, 7), e, [x, -0.28, -0.22], [-0.05, 0, 0]);
    return { topo: 0.12, z: -0.13 };
  },
  nada: (f) => {
    // a corrente, e a argola aberta onde devia ter alguma coisa
    f.peca(new THREE.TorusGeometry(0.1, 0.017, 7, 30, Math.PI * 1.72), P.esqMetalFinal, [0, 0, 0], [0, 0, -Math.PI * 1.36]); for (const a of [-Math.PI * 1.36, Math.PI * 0.36]) f.bola(P.esqMetalFinal, [0.02, 0.02, 0.02], [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0], undefined, 8);
    return { topo: 0.1, bobo: balanca };
  },
  'nos-dois-trocados': (f) => {
    const um = new Forja(false); trocado(um, 'ari'); f.juntar(um, new THREE.Matrix4().makeRotationY(0.22).setPosition(-0.27, 0, 0)); f.chapa(P.chaveiroCoracao, coracao(0.062), 0.05, 0.015, [0, 0.3, 0.02]); f.tubo(P.esqMetalFinal, [[-0.2, 0.22, 0], [-0.1, 0.32, 0], [0.1, 0.32, 0], [0.2, 0.22, 0]], 0.014, 14, 7);
    return { topo: 0.37, extra: (raiz) => { const q = solta(raiz, 'renan', [0.27, 0, 0], (r) => trocado(r, 'renan')); q.rotation.y = -0.22; },
      // um estranha o cabelo do outro, um de cada vez
      bobo: (t, _c, x, fig) => { const q = acha(x, 'renan'), a = Math.max(0, Math.sin(t * 1.25)), b = Math.max(0, -Math.sin(t * 1.25)); fig.rotation.z = -Math.sin(t * 9) * 0.03 * a; if (q) { q.rotation.z = Math.sin(t * 9) * 0.05 * b; q.position.y = Math.abs(Math.sin(t * 5)) * 0.02 * b; } } };
  },
};
