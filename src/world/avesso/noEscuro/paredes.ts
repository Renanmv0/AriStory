import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cristalino } from '../../../core/shaders';
import { toon } from '../../../core/materials';
import { ANDAR } from '../../../minigames/cachoeiraNoEscuro';
import { PALETTE as P } from '../../../palette';
import { DEGRAU, LoteVivo, naConta } from '../../chales/cachoeiraAcima/medidas';
import { geoPato } from '../../chales/cachoeiraAcima/bichinhos';
import { tingir } from '../../chales/floresta';
import { PINTADA, pintada } from '../../chales/kit';
import { sorteio } from '../../texturasDeChao';
import type { Andar } from './pecas';

/**
 * AS PAREDES DA CACHOEIRA NO ESCURO: o que há dos dois lados da água em cada andar. As RAÍZES acesas, a BIBLIOTECA de bolhas, o QUARTO
 * das nuvens, e um pedaço de CÉU com a cidade de cá lá embaixo. Tudo é lote, refeito só quando a janela de fileiras anda; o que vive
 * (a bolha que sobe, a cama que boia) se refaz a cada quadro.
 */
const C = (h: number): THREE.Color => new THREE.Color(h), B = (l: number, a: number, f: number, x = 0, y = 0, z = 0): THREE.BufferGeometry => new THREE.BoxGeometry(l, a, f).translate(x, y, z);
const junta = (g: readonly THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(g.map((q0) => { const q = q0.index ? q0.toNonIndexed() : q0; for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(a)) q.deleteAttribute(a); return q; }));
/** de qual andar é a parede da fileira `d` (a virada é no meio da descida da bolha) */
export const andarDa = (d: number): Andar => (Math.max(0, Math.floor((d - 3) / ANDAR)) % 4) as Andar;
export const JANELA_DO_ESCURO = { acima: 8, abaixo: 13 } as const;
const TOTAL = JANELA_DO_ESCURO.acima + JANELA_DO_ESCURO.abaixo + 1;

