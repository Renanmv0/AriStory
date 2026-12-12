import type { MemoriaPintada } from '../../world/memoriasData';
import { FOTO_DOS_DOIS } from '../Natal';

/*
 * A FOTO DOS DOIS NO SOFÁ, PINTADA PARA O QUADRO (pedido do Renan, 2026-12-09: "sim mas faça muito bem feito e
 * detalhado e fofo"). A foto de verdade (`g.fotografarATela`, na última noite — `fimDoNatal.ts`) vive só no cartão
 * daquele momento, porque não cabe no save que vai para a nuvem; esta é a versão que fica para sempre no quadro do
 * quarto do Ari, destravada pela mesma flag da foto.
 *
 * É a estrutura B' da skill (`aristory-memoria`): foto POSADA, de frente, com a cara de foto (os olhinhos fechados de
 * sorriso), pintada de trás para a frente — a parede da sala de noite com o pisca no alto, a janela com o luar e a
 * neve caindo, a árvore da sala piscando atrás do sofá, o sofá vermelho com a almofada de tricô, os dois (o Ari de
 * touquinha da estrela e casaco cereja com a gola de pétalas, encostado no ombro do Renan, de galhinhos de rena e
 * casaco verde-pinho com o cachecol framboesa e a rena no bolso, o braço dele em volta do Ari), a manta xadrez no
 * colo com o Pelusa dormindo enrolado em cima, a caneca de chocolate do Ari soltando vapor, e na frente a mesinha com
 * os biscoitos e o leite. No fim, a data no canto como câmera de verdade, o banho morno, a vinheta, e o flash que
 * estoura no `t = 0` e some em 0,9 s (quem abre o quadro vê a foto "sendo tirada").
 *
 * As cores são as da foto (as do figurino de Natal, `world/figurinosDeNatal.ts`, a manta da ceia, o sofá e a árvore
 * da sala), em string CSS, e não vão para a paleta do jogo (a regra da skill). Tudo é desenhado num quadro lógico de
 * 300 × 400 (o `scale` no começo) — o mesmo desenho em qualquer tamanho de quadro. Nenhum `Math.random`: o que
 * espalha é seno do índice.
 */

const C = {
  paredeAlto: '#2b2236', paredeBaixo: '#4a3546', rodameio: '#5a3f4c',
  luzMorna: 'rgba(255, 186, 112, ', luzDaArvore: 'rgba(255, 214, 150, ',
  janelaMoldura: '#efe6d8', janelaSombra: '#c9bba8', ceuAlto: '#14203f', ceuBaixo: '#3b5486', lua: '#fff6dc',
  neveDeFora: '#eef4ff', cortina: '#b493ad', cortinaSombra: '#8e6f8a', laco: '#c9a04f',
  pinho: '#1d5a45', pinhoEscuro: '#123a2d', pinhoClaro: '#2f7a5c', troncoDaArvore: '#5b3a28',
  festao: '#f2c75c', estrela: '#ffd45e', estrelaBorda: '#e09b2a',
  sofa: '#a22d3c', sofaEscuro: '#7a1f2c', sofaClaro: '#c0404f', costura: '#6a1825',
  almofada: '#b7263a', almofadaDesenho: '#fff1e4', almofadaRosa: '#e7a8bd',
  cereja: '#ad2342', cerejaEscura: '#861a33', cerejaClara: '#c8405c', creme: '#ffe5ba', cremeSombra: '#ebcb98',
  marfim: '#fff3e2', ouro: '#f4bd58', ouroEscuro: '#c98d2c', framboesa: '#843449', framboesaClara: '#a24a62',
  pinhoRoupa: '#215850', pinhoRoupaEscuro: '#173f39', pinhoRoupaClaro: '#2f7266', salvia: '#49776a',
  canela: '#92583c', canelaClara: '#b07150', orelhaDentro: '#e8c0a0',
  ariCabelo: '#8f5c33', ariCabeloClaro: '#ad7646', ariCabeloEscuro: '#6c4224', ariPele: '#f2cfb2',
  renanCabelo: '#1f1712', renanCabeloClaro: '#3a2c23', renanPele: '#efc8a4',
  traco: '#3b2326', bochecha: 'rgba(240, 120, 130, 0.55)',
  manta: '#8e2333', mantaEscura: '#6e1828', mantaVerde: '#1e4a3a', mantaLinha: '#f6e7d2', franja: '#a63242',
  pelusa: '#f6f2ea', pelusaSombra: '#d9d2c6', pelusaCinza: '#a89e91', pelusaOrelha: '#e8a7ad',
  caneca: '#fff4e6', canecaSombra: '#e3d2bd', chocolate: '#6b3b26', marshmallow: '#fffaf3',
  mesinha: '#8a5a3a', mesinhaClara: '#a8734d', mesinhaEscura: '#6a4129', prato: '#fbf6ee', biscoito: '#c98545',
  biscoitoGlace: '#fffaf0', leite: '#fffdf8', copo: 'rgba(225, 240, 255, 0.55)',
  data: '#ff9a3c',
} as const;

const LUZES = ['#ff5a6a', '#ffd25e', '#6fe08f', '#6fb8ff', '#ff9bd2', '#ffb45e'] as const;

// ------------------------------------------------------------------ as pecinhas

function circulo(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string): void {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function elipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, cor: string, giro = 0): void {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2);
  ctx.fill();
}

function caixa(ctx: CanvasRenderingContext2D, x: number, y: number, l: number, a: number, r: number, cor: string | CanvasGradient): void {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.roundRect(x, y, l, a, r);
  ctx.fill();
}

