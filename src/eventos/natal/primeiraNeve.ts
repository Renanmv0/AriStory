import { ARI, RENAN } from '../../characters/cast';
import * as T from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { Pelusa } from '../../entities/bichos/Pelusa';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { FACHADA } from '../../world/frenteDaCasa';
import { fundir } from '../../world/fundir';
import { estrela } from '../../world/uniformeDosGatitos';
import { VESTIRAM, CONVITE, PRESENTE_PELUSA, ARVORE_ACESA, PRIMEIRA_NEVE, jaNevou, listaAteOPelusa } from '../Natal';
import { montarFlocoDoPelusa } from './flocoDoPelusa';
import { conviteDaGina } from './conviteDaGina';
import { nevar } from './neve';
import { noiteDeNatalLaFora } from './noiteLaFora';

const JANELA = PRIMEIRA_NEVE;
const MARFIM=0xffe8c4, PINHO=0x356651, CEREJA=0xac4150;
function esfera(pai:T.Group,cor:number,x:number,y:number,z:number,l:number,a:number,f:number){
  const m=new T.Mesh(new T.SphereGeometry(1,12,9),toon(cor));
  m.position.set(x,y,z);m.scale.set(l,a,f);pai.add(m);return m;
}
/** a rua nevada pela janela: de dia, ou (`noite`) com a lua, as estrelas e as janelas das casas acesas */
function vistaDaRua(noite=false){
  const c=document.createElement('canvas'); c.width=480;c.height=300;
  const p=c.getContext('2d')!;
  const ceu=p.createLinearGradient(0,0,0,300);
  const cor=noite
    ?{ceu:['#0f1836','#27396a','#4a5f92'],parede:'#3f4a66',telhado:'#a9b9da',luz:'#ffd27a',pinho:'#2c4160',chao:'#8fa3cb',cerca:'#566788'}
    :{ceu:['#839dba','#c8dbe3','#eff4ee'],parede:'#a4aba9',telhado:'#f4f2e7',luz:'#ffe0a1',pinho:'#86a79a',chao:'#e6efea',cerca:'#9aadab'};
  ceu.addColorStop(0,cor.ceu[0]);ceu.addColorStop(.7,cor.ceu[1]);ceu.addColorStop(1,cor.ceu[2]);
  p.fillStyle=ceu;p.fillRect(0,0,480,300);
  if(noite){
    p.fillStyle='#e8eeff';
    for(let i=0;i<46;i++){p.globalAlpha=.35+.6*((i*37)%10)/10;p.beginPath();p.arc((i*173)%480,(i*67)%118,.8+(i%3)*.45,0,7);p.fill();}
    p.globalAlpha=1;
    const halo=p.createRadialGradient(372,52,8,372,52,62);
    halo.addColorStop(0,'rgba(255,246,214,.55)');halo.addColorStop(1,'rgba(255,246,214,0)');
    p.fillStyle=halo;p.fillRect(300,0,150,120);
    p.fillStyle='#fff6dc';p.beginPath();p.arc(372,52,17,0,7);p.fill();
  }
  for(const [x,y,l] of [[-18,147,94],[87,135,100],[232,155,85],[361,138,100]]){
    p.fillStyle=cor.parede;p.fillRect(x,y,l*.93,80);
    p.beginPath();p.moveTo(x-7,y);p.lineTo(x+l*.45,y-37);p.lineTo(x+l,y);p.closePath();
    p.fillStyle=cor.telhado;p.fill();
    if(noite){
      const luz=p.createRadialGradient(x+l*.27+9,y+27,4,x+l*.27+9,y+27,34);
      luz.addColorStop(0,'rgba(255,205,120,.6)');luz.addColorStop(1,'rgba(255,205,120,0)');
      p.fillStyle=luz;p.fillRect(x+l*.27-27,y-8,72,70);
    }
    p.fillStyle=cor.luz;p.fillRect(x+l*.27,y+14,18,26);
  }
  p.fillStyle=cor.pinho;
  for(let i=0;i<16;i++){
    const x=(i*117)%480, y=185+(i%4)*7;
    p.beginPath();p.moveTo(x-21,y);p.lineTo(x,y-68);p.lineTo(x+21,y);p.fill();
  }
  p.fillStyle=cor.chao;p.fillRect(0,200,480,100);p.fillStyle=cor.cerca;
  p.fillRect(0,232,480,6);
  for(let i=0;i<12;i++)p.fillRect(i*45,223,9,60);
  const mapa=new T.CanvasTexture(c);mapa.colorSpace=T.SRGBColorSpace;return mapa;
}

