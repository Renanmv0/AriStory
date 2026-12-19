import type { MemoriaPintada } from '../../world/memoriasData';

/*
 * AS CARTINHAS DA ÁRVORE DOS DESEJOS (a ceia de Natal, docs/NATAL.md §1.9; pedido do Renan, 2026-12-19: "várias
 * cartinhas de vários personagens que podemos clicar para olhar mais de perto, daí ela apareceria na tela, cada um
 * com uma letra que faça sentido com sua personalidade").
 *
 * Cada cartinha é uma FICHA: quem escreveu, a LETRA (uma fonte de mão do Google Fonts, pedida no `index.html` e
 * baixada só quando a cartinha abre — a primeira leitura espera por ela, `carregarALetra`), o papel, a tinta, o texto,
 * a assinatura e o desenhinho do canto. A mesma ficha pinta a cartinha grande na tela (`cartaNaTela`, o painel do
 * `g.lerCarta`) e a miniatura pendurada na árvore (`miniaturaDaCartinha`, no atlas do `world/natal/arvoreDosDesejos.ts`).
 *
 * O Walter só late (as invariantes do CLAUDE.md) e o Pelusa é gato: as cartinhas deles são patinhas e "Au!", e quem
 * traduz é a dupla, na reação. Os textos são do Claude, PROVISÓRIOS até o Renan trocar.
 */

/** quem reage depois de ler: o Ari ou o Renan (no Natal o rótulo é fixo: CLAUDE.md) */
export type QuemReage = 'A' | 'R';

export interface Cartinha {
  id: string;
  /** "do Mano", "da Estella": o título é "Cartinha" + isto */
  de: string;
  /** a família da fonte (como no CSS) e o peso */
  fonte: string;
  peso?: number;
  /** o tamanho da letra do texto, no desenho de 600 × 800 (a conta encolhe se não couber) */
  tamanho: number;
  /** a altura da linha, em vezes o tamanho */
  entrelinha?: number;
  /** o papel e a tinta (CSS) */
  papel: string;
  tinta: string;
  /** a cor de enfeite do papel (a borda, o desenho) */
  enfeite: string;
  /** os parágrafos (a quebra de linha é da conta) */
  texto: readonly string[];
  assinatura: string;
  /** a letra toda em MAIÚSCULA (o Mano, a Sol) */
  caixaAlta?: boolean;
  /** o texto entortado (rad): a pressa do Noel e do Tatá */
  torto?: number;
  /** o papel por baixo do texto (a pauta do caderno, o formulário do Capy, o bilhete do Cookie) */
  fundo?(c: CanvasRenderingContext2D): void;
  /** o desenhinho, por cima de tudo (no desenho de 600 × 800) */
  desenho(c: CanvasRenderingContext2D): void;
  /** a cor do papel na árvore (o mesmo do `papel`, em número) */
  corNaArvore: number;
  /** o que a dupla diz depois de ler */
  reacao: ReadonlyArray<readonly [QuemReage, string]>;
}

// ------------------------------------------------------------------ desenhinhos (no desenho de 600 × 800)

const TAU = Math.PI * 2;
function estrela(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string, giro = 0): void {
  c.save(); c.translate(x, y); c.rotate(giro); c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath(); c.fillStyle = cor; c.fill(); c.restore();
}
function coracao(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string): void {
  c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, r * 0.35);
  c.bezierCurveTo(-r * 1.1, -r * 0.45, -r * 0.45, -r * 1.15, 0, -r * 0.45);
  c.bezierCurveTo(r * 0.45, -r * 1.15, r * 1.1, -r * 0.45, 0, r * 0.35);
  c.fillStyle = cor; c.fill(); c.restore();
}
function pata(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string, giro = 0): void {
  c.save(); c.translate(x, y); c.rotate(giro); c.fillStyle = cor;
  c.beginPath(); c.ellipse(0, r * 0.25, r * 0.62, r * 0.5, 0, 0, TAU); c.fill();
  for (const [dx, dy] of [[-0.62, -0.42], [-0.22, -0.78], [0.22, -0.78], [0.62, -0.42]]) {
    c.beginPath(); c.ellipse(dx * r, dy * r, r * 0.22, r * 0.27, 0, 0, TAU); c.fill();
  }
  c.restore();
}
function floco(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string): void {
  c.save(); c.translate(x, y); c.strokeStyle = cor; c.lineWidth = Math.max(2, r * 0.12); c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r);
    c.moveTo(0, -r * 0.55); c.lineTo(-r * 0.22, -r * 0.75); c.moveTo(0, -r * 0.55); c.lineTo(r * 0.22, -r * 0.75); c.stroke();
  }
  c.restore();
}
function circulo(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string): void {
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = cor; c.fill();
}
/** a borda de linha (dupla, tracejada) */
function borda(c: CanvasRenderingContext2D, cor: string, tracejo: number[] = [], recuo = 22, grossura = 3): void {
  c.save(); c.strokeStyle = cor; c.lineWidth = grossura; c.setLineDash(tracejo);
  c.strokeRect(recuo, recuo, 600 - recuo * 2, 800 - recuo * 2); c.restore();
}

