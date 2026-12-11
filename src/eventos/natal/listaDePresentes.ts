import type { MemoriaPintada } from '../../world/memoriasData';
import {
  PRESENTE_CAPY, PRESENTE_COOKIE, PRESENTE_ESTELLA, PRESENTE_GINA, PRESENTE_JEAN_LUC, PRESENTE_JOSEFINA, PRESENTE_MANO,
  PRESENTE_NOEL, PRESENTE_PELUSA, PRESENTE_WALTER,
} from '../Natal';

/**
 * A LISTA DE PRESENTES (docs/NATAL.md §1.8): o que a dupla decide na bilheteria do Cookie, na ordem em que os presentes
 * são dados pelo caminho até a ceia. Só os NOMES: cada presente é escolhido ou descoberto na parada dele. É desta lista
 * que o próximo passo do diário tira a conta ("Lista de presentes: 3 de 10") e o ✓ de quem já ganhou.
 */
export const LISTA_DE_PRESENTES: ReadonlyArray<{ readonly nome: string; readonly flag: string }> = [
  { nome: 'Cookie', flag: PRESENTE_COOKIE },
  { nome: 'Mano', flag: PRESENTE_MANO },
  { nome: 'Estella', flag: PRESENTE_ESTELLA },
  { nome: 'Josefina', flag: PRESENTE_JOSEFINA },
  { nome: 'Noel', flag: PRESENTE_NOEL },
  { nome: 'Capy', flag: PRESENTE_CAPY },
  { nome: 'Walter', flag: PRESENTE_WALTER },
  { nome: 'Jean-Luc', flag: PRESENTE_JEAN_LUC },
  { nome: 'Gina', flag: PRESENTE_GINA },
  { nome: 'Pelusa', flag: PRESENTE_PELUSA },
];

/** a letra de cada um, as mesmas do Bebito book (`ui/bebitoBook.ts`): a Caveat azul do Ari e a Kalam roxa do Renan */
const LETRA = {
  ari: { fonte: (px: number) => `400 ${px}px Caveat, 'Segoe Print', 'Bradley Hand', cursive`, tinta: '#284c9c', px: 31 },
  renan: { fonte: (px: number) => `400 ${px}px Kalam, 'Comic Sans MS', 'Segoe Print', cursive`, tinta: '#71368d', px: 23 },
} as const;

/** as duas letras carregadas antes de pintar (sem elas o canvas cai na letra de reserva e não troca depois) */
export async function carregarAsLetras(): Promise<void> {
  try { await Promise.all([document.fonts.load(LETRA.ari.fonte(31)), document.fonts.load(LETRA.renan.fonte(23))]); } catch { /* a letra de reserva */ }
}

// o desenho: um quadro de 400 × 640, o papel de embrulho da máquina atrás e a tira de bilhete no meio
const LARGURA = 400, ALTURA = 640;
const TIRA = { x: 58, l: 284 };
const PRIMEIRA = 194, PASSO = 29;
/** quando cada linha começa a ser escrita, e quanto leva */
const COMECO = 0.8, ENTRE = 0.42, ESCREVER = 0.38;

function estrela(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.36 : r;
    c.lineTo(x + Math.sin(a) * rr, y - Math.cos(a) * rr);
  }
  c.closePath();
  c.fill();
}

/** a rodinha gigante do bilhete do Cookie (`naBilheteria.ts`), pequena, no cabeçalho */
function rodinha(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.strokeStyle = '#276553';
  c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, px = x + r * Math.cos(a), py = y + r * Math.sin(a);
    c.beginPath(); c.moveTo(x, y); c.lineTo(px, py); c.stroke();
    c.fillStyle = i % 2 ? '#b64247' : '#d2a454';
    c.fillRect(px - 3, py + 1, 6, 5);
  }
  c.beginPath(); c.moveTo(x - r * 0.55, y + r * 1.6); c.lineTo(x, y); c.lineTo(x + r * 0.55, y + r * 1.6); c.stroke();
}

/** um texto escrito à mão até a fração `k` (a ponta da caneta andando da esquerda para a direita) */
function escrito(c: CanvasRenderingContext2D, texto: string, x: number, y: number, k: number, quem: 'ari' | 'renan', px?: number): void {
  if (k <= 0) return;
  const letra = LETRA[quem];
  c.font = letra.fonte(px ?? letra.px);
  c.fillStyle = letra.tinta;
  const largura = c.measureText(texto).width;
  c.save();
  c.beginPath();
  c.rect(x - 4, y - 40, (largura + 8) * Math.min(1, k), 56);
  c.clip();
  c.fillText(texto, x, y);
  c.restore();
}

/** o tempo de escrita da linha `i`, de 0 a 1 */
const tempoDaLinha = (t: number, i: number): number => Math.max(0, Math.min(1, (t - COMECO - i * ENTRE) / ESCREVER));

/**
 * A LISTA NA TELA (`g.lerCarta`): a tira de papel de bilhete picotada que a máquina do Cookie imprimiu, com o
 * cabeçalho do Villa Lobos, e os nomes aparecendo um por um, cada um na letra de um dos dois, alternando. Embaixo, a
 * turma da escola e as duas assinaturas.
 */
