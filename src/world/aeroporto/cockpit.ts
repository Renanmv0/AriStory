import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { por, texturaDePlaca } from '../moveisDaBoutique';
import { tramaDeTecido } from '../texturasDeCasa';
import { sorteio } from '../texturasDeChao';
import { CABINE as C, fita, lateral, secao } from './cabineDoAviao';
import { caixa, comTextura, haste, impressa, juntas, pronta, tela } from './kit';
import { letra } from './texturasDoAeroporto';

/**
 * A CABINE DOS PILOTOS: o painel com as telas, os dois manches, o console das manetes no meio, o para-brisa em volta do
 * nariz (sem os vidros do lado da câmera), as duas poltronas — a da Clotilde com as listas telefônicas em cima — e a
 * fotografia antiga presa no painel.
 */
export const COCKPIT = {
  poltrona: { x: 9.2, z: 0.84, assento: 0.52 },
  /** o quanto a Clotilde sobe com as listas telefônicas */
  listas: 0.34,
  /** a beira do painel (o `x`), a altura de baixo e a de cima dela */
  beira: 9.98, baixo: 0.74, topo: 1.06,
  foto: { x: 9.965, y: 1.2, z: 0 },
} as const;
const K = COCKPIT;

/** a foto dos dois pequenos: o avestruzinho e a pintinha de óculos de aviador olhando um avião passar */
export function fotoDosDois(): THREE.CanvasTexture {
  return texturaDePlaca('aero-foto-dos-dois', 512, 400, (c, w, h) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(22, 20, w - 44, h - 88); c.clip(); const g = c.createLinearGradient(0, 0, 0, h * 0.7); g.addColorStop(0, '#e9b98a'); g.addColorStop(1, '#fbe6c4'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3d0'; c.beginPath(); c.arc(w * 0.76, h * 0.42, 44, 0, 7); c.fill(); c.fillStyle = '#b98d5a'; c.fillRect(0, h * 0.62, w, h); c.fillStyle = '#a57a4c'; for (let i = 0; i < 40; i++) c.fillRect((i * 137) % w, h * 0.63 + (i * 53) % 60, 26, 3);
    c.fillStyle = '#fffdf6'; c.save(); c.translate(w * 0.62, h * 0.2); c.rotate(-0.2); c.beginPath(); c.ellipse(0, 0, 58, 10, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(6, 0); c.lineTo(-22, 34); c.lineTo(-8, 34); c.lineTo(26, 0); c.lineTo(-8, -26); c.lineTo(-20, -26); c.fill(); c.beginPath(); c.moveTo(-52, 0); c.lineTo(-66, -22); c.lineTo(-52, -22); c.lineTo(-38, 0); c.fill(); c.restore();
    const e = (x: number, y: number, a: number, b: number, cor: string, r = 0): void => { c.fillStyle = cor; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
    // ele, de costas para a gente e de cara para o céu
    c.strokeStyle = '#d9987a'; c.lineWidth = 9; c.lineCap = 'round'; for (const s of [-12, 14]) { c.beginPath(); c.moveTo(w * 0.33 + s, h * 0.6); c.lineTo(w * 0.33 + s, h * 0.74); c.stroke(); } e(w * 0.33, h * 0.54, 48, 38, '#5a4a4e'); e(w * 0.24, h * 0.5, 18, 26, '#fdf8ef', 0.5); c.lineWidth = 17; c.strokeStyle = '#eab39a'; c.beginPath(); c.moveTo(w * 0.36, h * 0.46); c.quadraticCurveTo(w * 0.36, h * 0.34, w * 0.39, h * 0.28); c.stroke(); e(w * 0.4, h * 0.25, 27, 24, '#eab39a'); e(w * 0.455, h * 0.24, 17, 7, '#f0a254', -0.3); e(w * 0.415, h * 0.225, 6, 7, '#2b2024');
    c.strokeStyle = '#fdf8ef'; c.lineWidth = 11; for (const [x, y] of [[w * 0.2, h * 0.4], [w * 0.47, h * 0.43]]) { c.beginPath(); c.moveTo(w * 0.33, h * 0.5); c.lineTo(x, y); c.stroke(); }
    // ela, pequenininha, com os óculos e a lista
    c.strokeStyle = '#f5b23c'; c.lineWidth = 6; for (const s of [-8, 8]) { c.beginPath(); c.moveTo(w * 0.6 + s, h * 0.68); c.lineTo(w * 0.6 + s, h * 0.74); c.stroke(); } e(w * 0.6, h * 0.62, 32, 30, '#ffe6a6'); e(w * 0.6, h * 0.51, 24, 22, '#ffe6a6'); e(w * 0.605, h * 0.445, 6, 11, '#e2483f'); c.fillStyle = '#f5b23c'; c.beginPath(); c.moveTo(w * 0.645, h * 0.5); c.lineTo(w * 0.675, h * 0.488); c.lineTo(w * 0.645, h * 0.525); c.fill(); c.strokeStyle = '#0f6e84'; c.lineWidth = 5; c.beginPath(); c.arc(w * 0.62, h * 0.5, 10, 0, 7); c.stroke(); e(w * 0.622, h * 0.5, 4, 5, '#2b2024'); c.fillStyle = '#ffffff'; c.save(); c.translate(w * 0.545, h * 0.6); c.rotate(-0.2); c.fillRect(-13, -18, 26, 34); c.fillStyle = '#9a9184'; c.fillRect(-8, -10, 14, 3); c.restore();
    c.restore(); c.fillStyle = '#6b5a4a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 34px Nunito, sans-serif'; c.fillText('1. voar   2. juntos', w / 2, h - 34);
  });
}

function painelDeTelas(): THREE.CanvasTexture {
  return texturaDePlaca('aero-painel-do-cockpit', 1536, 256, (c, w, h) => {
    c.fillStyle = '#39434d'; c.fillRect(0, 0, w, h); const q = (x: number, l: number, f: () => void): void => { c.save(); c.fillStyle = '#12161b'; c.beginPath(); c.roundRect(x, 18, l, h - 36, 16); c.fill(); c.beginPath(); c.roundRect(x + 10, 28, l - 20, h - 56, 10); c.clip(); c.translate(x + 10, 28); f(); c.restore(); }; const L = 230, A = h - 56;
    for (const x of [60, w - 60 - L]) q(x, L, () => { c.fillStyle = '#4aa9e0'; c.fillRect(0, 0, L, A / 2); c.fillStyle = '#a8713f'; c.fillRect(0, A / 2, L, A); c.fillStyle = '#ffffff'; c.fillRect(0, A / 2 - 2, L, 4); for (let i = -3; i <= 3; i++) if (i) c.fillRect(L / 2 - 26, A / 2 + i * 22, 52, 3); c.fillStyle = '#ffd23f'; c.fillRect(L / 2 - 74, A / 2 - 4, 46, 8); c.fillRect(L / 2 + 10, A / 2 - 4, 46, 8); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, 36, A); c.fillRect(L - 58, 0, 40, A); c.fillStyle = '#7be8b4'; c.font = letra(18, 800); for (let i = 0; i < 6; i++) { c.fillText(String(120 + i * 10), 4, 20 + i * 34); } });
    for (const [x, qual] of [[330, 0], [w - 330 - L, 1]] as const) q(x, L, () => { c.fillStyle = '#0e2438'; c.fillRect(0, 0, L, A); c.strokeStyle = '#2f6f8a'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(L / 2 - 10, A, i * 58, Math.PI, 0); c.stroke(); } c.strokeStyle = '#ff7a66'; c.lineWidth = 6; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(L / 2 - 10, A - 8); c.quadraticCurveTo(qual ? 40 : L - 60, A * 0.6, L / 2 + (qual ? -20 : 24), 40); c.stroke(); c.setLineDash([]); c.fillStyle = '#ff7a66'; const cx = L / 2 + (qual ? -20 : 24), cy = 32, t = 13; c.beginPath(); c.moveTo(cx, cy + t); c.bezierCurveTo(cx - t * 1.9, cy - t * 0.3, cx - t, cy - t * 1.5, cx, cy - t * 0.5); c.bezierCurveTo(cx + t, cy - t * 1.5, cx + t * 1.9, cy - t * 0.3, cx, cy + t); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(L / 2 - 10, A - 26); c.lineTo(L / 2 - 22, A - 4); c.lineTo(L / 2 + 2, A - 4); c.fill(); });
    q(w / 2 - 150, 280, () => { c.fillStyle = '#0c1a16'; c.fillRect(0, 0, 280, A); for (let i = 0; i < 4; i++) { const x = 46 + i * 60; c.strokeStyle = '#7be8b4'; c.lineWidth = 6; c.beginPath(); c.arc(x, 56, 22, 2.4, 6.4); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 56); c.lineTo(x + 14, 42 + i * 3); c.stroke(); } c.fillStyle = '#7be8b4'; c.font = letra(21, 800); ['PORTAS: fechadas', 'CINTOS: abraçados', 'COMANDANTE: calmo?'].forEach((t, i) => { c.fillStyle = i === 2 ? '#ffd23f' : '#7be8b4'; c.fillText(t, 26, 118 + i * 30); }); });
  });
}

