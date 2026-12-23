import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { hex, por, texturaDePlaca, torneado, tubo } from '../moveisDaBoutique';
import { caixa, haste, pronta, rolo } from './kit';
import { silhuetaDeAviao } from './texturasDoAeroporto';

/**
 * AS MALINHAS DO BENTO E DO BETO (os dois são turistas no saguão). A do Bento é a mala alinhada: cinta reta,
 * etiqueta reta, cadeado, o guarda-chuva preso do lado. A do Beto não fecha: a tampa entreaberta com a manga, a meia e
 * a toalha escapando, uma rodinha torta e a boia por cima. A frente é `+Z`, a base é o chão.
 */
function rodas(g: THREE.Group, x: number, z: number, torta = false): void { for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const r = rolo(g, P.malaRoda, 0.026, 0.02, 'x', sx * x, 0.026, sz * z, 12); if (torta && sx > 0 && sz > 0) r.rotation.y = 0.7; por(g, caixa(0.036, 0.04, 0.03, 0.008, 1), P.aeroGrafite, sx * x, 0.052, sz * z); } }

export function malinhaDoBento(): THREE.Group {
  const g = new THREE.Group(), azul = P.malinhaDoBento, esc = 0x35597d;
  rodas(g, 0.13, 0.075); por(g, caixa(0.36, 0.46, 0.21, 0.045, 4), azul, 0, 0.3, 0); por(g, new THREE.BoxGeometry(0.363, 0.463, 0.012), esc, 0, 0.3, 0);
  for (const x of [-0.09, 0.09]) por(g, caixa(0.032, 0.468, 0.219, 0.008, 1), P.tiaoCouro, x, 0.3, 0); for (const x of [-0.09, 0.09]) por(g, caixa(0.044, 0.034, 0.008, 0.003, 1), P.boutiqueOuro, x, 0.4, 0.112);
  por(g, caixa(0.1, 0.07, 0.006, 0.003, 1), 0xffffff, 0, 0.27, 0.107); por(g, new THREE.BoxGeometry(0.101, 0.018, 0.0075), P.aeroCoral, 0, 0.294, 0.107); for (const y of [0.268, 0.254]) por(g, new THREE.BoxGeometry(0.07, 0.005, 0.0075), P.aeroGrafite, 0, y, 0.107);
  por(g, caixa(0.026, 0.03, 0.014, 0.006, 1), P.boutiqueOuro, 0, 0.4, 0.112);
  for (const x of [-0.065, 0.065]) haste(g, P.aeroAluminio, 0.007, 0.26, x, 0.52, -0.06, 8); rolo(g, P.aeroGrafite, 0.014, 0.17, 'x', 0, 0.785, -0.06, 12);
  // o guarda-chuva, fechado e bem enroladinho, preso na lateral
  por(g, torneado([[0, 0], [0.01, 0], [0.022, 0.05], [0.026, 0.3], [0.012, 0.36], [0, 0.36]], 12), P.turistaCaquiEscuro, 0.212, 0.1, 0); por(g, tubo([[0.212, 0.45, 0], [0.212, 0.52, 0], [0.212, 0.545, 0.022], [0.212, 0.525, 0.044]], 0.008, 12, 7), P.tiaoCouroEscuro); for (const y of [0.2, 0.38]) por(g, new THREE.TorusGeometry(0.029, 0.005, 6, 18).rotateX(Math.PI / 2), P.tiaoCouro, 0.212, y, 0);
  return pronta(g, 'malinha-do-bento');
}

