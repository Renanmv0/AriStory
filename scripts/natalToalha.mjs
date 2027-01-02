import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const base = new URL(process.env.SMOKE_URL || 'http://127.0.0.1:4274');
if (!['localhost','127.0.0.1'].includes(base.hostname)) throw Error('Use a prévia local.');
const pasta = process.argv[2] || '/tmp/natal-toalha';
await mkdir(pasta,{recursive:true});
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH??'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try {
  const p = await browser.newPage(process.env.TELA==='pc'?{viewport:{width:1280,height:760}}:{viewport:{width:430,height:800},hasTouch:true});
  const erros=[]; p.on('pageerror', e=>{erros.push(String(e)); console.error(e);});
  async function abrir(query) {
    await p.goto(new URL(query,base).href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.jogo?.current && !window.jogo.transitioning);
    await p.evaluate(()=>{
      const r=window.jogo.renderer;
      window.real=r.render.bind(r); window.leve=(s,c)=>{s.updateMatrixWorld(); c.updateMatrixWorld();}; r.render=window.leve;
    });
  }
  async function foto(nome) {
    await p.evaluate(()=>{window.jogo.renderer.render=window.real;});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await p.screenshot({path:pasta+'/'+nome+'.png'});
    await p.evaluate(()=>{window.jogo.renderer.render=window.leve;});
  }
  async function usar(label) {
    await p.evaluate(label=>{
      const g=window.jogo, it=g.current.world.interactables.find(it=>it.label===label);
      if (!it) throw Error(label);
      g.debugPlace(it.x,it.z);
    },label);
    await p.waitForFunction(label=>window.jogo.hot?.label===label && !window.jogo.transitioning,label);
    // no computador, o E; no celular, o botão de ação
    if (process.env.TELA==='pc') await p.keyboard.press('KeyE'); else await p.locator('.action-btn').tap();
  }
  async function passarAte(texto) {
    await p.waitForFunction(t=>{
      const d=document.querySelector('.dialogue.show');
      if (!d) return false;
      if (d.textContent.includes(t)) return true;
      d.click(); return false;
    },texto);
  }
  async function escolher(nome) {
    await p.waitForFunction(()=>{
      if (document.querySelector('.escolhas.show button')) return true;
      document.querySelector('.dialogue.show')?.click();return false;
    });
    await p.getByRole('button',{name:nome}).click();
  }
  const loja='?natal&cena=lojinha', acao='Bordar a toalha da ceia';
  const flagMotivo='natal:2026:floco-na-toalha', flagPronta='natal:2026:toalha-da-ceia';
  await abrir('?semNatal&cena=lojinha'); await p.evaluate(()=>window.jogo.setFlag('controle-oficial'));
  const save=await p.evaluate(()=>localStorage.getItem('aristory.save.v1'));
  await abrir(loja);
  assert.equal(await p.evaluate(acao=>window.jogo.current.world.interactables.some(i=>i.label===acao),acao),false);
  await p.evaluate(()=>{for(const f of ['vestiram-os-presentes','luzes-acesas','abriu-a-cortina','convite-da-gina'])window.jogo.setFlag('natal:2026:'+f);});
  const antes=await p.evaluate(()=>localStorage.getItem('aristory.save.v1.natal-2026'));
  await abrir('?natal&cena=villa-lobos');
  assert.equal(await p.evaluate(()=>window.jogo.current.world.interactables.some(i=>i.id==='natal:sobremesa')),false);
  assert.ok(await p.evaluate(()=>window.jogo.current.world.interactables.some(i=>i.id==='parque:bilheteria' && i.label==='Guichê')));
  await usar('Buscar a toalha na boutique');
  await p.waitForFunction(()=>window.jogo.current.def.id==='lojinha'&&!window.jogo.transitioning);
  await usar(acao);await escolher('Voltar depois');
  assert.equal(await p.evaluate(flag=>window.jogo.flag(flag),flagPronta),false);
  for (const [motivo,nome] of [[true,'floco'],[false,'estrela']]) {
    if(!motivo){
      await p.evaluate(a=>localStorage.setItem('aristory.save.v1.natal-2026',a),antes);
      await abrir(loja);
      await p.emulateMedia({reducedMotion:'reduce'});
    }
    await usar(acao);await escolher(motivo?'❄️ Um floco da primeira neve':'⭐ A estrela da nossa árvore');
    await passarAte(motivo?'É o floco':'É a estrelinha');
    await foto('toalha-'+nome);
    await passarAte('Prontinho');
    if(motivo)await foto('toalha-enrolada');
    await p.waitForFunction(flag=>{document.querySelector('.dialogue.show')?.click();return window.jogo.flag(flag);},flagPronta);
    await abrir(loja);
    assert.equal(await p.evaluate(flag=>window.jogo.flag(flag),flagMotivo),motivo);
    const ids=await p.evaluate(()=>window.jogo.current.world.interactables.map(i=>i.label));
    assert.ok(ids.includes('Olhar o balcão')&&!ids.includes(acao));
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('aristory.save.v1.natal-2026')).memories.filter(m=>m.id==='natal-2026-toalha').length),1);
    await usar('Voltar pra calçada');
    await p.waitForFunction(()=>window.jogo.current.def.id==='villa-lobos'&&!window.jogo.transitioning);
    const surpresa='Abrir a surpresa do Mano', sobremesa='natal:2026:globo-do-mano';
    if(motivo) {
      await usar(surpresa); await escolher('Decidir depois');
      assert.equal(await p.evaluate(flag=>window.jogo.flag(flag),sobremesa),false);
    }
    await usar(surpresa);
    await passarAte(motivo?'Você fez até o floco':'Olha a estrela');
    await escolher(motivo?'🍓 Morango do Ari':'💛 Maracujá do Renan');
    await passarAte(motivo?'Uma pista de morango':'Ficou parecendo o sol');
    await foto(motivo?'globo-morango':'globo-maracuja');
    await passarAte('Globo de neve pronto!');
    if(motivo)await foto('mano-na-sorveteria');
    await p.waitForFunction(flag=>{document.querySelector('.dialogue.show')?.click();return window.jogo.flag(flag);},sobremesa);
    if(motivo){
      // A sobremesa foi concluída nesta instância do parque: o guichê precisa acordar agora.
      const abrirLaco='Desatar o laço do guichê', imprimir='Imprimir o presente do Cookie';
      const entregue='natal:2026:presente-cookie';
      await usar(abrirLaco);
      await passarAte('O Jean-Luc perguntou'); await foto('maquina-embrulhada');
      await escolher('Deixar para depois');
      // com o passo do Natal esperando, o Cookie só tem o guichê (`eventos/natal/umPromptNoNatal.ts`): volta-se por ele
      await usar(abrirLaco); await passarAte('O Jean-Luc perguntou');
      await escolher('🎀 Puxar a fita dourada');
      // A VIRADA (docs/NATAL.md §1.8): os dois na frente da cabine, a conversa e a decisão de verdade
      await passarAte('Até a máquina do Cookie'); await foto('a-virada-os-dois');
      assert.ok(await p.evaluate(()=>window.jogo.player.object.visible && window.jogo.companionObject.visible),'os dois à vista na virada');
      await passarAte('fosse a nossa vez'); await foto('a-nossa-vez');
      await escolher('Pensar mais um pouco');
      await p.waitForFunction(()=>!window.jogo.camOmbro && !window.jogo.player.locked);
      assert.equal(await p.evaluate(()=>window.jogo.flag('natal:2026:a-nossa-vez')),false);
      assert.ok(await p.evaluate(()=>window.jogo.player.object.visible && window.jogo.companionObject.visible),'pensar depois devolve os dois');
      await abrir('?natal&cena=villa-lobos');
      await usar('Pensar nos presentes'); await escolher('🎁 Um pra cada um!');
      await passarAte('imprime até lista');
      await p.evaluate(()=>document.querySelector('.dialogue.show')?.click()); await p.waitForTimeout(900); await foto('lista-saindo');
      // a lista na tela: os nomes escritos um por um, alternando a letra dos dois
      await p.waitForFunction(()=>{ if(document.querySelector('.memorias.show'))return true; document.querySelector('.dialogue.show')?.click(); return false; },null,{timeout:120000});
      await p.waitForFunction(()=>getComputedStyle(document.querySelector('.memorias')).opacity==='1');
      await p.waitForTimeout(1500); await foto('lista-escrevendo');
      await p.waitForTimeout(6500); await foto('lista-na-tela');
      assert.equal(await p.evaluate(()=>document.fonts.check('31px Caveat') && document.fonts.check('23px Kalam')),true,'as duas letras carregadas');
      assert.equal(await p.evaluate(()=>window.jogo.flag('natal:2026:a-nossa-vez')),false,'a decisão só vale com a lista lida');
      await p.keyboard.press('Escape');
      await passarAte('primeiro nome da lista'); await foto('primeiro-nome');
      await escolher('Guardar para depois');
      await p.waitForFunction(()=>!window.jogo.camOmbro && !window.jogo.player.locked);
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:a-nossa-vez')));
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('aristory.save.v1.natal-2026')).memories.filter(m=>m.id==='natal-2026-a-nossa-vez').length),1);
      await abrir('?natal&cena=villa-lobos');
      await usar(imprimir); await passarAte('O primeiro nome'); await escolher('🎟️ Girar a manivela');
      await passarAte('Para o Cookie'); await foto('bilhete-do-cookie');
      await passarAte('Eu sempre rasgo'); await foto('cookie-de-natal');
      await passarAte('Primeiro nome riscado'); await foto('primeiro-riscado');
      await passarAte('mesinha do lado da sorveteria'); await foto('caminho-da-mesinha');
      await p.waitForFunction(flag=>{document.querySelector('.dialogue.show')?.click();return window.jogo.flag(flag);},entregue);
      // feito o passo do Natal, o Cookie tem um prompt só: a dedicatória mora no menu dele
      await abrir('?natal&cena=villa-lobos'); await usar('Falar com o Cookie'); await escolher('🎟️ Ver a dedicatória do Cookie');
      await passarAte('Deixei o meu'); await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('aristory.save.v1.natal-2026')).memories.filter(m=>m.id==='natal-2026-presente-cookie').length),1);
      await usar('Ajustar a colher do Mano'); await escolher('🍒 Vermelho-cereja'); await escolher('Guardar para depois');
      await abrir('?natal&cena=villa-lobos');
      await usar('Dar a colher ao Mano'); await escolher('🎁 Entregar o presente');
      await passarAte('Uma bola de morango'); await foto('mano-com-a-colher');
      await passarAte('Essa primeira é pra vocês'); await foto('sorvete-servido');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-mano')));
      await usar('Levar um presente pra Estella');
      await p.waitForFunction(()=>window.jogo.current.def.id==='lojinha'&&!window.jogo.transitioning);
      await usar('Preparar o presente da Estella'); await escolher('💗 Coração de goiabada'); await escolher('Entregar depois');
      await abrir(loja); await usar('Dar o porta-agulhas à Estella'); await escolher('🎁 Chamar a Estella');
      await passarAte('Um bolso só'); await foto('bolso-do-biscoito');
      await passarAte('estufa da Josefina fica no clube'); await foto('caminho-da-estufa');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-estella')));
      // (num save em que a estufa já abriu, a porta é a de sempre; a visita de Natal não mexe nessa história)
      await abrir('?natal&cena=clube');const aduboAntes=await p.evaluate(()=>window.jogo.flag('adubo-entregue'));await usar(await p.evaluate(()=>window.jogo.flag('adubo-entregue'))?'Entrar na estufa':'Visitar as mudas de Natal');
      await p.waitForFunction(()=>window.jogo.current.def.id==='estufa'&&!window.jogo.transitioning);
      await usar('Pintar o presente da Josefina');await escolher('🍃 Raminhos de azevinho');await escolher('Deixar para depois');
      await abrir('?natal&cena=estufa');await usar('Entregar as plaquinhas');await escolher('💧 Fazer a primeira rega');
      await passarAte('Vou guardar');await foto('josefina-na-estufa');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-josefina')));
      assert.equal(await p.evaluate(()=>window.jogo.flag('adubo-entregue')),aduboAntes);
      await usar('Voltar pro jardim');
      await p.waitForFunction(()=>window.jogo.current.def.id==='clube'&&!window.jogo.transitioning);
      await usar('Dar o presente do Noel');await escolher('🍑 Pêssego do Ari');await escolher('Deixar para depois');
      await abrir('?natal&cena=clube');await usar('Estrear a coqueteleira');await escolher('🔔 Chacoalhar o presente');
      await passarAte('Um pra cada um');await foto('brinde-do-noel');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-noel')));
      // A cadeira deve receber o presente na mesma visita ao clube.
      await usar('Preparar a boia do Capy');await escolher('🎀 Vermelho-cereja');await escolher('Entregar depois');
      await abrir('?natal&cena=clube');await usar('Inspecionar a boia com o Capy');await escolher('🛟 Mostrar para o Capy');
      await escolher('🎀 Puxar de leve');await passarAte('passou na vistoria');await foto('boia-na-piscina');
      await passarAte('mesa do deque');await foto('caminho-do-deque');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-capy')));
      await usar('Preparar a bandeja do Walter');await escolher('🎁 Sob o guardanapo');await escolher('Deixar para depois');
      await abrir('?natal&cena=clube');await usar('Entregar a bandeja ao Walter');await escolher('🐾 Chamar o Walter');
      await passarAte('orelhas acompanhando');await foto('walter-em-servico');
      await passarAte('guarita do portão');await foto('caminho-da-guarita');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-walter')));
      // O álbum chega à guarita na mesma visita (sem sair do clube depois do Walter).
      await usar('Entregar o álbum da Gina');await escolher('🎄 Preparar o álbum da Gina');
      await escolher('🍽️ Seu lugar na mesa');await escolher('Entregar depois');
      await abrir('?natal&cena=clube');await usar('Entregar o álbum da Gina');await escolher('🎁 Entregar o álbum');await escolher('🎁 Chamar a Gina');
      await passarAte('na mesma foto');await foto('foto-no-album-da-gina');
      await passarAte('embrulho do lago');await foto('caminho-do-lago-depois-da-gina');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-gina')));
      await abrir('?natal&cena=villa-lobos');await usar('Apresentar o embrulho ao fiscal');await escolher('💗 Suspeito de fofura');
      await escolher('Deixar para depois');await abrir('?natal&cena=villa-lobos');await usar('Virar a etiqueta do embrulho');
      await escolher('🏷️ Virar a etiqueta');await passarAte('iniciais bordadas');await foto('capa-do-jean-luc');
      await passarAte('Bora pra casa');await foto('caminho-de-casa');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-jean-luc')));
      await abrir('?natal&cena=casa');await usar('Preparar o floco do Pelusa');await escolher('🧵 Preparar o presente');
      await escolher('🐾 Uma patinha');await escolher('Guardar para depois');await abrir('?natal&cena=casa');
      await usar('Dar o floco ao Pelusa');await escolher('🐾 Mostrar o presente');await escolher('🎀 Balançar o floco');
      await passarAte('Pegou!');await foto('pelusa-pegou-o-floco');
      await passarAte('o último nome da lista');await foto('ultimo-nome-da-lista');
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:presente-pelusa')));
      // a última linha da lista: o saco da turma da escola, do lado da árvore da sala (docs/NATAL.md §1.8)
      await passarAte('mais uma linha');await foto('saco-a-ultima-linha');
      await passarAte('colher da Tia Liz');await foto('saco-enchendo');
      await passarAte('Oito!');await foto('saco-cheio');
      await passarAte('passa aqui pra buscar');await foto('saco-fechado');
      await passarAte('guardou dois lugares');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return window.jogo.flag('natal:2026:saco-da-escola')&&!window.jogo.camOmbro&&!document.querySelector('.dialogue.show')&&!window.jogo.player.locked;},null,{polling:300,timeout:60000});
      assert.ok(await p.evaluate(()=>window.jogo.current.world.interactables.every(i=>i.id!=='natal:saco-da-escola'||!i.enabled)),'o ponto do saco desliga depois de cheio');
      await p.evaluate(()=>window.jogo.setFlag('natal:2026:chegada-do-capy')); // a chegada do Capy tem teste próprio
      await abrir('?natal&cena=villa-lobos');await usar('Ir para a ceia de Natal');await escolher('🎄 Ir para a ceia');
      await p.waitForFunction(()=>window.jogo.current.def.id==='ceia-de-natal'&&!window.jogo.transitioning);
      await usar('Levar o globo até a mesa');await escolher('❄️ Servir o globo');await passarAte('Feliz Natal');await foto('brinde-da-turma');await passarAte('mesa inteira');await foto('brinde-da-lista');
      await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
      assert.ok(await p.evaluate(()=>window.jogo.flag('natal:2026:ceia-servida')));
      assert.ok(await p.evaluate(()=>!window.jogo.player.riding && !window.jogo.parceiro.riding && !window.jogo.naMaoDaCena.size));
    }
    await abrir('?natal&cena=villa-lobos');
    // feita a sobremesa, o Mano tem um prompt só: o rever mora no menu dele
    await usar('Pedir sorvete pro Mano'); await escolher('🍨 Rever a sobremesa da ceia');
    await passarAte(motivo?'calda de morango':'calda de maracujá');
    if(motivo){
      await escolher('🥭 Ver o globo de manga'); await passarAte('Os cubinhos');
      assert.equal(await p.evaluate(()=>window.jogo.flag('natal:2026:calda-de-manga')),false);
    }else{
      await escolher('Voltar ao parque');
    }
    await p.waitForFunction(()=>{document.querySelector('.dialogue.show')?.click();return !window.jogo.camOmbro;});
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('aristory.save.v1.natal-2026')).memories.filter(m=>m.id==='natal-2026-globo').length),1);

  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('aristory.save.v1')),save);
  assert.deepEqual(erros,[]);console.log('Porta do parque, convite obrigatório, adiamento, dois bordados, movimento reduzido, recarga, balcão, sobremesa, bilheteria após o Mano, retomada do embrulho, dedicatória única e save oficial OK.');
} finally {await browser.close();}
