const { chromium } = require(process.env.PW || "playwright-core");
const assert = require("node:assert/strict");
const url = require("node:url").pathToFileURL(
  require("node:path").resolve("index.html"),
).href;
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({
      viewport: { width: 375, height: 800 },
      offline: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.stack));
    await p.goto(url);
    await p.keyboard.press("Tab");
    console.log(await p.evaluate(() => document.activeElement.tagName));
    for (const l of ["fr", "en"]) {
      const result = await p.evaluate((l) => {
        data.lang = l;
        const issues = [];
        for (const m of catalog[l]) {
          const svg = courseThumbnail(m);
          if (
            !svg.includes("<svg") ||
            svg.includes("undefined") ||
            svg.includes("NaN")
          )
            issues.push(m.id);
        }
        for (const name of [
          "home",
          "workshops",
          "library",
          "classroom",
          "studio",
          "quest",
          "comfort",
          "log",
        ]) {
          go(name);
          if (document.documentElement.scrollWidth > 375) issues.push(name);
        }

        go("library");
        for (let g = 0; g < 9; g++)
          for (const subject of subjects.slice(0, 9)) {
            $("age").value = String(g);
            $("sub").value = subject;
            search();
            if (document.querySelectorAll(".playLink").length !== 10)
              issues.push([g, subject]);
          }
        clearFilters();
        for (let i = 0; i < 10; i++) {
          if (list()[i].length !== 14) issues.push(list()[i][0]);
          for (let s = 0; s < 8; s++) {
            lesson(i, s);
            if (document.documentElement.scrollWidth > 375)
              issues.push(i + " overflow " + s);
            if (![4, 5, 7].includes(s)) continue;
            if (s === 7) record().due = Date.now() - 1;
            let t = +model().target;
            if (id === 9) document.querySelector("#lab button").click();
            const buttons = document.querySelectorAll("#lab button");
            if (id === 0 || id === 7)
              for (let k = 0; k < t; k++)
                document.querySelectorAll("#lab button")[k].click();
            else if (id === 6) buttons[t - 1].click();
            else if (model().sentence)
              Array.from(buttons)
                .find((b) => b.textContent === model().sentence[1])
                .click();
            else {
              let input = document.querySelector("#lab input");
              input.value = t;
              input.dispatchEvent(new Event("input"));
            }
            $("verify").click();
            if (!$("verify").disabled) issues.push("check " + id + " " + s);
          }
          if (record().level !== 5) issues.push("progress " + i);
        }
        return issues;
      }, l);
      console.log(l, result);
      assert.deepEqual(result, []);
      await p.goto(
        new URL("legacy/" + l + "/OPEN-SEA-SCHOOL.html?course=math-3", url)
          .href,
      );
      assert.equal(await p.evaluate(() => activeCourse?.id), "math-3");
      await p.goto(url);
    }
    await p.evaluate(async () => {
      data.lang = "fr";
      go("library");
      $("q").value = "fractions";
      search();
      if (!$("results").querySelector("button")) throw Error("recall");
      $("results").querySelector("button:not(.playLink)").click();
      $("free").value = "4/8 = 1/2";
      $("app").querySelector("details button").click();
      if (!scheduled()) throw Error("review");
      go("studio");
      $("front").value = "<img src=x>";
      $("back").value = "&";
      document.querySelector("form button").click();
      if (document.querySelector("#app img") || !data.cards.length)
        throw Error("card");
      await restore(
        new File(
          [JSON.stringify({ courseWins: { "math-3": true } })],
          "v2.json",
        ),
      );
      if (!data.legacy.includes("math-3")) throw Error("import V2");
      go("classroom");
      pick(0);
      if (
        getComputedStyle(document.querySelector(".answer")).display !== "none"
      )
        throw Error("print");
      for (const l of ["fr", "en"]) {
        data.lang = l;
        for (route = 0; route < 8; route++) {
          go("quest");
          for (let j = 0; j < 3; j++) {
            const buttons = document.querySelectorAll("article button");
            buttons[1 - (j % 2)].click();
            if ($("clue").hidden) throw Error("hint");
            buttons[j % 2].click();
          }
          if (data.quests[l + route] !== 3) throw Error("quest");
        }
      }
      lesson(0, 4);
      $("verify").click();
      if (!assisted) throw Error("guidance");
      go("log");
    });
    p.on("dialog", (d) => d.accept());
    await p.evaluate(async () => {
      let file = new File(
        [JSON.stringify({ ...data, version: 3 })],
        "log.json",
      );
      data.cards = [];
      await restore(file);
      if (!data.cards.length) throw Error("V3 import");
    });
    await p.reload();
    assert.equal(await p.evaluate(() => data.cards.length), 1);
    assert.deepEqual(errors, []);
    console.log("Offline Chrome OK");
  } finally {
    await b.close();
  }
})();
