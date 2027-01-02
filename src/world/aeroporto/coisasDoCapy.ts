import * as THREE from 'three';
import { brilhoEmLote, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import type { MemoriaPintada } from '../memoriasData';
import { hex, por, texturaDePlaca, tubo, serifa } from '../moveisDaBoutique';
import { NOME_DO_RESORT, pintarOsPeixes } from '../chales/nome';
import { novaTextura, sorteio } from '../texturasDeChao';
import { uvEmMetrosPorTriangulo } from '../acabamento';
import { tabua } from '../chales/kit';
import { fundir, juntarCores } from '../fundir';
import { caixa, pronta, rolo } from './kit';
import { silhuetaDeAviao } from './texturasDoAeroporto';

/**
 * ============================================ AS COISAS DAS FÉRIAS DO CAPY
 *
 * A questzinha que leva os dois ao aeroporto (`docs/VIAGEM-DOS-BEBITOS.md`): a camisa de laranjinhas e a laranja na
 * cabeça, a mala que não fecha, o PATO DE BORRACHA que fica no lugar dele na cadeira de salva-vidas e o folheto molhado do
 * lugar. A frente das peças é `+Z` e a base é o chão.
 */

// ================================================================== a roupa

/** a estampa: laranjinhas inteiras e cortadas ao meio, com a folha, num fundo de piscina */
function laranjinhas(): THREE.CanvasTexture {
  return novaTextura('capy-laranjinhas', 0.17, (c, s) => {
    c.fillStyle = hex(P.capyCamisa); c.fillRect(0, 0, s, s);
    const uma = (x: number, y: number, r: number, meia: boolean, giro: number): void => {
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) {
        c.save(); c.translate((x + dx) * s, (y + dy) * s); c.rotate(giro);
        c.fillStyle = hex(P.leafMid); c.beginPath(); c.ellipse(r * s * 0.75, -r * s * 1.12, r * s * 0.62, r * s * 0.27, -0.5, 0, 7); c.fill();
        c.fillStyle = hex(P.laranjaCasca); c.beginPath(); c.arc(0, 0, r * s, 0, 7); c.fill();
        if (meia) {
          c.fillStyle = '#fff3d9'; c.beginPath(); c.arc(0, 0, r * s * 0.86, 0, 7); c.fill(); c.fillStyle = hex(P.laranjaPolpa);
          for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * s * 0.76, k * Math.PI / 3 + 0.09, (k + 1) * Math.PI / 3 - 0.09); c.fill(); }
        } else { c.fillStyle = 'rgba(255,255,255,0.42)'; c.beginPath(); c.ellipse(-r * s * 0.34, -r * s * 0.36, r * s * 0.26, r * s * 0.16, -0.7, 0, 7); c.fill(); }
        c.restore();
      }
    };
    uma(0.24, 0.26, 0.145, false, 0.2); uma(0.74, 0.76, 0.145, true, -0.4); uma(0.75, 0.24, 0.1, true, 0.9); uma(0.25, 0.77, 0.1, false, -0.8);
  }, 256);
}

/** a laranja com a folhinha, do tamanho da cabeça dele: `r` é o raio e o meio dela é a origem */
export function laranjaComFolha(r = 0.056): THREE.Group {
  const g = new THREE.Group();
  por(g, new THREE.SphereGeometry(r, 18, 13).scale(1, 0.93, 1), P.laranjaCasca);
  por(g, new THREE.CylinderGeometry(r * 0.07, r * 0.1, r * 0.34, 6), P.capivaraEscuro, 0, r * 1.02, 0);
  const folha = por(g, new THREE.SphereGeometry(r * 0.42, 10, 7).scale(1, 0.16, 0.5), P.leafMid, r * 0.42, r * 1.1, 0); folha.rotation.z = 0.35;
  return pronta(g, 'laranja-com-folha');
}

/**
 * A CAMISA DE LARANJINHAS, por cima do corpo do `Capy` (as medidas são as da regata dele): a casca do meio do lombo, a
 * barra, a gola e as duas mangas, que vão nas patas da frente. Devolve o que cada pai recebe.
 */
