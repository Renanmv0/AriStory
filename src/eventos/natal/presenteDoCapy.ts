import * as T from 'three';
import type { Capy } from '../../entities/bichos/Capy';
import { toon } from '../../core/materials';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { floatRing } from '../../world/props';
import { PRESENTE_CAPY } from '../Natal';

const ATADO = 'natal:2026:laco-da-boia';
const DOURADO = 'natal:2026:laco-dourado';
const pinho = 0x287565, cereja = 0xb83c52, mel = 0xf2b74f;
const v = (x:number, y:number, z:number) => new T.Vector3(x,y,z);
const suave = (t:number) => T.MathUtils.smoothstep(t,0,1);

function cordao(pontos:T.Vector3[], raio:number, cor:number, fechado=false) {
  const curva = new T.CatmullRomCurve3(pontos,fechado);
  return new T.Mesh(new T.TubeGeometry(curva,fechado?96:24,raio,7,fechado),toon(cor));
}

function lacoDeCetim(dourado:boolean) {
  const g = new T.Group();
  const cetim = toon(dourado?mel:cereja,{doubleSide:true});
  const borda = dourado?0xffe7a4:0xf68c92;
  for(const lado of [-1,1]){
    // Uma tira dobrada em cada lado. A ponta retorna ao nó e deixa o interior do laço aberto.
    const curva = new T.CatmullRomCurve3([
      v(0,.02,0), v(lado*.09,.08,-.015), v(lado*.178,.080,.005),
      v(lado*.181,.034,.051), v(lado*.103,.022,.058), v(0,.025,.018),
    ]);
    const vertices:number[]=[],indices:number[]=[],vivo:T.Vector3[]=[];
    for(let i=0;i<=30;i++){
      const t=i/30,p=curva.getPoint(t),largura=.009+.031*Math.sin(Math.PI*t);
      const normal=curva.getTangent(t).cross(v(0,0,1)).normalize().multiplyScalar(largura);
      const a=p.clone().add(normal), b=p.clone().sub(normal);
      vertices.push(a.x,a.y,a.z,b.x,b.y,b.z);vivo.push(a);
      if(i>0){const j=i*2;indices.push(j-2,j-1,j,j,j-1,j+1);}
    }
    const tecido=new T.BufferGeometry();
    tecido.setAttribute('position',new T.Float32BufferAttribute(vertices,3));tecido.setIndex(indices);tecido.computeVertexNormals();
    g.add(new T.Mesh(tecido,cetim),cordao(vivo,.0028,borda));
    const fita=new T.Shape();
    fita.moveTo(0,0);fita.quadraticCurveTo(lado*.03,-.06,lado*.13,-.115);
    fita.lineTo(lado*.112,-.076);fita.lineTo(lado*.151,-.088);fita.quadraticCurveTo(lado*.08,-.044,lado*.032,.007);fita.closePath();
    const ponta=new T.Mesh(new T.ShapeGeometry(fita),cetim);
    ponta.rotation.x=-1.03;ponta.position.y=.012;g.add(ponta);
  }
  const no=new T.Mesh(new T.SphereGeometry(.041,16,12),cetim);
  no.scale.set(.85,1,.86);no.position.y=.034;g.add(no);
  return g;
}

function guirlanda(){
  const boia=floatRing(pinho);
  const corda:T.Vector3[]=[];
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24, r=.575+.020*Math.sin(a*6)**2;
    corda.push(v(r*Math.cos(a),.028+.018*Math.cos(a*6),r*Math.sin(a)));
  }
  boia.add(cordao(corda,.013,0xe8bf7c,true));
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const presilha=cordao([v(.46,.145,0),v(.515,.13,0),v(.57,.078,0),v(.58,.033,0),v(.566,.012,0)],.012,mel);
    presilha.rotation.y=a;boia.add(presilha);
  }
  // Ramos costurados junto ao laço e duas estrelas aplicadas sobre o vinil.
  const estrela=new T.Shape();
  for(let i=0;i<10;i++){
    const r=i%2?.019:.043, a=i*Math.PI/5+Math.PI/2;
    if(i)estrela.lineTo(r*Math.cos(a),r*Math.sin(a));else estrela.moveTo(0,r);
  }
  estrela.closePath();
  for(const lado of [-1,1]){
    const aplique=new T.Mesh(new T.ShapeGeometry(estrela),toon(0xffde96,{doubleSide:true}));
    aplique.rotation.x=-Math.PI/2;aplique.position.set(lado*.384,.168,.16);boia.add(aplique);
  }
  const enfeite=new T.Group();enfeite.position.set(0,.172,-.405);boia.add(enfeite);
  for(const lado of [-1,1]){
    const folha=new T.Shape();folha.moveTo(0,0);
    folha.quadraticCurveTo(.022,.04,.011,.073);folha.quadraticCurveTo(.044,.065,.047,.111);
    folha.quadraticCurveTo(.06,.145,.05,.176);folha.quadraticCurveTo(.009,.158,-.002,.111);
    folha.quadraticCurveTo(-.025,.107,-.014,.08);folha.quadraticCurveTo(-.036,.056,0,0);
    const m=new T.Mesh(new T.ShapeGeometry(folha),toon(0x408659,{doubleSide:true}));
    m.position.set(lado*.135,.020,.004);m.rotation.set(-.70,0,-lado*1.14);enfeite.add(m);
    const veio=cordao([v(0,0,.003),v(.012,.063,.003),v(.046,.16,.003)],.003,0xaac777);
    m.add(veio);
    for(let i=0;i<3;i++){
      const b=new T.Mesh(new T.SphereGeometry(.022,12,8),toon(0xc65055));
      b.position.set(lado*(.189+i*.019),.041+Math.sin(i*2)*.013,.029-i*.013);enfeite.add(b);
    }
  }
  const lacos=[lacoDeCetim(false),lacoDeCetim(true)];enfeite.add(...lacos);
  return {boia,lacos,enfeite};
}

