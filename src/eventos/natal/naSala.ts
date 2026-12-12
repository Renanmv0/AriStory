import { RENAN } from '../../characters/cast';
import * as THREE from 'three';
import { neveNaJanela } from './primeiraNeve';
import { entregaNaSala, tocarACampainha, CAMPAINHA } from './encomenda';
import { montagemDaCasa } from './montagemDaCasa';
import { montarCasaEnfeitada, pose, type CasaParaEnfeitar } from './casaEnfeitada';
import { arvoreDaSala } from '../../world/natal/arvoreDaSala';
import { montarLuzDeNatalDeNoite } from './luzDeNatalDeNoite';
import { caixaDeEnfeites, centroDeMesa, guirlandaDaPorta, piscaDaJanela } from '../../world/natal/enfeitesDaSala';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { natalAtivo, ARVORE_ACESA, CASA_MONTADA, PEDIDO_DE_NATAL, casaMontada } from '../Natal';

const COLORIDA = 'natal:2026:luzes-coloridas';
const MEMORIA = 'natal-2026-primeiras-luzes';
const MEMORIA_DA_MONTAGEM = 'natal-2026-enfeitando-a-casa';

/** o que a sala do Ari passa para o Natal: a porta da rua, a mesa de jantar e a janela do pisca */
export interface SalaDoNatal {
  porta: THREE.Object3D;
  mesa: { x: number; z: number; topo: number };
  /** a janela da rua do lado da árvore: o meio dela na face de dentro da parede */
  janela: { x: number; z: number; largura: number; y0: number; alto: number };
  /** o resto da casa que ganha enfeite (as portas de dentro e o sofá: `casaEnfeitada.ts`) */
  casa: CasaParaEnfeitar;
  /** a poça do abajur de pé: nas noites de Natal ela alcança mais longe (`luzDeNatalDeNoite.ts`) */
  pocaDoAbajur?: THREE.Object3D;
}

/*
 * O NATAL NA SALA: a árvore detalhada (`world/natal/arvoreDaSala.ts`), a guirlanda da porta, o centro de mesa e o
 * pisca da janela — e, antes de tudo isso, a CAIXA DE ENFEITES, que é o gatilho do evento: abri-la roda a montagem
 * dos dois enfeitando a casa (`montagemDaCasa.ts`), depois a pergunta de que luz acender, e a campainha do Papita.
 */
