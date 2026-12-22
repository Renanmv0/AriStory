import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { hex, por, texturaDePlaca, torneado, tubo } from '../moveisDaBoutique';
import { Lote } from '../lojaDeRoupas';
import { granito, inoxEscovado, tramaDeTecido, veioDeMadeira } from '../texturasDeCasa';
import { sorteio } from '../texturasDeChao';
import { caixa, comTextura, haste, impressa, juntas, pronta, rolo, tela, vidro } from './kit';
import { geoAviaozinho } from './mobiliario';
import { escrever, letra, pictograma, placaAmarela, ripado, silhuetaDeAviao } from './texturasDoAeroporto';

/** ================================================ AS LOJAS DO SAGUÃO: o café, as lembrancinhas, os achados e a entrada do embarque */

const tom = (n: number): string => hex(n);
const nada = new THREE.Quaternion();

/** o letreiro de caixa de uma loja: o fundo de madeira e o nome aceso */
function letreiro(pai: THREE.Object3D, nome: string, frase: string, l: number, y: number, z: number, cor: number): void {
  por(pai, caixa(l, 0.62, 0.16, 0.05, 3), cor, 0, y, z);
  por(pai, new THREE.BoxGeometry(l - 0.1, 0.03, 0.04), toon(0xfff3d6, { glow: 0.9 }), 0, y - 0.33, z + 0.05);
  const mapa = texturaDePlaca(`aero-letreiro:${nome}`, 1024, 160, (ctx, w, h) => {
    ctx.fillStyle = tom(cor); ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff8e6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    escrever(ctx, nome, w / 2, h * 0.42, 84, w - 60, 900); ctx.globalAlpha = 0.85; escrever(ctx, frase, w / 2, h * 0.83, 30, w - 100, 700);
  });
  const lt = Math.min(l - 0.2, 3.6); impressa(pai, mapa, lt, lt * 160 / 1024, 0, y, z + 0.084);
}

