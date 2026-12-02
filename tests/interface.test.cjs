const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
test('interface: permissões, checagem, conclusão, ciência e tela pequena',async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve(__dirname,'../prototipo/index.html')).href);
 await page.locator('[data-open="D-002"]').first().click();
 assert.equal(await page.locator('#finish').isDisabled(),true);
 await page.selectOption('#actor','flavia');
 await page.getByRole('button',{name:'Planejamento e tarefas',exact:true}).click();
 assert.equal(await page.locator('#taskForm button').isDisabled(),true);
 assert.equal(await page.locator('#p_who').isDisabled(),true);
 await page.getByRole('button',{name:'Resposta e referências',exact:true}).click();
 await page.fill('#sent','Documento SEI fictício de envio');await page.click('#saveResponse');
 await page.selectOption('#actor','bruno');
 await page.getByRole('button',{name:'Checagem',exact:true}).click();
 assert.equal(await page.locator('#approve').isDisabled(),true);
 await page.click('#acceptChecker');await page.click('#approve');
 await page.selectOption('#actor','rafaela');
 assert.equal(await page.locator('#finish').isEnabled(),true);
 await page.click('#finish');assert.match(await page.locator('#detail').innerText(),/Concluídas/);
 await page.click('#back');await page.locator('[data-open="D-003"]').first().click();
 await page.click('#ack');assert.doesNotMatch(await page.locator('#detail > p').first().innerText(),/Concluídas/);
 await page.selectOption('#actor','flavia');await page.click('#ack');
 assert.match(await page.locator('#detail > p').first().innerText(),/Concluídas/);
 await page.click('#back');await page.setViewportSize({width:390,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:'/tmp/ipem-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
});
