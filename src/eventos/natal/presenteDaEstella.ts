import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import type { Estella } from '../../entities/bichos/Estella';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir } from '../../world/fundir';
import { texturaDePlaca } from '../../world/moveisDaBoutique';
import { FLOCO_NA_TOALHA, PRESENTE_ESTELLA } from '../Natal';

const PRONTO='natal:2026:porta-agulhas-pronto';
const CORACAO='natal:2026:biscoito-de-coracao';
const verde=0x315f54, linho=0xffeace, rosa=0xc2767b, ouro=0xd4aa65;
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const suave=(t:number)=>T.MathUtils.smoothstep(t,0,1);

function bloco(g:T.Group, cor:number, x:number,y:number,z:number, l:number,a:number,p:number) {
  const m=new T.Mesh(new RoundedBoxGeometry(l,a,p,3,Math.min(.021,a/2.2)),toon(cor));
  m.position.set(x,y,z);g.add(m);return m;
}
function linha(g:T.Group,cor:number,pontos:T.Vector3[],r:number){
  const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pontos),24,r,6,false),toon(cor));
  g.add(m);return m;
}
function capaBordada(floco:boolean){
  const mapa=texturaDePlaca('natal-porta-agulhas-'+(floco?'floco':'estrela'),352,480,(c,l,a)=>{
    c.fillStyle='#35695b';c.fillRect(0,0,l,a);
    c.fillStyle='#ffffff0a';for(let i=0;i<a;i+=4)c.fillRect(0,i,l,1);
    c.strokeStyle='#edcf93'; c.lineWidth=3;c.setLineDash([7,5]);c.strokeRect(14,14,l-28,a-28);
    c.setLineDash([]); c.textAlign='center'; c.fillStyle='#fff1d4';c.font='italic bold 54px Georgia';c.fillText('Estella',176,347);
    // Bastidor em miniatura. O motivo da toalha reaparece na capa.
    c.strokeStyle='#d2a25c';c.lineWidth=9;c.beginPath();c.ellipse(176,183,85,88,0,0,Math.PI*2);c.stroke();
    c.strokeStyle='#fae0a9';c.lineWidth=3;c.stroke();c.save();c.translate(176,183);
    c.fillStyle='#edd097';c.strokeStyle='#d4ebe0';c.lineWidth=6;c.lineCap='round';
    if(floco){
      for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-54);
        c.moveTo(-13,-39);c.lineTo(0,-28);c.lineTo(13,-39);c.stroke();}
    }else{
      c.beginPath();for(let i=0;i<10;i++){const ang=i*Math.PI/5-Math.PI/2,r=i%2?23:54;
        const x=Math.cos(ang)*r,y=Math.sin(ang)*r;if(i)c.lineTo(x,y);else c.moveTo(x,y);}
      c.closePath();c.fill();
    }
    c.restore();c.fillStyle='#efb6ae';
    for(const x of [88,264])for(let i=0;i<5;i++){const t=i*Math.PI*.4;c.beginPath();c.arc(x+7*Math.cos(t),387+7*Math.sin(t),5,0,7);c.fill();}
  });
  const m=new T.Mesh(new T.PlaneGeometry(.374,.455),toon(0xffffff,{mapa}));
  m.rotation.x=-Math.PI/2;m.position.set(.209,.022,0);return m;
}

function biscoito(coracao:boolean){
  const f=new T.Shape();
  if(coracao){
    f.moveTo(0,-.088);f.bezierCurveTo(-.022,-.063,-.106,-.005,-.087,.046);
    f.bezierCurveTo(-.074,.093,-.021,.092,0,.05);f.bezierCurveTo(.028,.094,.081,.094,.091,.046);
    f.bezierCurveTo(.105,0,.036,-.051,0,-.088);
  }else{
    for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2 ? .046 : .093;
      if(i)f.lineTo(r*Math.cos(a),r*Math.sin(a));else f.moveTo(0,r);}
    f.closePath();
  }
  const g=new T.Group();
  const geo=new T.ExtrudeGeometry(f,{depth:.012,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2});
  geo.rotateX(-Math.PI/2);g.add(new T.Mesh(geo,toon(0xca904f)));
  const glac=new T.Mesh(geo.clone(),toon(coracao?0xf4b5ae:0xffdf91));glac.scale.set(.79,.50,.79);glac.position.y=.009;g.add(glac);
  for(const [x,z] of [[-.020,-.015],[.022,-.020],[0,.024]]){
    const acucar=new T.Mesh(new T.SphereGeometry(.005,8,6),toon(linho));acucar.position.set(x,.019,z);g.add(acucar);
  }return fundir(g);
}

