import { ARI, RENAN } from '../../characters/cast';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Cookie } from '../../entities/bichos/Cookie';
import type { Interactable } from '../../world/Interactable';
import { PRESENTE_MANO, MAQUINA_ABERTA, PRESENTE_COOKIE, SOBREMESA, A_NOSSA_VEZ, natalAtivo } from '../Natal';
import { carregarAsLetras, listaNaTela } from './listaDePresentes';

const vinho=0xa73549, mel=0xe1af61, pinho=0x28584f, creme=0xf8e6c1;
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);

function bloco(g:T.Group, x:number,y:number,z:number, l:number,a:number,p:number, cor:number, raio=.015){
  const m=new T.Mesh(new RoundedBoxGeometry(l,a,p,2,raio),toon(cor));
  m.position.set(x,y,z);g.add(m);return m;
}
function cordao(g:T.Group, pontos:T.Vector3[], r:number, cor:number){
  const curva=new T.CatmullRomCurve3(pontos);
  const m=new T.Mesh(new T.TubeGeometry(curva,26,r,7,false),toon(cor));g.add(m);return m;
}
type Papel = 'embrulho' | 'cookie' | 'mano';
export function papelDaBilheteria(tipo:Papel){
  const tela=document.createElement('canvas');tela.width=640;tela.height=320;
  const c=tela.getContext('2d')!;
  c.fillStyle=tipo==='embrulho'?'#a4364c':'#fff0d0';c.fillRect(0,0,640,320);
  if(tipo==='embrulho'){
    for(let j=0;j<5;j++)for(let i=0;i<10;i++){
      const x=i*74+(j%2)*37,y=j*74;
      c.fillStyle='#f0c58e';c.beginPath();c.moveTo(x,y-12);c.lineTo(x+4,y-3);
      c.lineTo(x+11,y);c.lineTo(x+3,y+4);c.lineTo(x,y+13);c.lineTo(x-4,y+3);c.lineTo(x-11,y);c.lineTo(x-4,y-3);c.closePath();c.fill();
    }
  }else{
    const tinta=tipo==='cookie'?'#276553':'#9d3d4d';
    c.strokeStyle=tinta;c.lineWidth=5;c.strokeRect(10,10,620,300);
    c.lineWidth=2;c.strokeStyle='#bb924c';c.strokeRect(19,19,602,282);
    c.strokeStyle=tinta;c.lineWidth=4;
    c.beginPath();c.arc(112,139,62,0,Math.PI*2);c.stroke();
    for(let i=0;i<8;i++){
      const ang=i*Math.PI/4,x=112+62*Math.cos(ang),y=139+62*Math.sin(ang);
      c.beginPath();c.moveTo(112,139);c.lineTo(x,y);c.stroke();
      c.fillStyle=i%2?'#b64247':'#d2a454';c.fillRect(x-8,y+2,16,12);
    }
    c.beginPath();c.moveTo(80,245);c.lineTo(112,139);c.lineTo(145,245);c.stroke();
    c.textAlign='left';c.fillStyle=tinta;c.font='bold 25px sans-serif';c.fillText('NATAL NO VILLA LOBOS',203,76);
    c.font='bold 62px Georgia';c.fillText(tipo==='cookie'?'Para o Cookie':'Para o Mano',201,155);
    c.font='28px Georgia';c.fillText(tipo==='cookie'?'Por todos os sorrisos':'Uma surpresa de quem',205,207);
    c.fillText(tipo==='cookie'?'que começam aqui.':'sempre ganha sorvete.',205,244);
    c.font='italic 23px Georgia';c.fillText('Com carinho, Ari e Renan',205,282);
  }
  const tex=new T.CanvasTexture(tela);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
}
/**
 * A TIRA DA LISTA saindo da máquina (docs/NATAL.md §1.8): papel de bilhete com o cabeçalho impresso e as dez linhas
 * rabiscadas à mão, alternando o azul do Ari e o roxo do Renan. De perto ela só precisa LER como lista; quem lê os
 * nomes é a lista na tela (`listaDePresentes.ts`).
 */
