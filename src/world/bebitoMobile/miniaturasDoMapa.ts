import * as THREE from 'three';
import { toon } from '../../core/materials';
import type { LugarDoMapa } from '../../eventos/viagemRapida';
import { PALETTE as P } from '../../palette';
import { aviaoBebito, torreDeControle } from '../aeroporto/aviaoBebito';
import { MaqueteDoResort } from '../aeroporto/maqueteDoResort';
import { terminalPorFora } from '../aeroporto/terminalPorFora';
import { arvore } from '../arvores';
import { predioDaEscola } from '../escolaPorFora';
import { FerrisWheel } from '../ferrisWheel';
import { fachadaDaCasa, pergoladoDaGaragem } from '../frenteDaCasa';
import { GuaritaDoClube } from '../guaritaDoClube';
import { NOME_DO_RESORT } from '../chales/nome';
import { cadeiraDeSalvaVidas, duck, floatRing, parasol, sunLounger } from '../props';
import { miniaturaDe } from '../retrato';
import { BebitoMobile } from './BebitoMobile';
import type { FichaDoBebitoMobile } from './ficha';

/**
 * AS MINIATURAS DO MAPA (`ui/mapaDoBebito.ts`): cada lugar é um pedacinho de chão com os modelos de verdade em cima — a fachada
 * da casa, a roda gigante, a piscina do clube, o prédio da escola, o terminal com o avião da WMB —, fotografado uma vez e colado
 * no papel feito figurinha. O carrinho é o Bebito da ficha do save: pintou o carro, o do mapa muda junto.
 */
type Lugar = readonly [x: number, z: number, giro?: number, escala?: number, y?: number];
const poe = (g: THREE.Group, o: THREE.Object3D, [x, z, giro = 0, escala = 1, y = 0]: Lugar): THREE.Object3D => { o.position.set(x, y, z); o.rotation.y = giro; o.scale.multiplyScalar(escala); g.add(o); return o; };
/** um tapete de quina redonda, com a grossura para baixo */
function placa(meiaX: number, meiaZ: number, raio: number, cor: number, alto: number, y: number): THREE.Mesh {
  const s = new THREE.Shape(), x = meiaX, z = meiaZ, r = raio; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z);
  const g = new THREE.ExtrudeGeometry(s, { depth: alto, bevelEnabled: false, curveSegments: 10 }).rotateX(Math.PI / 2); const m = new THREE.Mesh(g, toon(cor)); m.position.y = y; return m;
}
const chao = (g: THREE.Group, meiaX: number, meiaZ: number, cor: number = P.grass, alto = 0.7): void => { g.add(placa(meiaX, meiaZ, Math.min(meiaX, meiaZ) * 0.5, cor, alto * 0.45, 0), placa(meiaX - 0.12, meiaZ - 0.12, Math.min(meiaX, meiaZ) * 0.5, P.dirt, alto, -alto * 0.45)); };

