import type * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { hex, texturaDePlaca } from '../moveisDaBoutique';

/**
 * O MAPA-MÚNDI em canvas (retangular: a longitude no `x`, a latitude no `y`), que veste o
 * globo. Os continentes são contornos de poucos pontos `[lon, lat]`, com a quina arredondada
 * na hora de pintar: de brinquedo, mas cada um no lugar certo.
 */
const TERRAS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  // América do Norte e Central
  [[-166, 66], [-156, 71], [-128, 70], [-110, 68], [-95, 72], [-82, 68], [-80, 62], [-94, 59], [-82, 55], [-79, 52], [-78, 60], [-66, 59], [-56, 52], [-66, 47], [-70, 43], [-75, 38], [-81, 31], [-80, 25], [-83, 30], [-90, 30], [-97, 26], [-96, 19], [-90, 21], [-87, 20], [-88, 16], [-83, 14], [-82, 9], [-78, 8], [-84, 10], [-95, 16], [-105, 20], [-110, 27], [-117, 33], [-124, 41], [-124, 48], [-134, 57], [-150, 60], [-164, 55]],
  // Groenlândia
  [[-54, 82], [-28, 83], [-20, 74], [-32, 67], [-44, 60], [-52, 66], [-58, 75]],
  // América do Sul
  [[-78, 8], [-72, 12], [-62, 10], [-51, 4], [-44, -2], [-35, -6], [-39, -15], [-42, -23], [-48, -27], [-54, -34], [-58, -38], [-65, -42], [-68, -52], [-74, -52], [-73, -38], [-70, -19], [-77, -13], [-81, -5], [-79, 2]],
  // África
  [[-6, 35], [10, 37], [20, 32], [33, 31], [38, 19], [43, 12], [51, 11], [41, -3], [40, -15], [33, -26], [26, -34], [18, -34], [12, -18], [13, -6], [9, 4], [-6, 5], [-13, 9], [-17, 15], [-15, 26]],
  // Madagáscar
  [[49, -13], [50, -17], [46, -25], [44, -20]],
  // Europa e Ásia
  [[-9, 37], [-9, 43], [-1, 44], [-4, 48], [3, 51], [8, 55], [11, 58], [6, 60], [14, 68], [26, 71], [42, 67], [55, 69], [70, 73], [88, 75], [104, 77], [130, 72], [160, 70], [178, 66], [170, 60], [160, 53], [156, 60], [140, 58], [136, 47], [128, 40], [126, 35], [121, 40], [122, 31], [115, 22], [107, 20], [109, 12], [103, 10], [103, 2], [98, 9], [94, 17], [88, 21], [80, 13], [77, 8], [72, 20], [66, 25], [57, 26], [56, 18], [44, 13], [35, 28], [36, 36], [27, 37], [23, 38], [19, 42], [13, 45], [17, 40], [15, 38], [9, 44], [3, 43], [-2, 37]],
  // Ilhas britânicas, Japão, Islândia
  [[-5, 50], [1, 51], [0, 54], [-3, 58], [-6, 57], [-4, 54]], [[131, 32], [136, 34], [140, 36], [142, 43], [145, 44], [141, 45], [138, 38], [131, 34]], [[-23, 65], [-15, 66], [-14, 64], [-21, 63]],
  // Indonésia, Bornéu, Nova Guiné, Filipinas
  [[95, 5], [104, -2], [106, -6], [100, 0]], [[109, 1], [117, 6], [118, 0], [114, -4], [110, -2]], [[131, -1], [141, -3], [150, -10], [141, -9], [134, -4]], [[120, 18], [124, 12], [126, 7], [122, 8], [120, 13]],
  // Austrália e Nova Zelândia
  [[114, -22], [122, -17], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [140, -38], [131, -31], [118, -35], [114, -30]], [[173, -35], [178, -38], [172, -44], [167, -46], [172, -41]],
  // Antártida
  [[-180, -72], [-120, -73], [-60, -66], [0, -70], [60, -67], [120, -66], [180, -72], [180, -90], [-180, -90]],
];