export function neveNaJanela(w:WorldBuilder, x:number,z:number,acesa:()=>boolean){
  if(!w.game.flag(VESTIRAM))return;
  const g=w.game;
  // Festão voltado para dentro: a moldura da porta recebe o par de meias da dupla.
  const enfeites=new T.Group();
  for(let i=0;i<=22;i++){
    const t=i/22, xRamo=(t-.5)*2.25, yRamo=2.27-.12*Math.sin(t*Math.PI);
    const ramo=esfera(enfeites,i%2?PINHO:0x42795f,xRamo,yRamo,z-.18,.105,.067,.088);
    ramo.rotation.z=(i%2?1:-1)*.36;
    if(i%4===1)esfera(enfeites,i%8===1?0xecc678:CEREJA,xRamo,yRamo-.065,z-.24,.039,.043,.039);
  }
  for(const [i,cor] of [CEREJA,PINHO].entries()){
    const xMeia=.91+i*.31, yMeia=1.61-i*.08;
    esfera(enfeites,cor,xMeia,yMeia,z-.19,.086,.145,.044);
    esfera(enfeites,cor,xMeia-.05,yMeia-.105,z-.19,.106,.068,.044);
    esfera(enfeites,MARFIM,xMeia,yMeia+.109,z-.205,.094,.042,.048);
    const ponto=estrela(.032,0xffce82);ponto.rotation.y=Math.PI;ponto.position.set(xMeia,yMeia,z-.24);enfeites.add(ponto);
  }
  w.add(fundir(enfeites));
  const janela=new T.Group();janela.position.set(x,0,z);w.root.add(janela);
  let denoite=noiteDeNatalLaFora(g),mapa=vistaDaRua(denoite);const mVista=new T.MeshBasicMaterial({map:mapa});
  const vista=new T.Mesh(new T.PlaneGeometry(1.48,1.02),mVista);
  vista.position.set(0,1.18,.07);vista.rotation.y=Math.PI;janela.add(vista);
  const ar=new T.Group();ar.position.set(0,.69,.025);janela.add(ar);nevar(w,ar,1.39,.94,.045,33);
  w.aoDesmontar(()=>{mapa.dispose();mVista.dispose();});

  // a rua acompanha a noite de Natal, e a manhã do dia 25 chega com a sala aberta (`meiaNoite.ts`): troca a pintura
  let olharAHora=0;
  w.onUpdate(dt=>{
    if((olharAHora+=dt)<.5)return;
    olharAHora=0;
    if(noiteDeNatalLaFora(g)===denoite)return;
    denoite=!denoite;mapa.dispose();mapa=vistaDaRua(denoite);mVista.map=mapa;
  });

  const panos=[-1,1].map(lado=>{
    const pano=new T.Group();
    const tecido=new T.Mesh(new T.BoxGeometry(.74,.94,.042),toon(CEREJA));
    pano.add(tecido);
    for(let i=0;i<7;i++)esfera(pano,i%2?0xbd5762:0x963c4c,(i-3)*.103,0,-.023,.042,.46,.027);
    for(let i=0;i<3;i++){
      const flor=estrela(.035,MARFIM);flor.position.set((i-1)*.19,-.34,-.05);flor.rotation.y=Math.PI;pano.add(flor);
    }
    janela.add(fundir(pano));return {lado,pano};
  });
  const temPresente=listaAteOPelusa(g);
  const noPeitoril=!g.flag(CONVITE)||temPresente;
  const pelusa=new Pelusa({minX:x-.75,maxX:x+.75,minZ:z-.5,maxZ:z});
  pelusa.sentarEm(x+.43,z-.30,temPresente?-2.66:-1.34,.705);w.add(pelusa.group);
  const banquinho=new T.Group();
  const assento=new T.Mesh(new T.CylinderGeometry(.25,.22,.065,20),toon(0xb5835d));
  assento.position.y=.67;banquinho.add(assento);
  for(const l of [-1,1])for(const f of [-1,1]){
    const perna=new T.Mesh(new T.CylinderGeometry(.026,.037,.65,8),toon(0x916745));
    perna.position.set(l*.15,.33,f*.14);banquinho.add(perna);
  }
  w.add(w.place(fundir(banquinho),x+.47,0,z-.33));
  const floco=temPresente?montarFlocoDoPelusa(w,pelusa,x,z):null;
  const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // o Pelusa esperando o floco (depois do Jean-Luc, o nono nome) chama de novo, mesmo com a cortina já aberta
  const esperaOFloco=temPresente && !g.flag(PRESENTE_PELUSA);
  let abriu=g.flag(JANELA), abertura=abriu?1:0, chamada=abriu&&!esperaOFloco, espera=0, ativa=true;
  // quem vestiu as roupas e deixou a árvore para depois: a cortina só abre com ela acesa, e a sala avisa
  let avisouDaArvore=g.flag(CONVITE), esperaDaArvore=0;
  function puxar(){
    const k=T.MathUtils.smoothstep(abertura,0,1);
    for(const {lado,pano} of panos){
      pano.scale.x=1-.81*k;pano.position.set(lado*(.375+.32*k),1.16,-.245);
    }
  }
  puxar();
  const olhar=w.interact({id:'natal:cortina',x:x+.22,z:z-.82,radius:1.35,priority:2,
    label:floco?.rotulo() ?? (abriu?(noPeitoril?'Ver a neve com o Pelusa':'Olhar a neve pela janela'):'Abrir a cortina com o Pelusa'),icon:floco?'🐾':'❄️',
    onInteract:async()=>{
      if(!acesa())return;
      if(floco){
        const brincou=await floco.brincar();
        if(!ativa)return;
        olhar.label=floco.rotulo();
        if(brincou)return;
      }
      const primeira=!abriu;
      abriu=true;g.setFlag(JANELA);olhar.label=floco?.rotulo() ?? (noPeitoril?'Ver a neve com o Pelusa':'Olhar a neve pela janela');
      g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);
      // Mantém o banco e as duas folhas da cortina dentro do quadro em tela estreita.
      const lente=T.MathUtils.radToDeg(2*Math.atan(Math.max(.40,.36*innerHeight/innerWidth)));
      g.setCameraOmbro(new T.Vector3(x+.06,1.31,z-2.6),new T.Vector3(x+.10,1.10,z),lente);
      try{
        if(primeira){g.som('folhear');await g.wait(reduz ? .12 : .95);}
        if(!ativa)return;
        if(temPresente){await g.say('Os flocos lá fora passam voando. O dele pode ficar aqui dentro com a gente.', 'Ari');return;}
        if(!noPeitoril){await g.say('Ainda tá nevando. Até as casinhas da rua ganharam um gorro branco.', 'Ari');return;}
        pelusa.tocarNoVidro();g.som('miado');
        await g.say(primeira?'Ele tentou pegar o floco! Olha o focinho dele encostado no vidro.':'O Pelusa ainda está de olho naquele floco.', 'Ari');
        if(ativa&&primeira)await g.say('Olha lá fora… tem pegadas na neve até o correio do portão. Vamos ver?', 'Renan');
      }finally{if(ativa){g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);}}
    }});
  olhar.enabled=acesa();janela.visible=olhar.enabled;pelusa.group.visible=olhar.enabled && noPeitoril;
  w.onUpdate(dt=>{
    const ligada=acesa();
    olhar.enabled=ligada;janela.visible=ar.visible=ligada;pelusa.group.visible=ligada && noPeitoril;
    if(!ligada){
      if(!avisouDaArvore && !g.emDialogo() && (esperaDaArvore+=dt)>1.5){
        avisouDaArvore=true;g.toast('A árvore da sala ainda está apagada.','🎄');
      }
      return;
    }
    if(noPeitoril)pelusa.update(dt);
    floco?.atualizar(dt);
    if(!chamada && !g.emDialogo() && (espera+=dt)>1.5){
      chamada=true;g.som('miado');g.toast(esperaOFloco?'O Pelusa está esperando na janela da sala.':'O Pelusa está espiando a cortina da sala.','🐾');
    }
    if(abriu && abertura<1){abertura=Math.min(1,abertura+dt/(reduz ? .10 : .86));puxar();}
  });
  w.aoDesmontar(()=>{ativa=false;});
}

