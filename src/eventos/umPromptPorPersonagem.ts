import type { WorldBuilder } from '../world/WorldBuilder';
import type { Interactable } from '../world/Interactable';

/**
 * UM PROMPT POR PERSONAGEM NUM EVENTO (pedido do Renan, 2026-12-18: "quando tem alguma interação nova com certo
 * personagem em um evento, as outras interações continuam lá e às vezes aparece uma, às vezes outra […] durante o
 * evento deixe só as interações certas para o evento").
 *
 * Quem fica no mesmo lugar dentro e fora do evento (o Mano no quiosque, o Cookie na cabine, o Noel no bar) ganha
 * do evento um ponto novo do lado dos de sempre, e o HUD mostrava o mais perto — andando meio passo, trocava.
 * A regra, por personagem:
 *
 * - com um PASSO do evento esperando (o presente por dar, a surpresa por abrir), SÓ o do evento aparece: os de
 *   sempre e os do evento já feitos ficam calados;
 * - com tudo feito, o personagem volta ao de sempre, com UM prompt só: o de sempre (ou o do evento, quando é a
 *   mesma coisa, como a janela da sala) abre uma escolha com o resto — o que o evento deixou de rever entra lá,
 *   e nada se perde (o sorvete do Mano, o bilhete do Cookie).
 *
 * Calar é o `calado` do `Interactable` (o `enabled` é da cena e não muda). Roda DEPOIS de tudo da cena, todo quadro:
 * a cena e o evento ligam e desligam os pontos deles sozinhos.
 */
export interface PassoDoEvento {
  /** o id do ponto do evento (ou de um de sempre que o evento reescreve, como o guichê do Cookie) */
  id: string;
  /** o passo já foi: o ponto agora é só de rever */
  feito: (ponto: Interactable) => boolean;
  /** o ponto é do evento agora (quando é um de sempre reescrito); sem isso, basta ele estar ligado */
  ativo?: () => boolean;
}

export interface PromptDoPersonagem {
  /** o que a escolha pergunta, com tudo feito ("O que fazer com o Mano?") */
  pergunta: string;
  evento: readonly PassoDoEvento[];
  deSempre: readonly string[];
  /** com tudo feito, quem fica com o prompt: o de sempre (o padrão) ou o do evento */
  anfitriao?: 'deSempre' | 'evento';
}

export function umPromptPorPersonagem(w: WorldBuilder, grupos: readonly PromptDoPersonagem[]): void {
  if (!grupos.length) return;
  const acha = (id: string): Interactable | undefined => w.interactables.find((i) => i.id === id);
  const aplicar = (): void => {
    for (const grupo of grupos) {
      const normais = grupo.deSempre.map(acha).filter((i): i is Interactable => !!i);
      const passos = grupo.evento.map((p) => ({ p, it: acha(p.id) })).filter((e): e is { p: PassoDoEvento; it: Interactable } => !!e.it);
      for (const it of [...normais, ...passos.map((e) => e.it)]) { it.calado = false; it.junto = []; }
      const doEvento = passos.filter(({ p, it }) => (it.enabled || it.busy) && (p.ativo?.() ?? true));
      if (!doEvento.length) continue;
      const esperando = doEvento.filter(({ p, it }) => !p.feito(it));
      if (esperando.length) {
        const fica = new Set(esperando.map((e) => e.it));
        for (const it of [...normais, ...doEvento.map((e) => e.it)]) if (!fica.has(it)) it.calado = true;
        continue;
      }
      const vivos = normais.filter((n) => n.enabled);
      const eventos = doEvento.map((e) => e.it);
      const candidatos = grupo.anfitriao === 'evento' ? eventos : vivos;
      if (!candidatos.length) continue;
      // fica com o prompt o de zona maior: é ele que cobre o lugar dos outros
      const anfitriao = candidatos.reduce((a, b) => (b.radius > a.radius ? b : a));
      anfitriao.junto = [...vivos, ...eventos].filter((i) => i !== anfitriao);
      anfitriao.pergunta = grupo.pergunta;
      for (const o of anfitriao.junto) o.calado = true;
    }
  };
  aplicar();
  // no primeiro quadro, entra no FIM da fila: roda depois de tudo que a cena e o evento registraram
  let posto = false;
  w.onUpdate(() => {
    if (posto) return;
    posto = true;
    w.onUpdate(aplicar);
  });
}
