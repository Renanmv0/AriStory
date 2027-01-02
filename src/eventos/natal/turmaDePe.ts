import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { modeloDoVisitante, type ModeloDeVisitante } from '../../world/visitantesDaPortaria';
import { FICHAS } from '../../minigames/portaria/personagens';
import { BARRAQUINHA } from '../../world/natal/barraquinhaDeNatal';
import { ITENS } from '../../world/itens';
import { ARI, RENAN } from '../../characters/cast';
import type { Gina } from '../../entities/bichos/Gina';
import { FEIRA_DA_CEIA, naBarraquinha } from './clareiraDaCeia';
import { PONTA_DA_MESA_ANDOU } from './mesaDaCeia';

/*
 * A TURMA DE PÉ NA CEIA (a etapa 3 da ceia viva, `docs/NATAL.md` §1.5; o Renan pediu "alguns da turma de pé", e
 * depois, ao aprovar a etapa: "na hora da foto todos devem estar na mesa!").
 *
 *  - o COOKIE atende a barraquinha de DOCES (em cima do caixote, atrás do balcão) e dá um brigadeirinho a cada um;
 *  - o TATÁ, o entregador do Papita, serve o CHOCOLATE QUENTE (a cena das canecas é de `coisasDaCeia.ts`);
 *  - um dos DOGÕES se esquenta na FOGUEIRA;
 *  - a GINA recebe quem chega, ao pé do ARCO, por dentro (a portaria da festa).
 *
 * O modelo SENTADO de cada um continua montado na cadeira, só escondido (`sentadoVisivel`), e o de pé é outro
 * modelo vivo, do mesmo tamanho. Na hora da FOTO (o brinde e a noite dos presentes, que a cena chama pelo
 * `comCamera(…, posar)`), `naMesa(true)` troca os dois: os de pé somem, os sentados voltam às cadeiras, e a Gina volta
 * ao lugar dela ao lado da mesa (onde ela sempre saiu na foto); `naMesa(false)` devolve cada um ao posto. A troca é
 * feita com a câmera de cena já na mesa: na isométrica ninguém some na frente de ninguém.
 */

/** o lugar da Gina ao lado da mesa (o de sempre, o da foto) e o posto dela no arco */
const GINA_NA_MESA = { x: -4.18 - PONTA_DA_MESA_ANDOU, z: -1.38, giro: 0.42 };
const GINA_NO_ARCO = { x: -2.45, z: 5.55, giro: 2.2 };
/** o Dogão de pé do lado da fogueira, olhando o fogo */
const DOGAO_NO_FOGO = { x: 6.85, z: 4.55 };

export interface ConvidadosDaCeia {
  destaques: Map<string, ModeloDeVisitante>;
  gina: Gina;
  escalas: Map<string, number>;
  sentadoVisivel(id: string, sim: boolean): void;
  sentadoAVista(id: string): boolean;
}

interface DePe {
  id: string;
  modelo: ModeloDeVisitante;
}

