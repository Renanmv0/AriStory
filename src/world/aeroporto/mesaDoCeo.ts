import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir } from '../fundir';
import { esponjaDeMao } from '../lavagemDoOnibus';
import { por, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { veioDeMadeira } from '../texturasDeCasa';
import { logoDaWMB, patinha } from './checkin';
import { caixa, comTextura, haste, impressa, pronta, rolo } from './kit';
import { escrever, letra } from './texturasDoAeroporto';

/**
 * =============================================== A PRESIDÊNCIA DA WMB AIRLINES
 *
 * A mesa de diretoria do Pibble, no meio do saguão: mogno, couro verde, latão — e, em cima dela, a BANHEIRA de pés de garra
 * onde ele despacha de barriga para cima. A frente da mesa olha para `+Z`; a cabeça dele fica para o `−X`.
 */
export const MESA_DO_CEO = { largura: 2.3, fundura: 0.94, tampo: 0.72, banheira: { x: 0.02, z: -0.08, borda: 0.99, hx: 0.5, hz: 0.29 } } as const;
const M = MESA_DO_CEO, B = M.banheira;
/** onde o Pibble deita (a origem dele, com `rotation.y = π/2`) e o meio da barriga */
export const DEITADO = { x: B.x + 0.17, y: B.borda - 0.15, z: B.z } as const, BARRIGA = { x: B.x + 0.11, y: B.borda + 0.161, z: B.z, /** ele está recostado: a barriga olha um tico para os pés */ tomba: 0.3 } as const;

const tinta = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

/** o brasão: a patinha com as bolhas, o nome em volta e a frase que manda na empresa */
export function brasaoDaWMB(): THREE.CanvasTexture {
  return texturaDePlaca('aero-brasao-wmb', 512, 512, (c, w) => {
    const m = w / 2, ouro = tinta(P.ceoOuro); c.clearRect(0, 0, w, w); c.fillStyle = ouro; c.beginPath(); c.arc(m, m, m - 2, 0, 7); c.fill(); c.fillStyle = tinta(P.aeroMarca); c.beginPath(); c.arc(m, m, m - 18, 0, 7); c.fill(); c.strokeStyle = ouro; c.lineWidth = 6; c.beginPath(); c.arc(m, m, 146, 0, 7); c.stroke();
    c.fillStyle = tinta(P.pibbleRosa); c.beginPath(); c.arc(m, m, 140, 0, 7); c.fill(); patinha(c, m, m + 12, 96, '#ffffff'); for (const [x, y, r] of [[-86, -58, 17], [88, -44, 22], [72, 66, 13], [-94, 40, 12], [-60, -96, 10]]) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(m + x, m + y, r, 0, 7); c.fill(); }
    const arco = (texto: string, r: number, meio: number, embaixo: boolean, px: number): void => { c.font = letra(px, 900); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; const larg = [...texto].map((l) => c.measureText(l).width + 3), soma = larg.reduce((a, b) => a + b, 0); let a = meio - (embaixo ? -1 : 1) * soma / r / 2; [...texto].forEach((l, i) => { const p = larg[i] / r / 2; a += (embaixo ? -1 : 1) * p; c.save(); c.translate(m + Math.cos(a) * r, m + Math.sin(a) * r); c.rotate(a + (embaixo ? -Math.PI / 2 : Math.PI / 2)); c.fillText(l, 0, 0); c.restore(); a += (embaixo ? -1 : 1) * p; }); };
    arco('WMB AIRLINES', 191, -Math.PI / 2, false, 54); arco('WASH MY BELLY', 191, Math.PI / 2, true, 44);
  });
}