function estojo(floco:boolean){
  const raiz=new T.Group(),capa=new T.Group(),aba=new T.Group();
  bloco(raiz,verde,.21,.019,0,.42,.038,.50);
  bloco(raiz,linho,.21,.043,0,.388,.018,.466);
  bloco(raiz,rosa,.208,.105,.111,.338,.019,.207);
  for(const lado of [-1,1])bloco(raiz,rosa,.208+lado*.16,.078,.11,.018,.054,.198);
  bloco(raiz,rosa,.208,.078,.204,.335,.053,.018);
  for(let i=0;i<12;i++)bloco(raiz,linho,.065+i*.026,.116,.198,.013,.003,.004);
  // A aba levanta sobre a boca do bolso forrado, do lado oposto às agulhas.
  aba.position.set(.208,.118,.091);raiz.add(aba);
  bloco(aba,0xd59696,0,0,-.041,.338,.012,.091);
  bloco(aba,ouro,0,.010,-.058,.034,.009,.017);
  capa.position.set(0,.155,0);raiz.add(capa);
  bloco(capa,verde,.21,0,0,.42,.041,.50);capa.add(capaBordada(floco));
  bloco(capa,0xe4d9c0,.210,-.024,0,.388,.014,.462);
  bloco(capa,rosa,.204,-.039,0,.310,.016,.365);
  for(let i=0;i<3;i++){
    const x=.119+i*.084, fim=.124-i*.020;
    const haste=new T.Mesh(new T.CylinderGeometry(.004,.0015,.222-i*.019,10),toon(0x87979b));
    haste.rotation.x=-Math.PI/2;haste.position.set(x,-.052,.009+i*.01);capa.add(haste);
    const olho=new T.Mesh(new T.TorusGeometry(.012,.003,6,14),toon(0xb9c4c3));
    olho.scale.y=1.35;olho.rotation.x=-Math.PI/2;olho.position.set(x,-.054,fim+.011+i*.02);capa.add(olho);
  }
  bloco(capa,verde,.204,-.056,-.019,.275,.009,.042);
  linha(capa,0xce9c61,[v(.282,-.06,.14),v(.319,-.057,.18),v(.34,-.052,.16),v(.31,-.052,.151)],.003);
  const doces=[biscoito(false),biscoito(true)];raiz.add(...doces);
  return {raiz,capa,aba,doces};
}