const LUGARES: Record<LugarDoMapa, () => THREE.Group> = {
  casa() {
    const g = new THREE.Group(); chao(g, 8.6, 5.6); g.add(placa(0.8, 2.4, 0.3, P.concrete, 0.05, 0.05)); g.children[2].position.z = 2.9;
    poe(g, fachadaDaCasa(), [-1.6, -1.2]); poe(g, pergoladoDaGaragem(), [5.6, -0.6]); poe(g, arvore('florida', 1.0, 0.3), [-7.1, 1.6]); poe(g, arvore('redonda', 0.8, 0.7), [2.6, 3.4]); return g;
  },
  parque() {
    const g = new THREE.Group(); chao(g, 8.2, 6.2); const roda = new FerrisWheel(); roda.update(0.01); poe(g, roda.group, [0.6, -1.6, 0, 0.42]);
    g.add(placa(3.0, 1.5, 1.4, P.water, 0.05, 0.06)); g.children[3].position.set(-3.6, 0.06, 3.6); poe(g, duck(), [-3.8, 3.6, 0.9, 2.2, 0.1]); poe(g, duck(), [-2.3, 3.2, 0.4, 1.3, 0.1]);
    poe(g, arvore('redonda', 1.15, 0.2), [-6.6, -1.4]); poe(g, arvore('florida', 1.0, 0.6), [-5.9, 1.2]); poe(g, arvore('pinheiro', 1.0, 0.4), [6.6, 0.6]); poe(g, arvore('redonda', 0.9, 0.9), [5.2, 3.7]); return g;
  },
  clube() {
    const g = new THREE.Group(); chao(g, 7.6, 5.6); g.add(placa(5.1, 3.5, 0.7, P.dequeTabua, 0.06, 0.07), placa(3.6, 2.1, 0.6, P.metalWhite, 0.16, 0.2), placa(3.25, 1.75, 0.5, P.water, 0.05, 0.22)); for (const i of [2, 3, 4]) { g.children[i].position.x = 0.9; g.children[i].position.z = 1.4; }
    poe(g, new GuaritaDoClube().group, [-4.6, -2.7, 0.1, 1.15]); poe(g, cadeiraDeSalvaVidas(), [2.6, -1.6, 0, 1.25]); poe(g, parasol(P.flowerYellow), [5.4, -0.9, 0, 1.35]); poe(g, sunLounger(P.fabricBlue), [5.6, 1.4, -0.3, 1.2]); poe(g, floatRing(), [1.6, 1.6, 0, 1.9, 0.26]);
    poe(g, arvore('palmeira', 1.05, 0.3), [-6.2, 1.8]); poe(g, arvore('palmeira', 0.9, 0.8), [0.2, -3.9]); return g;
  },
  escola() {
    const g = new THREE.Group(); const predio = predioDaEscola(), c = new THREE.Box3().setFromObject(predio), t = c.getSize(new THREE.Vector3()), m = c.getCenter(new THREE.Vector3()), k = 14 / t.x; predio.position.set(-m.x, 0, -m.z); const p = new THREE.Group(); p.add(predio);
    chao(g, 8.4, t.z * k / 2 + 2.2); poe(g, p, [0, -1.1, 0, k]); poe(g, arvore('redonda', 0.9, 0.35), [-7.0, t.z * k / 2 + 0.1]); poe(g, arvore('florida', 0.8, 0.5), [6.9, t.z * k / 2 + 0.2]); return g;
  },
  aeroporto() {
    const g = new THREE.Group(); chao(g, 9.4, 6.4, P.grass); g.add(placa(8.6, 2.5, 0.5, P.asphalt, 0.05, 0.06)); g.children[2].position.z = 3.0;
    poe(g, terminalPorFora({ x0: -17, x1: 19, colunas: [-11, 11] }), [-0.4, -1.0, 0, 0.44]); poe(g, aviaoBebito(false), [0.6, 3.1, Math.PI / 2, 0.42, 0.06]); poe(g, torreDeControle(), [-7.4, -2.6, 0, 0.5]); poe(g, arvore('palmeira', 0.9, 0.3), [8.1, 0.2]); poe(g, arvore('palmeira', 0.75, 0.6), [-8.4, 1.0]); return g;
  },
  // (a ilhinha da sala dos destinos, já sem as nuvens: é o resort de verdade encolhido)
  koi() { const m = new MaqueteDoResort(); m.nuvens = 1; m.update(0.01); const g = new THREE.Group(); g.add(m.ilha); m.ilha.position.set(0, 0, 0); return g; },
};

/** `silhueta`: só o vulto dele, para o lugar que a dupla ainda não conhece */
export const miniaturaDoLugar = (lugar: LugarDoMapa, silhueta = false): HTMLCanvasElement => lugar === 'koi' ? postalDoResort() : miniaturaDe(`mapa:${lugar}${silhueta ? ':vulto' : ''}`, LUGARES[lugar], { lado: 900, giro: -0.52, acima: 0.36, beirada: 13, silhueta });
/** o Bebito visto de lado, a caminho da direita (`1`) ou da esquerda (`-1`) */
export const miniaturaDoBebito = (ficha: FichaDoBebitoMobile, para: 1 | -1): HTMLCanvasElement => miniaturaDe(`mapa:bebito:${para}:${JSON.stringify(ficha)}`, () => new BebitoMobile(ficha).group, { lado: 420, giro: para * 1.12, acima: 0.34, beirada: 9 });
/** o avião da WMB no tracejado, visto de lado */
export const miniaturaDoAviao = (para: 1 | -1): HTMLCanvasElement => miniaturaDe(`mapa:aviao:${para}`, () => { const g = new THREE.Group(), a = aviaoBebito(false, true); for (const n of [1, -1, 0]) { const t = a.getObjectByName(`trem-${n}`); if (t) t.visible = false; } a.rotation.x = -0.12; g.add(a); return g; }, { lado: 420, giro: para * 1.05, acima: 0.3, beirada: 9 });