/** O CAFÉ: 5,4 de largo; o balcão com a vitrine de salgado, a máquina de espresso, a prateleira e o cardápio de giz */
export const CAFE = { largura: 5.4, balcao: 1.55, fundura: 1.95 } as const;
export function cafeDoEmbarque(): THREE.Group {
  const g = new THREE.Group();
  const L = CAFE.largura, zb = CAFE.balcao;
  const pedra = granito(), madeira = ripado(), veio = veioDeMadeira(), inox = inoxEscovado();
  const posta = (geo: THREE.BufferGeometry, mapa: THREE.Texture, cor: number, x: number, y: number, z: number): THREE.Mesh => { const m = comTextura(geo, mapa, cor); m.position.set(x, y, z); g.add(m); return m; };
  letreiro(g, 'Cafezinho da Saudade', 'coado na hora · pão de queijo · arepa', L, 3.0, 0.14, P.aeroRipadoEscuro);
  // o fundo de azulejo verde-água e duas prateleiras
  const azulejo = texturaDePlaca('aero-azulejo-cafe', 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); const rnd = sorteio(8);
    for (let l = 0; l < 8; l++) for (let c = -1; c < 9; c++) { const x = c * 64 + (l % 2) * 32, y = l * 32; ctx.fillStyle = ['#bfe0d8', '#b2d8cf', '#cbe7e0'][Math.floor(rnd() * 3)]; ctx.fillRect(x + 2, y + 2, 60, 28); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + 5, y + 5, 42, 4); }
  });
  impressa(g, azulejo, L, 1.75, 0, 1.75, 0.03);
  for (const y of [1.55, 2.12]) { posta(caixa(2.3, 0.05, 0.3, 0.012), veio, P.aeroRipado, 1.45, y, 0.18); for (const s of [-1, 1]) por(g, new THREE.BoxGeometry(0.03, 0.12, 0.24), P.boutiqueOuro, 1.45 + s, y - 0.08, 0.15); }
  const xicara = new Lote(torneado([[0, 0], [0.034, 0], [0.05, 0.05], [0.056, 0.085], [0.05, 0.085], [0.044, 0.05], [0, 0.012]], 14), toon(0xffffff, { doubleSide: true }));
  const lata = new Lote(juntas([new THREE.CylinderGeometry(0.07, 0.07, 0.2, 16).translate(0, 0.1, 0), new THREE.CylinderGeometry(0.074, 0.074, 0.03, 16).translate(0, 0.21, 0)]), toon(0xffffff));
  for (let i = 0; i < 12; i++) xicara.por(null, new THREE.Vector3(0.44 + i * 0.13, 1.575 + (i % 2) * 0.05, 0.18 + (i % 2) * 0.03), nada, 1, [0xfdf7ea, P.aeroCoral, P.aeroMarcaClara, 0xffd98a][i % 4]);
  for (let i = 0; i < 9; i++) lata.por(null, new THREE.Vector3(0.5 + i * 0.235, 2.145, 0.18), nada, 1, [P.aeroMarca, P.aeroCoral, 0xe7c25a, 0x6fb98f, P.aeroRipadoEscuro][i % 5]);
  xicara.montar(g); lata.montar(g);
  // o cardápio de giz
  por(g, caixa(2.2, 1.18, 0.05, 0.02), P.aeroRipadoEscuro, -1.4, 2.03, 0.08);
  impressa(g, texturaDePlaca('aero-cardapio-cafe', 640, 330, (ctx, w, h) => {
    ctx.fillStyle = '#26332f'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(i * 60, 60 + (i * 97) % 240, 70, 22, i, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffe3a0'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = letra(40, 900); ctx.fillText('hoje tem', 30, 42); pictograma(ctx, 'cafe', w - 92, 10, 66, '#ffe3a0', '#26332f');
    [['café coado', 'R$ 6'], ['guayoyo (o café de lá)', 'R$ 6'], ['pão de queijo', 'R$ 8'], ['arepa de queso', 'R$ 14'], ['bolo de cenoura', 'R$ 10']].forEach(([a, b], i) => { const y = 98 + i * 46; ctx.fillStyle = '#f5f2e6'; ctx.textAlign = 'left'; ctx.font = letra(31, 700); ctx.fillText(a, 32, y); ctx.textAlign = 'right'; ctx.fillText(b, w - 30, y); ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let x = 32 + 330; x < w - 118; x += 12) ctx.fillRect(x, y + 8, 4, 3); });
  }), 2.08, 1.07, -1.4, 2.03, 0.108);
  // a bancada de trás, com a máquina de espresso
  posta(caixa(L - 0.2, 0.88, 0.5, 0.03), veio, P.aeroRipado, 0, 0.44, 0.3); posta(caixa(L - 0.16, 0.05, 0.56, 0.02), pedra, P.aeroGranito, 0, 0.905, 0.31);
  const maq = new THREE.Group(); maq.position.set(1.35, 0.93, 0.33); g.add(maq);
  const mi = (geo: THREE.BufferGeometry, x: number, y: number, z: number): void => { const m = comTextura(geo, inox, P.inox); m.position.set(x, y, z); maq.add(m); };
  mi(caixa(0.86, 0.13, 0.44, 0.03), 0, 0.065, 0); mi(caixa(0.86, 0.22, 0.42, 0.05, 3), 0, 0.42, -0.01); mi(caixa(0.8, 0.24, 0.16, 0.02), 0, 0.24, -0.12);
  por(maq, caixa(0.88, 0.07, 0.44, 0.03), P.aeroCoral, 0, 0.555, -0.01);
  for (const s of [-1, 1]) { haste(maq, P.aeroGrafite, 0.045, 0.06, s * 0.2, 0.27, 0.12, 14); por(maq, tubo([[s * 0.2, 0.28, 0.14], [s * 0.2, 0.275, 0.24], [s * 0.2, 0.26, 0.32]], 0.018, 8, 7), P.aeroRipadoEscuro); }
  por(maq, tubo([[0.37, 0.4, 0.16], [0.4, 0.3, 0.24], [0.41, 0.17, 0.22]], 0.011, 12, 6), P.aeroAluminio);
  por(maq, new THREE.CylinderGeometry(0.05, 0.05, 0.02, 18).rotateX(Math.PI / 2), P.aeroTaxi, 0, 0.44, 0.205);
  for (let i = 0; i < 6; i++) por(maq, torneado([[0, 0], [0.03, 0], [0.045, 0.06], [0, 0.06]], 12), 0xfdf7ea, -0.32 + i * 0.128, 0.59, -0.04);
  haste(g, P.aeroPreto, 0.09, 0.3, 0.62, 0.93, 0.3, 14, 0.07); por(g, torneado([[0, 0], [0.05, 0], [0.11, 0.18], [0.1, 0.2], [0, 0.2]], 16), toon(0x8a5a34, { opacity: 0.75 }), 0.62, 1.23, 0.3);
  // o balcão da frente: ripado, tampo de granito com a vitrine embutida
  posta(caixa(L, 1.02, 0.6, 0.04), veio, P.aeroRipadoEscuro, 0, 0.51, zb - 0.02);
  const frente = por(g, new THREE.PlaneGeometry(L - 0.12, 0.84), toon(P.aeroRipado, { mapa: madeira }), 0, 0.54, zb + 0.284); const uv = frente.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (L - 0.12), uv.getY(i) * 0.84);
  por(g, new THREE.BoxGeometry(L + 0.01, 0.1, 0.6), P.aeroGrafite, 0, 0.05, zb - 0.01);
  posta(caixa(L + 0.12, 0.06, 0.74, 0.025), pedra, P.aeroGranito, 0, 1.05, zb);
  // a vitrine: duas prateleiras de comidinha debaixo do vidro (aberta em cima, a câmera olha por ela)
  const xv = -1.3, lv = 2.3;
  for (const [y, z, p] of [[1.095, zb + 0.02, 0.52], [1.3, zb - 0.08, 0.32]] as const) { posta(caixa(lv, 0.025, p, 0.008), inox, P.inox, xv, y, z); }
  for (const s of [-1, 1]) por(g, new THREE.BoxGeometry(0.025, 0.42, 0.54), P.boutiqueOuro, xv + s * lv / 2, 1.29, zb + 0.0);
  const vf = por(g, new THREE.PlaneGeometry(lv, 0.42), vidro(P.aeroVidro, 0.2), xv, 1.29, zb + 0.275); vf.userData.semSombra = true;
  rolo(g, P.boutiqueOuro, 0.014, lv, 'x', xv, 1.5, zb + 0.275, 8);
  const redondo = new Lote(new THREE.SphereGeometry(0.06, 14, 9), toon(0xffffff)), disco = new Lote(torneado([[0, 0], [0.075, 0], [0.085, 0.02], [0.075, 0.042], [0, 0.046]], 16), toon(0xffffff)), fatia = new Lote(caixa(0.13, 0.09, 0.09, 0.015, 1), toon(0xffffff));
  const rnd = sorteio(71);
  for (let i = 0; i < 15; i++) redondo.por(null, new THREE.Vector3(xv - 0.98 + (i % 5) * 0.125, 1.15 + (i >= 10 ? 0.075 : 0), zb + 0.17 - (i >= 10 ? 0.07 : Math.floor(i / 5) * 0.13)), nada, new THREE.Vector3(1, 0.85, 1), [0xe9b75c, 0xf0c36a, 0xe0a94e][Math.floor(rnd() * 3)]);
  for (let i = 0; i < 9; i++) disco.por(null, new THREE.Vector3(xv - 0.18 + (i % 3) * 0.19, 1.11 + (i >= 6 ? 0.046 : 0), zb + 0.17 - Math.floor((i % 6) / 3) * 0.19), nada, 1, [0xf6d98f, 0xf1cd7c][i % 2]);
  for (let i = 0; i < 6; i++) { const p = new THREE.Vector3(xv + 0.56 + (i % 3) * 0.19, 1.155, zb + 0.17 - Math.floor(i / 3) * 0.17); fatia.por(null, p, nada, 1, 0xf09a3e); fatia.por(null, p.clone().add(new THREE.Vector3(0, 0.05, 0)), nada, new THREE.Vector3(1.02, 0.3, 1.02), 0x5a3222); }
  for (let i = 0; i < 12; i++) redondo.por(null, new THREE.Vector3(xv - 1.0 + i * 0.18, 1.35, zb - 0.08), nada, new THREE.Vector3(1.05, 0.7, 1.05), [0xb9713a, 0xf5dcc0, 0xff9db4][i % 3]);
  redondo.montar(g); disco.montar(g); fatia.montar(g);
  // a registradora, o pote de canudo de papel e a plantinha
  por(g, caixa(0.36, 0.1, 0.32, 0.03), P.aeroGrafite, 0.7, 1.13, zb - 0.02); const vis = por(g, caixa(0.36, 0.26, 0.03, 0.02), P.aeroPreto, 0.7, 1.3, zb - 0.05); vis.rotation.x = -0.25;
  haste(g, P.aeroCoral, 0.055, 0.13, 1.2, 1.08, zb + 0.1, 14, 0.065); for (let i = 0; i < 6; i++) por(g, new THREE.CylinderGeometry(0.006, 0.006, 0.22, 5), i % 2 ? 0xffffff : P.aeroCoral, 1.2 + Math.cos(i) * 0.025, 1.27, zb + 0.1 + Math.sin(i) * 0.025).rotation.z = Math.cos(i) * 0.15;
  haste(g, 0xf4f2ec, 0.07, 0.13, 2.25, 1.08, zb + 0.05, 16, 0.085); for (let i = 0; i < 9; i++) { const f = por(g, new THREE.SphereGeometry(0.055, 8, 6), i % 2 ? P.leafLight : P.leafMid, 2.25 + Math.cos(i * 2.4) * 0.07, 1.27 + (i % 3) * 0.05, zb + 0.05 + Math.sin(i * 2.4) * 0.07); f.scale.set(1, 0.7, 1); }
  // os três bancos altos
  for (const x of [0.25, 1.15, 2.05]) { haste(g, P.aeroGrafite, 0.19, 0.03, x, 0, zb + 0.78, 20, 0.16); haste(g, P.aeroAluminio, 0.028, 0.68, x, 0.03, zb + 0.78, 10); const a = por(g, new THREE.TorusGeometry(0.15, 0.013, 7, 24), P.aeroAluminio, x, 0.27, zb + 0.78); a.rotation.x = Math.PI / 2; por(g, torneado([[0, 0], [0.17, 0], [0.2, 0.035], [0.19, 0.08], [0, 0.095]], 24), P.aeroCoral, x, 0.7, zb + 0.78); }
  return pronta(g, 'cafe-do-embarque');
}