export function montarNatalNaSala(w: WorldBuilder, xJanela: number, zJanela: number, sala: SalaDoNatal) {
  // acabado o Natal (`FIM_DO_NATAL`), a casa volta ao normal: os enfeites foram para o baú do quintal
  if (!natalAtivo(w.game)) return;
  const g = w.game;
  const x = 2.55, z = 2.52;
  const montada = casaMontada(g);

  // ------------------------------------------------- a árvore
  const arvore = arvoreDaSala({ montada });
  const arv = arvore.group;
  w.add(w.place(arv, x, 0, z));
  w.blockCircle(x, z, .5);
  w.aoDesmontar(() => arvore.dispose());

  // ------------------------------------------------- a guirlanda, o centro de mesa e o pisca da janela
  const guirlanda = guirlandaDaPorta();
  const folha = sala.porta.getObjectByName('dobradica');
  // na face de dentro da folha (a porta é girada meia volta: o `+Z` dela é a sala), no meio, um palmo abaixo do topo
  guirlanda.position.set(0.475, 1.86, 0.07);
  (folha ?? sala.porta).add(guirlanda);
  guirlanda.visible = montada;
  const centro = centroDeMesa();
  w.add(w.place(centro.group, sala.mesa.x + 0.42, sala.mesa.topo, sala.mesa.z, Math.PI / 2));
  w.aoDesmontar(() => centro.dispose());
  // a luz quente das noites de Natal (a árvore, as velas e o abajur pintando o chão): apagada até a noite pedir,
  // e quem acende é a noite (`meiaNoite.ts`, `fimDoNatal.ts`), que acha a camada por aqui
  w.root.userData.luzDeNatalDeNoite = montarLuzDeNatalDeNoite(w, {
    arvore: { x, z }, velas: { x: sala.mesa.x + 0.42, y: sala.mesa.topo, z: sala.mesa.z }, pocaDoAbajur: sala.pocaDoAbajur,
  });
  const pisca = piscaDaJanela(sala.janela.largura, sala.janela.alto);
  w.add(w.place(pisca.group, sala.janela.x, sala.janela.y0, sala.janela.z, Math.PI));
  w.aoDesmontar(() => pisca.dispose());
  centro.etapa(montada ? 1 : 0);
  centro.acender(montada ? 3 : 0);
  pisca.etapa(montada ? 1 : 0);
  pisca.acender(montada ? 1 : 0);

  // ------------------------------------------------- a casa inteira enfeitada (os piscas, as meias, a luz mais baixa)
  // (e o close de cada um: tocar na peça, ou o E rente a ela, leva a câmera até lá — `olharDePerto.ts`)
  const V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c);
  const arvoreDePerto = {
    id: 'arvore', label: 'Ver a árvore', icone: '🎄', centro: V(x, 1.2, z),
    chegada: pose([0.95, 1.55, 0.85], [x, 1.15, z]), deriva: pose([1.3, 1.95, 1.25], [x, 1.85, z]),
    dupla: [{ x: 3.4, z: 1.7 }, { x: 1.7, z: 3.35 }] as const,
    miolo: (jogo: GameAPI) => acender(jogo),
  };
  const casa = montarCasaEnfeitada(w, sala.casa, montada, [
    { obj: arv, enfeite: arvoreDePerto, soMouse: true },
    {
      obj: centro.group,
      enfeite: {
        id: 'centro-de-mesa', label: 'Ver o centro de mesa', icone: '🕯️',
        centro: V(sala.mesa.x + 0.42, sala.mesa.topo + 0.1, sala.mesa.z), ponto: { x: sala.mesa.x + 0.4, z: sala.mesa.z - 0.9 },
        chegada: pose([3.0, 1.55, 0.6], [3.92, 0.85, -0.6]), deriva: pose([3.25, 1.35, 0.25], [3.92, 0.88, -0.6], 45),
        dupla: [{ x: 2.82, z: 1.59 }, { x: 2.1, z: 1.05 }],
        falas: () => [['eu', 'A coroa de galhos com as pinhas, as frutinhas… e as três velas acesas.'],
          ['par', 'Cada vela de um tamanho. Dá vontade de jantar à luz de vela todo dia.']],
      },
    },
    {
      obj: pisca.group,
      enfeite: {
        id: 'pisca-da-janela', label: 'Ver o pisca da janela', icone: '💡', centro: V(sala.janela.x, sala.janela.y0 + sala.janela.alto * 0.6, sala.janela.z),
        chegada: pose([3.9, 1.5, 2.9], [2.75, 1.55, 4.4]), deriva: pose([3.6, 1.5, 3.35], [2.75, 1.55, 4.4], 45),
        dupla: [{ x: 4.4, z: 2.3 }, { x: 3.6, z: 1.9 }],
        falas: () => [['eu', 'O pisca da janela, em arcos lá no alto e descendo pelos lados.'],
          ['par', 'De noite, com a sala apagada, é ele que manda.']],
      },
    },
    {
      obj: guirlanda,
      enfeite: {
        id: 'guirlanda-da-rua', label: 'Ver a guirlanda da porta', icone: '🎄', centro: () => guirlanda.localToWorld(V(0, -0.24, 0)),
        chegada: pose([0.1, 1.7, 2.6], [0, 1.62, 4.45]), deriva: pose([0.05, 1.66, 3.1], [0, 1.62, 4.45], 45),
        dupla: [{ x: 0.55, z: 2.1 }, { x: 1.25, z: 1.95 }],
        falas: () => [['eu', 'A guirlanda da porta: as pinhas, as bolinhas e o laço de veludo.'],
          ['par', 'É a primeira coisa que a visita vê. E a última, quando vai embora.']],
      },
    },
  ]);

  // ------------------------------------------------- as luzes da árvore
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  let acesa = g.flag(ARVORE_ACESA), colorida = g.flag(COLORIDA);
  // o pisca da casa acende junto com a casa enfeitada: dourado até a árvore escolher, e depois a escolha dela
  casa.acender(acesa ? colorida : false);
  neveNaJanela(w,xJanela,zJanela,()=>acesa);
  let tempo = acesa ? 1 : 0;
  const pintar = () => arvore.acender(reduzir.matches ? Math.min(1, tempo * 3) : tempo, colorida);
  pintar();
  if (montada) arvore.fundirParado();
  w.onUpdate(dt=>{
    arvore.update(dt);
    if (montada) { centro.update(dt); pisca.update(dt); }
    if(!acesa || tempo>=1)return;
    tempo=Math.min(1,tempo+dt/(reduzir.matches ? .4 : 1.55)); pintar();
  });
  const acender = async (jogo: GameAPI): Promise<void> => {
    const escolha=await jogo.ask(acesa?'Que luz fica mais bonita na nossa sala?':'A estrela já está no topo. Que luz vocês querem acender?', ['✨ Dourada','🎨 Colorida','Deixar para depois']);
    if(escolha!==0 && escolha!==1)return;
    const primeira=!acesa;
    colorida=escolha===1;
    jogo.setFlag(COLORIDA,colorida); jogo.setFlag(ARVORE_ACESA);
    acesa=true; tempo=0; pintar(); casa.acender(colorida);
    interacao.label='Ver as luzes de Natal';
    jogo.som('clique');
    if(primeira){
      jogo.unlock({id:MEMORIA,title:'As primeiras luzes',place:'Casa do Ari',icon:'🎄',
        note:'Ari e Renan acenderam juntos a árvore da sala. A estrela lá no alto foi a última a acordar.'});
      await jogo.say('Olha lá em cima… A estrela esperou a gente.',RENAN.name);
    }
  };
  const interacao=w.interact({id:'natal:pinheiro',x,z,radius:1.75,
    label:acesa?'Ver as luzes de Natal':'Acender a árvore',icon:'🎄',highlight:arv,
    onInteract:(jogo)=>casa.perto.ver(jogo,arvoreDePerto)});
  interacao.enabled = montada;
  // a caixa só existe depois do pedido no computador do quarto (`pedidoDeNatal.ts`): é o caixote do Papita
  if (montada || !g.flag(PEDIDO_DE_NATAL)) return;

  // ------------------------------------------------- o gatilho: a caixa de enfeites
  const CAIXA = { x: 1.75, z: 1.5 };
  const caixa = caixaDeEnfeites();
  w.add(w.place(caixa.group, CAIXA.x, 0, CAIXA.z, 0.3));
  w.blockCircle(CAIXA.x, CAIXA.z, .36);
  const colisor = w.colliders[w.colliders.length - 1];
  let ativa = true;
  w.aoDesmontar(() => { ativa = false; });
  const montagem = montagemDaCasa(w, {
    arvore, caixa, guirlanda, centro, pisca, noEscuroDoFim: () => casa.mostrar(),
    lugares: {
      arvore: { x, z },
      caixa: CAIXA,
      porta: { x: 0, z: zJanela - 0.15 },
      mesa: new THREE.Vector3(sala.mesa.x + 0.42, sala.mesa.topo, sala.mesa.z),
      janela: { x: sala.janela.x, z: sala.janela.z, y0: sala.janela.y0, alto: sala.janela.alto },
    },
  });
  w.root.userData.montagemDeNatal = { ritmo: montagem.ritmo, tomada: montagem.tomada, arvore };
  // o aviso de que o Natal começa por ali (uma vez, ao entrar)
  let aviso = 3.2;
  w.onUpdate((dt) => {
    if (aviso <= 0 || g.emDialogo() || !gatilho.enabled) return;
    aviso -= dt;
    if (aviso <= 0) g.toast('O caixote do Papita chegou: a caixa de enfeites está esperando na sala.', '🎄');
  });
  const gatilho = w.interact({ id: 'natal:montar', x: CAIXA.x, z: CAIXA.z, radius: 1.6, priority: 2,
    icon: '🎄', label: 'Montar o Natal juntos', highlight: caixa.group,
    onInteract: async (jogo) => {
      if (await jogo.ask('Abrir a caixa de enfeites e deixar a casa com cara de Natal?', ['Vamos montar!', 'Daqui a pouco']) !== 0 || !ativa) return;
      gatilho.enabled = false;
      const i = w.colliders.indexOf(colisor);
      if (i >= 0) w.colliders.splice(i, 1);
      await montagem.rodar();
      if (!ativa) return;
      jogo.setFlag(CASA_MONTADA);
      jogo.unlock({ id: MEMORIA_DA_MONTAGEM, title: 'Enfeitando a casa', place: 'Casa do Ari', icon: '📦',
        note: 'Ari montou a árvore e pendurou a turma inteira em pelúcia; Renan desembolou o pisca-pisca (quase) sem reclamar. A estrela foi a última, lá do banquinho.' });
      arvore.fundirParado();
      interacao.enabled = true;
      // presos nas duas pausas (o toque num enfeite não abre outro close no lugar da árvore, nem fica embaixo da campainha)
      jogo.lockPlayer(true);
      await jogo.wait(0.6);
      if (!ativa) return;
      await casa.perto.ver(jogo, arvoreDePerto);
      if (!ativa || jogo.flag(CAMPAINHA)) return;
      jogo.lockPlayer(true);
      await jogo.wait(1.2);
      jogo.lockPlayer(false);
      if (!ativa) return;
      await tocarACampainha(jogo, () => ativa, 'sala');
      if (ativa) entregaNaSala(w);
    } });
}
