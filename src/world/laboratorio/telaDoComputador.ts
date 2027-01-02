import * as THREE from 'three';
import { brilhoDeLuz } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { css, semSombra } from './comum';

/**
 * ============================== A TELA DO COMPUTADOR DO ARI (a porta do lab)
 *
 * O monitor da escrivaninha do quarto era um plano azul chapado. Esta é a tela
 * de verdade, desenhada em canvas, em três estados:
 *
 *  - a ÁREA DE TRABALHO: papel de parede, as pastas e, no canto, a pasta
 *    nova — `AriStory_teste`;
 *  - ABRINDO: a janela da pasta carregando, com a barra de progresso;
 *  - o REDEMOINHO: a tela vira espiral, acende e puxa quem está na frente.
 *
 * O brilho em volta (o halo) é a luz falsa de sempre (`brilhoDeLuz`): o quarto
 * não tem efeito de tela, e um halo em sprite faz o papel do brilho.
 */
export type EstadoDaTela = 'area-de-trabalho' | 'abrindo' | 'redemoinho' | 'papita-de-natal';

export interface TelaDoComputador {
  grupo: THREE.Group;
  readonly estado: EstadoDaTela;
  mudar(estado: EstadoDaTela): void;
  tique(dt: number): void;
  descartar(): void;
  /** as compras de Natal no Papita Delivery (o estado `'papita-de-natal'`, a cena do quarto antes da caixa de enfeites) */
  readonly compras: ComprasNaTela;
  /** a notificação de Natal do Papita piscando na área de trabalho (o gatilho do Natal, antes do pedido) */
  aviso: boolean;
}

/**
 * O PAPITA DELIVERY DE NATAL na tela do computador (a cena do pedido, `eventos/natal/pedidoDeNatal.ts`): a vitrine de
 * enfeites e a setinha do mouse que vai de cartão em cartão. Não abre janela nenhuma no jogo — é só o que aparece no
 * monitor, por cima do ombro de quem escolhe (pedido do Renan, 2026-12-05: "só uma cena dos dois conversando com um
 * deles no computador"). Cada `escolher` entra numa fila: a seta anda até o cartão, clica e marca o ✓.
 */
export interface ComprasNaTela {
  escolher(i: number): void;
  /** a seta vai ao botão "Pedir" e a tela vira o "Pedido feito!" */
  pedir(): void;
  readonly escolhidos: readonly number[];
  readonly pedido: boolean;
  /** a seta ainda tem cliques na fila */
  readonly andando: boolean;
}

/** a vitrine de Natal do Papita: o que vem no caixote (a árvore, o pisca, as bolas, a estrela, a turma em pelúcia…) */
export const VITRINE_DE_NATAL = ['Pinheiro', 'Pisca-pisca', 'Bolinhas', 'Estrela', 'Guirlanda', 'Velas', 'Meias', 'Pelúcias'] as const;

const LARG = 320;
const ALT = 186;
const FONTE = '"Nunito", ui-rounded, system-ui, sans-serif';

function pasta(ctx: CanvasRenderingContext2D, x: number, y: number, nome: string, destaque: boolean): void {
  ctx.fillStyle = destaque ? css(P.labCiano) : '#f2c14a';
  ctx.beginPath();
  ctx.roundRect(x, y + 4, 34, 24, 4);
  ctx.fill();
  ctx.fillRect(x, y, 14, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 3, y + 8, 28, 3);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 9px ${FONTE}`;
  ctx.textAlign = 'center';
  ctx.fillText(nome, x + 17, y + 40);
  ctx.textAlign = 'start';
}

/** o ícone do Papita Delivery (o app de compras do quintal, `docs/QUINTAL.md`): a batatinha */
function papita(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = css(P.papitaAmarelo);
  ctx.beginPath();
  ctx.roundRect(x, y, 34, 30, 7);
  ctx.fill();
  ctx.fillStyle = '#c99358';
  ctx.beginPath();
  ctx.ellipse(x + 17, y + 15, 9, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2614';
  ctx.fillRect(x + 13, y + 12, 2, 2);
  ctx.fillRect(x + 19, y + 12, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 9px ${FONTE}`;
  ctx.textAlign = 'center';
  ctx.fillText('Papita Delivery', x + 17, y + 40);
  ctx.textAlign = 'start';
}