export function camisaDoCapy(): { corpo: THREE.Group; mangas: readonly [THREE.Group, THREE.Group] } {
  const pano = toon(0xffffff, { mapa: laranjinhas(), doubleSide: true }), barra = P.capyCamisaBarra;
  const corpo = new THREE.Group(); corpo.name = 'camisa-do-capy';
  // a casca segue o corpo dele fatia por fatia (o tronco e a garupa do `Capy`), um dedo para fora: o pelo nunca fura o pano
  const fatia = (z: number, folga: number): [number, number, number] => { const k = Math.sqrt(1 - (z / 0.255) ** 2), g = Math.sqrt(Math.max(0, 1 - ((z + 0.13) / 0.13) ** 2)), alto = Math.max(0.27 + 0.155 * k, g ? 0.31 + 0.135 * g : 0) + folga, baixo = 0.27 - 0.155 * k - folga; return [Math.max(0.17 * k, 0.155 * g) + folga, (alto - baixo) / 2, (alto + baixo) / 2]; };
  const Z0 = -0.112, Z1 = 0.142, N = 16, V = 34, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) { const z = Z0 + (Z1 - Z0) * i / N, [l, h, y] = fatia(z, 0.014 + 0.007 * Math.max(0, 1 - i / 4)); for (let k = 0; k <= V; k++) { const an = k / V * Math.PI * 2; pos.push(Math.sin(an) * l, y - Math.cos(an) * h, z); uv.push(k / V * 6 * 0.17, z); if (i < N && k < V) { const q = i * (V + 1) + k; idx.push(q, q + 1, q + V + 1, q + 1, q + V + 2, q + V + 1); } } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); por(corpo, geo, pano);
  for (const [z, f] of [[Z0, 0.021], [Z1, 0.015]] as const) { const [l, h, y] = fatia(z, f), pts = Array.from({ length: 28 }, (_, i) => { const an = i / 28 * Math.PI * 2; return new THREE.Vector3(Math.sin(an) * l, y - Math.cos(an) * h, z); }); por(corpo, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 44, 0.0068, 6, true), barra); }
  // a gola: duas pontas abertas no alto do pescoço
  for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.062, 0.012); f.lineTo(0.05, -0.046); f.closePath(); const m = por(corpo, new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.002, bevelSegments: 1 }), barra, s * 0.012, 0.428, 0.128); m.rotation.set(-1.15, s < 0 ? Math.PI : 0, 0); }
  const manga = (): THREE.Group => { const g = new THREE.Group(), c = new THREE.CylinderGeometry(0.052, 0.066, 0.078, 14, 1, true), u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.36, u.getY(i) * 0.078); por(g, c, pano, 0, -0.032, 0); por(g, new THREE.TorusGeometry(0.066, 0.0062, 6, 18).rotateX(Math.PI / 2), barra, 0, -0.071, 0); return g; };
  return { corpo, mangas: [manga(), manga()] };
}

// ================================================================== a mala

/** as medidas que a cena usa: o alto da tampa fechada (onde ele pula), a meia largura e onde prende a correia */
export const MALA_DO_CAPY = { largura: 0.62, fundura: 0.4, alto: 0.37, aberta: 0.52, argola: [0.35, 0.17, 0] } as const;

