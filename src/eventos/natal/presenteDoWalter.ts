import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { Walter } from '../../entities/bichos/Walter';
import { texturaDePlaca } from '../../world/moveisDaBoutique';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PRESENTE_WALTER } from '../Natal';
import { biscoitoDaCeia } from './biscoitoDaCeia';

const POSTA = 'natal:2026:bandeja-posta';
const SURPRESA = 'natal:2026:petisco-escondido';
const v = (x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const suave = (t:number)=>T.MathUtils.smoothstep(t,0,1);

export function bandejaDaCeia(){
  const bandeja=new T.Group(), guarda=new T.Group();
  const ouro=0xe4b366;
  const bloco=(l:number,a:number,p:number,cor:number,x:number,y:number,z:number)=>{
    const m=new T.Mesh(new RoundedBoxGeometry(l,a,p,3,Math.min(.014,a*.42)),toon(cor));
    m.position.set(x,y,z);bandeja.add(m);
  };
  bloco(.38,.018,.29,ouro,0,.009,0);
  bloco(.373,.013,.283,0x31584f,0,.021,0);
  const fundo=texturaDePlaca('natal-bandeja-walter',640,480,(c,l,a)=>{
    c.fillStyle='#36594d';c.fillRect(0,0,l,a);
    c.strokeStyle='#e6bd7e';c.lineWidth=4;c.setLineDash([9,5]);c.strokeRect(10,10,l-20,a-20);
    c.setLineDash([]);c.textAlign='center';c.fillStyle='#fff0c2';c.font='italic bold 58px Georgia';c.fillText('Walter',320,430);
    for(const x of [90,550]){
      c.strokeStyle='#bed1a6';c.lineWidth=5;c.beginPath();c.moveTo(x-28,405);c.quadraticCurveTo(x,401,x+26,375);c.stroke();
      c.fillStyle='#8ab296';for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(x-16+i*12,391-i*5,5,13,-.45,0,7);c.fill();}
      c.fillStyle='#ed9785';for(const [dx,dy] of [[17,-7],[23,-15],[28,-7]]){c.beginPath();c.arc(x+dx,390+dy,5,0,7);c.fill();}
    }
  });
  const pano=new T.Mesh(new T.PlaneGeometry(.364,.274),toon(0xffffff,{mapa:fundo}));
  pano.rotation.x=-Math.PI/2;pano.position.y=.028;bandeja.add(pano);
  for(const lado of [-1,1]){
    const alca=new T.CatmullRomCurve3([v(lado*.18,.015,-.047),v(lado*.209,.034,-.044),
      v(lado*.216,.039,0),v(lado*.209,.034,.044),v(lado*.18,.015,.047)]);
    bandeja.add(new T.Mesh(new T.TubeGeometry(alca,24,.006,8,false),toon(ouro)));
  }
  const lugares=[v(-.102,.034,-.039),v(.102,.034,-.039),v(0,.034,.037)];
  const patinha=new T.Group();
  const bola=(x:number,z:number,raio:number)=>{
    const pedaco=new T.Mesh(new T.CylinderGeometry(raio,raio*.95,.012,20),toon(0xdc9962));
    pedaco.position.set(x,.005,z);patinha.add(pedaco);
    const marca=new T.Mesh(new T.CylinderGeometry(raio*.57,raio*.57,.001,16),toon(0xad6544));
    marca.position.set(x,.0118,z);marca.scale.z=.84;patinha.add(marca);
  };
  bola(0,.013,.032);for(let i=0;i<4;i++){
    const a=(i-1.5)*.55;bola(.038*Math.sin(a),.01-.041*Math.cos(a),.013);
  }
  const doces=[biscoitoDaCeia(false),biscoitoDaCeia(true),patinha];
  doces.slice(0,2).forEach(d=>d.scale.setScalar(.54));
  doces.forEach((doce,i)=>{
    const prato=new T.Mesh(new T.CylinderGeometry(.055,.050,.005,32),toon(0xffe5af));
    prato.position.copy(lugares[i]);prato.position.y-=.003;bandeja.add(prato,doce);doce.position.copy(lugares[i]);
  });
  // O guardanapo forma uma pequena tenda sobre o terceiro pratinho.
  const tecido=texturaDePlaca('natal-guardanapo-do-walter',160,160,(c,l,a)=>{
    c.fillStyle='#a8464e';c.fillRect(0,0,l,a);c.fillStyle='#e4b287';
    for(const n of [10,15,145,150]){c.fillRect(n,0,2,a);c.fillRect(0,n,l,2);}
  });
  const geo=new T.PlaneGeometry(.126,.104,12,10);geo.rotateX(-Math.PI/2);
  const verts=geo.attributes.position;
  for(let i=0;i<verts.count;i++){
    verts.setY(i,.006+.032*(1-Math.abs(verts.getX(i))/.063)+.002*Math.cos(verts.getZ(i)*120));
  }
  geo.computeVertexNormals();
  guarda.add(new T.Mesh(geo,toon(0xffffff,{mapa:tecido,doubleSide:true})));
  bandeja.add(guarda);return {bandeja,guarda,doces,lugares};
}

