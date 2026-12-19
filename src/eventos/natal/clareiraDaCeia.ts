import * as T from 'three';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { fundir, fundirComoFundo } from '../../world/fundir';
import { arcoDeEntrada, cercaDeNatal, type TrechoDeCerca } from '../../world/natal/cercaDeNatal';
import { bengalaGigante, lampiaoDaCeia, mantaNoTronco, renaDeLuz, trenoDeNatal } from '../../world/natal/enfeitesDaCeia';
import { BARRAQUINHA, BarraquinhaDeNatal } from '../../world/natal/barraquinhaDeNatal';
import { animarFogueira, fogueiraDeChao } from '../../world/moveisDeUsar';
import { troncoCaido } from '../../world/acampamento';
import { bonecoDeNeve } from '../../world/pracaDeGelo';
import { FerrisWheel } from '../../world/ferrisWheel';
import { arvore } from '../../world/arvores';
import { estrela } from '../../world/uniformeDosGatitos';
import { texturaDePlaca } from '../../world/moveisDaBoutique';
import { bola,caixa,fio,peca,mesaLateral,VELAS_DA_MESA,PONTA_DA_MESA_ANDOU } from './mesaDaCeia';
import { nevar } from './neve';
import { PALETTE as P } from '../../palette';
import { flat, luzNoChao, sombraDaNoite } from '../../core/materials';
import { CeuDaClareira, NOITE, type MomentoDoCeu } from '../../world/noite';

const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
export function letreiroCeia(texto:string){
  const t=texturaDePlaca('ceia-placa-'+texto,640,144,(c,l,a)=>{
    c.fillStyle='#2d5049';c.fillRect(0,0,l,a);c.strokeStyle='#dcb47c';c.lineWidth=3;c.strokeRect(7,7,l-14,a-14);
    c.fillStyle='#fff2ca';c.font='italic bold 64px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(texto,l/2,a/2,l-35);
  });
  const m=new T.Mesh(new T.PlaneGeometry(1.48,.333),new T.MeshBasicMaterial({map:t}));return m;
}
/**
 * A NOITE DA CEIA (pedido do Renan, 2026-12-04: "a ceia de natal normalmente se faz mais à noite"): a noite da
 * clareira (`world/noite.ts`) com o luar vindo do lado da câmera, como na festa de Halloween — de trás, a frente da
 * mesa e da turma ficaria na sombra. Quem ilumina é luz PINTADA: as lanternas, as velas e as luzinhas, com os halos
 * e as poças no chão (`pocas`). Nenhuma luz nova no motor.
 */
export const NOITE_DA_CEIA: MomentoDoCeu = {
  ...NOITE, alto: P.ceiaNoiteAlto, baixo: P.ceiaNoiteBaixo, ambiente: P.luzDaNoiteDaCeia, forcaAmbiente: 1.0,
  sol: P.luzDaFestaDaCeia, forcaSol: 1.0, dirSol: [13, 20, 11],
};
/** O céu de meia-noite: a cúpula da clareira com a lua por cima da roda e as estrelas no céu inteiro. */
function ceuDaNoite(w:WorldBuilder){
  const ceu=new CeuDaClareira(62,340);ceu.aplicar(NOITE_DA_CEIA);
  ceu.group.name='ceu-da-ceia';ceu.group.position.set(0,0,-2);
  // só nas tomadas de câmera de cena: a isométrica olha o chão, e a lua e as estrelas da cúpula cairiam em cima dele
  w.add(ceu.group);w.onUpdate(dt=>{ceu.visivel=w.game.emCameraDeCena();ceu.update(dt);});
}
/** O escuro da noite na neve: limpo no miolo da festa (a mesa em z≈−1) e escurecendo para fora, até o fim do chão. */
function escuroEmVolta(w:WorldBuilder){
  const geo=new T.PlaneGeometry(140,140);geo.rotateX(-Math.PI/2);
  const m=new T.Mesh(geo,sombraDaNoite(P.escuroDaNoiteDaCeia,.7,8.5/70,17/70));
  m.name='escuro-da-noite';m.position.set(0,.02,-1);m.renderOrder=1;m.userData.semSombra=true;
  w.root.add(m);
}
/**
 * A CERCA, O ARCO E OS ENFEITES NA NEVE (a etapa 2 da ceia viva, NATAL.md §1.5): a cerca de fazenda com o pisca
 * contornando a festa logo fora de onde se anda, o arco "Feliz Natal!" no caminho das lanternas (a moto do Capy passa
 * por baixo dele) e, na neve escura entre a cerca e os pinheiros, o trenó, as bengalas, as renas de luz, os lampiões
 * e os bonecos de neve. O que é enfeite é FUNDO: um grupo por pedaço do mapa, cada um juntado por material.
 */
