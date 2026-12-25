import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fracaoVisivel } from './visibilidade.mjs';

const base=new URL(process.env.SMOKE_URL || 'http://127.0.0.1:4173');
if(!['localhost','127.0.0.1'].includes(base.hostname))throw Error('Use a prévia local.');
const pasta=process.argv[2] || '/tmp/natal-neve';
await mkdir(pasta,{recursive:true});
const browser=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try {
  const p=await browser.newPage({viewport:{width:430,height:800},hasTouch:true});
  const erros=[];p.on('pageerror',e=>{erros.push(String(e));console.error(e);});
  async function pronta(){
    await p.waitForFunction(()=>window.jogo?.current && !window.jogo.transitioning);
    await p.evaluate(()=>{const r=window.jogo.renderer;window.renderReal=r.render.bind(r);window.rapido=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};r.render=window.rapido;});
  }
  async function foto(nome){
    await p.evaluate(()=>{window.jogo.renderer.render=window.renderReal;});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await p.screenshot({path:pasta+'/'+nome+'.png'});
    await p.evaluate(()=>{window.jogo.renderer.render=window.rapido;});
  }
  async function usar(rotulo){
    await p.evaluate(rotulo=>{const g=window.jogo,i=g.current.world.interactables.find(i=>i.label===rotulo);if(!i)throw Error(rotulo);g.debugPlace(i.x,i.z);},rotulo);
    await p.waitForFunction(rotulo=>!window.jogo.transitioning && window.jogo.hot?.label===rotulo,rotulo);
    await p.locator('.action-btn').tap();
  }
  const normal=new URL('?semNatal&cena=casa',base),natal=new URL('?natal&cena=casa',base),quintal=new URL('?natal&cena=frente-da-casa',base);
  await p.goto(normal.href);await pronta();
  await p.evaluate(()=>window.jogo.setFlag('controle-do-save'));
  const save=await p.evaluate(()=>localStorage.getItem('aristory.save.v1'));
  await p.goto(natal.href);await pronta();
  assert.ok(await p.evaluate(()=>!window.jogo.current.world.interactables.some(i=>i.id==='natal:cortina')));
  // Um save de quem recebeu o presente na prévia anterior, mas ainda não acendeu a árvore.
  await p.evaluate(()=>window.jogo.setFlag('natal:2026:vestiram-os-presentes'));await p.reload();await pronta();
  assert.ok(await p.evaluate(()=>!window.jogo.current.world.interactables.find(i=>i.id==='natal:cortina').enabled));
  await usar('Acender a árvore');await p.getByRole('button',{name:'🎨 Colorida'}).click();
  await p.locator('.dialogue.show').waitFor();await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.emDialogo();});
  // Recarregar com a árvore já acesa também libera a cortina sem repetir a escolha.
  await p.reload();await pronta();
  await usar('Abrir a cortina com o Pelusa');
  await p.locator('.dialogue.show').waitFor();
  await foto('pelusa-na-janela');
  await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
  await usar('Sair pro jardim');
  await p.waitForFunction(()=>window.jogo.current.def.id==='frente-da-casa'&&!window.jogo.transitioning);
  await p.evaluate(()=>window.jogo.debugPlace(2.7,-.2));
  await p.waitForTimeout(500);await foto('pegadas-no-quintal');
  // A CARTA À VISTA na câmera de sempre: o envelope enfiado na boca de cartas do lado da rua e a estrelinha em cima do
  // pilar — de dentro do jardim e da calçada (antes ele morava na face de dentro do pilar, atrás do muro)
  const medir=async(onde)=>{
    // (o envelope tem a ponta de trás dentro da boca de cartas: ela conta na área dele sozinho e nunca se vê)
    for(const [nome,minimo] of [['convite-da-gina',.75],['sinal-do-correio',.85]]){
      const f=await fracaoVisivel(p,new Function('jogo',`return jogo.scene.getObjectByName('${nome}')`));
      console.log(`  ${nome} (${onde}): ${(f.fracao*100).toFixed(0)}% à vista (${f.vista}/${f.area} px)`);
      assert.ok(f.area>15 && f.fracao>=minimo,`${nome} à vista ${onde}`);
    }
  };
  await medir('do jardim');
  await p.evaluate(()=>window.jogo.debugPlace(1.2,-1.5));await p.waitForTimeout(400);await foto('correio-de-longe');await medir('de longe, no jardim');
  await p.evaluate(()=>window.jogo.debugPlace(2.0,4.3));await p.waitForTimeout(400);await foto('correio-da-calcada');await medir('da calçada');
  await p.evaluate(()=>window.jogo.debugPlace(2.7,2.4));await p.waitForTimeout(400);
  assert.equal(await p.evaluate(()=>window.jogo.hot?.label),'Pegar o convite da Gina','o prompt alcança quem está do lado de dentro, rente ao muro');
  await usar('Pegar o convite da Gina');
  await p.locator('.memorias.show .close').waitFor();
  await foto('convite-da-gina');await p.locator('.memorias .close').click();
  // na primeira leitura, os dois combinam de passar na boutique da Estella
  const fala=async(trecho)=>{
    await p.waitForFunction((t)=>document.querySelector('.dialogue.show .text')?.textContent.includes(t),trecho,{timeout:20000});
    await p.waitForTimeout(900);
  };
  await fala('missão');await foto('depois-do-convite-1');await p.locator('.dialogue.show').click();
  // a primeira semente da bilheteria (docs/NATAL.md §1.8)
  await fala('nem pensou em nada pra ela');await p.locator('.dialogue.show').click();
  await fala('visitar a Estella');await foto('depois-do-convite-2');
  await p.waitForFunction(()=>{const d=document.querySelector('.dialogue.show');if(!d)return true;d.click();return false;},null,{polling:300});
  await p.goto(quintal.href);await pronta();
  assert.ok(await p.evaluate(()=>!window.jogo.scene.getObjectByName('sinal-do-correio').visible),'a estrelinha some depois de lido');
  assert.ok(await p.evaluate(()=>window.jogo.scene.getObjectByName('convite-da-gina').visible),'o envelope fica para o reler');
  await usar('Reler o convite da Gina');
  await p.locator('.memorias.show .close').click();
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('aristory.save.v1.natal-2026')).memories.filter(m=>m.id==='natal-2026-convite').length),1);
  await p.goto(new URL('?natal&cena=quarto',base).href);await pronta();
  assert.ok(await p.evaluate(()=>window.jogo.current.world.interactables.find(i=>i.id==='quarto:pelusa').enabled));
  await p.evaluate(()=>window.jogo.abrirMemoria('convite-ceia-da-gina'));
  assert.equal(await p.locator('.memorias.show h2').textContent(),'Um convite da Gina');
  await p.locator('.memorias .close').click();
  assert.equal(await p.evaluate(()=>localStorage.getItem('aristory.save.v1')),save);
  assert.deepEqual(erros,[]);console.log('Janela, árvore já acesa, saída a pé, correio, releitura e isolamento OK.');
}finally{await browser.close();}
