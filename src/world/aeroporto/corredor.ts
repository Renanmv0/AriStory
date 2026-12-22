import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { hex, por, texturaDePlaca, tubo } from '../moveisDaBoutique';
import { extrudar } from '../lojaDeRoupas';
import { novaTextura, sorteio } from '../texturasDeChao';
import { caixa, haste, impressa, juntas, pronta, rolo, tela } from './kit';
import { logoBebitoAir } from './checkin';
import { escrever, letra, pictograma, silhuetaDeAviao } from './texturasDoAeroporto';

/** ================================================ O CORREDOR QUE ACOPLA NO AVIÃO, POR DENTRO */
export const CORREDOR = { largura: 2.7, alto: 2.55 } as const;

/** o piso: a passadeira de borracha com as setas que vão andando para o avião; o comprimento corre em `v` */
export function pisoDoCorredor(): THREE.CanvasTexture {
  return novaTextura('aero-piso-corredor', 2.7, (c, s) => {
    const r = sorteio(44); c.fillStyle = '#5d7480'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 1800; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(10,20,30,0.09)'; c.fillRect(r() * s, r() * s, 3, 3); }
    c.fillStyle = '#4b606b'; c.fillRect(0, 0, s * 0.13, s); c.fillRect(s * 0.87, 0, s * 0.13, s); c.fillStyle = '#ffc72c'; c.fillRect(s * 0.13, 0, s * 0.013, s); c.fillRect(s * 0.857, 0, s * 0.013, s);
    c.fillStyle = 'rgba(255,255,255,0.2)'; for (const y of [0.14, 0.64]) { c.beginPath(); c.moveTo(s * 0.5, y * s); c.lineTo(s * 0.63, (y + 0.13) * s); c.lineTo(s * 0.63, (y + 0.2) * s); c.lineTo(s * 0.5, (y + 0.07) * s); c.lineTo(s * 0.37, (y + 0.2) * s); c.lineTo(s * 0.37, (y + 0.13) * s); c.fill(); }
  }, 512);
}
function chapa(): THREE.CanvasTexture {
  return novaTextura('aero-chapa-de-dentro', 1.5, (c, s) => { const g = c.createLinearGradient(0, 0, s, 0); g.addColorStop(0, '#f4f7f8'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#f4f7f8'); c.fillStyle = g; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(60,80,95,0.28)'; c.fillRect(0, 0, 3, s); c.fillStyle = 'rgba(60,80,95,0.3)'; for (let y = s * 0.06; y < s; y += s * 0.11) { c.beginPath(); c.arc(12, y, 2.6, 0, 7); c.fill(); } }, 384);
}

export type Cartaz = 'juntos' | 'janela' | 'mala' | 'saudade';
/** os cartazes da Bebito Air: ilustração chapada de companhia aérea antiga */
export function cartaz(qual: Cartaz): THREE.CanvasTexture {
  return texturaDePlaca(`aero-cartaz:${qual}`, 768, 512, (c, w, h) => {
    const m = hex(P.aeroMarca), cl = hex(P.aeroMarcaClara), co = hex(P.aeroCoral), am = hex(P.aeroPlaca), se = hex(P.aeroSeda);
    const ceu = (a: string, b: string): void => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); };
    const nuvem = (x: number, y: number, t: number, cor = '#ffffff'): void => { c.fillStyle = cor; for (const [dx, r] of [[-1.5, 0.6], [-0.7, 0.9], [0.2, 1.1], [1.1, 0.8], [1.8, 0.5]]) { c.beginPath(); c.arc(x + dx * t, y - r * t * 0.3, r * t, 0, 7); c.fill(); } c.fillRect(x - 2 * t, y - 0.1 * t, 4.2 * t, 0.7 * t); };
    const frase = (t1: string, t2: string, cor: string, y = h * 0.8): void => { c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = cor; escrever(c, t1, 40, y, 62, w - 330, 900); escrever(c, t2, 42, y + 52, 32, w - 330, 700); };
    if (qual === 'juntos') { ceu(cl, '#d8f0f2'); c.fillStyle = am; c.beginPath(); c.arc(w * 0.7, h * 0.46, 120, 0, 7); c.fill(); nuvem(w * 0.84, h * 0.6, 40); nuvem(w * 0.2, h * 0.3, 30); c.save(); c.translate(w * 0.58, h * 0.4); c.rotate(-0.35); c.scale(330, 330); c.fillStyle = '#ffffff'; silhuetaDeAviao(c); c.restore(); c.fillStyle = m; c.fillRect(0, h * 0.68, w, h); frase('Destino: juntos', 'o resto é escala', '#ffffff'); }
    if (qual === 'janela') { ceu(se, se); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(w * 0.52, 34, 250, 350, 118); c.fill(); c.save(); c.beginPath(); c.roundRect(w * 0.52 + 26, 60, 198, 298, 92); c.clip(); ceu('#3f7fb5', '#ffd1b0'); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(w * 0.72, 250, 40, 0, 7); c.fill(); nuvem(w * 0.62, 320, 34); nuvem(w * 0.8, 345, 30); c.restore(); c.fillStyle = co; c.fillRect(0, h * 0.68, w * 0.0, h); frase('A janela é sua.', 'o ombro é meu', m, h * 0.36); logoBebitoAir(c, 40, h * 0.76, 64, m, co); return; }
    if (qual === 'mala') { ceu(co, '#ffb39e'); c.save(); c.translate(w * 0.72, h * 0.42); c.rotate(0.12); c.fillStyle = hex(P.malaDoAri); c.beginPath(); c.roundRect(-95, -120, 190, 250, 26); c.fill(); c.fillStyle = hex(P.malaDoAriQuina); c.fillRect(-95, -46, 190, 14); c.fillRect(-95, 48, 190, 14); c.fillRect(-34, -158, 12, 40); c.fillRect(22, -158, 12, 40); c.fillRect(-34, -162, 68, 14); pictograma(c, 'coracao', -36, -36, 74, '#ffffff', hex(P.malaDoAri)); c.restore(); c.fillStyle = se; c.fillRect(0, h * 0.68, w, h); frase('Cabe mais um.', 'sempre cabe mais um casaco', m); }
    if (qual === 'saudade') { ceu('#22384f', '#5b6fa0'); const r = sorteio(12); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; c.fillRect(r() * w, r() * h * 0.6, 3, 3); } c.fillStyle = '#fff3c9'; c.beginPath(); c.arc(w * 0.78, h * 0.26, 54, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(w * 0.1, h * 0.56); c.quadraticCurveTo(w * 0.45, h * 0.02, w * 0.72, h * 0.5); c.stroke(); c.setLineDash([]); c.save(); c.translate(w * 0.72, h * 0.5); c.rotate(1.02); c.scale(110, 110); c.fillStyle = '#ffffff'; silhuetaDeAviao(c); c.restore(); c.fillStyle = m; c.fillRect(0, h * 0.68, w, h); frase('Saudade tem milhagem', 'e a gente já juntou tudo', '#ffffff'); }
    logoBebitoAir(c, w - 268, h * 0.79, 56, qual === 'mala' ? m : '#ffffff', qual === 'mala' ? co : am);
  });
}

/** A PAREDE ALTA de um trecho (`l` de comprido, a face para `+Z`): janelas de verdade, cartazes entre elas, o corrimão */
export function paredeDoCorredor(l: number, janelas: readonly number[], cartazes: ReadonlyArray<{ x: number; qual: Cartaz }>): THREE.Group {
  const g = new THREE.Group(), A = CORREDOR.alto; const f = new THREE.Shape(); f.moveTo(-l / 2, 0); f.lineTo(l / 2, 0); f.lineTo(l / 2, A); f.lineTo(-l / 2, A); f.closePath();
  const JW = 1.5, JH = 1.1, JY = 1.5;
  const furo = (x: number, m: number): THREE.Path => { const p = new THREE.Path(), a = JW / 2 + m, b = JH / 2 + m, r = 0.24 + m; p.moveTo(x - a + r, JY - b); p.lineTo(x + a - r, JY - b); p.absarc(x + a - r, JY - b + r, r, -Math.PI / 2, 0, false); p.lineTo(x + a, JY + b - r); p.absarc(x + a - r, JY + b - r, r, 0, Math.PI / 2, false); p.lineTo(x - a + r, JY + b); p.absarc(x - a + r, JY + b - r, r, Math.PI / 2, Math.PI, false); p.lineTo(x - a, JY - b + r); p.absarc(x - a + r, JY - b + r, r, Math.PI, Math.PI * 1.5, false); return p; };
  for (const x of janelas) f.holes.push(furo(x, 0));
  const geo = new THREE.ExtrudeGeometry(f, { depth: 0.12, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.12), uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.5, p.getY(i) / 1.5);
  const t = chapa().clone(); t.repeat.set(1, 1); t.needsUpdate = true; por(g, geo, toon(P.aeroAco, { mapa: t }));
  for (const x of janelas) { const aro = new THREE.Shape(furo(x, 0.075).getPoints(6)); aro.holes.push(furo(x, -0.02)); por(g, extrudar(aro, 0.06, 0, 6), P.aeroAluminio, 0, 0, 0.0); const v = por(g, new THREE.PlaneGeometry(JW, JH), toon(P.aeroVidro, { opacity: 0.12, doubleSide: true }), x, JY, -0.06); v.userData.semSombra = true; }
  por(g, caixa(l, 0.2, 0.05, 0.02, 1), P.aeroGrafite, 0, 0.1, 0.02); por(g, new THREE.BoxGeometry(l, 0.07, 0.02), P.aeroCoral, 0, 0.66, 0.008); por(g, new THREE.BoxGeometry(l, 0.24, 0.016), P.aeroMarca, 0, 0.49, 0.007);
  rolo(g, P.inox, 0.026, l - 0.2, 'x', 0, 0.86, 0.11, 10); for (let x = -l / 2 + 0.4; x < l / 2; x += 1.5) rolo(g, P.inox, 0.012, 0.11, 'z', x, 0.86, 0.055, 6);
  por(g, caixa(l + 0.02, 0.12, 0.26, 0.04, 2), P.aeroGrafite, 0, A + 0.03, -0.05); por(g, new THREE.BoxGeometry(l - 0.1, 0.03, 0.05), toon(0xfff3d6, { glow: 0.95 }), 0, A - 0.06, 0.05);
  for (const c of cartazes) { por(g, caixa(1.36, 0.94, 0.05, 0.025, 2), P.aeroGrafite, c.x, 1.55, 0.02); impressa(g, cartaz(c.qual), 1.28, 0.86, c.x, 1.55, 0.0465); }
  return pronta(g, 'parede-do-corredor');
}

/** a mureta do lado da câmera: a chapa baixa, o vidro e o corrimão */
export function muretaDoCorredor(l: number): THREE.Group {
  const g = new THREE.Group(); const t = chapa().clone(); t.needsUpdate = true; void t;
  por(g, caixa(l, 0.42, 0.12, 0.03, 1), P.aeroAco, 0, 0.21, 0); por(g, new THREE.BoxGeometry(l - 0.02, 0.05, 0.13), P.aeroCoral, 0, 0.32, 0); por(g, new THREE.BoxGeometry(l - 0.02, 0.12, 0.128), P.aeroMarca, 0, 0.2, 0); rolo(g, P.inox, 0.028, l - 0.05, 'x', 0, 0.74, 0, 10);
  const n = Math.max(2, Math.round(l / 1.5)); for (let i = 0; i <= n; i++) haste(g, P.aeroAluminio, 0.018, 0.34, -l / 2 + 0.06 + i * (l - 0.12) / n, 0.41, 0, 8);
  return pronta(g, 'mureta-do-corredor');
}

/** a laje de um trecho, com a longarina e as pernas até o pátio (`chao` abaixo) */
export function lajeDoCorredor(l: number, p: number, chao: number, pernas: ReadonlyArray<readonly [number, number]>): THREE.Group {
  const g = new THREE.Group(); const t = pisoDoCorredor().clone(); t.repeat.set(1, 1); t.needsUpdate = true; const topo = new THREE.PlaneGeometry(l, p).rotateX(-Math.PI / 2); const uv = topo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * p / 2.7);
  por(g, topo, toon(0xffffff, { mapa: t }), 0, -0.006, 0); por(g, new THREE.BoxGeometry(l + 0.1, 0.26, p), P.aeroGrafite, 0, -0.142, 0);
  for (const s of [-1, 1]) por(g, new THREE.BoxGeometry(0.16, 0.34, p), P.aeroAluminio, s * (l / 2 - 0.3), -0.44, 0);
  for (const [x, z] of pernas) { haste(g, P.aeroGrafite, 0.2, chao - 0.6, x, -chao, z, 16, 0.16); por(g, new THREE.CylinderGeometry(0.42, 0.5, 0.2, 18), P.concrete, x, -chao + 0.1, z); por(g, caixa(l * 0.9, 0.22, 0.3, 0.05), P.aeroGrafite, 0, -0.66, z); }
  return pronta(g, 'laje-do-corredor');
}

