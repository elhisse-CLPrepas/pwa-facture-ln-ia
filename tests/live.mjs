import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,writeFile} from 'node:fs/promises';
const url=process.env.LIVE_URL||'https://elhisse-clprepas.github.io/pwa-facture-ln-ia/';
let context;
try{
 context=await chromium.launchPersistentContext('dist/live/chrome-profile-'+Date.now(),{executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,acceptDownloads:true});const browser=context.browser();const page=await context.newPage();const errors=[],failed=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push([r.status(),r.url()]);});context.on('request',r=>{if(!r.url().startsWith(new URL(url).origin)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))external.push(r.url());});
 await page.goto(url);await page.waitForFunction(()=>document.querySelector('#incoming').onchange!==null);
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null&&document.querySelector('#incoming').onchange!==null);
 for(let step=1;step<=5;step++){await page.locator('[data-step-link="'+step+'"]').click();await page.waitForFunction(n=>!document.querySelector('#etape-'+n).hidden,step);assert.equal(await page.locator('.stepPanel:visible').count(),1);}
 await page.locator('[data-step-link="1"]').click();await page.locator('#nextStep').click();await page.waitForURL('**#etape-2');await page.goBack();await page.waitForURL('**#etape-1');
 await page.locator('#incoming').setInputFiles('web/exemples/02-pdf-scan.pdf');await page.waitForFunction(()=>document.querySelectorAll('#documents button').length===1);await page.locator('#documents button').click();await page.waitForURL('**#etape-2');await page.locator('#extractPage').click();await page.waitForURL('**#etape-3',{timeout:120000});
 assert.equal(await page.locator('#receive [name=ref]').inputValue(),'F-102');assert.match(await page.locator('#raw').textContent(),/500,00/);
 await page.locator('#freeze').click();await page.locator('#receive [name=reason]').fill('Contrôle de démonstration sur le site publié.');await page.locator('#receive button').filter({hasText:'Valider la V2'}).click();await page.waitForFunction(()=>document.querySelector('#stats').textContent.includes('600'));
 await page.locator('[data-step-link="5"]').click();const waiting=page.waitForEvent('download');await page.locator('#exportWorkshop').click();const download=await waiting;await mkdir('dist/live',{recursive:true});await download.saveAs('dist/live/ATELIER-FACTURES.zip');
 const cdp=await context.newCDPSession(page);const manifest=await cdp.send('Page.getAppManifest');assert.equal(manifest.errors?.length||0,0);const parsed=JSON.parse(manifest.data);assert.equal(parsed.display,'standalone');assert.equal(new URL(parsed.start_url,manifest.url).href,url);
 const installability=await cdp.send('Page.getInstallabilityErrors');assert.deepEqual(installability.installabilityErrors,[]);
 console.log('En ligne : navigation, OCR, export et critères installation validés.');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>document.querySelector('#incoming').onchange!==null);
 await page.locator('[data-step-link="1"]').click();await page.waitForFunction(()=>document.querySelector('#documents button')!==null);await page.locator('#documents button').click();await page.waitForURL('**#etape-2');await page.locator('#extractPage').click();await page.waitForURL('**#etape-3',{timeout:120000});assert.equal(await page.locator('#receive [name=ref]').inputValue(),'F-102');
 await context.setOffline(false);await page.locator('[data-step-link="5"]').click();await page.screenshot({path:'dist/live/desktop.png'});await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);const footer=await page.locator('.journeyFooter').boundingBox();assert.ok(footer.y+footer.height<=844);await page.screenshot({path:'dist/live/mobile.png'});
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.deepEqual(external,[]);
 const result={url,browser:await browser.version(),navigation:'5 étapes, précédent/suivant, historique',ocr:'F-102 lu en ligne puis hors connexion',export:'ZIP téléchargé',serviceWorker:'actif',manifest:'valide',installabilityErrors:installability.installabilityErrors,externalRequests:external,pageErrors:errors,httpErrors:failed,mobile:'390 px, commandes visibles',physicalInstallation:'non effectuée'};
 await writeFile('dist/live/result.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{await context?.close();}
