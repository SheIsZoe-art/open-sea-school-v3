const solve = `(()=>{let p=courseMission;switch(p.type){case'sort':p.items.forEach(x=>x.zone=x.dest);break;case'distribute':{let k=0;p.items.forEach(x=>x.zone=0);p.counts.forEach((n,i)=>{for(let j=0;j<n;j++)p.items[k++].zone=i+1;});break;}case'order':p.items.sort((a,b)=>a.id-b.id);p.items.forEach(x=>x.zone=1);break;case'tiles':p.cells=p.cells.map((_,i)=>Array.isArray(p.target)?p.target.includes(i):i<p.target);break;case'sliders':p.values=p.controls.map(c=>c[4]);break;case'pairs':p.pairs.forEach((_,i)=>p.links[i]=i);break;case'select':p.chosen=p.items.map((_,i)=>p.correct.includes(i));break;case'route':p.pos=[...p.end];break;case'annotate':p.chosen=p.tokens.map((_,i)=>p.targets.includes(i));break;case'mix':p.values=[...p.target];break;case'pixel':case'mirror':case'pattern':p.grid=[...p.target];break;case'layer':p.values=p.solutionValues?[...p.solutionValues]:p.objects.map(o=>o.y);break;case'poster':p.selected=p.options.map((_,i)=>p.correct.includes(i));break;case'rhythm':p.beats=[...p.target];break;case'melody':p.played=[...p.notes];break;case'program':p.commands=p.planSolution?[...p.planSolution]:[...Array(p.end[0]).fill('RIGHT'),...Array(p.end[1]).fill('UP')];p.pos=[...p.end];p.cursor=p.commands.length;break;case'binary':p.on=p.on.map((_,i)=>!!(p.target&(1<<(p.bits-i-1))));break;case'wordforge':p.entry=p.answer;break;case'bars':p.values=[...p.target];break;case'allocate':p.values=[...p.minimum];break;case'rotation':p.grid=[...p.target];break;case'logic':p.on=p.op==='AND'?[true,true]:[true,false];break;case'debug':p.selected=p.bad;break;default:throw Error('No solver for '+p.type);}})()`;
const { chromium } = require(process.env.PW || "playwright-core");
const assert = require("node:assert/strict");
const url = require("node:url").pathToFileURL(
  require("node:path").resolve("index.html"),
).href;
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const lang of ["fr", "en"]) {
      const p = await b.newPage({
        offline: true,
        viewport: { width: 375, height: 800 },
      });
      p.setDefaultTimeout(4500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.stack));
      await p.goto(url);
      await p.evaluate((l) => {
        data.lang = l;
        go("library");
        $("q").value = "fractions";
        search();
      }, lang);
      await p.locator(".playLink").first().click();
      const f = await (await p.waitForSelector("#board")).contentFrame();
      await f.waitForSelector("#undo");
      assert.equal(await f.evaluate(() => activeCourse.id), "math-3");
      const clickTile = async (i) =>
        f.locator("[data-ctile]").nth(i).dispatchEvent("click");
      await clickTile(0);
      await p.locator(".controls button").last().click();
      await p.waitForFunction(() => document.querySelector("#tutor").open);
      await p.keyboard.press("Escape");
      assert(await f.evaluate(() => courseMission.cells[0]));
      await f.click("#undo");
      assert(!(await f.evaluate(() => courseMission.cells[0])));
      await p.locator(".controls button").nth(2).click();
      await f.waitForFunction(
        () => document.querySelector("#course-hint").offsetWidth === 0,
      );
      await clickTile(0);
      await f.click("#course-check");
      await clickTile(0);
      await f.click("#course-check");
      await f.waitForSelector("#reveal");
      await p.locator(".controls button").nth(1).click();
      await p.waitForFunction(() => playMode === "sprint");
      for (let r = 1; r <= 3; r++) {
        const target = await f.evaluate(() => courseMission.target);
        for (let i = 0; i < target; i++) await clickTile(i);
        await f.click("#course-check");
        await f.waitForSelector("#replay");
        if (r < 3) await f.click("#replay");
      }
      await p.waitForFunction(() => stats(currentGame())[3] === 1);
      await p.reload();
      assert.equal(
        await p.evaluate(
          (l) => stats(catalog[l].find((m) => m.id === "math-3"))[3],
          lang,
        ),
        1,
      );

      await p.evaluate(() =>
        launch(catalog[data.lang].findIndex((x) => x.type === "sort")),
      );
      const sorting = await (await p.waitForSelector("#board")).contentFrame();
      await sorting.waitForSelector("#undo");
      await p.locator(".controls button").nth(3).click();
      await p.waitForFunction(() => playMode === "repair");
      const wrong = await sorting.evaluate(() =>
        courseMission.items.filter((x) => x.zone !== x.dest),
      );
      assert.equal(wrong.length, 1);
      await sorting.locator('[data-cpiece="' + wrong[0].id + '"]').click();
      await sorting.locator('[data-cdest="' + wrong[0].dest + '"]').click();
      await sorting.click("#course-check");
      await sorting.waitForSelector("#replay");
      await p.evaluate(() => launch(0));
      const frame = await (await p.waitForSelector("#board")).contentFrame();
      await frame.waitForSelector("#tools");
      const results = await frame.evaluate(`(()=>{
 const failures=[],families=new Set(),wide=new Set()
 for(const m of MODULES){
 try{
 state.grade=m.g;startCourse(m.id)
 const board=document.querySelector('#course-board')
 if(!board?.childElementCount||board.offsetWidth===0||!document.querySelector('#course-check').offsetWidth)throw Error('missing board')
 families.add(courseMission.type);if(["order","sort","pairs"].includes(courseMission.type)){if(!captainPuzzle(courseMission,(a,b)=>a)||courseCorrect(courseMission)||!coachMove(courseMission,(a,b)=>a,false))throw Error("repair "+courseMission.type)}
 if(document.documentElement.scrollWidth>innerWidth+3)wide.add(courseMission.type);
 ${solve};
 if(!courseCorrect(courseMission))throw Error('solution')
 }catch(e){failures.push([m.id,e.message])}
 }
 return {count:MODULES.length,families:families.size,wide:[...wide],failures}
 })()`);
      console.log(
        lang,
        JSON.stringify(results).slice(0, 600),
        errors.slice(0, 3),
      );
      assert.equal(results.count, 810);
      assert.equal(results.families, 25);
      assert.equal(results.failures.length, 0);
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