/** um brilho redondo (só para o que está perto: é o gradiente caro) */
function halo(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, base: string, forca: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `${base}${forca})`);
  g.addColorStop(1, `${base}0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** uma lampadinha do pisca: o bulbo, o brilhinho e o soquete; `aceso` de 0 a 1 */
function lampadinha(ctx: CanvasRenderingContext2D, x: number, y: number, cor: string, aceso: number, r = 2.6): void {
  ctx.globalAlpha = 0.25 + 0.55 * aceso;
  circulo(ctx, x, y + 1, r * 2.6, cor);
  ctx.globalAlpha = 1;
  caixa(ctx, x - 1.1, y - r - 1.6, 2.2, 2, 0.6, '#2c2a2e');
  elipse(ctx, x, y + 0.6, r * 0.78, r, cor);
  ctx.globalAlpha = 0.5 + 0.5 * aceso;
  circulo(ctx, x - r * 0.25, y, r * 0.35, '#ffffff');
  ctx.globalAlpha = 1;
}

/** a cara de foto: os olhinhos fechados de sorriso, a boca e as bochechas (a mesma da foto do Halloween) */
function carinha(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, boca = 0.17): void {
  ctx.strokeStyle = C.traco;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.2, r * 0.075);
  for (const lado of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(x + lado * r * 0.36, y + r * 0.06, r * 0.13, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y + r * 0.27, r * boca, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
  for (const lado of [-1, 1]) elipse(ctx, x + lado * r * 0.58, y + r * 0.33, r * 0.17, r * 0.1, C.bochecha);
}

/** a estrela de cinco pontas */
function estrela(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string, giro = 0, borda?: string): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = giro - Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = cor;
  ctx.fill();
  if (borda) {
    ctx.strokeStyle = borda;
    ctx.lineWidth = r * 0.12;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/** um floquinho de papel (seis braços com as forquilhas), colado no vidro */
function flocoDePapel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, giro: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.16;
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.28, -r * 0.8);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.28, -r * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

/** a fieira do pisca entre dois pregos (uma barriga) e as lampadinhas dela */
function piscaPendurado(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, barriga: number,
  n: number, t: number, semente: number): void {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + barriga;
  ctx.strokeStyle = '#2d3a2c';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.stroke();
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1;
    const y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1;
    const i = semente + k;
    const aceso = 0.5 + 0.5 * Math.sin(t * (1.6 + (i % 3) * 0.7) + i * 2.3);
    lampadinha(ctx, x, y + 3, LUZES[i % LUZES.length], aceso);
  }
}

// ------------------------------------------------------------------ as camadas

/** 1. a parede da sala de noite, morna perto da árvore, e o pisca no alto dela */
function parede(ctx: CanvasRenderingContext2D, t: number): void {
  const g = ctx.createLinearGradient(0, 0, 0, 260);
  g.addColorStop(0, C.paredeAlto);
  g.addColorStop(1, C.paredeBaixo);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 300, 400);
  // a luz da árvore e do abajur pintando a parede de laranja, do lado direito
  halo(ctx, 250, 150, 230, C.luzMorna, 0.3 + 0.03 * Math.sin(t * 1.3));
  halo(ctx, 160, 230, 160, C.luzMorna, 0.12);
  // a faixa do roda-meio, discreta, atrás do sofá
  ctx.fillStyle = C.rodameio;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(0, 196, 300, 5);
  ctx.globalAlpha = 1;
  // o pisca pelo alto da parede, de prego em prego
  const pregos = [-12, 62, 140, 218, 312];
  for (let i = 0; i < pregos.length - 1; i++) {
    piscaPendurado(ctx, pregos[i], 14 + (i % 2) * 2, pregos[i + 1], 14 + ((i + 1) % 2) * 2, 15, 6, t, i * 6);
  }
}

/** 2. a janela da rua: o luar, a neve caindo lá fora, os floquinhos no vidro, o pisca da janela e as cortinas */
function janela(ctx: CanvasRenderingContext2D, t: number): void {
  const X = 22, Y = 58, L = 92, A = 116;
  // a sombra da moldura na parede
  caixa(ctx, X - 7, Y - 5, L + 14, A + 16, 4, 'rgba(10, 6, 18, 0.35)');
  caixa(ctx, X - 8, Y - 8, L + 16, A + 16, 4, C.janelaMoldura);
  // o céu lá fora
  const ceu = ctx.createLinearGradient(0, Y, 0, Y + A);
  ceu.addColorStop(0, C.ceuAlto);
  ceu.addColorStop(1, C.ceuBaixo);
  ctx.fillStyle = ceu;
  ctx.fillRect(X, Y, L, A);
  // a lua cheia com o brilho, no vidro de cima à direita
  halo(ctx, X + 68, Y + 24, 30, 'rgba(255, 246, 220, ', 0.45);
  circulo(ctx, X + 68, Y + 24, 10, C.lua);
  ctx.globalAlpha = 0.18;
  circulo(ctx, X + 65, Y + 22, 2.6, '#c9bfa6');
  circulo(ctx, X + 71, Y + 28, 1.8, '#c9bfa6');
  ctx.globalAlpha = 1;
  // as estrelinhas
  for (let i = 0; i < 9; i++) {
    const sx = X + 6 + ((i * 0.618) % 1) * (L - 12);
    const sy = Y + 6 + ((i * 0.377) % 1) * 46;
    ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 2 + i * 1.9);
    circulo(ctx, sx, sy, 0.9, '#ffffff');
  }
  ctx.globalAlpha = 1;
  // os telhados nevados das casas da rua, lá embaixo
  ctx.fillStyle = '#26314f';
  ctx.beginPath();
  ctx.moveTo(X, Y + A);
  ctx.lineTo(X, Y + A - 22);
  ctx.lineTo(X + 18, Y + A - 36);
  ctx.lineTo(X + 36, Y + A - 22);
  ctx.lineTo(X + 52, Y + A - 22);
  ctx.lineTo(X + 70, Y + A - 40);
  ctx.lineTo(X + 88, Y + A - 26);
  ctx.lineTo(X + L, Y + A - 26);
  ctx.lineTo(X + L, Y + A);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.neveDeFora;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(X, Y + A - 22);
  ctx.lineTo(X + 18, Y + A - 36);
  ctx.lineTo(X + 36, Y + A - 22);
  ctx.moveTo(X + 52, Y + A - 22);
  ctx.lineTo(X + 70, Y + A - 40);
  ctx.lineTo(X + 88, Y + A - 26);
  ctx.stroke();
  // uma janelinha acesa numa casa lá fora
  caixa(ctx, X + 64, Y + A - 22, 7, 7, 1, '#ffcf7a');
  caixa(ctx, X + 12, Y + A - 16, 6, 6, 1, '#ffcf7a');
  // a neve caindo devagar lá fora
  for (let i = 0; i < 26; i++) {
    const fx = X + 3 + ((i * 0.618 + 0.13) % 1) * (L - 6) + Math.sin(t * 0.9 + i) * 2.5;
    const fy = Y + ((((i * 0.377) % 1) * A + t * (7 + (i % 4) * 3)) % A);
    ctx.globalAlpha = 0.85;
    circulo(ctx, fx, fy, 0.9 + (i % 3) * 0.45, C.neveDeFora);
  }
  ctx.globalAlpha = 1;
  // o montinho de neve no peitoril de fora
  ctx.fillStyle = C.neveDeFora;
  ctx.beginPath();
  ctx.moveTo(X, Y + A);
  for (let k = 0; k <= 10; k++) ctx.lineTo(X + (k / 10) * L, Y + A - 3.5 - Math.sin(k * 1.3) * 1.6);
  ctx.lineTo(X + L, Y + A);
  ctx.closePath();
  ctx.fill();
  // a cruzeta da janela
  ctx.fillStyle = C.janelaMoldura;
  ctx.fillRect(X + L / 2 - 2.5, Y, 5, A);
  ctx.fillRect(X, Y + A * 0.46 - 2.5, L, 5);
  ctx.fillStyle = C.janelaSombra;
  ctx.fillRect(X + L / 2 + 1.5, Y, 1, A);
  // o reflexo no vidro, dois riscos
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(X + 8, Y + 40);
  ctx.lineTo(X + 28, Y + 12);
  ctx.moveTo(X + 54, Y + A - 50);
  ctx.lineTo(X + 70, Y + A - 72);
  ctx.stroke();
  // os floquinhos de papel colados no vidro
  flocoDePapel(ctx, X + 20, Y + 28, 8, 0.2);
  flocoDePapel(ctx, X + 34, Y + 78, 6, 0.6);
  flocoDePapel(ctx, X + 80, Y + 66, 7, 1.1);
  // o peitoril de dentro
  caixa(ctx, X - 12, Y + A + 4, L + 24, 6, 2, C.janelaMoldura);
  ctx.fillStyle = C.janelaSombra;
  ctx.fillRect(X - 12, Y + A + 8, L + 24, 2);
  // o pisca da janela, pelo alto e descendo pelos lados
  piscaPendurado(ctx, X - 6, Y - 6, X + L / 2, Y - 4, 6, 5, t, 40);
  piscaPendurado(ctx, X + L / 2, Y - 4, X + L + 6, Y - 6, 6, 5, t, 45);
  // as cortinas presas com o laço, caindo dos dois lados
  for (const lado of [-1, 1]) {
    const bx = lado < 0 ? X - 10 : X + L + 10;
    ctx.fillStyle = C.cortina;
    ctx.beginPath();
    ctx.moveTo(bx - lado * 2, Y - 12);
    ctx.lineTo(bx - lado * 22, Y - 12);
    ctx.quadraticCurveTo(bx - lado * 8, Y + 50, bx - lado * 4, Y + 66);
    ctx.quadraticCurveTo(bx - lado * 14, Y + 96, bx - lado * 20, Y + A + 34);
    ctx.lineTo(bx + lado * 6, Y + A + 34);
    ctx.quadraticCurveTo(bx + lado * 2, Y + 96, bx - lado * 1, Y + 66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.cortinaSombra;
    ctx.lineWidth = 1.6;
    for (const dx of [6, 12]) {
      ctx.beginPath();
      ctx.moveTo(bx - lado * dx, Y - 10);
      ctx.quadraticCurveTo(bx - lado * (dx * 0.5), Y + 50, bx - lado * 3, Y + 66);
      ctx.stroke();
    }
    elipse(ctx, bx - lado * 3, Y + 66, 4.5, 3, C.laco);
  }
}

/** 3. a árvore da sala, atrás do sofá, piscando */
function arvore(ctx: CanvasRenderingContext2D, t: number): void {
  const X = 250, TOPO = 46;
  // o brilho dela na parede
  halo(ctx, X, 150, 120, C.luzDaArvore, 0.22 + 0.04 * Math.sin(t * 2.1));
  ctx.fillStyle = C.troncoDaArvore;
  ctx.fillRect(X - 6, 220, 12, 30);
  // os andares de galhos: cada um uma saia de pontas, a sombra embaixo e a luz em cima
  const ANDARES = [
    { y: 92, l: 32, a: 44 }, { y: 128, l: 46, a: 48 }, { y: 166, l: 60, a: 50 }, { y: 206, l: 74, a: 52 }, { y: 246, l: 88, a: 52 },
  ];
  for (const [i, s] of ANDARES.entries()) {
    const pontas = 6 + i * 2;
    const desenhar = (cor: string, dy: number, encolhe: number): void => {
      ctx.fillStyle = cor;
      ctx.beginPath();
      ctx.moveTo(X, s.y - s.a + dy);
      for (let k = 0; k <= pontas; k++) {
        const u = k / pontas;
        const x = X - s.l * encolhe + u * s.l * 2 * encolhe;
        const y = s.y + dy + (k % 2 ? -5 : 2) + Math.sin(u * Math.PI) * 5;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    };
    desenhar(C.pinhoEscuro, 3, 1.02);
    desenhar(C.pinho, 0, 1);
    // o lado aceso (o da janela) de cada andar
    ctx.fillStyle = C.pinhoClaro;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(X, s.y - s.a + 4);
    ctx.lineTo(X - s.l * 0.72, s.y - 4);
    ctx.lineTo(X - s.l * 0.25, s.y - 6);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // o festão dourado em espiral, de andar em andar
  ctx.strokeStyle = C.festao;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (const [i, s] of ANDARES.entries()) {
    if (i === 0) continue;
    ctx.beginPath();
    ctx.moveTo(X - s.l * 0.78, s.y - s.a * 0.22);
    ctx.quadraticCurveTo(X, s.y - s.a * 0.02 + 6, X + s.l * 0.78, s.y - s.a * 0.42);
    ctx.stroke();
  }
  // as bolas (cada uma com o reflexo) e os sininhos
  const BOLAS: ReadonlyArray<readonly [number, number, string]> = [
    [-14, 78, '#c0283a'], [12, 96, '#e8b84a'], [-26, 116, '#4d6fb5'], [20, 122, '#c9d3e0'], [-4, 136, '#7a4a9a'],
    [-40, 150, '#e8b84a'], [34, 156, '#c0283a'], [-12, 172, '#c9d3e0'], [10, 186, '#4d6fb5'], [-50, 190, '#c0283a'],
    [44, 196, '#7a4a9a'], [-26, 210, '#e8b84a'], [26, 224, '#c0283a'], [58, 228, '#c9d3e0'], [-62, 230, '#4d6fb5'],
  ];
  for (const [dx, y, cor] of BOLAS) {
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(X + dx, y - 9);
    ctx.lineTo(X + dx, y - 5);
    ctx.stroke();
    circulo(ctx, X + dx, y, 5.2, cor);
    circulo(ctx, X + dx - 1.6, y - 1.8, 1.6, 'rgba(255, 255, 255, 0.75)');
  }
  // uma pelúcia de ursinho num galho, e um bastão de doce
  circulo(ctx, X + 30, 166, 6, '#c08a5a');
  circulo(ctx, X + 26, 161, 2.4, '#c08a5a');
  circulo(ctx, X + 34, 161, 2.4, '#c08a5a');
  circulo(ctx, X + 30, 167.5, 2.2, '#f0d2b0');
  circulo(ctx, X + 28, 165, 0.8, C.traco);
  circulo(ctx, X + 32, 165, 0.8, C.traco);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(X - 34, 192);
  ctx.lineTo(X - 34, 178);
  ctx.arc(X - 38, 178, 4, 0, Math.PI, true);
  ctx.stroke();
  ctx.strokeStyle = '#d6283c';
  ctx.setLineDash([2.2, 2.2]);
  ctx.stroke();
  ctx.setLineDash([]);
  // as luzinhas piscando, espalhadas pelos andares
  for (let i = 0; i < 34; i++) {
    const s = ANDARES[i % ANDARES.length];
    const u = ((i * 0.618) % 1) * 2 - 1;
    const x = X + u * s.l * 0.82;
    const y = s.y - s.a * (0.15 + ((i * 0.377) % 1) * 0.65) + Math.abs(u) * s.a * 0.45;
    const aceso = 0.5 + 0.5 * Math.sin(t * (2 + (i % 4) * 0.6) + i * 1.7);
    ctx.globalAlpha = 0.3 + 0.6 * aceso;
    circulo(ctx, x, y, 4.2, '#ffd98a');
    ctx.globalAlpha = 1;
    circulo(ctx, x, y, 1.5, aceso > 0.5 ? '#fffbe8' : '#ffd98a');
  }
  // a estrela do topo, pulsando
  const pulso = 1 + 0.06 * Math.sin(t * 2.4);
  halo(ctx, X, TOPO, 26 * pulso, 'rgba(255, 220, 120, ', 0.65);
  estrela(ctx, X, TOPO, 13 * pulso, C.estrela, 0, C.estrelaBorda);
  estrela(ctx, X - 1.5, TOPO - 1.5, 5, '#fff3c4');
}

/** 4. o sofá vermelho: o encosto, os braços e a almofada de tricô do lado do Ari */
function sofa(ctx: CanvasRenderingContext2D): void {
  // o encosto, com as duas almofadas de costas e a costura entre elas
  const g = ctx.createLinearGradient(0, 214, 0, 300);
  g.addColorStop(0, C.sofaClaro);
  g.addColorStop(0.35, C.sofa);
  g.addColorStop(1, C.sofaEscuro);
  caixa(ctx, 4, 214, 292, 110, 22, g);
  ctx.strokeStyle = C.costura;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(150, 222);
  ctx.quadraticCurveTo(152, 260, 150, 300);
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  for (const x of [72, 228]) elipse(ctx, x, 234, 38, 7, '#e86070');
  ctx.globalAlpha = 1;
  // os braços do sofá, gordinhos, nas duas pontas
  for (const lado of [-1, 1]) {
    const x = lado < 0 ? -14 : 270;
    const b = ctx.createLinearGradient(x, 0, x + 44, 0);
    b.addColorStop(lado < 0 ? 1 : 0, C.sofaClaro);
    b.addColorStop(lado < 0 ? 0 : 1, C.sofaEscuro);
    caixa(ctx, x, 262, 44, 120, 18, b);
    elipse(ctx, x + 22, 266, 22, 8, C.sofaClaro);
  }
  // a almofada de tricô, com o pinheirinho e a barra de pontinhos (a da casa)
  ctx.save();
  ctx.translate(30, 274);
  ctx.rotate(-0.18);
  caixa(ctx, -24, -26, 48, 46, 12, C.almofada);
  ctx.fillStyle = C.almofadaDesenho;
  for (let k = 0; k < 7; k++) circulo(ctx, -18 + k * 6, -18, 1.2, C.almofadaDesenho);
  for (let k = 0; k < 7; k++) circulo(ctx, -18 + k * 6, 13, 1.2, C.almofadaDesenho);
  // o pinheirinho de pontos
  for (let lin = 0; lin < 4; lin++) {
    for (let k = 0; k <= lin; k++) circulo(ctx, -lin * 2.6 + k * 5.2, -11 + lin * 4.4, 1.3, C.almofadaDesenho);
  }
  ctx.fillRect(-1, 7, 2, 3.5);
  ctx.restore();
  // e a almofada rosa do lado do Renan
  ctx.save();
  ctx.translate(268, 280);
  ctx.rotate(0.22);
  caixa(ctx, -20, -24, 40, 42, 12, C.almofadaRosa);
  ctx.globalAlpha = 0.25;
  elipse(ctx, -4, -10, 12, 6, '#ffffff');
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** o tricô: os pontinhos em V de uma malha, em colunas, só onde a mão passou (clareia ou escurece) */
function trico(ctx: CanvasRenderingContext2D, x0: number, y0: number, l: number, a: number, cor: string): void {
  ctx.strokeStyle = cor;
  ctx.lineWidth = 0.7;
  ctx.globalAlpha = 0.45;
  for (let x = x0 + 3; x < x0 + l - 2; x += 5) {
    for (let y = y0 + 3; y < y0 + a - 2; y += 5) {
      ctx.beginPath();
      ctx.moveTo(x - 1.6, y - 1.2);
      ctx.lineTo(x, y + 1);
      ctx.lineTo(x + 1.6, y - 1.2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/** 5a. o corpo do Renan: o casaco verde-pinho, a gola framboesa e o cachecol, e a rena no bolso */
function corpoDoRenan(ctx: CanvasRenderingContext2D, x: number): void {
  const g = ctx.createLinearGradient(x - 50, 0, x + 50, 0);
  g.addColorStop(0, C.pinhoRoupaClaro);
  g.addColorStop(0.5, C.pinhoRoupa);
  g.addColorStop(1, C.pinhoRoupaEscuro);
  caixa(ctx, x - 46, 222, 92, 110, 34, g);
  trico(ctx, x - 40, 236, 80, 70, C.pinhoRoupaEscuro);
  // o braço direito dele, caindo do lado (o esquerdo vai em volta do Ari)
  caixa(ctx, x + 30, 236, 26, 74, 13, C.pinhoRoupaEscuro);
  // a gola dobrada framboesa
  caixa(ctx, x - 32, 216, 64, 18, 9, C.framboesa);
  caixa(ctx, x - 28, 216, 56, 6, 3, C.framboesaClara);
  // o cachecol jogado para um lado, com as duas listras douradas e a franjinha
  ctx.save();
  ctx.translate(x + 20, 236);
  ctx.rotate(0.16);
  caixa(ctx, -8, 0, 16, 52, 6, C.framboesa);
  ctx.fillStyle = C.ouro;
  ctx.fillRect(-8, 36, 16, 2.4);
  ctx.fillRect(-8, 41, 16, 2.4);
  for (let k = -1; k <= 1; k++) caixa(ctx, k * 5 - 1.4, 50, 2.8, 7, 1.4, C.framboesa);
  ctx.restore();
  // o bolso de feltro com a rena (aparecendo acima da manta)
  const by = 292;
  elipse(ctx, x - 6, by, 22, 14, C.salvia);
  ctx.strokeStyle = '#a1b99a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - 26, by - 6);
  ctx.quadraticCurveTo(x - 6, by - 10, x + 14, by - 6);
  ctx.stroke();
  ctx.strokeStyle = C.canela;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (const lado of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x - 6 + lado * 4, by - 6);
    ctx.lineTo(x - 6 + lado * 8, by - 15);
    ctx.lineTo(x - 6 + lado * 12, by - 17);
    ctx.moveTo(x - 6 + lado * 7, by - 12);
    ctx.lineTo(x - 6 + lado * 11, by - 11);
    ctx.stroke();
    elipse(ctx, x - 6 + lado * 9, by - 5, 3.4, 1.8, C.canela, lado * 0.4);
  }
  elipse(ctx, x - 6, by - 1, 7.5, 6.5, '#c99368');
  circulo(ctx, x - 9, by - 3, 1, '#48312a');
  circulo(ctx, x - 3, by - 3, 1, '#48312a');
  circulo(ctx, x - 6, by + 2, 2, C.cereja);
}

/** 5b. o corpo do Ari: o casaco cereja, a gola de pétalas, o cordão dourado com os pompons, e o braço com a caneca */
function corpoDoAri(ctx: CanvasRenderingContext2D, x: number, t: number): void {
  const g = ctx.createLinearGradient(x - 46, 0, x + 46, 0);
  g.addColorStop(0, C.cerejaClara);
  g.addColorStop(0.55, C.cereja);
  g.addColorStop(1, C.cerejaEscura);
  caixa(ctx, x - 44, 228, 88, 104, 32, g);
  trico(ctx, x - 38, 244, 76, 60, C.cerejaEscura);
  // a faixa de estrelinhas bordadas, na altura do peito
  for (let k = 0; k < 6; k++) estrela(ctx, x - 30 + k * 12, 270, 2.6, k % 2 ? C.creme : C.ouro);
  // a gola de duas pétalas creme
  for (const lado of [-1, 1]) {
    elipse(ctx, x + lado * 13, 232, 17, 9.5, C.cremeSombra, lado * 0.26);
    elipse(ctx, x + lado * 13, 230.5, 16, 8.5, C.creme, lado * 0.26);
  }
  // o cordão dourado e os dois pompons, em alturas diferentes
  ctx.strokeStyle = C.ouro;
  ctx.lineWidth = 1.4;
  for (const [lado, cai] of [[-1, 26], [1, 34]] as const) {
    const fx = x + lado * 7, fy = 238 + cai;
    ctx.beginPath();
    ctx.moveTo(x, 236);
    ctx.quadraticCurveTo(x + lado * 6, 240 + cai * 0.5, fx, fy);
    ctx.stroke();
    const balanco = Math.sin(t * 1.4 + lado) * 0.6;
    circulo(ctx, fx + balanco, fy + 3, 4.2, C.marfim);
    circulo(ctx, fx + balanco - 1.2, fy + 1.8, 1.4, '#ffffff');
  }
  // o braço esquerdo dele, dobrado, segurando a caneca de chocolate na frente do peito
  caixa(ctx, x - 52, 246, 28, 54, 14, C.cerejaEscura);
}

/** 6. o braço do Renan em volta do Ari: a manga por cima dos ombros dele, e a mão no ombro de lá */
function abraco(ctx: CanvasRenderingContext2D, xAri: number, xRenan: number): void {
  ctx.strokeStyle = C.pinhoRoupa;
  ctx.lineCap = 'round';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(xRenan - 34, 240);
  ctx.quadraticCurveTo(xAri + 6, 214, xAri - 34, 232);
  ctx.stroke();
  ctx.strokeStyle = C.pinhoRoupaClaro;
  ctx.lineWidth = 6;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.moveTo(xRenan - 36, 234);
  ctx.quadraticCurveTo(xAri + 6, 208, xAri - 28, 225);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // o punho framboesa e a mão
  elipse(ctx, xAri - 36, 234, 7, 10, C.framboesa, 0.5);
  elipse(ctx, xAri - 42, 240, 8, 7, C.renanPele, 0.3);
  ctx.strokeStyle = 'rgba(160, 100, 80, 0.5)';
  ctx.lineWidth = 0.8;
  for (const k of [0, 1, 2]) {
    ctx.beginPath();
    ctx.moveTo(xAri - 47 + k * 3.4, 238 + k * 0.6);
    ctx.lineTo(xAri - 48 + k * 3.4, 245);
    ctx.stroke();
  }
}

/** 7a. a cabeça do Renan: o rosto, os cachinhos pretos e a franja, e os galhinhos de rena com as orelhas e o laço */
function cabecaDoRenan(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, giro: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  // os galhinhos de rena, atrás do cabelo
  ctx.strokeStyle = C.canela;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const lado of [-1, 1]) {
    ctx.lineWidth = r * 0.13;
    ctx.beginPath();
    ctx.moveTo(lado * r * 0.5, -r * 0.7);
    ctx.quadraticCurveTo(lado * r * 0.82, -r * 1.25, lado * r * 0.7, -r * 1.68);
    ctx.stroke();
    ctx.lineWidth = r * 0.1;
    ctx.beginPath();
    ctx.moveTo(lado * r * 0.74, -r * 1.2);
    ctx.quadraticCurveTo(lado * r * 1.08, -r * 1.3, lado * r * 1.18, -r * 1.6);
    ctx.moveTo(lado * r * 0.7, -r * 1.0);
    ctx.quadraticCurveTo(lado * r * 0.42, -r * 1.16, lado * r * 0.36, -r * 1.42);
    ctx.stroke();
    ctx.strokeStyle = C.canelaClara;
    ctx.lineWidth = r * 0.035;
    ctx.beginPath();
    ctx.moveTo(lado * r * 0.48, -r * 0.78);
    ctx.quadraticCurveTo(lado * r * 0.74, -r * 1.25, lado * r * 0.64, -r * 1.6);
    ctx.stroke();
    ctx.strokeStyle = C.canela;
  }
  // a massa de cachos de trás
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (0.95 + (i / 11) * 1.1);
    circulo(ctx, Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.86 + r * 0.06, r * 0.33, C.renanCabelo);
  }
  // o rosto
  circulo(ctx, 0, r * 0.08, r * 0.9, C.renanPele);
  ctx.globalAlpha = 0.18;
  elipse(ctx, r * 0.35, r * 0.25, r * 0.5, r * 0.6, '#b07a5a');
  ctx.globalAlpha = 1;
  // a franja de cachinhos caindo na testa
  for (let i = 0; i < 7; i++) {
    const fx = -r * 0.66 + i * r * 0.22;
    circulo(ctx, fx, -r * 0.58 + Math.abs(i - 3) * r * 0.05 + (i % 2) * r * 0.06, r * 0.22, C.renanCabelo);
  }
  for (let i = 0; i < 4; i++) circulo(ctx, -r * 0.5 + i * r * 0.32, -r * 0.7, r * 0.08, C.renanCabeloClaro);
  // a tiara: o arco e as orelhinhas de rena
  ctx.strokeStyle = '#6d3f2a';
  ctx.lineWidth = r * 0.08;
  ctx.beginPath();
  ctx.arc(0, -r * 0.05, r * 0.86, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  for (const lado of [-1, 1]) {
    elipse(ctx, lado * r * 0.86, -r * 0.62, r * 0.28, r * 0.14, C.canela, lado * -0.55);
    elipse(ctx, lado * r * 0.86, -r * 0.62, r * 0.18, r * 0.07, C.orelhaDentro, lado * -0.55);
  }
  // o lacinho vermelho do lado da tiara
  for (const lado of [-1, 1]) elipse(ctx, r * 0.58 + lado * r * 0.13, -r * 0.86, r * 0.13, r * 0.08, C.cereja, lado * 0.5);
  circulo(ctx, r * 0.58, -r * 0.86, r * 0.06, C.cerejaEscura);
  carinha(ctx, 0, r * 0.12, r * 0.86, 0.19);
  ctx.restore();
}

/** 7b. a cabeça do Ari, encostada no ombro do Renan: os cachos castanhos, o rosto e a touquinha da estrela */
function cabecaDoAri(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, giro: number, t: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  // a massa de cachos, volumosa, caindo até os ombros
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (0.78 + (i / 15) * 1.44);
    const rr = r * (1.06 + (i % 2) * 0.08);
    circulo(ctx, Math.cos(a) * rr, Math.sin(a) * rr * 0.92 + r * 0.24, r * 0.4, i % 3 ? C.ariCabelo : C.ariCabeloEscuro);
  }
  for (const lado of [-1, 1]) {
    circulo(ctx, lado * r * 0.98, r * 0.62, r * 0.34, C.ariCabelo);
    circulo(ctx, lado * r * 0.86, r * 0.9, r * 0.28, C.ariCabeloEscuro);
  }
  // o rosto
  circulo(ctx, 0, r * 0.1, r * 0.88, C.ariPele);
  ctx.globalAlpha = 0.16;
  elipse(ctx, r * 0.35, r * 0.28, r * 0.5, r * 0.58, '#c08a6a');
  ctx.globalAlpha = 1;
  // os cachos da frente, saindo de baixo da touca
  for (let i = 0; i < 7; i++) {
    circulo(ctx, -r * 0.7 + i * r * 0.235, -r * 0.5 + Math.abs(i - 3) * r * 0.07, r * 0.21, i % 2 ? C.ariCabelo : C.ariCabeloClaro);
  }
  carinha(ctx, 0, r * 0.14, r * 0.84, 0.17);
  // a touquinha da estrela: o cone caindo para o lado, a barra de pelúcia, o pompom e a estrela dourada
  ctx.fillStyle = C.cereja;
  ctx.beginPath();
  ctx.moveTo(-r * 0.86, -r * 0.58);
  ctx.quadraticCurveTo(-r * 0.4, -r * 1.75, r * 0.5, -r * 1.55);
  ctx.quadraticCurveTo(r * 1.05, -r * 1.42, r * 1.22, -r * 0.92);
  ctx.quadraticCurveTo(r * 0.95, -r * 1.1, r * 0.86, -r * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C.cerejaEscura;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(r * 0.2, -r * 1.2);
  ctx.quadraticCurveTo(r * 0.85, -r * 1.3, r * 1.15, -r * 0.95);
  ctx.quadraticCurveTo(r * 0.8, -r * 1.05, r * 0.55, -r * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // o pompom, balançando um tiquinho
  const bp = Math.sin(t * 1.6) * r * 0.03;
  circulo(ctx, r * 1.24 + bp, -r * 0.84, r * 0.22, C.marfim);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    circulo(ctx, r * 1.24 + bp + Math.cos(a) * r * 0.16, -r * 0.84 + Math.sin(a) * r * 0.16, r * 0.1, C.marfim);
  }
  // a barra de pelúcia: uma fileira de bolotinhas
  for (let k = 0; k < 9; k++) {
    const u = k / 8;
    const bx = -r * 0.96 + u * r * 1.92;
    const by = -r * 0.6 - Math.sin(u * Math.PI) * r * 0.18;
    circulo(ctx, bx, by, r * 0.18, C.marfim);
  }
  for (let k = 0; k < 9; k++) {
    const u = k / 8;
    circulo(ctx, -r * 0.96 + u * r * 1.92 - r * 0.04, -r * 0.66 - Math.sin(u * Math.PI) * r * 0.18, r * 0.07, '#ffffff');
  }
  // a estrela dourada presa na touca
  estrela(ctx, -r * 0.18, -r * 1.12, r * 0.2, C.ouro, -0.2, C.ouroEscuro);
  ctx.restore();
}

/** 8. a caneca de chocolate quente na mão do Ari, com os marshmallows e o vapor subindo */
function caneca(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  // o vapor, três fios que sobem ondulando e somem
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const fase = (t * 0.45 + k / 3) % 1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * (1 - fase)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let s = 0; s <= 8; s++) {
      const sy = y - 10 - s * 3.4 - fase * 10;
      const sx = x - 5 + k * 5 + Math.sin(s * 0.9 + t * 2 + k) * 2.2;
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
  // a asa
  ctx.strokeStyle = C.caneca;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(x + 11, y + 5, 5.5, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // o corpo e o coraçãozinho pintado
  caixa(ctx, x - 11, y - 6, 22, 24, 5, C.caneca);
  caixa(ctx, x + 5, y - 6, 6, 24, 3, C.canecaSombra);
  ctx.fillStyle = '#e0526a';
  ctx.beginPath();
  ctx.moveTo(x - 2, y + 10);
  ctx.bezierCurveTo(x - 9, y + 4, x - 5, y - 1, x - 2, y + 3);
  ctx.bezierCurveTo(x + 1, y - 1, x + 5, y + 4, x - 2, y + 10);
  ctx.fill();
  // a boca, o chocolate e os marshmallows
  elipse(ctx, x, y - 6, 11, 3.6, C.canecaSombra);
  elipse(ctx, x, y - 5.6, 9.4, 2.8, C.chocolate);
  caixa(ctx, x - 6, y - 8.5, 4.6, 4, 1.2, C.marshmallow);
  caixa(ctx, x + 1, y - 8, 4.4, 3.6, 1.2, C.marshmallow);
  // as mãos segurando (na manga cereja)
  elipse(ctx, x - 12, y + 8, 6.5, 7.5, C.ariPele, 0.2);
  elipse(ctx, x + 12, y + 10, 5.5, 6.5, C.ariPele, -0.2);
}

/** 9. a manta xadrez da ceia, no colo dos dois, caindo por cima do sofá, com a franja */
function manta(ctx: CanvasRenderingContext2D): void {
  const TOPO = 300;
  const borda = (x: number): number => TOPO + Math.sin(x * 0.045) * 6 + Math.sin(x * 0.11 + 1) * 2.5;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-10, 410);
  for (let x = -10; x <= 310; x += 5) ctx.lineTo(x, borda(x));
  ctx.lineTo(310, 410);
  ctx.closePath();
  ctx.fillStyle = C.manta;
  ctx.fill();
  ctx.clip();
  // o xadrez: as faixas verdes largas e os fios creme, nos dois sentidos (a manta caindo um tico torta)
  ctx.translate(150, 350);
  ctx.rotate(-0.04);
  ctx.translate(-150, -350);
  ctx.globalAlpha = 0.72;
  for (let x = -40; x < 340; x += 46) {
    ctx.fillStyle = C.mantaVerde;
    ctx.fillRect(x, 280, 14, 140);
  }
  for (let y = 300; y < 420; y += 40) {
    ctx.fillStyle = C.mantaVerde;
    ctx.fillRect(-40, y, 380, 12);
  }
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = C.mantaLinha;
  for (let x = -40; x < 340; x += 46) ctx.fillRect(x + 24, 280, 1.6, 140);
  for (let y = 300; y < 420; y += 40) ctx.fillRect(-40, y + 22, 380, 1.6);
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = C.mantaEscura;
  for (let x = -40; x < 340; x += 46) ctx.fillRect(x + 32, 280, 4, 140);
  ctx.globalAlpha = 1;
  ctx.restore();
  // as dobras: sombras macias descendo do colo
  ctx.globalAlpha = 0.28;
  for (const [x, l] of [[62, 18], [150, 26], [238, 20]] as const) {
    const d = ctx.createLinearGradient(x - l, 0, x + l, 0);
    d.addColorStop(0, 'rgba(40, 8, 16, 0)');
    d.addColorStop(0.5, 'rgba(40, 8, 16, 1)');
    d.addColorStop(1, 'rgba(40, 8, 16, 0)');
    ctx.fillStyle = d;
    ctx.beginPath();
    ctx.moveTo(x - l * 0.3, borda(x) + 6);
    ctx.quadraticCurveTo(x + l * 0.3, 350, x - l * 0.2, 400);
    ctx.lineTo(x + l, 400);
    ctx.quadraticCurveTo(x + l * 0.8, 350, x + l * 0.3, borda(x) + 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // a beirada de cima, com a luz pegando
  ctx.strokeStyle = 'rgba(255, 170, 150, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = -10; x <= 310; x += 5) {
    if (x === -10) ctx.moveTo(x, borda(x) + 1);
    else ctx.lineTo(x, borda(x) + 1);
  }
  ctx.stroke();
  // a franja caindo pelos braços do sofá
  ctx.strokeStyle = C.franja;
  ctx.lineWidth = 1.6;
  for (const x0 of [4, 284]) {
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.moveTo(x0 + k * 2, 350 + k * 3);
      ctx.lineTo(x0 + k * 2 + Math.sin(k) * 1.5, 362 + k * 3);
      ctx.stroke();
    }
  }
}

/** 10. o Pelusa dormindo enrolado na manta, no meio dos dois, respirando */
function pelusa(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const resp = 1 + Math.sin(t * 1.8) * 0.025;
  // a sombrinha na manta
  ctx.globalAlpha = 0.35;
  elipse(ctx, x + 2, y + 14, 34, 7, '#3a0c16');
  ctx.globalAlpha = 1;
  // o corpo em pãozinho, a mancha cinza nas costas e o rabo dando a volta
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, resp);
  elipse(ctx, 0, 0, 32, 17, C.pelusaSombra);
  elipse(ctx, -1, -2, 30, 15.5, C.pelusa);
  elipse(ctx, 6, -8, 14, 7, C.pelusaCinza, 0.15);
  ctx.restore();
  ctx.strokeStyle = C.pelusaCinza;
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 4);
  ctx.quadraticCurveTo(x + 12, y + 18, x - 18, y + 12);
  ctx.stroke();
  ctx.strokeStyle = C.pelusa;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 13.5);
  ctx.lineTo(x - 20, y + 11);
  ctx.stroke();
  // a cabeça deitada nas patinhas, de olhos fechados
  const hx = x - 20, hy = y - 2;
  for (const lado of [-1, 1]) {
    ctx.fillStyle = C.pelusa;
    ctx.beginPath();
    ctx.moveTo(hx + lado * 4 - 6, hy - 8);
    ctx.lineTo(hx + lado * 10 - 6, hy - 19);
    ctx.lineTo(hx + lado * 13 - 6, hy - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.pelusaOrelha;
    ctx.beginPath();
    ctx.moveTo(hx + lado * 6 - 6, hy - 8);
    ctx.lineTo(hx + lado * 10 - 6, hy - 15);
    ctx.lineTo(hx + lado * 11.5 - 6, hy - 7);
    ctx.closePath();
    ctx.fill();
  }
  elipse(ctx, hx - 6, hy, 14, 11.5, C.pelusa);
  elipse(ctx, hx - 4, hy - 6, 5, 3.5, C.pelusaCinza, -0.3);
  elipse(ctx, hx - 4, hy + 10, 9, 4, C.pelusa);
  ctx.strokeStyle = C.traco;
  ctx.lineWidth = 1.1;
  for (const lado of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(hx - 6 + lado * 5, hy + 1, 2.4, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  circulo(ctx, hx - 6, hy + 4.5, 1.4, C.pelusaOrelha);
  // o bigode
  ctx.strokeStyle = 'rgba(120, 110, 100, 0.6)';
  ctx.lineWidth = 0.6;
  for (const lado of [-1, 1]) {
    for (const k of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx - 6 + lado * 4, hy + 5 + k);
      ctx.lineTo(hx - 6 + lado * 13, hy + 4 + k * 2.5);
      ctx.stroke();
    }
  }
  // o "z" do sono, subindo e sumindo
  const z = (t * 0.35) % 1;
  ctx.globalAlpha = Math.sin(z * Math.PI) * 0.8;
  ctx.fillStyle = '#fff4e6';
  ctx.font = `bold ${7 + z * 5}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('z', hx - 12 - z * 6, hy - 18 - z * 22);
  ctx.globalAlpha = 1;
}

