"use strict";
const {chromium}=require(process.env.PLAYWRIGHT_PATH||"playwright"), assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url");
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||"chrome"});const errors=[];
 try{for(const w of [390,1280]){
   const page=await b.newPage({viewport:{width:w,height:880}});
   page.on("pageerror",e=>errors.push(e.message));
   await page.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
   await page.locator('a[href="anniversary-puzzle.html"]').click();
   const bag=page.locator("#bag input"), status=page.locator("#status");
   const checks=page.getByRole("checkbox"),totals=page.locator("#total-rewards");
   assert.equal(await checks.count(),13);assert.equal(await bag.count(),5);
   assert.equal(await page.locator(".picture-line > .reward-list .reward").count(),26);
   await page.locator("img").evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
   async function fill(ns){for(const [i,n] of ns.entries())await bag.nth(i).fill(String(n));}
   await fill([17,4,2,0,0]);assert(await checks.first().isDisabled());
   await bag.first().fill("18");assert(!(await checks.first().isChecked()));await checks.first().check();
   assert.equal(await page.locator(".balance").first().innerText(),"剩余 0");
   assert.match(await totals.innerText(),/玄兵强化石 ×70/);assert.match(await totals.innerText(),/金币 ×688/);
   await bag.first().fill("17");assert.match(await status.innerText(),/库存不足/);
   await checks.first().uncheck();assert.equal(await page.locator(".balance").first().innerText(),"剩余 17");
   await page.locator(".progress-toggle").first().click();await page.locator("#edit-101 input").first().fill("17");
   await bag.first().fill("1");await checks.first().check();
   await page.reload();assert(await checks.first().isChecked());assert.equal(await page.locator(".balance").first().innerText(),"剩余 0");
   await page.locator(".progress-toggle").first().click();await page.getByRole("button",{name:"整张已亮"}).first().click();
   assert(await checks.first().isDisabled());assert(!(await checks.first().isChecked()));assert.match(await totals.innerText(),/尚未选择/);
   await fill([110,93,62,31,16]);
   for(let i=1;i<13;i++)await checks.nth(i).check();
   assert.match(await page.locator("#bonus-state").innerText(),/本次达成/);assert.match(await totals.innerText(),/统帅材料包 ×50/);
   await checks.nth(12).uncheck();assert.doesNotMatch(await totals.innerText(),/统帅材料包/);
   await page.locator("#clear-selection").click();assert.equal(await page.locator(":checked").count(),0);
   assert.match(await page.locator("#complete").innerText(),/1 \/ 13/);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.close();
 }}finally{await b.close();}
 assert.deepEqual(errors,[]);console.log("Manual selection, reward icons, totals, progress and reload on desktop/mobile: OK");
})().catch(e=>{console.error(e);process.exitCode=1;});