/** O CARTÃO-POSTAL da Villa Koi: a ilhinha no céu da tarde, a borda branca, o nome por cima e a fita que o prende no mapa */
let postal: HTMLCanvasElement | null = null;
function postalDoResort(): HTMLCanvasElement {
  if (postal) return postal;
  const W = 900, H = 690, c = document.createElement('canvas'), x = c.getContext('2d')!, m = 34, topo = 40, cartao = (cor: string | CanvasGradient, f: number, r: number): void => { x.fillStyle = cor; x.beginPath(); x.roundRect(12 + f, topo - 18 + f, W - 24 - f * 2, H - topo - f * 2, r); x.fill(); };
  c.width = W; c.height = H; x.shadowColor = 'rgba(70, 48, 30, 0.42)'; x.shadowBlur = 9; x.shadowOffsetY = 5; cartao('#fffdf8', 0, 10); x.shadowColor = 'transparent';
  const ceu = x.createLinearGradient(0, topo, 0, H); ceu.addColorStop(0, '#8fd0ea'); ceu.addColorStop(0.55, '#c9ecf2'); ceu.addColorStop(1, '#ffe3c4'); cartao(ceu, m - 8, 6);
  x.save(); x.beginPath(); x.roundRect(12 + m - 8, topo - 18 + m - 8, W - 24 - (m - 8) * 2, H - topo - (m - 8) * 2, 6); x.clip();
  const sol = x.createRadialGradient(W * 0.79, H * 0.25, 0, W * 0.79, H * 0.25, 170); sol.addColorStop(0, 'rgba(255, 252, 226, 1)'); sol.addColorStop(0.3, 'rgba(255, 244, 200, 0.75)'); sol.addColorStop(1, 'rgba(255, 244, 200, 0)'); x.fillStyle = sol; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255, 255, 255, 0.86)'; for (const [cx, cy, e] of [[150, 560, 1.25], [745, 585, 1.4], [92, 235, 0.72], [450, 640, 1.7]] as const) for (const [dx, dy, r] of [[-62, 8, 34], [-20, -10, 46], [34, -2, 40], [74, 12, 26]] as const) { x.beginPath(); x.arc(cx + dx * e, cy + dy * e, r * e, 0, 7); x.fill(); }
  const ilha = miniaturaDe('mapa:koi', LUGARES.koi, { lado: 900, giro: -0.62, acima: 0.42, beirada: 0 }), k = Math.min(760 / ilha.width, 480 / ilha.height); x.drawImage(ilha, (W - ilha.width * k) / 2, 168 + (470 - ilha.height * k) / 2, ilha.width * k, ilha.height * k); x.restore();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = "800 92px 'Baloo 2', Nunito, sans-serif"; x.lineWidth = 20; x.strokeStyle = '#fffdf8'; x.strokeText(NOME_DO_RESORT.toUpperCase(), W / 2, 122); x.fillStyle = '#d8566f'; x.fillText(NOME_DO_RESORT.toUpperCase(), W / 2, 122);
  // a fita, por cima da beira de cima
  x.save(); x.translate(W / 2, 30); x.rotate(-0.05); x.fillStyle = 'rgba(250, 226, 150, 0.86)'; x.fillRect(-105, -26, 210, 54); x.fillStyle = 'rgba(255, 255, 255, 0.32)'; x.fillRect(-105, -26, 210, 12); x.restore();
  return (postal = c);
}
