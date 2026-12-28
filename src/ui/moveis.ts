import './guardaRoupa.css';
import './arara.css';
import { PALETTE as P } from '../palette';
import { veioDeMadeira } from '../world/texturasDeCasa';

/**
 * OS ARMÁRIOS COM CARA DE ARMÁRIO (`docs/REVISAO-DAS-TELAS.md`, §2): a tela é o móvel do lugar — a madeira e a porta verde do
 * quarto do Ari, o ferro esmaltado e o azulejo do vestiário do clube, o azul e o amarelo da escola —, sempre com a porta do
 * espelho, o fundo com o varão e as prateleiras. Aqui moram as texturas (pintadas em
 * canvas, com o mesmo veio dos móveis do jogo, uma vez só) e os desenhos de cada parte do corpo, no lugar dos emojis. O estilo
 * está em `guardaRoupa.css`.
 */

const traco = (d: string): string =>
  `<svg class="desenho" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/** o desenho de cada parte do corpo, na ordem de `SLOTS_ROUPA` */
export const DESENHO_DA_PARTE: readonly string[] = [
  traco('<path d="M6 19c0-7 4-11 10-11s10 4 10 11"/><path d="M3 19.500c4 3.5 22 3.5 26 0"/><path d="M7 15.500c5 2 13 2 18 0"/>'),
  traco('<path d="M12 6 5 9.5 3.5 16l4.5 1.500V26h16v-8.500l4.5-1.500L27 9.5 20 6c-1 3-7 3-8 0Z"/>'),
  traco('<path d="M9 5h14l2.5 22h-6.500L16 13l-3 14H6.500L9 5Z"/><path d="M8.7 9h14.6"/>'),
  traco('<path d="M5 9v13h22c0-4-3-5.5-7-6.5-2.5-.7-4-3.5-4.5-6.500H5Z"/><path d="M5 25.500h22"/><path d="m17 13-3 1.300M19 15.500l-2.5 1.5"/>'),
  traco('<path d="M10 27V17c-3-2-5-5-5-6.500S8 9 10 13V8.500C10 5 13 4 16.5 4S24 6 24 11v7c0 3-2 4-2 6v3H10Z"/><path d="M10 23h12"/>'),
  traco('<path d="M6 5c0 11 5 15 10 15S26 16 26 5"/><path d="m16 20 4 3.5-4 5-4-5 4-3.500Z"/>'),
];
/** o cabide (tudo) e o conjunto inteiro */
export const DESENHO_DO_CABIDE = traco('<path d="M13 9a3 3 0 1 1 4 2.800c-.7.3-1 .900-1 1.700V15"/><path d="M16 15 3.5 22.500c-1 .7-.6 2.5.8 2.500h23.400c1.4 0 1.8-1.8.8-2.500L16 15Z"/>');
/** a argola com a chavinha: o gancho dos chaveiros, vazio */
export const DESENHO_DA_ARGOLA = traco('<circle cx="16" cy="9.500" r="5.500"/><path d="M16 15v11.500M16 21h4.500M16 25h3.500"/>');
/** as ondas (o traje de banho), o escudo (os uniformes) e o cadeado (a peça que ainda não é de vocês) */
export const DESENHO_DAS_ONDAS = traco('<path d="M3 12c3-3.500 5.500-3.500 8.700 0s5.500 3.500 8.700 0 5.500-3.500 8.600 0"/><path d="M3 20c3-3.500 5.500-3.500 8.700 0s5.500 3.500 8.700 0 5.500-3.500 8.600 0"/>');
export const DESENHO_DO_ESCUDO = traco('<path d="M16 4c4 2.500 7 3 11 3 0 10-2 17-11 21C7 24 5 17 5 7c4 0 7-.5 11-3Z"/><path d="m16 11 1.700 3.400 3.800.5-2.800 2.600.7 3.800L16 19.500l-3.400 1.800.7-3.800-2.800-2.600 3.800-.5L16 11Z"/>');
export const DESENHO_DE_VOLTAR = traco('<path d="M7 13h13a6.500 6.500 0 0 1 0 13h-8"/><path d="m12 7-6 6 6 6"/>');
export const DESENHO_DO_CADEADO = traco('<path d="M8 14h16v13H8z"/><path d="M11 14V10a5 5 0 0 1 10 0v4"/><path d="M16 19v3"/>');
export const DESENHO_DO_CONJUNTO = traco('<path d="M12.5 4.5 8 7l1.5 5L7 24h18l-2.5-12L24 7l-4.5-2.500c-.7 2.5-6.3 2.5-7 0Z"/><path d="M9.5 12h13"/><path d="M12 24v4M20 24v4"/>');

const css = (cor: number): string => `#${cor.toString(16).padStart(6, '0')}`;

