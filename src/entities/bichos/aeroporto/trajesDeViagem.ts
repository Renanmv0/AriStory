import * as THREE from 'three';
import { toon } from '../../../core/materials';
import { PALETTE as P } from '../../../palette';
import { novaTextura, sorteio } from '../../../world/texturasDeChao';
import { letra } from '../../../world/uniformeDosGatitos';

/**
 * ===================================== A ROUPA DE VIAGEM DOS VISITANTES
 *
 * Os bichos da fila do clube que aparecem no aeroporto (decisão do Renan, 2026-12-22): o Bento e o
 * Beto de turistas, o coala vendendo travesseiro de pescoço, a Dona Preguiça vendo os aviões com o
 * Tiquinho. O corpo é o da `VisitanteDaPortaria`, com a mesma cor e a mesma marca; o que muda é o
 * que se pendura nele por aqui. Sem traje, a classe monta o bicho de sempre da portaria.
 *
 * As medidas são as do corpo ANTES da escala (a cabeça perto de 0,6).
 */
export type TrajeDeViagem = 'turista' | 'vendedor' | 'aviador' | 'passageira';

export interface CorpoParaVestir {
  corpo: THREE.Group; cabeca: THREE.Group; bracos: readonly THREE.Group[]; pernas: readonly THREE.Group[];
  plano: { quadril: number; tronco: readonly [number, number, number]; cranio: readonly [number, number, number]; membro: number };
  troncoY: number; ficha: string;
}

const por = (pai: THREE.Object3D, geo: THREE.BufferGeometry, cor: number | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh => { const m = new THREE.Mesh(geo, typeof cor === 'number' ? toon(cor) : cor); m.position.set(x, y, z); pai.add(m); return m; };
const bola = (pai: THREE.Object3D, cor: number | THREE.Material, sx: number, sy: number, sz: number, x = 0, y = 0, z = 0, s = 14): THREE.Mesh => { const m = por(pai, new THREE.SphereGeometry(1, s, Math.max(6, Math.round(s * 0.7))), cor, x, y, z); m.scale.set(sx, sy, sz); return m; };
const fio = (pai: THREE.Object3D, cor: number, pts: ReadonlyArray<readonly [number, number, number]>, r: number, segs = 16): THREE.Mesh => por(pai, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))), segs, r, 7), cor);
const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** a havaiana do Beto: hibisco e folha de costela-de-adão, soltos */
function havaiana(): THREE.CanvasTexture {
  return novaTextura('aero-havaiana', 0.24, (c, s) => {
    c.fillStyle = css(P.turistaFlorida); c.fillRect(0, 0, s, s); const r = sorteio(6);
    const em = (x: number, y: number, f: () => void): void => { for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { c.save(); c.translate(x + a * s, y + b * s); f(); c.restore(); } };
    for (let i = 0; i < 9; i++) { const x = r() * s, y = r() * s, g = r() * 7; em(x, y, () => { c.rotate(g); c.fillStyle = css(P.turistaFolha); for (let k = -2; k <= 2; k++) { c.save(); c.rotate(k * 0.42); c.beginPath(); c.ellipse(0, -s * 0.075, s * 0.018, s * 0.075, 0, 0, 7); c.fill(); c.restore(); } }); }
    for (const [x, y, cor] of [[0.22, 0.25, '#fff3d6'], [0.72, 0.12, '#ffd24a'], [0.5, 0.62, '#fff3d6'], [0.08, 0.78, '#ffd24a'], [0.88, 0.7, '#ff9fb8']] as const) em(x * s, y * s, () => { c.fillStyle = cor; for (let k = 0; k < 5; k++) { c.rotate(Math.PI * 0.4); c.beginPath(); c.ellipse(0, -s * 0.055, s * 0.042, s * 0.055, 0, 0, 7); c.fill(); } c.fillStyle = '#d93a2b'; c.beginPath(); c.arc(0, 0, s * 0.022, 0, 7); c.fill(); });
  }, 256);
}
/** a do Bento: aviõezinhos todos do mesmo tamanho, em fila, na mesma direção */
function aviaozinhos(): THREE.CanvasTexture {
  return novaTextura('aero-aviaozinhos', 0.13, (c, s) => {
    c.fillStyle = css(P.turistaAzul); c.fillRect(0, 0, s, s); c.fillStyle = '#ffffff';
    for (const [x, y] of [[0.25, 0.25], [0.75, 0.75]] as const) { c.save(); c.translate(x * s, y * s); c.rotate(0.6); c.scale(s * 0.2, s * 0.2); c.beginPath(); c.ellipse(0, 0, 0.16, 0.9, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(0, -0.3); c.lineTo(0.95, 0.35); c.lineTo(0.95, 0.52); c.lineTo(0, 0.2); c.lineTo(-0.95, 0.52); c.lineTo(-0.95, 0.35); c.fill(); c.beginPath(); c.moveTo(0, 0.55); c.lineTo(0.38, 0.88); c.lineTo(-0.38, 0.88); c.fill(); c.restore(); }
  }, 256);
}
/** o travesseiro de pescoço: a rosquinha aberta de pontas redondas, macia */
export function travesseiroDePescoco(cor: number, r = 0.085, grosso = 0.037): THREE.Group {
  const g = new THREE.Group(), m = toon(cor), a = Math.PI * 1.62;
  const t = por(g, new THREE.TorusGeometry(r, grosso, 12, 30, a), m); t.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 + (Math.PI * 2 - a) / 2 + 0.0001); // a abertura fica para +Z
  for (const s of [-1, 1]) { const an = (Math.PI * 2 - a) / 2; bola(g, m, grosso, grosso, grosso, Math.sin(an) * r * s, 0, Math.cos(an) * r, 14); }
  const c = new THREE.Color(cor).multiplyScalar(0.78).getHex(); const v = por(g, new THREE.TorusGeometry(r + grosso * 0.98, 0.0028, 5, 34, a), c); v.rotation.copy(t.rotation);
  return g;
}