/** 11. a mesinha de centro na frente, com os biscoitos de gengibre no pratinho e o copo de leite */
function mesinha(ctx: CanvasRenderingContext2D): void {
  const g = ctx.createLinearGradient(0, 368, 0, 400);
  g.addColorStop(0, C.mesinhaClara);
  g.addColorStop(1, C.mesinhaEscura);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(150, 368);
  ctx.lineTo(310, 362);
  ctx.lineTo(310, 400);
  ctx.lineTo(160, 400);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(80, 45, 25, 0.5)';
  ctx.lineWidth = 0.8;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.moveTo(160, 376 + k * 7);
    ctx.quadraticCurveTo(230, 372 + k * 7, 310, 371 + k * 7);
    ctx.stroke();
  }
  // o pratinho com dois biscoitos (o bonequinho e a estrela) e o copo de leite
  elipse(ctx, 176, 380, 24, 6.5, '#d8ccbc');
  elipse(ctx, 176, 379, 22, 5.6, C.prato);
  // o bonequinho de gengibre
  const bx = 168, by = 374;
  circulo(ctx, bx, by - 6, 4, C.biscoito);
  ctx.strokeStyle = C.biscoito;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx, by - 3);
  ctx.lineTo(bx, by + 3);
  ctx.moveTo(bx - 5, by - 1);
  ctx.lineTo(bx + 5, by - 1);
  ctx.moveTo(bx, by + 3);
  ctx.lineTo(bx - 3, by + 7);
  ctx.moveTo(bx, by + 3);
  ctx.lineTo(bx + 3, by + 7);
  ctx.stroke();
  circulo(ctx, bx - 1.3, by - 6.5, 0.7, C.traco);
  circulo(ctx, bx + 1.3, by - 6.5, 0.7, C.traco);
  circulo(ctx, bx, by, 0.8, C.biscoitoGlace);
  estrela(ctx, 185, 377, 6, C.biscoito, 0.3);
  estrela(ctx, 185, 377, 3.4, C.biscoitoGlace, 0.3);
  estrela(ctx, 185, 377, 2.4, C.biscoito, 0.3);
  // o copo de leite
  caixa(ctx, 200, 354, 15, 25, 3, C.copo);
  caixa(ctx, 201.5, 360, 12, 18, 2, C.leite);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.fillRect(203, 357, 2, 20);
}

