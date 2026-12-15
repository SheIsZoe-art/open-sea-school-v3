const fs = require("node:fs"),
  hash = (b) =>
    require("node:crypto").createHash("sha256").update(b).digest("hex");
const catalog = {};
const classroom = fs.readFileSync(
  "legacy/fr/LA-CLASSE-DU-CAPITAINE-PINCE.html",
  "utf8",
);
const start = classroom.indexOf("const DATA=") + 11;
const families = Object.fromEntries(
  JSON.parse(
    classroom.slice(start, classroom.indexOf("};", start) + 1),
  ).records.map((m) => [m.id, m.p.type]),
);

for (const l of ["fr", "en"]) {
  const path = "legacy/" + l + "/OPEN-SEA-SCHOOL.html";
  let html = fs.readFileSync(path, "utf8");
  const modules = JSON.parse(html.match(/MODULES=(\[.*?\}\]);/s)[1]);
  if (modules.length !== 810 || new Set(modules.map((x) => x.id)).size !== 810)
    throw Error(l);
  catalog[l] = modules.map(
    ({ id, s, g, k, gameSpec, title, lesson, example, activity }) => ({
      id,
      k,
      type: families[id] || gameSpec?.type || "",
      s,
      g,
      title,
      lesson,
      example,
      activity,
    }),
  );
  if (!html.includes("v3Course"))
    html = html.replace(
      /render\(\);\s*<\/script><\/body>/,
      `render();
const v3Course=MODULES.find(m=>m.id===new URLSearchParams(location.search).get('course'));
if(v3Course){state.grade=v3Course.g;startCourse(v3Course.id)}
</script></body>`,
    );
  if (l === "fr")
    html = html
      .replaceAll("Pizza slice ", "Part de pizza ")
      .replaceAll('"topped":"plain"', '"garnie":"nature"')
      .replaceAll("Bucket ${i+1}", "Panier ${i+1}")
      .replaceAll("} of ${p.", "} sur ${p.");
  html = html.replace(
    /render\(\);\s*function campusWelcomeHero/,
    "function campusWelcomeHero",
  );
  if (l === "fr")
    html = html
      .replace(
        /Top (\d+) des (\d+) tranches de pizza égales\./g,
        "Garnis $1 des $2 parts égales de la pizza.",
      )
      .replaceAll("Top ${", "Garnis ${");
  html = html
    .replaceAll("Choisissez-en trois.", "Objectif · ${p.target}")
    .replaceAll("Choose any three.", "Target · ${p.target}");
  const bridge =
    fs.readFileSync("repair.js", "utf8") +
    "\n" +
    fs.readFileSync("board.js", "utf8");
  html = html
    .replace(/<script id="boardBridge">[\s\S]*?<\/script>/, "")
    .replace(
      "</body>",
      () => '<script id="boardBridge">' + bridge + "</script></body>",
    );
  fs.writeFileSync(path, html);
}
const enTeacher = "legacy/en/CAPTAIN-CLAW-CLASSROOM.html";
fs.writeFileSync(
  enTeacher,
  fs
    .readFileSync(enTeacher, "utf8")
    .replace(
      /render\(\);\s*function campusWelcomeHero/,
      "function campusWelcomeHero",
    ),
);
const fr = "legacy/fr/LA-CLASSE-DU-CAPITAINE-PINCE.html";
fs.writeFileSync(
  fr,
  fs
    .readFileSync(fr, "utf8")
    .replaceAll(
      "Top 5 des 8 tranches de pizza égales.",
      "Garnis 5 des 8 parts égales de la pizza.",
    )
    .replaceAll(
      "5/8 signifie 5 a sélectionné des parties égales sur huit.",
      "5/8 signifie que tu prends cinq parts parmi huit parts égales.",
    )
    .replaceAll(
      "Construire un rectangle 3 larges et 1 grand en haut à gauche.",
      "En haut à gauche, forme un rectangle de trois cases de large et une case de haut.",
    ),
);
fs.writeFileSync("catalog.js", "const catalog=" + JSON.stringify(catalog));
console.log("810 × 2");

for (const dir of ["legacy", "legacy/classic", "legacy/preview"]) {
  for (const lang of ["fr", "en"]) {
    for (const file of [
      "OPEN-SEA-SCHOOL.html",
      lang === "fr"
        ? "LA-CLASSE-DU-CAPITAINE-PINCE.html"
        : "CAPTAIN-CLAW-CLASSROOM.html",
    ]) {
      const p = dir + "/" + lang + "/" + file;
      fs.writeFileSync(
        p,
        fs
          .readFileSync(p, "utf8")
          .replace(/const KEY=(['"])(?!oss3-)/g, "const KEY=$1oss3-"),
      );
    }
  }
  const file = dir + "/offline-assets.json",
    assets = JSON.parse(fs.readFileSync(file));
  for (const a of assets.assets) {
    const b = fs.readFileSync(dir + "/" + a.url);
    a.bytes = b.length;
    a.sha256 = hash(b);
  }
  assets.version = hash(JSON.stringify(assets.assets)).slice(0, 16);
  fs.writeFileSync(file, JSON.stringify(assets, null, 2));
  const worker = dir + "/sw.js";
  fs.writeFileSync(
    worker,
    fs
      .readFileSync(worker, "utf8")
      .replace(/const BUILD=.*/, 'const BUILD="' + assets.version + '";')
      .replace(
        /const ASSETS=.*/,
        "const ASSETS=" + JSON.stringify(assets.assets) + ";",
      )
      .replace(/const PREFIX="(?!oss3-)/, 'const PREFIX="oss3-'),
  );
}