/** A SANFONA de borracha que encosta no avião (corre em X, `n` gomos de 14 cm; a boca olha para `−X`) */
export function sanfona(n = 6): THREE.Group {
  const g = new THREE.Group(), L = CORREDOR.largura, A = CORREDOR.alto;
  for (let i = 0; i < n; i++) { const f = i % 2 ? 0 : 0.1, x = -i * 0.14 - 0.07, c = i % 2 ? P.aeroGrafite : P.aeroBorracha; por(g, caixa(0.15, 0.2 + f, L + 0.2 + f * 2, 0.05, 2), c, x, -0.13 - f / 2, 0); por(g, caixa(0.15, A + 0.1 + f, 0.18, 0.06, 2), c, x, A / 2, -L / 2 - 0.05 - f / 2); por(g, caixa(0.15, 0.6 + f, 0.18, 0.06, 2), c, x, 0.24, L / 2 + 0.05 + f / 2); }
  return pronta(g, 'sanfona-do-corredor');
}

/** o tapete de boas-vindas da porta do avião (`+Z` é para onde se lê) */
export function tapeteBemVindos(): THREE.Mesh {
  const m = new THREE.Mesh(caixa(1.9, 0.02, 1.05, 0.009, 1), [0, 1, 2, 3, 4, 5].map((i) => i === 2 ? toon(0xffffff, { mapa: texturaDePlaca('aero-tapete', 768, 424, (c, w, h) => { c.fillStyle = hex(P.aeroMarca); c.fillRect(0, 0, w, h); c.strokeStyle = hex(P.aeroCoral); c.lineWidth = 12; c.strokeRect(26, 26, w - 52, h - 52); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(104, 900); c.fillText('bem-vindos', w / 2, h * 0.42); pictograma(c, 'coracao', w / 2 - 42, h * 0.58, 84, hex(P.aeroCoral), hex(P.aeroMarca)); }) }) : toon(P.aeroMarca)));
  return m;
}

