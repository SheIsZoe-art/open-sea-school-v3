const $ = (id) => document.getElementById(id),
  esc = (v) =>
    String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
let data = {
    lang: "fr",
    records: {},
    prefs: {},
    cards: [],
    legacy: [],
    notes: {},
    quests: {},
  },
  id = 0,
  step = 0,
  page = "home",
  selection = [],
  minutes = 15;
try {
  Object.assign(data, JSON.parse(localStorage.getItem("oss3") || "{}"));
} catch {}
const tr = (a, b) => (data.lang === "fr" ? a : b),
  list = () => courses[data.lang],
  course = () => list()[id],
  key = () => data.lang + id;
const btn = (label, action, on) =>
  "<button " +
  (on === undefined ? "" : 'aria-pressed="' + on + '"') +
  ' onclick="' +
  action +
  '">' +
  label +
  "</button>";
function save() {
  try {
    localStorage.setItem("oss3", JSON.stringify(data));
  } catch {
    $("warning").textContent = tr(
      "Stockage indisponible. Exporte le carnet.",
      "Storage unavailable. Export your log.",
    );
  }
}
const record = (i = id) =>
  (data.records[data.lang + i] ??= { level: 0, attempts: 0, errors: 0 });
const levels = () =>
  tr(
    "À découvrir|Découverte|Avec aide|Autonome|Transfert réussi|Consolidée",
    "New|Exploring|Guided|Independent|Applied|Consolidated",
  ).split("|");
const stages = () =>
  tr(
    "Question|Explorer|Comprendre|Corriger Pince|Défi solo|Autre contexte|Créer|Réviser",
    "Question|Explore|Understand|Correct Claw|Solo challenge|Apply|Create|Review",
  ).split("|");
