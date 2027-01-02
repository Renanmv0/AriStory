/*
 * O QUE CADA ENDEREÇO LIGA. O jogo de sempre (o link sem nada) tem tudo o que está no jogo; uma PÁGINA DE TESTE
 * (`?natal`, `?halloween`, `?bebito`, `?portaria`, `?aeroporto`, `?contaFalsa`, cada uma com o seu save à parte) mostra só o que ela
 * testa: o Natal não começa no meio do teste do Halloween, e as férias do Capy não tiram ele da estrada no teste do carro.
 */
const params = typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search);

/** o endereço tem este parâmetro? */
export const noEndereco = (nome: string): boolean => params.has(nome);
/** a página é o teste de alguma coisa, num save à parte */
export const PAGINA_DE_TESTE = ['natal', 'halloween', 'bebito', 'portaria', 'aeroporto', 'contaFalsa'].some(noEndereco);