export const CERCA_DA_CEIA={frente:6.8,lado:8.6,fundo:-8.6,meioDoArco:1.9,altoDoArco:2.6};
function cercaEEnfeites(w:WorldBuilder,luzes:[number,number,number,number,number][]){
  const {frente:F,lado:L,fundo:B,meioDoArco:A}=CERCA_DA_CEIA,chanfro=1.6;
  // a quina de trás à esquerda é chanfrada: o pinheiro grande (−8,6; −9,5) fica fora da linha
  const trechos:TrechoDeCerca[]=[[-L,F,-A-.22,F],[A+.22,F,L,F],[L,F,L,B],[L,B,-L+chanfro,B],[-L+chanfro,B,-L,B+chanfro],[-L,B+chanfro,-L,F]];
  const cerca=cercaDeNatal(trechos,[0,-1]);w.add(cerca.group);
  // a placa tem as duas faces: a de fora para quem chega, a de dentro para quem está na festa (e a câmera da chegada)
  const placa=new T.Group(),frente=letreiroCeia('Feliz Natal!'),verso=letreiroCeia('Feliz Natal!');
  frente.position.z=.012;verso.position.z=-.012;verso.rotation.y=Math.PI;placa.add(frente,verso);
  const arco=arcoDeEntrada(A*2,CERCA_DA_CEIA.altoDoArco,placa);arco.group.position.set(0,0,F);w.add(arco.group);
  w.onUpdate(dt=>{cerca.update(dt);arco.update(dt);});
  w.aoDesmontar(()=>{cerca.dispose();arco.dispose();for(const m of [frente,verso]){m.material.dispose();m.geometry.dispose();}});
  const regiao=(nome:string,pecas:[T.Object3D,number,number,number][])=>{
    const r=new T.Group();r.name=nome;
    for(const [p,x,z,giro] of pecas){p.position.set(x,0,z);p.rotation.y=giro;r.add(p);}
    const nomes=pecas.map(([p])=>p.name||String(p.userData.peca));
    w.add(fundirComoFundo(r));r.userData.enfeites=nomes;
  };
  // As câmeras da chegada do Capy mandam no lugar de cada um: à direita do arco, nada entre x 0,5 e 4,3 (é por onde
  // corre a 'lado', olhando a moto); à esquerda, nada no corredor do 'voo' e do 'saindo' (de x −1,7 em z 10 até o
  // montinho em (−5; 3)) — o lampião e a bengala de lá tapavam o Capy voando. E o da esquerda fica do LADO do trenó:
  // na frente dele (onde a dupla posa para a foto, `coisasDaCeia.ts`), ele cortava a foto ao meio.
  const lampioes:[number,number][]=[[-6.1,7.05],[4.4,7.3],[-L-.55,F+.5],[L+.55,F+.5]];
  for(const [x,z] of lampioes)luzes.push([x,.012,z,1.35,.5]);
  regiao('enfeites-da-frente-esquerda',[
    [trenoDeNatal(),-5.4,8.5,-.62],[bengalaGigante(1.75),-6.95,7.4,-.2],
    [lampiaoDaCeia(),...lampioes[0],0],[lampiaoDaCeia(),...lampioes[2],0],
  ]);
  regiao('enfeites-da-frente-direita',[
    [bengalaGigante(1.6),5.25,7.6,Math.PI+.2],[lampiaoDaCeia(),...lampioes[1],0],[lampiaoDaCeia(),...lampioes[3],0],
    [bonecoDeNeve(.9),6.3,8.5,.55],
  ]);
  regiao('enfeites-da-direita',[[renaDeLuz(),9.8,-1.7,Math.PI*.82],[renaDeLuz(true),10.3,-3.5,Math.PI*1.08]]);
  regiao('enfeites-da-esquerda',[[bonecoDeNeve(.95),-10.2,-.9,1.1]]);
  // a luz fria das renas na neve, fraquinha
  luzes.push([9.8,.012,-1.7,1.1,.18],[10.3,.012,-3.5,1.1,.18]);
}
/**
 * A FEIRINHA DA CEIA (a etapa 3, `docs/NATAL.md` §1.5): as duas barraquinhas de Natal e a fogueira com os troncos.
 * Os lugares respeitam a câmera de sempre (a peça alta esconde ~1,5× a altura dela de chão atrás, na diagonal): a de
 * doces à direita, longe da diagonal da Dona Preguiça e do Pelusa; a de chocolate à esquerda (o que ela tapa fica
 * fora da festa); e as duas viradas para a mesa no máximo meia volta de rádio (de frente para +Z, a frente que a
 * câmera vê). A fogueira fica na frente-direita, à direita do corredor da câmera 'lado' da chegada do Capy (x até
 * 4,3), e os troncos em roda dela, abertos para o lado da câmera.
 */