/** a janela da rua sem a cortina fechada na frente (a cortina só existe com a árvore acesa, e abre com o Pelusa) */
export function janelaDaRuaAVista(g:GameAPI){
  return !g.flag(VESTIRAM) || !g.flag(ARVORE_ACESA) || g.flag(JANELA);
}

/** a mesma regra do parque e do clube: nenhum lugar fica verde com os outros já nevados */
export function quintalNevado(g:GameAPI){
  return jaNevou(g);
}

/** meia espessura do pilar do portão (`MURO.ladoDoPilar / 2`): a face de fora, onde mora o painel com a boca de cartas */
const MURO_FACE=.17;

export function neveNoQuintal(w:WorldBuilder, porta:{x:number;z:number}, xCorreio:number,zMuro:number,altoMuro:number){
  const g=w.game;
  if(!quintalNevado(g))return;
  const jardim=new T.Group();
  const ar=new T.Group();ar.position.set(porta.x,0,zMuro-3);w.root.add(ar);nevar(w,ar,20,8,18,310);
  // Duas placas irregulares seguem a inclinação real das águas; as telhas ainda aparecem nos recortes.
  const neve=toon(0xe6efed,{doubleSide:true}), meiaAgua=FACHADA.fundo/2+.5;
  for(const lado of [-1,1]){
    const vertices:number[]=[],faces:number[]=[];
    for(let i=0;i<=36;i++){
      const t=i/36, x=porta.x+(t-.5)*(FACHADA.largura+.68);
      const borda=.77+.13*Math.sin(i*.61+lado)+.07*Math.cos(i*1.26);
      for(const fracao of [.015,borda]){
        const distancia=meiaAgua*fracao;
        vertices.push(x,FACHADA.alto+.057+.44*(meiaAgua-distancia),porta.z-FACHADA.fundo/2+lado*distancia);
      }
      if(i){const a=i*2;faces.push(a-2,a-1,a,a,a-1,a+1);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(faces);geo.computeVertexNormals();
    jardim.add(new T.Mesh(geo,neve));
  }
  // A neve recém-caída se junta na beira do caminho e sobre a hera, sem bloquear os enfeites do jogador.
  for(let i=0;i<24;i++){
    const lado=i%2?1:-1, t=Math.floor(i/2)/11;
    esfera(jardim,0xe0eae7,porta.x+lado*(1.15+.22*Math.sin(i*3)),.025,porta.z+.8+t*(zMuro-porta.z-1.2),
      .37+.13*Math.cos(i),.06+.018*Math.sin(i),.64);
  }
  for(const lado of [-1,1])for(let i=0;i<5;i++){
    esfera(jardim,0xeaf1ee,porta.x+lado*(1.3+i*.68),altoMuro+.025,zMuro,.46,.085,.12);
  }
  // O par de sola e salto deixa legível o sentido até a caixa de cartas.
  for(let i=0;i<15;i++){
    const t=i/14, z=porta.z+1.35+t*(zMuro-porta.z-1.85);
    const x=porta.x+.38+Math.sin(t*Math.PI*2)*.23+t*(xCorreio-porta.x-.38);
    esfera(jardim,0xe9f0ee,x,.05,z,.32,.055,.38);
    const bota=new T.Group();bota.position.set(x+(i%2?.09:-.09),.104,z);
    bota.rotation.y=.15*Math.cos(i)+.12;
    esfera(bota,0xa4b8b7,0,0,.047,.058,.008,.077);
    esfera(bota,0xa4b8b7,0,0,-.057,.045,.008,.033);jardim.add(bota);
  }
  // O ENVELOPE NA BOCA DE CARTAS, do lado da RUA: ele já morou na face de dentro do pilar, e a câmera de sempre (que
  // vem do lado da rua) via só o pilar e o muro na frente dele. Agora ele está enfiado na boca de cartas do
  // painel do portão (`painelDoPortao`, a boca em y ≈ 0,92 na face de fora), quase deitado, com a aba e o lacre em
  // cima — virados para a câmera. O papel atravessa a boca (não encosta face com face nela).
  const envelope=new T.Group();envelope.name='convite-da-gina';
  const papel=new T.Mesh(new T.BoxGeometry(.3,.016,.22),toon(MARFIM));envelope.add(papel);
  const aba=new T.Shape();aba.moveTo(-.145,-.105);aba.lineTo(.145,-.105);aba.lineTo(0,.03);aba.closePath();
  const dobra=new T.Mesh(new T.ShapeGeometry(aba).rotateX(-Math.PI/2),toon(0xedcb93));dobra.position.y=.0095;envelope.add(dobra);
  esfera(envelope,CEREJA,0,.013,.025,.034,.012,.034);
  envelope.position.set(xCorreio,.925,zMuro+MURO_FACE+.09);envelope.rotation.set(.16,.05,0);
  w.add(envelope);
  const guirlanda=new T.Mesh(new T.TorusGeometry(.20,.056,9,28),toon(PINHO));
  guirlanda.position.set(porta.x,1.68,porta.z+.15);jardim.add(guirlanda);
  for(const lado of [-1,1])esfera(jardim,CEREJA,porta.x+.05*lado,1.48,porta.z+.17,.062,.042,.042);
  w.add(fundir(jardim));
  // A SINALIZAÇÃO: uma estrelinha dourada flutua em cima do pilar do correio, balançando, até o convite ser lido pela
  // primeira vez — de longe, ela diz onde a carta está; depois some, e o envelope fica para o "Reler".
  const sinal=estrela(.15,P.estrelaDoCorreio);sinal.geometry.translate(0,0,-.15*.125);sinal.material=toon(P.estrelaDoCorreio,{glow:.6});sinal.name='sinal-do-correio';
  const altoDoSinal=1.6+.38;
  sinal.position.set(xCorreio,altoDoSinal,zMuro);w.root.add(sinal);
  sinal.visible=!g.flag(CONVITE);
  w.onUpdate((_dt,t)=>{
    if(!sinal.visible)return;
    // balança virada para a câmera de sempre (a diagonal `+X/+Z`): girando inteira, ela sumia de perfil
    sinal.position.y=altoDoSinal+.05*Math.sin(t*2.2);sinal.rotation.y=Math.PI/4+.55*Math.sin(t*1.6);
    sinal.scale.setScalar(1+.08*Math.sin(t*4.4));
  });
  // o ponto fica na calçada, na frente do pilar, e o raio alcança também quem está do lado de dentro, rente ao muro
  const correio=w.interact({id:'natal:correio',x:xCorreio,z:zMuro+.62,radius:1.4,priority:1,icon:'✉️',highlight:envelope,
    label:g.flag(CONVITE)?'Reler o convite da Gina':'Pegar o convite da Gina',onInteract:async()=>{
      const primeiraVez = !g.flag(CONVITE);
      if(primeiraVez){
        g.som('folhear');g.setFlag(CONVITE);
        g.unlock({id:'natal-2026-convite',title:'Dois lugares na ceia',place:'Quintal do Ari',icon:'💌',note:conviteDaGina.legenda});
        correio.label='Reler o convite da Gina';sinal.visible=false;
      }
      await g.lerCarta(conviteDaGina);
      // a primeira leitura termina com os dois combinando o caminho (a boutique da Estella, e depois a ceia)
      if(primeiraVez){
        await g.say('Uma ceia de Natal no Villa Lobos, com a turma toda! E a Gina ainda deixou uma missão pra gente.', RENAN.name);
        // a primeira semente da decisão da bilheteria (docs/NATAL.md §1.8): reparar, sem decidir nada ainda — as outras
        // vêm na toalha da Estella e no globo do Mano
        await g.say('A Gina lembrando da gente até no Natal… E a gente nem pensou em nada pra ela ainda.', ARI.name);
        await g.say('A missão primeiro: a toalha bordada da Estella! Então a gente tem que passar na boutique antes. Bora visitar a Estella?', RENAN.name);
      }
    }});
}
