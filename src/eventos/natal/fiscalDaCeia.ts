import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { JeanLuc } from '../../entities/bichos/JeanLuc';
import { texturaDePlaca } from '../../world/moveisDaBoutique';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PRESENTE_JEAN_LUC } from '../Natal';

const SELADO='natal:2026:embrulho-do-lago-selado';
const FOFO='natal:2026:selo-fofo';
const pinho=0x23594d, vinho=0xa74251, ouro=0xe3af58, creme=0xffeaca;
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const suave=(t:number)=>T.MathUtils.smoothstep(t,0,1);

function bloco(p:T.Group,x:number,y:number,z:number,l:number,a:number,d:number,cor:number){
  const m=new T.Mesh(new RoundedBoxGeometry(l,a,d,3,Math.min(.012,l/4,a/4,d/4)),toon(cor));
  m.position.set(x,y,z);p.add(m);return m;
}
function oval(p:T.Group,x:number,y:number,z:number,l:number,a:number,d:number,cor:number){
  const m=new T.Mesh(new T.SphereGeometry(1,24,14),toon(cor));m.scale.set(l,a,d);m.position.set(x,y,z);p.add(m);return m;
}
function fio(p:T.Group,pontos:T.Vector3[],r:number,cor:number){
  p.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pontos),30,r,8,false),toon(cor)));
}
function rotulo(titulo:string,nome:string,cor:string,l:number,a:number){
  const mapa=texturaDePlaca('ceia-fiscal-'+titulo+nome,480,220,(c,w,h)=>{
    c.fillStyle=cor;c.fillRect(0,0,w,h);c.strokeStyle='#e8c57c';c.lineWidth=4;c.setLineDash([9,5]);
    c.strokeRect(9,9,w-18,h-18);c.setLineDash([]);c.textAlign='center';c.fillStyle='#fff1c8';
    c.font='bold 32px Georgia';c.fillText(titulo,w/2,63);
    c.font='italic bold 68px Georgia';c.fillText(nome,w/2,153,w-40);
  });
  return new T.Mesh(new T.PlaneGeometry(l,a),toon(0xffffff,{mapa}));
}

function uniforme(pato:JeanLuc){
  const cabeca=pato.cabecaDoPato,quepe=new T.Group();
  cabeca.add(quepe);quepe.position.set(0,.076,-.008);
  const boina=cabeca.getObjectByName('boina-do-jean-luc')!;
  const copa=new T.Mesh(new T.CylinderGeometry(.142,.111,.068,32),toon(pinho));copa.position.y=.035;quepe.add(copa);
  oval(quepe,0,.068,0,.144,.023,.134,pinho);
  oval(quepe,0,.001,.084,.119,.013,.085,0x403533);
  const faixa=new T.Mesh(new T.CylinderGeometry(.119,.114,.016,32),toon(ouro));quepe.add(faixa);
  oval(quepe,0,.04,.133,.021,.026,.006,ouro);
  const bigode=new T.Group();cabeca.add(bigode);
  const posBigode=v(0,-.007,.144);bigode.position.copy(posBigode);
  for(const lado of [-1,1]){
    const parte=oval(bigode,lado*.038,0,0,.048,.016,.014,0x4c302b);parte.rotation.z=lado*.16;
    fio(bigode,[v(lado*.052,0,0),v(lado*.083,.003,.001),v(lado*.098,.022,-.003),v(lado*.093,.030,-.004)],.006,0x4c302b);
  }
  const lente=new T.Mesh(new T.TorusGeometry(.039,.0038,8,26),toon(ouro));
  lente.position.set(-.058,.030,.119);cabeca.add(lente);
  const corrente=new T.Group();cabeca.add(corrente);
  fio(corrente,[v(-.090,.030,.112),v(-.116,-.045,.096),v(-.115,-.072,.043),v(-.112,-.040,.020)],.0027,ouro);
  const peito=pato.membroDeEntrega!.parent!;
  const distintivo=new T.Group();peito.add(distintivo);
  fio(distintivo,[v(-.094,.38,.128),v(-.026,.331,.204),v(.088,.27,.18)],.014,vinho);
  const placa=rotulo('BRIGADA','CEIA','#31584f',.096,.056);placa.position.set(.042,.307,.21);distintivo.add(placa);
  function vestir(ligado:boolean){
    quepe.visible=lente.visible=corrente.visible=distintivo.visible=bigode.visible=ligado;boina.visible=!ligado;
    cabeca.add(bigode);bigode.position.copy(posBigode);bigode.rotation.set(0,0,0);
  }
  return {bigode,vestir};
}

