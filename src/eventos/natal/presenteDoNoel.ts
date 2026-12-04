import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import type { Noel } from '../../entities/bichos/Noel';
import { texturaDePlaca } from '../../world/moveisDaBoutique';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PRESENTE_NOEL } from '../Natal';

const RECEITA = 'natal:2026:receita-do-noel';
export const MORANGO = 'natal:2026:suco-de-morango';
const pinho = 0x276254, cereja = 0xbd4d52, creme = 0xffe7bd, ouro = 0xe6af54;
const v = (x:number,y:number,z:number) => new T.Vector3(x,y,z);
const suave = (t:number) => T.MathUtils.smoothstep(t,0,1);

function peca(pai:T.Object3D, geo:T.BufferGeometry, cor:number, x:number,y:number,z:number){
  const m=new T.Mesh(geo,toon(cor));m.position.set(x,y,z);pai.add(m);return m;
}
function aro(pai:T.Object3D, raio:number, esp:number, y:number, cor:number){
  const m=peca(pai,new T.TorusGeometry(raio,esp,8,40),cor,0,y,0);m.rotation.x=Math.PI/2;
}
function perfil(pai:T.Object3D, pontos:number[][], cor:number){
  return peca(pai,new T.LatheGeometry(pontos.map(([r,y])=>new T.Vector2(r,y)),40),cor,0,0,0);
}
function folha(){
  const g=new T.Group(), forma=new T.Shape();
  forma.moveTo(0,-.047);forma.quadraticCurveTo(-.047,-.014,0,.054);
  forma.quadraticCurveTo(.049,.012,0,-.047);
  g.add(new T.Mesh(new T.ShapeGeometry(forma),toon(0x579753,{doubleSide:true})));
  const nervura=peca(g,new T.CylinderGeometry(.0011,.0017,.083,5),0xb6cc78,0,0,.001);
  nervura.rotation.z=.025;return g;
}
export function copoDoNoel(cerejaNoCopo:boolean){
  const copo=new T.Group();
  perfil(copo,[[0,0],[.056,0],[.073,.13],[.068,.13],[.05,.008],[0,.008]],cerejaNoCopo?cereja:creme);
  aro(copo,.071,.004,.13,ouro);aro(copo,.058,.004,.022,cerejaNoCopo?creme:cereja);
  const bebida=peca(copo,new T.CylinderGeometry(.066,.052,.120,28),0xe68e5d,0,.065,0);
  const guarnicao=folha();guarnicao.scale.setScalar(.52);guarnicao.position.set(.034,.131,.009);
  guarnicao.rotation.set(-.8,.2,.7);copo.add(guarnicao);
  return {copo,bebida,guarnicao};
}

