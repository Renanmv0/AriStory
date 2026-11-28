import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { Josefina } from '../../entities/bichos/Josefina';
import { texturaDePlaca } from '../../world/moveisDaBoutique';
import { vasoDePlanta } from '../../world/props';
import { regadorDeJardim } from '../../world/regador';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PRESENTE_JOSEFINA } from '../Natal';

const PINTADAS = 'natal:2026:placas-pintadas';
const ESTRELA = 'natal:2026:placas-com-estrela';
const v = (x: number, y: number, z: number) => new T.Vector3(x,y,z);
export const BANDEJA_DE_NATAL = { x: -2.95, z: 7.72 };
const plantas = ['Lavanda', 'Girassol'] as const;
const verde = 0x315e50, barro = 0xb16a4f;

function caixa(l: number, a: number, p: number, cor: number) {
  return new T.Mesh(new RoundedBoxGeometry(l,a,p,3,Math.min(.032,a/3,p/3)),toon(cor));
}

function esmalte(nome: string, estrela: boolean, pintado: boolean) {
  return texturaDePlaca('natal-ceramica-'+[nome,estrela,pintado].join('-'),512,224,(c,l,a)=>{
    c.fillStyle = '#ffedcf'; c.fillRect(0,0,l,a);
    c.strokeStyle = '#a66c46'; c.lineWidth=4; c.beginPath(); c.roundRect(9,9,l-18,a-18,30); c.stroke();
    c.strokeStyle = '#99ae89'; c.lineWidth=2; c.beginPath(); c.roundRect(17,17,l-34,a-34,24); c.stroke();
    c.fillStyle='#275547'; c.textAlign='center'; c.font='bold 78px Georgia'; c.fillText(nome,256,145);
    if (!pintado) return;
    c.fillStyle='#946345'; c.font='italic 27px Georgia'; c.fillText('Ari  &  Renan',256,191);
    for (const x of [104,408]) {
      c.save(); c.translate(x,55);
      if (estrela) {
        c.fillStyle='#df9e35'; c.strokeStyle='#99652b'; c.lineWidth=2; c.beginPath();
        for (let i=0;i<10;i++){const r=i%2?11:25,ang=i*Math.PI/5-Math.PI/2;
          if(i)c.lineTo(r*Math.cos(ang),r*Math.sin(ang));else c.moveTo(0,-r);}
        c.closePath(); c.fill(); c.stroke();
      } else {
        for(const lado of [-1,1]){
          c.save(); c.scale(lado,1); c.fillStyle='#437657'; c.beginPath(); c.moveTo(0,8);
          c.quadraticCurveTo(0,-11,28,-17); c.quadraticCurveTo(21,6,0,8); c.fill(); c.restore();
        }
        c.fillStyle='#c34e51'; for(const [dx,dy] of [[-6,4],[5,5],[0,12]]){c.beginPath();c.arc(dx,dy,5,0,7);c.fill();}
      }
      c.restore();
    }
    c.fillStyle='#d89954'; for(const x of [177,335]){c.beginPath();c.arc(x,55,4,0,7);c.fill();}
  });
}

function plaquinha(nome: string) {
  const g = new T.Group();
  const pe = caixa(.045,.30,.035,barro); pe.position.y=-.19; g.add(pe);
  g.add(caixa(.43,.205,.045,barro));
  const face = (z:number) => {
    const m = new T.Mesh(new T.PlaneGeometry(.405,.178),toon(0xffffff,{mapa:esmalte(nome,false,false)}));
    m.position.z=z;g.add(m);return m;
  };
  face(.023);const pintura=face(.025);
  const uv=pintura.geometry.attributes.uv;
  function pintar(t:number,estrela:boolean) {
    pintura.visible=t>0;if(!pintura.visible)return;
    pintura.material=toon(0xffffff,{mapa:esmalte(nome,estrela,true)});
    pintura.scale.x=t;pintura.position.x=(t-1)*.405/2;
    uv.setX(1,t);uv.setX(3,t);uv.needsUpdate=true;
  }
  const orvalho = new T.Group();
  const gota = new T.SphereGeometry(.011,10,8);
  for(const [x,y,r] of [[-.15,.047,.83],[.16,-.050,1],[.14,-.066,.48]]){
    const pingo=new T.Mesh(gota,toon(0x91dbe0,{glow:.15}));
    pingo.scale.set(r,r*1.28,r*.58);pingo.position.set(x,y,.028);
    orvalho.add(pingo);
  }
  g.add(orvalho);orvalho.visible=false;
  g.rotation.x=-.12;
  return {g,pintar,orvalho};
}

