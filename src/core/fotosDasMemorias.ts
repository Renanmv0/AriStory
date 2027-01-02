/**
 * AS FOTOS DAS MEMÓRIAS: quando uma memória nasce, o jogo tira uma foto da própria cena naquele quadro, e o diário a cola na página
 * (`ui/diario.ts`). Elas moram NESTE aparelho (IndexedDB), e não no save: o save vai para a nuvem e tem que ser pequeno, e a foto é
 * um enfeite — sem ela a memória ganha um adesivo ou o retrato de quem estava lá. Nada aqui pode falhar em voz alta.
 */
const BANCO = 'aristory-fotos', LOJA = 'fotos';
/** 4:3, do tamanho de uma foto aberta na tela do celular */
const LARGURA = 640, ALTURA = 480;

let banco: Promise<IDBDatabase | null> | null = null;
const abrir = (): Promise<IDBDatabase | null> => banco ??= new Promise((pronto) => {
  try {
    const p = indexedDB.open(BANCO, 1);
    p.onupgradeneeded = () => p.result.createObjectStore(LOJA);
    p.onsuccess = () => pronto(p.result); p.onerror = () => pronto(null); p.onblocked = () => pronto(null);
  } catch { pronto(null); }
});

/** a mesma memória ganha de novo num save recomeçado é outro dia: a data entra na chave */
export const chaveDaFoto = (m: { id: string; at: number }): string => `${m.id}@${m.at}`;

/** Recorta o meio do quadro que acabou de ser desenhado e guarda. Chame no mesmo quadro do desenho. */
export function guardarFoto(chave: string, tela: HTMLCanvasElement): void {
  try {
    const c = document.createElement('canvas'); c.width = LARGURA; c.height = ALTURA;
    const k = Math.min(tela.width / LARGURA, tela.height / ALTURA), w = LARGURA * k, h = ALTURA * k;
    c.getContext('2d')!.drawImage(tela, (tela.width - w) / 2, (tela.height - h) / 2, w, h, 0, 0, LARGURA, ALTURA);
    c.toBlob((b) => { if (b) void abrir().then((d) => { try { d?.transaction(LOJA, 'readwrite').objectStore(LOJA).put(b, chave); } catch { /* sem espaço: fica o adesivo */ } }); }, 'image/webp', 0.82);
  } catch { /* fica o adesivo */ }
}

const urls = new Map<string, string>();
/** O endereço da foto, ou `null` se este aparelho não a tem. */
export async function lerFoto(chave: string): Promise<string | null> {
  const pronta = urls.get(chave); if (pronta) return pronta;
  const d = await abrir(); if (!d) return null;
  const b = await new Promise<Blob | null>((ok) => { try { const p = d.transaction(LOJA).objectStore(LOJA).get(chave); p.onsuccess = () => ok((p.result as Blob | undefined) ?? null); p.onerror = () => ok(null); } catch { ok(null); } });
  if (!b) return null;
  const url = URL.createObjectURL(b); urls.set(chave, url); return url;
}
