import type { MemoriaPintada } from '../../../world/memoriasData';
import { NOME_DO_RESORT } from '../../../world/chales/nome';
import { peixinho } from '../../../world/chales/pedidoDoDia';
import { carregarALetra, pintarCartinha, type Cartinha } from '../../natal/cartinhasDaArvore';
import type { Hoje } from './estado';
import { CHAMADO, DO, type Morador } from './pedidos';

/**
 * O RECADO DA CAIXINHA, na LETRA e no papel de cada morador (o mesmo pintor das cartinhas da árvore dos desejos): o do Seu Toco foi
 * mordido, o da Dona Tora tem florzinha, o do Gravetinho é o mapa do resort do avesso, o do Nemésio molhou e o do Seu Aquino tem carimbo.
 */
type Papel = Pick<Cartinha, 'fonte' | 'peso' | 'tamanho' | 'entrelinha' | 'papel' | 'tinta' | 'enfeite' | 'caixaAlta' | 'torto' | 'fundo' | 'desenho'>;
type C = CanvasRenderingContext2D; const bola = (c: C, x: number, y: number, r: number, cor: string): void => { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const flor = (c: C, x: number, y: number, r: number, cor: string): void => { for (let i = 0; i < 5; i++) bola(c, x + Math.cos(i * 1.257 - 1.57) * r, y + Math.sin(i * 1.257 - 1.57) * r, r * 0.68, cor); bola(c, x, y, r * 0.55, '#f6c64a'); };
/** a dentada: a beira roída, e o escuro de trás do papel */
const dentada = (c: C, x: number, y: number): void => { const mordidas = [[0, 0, 44], [-52, 22, 32], [34, 52, 34], [-14, 56, 26]]; for (const [m, cor] of [[7, '#a87c48'], [0, '#26342c']] as const) for (const [a, b, r] of mordidas) bola(c, x + a, y + b, r + m, cor); };
/** o desenho encolhido no pé da folha (`x` empurra), para nunca encostar na assinatura */
const noPe = (c: C, k: number, x: number, f: () => void): void => { c.save(); c.translate(x, 800 * (1 - k)); c.scale(k, k); f(); c.restore(); };

const PAPEIS: Readonly<Record<Morador, Papel>> = {
  toco: {
    fonte: 'Permanent Marker', tamanho: 47, entrelinha: 1.26, papel: '#e4c99b', tinta: '#4a2f1f', enfeite: '#a9794a', torto: -0.02,
    fundo(c) { c.strokeStyle = 'rgba(140,95,55,.2)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 60 + i * 88); c.bezierCurveTo(190, 30 + i * 90, 400, 100 + i * 86, 600, 56 + i * 88); c.stroke(); } },
    desenho(c) { noPe(c, 0.8, 12, () => {
      // uma árvore de pé e um castor de capacete, no traço dele
      c.strokeStyle = '#4a2f1f'; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(150, 748); c.lineTo(158, 690); c.lineTo(134, 640); c.moveTo(208, 748); c.lineTo(200, 690); c.lineTo(224, 640); c.stroke(); c.beginPath(); c.arc(180, 606, 50, 0, 7); c.stroke();
      bola(c, 330, 712, 40, '#8a5a38'); c.fillStyle = '#f2b32f'; c.beginPath(); c.arc(330, 698, 42, Math.PI, 0); c.fill(); c.fillRect(278, 694, 106, 9); bola(c, 318, 716, 5, '#2e1d14'); bola(c, 343, 716, 5, '#2e1d14'); c.fillStyle = '#fff6dc'; c.fillRect(324, 730, 6, 11); c.fillRect(332, 730, 6, 11); }); dentada(c, 566, 34); dentada(c, 604, 420); },
  },
  tora: {
    fonte: 'Handlee', tamanho: 49, entrelinha: 1.3, papel: '#fdf3e2', tinta: '#7a3b34', enfeite: '#d9605a',
    fundo(c) { c.fillStyle = 'rgba(217,96,90,.16)'; for (let i = 0; i < 15; i += 2) { c.fillRect(i * 40, 0, 40, 26); c.fillRect(i * 40, 774, 40, 26); } for (let i = 0; i < 20; i += 2) { c.fillRect(0, i * 40, 26, 40); c.fillRect(574, i * 40, 26, 40); } },
    desenho(c) { noPe(c, 0.9, 8, () => { c.strokeStyle = '#6fa05c'; c.lineWidth = 5; for (const [x, a] of [[90, -16], [150, 8], [212, 20]] as const) { c.beginPath(); c.moveTo(x, 756); c.quadraticCurveTo(x + a, 710, x + a * 1.4, 664); c.stroke(); } flor(c, 68, 656, 19, '#e8736d'); flor(c, 161, 648, 22, '#f2a0b4'); flor(c, 240, 656, 18, '#fff1c9'); flor(c, 528, 80, 15, '#f2a0b4'); }); },
  },
  gravetinho: {
    fonte: 'Reenie Beanie', tamanho: 69, entrelinha: 1.02, papel: '#f6ecd2', tinta: '#2c5f7c', enfeite: '#e2574c', torto: 0.035,
    fundo(c) { c.strokeStyle = 'rgba(80,170,190,.3)'; c.lineWidth = 34; c.beginPath(); c.moveTo(-20, 250); c.bezierCurveTo(200, 330, 330, 80, 620, 210); c.stroke(); c.strokeStyle = 'rgba(200,120,70,.28)'; c.lineWidth = 5; c.setLineDash([16, 14]); c.beginPath(); c.moveTo(40, 40); c.bezierCurveTo(260, 480, 420, 420, 560, 760); c.stroke(); c.setLineDash([]); c.strokeStyle = 'rgba(120,95,60,.25)'; c.lineWidth = 2; for (const [a, b, d, e] of [[300, 0, 300, 800], [0, 400, 600, 400], [0, 0, 600, 800]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } },
    desenho(c) { noPe(c, 0.82, 14, () => { c.strokeStyle = '#e2574c'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(70, 680); c.lineTo(100, 736); c.lineTo(230, 740); c.lineTo(268, 676); c.lineTo(70, 680); c.moveTo(166, 676); c.lineTo(170, 596); c.lineTo(222, 648); c.lineTo(168, 652); c.stroke(); c.strokeStyle = '#3a93b5'; c.beginPath(); c.moveTo(38, 758); for (let i = 0; i < 7; i++) c.quadraticCurveTo(58 + i * 38, i % 2 ? 776 : 740, 76 + i * 38, 758); c.stroke(); bola(c, 124, 710, 5, '#2c5f7c'); bola(c, 160, 710, 5, '#2c5f7c'); c.strokeStyle = '#2c5f7c'; c.lineWidth = 4; c.beginPath(); c.arc(142, 714, 12, 0.3, 2.8); c.stroke(); }); },
  },
  nemesio: {
    fonte: 'Special Elite', tamanho: 38, entrelinha: 1.44, papel: '#e9f3f1', tinta: '#2d4a57', enfeite: '#4fa8b8',
    fundo(c) { for (const [x, y, r] of [[470, 130, 96], [90, 470, 74], [420, 610, 118], [210, 60, 40]]) { c.fillStyle = 'rgba(90,170,190,.13)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,150,175,.25)'; c.lineWidth = 3; c.stroke(); } },
    desenho(c) { noPe(c, 0.9, 210, () => { peixinho(c, 150, 690, 50, '#f08a3c'); c.strokeStyle = '#c99a2e'; c.lineWidth = 5; c.beginPath(); c.arc(175, 684, 17, 0, 7); c.stroke(); c.beginPath(); c.moveTo(188, 696); c.quadraticCurveTo(210, 730, 176, 742); c.stroke(); c.strokeStyle = '#4fa8b8'; c.lineWidth = 4; for (const [x, y, r] of [[232, 660, 10], [252, 628, 7], [240, 598, 13]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } }); },
  },
  aquino: {
    fonte: 'Satisfy', tamanho: 45, entrelinha: 1.32, papel: '#fbf5e6', tinta: '#3a2b45', enfeite: '#8a2f3c',
    fundo(c) { c.strokeStyle = '#c9a24a'; c.lineWidth = 5; c.strokeRect(26, 26, 548, 748); c.lineWidth = 1.5; c.strokeRect(36, 36, 528, 728); c.fillStyle = '#8a2f3c'; c.textAlign = 'center'; c.font = '700 21px Georgia, serif'; c.fillText(`${NOME_DO_RESORT.toUpperCase()}  ·  A DIREÇÃO`, 300, 74); c.textAlign = 'left'; },
    desenho(c) { noPe(c, 0.92, 10, () => { c.save(); c.translate(160, 682); c.rotate(-0.2); c.strokeStyle = c.fillStyle = 'rgba(178,48,62,.8)'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 66, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.stroke(); peixinho(c, 6, -8, 30, 'rgba(178,48,62,.8)', 'rgba(120,20,34,.9)'); c.fillStyle = 'rgba(178,48,62,.85)'; c.textAlign = 'center'; c.font = '800 17px Nunito, sans-serif'; c.fillText('É SÉRIO', 0, 38); c.restore(); }); },
  },
};

function ficha(h: Hoje): Cartinha { const p = h.pedido, papel = PAPEIS[p.de]; return { ...papel, id: `pedido-${p.id}`, de: DO[p.de], texto: h.dica ? [...p.recado, h.dica] : p.recado, assinatura: p.assinatura, corNaArvore: 0, reacao: [] }; }
/** espera a letra chegar e devolve o recado pronto para o `g.lerCarta` */
export async function recadoNaTela(h: Hoje): Promise<MemoriaPintada> {
  const k = ficha(h); await carregarALetra(k);
  return { id: `recado-${h.pedido.id}`, titulo: `Um recado ${DO[h.pedido.de]}`, lugar: `O pedido do dia · ${NOME_DO_RESORT}`, legenda: `Quem deixou na caixinha foi ${CHAMADO[h.pedido.de]}. O favor vale uma ficha pra roda.`, proporcao: 0.75, pintar(c, w, a) { c.save(); c.scale(w / 600, a / 800); pintarCartinha(c, k); c.restore(); } };
}