/** Tábuas em pé, com o veio correndo na altura, a junta escura e a quina clara. */
function tabuas(cor: number, quantas: number, largura: number, forca: number): string {
  const c = document.createElement('canvas'); c.width = largura * quantas; c.height = 512;
  const ctx = c.getContext('2d')!, veio = veioDeMadeira().image as HTMLCanvasElement;
  ctx.fillStyle = css(cor); ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < quantas; i++) {
    const x = i * largura;
    ctx.save(); ctx.beginPath(); ctx.rect(x, 0, largura, 512); ctx.clip();
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = forca;
    // cada tábua mostra um pedaço diferente do mesmo veio, de pé
    ctx.translate(x + largura / 2, 256); ctx.rotate(Math.PI / 2);
    ctx.drawImage(veio, -256, -largura / 2 - 40 - ((i * 97) % 120), 512, 512);
    ctx.restore();
    const tom = [0.05, -0.04, 0.02, -0.06, 0.03][i % 5];
    ctx.fillStyle = tom > 0 ? `rgba(255,236,200,${tom})` : `rgba(40,20,5,${-tom})`; ctx.fillRect(x, 0, largura, 512);
    ctx.fillStyle = 'rgba(38,18,4,.42)'; ctx.fillRect(x, 0, 2, 512);
    ctx.fillStyle = 'rgba(255,232,190,.2)'; ctx.fillRect(x + 2, 0, 1.5, 512);
  }
  return `url(${c.toDataURL('image/png')})`;
}

