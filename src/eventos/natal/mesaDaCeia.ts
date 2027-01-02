import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { flat, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fundir } from '../../world/fundir';
import { estrela } from '../../world/uniformeDosGatitos';
import { biscoitoDaCeia } from './biscoitoDaCeia';
import { toalhaPronta } from './toalhaDaCeia';
import { arrozNatalino, rabanadas } from './pratosDaCeia';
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
/**
 * O PASSO entre os lugares da mesa principal (o centro de uma cadeira ao da outra). Era 0,96, e o Renan pediu a mesa um
 * pouco mais comprida, para os convidados não ficarem colados (2026-12-19): tudo o que mora na mesa (as travessas, os
 * pratos, as velas) e em volta dela (a Gina, o Walter, o Pelusa, o caminho do Noel) sai desta conta.
 */
export const LUGAR_NA_MESA=1.08;
/** quanto a mesa esticou em relação à de antes (o que estava na mesa anda junto com os lugares) */
export const ESTICA_A_MESA=LUGAR_NA_MESA/.96;
/** o comprimento do tampo: os sete lugares e a sobra de 57 cm em cada ponta, como antes */
export const COMPRIMENTO_DA_MESA=6*LUGAR_NA_MESA+1.14;
/** o quanto cada ponta da mesa andou para fora (o que fica do lado dela anda isso) */
export const PONTA_DA_MESA_ANDOU=(COMPRIMENTO_DA_MESA-6.9)/2;
/** o x de cada lugar da fila de trás (0 a 6: o Noel, a Josefina, o Mano, o Jean-Luc, o Gatito, a Estella e o Cookie) */
export const lugarNaMesa=(i:number)=>(i-3)*LUGAR_NA_MESA;
/** as duas velas da mesa (o x): a cena acende o halo e a poça de luz em cima delas */
export const VELAS_DA_MESA=[-2.85*ESTICA_A_MESA,1.89*ESTICA_A_MESA];
export function mesaPrincipal(w:WorldBuilder,floco:boolean){
  const mesa=new T.Group(), l=COMPRIMENTO_DA_MESA, d=1.52, k=ESTICA_A_MESA;
  caixa(mesa,0,.754,0,l,.11,d,0x8c5744);
  for(const x of [-(l/2-.55),0,l/2-.55])for(const z of [-.55,.55])caixa(mesa,x,.36,z,.14,.72,.14,0x785448);
  caixa(mesa,0,.80,.015,l+.04,.07,d+.065,0x9b4350);
  // a toalha bordada são três panos lado a lado: mais compridos com a mesa (o desenho da Estella é 16 × 9, e o pano
  // de antes o espremia; o de agora o espreme menos)
  const mapa=toalhaPronta(floco),mat=new T.MeshStandardMaterial({map:mapa,roughness:.95}),pano3=l/3;
  for(const x of [-pano3,0,pano3]){
    const pano=new T.Mesh(new T.PlaneGeometry(pano3-.006,d+.035),mat);
    pano.rotation.x=-Math.PI/2;pano.position.set(x,.837,.015);mesa.add(pano);
  }
  caixa(mesa,0,.748,.793,l+.03,.17,.021,0xb34952);
  caixa(mesa,0,.688,.807,l,.014,.01,mel);
  const estrelas=Math.round((l/2-.25)/.355);
  for(let i=-estrelas;i<=estrelas;i++){const e=estrela(.03,0xffe4aa);e.position.set(i*.355,.756,.808);mesa.add(e);}
  const louca=new T.Group();louca.position.y=.841;mesa.add(louca);
  rocambole(prato(louca,-2.28*k,.015,.41,1.02));
  const pratoDoPudim=prato(louca,1.31*k,.065,.37);
  const gelatina=new T.Group();gelatina.name='pudim-do-noel';pudim(gelatina);pratoDoPudim.add(gelatina);
  rabanadas(prato(louca,2.37*k,-.12,.355,.75));
  arrozNatalino(prato(louca,-1.18*k,-.06,.395,.76));paes(prato(louca,3*k,.21,.34,.76));
  for(const z of [-.56,.55])for(let i=0;i<8;i++){
    const x=(-3.03+i*.85)*k;
    prato(louca,x,z,.127,.96);
    caixa(louca,x+.164,.045,z,.049,.018,.125,i%2?pinho:cereja).rotation.y=-.14;
    const colher=bola(louca,x-.166,.050,z-.036,.021,.006,.03,mel);
    caixa(louca,colher.position.x,.05,z+.017,.008,.009,.089,mel);
    if(i%2===0)copo(louca,x+.257,z*.73,i%4===0?0xe9a657:0xd77b88);
  }
  for(const x of VELAS_DA_MESA){
    const z=-.30;aro(louca,x,.05,z,.055,.013,mel);
    peca(louca,new T.CylinderGeometry(.037,.04,.135,16),creme,x,.102,z);
    // a chama acesa (`flat`: de noite o toon apagaria ela)
    const chama=new T.Mesh(new T.SphereGeometry(1,14,10),flat(P.chamaDaVela));chama.position.set(x,.187,z);chama.scale.set(.014,.032,.014);louca.add(chama);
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