// ------------------------------------------------------------------ as raízes
/** a terra dos lados: uma fileira só (a da direita; a da esquerda é ela de costas) */
function barranco(lado: 1 | -1, cor: number, cor2: number): THREE.BufferGeometry {
  const xs = [4.9, 5.35, 6.1, 7.2, 8.8, 11, 14, 19, 27], ys = [-0.55, 0.12, 0.62, 1.1, 1.75, 2.6, 3.9, 6, 9], pos: number[] = [], idx: number[] = [], n = xs.length; for (let k = 0; k <= 2; k++) xs.forEach((x, i) => { const t = k / 2; pos.push(x * lado, ys[i] - (t - 0.5) * DEGRAU.alto + Math.sin(x * 2.1 + t * 6.283) * 0.12 * Math.min(1, i / 2), (t - 0.5) * DEGRAU.fundo); });
  for (let k = 0; k < 2; k++) for (let i = 0; i < n - 1; i++) { const a = k * n + i, b = a + n; if (lado > 0) idx.push(a, b, a + 1, a + 1, b, b + 1); else idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const a = C(cor), b = C(cor2); return tingir(g, (q, f, c) => c.copy(a).lerp(b, 0.25 + 0.3 * Math.sin(q.x * 1.3 + f) * Math.cos(f * 2.1)));
}
/** uma RAIZ grossa descendo pelo barranco, com os braços; e a veia acesa que corre por cima dela */
function raizGrossa(semente: number): { corpo: THREE.BufferGeometry; veia: THREE.BufferGeometry } {
  const rnd = sorteio(semente * 97 + 5), clara = C(P.escuroRaizClara), funda = C(P.escuroRaiz), corpos: THREE.BufferGeometry[] = [], veias: THREE.BufferGeometry[] = [], k = DEGRAU.alto / DEGRAU.fundo;
  const tubo = (pts: readonly THREE.Vector3[], r: number, comVeia: boolean): void => { const curva = new THREE.CatmullRomCurve3([...pts]), N = 16, g = new THREE.TubeGeometry(curva, N, r, 7), p = g.attributes.position, m = new THREE.Vector3(), q = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 8) / N; curva.getPointAt(Math.min(1, t), m); q.fromBufferAttribute(p, i).sub(m).multiplyScalar(1.25 - t * 0.85).add(m); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); corpos.push(tingir(g, (_q, f, c) => c.copy(clara).lerp(funda, 0.25 + (f % 5) * 0.13)));
    if (comVeia) { const v = new THREE.CatmullRomCurve3(pts.map((a, i) => a.clone().add(new THREE.Vector3(Math.sin(i * 2.4) * r * 0.45, r * (1.12 - (i / pts.length) * 0.55), r * 0.35)))); veias.push(new THREE.TubeGeometry(v, 20, 0.022, 4)); } };
  const x0 = 1.6 + rnd(), desce = (t: number, x: number, alto: number): THREE.Vector3 => new THREE.Vector3(x, alto - t * 4.6 * k, t * 4.6); tubo([desce(-0.35, x0 + 1.6, 1.9), desce(0, x0 + 0.5, 1.15), desce(0.25, x0 - 0.5, 0.72), desce(0.55, x0 - 0.1, 0.42), desce(0.85, 0.55, 0.28), desce(1.06, 0.1, -0.5)], 0.27, true);
  tubo([desce(0.22, x0 - 0.45, 0.7), desce(0.35, x0 - 1.3, 0.5), desce(0.5, 0.25, 0.2), desce(0.62, -0.05, -0.55)], 0.15, false); tubo([desce(0.5, x0 - 0.1, 0.45), desce(0.66, x0 + 0.9, 0.75), desce(0.95, x0 + 1.5, 0.6)], 0.13, true); return { corpo: junta(corpos), veia: junta(veias) };
}
function cogumelosAcesos(): { pe: THREE.BufferGeometry; chapeu: THREE.BufferGeometry } {
  const pes: THREE.BufferGeometry[] = [], chapeus: THREE.BufferGeometry[] = []; for (const [x, z, h] of [[0, 0, 0.62], [0.3, 0.16, 0.4], [-0.26, 0.2, 0.32]] as const) { pes.push(pintada(new THREE.CylinderGeometry(h * 0.07, h * 0.12, h, 7).translate(x, h / 2 - 0.06, z), P.avessoPe)); chapeus.push(new THREE.LatheGeometry([[0.0001, h * 0.9], [h * 0.36, h * 0.84], [h * 0.37, h * 0.9], [h * 0.25, h * 1.1], [0.0001, h * 1.2]].map(([r, y]) => new THREE.Vector2(r, y)), 12).translate(x, -0.06, z)); } return { pe: junta(pes), chapeu: junta(chapeus) };
}

/** a mesma peça do outro lado da água (o espelho troca a volta dos triângulos, senão ela nasce do avesso) */
const espelho = (g0: THREE.BufferGeometry): THREE.BufferGeometry => { const g = (g0.index ? g0.toNonIndexed() : g0.clone()).scale(-1, 1, 1); for (const a of Object.values(g.attributes) as THREE.BufferAttribute[]) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const q = a.getComponent(i + 1, k); a.setComponent(i + 1, k, a.getComponent(i + 2, k)); a.setComponent(i + 2, k, q); } return g; };

