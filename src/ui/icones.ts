/**
 * OS ÍCONES DESENHADOS das telas (`docs/REVISAO-DAS-TELAS.md`, §4 e §6): no lugar do emoji, que muda de desenho em cada aparelho.
 * Contorno na cor do texto e miolo pintado, todos no mesmo quadro de 32 × 32 e com o mesmo traço.
 */
const ic = (corpo: string): string => `<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${corpo}</svg>`;
const ROSA = '#f28ca6', AMARELO = '#ffd15c', VERDE = '#8ecb8a', AZUL = '#8cc8ea', CREME = '#fff6e6', MADEIRA = '#d9a066', LILAS = '#c3b2ec', VERMELHO = '#dd5c63';

export const ICONES = {
  voltar: ic(`<path fill="${CREME}" d="M10.5 6.300c0-1.4 1.5-2.2 2.7-1.500l13 9.200c1.2.9 1.2 3.1 0 4l-13 9.200c-1.2.7-2.7-.1-2.7-1.500V6.300Z"/>`),
  som: ic(`<path fill="${AZUL}" d="M4 12.500h5l7.5-6v19L9 19.500H4v-7Z"/><path d="M20.5 12.200c1.9 2.2 1.9 5.4 0 7.600M24.3 8.800c3.7 4.2 3.7 10.2 0 14.4"/>`),
  somBaixo: ic(`<path fill="${AZUL}" d="M4 12.500h5l7.5-6v19L9 19.500H4v-7Z"/><path d="M20.5 12.200c1.9 2.2 1.9 5.4 0 7.600"/>`),
  mudo: ic(`<path fill="#d9d3e2" d="M4 12.500h5l7.5-6v19L9 19.500H4v-7Z"/><path d="m21 12.5 7 7M28 12.500l-7 7"/>`),
  controles: ic(`<path fill="${LILAS}" d="M10 9.500h12c4 0 6.8 4 7.3 10.5.3 4.3-3.5 5.6-5.8 2.800L21 19.800H11l-2.5 3c-2.3 2.8-6.1 1.5-5.8-2.800C3.2 13.5 6 9.5 10 9.500Z"/><path d="M10.5 12.500v5M8 15h5"/><circle cx="20" cy="16.5" r="1" fill="currentColor"/><circle cx="23" cy="13.5" r="1" fill="currentColor"/>`),
  /** o caderno de figurinos: o vestido no cabide (o de livro se confundia com o diário) */
  caderno: ic(`<path d="M16 8.500V7.800c0-.8.5-1.2 1.100-1.600a2 2 0 1 0-3-1.700M16 8.500l-7 4.200h14L16 8.500Z"/><path fill="#8fc7e8" d="M12.300 12.700h7.400l-1.200 4.800 5.300 9.200c-5 1.900-10.600 1.900-15.600 0l5.300-9.200-1.200-4.800Z"/><path fill="${AMARELO}" d="M13 17h6v2h-6z"/>`),
  /** a caderneta do que fazer: um carimbo com o peixe */
  oQueFazer: ic(`<path fill="#7fb0c9" d="M8 4h16.5c1 0 1.5.6 1.5 1.5v21c0 .9-.6 1.5-1.5 1.5H8V4Z"/><path d="M8 4v24M4.5 9.5H8M4.5 16H8M4.5 22.5H8"/><circle fill="${CREME}" cx="17" cy="16" r="6"/><path stroke="#c0392f" d="m14.3 16.200 2 2 3.5-4"/>`),
  carimbado: ic('<path stroke-width="3.4" d="m8 16.5 5.5 6L24.5 10"/>'),
  conta: ic(`<path fill="${AZUL}" d="M9.5 24.500c-3.6 0-6-2.3-6-5.3 0-2.9 2.2-5 5-5.200C9.3 9.9 12.3 7.5 16 7.500c4 0 7.2 2.7 7.8 6.6 2.7.3 4.7 2.4 4.7 5.1 0 3-2.4 5.3-5.5 5.300H9.500Z"/><path d="m12.5 17.5 2.7 2.7 4.8-5"/>`),
  backup: ic(`<path fill="${MADEIRA}" d="M4.5 13h23v11.500c0 1.4-1 2.5-2.5 2.500H7c-1.5 0-2.5-1.1-2.5-2.500V13Z"/><path fill="${AMARELO}" d="M6.5 13c0-4.5 3-8 9.5-8s9.5 3.5 9.5 8h-19Z"/><path fill="${CREME}" d="M13.5 11.500h5v5.500a2.5 2.5 0 0 1-5 0v-5.500Z"/><path d="M4.5 13h9M18.5 13h9"/>`),
  recomecar: ic('<path d="M7 11.500a10.5 10.5 0 1 1-1.3 7.5"/><path d="M6.5 5v7h7"/>'),
  copiar: ic(`<path fill="${CREME}" d="M12 11h14v16H12z"/><path d="M8.5 21H6V5h14v2.5"/><path d="M16 16.500h6M16 21h6"/>`),
  baixar: ic(`<path fill="${VERDE}" d="M13 4.500h6V14h5l-8 8.500L8 14h5V4.500Z"/><path d="M5 27.500h22"/>`),
  estrela: ic(`<path fill="${AMARELO}" d="M14 5c1 6 3 8.2 9 9.5-6 1.3-8 3.5-9 9.5-1-6-3-8.2-9-9.5 6-1.3 8-3.5 9-9.500Z"/><path fill="${CREME}" d="M24.5 19c.5 2.7 1.5 3.7 4 4.2-2.5.6-3.5 1.6-4 4.3-.5-2.7-1.5-3.7-4-4.3 2.5-.5 3.5-1.5 4-4.200Z"/>`),
  trocar: ic(`<circle fill="${ROSA}" cx="9.5" cy="12" r="4.5"/><circle fill="${VERDE}" cx="22.5" cy="20" r="4.5"/><path d="M17.5 6.500c4 0 6.5 2 7 5.500l2.3-2M24.5 12l-2.6-1.800M14.5 25.500c-4 0-6.5-2-7-5.500l-2.3 2M7.5 20l2.6 1.8"/>`),
  mochila: ic(`<path d="M12 7.500V6a4 4 0 0 1 8 0v1.5"/><path fill="${VERMELHO}" d="M7 14.500c0-4.2 3-7.2 7-7.200h4c4 0 7 3 7 7.200V25c0 1.4-1.1 2.5-2.5 2.500h-13C8.1 27.5 7 26.4 7 25V14.500Z"/><path fill="${AMARELO}" d="M11 18h10v5.500c0 .8-.7 1.5-1.5 1.500h-7c-.8 0-1.5-.7-1.5-1.500V18Z"/><path d="M11 20.500h10M13 12.500h6"/>`),
  diario: ic(`<path fill="${ROSA}" d="M7 6.500C7 5.1 8.1 4 9.5 4H25v20H9.500A2.5 2.5 0 0 0 7 26.500v-20Z"/><path fill="${CREME}" d="M25 24v4H9.500a2 2 0 0 1 0-4H25Z"/><path fill="${CREME}" d="M16.5 17.500c-3-2.2-4.3-3.7-4.3-5.3 0-2.5 3.2-3 4.3-.7 1.1-2.3 4.3-1.8 4.3.7 0 1.6-1.3 3.1-4.3 5.300Z"/>`),
  girarEsquerda: ic('<path d="M8 12.500a9.5 9.5 0 1 1-.8 7"/><path d="M7 5.500v7.500h7.5"/>'),
  girarDireita: ic('<path d="M24 12.500a9.5 9.5 0 1 0 .8 7"/><path d="M25 5.500v7.500h-7.5"/>'),
  dedo: ic(`<path fill="${CREME}" d="M12 26.500c-2-2.5-4.8-5.2-5.5-7-.6-1.7 1.4-2.9 2.9-1.600l2.1 1.900V9.300c0-2.6 3.7-2.6 3.7 0v5.500l6.3 1.200c1.7.3 2.7 1.7 2.5 3.400l-.8 7.100H12Z"/><path d="M5.5 9 3 11.200l2.5 2.200M21.5 6.5 24 8.8 21.5 11M3 11.200h5M19 8.800h5"/>`),
  mouse: ic(`<rect fill="${CREME}" x="9" y="4" width="14" height="24" rx="7"/><path fill="${ROSA}" d="M14.5 9.500a1.5 1.5 0 0 1 3 0v3.500a1.5 1.5 0 0 1-3 0V9.500Z"/><path d="M27 9v8M25.3 10.8 27 9l1.7 1.800M25.3 15.2 27 17l1.7-1.8"/>`),
  beijo: ic(`<path fill="${VERMELHO}" d="M3.5 15.500c3-1.5 5-6 8.5-6 1.8 0 2.8 1.3 4 1.300s2.2-1.3 4-1.300c3.5 0 5.5 4.5 8.5 6-3 4.5-7 8-12.5 8s-9.5-3.5-12.5-8Z"/><path d="M3.5 15.500c5 1.3 8-.2 12.5 1 4.5-1.2 7.5.3 12.5-1"/>`),
  maos: ic(`<path fill="${ROSA}" d="M16 12.800c-5-3.7-6.5-5.7-6.5-7.9 0-3.4 4.7-4 6.5-.8 1.8-3.2 6.5-2.6 6.5.8 0 2.2-1.5 4.2-6.5 7.900Z"/><path fill="${CREME}" d="M2.5 18.5 8 16.300c1.2-.5 2.3-.3 3.3.4L16 20l4.7-3.300c1-.7 2.1-.9 3.3-.4l5.5 2.200v7l-5 .3-5.5 3c-1.9 1-4.1 1-6 0l-5.5-3-5-.3v-7Z"/><path d="m16 20-3.5 3M16 20l3.5 3"/>`),
  lixo: ic(`<path fill="${ROSA}" d="M8 11h16l-1.4 14.500c-.1 1.200-1 2-2.200 2h-8.800c-1.200 0-2.100-.8-2.200-2L8 11Z"/><path d="M5.500 11h21M12.500 10.500V7.500c0-1.100.9-2 2-2h3c1.100 0 2 .9 2 2v3M13.500 15.500l.6 7.500M18.500 15.500l-.6 7.500"/>`),
  mao: ic(`<path fill="${CREME}" d="M9 17V9.500a1.900 1.900 0 0 1 3.800 0V15 7a1.900 1.900 0 0 1 3.800 0v8-6.500a1.900 1.900 0 0 1 3.800 0V16v-4a1.900 1.900 0 0 1 3.800 0v8c0 4.500-3 7.500-7.500 7.500-4 0-5.700-1.700-7.700-5L5.800 18c-1-1.900 1.300-3.200 2.600-1.700l.6.7Z"/>`),
} as const;
export type NomeDoIcone = keyof typeof ICONES;
/** o ícone e o rótulo de um botão (o texto num `span`, para o teste e o leitor de tela lerem só ele) */
export const comIcone = (nome: NomeDoIcone, texto: string): string => `${ICONES[nome]}<span>${texto}</span>`;