/** o RETRATO oficial: ele de barriga para cima, pintado como presidente */
function retrato(): THREE.CanvasTexture {
  return texturaDePlaca('aero-retrato-do-pibble', 384, 480, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.42, h * 0.36, 30, w / 2, h / 2, h * 0.72); g.addColorStop(0, '#8d6b4a'); g.addColorStop(1, '#3d2a22'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const ov = (cor: number | string, x: number, y: number, rx: number, ry: number, a = 0): void => { c.fillStyle = typeof cor === 'number' ? tinta(cor) : cor; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); }, m = w / 2;
    const pelo = P.pibblePelo, fio = (l: number, desenho: () => void): void => { c.strokeStyle = tinta(P.pibbleTraco); c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); desenho(); c.stroke(); };
    ov('#8a2f38', m, h * 0.95, 200, 90); ov(pelo, m, 340, 128, 124); { const b = c.createRadialGradient(m, 356, 30, m, 356, 118); b.addColorStop(0, tinta(P.pibbleRosa)); b.addColorStop(0.55, tinta(P.pibbleRosa)); b.addColorStop(1, 'rgba(243,192,181,0)'); c.fillStyle = b; c.beginPath(); c.ellipse(m, 340, 126, 122, 0, 0, 7); c.fill(); } ov('#8a6a60', m + 4, 376, 3, 3);
    for (const s of [-1, 1]) { ov(pelo, m + s * 128, 292, 22, 40, s * -0.9); ov(P.pibblePata, m + s * 150, 268, 16, 14); ov(pelo, m + s * 112, 118, 36, 30, s * 0.5); ov(P.pibblePata, m + s * 114, 121, 22, 18, s * 0.5); ov(pelo, m + s * 60, 184, 56, 52); }
    ov(pelo, m, 146, 108, 88);
    for (const s of [-1, 1]) { ov(P.pibbleTraco, m + s * 70, 140, 27, 23); ov('#ffffff', m + s * 70, 140, 25, 21); ov('#17151a', m + s * 75, 140, 20, 20.5); ov('#ffffff', m + s * 75 - 4, 131, 7, 5.5); fio(4, () => { c.moveTo(m + s * 14, 160); c.bezierCurveTo(m + s * 50, 154, m + s * 88, 190, m + s * 72, 212); c.bezierCurveTo(m + s * 54, 230, m + s * 34, 214, m + s * 16, 186); }); }
    ov(P.pibbleTraco, m, 158, 17, 13); ov(P.pibblePeloEscuro, m, 157, 14, 10); fio(3.5, () => { c.moveTo(m, 170); c.lineTo(m, 180); c.moveTo(m - 13, 226); c.quadraticCurveTo(m, 232, m + 13, 226); c.moveTo(m - 13, 126); c.quadraticCurveTo(m, 122, m + 13, 126); }); c.fillStyle = tinta(P.pibbleTraco); c.beginPath(); c.moveTo(m - 17, 193); c.quadraticCurveTo(m - 11, 178, m, 180); c.quadraticCurveTo(m + 11, 178, m + 17, 193); c.quadraticCurveTo(m, 189, m - 17, 193); c.fill();
    c.fillStyle = tinta(P.aeroCoral); c.beginPath(); c.moveTo(m - 12, 236); c.lineTo(m + 12, 236); c.lineTo(m + 22, 300); c.lineTo(m, 322); c.lineTo(m - 22, 300); c.fill();
  });
}
function plaqueta(): THREE.CanvasTexture { return texturaDePlaca('aero-plaqueta-do-ceo', 512, 128, (c, w, h) => { c.fillStyle = tinta(P.ceoOuro); c.fillRect(0, 0, w, h); c.strokeStyle = tinta(P.ceoMognoEscuro); c.lineWidth = 5; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = tinta(P.ceoMognoEscuro); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, 'PIBBLE', w / 2, 52, 62, w - 50, 900); escrever(c, 'C.E.O. · Chefe E Outras coisas', w / 2, 98, 25, w - 50, 800); }); }
function contrato(): THREE.CanvasTexture { return texturaDePlaca('aero-contrato-do-pibble', 256, 340, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); logoDaWMB(c, 22, 18, 34, tinta(P.aeroMarca), tinta(P.aeroCoral)); c.fillStyle = 'rgba(60,70,90,0.38)'; for (let i = 0; i < 9; i++) c.fillRect(24, 78 + i * 18, (i % 4 === 3 ? 0.5 : 0.82) * w, 6); patinha(c, w * 0.7, h * 0.82, 38, tinta(P.aeroCoral)); }); }

