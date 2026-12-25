import type * as THREE from 'three';
import type { GameAPI } from '../core/types';
import type { WorldBuilder } from '../world/WorldBuilder';
import type { Interactable } from '../world/Interactable';
import { ARI, RENAN } from '../characters/cast';
import { fundir } from '../world/fundir';
import { PARADAS, PONTOS, destinosDoPonto, type Parada, type Ponto } from '../world/linhasDeOnibus';
import { PONTO_DE_ONIBUS, cartaDasLinhas, pontoDeOnibus } from '../world/pontoDeOnibus';
import { bebitoMobileNestaPagina } from './BebitoMobile';
import { temBebitoMobile } from './bebitoMobile/presente';

/**
 * OS PONTOS DE ÔNIBUS NAS CENAS (o desenho das linhas é do Renan: `world/linhasDeOnibus.ts`).
 *
 * `montarOPonto` põe o abrigo e os colisores e liga a leitura do painel; `pegarOOnibus` é o prompt de embarcar, que cada
 * cena põe onde se embarca (na porta do ônibus parado, ou na frente do banco). Com um destino só, o prompt já diz para
 * onde ("Pegar o ônibus pro parque") e vai; com dois (o clube, depois da Luna), pergunta.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const escolaAberta = (g: GameAPI): boolean => g.flag('escola-aberta');
/** já leram o painel uma vez */
const LERAM_AS_LINHAS = 'onibus:leram-as-linhas';

/** a cena e a entrada em que o ônibus deixa a dupla */
function ondeDesce(de: Parada, para: Parada): [string, string] {
  switch (para) {
    // (sem a frente da casa — o jogo de antes do Bebito Mobile —, desce-se na porta da sala)
    case 'casa': return bebitoMobileNestaPagina() ? ['frente-da-casa', 'do-onibus'] : ['casa', 'da-rua'];
    case 'parque': return ['villa-lobos', de === 'casa' ? 'do-onibus' : 'clube'];
    case 'clube': return ['clube', 'portaria'];
    case 'escola': return ['escola-patio', 'do-onibus'];
  }
}

/** o abrigo de um ponto na cena: a peça, os colisores (o fundo, a ponta de vidro e o painel) e o "Ver as linhas" */
export function montarOPonto(w: WorldBuilder, ponto: Ponto, em: { x: number; z: number; giro: number }): THREE.Group {
  const g = w.game, F = PONTO_DE_ONIBUS;
  const peca = w.add(fundir(w.place(pontoDeOnibus(ponto, escolaAberta(g)), em.x, 0, em.z, em.giro)));
  const c = Math.cos(em.giro), s = Math.sin(em.giro);
  const noMundo = (x: number, z: number): [number, number] => [em.x + x * c + z * s, em.z - x * s + z * c];
  // (o giro do colisor tem o sinal contrário ao da peça)
  w.blockBox(...noMundo(0, F.fundo.z), F.fundo.meiaLargura, F.fundo.meiaFundura, -em.giro);
  w.blockBox(...noMundo(F.painel.x, F.painel.z), F.painel.meiaLargura, F.painel.meiaFundura, -em.giro);
  const [x, z] = noMundo(F.leitura.x, F.leitura.z);
  w.interact({
    id: `ponto:linhas:${ponto}`, x, z, radius: 1.0,
    label: 'Ver as linhas', icon: '🗺️', highlight: peca,
    onInteract: async () => {
      g.som('folhear');
      await g.lerCarta(cartaDasLinhas(ponto, escolaAberta(g)));
      if (g.flag(LERAM_AS_LINHAS)) return;
      g.setFlag(LERAM_AS_LINHAS);
      const A = ARI.name, R = RENAN.name;
      const falas: Array<[string, string]> = [[R, 'Cada ônibus anda uma parada. Desceu, pega o próximo.'], [A, 'E pra ir direto?']];
      falas.push(...(temBebitoMobile(g) ? [[R, 'Pra ir direto a gente tem o Bebito.']] : [[R, 'Só se a gente tivesse um carro.'], [A, 'Um dia.']]) as Array<[string, string]>);
      for (const [quem, texto] of falas) await g.say([texto], quem);
      g.unlock({ id: 'ponto-de-onibus', title: 'Uma parada de cada vez', place: PARADAS[PONTOS[ponto].parada].nome, icon: '🚌',
        note: 'De casa pro parque, do parque pro clube, do clube pra escola. A gente leu o painel do ponto até decorar as três linhas.' });
    },
  });
  return peca;
}

/** o prompt de EMBARCAR de um ponto */
export function pegarOOnibus(w: WorldBuilder, ponto: Ponto, em: { id: string; x: number; z: number; radius?: number; highlight: THREE.Object3D }): Interactable {
  const g = w.game, aqui = PONTOS[ponto].parada;
  const destinos = (): Parada[] => destinosDoPonto(ponto, escolaAberta(g)).map((d) => d.para);
  const rotulo = (): string => { const d = destinos(); return d.length === 1 ? `Pegar o ônibus ${PARADAS[d[0]].pra}` : 'Pegar o ônibus'; };
  const embarcar = (api: GameAPI, para: Parada): void => { api.som('portaDoOnibus'); api.goTo(...ondeDesce(aqui, para)); };
  const it = w.interact({
    id: em.id, x: em.x, z: em.z, radius: em.radius ?? 2.4, label: rotulo(), icon: '🚌', highlight: em.highlight,
    onInteract: async (api) => {
      const d = destinos();
      if (d.length === 1) { embarcar(api, d[0]); return; }
      const k = await api.ask('Pra onde a gente vai?', [...d.map((p) => (p === 'parque' ? 'Parque' : PARADAS[p].nome)), `Ficar ${aqui === 'clube' ? 'no clube' : 'aqui'}`]);
      if (d[k]) embarcar(api, d[k]);
    },
  });
  // (a linha da escola abre no meio da visita: o rótulo acompanha)
  w.onUpdate(() => { it.label = rotulo(); });
  return it;
}
