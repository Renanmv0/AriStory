import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { por, texturaDePlaca } from '../moveisDaBoutique';
import { tramaDeTecido } from '../texturasDeCasa';
import { CABINE as C, fita, lateral, secao } from './cabineDoAviao';
import { caixa, comTextura, haste, impressa, pronta, tela } from './kit';
import { ComandosDoCockpit } from './comandosDoCockpit';
import { TelasDoCockpit } from './telasDoCockpit';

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

export class Cockpit {
  readonly group = new THREE.Group();
  /** onde cada um senta (olhando para `+X`): o Themba do lado de lá, a Clotilde do lado da câmera */
  readonly manetes = new THREE.Group();
  readonly telas = new TelasDoCockpit();
  readonly comandos: ComandosDoCockpit;
  /** os dois manches (0 é o do Themba): giram juntos, como os de verdade */
  readonly manches: THREE.Group[] = [];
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
    const te = new THREE.Group(); te.position.set(K.beira + 0.082, (K.baixo + K.topo) / 2 - 0.006, 0); te.rotation.set(0, -Math.PI / 2, 0); g.add(te); const t2 = tela(te, this.telas.textura, Z * 2 - 0.3, 0.3, 0, 0, 0); t2.rotation.x = -0.22;
    // ---- o console do meio: as manetes de coração, os botões e a luz de cada um
    const cs = comTextura(caixa(1.44, 0.62, 0.36, 0.05, 2), tramaDeTecido(), P.aeroGrafite); cs.position.set(9.38, 0.31, 0); g.add(cs);
    const mt = this.manetes; mt.name = 'manetes'; mt.position.set(9.78, 0.6, 0); g.add(mt); for (const z of [-0.06, 0.06]) { const h2 = haste(mt, P.inox, 0.012, 0.2, 0, 0, z, 8); void h2; const co = new THREE.Shape(); co.moveTo(0, -0.04); co.bezierCurveTo(-0.066, 0.006, -0.04, 0.056, 0, 0.025); co.bezierCurveTo(0.04, 0.056, 0.066, 0.006, 0, -0.04); por(mt, new THREE.ExtrudeGeometry(co, { depth: 0.024, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(0, 0, -0.012), z < 0 ? P.aeroCoral : P.aeroPlaca, 0, 0.235, z); } mt.rotation.z = 0.5;
    // ---- as poltronas de pele de carneiro e as listas telefônicas da Clotilde
    for (const s of [-1, 1]) {
      const p = K.poltrona, q = new THREE.Group(); q.position.set(p.x, 0, s * p.z); g.add(q); haste(q, P.aeroAluminio, 0.09, 0.32, -0.05, 0, 0, 14); por(q, new THREE.CylinderGeometry(0.24, 0.26, 0.04, 24), P.aeroGrafite, -0.05, 0.02, 0); por(q, caixa(0.6, 0.16, 0.66, 0.07, 3), P.aeroSeda, 0.0, p.assento - 0.08, 0); por(q, caixa(0.64, 0.07, 0.7, 0.03, 2), P.aeroCourino, 0, p.assento - 0.19, 0);
      const e = new THREE.Group(); e.position.set(-0.32, p.assento - 0.06, 0); e.rotation.z = 0.1; q.add(e); por(e, caixa(0.15, 0.72, 0.62, 0.07, 3), P.aeroSeda, 0, 0.34, 0); por(e, caixa(0.07, 0.78, 0.66, 0.03, 2), P.aeroCourino, -0.085, 0.36, 0); por(e, caixa(0.13, 0.2, 0.38, 0.06, 3), P.aeroCourino, 0.0, 0.79, 0); for (const z of [-0.36, 0.36]) por(q, caixa(0.36, 0.05, 0.08, 0.024, 2), P.aeroCourino, -0.05, p.assento + 0.2, z);
      if (s > 0) for (let i = 0; i < 3; i++) { const l = por(q, caixa(0.42, 0.1, 0.5, 0.012, 1), [P.aeroPlaca, P.aeroSeda, P.aeroPlaca][i], 0.02, p.assento + 0.052 + i * 0.104, 0); l.rotation.y = (i - 1) * 0.12; por(q, caixa(0.4, 0.07, 0.47, 0.004, 1), 0xf3ecd8, 0.034, p.assento + 0.052 + i * 0.104, 0.006).rotation.y = (i - 1) * 0.12; }
      // o manche: a coluna e o chifre
      const y = s < 0 ? 0.72 : 0.98, mx = p.x + (s < 0 ? 0.42 : 0.3); const mc = new THREE.Group(); mc.name = `manche-${s < 0 ? 0 : 1}`; mc.position.set(mx, y, s * p.z); g.add(mc); this.manches.push(mc); por(g, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(10.32, 0.4, s * p.z), new THREE.Vector3(10.0, y - 0.06, s * p.z), new THREE.Vector3(mx, y, s * p.z)), 14, 0.028, 8), P.aeroGrafite); const l = s < 0 ? 0.15 : 0.11; por(mc, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.11, -l], [0, 0, -l * 0.95], [0, -0.03, 0], [0, 0, l * 0.95], [0, 0.11, l]].map(([a, b, d]) => new THREE.Vector3(a, b, d))), 26, 0.02, 8), P.aeroPreto); por(mc, new THREE.SphereGeometry(0.034, 12, 9), P.boutiqueOuro, 0, -0.03, 0);
    }
    // ---- a fotografia no alto do painel, com o cordãozinho e o pingente de coração
    const fo = new THREE.Group(); fo.position.set(K.foto.x + 0.02, K.foto.y + 0.075, K.foto.z); fo.rotation.set(0, -Math.PI / 2, 0); g.add(fo); const f2 = new THREE.Group(); f2.rotation.x = -0.24; f2.scale.setScalar(0.7); f2.position.y = -0.035; fo.add(f2); por(f2, caixa(0.31, 0.25, 0.012, 0.006, 1), P.boutiqueOuro, 0, 0, -0.008); por(f2, caixa(0.27, 0.21, 0.01, 0.004, 1), P.aeroRipadoEscuro, 0, 0, -0.014); por(f2, caixa(0.035, 0.2, 0.01, 0.004, 1), P.boutiqueOuro, 0, -0.03, -0.03).rotation.x = 0.16; impressa(f2, fotoDosDois(), 0.285, 0.223, 0, 0, 0.0005);
    this.comandos = new ComandosDoCockpit(g, { baixo: B, cima: T });
    pronta(g, 'cockpit'); this.deUmaVez(false);
  }

  /** o quanto as manetes estão para a frente (0 a 1) e onde fica o coração de cada uma, no mundo */
  forca = 0;
  empurrar(k: number): void { this.forca = k; this.manetes.rotation.z = 0.5 - k; }
  coracao(lado: 0 | 1, v = new THREE.Vector3()): THREE.Vector3 { const a = this.manetes.rotation.z; return v.set(9.78 - Math.sin(a) * 0.24, 0.6 + Math.cos(a) * 0.24, lado ? 0.06 : -0.06); }
  /** o manche: `rola` para os lados, `puxa` de 0 a 1 */
  manche(rola: number, puxa = 0): void { this.manches.forEach((m) => { m.rotation.x = rola; m.position.x = (m.userData.x ??= m.position.x) as number - puxa * 0.09; }); }
  /** o painel inteiro ligado (voando) ou apagado (no portão), sem animação */
  deUmaVez(ligado: boolean): void {
    const e = this.telas.estado, c = this.comandos; e.luz = ligado ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0]; e.motor = ligado ? [0.78, 0.78] : [0, 0]; e.velocidade = ligado ? 450 : 0; e.altura = ligado ? 9000 : 0; e.nariz = e.rola = 0; e.lista = ligado ? [{ texto: 'VOAR: voando', feito: true }, { texto: 'JUNTOS: sempre', feito: true }, { texto: 'COMANDANTE: calmo', feito: true }] : [];
    c.acender(ligado); c.chuva = false; c.trem.rotation.z = ligado ? -0.5 : 0.5; c.flape.rotation.z = ligado ? -0.35 : 0.35; c.tampinhas.forEach((t) => { t.rotation.x = ligado ? -1.9 : 0; }); this.empurrar(ligado ? 0.8 : 0); this.manche(0);
  }
  update(dt: number): void { this.telas.update(dt); this.comandos.update(dt); }
}