export function turmaDePe(w: WorldBuilder, g: GameAPI, c: ConvidadosDaCeia) {
  const dePe: DePe[] = [];
  /** um convidado de pé num ponto, virado para `giro`, em cima de `y` (o caixote da barraca) */
  function por(id: string, x: number, z: number, giro: number, y = 0): ModeloDeVisitante {
    const m = modeloDoVisitante(id, FICHAS[id].retrato);
    m.group.scale.setScalar(c.escalas.get(id) ?? 0.6);
    const bicho = m.group.userData.bicho;
    if (bicho) {
      bicho.sentarEm(x, z, giro, y);
      bicho.levantar();
    } else {
      m.group.position.set(x, y, z);
      m.group.rotation.y = giro;
    }
    m.group.name = 'de-pe-' + id;
    m.update(0.1);
    w.add(m.group);
    w.onUpdate((dt) => { if (m.group.visible) m.update(dt); });
    w.aoDesmontar(() => m.dispose());
    c.sentadoVisivel(id, false);
    dePe.push({ id, modelo: m });
    return m;
  }
  const { vendedor } = BARRAQUINHA;
  const pDoces = naBarraquinha('doces', vendedor.x, vendedor.z);
  const cookie = por('cookie', pDoces.x, pDoces.z, FEIRA_DA_CEIA.doces.giro, vendedor.y);
  const pChoco = naBarraquinha('chocolate', vendedor.x + 0.12, vendedor.z);
  const tata = por('tata', pChoco.x, pChoco.z, FEIRA_DA_CEIA.chocolate.giro, vendedor.y);
  const f = FEIRA_DA_CEIA.fogueira;
  const dogao = por('dogoes', DOGAO_NO_FOGO.x, DOGAO_NO_FOGO.z, Math.atan2(f.x - DOGAO_NO_FOGO.x, f.z - DOGAO_NO_FOGO.z));
  w.blockCircle(DOGAO_NO_FOGO.x, DOGAO_NO_FOGO.z, 0.3);
  // a Gina sai do lado da mesa e vai para o arco
  const ginaNoArco = (): void => { c.gina.sentarEm(GINA_NO_ARCO.x, GINA_NO_ARCO.z, GINA_NO_ARCO.giro); c.gina.levantar(); };
  ginaNoArco();
  w.blockCircle(GINA_NO_ARCO.x, GINA_NO_ARCO.z, 0.42);

  let naMesaAgora = false;
  /** TODOS NA MESA (a foto): os de pé somem, os sentados voltam, a Gina volta ao lado da mesa; `false` desfaz */
  function naMesa(sim: boolean): void {
    if (sim === naMesaAgora) return;
    naMesaAgora = sim;
    for (const { id, modelo } of dePe) {
      modelo.group.visible = !sim;
      c.sentadoVisivel(id, sim);
    }
    if (sim) { c.gina.sentarEm(GINA_NA_MESA.x, GINA_NA_MESA.z, GINA_NA_MESA.giro); c.gina.levantar(); }
    else ginaNoArco();
  }

  // ---------------------------------------------------------------- as conversas de quem está de pé
  /** a conversa no ponto da frente de quem está de pé (na isométrica, como as conversas do parque) */
  const conversa = (x: number, z: number, label: string, icon: string, id: string, fala: () => Promise<void>) =>
    w.interact({ id: 'natal:ceia:' + id, x, z, radius: 1.05, label, icon, onInteract: async () => { await fala(); } });

  // o COOKIE: um brigadeirinho para cada um, na mochila (uma vez por visita à ceia)
  let deuDoce = false;
  const frenteDoces = naBarraquinha('doces', 0.15, BARRAQUINHA.frente + 0.75);
  conversa(frenteDoces.x, frenteDoces.z, 'Pegar um brigadeirinho', '🍫', 'brigadeirinho', async () => {
    cookie.gesticular(1.2);
    if (deuDoce) {
      await g.say(['Mais um? Eu deixaria… mas aí sobra menos pro Papai Noel. Ele já comeu três.'], 'Cookie');
      return;
    }
    await g.say(['Oi, bebitos… Eu fiquei com a barraquinha dos doces. É a melhor barraquinha: dá pra provar tudo.'], 'Cookie');
    await g.say([`Cookie, esses brigadeiros têm forminha de Natal!`], RENAN.name);
    await g.say(['Vermelha, dourada e verde. Escolhi uma por uma. Um pra cada um, que é o tamanho certo de felicidade.'], 'Cookie');
    const doAri = g.storeItem(ITENS.docinhoDoCookie, ARI.id);
    const doRenan = g.storeItem(ITENS.docinhoDoCookie, RENAN.id);
    deuDoce = true;
    g.som('pegar');
    g.soltarCoracoes();
    g.toast(doAri === 'cheio' || doRenan === 'cheio'
      ? 'A mochila está cheia: o brigadeirinho que não coube, o Cookie guarda pra depois da ceia.'
      : doAri === 'repetido' && doRenan === 'repetido'
        ? 'Vocês ainda têm o brigadeirinho de antes na mochila. O Cookie achou isso muito educado.'
        : 'Um brigadeirinho do Cookie pra cada um, na mochila!', '🍫');
  });

  // o DOGÃO: esquentando as patas no fogo
  conversa(DOGAO_NO_FOGO.x - 0.2, DOGAO_NO_FOGO.z + 0.9, 'Falar com o Dogão', '🐶', 'dogao', async () => {
    dogao.gesticular(1.1);
    await g.say(['Os outros foram pra mesa. Eu fiquei de goleiro da fogueira: ninguém deixa ela apagar no meu turno.'], 'Dogão');
    await g.say(['E as luvas secando. Guerra de neve de Natal é coisa séria lá no time.'], 'Dogão');
    await g.say(['DO-GÕES! …Desculpa. Sai sozinho quando eu tô feliz.'], 'Dogão');
  });

  // a GINA: a portaria da festa, recebendo quem chega pelo arco
  conversa(GINA_NO_ARCO.x + 0.55, GINA_NO_ARCO.z - 0.85, 'Falar com a Gina', '🦒', 'gina', async () => {
    c.gina.encarar(g.playerPosition().x, g.playerPosition().z);
    await g.say([`Nome na lista? ${ARI.name} e ${RENAN.name}… riscados desde a primeira hora. Os primeiros a chegar!`], 'Gina');
    await g.say(['Fiquei aqui no arco de porteira, por costume. Um apito pra quem chega, e um "Feliz Natal" pra quem passa.'], 'Gina');
    await g.say(['Na hora da foto eu corro pra mesa, viu? Pescoço comprido sempre fica atrás. Tradição.'], 'Gina');
    c.gina.pararDeEncarar();
    c.gina.sentarEm(GINA_NO_ARCO.x, GINA_NO_ARCO.z, GINA_NO_ARCO.giro);
    c.gina.levantar();
  });

  // o gancho de teste: quem está de pé e onde, e se agora estão todos na mesa
  w.root.userData.turmaDePe = {
    naMesa: () => naMesaAgora,
    dePe: () => dePe.map(({ id, modelo }) => ({
      id, visivel: modelo.group.visible, sentado: c.sentadoAVista(id), x: modelo.group.position.x, z: modelo.group.position.z,
    })),
    gina: () => ({ x: c.gina.group.position.x, z: c.gina.group.position.z }),
  };
  return { naMesa, cookie, tata, dogao, gina: c.gina };
}