function montarBandeja(w:WorldBuilder){
  const mesa=new T.Group();mesa.position.set(-14.84,0,8.77);w.add(mesa);
  const tampo=peca(mesa,new RoundedBoxGeometry(1.14,.048,.59,3,.015),0xbe835a,0,.335,0);
  peca(mesa,new RoundedBoxGeometry(1.10,.012,.55,3,.005),pinho,0,.365,0);
  for(const x of [-.48,.48])for(const z of [-.2,.2]){
    peca(mesa,new T.CylinderGeometry(.027,.023,.32,12),0x965a41,x,.16,z);
  }
  w.blockBox(mesa.position.x,mesa.position.z,.57,.295);
  const bancada=new T.Group();bancada.position.y=.371;mesa.add(bancada);
  const shaker=new T.Group();bancada.add(shaker);
  perfil(shaker,[[0,.013],[.103,.013],[.11,.027],[.142,.313],[.138,.328],[.126,.327],[.121,.304],[.093,.030],[0,.030]],pinho);
  aro(shaker,.105,.006,.025,ouro);aro(shaker,.138,.007,.317,ouro);
  for(const y of [.086,.092])aro(shaker,.116,.002,y,ouro);
  const monograma=texturaDePlaca('natal-monograma-noel',320,200,(c,l,a)=>{
    c.fillStyle='#276254';c.fillRect(0,0,l,a);c.textAlign='center';
    c.fillStyle='#f8dea3';c.font='32px Georgia';c.fillText('✦',160,48);
    c.font='italic bold 75px Georgia';c.fillText('Noel',160,126);
    c.strokeStyle='#eac486';c.lineWidth=3;c.beginPath();c.moveTo(79,144);c.quadraticCurveTo(160,170,241,144);c.stroke();
  });
  const selo=new T.Mesh(new T.CylinderGeometry(.144,.127,.145,28,1,true,-.80,1.60),toon(0xffffff,{mapa:monograma}));
  selo.position.y=.214;shaker.add(selo);
  const tampa=new T.Group();shaker.add(tampa);
  perfil(tampa,[[.145,0],[.145,.018],[.136,.029],[.098,.070],[.047,.081],[.046,.114],[0,.114]],cereja);
  aro(tampa,.143,.005,.015,ouro);aro(tampa,.047,.004,.089,ouro);
  const sino=new T.Group();sino.position.set(.080,.056,.123);tampa.add(sino);
  const elo=peca(sino,new T.TorusGeometry(.018,.004,7,16),ouro,0,.002,0);
  elo.rotation.y=.35;
  peca(sino,new T.SphereGeometry(.025,16,12),ouro,0,-.036,0);
  peca(sino,new T.BoxGeometry(.025,.003,.003),0x916332,0,-.042,.024);
  // A rodela de pêssego e o morango ficam à vista até a dupla escolher a receita.
  const frutas=[new T.Group(),new T.Group()];
  frutas.forEach((fruta,i)=>{fruta.position.set(.15+.19*i,.064,-.13);bancada.add(fruta);});
  perfil(frutas[0],[[0,-.052],[.021,-.041],[.051,-.004],[.056,.027],[.042,.045],[0,.045]],cereja);
  for(let i=0;i<9;i++){
    const a=i*2.4,r=i%2?.044:.055;
    peca(frutas[0],new T.SphereGeometry(.0035,6,5),creme,r*Math.sin(a),i%2?-.011:.017,r*Math.cos(a));
  }
  for(let i=0;i<4;i++){
    const f=folha();f.scale.setScalar(.41);f.position.y=.047;f.rotation.order='YXZ';
    f.rotation.set(-1.17,i*Math.PI/2,0);frutas[0].add(f);
  }
  for(const lado of [-1,1]){
    const polpa=peca(frutas[1],new T.SphereGeometry(.046,18,14),0xf6ab73,lado*.019,0,0);
    polpa.scale.set(.84,1.1,.95);
  }
  const cabinho=peca(frutas[1],new T.CylinderGeometry(.003,.004,.024,8),0x795133,0,.049,0);
  cabinho.rotation.z=-.26;
  const folhaDoPessego=folha();folhaDoPessego.scale.setScalar(.55);folhaDoPessego.position.set(.018,.055,0);
  folhaDoPessego.rotation.z=-.93;frutas[1].add(folhaDoPessego);
  const folhas=Array.from({length:3},(_,i)=>{
    const f=folha();bancada.add(f);
    f.position.set(-.36+.045*i,.016,.16+.014*(i%2));f.rotation.set(-Math.PI/2,0,i*.6-.5);
    return {f,origem:f.position.clone()};
  });
  const copos=[-.04,.27].map((x,i)=>{
    const partes=copoDoNoel(i===1);partes.copo.position.set(x,0,.135);bancada.add(partes.copo);
    return partes;
  });
  const fio=peca(bancada,new T.CylinderGeometry(.011,.009,1,10),0xe68e5d,0,0,0);
  return {mesa,bancada,tampo,shaker,tampa,sino,frutas,folhas,copos,fio};
}