/** a mesinha alta do café: tampo redondo, xícara e guardanapo; e dois bancos baixos */
export const MESINHA_DO_CAFE = { assento: 0.46, raio: 0.66 } as const;
export function mesinhaDoCafe(): THREE.Group {
  const g = new THREE.Group();
  haste(g, P.aeroGrafite, 0.28, 0.03, 0, 0, 0, 26, 0.24); haste(g, P.aeroAluminio, 0.04, 0.68, 0, 0.03, 0, 12);
  const t = comTextura(torneado([[0, 0], [0.4, 0], [0.42, 0.02], [0.4, 0.045], [0, 0.045]], 36), veioDeMadeira(), P.aeroRipado); t.position.y = 0.71; g.add(t);
  por(g, new THREE.TorusGeometry(0.418, 0.012, 8, 40), P.boutiqueOuro, 0, 0.732, 0).rotation.x = Math.PI / 2;
  haste(g, 0xf4f2ec, 0.03, 0.09, 0.02, 0.755, -0.1, 12, 0.036); for (let i = 0; i < 3; i++) por(g, new THREE.SphereGeometry(0.026, 8, 6), [P.aeroCoral, 0xffd98a, 0xffffff][i], 0.02 + (i - 1) * 0.034, 0.9 + (i % 2) * 0.03, -0.1);
  for (const s of [-1, 1]) {
    const x = s * MESINHA_DO_CAFE.raio;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) { const p = haste(g, P.aeroRipadoEscuro, 0.02, 0.44, x + a * 0.13, 0, b * 0.13, 8); p.rotation.set(b * 0.12, 0, -a * 0.12); }
    const a = comTextura(torneado([[0, 0], [0.18, 0], [0.21, 0.03], [0.2, 0.06], [0, 0.075]], 24), tramaDeTecido(), P.aeroCourinoAzul); a.position.set(x, 0.41, 0); g.add(a);
  }
  return pronta(g, 'mesinha-do-cafe');
}

