import cleanMyBelly from './gravados/cleanMyBelly.mp3?url';
import cleanMyBellyLongo from './gravados/cleanMyBellyLongo.mp3?url';
import gritoDoPibble from './gravados/gritoDoPibble.mp3?url';
import washMyBelly from './gravados/washMyBelly.mp3?url';

/**
 * OS SONS GRAVADOS: som de verdade, de arquivo (decisão do Renan, 2026-12-22, a partir do áudio do meme do pibble que ele
 * mandou). O jeito da casa continua sendo o som desenhado na hora; gravado é para o que só tem graça sendo O som.
 *
 * Só baixa quem precisa: a cena chama `carregarGravados([...])` ao montar. Enquanto o arquivo não chegou (ou se não chegar),
 * `tocarGravado` devolve `false` e a receita toca o sintetizado no lugar. Som novo: o arquivo em `gravados/` (mono, cortado
 * rente, pico em −1,5 dB), uma linha aqui e uma receita em `efeitos.ts`.
 */
const ARQUIVOS = { washMyBelly, cleanMyBelly, cleanMyBellyLongo, gritoDoPibble } as const;
export type Gravado = keyof typeof ARQUIVOS;
const prontos = new Map<Gravado, AudioBuffer>(), aCaminho = new Map<Gravado, Promise<void>>();

export function carregarGravados(quais: readonly Gravado[]): Promise<void> {
  return Promise.all(quais.map((q) => {
    const ja = aCaminho.get(q); if (ja) return ja;
    // (o decodificador é um contexto sem saída: vale antes do primeiro toque na tela, quando o do jogo ainda não existe)
    const indo = fetch(ARQUIVOS[q]).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).then((b) => { prontos.set(q, b); }).catch(() => { aCaminho.delete(q); });
    aCaminho.set(q, indo); return indo;
  })).then(() => {});
}

export function tocarGravado(ctx: BaseAudioContext, destino: AudioNode, quando: number, qual: Gravado, vol: number): boolean {
  const som = prontos.get(qual); if (!som) { void carregarGravados([qual]); return false; }
  const fonte = ctx.createBufferSource(), ganho = ctx.createGain(); fonte.buffer = som; ganho.gain.value = vol; fonte.connect(ganho).connect(destino); fonte.start(quando); return true;
}