/** 12. a data no canto, como câmera de verdade, laranja e um tico borrada */
function data(ctx: CanvasRenderingContext2D): void {
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px "Courier New", ui-monospace, monospace';
  ctx.fillStyle = 'rgba(255, 140, 50, 0.35)';
  ctx.fillText("25 12 '26", 285.6, 391.6);
  ctx.fillStyle = C.data;
  ctx.fillText("25 12 '26", 285, 391);
}

/**
 * A pintura inteira, de trás para a frente.
 */
export function pintarNossaFotoDeNatal(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  ctx.save();
  ctx.scale(w / 300, h / 400);
  ctx.lineJoin = 'round';
  parede(ctx, t);
  janela(ctx, t);
  arvore(ctx, t);
  sofa(ctx);
  // os dois, de trás para a frente: o corpo do Renan, o do Ari, o braço dele em volta, a cabeça dele e, por cima, a
  // cabeça do Ari encostada no ombro
  const XA = 108, XR = 194;
  corpoDoRenan(ctx, XR);
  corpoDoAri(ctx, XA, t);
  abraco(ctx, XA, XR);
  cabecaDoRenan(ctx, XR + 4, 168, 46, -0.07);
  cabecaDoAri(ctx, XA + 14, 180, 46, 0.16, t);
  manta(ctx);
  caneca(ctx, XA - 26, 292, t);
  pelusa(ctx, 164, 322, t);
  mesinha(ctx);

  // o acabamento: o banho morno da sala de noite e a vinheta
  ctx.fillStyle = 'rgba(255, 170, 100, 0.06)';
  ctx.fillRect(0, 0, 300, 400);
  const vin = ctx.createRadialGradient(150, 210, 120, 150, 210, 290);
  vin.addColorStop(0, 'rgba(10, 4, 16, 0)');
  vin.addColorStop(1, 'rgba(10, 4, 16, 0.55)');
  ctx.fillStyle = vin;
  ctx.fillRect(0, 0, 300, 400);
  data(ctx);

  // o flash: estoura no t = 0 e some em 0,9 s
  if (t < 0.9) {
    ctx.fillStyle = `rgba(255, 252, 244, ${(1 - t / 0.9) ** 2})`;
    ctx.fillRect(0, 0, 300, 400);
  }
  ctx.restore();
}

/** a memória do quadro: destravada pela foto dos dois na última noite (`fimDoNatal.ts`) */
export const nossaFotoDeNatal: MemoriaPintada = {
  id: 'nosso-primeiro-natal',
  titulo: 'Nosso primeiro Natal',
  lugar: 'Sofá da sala, na noite do dia 25',
  // (sem "o primeiro de muitos": a frase é do cartão do Renan, e é lá que ela tem que chegar inteira)
  legenda: 'De roupa de Natal, de manta e de Pelusa no colo, com a árvore piscando atrás.',
  proporcao: 3 / 4,
  trava: FOTO_DOS_DOIS,
  pintar: pintarNossaFotoDeNatal,
};