export function montarPresenteDaJosefina(w: WorldBuilder, moradora?: Josefina) {
  const g=w.game;
  const raiz=new T.Group();raiz.position.set(BANDEJA_DE_NATAL.x,0,BANDEJA_DE_NATAL.z);raiz.rotation.y=Math.PI;w.add(raiz);
  const pos=(x:number,y:number,z:number)=>raiz.localToWorld(v(x,y,z));
  const bandeja=caixa(1.15,.09,.59,verde);bandeja.position.y=.055;raiz.add(bandeja);
  const filete=caixa(1.13,.016,.57,0xd1a968);filete.position.y=.103;raiz.add(filete);
  const placas=plantas.map((nome,i)=>{
    const x=i*.54-.27;
    const vaso=vasoDePlanta(i?'girassol':'lavanda',.31,.34+i*.31);
    vaso.position.set(x,.11,-.04);raiz.add(vaso);
    const placa=plaquinha(nome);placa.g.position.set(x,.40,.15);raiz.add(placa.g);return placa;
  });
  const pincel=new T.Group();raiz.add(pincel);
  for(const [r1,r2,h,y,cor] of [[.015,.010,.24,.19,verde],[.016,.017,.052,.047,0xc6a064],[.015,.002,.048,-.003,0xa34e44]]) {
    const parte=new T.Mesh(new T.CylinderGeometry(r1,r2,h,10),toon(cor));parte.position.y=y;pincel.add(parte);
  }
  pincel.rotation.z=-.48;pincel.rotation.x=.35;
  const regador=regadorDeJardim({estagio:1},1.15);raiz.add(regador);
  const {bico,pontaDoBico}=regador.userData.partes;
  const gotaGeo=new T.SphereGeometry(.014,8,6);
  const gotas=new T.InstancedMesh(gotaGeo,toon(0x81d9f5,{glow:.24}),27);
  gotas.frustumCulled=false;raiz.add(gotas);
  const sementeira=new Josefina({minX:0,maxX:0,minZ:0,maxZ:0});
  sementeira.sentarEm(.85,-.04,-.47);sementeira.levantar();raiz.add(sementeira.group);
  const curta=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let regadas=false;
  let viva=true,emCena=false,quadro:((dt:number)=>void)|undefined, concluir:(()=>void)|undefined;
  w.onUpdate(dt=>{if(sementeira.group.visible)sementeira.update(dt);quadro?.(dt);});
  w.aoDesmontar(()=>{viva=false;quadro=undefined;concluir?.();});
  function animar(segundos:number, desenhar:(t:number)=>void) {
    if(curta||!viva){if(viva)desenhar(1);return Promise.resolve();}
    return new Promise<void>(resolve=>{
      let t=0;concluir=resolve;
      quadro=dt=>{t=Math.min(1,t+dt/segundos);desenhar(t);if(t===1){quadro=undefined;concluir=undefined;resolve();}};
    });
  }
  function arrumar() {
    for(const placa of placas){
      placa.pintar(g.flag(PINTADAS)?1:0,g.flag(ESTRELA));
      placa.orvalho.visible=regadas;
    }
    regador.visible=false;gotas.visible=false;pincel.visible=false;
    sementeira.group.visible=emCena||!moradora;
    ponto.label=g.flag(PRESENTE_JOSEFINA)?'Regar as mudas de Natal':g.flag(PINTADAS)?'Entregar as plaquinhas':'Pintar o presente da Josefina';
  }
  const olho=pos(.02,.78,1.42), alvo=pos(.01,.43,.04);
  const perto=pos(.90,.58,.99), rosto=pos(.82,.29,.24);
  const lente=T.MathUtils.radToDeg(2*Math.atan(Math.max(.39,.46*innerHeight/innerWidth)));
  const camera=(t:number)=>{
    const k=T.MathUtils.smoothstep(t,0,1);
    g.setCameraOmbro(olho.clone().lerp(perto,k),alvo.clone().lerp(rosto,k),lente);
  };
  const matriz=new T.Object3D(), ponta=new T.Vector3();
  async function regar() {
    regador.position.set(1.2,.77,.14);regador.visible=true;regador.rotation.order='YXZ';regador.rotation.y=-Math.PI/2;
    g.som('agua');
    await animar(2.8,t=>{
      const inclina=T.MathUtils.smoothstep(t,0,.2)*(1-T.MathUtils.smoothstep(t,.80,1));
      const lado=T.MathUtils.smoothstep(t,.27,.74);
      const foraDeQuadro=1-T.MathUtils.smoothstep(t,0,.19)+T.MathUtils.smoothstep(t,.84,1);
      regador.position.set(.16+.54*lado+.98*foraDeQuadro,.77+.15*inclina,.14+.038*Math.sin(t*Math.PI*4));
      regador.rotation.x=.12+.95*inclina;
      bico.localToWorld(ponta.set(0,0,pontaDoBico+.035));raiz.worldToLocal(ponta);
      gotas.visible=t>.12&&t<.94;
      if(t>.29)placas[0].orvalho.visible=true;
      if(t>.70)placas[1].orvalho.visible=true;
      for(let i=0;i<gotas.count;i++){
        const u=(t*4+i/9)%1, faixa=Math.floor(i/9)-1;
        const escala=Math.min(1,Math.max(0,(t-.12)*9-u), Math.max(0,(.94-t)*10+u-.9));
        matriz.position.set(ponta.x-.09*u+faixa*.033*u,ponta.y-(ponta.y-.36)*u*u,ponta.z+.026*Math.sin(i*2.4)*u);
        matriz.scale.set(escala,escala*(1+u),escala);matriz.updateMatrix();gotas.setMatrixAt(i,matriz.matrix);
      }
      gotas.instanceMatrix.needsUpdate=true;
    });
    regadas=true;regador.visible=false;gotas.visible=false;
  }
  const ponto=w.interact({id:'natal:placas-das-mudas',label:'Pintar o presente da Josefina',icon:'🪴',
    x:raiz.position.x,z:raiz.position.z-.73,radius:1.12,priority:1,onInteract:async()=>{
      const estavaVisivel=moradora?.group.visible;
      if(moradora)moradora.group.visible=false;
      emCena=true;arrumar();camera(0);g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);
      try {
        if(!g.flag(PINTADAS)){
          await g.say('A chuva apagou o papel outra vez. Ainda bem que lavanda tem cheiro. Pro girassol eu precisei esperar ele crescer!', 'Josefina');
          if(!viva)return;
          const escolha=await g.ask('Os nomes já estão na cerâmica. Que desenho vamos pintar para a Josefina?', ['🍃 Raminhos de azevinho','⭐ Estrelas douradas','Voltar depois']);
          if(!viva||escolha<0||escolha>1)return;
          pincel.visible=true;
          for(const placa of placas){
            await animar(.84,t=>{
              const k=T.MathUtils.smoothstep(t,0,1);
              placa.pintar(k,escolha===1);
              pincel.position.set(placa.g.position.x+(k-.5)*.405,.43+.013*Math.sin(k*14),.19);
            });
            if(!viva)return;
            if(placa===placas[0]){
              const de=pincel.position.clone(),ate=v(placas[1].g.position.x-.2025,.43,.19);
              await animar(.28,t=>{pincel.position.lerpVectors(de,ate,t);pincel.position.y+=.065*Math.sin(t*Math.PI);});
              if(!viva)return;
            }
          }
          pincel.visible=false;g.setFlag(ESTRELA,escolha===1);g.setFlag(PINTADAS);
          await g.say('Assinei bem pequenininho. Sobrou espaço pro girassol crescer e dar autógrafo também.', 'Ari');
          if(!viva)return;
        }
        const entregue=g.flag(PRESENTE_JOSEFINA);
        const escolha=await g.ask(entregue?'Vamos cuidar das mudas?':'Como vamos mostrar que as plaquinhas aguentam chuva?',
          [entregue?'💧 Regar de novo':'💧 Fazer a primeira rega','Deixar para depois']);
        if(!viva||escolha!==0)return;
        await regar();if(!viva)return;
        if(entregue){await g.say('Lavanda, girassol… e esses dois nomes miudinhos aqui embaixo eu também conheço.', 'Josefina');return;}
        await g.say('Lavanda. Girassol. Olha, meu bem! Passei água nos dois e ainda dá pra ler até quem pintou.', 'Josefina');
        if(!viva)return;
        await animar(.76,camera);if(!viva)return;
        sementeira.receberCarinho();
        await g.say('Vou guardar as duas pra sempre. Placa boa é assim: eu posso conversar com a planta sem começar pedindo o nome dela de novo.', 'Josefina');
        if(!viva)return;
        await g.say('O Noel pediu hortelã pro suco da ceia. Já veio cinco vezes saber se as três folhinhas cresceram. Vocês dão um pulinho na barraca dele?', 'Josefina');
        if(!viva)return;
        g.setFlag(PRESENTE_JOSEFINA);
        g.unlock({id:'natal-2026-presente-josefina',title:'Nomes que a chuva não leva',place:'Estufa da Josefina',icon:'🪴',
          note:'Ari e Renan pintaram '+(g.flag(ESTRELA)?'estrelas douradas':'raminhos de azevinho')+' nas plaquinhas de lavanda e girassol. A primeira rega deixou até as assinaturas no lugar.'});
      } finally {
        if(viva){emCena=false;arrumar();if(moradora)moradora.group.visible=!!estavaVisivel;
          g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);}
      }
    }});
  arrumar();return ponto;
}
