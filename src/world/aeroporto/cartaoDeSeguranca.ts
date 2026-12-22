import { PALETTE as P } from '../../palette';
import type { MemoriaPintada } from '../memoriasData';
import { hex } from '../moveisDaBoutique';
import { logoBebitoAir } from './checkin';
import { escrever, letra, pictograma } from './texturasDoAeroporto';

/** O CARTÃO DE SEGURANÇA do bolso da poltrona: os quadrinhos de bonequinho, na versão da Bebito Air (abre no painel de carta) */
export function cartaoDeSeguranca(): MemoriaPintada {
  return {
    id: 'cartao-de-seguranca', titulo: 'Instruções de segurança', lugar: 'Bebito Air', legenda: 'Leia abraçado.', proporcao: 1.32,
    pintar(c, w, h) {
      const u = w / 660, m = hex(P.aeroMarca), co = hex(P.aeroCoral), am = hex(P.aeroPlaca); c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.fillStyle = m; c.fillRect(0, 0, w, 78 * u); logoBebitoAir(c, 18 * u, 18 * u, 42 * u, '#ffffff', am); c.fillStyle = '#ffffff'; c.textAlign = 'right'; c.textBaseline = 'middle'; escrever(c, 'Para a sua segurança', w - 20 * u, 41 * u, 27 * u, 330 * u, 900);
      const gente = (x: number, y: number, t: number, cabelo: string, roupa: string, bracos: readonly [number, number, number, number] = [-0.5, 0.3, 0.5, 0.3], sentado = false): void => { c.save(); c.translate(x, y); c.scale(t, t); c.lineCap = 'round'; c.strokeStyle = '#41525e'; c.lineWidth = 13; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, 30); if (sentado) { c.lineTo(s * 9 + 26, 36); c.lineTo(s * 9 + 28, 62); } else c.lineTo(s * 11, 66); c.stroke(); } c.fillStyle = roupa; c.beginPath(); c.roundRect(-20, -14, 40, 50, 15); c.fill(); c.strokeStyle = roupa; c.lineWidth = 11; c.beginPath(); c.moveTo(-16, -4); c.lineTo(bracos[0] * 60, bracos[1] * 60); c.moveTo(16, -4); c.lineTo(bracos[2] * 60, bracos[3] * 60); c.stroke(); c.fillStyle = cabelo; for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; c.beginPath(); c.arc(Math.cos(a) * 23, -38 + Math.sin(a) * 21, 12, 0, 7); c.fill(); } c.fillStyle = '#f0c8a4'; c.beginPath(); c.arc(0, -34, 22, 0, 7); c.fill(); c.fillStyle = '#2b2024'; for (const s of [-8, 8]) { c.beginPath(); c.arc(s, -34, 3, 0, 7); c.fill(); } c.strokeStyle = '#2b2024'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -29, 6, 0.3, 2.8); c.stroke(); c.restore(); };
      const ari = '#9a5b32', re = '#241a1c', qx = (i: number): number => (18 + (i % 3) * 211) * u, qy = (i: number): number => (94 + Math.floor(i / 3) * 196) * u;
      const quadros: ReadonlyArray<readonly [string, () => void]> = [
        ['Aperte o cinto. Depois, aperte o outro.', () => { gente(-34, 0, 1, ari, '#fff', [-0.4, 0.3, 0.62, 0.05], true); gente(34, 0, 1, re, '#3b434d', [-0.62, 0.05, 0.4, 0.3], true); }],
        ['Na turbulência, segure a mão ao lado.', () => { gente(-36, 4, 1, ari, '#fff', [-0.5, 0.3, 0.6, 0.35]); gente(36, -6, 1, re, '#3b434d', [-0.6, 0.35, 0.5, 0.3]); c.strokeStyle = co; c.lineWidth = 4; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(s * (78 + i * 8), -20, 10, s > 0 ? -1 : 2.1, s > 0 ? 1 : 4.2); c.stroke(); } }],
        ['Saídas: na frente, atrás e no colo.', () => { pictograma(c, 'decolagem', -84, -60, 62, m, '#fbf7ec'); gente(36, 0, 1, ari, '#fff', [-0.9, -0.1, 0.9, -0.1]); }],
        ['A máscara cai. Você coloca. Você beija.', () => { gente(-22, 6, 1, re, '#3b434d', [-0.5, 0.3, 0.3, -0.35]); gente(26, 6, 1, ari, '#fff', [-0.3, -0.3, 0.5, 0.3]); pictograma(c, 'coracao', -14, -84, 32, co, '#fbf7ec'); }],
        ['Assento flutua. A saudade, não.', () => { c.fillStyle = '#9ed3e6'; c.fillRect(-96, 26, 192, 44); c.fillStyle = am; c.beginPath(); c.roundRect(-46, 16, 92, 22, 9); c.fill(); gente(0, -14, 0.92, ari, '#fff', [-0.8, -0.5, 0.8, -0.5]); }],
        ['Proibido: pular, chorar baixinho e soltar.', () => { gente(-34, 2, 1, ari, '#fff', [-0.5, 0.3, 0.5, 0.25]); gente(34, 2, 1, re, '#3b434d', [-0.4, 0.25, 0.5, 0.3]); c.strokeStyle = '#d6303c'; c.lineWidth = 9; c.beginPath(); c.arc(0, -4, 78, 0, 7); c.moveTo(-55, -59); c.lineTo(55, 51); c.stroke(); }],
      ];
      quadros.forEach(([texto, desenho], i) => { const x = qx(i), y = qy(i), l = 202 * u, a = 186 * u; c.fillStyle = '#ffffff'; c.strokeStyle = m; c.lineWidth = 4 * u; c.beginPath(); c.roundRect(x, y, l, a, 14 * u); c.fill(); c.stroke(); c.save(); c.beginPath(); c.roundRect(x + 3 * u, y + 3 * u, l - 6 * u, 142 * u, 11 * u); c.clip(); c.translate(x + l / 2, y + 74 * u); c.scale(u * 0.92, u * 0.92); desenho(); c.restore(); c.fillStyle = '#22303a'; c.textAlign = 'center'; c.textBaseline = 'middle'; const p = texto.split(' '); let q = Math.ceil(p.length / 2); while (q > 1 && p.slice(0, q).join(' ').length > p.slice(q).join(' ').length + 6) q--; escrever(c, p.slice(0, q).join(' '), x + l / 2, y + 153 * u, 15 * u, l - 14 * u, 800); escrever(c, p.slice(q).join(' '), x + l / 2, y + 171 * u, 15 * u, l - 14 * u, 800); c.fillStyle = co; c.beginPath(); c.arc(x + 17 * u, y + 17 * u, 12 * u, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.font = letra(15 * u, 900); c.fillText(String(i + 1), x + 17 * u, y + 18 * u); });
    },
  };
}
