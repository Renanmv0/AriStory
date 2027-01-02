import { RENAN } from '../../characters/cast';
import * as T from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { caixaDeEncomenda } from '../../world/quintal';
import { modeloDoVisitante } from '../../world/visitantesDaPortaria';
import { FICHAS } from '../../minigames/portaria/personagens';
import { NATAL_DO_ARI, NATAL_DO_RENAN, PECAS_DE_NATAL } from '../../world/figurinosDeNatal';
import { ARVORE_ACESA, casaMontada, VESTIRAM, natalAtivo } from '../Natal';

export const CAMPAINHA = 'natal:2026:ouviu-a-campainha';
const ENTREGUE = 'natal:2026:recebeu-do-tata';

export function natalNoQuarto(w: WorldBuilder, xArmario:number, zArmario:number) {
  if (!natalAtivo(w.game)) return;
  const g=w.game;
  let tempo=0, tocou=g.flag(CAMPAINHA), ativa=true;
  w.aoDesmontar(()=>{ativa=false;});
  // a campainha só toca depois da casa enfeitada (a montagem é o começo do Natal); em geral ela toca na própria sala,
  // no fim da montagem (`tocarACampainha`) — aqui é a volta de quem saiu antes dela tocar
  w.onUpdate(dt=>{
    if(tocou || g.emDialogo() || !casaMontada(g) || !natalAtivo(g))return;
    tempo+=dt;
    if(tempo<1)return;
    tocou=true;
    void tocarACampainha(g, ()=>ativa, 'quarto');
  });

  if(!g.flag(ENTREGUE) || g.flag(VESTIRAM))return;
  const caixa=w.add(w.place(caixaDeEncomenda(.88),xArmario-.38,0,zArmario+.87));
  const presente=w.interact({id:'natal:provar',x:xArmario,z:zArmario+1.27,radius:1.85,priority:2,
    icon:'🎁',label:'Provar as fantasias de Natal',highlight:caixa,
    onInteract:async()=>{
      if(await g.ask('Abrir os dois pacotinhos e vestir as fantasias?', ['Vamos provar','Daqui a pouco'])!==0 || !ativa)return;
      g.lockPlayer(true);g.bloquearTroca(true);
      try {
        await g.escurecerTela(true);
        if(!ativa)return;
        for(const peca of Object.values(PECAS_DE_NATAL))g.ganharPeca(peca);
        g.vestirConjunto(NATAL_DO_ARI,'ari');g.vestirConjunto(NATAL_DO_RENAN,'renan');
        g.setFlag(VESTIRAM);presente.enabled=false;caixa.visible=false;
        const ari=g.playerId()==='ari';
        g.releasePlayer(ari?1.0:1.86,-1.2,ari ? .12 : -.12);
        g.releaseCompanion(ari?1.86:1.0,-1.2,ari ? -.12 : .12);
        g.lockPlayer(true);g.holdCompanion(1.45,2);
        // Deixa espaço para os chifrinhos, as duas botinas e o balão no celular.
        const lente = T.MathUtils.radToDeg(2*Math.atan(Math.max(.49, .32*innerHeight/innerWidth)));
        g.setCameraOmbro(new T.Vector3(1.43,1.23,2.16),new T.Vector3(1.43,.82,-1.2),lente);
        g.som('folhear');await g.escurecerTela(false);
        if(!ativa)return;
        await g.say('Você pediu uma estrelinha pra combinar com a minha presilha!', 'Ari');
        if(ativa)await g.say('E dois chifrinhos, pra combinar comigo enroscado no pisca-pisca.', 'Renan');
        // o caminho: a cortina do Pelusa na sala só abre com a árvore acesa — quem adiou a árvore fica sabendo
        if(ativa)await g.say(g.flag(ARVORE_ACESA)
          ?'Bora voltar pra sala? Aposto que o Pelusa está aprontando alguma coisa na cortina.'
          :'Agora falta acender a árvore da sala! Bora?', RENAN.name);
      } finally {
        if(ativa){g.setCameraOmbro(null);g.freeCompanion();g.bloquearTroca(false);g.lockPlayer(false);}
      }
    }});
}

/** a campainha do Papita: no quarto (a fala de sempre) ou na sala, logo depois da montagem */
export async function tocarACampainha(g: GameAPI, ativa: () => boolean, onde: 'quarto' | 'sala'): Promise<void> {
  await g.say('Por que você está olhando tanto pra porta?', 'Ari');
  if(!ativa())return;
  g.som('sino');g.setFlag(CAMPAINHA);
  await g.say(onde==='quarto'?'Dlim-dom! A campainha tocou lá embaixo.':'Dlim-dom! A campainha.', '🔔 Campainha');
  if(ativa())await g.say(onde==='quarto'?'Chegou! Vem comigo atender na sala?':'Chegou! Vem comigo atender?', 'Renan');
}