// ------------------------------------------------------------------ a biblioteca
/** uma ESTANTE de costas para o fundo: a frente é `+Z`, 2,7 m de largura, três prateleiras cheias. Os livros claros são o outro lote (acesos) */
function estante(semente: number): { movel: THREE.BufferGeometry; acesos: THREE.BufferGeometry } {
  const rnd = sorteio(semente * 53 + 11), L = 2.7, A = 3.3, F = 0.9, md = P.escuroEstante, cl = P.escuroEstanteClara, partes: THREE.BufferGeometry[] = [pintada(B(L, A, 0.08, 0, A / 2, -F / 2 + 0.04), md), pintada(B(0.1, A, F, -L / 2 + 0.05, A / 2, 0), cl), pintada(B(0.1, A, F, L / 2 - 0.05, A / 2, 0), cl), pintada(B(L + 0.16, 0.13, F + 0.12, 0, A + 0.04, 0.02), cl), pintada(B(L + 0.06, 0.2, F + 0.06, 0, 0.1, 0.01), cl)], acesos: THREE.BufferGeometry[] = [];
  const cores = [P.escuroCapaA, P.escuroCapaB, P.escuroCapaC, P.escuroCapaD, P.escuroOuro, P.escuroRaizClara]; for (let y = 0; y < 4; y++) { const base = 0.2 + y * 0.78; if (y) partes.push(pintada(B(L - 0.16, 0.06, F - 0.06, 0, base - 0.03, 0.01), cl)); for (let x = -L / 2 + 0.16; x < L / 2 - 0.24;) { const g = 0.08 + rnd() * 0.11, h = 0.42 + rnd() * 0.24, tomba = rnd() < 0.1 ? 0.2 : 0, aceso = rnd() < 0.12; if (rnd() < 0.07) { x += 0.2; continue; } const b = B(g - 0.012, h, 0.5, 0, h / 2, 0).rotateZ(-tomba).translate(x + g / 2, base, 0.1 + rnd() * 0.07); if (aceso) acesos.push(b); else partes.push(pintada(b, cores[Math.floor(rnd() * 6)]), pintada(B(g - 0.006, 0.03, 0.51, 0, h * 0.78, 0).rotateZ(-tomba).translate(x + g / 2, base, 0.17), P.escuroOuro)); x += g + tomba * 0.4; } }
  for (let i = 0; i < 5; i++) partes.push(pintada(B(0.5 - i * 0.03, 0.09, 0.36, 0, 0, 0).rotateY(i * 0.35).translate(-0.7 + (semente % 2) * 1.3, A + 0.15 + i * 0.09, 0), cores[(i + semente) % 6])); return { movel: junta(partes), acesos: junta(acesos) };
}
/** um LIVRO ABERTO, voando: as duas folhas em V (batem pela escala do lote) */
function livroAberto(): THREE.BufferGeometry { const folha = (l: 1 | -1): THREE.BufferGeometry[] => { const g = new THREE.PlaneGeometry(0.42, 0.56, 6, 1).rotateX(-Math.PI / 2).translate(0.21, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin((p.getX(i) / 0.42) * Math.PI * 0.8) * 0.13 + p.getX(i) * 0.3); if (l < 0) { g.scale(-1, 1, 1); const q = g.index!; for (let i = 0; i < q.count; i += 3) { const a = q.getX(i); q.setX(i, q.getX(i + 1)); q.setX(i + 1, a); } } g.computeVertexNormals(); const capa = g.clone().scale(1.07, 1, 1.07).translate(0, -0.03, 0), q = capa.index!; for (let i = 0; i < q.count; i += 3) { const a = q.getX(i); q.setX(i, q.getX(i + 1)); q.setX(i + 1, a); } capa.computeVertexNormals(); return [pintada(g, P.escuroPagina), pintada(capa, P.escuroCapaA)]; }; return junta([...folha(1), ...folha(-1)]); }

// ------------------------------------------------------------------ o quarto das nuvens e o céu
/** uma CAMA que boia numa nuvem, com alguém dormindo debaixo da coberta (um pato, de touca) */
function cama(): THREE.BufferGeometry {
  const md = P.escuroEstanteClara, pato = geoPato(false), manta = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.52, 0.34, 0.72).translate(0, 0.42, 0.28), a = C(P.escuroListra), b = C(P.escuroFronha); return junta([pintada(B(1.16, 0.16, 1.86, 0, 0.26, 0), md), pintada(B(1.2, 0.8, 0.1, 0, 0.5, -0.94), md), pintada(B(1.2, 0.5, 0.1, 0, 0.36, 0.94), md), pintada(B(1.02, 0.18, 1.72, 0, 0.4, 0), P.escuroFronha), tingir(manta, (q, _f, c) => c.copy(Math.sin(q.x * 14) > 0 ? a : b)), pintada(new THREE.SphereGeometry(0.36, 12, 8).scale(1, 0.4, 0.62).translate(0, 0.54, -0.6), P.escuroNuvem), pato.cabeca.clone().scale(1.5, 1.5, 1.5).rotateY(-Math.PI / 2).translate(0, 0.66, -0.5), pintada(new THREE.ConeGeometry(0.2, 0.44, 12).rotateX(-0.9).translate(0, 0.94, -0.66), P.escuroListra), pintada(new THREE.SphereGeometry(0.07, 8, 6).translate(0, 1.06, -0.86), P.escuroFronha)]); }