export function vestirTraje(traje: TrajeDeViagem, v: CorpoParaVestir): void {
  if (traje === 'turista') turista(v); else if (traje === 'vendedor') vendedor(v); else if (traje === 'aviador') aviador(v); else passageira(v);
}

function turista(v: CorpoParaVestir): void {
  const { corpo, cabeca: h, bracos, pernas, plano, troncoY: y0, ficha } = v; const [tx, ty, tz] = plano.tronco, [cx, cy, cz] = plano.cranio, bento = ficha === 'bento', mb = plano.membro;
  const casca = (t0: number, t1: number, k: number, mat: THREE.Material | number, p0 = 0, p1 = Math.PI * 2): void => { const g = new THREE.SphereGeometry(1, 34, 14, p0, p1, t0, t1 - t0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * p1 * tx, (1 - u.getY(i)) * -0.5); const m = por(corpo, g, mat, 0, y0, 0); m.scale.set(tx * k, ty * k, tz * k); };
  const naFrente = (x: number, y: number, k: number): number => tz * k * Math.sqrt(Math.max(0, 1 - (x / (tx * k)) ** 2 - ((y - y0) / (ty * k)) ** 2));
  const pano = toon(0xffffff, { mapa: bento ? aviaozinhos() : havaiana(), doubleSide: true }), calca = bento ? P.turistaCaqui : P.turistaBermuda, camisa = bento ? P.turistaAzul : P.turistaFlorida;
  // a bermuda: a parte de baixo do tronco e os dois canos
  casca(1.72, Math.PI, 1.075, calca);
  for (const p of pernas) { por(p, new THREE.CylinderGeometry(mb * 1.35, mb * 1.62, plano.quadril * 0.62, 20), calca, 0, -plano.quadril * 0.2, 0); por(p, new THREE.TorusGeometry(mb * 1.6, 0.0055, 6, 22).rotateX(Math.PI / 2), new THREE.Color(calca).multiplyScalar(0.8).getHex(), 0, -plano.quadril * 0.5, 0); }
  // a camisa: a do Bento abotoada e por dentro; a do Beto aberta por cima da camiseta branca
  if (bento) { casca(0.3, 1.8, 1.09, pano); por(corpo, new THREE.TorusGeometry(1, 0.075, 8, 40).rotateX(Math.PI / 2).scale(tx * 1.04, 0.13, tz * 1.04), P.tiaoCouroEscuro, 0, y0 - ty * 0.24, 0); por(corpo, new THREE.BoxGeometry(0.036, 0.028, 0.008), P.boutiqueOuro, 0, y0 - ty * 0.24, tz * 1.12); for (let k = 0; k < 3; k++) { const y = y0 + ty * (0.52 - k * 0.27); bola(corpo, 0xffffff, 0.0075, 0.0075, 0.004, 0, y, naFrente(0, y, 1.095), 8); } } else {
    casca(0.3, 1.85, 1.07, 0xfffdf6); casca(0.3, 2.02, 1.125, pano, Math.PI / 2 + 0.42, Math.PI * 2 - 0.84);
    for (const s of [-1, 1]) fio(corpo, new THREE.Color(camisa).multiplyScalar(0.8).getHex(), Array.from({ length: 9 }, (_, i) => { const t = 0.45 + i * 0.196, k = 1.128; return [s * Math.sin(0.42) * Math.sin(t) * tx * k, y0 + Math.cos(t) * ty * k, Math.cos(0.42) * Math.sin(t) * tz * k] as const; }), 0.005, 18);
  }
  // a gola: duas pontas deitadas
  for (const s of [-1, 1]) { const g = new THREE.Shape(); g.moveTo(0, 0); g.lineTo(0.052, 0.018); g.lineTo(0.046, -0.03); g.closePath(); const m = por(corpo, new THREE.ExtrudeGeometry(g, { depth: 0.005, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.002, bevelSegments: 1 }), camisa, s * 0.008, y0 + ty * 0.83, naFrente(0.02, y0 + ty * 0.8, 1.13)); m.rotation.set(-0.75, s < 0 ? Math.PI : 0, 0); }
  bracos.forEach((b) => { const gm = new THREE.CylinderGeometry(mb * 0.98, mb * 1.42, 0.085, 20, 1, true), um = gm.attributes.uv; for (let k = 0; k < um.count; k++) um.setXY(k, um.getX(k) * 0.34, um.getY(k) * 0.085); por(b, gm, pano, 0, -0.045, 0); bola(b, camisa, mb * 1.0, mb * 0.72, mb * 1.0, 0, -0.004, 0, 14); por(b, new THREE.TorusGeometry(mb * 1.41, 0.0045, 6, 22).rotateX(Math.PI / 2), new THREE.Color(camisa).multiplyScalar(0.8).getHex(), 0, -0.087, 0); });
  if (bento) {
    // O CERTINHO: o chapéu de safári, o protetor no nariz, a meia na canela com sandália, a câmera e a pochete
    const c = new THREE.Group(); c.position.set(0, cy * 0.55, -0.012); c.rotation.x = -0.1; h.add(c);
    por(c, new THREE.LatheGeometry([[cx * 0.98, 0], [cx * 0.96, 0.03], [cx * 0.8, 0.085], [cx * 0.45, 0.112], [0, 0.118]].map(([x, y]) => new THREE.Vector2(x, y)), 32), P.turistaPalha); por(c, new THREE.LatheGeometry([[cx * 0.95, 0.008], [cx * 1.25, -0.008], [cx * 1.52, -0.032], [cx * 1.53, -0.024], [cx * 1.25, 0.004], [cx * 0.95, 0.018]].map(([x, y]) => new THREE.Vector2(x, y)), 36), toon(P.turistaPalha, { doubleSide: true })); por(c, new THREE.CylinderGeometry(cx * 0.965, cx * 0.99, 0.026, 32), P.turistaCaquiEscuro, 0, 0.019, 0); por(c, new THREE.CylinderGeometry(0.013, 0.013, 0.006, 16), P.boutiqueOuro, 0, 0.118, 0);
    bola(h, 0xffffff, 0.034, 0.011, 0.012, 0, cy * 0.05, cz * 1.02, 12);
    for (const p of pernas) { por(p, new THREE.CylinderGeometry(mb * 1.1, mb * 1.12, 0.05, 18), P.turistaMeia, 0, -plano.quadril + 0.052, 0); bola(p, P.turistaMeia, mb * 1.27, mb * 0.78, mb * 1.93, 0, -plano.quadril + mb * 0.76, mb * 0.8, 14); por(p, new THREE.CylinderGeometry(1, 1, 1, 20).scale(mb * 1.42, 0.014, mb * 2.15), P.tiaoCouroEscuro, 0, -plano.quadril + 0.007, mb * 0.8); for (const z of [0.4, 1.7]) por(p, new THREE.TorusGeometry(mb * 1.27, 0.0085, 6, 20, Math.PI).scale(1, 0.74, 1.4), P.tiaoCouro, 0, -plano.quadril + 0.012, mb * z); }
    const cam = new THREE.Group(); cam.position.set(0, y0 + ty * 0.18, tz * 1.17); corpo.add(cam); por(cam, new THREE.BoxGeometry(0.105, 0.066, 0.042), P.turistaCamera); por(cam, new THREE.BoxGeometry(0.107, 0.017, 0.044), P.aeroAluminio, 0, 0.026, 0); por(cam, new THREE.CylinderGeometry(0.025, 0.028, 0.036, 20).rotateX(Math.PI / 2), 0x3b4048, 0, -0.004, 0.036); por(cam, new THREE.CylinderGeometry(0.017, 0.017, 0.004, 18).rotateX(Math.PI / 2), P.aeroTelaClara, 0, -0.004, 0.0545); bola(cam, P.aeroCoral, 0.006, 0.006, 0.006, 0.036, 0.036, 0.006, 8);
    for (const s of [-1, 1]) fio(corpo, P.tiaoCouroEscuro, [[s * 0.05, y0 + ty * 0.3, tz * 1.18], [s * 0.066, y0 + ty * 0.68, tz * 0.92], [s * 0.06, y0 + ty * 1.0, tz * 0.35]], 0.005, 12);
    const po = new THREE.Group(); po.position.set(-tx * 0.86, y0 - ty * 0.26, tz * 0.75); po.rotation.y = -0.85; corpo.add(po); bola(po, P.aeroMarca, 0.05, 0.032, 0.026, 0, 0, 0, 14); por(po, new THREE.BoxGeometry(0.07, 0.004, 0.004), P.boutiqueOuro, 0, 0.012, 0.0235);
    // o cartão de embarque saindo do bolso da camisa, retinho
    const bo = por(corpo, new THREE.BoxGeometry(0.038, 0.05, 0.004), 0xffffff, tx * 0.5, y0 + ty * 0.52, naFrente(tx * 0.5, y0 + ty * 0.5, 1.12)); bo.rotation.set(-0.45, 0.5, 0); const bx = por(corpo, new THREE.BoxGeometry(0.044, 0.034, 0.005), P.turistaAzul, tx * 0.51, y0 + ty * 0.4, naFrente(tx * 0.51, y0 + ty * 0.4, 1.12)); bx.rotation.set(-0.35, 0.5, 0);
  } else {
    // O DESENCANADO: os óculos escuros na testa (por cima do boné virado), o colar de flores, o chinelo e a tatuagem de chiclete
    for (const s of [-1, 1]) { const o = por(h, new THREE.CylinderGeometry(0.036, 0.036, 0.009, 22).rotateX(Math.PI / 2), 0x23262d, s * 0.044, cy * 0.72, cz * 0.98); o.rotation.set(-0.5, s * 0.32, 0); const a = por(h, new THREE.TorusGeometry(0.036, 0.0052, 7, 24), P.turistaChinelo, s * 0.044, cy * 0.72 + 0.002, cz * 0.98 + 0.004); a.rotation.set(-0.5, s * 0.32, 0); const b = bola(h, 0xffffff, 0.01, 0.005, 0.002, s * 0.044 - 0.01, cy * 0.72 + 0.014, cz * 1.005, 8); b.rotation.set(-0.5, s * 0.32, 0.5); } fio(h, P.turistaChinelo, [[-0.012, cy * 0.75, cz * 1.03], [0, cy * 0.78, cz * 1.045], [0.012, cy * 0.75, cz * 1.03]], 0.0045, 6);
    const N = 15, flores = [0xffffff, 0xff9fb8, P.turistaChinelo]; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, f = Math.max(0, Math.cos(a)), x = Math.sin(a) * tx * 0.72, z = Math.cos(a) * tz * 0.62 + f * tz * 0.36, y = y0 + ty * (0.92 - f * 0.38); const g = new THREE.Group(); g.position.set(x, y, z); g.lookAt(x * 3, y + 0.12, z * 3); corpo.add(g); for (let k = 0; k < 5; k++) { const b = k * Math.PI * 0.4; bola(g, flores[i % 3], 0.012, 0.0145, 0.006, Math.sin(b) * 0.014, Math.cos(b) * 0.014, 0, 7).rotation.z = -b; } bola(g, 0xe8862e, 0.007, 0.007, 0.006, 0, 0, 0.005, 7); }
    for (const p of pernas) { por(p, new THREE.CylinderGeometry(1, 1, 1, 20).scale(mb * 1.45, 0.013, mb * 2.25), P.turistaChinelo, 0, -plano.quadril + 0.0065, mb * 0.8); fio(p, P.turistaFlorida, [[-mb * 1.15, -plano.quadril + 0.016, mb * 0.3], [-mb * 0.5, -plano.quadril + mb * 1.45, mb * 1.5], [0, -plano.quadril + mb * 0.9, mb * 2.35], [mb * 0.5, -plano.quadril + mb * 1.45, mb * 1.5], [mb * 1.15, -plano.quadril + 0.016, mb * 0.3]], 0.0075, 20); }
  }
}