/** o app dos códigos (`ui/appSecreto.ts`): a janelinha escura com o cadeado de coração */
function naoAbra(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = css(P.appSecretoFundo); ctx.beginPath(); ctx.roundRect(x, y, 34, 30, 5); ctx.fill();
  ctx.fillStyle = css(P.appSecretoRosa); ctx.fillRect(x + 4, y + 4, 3, 3);
  ctx.fillStyle = css(P.appSecretoMenta); ctx.fillRect(x + 9, y + 4, 3, 3);
  ctx.strokeStyle = css(P.appSecretoMenta); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 17, y + 14, 4, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = css(P.appSecretoRosa); ctx.beginPath(); ctx.moveTo(x + 17, y + 27); ctx.bezierCurveTo(x + 5, y + 19, x + 10, y + 11, x + 17, y + 16); ctx.bezierCurveTo(x + 24, y + 11, x + 29, y + 19, x + 17, y + 27); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = `700 9px ${FONTE}`; ctx.textAlign = 'center'; ctx.fillText('nao_abra.exe', x + 17, y + 40); ctx.textAlign = 'start';
}

/**
 * A NOTIFICAÇÃO DE NATAL do Papita (o gatilho do Natal, `eventos/natal/pedidoDeNatal.ts`): o balãozinho no canto da
 * área de trabalho, quicando de leve, e a bolinha vermelha no ícone do app — o que chama a dupla até o computador.
 */