/** os adesivos: a boia, "NADA DE CORRER" e um aviãozinho */
function adesivosDoCapy(): THREE.CanvasTexture {
  return texturaDePlaca('adesivos-do-capy', 512, 192, (c, w, h) => {
    c.fillStyle = hex(P.capyMala); c.fillRect(0, 0, w, h); const u = h / 100;
    c.save(); c.translate(52 * u, 52 * u); c.rotate(-0.15); c.lineWidth = 17 * u; for (let k = 0; k < 8; k++) { c.strokeStyle = k % 2 ? hex(P.salvaVidasVermelho) : '#fffaf0'; c.beginPath(); c.arc(0, 0, 27 * u, k * Math.PI / 4, (k + 1) * Math.PI / 4 + 0.02); c.stroke(); } c.restore();
    c.save(); c.translate(147 * u, 40 * u); c.rotate(0.06); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-46 * u, -22 * u, 92 * u, 44 * u, 7 * u); c.fill(); c.fillStyle = hex(P.salvaVidasVermelho); c.beginPath(); c.roundRect(-42 * u, -18 * u, 84 * u, 36 * u, 5 * u); c.fill(); c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${13 * u}px Nunito, system-ui, sans-serif`; c.fillText('NADA DE', 0, -7 * u); c.fillText('CORRER', 0, 8 * u); c.restore();
    c.save(); c.translate(228 * u, 58 * u); c.rotate(0.3); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0, 0, 30 * u, 0, 7); c.fill(); c.fillStyle = hex(P.capyCamisa); c.beginPath(); c.arc(0, 0, 26 * u, 0, 7); c.fill(); c.scale(40 * u, 40 * u); c.fillStyle = '#fffaf0'; silhuetaDeAviao(c); c.fill(); c.restore();
  });
}

export interface MalaDoCapy { group: THREE.Group; /** `k` de 0 (fechada) a 1 (escancarada) */ abrir(k: number): void; /** o que está à vista por cima da borda (some quando a mala fecha) */ sobra: THREE.Group }
export function malaDoCapy(): MalaDoCapy {
  const { largura: L, fundura: F, alto: H } = MALA_DO_CAPY, casco = P.capyMala, couro = P.tiaoCouro, base = 0.055, meio = 0.235;
  const g = new THREE.Group(), baixo = new THREE.Group(), tampa = new THREE.Group(), sobra = new THREE.Group();
  g.userData.peca = 'mala-do-capy'; baixo.name = 'baixo'; tampa.name = 'tampa'; sobra.name = 'sobra'; g.add(baixo, tampa, sobra);
  // ---- a metade de baixo: rodinhas, casco, o vão escuro, as cintas e as fivelas
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { rolo(baixo, P.malaRoda, 0.032, 0.026, 'x', sx * 0.22, 0.032, sz * 0.13, 12); por(baixo, caixa(0.044, 0.045, 0.036, 0.01, 1), P.aeroGrafite, sx * 0.22, 0.058, sz * 0.13); }
  por(baixo, caixa(L, meio - base, F, 0.05, 3), casco, 0, (meio + base) / 2, 0); por(baixo, caixa(L - 0.07, 0.02, F - 0.07, 0.009, 1), P.aeroGrafite, 0, meio - 0.004, 0);
  for (const x of [-0.17, 0.17]) { por(baixo, caixa(0.046, meio - base + 0.012, F + 0.014, 0.008, 1), couro, x, (meio + base) / 2 - 0.003, 0); por(baixo, caixa(0.056, 0.046, 0.012, 0.004, 1), P.boutiqueOuro, x, meio - 0.032, F / 2 + 0.011); }
  for (const s of [-1, 1]) por(baixo, new THREE.TorusGeometry(0.026, 0.007, 7, 16).rotateY(Math.PI / 2), P.boutiqueOuro, s * (L / 2 + 0.014), 0.17, 0);
  const cola = por(baixo, new THREE.PlaneGeometry(L * 0.86, L * 0.86 * 0.375), toon(0xffffff, { mapa: adesivosDoCapy(), decal: true }), 0, 0.142, F / 2 + 0.0022); cola.renderOrder = 2; cola.scale.setScalar(0.62);
  // ---- a tampa, com a dobradiça atrás
  tampa.position.set(0, meio, -F / 2 + 0.02); const zt = F / 2 - 0.02, at = H - meio;
  por(tampa, caixa(L, at, F, 0.05, 3), casco, 0, at / 2 + 0.004, zt); por(tampa, caixa(L - 0.08, 0.012, F - 0.08, 0.005, 1), P.capyForro, 0, 0.003, zt);
  for (const x of [-0.17, 0.17]) { por(tampa, caixa(0.046, at + 0.01, F + 0.014, 0.008, 1), couro, x, at / 2 + 0.006, zt); por(tampa, caixa(0.034, 0.05, 0.01, 0.004, 1), P.boutiqueOuro, x, 0.024, zt + F / 2 + 0.01); }
  por(tampa, tubo([[-0.075, at + 0.002, zt + 0.03], [-0.06, at + 0.04, zt + 0.03], [0.06, at + 0.04, zt + 0.03], [0.075, at + 0.002, zt + 0.03]], 0.012, 14, 8), P.tiaoCouroEscuro);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) por(tampa, new THREE.SphereGeometry(0.034, 10, 8), couro, x * (L / 2 - 0.024), at - 0.024, zt + z * (F / 2 - 0.024));
  // ---- o que não cabe: laranja, laranja, laranja, a toalha, o snorkel e o pé de pato
  const rnd = sorteio(77); for (let i = 0; i < 15; i++) { const c = i % 5, l = Math.floor(i / 5), o = laranjaComFolha(0.05 + rnd() * 0.012); o.position.set(-0.22 + c * 0.11 + (rnd() - 0.5) * 0.03, meio + 0.022 + (l === 1 ? 0.045 : 0) + rnd() * 0.02, -0.12 + l * 0.115 + (rnd() - 0.5) * 0.02); o.rotation.set(rnd() * 1.2 - 0.6, rnd() * 6, rnd() * 1.2 - 0.6); sobra.add(o); }
  const toalha = por(sobra, caixa(0.2, 0.026, 0.15, 0.012, 2), P.salvaVidasBranco, 0.15, meio + 0.03, F / 2 + 0.0); toalha.rotation.x = 1.0; por(sobra, caixa(0.202, 0.028, 0.024, 0.01, 1), P.salvaVidasVermelho, 0.15, meio + 0.001, F / 2 + 0.034).rotation.x = 1.0;
  por(sobra, tubo([[-0.24, meio + 0.02, 0.1], [-0.27, meio + 0.16, 0.12], [-0.27, meio + 0.25, 0.12]], 0.013, 14, 8), P.salvaVidasVermelho); por(sobra, new THREE.CylinderGeometry(0.0145, 0.0145, 0.05, 10), P.salvaVidasBranco, -0.27, meio + 0.26, 0.12);
  for (const q of [baixo, tampa, sobra]) { const f = pronta(q, q.name); delete f.userData.peca; }
  const abrir = (k: number): void => { tampa.rotation.x = -MALA_DO_CAPY.aberta * k; sobra.scale.y = 0.2 + 0.8 * Math.min(1, k * 1.4); sobra.position.y = meio * (1 - sobra.scale.y); sobra.visible = k > 0.03; };
  abrir(0.75); return { group: g, abrir, sobra };
}

/** a CORREIA que ele puxa: um fio que cede entre o lombo e a argola, refeito a cada quadro */
export class CorreiaDoCapy {
  readonly mesh: THREE.Mesh; private readonly a = new THREE.Vector3(); private readonly b = new THREE.Vector3(); private readonly m = new THREE.Vector3();
  constructor() { this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), toon(P.tiaoCouroEscuro)); this.mesh.frustumCulled = false; this.mesh.visible = false; }
  esticar(de: THREE.Vector3, ate: THREE.Vector3): void { this.a.copy(de); this.b.copy(ate); this.m.lerpVectors(de, ate, 0.5).y -= 0.05; this.mesh.geometry.dispose(); this.mesh.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(this.a, this.m, this.b), 8, 0.0085, 6); this.mesh.visible = true; }
}

// ================================================================== o substituto

/** quanto o pato mede: a cabeça (para a câmera) e a meia largura */
export const PATO = { alto: 0.78, rosto: 0.6 } as const;
/**
 * O PATO DE BORRACHA que fica de salva-vidas: gorducho, com a costura do molde, o apito do Capy no pescoço, a faixa da
 * cruz e a viseira. `apertar(k)` amassa e devolve (o "fuíc").
 */
export function patoSubstituto(): { group: THREE.Group; apertar(k: number): void } {
  const g = new THREE.Group(), n = new THREE.Group(); n.name = 'pato'; g.add(n); const am = P.boiaAmarela, som = P.patoSombra;
  // o corpo de barco: largo embaixo, a cauda arrebitada atrás
  const corpo = new THREE.SphereGeometry(1, 30, 20), q = corpo.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i), y = q.getY(i); if (y < -0.62) q.setY(i, -0.62); if (z < -0.35) { const k = (-0.35 - z) / 0.65; q.setY(i, q.getY(i) + k * k * 0.62); q.setX(i, q.getX(i) * (1 - k * 0.38)); } } corpo.computeVertexNormals();
  por(n, corpo.scale(0.29, 0.27, 0.36), am, 0, 0.17, 0); por(n, new THREE.TorusGeometry(1, 0.02, 5, 40).rotateX(Math.PI / 2).scale(0.285, 0.12, 0.35), som, 0, 0.115, 0);
  for (const s of [-1, 1]) { const a = por(n, new THREE.SphereGeometry(1, 16, 12).scale(0.05, 0.105, 0.18), am, s * 0.262, 0.215, -0.04); a.rotation.set(0.32, 0, s * -0.22); for (const k of [0, 1]) por(n, tubo([[s * 0.312, 0.2 + k * 0.05, 0.05], [s * 0.318, 0.185 + k * 0.05, -0.05], [s * 0.292, 0.215 + k * 0.05, -0.15]], 0.0055, 10, 5), som); }
  // a cabeça, o bico e os olhos colados
  const h = new THREE.Group(); h.position.set(0, PATO.rosto - 0.05, 0.1); n.add(h); por(h, new THREE.SphereGeometry(0.2, 26, 18), am);
  por(h, new THREE.SphereGeometry(1, 18, 12).scale(0.095, 0.03, 0.1), P.bicoDeBorracha, 0, -0.05, 0.198).rotation.x = -0.14; por(h, new THREE.SphereGeometry(1, 18, 12).scale(0.078, 0.024, 0.078), P.bicoDeBorrachaSombra, 0, -0.084, 0.182).rotation.x = 0.14;
  for (const s of [-1, 1]) { const o = new THREE.Group(), d = new THREE.Vector3(s * 0.47, 0.14, 0.86).normalize(); o.position.copy(d).multiplyScalar(0.198); o.lookAt(d.clone().multiplyScalar(2)); h.add(o); por(o, new THREE.SphereGeometry(1, 14, 10).scale(0.03, 0.04, 0.009), 0x23212b); por(o, new THREE.SphereGeometry(1, 8, 6).scale(0.01, 0.013, 0.005), 0xffffff, s * -0.008, 0.015, 0.008); }
  // a viseira de salva-vidas
  por(h, new THREE.CylinderGeometry(0.152, 0.187, 0.052, 28, 1, true), toon(P.salvaVidasVermelho, { doubleSide: true }), 0, 0.12, -0.004); const aba = por(h, new THREE.CylinderGeometry(1, 1, 0.012, 26, 1, false, -1.05, 2.1).scale(0.2, 1, 0.275), P.salvaVidasVermelho, 0, 0.1, 0.02); aba.rotation.x = -0.1;
  const cruz = new THREE.Group(); cruz.position.set(0, 0.127, 0.172); cruz.rotation.x = -0.6; h.add(cruz); for (const [a, b] of [[0.044, 0.015], [0.015, 0.044]] as const) por(cruz, caixa(a, b, 0.007, 0.002, 1), P.salvaVidasBranco);
  // o apito do Capy, no cordão
  const cordao = Array.from({ length: 20 }, (_, i) => { const an = i / 20 * Math.PI * 2, k = Math.cos(an); return new THREE.Vector3(Math.sin(an) * 0.185, 0.4 - 0.02 * k - Math.max(0, k) ** 8 * 0.03, 0.085 + k * 0.185 + Math.max(0, k) ** 8 * 0.02); }); por(n, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordao, true), 48, 0.009, 6, true), P.salvaVidasBranco);
  const ap = new THREE.Group(); ap.position.set(0, 0.29, 0.336); ap.rotation.x = -0.5; n.add(ap); por(ap, caixa(0.092, 0.05, 0.046, 0.012, 2), P.churrascoInox, 0.012, 0.012, 0); por(ap, new THREE.CylinderGeometry(0.036, 0.036, 0.048, 16).rotateX(Math.PI / 2), P.churrascoInox, -0.03, 0, 0); por(ap, new THREE.CylinderGeometry(0.013, 0.013, 0.051, 10).rotateX(Math.PI / 2), P.aeroGrafite, -0.03, 0, 0); por(ap, new THREE.TorusGeometry(0.012, 0.004, 5, 12), P.churrascoInox, 0, 0.046, 0);
  pronta(n, 'pato'); delete n.userData.peca; g.userData.peca = 'pato-substituto';
  return { group: g, apertar: (k) => { n.scale.set(1 + k * 0.16, 1 - k * 0.26, 1 + k * 0.16); } };
}

/** a BOIA DE UNICÓRNIO ROSA que ele leva na barriga (escolha do Renan): o anel, a cabeça com o chifre dourado e a crina, e o rabinho. O meio da boia é a origem */
export function boiaDeUnicornio(): THREE.Group {
  const g = new THREE.Group(), rosa = P.unicornioRosa, claro = P.unicornioClaro, crina = [P.unicornioCrina, P.unicornioLilas, P.unicornioCrina, P.unicornioLilas, P.unicornioCrina];
  por(g, new THREE.TorusGeometry(0.235, 0.068, 12, 36).rotateX(Math.PI / 2), rosa);
  // ---- o pescoço, a cabeça com o focinho claro, as orelhas e os olhos
  const h = new THREE.Group(); h.position.set(0, 0.145, 0.27); g.add(h);
  por(h, new THREE.CylinderGeometry(0.05, 0.068, 0.17, 16), rosa, 0, -0.065, 0); por(h, new THREE.SphereGeometry(1, 20, 14).scale(0.074, 0.076, 0.082), rosa, 0, 0.055, 0.012);
  por(h, new THREE.SphereGeometry(1, 18, 12).scale(0.056, 0.049, 0.062), claro, 0, 0.028, 0.082);
  for (const s of [-1, 1]) {
    const orelha = por(h, new THREE.ConeGeometry(0.022, 0.058, 10).scale(1, 1, 0.6), rosa, s * 0.05, 0.135, -0.006); orelha.rotation.z = -s * 0.32; const dentro = por(h, new THREE.ConeGeometry(0.012, 0.036, 8).scale(1, 1, 0.5), claro, s * 0.0495, 0.131, 0.006); dentro.rotation.z = -s * 0.32;
    por(h, new THREE.SphereGeometry(1, 10, 8).scale(0.0075, 0.014, 0.009), 0x23212b, s * 0.066, 0.066, 0.05); por(h, new THREE.SphereGeometry(1, 6, 5).scale(0.003, 0.0045, 0.003), 0xffffff, s * 0.0715, 0.0715, 0.056);
    por(h, new THREE.SphereGeometry(1, 7, 5).scale(0.004, 0.005, 0.004), P.unicornioCrina, s * 0.02, 0.036, 0.139);
  }
  // ---- o chifre: um cone com o friso em espiral
  const chifre = new THREE.Group(); chifre.position.set(0, 0.118, 0.046); chifre.rotation.x = 0.42; h.add(chifre); por(chifre, new THREE.ConeGeometry(0.019, 0.115, 14), P.boutiqueOuro, 0, 0.05, 0);
  por(chifre, tubo(Array.from({ length: 22 }, (_, i) => { const k = i / 21, r = 0.0195 * (1 - k) + 0.001, an = k * Math.PI * 6; return [Math.sin(an) * r, -0.006 + k * 0.108, Math.cos(an) * r] as [number, number, number]; }), 0.0032, 44, 5), P.unicornioClaro);
  // ---- a crina: gomos que descem pela nuca, e o topete
  crina.forEach((cor, i) => { const k = i / 4; por(h, new THREE.SphereGeometry(1, 12, 9).scale(0.03, 0.036, 0.032), cor, 0, 0.128 - k * 0.2, -0.046 - Math.sin(k * 2.4) * 0.03); }); por(h, new THREE.SphereGeometry(1, 12, 9).scale(0.026, 0.021, 0.034), P.unicornioLilas, 0.008, 0.128, 0.02);
  // ---- o rabinho, do outro lado do anel
  for (const [y, z, r, cor] of [[0.055, -0.292, 0.032, P.unicornioCrina], [0.078, -0.322, 0.028, P.unicornioLilas], [0.07, -0.35, 0.021, P.unicornioCrina]] as const) por(g, new THREE.SphereGeometry(r, 11, 8), cor, 0, y, z);
  return pronta(g, 'boia-de-unicornio');
}

// ================================================================== o folheto

/** o FOLHETO do lugar, que molhou: a cachoeira, o rio, a casa em cima dele e o ofurô inteiros, o nome e o endereço borrados */
export const folhetoMolhado = (): MemoriaPintada => folheto(false);
/** o MESMO folheto, seco, da estante da sala dos destinos: dá para ler o nome */
export const folhetoInteiro = (): MemoriaPintada => folheto(true);
function folheto(seco: boolean): MemoriaPintada {
  return {
    ...(seco ? { id: 'folheto-do-destino', titulo: `Folheto: ${NOME_DO_RESORT}`, lugar: 'da estante dos destinos', legenda: 'Igualzinho ao do Capy. Só que seco.' } : { id: 'folheto-molhado', titulo: 'O folheto do Capy', lugar: 'molhou um pouquinho', legenda: 'O nome borrou. A foto, não.' }), proporcao: 0.74,
    pintar(c, w, h) {
      const u = w / 100, H = h / u, rnd = sorteio(1208); c.save(); c.scale(u, u); c.lineCap = 'round'; c.lineJoin = 'round';
      c.fillStyle = '#e9dcc3'; c.fillRect(0, 0, 100, H);
      // ---- o papel, ondulado de quem já esteve na água
      c.save(); c.shadowColor = 'rgba(70,50,30,0.35)'; c.shadowBlur = 5 * u; c.shadowOffsetY = 2 * u; c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(6, 6);
      for (let x = 6; x <= 94; x += 4) c.lineTo(x, 6 + Math.sin(x * 0.5) * 0.7); for (let y = 6; y <= H - 6; y += 5) c.lineTo(94 + Math.sin(y * 0.37) * 0.8, y); for (let x = 94; x >= 6; x -= 4) c.lineTo(x, H - 6 + Math.sin(x * 0.42) * 0.8); for (let y = H - 6; y >= 6; y -= 5) c.lineTo(6 + Math.sin(y * 0.33) * 0.8, y); c.closePath(); c.fill(); c.restore(); c.save(); c.clip();
      // ---- a paisagem
      const T = 32, B = H - 41, ceu = c.createLinearGradient(0, T, 0, B); ceu.addColorStop(0, '#bfe6ee'); ceu.addColorStop(1, '#eaf5e2'); c.save(); c.beginPath(); c.roundRect(11, T, 78, B - T, 3); c.clip(); c.fillStyle = ceu; c.fillRect(0, T, 100, B);
      const pinho = (x: number, y: number, t: number, cor: string): void => { c.fillStyle = cor; for (let k = 0; k < 3; k++) { const yy = y - t * (0.2 + k * 0.25), l = t * (0.3 - k * 0.07); c.beginPath(); c.moveTo(x - l, yy); c.lineTo(x, yy - t * 0.42); c.lineTo(x + l, yy); c.fill(); } };
      for (let i = 0; i < 17; i++) pinho(8 + i * 5.4 + rnd() * 2, T + 26 + rnd() * 3, 15 + rnd() * 7, '#7fb59a'); for (let i = 0; i < 13; i++) pinho(8 + i * 7.2 + rnd() * 3, T + 33 + rnd() * 3, 17 + rnd() * 7, '#4f9270');
      c.fillStyle = '#7dbb70'; c.fillRect(0, T + 32, 100, B);
      // a cachoeira e o rio, vindo para quem olha
      c.fillStyle = '#8b8f8c'; c.beginPath(); c.moveTo(37, T + 34); c.lineTo(41, T + 13); c.lineTo(59, T + 13); c.lineTo(63, T + 34); c.fill(); c.fillStyle = '#d9f3f6'; c.fillRect(44, T + 13, 12, 22); c.strokeStyle = '#a9dfe8'; c.lineWidth = 0.8; for (const x of [46.5, 50, 53.5]) { c.beginPath(); c.moveTo(x, T + 14); c.lineTo(x, T + 34); c.stroke(); }
      const rio = (l: number, cor: string): void => { c.fillStyle = cor; c.beginPath(); c.moveTo(46 - l, T + 34); c.bezierCurveTo(40 - l, T + 46, 58 - l, T + 54, 34 - l * 2, B + 1); c.lineTo(76 + l * 2, B + 1); c.bezierCurveTo(74 + l, T + 54, 56 + l, T + 46, 54 + l, T + 34); c.fill(); }; rio(1.6, '#e6d6a8'); rio(0, '#4fb5c4');
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 0.7; for (let i = 0; i < 9; i++) { const y = T + 40 + i * 4.4, x = 50 + Math.sin(i * 1.7) * 6, l = 2 + i * 0.5; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 1, x + l, y); c.stroke(); }
      // a casa em cima do rio
      c.fillStyle = '#8a5a35'; for (const x of [35, 61.5]) c.fillRect(x, T + 34, 3.4, 11); c.fillRect(32, T + 33, 36, 2.4); c.fillStyle = '#b9804c'; c.fillRect(35.5, T + 24, 29, 9.4); c.fillStyle = '#b4473a'; c.beginPath(); c.moveTo(31, T + 25); c.lineTo(50, T + 12); c.lineTo(69, T + 25); c.fill(); c.fillStyle = '#ffe7a3'; for (const x of [39, 47.6, 56.4]) c.fillRect(x, T + 26.6, 4.6, 4.4);
      // o ofurô com o vapor, circulado à caneta
      const ox = 23, oy = B - 9; c.fillStyle = '#9c6a3e'; c.fillRect(ox - 7, oy - 4, 14, 8); c.fillStyle = '#7cd0d6'; c.beginPath(); c.ellipse(ox, oy - 4, 7, 2.4, 0, 0, 7); c.fill(); c.strokeStyle = '#7a4f2c'; c.lineWidth = 0.7; for (const dx of [-4, 0, 4]) { c.beginPath(); c.moveTo(ox + dx, oy - 1.6); c.lineTo(ox + dx, oy + 4); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.1; for (const dx of [-3.4, 0.4, 4]) { c.beginPath(); c.moveTo(ox + dx, oy - 6.5); c.bezierCurveTo(ox + dx - 2.4, oy - 9, ox + dx + 2.4, oy - 11, ox + dx, oy - 14); c.stroke(); }
      c.restore();
      if (!seco) { c.strokeStyle = hex(P.salvaVidasVermelho); c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = -1 + i * 0.172, x = ox + Math.cos(a) * (12.4 + i * 0.03), y = oy - 4.5 + Math.sin(a) * (11.6 + i * 0.02); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); c.fillStyle = hex(P.salvaVidasVermelho); c.font = '700 6.4px Kalam, "Comic Sans MS", cursive'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.save(); c.translate(ox - 5, oy - 20.5); c.rotate(-0.08); c.strokeStyle = '#fffaf0'; c.lineWidth = 2.6; c.strokeText('AQUI!', 0, 0); c.fillText('AQUI!', 0, 0); c.restore(); }
      // ---- o que se lia
      const letra = (t: string, x: number, y: number, px: number, cor: string, peso = 800): void => { c.font = `${peso} ${px}px Nunito, system-ui, sans-serif`; c.fillStyle = cor; c.fillText(t, x, y); }; c.textAlign = 'center'; letra('Venha descansar:', 50, seco ? 12.6 : 14.5, 5.2, '#5b7468', 700);
      // o nome: a tinta escorreu (nunca foi palavra nenhuma: só borrão)
      if (seco) { pintarOsPeixes(c, 20, 24.8, 7); c.fillStyle = '#26605c'; let px = 13; c.font = serifa(px); while (c.measureText(NOME_DO_RESORT).width > 58 && px > 5) { px -= 0.4; c.font = serifa(px); } c.fillText(NOME_DO_RESORT, 58, 25.6); } else { for (let i = 0; i < 120; i++) { const x = 18 + rnd() * 64, y = 23 + (rnd() - 0.5) * 6; c.fillStyle = `rgba(38,96,92,${0.05 + rnd() * 0.12})`; c.beginPath(); c.ellipse(x, y, 1.4 + rnd() * 3.4, 1.2 + rnd() * 2.4, rnd() * 3, 0, 7); c.fill(); } for (let i = 0; i < 11; i++) { const x = 21 + i * 5.8; c.strokeStyle = `rgba(38,96,92,${0.14 + rnd() * 0.14})`; c.lineWidth = 0.9 + rnd(); c.beginPath(); c.moveTo(x, 25); c.lineTo(x + rnd() - 0.5, 28 + rnd() * 6); c.stroke(); } }
      c.textAlign = 'left'; const y0 = B + 8; ['rio com cachoeira', 'água quente o ano todo', 'ninguém apita'].forEach((t, i) => { c.fillStyle = hex(P.leafMid); c.beginPath(); c.arc(14.6, y0 + i * 6.6, 1.3, 0, 7); c.fill(); letra(t, 18.5, y0 + i * 6.6, 4.9, '#3f5a50', 700); });
      c.fillStyle = 'rgba(63,90,80,0.55)'; letra('Como chegar:', 13, y0 + 20.4, 4.4, '#7b8d84', 700); if (seco) letra('avião, táxi e coragem', 43, y0 + 20.4, 4.4, '#3f5a50', 700); else for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(60,80,110,${0.06 + rnd() * 0.12})`; c.beginPath(); c.ellipse(44 + rnd() * 42, y0 + 20.6 + (rnd() - 0.5) * 3.4, 1 + rnd() * 2.6, 0.8 + rnd() * 1.4, 0, 0, 7); c.fill(); }
      // ---- as marcas de copo d'água e os pingos
      if (!seco) for (const [x, y, r] of [[73, 27, 15], [70, y0 + 16, 12]] as const) { c.strokeStyle = 'rgba(120,150,150,0.28)'; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y, r, 0.3, 6.1); c.stroke(); c.fillStyle = 'rgba(150,185,190,0.12)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      // a dobra do meio
      const d = c.createLinearGradient(49, 0, 51.5, 0); d.addColorStop(0, 'rgba(90,70,40,0)'); d.addColorStop(0.5, 'rgba(90,70,40,0.16)'); d.addColorStop(1, 'rgba(90,70,40,0)'); c.fillStyle = d; c.fillRect(49, 0, 2.5, H);
      c.restore(); c.restore();
    },
  };
}