/** a nuvem da parede: as bolas grandes redondinhas, as de dentro mais simples (são mais de cem na tela) */
function nuvemDaqui(): THREE.BufferGeometry { const a = new THREE.Color(0xffffff), b = new THREE.Color(0xb4b0d8); return junta(([[0.84, 0, 0.35, 0, 2], [0.64, -0.85, 0.18, 0.12, 2], [0.62, 0.85, 0.2, 0.05, 1], [0.44, -1.45, 0.05, 0.1, 1], [0.46, 1.42, 0.04, 0.1, 1], [0.5, 0.25, 0.1, 0.55, 1]] as const).map(([r, x, y, z, d]) => tingir(new THREE.IcosahedronGeometry(r, d).scale(1, 0.8, 0.9).translate(x, y, z), (p, _f, c) => c.copy(b).lerp(a, Math.min(1, Math.max(0, p.y * 0.9 + 0.5)))))); }
function luaMinguante(): THREE.BufferGeometry { const s = new THREE.Shape(); s.absarc(0, 0, 0.5, 0.75, Math.PI * 2 - 0.75, false); s.absarc(0.27, 0, 0.36, Math.PI * 2 - 1.24, 1.24, true); return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, -0.07); }
/** um TELHADINHO solto no céu: a casinha, as telhas, a chaminé; a janela é o outro lote */
function casinha(): { casa: THREE.BufferGeometry; janelas: THREE.BufferGeometry } {
  const t = C(P.escuroTelha), u = C(P.escuroRaizClara), empena = new THREE.Shape(); empena.moveTo(-0.95, 0); empena.lineTo(0.95, 0); empena.lineTo(0, 0.95); empena.closePath(); const agua = (l: 1 | -1): THREE.BufferGeometry => tingir(new THREE.BoxGeometry(1.5, 0.1, 1.9, 6, 1, 7).rotateZ(-l * 0.785).translate(l * 0.55, 1.95, 0), (_q, f, c) => c.copy(t).lerp(u, (f % 4) * 0.13)), jan: THREE.BufferGeometry[] = []; for (const x of [-0.42, 0.42]) for (const y of [0.45, 1.05]) jan.push(B(0.34, 0.36, 0.04, x, y, 0.82)); jan.push(B(0.26, 0.26, 0.04, 0, 1.78, 0.82));
  const pedra = new THREE.IcosahedronGeometry(1.05, 1).scale(1.05, 0.62, 0.95).translate(0, -0.45, 0); return { casa: junta([pintada(B(1.8, 1.5, 1.6, 0, 0.7, 0), P.escuroParede), pintada(new THREE.ExtrudeGeometry(empena, { depth: 1.6, bevelEnabled: false }).translate(0, 1.45, -0.8), P.escuroParede), agua(1), agua(-1), pintada(B(0.26, 0.7, 0.26, 0.55, 2.3, -0.3), P.escuroRaizClara), pintada(pedra, P.escuroNuvemFunda)]), janelas: junta(jan) };
}

