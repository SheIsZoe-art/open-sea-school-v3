const { chromium } = require(process.env.PW || "playwright-core");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [375, 1280]) {
      const p = await b.newPage({
        offline: true,
        viewport: { width, height: 830 },
      });
      p.on("pageerror", (e) => console.log(e.message));
      p.setDefaultTimeout(6000);
      await p.goto(
        require("url").pathToFileURL(require("path").resolve("index.html"))
          .href,
      );
      await p.locator('[data-age="3"]').click();
      await p.locator(".ports button").first().click();
      await p.locator(".playLink").first().click();
      await p.frameLocator("#board").locator("#course-check").waitFor();
      await p.goBack();
      await p.waitForFunction(
        () =>
          page === "library" &&
          $("age").value === "3" &&
          $("sub").value === "math",
      );
      await p.locator(".playLink").last().click();
      await p.locator(".gamebar button").click();
      console.log(
        width,
        await p.evaluate(() => [
          document.activeElement.innerText,
          $("count").textContent,
          document.documentElement.scrollWidth,
        ]),
      );
      if (width < 500) await p.click("#hamburger");
      await p.locator("#links button").first().click();
      await p.locator(".ports").waitFor();
      await p.evaluate(() =>
        Promise.all(Array.from(document.images, (i) => i.decode())),
      );
    }
  } finally {
    await b.close();
  }
})();