function pacote(){
  const raiz=new T.Group(), tampa=new T.Group(), etiqueta=new T.Group(), carimbo=new T.Group(), capa=new T.Group();
  bloco(raiz,0,.017,0,.48,.034,.35,vinho);
  for(const lado of [-1,1]){
    bloco(raiz,lado*.233,.073,0,.014,.114,.35,vinho);
    bloco(raiz,0,.073,lado*.168,.46,.114,.014,vinho);
  }
  bloco(raiz,0,.035,0,.45,.009,.31,creme);
  raiz.add(tampa,capa,carimbo);tampa.position.y=.131;
  bloco(tampa,0,.014,0,.495,.028,.36,vinho);
  bloco(tampa,0,.030,0,.056,.006,.358,ouro);
  bloco(tampa,0,.032,0,.492,.006,.041,ouro);
  tampa.add(etiqueta);etiqueta.position.set(0,.118,.053);
  bloco(etiqueta,0,0,0,.257,.136,.012,creme);
  const frente=rotulo('DESTINATÁRIO','Confidencial','#325a4d',.247,.125),verso=rotulo('PARA','Jean-Luc','#773847',.247,.125);
  frente.position.z=.0065;verso.position.z=-.0065;verso.rotation.y=Math.PI;etiqueta.add(frente,verso);
  fio(tampa,[v(-.109,.095,.05),v(-.142,.066,.035),v(-.095,.033,0),v(-.023,.037,0)],.004,ouro);
  const selos=['CONFORME','FOFÍSSIMO'].map(nome=>{
    const selo=rotulo('✦',nome,'#943a49',.128,.053);selo.rotation.x=-Math.PI/2;selo.rotation.z=.14;
    selo.position.set(.128,.035,.11);tampa.add(selo);return selo;
  });
  bloco(carimbo,0,.010,0,.144,.022,.067,0x714b3c);
  oval(carimbo,0,.052,0,.032,.040,.030,pinho);oval(carimbo,0,.083,0,.044,.018,.036,ouro);
  oval(capa,0,0,0,.126,.018,.132,pinho);
  const aro=new T.Mesh(new T.TorusGeometry(.124,.004,8,48),toon(ouro));aro.rotation.x=-Math.PI/2;aro.scale.y=1.05;capa.add(aro);
  const nome=rotulo('PING-PONG','J · L','#31594d',.15,.078);
  nome.rotation.x=-Math.PI/2;nome.position.y=.019;capa.add(nome);
  const alca=new T.Group();capa.add(alca);
  fio(alca,[v(-.036,0,-.119),v(-.038,0,-.157),v(0,0,-.168),v(.037,0,-.15),v(.038,0,-.118)],.004,vinho);
  return {raiz,tampa,etiqueta,selos,carimbo,capa};
}

