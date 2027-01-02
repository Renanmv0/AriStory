/**
 * O CÓDIGO DO BACKUP — o save inteiro num texto de copiar e colar.
 *
 * O progresso mora só no navegador (`SaveState`), e o navegador apaga sozinho
 * em alguns casos (o Safari do iPhone limpa o que o site guardou depois de 7
 * dias sem abrir). O backup é a saída que não depende de conta nenhuma:
 * "Copiar o meu progresso" gera este código, e "Restaurar" lê de volta.
 *
 * O save vai COMPACTADO (gzip, pelo `CompressionStream` do próprio navegador)
 * e em base64: um save cheio, que tem o caderninho escrito, cabe numa
 * mensagem. Navegador sem `CompressionStream` gera o código sem compactar, com
 * outro prefixo — os dois jeitos são lidos de volta, e o JSON puro também.
 */

const PREFIXO_COMPACTO = 'ARISTORY-1Z:';
const PREFIXO_SIMPLES = 'ARISTORY-1:';

function paraBase64(bytes: Uint8Array): string {
  let bin = '';
  const PEDACO = 0x8000;
  for (let i = 0; i < bytes.length; i += PEDACO) bin += String.fromCharCode(...bytes.subarray(i, i + PEDACO));
  return btoa(bin);
}

function deBase64(texto: string): Uint8Array {
  const bin = atob(texto.replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function passarPor(bytes: Uint8Array, fluxo: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const saida = new Blob([bytes as BlobPart]).stream().pipeThrough(fluxo);
  return new Uint8Array(await new Response(saida).arrayBuffer());
}

/** o save em texto (`SaveState.emTexto`) virando o código de copiar */
export async function codigoDoSave(save: string): Promise<string> {
  const bytes = new TextEncoder().encode(save);
  if (typeof CompressionStream !== 'undefined') {
    try {
      return PREFIXO_COMPACTO + paraBase64(await passarPor(bytes, new CompressionStream('gzip')));
    } catch {
      /* cai no código simples */
    }
  }
  return PREFIXO_SIMPLES + paraBase64(bytes);
}

/** o código colado virando o save em texto de volta; `null` se não for um código do AriStory */
export async function saveDoCodigo(codigo: string): Promise<string | null> {
  const t = codigo.trim();
  try {
    if (t.startsWith(PREFIXO_COMPACTO)) {
      if (typeof DecompressionStream === 'undefined') return null;
      const bytes = await passarPor(deBase64(t.slice(PREFIXO_COMPACTO.length)), new DecompressionStream('gzip'));
      return new TextDecoder().decode(bytes);
    }
    if (t.startsWith(PREFIXO_SIMPLES)) return new TextDecoder().decode(deBase64(t.slice(PREFIXO_SIMPLES.length)));
    // o save em JSON puro (o texto do localStorage copiado à mão) também vale
    if (t.startsWith('{')) return t;
  } catch {
    return null;
  }
  return null;
}
