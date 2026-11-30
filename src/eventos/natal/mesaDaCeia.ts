import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { fundir } from '../../world/fundir';
import { estrela } from '../../world/uniformeDosGatitos';
import { biscoitoDaCeia } from './biscoitoDaCeia';
import { toalhaPronta } from './toalhaDaCeia';
import type { WorldBuilder } from '../../world/WorldBuilder';

const mel=0xefc37c,pinho=0x326555,creme=0xffeed5,cereja=0xb34756;
export function peca(p:T.Group,geo:T.BufferGeometry,cor:number,x:number,y:number,z:number){
  const m=new T.Mesh(geo,toon(cor));m.position.set(x,y,z);p.add(m);return m;
}
export function caixa(p:T.Group,x:number,y:number,z:number,l:number,a:number,f:number,cor:number){
  return peca(p,new RoundedBoxGeometry(l,a,f,2,Math.min(.035,a/3,f/3,l/3)),cor,x,y,z);
}
export function bola(p:T.Group,x:number,y:number,z:number,l:number,a:number,f:number,cor:number){
  const m=peca(p,new T.SphereGeometry(1,14,10),cor,x,y,z);m.scale.set(l,a,f);return m;
}
export function fio(p:T.Group,pontos:T.Vector3[],esp:number,cor:number){
  return peca(p,new T.TubeGeometry(new T.CatmullRomCurve3(pontos),Math.max(12,pontos.length*2),esp,6,false),cor,0,0,0);
}
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
function aro(p:T.Group,x:number,y:number,z:number,r:number,esp:number,cor:number){
  const anel=peca(p,new T.TorusGeometry(r,esp,6,48),cor,x,y,z);anel.rotation.x=-Math.PI/2;
}
function torno(p:T.Group,perfil:number[][],cor:number){
  return peca(p,new T.LatheGeometry(perfil.map(([x,y])=>new T.Vector2(x,y)),40),cor,0,0,0);
}
function prato(p:T.Group,x:number,z:number,r:number,oval=1){
  const g=new T.Group();g.position.set(x,0,z);p.add(g);
  const louca=new T.Group();g.add(louca);louca.scale.z=oval;
  torno(louca,[[0,.012],[r*.7,.012],[r,.048],[r,.058],[r*.94,.062],[r*.77,.036],[0,.034]],creme);
  aro(louca,0,.057,0,r*.96,.008,pinho);return g;
}
function folha(p:T.Group,x:number,y:number,z:number,a:number){
  const f=bola(p,x,y,z,.024,.012,.058,pinho);f.rotation.y=a;f.rotation.z=.18;
}
function frutas(p:T.Group,x:number,y:number,z:number){
  for(const [a,b] of [[0,0],[.048,.009],[.017,.041]])bola(p,x+a,y,z+b,.031,.032,.032,cereja);
  folha(p,x-.028,y+.006,z,-.9);folha(p,x+.059,y+.012,z-.031,.9);
}