/** AS LEMBRANCINHAS: a parede de livros, o expositor de travesseiro de pescoço, os aviõezinhos e o giratório de postais */
export const LEMBRANCINHAS = { largura: 5.0 } as const;
export class LojinhaDeLembrancas {
  readonly group = new THREE.Group();
  readonly giratorio = new THREE.Group();
  private vel = 0;
  constructor() {
    const g = this.group, L = LEMBRANCINHAS.largura;
    const veio = veioDeMadeira();
    const posta = (geo: THREE.BufferGeometry, cor: number, x: number, y: number, z: number): void => { const m = comTextura(geo, veio, cor); m.position.set(x, y, z); g.add(m); };
    letreiro(g, 'Livros & Lembrancinhas', 'pra não voltar de mão vazia', L, 3.0, 0.14, P.aeroMarca);
    // a estante: cinco colunas de quatro prateleiras
    posta(new THREE.BoxGeometry(L, 2.5, 0.04), P.aeroRipadoEscuro, 0, 1.35, 0.04);
    for (let c = 0; c <= 5; c++) posta(caixa(0.05, 2.5, 0.4, 0.01, 1), P.aeroRipado, -L / 2 + 0.03 + c * (L - 0.06) / 5, 1.35, 0.24);
    for (let l = 0; l <= 5; l++) posta(caixa(L - 0.05, 0.045, 0.385, 0.01, 1), P.aeroRipado, 0, 0.12 + l * 0.49, 0.235);
    const livro = new Lote(caixa(1, 1, 1, 0.06, 1), toon(0xffffff));
    const rnd = sorteio(99), cores = [0xd9534f, 0x3f7fb5, 0xe7c25a, 0x6fb98f, 0x8a6fb0, 0xf0a35e, 0x2f4858, 0xf4ead4, 0xc2607f];
    const passo = (L - 0.06) / 5;
    for (let l = 0; l < 5; l++) for (let c = 0; c < 5; c++) {
      if ((l === 2 && (c === 1 || c === 3)) || (l === 1 && c === 2) || (l === 3 && c === 4)) continue; // os nichos dos enfeites
      let x = -L / 2 + 0.1 + c * passo; const fim = x + passo - 0.12;
      while (x < fim - 0.05) { const e = 0.03 + rnd() * 0.045, h = 0.26 + rnd() * 0.12; if (rnd() < 0.08) { x += 0.05; continue; } livro.por(null, new THREE.Vector3(x + e / 2, 0.145 + l * 0.49 + h / 2, 0.25 + rnd() * 0.03), nada, new THREE.Vector3(e, h, 0.24), cores[Math.floor(rnd() * cores.length)]); x += e + 0.004; }
    }
    livro.montar(g);
    // nos nichos: aviõezinhos, um globinho de neve, a roda gigante de lembrança
    const { corpo, detalhe } = geoAviaozinho(0.46);
    for (const [c, l] of [[1, 2], [3, 2]] as const) { const x = -L / 2 + 0.03 + (c + 0.5) * passo, y = 0.145 + l * 0.49; haste(g, P.boutiqueOuro, 0.06, 0.02, x, y, 0.26, 14); haste(g, P.boutiqueOuro, 0.008, 0.14, x, y, 0.26, 6); const cor = c === 1 ? P.aeroAco : 0xffd98a; const m = por(g, corpo.clone(), cor, x, y + 0.2, 0.26); const d = por(g, detalhe.clone(), c === 1 ? P.aeroCoral : P.aeroMarca, x, y + 0.2, 0.26); m.rotation.y = d.rotation.y = c === 1 ? 0.7 : -0.7; }
    { const x = -L / 2 + 0.03 + 2.5 * passo, y = 0.145 + 0.49; for (const d of [-0.24, 0, 0.24]) { haste(g, P.aeroRipadoEscuro, 0.085, 0.05, x + d, y, 0.26, 16, 0.075); por(g, new THREE.SphereGeometry(0.03, 8, 6), [P.aeroCoral, 0x6fb98f, 0xffd98a][d < 0 ? 0 : d > 0 ? 2 : 1], x + d, y + 0.09, 0.26); const b = por(g, new THREE.SphereGeometry(0.095, 16, 12), toon(P.aeroVidro, { opacity: 0.4 }), x + d, y + 0.13, 0.26); b.userData.semSombra = true; } }
    { const x = -L / 2 + 0.03 + 4.5 * passo, y = 0.145 + 3 * 0.49; por(g, new THREE.TorusGeometry(0.13, 0.01, 7, 30), P.rodaVermelho, x, y + 0.2, 0.26); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const r = por(g, new THREE.CylinderGeometry(0.004, 0.004, 0.26, 5), P.aeroAluminio, x, y + 0.2, 0.26); r.rotation.z = a; por(g, new THREE.SphereGeometry(0.024, 8, 6), [0xffcf4a, 0x5cc3e6, 0xff8fb1, 0x7ed07a][i % 4], x + Math.cos(a) * 0.13, y + 0.19 + Math.sin(a) * 0.13, 0.26); } for (const s of [-1, 1]) { const p = haste(g, P.rodaVermelho, 0.008, 0.21, x + s * 0.045, y, 0.26, 5); p.rotation.z = s * 0.4; } }
    // a mesa da frente com os travesseiros de pescoço empilhados e as canecas
    posta(caixa(1.7, 0.06, 0.8, 0.02), P.aeroRipado, -0.9, 0.7, 1.35); for (const sx of [-1, 1]) for (const sz of [-1, 1]) posta(caixa(0.07, 0.68, 0.07, 0.015, 1), P.aeroRipadoEscuro, -0.9 + sx * 0.76, 0.34, 1.35 + sz * 0.32);
    const trama = tramaDeTecido();
    [0xff9db4, P.aeroMarcaClara, 0xffd98a, 0x9fd3a0, 0xb8a4e0].forEach((cor, i) => { const m = comTextura(new THREE.TorusGeometry(0.14, 0.062, 12, 26, Math.PI * 1.62), trama, cor); m.rotation.set(-Math.PI / 2, 0, 0.6 + i * 0.5); m.position.set(-1.35 + (i % 2) * 0.42, 0.79 + Math.floor(i / 2) * 0.115, 1.35 + (i % 2) * 0.05); g.add(m); });
    for (let i = 0; i < 4; i++) { const x = -0.45 + (i % 2) * 0.2, z = 1.2 + Math.floor(i / 2) * 0.24; por(g, torneado([[0, 0], [0.055, 0], [0.058, 0.12], [0.05, 0.12], [0.048, 0.015], [0, 0.012]], 16), [P.aeroCoral, 0xf4ead4, P.aeroMarca, 0xffd98a][i], x, 0.73, z); por(g, new THREE.TorusGeometry(0.034, 0.009, 7, 14), [P.aeroCoral, 0xf4ead4, P.aeroMarca, 0xffd98a][i], x + 0.064, 0.79, z); }
    pronta(g, 'lojinha-de-lembrancas');
    // o giratório de postais: gira de mão
    const r = this.giratorio; r.name = 'giratorio'; r.position.set(1.5, 0, 1.35); g.add(r);
    haste(r, P.aeroGrafite, 0.24, 0.04, 0, 0, 0, 24, 0.2); haste(r, P.aeroAluminio, 0.03, 1.72, 0, 0.04, 0, 10); por(r, new THREE.SphereGeometry(0.05, 12, 9), P.aeroCoral, 0, 1.79, 0);
    const postais = postaisDoGiratorio();
    for (let f = 0; f < 4; f++) for (let l = 0; l < 4; l++) {
      const a = f * Math.PI / 2, k = (f * 4 + l) % 8;
      const geo = new THREE.PlaneGeometry(0.36, 0.25); const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (k % 4 + u.getX(i)) / 4, 1 - (Math.floor(k / 4) + 1 - u.getY(i)) / 2);
      const m = por(r, geo, toon(0xffffff, { mapa: postais }), Math.sin(a) * 0.2, 0.55 + l * 0.33, Math.cos(a) * 0.2); m.rotation.order = 'YXZ'; m.rotation.set(-0.12, a, 0);
      const s = por(r, caixa(0.4, 0.03, 0.05, 0.01, 1), P.aeroAluminio, Math.sin(a) * 0.2, 0.42 + l * 0.33, Math.cos(a) * 0.2); s.rotation.y = a;
      const c = por(r, caixa(0.39, 0.28, 0.01, 0.008, 1), P.aeroGrafite, Math.sin(a) * 0.185, 0.555 + l * 0.33, Math.cos(a) * 0.185); c.rotation.order = 'YXZ'; c.rotation.set(-0.12, a, 0);
    }
  }
  girar(): void { this.vel = 7; }
  update(dt: number): void { if (this.vel < 0.01) return; this.giratorio.rotation.y += this.vel * dt; this.vel *= Math.exp(-1.1 * dt); if (this.vel < 0.12) this.vel = 0; }
}