export interface LuzDaParede { x: number; y: number; z: number; e: number; cor: number; f: number }
const LADOS = [1, -1] as const;
export class ParedesDoEscuro {
  readonly grupo = new THREE.Group(); /** os pontos acesos da janela de agora (quem os desenha é o palco) */ readonly luzes: LuzDaParede[] = [];
  private readonly l: Record<string, LoteVivo> = {}; private base = -999; private readonly camas: Array<{ x: number; y: number; z: number; g: number; f: number }> = []; private readonly livros: Array<{ x: number; y: number; z: number; f: number }> = []; private readonly cor = new THREE.Color();
  constructor() {
    const pinta = PINTADA(), novo = (nome: string, g: THREE.BufferGeometry, n: number, mat: THREE.Material = pinta, o: { sombra?: boolean; cor?: boolean } = {}): void => { this.l[nome] = new LoteVivo(g, mat, n, { sombra: o.sombra ?? false, cor: o.cor, nome: `escuro-${nome}` }); this.grupo.add(this.l[nome].malha); };
    LADOS.forEach((s, i) => { novo(`terra${i}`, barranco(s, P.escuroTerra, P.escuroRaiz), TOTAL); novo(`tapete${i}`, barranco(s, P.escuroPreto, P.escuroEstante), TOTAL); });
    [3, 8].forEach((s, i) => { const r = raizGrossa(s); const acesa = toon(P.escuroVeia, { glow: 0.75 }); novo(`raiz${i}0`, r.corpo, 8); novo(`veia${i}0`, r.veia, 8, acesa); novo(`raiz${i}1`, espelho(r.corpo), 8); novo(`veia${i}1`, espelho(r.veia), 8, acesa); const e = estante(s); novo(`estante${i}`, e.movel, 44); novo(`aceso${i}`, e.acesos, 44, toon(P.escuroJanela, { glow: 0.7 })); });
    const c = cogumelosAcesos(); novo('pe', c.pe, 40); [P.avessoAceso, P.avessoAcesoRosa, P.avessoAcesoAzul].forEach((q, i) => novo(`chapeu${i}`, c.chapeu, 26, toon(q, { glow: 0.72 })));
    novo('livro', livroAberto(), 14); novo('nuvem', nuvemDaqui(), 140, pinta, { cor: true }); novo('cama', cama(), 8); novo('lua', luaMinguante(), 12, toon(P.escuroLua, { glow: 0.75 })); const k = casinha(); novo('casa', k.casa, 16); novo('janela', k.janelas, 16, toon(P.escuroJanela, { glow: 0.85 }));
    const bolha = pintada(new THREE.SphereGeometry(1, 18, 12), P.avessoRioCrista); novo('bolha', bolha, 40, cristalino(0.16, 0.75)); this.grupo.name = 'paredes-do-escuro';
  }
  private t = 0;
  quadro(base: number, dt: number): void {
    this.t += dt; if (base !== this.base) { this.base = base; this.montar(base); } const t = this.t, L = this.l; L.cama.limpa(); L.livro.limpa(); L.bolha.limpa();
    for (const q of this.camas) { const s = Math.sin(t * 0.7 + q.f); L.cama.por(q.x, q.y + s * 0.14, q.z, q.g, 1.15, s * 0.03, Math.cos(t * 0.6 + q.f) * 0.05); }
    for (const q of this.livros) { const b = Math.sin(t * 5 + q.f), a = t * 0.35 + q.f; L.livro.por(q.x + Math.cos(a) * 0.5, q.y + Math.sin(t * 0.9 + q.f) * 0.3 + b * 0.03, q.z + Math.sin(a) * 0.4, -a, 1.1, 0.35, 0, 0.55 + (b * 0.5 + 0.5) * 1.1); }
    // as bolhas sobem devagar em todos os andares; na biblioteca são muitas
    for (let i = 0; i < 40; i++) { const d0 = base - 11 + ((i * 7.31) % 24), a = andarDa(d0), muitas = a === 1 || i % 3 === 0; if (!muitas) continue; const s = naConta(i, 3), sobe = (t * (0.35 + s * 0.3) + s * 9) % 5, lado = i % 2 ? 1 : -1, x = lado * (5.3 + naConta(i, 4) * 5.5) + Math.sin(t * 0.8 + i) * 0.25, r = (0.1 + s * 0.26) * Math.min(1, sobe * 2, (5 - sobe) * 2); if (r > 0.02) L.bolha.por(x, -d0 * DEGRAU.alto + 0.5 + sobe, d0 * DEGRAU.fundo, 0, r, 0, Math.sin(t * 2 + i) * 0.1, r * (1 + Math.sin(t * 3 + i) * 0.05)); }
    L.cama.fim(); L.livro.fim(); L.bolha.fim();
  }
  private montar(base: number): void {
    const L = this.l, T = DEGRAU, v = (d: number, x: number, y: number, z = 0): [number, number, number] => [x, -d * T.alto + y, d * T.fundo + z]; for (const q of Object.values(L)) q.limpa(); this.luzes.length = this.camas.length = this.livros.length = 0;
    const luz = (p: readonly [number, number, number], e: number, cor: number, f: number): void => { this.luzes.push({ x: p[0], y: p[1], z: p[2], e, cor, f }); };
    for (let d = base - JANELA_DO_ESCURO.acima; d <= base + JANELA_DO_ESCURO.abaixo; d++) {
      const a = andarDa(d), z = v(d, 0, 0); LADOS.forEach((s, i) => {
        const n = (k: number): number => naConta(d * 2 + i, k + 200); if (a === 0) L[`terra${i}`].por(...z); else if (a === 1) L[`tapete${i}`].por(...z);
        if (a === 0) {
          if ((d + i * 2) % 4 === 0) { const k = n(1) < 0.5 ? 0 : 1; for (const q of ['raiz', 'veia']) L[`${q}${k}${i}`].por(...v(d, s * 5.05, 0.25 + n(2) * 0.2)); }
          for (let k = 0; k < 2; k++) if (n(5 + k) < 0.34) { const x = 5.7 + n(8 + k) * 4.5, y = 0.35 + (x - 5.7) * 0.42, e = 0.8 + n(10 + k) * 0.9, c = Math.floor(n(12 + k) * 3), p = v(d, s * x, y, (n(14 + k) - 0.5) * 1.1); L.pe.por(...p, n(16 + k) * 6, e); L[`chapeu${c}`].por(...p, n(16 + k) * 6, e); luz([p[0], p[1] + e * 0.6, p[2]], e * 2.4, [P.avessoAceso, P.avessoAcesoRosa, P.avessoAcesoAzul][c], n(18) * 6); }
        } else if (a === 1) {
          if (d % 2 === 0) for (let k = 0; k < 2; k++) { const x = 6.85 + k * 3.0, j = n(20 + k) < 0.5 ? 0 : 1; for (const q of ['estante', 'aceso']) L[`${q}${j}`].por(...v(d, s * x, 0.05 + k * 1.1, -0.2), -s * (0.14 + k * 0.05), 1); if (!k) luz(v(d, s * 6.2, 2.0, 0.7), 2.6, P.escuroJanela, n(22) * 6); }
          if (n(24) < 0.24) { const p = v(d, s * (4.6 + n(25) * 2.4), 2.6 + n(26) * 1.4); this.livros.push({ x: p[0], y: p[1], z: p[2], f: n(27) * 6 }); }
        } else {
          const perto = a === 2 ? 3 : 1; for (let k = 0; k < perto; k++) { const x = 5.75 + k * 2.3 + n(30 + k) * 0.7, e = (0.72 + n(33 + k) * 0.5) * (1 + k * 0.28); this.cor.setHex(P.escuroNuvem).lerp(this.corB.setHex(P.escuroNuvemFunda), (a === 2 ? 0.22 : 0.55) + n(36 + k) * 0.25); L.nuvem.por(...v(d, s * x, -0.35 + k * 0.55 - (1 - n(38 + k)) * 0.3, (n(39 + k) - 0.5) * 0.6), n(42 + k) * 6, e, 0, 0, e * 0.85, e, this.cor); }
          if (a === 2) { if (n(45) < 0.17) { const p = v(d, s * (7.6 + n(46) * 2.2), 1.9 + n(47) * 0.8); this.camas.push({ x: p[0], y: p[1], z: p[2], g: -s * (0.35 + n(48) * 0.5), f: n(49) * 6 }); this.cor.setHex(P.escuroNuvem); L.nuvem.por(p[0], p[1] - 0.45, p[2], n(50) * 6, 0.85, 0, 0, 0.55, 0.9, this.cor); } else if (n(51) < 0.24) { const p = v(d, s * (5.9 + n(52) * 2.6), 2.5 + n(53) * 1.1); L.lua.por(...p, -s * 0.25, 0.85 + n(54) * 0.4, 0, s > 0 ? 0.35 : 2.8); luz(p, 3, P.escuroLua, n(55) * 6); } }
          else if (n(56) < 0.3) { const e = 0.85 + n(57) * 0.5, p = v(d, s * (7.1 + n(58) * 3.4), -0.2 + n(59) * 1.6), g = -s * (0.2 + n(60) * 0.35); L.casa.por(...p, g, e); L.janela.por(...p, g, e); luz([p[0], p[1] + 0.8 * e, p[2] + 0.9], 2.3 * e, P.escuroJanela, n(61) * 6); }
        }
      });
    }
    for (const [k, q] of Object.entries(L)) if (!['cama', 'livro', 'bolha'].includes(k)) q.fim();
  }
  private readonly corB = new THREE.Color();
}