/** o coala: o avental "SONECA", um travesseiro no pescoço e o tabuleiro pendurado com os da venda */
function vendedor(v: CorpoParaVestir): void {
  const { corpo, plano, troncoY: y0 } = v; const [tx, ty, tz] = plano.tronco;
  const g = new THREE.SphereGeometry(1, 26, 14, Math.PI / 2 - 1.05, 2.1, 0.72, 1.75); const m = por(corpo, g, toon(P.sonecaRoxo, { doubleSide: true }), 0, y0, 0); m.scale.set(tx * 1.1, ty * 1.1, tz * 1.1);
  por(corpo, new THREE.TorusGeometry(1, 0.06, 7, 36).rotateX(Math.PI / 2).scale(tx * 0.985, 0.1, tz * 1.03), P.sonecaAmarelo, 0, y0 - ty * 0.12, 0);
  const t = travesseiroDePescoco(P.sonecaRosa, 0.098, 0.042); t.position.set(0, y0 + ty * 0.96, 0.012); t.rotation.x = 0.16; corpo.add(t);
  // o tabuleiro de vendedor de cinema
  const b = new THREE.Group(); b.position.set(0, y0 - ty * 0.12, tz * 1.1 + 0.105); corpo.add(b);
  por(b, new THREE.BoxGeometry(0.36, 0.014, 0.21), P.aeroRipado); for (const [l, p, x, z] of [[0.372, 0.012, 0, 0.105], [0.372, 0.012, 0, -0.105], [0.012, 0.2, 0.18, 0], [0.012, 0.2, -0.18, 0]] as const) por(b, new THREE.BoxGeometry(l, 0.05, p), P.aeroRipadoEscuro, x, 0.014, z);
  [P.sonecaMenta, P.sonecaAmarelo, P.sonecaRosa, P.aeroMarcaClara].forEach((c, i) => { const q = travesseiroDePescoco(c, 0.052, 0.024); q.position.set((i % 2 ? 1 : -1) * 0.083, 0.032 + (i > 1 ? 0.044 : 0), 0.004); q.rotation.y = i * 1.3; b.add(q); });
  // a plaquinha do preço e o "Zzz" bordado
  const pl = new THREE.Group(); pl.position.set(0, 0.0, 0.114); b.add(pl); por(pl, new THREE.BoxGeometry(0.17, 0.062, 0.006), 0xfffaf0); 'ZZZ'.split('').forEach((l, i) => { const q = letra(l, 0.05 - i * 0.009, P.sonecaRoxo); q.position.set(-0.045 + i * 0.042, -0.004 + i * 0.007, 0.0045); pl.add(q); });
  for (const s of [-1, 1]) fio(corpo, P.aeroRipadoEscuro, [[s * 0.172, y0 - ty * 0.02, tz * 1.1 + 0.02], [s * tx * 0.86, y0 + ty * 0.62, tz * 0.55], [s * tx * 0.5, y0 + ty * 1.02, -0.01]], 0.0065, 14);
}