/** os oito postais num atlas 4 × 2 */
export const NOMES_DOS_POSTAIS = ['Caracas', 'São Paulo', 'Paris', 'Tóquio', 'Salvador', 'o deserto', 'a neve', 'o mar'] as const;
function postaisDoGiratorio(): THREE.CanvasTexture {
  return texturaDePlaca('aero-postais', 1024, 356, (ctx, w, h) => {
    const cw = w / 4, ch = h / 2;
    const ceus = [['#7cc6f0', '#d9f1fb'], ['#ff9d6b', '#ffd98a'], ['#f3b6c8', '#fde7d8'], ['#ffd1dc', '#fff3ec'], ['#6fd0e8', '#eafaf6'], ['#ffb36b', '#ffe6b0'], ['#9fc3e8', '#f1f7fc'], ['#4aa9cf', '#c9eef7']];
    NOMES_DOS_POSTAIS.forEach((nome, i) => {
      const x = (i % 4) * cw, y = Math.floor(i / 4) * ch;
      ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(0, 0, cw, ch); ctx.clip(); ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, cw, ch);
      ctx.beginPath(); ctx.rect(9, 9, cw - 18, ch - 18); ctx.clip(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, ceus[i][0]); g.addColorStop(1, ceus[i][1]); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      const T = (cor: string, pts: number[][]): void => { ctx.fillStyle = cor; ctx.beginPath(); pts.forEach(([a, b], k) => (k ? ctx.lineTo(a * cw, b * ch) : ctx.moveTo(a * cw, b * ch))); ctx.closePath(); ctx.fill(); };
      const B = (cor: string, a: number, b: number, r: number): void => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(a * cw, b * ch, r, 0, 7); ctx.fill(); };
      if (i === 0) { T('#4d8f5a', [[0, 0.75], [0.2, 0.42], [0.42, 0.55], [0.66, 0.3], [1, 0.6], [1, 1], [0, 1]]); for (let k = 0; k < 9; k++) T(['#f4ead4', '#e2a27a', '#f7d08a'][k % 3], [[0.05 + k * 0.1, 1], [0.05 + k * 0.1, 0.62 + (k * 37 % 20) / 100], [0.12 + k * 0.1, 0.62 + (k * 37 % 20) / 100], [0.12 + k * 0.1, 1]]); }
      if (i === 1) { B('#fff3c4', 0.7, 0.36, 22); for (let k = 0; k < 10; k++) T(k % 2 ? '#7a6d88' : '#94869f', [[k * 0.1, 1], [k * 0.1, 0.35 + (k * 53 % 36) / 100], [0.09 + k * 0.1, 0.35 + (k * 53 % 36) / 100], [0.09 + k * 0.1, 1]]); }
      if (i === 2) { T('#6b5a68', [[0.5, 0.12], [0.53, 0.45], [0.62, 0.9], [0.55, 0.9], [0.5, 0.72], [0.45, 0.9], [0.38, 0.9], [0.47, 0.45]]); T('#8fb37c', [[0, 0.88], [1, 0.88], [1, 1], [0, 1]]); }
      if (i === 3) { T('#8aa6c8', [[0.1, 0.85], [0.5, 0.25], [0.9, 0.85]]); T('#ffffff', [[0.37, 0.45], [0.5, 0.25], [0.63, 0.45], [0.56, 0.5], [0.5, 0.44], [0.43, 0.5]]); B('#e2434b', 0.78, 0.28, 15); for (let k = 0; k < 14; k++) B('#ff9db4', (k * 0.171) % 1, 0.84 + (k % 3) * 0.05, 9); }
      if (i === 4) { for (let k = 0; k < 6; k++) T(['#ff8f6b', '#ffd34d', '#5cc3e6', '#ff8fb1', '#7ed07a', '#c9a0e8'][k], [[0.06 + k * 0.15, 0.9], [0.06 + k * 0.15, 0.45], [0.13 + k * 0.15, 0.36], [0.2 + k * 0.15, 0.45], [0.2 + k * 0.15, 0.9]]); T('#e7d4a4', [[0, 0.88], [1, 0.88], [1, 1], [0, 1]]); }
      if (i === 5) { B('#fff0b8', 0.3, 0.34, 20); T('#e8a65a', [[0, 0.7], [0.4, 0.5], [1, 0.76], [1, 1], [0, 1]]); T('#d08c44', [[0, 0.92], [0.6, 0.66], [1, 0.86], [1, 1], [0, 1]]); }
      if (i === 6) { T('#ffffff', [[0, 0.7], [0.3, 0.32], [0.55, 0.62], [0.75, 0.4], [1, 0.7], [1, 1], [0, 1]]); for (let k = 0; k < 5; k++) T('#3f7f5a', [[0.1 + k * 0.2, 0.92], [0.16 + k * 0.2, 0.62], [0.22 + k * 0.2, 0.92]]); }
      if (i === 7) { T('#f4dda4', [[0, 0.8], [1, 0.7], [1, 1], [0, 1]]); T('#2f8fb8', [[0, 0.52], [1, 0.52], [1, 0.72], [0, 0.82]]); B('#e2434b', 0.7, 0.74, 14); T('#ffffff', [[0.3, 0.5], [0.38, 0.24], [0.44, 0.5]]); }
      ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(40,40,60,0.55)'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.font = letra(27, 900); ctx.textAlign = 'left'; ctx.strokeText(nome, 18, 40); ctx.fillText(nome, 18, 40); ctx.restore();
    });
  });
}

