import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { geoCortina, por, texturaDePlaca } from '../moveisDaBoutique';
import { veioDeMadeira } from '../texturasDeCasa';
import { caixa, comTextura, haste, impressa, juntas, pronta } from './kit';
import { letra, ripado } from './texturasDoAeroporto';

/**
 * A CABINE DE LOCUÇÃO do Ramón: o tablado, a cortina de veludo de novela, a mesa em meia-lua com o microfone antigo e o
 * XILOFONE do "bim-bom" (é ele que toca o aviso), o luminoso NO AR, as duas cornetas e as bandeirinhas de papel picado.
 *
 * O locutor fica em pé no banquinho (`LOCUCAO.alto`), atrás da mesa; a frente é o `+Z`.
 */
export const LOCUCAO = { alto: 0.4, tras: -0.12, meiaX: 1.3, meiaZ: 0.92, mesa: 0.66 } as const;

export class CabineDoRamon {
  readonly group = new THREE.Group();
  private readonly aceso: THREE.Mesh;
  private readonly apagado: THREE.Mesh;
  private readonly barras: THREE.Mesh[] = [];
  private t = 0;
  private batida = 0;
  /** NO AR: a cena liga enquanto ele fala */
  noAr = false;
  /** o xilofone treme enquanto ele toca */
  tocando = false;