export function montarFiscalDaCeia(w:WorldBuilder,morador:JeanLuc,margem:{x:number;z:number}){
  const g=w.game,mesa=v(margem.x+.55,0,margem.z+.25);
  const pato=new JeanLuc({minX:mesa.x-1,maxX:mesa.x+1,minZ:mesa.z-1,maxZ:mesa.z+1});
  pato.sentarEm(mesa.x-.47,mesa.z-.32,.30);pato.levantar();w.add(pato.group);
  const {bigode,vestir}=uniforme(pato);
  const bancada=new T.Group();bancada.position.copy(mesa);w.add(bancada);
  bloco(bancada,0,.213,0,.72,.042,.49,0xb68259);
  for(const x of [-.30,.30])for(const z of [-.19,.19])bloco(bancada,x,.101,z,.037,.204,.037,0x89533c);
  w.blockBox(mesa.x,mesa.z,.36,.245);
  const {raiz,tampa,etiqueta,selos,carimbo,capa}=pacote();
  bancada.add(raiz);raiz.position.y=.234;
  const respCarimbo=v(-.282,0,.12), noPacote=v(.128,.163,.11);
  const curta=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const caixa=mesa.clone().add(v(0,.38,0)),rosto=mesa.clone().add(v(-.455,.46,-.28));
  const geral={de:mesa.clone().add(v(-.06,.97,1.59)),alvo:mesa.clone().add(v(-.18,.36,-.11))};
  const perto={de:caixa.clone().add(v(.03,.53,.84)),alvo:caixa};
  const fiscal={de:rosto.clone().add(v(-.24,.22,1.01)),alvo:rosto};
  const lente=T.MathUtils.radToDeg(2*Math.atan(Math.max(.41,.46*innerHeight/innerWidth)));
  type Vista=typeof geral;
  const camera=(a:Vista,b=a,t=0)=>g.setCameraOmbro(a.de.clone().lerp(b.de,t),a.alvo.clone().lerp(b.alvo,t),lente);
  let viva=true,quadro:((dt:number)=>void)|undefined,concluir:(()=>void)|undefined;
  w.onUpdate(dt=>{if(pato.group.visible)pato.update(dt);quadro?.(dt);});
  w.aoDesmontar(()=>{viva=false;quadro=undefined;concluir?.();});
  function animar(segundos:number,pose:(t:number)=>void){
    if(curta||!viva){if(viva)pose(1);return Promise.resolve();}
    return new Promise<void>(resolve=>{
      let t=0;concluir=resolve;
      quadro=dt=>{t=Math.min(1,t+dt/segundos);pose(t);if(t===1){quadro=undefined;concluir=undefined;resolve();}};
    });
  }
  function abrirTampa(t:number){
    const angulo=-1.42*t;
    tampa.rotation.x=angulo;
    tampa.position.set(0,.131-.17*Math.sin(angulo),-.17+.17*Math.cos(angulo));
  }
  function arrumar(){
    pato.group.visible=false;vestir(true);raiz.add(capa);capa.position.set(0,.069,0);capa.rotation.set(0,0,0);
    carimbo.position.copy(respCarimbo);abrirTampa(Number(g.flag(PRESENTE_JEAN_LUC)));
    etiqueta.rotation.y=g.flag(PRESENTE_JEAN_LUC)?Math.PI:0;
    selos.forEach((s,i)=>s.visible=g.flag(SELADO)&&i===Number(g.flag(FOFO)));
    ponto.label=g.flag(PRESENTE_JEAN_LUC)?'Rever a fiscalização de Natal':g.flag(SELADO)?'Virar a etiqueta do embrulho':'Apresentar o embrulho ao fiscal';
  }
  const ponto=w.interact({id:'natal:fiscal-da-ceia',x:mesa.x,z:mesa.z+.78,radius:1.15,priority:1,icon:'📦',label:'Apresentar o embrulho ao fiscal',
    onInteract:async()=>{
      const repetir=g.flag(PRESENTE_JEAN_LUC),visivel=morador.group.visible;
      morador.group.visible=false;pato.group.visible=true;etiqueta.rotation.y=0;abrirTampa(0);
      g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);camera(fiscal);
      try{
        if(!g.flag(SELADO)){
          await g.say('Halte! Inspetor Luc-Jean, Brigada da Ceia. Todo pacote suspeito de conter carinho precisa de um carimbo.', 'Fiscal da ceia');
          if(!viva)return;
          const escolha=await g.ask('Qual é o parecer sobre o embrulho?', ['📋 Conforme','💗 Suspeito de fofura','Fiscalizar depois']);
          if(!viva||escolha<0||escolha>1)return;
          await animar(.56,t=>camera(fiscal,perto,suave(t)));if(!viva)return;
          await animar(.66,t=>{const k=suave(t);carimbo.position.lerpVectors(respCarimbo,noPacote,k);carimbo.position.y+=.22*Math.sin(k*Math.PI);});
          if(!viva)return;
          selos[escolha].visible=true;g.som('folhear');
          await animar(.50,t=>{const k=suave(t);carimbo.position.lerpVectors(noPacote,respCarimbo,k);carimbo.position.y+=.15*Math.sin(k*Math.PI);});
          if(!viva)return;
          g.setFlag(FOFO,escolha===1);g.setFlag(SELADO);
          await g.say(escolha?'Fofíssimo. Vou precisar de uma segunda opinião. Por sorte também sou o segundo fiscal.':'Conforme! Primeira encomenda do dia que trouxe os próprios cantos. Os quatro!', 'Fiscal da ceia');
          if(!viva)return;
        }
        if(g.flag(SELADO)&&repetir){
          await g.say('Luc-Jean à disposição! Hoje meu bigode está em período de experiência.', 'Fiscal da ceia');
          if(!viva)return;
        }
        camera(perto);
        const virar=await g.ask(repetir?'Refazer a inspeção com o selo que vocês escolheram?':'O fiscal quer conferir o destinatário.', ['🏷️ Virar a etiqueta','Deixar para depois']);
        if(!viva||virar!==0)return;
        await animar(.72,t=>{etiqueta.rotation.y=Math.PI*suave(t);});if(!viva)return;
        await g.say('Pour… Jean-Luc? Mas esse sou eu. Quer dizer, é um cidadão exemplar que conheço só de vista.', 'Fiscal da ceia');
        if(!viva)return;
        await animar(.54,t=>camera(perto,geral,suave(t)));if(!viva)return;
        raiz.attach(bigode);const de=bigode.position.clone(),destino=v(-.16,.176,.13);
        await animar(.67,t=>{bigode.position.lerpVectors(de,destino,t*t);bigode.rotation.z=.65*suave(t);});
        if(!viva)return;
        g.som('pato');
        await g.say('Moço, caiu seu bigode. A gente devolve pra você ou pro segundo fiscal?', 'Ari');if(!viva)return;
        vestir(false);
        await animar(.78,t=>{
          const k=suave(t);abrirTampa(k);camera(geral,perto,k);
        });if(!viva)return;
        await g.say('Uma capa pra minha raquete! Com as minhas iniciais bordadas… Ah, vocês lembraram dela também.', 'Jean-Luc');if(!viva)return;
        w.root.attach(capa);const origem=capa.position.clone(),giro=capa.quaternion.clone(),punho=pato.raqueteNaMao;
        const vestirCapa=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0));
        await animar(.84,t=>{
          const k=suave(t),fim=punho.localToWorld(v(0,.2117,0));
          capa.position.lerpVectors(origem,fim,k);capa.position.y+=.21*Math.sin(k*Math.PI);
          capa.quaternion.slerpQuaternions(giro,punho.getWorldQuaternion(new T.Quaternion()).multiply(vestirCapa),k);
          camera(perto,fiscal,k);
        });if(!viva)return;
        punho.add(capa);capa.position.set(0,.2117,0);capa.quaternion.copy(vestirCapa);
        pato.comemorar(2.4);g.som('pato');
        await g.say('O fiscal exige mais uma coisa. Um abraço. Esse pode ser sem carimbo. Merci, vocês dois.', 'Jean-Luc');if(!viva||repetir)return;
        g.setFlag(PRESENTE_JEAN_LUC);
        g.unlock({id:'natal-2026-presente-jean-luc',title:'Fiscalizado com carinho',place:'Lago do Villa-Lobos',icon:'🏓',
          note:'Jean-Luc carimbou o próprio presente sem saber. Ari e Renan lhe deram uma capa bordada para a raquete.'});
        // o último nome antes do Pelusa: o caminho agora é de casa
        await g.say('Lembra do Pelusa tentando pegar a neve pelo vidro? Bora pra casa levar um floco de feltro pra janela da sala? Quero ver a cara dele.', 'Renan');
      }finally{
        if(viva){arrumar();morador.group.visible=visivel;g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);}
      }
    }});
  arrumar();return ponto;
}
