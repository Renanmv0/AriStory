import * as THREE from 'three';
import { ARI, RENAN } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir } from '../../world/fundir';
import { ARVORE_DOS_DESEJOS, ArvoreDosDesejos } from '../../world/natal/arvoreDosDesejos';
import { carregarALetra, cartaNaTela, type Cartinha } from './cartinhasDaArvore';
import { olharDePerto, type EnfeiteDePerto } from './olharDePerto';

/*
 * A ÁRVORE DOS DESEJOS na ceia (docs/NATAL.md §1.9; pedido do Renan, 2026-12-19). No lugar do pinheiro da festa da
 * direita (o par do pinheiro do Noel), uma árvore de inverno com as cartinhas da turma penduradas. Clicar numa
 * cartinha (ou o E no pé da árvore, que pega a próxima ainda não lida) leva a câmera até a árvore, a cartinha
 * escolhida se adianta e vira para a câmera, e ela abre na tela, na letra de quem escreveu (`cartinhasDaArvore.ts`).
 * Depois os dois comentam, e dá para ler a próxima sem a câmera voltar.
 */

export const CARTINHA_LIDA = (id: string): string => `natal:2026:cartinha:${id}`;
export const MEMORIA_DOS_DESEJOS = 'natal-2026-arvore-dos-desejos';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const { x: AX, z: AZ } = ARVORE_DOS_DESEJOS;

export function arvoreDosDesejosNaCeia(w: WorldBuilder, g: GameAPI): ArvoreDosDesejos {
  const arvore = new ArvoreDosDesejos();
  w.add(fundir(w.place(arvore.group, AX, 0, AZ, 0)));
  w.blockCircle(AX, AZ, 0.5);
  w.onUpdate((dt) => arvore.update(dt));
  w.aoDesmontar(() => arvore.dispose());

  const perto = olharDePerto(w);
  const lidas = () => {
    let n = 0;
    for (let i = 0; i < arvore.quantas; i++) if (g.flag(CARTINHA_LIDA(arvore.cartinha(i).id))) n++;
    return n;
  };
  /** a próxima depois de `i` (a primeira não lida; lidas todas, a seguinte da fila) */
  const proxima = (i: number): number => {
    for (let k = 1; k <= arvore.quantas; k++) {
      const j = (i + k) % arvore.quantas;
      if (!g.flag(CARTINHA_LIDA(arvore.cartinha(j).id))) return j;
    }
    return (i + 1) % arvore.quantas;
  };
  let atual = -1;
  // a câmera vem da direita da frente (o lado da câmera de sempre): de frente, o mourão do varal (6,2; −1,9) ficava
  // bem no meio da tomada
  const camera = V(AX + 1.95, 1.9, AZ + 2.75);

  const reagir = async (api: GameAPI, k: Cartinha) => {
    for (const [quem, texto] of k.reacao) await api.say(texto, quem === 'A' ? ARI.name : RENAN.name);
  };

  const ler = async (api: GameAPI) => {
    for (;;) {
      const k = arvore.cartinha(atual);
      arvore.destacar(atual, camera);
      await api.wait(0.7);
      await carregarALetra(k);
      api.som('folhear');
      await api.lerCarta(cartaNaTela(k));
      const primeira = !api.flag(CARTINHA_LIDA(k.id));
      api.setFlag(CARTINHA_LIDA(k.id));
      await reagir(api, k);
      if (primeira && lidas() === 1) {
        api.unlock({
          id: MEMORIA_DOS_DESEJOS, title: 'A árvore dos desejos', place: 'Ceia no Villa-Lobos', icon: '💌',
          note: 'Na ceia, uma árvore sem folha toda pendurada de cartinhas: cada um da turma escreveu um desejo de Natal, na letra de cada um. A gente leu uma por uma.',
        });
      }
      if (primeira) api.toast(`Cartinhas lidas: ${lidas()} de ${arvore.quantas}`, '💌');
      const i = await api.ask('Ler outra cartinha?', ['💌 A próxima', 'Chega por agora']);
      if (i !== 0) break;
      atual = proxima(atual);
    }
    arvore.destacar(null);
  };

  const enfeite: EnfeiteDePerto = {
    id: 'arvore-dos-desejos', label: 'Ler as cartinhas da árvore', icone: '💌',
    centro: () => (atual >= 0 ? arvore.meioDaCartinha(atual) : V(AX, 1.6, AZ)),
    ponto: { x: AX - 0.6, z: AZ + 1.25, raio: 0.9 },
    chegada: { de: camera.clone(), para: V(AX, 1.55, AZ), fov: 52 },
    deriva: { de: V(AX + 1.6, 1.8, AZ + 2.3), para: V(AX, 1.6, AZ), fov: 52 },
    dupla: [{ x: 3.6, z: -1.9 }, { x: 4.45, z: -1.25 }],
    miolo: ler,
  };
  // o E no pé da árvore pega a próxima ainda não lida (a primeira vez, a que está de frente para quem chega)
  w.interact({
    id: 'natal:arvore-dos-desejos', x: enfeite.ponto!.x, z: enfeite.ponto!.z, radius: enfeite.ponto!.raio, priority: 1,
    label: enfeite.label, icon: enfeite.icone,
    onInteract: async (api) => {
      if (perto.olhando) return;
      atual = proxima(atual < 0 ? arvore.quantas - 1 : atual);
      await perto.ver(api, enfeite);
    },
  });
  // ou clicar direto numa cartinha
  w.clicavel(arvore.cartinhas, {
    dicaNoPonto: (p) => {
      if (perto.olhando) return null;
      const i = arvore.maisPerto(p);
      return { texto: `💌 Cartinha ${arvore.cartinha(i).de}`, onde: arvore.meioDaCartinha(i).add(V(0, 0.3, 0)) };
    },
    aoClicar: (api, p) => {
      if (perto.olhando || api.emDialogo()) return;
      atual = arvore.maisPerto(p);
      void perto.ver(api, enfeite);
    },
  });

  // gancho de teste: ler uma cartinha pelo id, sem andar nem mirar
  w.root.userData.arvoreDosDesejos = {
    arvore,
    ids: Array.from({ length: arvore.quantas }, (_, i) => arvore.cartinha(i).id),
    meio: (id: string) => {
      const i = Array.from({ length: arvore.quantas }, (_, k) => k).find((k) => arvore.cartinha(k).id === id);
      return i === undefined ? null : arvore.meioDaCartinha(i).toArray();
    },
    ler: (id: string) => {
      const i = Array.from({ length: arvore.quantas }, (_, k) => k).find((k) => arvore.cartinha(k).id === id);
      if (i === undefined || perto.olhando) return null;
      atual = i;
      return perto.ver(g, enfeite);
    },
    lidas,
    get atual() { return atual >= 0 ? arvore.cartinha(atual).id : null; },
    get olhando() { return perto.olhando; },
    tapa: (x: number, z: number) => perto.tapa(enfeite, x, z),
    dupla: enfeite.dupla,
  };
  return arvore;
}