/** a mesa inteira (parada): a madeira, a banheira, a cadeira que ele nunca usou e o retrato */
export function mesaDoCeo(): THREE.Group {
  const g = new THREE.Group(), veio = veioDeMadeira(), ouro = P.ceoOuro, L = M.largura, F = M.fundura, T = M.tampo;
  const pau = (geo: THREE.BufferGeometry, x: number, y: number, z: number, cor: number = P.ceoMogno): THREE.Mesh => { const m = comTextura(geo, veio, cor); m.position.set(x, y, z); g.add(m); return m; };
  // ---- o corpo: dois gaveteiros e o painel da frente, com almofada, friso de latão e o brasão
  pau(caixa(L - 0.1, T - 0.13, F - 0.12, 0.03), 0, (T - 0.13) / 2 + 0.05, 0); pau(caixa(L - 0.02, 0.07, F - 0.04, 0.025), 0, 0.035, 0, P.ceoMognoEscuro); pau(caixa(L, 0.065, F, 0.03, 3), 0, T - 0.0325, 0);
  por(g, caixa(L - 0.14, 0.02, F - 0.1, 0.008, 1), ouro, 0, T - 0.074, 0);
  const almofada = (x: number, l: number): void => { const s = new THREE.Shape(); s.moveTo(-l / 2, -0.2); s.lineTo(l / 2, -0.2); s.lineTo(l / 2, 0.2); s.lineTo(-l / 2, 0.2); s.closePath(); pau(new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.018, bevelSegments: 2 }), x, 0.35, F / 2 - 0.062, P.ceoMogno); for (const y of [-0.235, 0.235]) por(g, new THREE.BoxGeometry(l + 0.07, 0.01, 0.012), ouro, x, 0.35 + y, F / 2 - 0.056); for (const q of [-1, 1]) por(g, new THREE.BoxGeometry(0.01, 0.462, 0.0115), ouro, x + q * (l / 2 + 0.034), 0.35, F / 2 - 0.0562); };
  almofada(-0.76, 0.5); almofada(0.76, 0.5); almofada(0, 0.74); const bz = por(g, new THREE.CylinderGeometry(0.205, 0.205, 0.02, 40).rotateX(Math.PI / 2), ouro, 0, 0.35, F / 2 - 0.028); void bz;
  { const d = por(g, new THREE.CircleGeometry(0.2, 40), toon(0xffffff, { mapa: brasaoDaWMB() }), 0, 0.35, F / 2 - 0.0165); d.userData.semSombra = true; }
  for (const s of [-1, 1]) { for (const y of [0.2, 0.46]) { por(g, caixa(0.02, 0.21, F * 0.66, 0.01, 1), P.ceoMognoEscuro, s * (L / 2 - 0.045), y, 0); rolo(g, ouro, 0.012, 0.14, 'z', s * (L / 2 - 0.018), y, 0, 10); } }
  por(g, caixa(0.52, 0.006, F - 0.22, 0.02, 1), P.ceoCouro, -0.82, T + 0.001, 0); por(g, caixa(0.52, 0.006, F - 0.22, 0.02, 1), P.ceoCouro, 0.84, T + 0.001, 0);
  // ---- a banheira de louça, com a borda gorda e os quatro pés de garra
  const sx = B.hx / 0.285, sz = B.hz / 0.285, y0 = T + 0.035, bac = torneado([[0.001, 0.0], [0.15, 0.0], [0.215, 0.03], [0.262, 0.13], [0.266, 0.2], [0.285, 0.216], [0.285, 0.236], [0.268, 0.242], [0.25, 0.226], [0.232, 0.12], [0.18, 0.045], [0.001, 0.03]], 44); bac.scale(sx, 1, sz); por(g, bac, P.ceoLouca, B.x, y0, B.z);
  { const f = torneado([[0.268, 0.168], [0.276, 0.174], [0.276, 0.182], [0.267, 0.188]], 44); f.scale(sx, 1, sz); por(g, f, ouro, B.x, y0, B.z); }
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) { const x = B.x + a * 0.29, z = B.z + b * 0.145; por(g, new THREE.SphereGeometry(0.034, 14, 10), ouro, x, T + 0.03, z).scale.y = 0.85; por(g, new THREE.SphereGeometry(0.024, 12, 8), ouro, x - a * 0.006, T + 0.072, z - b * 0.008).scale.y = 1.6; }
  const agua = por(g, new THREE.CircleGeometry(0.247, 40).rotateX(-Math.PI / 2), toon(P.aeroTelaClara, { opacity: 0.72 }), B.x, B.borda - 0.055, B.z); agua.scale.set(sx, 1, sz); agua.userData.semSombra = true;
  // a espuma pela beirada, por dentro
  const r = sorteio(77), esp = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), toon(P.espumaDeSabao), 64), o = new THREE.Object3D(); for (let i = 0; i < 64; i++) { const a = r() * 6.283, k = 0.86 + r() * 0.1, e = 0.018 + r() * 0.03; o.position.set(B.x + Math.cos(a) * 0.236 * sx * k, B.borda - 0.048 + r() * 0.012, B.z + Math.sin(a) * 0.236 * sz * k); o.scale.set(e, e * 0.8, e); o.updateMatrix(); esp.setMatrixAt(i, o.matrix); } g.add(esp);
  // ---- a torneira alta de latão, com o chuveirinho em cima da barriga
  const cx = B.x + B.hx + 0.06, cz = B.z - 0.17; haste(g, ouro, 0.026, 0.03, cx, T, cz, 14); por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[cx, T, cz], [cx, 1.2, cz], [cx, 1.6, cz + 0.01], [cx - 0.1, 1.76, cz + 0.04], [cx - 0.36, 1.79, B.z - 0.03], [BARRIGA.x + 0.02, 1.74, B.z], [BARRIGA.x, 1.68, B.z]].map(([a, b, c]) => new THREE.Vector3(a, b, c))), 44, 0.014, 9), ouro);
  por(g, torneado([[0.001, 0.0], [0.075, 0.0], [0.08, 0.012], [0.03, 0.045], [0.016, 0.07]], 24), ouro, BARRIGA.x, 1.62, B.z); for (const s of [-1, 1]) { por(g, new THREE.SphereGeometry(0.022, 12, 9), s < 0 ? P.aeroCoral : P.aeroTelaClara, cx + 0.004, 0.86, cz + s * 0.055); rolo(g, ouro, 0.009, 0.1, 'z', cx, 0.86, cz, 8); }
  // ---- em cima da mesa: a plaqueta, os contratos assinados de pata, o telefone, a almofada de carimbo
  { const p = new THREE.Group(); p.position.set(-0.86, T, 0.32); p.rotation.y = 0.12; g.add(p); const q = por(p, caixa(0.4, 0.1, 0.05, 0.012), P.ceoMognoEscuro, 0, 0.05, 0); q.rotation.x = -0.3; const t = impressa(p, plaqueta(), 0.36, 0.085, 0, 0.0585, 0.0258); t.rotation.x = -0.3; }
  for (let i = 0; i < 4; i++) { const f = por(g, caixa(0.2, 0.012, 0.27, 0.004, 1), i % 2 ? 0xf6f1e6 : 0xfffdf6, -0.78 + i * 0.006, T + 0.012 + i * 0.012, -0.1); f.rotation.y = 0.2 + (i % 3 - 1) * 0.12; } { const f = impressa(g, contrato(), 0.2, 0.27, -0.76, T + 0.0555, -0.1); f.rotation.set(-Math.PI / 2, 0, 0.26); }
  { const x = 0.93, z = -0.14; por(g, caixa(0.2, 0.06, 0.18, 0.025, 2), P.aeroCoral, x, T + 0.035, z); por(g, new THREE.CylinderGeometry(0.05, 0.056, 0.02, 20), 0xfffdf6, x, T + 0.072, z + 0.012); const f = por(g, new THREE.CapsuleGeometry(0.022, 0.17, 4, 12).rotateZ(Math.PI / 2), P.aeroCoral, x, T + 0.112, z - 0.03); void f; for (const s of [-1, 1]) por(g, new THREE.SphereGeometry(0.034, 12, 9), P.aeroCoral, x + s * 0.095, T + 0.102, z - 0.03); }
  por(g, caixa(0.19, 0.03, 0.13, 0.012), P.ceoMognoEscuro, 0.86, T + 0.016, 0.24); por(g, caixa(0.16, 0.012, 0.1, 0.006, 1), P.aeroCoral, 0.86, T + 0.033, 0.24);
  // ---- a cadeira de presidente, atrás
  { const c = new THREE.Group(); c.position.set(1.0, 0, -1.02); c.rotation.y = -0.28; g.add(c); const couro = P.ceoCouro; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 + 0.3; const p = por(c, caixa(0.3, 0.035, 0.06, 0.015, 1), ouro, Math.sin(a) * 0.15, 0.08, Math.cos(a) * 0.15); p.rotation.y = a - Math.PI / 2; por(c, new THREE.SphereGeometry(0.032, 10, 8), P.aeroPreto, Math.sin(a) * 0.29, 0.032, Math.cos(a) * 0.29); } haste(c, ouro, 0.03, 0.3, 0, 0.09, 0, 14);
    por(c, caixa(0.66, 0.16, 0.6, 0.07, 3), couro, 0, 0.45, 0); por(c, caixa(0.68, 0.96, 0.16, 0.075, 3), couro, 0, 0.98, -0.28).rotation.x = -0.08; for (const s of [-1, 1]) { por(c, caixa(0.12, 0.13, 0.5, 0.055, 2), couro, s * 0.37, 0.66, -0.02); haste(c, ouro, 0.018, 0.16, s * 0.37, 0.46, 0.12, 10); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < (j % 2 ? 2 : 3); i++) por(c, new THREE.SphereGeometry(0.014, 8, 6), ouro, (i - (j % 2 ? 0.5 : 1)) * 0.19, 0.72 + j * 0.17, -0.183 - j * 0.0137); por(c, new THREE.SphereGeometry(0.035, 12, 9), ouro, 0, 1.47, -0.335); }
  // ---- o retrato oficial no cavalete
  { const c = new THREE.Group(); c.position.set(1.86, 0, -0.5); c.rotation.y = -0.12; g.add(c); for (const [x, z, rx, rz] of [[-0.24, 0.08, -0.1, -0.1], [0.24, 0.08, -0.1, 0.1], [0, -0.3, 0.2, 0]] as const) { const p = haste(c, P.ceoMognoEscuro, 0.018, 1.56, x, 0, z, 8, 0.014); p.rotation.set(rx, 0, rz); } por(c, caixa(0.56, 0.03, 0.09, 0.012, 1), P.ceoMognoEscuro, 0, 0.62, 0.075); const q = new THREE.Group(); q.position.set(0, 1.04, 0.045); q.rotation.x = -0.1; c.add(q); por(q, caixa(0.68, 0.82, 0.05, 0.022, 2), ouro, 0, 0, 0); por(q, caixa(0.58, 0.72, 0.06, 0.012, 1), P.ceoMognoEscuro, 0, 0, 0); impressa(q, retrato(), 0.53, 0.665, 0, 0, 0.0325); }
  return pronta(g, 'mesa-do-ceo');
}