/** Chapa de ferro esmaltada: a emenda das folhas, os rebites, o brilho escorrido e o desgaste; com `venezianas`, a porta de armário de vestiário. */
function chapa(cor: number, largura: number, venezianas = false, numero = 0, detalhe = 0xffffff, liso = false): string {
  const c = document.createElement('canvas'), A = 512; c.width = largura; c.height = A;
  const ctx = c.getContext('2d')!; ctx.fillStyle = css(cor); ctx.fillRect(0, 0, largura, A);
  const luz = ctx.createLinearGradient(0, 0, largura, 0);
  luz.addColorStop(0, 'rgba(255,255,255,.2)'); luz.addColorStop(0.18, 'rgba(255,255,255,.04)'); luz.addColorStop(0.42, 'rgba(255,255,255,.17)'); luz.addColorStop(0.6, 'rgba(0,20,40,.02)'); luz.addColorStop(1, 'rgba(0,20,40,.13)');
  if (liso) ctx.globalAlpha = 0.3; // o fundo do armário, atrás das peças: quase sem brilho
  ctx.fillStyle = luz; ctx.fillRect(0, 0, largura, A);
  // o escovado bem fraquinho (sorteio próprio, sempre igual)
  let r = 7; const sorte = (): number => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 90; k++) { ctx.fillStyle = `rgba(${sorte() > 0.5 ? '255,255,255' : '0,30,50'},${0.02 + sorte() * 0.025})`; ctx.fillRect(sorte() * largura, 0, 1 + sorte() * 2, A); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(0,24,40,.34)'; ctx.fillRect(0, 0, 2, A); ctx.fillStyle = 'rgba(255,255,255,.42)'; ctx.fillRect(2, 0, 1.5, A);
  const rebite = (x: number, y: number): void => {
    ctx.fillStyle = 'rgba(0,24,40,.3)'; ctx.beginPath(); ctx.arc(x + 1, y + 1.6, 4, 0, 7); ctx.fill();
    ctx.fillStyle = css(cor); ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(x - 1, y - 1.2, 1.7, 0, 7); ctx.fill();
  };
  for (const y of [18, A - 18]) { rebite(15, y); rebite(largura - 13, y); }
  if (venezianas) for (const y0 of [58, A - 124]) for (let k = 0; k < 5; k++) {
    const y = y0 + k * 15, x = largura * 0.27, w = largura * 0.46;
    ctx.fillStyle = 'rgba(0,24,40,.42)'; ctx.beginPath(); ctx.roundRect(x, y, w, 7, 3.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x + 3, y + 7, w - 6, 1.6);
  }
  if (numero) {
    ctx.fillStyle = 'rgba(0,24,40,.3)'; ctx.beginPath(); ctx.roundRect(largura / 2 - 29, 152, 60, 34, 6); ctx.fill();
    ctx.fillStyle = css(detalhe); ctx.beginPath(); ctx.roundRect(largura / 2 - 30, 150, 60, 34, 6); ctx.fill();
    ctx.fillStyle = 'rgba(20,34,60,.85)'; ctx.font = '800 23px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(numero), largura / 2, 168);
  }
  return `url(${c.toDataURL('image/png')})`;
}

/** A parede de azulejo do vestiário do clube, com o rejunte e o brilho em cada peça. */
function azulejos(cor: number, rejunte: number, lado: number): string {
  const c = document.createElement('canvas'); c.width = lado * 4; c.height = lado * 4;
  const ctx = c.getContext('2d')!; ctx.fillStyle = css(rejunte); ctx.fillRect(0, 0, c.width, c.height);
  let r = 23; const sorte = (): number => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * lado + 1.5, y = j * lado + 1.5, l = lado - 3;
    ctx.fillStyle = css(cor); ctx.beginPath(); ctx.roundRect(x, y, l, l, 4); ctx.fill();
    ctx.fillStyle = sorte() > 0.5 ? `rgba(255,255,255,${sorte() * 0.13})` : `rgba(10,60,90,${sorte() * 0.08})`; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 5, y + l - 6); ctx.lineTo(x + 5, y + 5); ctx.lineTo(x + l - 6, y + 5); ctx.stroke();
  }
  return `url(${c.toDataURL('image/png')})`;
}

/** O painel perfurado do ateliê (o de pendurar ferramenta): os furinhos com a sombra e a luz na beira. */
function perfurado(cor: number): string {
  const c = document.createElement('canvas'), L = 192; c.width = c.height = L;
  const ctx = c.getContext('2d')!; ctx.fillStyle = css(cor); ctx.fillRect(0, 0, L, L);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = 24 + i * 48, y = 24 + j * 48;
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x, y + 1.6, 5, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(96,62,32,.42)'; ctx.beginPath(); ctx.arc(x, y, 4.4, 0, 7); ctx.fill();
  }
  return `url(${c.toDataURL('image/png')})`;
}

