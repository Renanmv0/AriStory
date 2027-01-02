import { ARI, RENAN } from '../characters/cast';
import * as T from 'three';
import type { SceneDef } from '../core/types';
import { toon } from '../core/materials';
import { estrela } from '../world/uniformeDosGatitos';
import { CEIA_SERVIDA,CHEGADA_DO_CAPY,ceiaNoParque,FLOCO_NA_TOALHA } from '../eventos/Natal';
import { chegadaDoCapy,ESTACIONADA } from '../eventos/natal/chegadaDoCapy';
import { globoParaAMesa,saborDaCeia } from '../eventos/natal/globoDoMano';
import { clareira,letreiroCeia,NOITE_DA_CEIA } from '../eventos/natal/clareiraDaCeia';
import { luzDoMomento } from '../world/noite';
import { bola,caixa,mesaPrincipal,ESTICA_A_MESA,lugarNaMesa } from '../eventos/natal/mesaDaCeia';
import { texturaDePlaca } from '../world/moveisDaBoutique';
import { copoDoNoel,MORANGO } from '../eventos/natal/presenteDoNoel';
import { convidados } from '../eventos/natal/convidadosDaCeia';
import { turmaDePe } from '../eventos/natal/turmaDePe';
import { arvoreDosDesejosNaCeia } from '../eventos/natal/desejosNaCeia';
import { coisasDaCeia } from '../eventos/natal/coisasDaCeia';
import { panDeJamon,TresLechesDeNatal } from '../eventos/natal/pratosDaTiaLiz';
import { fundir } from '../world/fundir';
import type { TiaLiz } from '../entities/bichos/TiaLiz';
import { MEIA_NOITE, NOITE_EM_CASA } from '../eventos/natal/meiaNoite';
import { PRESENTES_DA_ESCOLA, noiteDosPresentes, presentesNasMesas, type CenaDaCeia } from '../eventos/natal/noiteDosPresentes';

const MARCADOR='natal:2026:marcador-do-gatito';
/** o primeiro pedaço da tres leches da Tia Liz já foi servido (fica no pratinho) */
const TRES_LECHES_SERVIDA='natal:2026:tres-leches-servida';
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
/** uma tomada da câmera de cena; `abre` alarga o campo de visão (1 = o de sempre) */
const vista=(x:number,y:number,z:number,dx:number,dy:number,dz:number,abre=1):{alvo:T.Vector3;de:T.Vector3;abre?:number}=>{
  const alvo=v(x,y,z);return {alvo,de:alvo.clone().add(v(dx,dy,dz)),abre};
};
// a FOTO DA TURMA: a câmera fica DENTRO do arco de entrada (a viga em z 6,8) e abre o campo para caber a mesma turma;
// de fora (a 10,45 da mesa), o festão e o laço do arco tapavam a parte de baixo da foto
const grupo=vista(0,1.03,-1.12,.27,1.94,7.45,10.82/7.72);
const tchim=vista(0,1.23,1.32,-.09,.28,2.40);
const anfitriao=vista(lugarNaMesa(2),1.12,-1.03,-.16,.22,1.0);
const doce=vista(0,1.17,-.04,.15,.42,1.32), pato=vista(.0,1.14,-1.04,.82,.4,.95);
const suave=(t:number)=>T.MathUtils.smoothstep(t,0,1);