/** o tapete da presidência: oval, com o debrum de ouro (a mesa fica no meio dele) */
export function tapeteDoCeo(): THREE.CanvasTexture {
  return texturaDePlaca('aero-tapete-do-ceo', 1024, 720, (c, w, h) => {
    const ov = (cor: string, k: number): void => { c.fillStyle = cor; c.beginPath(); c.ellipse(w / 2, h / 2, w / 2 - k, h / 2 - k, 0, 0, 7); c.fill(); }; c.clearRect(0, 0, w, h); ov(tinta(P.ceoOuro), 2); ov(tinta(P.aeroMarca), 16); ov(tinta(P.ceoOuro), 46); ov('#12809a', 54);
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; patinha(c, w / 2 + Math.cos(a) * (w / 2 - 98), h / 2 + Math.sin(a) * (h / 2 - 98), 21, 'rgba(255,255,255,0.32)'); }
  });
}

/** o patinho de borracha de gravata: o diretor financeiro, na beirada da banheira */
const PATINHO = { x: B.x + 0.36, y: B.borda - 0.04, z: B.z + 0.13, giro: 0.9 } as const;
function diretorFinanceiro(): THREE.Group {
  const d = new THREE.Group(), am = P.aeroPlaca;
  por(d, new THREE.SphereGeometry(0.052, 18, 12), am, 0, 0.026, 0).scale.set(0.85, 0.72, 1.1); por(d, new THREE.SphereGeometry(0.036, 16, 12), am, 0, 0.083, 0.026); por(d, new THREE.ConeGeometry(0.017, 0.036, 12).rotateX(-Math.PI / 2 + 0.7), am, 0, 0.05, -0.058); por(d, new THREE.SphereGeometry(0.016, 12, 8), P.aeroCoral, 0, 0.076, 0.064).scale.set(1.1, 0.45, 1); for (const s of [-1, 1]) por(d, new THREE.SphereGeometry(0.0055, 8, 6), 0x2b2f3d, s * 0.016, 0.094, 0.056); por(d, new THREE.ConeGeometry(0.012, 0.034, 4).rotateX(Math.PI), P.aeroMarca, 0, 0.036, 0.061);
  return pronta(d, 'patinho-do-ceo');
}

