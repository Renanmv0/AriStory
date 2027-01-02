/**
 * O EMBARALHO DOS CÓDIGOS. O código do jogo é público, então nenhum código fica escrito nele: fica só o resultado de uma
 * conta demorada de um lado só (PBKDF2). Quem digita refaz a conta e compara. Código novo: `node scripts/embaralharCodigo.mjs`.
 */
const SAL = 'aristory:nao-abra', VOLTAS = 210000;

/** maiúscula, acento, espaço, traço e ponto não contam */
export const limparCodigo = (texto: string): string => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export async function embaralhar(texto: string): Promise<string> {
  const letras = new TextEncoder(), chave = await crypto.subtle.importKey('raw', letras.encode(limparCodigo(texto)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: letras.encode(SAL), iterations: VOLTAS }, chave, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
