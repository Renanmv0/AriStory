import { PALETTE as P } from '../palette';

/**
 * ================================================== AS LINHAS DE ÔNIBUS
 *
 * O desenho é do Renan (2026-12-25): "o ônibus ele só vai da casa até o Villa Lobos; aí temos que pegar o outro ônibus
 * para chegar do Villa Lobos até o clube; do clube teríamos que ir do clube até a escola". Cada ônibus anda UMA parada
 * e volta, e quem quer ir direto a qualquer lugar vai de Bebito Mobile — é o que dá serventia ao carro.
 *
 *    casa ──verde── Villa Lobos ──azul── clube ──amarela── escola
 *
 * O Villa Lobos tem DOIS pontos: o do portão (a linha verde) e o da rua do lado (a azul); as setas de um apontam para o
 * outro. Aqui mora só a conta, sem three nem jogo: quem desenha é `world/pontoDeOnibus.ts`, e quem liga na cena,
 * `eventos/pontosDeOnibus.ts`.
 */
export type Parada = 'casa' | 'parque' | 'clube' | 'escola';
export type Linha = 'verde' | 'azul' | 'amarela';
/** cada ponto do mundo (o Villa Lobos tem dois) */
export type Ponto = 'casa' | 'portao' | 'rua' | 'clube' | 'escola';

export const PARADAS: Record<Parada, { nome: string; curto: string; pra: string }> = {
  casa: { nome: 'Casa', curto: 'Casa', pra: 'pra casa' },
  parque: { nome: 'Villa Lobos', curto: 'Villa Lobos', pra: 'pro parque' },
  clube: { nome: 'Clube', curto: 'Clube', pra: 'pro clube' },
  escola: { nome: 'Escola do Gatito', curto: 'Escola', pra: 'pra escola' },
};

/** as paradas na ordem do caminho (de cima para baixo no painel) */
export const CAMINHO: readonly Parada[] = ['casa', 'parque', 'clube', 'escola'];

export const LINHAS: Record<Linha, { cor: number; pontas: readonly [Parada, Parada] }> = {
  verde: { cor: P.linhaVerde, pontas: ['casa', 'parque'] },
  azul: { cor: P.linhaAzul, pontas: ['parque', 'clube'] },
  amarela: { cor: P.linhaAmarela, pontas: ['clube', 'escola'] },
};

export const PONTOS: Record<Ponto, { parada: Parada; linhas: readonly Linha[] }> = {
  casa: { parada: 'casa', linhas: ['verde'] },
  portao: { parada: 'parque', linhas: ['verde'] },
  rua: { parada: 'parque', linhas: ['azul'] },
  clube: { parada: 'clube', linhas: ['azul', 'amarela'] },
  escola: { parada: 'escola', linhas: ['amarela'] },
};

/** para onde se vai de um ponto; a linha da escola só roda depois do convite da Luna (`escola-aberta`) */
export function destinosDoPonto(ponto: Ponto, escolaAberta: boolean): Array<{ linha: Linha; para: Parada }> {
  const aqui = PONTOS[ponto].parada;
  return PONTOS[ponto].linhas
    .map((linha) => ({ linha, para: LINHAS[linha].pontas.find((p) => p !== aqui)! }))
    .filter(({ linha }) => linha !== 'amarela' || escolaAberta || aqui === 'escola');
}