/** o Tiquinho: a touca de aviador com os óculos na testa e o cachecol vermelho ao vento */
function aviador(v: CorpoParaVestir): void {
  const { corpo, cabeca: h, plano, troncoY: y0 } = v; const [cx, cy, cz] = plano.cranio, [tx, ty, tz] = plano.tronco, couro = P.aviadorCouro;
  const c = por(h, new THREE.SphereGeometry(1, 30, 14, 0, Math.PI * 2, 0, 1.24), couro, 0, 0, -0.004); c.scale.set(cx * 1.07, cy * 1.1, cz * 1.08); c.rotation.x = -0.3;
  for (const s of [-1, 1]) { const o = bola(h, couro, 0.02, 0.062, 0.046, s * cx * 1.0, -cy * 0.18, -0.005, 14); o.rotation.z = -s * 0.1; bola(h, new THREE.Color(couro).multiplyScalar(0.75).getHex(), 0.008, 0.02, 0.02, s * (cx * 1.0 + 0.017), -cy * 0.1, 0, 10); fio(h, new THREE.Color(couro).multiplyScalar(0.75).getHex(), [[s * cx * 0.98, -cy * 0.55, 0.0], [s * cx * 0.82, -cy * 0.95, 0.02], [s * cx * 0.72, -cy * 1.05, 0.035]], 0.006, 8);
    const l = new THREE.Group(); l.position.set(s * 0.045, cy * 0.74, cz * 0.83); l.rotation.set(-0.72, s * 0.28, 0); h.add(l); por(l, new THREE.CylinderGeometry(0.037, 0.041, 0.022, 22).rotateX(Math.PI / 2), P.boutiqueOuro); por(l, new THREE.CylinderGeometry(0.03, 0.03, 0.004, 20).rotateX(Math.PI / 2), P.aeroVidro, 0, 0, 0.012); bola(l, 0xffffff, 0.009, 0.005, 0.002, -0.009, 0.01, 0.0145, 8).rotation.z = 0.6; }
  por(corpo, new THREE.TorusGeometry(tx * 0.62, 0.024, 9, 28).rotateX(Math.PI / 2), P.aeroCoral, 0, y0 + ty * 0.84, 0.004); for (const [s, a] of [[-1, 0.5], [1, 0.25]] as const) { const p = bola(corpo, P.aeroCoral, 0.022, 0.07, 0.009, s * 0.02 + 0.02, y0 + ty * 0.5, -tz * 1.02, 12); p.rotation.set(0.55, 0, s * a); }
}