function notificacaoDeNatal(ctx: CanvasRenderingContext2D, tempo: number, comPapita: boolean): void {
  const pulo = Math.max(0, Math.sin(tempo * 5)) * 3;
  const x = 130, y = 96 - pulo, larg = 180, alt = 52;
  ctx.fillStyle = 'rgba(20, 16, 40, 0.28)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 3, larg, alt, 8);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.roundRect(x, y, larg, alt, 8);
  ctx.fill();
  ctx.fillStyle = css(P.papitaAmarelo);
  ctx.beginPath();
  ctx.roundRect(x, y, larg, 17, [8, 8, 0, 0]);
  ctx.fill();
  // a batatinha pequena e o nome do app
  ctx.fillStyle = '#c99358';
  ctx.beginPath();
  ctx.ellipse(x + 11, y + 8.5, 4.5, 5.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a12';
  ctx.font = `800 9px ${FONTE}`;
  ctx.fillText('Papita Delivery', x + 21, y + 12);
  ctx.textAlign = 'right';
  ctx.font = `700 8px ${FONTE}`;
  ctx.fillText('agora', x + larg - 8, y + 12);
  ctx.textAlign = 'start';
  ctx.fillStyle = '#b3242b';
  ctx.font = `800 10.5px ${FONTE}`;
  ctx.fillText('🎄 Chegou o Especial de Natal!', x + 8, y + 32);
  ctx.fillStyle = '#4a4560';
  ctx.font = `700 8px ${FONTE}`;
  ctx.fillText('enfeites pra casa toda, entrega rapidinha', x + 8, y + 45);
  // a bolinha vermelha no ícone do app, piscando
  if (comPapita && Math.floor(tempo * 2) % 2 === 0) {
    ctx.fillStyle = '#e23b3b';
    ctx.beginPath();
    ctx.arc(116, 13, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 8px ${FONTE}`;
    ctx.textAlign = 'center';
    ctx.fillText('1', 116, 16);
    ctx.textAlign = 'start';
  }
}

// ---------------------------------------------------------------- a vitrine de Natal do Papita
const CARTAO = { x0: 14, y0: 27, larg: 69, alt: 52, vao: 6 };
const BOTAO_PEDIR = { x: 236, y: 141, larg: 70, alt: 19 };
function meioDoCartao(i: number): { x: number; y: number } {
  const col = i % 4, lin = Math.floor(i / 4);
  return { x: CARTAO.x0 + col * (CARTAO.larg + CARTAO.vao) + CARTAO.larg / 2, y: CARTAO.y0 + lin * (CARTAO.alt + CARTAO.vao) + CARTAO.alt / 2 };
}

/** o desenhinho de cada enfeite, num quadrado de ~26 px com o meio em (x, y) */
function iconeDeNatal(ctx: CanvasRenderingContext2D, i: number, x: number, y: number): void {
  const bola = (bx: number, by: number, r: number, cor: string) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); };
  const estrela = (ex: number, ey: number, r: number) => {
    ctx.fillStyle = '#f4c23c';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r;
      ctx.lineTo(ex + Math.cos(a) * rr, ey + Math.sin(a) * rr);
    }
    ctx.fill();
  };
  if (i === 0) {
    ctx.fillStyle = '#7a4a26'; ctx.fillRect(x - 2, y + 7, 4, 5);
    ctx.fillStyle = '#2f8a4c';
    for (const [w, yy] of [[22, 8], [17, 1], [11, -6]] as const) {
      ctx.beginPath(); ctx.moveTo(x - w / 2, y + yy); ctx.lineTo(x + w / 2, y + yy); ctx.lineTo(x, y + yy - 9); ctx.fill();
    }
    estrela(x, y - 14, 3.5);
  } else if (i === 1) {
    ctx.strokeStyle = '#3d5a3a'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x - 13, y - 4); ctx.quadraticCurveTo(x - 6, y + 6, x, y - 2); ctx.quadraticCurveTo(x + 6, y - 10, x + 13, y + 2); ctx.stroke();
    ['#ff5a5a', '#ffd84a', '#5ac8ff', '#7be07b', '#ff8ad8'].forEach((c, k) => bola(x - 11 + k * 5.5, y - 1 + Math.sin(k * 1.7) * 4, 2.6, c));
  } else if (i === 2) {
    [['#e04848', -7, 2], ['#f2c14a', 0, -3], ['#4c7fe0', 7, 3]].forEach(([c, dx, dy]) => {
      ctx.fillStyle = '#c9c9c9'; ctx.fillRect(x + (dx as number) - 1.5, y + (dy as number) - 8, 3, 2.5);
      bola(x + (dx as number), y + (dy as number), 5.5, c as string);
      bola(x + (dx as number) - 1.8, y + (dy as number) - 1.8, 1.4, 'rgba(255,255,255,0.7)');
    });
  } else if (i === 3) {
    estrela(x, y, 12);
  } else if (i === 4) {
    ctx.strokeStyle = '#2f8a4c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 8.5, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 5; k++) bola(x + Math.cos(k * 1.3) * 8.5, y + Math.sin(k * 1.3) * 8.5, 1.6, '#e04848');
    ctx.fillStyle = '#d23a3a';
    ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x - 6, y + 4); ctx.lineTo(x - 6, y + 12); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + 6, y + 4); ctx.lineTo(x + 6, y + 12); ctx.fill();
  } else if (i === 5) {
    [[-7, 9], [0, 13], [7, 7]].forEach(([dx, h]) => {
      ctx.fillStyle = '#f6efe0'; ctx.fillRect(x + dx - 2.5, y + 11 - h, 5, h);
      ctx.fillStyle = '#ffb43a';
      ctx.beginPath(); ctx.ellipse(x + dx, y + 11 - h - 3.5, 2, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#2f8a4c'; ctx.fillRect(x - 12, y + 10, 24, 3);
  } else if (i === 6) {
    ctx.fillStyle = '#d23a3a';
    ctx.beginPath(); ctx.moveTo(x - 4, y - 7); ctx.lineTo(x + 3, y - 7); ctx.lineTo(x + 3, y + 4); ctx.quadraticCurveTo(x + 3, y + 11, x - 5, y + 11);
    ctx.lineTo(x - 9, y + 11); ctx.quadraticCurveTo(x - 12, y + 6, x - 5, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 5, y - 11, 9, 5);
    bola(x + 9, y - 2, 4.5, '#2f8a4c'); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 7, y - 9, 5, 3.5);
  } else {
    // a turma em pelúcia: três carinhas redondas (o gato, o ursinho e a coelhinha)
    const cara = (cx: number, cy: number, cor: string, orelha: 'gato' | 'urso' | 'coelho') => {
      ctx.fillStyle = cor;
      if (orelha === 'gato') { ctx.beginPath(); ctx.moveTo(cx - 5, cy - 2); ctx.lineTo(cx - 4, cy - 8); ctx.lineTo(cx - 1, cy - 4); ctx.moveTo(cx + 5, cy - 2); ctx.lineTo(cx + 4, cy - 8); ctx.lineTo(cx + 1, cy - 4); ctx.fill(); }
      if (orelha === 'urso') { bola(cx - 4, cy - 4, 2.2, cor); bola(cx + 4, cy - 4, 2.2, cor); }
      if (orelha === 'coelho') { ctx.beginPath(); ctx.ellipse(cx - 2.2, cy - 8, 1.5, 4, -0.15, 0, Math.PI * 2); ctx.ellipse(cx + 2.2, cy - 8, 1.5, 4, 0.15, 0, Math.PI * 2); ctx.fill(); }
      bola(cx, cy, 5, cor);
      ctx.fillStyle = '#2a1d14'; ctx.fillRect(cx - 2.5, cy - 1, 1.4, 1.4); ctx.fillRect(cx + 1.1, cy - 1, 1.4, 1.4);
    };
    cara(x - 8, y + 3, '#7d8a99', 'gato');
    cara(x + 8, y + 3, '#b88350', 'urso');
    cara(x, y - 1, '#f4eadc', 'coelho');
  }
}

function vitrineDeNatal(ctx: CanvasRenderingContext2D, escolhidos: readonly number[], pedido: boolean, piscar: boolean): void {
  // a janela do app, de ponta a ponta (a barra de tarefas continua embaixo)
  ctx.fillStyle = '#fff8ec';
  ctx.beginPath(); ctx.roundRect(6, 4, LARG - 12, ALT - 27, 7); ctx.fill();
  ctx.fillStyle = css(P.papitaAmarelo);
  ctx.beginPath(); ctx.roundRect(6, 4, LARG - 12, 19, [7, 7, 0, 0]); ctx.fill();
  // a batatinha do logo
  ctx.fillStyle = '#c99358';
  ctx.beginPath(); ctx.ellipse(18, 13.5, 5, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2614'; ctx.fillRect(15.5, 12, 1.4, 1.4); ctx.fillRect(19, 12, 1.4, 1.4);
  ctx.fillStyle = '#5a3a14';
  ctx.font = `800 10px ${FONTE}`;
  ctx.fillText('Papita Delivery', 27, 17);
  ctx.fillStyle = '#b0302c';
  ctx.font = `800 9px ${FONTE}`;
  ctx.fillText('★ Especial de Natal', 118, 17);
  // o carrinho, com quantos já foram
  ctx.fillStyle = css(P.papitaVerde);
  ctx.beginPath(); ctx.roundRect(LARG - 58, 7, 46, 13, 6); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 9px ${FONTE}`;
  ctx.textAlign = 'center';
  ctx.fillText(`carrinho ${escolhidos.length}`, LARG - 35, 17);
  for (let i = 0; i < VITRINE_DE_NATAL.length; i++) {
    const m = meioDoCartao(i);
    const x = m.x - CARTAO.larg / 2, y = m.y - CARTAO.alt / 2;
    const marcado = escolhidos.includes(i);
    ctx.fillStyle = marcado ? '#eaf8ee' : '#ffffff';
    ctx.beginPath(); ctx.roundRect(x, y, CARTAO.larg, CARTAO.alt, 6); ctx.fill();
    ctx.lineWidth = marcado ? 2.2 : 1;
    ctx.strokeStyle = marcado ? css(P.papitaVerde) : '#e8dcc6';
    ctx.stroke();
    iconeDeNatal(ctx, i, m.x, y + 19);
    ctx.fillStyle = '#4a3a2a';
    ctx.font = `800 9px ${FONTE}`;
    ctx.fillText(VITRINE_DE_NATAL[i], m.x, y + CARTAO.alt - 6);
    if (marcado) {
      ctx.fillStyle = css(P.papitaVerde);
      ctx.beginPath(); ctx.arc(x + CARTAO.larg - 8, y + 8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x + CARTAO.larg - 11, y + 8); ctx.lineTo(x + CARTAO.larg - 8.5, y + 10.5); ctx.lineTo(x + CARTAO.larg - 4.5, y + 5.5); ctx.stroke();
    }
  }
  // o botão de pedir
  const b = BOTAO_PEDIR;
  ctx.fillStyle = escolhidos.length ? '#d23a3a' : '#d9c9b4';
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.larg, b.alt, 9); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 10px ${FONTE}`;
  ctx.fillText('Pedir', b.x + b.larg / 2, b.y + 13.5);
  ctx.textAlign = 'start';
  ctx.fillStyle = '#8a7a66';
  ctx.font = `700 8px ${FONTE}`;
  ctx.fillText('entrega rapidinha na sua porta', 16, b.y + 13);
  if (!pedido) return;
  // O PEDIDO FEITO: o cartão no meio, com a batatinha e o caminhãozinho de três bolinhas
  ctx.fillStyle = 'rgba(60, 40, 20, 0.35)';
  ctx.beginPath(); ctx.roundRect(6, 4, LARG - 12, ALT - 27, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.roundRect(70, 42, 180, 82, 10); ctx.fill();
  ctx.fillStyle = css(P.papitaVerde);
  ctx.beginPath(); ctx.arc(160, 64, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(153, 64); ctx.lineTo(158, 69); ctx.lineTo(167, 58); ctx.stroke();
  ctx.fillStyle = '#4a3a2a';
  ctx.textAlign = 'center';
  ctx.font = `800 12px ${FONTE}`;
  ctx.fillText('Pedido feito!', 160, 95);
  ctx.font = `700 9px ${FONTE}`;
  ctx.fillStyle = piscar ? '#b0302c' : '#8a7a66';
  ctx.fillText('o caixote já está a caminho', 160, 111);
  ctx.textAlign = 'start';
}

/** a setinha do mouse (e o anel do clique, que abre e some) */
function setinha(ctx: CanvasRenderingContext2D, x: number, y: number, clique: number): void {
  if (clique > 0) {
    ctx.strokeStyle = `rgba(210, 58, 58, ${clique})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 4 + (1 - clique) * 9, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1d1a26';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x, y + 13); ctx.lineTo(x + 3.4, y + 10); ctx.lineTo(x + 6, y + 15); ctx.lineTo(x + 8, y + 14);
  ctx.lineTo(x + 5.4, y + 9.2); ctx.lineTo(x + 9.6, y + 9.2); ctx.closePath();
  ctx.fill(); ctx.stroke();
}

/** `comPapita`: a área de trabalho tem o ícone do Papita Delivery (só com a chave do Bebito Mobile) */
export function telaDoComputador(largura = 0.72, altura = 0.42, comPapita = false): TelaDoComputador {
  const grupo = new THREE.Group();
  grupo.userData.peca = 'tela-do-computador';
  const canvas = document.createElement('canvas');
  canvas.width = LARG;
  canvas.height = ALT;
  const ctx = canvas.getContext('2d');
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map: textura });
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), material);
  grupo.add(semSombra(tela));
  const halo = new THREE.Sprite(brilhoDeLuz(P.labCiano, 0.7));
  halo.position.z = 0.05;
  halo.scale.setScalar(0.01);
  grupo.add(semSombra(halo));

  let estado: EstadoDaTela = 'area-de-trabalho';
  let tempo = 0;
  let noEstado = 0;
  let acumulado = 1;
  // as compras de Natal: o que já foi marcado, a seta e a fila de cliques
  const escolhidos: number[] = [];
  let pedido = false;
  const seta = { x: 200, y: 150 };
  let clique = 0;
  let pausa = 0;
  const fila: Array<{ x: number; y: number; feito: () => void }> = [];
  let aviso = false;

  const desenhar = (): void => {
    if (!ctx) return;
    if (estado !== 'redemoinho') {
      // o papel de parede: o céu de fim de tarde, com duas nuvens
      const g = ctx.createLinearGradient(0, 0, 0, ALT);
      g.addColorStop(0, css(P.skyNight));
      g.addColorStop(0.6, '#8a6fd1');
      g.addColorStop(1, css(P.skyDusk));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, LARG, ALT);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.ellipse(230, 50, 46, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(80, 90, 36, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      pasta(ctx, 14, 12, 'fotos', false);
      pasta(ctx, 14, 62, 'músicas', false);
      pasta(ctx, 14, 112, 'AriStory_teste', true);
      if (comPapita) { papita(ctx, 84, 12); naoAbra(ctx, 84, 62); }
      // a pasta nova pisca uma estrelinha
      if (Math.floor(tempo * 2) % 2 === 0) {
        ctx.fillStyle = css(P.labAmarelo);
        ctx.font = `800 14px ${FONTE}`;
        ctx.fillText('✦', 50, 118);
      }
      // a barra de tarefas, com o relógio
      ctx.fillStyle = 'rgba(16, 22, 50, 0.85)';
      ctx.fillRect(0, ALT - 18, LARG, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 10px ${FONTE}`;
      ctx.textAlign = 'right';
      ctx.fillText(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), LARG - 8, ALT - 5);
      ctx.textAlign = 'start';
      if (aviso && estado === 'area-de-trabalho') notificacaoDeNatal(ctx, tempo, comPapita);
    }
    if (estado === 'papita-de-natal') {
      vitrineDeNatal(ctx, escolhidos, pedido, Math.floor(tempo * 2) % 2 === 0);
      if (!pedido) setinha(ctx, seta.x, seta.y, clique);
    }
    if (estado === 'abrindo') {
      const x = 70;
      const y = 40;
      ctx.fillStyle = '#f6f7fb';
      ctx.beginPath();
      ctx.roundRect(x, y, 200, 104, 8);
      ctx.fill();
      ctx.fillStyle = css(P.labCiano);
      ctx.beginPath();
      ctx.roundRect(x, y, 200, 20, [8, 8, 0, 0]);
      ctx.fill();
      ctx.fillStyle = css(P.labCeu);
      ctx.font = `800 11px ${FONTE}`;
      ctx.fillText('AriStory_teste', x + 10, y + 14);
      ctx.font = `700 11px ${FONTE}`;
      ctx.fillText('carregando a versão de teste…', x + 14, y + 50);
      const progresso = Math.min(1, noEstado / 1.4);
      ctx.fillStyle = '#dfe3ee';
      ctx.fillRect(x + 14, y + 66, 172, 14);
      ctx.fillStyle = css(P.labRosa);
      ctx.fillRect(x + 14, y + 66, 172 * progresso, 14);
      ctx.fillStyle = css(P.labCeu);
      ctx.fillText(`${Math.round(progresso * 100)}%`, x + 14, y + 96);
    }
    if (estado === 'redemoinho') {
      ctx.fillStyle = css(P.labCeu);
      ctx.fillRect(0, 0, LARG, ALT);
      // a espiral: arcos concêntricos girando, cada anel mais atrasado
      ctx.lineWidth = 7;
      for (let i = 0; i < 9; i++) {
        const r = 10 + i * 12;
        const a = tempo * (4 - i * 0.25) + i * 0.7;
        ctx.strokeStyle = i % 2 ? css(P.labRosa) : css(P.labCiano);
        ctx.beginPath();
        ctx.arc(LARG / 2, ALT / 2, r, a, a + Math.PI * 1.25);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(LARG / 2, ALT / 2, 9 + Math.sin(tempo * 12) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    textura.needsUpdate = true;
  };
  desenhar();

  return {
    grupo,
    get estado() {
      return estado;
    },
    descartar() {
      textura.dispose();
      material.dispose();
    },
    compras: {
      escolher(i) {
        const m = meioDoCartao(i);
        fila.push({ x: m.x - 4, y: m.y - 2, feito: () => { if (!escolhidos.includes(i)) escolhidos.push(i); } });
      },
      pedir() {
        fila.push({ x: BOTAO_PEDIR.x + BOTAO_PEDIR.larg / 2 - 3, y: BOTAO_PEDIR.y + 7, feito: () => { pedido = true; } });
      },
      get escolhidos() { return escolhidos; },
      get pedido() { return pedido; },
      get andando() { return fila.length > 0; },
    },
    get aviso() { return aviso; },
    set aviso(v: boolean) { aviso = v; acumulado = 1; },
    mudar(novo) {
      estado = novo;
      noEstado = 0;
      acumulado = 1;
    },
    tique(dt) {
      tempo += dt;
      noEstado += dt;
      // o halo cresce no redemoinho e some fora dele
      const alvo = estado === 'redemoinho' ? 1.6 + Math.sin(tempo * 9) * 0.15 : 0.01;
      halo.scale.setScalar(halo.scale.x + (alvo - halo.scale.x) * Math.min(1, dt * 4));
      material.color.setScalar(estado === 'redemoinho' ? 1.35 : 1);
      // a seta anda até o próximo da fila, clica, e espera um tiquinho antes do seguinte
      if (estado === 'papita-de-natal') {
        clique = Math.max(0, clique - dt * 2.5);
        pausa -= dt;
        const alvo = fila[0];
        if (alvo && pausa <= 0) {
          const dx = alvo.x - seta.x, dy = alvo.y - seta.y, d = Math.hypot(dx, dy);
          const passo = Math.min(d, Math.max(d * dt * 7, dt * 90));
          if (d > 0.5) { seta.x += (dx / d) * passo; seta.y += (dy / d) * passo; }
          else { alvo.feito(); fila.shift(); clique = 1; pausa = 0.18; acumulado = 1; }
        }
      }
      acumulado += dt;
      if (acumulado < 1 / 15) return;
      acumulado = 0;
      desenhar();
    },
  };
}