function go(p) {
  page = p;
  render();
}
function lesson(i, s = 0) {
  id = i;
  step = s;
  record().level ||= 1;
  resetLab();
  go("lesson");
}
function render() {
  save();
  document.documentElement.lang = data.lang;
  document.body.className = Object.keys(data.prefs)
    .filter((k) => data.prefs[k])
    .join(" ");
  $("nav").innerHTML =
    btn("⚓ Open Sea School", "go('home')") +
    ["library", "quest", "studio", "classroom", "log", "comfort"]
      .map((p, i) =>
        btn(
          tr(
            ["Cours", "Aventures", "Atelier", "Classe", "Carnet", "Confort"][i],
            ["Courses", "Quests", "Studio", "Class", "Log", "Comfort"][i],
          ),
          "go('" + p + "')",
          page === p,
        ),
      )
      .join("") +
    btn(
      tr("English", "Français"),
      "data.lang=tr('en','fr');resetLab();render()",
    );
  $("app").innerHTML = {
    home,
    lesson: teach,
    library,
    quest,
    studio,
    classroom,
    log,
    comfort,
  }[page]();
  if (page === "library") search();
  $("app").focus();
  window.scrollTo(0, 0);
}
function home() {
  const due = list().findIndex((_, i) => record(i).due <= Date.now());
  return (
    '<section class="hero"><small>OPEN SEA SCHOOL　/　03</small><h1>' +
    tr("L’Archipel des savoirs", "The learning islands") +
    "</h1><p>" +
    tr(
      "Choisis une escale ou pars en mission avec ton équipage.",
      "Choose a port or set sail with your crew.",
    ) +
    "</p>" +
    btn(
      tr("Explorer l’île Émeraude →", "Explore Emerald Island →"),
      "go('quest')",
    ) +
    (due >= 0
      ? btn(
          tr("Réviser · ", "Review · ") + list()[due][0],
          "lesson(" + due + ",7)",
        )
      : "") +
    '</section><div class="row"><h2>' +
    tr("Les dix escales", "Ten ports") +
    "</h2>" +
    btn(tr("Vue liste", "List view"), 'pref("compact")', !!data.prefs.compact) +
    '</div><div class="grid">' +
    list()
      .map(
        ([subject, guide, title], i) =>
          '<button class="island" onclick="lesson(' +
          i +
          ')"><small>' +
          String(i + 1).padStart(2, "0") +
          "　" +
          subject +
          "</small><b>" +
          title +
          "</b><span>" +
          (data.prefs.adult ? "" : guide + " · ") +
          levels()[record(i).level] +
          "</span></button>",
      )
      .join("") +
    "</div><p>" +
    btn(tr("Les 810 cours de la V2 →", "810 V2 courses →"), "go('library')") +
    "</p>"
  );
}
function help() {
  const c = course();
  return (
    '<details ontoggle="if(this.open)assisted=true"><summary>' +
    tr("Un indice ?", "Hint?") +
    "</summary>" +
    c[4] +
    "<details><summary>" +
    tr("Montre-moi", "Show me") +
    "</summary>" +
    c[7] +
    "</details></details>"
  );
}
function teach() {
  const c = course(),
    r = record();
  let body = "";
  if (step === 0)
    body =
      "<h2>" +
      c[3] +
      "</h2><p>" +
      tr(
        "Propose une réponse avant d’explorer.",
        "Make a prediction before exploring.",
      ) +
      "</p>" +
      note("idea");
  if (step === 2)
    body =
      c
        .slice(4, 7)
        .map(
          (v, i) =>
            "<details " +
            (i === 0 ? "open" : "") +
            "><summary>" +
            tr(
              ["En bref", "Autrement", "Aller plus loin"][i],
              ["In brief", "Another way", "Go deeper"][i],
            ) +
            "</summary>" +
            v +
            "</details>",
        )
        .join("") +
      "<blockquote>" +
      c[7] +
      "</blockquote>";
  if (step === 3)
    body =
      "<blockquote>« " +
      c[8] +
      " »</blockquote>" +
      tr("Comment corriger cette erreur ?", "How would you correct this?") +
      note("fix") +
      "<details><summary>" +
      tr("Comparer mon explication", "Compare explanations") +
      "</summary>" +
      c[9] +
      "</details>";
  if (step === 6)
    body =
      "<h2>" +
      (data.prefs.adult ? adultTask() : c[10]) +
      "</h2>" +
      note("make") +
      btn(tr("Créer une carte", "Make a card"), "go('studio')");
  if ([1, 4, 5, 7].includes(step))
    body =
      (step === 7 ? "<p>" + dueText(r) + "</p>" : "") +
      "<h2>" +
      model().prompt +
      "</h2>" +
      (step === 1 ? "<p>" + c[7] + "</p>" : "") +
      '<div id="lab">' +
      diagram() +
      '</div><p role=status id=feedback></p><button class=primary id=verify onclick="check()">' +
      tr("Vérifier", "Check") +
      '</button><button id=again onclick="lesson(id,step)">' +
      tr("Autre essai", "Try again") +
      "</button>" +
      help();
  return (
    "<small>" +
    c[0] +
    (data.prefs.adult ? "" : "　/　" + c[1]) +
    "</small><h1>" +
    c[2] +
    "</h1><div class=steps>" +
    stages()
      .map((v, i) => btn(i + 1 + " " + v, "lesson(id," + i + ")", step === i))
      .join("") +
    "</div><article>" +
    body +
    "</article>" +
    (step ? btn("← " + stages()[step - 1], "lesson(id,step-1)") : "") +
    (step < 7
      ? btn(stages()[step + 1] + " →", "lesson(id,step+1)")
      : btn(tr("Retour au port", "Home"), "go('home')"))
  );
}
function note(k) {
  return (
    "<label>" +
    tr("Mes notes", "My notes") +
    "<textarea maxlength=5000 oninput=\"data.notes[key()+'" +
    k +
    "']=this.value;save()\">" +
    esc(data.notes[key() + k]) +
    "</textarea></label>"
  );
}
function dueText(r) {
  return r.due
    ? tr("Révision à partir du ", "Review from ") +
        new Date(r.due).toLocaleString(data.lang)
    : tr(
        "Réussis le défi solo puis le transfert sans aide pour programmer une révision demain.",
        "Complete solo then apply without help to schedule tomorrow’s review.",
      );
}
function library() {
  return (
    "<h1>" +
    tr("Bibliothèque", "Library") +
    ' · V2</h1><a href="legacy/' +
    data.lang +
    '/index.html">' +
    tr("École, manuels et ateliers V2", "V2 school, guides and workshops") +
    "</a><article><label>" +
    tr("Rechercher", "Search") +
    ' <input id=q type=search oninput=search()></label><select aria-label="Discipline" id=sub onchange=search()><option value="">' +
    tr("Toutes les matières", "All subjects") +
    "</option>" +
    list()
      .slice(0, 9)
      .map((c, i) => "<option value=" + subjects[i] + ">" + c[0] + "</option>")
      .join("") +
    '</select><select id=age aria-label="Age" onchange=search()><option value="">' +
    tr("Tous les âges", "All ages") +
    "</option>" +
    Array.from(
      { length: 9 },
      (_, i) =>
        "<option value=" + i + ">" + (6 + i) + "–" + (7 + i) + "</option>",
    ).join("") +
    "</select><p id=count role=status></p><div id=results></div></article>"
  );
}
function search() {
  const norm = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const rows = catalog[data.lang].filter(
    (m) =>
      (!$("sub").value || m.s === $("sub").value) &&
      (!$("age").value || m.g === $("age").value) &&
      norm(m.title + " " + m.lesson).includes(norm($("q").value)),
  );
  $("count").textContent = rows.length + " / 810";
  $("results").innerHTML = rows
    .map(
      (m) =>
        "<details><summary>" +
        (data.legacy.includes(m.id) ? "✓ " : "") +
        esc(m.title) +
        "</summary><p>" +
        esc(m.lesson) +
        "</p><blockquote>" +
        esc(m.example) +
        "</blockquote><p>" +
        esc(m.activity) +
        "</p>" +
        btn(
          tr("Rappel libre", "Recall practice"),
          "recall(" + catalog[data.lang].indexOf(m) + ")",
        ) +
        ' <a href="legacy/' +
        data.lang +
        "/OPEN-SEA-SCHOOL.html?course=" +
        encodeURIComponent(m.id) +
        '">' +
        tr("Jouer", "Play") +
        '</a> · <a href="legacy/' +
        data.lang +
        "/" +
        tr("LA-CLASSE-DU-CAPITAINE-PINCE", "CAPTAIN-CLAW-CLASSROOM") +
        ".html#" +
        encodeURIComponent(m.id) +
        '">' +
        tr("Professeur", "Tutor") +
        "</a></details>",
    )
    .join("");
}
function comfort() {
  return (
    "<h1>" +
    tr("Mon confort", "My comfort") +
    "</h1><article>" +
    ["large", "contrast", "space", "compact", "quiet", "narrow"]
      .map((k, i) =>
        btn(
          tr(
            [
              "Grands caractères",
              "Contraste élevé",
              "Lecture espacée",
              "Liste",
              "Sans décor",
              "Lignes courtes",
            ][i],
            [
              "Large text",
              "High contrast",
              "Extra spacing",
              "List",
              "Plain view",
              "Short lines",
            ][i],
          ),
          "pref('" + k + "')",
          !!data.prefs[k],
        ),
      )
      .join("") +
    profile() +
    "<p>" +
    tr(
      "Ces réglages concernent la V3. Les sons se jouent à la demande.",
      "These settings apply to V3. Sound is opt-in.",
    ) +
    "</p></article>"
  );
}
function pref(k) {
  data.prefs[k] = !data.prefs[k];
  render();
}
function download(obj, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(obj)], { type: "application/json" }),
  );
  link.download = name + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
