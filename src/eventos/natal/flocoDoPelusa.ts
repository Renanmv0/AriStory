import { ARI, RENAN } from '../../characters/cast';
import * as T from 'three';
import { toon } from '../../core/materials';
import type { Pelusa } from '../../entities/bichos/Pelusa';
import { fundir } from '../../world/fundir';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PRESENTE_PELUSA } from '../Natal';
import type { SacoDaEscola } from './sacoDaEscola';

const BORDADO='natal:2026:floco-bordado', CORACAO='natal:2026:coracao-do-pelusa';
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const suave=(t:number)=>T.MathUtils.smoothstep(t,0,1);

function brinquedo() {
  const raiz=new T.Group(), feltro=new T.Group(), patinha=new T.Group(), coracao=new T.Group();
  // O mesmo recorte de seis braços nas duas faces do feltro e na borda de lã.
  const forma=new T.Shape();
  const ramo=[[.028,-.016],[.046,-.008],[.058,-.029],[.066,-.026],[.058,-.008],[.083,-.008],
    [.09,-.003],[.09,.003],[.083,.008],[.058,.008],[.066,.026],[.058,.029],[.046,.008],[.028,.016]];
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    for(const [j,[x,y]] of ramo.entries()){
      const px=x*Math.cos(a)-y*Math.sin(a),py=x*Math.sin(a)+y*Math.cos(a);
      if(!i&&!j)forma.moveTo(px,py);else forma.lineTo(px,py);
    }
  }
  forma.closePath();
  const recorte=new T.ExtrudeGeometry(forma,{depth:.009,bevelEnabled:true,bevelSize:.002,bevelThickness:.003,bevelSegments:2});
  const base=new T.Mesh(recorte,toon(0x398184));feltro.add(base);
  const topo=new T.Mesh(recorte,toon(0xa5dedc));
  topo.scale.set(.92,.92,.52);topo.position.z=.009;feltro.add(topo);
  function ponto(pai:T.Group,x:number,y:number,z:number,l:number,a:number,p:number,cor:number,ang=0){
    const malha=new T.Mesh(new T.SphereGeometry(1,12,8),toon(cor));
    malha.position.set(x,y,z);malha.scale.set(l,a,p);malha.rotation.z=ang;pai.add(malha);
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    for(const r of [.043,.057,.072])ponto(feltro,r*Math.cos(a),r*Math.sin(a),.015,.0048,.0016,.0015,0xffebbf,a);
  }
  ponto(feltro,0,0,.016,.032,.032,.006,0xfde6bb);
  ponto(patinha,0,-.006,.023,.013,.011,.003,0x905569);
  for(const [x,y] of [[-.016,.004],[-.006,.015],[.006,.015],[.016,.004]])
    ponto(patinha,x,y,.023,.0045,.006,.0025,0x905569);
  const h=new T.Shape();h.moveTo(0,-.018);h.bezierCurveTo(-.032,.006,-.014,.027,0,.012);
  h.bezierCurveTo(.014,.027,.032,.006,0,-.018);
  const aplicacao=new T.Mesh(new T.ExtrudeGeometry(h,{depth:.002,bevelEnabled:false}),toon(0xb95063));
  aplicacao.position.z=.023;coracao.add(aplicacao);
  raiz.add(fundir(feltro),fundir(patinha),coracao);
  return {raiz,patinha,coracao};
}