export class Cockpit {
  readonly group = new THREE.Group();
  /** onde cada um senta (olhando para `+X`): o Themba do lado de lá, a Clotilde do lado da câmera */
  readonly manetes = new THREE.Group();
  constructor() {
    const g = this.group, M = C.painel + 0.12;
    // ---- as paredes baixas em volta, e o para-brisa: do lado de lá e em volta do nariz
    por(g, fita(8.3, M, 0, 1.0, -1, 0, 8, 6), toon(P.aeroGrafite, { doubleSide: true })); por(g, fita(8.3, M, 0.98, 1.03, -1, -0.03, 8, 1), P.aeroCoral);
    const pt = (x: number, y: number, lado: number): THREE.Vector3 => new THREE.Vector3(x, y, lado * lateral(x, y)); const alto = 2.18, B: THREE.Vector3[] = [], T: THREE.Vector3[] = [];
    for (const x of [8.32, 9.35, 10.4]) { B.push(pt(x, 1.03, -1)); T.push(pt(x, alto, -1)); } for (const [a, r] of [[-0.95, 1], [-0.3, 1.12], [0.3, 1.12]] as const) { B.push(new THREE.Vector3(10.5 + Math.cos(a) * 1.45 * r, 1.04, Math.sin(a) * 2.15)); T.push(new THREE.Vector3(10.35 + Math.cos(a) * 0.82 * r, alto - 0.04, Math.sin(a) * 1.9)); }
    const barra = (l: THREE.Vector3[], r: number, cor: number): void => { por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l, false, 'centripetal'), 40, r, 9), cor); }; barra(T, 0.05, P.aeroAco); barra(B, 0.045, P.aeroAluminio); B.forEach((b, i) => { por(g, new THREE.TubeGeometry(new THREE.LineCurve3(b, T[i]), 1, i === B.length - 1 ? 0.05 : 0.038, 9), P.aeroAco); });
    { const ps: number[] = [], ix: number[] = []; for (let i = 0; i < B.length; i++) { ps.push(B[i].x, B[i].y, B[i].z, T[i].x, T[i].y, T[i].z); if (i) { const q = (i - 1) * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const v = new THREE.BufferGeometry(); v.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); v.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(ps.length / 3 * 2), 2)); v.setIndex(ix); v.computeVertexNormals(); const m = por(g, v, toon(P.aeroVidro, { opacity: 0.12, doubleSide: true })); m.userData.semSombra = true; }
    por(g, new THREE.CapsuleGeometry(0.06, 0.42, 4, 10).rotateX(Math.PI / 2), P.aeroGrafite, 9.7, alto - 0.03, -lateral(9.7, alto) + 0.1);
    // ---- o tampo do nariz (o que o para-brisa tem na frente) e o painel, com a aba por cima das telas
    const na = new THREE.Shape(), xs = Array.from({ length: 13 }, (_, i) => M + (C.nariz - 0.01 - M) * (1 - Math.pow(1 - i / 12, 1.7))); na.moveTo(M, lateral(M, 1.02, 0.12)); for (const x of xs) na.lineTo(x, Math.max(0, lateral(x, Math.min(1.02, secao(x).y + secao(x).r * 0.98), 0.12))); for (const x of [...xs].reverse()) na.lineTo(x, -Math.max(0, lateral(x, Math.min(1.02, secao(x).y + secao(x).r * 0.98), 0.12))); na.closePath();
    por(g, new THREE.ShapeGeometry(na).rotateX(-Math.PI / 2), toon(P.aeroAco, { doubleSide: true }), 0, 1.018, 0);
    // o friso que arremata o tampo com a lataria
    por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...xs.map((x) => new THREE.Vector3(x, 1.02, lateral(x, Math.min(1.02, secao(x).y + secao(x).r * 0.98), 0.125))), ...[...xs].reverse().slice(1).map((x) => new THREE.Vector3(x, 1.02, -lateral(x, Math.min(1.02, secao(x).y + secao(x).r * 0.98), 0.125)))]), 90, 0.022, 7), P.aeroAluminio);
    const Z = lateral(10.3, 0.9) - 0.03, corpo = new THREE.Shape(); corpo.moveTo(10.64, 0.0); corpo.lineTo(10.36, 0.0); corpo.lineTo(10.3, 0.62); corpo.lineTo(K.beira + 0.05, K.baixo); corpo.lineTo(K.beira + 0.12, K.topo); corpo.lineTo(10.66, 1.16); corpo.closePath(); por(g, new THREE.ExtrudeGeometry(corpo, { depth: Z * 2, bevelEnabled: false }).translate(0, 0, -Z), P.aeroGrafite);
    const aba = por(g, caixa(0.62, 0.05, Z * 2 + 0.02, 0.024, 2), P.aeroGrafite, 10.22, 1.1, 0); aba.rotation.z = 0.08; por(g, caixa(0.06, 0.05, Z * 2 - 0.1, 0.02, 1), P.aeroCoral, 9.93, 1.075, 0);
    const te = new THREE.Group(); te.position.set(K.beira + 0.082, (K.baixo + K.topo) / 2 - 0.006, 0); te.rotation.set(0, -Math.PI / 2, 0); g.add(te); const t2 = tela(te, painelDeTelas(), Z * 2 - 0.3, 0.3, 0, 0, 0); t2.rotation.x = -0.22;
    // ---- o console do meio: as manetes de coração, os botões e a luz de cada um
    const cs = comTextura(caixa(1.0, 0.62, 0.36, 0.05, 2), tramaDeTecido(), P.aeroGrafite); cs.position.set(9.6, 0.31, 0); g.add(cs); const r = sorteio(41), bt: Array<[THREE.BufferGeometry[], number, number]> = [[[], P.aeroPlaca, 0.7], [[], 0x7be8b4, 0.7], [[], P.aeroCoral, 0.6], [[], P.aeroAluminio, 0]]; for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) bt[Math.floor(r() * 4)][0].push(caixa(0.036, 0.022, 0.044, 0.008, 1).translate(9.2 + i * 0.062, 0.63, -0.11 + k * 0.074)); for (const [l, cor, glow] of bt) if (l.length) por(g, juntas(l), toon(cor, { glow }));
    const mt = this.manetes; mt.name = 'manetes'; mt.position.set(9.78, 0.6, 0); g.add(mt); for (const z of [-0.06, 0.06]) { const h2 = haste(mt, P.inox, 0.012, 0.2, 0, 0, z, 8); void h2; const co = new THREE.Shape(); co.moveTo(0, -0.04); co.bezierCurveTo(-0.066, 0.006, -0.04, 0.056, 0, 0.025); co.bezierCurveTo(0.04, 0.056, 0.066, 0.006, 0, -0.04); por(mt, new THREE.ExtrudeGeometry(co, { depth: 0.024, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(0, 0, -0.012), z < 0 ? P.aeroCoral : P.aeroPlaca, 0, 0.235, z); } mt.rotation.z = 0.5;
    // ---- as poltronas de pele de carneiro e as listas telefônicas da Clotilde
    for (const s of [-1, 1]) {
      const p = K.poltrona, q = new THREE.Group(); q.position.set(p.x, 0, s * p.z); g.add(q); haste(q, P.aeroAluminio, 0.09, 0.32, -0.05, 0, 0, 14); por(q, new THREE.CylinderGeometry(0.24, 0.26, 0.04, 24), P.aeroGrafite, -0.05, 0.02, 0); por(q, caixa(0.6, 0.16, 0.66, 0.07, 3), P.aeroSeda, 0.0, p.assento - 0.08, 0); por(q, caixa(0.64, 0.07, 0.7, 0.03, 2), P.aeroCourino, 0, p.assento - 0.19, 0);
      const e = new THREE.Group(); e.position.set(-0.32, p.assento - 0.06, 0); e.rotation.z = 0.1; q.add(e); por(e, caixa(0.15, 0.72, 0.62, 0.07, 3), P.aeroSeda, 0, 0.34, 0); por(e, caixa(0.07, 0.78, 0.66, 0.03, 2), P.aeroCourino, -0.085, 0.36, 0); por(e, caixa(0.13, 0.2, 0.38, 0.06, 3), P.aeroCourino, 0.0, 0.79, 0); for (const z of [-0.36, 0.36]) por(q, caixa(0.36, 0.05, 0.08, 0.024, 2), P.aeroCourino, -0.05, p.assento + 0.2, z);
      if (s > 0) for (let i = 0; i < 3; i++) { const l = por(q, caixa(0.42, 0.1, 0.5, 0.012, 1), [P.aeroPlaca, P.aeroSeda, P.aeroPlaca][i], 0.02, p.assento + 0.052 + i * 0.104, 0); l.rotation.y = (i - 1) * 0.12; por(q, caixa(0.4, 0.07, 0.47, 0.004, 1), 0xf3ecd8, 0.034, p.assento + 0.052 + i * 0.104, 0.006).rotation.y = (i - 1) * 0.12; }
      // o manche: a coluna e o chifre
      const y = s < 0 ? 0.72 : 0.98, mx = p.x + (s < 0 ? 0.42 : 0.3); const mc = new THREE.Group(); mc.position.set(mx, y, s * p.z); g.add(mc); por(g, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(10.32, 0.4, s * p.z), new THREE.Vector3(10.0, y - 0.06, s * p.z), new THREE.Vector3(mx, y, s * p.z)), 14, 0.028, 8), P.aeroGrafite); const l = s < 0 ? 0.15 : 0.11; por(mc, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.11, -l], [0, 0, -l * 0.95], [0, -0.03, 0], [0, 0, l * 0.95], [0, 0.11, l]].map(([a, b, d]) => new THREE.Vector3(a, b, d))), 26, 0.02, 8), P.aeroPreto); por(mc, new THREE.SphereGeometry(0.034, 12, 9), P.boutiqueOuro, 0, -0.03, 0);
    }
    // ---- a fotografia no alto do painel, com o cordãozinho e o pingente de coração
    const fo = new THREE.Group(); fo.position.set(K.foto.x + 0.02, K.foto.y + 0.075, K.foto.z); fo.rotation.set(0, -Math.PI / 2, 0); g.add(fo); const f2 = new THREE.Group(); f2.rotation.x = -0.24; f2.scale.setScalar(0.7); f2.position.y = -0.035; fo.add(f2); por(f2, caixa(0.31, 0.25, 0.012, 0.006, 1), P.boutiqueOuro, 0, 0, -0.008); por(f2, caixa(0.27, 0.21, 0.01, 0.004, 1), P.aeroRipadoEscuro, 0, 0, -0.014); por(f2, caixa(0.035, 0.2, 0.01, 0.004, 1), P.boutiqueOuro, 0, -0.03, -0.03).rotation.x = 0.16; impressa(f2, fotoDosDois(), 0.285, 0.223, 0, 0, 0.0005);
    pronta(g, 'cockpit');
  }
}
