import * as T from 'three';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir } from '../../world/fundir';
import { FerrisWheel } from '../../world/ferrisWheel';
import { arvore } from '../../world/arvores';
import { estrela } from '../../world/uniformeDosGatitos';
import { texturaDePlaca } from '../../world/moveisDaBoutique';
import { bola,caixa,fio,peca,mesaLateral } from './mesaDaCeia';
import { nevar } from './neve';

const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
export function letreiroCeia(texto:string){
  const t=texturaDePlaca('ceia-placa-'+texto,640,144,(c,l,a)=>{
    c.fillStyle='#2d5049';c.fillRect(0,0,l,a);c.strokeStyle='#dcb47c';c.lineWidth=3;c.strokeRect(7,7,l-14,a-14);
    c.fillStyle='#fff2ca';c.font='italic bold 64px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(texto,l/2,a/2,l-35);
  });
  const m=new T.Mesh(new T.PlaneGeometry(1.48,.333),new T.MeshBasicMaterial({map:t}));return m;
}
/** A luz do último sol fica baixa no horizonte, atrás da roda. */
function entardecer(w:WorldBuilder){
  const mat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,depthTest:false,
    uniforms:{alto:{value:new T.Color(0x374b78)},meio:{value:new T.Color(0x818cb1)},baixo:{value:new T.Color(0xeac1ad)}},
    vertexShader:`varying vec3 direcao;
      void main(){direcao=position;vec3 mundo=position+cameraPosition;
      gl_Position=projectionMatrix*viewMatrix*vec4(mundo,1.0);}`,
    fragmentShader:`uniform vec3 alto,meio,baixo;varying vec3 direcao;
      void main(){float h=normalize(direcao).y;
      vec3 cor=mix(baixo,meio,smoothstep(-.10,.20,h));
      gl_FragColor=vec4(mix(cor,alto,smoothstep(.12,.76,h)),1.);
      #include <colorspace_fragment>
      }`,
  });
  const ceu=new T.Mesh(new T.SphereGeometry(95,32,18),mat);ceu.renderOrder=-50;ceu.frustumCulled=false;
  w.root.add(ceu);w.aoDesmontar(()=>mat.dispose());
}
function halos(w:WorldBuilder,pontos:number[]){
  const tela=document.createElement('canvas');tela.width=tela.height=64;
  const c=tela.getContext('2d')!,grad=c.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'rgba(255,235,180,.88)');grad.addColorStop(.24,'rgba(255,203,132,.42)');
  grad.addColorStop(.55,'rgba(255,174,100,.15)');grad.addColorStop(1,'rgba(255,174,100,0)');
  c.fillStyle=grad;c.fillRect(0,0,64,64);
  const mapa=new T.CanvasTexture(tela);mapa.colorSpace=T.SRGBColorSpace;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
  const mat=new T.PointsMaterial({map:mapa,size:.53,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const luzes=new T.Points(geo,mat);luzes.renderOrder=2;w.root.add(luzes);
  w.aoDesmontar(()=>{geo.dispose();mapa.dispose();mat.dispose();});
}
export function clareira(w:WorldBuilder){
  entardecer(w);const luzinhas:number[]=[];
  const decor=new T.Group();w.ground({width:130,depth:130,color:0xe6efff});w.setBounds(-8,-8,8,6.3);
  const roda=new FerrisWheel({cabins:16,rpm:.42});roda.group.scale.setScalar(.67);roda.group.position.set(-7,-.8,-22);
  w.add(roda.group);w.onUpdate(dt=>roda.update(dt));
  for(let i=0;i<26;i++){
    const a=i*.269,s=1+(i%4)*.22,x=Math.sin(a)*(i%2?11:15),z=Math.cos(a)*12-2;
    if(z>3&&Math.abs(x)<8)continue;
    const pinheiro=arvore('pinheiro',s,i*.035);pinheiro.position.set(x,0,z);decor.add(pinheiro);
    bola(decor,x,.11,z,.9,.15,.71,0xf4f1ee);
  }
  // Guirlandas de luz em dois planos. A frente do tablado fica livre para a câmera.
  for(const [z,alto] of [[-1.9,3.65],[-7.4,4.1]]){
    for(const lado of [-1,1]){
      caixa(decor,lado*6.2,alto/2,z,.105,alto,.105,0x865b48);
      const e=estrela(.15,0xffd891);e.position.set(lado*6.2,alto+.1,z);decor.add(e);
    }
    const cabo=[];for(let i=0;i<=28;i++){
      const k=i/28,x=(k-.5)*12.4,y=alto-.62*Math.sin(k*Math.PI);
      cabo.push(v(x,y,z));
      if(i%2===1){
        luzinhas.push(x,y-.135,z+.05);
        caixa(decor,x,y-.056,z,.017,.115,.017,0x755f4c);
        bola(decor,x,y-.135,z,.047,.076,.047,[0xffcd75,0xffdbb4,0xed9b8b][i%3]);
      }
    }
    fio(decor,cabo,.015,0x785f47);
  }
  // A árvore da festa tem fitas, neve nos andares e bolas nos cachos.
  // (a 6,45 da linha do meio: a 5,5 a primeira cadeira de cada mesa de trás ficava dentro do pinheiro)
  for(const lado of [-1,1]){
    const x=lado*6.45,z=-3.65;
    for(let j=0;j<4;j++){
      const r=1.04-j*.19,h=1.12-j*.12,y=.84+j*.55;
      peca(decor,new T.ConeGeometry(r,h,12),j%2?0x39725d:0x285848,x,y,z);
      peca(decor,new T.ConeGeometry(r*.68,h*.7,12),0xe4ebdf,x,y+h*.16+.018,z);
      for(let i=0;i<10;i++){
        const a=i*.628+j;bola(decor,x+r*.86*Math.cos(a),y-h*.35,z+r*.86*Math.sin(a),.071,.084,.071,[0xcf6770,0xf1c174,0x82bbb4][i%3]);
      }
    }
    const e=estrela(.23,0xffd474);e.position.set(x,2.99,z);decor.add(e);
  }
  // Pacotes com alças, fitas cruzadas e laços de duas voltas sob os pinheiros.
  for(const lado of [-1,1])for(let i=0;i<5;i++){
    const x=lado*(5.67+(i%3)*.40),z=-2.86-Math.floor(i/3)*.35,h=.22+(i%3)*.10;
    const cor=[0xad4e5e,0x568b83,0xce9667][i%3];
    caixa(decor,x,h/2,z,.38,h,.32,cor);
    caixa(decor,x,h+.012,z,.405,.044,.345,cor);
    caixa(decor,x,h*.5+.024,z,.052,h+.052,.353,0xebc890);
    caixa(decor,x,h+.039,z,.409,.012,.048,0xebc890);
    for(const s of [-1,1])fio(decor,[v(x,h+.048,z),v(x+s*.061,h+.121,z),v(x+s*.092,h+.09,z+.012),v(x,h+.048,z)],.012,0xfad1a0);
  }
  const estrelas=new T.BufferGeometry(), pontos=[];
  for(let i=0;i<100;i++){
    const a=i*2.39996,alt=3+((i*31)%76)*.27;
    pontos.push(31*Math.cos(a),alt,-19-Math.abs(24*Math.sin(a)));
  }
  estrelas.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
  const brilho=new T.PointsMaterial({color:0xffe8c5,size:.07,fog:false});
  w.root.add(new T.Points(estrelas,brilho));w.aoDesmontar(()=>{estrelas.dispose();brilho.dispose();});
  // As mesas dos convidados prolongam a ceia em volta da mesa principal.
  for(const z of [-3.3,-5.8])for(const x of [-2.95,2.95]){
    // na da frente à esquerda, os dois lugares na frente da Tia Liz ficam para
    // o pan de jamón e a tres leches que ela trouxe (`ceiaDeNatal.ts`)
    decor.add(mesaLateral(x,z,5.25,x<0&&z===-3.3?[3,4]:[]));w.blockBox(x,z,2.625,.38);
  }
  for(const lado of [-1,1]){
    for(let i=0;i<4;i++){
      const z=3.4+i*.85,x=lado*(1.44+i*.10);
      peca(decor,new T.CylinderGeometry(.11,.15,.10,10),0x6a6157,x,.06,z);
      caixa(decor,x,.23,z,.16,.24,.16,0xffda8d);luzinhas.push(x,.26,z+.08);
      peca(decor,new T.ConeGeometry(.18,.12,4),0x356257,x,.406,z).rotation.y=Math.PI/4;
      for(const a of [-1,1])for(const b of [-1,1])caixa(decor,x+a*.08,.23,z+b*.08,.013,.24,.013,0x6b584a);
    }
  }
  halos(w,luzinhas);
  // Pegadinhas do Pelusa levam do caminho de lanternas até a almofada.
  for(let i=0;i<14;i++){
    const t=i/13,x=.34+3.42*t+.10*Math.sin(i*2.1),z=5.7-5.25*t+.29*Math.sin(t*Math.PI*2);
    const pata=new T.Group();pata.position.set(x,.003,z);pata.rotation.y=2.45+.24*Math.sin(i);
    bola(pata,0,.002,0,.042,.004,.033,0xc5d2df);
    for(let j=-1;j<=1;j++)bola(pata,j*.028,.002,.040-.010*Math.abs(j),.012,.003,.015,0xc5d2df);
    decor.add(pata);
  }
  const placa=letreiroCeia('Ceia da turma');placa.position.set(0,3.02,-7.38);decor.add(placa);
  for(const x of [-.53,.53])fio(decor,[v(x,3.45,-7.41),v(x,3.31,-7.40),v(x,3.17,-7.39)],.011,0xb49167);
  w.aoDesmontar(()=>placa.material.dispose());
  w.add(fundir(decor));
  const ar=new T.Group();ar.position.set(0,0,-2);w.add(ar);nevar(w,ar,17,5.8,15,235);
}