export function montarFlocoDoPelusa(w:WorldBuilder,pelusa:Pelusa,x:number,z:number) {
  const g=w.game, {raiz,patinha,coracao}=brinquedo();
  const guardado=v(x+.41,.713,z-.47), naMao=v(x+.12,1.02,z-.67);
  const curta=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const perto={de:naMao.clone().add(v(-.08,.08,-.37)),alvo:naMao};
  const juntos={de:v(x+.04,1.11,z-1.12),alvo:v(x+.33,.905,z-.42)};
  type Vista=typeof perto;
  const filmar=(a:Vista,b=a,t=0)=>g.setCameraOmbro(a.de.clone().lerp(b.de,t),a.alvo.clone().lerp(b.alvo,t),
    T.MathUtils.radToDeg(2*Math.atan(Math.max(.36,.43*innerHeight/innerWidth))));
  w.add(raiz);
  let viva=true,passo:((dt:number)=>void)|undefined,terminar:(()=>void)|undefined;
  let naPata=false;
  const ponta=new T.Vector3();
  function acompanharPata(){
    pelusa.pontaDaPata(ponta);
    raiz.position.copy(ponta);raiz.position.z-=.030;raiz.position.y+=.026;
  }
  // A janela chama depois da atualização da pose do gato, inclusive enquanto há fala.
  function atualizar(dt:number){passo?.(dt);if(naPata)acompanharPata();}
  w.aoDesmontar(()=>{viva=false;passo=undefined;terminar?.();});
  function animar(segundos:number,pose:(t:number)=>void){
    if(curta||!viva){if(viva)pose(1);return Promise.resolve();}
    return new Promise<void>(resolve=>{
      let tempo=0;terminar=resolve;
      passo=dt=>{tempo+=dt;const t=Math.min(1,tempo/segundos);pose(t);if(t===1){passo=undefined;terminar=undefined;resolve();}};
    });
  }
  function mostrarBordado(){
    patinha.visible=g.flag(BORDADO)&&!g.flag(CORACAO);
    coracao.visible=g.flag(BORDADO)&&g.flag(CORACAO);
  }
  function guardar(){
    naPata=false;pelusa.estenderPata(null);pelusa.deitar(false);
    raiz.position.copy(guardado);raiz.rotation.set(-Math.PI/2,0,.26);
    raiz.visible=g.flag(BORDADO);mostrarBordado();
  }
  guardar();
  const rotulo=()=>g.flag(PRESENTE_PELUSA)?'Brincar com o floco do Pelusa':g.flag(BORDADO)?'Dar o floco ao Pelusa':'Preparar o floco do Pelusa';
  let encherOSaco=false;
  async function brincar(){
    const r=await brincarComOFloco();
    if(encherOSaco&&viva){
      encherOSaco=false;
      const saco=(w.root.userData.sacoDaEscola??null) as SacoDaEscola|null;
      if(saco)await saco.encher(g);
      else await g.say('O Mano mandou avisar que já está todo mundo no Villa-Lobos. Vamos até a mesa de piquenique? Ele guardou dois lugares.', RENAN.name);
    }
    return r;
  }
  async function brincarComOFloco(){
    const entregue=g.flag(PRESENTE_PELUSA);
    const inicio=await g.ask('O Pelusa voltou ao banquinho da janela.',[entregue?'🐾 Brincar de novo':g.flag(BORDADO)?'🐾 Mostrar o presente':'🧵 Preparar o presente','Olhar a neve','Agora não']);
    if(inicio===1)return false;
    if(!viva||inicio!==0)return true;
    g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);
    pelusa.sentarEm(x+.43,z-.30,-2.66,.705);
    raiz.visible=true;raiz.position.copy(naMao);raiz.rotation.set(.15,Math.PI-.15,.1);
    filmar(perto);
    try {
      if(!g.flag(BORDADO)){
        const bordar=await g.ask('O que vai no meio do floco de feltro?', ['🐾 Uma patinha','❤️ Um coração','Bordar depois']);
        if(!viva||bordar<0||bordar>1)return true;
        const aplique=bordar===1?coracao:patinha;
        aplique.visible=true;
        await animar(.48,t=>{const k=suave(t);aplique.scale.setScalar(.85+.15*k);aplique.position.z=.05*(1-k);});
        if(!viva)return true;
        g.setFlag(CORACAO,bordar===1);g.setFlag(BORDADO);
      }
      await g.say(g.flag(CORACAO)?'O coração ficou meio tortinho. Ficou com a nossa cara.':'Uma patinha bordada. Agora dá pra saber de quem é, mesmo se ele esconder debaixo do sofá.', 'Ari');
      if(!viva)return true;
      const modo=await g.ask('Como vamos brincar com ele?', ['🎀 Balançar o floco','❄️ Deixar cair de leve','Guardar para depois']);
      if(!viva||modo<0||modo>1)return true;
      await animar(.65,t=>filmar(perto,juntos,suave(t)));if(!viva)return true;
      const partida=raiz.position.clone();
      await animar(modo===0?1.30:.6,t=>{
        const k=suave(t);
        raiz.position.copy(partida);
        raiz.position.x+=(modo===0?.10*Math.sin(2*Math.PI*k):0)+.09*k;
        raiz.position.y+=modo===0?.04*Math.sin(2*Math.PI*k):.10*k;
        raiz.rotation.z=.1+(modo===0?.32*Math.sin(2*Math.PI*k):-.18*k);
        pelusa.estenderPata(.45*k);
      });if(!viva)return true;
      const de=raiz.position.clone();
      await animar(.63,t=>{
        const k=suave(t);pelusa.estenderPata(.45+.55*k);
        pelusa.pontaDaPata(ponta);ponta.z-=.030;ponta.y+=.026;
        raiz.position.lerpVectors(de,ponta,k);raiz.position.y+=.055*Math.sin(Math.PI*k);
        raiz.rotation.z=.1+.35*k;
      });if(!viva)return true;
      naPata=true;g.som('miado');
      await g.say('Pegou! Dessa vez o vidro não entrou na brincadeira.', 'Renan');if(!viva)return true;
      await animar(.62,t=>pelusa.estenderPata(1-.70*suave(t)));if(!viva)return true;
      naPata=false;
      const inicioSoneca=raiz.position.clone();
      pelusa.deitar(true);
      await animar(.64,t=>{
        const k=suave(t);raiz.position.lerpVectors(inicioSoneca,guardado,k);
        raiz.rotation.set(.15+(Math.PI/2-.15)*k,Math.PI-.15+.15*k,.45-.19*k);
        pelusa.estenderPata(.30*(1-k));
      });if(!viva)return true;
      await g.say('Ele pôs a pata em cima e fechou os olhos. Acho que a previsão é de neve a tarde inteira nesse banquinho.', 'Ari');
      if(viva&&!entregue){
        g.setFlag(PRESENTE_PELUSA);
        g.unlock({id:'natal-2026-presente-pelusa',title:'A neve que ele pegou',place:'Janela da sala do Ari',icon:'🐾',
          note:'O primeiro floco ficou do outro lado do vidro. Este é de feltro, bordado por Ari e Renan, e dormiu debaixo da pata do Pelusa.'});
        // o último nome da lista de presentes (docs/NATAL.md §1.8)
        await g.say('Pronto: o último nome da lista. Dez presentes, um de cada vez.', ARI.name);if(!viva)return true;
        await g.say('E o Pelusa nem sabia que estava nela.', RENAN.name);if(!viva)return true;
        g.toast('Lista de presentes: os dez nomes riscados!', '📜');
        // e a última linha da lista, a turma da escola: o saco, ali do lado da árvore (`sacoDaEscola.ts`), que termina
        // com o aviso do Mano para ir à ceia
        encherOSaco=true;
      }
      return true;
    }finally{
      if(viva){guardar();g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);}
    }
  }
  return {atualizar,rotulo,brincar};
}
