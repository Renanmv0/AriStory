/**
 * Embaralha um código do computador do quarto (`src/eventos/codigos/`), para colar em `CODIGOS`. O código em si nunca entra
 * no repositório, que é público: nem no arquivo, nem no teste, nem no commit.
 *
 * Uso: node scripts/embaralharCodigo.mjs "as palavras do codigo"
 */
import { build } from 'esbuild';

const saida = await build({ entryPoints: ['src/eventos/codigos/conferir.ts'], bundle: true, write: false, format: 'esm' });
const { embaralhar, limparCodigo } = await import(`data:text/javascript;base64,${Buffer.from(saida.outputFiles[0].text).toString('base64')}`);
const texto = process.argv[2] ?? '';
if (limparCodigo(texto).length < 16) { console.error('Curto demais: use umas quatro palavras (16 letras ou mais).'); process.exit(1); }
console.log(await embaralhar(texto));