export interface Destino { nome: string; pais: string; lon: number; lat: number }
/** os lugares marcados no globo: os dois de casa e os de sonhar */
export const LUGARES: readonly Destino[] = [
  { nome: 'São Paulo', pais: 'Brasil', lon: -46.6, lat: -23.5 }, { nome: 'Caracas', pais: 'Venezuela', lon: -66.9, lat: 10.5 },
  { nome: 'Paris', pais: 'França', lon: 2.3, lat: 48.9 }, { nome: 'Tóquio', pais: 'Japão', lon: 139.7, lat: 35.7 },
  { nome: 'Nova York', pais: 'Estados Unidos', lon: -74, lat: 40.7 }, { nome: 'Lisboa', pais: 'Portugal', lon: -9.1, lat: 38.7 },
  { nome: 'Cidade do Cabo', pais: 'África do Sul', lon: 18.4, lat: -33.9 }, { nome: 'Sydney', pais: 'Austrália', lon: 151.2, lat: -33.9 },
  { nome: 'Reykjavik', pais: 'Islândia', lon: -21.9, lat: 64.1 }, { nome: 'Salvador', pais: 'Brasil', lon: -38.5, lat: -13 },
  { nome: 'Cartagena', pais: 'Colômbia', lon: -75.5, lat: 10.4 }, { nome: 'Bariloche', pais: 'Argentina', lon: -71.3, lat: -41.1 },
];

export function mapaDoMundo(): THREE.CanvasTexture {
  return texturaDePlaca('aero-mapa-mundi', 2048, 1024, (ctx, w, h) => {
    const X = (lon: number): number => (lon + 180) / 360 * w, Y = (lat: number): number => (90 - lat) / 180 * h;
    ctx.fillStyle = hex(P.aeroOceano); ctx.fillRect(0, 0, w, h);
    // as linhas do globo de escola
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2.5;
    for (let lon = -180; lon <= 180; lon += 30) { ctx.beginPath(); ctx.moveTo(X(lon), 0); ctx.lineTo(X(lon), h); ctx.stroke(); }
    for (let lat = -60; lat <= 60; lat += 30) { ctx.beginPath(); ctx.moveTo(0, Y(lat)); ctx.lineTo(w, Y(lat)); ctx.stroke(); }
    ctx.lineJoin = 'round';
    const contorno = (t: ReadonlyArray<readonly [number, number]>): void => {
      ctx.beginPath();
      t.forEach(([lon, lat], i) => {
        const [lon2, lat2] = t[(i + 1) % t.length];
        const mx = (X(lon) + X(lon2)) / 2, my = (Y(lat) + Y(lat2)) / 2;
        if (i === 0) ctx.moveTo((X(t[t.length - 1][0]) + X(lon)) / 2, (Y(t[t.length - 1][1]) + Y(lat)) / 2);
        ctx.quadraticCurveTo(X(lon), Y(lat), mx, my);
      });
      ctx.closePath();
    };
    // a água rasa em volta, a areia da beira e a terra
    for (const [cor, l] of [['rgba(255,255,255,0.22)', 34], ['#f3e2ae', 13], [hex(P.aeroContinente), 3]] as const) {
      ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineWidth = l;
      for (const t of TERRAS) { contorno(t); ctx.stroke(); if (l < 20) ctx.fill(); }
    }
    // o gelo dos polos e o deserto, manchas macias
    ctx.save();
    ctx.beginPath(); for (const t of TERRAS) { t.forEach(([lon, lat], i) => (i ? ctx.lineTo(X(lon), Y(lat)) : ctx.moveTo(X(lon), Y(lat)))); ctx.closePath(); } ctx.clip();
    const mancha = (lon: number, lat: number, rx: number, ry: number, cor: string): void => { ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(X(lon), Y(lat), rx, ry, 0, 0, 7); ctx.fill(); };
    mancha(5, 23, 190, 54, '#ecd592'); mancha(45, 24, 80, 50, '#ecd592'); mancha(132, -25, 90, 56, '#ecc98a'); mancha(95, 42, 130, 36, '#d9d08a');
    mancha(-62, -5, 78, 60, '#5fb558'); mancha(22, 0, 68, 46, '#5fb558'); mancha(-40, 74, 110, 90, '#fdfefe'); mancha(100, 78, 420, 50, '#eef4f3'); mancha(-110, 74, 260, 44, '#eef4f3');
    ctx.fillStyle = '#fdfefe'; ctx.fillRect(0, Y(-64), w, h);
    ctx.restore();
    // os lugares: o pininho vermelho com o furo branco
    for (const l of LUGARES) {
      const x = X(l.lon), y = Y(l.lat);
      ctx.fillStyle = '#e2434b'; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill();
    }
  });
}
