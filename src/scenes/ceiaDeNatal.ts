import * as T from 'three';
import type { SceneDef } from '../core/types';
import { toon } from '../core/materials';
import { estrela } from '../world/uniformeDosGatitos';
import { CEIA_SERVIDA,ceiaNoParque,FLOCO_NA_TOALHA } from '../eventos/Natal';
import { globoParaAMesa,saborDaCeia } from '../eventos/natal/globoDoMano';
import { clareira,letreiroCeia } from '../eventos/natal/clareiraDaCeia';
import { bola,caixa,mesaPrincipal } from '../eventos/natal/mesaDaCeia';
import { convidados } from '../eventos/natal/convidadosDaCeia';

const MARCADOR='natal:2026:marcador-do-gatito';
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const vista=(x:number,y:number,z:number,dx:number,dy:number,dz:number)=>{
  const alvo=v(x,y,z);return {alvo,de:alvo.clone().add(v(dx,dy,dz))};
};
const grupo=vista(0,1.03,-1.12,.38,2.72,10.45);
const anfitriao=vista(-.96,1.12,-1.03,-.16,.22,1.0);
const doce=vista(0,1.17,-.04,.15,.42,1.32), pato=vista(.0,1.08,-1.04,.16,.16,.77);
const suave=(t:number)=>T.MathUtils.smoothstep(t,0,1);