export function malinhaDoBeto(): THREE.Group {
  const g = new THREE.Group(), rosa = P.malinhaDoBeto, esc = 0xb53f57;
  rodas(g, 0.17, 0.08, true); const m = new THREE.Group(); m.rotation.z = -0.03; g.add(m);
  por(m, caixa(0.46, 0.34, 0.15, 0.055, 4), rosa, 0, 0.25, -0.05); const t = por(m, caixa(0.46, 0.34, 0.1, 0.05, 4), rosa, 0, 0.26, 0.085); t.rotation.set(0.14, 0.05, 0); por(m, caixa(0.42, 0.3, 0.12, 0.05, 3), 0xfff3e2, 0, 0.27, 0.025);
  for (const x of [-0.12, 0, 0.12]) { const n = por(m, caixa(0.02, 0.3, 0.106, 0.008, 1), esc, x, 0.262, 0.087); n.rotation.set(0.14, 0.05, 0); }
  // o que escapa: a manga florida, a meia listrada, a toalha e a escova de dentes
  por(m, tubo([[-0.13, 0.4, 0.03], [-0.16, 0.45, 0.06], [-0.2, 0.42, 0.12], [-0.21, 0.33, 0.15]], 0.03, 14, 9), P.turistaFlorida); por(m, new THREE.TorusGeometry(0.03, 0.008, 6, 14), 0xfff3d6, -0.21, 0.325, 0.151).rotation.x = 1.3;
  const me: Array<readonly [number, number, number]> = [[0.12, 0.42, 0.03], [0.14, 0.46, 0.07], [0.15, 0.41, 0.13], [0.15, 0.31, 0.155]]; por(m, tubo(me, 0.022, 16, 9), 0xffffff); for (const k of [0.4, 0.36]) por(m, new THREE.TorusGeometry(0.0225, 0.005, 6, 14), P.aeroMarcaClara, 0.151, k, 0.13 + (0.4 - k) * 0.3).rotation.x = 1.35; por(m, new THREE.SphereGeometry(0.026, 12, 9).scale(1, 0.8, 1.5), 0xffffff, 0.15, 0.297, 0.172);
  const to = por(m, caixa(0.16, 0.022, 0.2, 0.01, 1), P.portariaToalhaListra, -0.01, 0.432, 0.02); to.rotation.x = 0.2; const es = haste(m, P.turistaChinelo, 0.006, 0.12, 0.055, 0.4, 0.03, 7); es.rotation.z = -0.5; por(m, new THREE.BoxGeometry(0.022, 0.028, 0.012), 0xffffff, 0.112, 0.522, 0.03).rotation.z = -0.5;
  // a alça
  por(m, tubo([[-0.07, 0.42, -0.06], [-0.06, 0.475, -0.06], [0.06, 0.475, -0.06], [0.07, 0.42, -0.06]], 0.012, 14, 8), esc);
  // a boia de rosquinha, já cheia, encostada por cima
  const b = new THREE.Group(); b.position.set(0.02, 0.21, -0.2); b.rotation.set(0.32, 0, 0.2); g.add(b); por(b, new THREE.TorusGeometry(0.15, 0.056, 12, 34), P.turistaPalha); const cob = por(b, new THREE.TorusGeometry(0.15, 0.058, 12, 34), P.portariaChiclete, 0, 0, -0.006); cob.scale.set(0.985, 0.985, 0.9); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = por(b, new THREE.CapsuleGeometry(0.005, 0.014, 2, 5), toon([0xffffff, P.turistaChinelo, P.aeroMarcaClara][i % 3]), Math.sin(a) * (0.13 + (i % 4) * 0.013), Math.cos(a) * (0.13 + (i % 4) * 0.013), -0.058); q.rotation.z = i; }
  return pronta(g, 'malinha-do-beto');
}