/** O PAINEL DE COMANDO do corredor: a caixa amarela com o joystick, a tela e o botão que ninguém pode apertar */
export function painelDeComando(): THREE.Group {
  const g = new THREE.Group(); por(g, caixa(0.6, 0.95, 0.34, 0.05, 2), P.aeroAmareloCarrinho, 0, 0.48, 0); const c = por(g, caixa(0.64, 0.05, 0.42, 0.02, 1), P.aeroGrafite, 0, 0.98, 0.02); c.rotation.x = 0.22;
  por(g, caixa(0.56, 0.4, 0.06, 0.025), P.aeroPreto, 0, 1.3, -0.1); tela(g, texturaDePlaca('aero-comando', 384, 260, (x, w, h) => { x.fillStyle = hex(P.aeroTela); x.fillRect(0, 0, w, h); x.strokeStyle = '#7be8b4'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, h * 0.52, 78, 0, 7); x.moveTo(w / 2 - 110, h * 0.52); x.lineTo(w / 2 + 110, h * 0.52); x.moveTo(w / 2, 30); x.lineTo(w / 2, h - 20); x.stroke(); x.fillStyle = '#7be8b4'; x.textAlign = 'center'; x.font = letra(28, 800); x.fillText('ACOPLADO', w / 2, h - 12); }), 0.5, 0.34, 0, 1.3, -0.068);
  haste(g, P.aeroPreto, 0.014, 0.14, -0.16, 0.99, 0.04, 8); por(g, new THREE.SphereGeometry(0.04, 12, 9), P.aeroCoral, -0.16, 1.15, 0.04);
  por(g, new THREE.CylinderGeometry(0.075, 0.075, 0.03, 18), P.aeroPlaca, 0.14, 0.995, 0.03).rotation.x = 0.22; por(g, new THREE.SphereGeometry(0.055, 14, 8, 0, 7, 0, Math.PI / 2), toon(0xe2453c, { glow: 0.35 }), 0.14, 1.005, 0.034).rotation.x = 0.22;
  impressa(g, texturaDePlaca('aero-nao-aperte', 320, 96, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#d6303c'; x.textAlign = 'center'; x.textBaseline = 'middle'; escrever(x, 'NÃO APERTE', w / 2, h / 2 + 2, 48, w - 30, 900); }), 0.44, 0.132, 0, 0.72, 0.172);
  void juntas; void tubo; return pronta(g, 'painel-de-comando');
}