export const ceiaDeNatal:SceneDef={
  id:'ceia-de-natal',name:'Ceia no Villa-Lobos',subtitle:'Dois lugares guardados',
  ambient:{sky:0x66799c,fog:0xacbdd6,fogNear:50,fogFar:130,sunColor:0xffebcf,sunIntensity:1.50,
    ambientColor:0xdce8ff,ambientIntensity:1.16,sunDir:[3,7,5]},
  spawn:{x:0,z:2.5,facing:Math.PI},
  build(w){
    const g=w.game;
    if(!ceiaNoParque(g)){
      w.ground({width:50,depth:50,color:0xe5eaf0});
      w.interact({x:0,z:2.5,label:'Voltar ao Villa-Lobos',icon:'🌳',onInteract:()=>g.goTo('villa-lobos','da-ceia')});
      return;
    }
    clareira(w);mesaPrincipal(w,g.flag(FLOCO_NA_TOALHA));
    const {destaques,walter,pelusa,lugares}=convidados(w);
    const {prato,vidro}=globoParaAMesa(g);w.add(prato);
    const mesa=v(0,.846,0),partida=v(-.36,1.06,.87);
    const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let servido=g.flag(CEIA_SERVIDA),neve=Number(servido),viva=true;
    prato.visible=servido;prato.position.copy(mesa);
    // Açúcar em suspensão dentro da cúpula, confinado a meias-esferas concêntricas.
    const cristais=new T.InstancedMesh(new T.IcosahedronGeometry(.009,0),toon(0xfff6de),45);
    cristais.frustumCulled=false;prato.add(cristais);
    const matriz=new T.Matrix4();
    const livro=new T.Group();livro.position.set(.82,.852,-.33);livro.rotation.y=-.17;w.add(livro);
    caixa(livro,0,.009,0,.32,.018,.21,0x356451);
    for(const lado of [-1,1]){
      const paginas=caixa(livro,lado*.077,.026,0,.149,.024,.198,0xfce7c7);paginas.rotation.z=-lado*.055;
      for(let i=0;i<5;i++)caixa(livro,lado*.08,.043,(i-2)*.027,.095-(i%3)*.014,.002,.0025,0xb19a79);
    }
    const marcador=new T.Group();livro.add(marcador);
    caixa(marcador,0,.051,0,.035,.006,.205,0xaa4855);
    const estrelaBordada=estrela(.014,0xffce82);estrelaBordada.rotation.x=-Math.PI/2;estrelaBordada.position.set(0,.057,.056);marcador.add(estrelaBordada);
    bola(marcador,0,.046,.117,.018,.008,.023,0xe8bb74);marcador.position.x=.062;
    marcador.visible=g.flag(MARCADOR);
    const sinal=letreiroCeia('Villa-Lobos  ›');sinal.position.set(1.3,.87,5.7);w.add(sinal);
    const poste=new T.Group();caixa(poste,1.3,.43,5.73,.074,.85,.074,0x947354);w.add(poste);
    w.door({x:0,z:5.65,radius:1.4,to:'villa-lobos',entry:'da-ceia',label:'Voltar ao parque',icon:'🌳'});
    let passo:((dt:number)=>void)|undefined,terminar:(()=>void)|undefined;
    w.onUpdate((dt,t)=>{
      passo?.(dt);
      if(!prato.visible)return;
      cristais.visible=neve>0;
      if(!cristais.visible)return;
      for(let i=0;i<cristais.count;i++){
        const k=T.MathUtils.euclideanModulo(i*.618-t*(reduz?.07:.24),1);
        const y=.055+k*.50,r=Math.sqrt(1-(y/.62)**2)*(.14+.19*((i*17%43)/43));
        const a=i*2.4+t*(reduz?.12:.62);
        matriz.makeScale(neve,neve,neve).setPosition(r*Math.sin(a),y+.055,r*Math.cos(a));
        cristais.setMatrixAt(i,matriz);
      }
      cristais.instanceMatrix.needsUpdate=true;
    });
    w.aoDesmontar(()=>{viva=false;passo=undefined;terminar?.();vidro.dispose();cristais.dispose();sinal.material.dispose();});
    function animar(dur:number,pose:(k:number)=>void){
      if(reduz||!viva){if(viva)pose(1);return Promise.resolve();}
      return new Promise<void>(resolve=>{
        let tempo=0;terminar=resolve;
        passo=dt=>{tempo+=dt;const k=Math.min(1,tempo/dur);pose(k);if(k===1){passo=undefined;terminar=undefined;resolve();}};
      });
    }
    type Vista=typeof grupo;
    const camera=(a:Vista,b=a,t=0)=>g.setCameraOmbro(a.de.clone().lerp(b.de,t),a.alvo.clone().lerp(b.alvo,t),
      T.MathUtils.radToDeg(2*Math.atan(Math.max(.34,.48*innerHeight/innerWidth))));
    const mover=(a:Vista,b:Vista,tempo=.68)=>animar(tempo,k=>camera(a,b,suave(k)));
    // A dupla de verdade ocupa os lugares da frente e conserva os looks do save.
    const assentos=new T.Group();w.add(assentos);
    async function comCamera(acao:()=>Promise<void>,posar=false){
      const jogador=g.playerPosition().clone(),companheiro=g.companionPosition().clone(),giro=g.playerFacing();
      g.lockPlayer(true);
      if(posar){
        g.ridePlayer(assentos,v(-1.0,0,1.44),1,-.12);g.rideCompanion(assentos,v(1.02,0,1.44),1,.12);
      }else{g.setPlayerVisible(false);g.setCompanionVisible(false);}
      try{await acao();}finally{
        if(viva){
          if(posar){g.releasePlayer(jogador.x,jogador.z,giro);g.releaseCompanion(companheiro.x,companheiro.z,giro);}
          g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);
        }
      }
    }
    const ceia=w.interact({id:'natal:ceia-da-turma',x:0,z:1.62,radius:1.65,icon:'❄️',
      label:servido?'Rever o brinde da turma':'Levar o globo até a mesa',onInteract:async()=>{
        const escolha=await g.ask(servido?'A turma cabe em mais uma foto?':'O Mano guardou o meio da mesa para vocês.',
          [servido?'📷 Reunir a turma':'❄️ Servir o globo','Ficar na festa']);
        if(escolha!==0||!viva)return;
        await comCamera(async()=>{
          camera(grupo);
          try{
            await mover(grupo,anfitriao,1.15);if(!viva)return;
            destaques.get('mano')?.gesticular(1.1);
            await g.say(servido?'Dessa vez ninguém pisca! Principalmente os pinguins de açúcar.':'Aqui, no meio da toalha! Deixei um lugar pros meus dois pinguins e mais dois pra vocês.', 'Mano');
            if(!viva)return;
            if(!servido){
              prato.visible=true;prato.position.copy(partida);neve=0;
              await animar(1.12,t=>{const k=suave(t);prato.position.lerpVectors(partida,mesa,k);prato.position.y+=.14*Math.sin(k*Math.PI);camera(anfitriao,doce,k);});
              if(!viva)return;
              g.som('sino');await animar(.78,k=>{neve=suave(k);});if(!viva)return;
              await g.say('Olha a nevinha na calda de '+saborDaCeia(g).nome+'! Foi pra isso que eu pedi pra ninguém chacoalhar a sobremesa no ônibus.', 'Mano');
              if(!viva)return;
              await mover(doce,pato);if(!viva)return;
              destaques.get('jeanluc')?.gesticular(1.1);g.som('pato');
              await g.say('Contrôle de qualidade! Trouxe minha colher de fiscal. A segunda colher é para fiscalizar a primeira.', 'Jean-Luc');if(!viva)return;
            }
            await mover(servido?anfitriao:pato,grupo);if(!viva)return;
            for(const m of destaques.values())m.gesticular(1.25);
            await g.say('Olha só quem coube na mesa que a gente pôs. Feliz Natal, turma!', 'Ari');if(!viva)return;
            if(!servido){
              servido=true;g.setFlag(CEIA_SERVIDA);ceia.label='Rever o brinde da turma';
              g.unlock({id:'natal-2026-ceia-da-turma',title:'Cabia todo mundo',place:'Ceia no Villa-Lobos',icon:'🎄',
                note:'A dupla serviu o globo do Mano sobre a toalha da Estella. Até o fiscal de duas colheres apareceu para o brinde.'});
            }
          }finally{if(viva){prato.visible=servido;prato.position.copy(mesa);neve=Number(servido);}}
        },true);
      }});
    w.interact({x:-2.5,z:1.24,radius:1.25,label:'Espiar os pratos da ceia',icon:'🍽️',onInteract:async()=>{
      const i=await g.ask('O que vocês querem provar?', ['🍫 Rocambole da Tia Liz','🍮 Pudim do Noel','🥖 Pãezinhos de coelho','Voltar pra mesa']);
      if(!viva||i<0||i>2)return;
      await comCamera(async()=>{
        const x=[-2.28,1.31,3][i];camera(vista(x,1.04,i===2?.18:.04,.25,.46,.91));
        if(i===0){walter.receberCarinho();await g.say('Fiz as ranhuras do tronquinho com um garfo. O Walter ficou do lado esperando cair uma lasca. Não caiu. Dei uma pra ele.', 'Tia Liz');}
        if(i===1)await g.say('Este pudim balança mais que meu carrinho na lombada. Trouxe no colo. O suco foi de cinto.', 'Noel');
        if(i===2){pelusa.receberCarinho();await g.say('A gente contou os pães pelas orelhas e dividiu por dois. Deu certinho até o Flynn comer só uma orelha.', 'Luna');}
      });
    }});
    w.interact({x:2.3,z:1.32,radius:1.31,label:'Visitar o professor Gatito',icon:'📖',onInteract:async()=>{
      const feito=g.flag(MARCADOR);
      const i=await g.ask('O professor trouxe um livro para a ceia.',[feito?'📖 Reler o bilhete':'🎁 Dar o marcador bordado','Deixar para depois']);
      if(i!==0||!viva)return;
      await comCamera(async()=>{
        const pagina=vista(.82,.90,-.33,.03,.45,.33),prof=vista(.96,1.13,-.94,.25,.24,1.18);
        camera(pagina);marcador.visible=true;
        try{
          if(!feito){g.som('folhear');await animar(.88,k=>{marcador.position.y=.18*(1-suave(k));marcador.rotation.z=.18*(1-suave(k));});}
          if(!viva)return;
          await g.say('Professor, a melhor parte da história é quando o senhor lê com a gente. Com carinho, Ari e Renan.', 'Ari');if(!viva)return;
          await mover(pagina,prof);if(!viva)return;
          destaques.get('gatito')?.gesticular(1.4);
          await g.say('Eu ia dobrar o cantinho desta página. Agora ela tem roupa de festa. Vou ler de novo.', 'Gatito');if(!viva)return;
          if(!feito){g.setFlag(MARCADOR);g.unlock({id:'natal-2026-presente-gatito',title:'A página guardada',place:'Ceia no Villa-Lobos',icon:'📖',note:'Um marcador bordado e um bilhete que o professor Gatito quis ler duas vezes.'});}
        }finally{if(viva){marcador.visible=g.flag(MARCADOR);marcador.position.y=0;marcador.rotation.z=0;}}
      });
    }});
    // As conversas das mesas de trás são opcionais, inclusive antes do brinde.
    for(const [id,rotulo,quem,fala] of [
      ['capy','Ouvir a vistoria do Capy','Capy','Guirlanda no alto? Firme. Velas longe dos guardanapos? Certo. Rabanada quente? Vou precisar testar uma segunda vez.'],
      ['preguica','Cumprimentar Tiquinho','Dona Preguiça','Ele ficou acordado até a sobremesa! Eu também. Pelo menos é o que o Tiquinho me contou.'],
    ]){
      const lugar=lugares.get(id)!;
      w.interact({x:lugar.x,z:lugar.z+1.29,radius:1.04,label:rotulo,icon:'💬',onInteract:async()=>{
        await comCamera(async()=>{
          camera(vista(lugar.x,lugar.y,lugar.z,.10,.23,1.15));
          await g.say(fala,quem);
        });
      }});
    }
    w.interact({x:-4.70,z:.65,radius:1.18,label:'Conferir a bandeja do Walter',icon:'🐾',onInteract:async()=>{
      await comCamera(async()=>{
        const alvo=walter.bandeja.getWorldPosition(new T.Vector3());
        camera(vista(alvo.x,alvo.y,alvo.z,-.33,.28,.63));g.som('latido');
        await g.say('Um biscoito pra visita, um pra outra visita… e o de patinha é o salário do garçom.', 'Renan');
      });
    }});
  }
};
