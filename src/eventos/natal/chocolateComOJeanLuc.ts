import * as T from 'three';
import type { Collider, GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { JeanLuc } from '../../entities/bichos/JeanLuc';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { fundir } from '../../world/fundir';
import { mesaDeSorveteria } from '../../world/sorveteriaDoMano';
import { canecaDeChocolate } from '../../world/natal/barraquinhaDeNatal';
import { caixote } from '../../world/props';
import { KIT_DO_CHOCOLATE, MEMORIA_DO_SHOW, darKitDoJeanLuc, type LagoDoShow, type PalcoDoGelo, type PlateiaDoShow } from './showNoGelo';

/*
 * O CHOCOLATE QUENTE COM O JEAN-LUC (NATAL.md §5.11, pedido do Renan, 2026-12-18: "cada kit vem de uma coisa
 * diferente"). No fim do show no lago ele convida os dois para a mesinha da beira do lago, perto da placa; a mesinha
 * (a de sorveteria, com três canecas de chocolate e o guarda-sol) aparece ali e ele fica esperando do lado. O E nela
 * senta os dois nas cadeirinhas, ele conta de Paris, e dá o kit INVERNO EM PARIS (`KIT_DO_CHOCOLATE`). Depois a
 * mesinha fica (as canecas vazias), e ele volta para a vida dele.
 *
 * UM JEAN-LUC SÓ NA TELA: o da mesinha é uma cópia (como o fiscal da ceia, `fiscalDaCeia.ts`); enquanto ele espera,
 * o morador do parque some e a conversa de sempre dele fica desligada (um prompt por personagem). Depois do kit,
 * tudo volta: a cópia some e o morador aparece onde estava (se aparecia).
 *
 * As falas são PROVISÓRIAS (escritas aqui, não pelo Renan).
 */

export const MEMORIA_DO_CHOCOLATE = 'natal-2026-chocolate-com-o-jean-luc';
/** a mesinha na beira do lago: entre a placa "Proibido nadar", o trapiche e o ping pong (o lugar livre da margem) */
export const MESINHA_DO_CHOCOLATE = { x: -13.9, z: 18.4 } as const;
/**
 * A FRENTE da mesa (`-Z` dela, onde a dupla chega e de onde a câmera da cena olha) dá para o LAGO: é o lado aberto
 * (do lado da terra ficam o quadro de inscrições e o ping pong, e a câmera da cena encostava neles). O fundo (`+Z`),
 * onde o Jean-Luc sobe no caixote, dá para a câmera de sempre: na isométrica ele fica na frente da mesinha.
 */
const GIRO = Math.PI / 4;
/** a altura do caixote dele (o de sempre, "Eu trago sempre"): em pé no chão, o tampo tapava o pato inteiro */
const CAIXOTE = 0.44;

export interface ChocolateComOJeanLuc {
  /** o Jean-Luc esperando na mesinha agora (o show acabou e o kit ainda não foi dado) */
  esperando(): boolean;
}

export function montarChocolateComOJeanLuc(
  w: WorldBuilder,
  lago: LagoDoShow,
  plateia: PlateiaDoShow,
  palco: PalcoDoGelo,
  vestir: (b: Bicho) => void,
  /** a trava dos moradores do parque: a foto da turma leva o Jean-Luc, e o da mesinha espera ela acabar */
  travaDosMoradores?: { festa: boolean },
): ChocolateComOJeanLuc {
  const A = ARI.name, R = RENAN.name;
  const M = MESINHA_DO_CHOCOLATE;

  // ------------------------------------------------- a mesinha, as canecas e o guarda-sol
  const mesa = mesaDeSorveteria(P.sorveteriaRosa, null);
  mesa.name = 'mesinha-do-chocolate';
  // as três canecas no tampo (0,755): uma de cada lado e a dele no fundo
  const canecas = new T.Group();
  canecas.name = 'canecas-do-chocolate';
  for (const [x, z, giro, cor] of [[-0.3, 0.02, 0.6, P.canecaDeNatal], [0.3, 0.02, 2.4, P.presenteVerde], [0, 0.3, -1.2, P.lacoDoArco]] as const) {
    const c = canecaDeChocolate(cor);
    c.position.set(x, 0.757, z);
    c.rotation.y = giro;
    c.userData.peca = undefined;
    canecas.add(c);
  }
  mesa.add(canecas);
  // o caixote do Jean-Luc atrás da mesa (escondido até a cena: na espera ele fica de lado, no chão)
  const caixa = caixote();
  caixa.name = 'caixote-do-chocolate';
  caixa.userData.peca = undefined;
  // o caixote fora do eixo do guarda-sol: no meio, o cabo passava bem na frente do Jean-Luc na tomada
  caixa.position.set(0.4, 0, 0.95);
  caixa.visible = false;
  mesa.add(caixa);
  w.add(fundir(w.place(mesa, M.x, 0, M.z, GIRO)));
  mesa.visible = false;
  const colisor: Collider = { kind: 'circle', x: M.x, z: M.z, r: 1 };
  /** um ponto do referencial da mesa (as cadeirinhas a ±0,78 no `x`, a frente em `-Z`) levado ao mundo */
  const naMesa = (lx: number, lz: number, y = 0): T.Vector3 => {
    mesa.updateMatrixWorld(true);
    return new T.Vector3(lx, y, lz).applyMatrix4(mesa.matrixWorld);
  };

  // ------------------------------------------------- o Jean-Luc da mesinha (uma cópia, como o fiscal da ceia)
  const ESPERA = naMesa(-1.25, 0.25);
  const pato = new JeanLuc({ minX: ESPERA.x - 0.2, maxX: ESPERA.x + 0.2, minZ: ESPERA.z - 0.2, maxZ: ESPERA.z + 0.2 });
  pato.entrarEmServico();
  pato.aoSoar = null;
  pato.group.position.copy(ESPERA);
  w.add(pato.group);
  vestir(pato);
  pato.group.visible = false;
  // olhando para a frente da mesa (onde a dupla chega)
  const paraAFrente = (): number => { const f = naMesa(0, -1.4); return Math.atan2(f.x - pato.group.position.x, f.z - pato.group.position.z); };
  pato.group.rotation.y = paraAFrente();

  const morador = lago.jeanLuc;
  const conversaDoMorador = w.interactables.find((i) => i.id === 'parque:jean-luc');
  const moradorAntes = { visivel: morador.group.visible, conversa: conversaDoMorador?.enabled ?? false };

  const frente = naMesa(0, -1.4);
  const prompt = w.interact({
    id: 'natal:dia:chocolate-com-o-jean-luc', x: frente.x, z: frente.z, radius: 1.35, priority: 1,
    label: 'Tomar chocolate com o Jean-Luc', icon: '☕', highlight: mesa,
    onInteract: async (g) => { await cena(g); },
  });
  prompt.enabled = false;

  const pendente = (g: GameAPI): boolean => g.flag(MEMORIA_DO_SHOW) && !g.flag(KIT_DO_CHOCOLATE.flag);
  let rodando = false;
  let esperava = false;

  w.onUpdate((dt) => {
    const g = w.game;
    // a mesinha existe depois do show (e fica, com as canecas, depois do kit)
    const aMostra = g.flag(MEMORIA_DO_SHOW);
    mesa.visible = aMostra;
    const tem = w.colliders.includes(colisor);
    if (aMostra && !tem) w.colliders.push(colisor);
    if (!aMostra && tem) w.colliders.splice(w.colliders.indexOf(colisor), 1);
    // o da mesinha só espera com o lago livre: o show e a foto da turma levam o Jean-Luc de verdade
    const espera = pendente(g) && !palco.tocando() && !travaDosMoradores?.festa;
    if (espera !== esperava && !rodando) {
      esperava = espera;
      pato.group.visible = espera;
      // (como o morador estava é o que a cena montou — guardado uma vez só: o show também esconde e devolve ele)
      if (!espera) {
        morador.group.visible = moradorAntes.visivel;
        if (conversaDoMorador) conversaDoMorador.enabled = moradorAntes.conversa;
      }
    }
    // um Jean-Luc só na tela: enquanto o da mesinha espera, o morador some e a conversa dele espera
    // (a marca diz à foto da turma que ele está no parque, só sentado à mesinha: ela o leva mesmo escondido)
    morador.group.userData.naMesinhaDoChocolate = esperava && !rodando;
    if (esperava && !rodando) {
      morador.group.visible = false;
      if (conversaDoMorador) conversaDoMorador.enabled = false;
    }
    prompt.enabled = esperava && !rodando && !plateia.ocupado.ativa;
    if (pato.group.visible) pato.update(dt);
  });

  const conversa = async (g: GameAPI, falas: Array<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) await g.say([texto], quem);
  };

  async function cena(g: GameAPI): Promise<void> {
    if (rodando || !pendente(g)) return;
    rodando = true;
    prompt.enabled = false;
    g.lockPlayer(true);
    g.bloquearTroca(true);
    try {
      await g.escurecerTela(true);
      // os dois nas cadeirinhas, um de frente para o outro; ele em pé atrás da mesa, olhando a câmera
      g.ridePlayer(mesa, new T.Vector3(-0.78, 0, 0), 1, Math.PI / 2);
      g.rideCompanion(mesa, new T.Vector3(0.78, 0, 0), 1, -Math.PI / 2);
      g.setSitting(true);
      caixa.visible = true;
      const atras = naMesa(0.4, 0.95, CAIXOTE);
      pato.group.position.copy(atras);
      // a câmera um tico alta (a pedra de neve da beira entrava no canto) e, no celular em pé, recuada pela mesma linha
      const emPe = innerWidth / innerHeight < 0.8;
      const tomada = (de: T.Vector3, para: T.Vector3): [T.Vector3, T.Vector3] =>
        [emPe ? para.clone().add(de.clone().sub(para).multiplyScalar(1.6)) : de, para];
      const [olho, alvo] = tomada(naMesa(-0.6, -2.9, 1.95), naMesa(0.1, 0.2, 0.8));
      pato.group.rotation.y = Math.atan2(olho.x - atras.x, olho.z - atras.z);
      g.setCameraOmbro(olho, alvo, 46);
      await g.escurecerTela(false);
      g.som('colherNaCaneca');
      pato.comemorar(1.6);
      g.som('pato');
      await conversa(g, [
        ['Jean-Luc', 'Ah, mes amis! Sentem, sentem. Chocolat chaud à la parisienne: tão grosso que a colher fica em pé.'],
        [A, 'Fica em pé mesmo! Olha!'],
        ['Jean-Luc', 'Em Paris, no inverno, eu patinava na frente do Hôtel de Ville. De boina, cachecol e luva sem dedo — para aplaudir sem passar frio.'],
        [R, 'E como um pato de Paris veio parar no lago do Villa-Lobos?'],
        ['Jean-Luc', 'Un canard segue o coração. E o meu seguiu uma bolinha de ping pong. C\'est une longue histoire.'],
      ]);
      // o kit: chega mais perto da câmera, como quem entrega
      g.setCameraOmbro(...tomada(naMesa(-0.45, -2.2, 1.6), naMesa(0.25, 0.6, 0.9)), 44);
      pato.comemorar(1.2);
      await conversa(g, [
        ['Jean-Luc', 'Tenez: o meu estilo de inverno. A boina com azevinho, o cachecol tricolor, o trench creme e as luvas sem dedos — um vermelho e um marinho.'],
        [A, 'A gente vai parecer dois parisienses passeando no Villa-Lobos.'],
        [R, 'Merci beaucoup, Jean-Luc!'],
      ]);
      darKitDoJeanLuc(g, KIT_DO_CHOCOLATE);
      if (!g.flag(MEMORIA_DO_CHOCOLATE)) {
        g.setFlag(MEMORIA_DO_CHOCOLATE);
        g.unlock({
          id: MEMORIA_DO_CHOCOLATE, title: 'Chocolate à la parisienne', place: 'Parque Villa Lobos', icon: '☕',
          note: 'Depois do show no gelo, o Jean-Luc serviu chocolate quente na beira do lago, tão grosso que a colher ficava em pé, contou de Paris e deu o estilo de inverno dele para os dois.',
        });
      }
      await g.escurecerTela(true);
    } finally {
      // tudo de volta: os dois de pé na frente da mesa, a câmera, e um Jean-Luc só (o morador, onde estava)
      g.setSitting(false);
      g.setCameraOmbro(null);
      const f = naMesa(-0.5, -1.45), f2 = naMesa(0.5, -1.45);
      const olhando = Math.atan2(M.x - f.x, M.z - f.z);
      g.releasePlayer(f.x, f.z, olhando);
      g.releaseCompanion(f2.x, f2.z, olhando);
      caixa.visible = false;
      pato.group.position.copy(ESPERA);
      pato.group.rotation.y = paraAFrente();
      rodando = false;
      g.bloquearTroca(false);
      g.lockPlayer(false);
      await g.escurecerTela(false);
    }
  }

  w.root.userData.chocolateComOJeanLuc = {
    esperando: () => esperava,
    prompt: () => ({ x: prompt.x, z: prompt.z, enabled: prompt.enabled, label: prompt.label }),
    mesa: () => ({ x: M.x, z: M.z, visivel: mesa.visible }),
    jeanLuc: () => ({ copia: pato.group.visible, morador: morador.group.visible, conversa: conversaDoMorador?.enabled ?? null }),
  };
  return { esperando: () => esperava };
}