// ================================================================== a tina

/** a tina do Capy: comprida, do tamanho dele, com a água na altura do peito e o queixo por cima da borda */
export const TINA = { rx: 0.4, rz: 0.56, alto: 0.4, agua: 0.34 } as const;
export class TinaDoCapy {
  readonly group = new THREE.Group(); private readonly vapor: THREE.InstancedMesh; private readonly agua: THREE.Mesh; private t = 0; private readonly m = new THREE.Matrix4(); private readonly c = new THREE.Color();
  constructor() {
    const g = this.group, { rx, rz, alto: H } = TINA, N = 24; g.userData.peca = 'tina-do-capy';
    const oval = (k: number, y: number): THREE.CatmullRomCurve3 => new THREE.CatmullRomCurve3(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return new THREE.Vector3(Math.sin(a) * (rx + k), y, Math.cos(a) * (rz + k)); }), true);
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, x0 = Math.sin(a) * rx, z0 = Math.cos(a) * rz, x1 = Math.sin(b) * rx, z1 = Math.cos(b) * rz, l = Math.hypot(x1 - x0, z1 - z0); tabua(g, l + 0.012, H + (i % 3) * 0.01, 0.045, [P.chaleTabuaClara, P.chaleTora, P.chaleTabua][(i * 5) % 3], (x0 + x1) / 2, H / 2, (z0 + z1) / 2, [0, Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2, 0]); }
    for (const y of [0.09, 0.3]) por(g, new THREE.TubeGeometry(oval(0.03, y), 46, 0.012, 6, true), P.chaleLatao);
    por(g, new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2).scale(rx, 1, rz), P.chaleToraEscura, 0, 0.03, 0); fundir(juntarCores(g));
    this.agua = por(g, new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2).scale(rx - 0.012, 1, rz - 0.012), toon(P.ofuroAgua, { opacity: 0.86 }), 0, TINA.agua, 0); this.agua.name = 'agua-da-tina'; this.agua.userData.semSombra = true;
    this.vapor = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.vaporClaro, 0.14), 7); this.vapor.frustumCulled = false; this.vapor.userData.semSombra = true; for (let i = 0; i < 7; i++) this.vapor.setColorAt(i, this.c.setScalar(0)); g.add(this.vapor);
  }
  update(dt: number): void {
    this.t += dt; this.agua.position.y = TINA.agua + Math.sin(this.t * 1.1) * 0.004;
    for (let i = 0; i < 7; i++) { const k = (this.t * 0.17 + i * 0.143) % 1, a = i * 2.4; this.vapor.setMatrixAt(i, this.m.makeScale(0.26 + k * 0.5, 1, 1).setPosition(Math.cos(a) * 0.2 + Math.sin(this.t * 0.7 + i) * 0.05, TINA.agua + 0.1 + k * 0.85, Math.sin(a) * 0.36)); this.vapor.setColorAt(i, this.c.setScalar(Math.sin(k * Math.PI) * 0.8)); }
    this.vapor.instanceMatrix.needsUpdate = true; this.vapor.instanceColor!.needsUpdate = true;
  }
}
/** a camisa dele dobrada, num toco, enquanto ele está na água */
export function camisaDobrada(): THREE.Group {
  const g = new THREE.Group(), pano = toon(0xffffff, { mapa: laranjinhas(), doubleSide: true }), geo = caixa(0.24, 0.06, 0.2, 0.022, 2);
  por(g, uvEmMetrosPorTriangulo(geo), pano, 0, 0.03, 0); por(g, caixa(0.1, 0.012, 0.05, 0.004, 1), P.capyCamisaBarra, 0, 0.064, 0.06); return pronta(g, 'camisa-dobrada');
}