/** o que se MEXE no banho: o patinho (que voa no tchibum), a espuma da barriga, a água do chuveirinho e a esponja do par */
export class BanhoDoPibble {
  readonly group = new THREE.Group();
  readonly esponja = esponjaDeMao();
  /** a espuma em cima da barriga e o chuveiro (0 a 1) */
  espuma = 0; chuveiro = 0;
  private readonly patinho = fundir(diretorFinanceiro()); private salto = 1;
  /** o tchibum joga o patinho para o alto: uma volta e meia e de volta à água */
  tchibum(): void { this.salto = 0; }
  private readonly bolotas: THREE.InstancedMesh; private readonly lugar: Array<{ x: number; y: number; z: number; e: number; q: number }> = [];
  private readonly gotas: THREE.InstancedMesh; private readonly o = new THREE.Object3D(); private t = 0; private abre = 0;
  constructor() {
    const r = sorteio(31); this.bolotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), toon(P.espumaDeSabao), 46); this.bolotas.frustumCulled = false; for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()); const u = Math.cos(a) * d * 0.13, v = 0.026 * (1 - d * d) - 0.055 * d ** 4, c = Math.cos(BARRIGA.tomba), n = Math.sin(BARRIGA.tomba); this.lugar.push({ x: BARRIGA.x + u * c + v * n, y: BARRIGA.y - u * n + v * c, z: BARRIGA.z + Math.sin(a) * d * 0.115, e: 0.02 + r() * 0.026, q: d * 0.6 + r() * 0.35 }); }
    this.gotas = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0075, 0.06, 3, 7), toon(P.aeroTelaClara, { opacity: 0.85, glow: 0.35 }), 46); this.gotas.frustumCulled = false; this.gotas.userData.semSombra = true; this.group.add(this.bolotas, this.gotas, this.patinho); this.group.name = 'banho-do-pibble'; this.update(0);
  }
  update(dt: number): void {
    this.t += dt; const o = this.o; this.abre += (this.chuveiro - this.abre) * Math.min(1, dt * 6);
    this.salto = Math.min(1, this.salto + dt / 1.15); const s = this.salto, a = this.patinho; a.position.set(PATINHO.x, PATINHO.y + s * (1 - s) * 2.6 + (s < 1 ? 0 : Math.sin(this.t * 1.6) * 0.004), PATINHO.z); a.rotation.set((1 - s) * -Math.PI * 4 * (s < 1 ? 1 : 0), PATINHO.giro, Math.sin(this.t * 1.3) * 0.05, 'YXZ');
    this.lugar.forEach((l, i) => { const k = THREE.MathUtils.clamp((this.espuma - l.q * 0.7) / 0.3, 0, 1), e = l.e * k * (1 + Math.sin(this.t * 3 + i) * 0.05); o.position.set(l.x, l.y, l.z); o.scale.set(e, e * 0.85, e); o.updateMatrix(); this.bolotas.setMatrixAt(i, o.matrix); }); this.bolotas.instanceMatrix.needsUpdate = true; this.bolotas.visible = this.espuma > 0.02;
    for (let i = 0; i < 46; i++) { const u = (this.t * 2.1 + i * 0.618) % 1, a = ((i * 17) % 46) * 2.4, d = 0.066 * Math.sqrt(((i * 7) % 12) / 12); o.position.set(BARRIGA.x + Math.cos(a) * d * (1 + u * 0.5), 1.61 - u * (1.61 - BARRIGA.y), BARRIGA.z + Math.sin(a) * d * (1 + u * 0.5)); o.scale.setScalar(this.abre > i / 46 ? 1 : 0); o.updateMatrix(); this.gotas.setMatrixAt(i, o.matrix); } this.gotas.instanceMatrix.needsUpdate = true; this.gotas.visible = this.abre > 0.02;
  }
}
