import * as T from 'three';
import { modeloDoVisitante } from '../../world/visitantesDaPortaria';
import { FICHAS } from '../../minigames/portaria/personagens';
import { fundir, fundirComoFundo } from '../../world/fundir';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { Gina } from '../../entities/bichos/Gina';
import { Pelusa } from '../../entities/bichos/Pelusa';
import { Walter } from '../../entities/bichos/Walter';
import { bandejaDaCeia } from './presenteDoWalter';
import { caixa,bola,lugarNaMesa,PONTA_DA_MESA_ANDOU as PONTA } from './mesaDaCeia';


export function convidados(w:WorldBuilder){
  const cadeiras=new T.Group();
  const destaques=new Map<string,ReturnType<typeof modeloDoVisitante>>();
  const mesa=['noel','josefina','mano','jeanluc','gatito','estella','cookie'];
  const familias=['luna','sol','estrella','tializ','tata','capy','flynn','rocco','dogoes','valentina','pietro','preguica'];
  const vizinhos=[...familias,...Object.keys(FICHAS).filter(id=>!mesa.includes(id)&&!familias.includes(id)&&id!=='netinho')];
  // Tiquinho vem no colo da avó. Cada família vê os pratos por cima do tampo.
  function cadeira(x:number,z:number,y:number){
    caixa(cadeiras,x,y-.044,z,.52,.086,.48,0xa67453);
    caixa(cadeiras,x,y+.007,z,.47,.034,.44,0xb4575a);
    for(const lado of [-1,1]){
      for(const f of [-1,1])caixa(cadeiras,x+lado*.195,y/2,z+f*.175,.055,y,.055,0x855c47);
      caixa(cadeiras,x+lado*.19,y+.16,z-.205,.044,.4,.044,0x95654c);
    }
    caixa(cadeiras,x,y+.32,z-.205,.43,.093,.047,0xb88a63);
  }
  /** o modelo de um convidado, sentado no lugar dele */
  function sentado(id:string,x:number,z:number,y:number,altura:number){
    const m=modeloDoVisitante(id,FICHAS[id].retrato,id==='preguica'?['netinho']:[]);
    const grupo=m.group,bicho=grupo.userData.bicho;
    const h=new T.Box3().setFromObject(grupo).getSize(new T.Vector3()).y;
    grupo.scale.multiplyScalar(T.MathUtils.clamp(altura/Math.max(.1,h),.52,1.65));
    const giro=-x*.045;
    if(bicho){bicho.sentarEm(x,z,giro,y+.025);m.update(.14);}
    else {grupo.position.set(x,y+.025,z);grupo.rotation.y=giro;}
    grupo.name='ceia-'+id;
    return m;
  }
  const assentos=new Map<string,[number,number,number,number]>();
  const fundos=new Map<string,T.Object3D>();
  /** a escala de cada convidado sentado: quem fica de pé (`turmaDePe.ts`) nasce do mesmo tamanho */
  const escalas=new Map<string,number>();
  function colocar(id:string,x:number,z:number,y:number,altura:number,perto:boolean){
    const m=sentado(id,x,z,y,altura),grupo=m.group;
    assentos.set(id,[x,z,y,altura]);escalas.set(id,grupo.scale.x);
    cadeira(x,z,y);w.blockCircle(x,z,.23);
    w.add(grupo);
    if(perto){destaques.set(id,m);w.onUpdate(dt=>m.update(dt));}
    else {
      // Convidados distantes já posados: a malha unificada respira pelo pivô.
      fundirComoFundo(grupo);
      fundos.set(id,grupo);
      const base=grupo.rotation.z;
      w.onUpdate((_dt,t)=>{grupo.rotation.z=base+Math.sin(t*1.1+x+z)*.012;});
    }
    w.aoDesmontar(()=>m.dispose());
  }
  mesa.forEach((id,i)=>colocar(id,lugarNaMesa(i),-1.03,.61,id==='cookie'?.94:.73,true));
  const talheres=new T.Group();
  for(const lado of [-1,1]){
    const colher=new T.Group();
    colher.rotation.z=lado===1?.52:-.18;
    const altura=lado===1?.17:.13,metal=lado===1?0xd0dce5:0xf0c675;
    caixa(colher,0,altura/2,0,.013,altura,.012,metal);
    bola(colher,0,altura+.024,0,.027,.041,.008,metal);
    bola(colher,0,altura+.025,.008,.018,.029,.002,lado===1?0x9daeb9:0xc89b57);talheres.add(colher);
  }
  const apoio=destaques.get('jeanluc')!.group.getObjectByName('mao-do-guiche')!;
  w.add(talheres);
  // Os cabos acompanham a asa; as duas conchas continuam voltadas para o público.
  w.onUpdate(()=>{
    apoio.getWorldPosition(talheres.position);
    talheres.position.x-=.029;talheres.position.z+=.055;
    talheres.rotation.z=.13;
  });
  const lugares=new Map<string,T.Vector3>();
  vizinhos.forEach((id,i)=>{
    const fila=Math.floor(i/12),lado=i%12<6?-1:1,col=i%6;
    const x=lado*2.95+(col-2.5)*.85,z=(fila===0?-3.3:-5.8)-.59;
    lugares.set(id,new T.Vector3(x,1.05,z));
    // a Tia Liz fica viva (não vira fundo): ela mostra os pratos dela na conversa
    colocar(id,x,z,.48,.88,id==='tializ');
  });
  const area={minX:-7,minZ:-7,maxX:7,maxZ:7};
  const gina=new Gina(area);gina.sentarEm(-4.18-PONTA,-1.38,.42);gina.levantar();w.add(gina.group);
  // o Walter fica atrás da cabeceira, entre a mesa e a barraca do chocolate: em (-3.81, .22) a moto do Capy, estacionada
  // depois da chegada, tapava ele inteiro na isométrica de sempre
  const walter=new Walter(area);walter.sentarEm(-4.30-PONTA,-.42,-.20);walter.levantar();w.add(walter.group);
  const {bandeja,guarda}=bandejaDaCeia();guarda.visible=false;walter.bandeja.add(bandeja);
  const pelusa=new Pelusa(area);pelusa.sentarEm(3.77+PONTA,.37,-.80,.36);w.add(pelusa.group);
  bola(cadeiras,3.77+PONTA,.22,.37,.38,.17,.32,0xbf6566);
  w.add(fundir(cadeiras));
  w.onUpdate(dt=>{gina.update(dt);walter.update(dt);pelusa.update(dt);});
  /**
   * ACORDA quem é fundo, só enquanto precisa (a noite dos presentes): o
   * convidado vivo nasce no mesmo lugar, o fundido some, e o que volta desfaz.
   * Vivos o tempo todo, os oito da escola custavam ~390 desenhos por quadro.
   */
  function acordar(ids:readonly string[]){
    const vivos:Array<[string,ReturnType<typeof modeloDoVisitante>]>=[];
    for(const id of ids){
      const a=assentos.get(id),fundo=fundos.get(id);
      if(!a||!fundo||destaques.has(id))continue;
      const m=sentado(id,...a);
      w.add(m.group);fundo.visible=false;destaques.set(id,m);vivos.push([id,m]);
    }
    let acordados=true;
    w.onUpdate(dt=>{if(acordados)for(const [,m] of vivos)m.update(dt);});
    return ()=>{
      acordados=false;
      for(const [id,m] of vivos){m.group.removeFromParent();m.group.traverse(o=>(o as T.Mesh).geometry?.dispose());m.dispose();destaques.delete(id);fundos.get(id)!.visible=true;}
    };
  }
  /** esconde (ou mostra) um convidado de fundo (o Capy, enquanto chega de moto) */
  function esconder(id:string,sim:boolean){const f=fundos.get(id);if(f)f.visible=!sim;}
  /** quem fica de pé longe da cadeira (`turmaDePe.ts`): a cadeira dele fica vazia, e o modelo sentado só se esconde */
  function sentadoVisivel(id:string,sim:boolean){
    const vivo=destaques.get(id);if(vivo&&!fundos.has(id)){vivo.group.visible=sim;return;}
    esconder(id,!sim);
  }
  /** o modelo sentado dele está à vista? (o gancho de teste da foto: todos na mesa) */
  function sentadoAVista(id:string){
    const vivo=destaques.get(id);if(vivo&&!fundos.has(id))return vivo.group.visible;
    return !!fundos.get(id)?.visible;
  }
  return {destaques,walter,pelusa,gina,lugares,acordar,esconder,escalas,sentadoVisivel,sentadoAVista};
}