export function montarPresenteDoCapy(w:WorldBuilder, capy:Capy, cadeira:{x:number;z:number}, alturaAgua:number,aoEntregar:()=>void){
  const g=w.game,{boia,lacos,enfeite}=guirlanda();w.add(boia);
  const posto=v(cadeira.x,0,cadeira.z);
  const embrulho=posto.clone().add(v(-1.12,.17,.71));
  const vistoria=posto.clone().add(v(-.13,1.81,.70));
  const piscina=posto.clone().add(v(-.95,alturaAgua+.068,3.05));
  const ondas=[0,1].map(()=>{
    const m=new T.Mesh(new T.RingGeometry(.58,.594,60),toon(0xa7eeeb,{doubleSide:true}));
    m.rotation.x=-Math.PI/2;m.position.copy(piscina);m.position.y=alturaAgua+.022;
    w.add(m);m.visible=false;return m;
  });
  const vista=(de:T.Vector3,para:T.Vector3)=>({de,para});
  const bancada=vista(embrulho.clone().add(v(.24,1.14,1.49)),embrulho.clone());
  const exame=vista(vistoria.clone().add(v(-.62,.74,1.44)),vistoria.clone().add(v(.06,.21,-.20)));
  const perto=posto.clone().add(v(0,2.10,.19));
  const retrato=vista(perto.clone().add(v(-.37,.23,.99)),perto);
  const banho=vista(piscina.clone().add(v(-.43,1.72,1.32)),piscina.clone());
  const lente=T.MathUtils.radToDeg(2*Math.atan(Math.max(.44,.45*innerHeight/innerWidth)));
  type Vista=typeof banho;
  const camera=(a:Vista,b=a,t=0)=>g.setCameraOmbro(a.de.clone().lerp(b.de,t),a.para.clone().lerp(b.para,t),lente);
  const curta=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let viva=true,naAgua=false,tempo=0,quadro:((dt:number)=>void)|undefined,concluir:(()=>void)|undefined;
  w.onUpdate(dt=>{
    if(naAgua&&!curta){
      tempo+=dt;boia.position.y=piscina.y+.016*Math.sin(tempo*2.1);
      boia.rotation.z=.026*Math.sin(tempo*1.7);
    }
    quadro?.(dt);
  });
  w.aoDesmontar(()=>{viva=false;quadro=undefined;concluir?.();});
  function animar(dur:number,desenhar:(t:number)=>void){
    if(curta||!viva){if(viva)desenhar(1);return Promise.resolve();}
    return new Promise<void>(resolve=>{
      let t=0;concluir=resolve;
      quadro=dt=>{t=Math.min(1,t+dt/dur);desenhar(t);if(t===1){quadro=undefined;concluir=undefined;resolve();}};
    });
  }
  function arrumar(){
    naAgua=g.flag(PRESENTE_CAPY);tempo=0;
    boia.position.copy(naAgua?piscina:embrulho);boia.rotation.set(0,0,0);
    enfeite.scale.setScalar(1);
    lacos.forEach((laco,i)=>laco.visible=g.flag(ATADO)&&i===Number(g.flag(DOURADO)));
    ondas.forEach(m=>m.visible=false);
    ponto.moveTo(naAgua?piscina.x:embrulho.x-.2,naAgua?piscina.z-.97:embrulho.z+.13);
    ponto.label=naAgua?'Fazer uma marolinha':g.flag(ATADO)?'Inspecionar a boia com o Capy':'Preparar a boia do Capy';
  }
  async function marola(){
    g.som('agua');
    await animar(1.40,t=>{
      const peso=Math.sin(Math.PI*t)*(1-t);
      boia.position.y=piscina.y+.10*Math.sin(t*Math.PI*4)*peso;
      boia.rotation.z=.16*Math.sin(t*Math.PI*3)*peso;
      ondas.forEach((m,i)=>{
        const u=(t-i*.18)/.82;m.visible=u>0&&u<1;
        if(m.visible)m.scale.setScalar(1+.95*suave(u));
      });
    });
  }
  const ponto=w.interact({id:'natal:boia-do-capy',x:embrulho.x-.2,z:embrulho.z+.13,radius:1.08,priority:1,
    label:'Preparar a boia do Capy',icon:'🛟',highlight:boia,onInteract:async()=>{
      g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);naAgua=false;
      try{
        if(g.flag(PRESENTE_CAPY)){
          camera(banho);
          const escolha=await g.ask('A guirlanda está boiando. Vamos fazer uma onda com a mão?', ['🌊 Fazer uma marolinha','Deixar boiando']);
          if(!viva||escolha!==0)return;
          await marola();if(!viva)return;
          await g.say('Uma ondinha só e o laço continua no lugar. É um prazer fiscalizar o Natal de vocês.', 'Capy');return;
        }
        camera(bancada);
        if(!g.flag(ATADO)){
          await g.say('Ari, segura a guirlanda um pouquinho? O Capy vai querer conferir até o nó do presente dele.', 'Renan');
          if(!viva)return;
          const escolha=await g.ask('Que laço vamos amarrar na boia?', ['🎀 Vermelho-cereja','🌟 Dourado de estrela','Escolher depois']);
          if(!viva||escolha<0||escolha>1)return;
          lacos.forEach((laco,i)=>laco.visible=i===escolha);
          await animar(.60,t=>enfeite.scale.setScalar(.20+.80*suave(t)+.09*Math.sin(t*Math.PI*2)));
          if(!viva)return;
          g.setFlag(DOURADO,escolha===1);g.setFlag(ATADO);
          await g.say('Ficou certinho! Duas voltinhas no laço. Será que ele vai contar?', 'Ari');
          if(!viva)return;
        }
        const mostrar=await g.ask('Laço pronto. O Capy já está de olho lá de cima.', ['🛟 Mostrar para o Capy','Entregar depois']);
        if(!viva||mostrar!==0)return;
        await animar(1.1,t=>{
          const k=suave(t);boia.position.lerpVectors(embrulho,vistoria,k);boia.rotation.x=-.19*k;capy.conferindoLaco=k;camera(bancada,exame,k);
        });
        if(!viva)return;
        await g.say('Pra mim? Um momento. Vistoria de Natal. Redonda nos quatro cantos… Opa. Sobrou só o laço.', 'Capy');
        if(!viva)return;
        const puxar=await g.ask('O Capy segura a boia. Vocês testam o laço?', ['🎀 Puxar de leve','Voltar depois']);
        if(!viva||puxar!==0)return;
        await animar(.83,t=>{
          const tracao=Math.sin(t*Math.PI)**2;
          enfeite.scale.set(1+.27*tracao,1-.15*tracao,1);
          boia.rotation.z=.11*Math.sin(t*Math.PI*2)*tracao;
        });
        if(!viva)return;
        await animar(.62,t=>{const k=suave(t);camera(exame,retrato,k);capy.conferindoLaco=1-k;});
        if(!viva)return;
        capy.receberCarinho();g.som('apito');
        await g.say('Nó aprovado. Podem soltar a boia! O apito foi de alegria, mas saiu no volume de emergência.', 'Capy');
        if(!viva)return;
        await animar(1.02,t=>{
          const k=suave(t);boia.position.lerpVectors(vistoria,piscina,k);boia.position.y+=.36*Math.sin(Math.PI*t);
          boia.rotation.x=-.19*(1-k)+.23*Math.sin(Math.PI*t);camera(retrato,banho,k);
        });
        if(!viva)return;
        await marola();if(!viva)return;
        await g.say('O laço tá sequinho, o Capy tá sorrindo… acho que a gente passou na vistoria.', 'Ari');
        if(!viva)return;
        g.setFlag(PRESENTE_CAPY);
        aoEntregar();
        g.unlock({id:'natal-2026-presente-capy',title:'Vistoria de Natal',place:'Piscina do clube',icon:'🛟',
          note:'A boia-guirlanda do Capy ganhou um laço '+(g.flag(DOURADO)?'dourado':'vermelho-cereja')+' e um apito de aprovação antes da primeira marolinha.'});
        await g.say('Olhem a bandeja do Walter na mesa do deque, do lado de fora do restaurante.', 'Capy');
        if(viva)await g.say('É só chamar: ele ouviu o apito e já acha que alguém pediu sobremesa.', 'Capy');
      }finally{
        if(viva){capy.conferindoLaco=0;arrumar();g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);}
      }
    }});
  arrumar();return ponto;
}