/** Linho esticado, com a trama à mostra; `gotas` são os respingos de tinta de quem trabalha ali. */
function linho(cor: number, gotas: readonly number[] = []): string {
  const c = document.createElement('canvas'), L = 512; c.width = c.height = L;
  const ctx = c.getContext('2d')!; ctx.fillStyle = css(cor); ctx.fillRect(0, 0, L, L);
  let r = 41; const sorte = (): number => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < L; k += 4) {
    ctx.fillStyle = `rgba(${sorte() > 0.5 ? '255,255,255' : '96,62,40'},${0.03 + sorte() * 0.055})`; ctx.fillRect(0, k, L, 2);
    ctx.fillStyle = `rgba(${sorte() > 0.5 ? '255,255,255' : '96,62,40'},${0.03 + sorte() * 0.055})`; ctx.fillRect(k, 0, 2, L);
  }
  // os respingos moram na beira: o meio é do espelho
  gotas.forEach((g, i) => {
    const lado = i % 2 ? 0.86 + sorte() * 0.1 : 0.04 + sorte() * 0.1, x = lado * L, y = (0.08 + ((i * 0.37) % 0.86)) * L, t = 6 + sorte() * 9;
    ctx.globalAlpha = 0.82; ctx.fillStyle = css(g);
    ctx.beginPath(); ctx.ellipse(x, y, t, t * 0.86, sorte() * 3, 0, 7); ctx.fill();
    for (let k = 0; k < 5; k++) { const a = sorte() * 6.3, d = t * (1.35 + sorte() * 0.9); ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1 + sorte() * 2.4, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  });
  return `url(${c.toDataURL('image/png')})`;
}

/** Parede de moldura (a boiserie da boutique): um quadro por azulejo, com o filete de luz e de sombra. */
function molduras(cor: number, largura: number, altura: number, fio: number, detalhe: number): string {
  const c = document.createElement('canvas'); c.width = largura; c.height = altura;
  const ctx = c.getContext('2d')!; ctx.fillStyle = css(cor); ctx.fillRect(0, 0, largura, altura);
  const quadro = (m: number, estilo: string, l: number, dy = 0): void => { ctx.strokeStyle = estilo; ctx.lineWidth = l; ctx.beginPath(); ctx.roundRect(m, m + dy, largura - 2 * m, altura - 2 * m, 5); ctx.stroke(); };
  quadro(20, 'rgba(120,60,72,.2)', 3, 1.5); quadro(20, 'rgba(255,255,255,.9)', 2);
  quadro(28, css(detalhe), fio); quadro(33, 'rgba(120,60,72,.13)', 2, 1); quadro(33, 'rgba(255,255,255,.7)', 1);
  return `url(${c.toDataURL('image/png')})`;
}

/** Laca da cornija: lisa, com o brilho deitado e os dois fios dourados. */
function laca(cor: number, ouro: number): string {
  const c = document.createElement('canvas'), W = 64, A = 256; c.width = W; c.height = A;
  const ctx = c.getContext('2d')!; ctx.fillStyle = css(cor); ctx.fillRect(0, 0, W, A);
  const luz = ctx.createLinearGradient(0, 0, 0, A); luz.addColorStop(0, 'rgba(255,255,255,.75)'); luz.addColorStop(0.45, 'rgba(255,255,255,.1)'); luz.addColorStop(1, 'rgba(120,60,72,.16)');
  ctx.fillStyle = luz; ctx.fillRect(0, 0, W, A); ctx.fillStyle = css(ouro); ctx.fillRect(0, 16, W, 4); ctx.fillRect(0, A - 26, W, 7);
  return `url(${c.toDataURL('image/png')})`;
}

/** O cabide de madeira da arara, em desenho. */
const cabide = (madeira: number, ferro: number): string => `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 208 80"><path d="M104 46V31c0-4 2-6 5-8 7-4 6-15-4-15-6 0-10 4-10 9" fill="none" stroke="${css(ferro)}" stroke-width="4.500" stroke-linecap="round"/><path d="M104 42c8 0 14 3 22 8l66 21c10 3 9 9 0 9H16c-9 0-10-6 0-9l66-21c8-5 14-8 22-8Z" fill="${css(madeira)}"/><path d="M104 46c8 0 13 3 21 7l60 19" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="3" stroke-linecap="round"/><path d="M104 46c-8 0-13 3-21 7L23 72" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="3" stroke-linecap="round"/><circle cx="104" cy="44" r="5" fill="${css(ferro)}"/></svg>`)}")`;