export function montarPresenteDoNoel(w:WorldBuilder,noel:Noel,aoEntregar:()=>void){
  const g=w.game,{mesa,bancada,tampo,shaker,tampa,sino,frutas,folhas,copos,fio}=montarBandeja(w);
  const base=v(-.19,0,-.045);
  const mundo=(x:number,y:number,z:number)=>mesa.localToWorld(v(x,y,z));
  const olho=mundo(-.29,.99,1.08), alvo=mundo(-.055,.54,0);
  const palco=mundo(-.76,0,-.04), rosto=palco.clone().add(v(0,.43,.08)), retrato=rosto.clone().add(v(.16,.23,1.17));
  const lente=T.MathUtils.radToDeg(2*Math.atan(Math.max(.42,.48*innerHeight/innerWidth)));
  const camera=(t:number)=>g.setCameraOmbro(olho.clone().lerp(retrato,t),alvo.clone().lerp(rosto,t),lente);
  const breve=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let viva=true, quadro:((dt:number)=>void)|undefined, interromper:(()=>void)|undefined;
  w.onUpdate(dt=>quadro?.(dt));
  w.aoDesmontar(()=>{viva=false;quadro=undefined;interromper?.();});
  function animar(dur:number, pose:(t:number)=>void){
    if(breve||!viva){if(viva)pose(1);return Promise.resolve();}
    return new Promise<void>(resolve=>{
      let t=0;interromper=resolve;
      quadro=dt=>{t=Math.min(1,t+dt/dur);pose(t);if(t===1){quadro=undefined;interromper=undefined;resolve();}};
    });
  }
  function nivel(i:number,t:number){
    const {bebida,guarnicao}=copos[i];bebida.visible=t>0;guarnicao.visible=t>=1;
    bebida.scale.y=t;bebida.position.y=.009+.060*t;
  }
  function mesaPronta(){
    shaker.position.copy(base);shaker.rotation.set(0,0,0);tampa.position.set(0,.321,0);
    sino.rotation.z=0;fio.visible=false;
    const frutaEscolhida=g.flag(MORANGO)?0:1;
    frutas.forEach((fruta,i)=>{
      fruta.visible=!g.flag(RECEITA)||i!==frutaEscolhida;
      fruta.position.set(.15+.19*i,.064,-.13);fruta.rotation.z=0;
    });
    folhas.forEach(({f,origem},i)=>{f.position.copy(origem);f.rotation.set(-Math.PI/2,0,i*.6-.5);f.visible=!g.flag(RECEITA);});
    const material=toon(g.flag(MORANGO)?0xf4777c:0xffb267);fio.material=material;
    copos.forEach(({bebida},i)=>{bebida.material=material;nivel(i,g.flag(PRESENTE_NOEL)?1:0);});
    ponto.label=g.flag(PRESENTE_NOEL)?'Brindar com o Noel':g.flag(RECEITA)?'Estrear a coqueteleira':'Dar o presente do Noel';
  }
  async function servir(i:number){
    const copo=copos[i].copo.position;
    const pouso=v(copo.x-.30,.32,copo.z);
    await animar(.47,t=>shaker.position.lerpVectors(base,pouso,suave(t)));
    if(!viva)return;
    const bocal=v(.13,.322,0), para=v(copo.x,.02,copo.z);
    g.som('agua');
    await animar(1.22,t=>{
      const k=T.MathUtils.smoothstep(t,0,.28)*(1-T.MathUtils.smoothstep(t,.78,1));
      shaker.rotation.z=-1.38*k;
      const cheio=T.MathUtils.smoothstep(t,.22,.85);nivel(i,cheio);
      const de=bancada.worldToLocal(shaker.localToWorld(bocal.clone()));para.y=.018+.113*cheio;
      const eixo=para.clone().sub(de);
      fio.visible=k>.65;fio.position.copy(de).lerp(para,.5);fio.scale.set(k,eixo.length(),k);
      fio.quaternion.setFromUnitVectors(v(0,1,0),eixo.normalize());
    });
    fio.visible=false;if(viva)await animar(.38,t=>shaker.position.lerpVectors(pouso,base,suave(t)));
  }
  const ponto=w.interact({id:'natal:coqueteleira',x:mesa.position.x,z:mesa.position.z+.61,radius:.82,priority:1,
    label:'Dar o presente do Noel',icon:'🎁',highlight:tampo,onInteract:async()=>{
      g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);camera(0);
      noel.entrarEmServico();
      try{
        // Ele contorna a lateral da mesinha e chega enquanto a dupla lê a dedicatória.
        const chegar=async()=>{
          await noel.irPara(palco.x,mesa.position.z+.53,1.65);
          if(!viva)return;
          await noel.irPara(palco.x,palco.z,1.65);
          if(viva)noel.encarar(palco.x+.15,palco.z+1);
        };
        const chegada=chegar();
        if(!g.flag(RECEITA)){
          await g.say('Noel, as três folhinhas que você encomendou da Josefina! E essa coqueteleira é nossa. Olha o seu nome!', 'Renan');
          if(!viva)return;
          const sabor=await g.ask('Qual suco vai estrear a coqueteleira com a hortelã?', ['🍓 Morango do Renan','🍑 Pêssego do Ari','Escolher depois']);
          if(!viva||sabor<0||sabor>1)return;
          await animar(.45,t=>{tampa.position.set(-.20*suave(t),.321+.17*Math.sin(t*Math.PI/2),0);});
          if(!viva)return;
          const fruta=frutas[sabor],origem=fruta.position.clone();
          await animar(.62,t=>{
            const k=suave(t);
            fruta.position.lerpVectors(origem,v(base.x,.24,base.z),k);fruta.position.y+=.36*Math.sin(k*Math.PI);
            fruta.rotation.z=.7*k;fruta.visible=k<1;
          });
          if(!viva)return;
          await animar(1.45,t=>folhas.forEach(({f,origem},i)=>{
            const k=T.MathUtils.smoothstep(t*1.65-i*.32,0,1);
            f.position.lerpVectors(origem,v(base.x,.26,base.z),k);f.position.y+=.38*Math.sin(Math.PI*k);
            f.rotation.set(-1.57+k*2.6,.3*Math.sin(Math.PI*k),i*.65+k);f.visible=k<1;
          }));
          if(!viva)return;
          await animar(.38,t=>{const k=1-suave(t);tampa.position.set(-.20*k,.321+.17*k,0);});
          if(!viva)return;
          g.setFlag(MORANGO,sabor===0);g.setFlag(RECEITA);mesaPronta();
        }
        const entregue=g.flag(PRESENTE_NOEL),sabor=g.flag(MORANGO)?'morango':'pêssego';
        const acao=await g.ask(entregue?'Mais uma rodada de '+sabor+' com hortelã?':'Tem um guizo preso na tampa. Vamos experimentar?',
          [entregue?'🍹 Fazer outro brinde':'🔔 Chacoalhar o presente','Deixar para depois']);
        if(!viva||acao!==0)return;
        await chegada;if(!viva)return;
        copos.forEach((_,i)=>nivel(i,0));
        g.som('sorvete');
        await animar(1.46,t=>{
          const envelope=Math.sin(Math.PI*t),onda=Math.sin(t*Math.PI*10);
          shaker.position.copy(base).add(v(.064*onda*envelope,.17*envelope+.035*onda*envelope,.14*envelope));
          shaker.rotation.z=.32*onda*envelope;sino.rotation.z=-.68*Math.sin(t*Math.PI*10-.4)*envelope;
        });
        if(!viva)return;
        noel.receberCarinho();
        await g.say('TRIM! Ouviram? Antes eu tinha que gritar «SUCO PRONTO!». Agora eu posso tocar o sino E gritar!', 'Noel');
        if(!viva)return;
        await animar(.43,t=>{const k=suave(t);tampa.position.set(-.27*k,.321+.12*Math.sin(t*Math.PI)-.32*k,.09*k);});
        if(!viva)return;
        // A tampa fica no balcão enquanto o corpo serve os dois copos.
        bancada.attach(tampa);
        try {await servir(0);if(viva)await servir(1);} finally {shaker.attach(tampa);}
        if(!viva)return;
        await g.say('Um pra cada um. O primeiro brinde de '+sabor+' com hortelã é de vocês. Devagarinho, que eu fiz com pressa!', 'Noel');
        if(!viva)return;
        await animar(.70,t=>camera(suave(t)));if(!viva)return;
        await g.say(entregue?'Ouviram o guizo lá da piscina? O Capy já levantou a cabeça. Funcionou!':'Vocês gravaram meu nome mesmo… Eu ia dizer obrigado bem devagar. OBRIGADO! Ih, saiu correndo também.', 'Noel');
        if(!viva||entregue)return;
        g.setFlag(PRESENTE_NOEL);
        aoEntregar();
        g.unlock({id:'natal-2026-presente-noel',title:'O suco que toca sino',place:'Bar de sucos do clube',icon:'🔔',
          note:'Ari e Renan deram ao Noel uma coqueteleira com guizo. Ele estreou o presente com '+sabor+' e três folhinhas da Josefina.'});
        await g.say('O Capy ouviu o guizo lá da cadeira da piscina. Passem lá, antes que ele venha conferir meu alvará de sino!', 'Noel');
      }finally{
        if(viva){noel.pararDeEncarar();noel.voltarAPassear();mesaPronta();g.setCameraOmbro(null);
          g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);}
      }
    }});
  mesaPronta();return ponto;
}