  constructor() {
    const g = this.group, veio = veioDeMadeira();
    // ---- o tablado de quina redonda, com o filete de luz
    por(g, caixa(2.66, 0.12, 1.9, 0.055, 3), P.aeroGrafite, 0, 0.06, 0); por(g, caixa(2.56, 0.02, 1.8, 0.009, 1), P.ramonVeludo, 0, 0.124, 0); por(g, new THREE.BoxGeometry(2.4, 0.026, 0.02), toon(P.aeroPlaca, { glow: 0.7 }), 0, 0.058, 0.946);
    // ---- o painel do fundo: o ripado, a moldura e a cortina de veludo aberta dos dois lados
    const fundo = comTextura(new THREE.BoxGeometry(2.3, 1.86, 0.07), ripado(), P.aeroRipado); fundo.position.set(0, 1.06, -0.82); g.add(fundo);
    por(g, caixa(2.46, 0.1, 0.16, 0.04, 2), P.boutiqueOuro, 0, 2.02, -0.8); for (const s of [-1, 1]) por(g, caixa(0.09, 1.92, 0.13, 0.035, 2), P.boutiqueOuro, s * 1.18, 1.07, -0.8);
    for (const s of [-1, 1]) { const c = por(g, geoCortina(0.62, 1.82, true), toon(P.ramonVeludo, { doubleSide: true }), s * 0.82, 0.14, -0.72); if (s > 0) c.rotation.y = Math.PI; }
    const saia = new THREE.Shape(); saia.moveTo(-1.12, 0); for (let i = 0; i < 6; i++) { const x = -1.12 + i * 2.24 / 6; saia.quadraticCurveTo(x + 0.187, -0.3, x + 2.24 / 6, 0); } saia.lineTo(1.12, 0.08); saia.lineTo(-1.12, 0.08); saia.closePath();
    por(g, new THREE.ExtrudeGeometry(saia, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8 }), P.ramonVeludo, 0, 1.9, -0.68); for (let i = 0; i <= 6; i++) por(g, new THREE.SphereGeometry(0.026, 10, 8), P.boutiqueOuro, -1.12 + i * 2.24 / 6, 1.88, -0.62);
    // o retrato dele no meio do ripado, com a assinatura
    por(g, caixa(0.62, 0.78, 0.04, 0.02, 2), P.boutiqueOuro, 0, 1.25, -0.77); impressa(g, texturaDePlaca('aero-cartaz-do-ramon', 384, 480, (c, w, h) => {
      const gr = c.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h * 0.42, w * 0.8); gr.addColorStop(0, '#ffd1a8'); gr.addColorStop(1, '#7d2240'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,240,210,0.25)'; c.lineWidth = 9; for (let i = 0; i < 20; i++) { const a = i * 0.314; c.beginPath(); c.moveTo(w / 2, h * 0.42); c.lineTo(w / 2 + Math.cos(a) * 500, h * 0.42 + Math.sin(a) * 500); c.stroke(); }
      const e = (x: number, y: number, a: number, b: number, cor: string, r = 0): void => { c.fillStyle = cor; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
      e(w / 2, h * 0.76, 120, 90, '#7d2240'); c.fillStyle = '#fff6ea'; c.beginPath(); c.moveTo(w / 2 - 34, h * 0.6); c.lineTo(w / 2 + 34, h * 0.6); c.lineTo(w / 2, h * 0.8); c.fill(); e(w / 2, h * 0.4, 92, 86, '#ffd548'); for (let i = -2; i <= 2; i++) e(w / 2 + i * 26, h * 0.23 - Math.abs(i) * -7, 16, 36, '#ffe07a', i * 0.35); for (const s of [-1, 1]) { e(w / 2 + s * 40, h * 0.37, 27, 29, '#fffaf0'); e(w / 2 + s * 36, h * 0.375, 15, 19, '#2a1c12'); e(w / 2 + s * 40, h * 0.36, 5, 5, '#ffffff'); }
      e(w / 2, h * 0.44, 28, 24, '#f3e3c3'); e(w / 2, h * 0.485, 14, 26, '#f3e3c3'); c.strokeStyle = '#2b2024'; c.lineWidth = 8; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 6, h * 0.462); c.quadraticCurveTo(w / 2 + s * 40, h * 0.5, w / 2 + s * 62, h * 0.445); c.stroke(); } e(w / 2 + 62, h * 0.68, 16, 16, '#e8364f');
      c.fillStyle = '#fff6ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(52, 900); c.fillText('RAMÓN', w / 2, h * 0.9); c.font = `italic ${letra(21, 800)}`; c.fillText('a voz que emociona o pátio', w / 2, h * 0.965);
    }), 0.55, 0.69, 0, 1.25, -0.748);
    // ---- o papel picado, pendurado num cordão que cede
    const cores = ['#e8364f', '#ffc72c', '#35a7b8', '#4fb35a', '#ff7a66', '#8a5fb0']; const papel = (i: number): THREE.CanvasTexture => texturaDePlaca(`aero-papel-picado:${i}`, 128, 112, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = cores[i]; c.beginPath(); c.moveTo(4, 0); c.lineTo(w - 4, 0); c.lineTo(w - 4, h - 22); for (let k = 0; k < 5; k++) c.arc(w - 4 - 12 - k * 24, h - 22, 12, 0, Math.PI); c.closePath(); c.fill(); c.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [[30, 30, 8], [w - 30, 30, 8], [30, 66, 8], [w - 30, 66, 8]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.beginPath(); c.moveTo(w / 2, 70); c.bezierCurveTo(w / 2 - 34, 46, w / 2 - 20, 22, w / 2, 38); c.bezierCurveTo(w / 2 + 20, 22, w / 2 + 34, 46, w / 2, 70); c.fill(); c.globalCompositeOperation = 'source-over'; });
    for (const s of [-1, 1]) haste(g, P.boutiqueOuro, 0.02, 1.66, s * 1.2, 0.12, 0.72, 10); for (const s of [-1, 1]) por(g, new THREE.SphereGeometry(0.036, 12, 9), P.boutiqueOuro, s * 1.2, 1.8, 0.72);
    for (const s of [-1, 1]) { const cede = (k: number): THREE.Vector3 => new THREE.Vector3(s * 1.2, 1.77 + (2.02 - 1.77) * k - Math.sin(k * Math.PI) * 0.12, 0.72 + (-0.78 - 0.72) * k); por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(cede)), 20, 0.006, 5), P.aeroGrafite); for (let i = 0; i < 4; i++) { const m = toon(0xffffff, { mapa: papel((i + (s > 0 ? 3 : 0)) % 6), doubleSide: true }); m.alphaTest = 0.5; const p = cede(0.14 + i * 0.24); const f = por(g, new THREE.PlaneGeometry(0.3, 0.26), m, p.x, p.y - 0.13, p.z); f.rotation.y = Math.PI / 2; } }
    // ---- a mesa em meia-lua: a frente canelada de madeira, o tampo e o letreiro
    const R = 1.62, arco = (r: number, a: number): THREE.Vector2 => new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r - 1.0), A = 0.66;
    const plano = (r0: number, r1: number, canelas: number): THREE.Shape => { const s = new THREE.Shape(), pts: THREE.Vector2[] = []; const N = 90; for (let i = 0; i <= N; i++) { const a = -A + 2 * A * i / N; pts.push(arco(r1 + (canelas ? Math.abs(Math.sin(i / N * Math.PI * canelas)) * 0.022 : 0), a)); } for (let i = N; i >= 0; i -= 6) pts.push(arco(r0, -A + 2 * A * i / N)); s.setFromPoints(pts); return s; };
    por(g, new THREE.ExtrudeGeometry(plano(R - 0.1, R, 30), { depth: 0.52, bevelEnabled: false }).rotateX(-Math.PI / 2).scale(1, 1, -1).translate(0, 0.12, 0), toon(P.aeroRipado, { doubleSide: true }));
    const tampo = new THREE.Mesh(new THREE.ExtrudeGeometry(plano(R - 0.4, R + 0.05, 0), { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }).rotateX(-Math.PI / 2).scale(1, 1, -1).translate(0, LOCUCAO.mesa - 0.04, 0), toon(P.aeroRipadoEscuro, { mapa: veio, doubleSide: true })); g.add(tampo);
    por(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const p = arco(R + 0.034, -A + 2 * A * i / 23); return new THREE.Vector3(p.x, 0.17, p.y); })), 46, 0.014, 6), P.boutiqueOuro);
    impressa(g, texturaDePlaca('aero-letreiro-do-ramon', 640, 200, (c, w, h) => { c.fillStyle = '#7d2240'; c.beginPath(); c.roundRect(0, 0, w, h, 40); c.fill(); c.strokeStyle = '#e9b64c'; c.lineWidth = 10; c.beginPath(); c.roundRect(12, 12, w - 24, h - 24, 32); c.stroke(); c.fillStyle = '#fff6ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(74, 900); c.fillText('RÁDIO CORAÇÃO', w / 2, h * 0.4); c.font = `italic ${letra(35, 800)}`; c.fillStyle = '#ffd548'; c.fillText('avisos, atrasos e fofocas · 67,0 FM', w / 2, h * 0.74); }), 0.98, 0.306, 0, 0.4, R - 1.0 + 0.052);
    // ---- em cima da mesa: o microfone de cromo, o xilofone, a xícara e o roteiro empilhado
    const Y = LOCUCAO.mesa + 0.008, mi = new THREE.Group(); mi.position.set(0.33, Y, 0.4); mi.rotation.y = 0.25; g.add(mi); por(mi, new THREE.CylinderGeometry(0.075, 0.085, 0.022, 26), P.aeroGrafite, 0, 0.011, 0); haste(mi, P.inox, 0.011, 0.13, 0, 0.02, 0, 10); const cab = new THREE.Group(); cab.position.set(0, 0.215, 0); cab.rotation.x = 0.16; mi.add(cab); por(cab, caixa(0.1, 0.155, 0.075, 0.035, 4), P.inox); for (let i = 0; i < 5; i++) por(cab, caixa(0.107, 0.012, 0.082, 0.005, 1), P.aeroGrafite, 0, 0.042 - i * 0.021, 0); por(cab, caixa(0.022, 0.16, 0.084, 0.008, 1), P.inox); por(cab, caixa(0.108, 0.02, 0.08, 0.008, 1), P.ramonVeludo, 0, -0.056, 0);
    const xi = new THREE.Group(); xi.name = 'xilofone'; xi.position.set(-0.3, Y, 0.38); xi.rotation.y = -0.16; g.add(xi); const base = new THREE.Shape(); base.moveTo(-0.27, -0.105); base.lineTo(0.27, -0.07); base.lineTo(0.27, 0.07); base.lineTo(-0.27, 0.105); base.closePath(); por(xi, new THREE.ExtrudeGeometry(base, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }).rotateX(-Math.PI / 2), P.aeroRipado, 0, 0.006, 0);
    [P.ramonVermelho, P.aeroCoral, P.aeroPlaca, P.ramonPena, P.aeroMarcaClara, P.ramonAzul, 0x8a5fb0].forEach((cor, i) => { const b = por(xi, caixa(0.056, 0.016, 0.235 - i * 0.02, 0.007, 1), cor, -0.225 + i * 0.075, 0.054, 0); b.name = `barra-${i}`; b.userData.semSombra = true; this.barras.push(b); });
    const xc = new THREE.Group(); xc.position.set(0.66, Y, 0.24); g.add(xc); por(xc, new THREE.LatheGeometry([[0, 0], [0.034, 0], [0.047, 0.03], [0.05, 0.075], [0.044, 0.075], [0.04, 0.03], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 22), toon(0xffffff, { doubleSide: true })); por(xc, new THREE.CircleGeometry(0.044, 20).rotateX(-Math.PI / 2), P.filoCafe, 0, 0.062, 0); por(xc, new THREE.TorusGeometry(0.022, 0.006, 6, 16), 0xffffff, 0.058, 0.04, 0);
    for (let i = 0; i < 5; i++) { const f = por(g, new THREE.BoxGeometry(0.2, 0.008, 0.27), i % 2 ? 0xfffdf4 : 0xf0ead9, -0.76, Y + 0.004 + i * 0.0085, 0.18); f.rotation.y = -0.5 + (i % 3) * 0.09; }
    // ---- o banquinho dele, e as duas cornetas de alto-falante lá em cima
    por(g, new THREE.CylinderGeometry(0.24, 0.24, 0.07, 28), P.ramonVeludo, 0, LOCUCAO.alto - 0.035, LOCUCAO.tras); por(g, new THREE.TorusGeometry(0.238, 0.014, 7, 34).rotateX(Math.PI / 2), P.boutiqueOuro, 0, LOCUCAO.alto - 0.06, LOCUCAO.tras); haste(g, P.boutiqueOuro, 0.035, LOCUCAO.alto - 0.19, 0, 0.12, LOCUCAO.tras, 12);
    for (const s of [-1, 1]) { const co = new THREE.Group(); co.position.set(s * 0.93, 2.2, -0.76); co.rotation.set(0.1, s * 0.6, 0); g.add(co); por(co, new THREE.LatheGeometry([[0.035, -0.14], [0.05, -0.02], [0.095, 0.09], [0.17, 0.17], [0.176, 0.176], [0.165, 0.17]].map(([x, y]) => new THREE.Vector2(x, y)), 28).rotateX(Math.PI / 2), toon(P.aeroAco, { doubleSide: true })); por(co, new THREE.TorusGeometry(0.173, 0.011, 7, 32), P.aeroCoral, 0, 0, 0.175); por(co, new THREE.CylinderGeometry(0.055, 0.055, 0.1, 16).rotateX(Math.PI / 2), P.aeroGrafite, 0, 0, -0.17); haste(co, P.aeroGrafite, 0.016, 0.16, 0, -0.17, -0.05, 8); }
    // ---- o luminoso NO AR: dois, um aceso e um apagado (a cena troca qual aparece)
    por(g, caixa(0.66, 0.26, 0.12, 0.05, 3), P.aeroPreto, 0, 2.24, -0.78); const lum = (on: boolean): THREE.CanvasTexture => texturaDePlaca(`aero-no-ar:${on}`, 320, 112, (c, w, h) => { c.fillStyle = on ? '#e2322c' : '#4a2325'; c.fillRect(0, 0, w, h); c.fillStyle = on ? '#fff4e0' : '#8a5a58'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = letra(78, 900); c.fillText('NO AR', w / 2, h / 2 + 5); });
    const placa = (on: boolean): THREE.Mesh => { const m = por(g, new THREE.PlaneGeometry(0.58, 0.19), toon(0xffffff, { mapa: lum(on), glow: on ? 0.85 : 0 }), 0, 2.24, -0.717); m.name = on ? 'no-ar-aceso' : 'no-ar-apagado'; m.userData.semSombra = true; return m; }; this.aceso = placa(true); this.apagado = placa(false); this.aceso.visible = false;
    void juntas; pronta(g, 'cabine-do-ramon');
  }

  update(dt: number): void {
    this.t += dt; this.aceso.visible = this.noAr && Math.sin(this.t * 5) > -0.75; this.apagado.visible = !this.aceso.visible;
    if (this.tocando) this.batida += dt; else this.batida = 0;
    this.barras.forEach((b, i) => { const k = this.tocando ? Math.max(0, Math.sin(this.batida * 5.2 - i * 0.9)) : 0; b.position.y = 0.054 + k * 0.009; b.rotation.x = Math.sin(this.t * 60) * 0.03 * k; });
  }
}
