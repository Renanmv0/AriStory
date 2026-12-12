import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Gina } from '../../entities/bichos/Gina';
import { toon } from '../../core/materials';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { PRESENTE_GINA, PRESENTE_JEAN_LUC } from '../Natal';
import fotoDaTurma from './fotoDaTurma.webp?url';

const ASSINADO = 'natal:2026:album-assinado';
const MESA = 'natal:2026:album-lugar-na-mesa';
const linhas = [
  ['Pra quem abre', 'a porta pra gente', 'o ano inteiro.'],
  ['Na nossa mesa,', 'o seu lugar está', 'sempre guardado.'],
];
const v = (x:number,y:number,z:number) => new T.Vector3(x,y,z);
const suave = (t:number) => T.MathUtils.smoothstep(t,0,1);

function cartao(pai:T.Group, x:number, y:number, largura:number, altura:number, fundo:number, cor:number) {
  const mesh = new T.Mesh(new RoundedBoxGeometry(largura,altura,fundo,3,Math.min(.008,altura/2)),toon(cor));
  mesh.position.set(x,y,0);
  pai.add(mesh);
  return mesh;
}

function folha(pai:T.Group, x:number, y:number, largura:number, fundo:number, mapa:T.Texture) {
  const material = new T.MeshBasicMaterial({map:mapa});
  const mesh = new T.Mesh(new T.PlaneGeometry(largura,fundo),material);
  mesh.rotation.x = -Math.PI/2;
  mesh.position.set(x,y,0);
  pai.add(mesh);
  return material;
}

function pagina() {
  const canvas = document.createElement('canvas');
  canvas.width=640; canvas.height=512;
  const ctx=canvas.getContext('2d')!;
  const mapa=new T.CanvasTexture(canvas);
  mapa.colorSpace=T.SRGBColorSpace;
  mapa.anisotropy=4;
  return {ctx,mapa};
}

function montarLivro(w:WorldBuilder, lugar:T.Vector3) {
  const livro=new T.Group(), capa=new T.Group(), dentro=new T.Group();
  const largura=.34, fundo=.286, meio=largura/2;
  w.add(livro); livro.position.copy(lugar);
  cartao(livro,meio,.009,largura,.017,fundo,0x375948);
  for(let i=0;i<3;i++) cartao(livro,meio,.019+i*.005,largura-.009,.005,fundo-.01,i%2?0xdcccb0:0xfff2d6);
  livro.add(capa); capa.position.y=.044;
  cartao(capa,meio,0,largura,.017,fundo,0x305649);
  capa.add(dentro); dentro.rotation.z=Math.PI;
  const rosto=pagina(), nota=pagina();
  const c=rosto.ctx;
  c.fillStyle='#304f44'; c.fillRect(0,0,640,512);
  c.strokeStyle='#d8ad6a'; c.lineWidth=3; c.setLineDash([8,5]); c.strokeRect(19,19,602,474); c.setLineDash([]);
  c.textAlign='center'; c.fillStyle='#edd5a2'; c.font='bold 25px Georgia'; c.fillText('✦   N A T A L   ✦',320,137);
  c.fillStyle='#fff3d5'; c.font='italic bold 84px Georgia'; c.fillText('Para Gina',320,277);
  c.fillStyle='#e8c896'; c.font='25px Georgia'; c.fillText('Lembranças da nossa turma',320,361);
  const materiais=[folha(capa,meio,.009,largura-.008,fundo-.008,rosto.mapa),
    folha(dentro,-meio,.0095,largura-.012,fundo-.011,nota.mapa)];
  cartao(livro,meio,.034,largura-.022,.006,fundo-.020,0xfff6e3);
  const foto=new T.TextureLoader().load(fotoDaTurma);
  foto.colorSpace=T.SRGBColorSpace; foto.anisotropy=4;
  materiais.push(folha(livro,meio,.0375,.304,.222,foto));
  for(const x of [-1,1]) for(const z of [-1,1]) {
    const cantinho=cartao(livro,meio+x*.143,.039,.040,.003,.009,0xd1a259);
    cantinho.position.z=z*.102; cantinho.rotation.y=x*z*Math.PI/4;
  }
  const fita=cartao(livro,.09,.022,.026,.003,.056,0xa3414c);
  fita.position.z=.144;
  const caneta=new T.Group(); livro.add(caneta);
  const bico=new T.Mesh(new T.ConeGeometry(.007,.022,12),toon(0xdda74e)); bico.rotation.z=Math.PI;
  bico.position.y=.011; caneta.add(bico);
  const haste=new T.Mesh(new T.CylinderGeometry(.008,.007,.099,12),toon(0x844454)); haste.position.y=.071; caneta.add(haste);
  const terminal=new T.Mesh(new T.SphereGeometry(.009,12,8),toon(0xdabb72)); terminal.position.y=.123; caneta.add(terminal);
  caneta.rotation.z=-.43;

  function escrever(indice:number,progresso:number) {
    const ctx=nota.ctx;
    ctx.fillStyle='#fff1d5';ctx.fillRect(0,0,640,512);
    ctx.strokeStyle='#c2a274';ctx.lineWidth=2;ctx.strokeRect(14,14,612,484);
    ctx.textAlign='left';ctx.fillStyle='#a34a50';ctx.font='italic 44px Georgia';ctx.fillText('Querida Gina,',45,83);
    const texto=[...linhas[indice],'Ari e Renan  ♥'];
    const t=progresso*texto.length;
    for(const [i,linha] of texto.entries()){
      const y=152+i*63+(i===3?30:0);
      ctx.font=i===3?'italic bold 47px Georgia':'italic 49px Georgia';
      ctx.fillStyle=i===3?'#973e46':'#38564b';
      const k=T.MathUtils.clamp(t-i,0,1),extensao=ctx.measureText(linha).width;
      ctx.save();ctx.beginPath();ctx.rect(40,y-51,(extensao+10)*k,65);ctx.clip();ctx.fillText(linha,45,y);ctx.restore();
      if(t>=i && t<i+1) {
        caneta.position.set(-meio+((45+k*extensao)/640-.5)*(largura-.012),.061+.003*Math.sin(k*Math.PI*12),
          ((y-4)/512-.5)*(fundo-.011));
      }
    }
    nota.mapa.needsUpdate=true;
  }
  function abrir(t:number){capa.rotation.z=Math.PI*t;}
  w.aoDesmontar(()=>{for(const m of materiais)m.dispose();rosto.mapa.dispose();nota.mapa.dispose();foto.dispose();});
  caneta.visible=false;
  return {livro,caneta,abrir,escrever};
}