/** os selos de viagem colados na mala da avó: um avião antigo, uma palmeira, um coração e uma etiqueta de hotel, já desbotados */
function selosDaVovo(): THREE.CanvasTexture {
  return texturaDePlaca('selos-da-vovo', 512, 320, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const selo = (x: number, y: number, r: number, cor: string, giro: number, faz: () => void): void => { c.save(); c.translate(x, y); c.rotate(giro); c.fillStyle = '#fbf3e2'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = cor; c.beginPath(); c.arc(0, 0, r * 0.88, 0, 7); c.fill(); faz(); c.restore(); };
    selo(116, 104, 74, hex(P.aeroMarca), -0.2, () => { c.save(); c.rotate(-0.5); c.scale(118, 118); c.fillStyle = '#fbf3e2'; silhuetaDeAviao(c); c.fill(); c.restore(); });
    selo(392, 212, 78, hex(P.aeroCoral), 0.24, () => { c.fillStyle = '#fbf3e2'; c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-60, 0, -40, -46, 0, -18); c.bezierCurveTo(40, -46, 60, 0, 0, 40); c.fill(); });
    c.save(); c.translate(384, 72); c.rotate(0.12); c.fillStyle = '#fbf3e2'; c.fillRect(-86, -40, 172, 80); c.fillStyle = hex(P.aeroCourinoAzul); c.fillRect(-78, -32, 156, 64); c.fillStyle = '#fbf3e2'; c.font = '700 34px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOTEL', 0, 2); c.restore();
    c.save(); c.translate(150, 244); c.rotate(-0.1); c.fillStyle = '#fbf3e2'; c.fillRect(-96, -34, 192, 68); c.fillStyle = hex(P.turistaPalha); c.fillRect(-88, -26, 176, 52); c.fillStyle = hex(P.tiaoCouroEscuro); c.font = '700 26px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COM CUIDADO', 0, 2); c.restore();
  });
}

/**
 * A MALA DA DONA PREGUIÇA: a de couro de quando ela era aeromoça, deitada num carrinho de quatro rodinhas (o Tiquinho vai em
 * cima). `alto` é onde ele pisa; o ponto `argola` é onde a correia prende. A frente (para onde ela é puxada) é `+Z`.
 */
export const MALA_DA_VOVO = { alto: 0.4, argola: [0, 0.2, 0.36] } as const;
export function malaDaVovo(): THREE.Group {
  const g = new THREE.Group(), L = 0.44, A = 0.27, F = 0.66, y = 0.125 + A / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { rolo(g, P.malaRoda, 0.05, 0.035, 'x', sx * 0.16, 0.05, sz * 0.23, 14); por(g, new THREE.CylinderGeometry(0.02, 0.02, 0.037, 8).rotateZ(Math.PI / 2), P.aeroAluminio, sx * 0.16, 0.05, sz * 0.23); por(g, caixa(0.05, 0.06, 0.05, 0.01, 1), P.aeroGrafite, sx * 0.16, 0.095, sz * 0.23); }
  por(g, caixa(L + 0.02, 0.026, F + 0.02, 0.012, 1), P.aeroGrafite, 0, 0.115, 0);
  por(g, caixa(L, A, F, 0.045, 3), P.tiaLizMalaCouro, 0, y, 0);
  por(g, new THREE.BoxGeometry(L + 0.004, 0.014, F + 0.004), P.tiaoCouroEscuro, 0, y + 0.02, 0);
  for (const z of [-0.18, 0.18]) { por(g, caixa(L + 0.016, A + 0.016, 0.052, 0.01, 1), P.tiaoCouroEscuro, 0, y, z); for (const s of [-1, 1]) por(g, caixa(0.012, 0.05, 0.062, 0.004, 1), P.boutiqueOuro, s * (L / 2 + 0.011), y + 0.05, z); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) por(g, new THREE.SphereGeometry(0.036, 10, 8), P.boutiqueOuro, sx * (L / 2 - 0.022), y + sy * (A / 2 - 0.022), sz * (F / 2 - 0.022));
  for (const s of [-1, 1]) { const m = por(g, new THREE.PlaneGeometry(F - 0.12, A - 0.07), toon(0xffffff, { mapa: selosDaVovo(), decal: true }), s * (L / 2 + 0.0095), y, 0); m.rotation.y = s * Math.PI / 2; m.renderOrder = 2; }
  por(g, new THREE.TorusGeometry(0.03, 0.007, 7, 18), P.boutiqueOuro, MALA_DA_VOVO.argola[0], MALA_DA_VOVO.argola[1], MALA_DA_VOVO.argola[2]);
  // a almofadinha de crochê, para o neto não escorregar
  por(g, caixa(0.36, 0.05, 0.4, 0.024, 3), P.turistaFlorida, 0, y + A / 2 + 0.018, 0); por(g, caixa(0.28, 0.052, 0.31, 0.024, 2), P.aeroVasoBranco, 0, y + A / 2 + 0.02, 0);
  return pronta(g, 'mala-da-vovo');
}