export function listaNaTela(): MemoriaPintada {
  return {
    id: 'lista-de-presentes-2026', titulo: 'Lista de presentes', lugar: 'Bilheteria do Villa Lobos',
    legenda: 'Um presente para cada um. Dessa vez, é a nossa vez.', proporcao: LARGURA / ALTURA,
    pintar(ctx, w, h, t) {
      const c = ctx;
      c.save();
      c.scale(w / LARGURA, h / ALTURA);

      // o papel de embrulho da máquina (o vinho com as estrelinhas de mel), atrás de tudo
      c.fillStyle = '#a4364c';
      c.fillRect(0, 0, LARGURA, ALTURA);
      c.fillStyle = 'rgba(240,197,142,0.55)';
      for (let j = 0; j < 10; j++) for (let i = 0; i < 6; i++) estrela(c, i * 74 + (j % 2) * 37, j * 70 + 10, 9);

      // a tira de bilhete, um tiquinho torta, com a sombra e o picote dos dois lados
      c.save();
      c.translate(LARGURA / 2, ALTURA / 2);
      c.rotate(-0.012);
      c.translate(-LARGURA / 2, -ALTURA / 2);
      c.fillStyle = 'rgba(60,20,25,0.28)';
      c.fillRect(TIRA.x + 5, 18, TIRA.l, ALTURA - 28);
      const papel = c.createLinearGradient(0, 0, 0, ALTURA);
      papel.addColorStop(0, '#fff6df');
      papel.addColorStop(1, '#fbe9c8');
      c.fillStyle = papel;
      c.fillRect(TIRA.x, 12, TIRA.l, ALTURA - 26);
      // o picote: meias-luas do papel de embrulho mordendo as beiradas
      c.fillStyle = '#a4364c';
      for (let y = 26; y < ALTURA - 20; y += 22) {
        c.beginPath(); c.arc(TIRA.x, y, 5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(TIRA.x + TIRA.l, y, 5, 0, Math.PI * 2); c.fill();
      }
      // a moldura dupla do bilhete
      c.strokeStyle = '#276553';
      c.lineWidth = 3;
      c.strokeRect(TIRA.x + 14, 26, TIRA.l - 28, ALTURA - 54);
      c.strokeStyle = '#bb924c';
      c.lineWidth = 1.2;
      c.strokeRect(TIRA.x + 20, 32, TIRA.l - 40, ALTURA - 66);

      // o cabeçalho, impresso pela máquina
      rodinha(c, TIRA.x + 52, 74, 17);
      c.textAlign = 'left';
      c.fillStyle = '#276553';
      c.font = 'bold 12px sans-serif';
      c.fillText('NATAL NO VILLA LOBOS', TIRA.x + 84, 62);
      c.fillStyle = '#9d3d4d';
      c.font = 'bold 25px Georgia, serif';
      c.fillText('Lista de', TIRA.x + 84, 90);
      c.fillText('presentes', TIRA.x + 84, 116);
      c.fillStyle = '#9b8466';
      c.font = '11px Georgia, serif';
      c.textAlign = 'right';
      c.fillText('Nº 0001', TIRA.x + TIRA.l - 30, 50);
      c.textAlign = 'left';
      c.strokeStyle = '#bb924c';
      c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(TIRA.x + 26, 150); c.lineTo(TIRA.x + TIRA.l - 26, 150); c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#7d6a52';
      c.font = 'italic 12px Georgia, serif';
      c.fillText('um para cada um, um de cada vez', TIRA.x + 40, 172);

      // os nomes: a caixinha impressa e o nome à mão, alternando a letra
      LISTA_DE_PRESENTES.forEach((p, i) => {
        const y = PRIMEIRA + 16 + i * PASSO;
        c.strokeStyle = '#276553';
        c.lineWidth = 1.6;
        c.strokeRect(TIRA.x + 36, y - 15, 15, 15);
        c.strokeStyle = 'rgba(187,146,76,0.45)';
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(TIRA.x + 60, y + 5); c.lineTo(TIRA.x + TIRA.l - 34, y + 5); c.stroke();
        const quem = i % 2 ? 'renan' : 'ari';
        escrito(c, p.nome, TIRA.x + 64, y, tempoDaLinha(t, i), quem);
        // o Pelusa ganha um bilhetinho do lado, na letra de quem não escreveu o nome
        if (p.nome === 'Pelusa') escrito(c, '(sim, ele também)', TIRA.x + 132, y, tempoDaLinha(t, i + 0.6), 'ari', 21);
      });

      // a turma da escola, a última linha, mais miúda
      const yEscola = PRIMEIRA + 16 + LISTA_DE_PRESENTES.length * PASSO + 6;
      const n = LISTA_DE_PRESENTES.length;
      escrito(c, '+ a turma da escola:', TIRA.x + 40, yEscola, tempoDaLinha(t, n + 0.4), 'ari', 26);
      escrito(c, 'o saco da ceia!', TIRA.x + 56, yEscola + 25, tempoDaLinha(t, n + 1.1), 'renan', 20);

      // as duas assinaturas, com um coraçãozinho no meio
      const kAssina = tempoDaLinha(t, n + 2.1);
      const yAssina = ALTURA - 66;
      escrito(c, 'Ari', TIRA.x + 60, yAssina, kAssina, 'ari', 34);
      escrito(c, 'Renan', TIRA.x + 152, yAssina, tempoDaLinha(t, n + 2.7), 'renan', 26);
      if (kAssina >= 1) {
        c.fillStyle = '#d24d6a';
        const cx = TIRA.x + 126, cy = yAssina - 10;
        c.beginPath();
        c.moveTo(cx, cy + 6);
        c.bezierCurveTo(cx - 10, cy - 2, cx - 6, cy - 11, cx, cy - 5);
        c.bezierCurveTo(cx + 6, cy - 11, cx + 10, cy - 2, cx, cy + 6);
        c.fill();
      }
      c.fillStyle = '#9b8466';
      c.font = 'bold 10px sans-serif';
      c.textAlign = 'center';
      c.fillText('VALE UM PRESENTE · NÃO RASGAR O CANHOTO', LARGURA / 2, ALTURA - 42);
      c.restore();
      c.restore();
    },
  };
}