/** a Dona Preguiça: o lenço de comissária e as asinhas douradas no xale (ela já trabalhou nisso) */
function passageira(v: CorpoParaVestir): void {
  const { corpo, plano, troncoY: y0 } = v; const [tx, ty, tz] = plano.tronco;
  por(corpo, new THREE.TorusGeometry(tx * 0.5, 0.017, 8, 28).rotateX(Math.PI / 2), P.aeroCoral, 0, y0 + ty * 0.86, 0.01); for (const s of [-1, 1]) { const f = bola(corpo, P.aeroCoral, 0.017, 0.036, 0.008, s * 0.017 + 0.03, y0 + ty * 0.66, tz * 0.74, 12); f.rotation.set(-0.5, 0, s * 0.5); } bola(corpo, P.aeroMarca, 0.013, 0.013, 0.011, 0.03, y0 + ty * 0.8, tz * 0.68, 10);
  const a = new THREE.Group(); a.position.set(-tx * 0.5, y0 + ty * 0.24, tz * 1.03); a.rotation.set(-0.15, -0.5, 0); corpo.add(a); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const p = bola(a, P.boutiqueOuro, 0.021 - k * 0.004, 0.0055, 0.004, s * (0.024 - k * 0.003), 0.006 - k * 0.0085, 0, 9); p.rotation.z = s * (0.3 - k * 0.22); } bola(a, P.aeroMarca, 0.0105, 0.0105, 0.006, 0, 0, 0.002, 12);
}
