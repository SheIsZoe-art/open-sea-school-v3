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
        viewport: { width: 375, height: 815 },
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(url);
      await p.evaluate((l) => {
        data.lang = l;
        go("home");
      }, lang);
      await p.locator(".night button").click();
      const results = await p.evaluate(() => {
        const key = "bay-v1-" + data.lang;
        const issues = [];
        const act = (cmd) => {
          const node = document.querySelector('[data-do="' + cmd + '"]');
          if (!node || node.disabled) throw Error("Missing button " + cmd);
          node.click();
          if (document.documentElement.scrollWidth > 375)
            issues.push(cmd + " " + document.documentElement.scrollWidth);
        };
        for (let seed = 0; seed < 9; seed++) {
          delete data.notes[key];
          go("bay");
          act("visit 1");
          data.notes[key].seed = seed;
          go("bay");
          act("check");
          if (data.notes[key].done.length) throw Error("imbalance");
          act("help");
          const product = Bay.target();
          const arm = [1, 2, 3, 4, 5].find(
            (i) => product % i === 0 && product / i <= 5,
          );
          act("set 0 " + product / arm);
          act("set 1 " + arm);
          act("check");
          act("next");
          act("ping 0");
          act("ping 1");
          act("ping 2");
          act("cell 24");
          act("check");
          if (data.notes[key].done.includes(2)) throw Error("bad coordinates");
          act("cell " + Bay.spot());
          act("check");
          act("next");
          act("move 3");
          act("check");
          act("clear");
          const path = Bay.shortest(20);
          if (path.length > 12) throw Error("path");
          path.forEach((d) => act("move " + d));
          act("check");
          act("next");
          act("note 0");
          act("remove");
          Bay.tune().forEach((n) => act("note " + (n + 1)));
          act("check");
          act("next");
          act("note 3");
          act("note 0");
          if (data.notes[key].done.length !== 4) throw Error("no ending");
        }
        const recent = [];

        const oldGo = go;
        go = () => {};
        for (let i = 0; i < 90; i++) {
          surprise(3);
          if (
            currentGame().g !== 3 ||
            recent.slice(-5).includes(currentGame().type)
          )
            throw Error("repeat");
          recent.push(currentGame().type);
        }
        go = oldGo;
        return [...new Set(issues)];
      });
      assert.deepEqual(results, []);
      await p.goto(url + "?v=4#baie");
      await p.reload();
      await p.locator(".reunited button").click();
      assert.deepEqual(errors, []);
      console.log(lang, "9 maps complete, 90 varied draws, persisted song");
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