function studio() {
  return (
    "<h1>" +
    tr("Chantier naval", "Shipyard") +
    '</h1><article><form onsubmit="addCard(event)"><label>Question<input required maxlength=300 id=front></label><label>' +
    tr("Réponse", "Answer") +
    "<input required maxlength=500 id=back></label><button class=primary>" +
    tr("Créer", "Create") +
    "</button></form>" +
    btn(
      tr("Exporter les cartes", "Export cards"),
      "download({cards:data.cards},'cards')",
    ) +
    fileInput() +
    "</article>" +
    data.cards
      .map(
        ([q, a], i) =>
          "<details><summary>" +
          esc(q) +
          "</summary>" +
          esc(a) +
          btn(
            "× " + tr("Retirer", "Remove"),
            "data.cards.splice(" + i + ",1);render()",
          ) +
          "</details>",
      )
      .join("")
  );
}
function addCard(e) {
  e.preventDefault();
  if ($("front").value.trim() && $("back").value.trim())
    data.cards.push([$("front").value, $("back").value]);
  render();
}
function fileInput() {
  return (
    "<label>" +
    tr("Importer un fichier JSON", "Import JSON") +
    ' <input type=file accept=".json" onchange="restore(this.files[0])"></label><p role=status id=imported></p>'
  );
}
async function restore(f) {
  if (!f) return;
  try {
    if (f.size > 5000000) throw Error();
    const a = JSON.parse(await f.text());
    const cards = a.cards || [];
    if (
      !Array.isArray(cards) ||
      !cards.every(
        (c) =>
          Array.isArray(c) &&
          c.length === 2 &&
          c.every((s) => typeof s === "string" && s.length <= 500),
      )
    )
      throw Error();
    if (a.version === 3) {
      if (
        !["en", "fr"].includes(a.lang) ||
        !Array.isArray(a.legacy) ||
        !confirm(
          tr("Remplacer le carnet V3 actuel ?", "Replace current V3 log?"),
        )
      )
        return;
      const records = {};
      for (const [k, r] of Object.entries(a.records)) {
        if (
          !/^(fr|en)\d$/.test(k) ||
          ![r.level, r.attempts, r.errors].every(Number.isSafeInteger) ||
          r.level < 0 ||
          r.level > 5 ||
          (r.due && !Number.isSafeInteger(r.due))
        )
          throw Error();
        records[k] = r;
      }
      if (
        ![a.notes, a.prefs, a.quests].every(
          (v) => v && typeof v === "object" && !Array.isArray(v),
        ) ||
        !Object.values(a.quests).every(
          (v) => Number.isInteger(v) && v >= 0 && v <= 4,
        )
      )
        throw Error();
      data = {
        version: 3,
        alias: String(a.alias || "").slice(0, 32),
        lang: a.lang,
        records,
        legacy: a.legacy,
        cards,
        notes: a.notes,
        prefs: a.prefs,
        quests: a.quests,
      };
    } else if (a.courseWins || a.scores) {
      data.legacy = [
        ...new Set([
          ...data.legacy,
          ...catalog[data.lang]
            .filter(
              (m) => a.courseWins?.[m.id] === true || a.scores?.[m.id] === 100,
            )
            .map((m) => m.id),
        ]),
      ];
    } else if (cards.length) data.cards.push(...cards);
    else throw Error();
    render();
    $("imported").textContent = tr("Import terminé", "Import complete");
  } catch {
    $("imported").textContent = tr("Fichier non reconnu", "Unrecognised file");
  }
}
function log() {
  return (
    plan() +
    scheduled() +
    "<h1>" +
    tr("Carnet de bord", "Logbook") +
    "</h1><article>" +
    btn(
      tr("Exporter le carnet", "Export log"),
      "download({...data,version:3},'oss3')",
    ) +
    fileInput() +
    "<p>V2 · " +
    data.legacy.length +
    " " +
    tr(
      "victoires importées, visibles dans la bibliothèque.",
      "imported wins shown in the library.",
    ) +
    "</p></article>" +
    list()
      .map((c, i) => {
        const r = record(i);
        return (
          "<details><summary>" +
          c[2] +
          " · " +
          levels()[r.level] +
          "</summary>" +
          r.attempts +
          tr(" essais · ", " attempts · ") +
          r.errors +
          tr(" erreurs", " errors") +
          "<p>" +
          dueText(r) +
          "</p>" +
          ["idea", "fix", "make"]
            .map((k) => "<p>" + esc(data.notes[data.lang + i + k]) + "</p>")
            .join("") +
          btn(
            tr("Continuer", "Continue"),
            "lesson(" + i + "," + (r.due ? 7 : r.solo ? 5 : 4) + ")",
          ) +
          "</details>"
        );
      })
      .join("")
  );
}
function classroom() {
  const items = selection.map((i) => list()[i]);
  return (
    "<h1>" +
    tr("Classe et famille", "Class and family") +
    "</h1><div class=noprint>" +
    [15, 30, 45]
      .map((m) => btn(m + " min", "minutes=" + m + ";render()", m === minutes))
      .join("") +
    "<p>" +
    tr(
      "Choisis les ateliers puis imprime les consignes ou le corrigé.",
      "Choose workshops then print tasks or solutions.",
    ) +
    "</p>" +
    list()
      .map((c, i) => btn(c[0], "pick(" + i + ")", selection.includes(i)))
      .join("") +
    "</div><h2>" +
    minutes +
    " min</h2>" +
    items
      .map(
        (c) =>
          "<article><h2>" +
          c[2] +
          " · " +
          Math.floor(minutes / items.length) +
          " min</h2><p>" +
          c[3] +
          "</p><blockquote>" +
          c[8] +
          "</blockquote><p>" +
          tr(
            "Corrige cette affirmation en binôme.",
            "Correct this statement in pairs.",
          ) +
          "</p><p>" +
          c[10] +
          "</p><div class=answer>" +
          c[9] +
          " " +
          c[7] +
          "</div></article>",
      )
      .join("") +
    (items.length
      ? btn(tr("Fiche", "Worksheet"), "printSheet(false)") +
        btn(tr("Corrigé", "Answers"), "printSheet(true)")
      : "")
  );
}
function pick(i) {
  selection = selection.includes(i)
    ? selection.filter((j) => j !== i)
    : selection.concat(i);
  render();
}
function printSheet(show) {
  document.body.classList.toggle("answers", show);
  window.print();
  document.body.classList.remove("answers");
}
let route = 0;
const adventures = {
  fr: [
    [
      "Île Émeraude",
      "Après la tempête, ramène l’équipage au port.",
      "Sur la carte, le port est à 4 cases de 2 km. Quelle distance parcourir ?|8 km|6 km|Chaque case ajoute deux kilomètres.",
      "Il reste 12 fruits. Réserve un tiers pour demain.|4|3|Partage en trois groupes égaux.",
      "Le vent tombe. Quel message envoyer ?|Where are the boats?|Where is the boats?|Boats est pluriel.",
      "Le port répond. Le bateau de secours arrive à la tombée du jour.",
    ],
    [
      "Le phare silencieux",
      "Répare le signal du phare.",
      "Une lampe coûte 6 jetons. Avec 15, combien restera-t-il après deux achats ?|3|9|Il faut payer les deux lampes.",
      "Le robot doit avancer de 12 cases par sauts de 3.|4 sauts|9 sauts|Compte 3, 6, 9, 12.",
      "Le code est son, silence, son, silence. Combien de temps pour deux cycles ?|8|4|Chaque cycle prend quatre temps.",
      "Deux lumières répondent dans la nuit. La passe est libre.",
    ],
  ],
  en: [
    [
      "Emerald Island",
      "Bring the crew home after the storm.",
      "Four squares at two kilometres each. How far? |8 km|6 km|Each square adds two kilometres.",
      "Save a third of twelve fruits.|4|3|Make three equal groups.",
      "Radio for help.|Where are the boats?|Where is the boats?|Boats is plural.",
      "The rescue boat arrives at dusk.",
    ],
    [
      "Silent lighthouse",
      "Restore the signal.",
      "Buy two lamps at six tokens each with fifteen. What remains?|3|9|Pay for both lamps.",
      "Travel twelve squares in jumps of three.|4 jumps|9 jumps|Count 3, 6, 9, 12.",
      "Sound, rest, sound, rest. Beats in two cycles?|8|4|Each cycle takes four beats.",
      "Two lights answer. The channel is clear.",
    ],
  ],
};
function quest() {
  const all = adventures[data.lang],
    a = all[route],
    k = data.lang + route,
    i = data.quests[k] || 0;
  let s =
    all
      .map((v, j) => btn(v[0], "route=" + j + ";render()", route === j))
      .join("") +
    "<section class=hero><h1>" +
    a[0] +
    "</h1>" +
    a[1] +
    "</section><article>";
  if (i >= 3)
    return (
      s +
      a[5] +
      btn(tr("Rejouer", "Replay"), "data.quests['" + k + "']=0;render()") +
      "</article>"
    );
  const [q, right, wrong, hint] = a[2 + i].split("|");
  return (
    s +
    "<small>" +
    tr(
      "En duo, passez l’écran à chaque étape.",
      "In pairs, swap after each step.",
    ) +
    "</small><h2>" +
    (i + 1) +
    "/3 · " +
    q +
    "</h2>" +
    [i % 2, 1 - (i % 2)]
      .map((j) =>
        btn(
          j ? wrong : right,
          j
            ? "$('clue').hidden=false"
            : "data.quests['" + k + "']=" + (i + 1) + ";render()",
        ),
      )
      .join("") +
    "<p role=status hidden id=clue>" +
    hint +
    "</p></article>"
  );
}