/** Rocambole já fatiado: o corte deixa o recheio em espiral visível. */
function rocambole(p:T.Group){
  const madeira=0x704332;
  for(const [x,z,comprimento] of [[-.06,-.08,.43],[.015,.227,.083]]){
    const rolo=peca(p,new T.CylinderGeometry(.177,.177,comprimento,36),madeira,x,.221,z);
    rolo.rotation.x=Math.PI/2;
    const corte=z+comprimento/2+.002;
    const miolo=peca(p,new T.CircleGeometry(.158,40),0xeab77f,x,.221,corte);
    miolo.position.z+=.001;
    const espiral=[];for(let i=0;i<=86;i++){
      const t=i/86,a=t*Math.PI*4.65,r=.005+.137*t;
      espiral.push(v(x+r*Math.cos(a),.221+r*Math.sin(a),corte+.005));
    }
    fio(p,espiral,.0085,0x874c39);
    for(let i=0;i<9;i++){
      const a=i*.33-.16,rx=x+.178*Math.cos(a),ry=.221+.178*Math.sin(a);
      fio(p,[v(rx,ry,z-comprimento*.47),v(rx+.005,ry+.004,z),v(rx,ry,z+comprimento*.46)],.005,0x97583f);
    }
  }
  frutas(p,-.05,.405,-.09);
  for(let i=0;i<12;i++)bola(p,-.16+i%4*.046,.38+(i%3)*.005,-.24+Math.floor(i/4)*.055,.013,.006,.009,creme);
}
function pudim(p:T.Group){
  const pudim=torno(p,[[.072,.035],[.27,.035],[.276,.057],[.239,.212],[.217,.232],[.073,.232],[.062,.210],[.072,.035]],0xf7c576);
  pudim.rotation.y=.15;
  torno(p,[[.243,.207],[.237,.23],[.208,.244],[.068,.237],[.069,.216]],0xb36b3b);
  for(let i=0;i<19;i++){const a=i*2*Math.PI/19,x=Math.cos(a),z=Math.sin(a);
    bola(p,.244*x,.128,.244*z,.023,.079,.023,0xe9b468);
    if(i%4===1)bola(p,.234*x,.205,.234*z,.015,.036,.015,0xb06532);
  }
  aro(p,0,.040,0,.284,.013,0xb56d37);frutas(p,.07,.246,-.12);
}
function rabanadas(p:T.Group){
  for(let i=0;i<4;i++){
    const fatia=new T.Group();fatia.position.set((i-1.5)*.112,.072+i*.015,-.02+Math.sin(i)*.04);
    fatia.rotation.set(.09,.16*i-.27,-.23);p.add(fatia);
    caixa(fatia,0,0,0,.18,.075,.24,0xa3673e);caixa(fatia,0,.034,0,.158,.017,.218,0xeabd82);
    for(let j=0;j<17;j++){
      const x=Math.sin(j*17+i)*.065,z=Math.cos(j*12.8)*.092;
      bola(fatia,x,.045,z,.006,.0025,.005,j%3?0xffe6b8:0xae7450);
    }
  }
  frutas(p,-.17,.082,.118);
}
function arroz(p:T.Group){
  bola(p,0,.071,0,.32,.105,.225,creme);
  for(let i=0;i<95;i++){
    const r=Math.sqrt((i+.5)/95),a=i*2.4;
    const m=bola(p,.3*r*Math.cos(a),.078+.102*Math.sqrt(1-r*r),.214*r*Math.sin(a),.020,.009,.010,
      i%10===0?0xdf8351:i%9===0?0x729947:i%6===0?0xf2c86a:0xffefca);m.rotation.y=a;
  }
  for(let i=0;i<3;i++){const c=peca(p,new T.ConeGeometry(.09-.02*i,.12,9),0x609553,0,.21+i*.063,-.055);c.rotation.y=i*.5;}
  const topo=estrela(.044,mel);topo.position.set(0,.4,-.055);p.add(topo);
}
function paes(p:T.Group){
  // O da frente entrega o Flynn: sobrou a base clarinha de uma orelha.
  for(const [x,z,t] of [[-.11,-.09,.75],[.13,-.07,.82],[0,.103,1]]){
    const g=new T.Group();p.add(g);g.position.set(x,.041,z);g.scale.setScalar(t);
    bola(g,0,.066,0,.116,.083,.103,0xe0a35f);
    for(const s of [-1,1]){
      if(t===1 && s===1){
        bola(g,.048,.132,-.017,.026,.020,.021,0xffdaa4);
        for(let i=0;i<3;i++)bola(p,.14+i*.021,.040,.16-i%2*.018,.010-i*.001,.007,.008,0xd69a5b);
      }else{
        const o=bola(g,s*.048,.146,-.017,.029,.069,.025,0xeab779);o.rotation.z=-s*.2;
      }
      bola(g,s*.046,.092,.091,.009,.009,.007,0x704530);
    }
    bola(g,0,.073,.102,.009,.006,.006,0xab6d57);
  }
}
function copo(p:T.Group,x:number,z:number,cor:number){
  const m=peca(p,new T.CylinderGeometry(.044,.034,.095,14),cor,x,.059,z);
  aro(p,x,.107,z,.043,.004,mel);bola(p,x+.018,.113,z,.018,.006,.014,0xffd985);return m;
}
export function mesaPrincipal(w:WorldBuilder,floco:boolean){
  const mesa=new T.Group(), l=6.9, d=1.52;
  caixa(mesa,0,.754,0,l,.11,d,0x8c5744);
  for(const x of [-2.9,0,2.9])for(const z of [-.55,.55])caixa(mesa,x,.36,z,.14,.72,.14,0x785448);
  caixa(mesa,0,.80,.015,l+.04,.07,d+.065,0x9b4350);
  const mapa=toalhaPronta(floco),mat=new T.MeshStandardMaterial({map:mapa,roughness:.95});
  for(const x of [-2.30,0,2.30]){
    const pano=new T.Mesh(new T.PlaneGeometry(2.294,d+.035),mat);
    pano.rotation.x=-Math.PI/2;pano.position.set(x,.837,.015);mesa.add(pano);
  }
  caixa(mesa,0,.748,.793,l+.03,.17,.021,0xb34952);
  caixa(mesa,0,.688,.807,l,.014,.01,mel);
  for(let i=-9;i<=9;i++){const e=estrela(.03,0xffe4aa);e.position.set(i*.355,.756,.808);mesa.add(e);}
  const louca=new T.Group();louca.position.y=.841;mesa.add(louca);
  rocambole(prato(louca,-2.28,.015,.41,1.02));
  const pratoDoPudim=prato(louca,1.31,.065,.37);
  const gelatina=new T.Group();gelatina.name='pudim-do-noel';pudim(gelatina);pratoDoPudim.add(gelatina);
  rabanadas(prato(louca,2.37,-.12,.355,.75));
  arroz(prato(louca,-1.18,-.06,.395,.76));paes(prato(louca,3,.21,.34,.76));
  for(const z of [-.56,.55])for(let i=0;i<8;i++){
    const x=-3.03+i*.85;
    prato(louca,x,z,.127,.96);
    caixa(louca,x+.164,.045,z,.049,.018,.125,i%2?pinho:cereja).rotation.y=-.14;
    const colher=bola(louca,x-.166,.050,z-.036,.021,.006,.03,mel);
    caixa(louca,colher.position.x,.05,z+.017,.008,.009,.089,mel);
    if(i%2===0)copo(louca,x+.257,z*.73,i%4===0?0xe9a657:0xd77b88);
  }
  for(const x of [-2.85,1.89]){
    const z=-.30;aro(louca,x,.05,z,.055,.013,mel);
    peca(louca,new T.CylinderGeometry(.037,.04,.135,16),creme,x,.102,z);
    bola(louca,x,.187,z,.014,.032,.014,0xffce6a);
  }
  w.add(fundir(mesa));w.blockBox(0,0,l/2,d/2);
  w.aoDesmontar(()=>{mat.dispose();mapa.dispose();});
  return gelatina;
}
/** `pular`: os lugares (0 a 6) sem prato, onde a cena põe outra coisa (os pratos da Tia Liz) */
export function mesaLateral(x:number,z:number,largura:number,pular:readonly number[]=[]){
  const m=new T.Group();m.position.set(x,0,z);
  caixa(m,0,.53,0,largura,.09,.74,0x965b45);caixa(m,0,.583,0,largura+.04,.04,.79,pinho);
  for(const s of [-1,1])for(const t of [-1,1])caixa(m,s*(largura/2-.18),.27,t*.27,.085,.54,.085,0x805638);
  const objetos=new T.Group();objetos.position.y=.61;m.add(objetos);
  for(let i=0;i<7;i++){
    if(pular.includes(i))continue;
    const px=(i-3)*largura/7;prato(objetos,px,.10,.103);copo(objetos,px+.17,-.12,i%2?0xd97877:0xe6af64);
    const bis=biscoitoDaCeia(i%2===0);bis.scale.setScalar(.73);bis.position.set(px,.037,.1);objetos.add(bis);
  }
  return m;
}
