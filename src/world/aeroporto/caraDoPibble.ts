import { PALETTE as P } from '../../palette';

/**
 * A CARA DO PIBBLE, pintada em canvas (a do desenho do meme que o Renan mandou): a mesma no retrato oficial da mesa dele e na
 * CAUDA do avião da WMB Airlines (pedido do Renan). `x, y` é o meio da testa e `e` o tamanho de um ponto do desenho (a cara
 * tem ~310 de orelha a orelha, e vai de −112 a +104 de altura). `contorno` põe a borda branca de adesivo, para ler de longe.
 */
const tinta = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
export function caraDoPibble(c: CanvasRenderingContext2D, x: number, y: number, e = 1, contorno = 0): void {
  c.save(); c.translate(x, y); c.scale(e, e);
  const ov = (cor: string | number, ox: number, oy: number, rx: number, ry: number, a = 0): void => { c.fillStyle = typeof cor === 'number' ? tinta(cor) : cor; c.beginPath(); c.ellipse(ox, oy, rx, ry, a, 0, 7); c.fill(); };
  const fio = (l: number, desenho: () => void): void => { c.strokeStyle = tinta(P.pibbleTraco); c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); desenho(); c.stroke(); };
  // a orelha: uma aba para o lado, reta em cima e com a ponta caída
  const orelha = (l: number, k: number): void => { const q = (x: number, y: number): [number, number] => [l * (126 + (x - 126) * k), -34 + (y + 34) * k]; c.beginPath(); c.moveTo(...q(88, -70)); c.bezierCurveTo(...q(112, -80), ...q(142, -80), ...q(151, -68)); c.bezierCurveTo(...q(160, -52), ...q(152, -8), ...q(137, 6)); c.bezierCurveTo(...q(124, 14), ...q(104, 6), ...q(92, 0)); c.closePath(); };
  const LADOS = [-1, 1] as const, massa = (cor: string | number, k: number): void => { ov(cor, 0, -12, 112 + k, 100 + k); for (const l of LADOS) ov(cor, l * 66, 44, 58 + k, 48 + k); ov(cor, 0, 72, 48 + k, 26 + k); };
  if (contorno) { c.strokeStyle = c.fillStyle = '#ffffff'; c.lineWidth = contorno * 2; c.lineJoin = 'round'; for (const l of LADOS) { orelha(l, 1); c.fill(); c.stroke(); ov('#ffffff', l * 45, 62, 27 + contorno, 45 + contorno, -l * 0.7); } massa('#ffffff', contorno); }
  for (const l of LADOS) { c.fillStyle = tinta(P.pibblePelo); orelha(l, 1); c.fill(); c.fillStyle = tinta(P.pibblePata); orelha(l, 0.72); c.fill(); }
  massa(P.pibblePelo, 0);
  // os olhões quase todos pretos, muito separados, com a nesga de branco do lado do nariz
  for (const l of LADOS) {
    ov(P.pibbleTraco, l * 81, 3, 32, 33); ov(P.pibbleTraco, l * 56, 10, 19, 22); ov('#ffffff', l * 57, 10, 14, 17); ov('#17151a', l * 82, 3, 28, 29.5); ov('#ffffff', l * 82 - 9, -12, 9.5, 7.5); ov('#ffffff', l * 82 + 10, 15, 3.6, 3.6);
    fio(3.5, () => { c.moveTo(l * 50, -46); c.quadraticCurveTo(l * 64, -55, l * 78, -47); });
  }
  // o queixo, a boca se queixando e, por cima, as bochechas caídas com o risco em volta
  fio(3.5, () => { c.moveTo(-17, 82); c.quadraticCurveTo(0, 91, 17, 82); c.moveTo(-17, -12); c.quadraticCurveTo(0, -18, 17, -12); });
  c.fillStyle = tinta(P.pibbleTraco); c.beginPath(); c.moveTo(-24, 71); c.quadraticCurveTo(-14, 46, 0, 50); c.quadraticCurveTo(14, 46, 24, 71); c.quadraticCurveTo(0, 77, -24, 71); c.fill(); ov(P.falaPibble, 0, 69, 9, 4);
  for (const l of LADOS) { ov(P.pibblePelo, l * 45, 62, 26, 44, -l * 0.7); fio(4.5, () => { c.ellipse(l * 45, 62, 26, 44, -l * 0.7, l > 0 ? -1.15 : -Math.PI + 1.15, l > 0 ? 3.0 : Math.PI + 1.15 - 0.95, false); }); }
  fio(4.5, () => { c.moveTo(0, 38); c.lineTo(0, 52); });
  c.lineJoin = 'round'; c.beginPath(); c.moveTo(-19, 10); c.quadraticCurveTo(0, 3, 19, 10); c.quadraticCurveTo(20, 26, 0, 38); c.quadraticCurveTo(-20, 26, -19, 10); c.closePath(); c.strokeStyle = tinta(P.pibbleTraco); c.lineWidth = 7; c.stroke(); c.fillStyle = tinta(P.pibblePeloEscuro); c.fill(); ov('rgba(255,255,255,0.4)', -6, 14, 6, 3);
  c.restore();
}
