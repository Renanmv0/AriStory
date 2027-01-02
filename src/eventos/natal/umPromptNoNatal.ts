import type { WorldBuilder } from '../../world/WorldBuilder';
import { umPromptPorPersonagem, type PromptDoPersonagem } from '../umPromptPorPersonagem';
import {
  PRESENTE_CAPY, PRESENTE_COOKIE, PRESENTE_ESTELLA, PRESENTE_MANO, PRESENTE_NOEL, SOBREMESA, natalAtivo,
} from '../Natal';

/**
 * QUEM TEM PONTO DO NATAL NO MESMO LUGAR DOS DE SEMPRE (`eventos/umPromptPorPersonagem.ts`): com o passo do Natal
 * esperando, só ele aparece; feito, o personagem volta ao de sempre com o que o Natal deixou de rever na escolha.
 * Levantado por uma varredura de todas as etapas do Natal em todos os cenários (as portas nunca entram: calar uma
 * porta prende a dupla).
 */
export function umPromptNoNatal(w: WorldBuilder, cena: 'villa-lobos' | 'clube' | 'lojinha' | 'casa'): void {
  const g = w.game;
  if (!natalAtivo(g)) return;
  const f = (flag: string) => () => g.flag(flag);
  const grupos: Record<typeof cena, PromptDoPersonagem[]> = {
    'villa-lobos': [
      {
        pergunta: 'O Mano bateu as asinhas no balcão.',
        evento: [{ id: 'natal:sobremesa', feito: f(SOBREMESA) }, { id: 'natal:colher-do-mano', feito: f(PRESENTE_MANO) }],
        deSempre: ['parque:sorveteria', 'parque:mano'],
      },
      {
        pergunta: 'O Cookie abanou as orelhas do lado da cabine.',
        // o guichê é o de sempre, reescrito pelo Natal desde a sobremesa (`naBilheteria.ts`)
        evento: [{ id: 'parque:bilheteria', feito: f(PRESENTE_COOKIE), ativo: f(SOBREMESA) }],
        deSempre: ['parque:cookie'],
      },
    ],
    clube: [
      {
        pergunta: 'O Noel já está de leque aberto atrás do balcão.',
        evento: [{ id: 'natal:coqueteleira', feito: f(PRESENTE_NOEL) }],
        deSempre: ['clube:bar', 'clube:noel'],
      },
      {
        pergunta: 'O Capy acenou lá do alto da cadeira.',
        evento: [{ id: 'natal:boia-do-capy', feito: f(PRESENTE_CAPY) }],
        deSempre: ['clube:salva-vidas'],
      },
    ],
    lojinha: [
      {
        pergunta: 'O porta-agulhas está em cima do balcão.',
        evento: [{ id: 'natal:porta-agulhas', feito: f(PRESENTE_ESTELLA) }],
        deSempre: ['lojinha:caixa'],
        anfitriao: 'evento',
      },
    ],
    casa: [
      {
        pergunta: 'O Pelusa está esperando no peitoril.',
        // a janela é a mesma, dentro e fora do Natal: abrir a cortina, preparar o floco e dá-lo são os passos
        // (`primeiraNeve.ts`, `flocoDoPelusa.ts`); "Ver a neve" e "Brincar com o floco" já são o de depois
        evento: [{ id: 'natal:cortina', feito: (p) => !/^(Abrir a cortina|Preparar o floco|Dar o floco)/.test(p.label) }],
        deSempre: ['casa:janela'],
        anfitriao: 'evento',
      },
    ],
  };
  umPromptPorPersonagem(w, grupos[cena]);
}