// ------------------------------------------------------------------ as cartinhas

export const CARTINHAS: readonly Cartinha[] = [
  {
    id: 'mano', de: 'do Mano', fonte: 'Bangers', tamanho: 50, entrelinha: 1.18, caixaAlta: true,
    papel: '#fff1dc', tinta: '#5b3424', enfeite: '#e9a1b8', corNaArvore: 0xfff1dc,
    texto: ['EU VOU QUERER…', 'um 2027 com um sabor novo de sorvete todo mês!', 'E vocês dois provando primeiro. SEMPRE.'],
    assinatura: '— MANO',
    fundo(c) { for (let x = 0; x < 600; x += 46) { c.fillStyle = 'rgba(233,161,184,.16)'; c.fillRect(x, 0, 23, 800); } },
    desenho(c) {
      // a casquinha de três bolas
      c.save(); c.translate(470, 640);
      c.beginPath(); c.moveTo(-42, -10); c.lineTo(42, -10); c.lineTo(0, 110); c.closePath(); c.fillStyle = '#d8a15e'; c.fill();
      c.strokeStyle = '#a8743c'; c.lineWidth = 3;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 18 - 20, -10); c.lineTo(i * 9 + 10, 80); c.stroke(); }
      circulo(c, -24, -34, 34, '#f4b9c9'); circulo(c, 26, -34, 34, '#7b4a32'); circulo(c, 0, -80, 36, '#fff3d6');
      for (const [x, y, cor] of [[-30, -40, '#ff6f8f'], [20, -50, '#ffd86e'], [4, -92, '#7fc8e8'], [-8, -66, '#9fd17a']] as const) {
        c.fillStyle = cor; c.fillRect(x, y, 10, 4);
      }
      c.restore();
    },
    reacao: [['R', 'Um sabor novo todo mês… e a gente de cobaia. Topo na hora!']],
  },
  {
    id: 'cookie', de: 'do Cookie', fonte: 'Fredoka', peso: 500, tamanho: 40,
    papel: '#ffe9ef', tinta: '#8c4a63', enfeite: '#e7849f', corNaArvore: 0xffe9ef,
    texto: ['Oi, bebitos… não se assustem, sou só eu.', 'Desejo que a roda gigante nunca pare de girar, e que vocês dois andem nela até enjoar (de mentirinha).'],
    assinatura: 'Com carinho, Cookie',
    fundo(c) {
      // o bilhete da roda: as bordas picotadas e o canhoto
      c.fillStyle = '#ffd3df'; c.fillRect(0, 610, 600, 190);
      c.fillStyle = '#ffe9ef';
      for (let x = 10; x < 600; x += 28) circulo(c, x, 610, 7, '#fff8fa');
      c.fillStyle = '#c86a86'; c.font = '700 26px Nunito, sans-serif'; c.fillText('ADMITE 2 · RODA GIGANTE', 40, 690);
    },
    desenho(c) {
      c.save(); c.translate(480, 715); c.strokeStyle = '#c86a86'; c.lineWidth = 4;
      c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.stroke();
      for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); c.stroke(); circulo(c, Math.cos(a) * 50, Math.sin(a) * 50, 8, '#fff'); }
      c.restore();
    },
    reacao: [['A', 'Andar na roda até enjoar de mentirinha… Que fofo, Cookie.']],
  },
  {
    id: 'estella', de: 'da Estella', fonte: 'Dancing Script', peso: 600, tamanho: 44,
    papel: '#fbf3ea', tinta: '#7a2f45', enfeite: '#c79a62', corNaArvore: 0xfbf3ea,
    texto: ['Queridos,', 'que o ano que vem seja costurado com linha forte e ponto miúdo: nada se desfaz.', 'E muitas provas no espelho do mezanino!'],
    assinatura: 'Estella',
    fundo(c) { borda(c, '#c79a62', [14, 10], 26, 3); },
    desenho(c) {
      // a agulha com a linha dando um laço, e o botão
      c.save(); c.translate(455, 660); c.rotate(-0.6);
      c.fillStyle = '#9aa7ad'; c.fillRect(-4, -70, 8, 120); c.beginPath(); c.moveTo(-4, 50); c.lineTo(0, 74); c.lineTo(4, 50); c.fill();
      c.strokeStyle = '#fbf3ea'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -55, 2, 8, 0, 0, TAU); c.stroke();
      c.restore();
      c.strokeStyle = '#7a2f45'; c.lineWidth = 3; c.beginPath(); c.moveTo(418, 610);
      c.bezierCurveTo(360, 560, 330, 700, 390, 720); c.bezierCurveTo(450, 740, 380, 660, 330, 740); c.stroke();
      circulo(c, 520, 735, 26, '#e6c7a0'); for (const [x, y] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) circulo(c, 520 + x, 735 + y, 4, '#7a2f45');
    },
    reacao: [['A', 'Linha forte e ponto miúdo… até o desejo dela é bem costurado.']],
  },
  {
    id: 'jeanluc', de: 'do Jean-Luc', fonte: 'Parisienne', tamanho: 46,
    papel: '#f4f6ff', tinta: '#1f3f8f', enfeite: '#d33b4a', corNaArvore: 0xf4f6ff,
    texto: ['Mes amis,', 'mon souhait: um lago congelado o ano inteiro, um público à minha altura…', 'e uma revanche no ping pong.'],
    assinatura: 'Bisous, Jean-Luc',
    fundo(c) {
      for (const [x, cor] of [[0, '#2a4fb0'], [200, '#ffffff'], [400, '#d33b4a']] as const) { c.fillStyle = cor; c.fillRect(x, 0, 200, 16); c.fillRect(x, 784, 200, 16); }
    },
    desenho(c) {
      // a raquete e a bolinha
      c.save(); c.translate(470, 660); c.rotate(0.5);
      c.fillStyle = '#c0392b'; c.beginPath(); c.ellipse(0, -30, 48, 54, 0, 0, TAU); c.fill();
      c.fillStyle = '#8a5a34'; c.fillRect(-11, 20, 22, 64);
      c.restore(); circulo(c, 395, 600, 14, '#ffffff'); c.strokeStyle = '#1f3f8f'; c.lineWidth = 2; c.beginPath(); c.arc(395, 600, 14, 0, TAU); c.stroke();
    },
    reacao: [['R', 'Ele pediu revanche no ping pong… numa árvore dos desejos. Clássico.']],
  },
  {
    id: 'josefina', de: 'da Josefina', fonte: 'Handlee', tamanho: 40,
    papel: '#f1e7cf', tinta: '#3f6a3c', enfeite: '#e2b23a', corNaArvore: 0xf1e7cf,
    texto: ['Meus amores,', 'que cada sementinha que vocês plantarem vire flor,', 'e que as pragas do jardim tirem férias bem compridas.'],
    assinatura: 'Um abraço lento e apertado, Josefina',
    fundo(c) { for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(150,110,60,${0.04 + (i % 5) * 0.012})`; circulo(c, (i * 97) % 600, (i * 53) % 800, 3 + (i % 4), c.fillStyle as string); } },
    desenho(c) {
      // o girassol
      c.save(); c.translate(480, 640);
      c.strokeStyle = '#4f8a3f'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-10, 70, 6, 130); c.stroke();
      for (let i = 0; i < 14; i++) { c.save(); c.rotate((i * TAU) / 14); c.fillStyle = '#f3c63c'; c.beginPath(); c.ellipse(0, -40, 12, 24, 0, 0, TAU); c.fill(); c.restore(); }
      circulo(c, 0, 0, 26, '#7a4a25'); c.restore();
    },
    reacao: [['A', 'Um abraço lento e apertado. É exatamente o abraço da Josefina.']],
  },
  {
    id: 'noel', de: 'do Noel', fonte: 'Rock Salt', tamanho: 30, entrelinha: 1.75, torto: -0.04,
    papel: '#fff5e0', tinta: '#d3611b', enfeite: '#f07a8a', corNaArvore: 0xfff5e0,
    texto: ['Quero um 2027 sem esquecer o gelo!!!', 'e suco de morango pra todo mundo!!', '(desculpa a mancha)'],
    assinatura: 'Noel, correndo',
    fundo(c) {
      // a mancha de suco de morango
      c.fillStyle = 'rgba(240,122,138,.35)'; c.beginPath(); c.ellipse(430, 250, 70, 52, 0.3, 0, TAU); c.fill();
      for (const [x, y, r] of [[340, 200, 10], [510, 190, 8], [470, 330, 12], [360, 320, 6]]) circulo(c, x, y, r, 'rgba(240,122,138,.35)');
    },
    desenho(c) {
      // o copo de suco com o canudo
      c.save(); c.translate(470, 650);
      c.fillStyle = '#f2788a'; c.beginPath(); c.moveTo(-40, -50); c.lineTo(40, -50); c.lineTo(30, 70); c.lineTo(-30, 70); c.closePath(); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = '#4fa3c7'; c.lineWidth = 8; c.beginPath(); c.moveTo(10, -50); c.lineTo(30, -110); c.lineTo(55, -115); c.stroke();
      circulo(c, -14, -60, 16, '#e23d5a'); c.restore();
    },
    reacao: [['R', 'Tem uma mancha de suco de morango bem no meio. Ele avisou.']],
  },
  {
    id: 'capy', de: 'do Capy', fonte: 'Special Elite', tamanho: 31, entrelinha: 1.5,
    papel: '#f7f4ea', tinta: '#2b3440', enfeite: '#e25b45', corNaArvore: 0xf7f4ea,
    texto: ['RELATÓRIO DE DESEJOS', '1. Piscina aquecida o ano inteiro.', '2. Ninguém correndo na borda.', '3. Mais passeios de moto (de capacete).'],
    assinatura: 'Capy, segurança. Segurança não tira folga.',
    fundo(c) {
      c.fillStyle = '#e25b45'; c.fillRect(0, 0, 600, 70);
      c.fillStyle = '#ffffff'; c.font = '700 28px Nunito, sans-serif'; c.fillText('CLUBE · SALVA-VIDAS', 40, 46);
      c.strokeStyle = 'rgba(43,52,64,.18)'; c.lineWidth = 2; for (let y = 150; y < 760; y += 46) { c.beginPath(); c.moveTo(40, y); c.lineTo(560, y); c.stroke(); }
    },
    desenho(c) {
      // a boia
      c.save(); c.translate(480, 690); c.lineWidth = 26;
      for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? '#ffffff' : '#e25b45'; c.beginPath(); c.arc(0, 0, 50, (i * TAU) / 4, ((i + 1) * TAU) / 4); c.stroke(); }
      c.restore();
    },
    reacao: [['A', 'Até o desejo do Capy vem em forma de relatório.']],
  },
  {
    id: 'gina', de: 'da Gina', fonte: 'Patrick Hand', tamanho: 44,
    papel: '#fffbe9', tinta: '#2f5e47', enfeite: '#c8902f', corNaArvore: 0xfffbe9,
    texto: ['Desejo um portão cheio de gente querida entrando, e ninguém esquecendo a carteirinha.', 'Vocês dois: passe livre pra sempre.'],
    assinatura: 'Com carinho, Gina',
    fundo(c) { borda(c, '#2f5e47', [], 20, 3); borda(c, '#c8902f', [], 30, 1); },
    desenho(c) {
      // o carimbo
      c.save(); c.translate(450, 660); c.rotate(-0.22); c.strokeStyle = 'rgba(190,60,70,.85)'; c.lineWidth = 6;
      c.strokeRect(-110, -44, 220, 88); c.fillStyle = 'rgba(190,60,70,.85)'; c.font = '700 30px Nunito, sans-serif'; c.textAlign = 'center';
      c.fillText('PASSE LIVRE', 0, 12); c.restore();
    },
    reacao: [['R', 'Passe livre pra sempre! Vou guardar essa cartinha junto com a carteirinha.']],
  },
  {
    id: 'walter', de: 'do Walter', fonte: 'Chewy', tamanho: 74, entrelinha: 1.2,
    papel: '#fff3e6', tinta: '#8a4b2b', enfeite: '#e0794a', corNaArvore: 0xfff3e6,
    texto: ['Au!', 'Au, au!', 'Auuu…'],
    assinatura: '🐾',
    desenho(c) {
      for (let i = 0; i < 7; i++) pata(c, 120 + i * 62, 600 + Math.sin(i * 1.3) * 30, 22, 'rgba(138,75,43,.8)', 0.3 * Math.sin(i));
      // o osso
      c.save(); c.translate(430, 300); c.rotate(-0.4); c.fillStyle = '#f5e2c4'; c.strokeStyle = '#8a4b2b'; c.lineWidth = 4;
      c.fillRect(-70, -14, 140, 28); c.strokeRect(-70, -14, 140, 28);
      for (const x of [-70, 70]) for (const y of [-16, 16]) { c.beginPath(); c.arc(x, y, 20, 0, TAU); c.fill(); c.stroke(); }
      c.restore();
    },
    reacao: [['A', 'Ele desejou… um osso do tamanho dele, eu acho.'], ['R', 'Ou que todo mundo ganhe um. É o Walter.']],
  },
  {
    id: 'pelusa', de: 'do Pelusa', fonte: 'Chewy', tamanho: 60,
    papel: '#eef4fb', tinta: '#6b7f96', enfeite: '#9fb6cc', corNaArvore: 0xeef4fb,
    texto: ['…'],
    assinatura: '',
    desenho(c) {
      // as patinhas atravessando o papel, o floco de feltro da janela e um arranhão
      for (let i = 0; i < 6; i++) pata(c, 140 + i * 66, 720 - i * 95, 26, 'rgba(90,100,120,.75)', 0.5);
      floco(c, 420, 230, 70, '#9fc2e4');
      c.strokeStyle = 'rgba(107,127,150,.6)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(120 + i * 16, 200); c.lineTo(180 + i * 16, 330); c.stroke(); }
    },
    reacao: [['R', 'Só patinha e o floquinho da janela… O Pelusa pediu mais neve.'], ['A', 'Ou mais petisco. Com o Pelusa é sempre petisco.']],
  },
  {
    id: 'gatito', de: 'do Gatito', fonte: 'Schoolbell', tamanho: 38, entrelinha: 1.35,
    papel: '#fdfdf7', tinta: '#2c4c9c', enfeite: '#d64545', corNaArvore: 0xfdfdf7,
    texto: ['Queridos alunos,', 'meu desejo para 2027: que vocês continuem aprendendo com alegria, e que nenhuma vírgula fique fora do lugar.', 'Six seven!'],
    assinatura: 'Prof. Gatito',
    fundo(c) {
      c.strokeStyle = 'rgba(80,140,210,.35)'; c.lineWidth = 2;
      for (let y = 140; y < 790; y += 51) { c.beginPath(); c.moveTo(0, y); c.lineTo(600, y); c.stroke(); }
      c.strokeStyle = 'rgba(214,69,69,.55)'; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, 800); c.stroke();
    },
    desenho(c) {
      // a nota dez em caneta vermelha
      c.save(); c.translate(480, 690); c.rotate(-0.15); c.strokeStyle = '#d64545'; c.lineWidth = 5;
      c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.stroke();
      c.fillStyle = '#d64545'; c.font = '700 52px Schoolbell, cursive'; c.textAlign = 'center'; c.fillText('10', 0, 18);
      c.restore(); estrela(c, 400, 640, 18, '#f2b632');
    },
    reacao: [['A', 'Ele deu nota dez pra própria cartinha. Com caneta vermelha.']],
  },
  {
    id: 'tializ', de: 'da Tia Liz', fonte: 'Satisfy', tamanho: 44,
    papel: '#fff2e2', tinta: '#a13d2d', enfeite: '#f4c430', corNaArvore: 0xfff2e2,
    texto: ['¡Mis niños!', 'Que nunca falte arepa quentinha na mesa de vocês, nem abraço de mãe.', '¡Feliz Navidad!'],
    assinatura: 'Con cariño, Tía Liz',
    fundo(c) {
      // as oito estrelinhas em arco, como as da bandeira dela
      for (let i = 0; i < 8; i++) { const a = Math.PI * (0.15 + (0.7 * i) / 7); estrela(c, 300 - Math.cos(a) * 200, 96 - Math.sin(a) * 40, 10, '#f4c430'); }
    },
    desenho(c) {
      // a arepa
      c.save(); c.translate(480, 690);
      c.fillStyle = '#e8c27a'; c.beginPath(); c.ellipse(0, 0, 70, 46, 0, 0, TAU); c.fill();
      c.fillStyle = '#c99a4c'; for (const [x, y] of [[-30, -10], [10, 14], [30, -16], [-6, -24]]) circulo(c, x, y, 6, '#c99a4c');
      c.fillStyle = '#fff8e8'; c.beginPath(); c.ellipse(0, -4, 60, 10, 0, 0, Math.PI); c.fill();
      c.restore();
    },
    reacao: [['R', 'Arepa quentinha e abraço de mãe. Não tem desejo melhor.']],
  },
  {
    id: 'luna', de: 'da Luna', fonte: 'Indie Flower', tamanho: 35, entrelinha: 1.45,
    papel: '#f3efff', tinta: '#7d6aa8', enfeite: '#c9bdf0', corNaArvore: 0xf3efff,
    texto: ['…eu queria ter coragem de pedir isso em voz alta.', 'Mas aqui vai, bem baixinho:', 'que a gente continue amigo no ano que vem também.'],
    assinatura: 'Luna',
    desenho(c) {
      // a lua minguante, pequenininha, no canto
      circulo(c, 470, 670, 44, '#f6dd8a'); circulo(c, 492, 656, 40, '#f3efff');
      for (const [x, y] of [[400, 610], [530, 740], [420, 740]]) estrela(c, x, y, 8, '#c9bdf0');
    },
    reacao: [['A', 'Ela escreveu tão pequenininho… Luna, a gente já é amigo, viu?']],
  },
  {
    id: 'sol', de: 'da Sol', fonte: 'Chewy', tamanho: 52, entrelinha: 1.15, caixaAlta: true,
    papel: '#fff6c9', tinta: '#e0702a', enfeite: '#ffb72e', corNaArvore: 0xfff6c9,
    texto: ['OI! OI! OI!', 'DESEJO UM 2027 COM MUITO PULO, MUITA TORCIDA E OS GATITOS CAMPEÕES!!!'],
    assinatura: '— SOL',
    desenho(c) {
      c.save(); c.translate(470, 670); c.strokeStyle = '#ffb72e'; c.lineWidth = 8; c.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.beginPath(); c.moveTo(Math.cos(a) * 58, Math.sin(a) * 58); c.lineTo(Math.cos(a) * 82, Math.sin(a) * 82); c.stroke(); }
      circulo(c, 0, 0, 50, '#ffcf3a'); circulo(c, -16, -8, 6, '#7a4a25'); circulo(c, 16, -8, 6, '#7a4a25');
      c.strokeStyle = '#7a4a25'; c.lineWidth = 5; c.beginPath(); c.arc(0, 6, 20, 0.2, Math.PI - 0.2); c.stroke(); c.restore();
    },
    reacao: [['R', 'Dá pra ouvir essa cartinha daqui.']],
  },
  {
    id: 'estrella', de: 'da Estrella', fonte: 'Coming Soon', tamanho: 36,
    papel: '#fff0f6', tinta: '#b0487a', enfeite: '#f2b632', corNaArvore: 0xfff0f6,
    texto: ['Desejo uma estrelinha para cada dia bom de vocês ★', '(eu desenhei umas a mais, por garantia)'],
    assinatura: 'Estrella',
    desenho(c) {
      for (let i = 0; i < 30; i++) estrela(c, 40 + ((i * 137) % 520), 560 + ((i * 71) % 210), 8 + (i % 4) * 4, ['#f2b632', '#f48fb1', '#8fd3f4'][i % 3], i);
    },
    reacao: [['A', 'Ela desenhou umas trinta estrelas. Por garantia.']],
  },
  {
    id: 'flynn', de: 'do Flynn', fonte: 'Kaushan Script', tamanho: 42,
    papel: '#eef3ff', tinta: '#1d3f8a', enfeite: '#f2c230', corNaArvore: 0xeef3ff,
    texto: ['Meta pra 2027:', 'ganhar dos Dogões, correr mais rápido que o Bebito e treinar com vocês.', 'Valeu pela torcida!'],
    assinatura: 'Flynn #7',
    fundo(c) { c.fillStyle = '#f2c230'; c.fillRect(0, 0, 18, 800); c.fillStyle = '#1d3f8a'; c.fillRect(18, 0, 10, 800); },
    desenho(c) {
      // a bola de basquete
      c.save(); c.translate(480, 680); circulo(c, 0, 0, 60, '#e8823a');
      c.strokeStyle = '#5a2e14'; c.lineWidth = 4;
      c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.moveTo(-60, 0); c.lineTo(60, 0); c.moveTo(0, -60); c.lineTo(0, 60); c.stroke();
      c.beginPath(); c.arc(-78, 0, 50, -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(78, 0, 50, Math.PI - 0.9, Math.PI + 0.9); c.stroke();
      c.restore();
    },
    reacao: [['R', 'Mais rápido que o Bebito… eu vou fingir que não li.']],
  },
  {
    id: 'rocco', de: 'do Rocco', fonte: 'Permanent Marker', tamanho: 36, entrelinha: 1.35, torto: 0.03,
    papel: '#f2f2f2', tinta: '#b3262d', enfeite: '#7d7f86', corNaArvore: 0xf2f2f2,
    texto: ['Desejo que o Flynn treine bastante… senão não tem graça ganhar dele.', 'E que vocês torçam pros Dogões uma vez. Só uma.'],
    assinatura: 'AUUU — Rocco',
    desenho(c) {
      // o escudo dos Dogões
      c.save(); c.translate(475, 670);
      c.beginPath(); c.moveTo(-58, -64); c.lineTo(58, -64); c.lineTo(58, 10); c.quadraticCurveTo(0, 80, 0, 80); c.quadraticCurveTo(0, 80, -58, 10); c.closePath();
      c.fillStyle = '#b3262d'; c.fill(); c.strokeStyle = '#7d7f86'; c.lineWidth = 8; c.stroke();
      c.fillStyle = '#ffffff'; c.font = '700 46px "Permanent Marker", sans-serif'; c.textAlign = 'center'; c.fillText('D', 0, 14);
      c.restore();
    },
    reacao: [['A', '"Só uma vez." O Rocco é marrento até na árvore dos desejos.']],
  },
  {
    id: 'valentina', de: 'da Valentina', fonte: 'Great Vibes', tamanho: 50,
    papel: '#ffeef4', tinta: '#c2447b', enfeite: '#2c3f86', corNaArvore: 0xffeef4,
    texto: ['Queridos,', 'que 2027 seja o ano do look perfeito, da pose perfeita…', 'e de vocês dois na capa.'],
    assinatura: 'Beijinhos, Valentina',
    fundo(c) { borda(c, '#f4a6c4', [2, 8], 24, 4); },
    desenho(c) {
      // os óculos gatinho e uma pena rosa
      c.save(); c.translate(460, 660); c.strokeStyle = '#2c3f86'; c.lineWidth = 7;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 10, 0); c.quadraticCurveTo(s * 40, 30, s * 70, 0); c.quadraticCurveTo(s * 80, -30, s * 92, -32); c.quadraticCurveTo(s * 50, -24, s * 10, 0); c.stroke(); }
      c.restore();
      c.save(); c.translate(400, 745); c.rotate(-0.7); c.fillStyle = '#f48fb1'; c.beginPath(); c.ellipse(0, 0, 70, 18, 0, 0, TAU); c.fill(); c.restore();
      coracao(c, 540, 600, 22, '#c2447b');
    },
    reacao: [['R', 'Nós dois na capa? Já estou fazendo pose.']],
  },
  {
    id: 'tata', de: 'do Tatá', fonte: 'Reenie Beanie', tamanho: 52, entrelinha: 1.05, torto: 0.05,
    papel: '#f3e3c8', tinta: '#2d3a4a', enfeite: '#e2a13a', corNaArvore: 0xf3e3c8,
    texto: ['Desejo: entregas no prazo, nenhuma caixa amassada', 'e o Papita Delivery chegando rapidinho na casa de vocês!', 'ASSINA AQUI → ______'],
    assinatura: 'Tatá, entregando',
    fundo(c) { c.fillStyle = 'rgba(160,120,70,.18)'; for (let y = 0; y < 800; y += 30) c.fillRect(0, y, 600, 3); },
    desenho(c) {
      // a caixinha do Papita com o selo de entregue
      c.save(); c.translate(470, 680); c.fillStyle = '#c9934f'; c.fillRect(-60, -46, 120, 92);
      c.fillStyle = '#e4b46e'; c.fillRect(-60, -46, 120, 18); c.fillStyle = '#f0d9a8'; c.fillRect(-10, -46, 20, 92);
      c.rotate(-0.2); c.strokeStyle = '#3a8a4c'; c.lineWidth = 6; c.strokeRect(-70, -10, 140, 40);
      c.fillStyle = '#3a8a4c'; c.font = '700 26px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText('ENTREGUE ✓', 0, 19); c.restore();
    },
    reacao: [['A', 'Ele pediu pra gente assinar… Tá assinado, Tatá!']],
  },
];

// ------------------------------------------------------------------ a pintura

/** a letra da cartinha, no tamanho dado (o que vai no `ctx.font`) */
export const letraDa = (k: Cartinha, px: number): string => `${k.peso ?? 400} ${px}px "${k.fonte}", "Kalam", cursive`;

/** quebra o texto nas linhas que cabem em `largura` */
function quebrar(c: CanvasRenderingContext2D, texto: string, largura: number): string[] {
  const linhas: string[] = [];
  let atual = '';
  for (const palavra of texto.split(/\s+/)) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (atual && c.measureText(teste).width > largura) { linhas.push(atual); atual = palavra; } else atual = teste;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

/** a cartinha inteira no desenho de 600 × 800: o papel, o fundo, o texto que encolhe até caber, a assinatura e o desenho */
export function pintarCartinha(c: CanvasRenderingContext2D, k: Cartinha): void {
  c.fillStyle = k.papel; c.fillRect(0, 0, 600, 800);
  // a sombrinha de papel nas beiras
  const beira = c.createRadialGradient(300, 400, 260, 300, 400, 560);
  beira.addColorStop(0, 'rgba(0,0,0,0)'); beira.addColorStop(1, 'rgba(120,90,60,.13)');
  c.fillStyle = beira; c.fillRect(0, 0, 600, 800);
  k.fundo?.(c);
  const texto = k.texto.map((t) => (k.caixaAlta ? t.toUpperCase() : t));
  const largura = 600 - 2 * 62, topo = 120, fundo = 560;
  let px = k.tamanho;
  let blocos: string[][] = [];
  for (let tentativa = 0; tentativa < 14; tentativa++) {
    c.font = letraDa(k, px);
    blocos = texto.map((t) => quebrar(c, t, largura));
    const linhas = blocos.reduce((n, b) => n + b.length, 0) + (blocos.length - 1) * 0.45;
    if (linhas * px * (k.entrelinha ?? 1.3) <= fundo - topo) break;
    px *= 0.92;
  }
  c.save();
  c.translate(300, 400); c.rotate(k.torto ?? 0); c.translate(-300, -400);
  c.fillStyle = k.tinta; c.textBaseline = 'alphabetic'; c.font = letraDa(k, px);
  let y = topo + px;
  for (const bloco of blocos) {
    for (const linha of bloco) { c.fillText(linha, 62, y); y += px * (k.entrelinha ?? 1.3); }
    y += px * 0.45;
  }
  if (k.assinatura) {
    // a assinatura também quebra (a da Josefina e a do Capy passavam da beira)
    const pa = Math.min(k.tamanho, 46) * 0.95;
    c.font = letraDa(k, pa);
    c.textAlign = 'left';
    let ya = Math.min(y + 10, 600);
    for (const linha of quebrar(c, k.assinatura, largura)) { c.fillText(linha, 62, ya); ya += pa * (k.entrelinha ?? 1.3); }
  }
  c.restore();
  k.desenho(c);
}

/** a cartinha no painel do `g.lerCarta` (o mesmo do quadro de memórias) */
export function cartaNaTela(k: Cartinha): MemoriaPintada {
  return {
    id: `cartinha-${k.id}`,
    titulo: `Cartinha ${k.de}`,
    lugar: 'Árvore dos desejos · Ceia no Villa-Lobos',
    legenda: 'Pendurada na árvore dos desejos da ceia.',
    proporcao: 0.75,
    pintar(ctx, w, h) {
      ctx.save(); ctx.scale(w / 600, h / 800); pintarCartinha(ctx, k); ctx.restore();
    },
  };
}

/**
 * Espera a letra de quem escreveu chegar (o Google Fonts só baixa a fonte quando alguém a usa). Com a rede lenta ou
 * sem rede, desiste em 2,5 s e a cartinha sai na letra de reserva.
 */
export async function carregarALetra(k: Cartinha): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const pedido = document.fonts.load(letraDa(k, k.tamanho), k.texto.join(' ')).then(() => undefined, () => undefined);
  await Promise.race([pedido, new Promise<void>((r) => setTimeout(r, 2500))]);
}

/**
 * A MINIATURA pendurada na árvore (um pedaço do atlas): o mesmo papel, o mesmo desenho, as linhas de texto em
 * risquinhos e o nome em letra de forma, para quem chega de perto saber de quem é.
 */
export function miniaturaDaCartinha(c: CanvasRenderingContext2D, k: Cartinha): void {
  c.fillStyle = k.papel; c.fillRect(0, 0, 600, 800);
  k.fundo?.(c);
  c.strokeStyle = k.tinta; c.globalAlpha = 0.55; c.lineWidth = 14; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const y = 250 + i * 62, fim = 520 - ((i * 73) % 160);
    c.beginPath(); c.moveTo(70, y);
    for (let x = 70; x < fim; x += 26) c.lineTo(x + 13, y + (x % 52 ? -8 : 8));
    c.stroke();
  }
  c.globalAlpha = 1;
  k.desenho(c);
  c.fillStyle = k.tinta; c.font = '800 96px Nunito, sans-serif'; c.textAlign = 'center';
  c.fillText(k.de.replace(/^d[aoe] /, ''), 300, 170);
  c.lineWidth = 20; c.strokeStyle = k.enfeite; c.strokeRect(10, 10, 580, 780);
}
