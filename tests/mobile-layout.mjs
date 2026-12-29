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
    {name:'360x800-portrait',width:360,height:800,mode:'portrait'},
    {name:'390x844-portrait',width:390,height:844,mode:'portrait'},
    {name:'412x915-portrait',width:412,height:915,mode:'portrait'},
    {name:'844x390-landscape',width:844,height:390,mode:'landscape'}
  ];
  const failures=[];
  for(const size of sizes){
    const context=await browser.newContext({viewport:{width:size.width,height:size.height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
    const page=await context.newPage();
    page.on('pageerror',e=>failures.push(size.name+': browser error: '+e.message));
    await page.goto(baseUrl+'/#debug',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>Boolean(window.__game),{timeout:30000});
    await page.evaluate(()=>window.__game.dispatch({type:'START_SHIFT',seed:20261229}));
    await page.waitForSelector('.game-scene .shutter-switch');
    await page.waitForFunction(()=>{const img=document.querySelector('.game-scene img');return Boolean(img&&img.complete&&img.naturalWidth>0);},{timeout:15000});
    const initial=await page.evaluate(()=>window.__game.state().shuttersOpen);
    await page.locator('.shutter-switch').click();
    await page.waitForFunction(before=>window.__game.state().shuttersOpen!==before,initial);
    await page.waitForTimeout(360);
    await page.locator('.shutter-switch').click();
    await page.waitForFunction(before=>window.__game.state().shuttersOpen===before,initial);
    const metrics=await page.evaluate(()=>{
      const box=e=>{if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
      const visible=e=>Boolean(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
      const collisions=els=>{
        const items=els.filter(visible).map(e=>({label:e.getAttribute('aria-label')||e.title||e.className||e.tagName,rect:box(e)})),found=[];
        for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i].rect,b=items[j].rect;if(a&&b&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)found.push(items[i].label+' <> '+items[j].label);}
        return found;
      };
      const header=document.querySelector('.game-header'),hud=document.querySelector('.game-hud'),scene=document.querySelector('.game-scene'),panel=document.querySelector('.game-panel');
      return {
        viewport:{width:innerWidth,height:innerHeight},
        documentWidth:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),
        header:box(header),
        headerSections:collisions([header&&header.querySelector('.game-brand'),header&&header.querySelector('.game-time'),header&&header.querySelector('.game-siren-chip'),hud]),
        hudItems:collisions(Array.from(hud?hud.children:[])),
        panelButtons:collisions(Array.from(panel?panel.querySelectorAll('button'):[])),
        sceneHotspots:collisions(Array.from(scene?scene.querySelectorAll('button.hotspot'):[])),
        scene:box(scene),panel:box(panel),shutterSwitch:box(document.querySelector('.shutter-switch'))
      };
    });
    await page.screenshot({path:outputDir+'/mobile-'+size.name+'.png',fullPage:size.mode==='portrait',animations:'disabled'});
    if(metrics.documentWidth>size.width+1)failures.push(size.name+': horizontal overflow '+metrics.documentWidth+' > '+size.width);
    if(metrics.headerSections.length)failures.push(size.name+': header sections overlap: '+metrics.headerSections.join(', '));
    if(metrics.hudItems.length)failures.push(size.name+': HUD controls overlap: '+metrics.hudItems.join(', '));
    if(metrics.panelButtons.length)failures.push(size.name+': panel buttons overlap: '+metrics.panelButtons.join(', '));
    if(metrics.sceneHotspots.length)failures.push(size.name+': scene touch zones overlap: '+metrics.sceneHotspots.join(', '));
    if(!metrics.shutterSwitch||metrics.shutterSwitch.width<43||metrics.shutterSwitch.height<43)failures.push(size.name+': switch touch target below 44x44 CSS px');
    if(size.mode==='portrait'&&metrics.panel&&metrics.scene&&metrics.panel.top<metrics.scene.bottom-1)failures.push(size.name+': panel overlaps scene vertically');
    if(size.mode==='landscape'&&metrics.panel&&metrics.scene&&metrics.panel.left<metrics.scene.right-1)failures.push(size.name+': panel overlaps scene horizontally');
    console.log(size.name+': '+JSON.stringify(metrics));await context.close();
  }
  if(failures.length){console.error('Mobile layout validation failed:\n'+failures.map(x=>'- '+x).join('\n'));process.exitCode=1;}
  else console.log('Mobile layout validation passed for all four phone viewports.');
}finally{if(browser)await browser.close();server.kill();}