export function montarAlbumDaGina(w:WorldBuilder, gina:Gina, lugar:T.Vector3) {
  const g=w.game, {livro,caneta,abrir,escrever}=montarLivro(w,lugar);
  const pouco=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pagina=lugar.clone().add(v(.17,.04,0)), centro=lugar.clone().add(v(0,.04,0));
  const vista=(alvo:T.Vector3,deslocamento:T.Vector3)=>({alvo,de:alvo.clone().add(deslocamento)});
  const livroAberto=vista(centro,v(0,.76,.36)), fotografia=vista(pagina,v(0,.39,.11));
  const livroFechado=vista(pagina,v(.01,.46,.25));
  const lente=()=>T.MathUtils.radToDeg(2*Math.atan(Math.max(.36,.49*innerHeight/innerWidth)));
  type Vista=typeof livroAberto;
  const filmar=(a:Vista,b=a,t=0)=>g.setCameraOmbro(a.de.clone().lerp(b.de,t),a.alvo.clone().lerp(b.alvo,t),lente());
  let viva=true,passo:((dt:number)=>void)|undefined,terminar:(()=>void)|undefined;
  w.onUpdate(dt=>passo?.(dt));
  w.aoDesmontar(()=>{viva=false;passo=undefined;terminar?.();});
  function animar(segundos:number,pose:(t:number)=>void) {
    if(pouco||!viva){if(viva)pose(1);return Promise.resolve();}
    return new Promise<void>(resolve=>{
      let tempo=0;terminar=resolve;
      passo=dt=>{tempo+=dt;const t=Math.min(1,tempo/segundos);pose(t);if(t===1){passo=undefined;terminar=undefined;resolve();}};
    });
  }
  function arrumar(){
    livro.position.copy(lugar);caneta.visible=false;
    abrir(Number(g.flag(PRESENTE_GINA)));
    escrever(Number(g.flag(MESA)),Number(g.flag(ASSINADO)));
  }
  arrumar();

  return async()=>{
    const entregue=g.flag(PRESENTE_GINA),assinado=g.flag(ASSINADO);
    const acao=entregue?'📷 Rever o álbum':assinado?'🎁 Entregar o álbum':'🎄 Preparar o álbum da Gina';
    const resposta=await g.ask('Na janela da guarita', [acao,'Falar com a Gina']);
    if(resposta===1) return false;
    if(resposta!==0||!viva) return true;
    const abaixar=gina.abaixar, poseAnterior=gina.naHomenagem;
    g.lockPlayer(true);g.setPlayerVisible(false);g.setCompanionVisible(false);
    try{
      abrir(0);filmar(livroFechado);
      await g.say(entregue?'Eu já sei qual é a página e mesmo assim abro com cuidado. Querem ver comigo?':
        'Ela guardou lugar pra todo mundo na ceia. Agora é a vez dela abrir um presente.',entregue?'Gina':'Ari');
      if(!viva)return true;
      g.som('folhear');
      await animar(.85,t=>{const k=suave(t);abrir(k);filmar(livroFechado,livroAberto,k);});
      if(!viva)return true;
      if(!assinado){
        const escolha=await g.ask('O que vamos escrever para a Gina?', ['💌 Pra quem abre a porta','🍽️ Seu lugar na mesa','Escrever depois']);
        if(!viva||escolha<0||escolha>1)return true;
        caneta.visible=true;
        await animar(2.25,t=>escrever(escolha,t));if(!viva)return true;
        caneta.visible=false;
        g.setFlag(MESA,escolha===1);g.setFlag(ASSINADO);
        await g.say(linhas[escolha].join(' ')+' Com carinho, Ari e Renan.', 'Renan');
        if(!viva)return true;
      }
      if(!entregue){
        const entregar=await g.ask('O álbum está assinado pelos dois.', ['🎁 Chamar a Gina','Entregar depois']);
        if(!viva||entregar!==0)return true;
      }
      await animar(.65,t=>filmar(livroAberto,fotografia,suave(t)));if(!viva)return true;
      await g.say('Olha todo mundo espremido na mesma foto! Nem na fila do clube eu consigo juntar essa turma inteira.', 'Gina');
      if(!viva)return true;
      gina.encarar(lugar.x,lugar.z+1.5);gina.abaixar=.32;
      gina.naHomenagem={olhar:0,aceno:.35,contente:.85,falando:true,menosMovimento:pouco};
      if(pouco)gina.abaixarDeUmaVez(.32);
      await animar(.95,t=>{
        const k=suave(t),rosto=gina.cabecaDaGina.getWorldPosition(new T.Vector3());
        filmar(fotografia,vista(rosto,v(.32,.10,1.23)),k);
      });
      if(!viva)return true;
      await g.say(g.flag(MESA)?'Vocês guardaram uma cadeira pra mim? Então hoje eu fecho a guarita a tempo da sobremesa.':
        'Eu abro a porta pra tanta gente… Que gostoso saber que vocês lembraram de quem fica aqui.','Gina');
      if(!viva)return true;
      if(!entregue){
        g.setFlag(PRESENTE_GINA);
        g.unlock({id:'natal-2026-presente-gina',title:'Um lugar para a Gina',place:'Guarita do clube',icon:'📷',
          note:'O álbum da Gina ficou aberto na primeira foto da turma. Na outra página, uma dedicatória de Ari e Renan.'});
        // o próximo é o Jean-Luc, no lago do parque (um save da ordem antiga, com ele já dado, vai direto ao Pelusa)
        if(g.flag(PRESENTE_JEAN_LUC)){
          await g.say('Lembra do Pelusa tentando pegar a neve pelo vidro? Bora voltar pra casa e levar um floco de feltro pra janela da sala? Quero ver a cara dele.', 'Renan');
        }else{
          await g.say('Agora falta o embrulho do lago do Villa Lobos. Bora pegar o ônibus de volta pro parque?', 'Ari');
          if(!viva)return true;
          await g.say('Se o Jean-Luc perguntar, é uma encomenda confidencial.', 'Ari');
        }
      }
      return true;
    }finally{
      if(viva){
        arrumar();gina.naHomenagem=poseAnterior;gina.abaixar=abaixar;gina.pararDeEncarar();
        g.setCameraOmbro(null);g.setPlayerVisible(true);g.setCompanionVisible(true);g.lockPlayer(false);
      }
    }
  };
}