export function montarPortaAgulhas(w:WorldBuilder,terreo:T.Group,caixa:{x:number;z:number},estella:Estella,liberarBalcao:()=>void){
  const g=w.game,{raiz,capa,aba,doces}=estojo(g.flag(FLOCO_NA_TOALHA));
  terreo.add(raiz);
  let ativa=true, quadro:((dt:number)=>void)|undefined, terminar:(()=>void)|undefined;
  const breve=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animar(dur:number,desenhar:(t:number)=>void){
    if(breve||!ativa){if(ativa)desenhar(1);return Promise.resolve();}
    return new Promise<void>(resolve=>{
      let t=0;terminar=resolve;
      quadro=dt=>{t=Math.min(1,t+dt/dur);desenhar(suave(t));
        if(t===1){quadro=undefined;terminar=undefined;resolve();}};
    });
  }
  w.onUpdate(dt=>quadro?.(dt));
  w.aoDesmontar(()=>{ativa=false;quadro=undefined;terminar?.();});
  function abrir(t:number){capa.rotation.z=t*(Math.PI-.025);capa.position.y=.155-.098*t;}
  function arrumar(){
    const entregue=g.flag(PRESENTE_ESTELLA),pronto=g.flag(PRONTO);
    raiz.position.set(caixa.x+(entregue ? .74 : 0),1.001,caixa.z+(entregue ? .24 : 0));raiz.scale.setScalar(entregue ? .41 : 1);
    abrir(0);aba.rotation.x=0;
    doces.forEach((d,i)=>{d.visible=pronto&&i===Number(g.flag(CORACAO)); d.position.set(.208,.061,-.004);d.rotation.set(0,0,0);});
    ponto.label=entregue?'Reabrir o porta-agulhas':pronto?'Dar o porta-agulhas à Estella':'Preparar o presente da Estella';
    ponto.moveTo(caixa.x+(entregue ? .95 : 0),caixa.z+.98);
  }
  const ponto=w.interact({id:'natal:porta-agulhas',label:'Preparar o presente da Estella',icon:'🎁',
    x:caixa.x,z:caixa.z+.98,radius:.96,priority:1,onInteract:async()=>{
      const entregue=g.flag(PRESENTE_ESTELLA);
      const origem=raiz.position, escala=raiz.scale.x;
      const pos=(x:number,y:number,z:number)=>v(origem.x+x*escala,origem.y+y*escala,origem.z+z*escala);
      const olho=pos(.18,.90,.67),mira=pos(.18,.055,0);
      const aberto=pos(.01,1.12,.73),miolo=pos(.01,.05,0);
      const lente=T.MathUtils.radToDeg(2*Math.atan(Math.max(.40,.43*innerHeight/innerWidth)));
      const camera=(de:T.Vector3,para:T.Vector3)=>g.setCameraOmbro(de,para,lente);
      const o=new T.Vector3(),m=new T.Vector3();
      function deslizar(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3,t:number){camera(o.lerpVectors(a,c,t),m.lerpVectors(b,d,t));}
      g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);
      camera(olho,mira);
      try{
        if(!entregue&&!g.flag(PRONTO)){
          await g.say('Reconhece o desenho da nossa toalha? Fizemos igualzinho na capa. Abre, Ari, tem uma coisa faltando.', 'Renan');
          if(!ativa)return;
          await animar(.91,t=>{abrir(t);deslizar(olho,mira,aberto,miolo,t);});
          const escolha=ativa?await g.ask('Qual biscoito vamos guardar no bolso da Estella?', ['⭐ Estrela de baunilha','💗 Coração de goiabada','Voltar depois']):-1;
          if(!ativa||escolha<0||escolha>1)return;
          const doce=doces[escolha];doce.visible=true;aba.rotation.x=.86;
          g.som('folhear');
          await animar(.88,t=>{
            doce.rotation.y=(1-t)*.38;doce.position.set(.208-.08*(1-t),.061+.15*(1-t)+.06*Math.sin(t*Math.PI),-.004-.23*(1-t));
            aba.rotation.x=.86*(1-T.MathUtils.smoothstep(t,.64,1));
          });
          if(!ativa)return;
          await g.say('As agulhas vão no feltro. E o biscoito viaja de primeira classe.', 'Ari');
          if(!ativa)return;
          await animar(.66,t=>{abrir(1-t);deslizar(aberto,miolo,olho,mira,t);});
          if(!ativa)return;
          g.setFlag(CORACAO,escolha===1);g.setFlag(PRONTO);arrumar();
        }
        if(!entregue){
          const dar=await g.ask('O porta-agulhas está pronto.', ['🎁 Chamar a Estella','Entregar depois']);
          if(!ativa||dar!==0)return;
          estella.encarar(caixa.x,caixa.z+.60);
          g.som('balido');
          await g.say('Cariños, quem pôs meu nome nesse bordado? Eu conheço esse ponto… Foi aqui que vocês aprenderam!', 'Estella');
          if(!ativa)return;
        }
        g.som('folhear');await animar(.92,t=>{abrir(t);deslizar(olho,mira,aberto,miolo,t);});
        if(!ativa)return;
        const sabor=g.flag(CORACAO)?'coração de goiabada':'estrela de baunilha';
        if(entregue){await g.say('Olha onde ela deixou o nosso '+sabor+'. Ainda dá para sentir o cheirinho.', 'Renan');return;}
        const doce=doces[Number(g.flag(CORACAO))];
        estella.oferecerBiscoito(breve ? .25 : 1.75);
        await animar(.75,t=>{aba.rotation.x=1.02*t;doce.position.set(.208,.061+.063*t,-.004-.094*t);});
        if(!ativa)return;
        await g.say('Um bolso só pro meu '+sabor+'! Eu já perdi um biscoito dentro de um novelo. Passei a tarde inteira tricotando farelo.', 'Estella');
        if(!ativa)return;
        const rosto=estella.apoioDoCapacete.getWorldPosition(new T.Vector3());
        const retrato=rosto.clone().add(v(.28,.26,1.22));
        await animar(.82,t=>deslizar(aberto,miolo,retrato,rosto,t));if(!ativa)return;
        estella.receberCarinho();
        await g.say('Toda vez que eu fechar a loja e levar minha costura pra casa, vai um pedacinho de vocês comigo. Gracias, meus amores.', 'Estella');
        if(!ativa)return;
        await animar(.73,t=>{deslizar(retrato,rosto,aberto,miolo,t);aba.rotation.x=1.02*(1-t);doce.position.set(.208,.124-.063*t,-.098+.094*t);});
        if(!ativa)return;
        g.setFlag(PRESENTE_ESTELLA);
        g.unlock({id:'natal-2026-presente-estella',title:'Um bolso para o caminho',place:'Boutique da Estella',icon:'🧵',
          note:'Ari e Renan presentearam a Estella com um porta-agulhas bordado e um bolso forrado para seu biscoito de '+(g.flag(CORACAO)?'goiabada.':'baunilha.')});
        await g.say('A Josefina ia gostar de um carinho assim também. Lá na estufa ela ainda escreve os nomes das mudinhas em pedacinhos de papel.', 'Estella');
        if(ativa){estella.pararDeEncarar();liberarBalcao();}
      }finally{
        if(ativa){arrumar();g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);}
      }
    }});
  arrumar();return ponto;
}
