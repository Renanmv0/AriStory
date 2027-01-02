import type { MemoriaPintada } from '../../../world/memoriasData';
import { carregarALetra, pintarCartinha, type Cartinha } from '../../natal/cartinhasDaArvore';

/** ============================ OS DOIS PAPÉIS DO FINAL: a carta molhada do Aquininho e o postal em branco (`docs/O-AVESSO.md`) */
type C = CanvasRenderingContext2D; const bola = (c: C, x: number, y: number, r: number, cor: string): void => { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

/** a CARTA: letra caprichada de quem é secretário e tem dois palmos, a tinta escorrida, e o carimbo */
const CARTA: Cartinha = {
  id: 'papel-molhado', de: '', fonte: 'Patrick Hand', tamanho: 37, entrelinha: 1.22, papel: '#dcd8f2', tinta: '#3d2f78', enfeite: '#c23c86', torto: -0.012, corNaArvore: 0, reacao: [], assinatura: 'Aquininho, secretário',
  texto: ['Prezados,', 'Ela não come desde que a outra foi. Subam na ponte e olhem.', 'Quem fica até o fim de uma brincadeira daqui sai com uma coisa no bolso. É dela.', 'Não contem ao doutor. Ele chora na própria água.', 'P.S.: O urso não hiberna fundo como a marmota. Ele acorda se precisarem dele.'],
  fundo(c) {
    for (const [x, y, r] of [[90, 120, 120], [520, 300, 150], [160, 640, 170], [470, 740, 120]] as const) { const g = c.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, 'rgba(120,125,205,.26)'); g.addColorStop(0.86, 'rgba(120,125,205,.16)'); g.addColorStop(0.93, 'rgba(96,96,180,.34)'); g.addColorStop(1, 'rgba(96,96,180,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    c.strokeStyle = 'rgba(70,60,130,.16)'; c.lineWidth = 2; for (const q of [[300, 0, 296, 800], [0, 402, 600, 398]]) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }
  },
  desenho(c) {
    // a tinta que escorreu, e as patinhas de quem carregou o papel
    c.strokeStyle = 'rgba(61,47,120,.42)'; c.lineCap = 'round'; for (const [x, y, a] of [[132, 92, 58], [300, 214, 40], [452, 372, 66], [226, 508, 46]] as const) { c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 3, y + a * 0.4, x - 3, y + a * 0.7, x + 1, y + a); c.stroke(); bola(c, x + 1, y + a + 3, 5, 'rgba(61,47,120,.42)'); }
    for (const [x, y, g] of [[66, 742, -0.3], [112, 704, -0.1]] as const) { c.save(); c.translate(x, y); c.rotate(g); bola(c, 0, 0, 12, 'rgba(90,70,150,.3)'); for (let i = -1; i <= 1; i++) bola(c, i * 11, -17, 5, 'rgba(90,70,150,.3)'); c.restore(); }
    // o carimbo
    c.save(); c.translate(452, 92); c.rotate(0.13); c.strokeStyle = c.fillStyle = 'rgba(194,60,134,.82)'; c.lineWidth = 6; c.strokeRect(-122, -46, 244, 92); c.lineWidth = 2; c.strokeRect(-113, -37, 226, 74); c.textAlign = 'center'; c.font = '900 40px Nunito, sans-serif'; c.fillText('URGENTE', 0, 8); c.font = '800 19px Nunito, sans-serif'; c.fillText('(com calma)', 0, 30); c.restore();
  },
};
export async function cartaDoAquininho(): Promise<MemoriaPintada> {
  await carregarALetra(CARTA); return { id: CARTA.id, titulo: 'Um papel molhado', lugar: 'Caiu do céu', legenda: 'A letra é caprichada. O papel, nem tanto.', proporcao: 0.75, pintar(c, w, a) { c.save(); c.scale(w / 600, a / 800); pintarCartinha(c, CARTA); c.restore(); } };
}

/**
 * O POSTAL: uma rua de noite e uma janela acesa. Não tem nada escrito. A janela da sala da casa do Ari, sem ninguém dizer.
 * (`verso`: o lado em branco, com o selo.)
 */
export function postal(verso = false): MemoriaPintada {
  return { id: verso ? 'postal-verso' : 'postal-em-branco', titulo: verso ? 'O verso' : 'Um postal', lugar: 'Sem remetente', legenda: verso ? 'Não tem nada escrito.' : 'Uma janela acesa.', proporcao: 1.5, pintar(c, w, a) { c.save(); c.scale(w / 900, a / 600); if (verso) pintarVerso(c); else pintarPostal(c); c.restore(); } };
}
function pintarPostal(c: C): void {
  const ceu = c.createLinearGradient(0, 0, 0, 440); ceu.addColorStop(0, '#16234f'); ceu.addColorStop(0.7, '#3a4b86'); ceu.addColorStop(1, '#7d78a8'); c.fillStyle = ceu; c.fillRect(0, 0, 900, 600);
  for (let i = 0; i < 54; i++) bola(c, (i * 167.3) % 900, (i * 71.9) % 270, 1 + (i % 4) * 0.55, `rgba(255,246,220,${0.35 + (i % 5) * 0.12})`);
  bola(c, 742, 104, 42, '#fff0c4'); bola(c, 742, 104, 62, 'rgba(255,240,196,.16)');
  // a rua: as casas apagadas dos lados, e a de lá com uma janela só
  const casa = (x: number, y: number, l: number, h: number, cor: string, telha: string): void => { c.fillStyle = cor; c.fillRect(x, y, l, h); c.fillStyle = telha; c.beginPath(); c.moveTo(x - 20, y + 4); c.lineTo(x + l / 2, y - l * 0.3); c.lineTo(x + l + 20, y + 4); c.closePath(); c.fill(); };
  casa(18, 308, 172, 180, '#2b3261', '#212749'); casa(716, 296, 190, 192, '#2b3261', '#212749'); for (const [x, y] of [[62, 352], [122, 352], [766, 346], [836, 346]] as const) { c.fillStyle = '#1b2147'; c.fillRect(x, y, 34, 42); }
  for (const [x, y, r] of [[226, 424, 46], [262, 444, 36], [676, 428, 44], [640, 448, 34]] as const) bola(c, x, y, r, '#1f3350');
  casa(300, 262, 300, 226, '#4a4a7c', '#33335e'); c.fillStyle = '#5a5990'; c.fillRect(300, 262, 300, 10); c.fillStyle = '#2f2c54'; c.fillRect(516, 372, 56, 116); bola(c, 562, 432, 3.5, '#d8b25a');
  const j = c.createRadialGradient(410, 362, 20, 410, 362, 270); j.addColorStop(0, 'rgba(255,206,120,.72)'); j.addColorStop(0.4, 'rgba(255,190,105,.24)'); j.addColorStop(1, 'rgba(255,190,105,0)'); c.fillStyle = j; c.fillRect(120, 90, 600, 510);
  c.fillStyle = '#ffdf9a'; c.fillRect(352, 318, 116, 92); c.fillStyle = '#ffeec2'; c.fillRect(358, 324, 104, 40); c.fillStyle = 'rgba(226,128,92,.75)'; for (const s of [0, 1]) { c.beginPath(); c.moveTo(352 + s * 116, 318); c.quadraticCurveTo(352 + s * 116 + (s ? -34 : 34), 340, 352 + s * 116 + (s ? -12 : 12), 410); c.lineTo(352 + s * 116, 410); c.closePath(); c.fill(); }
  c.strokeStyle = '#2f2c54'; c.lineWidth = 7; c.strokeRect(352, 318, 116, 92); c.lineWidth = 4; c.beginPath(); c.moveTo(410, 318); c.lineTo(410, 410); c.moveTo(352, 360); c.lineTo(468, 360); c.stroke(); bola(c, 440, 396, 9, '#8a5a38'); c.strokeStyle = '#4f8a52'; c.lineWidth = 4; for (const d of [-9, 0, 9]) { c.beginPath(); c.moveTo(440, 390); c.quadraticCurveTo(440 + d * 0.4, 374, 440 + d, 364); c.stroke(); }
  c.fillStyle = '#39406a'; c.fillRect(0, 486, 900, 114); c.fillStyle = '#4a5280'; c.fillRect(0, 486, 900, 16); c.fillStyle = 'rgba(255,206,130,.3)'; c.beginPath(); c.moveTo(352, 502); c.lineTo(468, 502); c.lineTo(560, 600); c.lineTo(262, 600); c.closePath(); c.fill();
  // as pegadas, da rua até a porta: molhadas, de uma pessoa só
  c.fillStyle = 'rgba(190,214,255,.55)'; for (let i = 0; i < 9; i++) { const k = i / 8, x = 838 - k * 294 + (i % 2 ? 9 : -9), y = 584 - k * 84, e = 1 - k * 0.45; c.save(); c.translate(x, y); c.rotate(-1.1); c.scale(e, e); c.beginPath(); c.ellipse(0, -7, 6, 10, 0, 0, 7); c.ellipse(0, 10, 4.6, 5.6, 0, 0, 7); c.fill(); c.restore(); }
  c.strokeStyle = '#f7efdc'; c.lineWidth = 34; c.strokeRect(0, 0, 900, 600);
}
function pintarVerso(c: C): void {
  c.fillStyle = '#f7efdc'; c.fillRect(0, 0, 900, 600); for (const [x, y, r] of [[700, 480, 130], [130, 96, 90]] as const) bola(c, x, y, r, 'rgba(190,168,120,.1)');
  c.strokeStyle = '#cdbd97'; c.lineWidth = 3; c.beginPath(); c.moveTo(450, 70); c.lineTo(450, 530); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(510, 330 + i * 54); c.lineTo(840, 330 + i * 54); c.stroke(); }
  // o selo: as duas carpas em roda
  c.save(); c.translate(764, 138); c.rotate(0.05); c.fillStyle = '#fffaf0'; c.fillRect(-70, -84, 140, 168); for (let i = 0; i <= 9; i++) for (const s of [-1, 1]) { bola(c, -70 + i * 15.6, s * 84, 5, '#f7efdc'); bola(c, s * 70, -84 + i * 18.7, 5, '#f7efdc'); } c.fillStyle = '#26305f'; c.fillRect(-56, -70, 112, 140); bola(c, 0, 0, 30, '#fff0c4');
  for (const [g, cor] of [[0, '#2a2733'], [Math.PI, '#e0452f']] as const) { c.save(); c.rotate(g + 0.5); c.strokeStyle = cor; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * 0.2; c.lineWidth = 17 * (1 - i / 13); c.beginPath(); c.arc(0, 0, 34, a, a + 0.24); c.stroke(); } bola(c, 34, -2, 3, '#fff3e4'); c.restore(); } c.restore();
  // o carimbo do correio, com o lugar borrado
  c.strokeStyle = 'rgba(70,66,92,.55)'; c.lineWidth = 4; c.save(); c.translate(646, 168); for (const r of [56, 40]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(56, -24 + i * 16); c.bezierCurveTo(92, -34 + i * 16, 124, -14 + i * 16, 170, -24 + i * 16); c.stroke(); } bola(c, -6, 4, 22, 'rgba(70,66,92,.28)'); bola(c, 14, -8, 16, 'rgba(70,66,92,.24)'); c.restore();
}