export const FEIRA_DA_CEIA={
  doces:{x:6.9,z:1.0,giro:.2},
  chocolate:{x:-6.9,z:.2,giro:.45},
  fogueira:{x:5.6,z:4.6},
  /** os troncos de sentar: [x, z, giro]; o primeiro (o de trás-esquerda, de frente para a câmera) é o da dupla */
  troncos:[[4.91,3.68,.6435,1.25],[4.48,4.88,-1.33,1.05],[6.23,3.65,-.585,1.05]] as [number,number,number,number][],
  /** o lugar do boneco de neve que a dupla faz */
  boneco:{x:4.9,z:1.6},
} as const;
/** um ponto no quadro de uma barraquinha (local → mundo) */
export function naBarraquinha(qual:'doces'|'chocolate',x:number,z:number){
  const b=FEIRA_DA_CEIA[qual],c=Math.cos(b.giro),s=Math.sin(b.giro);
  return {x:b.x+x*c+z*s,z:b.z-x*s+z*c};
}
function feiraDaCeia(w:WorldBuilder,luzes:[number,number,number,number,number][]){
  const pecas:BarraquinhaDeNatal[]=[];
  for(const tipo of ['doces','chocolate'] as const){
    const b=new BarraquinhaDeNatal(tipo),o=FEIRA_DA_CEIA[tipo];
    b.group.position.set(o.x,0,o.z);b.group.rotation.y=o.giro;
    w.add(fundir(b.group));pecas.push(b);
    // o colisor: a barraca inteira, do esteio de trás até a frente do balcão
    const meio=naBarraquinha(tipo,0,-.06);w.blockBox(meio.x,meio.z,BARRAQUINHA.largura/2+.08,.5,o.giro);
    // a poça morna da lâmpada no chão na frente do balcão
    const p=naBarraquinha(tipo,0,.75);luzes.push([p.x,.012,p.z,1.5,.42]);
  }
  w.onUpdate(dt=>{for(const b of pecas)b.update(dt);});
  w.aoDesmontar(()=>{for(const b of pecas)b.dispose();});
  // a fogueira: a do quintal (as línguas tremendo, as faíscas, o halo e a poça dela), com os troncos e as mantas
  const f=FEIRA_DA_CEIA.fogueira,fogo=fogueiraDeChao();
  // os dois toquinhos da fogueira do quintal saem: aqui quem senta é o tronco
  fogo.children.filter(c=>Math.abs(Math.abs(c.position.x)-.88)<.01&&Math.abs(c.position.z)<.01).forEach(c=>c.removeFromParent());
  fogo.position.set(f.x,0,f.z);w.add(fogo);w.blockCircle(f.x,f.z,.62);
  w.onUpdate((_dt,t)=>animarFogueira(fogo,t));
  luzes.push([f.x,.012,f.z,2.6,.32]);
  const bancos=new T.Group();bancos.name='bancos-da-fogueira';
  FEIRA_DA_CEIA.troncos.forEach(([x,z,giro,comprido],i)=>{
    const banco=new T.Group();banco.position.set(x,0,z);banco.rotation.y=giro;
    banco.add(troncoCaido(comprido,.2));
    if(i!==2){const manta=mantaNoTronco(.2,.6);manta.position.x=i===0?.18:-.2;banco.add(manta);}
    bancos.add(banco);w.blockBox(x,z,comprido/2+.02,.24,giro);
  });
  w.add(fundir(bancos));
}
/**
 * AS POÇAS DE LUZ no chão de neve (e na toalha): a mancha morna debaixo de cada lanterna, de cada vela e ao longo dos
 * varais — um lote só (`luzNoChao` em instância), a força de cada uma na cor da cópia (a cor é somada).
 */