/** de que lugar é o móvel: cada um tem os seus materiais e as suas cores (`.tema-…` no CSS) */
export type TemaDoMovel = 'casa' | 'clube' | 'escola' | 'atelie' | 'boutique' | 'estufa';
const PINTURA: Record<TemaDoMovel, () => Record<string, string>> = {
  casa: () => ({
    '--tabuas': tabuas(P.wood, 4, 118, 0.9), '--fundo': tabuas(P.armarioFundo, 4, 96, 0.55),
    '--porta': tabuas(P.portaDoGuardaRoupa, 3, 150, 0.4), '--prateleira': tabuas(P.woodDark, 2, 256, 0.9),
  }),
  clube: () => ({
    '--tabuas': azulejos(P.vestiarioAzulejo, P.metalWhite, 80), '--fundo': chapa(P.vestiarioFundo, 192, false, 0, 0, true),
    '--porta': chapa(P.vestiarioFerro, 512), '--prateleira': chapa(P.vestiarioCornija, 1160), '--folha': chapa(P.vestiarioFerro, 270, true, 15),
  }),
  escola: () => ({
    '--tabuas': chapa(P.escolaArmarioAzul, 236), '--fundo': chapa(P.escolaArmarioFundo, 192, false, 0, 0, true),
    '--porta': chapa(P.escolaPortaDoArmario, 512), '--prateleira': chapa(P.escolaArmarioPorta, 1160), '--folha': chapa(P.escolaArmarioAzul, 270, true, 67, P.escolaArmarioAmarelo),
  }),
  atelie: () => ({
    '--tabuas': tabuas(P.boutiqueCarvalho, 4, 118, 0.9), '--fundo': perfurado(P.ateliePainel), '--porta': linho(P.atelieLinho, [P.tintaTurquesa, P.tintaVinho, P.tintaMostarda, P.tintaCeleste, P.tintaPessego, P.tintaVerdeFolha]),
    '--prateleira': tabuas(P.ateliePrateleira, 2, 256, 0.9),
  }),
  boutique: () => ({
    '--tabuas': molduras(P.boutiqueRosaClaro, 380, 760, 2, P.boutiqueOuro), '--fundo': molduras(P.boutiqueFundoDaArara, 300, 420, 1.2, P.boutiqueOuro),
    '--porta': linho(P.boutiqueNicho), '--prateleira': laca(P.boutiqueParede, P.boutiqueOuro), '--cabide': cabide(P.boutiqueCabide, P.boutiqueOuroEscuro),
  }),
  estufa: () => ({
    '--tabuas': tabuas(P.wood, 4, 118, 0.9), '--fundo': tabuas(P.estufaFundoDaArara, 4, 96, 0.35), '--porta': linho(P.estufaPortaDaArara),
    '--prateleira': tabuas(P.woodDark, 2, 256, 0.9), '--cabide': cabide(P.boutiqueCabide, P.woodDark),
  }),
};
const pintado = new Map<TemaDoMovel, Record<string, string>>();
const TEXTURAS = ['--tabuas', '--fundo', '--porta', '--prateleira', '--folha', '--cabide'];

/** Veste o painel com os materiais de um lugar (as texturas são pintadas na primeira vez que ele abre). */
export function vestirOMovel(painel: HTMLElement, tema: TemaDoMovel | null): void {
  painel.classList.toggle('movel', tema !== null);
  for (const t of Object.keys(PINTURA)) painel.classList.toggle(`tema-${t}`, t === tema);
  if (!tema) return;
  let p = pintado.get(tema); if (!p) pintado.set(tema, p = PINTURA[tema]());
  for (const nome of TEXTURAS) if (p[nome]) painel.style.setProperty(nome, p[nome]); else painel.style.removeProperty(nome);
}