/** OS ACHADOS E PERDIDOS: a vitrine alta com as coisas mais estranhas que alguém já esqueceu num aeroporto */
export function achadosEPerdidos(): THREE.Group {
  const g = new THREE.Group();
  const veio = veioDeMadeira(), L = 2.6;
  const m = (geo: THREE.BufferGeometry, x: number, y: number, z: number, cor: number = P.aeroRipado): void => { const k = comTextura(geo, veio, cor); k.position.set(x, y, z); g.add(k); };
  m(caixa(L, 0.4, 0.7, 0.03), 0, 0.2, 0.35, P.aeroRipadoEscuro); por(g, new THREE.BoxGeometry(L - 0.04, 1.98, 0.05), P.aeroSeda, 0, 1.4, 0.04); for (const s of [-1, 1]) m(caixa(0.06, 2.0, 0.66, 0.015), s * (L / 2 - 0.03), 1.4, 0.35); m(caixa(L, 0.1, 0.7, 0.02), 0, 2.42, 0.35);
  for (const y of [1.02, 1.68]) { const p = por(g, new THREE.BoxGeometry(L - 0.12, 0.025, 0.56), toon(P.aeroVidro, { opacity: 0.55 }), 0, y, 0.33); p.userData.semSombra = true; }
  por(g, caixa(L, 0.4, 0.12, 0.04, 2), P.aeroGrafite, 0, 2.7, 0.3); tela(g, placaAmarela({ pt: 'Achados e perdidos', en: 'Lost & found', picto: ['achados'] }, 2.4 / 0.34), 2.4, 0.34, 0, 2.7, 0.363);
  // embaixo: um patins sozinho, uma bota de astronauta e uma melancia
  { const x = -0.8, y = 0.4; por(g, caixa(0.17, 0.26, 0.17, 0.05, 2), 0xffffff, x - 0.05, y + 0.31, 0.36); por(g, caixa(0.34, 0.12, 0.17, 0.05, 2), 0xffffff, x + 0.03, y + 0.2, 0.36); por(g, caixa(0.19, 0.05, 0.18, 0.02), P.aeroCoral, x - 0.05, y + 0.44, 0.36); por(g, caixa(0.36, 0.025, 0.12, 0.01, 1), P.aeroGrafite, x + 0.03, y + 0.13, 0.36); for (const d of [-0.1, 0.16]) for (const z of [-0.05, 0.05]) rolo(g, P.aeroPlaca, 0.05, 0.035, 'z', x + d, y + 0.05, 0.36 + z, 14); }
  { const x = -0.12, y = 0.4; haste(g, 0xe9edf0, 0.12, 0.3, x, y + 0.12, 0.34, 16, 0.13); por(g, caixa(0.24, 0.16, 0.36, 0.06, 3), 0xe9edf0, x, y + 0.1, 0.4); por(g, caixa(0.26, 0.05, 0.38, 0.02), P.aeroGrafite, x, y + 0.025, 0.4); for (const yy of [0.2, 0.32]) { const a = por(g, new THREE.TorusGeometry(0.128, 0.018, 8, 22), yy > 0.3 ? P.aeroCoral : P.aeroAluminio, x, y + yy, 0.34); a.rotation.x = Math.PI / 2; } }
  { const x = 0.7, y = 0.4; const mapa = texturaDePlaca('aero-melancia', 256, 128, (ctx, w, h) => { ctx.fillStyle = '#7cbf5a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2f6b38'; for (let i = 0; i < 9; i++) { ctx.beginPath(); for (let k = 0; k <= 12; k++) ctx.lineTo(i * 28.4 + 4 + Math.sin(k * 1.9 + i) * 4, k * h / 12); for (let k = 12; k >= 0; k--) ctx.lineTo(i * 28.4 + 16 + Math.sin(k * 2.3 + i) * 4, k * h / 12); ctx.fill(); } }); const b = por(g, new THREE.SphereGeometry(0.22, 26, 18), toon(0xffffff, { mapa }), x, y + 0.2, 0.36); b.scale.set(1.25, 0.92, 1); b.rotation.z = 0.2; const t = por(g, caixa(0.12, 0.08, 0.006, 0.003, 1), P.aeroPlaca, x + 0.05, y + 0.22, 0.585); t.rotation.z = 0.2; }
  // no meio: o cuatro venezuelano, um guarda-chuva de sapo e um bolo de aniversário
  { const x = -0.78, y = 1.035; const v = new THREE.Group(); v.position.set(x, y + 0.27, 0.22); v.rotation.z = -0.5; g.add(v); for (const [r, yy] of [[0.13, -0.1], [0.1, 0.06]] as const) por(v, new THREE.CylinderGeometry(r, r, 0.09, 26).rotateX(Math.PI / 2), 0xc98b4b, 0, yy, 0); por(v, new THREE.CylinderGeometry(0.045, 0.045, 0.012, 18).rotateX(Math.PI / 2), P.aeroPreto, 0, 0, 0.046); por(v, caixa(0.036, 0.36, 0.03, 0.008, 1), P.aeroRipadoEscuro, 0, 0.3, 0.035); por(v, caixa(0.065, 0.09, 0.03, 0.01, 1), P.aeroRipadoEscuro, 0, 0.5, 0.03); for (let i = 0; i < 4; i++) por(v, new THREE.BoxGeometry(0.0035, 0.56, 0.0035), 0xffffff, -0.0135 + i * 0.009, 0.18, 0.056); por(v, caixa(0.09, 0.018, 0.014, 0.004, 1), P.aeroPreto, 0, -0.12, 0.05); }
  { const x = 0.05, y = 1.035; const c = por(g, new THREE.SphereGeometry(0.27, 20, 10, 0, 7, 0, Math.PI / 2), toon(0x78c257, { doubleSide: true }), x, y + 0.13, 0.33); c.scale.y = 0.75; for (const s of [-1, 1]) { por(g, new THREE.SphereGeometry(0.055, 12, 9), 0x78c257, x + s * 0.11, y + 0.32, 0.43); por(g, new THREE.SphereGeometry(0.03, 10, 8), 0xffffff, x + s * 0.11, y + 0.335, 0.468); por(g, new THREE.SphereGeometry(0.016, 8, 6), P.aeroPreto, x + s * 0.11, y + 0.337, 0.492); } haste(g, P.aeroRipadoEscuro, 0.012, 0.32, x, y + 0.01, 0.33, 8); }
  { const x = 0.78, y = 1.035; haste(g, 0xffffff, 0.2, 0.02, x, y, 0.33, 26); haste(g, 0xffc3d2, 0.16, 0.14, x, y + 0.02, 0.33, 26); haste(g, 0xfff6e8, 0.165, 0.045, x, y + 0.13, 0.33, 26); for (let i = 0; i < 8; i++) por(g, new THREE.SphereGeometry(0.024, 8, 6), 0xffffff, x + Math.cos(i * Math.PI / 4) * 0.135, y + 0.185, 0.33 + Math.sin(i * Math.PI / 4) * 0.135); for (let i = 0; i < 3; i++) { haste(g, [P.aeroCoral, 0xffd98a, P.aeroMarcaClara][i], 0.008, 0.09, x - 0.05 + i * 0.05, y + 0.175, 0.33, 6); por(g, new THREE.SphereGeometry(0.012, 7, 6), toon(0xffc247, { glow: 0.9 }), x - 0.05 + i * 0.05, y + 0.28, 0.33).scale.y = 1.5; } }
  // em cima: um capacete com casquinha, um dinossauro de pelúcia e uma dentadura no copo
  { // o capacete: o casco, a faixa por cima, a viseira só na frente e a queixeira
    const x = -0.78, y = 1.695; const b = por(g, new THREE.SphereGeometry(0.2, 26, 18, 0, Math.PI * 2, 0, 2.2), P.aeroMarcaClara, x, y + 0.15, 0.32); b.scale.set(0.95, 1, 1.05);
    por(g, new THREE.TorusGeometry(0.203, 0.013, 6, 30, Math.PI), P.aeroCoral, x, y + 0.15, 0.32).rotation.y = Math.PI / 2;
    por(g, new THREE.SphereGeometry(0.212, 20, 8, 0.72, 1.7, 1.12, 0.62), P.aeroPreto, x, y + 0.15, 0.33);
    por(g, new THREE.SphereGeometry(0.21, 18, 6, 0.62, 1.9, 1.8, 0.45), P.aeroTaxi, x, y + 0.15, 0.34);
    for (const s of [-1, 1]) por(g, new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14).rotateZ(Math.PI / 2), P.aeroAluminio, x + s * 0.192, y + 0.14, 0.33);
  }
  { const x = 0.02, y = 1.695, c = 0x7ab8d9; const k = por(g, new THREE.SphereGeometry(0.15, 16, 12), c, x, y + 0.16, 0.32); k.scale.set(1.25, 1, 0.9); por(g, tubo([[x + 0.12, y + 0.2, 0.32], [x + 0.2, y + 0.34, 0.33], [x + 0.21, y + 0.46, 0.34]], 0.05, 12, 10), c); por(g, new THREE.SphereGeometry(0.075, 14, 10), c, x + 0.235, y + 0.49, 0.36); for (const z of [0.31, 0.41]) por(g, new THREE.SphereGeometry(0.012, 7, 6), P.aeroPreto, x + 0.27, y + 0.51, z); por(g, tubo([[x - 0.14, y + 0.14, 0.32], [x - 0.27, y + 0.09, 0.32], [x - 0.36, y + 0.14, 0.33]], 0.034, 10, 8), c); for (const [a, b] of [[-0.1, 0.26], [0.09, 0.26], [-0.1, 0.38], [0.09, 0.38]] as const) haste(g, c, 0.045, 0.1, x + a, y + 0.0, b, 10); for (let i = 0; i < 5; i++) por(g, new THREE.ConeGeometry(0.026, 0.05, 7), 0xffd98a, x - 0.13 + i * 0.065, y + 0.32 - Math.abs(i - 2) * 0.018, 0.32); }
  { const x = 0.78, y = 1.695; const v = por(g, torneado([[0, 0], [0.085, 0], [0.095, 0.24], [0.088, 0.24], [0.08, 0.015]], 20), toon(P.aeroVidro, { opacity: 0.24, doubleSide: true }), x, y, 0.33); v.userData.semSombra = true; for (const [yy, s] of [[0.07, 1], [0.12, -1]] as const) { por(g, new THREE.TorusGeometry(0.05, 0.02, 8, 16, Math.PI), 0xff9db4, x, y + yy, 0.33).rotation.set(Math.PI / 2, 0, Math.PI); for (let i = 0; i < 6; i++) { const a = Math.PI * (i + 0.5) / 6; por(g, caixa(0.018, 0.022, 0.016, 0.005, 1), 0xffffff, x + Math.cos(a) * 0.05, y + yy + s * 0.022, 0.33 + Math.sin(a) * 0.05); } } }
  const v = por(g, new THREE.PlaneGeometry(L - 0.12, 1.95), vidro(P.aeroVidro, 0.2), 0, 1.4, 0.66); v.userData.semSombra = true;
  return pronta(g, 'achados-e-perdidos');
}