export const ceiaDeNatal:SceneDef={
  id:'ceia-de-natal',name:'Ceia no Villa-Lobos',subtitle:'Dois lugares guardados',
  // de noite (docs/NATAL.md §1.5): o céu, a névoa e o luar da `NOITE_DA_CEIA`
  ambient:{sky:NOITE_DA_CEIA.baixo,...luzDoMomento(NOITE_DA_CEIA),fogNear:50,fogFar:130},
  spawn:{x:0,z:2.5,facing:Math.PI},
  // o caderno de figurinos vale na ceia (o Noel de Papai Noel, e o que mais a dupla escolher)
  figurinos:true,
  build(w){
    const g=w.game;
    if(!ceiaNoParque(g)){
      w.ground({width:50,depth:50,color:0xe5eaf0});
      w.interact({x:0,z:2.5,label:'Voltar ao Villa-Lobos',icon:'🌳',onInteract:()=>g.goTo('villa-lobos','da-ceia')});
      return;
    }
    clareira(w);const pudim=mesaPrincipal(w,g.flag(FLOCO_NA_TOALHA));
    const turma=convidados(w),{destaques,walter,pelusa,lugares,acordar,esconder}=turma;
    // a turma de pé (o Cookie nos doces, o Tatá no chocolate, um Dogão na fogueira, a Gina no arco), que volta
    // inteira para a mesa na hora da foto (`turmaDePe.ts`, docs/NATAL.md §1.5)
    const dePe=turmaDePe(w,g,turma);
    // o NOEL só aparece quando chamam o Papai Noel (pedido do Renan): até lá a cadeira dele fica vazia
    // (ele está se arrumando atrás da árvore); depois da noite dos presentes, ele senta de Papai Noel
    const noelNaMesa=()=>g.flag(PRESENTES_DA_ESCOLA);
    if(!noelNaMesa())destaques.get('noel')!.group.visible=false;
    // e as coisas para a dupla fazer: a fogueira, o chocolate do Tatá, a foto no trenó e o boneco de neve
    coisasDaCeia(w,g,dePe);
    // a árvore dos desejos, com as cartinhas da turma (docs/NATAL.md §1.9)
    arvoreDosDesejosNaCeia(w,g);
    const {prato,vidro}=globoParaAMesa(g);w.add(prato);
    const mesa=v(0,.846,0),partida=v(-.36,1.06,.87);
    const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let servido=g.flag(CEIA_SERVIDA),neve=Number(servido),viva=true;
    prato.visible=servido;prato.position.copy(mesa);
    // Açúcar em suspensão dentro da cúpula, confinado a meias-esferas concêntricas.
    const cristais=new T.InstancedMesh(new T.IcosahedronGeometry(.009,0),toon(0xfff6de),45);
    cristais.frustumCulled=false;prato.add(cristais);
    const matriz=new T.Matrix4();
    const livro=new T.Group();livro.position.set(.82*ESTICA_A_MESA,.852,-.33);livro.rotation.y=-.17;w.add(livro);
    caixa(livro,0,.009,0,.32,.018,.21,0x356451);
    for(const lado of [-1,1]){
      const paginas=caixa(livro,lado*.077,.026,0,.149,.024,.198,0xfce7c7);paginas.rotation.z=-lado*.055;
    }
    const carta=texturaDePlaca('bilhete-ceia-gatito',448,576,(c,l,a)=>{
      c.fillStyle='#fff0d3';c.fillRect(0,0,l,a);
      c.strokeStyle='#bf9a67';c.lineWidth=3;c.setLineDash([7,5]);c.strokeRect(13,13,l-26,a-26);
      c.fillStyle='#954b52';c.font='italic bold 45px Georgia';c.fillText('Professor,',33,93);
      c.fillStyle='#35584b';c.font='italic 36px Georgia';
      ['A melhor parte','da história é','quando o senhor','lê com a gente.'].forEach((linha,i)=>c.fillText(linha,33,175+57*i));
      c.fillStyle='#9a4950';c.font='italic bold 39px Georgia';c.fillText('Ari e Renan  ♥',33,495);
    });
    const papel=new T.MeshBasicMaterial({map:carta});
    const bilhete=new T.Mesh(new T.PlaneGeometry(.144,.191),papel);
    bilhete.rotation.x=-Math.PI/2;bilhete.position.set(-.077,.043,0);livro.add(bilhete);
    for(let i=0;i<5;i++)caixa(livro,.078,.043,(i-2)*.027,.095-(i%3)*.014,.002,.0025,0xb19a79);
    w.aoDesmontar(()=>papel.dispose());
    const marcador=new T.Group();livro.add(marcador);
    caixa(marcador,0,.051,0,.035,.006,.205,0xaa4855);
    const estrelaBordada=estrela(.014,0xffce82);estrelaBordada.rotation.x=-Math.PI/2;estrelaBordada.position.set(0,.057,.056);marcador.add(estrelaBordada);
    for(const lado of [-1,1])for(let i=0;i<9;i++)
      caixa(marcador,lado*.012,.0545,(i-4)*.020,.0016,.002,.010,0xf8cd94);
    for(let i=-2;i<=2;i++){
      const franja=bola(marcador,i*.004,.046,.121,.002,.002,.016,0xe8bb74);
      franja.rotation.y=i*.13;
    }
    marcador.position.x=.062;
    marcador.visible=g.flag(MARCADOR);
    const sinal=letreiroCeia('Villa-Lobos  ›');sinal.position.set(1.3,.87,5.7);w.add(sinal);
    const poste=new T.Group();caixa(poste,1.3,.43,5.73,.074,.85,.074,0x947354);w.add(poste);
    w.door({x:0,z:5.65,radius:1.4,to:'villa-lobos',entry:'da-ceia',label:'Voltar ao parque',icon:'🌳'});
    // depois da noite dos presentes: a noite dos dois, em casa, esperando a meia-noite (`eventos/natal/meiaNoite.ts`)
    const irParaCasa=w.interact({id:'natal:ir-para-casa',x:1.75,z:4.75,radius:1.5,priority:1,label:'Ir para casa esperar a meia-noite',icon:'🏠',
      onInteract:async()=>{
        const i=await g.ask('A ceia ainda vai longe, mas a meia-noite é só nossa. Ir para casa?',['🏠 Ir para casa','Ficar mais um pouco']);
        if(i!==0||!viva)return;
        g.setFlag(NOITE_EM_CASA);
        g.goTo('casa','da-rua');
      }});
    // o caminho para casa ganha um aviso uma vez por visita, quando liga (e depois da fala aberta, se houver):
    // a sugestão do par no fim dos presentes é dita uma vez só, e quem fechou rápido não sabia para onde ir
    let avisouDeCasa=false;
    w.onUpdate(()=>{
      irParaCasa.enabled=g.flag(PRESENTES_DA_ESCOLA)&&!g.flag(MEIA_NOITE);
      if(irParaCasa.enabled&&!avisouDeCasa&&!g.emDialogo()){avisouDeCasa=true;g.toast('A plaquinha da saída leva para casa: a meia-noite é só de vocês dois.','🏠');}
    });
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
    // a câmera que vai de uma vista a outra sobe num ARCO no meio do caminho (mais alto
    // quanto mais longe ela vai): em linha reta, da foto da turma até o Mano, ela
    // atravessava a cabeça de quem está de pé na frente da mesa
    const camera=(a:Vista,b=a,t=0,arco=0)=>g.setCameraOmbro(a.de.clone().lerp(b.de,t).add(v(0,arco*Math.sin(Math.PI*t),0)),a.alvo.clone().lerp(b.alvo,t),
      T.MathUtils.radToDeg(2*Math.atan(Math.max(.34,.48*innerHeight/innerWidth)*T.MathUtils.lerp(a.abre??1,b.abre??1,t))));
    const mover=(a:Vista,b:Vista,tempo=.68)=>{
      const arco=Math.min(.9,a.de.distanceTo(b.de)*.15);
      return animar(tempo,k=>camera(a,b,suave(k),arco));
    };
    // A dupla de verdade ocupa os lugares da frente e conserva os looks do save.
    const postos=[new T.Group(),new T.Group()];
    const copos=postos.map((_p,i)=>{
      const {copo,bebida}=copoDoNoel(i===1);
      bebida.material=toon(g.flag(MORANGO)?0xf4777c:0xffb267);
      copo.scale.setScalar(1.28);return copo;
    });
    postos.forEach(p=>w.add(p));
    w.aoDesmontar(()=>{for(const copo of copos)copo.traverse(n=>{if(n instanceof T.Mesh)n.geometry.dispose();});});

    function pertoParaBrindar(){
      postos[0].position.set(-.62,0,1.34);postos[0].rotation.y=1.05;
      postos[1].position.set(.62,0,1.22);postos[1].rotation.y=-1.04;
    }
    function posarParaFoto(){
      postos[0].position.set(-.46,0,1.37);postos[0].rotation.y=.20;
      postos[1].position.set(.46,0,1.36);postos[1].rotation.y=-.19;
    }
    async function brindar(){
      // Centro das bordas no mundo: a aproximação acompanha a mão de quem está
      // em cada lugar, mesmo que tenham trocado de personagem antes da ceia.
      const bordas=copos.map(c=>c.localToWorld(v(0,.13,0)));
      const distancia=bordas[1].sub(bordas[0]);
      const raio=copos[0].scale.x*.071;
      const horizontal=Math.hypot(distancia.x,distancia.z);
      const fracao=horizontal>.001?Math.max(0,1-2*raio/horizontal):0;
      const ajuste=v(distancia.x*fracao,distancia.y,distancia.z*fracao).multiplyScalar(.5);
      const origem=postos.map(p=>p.position.clone());
      await animar(.42,t=>{
        const k=suave(t);
        postos.forEach((p,i)=>p.position.copy(origem[i]).addScaledVector(ajuste,i===0?k:-k));
      });
      if(!viva)return;
      g.som('sino');
      await animar(.46,()=>{});
      if(!viva)return;
      const encontro=postos.map(p=>p.position.clone()),giros=postos.map(p=>p.rotation.y);
      posarParaFoto();const fim=postos.map(p=>p.position.clone()),angulos=postos.map(p=>p.rotation.y);
      await animar(.93,t=>{
        const k=suave(t);camera(tchim,grupo,k);
        postos.forEach((p,i)=>{p.position.lerpVectors(encontro[i],fim[i],k);p.rotation.y=T.MathUtils.lerp(giros[i],angulos[i],k);});
      });
    }
    async function comCamera(acao:()=>Promise<void>,posar=false){
      const jogador=g.playerPosition().clone(),companheiro=g.companionPosition().clone(),giro=g.playerFacing();
      g.lockPlayer(true);
      if(posar){
        // a FOTO: todo mundo na mesa (o pedido do Renan), com a câmera de cena já posta pela ação
        dePe.naMesa(true);
        pertoParaBrindar();
        g.ridePlayer(postos[0],v(0,0,0),1,0);g.rideCompanion(postos[1],v(0,0,0),1,0);
        g.segurarNaCena(g.playerId(),copos[0]);g.segurarNaCena(g.companionId(),copos[1]);
      }else{g.setPlayerVisible(false);g.setCompanionVisible(false);}
      try{await acao();}finally{
        if(viva){
          if(posar){
            dePe.naMesa(false);
            g.segurarNaCena(g.playerId(),null);g.segurarNaCena(g.companionId(),null);
            g.releasePlayer(jogador.x,jogador.z,giro);g.releaseCompanion(companheiro.x,companheiro.z,giro);
          }
          g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);
        }
      }
    }
    // a noite dos presentes (`eventos/natal/noiteDosPresentes.ts`): depois do brinde
    const cenaDaCeia:CenaDaCeia={g,w,destaques,lugares,vista,camera,mover,animar,viva:()=>viva,acordar};
    presentesNasMesas(cenaDaCeia);
    const rotuloDaCeia=()=>!servido?'Levar o globo até a mesa':!g.flag(PRESENTES_DA_ESCOLA)?'Chamar o Papai Noel':'Rever o brinde da turma';
    const ceia=w.interact({id:'natal:ceia-da-turma',x:0,z:1.62,radius:1.65,icon:'❄️',
      label:rotuloDaCeia(),onInteract:async()=>{
        const presentes=servido&&!g.flag(PRESENTES_DA_ESCOLA);
        const opcoes=servido?['📷 Reunir a turma','Ficar na festa']:['❄️ Servir o globo','Ficar na festa'];
        if(presentes)opcoes.unshift('🎅 Chamar o Papai Noel');
        const escolha=await g.ask(presentes?'O último da lista: o saco de presentes da turma da escola, escondido atrás da árvore. Quem vai entregar?':servido?'A turma cabe em mais uma foto?':'O Mano guardou o meio da mesa pra gente.',opcoes);
        if(!viva)return;
        if(presentes&&escolha===0){
          await comCamera(async()=>{await noiteDosPresentes(cenaDaCeia);},true);
          ceia.label=rotuloDaCeia();
          return;
        }
        if(escolha!==(presentes?1:0))return;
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
            await mover(servido?anfitriao:pato,tchim);if(!viva)return;
            await brindar();if(!viva)return;
            for(const m of destaques.values())m.gesticular(1.25);
            await g.say('Olha só quem coube na mesa que a gente pôs. Feliz Natal, turma!', 'Ari');if(!viva)return;
            if(!servido){
              // o fecho da lista de presentes (docs/NATAL.md §1.8): a mesa inteira ganhou
              destaques.get('mano')?.gesticular(1.1);
              await g.say('E um brinde pros dois que deram presente pra mesa inteira! Até a minha colher nova veio pra ceia.', 'Mano');if(!viva)return;
              servido=true;g.setFlag(CEIA_SERVIDA);ceia.label=rotuloDaCeia();
              g.unlock({id:'natal-2026-ceia-da-turma',title:'Cabia todo mundo',place:'Ceia no Villa-Lobos',icon:'🎄',
                note:'A dupla serviu o globo do Mano sobre a toalha da Estella. Até o fiscal de duas colheres apareceu para o brinde.'});
            }
          }finally{if(viva){prato.visible=servido;prato.position.copy(mesa);neve=Number(servido);}}
        },true);
      }});
    w.interact({x:-2.5,z:1.24,radius:1.25,label:'Espiar os pratos da ceia',icon:'🍽️',onInteract:async()=>{
      const i=await g.ask('O que a gente prova primeiro?', ['🍫 Rocambole da Tia Liz','🍮 Pudim do Noel','🥖 Pãezinhos de coelho','Voltar pra mesa']);
      if(!viva||i<0||i>2)return;
      await comCamera(async()=>{
        const x=[-2.28,1.31,3][i];camera(vista(x,1.04,i===2?.18:.04,.25,.46,.91));
        if(i===0){walter.receberCarinho();await g.say('Fiz as ranhuras do tronquinho com um garfo. O Walter ficou do lado esperando cair uma lasca. Não caiu. Dei uma pra ele.', 'Tia Liz');}
        if(i===1){
          await animar(.84,t=>{
            const onda=Math.sin(5*Math.PI*t)*(1-t)**2;
            pudim.rotation.z=.08*onda;pudim.scale.set(1-.068*onda,1+.13*onda,1-.06*onda);
          });if(!viva)return;
          if(noelNaMesa())await g.say('Este pudim balança mais que meu carrinho na lombada. Trouxe no colo. O suco foi de cinto.', 'Noel');
          else await g.say('Tem um bilhetinho espetado no pudim: «Este pudim balança mais que meu carrinho na lombada. Trouxe no colo. O suco foi de cinto. — Noel».', RENAN.name);
        }
        if(i===2){pelusa.receberCarinho();await g.say('A gente contou os pães pelas orelhas e dividiu por dois. Deu certinho até o Flynn comer só uma orelha.', 'Luna');}
      });
    }});
    w.interact({x:2.3,z:1.32,radius:1.31,label:'Visitar o professor Gatito',icon:'📖',onInteract:async()=>{
      const feito=g.flag(MARCADOR);
      const i=await g.ask('O professor trouxe um livro para a ceia.',[feito?'📖 Reler o bilhete':'🎁 Dar o marcador bordado','Deixar para depois']);
      if(i!==0||!viva)return;
      await comCamera(async()=>{
        const pagina=vista(.82*ESTICA_A_MESA,.89,-.33,-.035,.38,.12),prof=vista(lugarNaMesa(4),1.13,-.94,.25,.24,1.18);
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
    // OS PRATOS DA TIA LIZ (pedido do Renan): o pan de jamón e a tres leches de
    // Natal na mesa da família dela, nos dois lugares bem na frente dela, e a
    // conversa em que ela mostra os dois — e serve o primeiro pedaço do bolo.
    const lugarDaLiz=lugares.get('tializ')!;
    const liz=destaques.get('tializ');
    const bichoDaLiz=liz?.group.userData.bicho as TiaLiz|undefined;
    const tresLeches=new TresLechesDeNatal();
    const alturaDaMesa=.605,frenteDaMesa=-3.22;
    tresLeches.group.position.set(lugarDaLiz.x-.5,alturaDaMesa,frenteDaMesa-.06);tresLeches.group.rotation.y=.12;
    tresLeches.servir(g.flag(TRES_LECHES_SERVIDA)?1:0);
    w.add(fundir(tresLeches.group));
    const pan=panDeJamon();pan.position.set(lugarDaLiz.x+.6,alturaDaMesa,frenteDaMesa);pan.rotation.y=-.1;
    w.add(fundir(pan));
    const sobreOBolo=()=>{const p=tresLeches.group.getWorldPosition(v(0,0,0));return vista(p.x+.04,p.y+.1,p.z+.02,.06,.42,.78);};
    const sobreOPao=()=>{const p=pan.getWorldPosition(v(0,0,0));return vista(p.x,p.y+.1,p.z,-.05,.38,.72);};
    const comALiz=vista(lugarDaLiz.x,lugarDaLiz.y-.12,lugarDaLiz.z+.4,.12,.3,1.85);
    w.interact({id:'natal:pratos-da-liz',x:lugarDaLiz.x,z:lugarDaLiz.z+1.29,radius:1.05,label:'Provar os pratos da Tia Liz',icon:'🍰',onInteract:async()=>{
      const i=await g.ask('A Tia Liz trouxe dois pratos da Venezuela para a ceia.',['🍰 A tres leches','🥖 O pan de jamón','Voltar pra festa']);
      if(!viva||i<0||i>1)return;
      await comCamera(async()=>{
        camera(comALiz);bichoDaLiz?.acenar(1.6);
        if(i===0){
          const primeira=!g.flag(TRES_LECHES_SERVIDA);
          await g.say(primeira?'¡Mis niños! Guardei o primeiro pedaço da tres leches pra vocês dois.':'¡Volvieron! Eu sabia que vocês iam querer repetir.','Tia Liz');if(!viva)return;
          await mover(comALiz,sobreOBolo(),.9);if(!viva)return;
          await g.say('Tres leches é isso: leite condensado, leite evaporado e creme de leite. O pão de ló passa a noite inteira bebendo os três.','Tia Liz');if(!viva)return;
          await g.say('E de Natal ela ganha chantilly de bico, morango, hortelã e canela por cima.','Tia Liz');if(!viva)return;
          if(primeira){
            g.som('louca');
            await animar(1.9,k=>tresLeches.servir(k));if(!viva)return;
            g.som('despejar');
            // de cima do buraco: é ali que o leite ficou
            const b=tresLeches.buracoNoMundo(),noBuraco=vista(b.x,b.y,b.z,.03,.5,.24);
            await mover(sobreOBolo(),noBuraco,.7);if(!viva)return;
            await g.say('¿Viste o leite no fundo? Minha avó dizia que bolo bom é bolo que chora.','Tia Liz');if(!viva)return;
            await mover(noBuraco,sobreOBolo(),.6);if(!viva)return;
          }else{
            await g.say('Olha o buraco que ficou. O leite continua lá no fundo, esperando o próximo pedaço.','Tia Liz');if(!viva)return;
          }
          await mover(sobreOBolo(),comALiz,.8);if(!viva)return;
          await g.say('Tá molhadinho do jeito certo, Tia Liz. Dá pra sentir os três leites!',ARI.name);if(!viva)return;
          bichoDaLiz?.maosNaCintura(2);
          await g.say('Pode repetir, ¿oíste? Na minha cozinha ninguém come um pedaço só.','Tia Liz');if(!viva)return;
          if(primeira){
            g.setFlag(TRES_LECHES_SERVIDA);
            g.unlock({id:'natal-2026-tres-leches',title:'Bolo que chora',place:'Ceia no Villa-Lobos',icon:'🍰',
              note:'A Tia Liz serviu o primeiro pedaço da tres leches de Natal, e o leite ficou no fundo da travessa.'});
          }
        }else{
          await g.say('E este é o pan de jamón. Natal venezuelano tem cheiro disso, desde quando eu era pequenininha.','Tia Liz');if(!viva)return;
          await mover(comALiz,sobreOPao(),.9);if(!viva)return;
          await g.say('A massa é enrolada com presunto, azeitona e uva-passa. Por cima, ovo com papelón, pra casca ficar brilhando.','Tia Liz');if(!viva)return;
          await g.say('Uva-passa no pão de presunto?',RENAN.name);if(!viva)return;
          await g.say('¡Claro! Sem a passa não é pan de jamón. Mas pode tirar do seu pedaço, que eu finjo que não vi.','Tia Liz');if(!viva)return;
          await mover(sobreOPao(),comALiz,.8);if(!viva)return;
          bichoDaLiz?.acenar(1.4);
          await g.say('E se sobrar, amanhã vira café da manhã com chocolate quente. ¡Feliz Navidad, mis niños!','Tia Liz');if(!viva)return;
        }
      });
    }});
    // A CHEGADA DO CAPY DE MOTO (`eventos/natal/chegadaDoCapy.ts`): toca sozinha na primeira vez, antes de tudo;
    // depois a moto fica estacionada, enfeitada, e dá para rever.
    const chegada=chegadaDoCapy({g,w,destaques,acordar,esconderOCapy:sim=>esconder('capy',sim),viva:()=>viva,reduz,turmaNaMesa:sim=>dePe.naMesa(sim)});
    const rever=w.interact({id:'natal:chegada-do-capy',x:ESTACIONADA.x+1.05,z:ESTACIONADA.z+.55,radius:.85,label:'Rever a chegada do Capy',icon:'🏍️',
      onInteract:async()=>{if(viva&&!chegada.tocando)await chegada.tocar();}});
    rever.enabled=g.flag(CHEGADA_DO_CAPY);
    if(!g.flag(CHEGADA_DO_CAPY)){
      esconder('capy',true);
      let comecou=false;
      w.onUpdate(()=>{if(comecou)return;comecou=true;void chegada.tocar().then(()=>{rever.enabled=g.flag(CHEGADA_DO_CAPY);});});
    }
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
        const rosto=walter.group.getObjectByName('cabeca')!.getWorldPosition(new T.Vector3());
        const costas=walter.bandeja.getWorldPosition(new T.Vector3());
        const alvo=rosto.lerp(costas,.42);walter.receberCarinho();
        camera(vista(alvo.x,alvo.y-.022,alvo.z,-.47,.68,.38));g.som('latido');
        await g.say('Um biscoito pra visita, um pra outra visita… e o de patinha é o salário do garçom.', 'Renan');
      });
    }});
  }
};