function pocas(w:WorldBuilder,lista:[x:number,y:number,z:number,raio:number,forca:number][]){
  const geo=new T.PlaneGeometry(2,2);geo.rotateX(-Math.PI/2);
  const lote=new T.InstancedMesh(geo,luzNoChao(P.luzDasLanternas,1),lista.length);
  lote.name='pocas-de-luz-da-ceia';lote.renderOrder=2;lote.userData.semSombra=true;
  const m=new T.Matrix4(),cor=new T.Color();
  lista.forEach(([x,y,z,r,k],i)=>{m.makeScale(r,1,r).setPosition(x,y,z);lote.setMatrixAt(i,m);lote.setColorAt(i,cor.setScalar(k));});
  lote.instanceMatrix.needsUpdate=true;lote.computeBoundingSphere();
  w.root.add(lote);
}
/** uma lâmpada acesa: `flat`, para brilhar no escuro (o toon apaga de noite) */
function lampada(p:T.Group,geo:T.BufferGeometry,cor:number,x:number,y:number,z:number){
  const m=new T.Mesh(geo,flat(cor));m.position.set(x,y,z);p.add(m);return m;
}
function halos(w:WorldBuilder,pontos:number[],tamanho=.53,pai:T.Object3D=w.root){
  const tela=document.createElement('canvas');tela.width=tela.height=64;
  const c=tela.getContext('2d')!,grad=c.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'rgba(255,235,180,.88)');grad.addColorStop(.24,'rgba(255,203,132,.42)');
  grad.addColorStop(.55,'rgba(255,174,100,.15)');grad.addColorStop(1,'rgba(255,174,100,0)');
  c.fillStyle=grad;c.fillRect(0,0,64,64);
  const mapa=new T.CanvasTexture(tela);mapa.colorSpace=T.SRGBColorSpace;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
  const mat=new T.PointsMaterial({map:mapa,size:tamanho,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const luzes=new T.Points(geo,mat);luzes.renderOrder=2;pai.add(luzes);
  return luzes;
  w.aoDesmontar(()=>{geo.dispose();mapa.dispose();mat.dispose();});
}
export function clareira(w:WorldBuilder){
  ceuDaNoite(w);const luzinhas:number[]=[],miudas:number[]=[];
  const luzes:[number,number,number,number,number][]=[];
  const bulbo=new T.SphereGeometry(1,14,10);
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
        lampada(decor,bulbo,[0xffcd75,0xffdbb4,0xed9b8b][i%3],x,y-.135,z).scale.set(.047,.076,.047);
        // a luz do varal no chão: larga e fraca (a lâmpada está a quase 4 m)
        if(i%4===1)luzes.push([x,.012,z+.35,1.55,.20]);
      }
    }
    fio(decor,cabo,.015,0x785f47);
  }
  // A árvore da festa tem fitas, neve nos andares e bolas nos cachos.
  // (a 6,45 da linha do meio: a 5,5 a primeira cadeira de cada mesa de trás ficava dentro do pinheiro)
  // Só a da esquerda: no lugar da da direita mora a ÁRVORE DOS DESEJOS, com as cartinhas da turma (`desejosNaCeia.ts`).
  for(const lado of [-1]){
    // a ÁRVORE DO NOEL (a da esquerda) é um grupo próprio, com a origem no pé: é por ela que ele entra na noite dos
    // presentes, entalado nos galhos, e ela BALANÇA inteira (`eventos/natal/entradaDoNoel.ts`); as luzinhas dela têm o
    // próprio lote de halos, que balança junto, e a estrela mora num grupo com nome (ela pisca no show)
    const doNoel=lado<0,x=doNoel?0:lado*6.45,z=doNoel?0:-3.65;
    const pai=doNoel?new T.Group():decor,brilhos:number[]=doNoel?[]:miudas;
    if(doNoel){pai.name='arvore-do-noel';pai.position.set(-6.45,0,-3.65);decor.add(pai);}
    for(let j=0;j<4;j++){
      const r=1.04-j*.19,h=1.12-j*.12,y=.84+j*.55;
      peca(pai,new T.ConeGeometry(r,h,12),j%2?0x39725d:0x285848,x,y,z);
      peca(pai,new T.ConeGeometry(r*.68,h*.7,12),0xe4ebdf,x,y+h*.16+.018,z);
      for(let i=0;i<10;i++){
        const a=i*.628+j;bola(pai,x+r*.86*Math.cos(a),y-h*.35,z+r*.86*Math.sin(a),.071,.084,.071,[0xcf6770,0xf1c174,0x82bbb4][i%3]);
      }
    }
    const e=estrela(.23,0xffd474);e.position.set(x,2.99,z);
    if(doNoel){const topo=new T.Group();topo.name='estrela-da-arvore-do-noel';topo.position.set(x,2.99,z);e.position.set(0,0,0);topo.add(e);pai.add(topo);}
    else decor.add(e);
    brilhos.push(x,2.99,z+.03);
    // o pisca da árvore: uma espiral de luzinhas acesas da saia até a estrela
    for(let i=0;i<34;i++){
      const k=i/33,y=.62+k*2.05,r=(1.08-k*.86)*.93,a=k*Math.PI*7.2+lado;
      const px=x+r*Math.cos(a),pz=z+r*Math.sin(a);
      lampada(pai,bulbo,[P.luzinhaQuente,P.luzinhaRosa,P.luzinhaAgua][i%3],px,y,pz).scale.setScalar(.032);
      if(Math.sin(a)>-.35)brilhos.push(px,y,pz);
    }
    if(doNoel){const h=halos(w,brilhos,.22,pai);h.name='halos-da-arvore-do-noel';}
    luzes.push([lado*6.45,.012,-3.65,1.9,.30]);
  }
  // Pacotes com alças, fitas cruzadas e laços de duas voltas sob o pinheiro (o da árvore dos desejos tem a caixinha).
  for(const lado of [-1])for(let i=0;i<5;i++){
    const x=lado*(5.67+(i%3)*.40),z=-2.86-Math.floor(i/3)*.35,h=.22+(i%3)*.10;
    const cor=[0xad4e5e,0x568b83,0xce9667][i%3];
    caixa(decor,x,h/2,z,.38,h,.32,cor);
    caixa(decor,x,h+.012,z,.405,.044,.345,cor);
    caixa(decor,x,h*.5+.024,z,.052,h+.052,.353,0xebc890);
    caixa(decor,x,h+.039,z,.409,.012,.048,0xebc890);
    for(const s of [-1,1])fio(decor,[v(x,h+.048,z),v(x+s*.061,h+.121,z),v(x+s*.092,h+.09,z+.012),v(x,h+.048,z)],.012,0xfad1a0);
  }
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
      lampada(decor,new T.BoxGeometry(.15,.23,.15),P.vidroDaLanterna,x,.23,z);luzinhas.push(x,.26,z+.08);
      luzes.push([x,.012,z,.95,.55]);
      peca(decor,new T.ConeGeometry(.18,.12,4),0x356257,x,.406,z).rotation.y=Math.PI/4;
      for(const a of [-1,1])for(const b of [-1,1])caixa(decor,x+a*.08,.23,z+b*.08,.013,.24,.013,0x6b584a);
    }
  }
  // as velas da mesa principal (`mesaDaCeia.ts`): o halo na chama e a luz na toalha
  for(const x of VELAS_DA_MESA){miudas.push(x,1.03,-.30);luzes.push([x,.85,-.30,.55,.40]);}
  halos(w,luzinhas);halos(w,miudas,.22);
  cercaEEnfeites(w,luzes);feiraDaCeia(w,luzes);
  escuroEmVolta(w);pocas(w,luzes);
  // Pegadinhas do Pelusa levam do caminho de lanternas até a almofada.
  for(let i=0;i<14;i++){
    const t=i/13,x=.34+(3.42+PONTA_DA_MESA_ANDOU)*t+.10*Math.sin(i*2.1),z=5.7-5.25*t+.29*Math.sin(t*Math.PI*2);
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