/** A ENTRADA DO EMBARQUE: o pórtico azul-petróleo com três catracas de vidro e os leitores de cartão; `abrir(i, k)` */
export class EntradaDoEmbarque {
  readonly group = new THREE.Group();
  static readonly LARGURA = 4.6;
  private readonly folhas: THREE.Group[][] = [];
  private readonly ks = [0, 0, 0];
  readonly alvos = [0, 0, 0];
  private readonly luzes: THREE.Mesh[] = [];
  constructor() {
    const g = this.group, L = EntradaDoEmbarque.LARGURA;
    const inox = inoxEscovado();
    for (const s of [-1, 1]) por(g, caixa(0.34, 3.1, 0.6, 0.06, 3), P.aeroMarca, s * (L / 2 + 0.17), 1.55, 0.18);
    por(g, caixa(L + 0.68, 0.72, 0.64, 0.07, 3), P.aeroMarca, 0, 3.0, 0.18);
    tela(g, placaAmarela({ pt: 'Embarque', en: 'Departures · Security', picto: ['decolagem', 'raio-x'] }, 3.6 / 0.5), 3.6, 0.5, 0, 3.0, 0.504);
    por(g, new THREE.BoxGeometry(L, 0.05, 0.05), toon(0xfff3d6, { glow: 0.9 }), 0, 2.62, 0.42);
    // o corredor que se vê lá dentro
    const fundo = texturaDePlaca('aero-corredor', 512, 288, (ctx, w, h) => {
      const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dfe8ec'); gr.addColorStop(1, '#b9c6cd'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#eef3f5'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.36, h * 0.58); ctx.lineTo(w * 0.64, h * 0.58); ctx.lineTo(w, h); ctx.fill();
      ctx.fillStyle = '#fff7df'; for (let i = 0; i < 5; i++) { const k = i / 5, y = h * (0.02 + k * 0.24), m = w * (0.5 - 0.5 * (1 - k) * 0.7); ctx.fillRect(m, y, w - m * 2, 9 * (1 - k * 0.7)); }
      ctx.fillStyle = '#9fd3e6'; ctx.fillRect(w * 0.36, h * 0.3, w * 0.28, h * 0.28); ctx.fillStyle = '#fff'; ctx.save(); ctx.translate(w * 0.5, h * 0.44); ctx.scale(80, 80); silhuetaDeAviao(ctx); ctx.restore();
    });
    impressa(g, fundo, L, 2.64, 0, 1.32, -0.04);
    // os corpos das catracas e as folhas
    for (let i = 0; i < 4; i++) {
      const x = -L / 2 + 0.2 + i * (L - 0.4) / 3;
      const c = comTextura(caixa(0.24, 0.98, 1.3, 0.06, 3), inox, P.inox); c.position.set(x, 0.49, 0.75); g.add(c);
      por(g, caixa(0.2, 0.03, 1.2, 0.012, 1), P.aeroPreto, x, 0.985, 0.75);
      if (i < 3) { const t = por(g, caixa(0.16, 0.02, 0.2, 0.01, 1), P.aeroGrafite, x + 0.0, 1.03, 1.2); t.rotation.x = 0.2; const lu = por(g, new THREE.PlaneGeometry(0.11, 0.13), toon(0x7be8b4, { glow: 0.7 }), x, 1.046, 1.202); lu.rotation.x = -Math.PI / 2 + 0.2; lu.name = `leitor-${i}`; this.luzes.push(lu); }
      const seta = por(g, new THREE.CylinderGeometry(0.06, 0.06, 0.012, 18).rotateX(Math.PI / 2), toon(i === 3 ? P.aeroCoral : 0x7be8b4, { glow: 0.6 }), x, 0.72, 1.406); seta.userData.semSombra = true;
    }
    pronta(g, 'entrada-do-embarque');
    for (let i = 0; i < 3; i++) {
      const a = -L / 2 + 0.32 + i * (L - 0.4) / 3, vao = (L - 0.4) / 3 - 0.24, par: THREE.Group[] = [];
      for (const s of [-1, 1]) { const f = new THREE.Group(); f.name = `folha-${i}-${s < 0 ? 'e' : 'd'}`; f.position.set(s < 0 ? a : a + vao, 0, 0.7); const w = vao / 2 - 0.03; const v = por(f, caixa(w, 0.72, 0.025, 0.012, 1), toon(P.aeroMarcaClara, { opacity: 0.55 }), -s * w / 2, 0.6, 0); v.userData.semSombra = true; g.add(f); par.push(f); }
      this.folhas.push(par);
    }
  }
  update(dt: number): void {
    this.folhas.forEach((par, i) => { this.ks[i] += (this.alvos[i] - this.ks[i]) * Math.min(1, dt * 6); par[0].rotation.y = this.ks[i] * 1.45; par[1].rotation.y = -this.ks[i] * 1.45; });
  }
}
