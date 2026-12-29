import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';

const baseUrl='http://127.0.0.1:4173', outputDir='artifacts/mobile-preview';
await mkdir(outputDir,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'ignore'});
let browser;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function waitForServer(){
  const start=Date.now();
  while(Date.now()-start<45000){try{const r=await fetch(baseUrl);if(r.ok)return;}catch{}await wait(400);}
  throw new Error('Vite preview did not start on port 4173');
}
try{
  await waitForServer();browser=await chromium.launch({headless:true});
  const sizes=[
    {name:'360x800-portrait',width:360,height:800,mode:'portrait',touch:true},
    {name:'390x844-portrait',width:390,height:844,mode:'portrait',touch:true},
    {name:'412x915-portrait',width:412,height:915,mode:'portrait',touch:true},
    {name:'844x390-landscape',width:844,height:390,mode:'landscape',touch:true},
    {name:'1280x720-desktop',width:1280,height:720,mode:'desktop',touch:false},
    {name:'1920x1080-desktop',width:1920,height:1080,mode:'desktop',touch:false}
  ];
  const failures=[];
  for(const size of sizes){
    const context=await browser.newContext({
      viewport:{width:size.width,height:size.height},
      deviceScaleFactor:1,isMobile:size.touch,hasTouch:size.touch
    });
    const page=await context.newPage();
    page.on('pageerror',e=>failures.push(size.name+': browser error: '+e.message));
    await page.goto(baseUrl+'/#debug',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>Boolean(window.__game),{timeout:30000});
    await page.evaluate(()=>window.__game.dispatch({type:'START_SHIFT',seed:20261229}));
    await page.waitForSelector('.game-scene .shutter-switch');
    await page.waitForFunction(()=>{const img=document.querySelector('.game-scene img');return Boolean(img&&img.complete&&img.naturalWidth>0);},{timeout:15000});
    // The pharmacist's reference book now opens from the shelf underneath the counter.
    await page.locator('.pharmacist-book-shelf').click();
    await page.waitForFunction(()=>window.__game.state().bookOpen===true,{timeout:5000});
    await page.evaluate(()=>window.__game.dispatch({type:'CLOSE_BOOK'}));
    await page.waitForFunction(()=>window.__game.state().bookOpen===false,{timeout:5000});

    // Confirm the wall switch toggles normally before the emergency begins.
    let open=await page.evaluate(()=>window.__game.state().shuttersOpen);
    if(!open){
      await page.locator('.shutter-switch').click();
      await page.waitForFunction(()=>window.__game.state().shuttersOpen===true);
    }
    await page.locator('.shutter-switch').click();
    await page.waitForFunction(()=>window.__game.state().shuttersOpen===false);
    await page.locator('.shutter-switch').click();
    await page.waitForFunction(()=>window.__game.state().shuttersOpen===true);
    // Save the normal lighting view before the siren pulse for visual review.
    await page.screenshot({
      path:outputDir+'/scene-'+size.name+'.png',
      fullPage:size.mode==='portrait'||size.mode==='desktop',
      animations:'disabled'
    });

    // Advance the actual game clock to its first siren. The warning toast and
    // the entity entering the window are therefore rendered by the real reducer.
    const sirenAt=await page.evaluate(()=>window.__game.state().sirenTimes[0]);
    if(!Number.isFinite(sirenAt))throw new Error(size.name+': no siren time in seeded shift');
    await page.evaluate(t=>window.__game.dispatch({type:'TICK',dt:t+1}),sirenAt);
    await page.waitForFunction(()=>{
      const state=window.__game.state();
      return state.siren==='warning'&&state.toast&&state.toast.title==='СИРЕНА';
    },{timeout:10000});
    const warningSeconds=await page.evaluate(()=>window.__game.state().warningSeconds);
    await page.evaluate(dt=>window.__game.dispatch({type:'TICK',dt}),warningSeconds*0.68);
    await page.waitForFunction(()=>window.__game.state().siren==='warning'&&
      window.__game.state().warningLeft<=window.__game.state().warningSeconds/3,{timeout:10000});
    await page.waitForTimeout(100);

    const metrics=await page.evaluate(()=>{
      const box=e=>{
        if(!e||!e.getClientRects().length)return null;
        const r=e.getBoundingClientRect();
        return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};
      };
      const visible=e=>Boolean(e&&e.getClientRects().length&&
        getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
      const collides=(a,b)=>Boolean(a&&b&&
        Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&
        Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1);
      const collisions=els=>{
        const items=els.filter(visible).map(e=>({
          label:e.getAttribute('aria-label')||e.title||e.className||e.tagName,
          rect:box(e)
        })),found=[];
        for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
          if(collides(items[i].rect,items[j].rect))
            found.push(items[i].label+' <> '+items[j].label);
        }
        return found;
      };
      const header=document.querySelector('.game-header'),hud=document.querySelector('.game-hud');
      const scene=document.querySelector('.game-scene'),panel=document.querySelector('.game-panel');
      const switchElement=document.querySelector('.shutter-switch');
      const switchRect=box(switchElement);
      const pseudo=getComputedStyle(switchElement,'::after');
      const pseudoLeft=parseFloat(pseudo.left)||0, pseudoTop=parseFloat(pseudo.top)||0;
      const pseudoWidth=parseFloat(pseudo.width)||switchRect?.width||0, pseudoHeight=parseFloat(pseudo.height)||switchRect?.height||0;
      const switchTouch={left:switchRect.left+pseudoLeft,top:switchRect.top+pseudoTop,
        right:switchRect.left+pseudoLeft+pseudoWidth,bottom:switchRect.top+pseudoTop+pseudoHeight,
        width:pseudoWidth,height:pseudoHeight};
      const sceneRect=box(scene);
      const rightRackStart=sceneRect.left+sceneRect.width*(201/240);
      const switchLabel=document.querySelector('.shutter-switch-label');
      const cashRegister=document.querySelector('.cash-register-prop');
      const teaCup=document.querySelector('.tea-podstakannik-prop');
      const lowerShelf=document.querySelector('.pharmacist-shelf-prop');
      const shelfBook=document.querySelector('.pharmacist-book-shelf');
      const toast=document.querySelector('.game-scene .anim-toast');
      return {
        viewport:{width:innerWidth,height:innerHeight},
        documentWidth:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),
        headerSections:collisions([
          header&&header.querySelector('.game-brand'),header&&header.querySelector('.game-time'),
          header&&header.querySelector('.game-siren-chip'),hud
        ]),
        hudItems:collisions(Array.from(hud?hud.children:[])),
        panelButtons:collisions(Array.from(panel?panel.querySelectorAll('button'):[])),
        sceneHotspots:collisions(Array.from(scene?scene.querySelectorAll('button.hotspot'):[])),
        scene:box(scene),panel:box(panel),
        shutterSwitch:box(switchElement),
        shutterSwitchTouch:switchTouch,
        rightRackStart,
        cashRegister:box(cashRegister),
        teaCup:box(teaCup),
        lowerShelf:box(lowerShelf),
        shelfBook:box(shelfBook),
        shutterSwitchLabel:box(switchLabel),
        warningToast:box(toast),
        warningToastOverlapsSwitch:collides(box(toast),box(switchElement)),
        warningToastOverlapsSwitchLabel:collides(box(toast),box(switchLabel))
      };
    });

    await page.screenshot({
      path:outputDir+'/alert-'+size.name+'.png',
      fullPage:size.mode==='portrait'||size.mode==='desktop',
      animations:'disabled'
    });
    if(metrics.documentWidth>size.width+1)failures.push(size.name+': horizontal overflow '+metrics.documentWidth+' > '+size.width);
    if(metrics.headerSections.length)failures.push(size.name+': header sections overlap: '+metrics.headerSections.join(', '));
    if(metrics.hudItems.length)failures.push(size.name+': HUD controls overlap: '+metrics.hudItems.join(', '));
    if(metrics.panelButtons.length)failures.push(size.name+': panel buttons overlap: '+metrics.panelButtons.join(', '));
    if(metrics.sceneHotspots.length)failures.push(size.name+': scene touch zones overlap: '+metrics.sceneHotspots.join(', '));
    if(metrics.warningToastOverlapsSwitch)failures.push(size.name+': alarm text covers the shutter switch');
    if(metrics.warningToastOverlapsSwitchLabel)failures.push(size.name+': alarm text covers the shutter switch label');
    if(!metrics.cashRegister)failures.push(size.name+': cash register prop is missing');
    if(!metrics.teaCup)failures.push(size.name+': tea glass and metal podstakannik are missing');
    if(!metrics.lowerShelf||!metrics.shelfBook)failures.push(size.name+': under-counter shelf/book is missing');
    if(metrics.shelfBook&&metrics.scene&&metrics.shelfBook.top<metrics.scene.top+metrics.scene.height*(140/160)-1)
      failures.push(size.name+': pharmacist book is not below the countertop');
    if(size.touch&&metrics.shutterSwitchTouch&&metrics.shutterSwitchTouch.width<43)
      failures.push(size.name+': shutter touch area is smaller than 44 CSS px');
    if(metrics.shutterSwitchTouch&&metrics.rightRackStart&&metrics.shutterSwitchTouch.right>metrics.rightRackStart-1)
      failures.push(size.name+': shutter touch area reaches the right pharmacy rack');
    if(size.mode==='portrait'&&metrics.panel&&metrics.scene&&metrics.panel.top<metrics.scene.bottom-1)
      failures.push(size.name+': panel overlaps scene vertically');
    if(size.mode==='landscape'&&metrics.panel&&metrics.scene&&metrics.panel.left<metrics.scene.right-1)
      failures.push(size.name+': panel overlaps scene horizontally');

    // The alarm is active and the entity is already visible. The switch must
    // remain independently clickable above the alert backdrop.
    await page.locator('.shutter-switch').click({timeout:5000});
    await page.waitForFunction(()=>window.__game.state().shuttersOpen===false,{timeout:5000});
    console.log(size.name+': '+JSON.stringify(metrics));
    await context.close();
  }
  if(failures.length){
    console.error('Alert/switch layout validation failed:\n'+failures.map(x=>'- '+x).join('\n'));
    process.exitCode=1;
  }else{
    console.log('Alert and shutter switch do not overlap at all six tested viewports.');
  }
}finally{
  if(browser)await browser.close();
  server.kill();
}