export function montarPresenteDoWalter(w:WorldBuilder,mesa:{x:number;z:number},altura:number,aoEntregar:()=>void){
  const g=w.game,{bandeja,guarda,doces,lugares}=bandejaDaCeia();
  const centro=v(mesa.x-.14,altura,mesa.z+.04), partida=v(mesa.x-1.46,.025,mesa.z-.46), chegada=partida.clone().add(v(.03,0,1.53));
  const walter=new Walter({minX:partida.x,maxX:partida.x,minZ:partida.z,maxZ:chegada.z});
  w.add(walter.group);w.add(bandeja);
  const cabeca=walter.group.getObjectByName('cabeca')!;
  const curta=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lente=T.MathUtils.radToDeg(2*Math.atan(Math.max(.42,.45*innerHeight/innerWidth)));
  const fixo={de:centro.clone().add(v(-.05,.64,.43)),alvo:centro.clone().add(v(0,.017,0))};
  const acompanhar=()=>{
    const costas=walter.bandeja.getWorldPosition(new T.Vector3());
    return {de:costas.clone().add(v(-.78,.55,.87)),alvo:costas.clone().add(v(0,-.12,.07))};
  };
  type Vista=typeof fixo;
  const camera=(a:Vista,b=a,t=0)=>g.setCameraOmbro(a.de.clone().lerp(b.de,t),a.alvo.clone().lerp(b.alvo,t),lente);
  let viva=true,seguir=false,quadro:((dt:number)=>void)|undefined,concluir:(()=>void)|undefined;
  w.onUpdate(dt=>{
    if(walter.group.visible)walter.update(dt);
    quadro?.(dt);
    if(seguir)camera(acompanhar());
  });
  w.aoDesmontar(()=>{viva=false;quadro=undefined;concluir?.();});
  function animar(segundos:number,pose:(t:number)=>void){
    if(curta||!viva){if(viva)pose(1);return Promise.resolve();}
    return new Promise<void>(resolve=>{
      let t=0;concluir=resolve;
      quadro=dt=>{t=Math.min(1,t+dt/segundos);pose(t);if(t===1){quadro=undefined;concluir=undefined;resolve();}};
    });
  }
  function dobrar(t:number){
    guarda.position.copy(lugares[2]);guarda.position.x+=.077*t;guarda.position.z+=.025*t;guarda.position.y+=.004+.025*Math.sin(Math.PI*t);
    guarda.scale.x=1-.70*t;guarda.rotation.z=-.25*Math.sin(Math.PI*t);
  }
  function arrumar(){
    seguir=false;walter.pararDeEncarar();walter.group.visible=false;w.root.add(bandeja);
    bandeja.position.copy(centro);bandeja.rotation.set(0,0,0);
    doces.forEach((doce,i)=>{bandeja.add(doce);doce.position.copy(lugares[i]);doce.visible=g.flag(POSTA);});
    doces[2].scale.setScalar(1);guarda.visible=g.flag(POSTA);dobrar(g.flag(SURPRESA)?0:1);
    ponto.label=g.flag(PRESENTE_WALTER)?'Repetir o serviço de Natal':g.flag(POSTA)?'Entregar a bandeja ao Walter':'Preparar a bandeja do Walter';
  }
  const ponto=w.interact({id:'natal:bandeja-do-walter',label:'Preparar a bandeja do Walter',icon:'🐾',
    x:mesa.x-.2,z:mesa.z+1.75,radius:1.10,priority:1,highlight:bandeja,onInteract:async()=>{
      g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);camera(fixo);
      try{
        if(!g.flag(POSTA)){
          await g.say('Walter traz tanta coisa pra nossa mesa. Hoje a bandeja é dele. E o último biscoito também.', 'Renan');
          if(!viva)return;
          const escolha=await g.ask('Onde vai o biscoitinho de abóbora do Walter?', ['🎁 Sob o guardanapo','🐾 À vista, no pratinho','Montar depois']);
          if(!viva||escolha<0||escolha>1)return;
          for(let i=0;i<doces.length;i++){
            const doce=doces[i];doce.visible=true;
            await animar(.40,t=>{
              const k=suave(t);doce.position.copy(lugares[i]);doce.position.y+=.12*(1-k)+.05*Math.sin(k*Math.PI);
              doce.position.x-=.10*(1-k);
            });
            if(!viva)return;
          }
          guarda.visible=true;await animar(.44,t=>dobrar(escolha===0?1-suave(t):1));if(!viva)return;
          g.setFlag(SURPRESA,escolha===0);g.setFlag(POSTA);
          await g.say('Uma estrela, um coração e uma patinha de abóbora. Essa patinha já tem dono.', 'Ari');if(!viva)return;
        }
        const repetindo=g.flag(PRESENTE_WALTER);
        const escolha=await g.ask(repetindo?'O Walter aceita outra encomenda?':'Tudo pronto para o primeiro serviço?',
          [repetindo?'🐾 Mais uma volta':'🐾 Chamar o Walter','Deixar para depois']);
        if(!viva||escolha!==0)return;
        walter.sentarEm(partida.x,partida.z,0,partida.y);walter.levantar();walter.group.visible=true;
        g.som('latido');
        const destino=walter.bandeja.localToWorld(v(0,.023,0));
        await animar(.9,t=>{
          const k=suave(t);bandeja.position.lerpVectors(centro,destino,k);bandeja.position.y+=.17*Math.sin(k*Math.PI);camera(fixo,acompanhar(),k);
        });
        if(!viva)return;
        walter.bandeja.add(bandeja);bandeja.position.set(0,.023,0);bandeja.rotation.set(0,0,0);
        seguir=true;
        if(curta){walter.sentarEm(chegada.x,chegada.z,0,chegada.y);walter.levantar();camera(acompanhar());}
        else {
          await walter.irPara(partida.x-.25,partida.z+.68,.76);if(!viva)return;
          await walter.irPara(chegada.x,chegada.z,.76);
        }
        if(!viva)return;
        await g.say('Olha as orelhas acompanhando o passo. Nem uma migalha caiu na curva!', 'Renan');if(!viva)return;
        // Os dois biscoitos da dupla saem do prato em direção à mão de quem recebe.
        const vista=acompanhar();
        for (const [i,doce] of doces.slice(0,2).entries()){
          w.root.attach(doce);const origem=doce.position.clone();
          const mao=vista.de.clone().lerp(vista.alvo,.18).add(v(i?.10:-.10,-.10,0));
          await animar(.45,t=>{
            const k=suave(t);doce.position.lerpVectors(origem,mao,k);doce.position.y+=.08*Math.sin(k*Math.PI);
          });
          if(!viva)return;doce.visible=false;
        }
        if(g.flag(SURPRESA)){
          await g.say('Ele já farejou o guardanapo. Walter, pode espiar!', 'Ari');if(!viva)return;
          await animar(.53,t=>dobrar(suave(t)));if(!viva)return;
        }
        seguir=false;
        const rosto=cabeca.getWorldPosition(new T.Vector3());
        const retrato={de:rosto.clone().add(v(.21,.21,.70)),alvo:rosto.clone().add(v(0,-.018,.015))};
        walter.encarar(retrato.de.x,retrato.de.z);
        await animar(.69,t=>camera(vista,retrato,suave(t)));if(!viva)return;
        await g.say('Esse último é seu, garçom. Pode sair do serviço um minutinho.', 'Ari');if(!viva)return;
        const doce=doces[2];w.root.attach(doce);const de=doce.position.clone();
        await animar(.65,t=>{
          const k=suave(t),focinho=cabeca.localToWorld(v(0,-.040,.163));
          doce.position.lerpVectors(de,focinho,k);doce.position.y+=.16*Math.sin(Math.PI*k);
          doce.scale.setScalar(1-T.MathUtils.smoothstep(t,.78,1));
        });
        if(!viva)return;
        doce.visible=false;walter.receberCarinho();g.som('latido');
        await g.say('Ele ficou sério pra levar dois biscoitos. Pra comer o dele, abanou até a bandeja.', 'Renan');if(!viva)return;
        if(!repetindo){
          g.setFlag(PRESENTE_WALTER);
          aoEntregar();
          g.unlock({id:'natal-2026-presente-walter',title:'O último é do garçom',place:'Deque do Mania de Churrasco',icon:'🐾',
            note:'Walter estreou a bandeja de Natal levando os biscoitos da ceia nas costas. A patinha de abóbora era dele.'});
          // a Gina é a próxima da lista, e está ali do lado: na guarita do portão do clube (sem ônibus)
          await g.say('Tem uma foto nossa guardada pro álbum da Gina. Ela tá aqui pertinho, na guarita do portão. Bora antes que ela encerre o turno?', 'Renan');
          if(!viva)return;
        }
        w.root.attach(bandeja);const inicio=bandeja.position.clone(),giro=bandeja.quaternion.clone();
        const nivel=new T.Quaternion();
        await animar(.72,t=>{const k=suave(t);camera(retrato,fixo,k);bandeja.position.lerpVectors(inicio,centro,k);bandeja.position.y+=.12*Math.sin(k*Math.PI);bandeja.quaternion.slerpQuaternions(giro,nivel,k);});
      }finally{
        if(viva){arrumar();g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);}
      }
    }});
  arrumar();return ponto;
}