function papelDaLista(){
  const tela=document.createElement('canvas');tela.width=128;tela.height=448;
  const c=tela.getContext('2d')!;
  c.fillStyle='#fff3d6';c.fillRect(0,0,128,448);
  c.strokeStyle='#276553';c.lineWidth=3;c.strokeRect(6,6,116,436);
  c.fillStyle='#9d3d4d';c.fillRect(20,20,88,9);c.fillRect(30,34,68,6);
  c.strokeStyle='#bb924c';c.setLineDash([4,3]);c.lineWidth=1.5;c.beginPath();c.moveTo(14,50);c.lineTo(114,50);c.stroke();c.setLineDash([]);
  for(let i=0;i<10;i++){
    const y=72+i*33;
    c.strokeStyle='#276553';c.lineWidth=1.6;c.strokeRect(16,y-9,10,10);
    c.strokeStyle=i%2?'#71368d':'#284c9c';c.lineWidth=2.4;c.beginPath();c.moveTo(34,y-2);
    for(let k=1;k<=14;k++)c.lineTo(34+k*(28+((i*7)%5)*4)/7,y-2+Math.sin(k*1.9+i)*3.2);
    c.stroke();
  }
  c.strokeStyle='#284c9c';c.lineWidth=2.4;c.beginPath();c.moveTo(20,420);for(let k=1;k<=10;k++)c.lineTo(20+k*4,420+Math.sin(k*2.2)*4);c.stroke();
  c.strokeStyle='#71368d';c.beginPath();c.moveTo(70,420);for(let k=1;k<=10;k++)c.lineTo(70+k*4,420+Math.sin(k*1.7)*4);c.stroke();
  const tex=new T.CanvasTexture(tela);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
}
/** quantas fatias a tira dobrada tem, da boca à ponta (a impressão revela uma fatia por vez) */
const FATIAS_DA_LISTA=32;
function tiraDobrada(){
  const caminho=new T.CatmullRomCurve3([v(0,.165,.17),v(0,.12,.185),v(0,.045,.205),v(0,.012,.219),v(0,-.02,.226),v(0,-.09,.229),v(0,-.19,.23)]);
  const pos:number[]=[],uv:number[]=[],idx:number[]=[];
  for(let i=0;i<=FATIAS_DA_LISTA;i++){
    const u=i/FATIAS_DA_LISTA,p=caminho.getPointAt(u);
    pos.push(-.06,p.y,p.z,.06,p.y,p.z);uv.push(0,1-u,1,1-u);
    if(i<FATIAS_DA_LISTA){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  return geo;
}
function prensa(){
  const raiz=new T.Group(), maquina=new T.Group(), pacote=new T.Group(), alavanca=new T.Group();
  const estampa=papelDaBilheteria('embrulho'), dedicacao=papelDaBilheteria('cookie'), etiqueta=papelDaBilheteria('mano');
  raiz.add(maquina,pacote);
  bloco(maquina,0,.027,0,.61,.054,.35,mel);
  bloco(maquina,0,.16,0,.56,.25,.30,pinho,.035);
  bloco(maquina,0,.28,-.02,.53,.064,.26,mel);
  bloco(maquina,0,.17,.153,.37,.045,.012,0x352e2b,.005);
  for(const x of [-.235,.235]){
    bloco(maquina,x,.16,.156,.014,.18,.012,mel,.004);
    bloco(maquina,x,.345,-.049,.023,.13,.075,pinho);
  }
  const bobina=new T.Mesh(new T.CylinderGeometry(.081,.081,.422,24),toon(creme));
  bobina.rotation.z=Math.PI/2;bobina.position.set(0,.373,-.05);maquina.add(bobina);
  for(const x of [-.218,.218]){
    const aro=new T.Mesh(new T.CylinderGeometry(.088,.088,.012,24),toon(vinho));
    aro.rotation.z=Math.PI/2;aro.position.set(x,.373,-.05);maquina.add(aro);
  }
  alavanca.position.set(.285,.17,.01);maquina.add(alavanca);
  cordao(alavanca,[v(0,0,0),v(.042,0,.01),v(.048,.105,.036)],.014,mel);
  bloco(alavanca,.052,.12,.039,.066,.046,.048,vinho);
  const caixa:T.Mesh=bloco(pacote,0,.242,.012,.726,.484,.395,vinho,.018);
  caixa.material=estampa;
  bloco(pacote,0,.245,.014,.097,.493,.402,mel,.006);
  bloco(pacote,0,.244,.016,.733,.057,.402,mel,.006);
  for(const lado of [-1,1]){
    cordao(pacote,[v(0,.504,.02),v(lado*.094,.58,.004),v(lado*.173,.571,.014),v(lado*.143,.518,.036),v(0,.504,.02)],.021,mel);
    const cauda=bloco(pacote,lado*.077,.493,.098,.046,.009,.22,mel,.003);cauda.rotation.y=-lado*.58;
  }
  bloco(pacote,0,.507,.02,.059,.044,.055,0xf1c376);
  const bilhete=new T.Mesh(new T.PlaneGeometry(.438,.219),dedicacao);
  const tira=new T.Mesh(new T.PlaneGeometry(.295,.1475),etiqueta);
  tira.position.set(.35,.003,.09);tira.rotation.set(-Math.PI/2,0,-.24);
  // a lista sai pela mesma boca do bilhete; a borda de cima da tira mora na boca e ela cresce para a ponta
  // a boca fica a 4 cm da borda do balcão: a tira sai, dobra na quina do tampo e fica pendurada na frente dele, como
  // o papel de verdade. Ela já nasce dobrada no caminho, e a impressão revela o papel da boca para a ponta.
  const papelLista=papelDaLista();
  const lista=new T.Mesh(tiraDobrada(),papelLista);
  lista.visible=false;
  raiz.add(bilhete,tira,lista);
  return {raiz,maquina,pacote,alavanca,bilhete,tira,lista,soltar(){
    for(const mat of [estampa,dedicacao,etiqueta,papelLista]){mat.map?.dispose();mat.dispose();}
  }};
}

export function natalNaBilheteria(w:WorldBuilder, local:{x:number;z:number}, guiche:Interactable, ocupado:()=>boolean, cookie:Cookie, pausarCookie:(sim:boolean)=>void) {
  const g=w.game;
  if(!natalAtivo(g))return null;
  let pecas:ReturnType<typeof prensa>|undefined;
  let ativa=true, emCena=false;
  let mover:((dt:number)=>void)|undefined;
  const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const x=local.x-.035,z=local.z+1.174;
  function sincronizar(){
    if(!pecas)return;
    const aberta=g.flag(MAQUINA_ABERTA), entregue=g.flag(PRESENTE_COOKIE), decidido=g.flag(A_NOSSA_VEZ);
    pecas.pacote.visible=!aberta;pecas.maquina.visible=aberta;
    pecas.tira.visible=pecas.bilhete.visible=entregue;
    pecas.bilhete.position.set(.425,.48,-.097);pecas.bilhete.rotation.set(0,0,-.06);
    guiche.label=entregue?'Ver a dedicatória do Cookie':decidido?'Imprimir o presente do Cookie':aberta?'Pensar nos presentes':'Desatar o laço do guichê';
    guiche.icon=entregue?'🎟️':decidido?'📜':'🎁';
  }
  function atualizar(){
    if(pecas || !g.flag(SOBREMESA))return;
    // o nome é o que a neve do parque procura: dentro da cabine não neva (`neveNoParque.ts`, LIMPAS)
    pecas=prensa();pecas.raiz.name='prensa-do-cookie';w.add(w.place(pecas.raiz,x,1.077,z));sincronizar();
  }
  // A VIRADA (docs/NATAL.md §1.8): os dois em pé na frente da cabine, de três quartos, meio virados um para o outro e
  // meio para a câmera (de perfil puro, na régua chibi, só se vê cabelo), com o Cookie na janela atrás
  const DUPLA={x:x,z:z+1.42};
  const lugar=(dx:number)=>{const o=new T.Object3D();o.position.set(DUPLA.x+dx,0,DUPLA.z);w.root.add(o);return o;};
  const lugarDeQuemJoga=lugar(-.40), lugarDeQuemAcompanha=lugar(.40);
  atualizar();
  w.onUpdate(dt=>{atualizar();mover?.(dt);});
  w.aoDesmontar(()=>{ativa=false;mover=undefined;pecas?.soltar();});
  async function animar(dur:number,frame:(t:number)=>void){
    if(reduz){frame(1);return;}
    let tempo=0;mover=dt=>{tempo=Math.min(dur,tempo+dt);frame(tempo/dur);};
    await g.wait(dur);
    if(ativa){frame(1);mover=undefined;}
  }
  return async ()=>{
    atualizar();
    if(!pecas || ocupado())return false;
    if(emCena)return true;
    emCena=true;
    const {pacote,maquina,bilhete,alavanca,tira,lista}=pecas;
    const P=ARI.name, C=RENAN.name;
    const deQuemJoga=g.playerPosition().clone(), deQuemAcompanha=g.companionPosition().clone();
    const giroJoga=g.playerFacing(), giroAcompanha=g.companionFacing();
    let montados=false;
    g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);
    const fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.42,.51*innerHeight/innerWidth)));
    /** de perto, a máquina no guichê (os dois somem: a câmera fica onde eles estariam) */
    const naMaquina=()=>{g.setPlayerVisible(false);g.setCompanionVisible(false);g.setCameraOmbro(v(x+.10,1.74,z+1.47),v(x,1.39,z),fov);};
    /** os dois na frente da cabine, de três quartos, e a câmera de frente para eles com a janela do Cookie atrás */
    const osDois=()=>{
      if(!montados){
        montados=true;
        g.ridePlayer(lugarDeQuemJoga,v(0,0,0),1,Math.PI/4);
        g.rideCompanion(lugarDeQuemAcompanha,v(0,0,0),1,-Math.PI/4);
      }
      g.setPlayerVisible(true);g.setCompanionVisible(true);
      const fovDosDois=T.MathUtils.radToDeg(2*Math.atan(Math.max(.36,.62*innerHeight/innerWidth)));
      g.setCameraOmbro(v(DUPLA.x+.25,1.38,DUPLA.z+2.35),v(DUPLA.x,1.02,DUPLA.z-.35),fovDosDois);
    };
    let mostrandoCookie=false;
    const cookieOlhando=(ax:number,az:number)=>{
      if(!mostrandoCookie){mostrandoCookie=true;pausarCookie(true);cookie.entrarEmServico();}
      cookie.encarar(ax,az);
    };
    naMaquina();
    try{
      if(g.flag(PRESENTE_COOKIE)){
        await g.say(g.flag(PRESENTE_MANO) ? 'O Mano me mostrou a colher nova. Contou que agora consegue servir até quando a nadadeira tá gelada!' : 'Deixei o meu aqui na janela. Levem a etiqueta até a mesinha ao lado da sorveteria. Dá para montar lá a colher do Mano.', 'Cookie');
        return true;
      }
      if(!g.flag(MAQUINA_ABERTA)){
        await g.say('O Jean-Luc perguntou qual máquina fazia as etiquetas. Eu apontei. Quando voltei, só dava pra ver esse laço.', 'Cookie');
        if(!ativa)return true;
        await g.say('Tem um cartão. “Se a máquina imprime presentes, a máquina também merece um. Bisous, Jean-Luc.”', 'Renan');
        if(!ativa || await g.ask('O nó tem duas pontas. A dourada está soltinha.', ['🎀 Puxar a fita dourada','Deixar para depois'])!==0 || !ativa)return true;
        g.som('folhear');maquina.visible=true;
        await animar(.83,t=>{
          const k=T.MathUtils.smoothstep(t,0,1);
          pacote.position.set(-.35*k,.27*Math.sin(Math.PI*k),.17*k);
          pacote.rotation.z=.22*k;pacote.scale.set(1-.95*k,1-.97*k,1-.93*k);
        });
        if(!ativa)return true;
        g.setFlag(MAQUINA_ABERTA);sincronizar();
      }
      if(!g.flag(A_NOSSA_VEZ)){
        // ------------------------------------------------ A VIRADA: a nossa vez
        osDois();cookieOlhando(DUPLA.x,DUPLA.z);
        await g.say('Até a máquina do Cookie ganhou presente. O Jean-Luc embrulhou uma máquina!', C);
        if(!ativa)return true;
        await g.say('Para pra pensar… desde que o Natal começou, a gente só ganha. O convite da Gina, a toalha da Estella, o globo do Mano…', P);
        if(!ativa)return true;
        await g.say('E o Cookie, que entrega um bilhete pra gente toda vez que a gente sobe na roda. Ele nunca ganhou nenhum.', C);
        if(!ativa)return true;
        await g.say('A gente sempre sai daqui segurando alguma coisa que os outros deram. E se, neste Natal, fosse a nossa vez?', P);
        if(!ativa || await g.ask('Dar um presente para cada um da turma?', ['🎁 Um pra cada um!','Pensar mais um pouco'])!==0 || !ativa)return true;
        g.soltarCoracoes(1);g.som('sino');
        await g.say('Um pra cada um! Mas presente pensado, do jeitinho de cada um. Nada de qualquer coisa.', C);
        if(!ativa)return true;
        await g.say('Então a gente precisa de uma lista. Com todo mundo, sem esquecer ninguém.', P);
        if(!ativa)return true;
        await g.say('Essa máquina imprime bilhete, etiqueta… O Jean-Luc jura que imprime até lista. Querem testar?', 'Cookie');
        if(!ativa)return true;
        // a máquina imprime a tira da lista: a manivela girando e o papel saindo pela boca, deitando no balcão
        naMaquina();
        lista.geometry.setDrawRange(0,0);lista.visible=true;g.som('clique');
        await animar(1.7,t=>{
          alavanca.rotation.x=t*Math.PI*6;
          lista.geometry.setDrawRange(0,6*Math.round(FATIAS_DA_LISTA*t));
        });
        if(!ativa)return true;
        g.som('sino');
        await carregarAsLetras();
        if(!ativa)return true;
        await g.lerCarta(listaNaTela());
        if(!ativa)return true;
        g.setFlag(A_NOSSA_VEZ);
        g.unlock({id:'natal-2026-a-nossa-vez',title:'A nossa vez',place:'Bilheteria do Villa Lobos',icon:'📜',
          note:'Desde o começo do Natal, Ari e Renan só ganhavam. Na bilheteria do Cookie, decidiram dar um presente para cada um da turma, e a máquina de bilhetes imprimiu a lista.'});
        lista.visible=false;sincronizar();
        osDois();cookieOlhando(DUPLA.x,DUPLA.z);
        await g.say('Dez nomes, e ainda a turma da escola. Um de cada vez, até a ceia.', C);
        if(!ativa)return true;
        await g.say('E o primeiro nome da lista está bem aqui na janela.', P);
        if(!ativa)return true;
        naMaquina();
      }else{
        await g.say('O primeiro nome da lista está bem aqui na janela.', P);
        if(!ativa)return true;
      }
      if(!ativa || await g.ask('O Cookie já entregou tantos bilhetes. Vamos fazer um só dele?', ['🎟️ Girar a manivela','Guardar para depois'])!==0 || !ativa)return true;
      bilhete.visible=true;g.som('clique');
      await animar(1.12,t=>{
        alavanca.rotation.x=t*Math.PI*4;
        bilhete.scale.y=.01+.99*t;
        bilhete.position.set(0,.17-.099*t,.166+.030*t);bilhete.rotation.set(-.22*t,0,0);
      });
      if(!ativa)return true;
      g.setCameraOmbro(v(x,1.33,z+.87),v(x,1.16,z+.19),fov);
      await g.say('“Para o Cookie, por todos os sorrisos que começam aqui.” Assinamos nós dois. Feliz Natal, Cookie!', 'Ari');
      if(!ativa)return true;
      await animar(.74,t=>{
        const k=T.MathUtils.smoothstep(t,0,1);
        bilhete.position.set(.425*k,.071+.409*k+.12*Math.sin(k*Math.PI),.196-.293*k);
        bilhete.rotation.set(-.22*(1-k),0,-.06*k);
      });
      if(!ativa)return true;
      tira.visible=true;g.som('sino');
      cookieOlhando(cookie.x+.06,cookie.z+2.2);cookie.receberCarinho();
      g.setCameraOmbro(v(cookie.x+.06,1.47,cookie.z+2.48),v(cookie.x,.94,cookie.z),fov);
      await g.say('Eu sempre rasgo o canhotinho antes de entregar. O meu eu vou guardar inteiro. Até a parte do picote.', 'Cookie');
      if(!ativa)return true;
      g.setCameraOmbro(v(x+.32,1.72,z+1.15),v(x+.20,1.39,z),fov);
      await g.say('Primeiro nome riscado da lista! E sobrou papel pra embrulhar os outros nove. A próxima etiqueta é a do Mano.', C);
      if(!ativa)return true;
      await g.say('Vamos achar uma colher que caiba direitinho na nadadeira dele? Tem uma mesinha do lado da sorveteria.', C);
      if(!ativa)return true;
      g.setFlag(PRESENTE_COOKIE);
      g.unlock({id:'natal-2026-presente-cookie',title:'Um bilhete para o bilheteiro',place:'Bilheteria do Villa Lobos',icon:'🎟️',
        note:'Ari e Renan deram ao Cookie um bilhete só dele, o primeiro nome da lista de presentes. Ele pendurou a dedicatória na janela. A próxima etiqueta leva o nome do Mano.'});
      return true;
    }finally{
      emCena=false;mover=undefined;
      if(ativa){
        if(mostrandoCookie){cookie.pararDeEncarar();pausarCookie(false);}
        lista.visible=false;sincronizar();g.setCameraOmbro(null);
        if(montados){g.releasePlayer(deQuemJoga.x,deQuemJoga.z,giroJoga);g.releaseCompanion(deQuemAcompanha.x,deQuemAcompanha.z,giroAcompanha);}
        g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);
      }
    }
  };
}