export function entregaNaSala(w:WorldBuilder) {
  const g=w.game;
  if(!natalAtivo(g) || !g.flag(CAMPAINHA) || g.flag(ENTREGUE))return;
  const tata=modeloDoVisitante('tata',FICHAS.tata.retrato);
  // ONDE ELE PARA: a parede da rua tem 2,4 m em volta da porta, e na câmera de sempre (de `+X/+Z`) ela come o chão até
  // uns 2,5 m para dentro da sala — parado na soleira, só a ponta do boné dele aparecia. Ele entra uns passos e para
  // logo depois da ponta do sofá, com a árvore (2,55; 2,52) para o lado e não na frente; a caixa fica no chão do lado
  // dele, também fora da sombra da parede (medido no `scripts/natalDoPapita.mjs`).
  const PARADA={x:.3,z:2.25}, SOLEIRA={x:0,z:4.1};
  tata.group.name='tata-do-papita';
  w.add(w.place(tata.group,SOLEIRA.x,0,SOLEIRA.z));
  const caixa=w.add(w.place(caixaDeEncomenda(.9),PARADA.x+.4,0,PARADA.z-.4,.35));
  caixa.name='caixa-do-papita';caixa.visible=false;
  let ativa=true;
  w.onUpdate(dt=>{if(tata.group.visible)tata.update(dt);});
  w.aoDesmontar(()=>{ativa=false;tata.dispose();});
  const receber=w.interact({id:'natal:entrega',x:1.2,z:.85,radius:1.95,priority:2,icon:'🥔',
    label:'Receber o Papita Delivery',highlight:caixa,
    onInteract:async()=>{
      // A TOMADA: a dupla plantada do lado da sala, de frente para ele, e a câmera do meio da sala, por trás do sofá, olhando
      // para a porta — o Tatá com a caixa e a porta da rua atrás dele de um lado, os dois do outro. (Do
      // lado da TV o abajur de pé entrava na frente; da sala, a dupla ficava entre a câmera e ele.)
      const olho=new T.Vector3(.65,2.05,-1.7);
      const perto={x:1.2,z:2.15}, longe={x:1.45,z:1.35};
      const virar=(p:{x:number;z:number})=>Math.atan2(PARADA.x-p.x,PARADA.z-p.z);
      g.releasePlayer(perto.x,perto.z,virar(perto));g.releaseCompanion(longe.x,longe.z,virar(longe));
      g.lockPlayer(true);g.holdCompanion(PARADA.x,PARADA.z);
      tata.encarar((olho.x+perto.x)/2,(olho.z+perto.z)/2);tata.gesticular(1.4);
      const lente=T.MathUtils.radToDeg(2*Math.atan(Math.max(.42,.3*innerHeight/innerWidth)));
      g.setCameraOmbro(olho,new T.Vector3(.75,.8,2.1),lente);g.som('caixa');
      await g.say('Papita Delivery! Um pacote pro Ari, um pro Renan. Ah, é a mesma casa. Ganhei uma viagem!', 'Tatá');
      if(!ativa)return;
      await g.say('Fui eu que pedi. O seu tem uma estrela na etiqueta.', 'Renan');
      if(!ativa)return;
      // a "coisinha" do pedido do Papita (`pedidoDeNatal.ts`) NÃO é a roupa: a surpresa do Renan é o cartão da última
      // noite (`fimDoNatal.ts`), e a promessa atravessa o Natal inteiro
      await g.say('Então era essa a surpresa?', 'Ari');
      if(!ativa)return;
      await g.say('Essa? Não… essa é só a roupa. A surpresa fica pro fim do Natal. Vamos abrir juntos no armário do quarto?', 'Renan');
      if(!ativa)return;
      g.setCameraOmbro(null);g.freeCompanion();g.lockPlayer(false);
      g.setFlag(ENTREGUE);receber.enabled=false;caixa.visible=false;
      await tata.irPara(0,4.55,1.7);
      if(ativa)tata.group.visible=false;
    }});
  // ele entra pela porta, põe a caixa no chão e espera virado para a sala; o prompt só liga com ele parado ali
  receber.enabled=false;
  void tata.irPara(PARADA.x,PARADA.z).then(()=>{
    if(!ativa)return;
    tata.encarar(1.6,.9);caixa.visible=true;g.som('caixa');receber.enabled=true;
  });
}
