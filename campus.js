// Artwork from the original bilingual V2 campus by KETH / BEKW-code.
let ageChoice = "",
  offset = 0;
const art = (name, cls = "") =>
  '<img alt="" class="drawing ' +
  cls +
  '" src="art/' +
  data.lang +
  "-" +
  name +
  '.svg">';
const shortTitle = (m) =>
  m.title.replace(/^[^:]+:\s*/, "").replace(/\s*·\s*\d+.*$/, "");
const ages = (g) => g + 6 + "–" + (g + 7) + tr(" ans", " yrs");
function menu() {
  const entries = [
    ["home", "⚓", "Mon campus", "Campus"],
    ["bay", "🐋", "Le chant de la baie", "Song of the bay"],
    ["library", "📚", "Tous les cours", "All courses"],
    ["workshops", "🐚", "Les dix escales", "Ten workshops"],
    ["quest", "🗺️", "Aventures", "Quests"],
    ["studio", "🎨", "Mon atelier", "Studio"],
    ["log", "📖", "Mon carnet", "My log"],
    ["classroom", "✏️", "Classe et famille", "Class and family"],
    ["comfort", "☀️", "Mon confort", "My comfort"],
  ];
  const current =
    page === "game" ? "library" : page === "lesson" ? "workshops" : page;
  return (
    '<button class="brand" onclick="go(\'home\')">' +
    art("captain") +
    "<span>Open Sea School<small>" +
    tr("L’école du grand large", "School of the open sea") +
    '</small></span></button><button id="hamburger" aria-expanded="false" onclick="toggleMenu()">☰ Menu</button><div id="links">' +
    entries
      .map(([p, icon, a, b]) =>
        btn(
          "<span aria-hidden=true>" + icon + "</span>" + tr(a, b),
          "go('" + p + "')",
          current === p,
        ),
      )
      .join("") +
    '<a href="legacy/' +
    data.lang +
    '/OPEN-SEA-SCHOOL.html">' +
    tr("🦀　Campus V2", "🦀　V2 campus") +
    "</a>" +
    btn(
      tr("🌐　English", "🌐　Français"),
      "filters=['','',''];offset=0;data.lang=tr('en','fr');resetLab();render()",
    ) +
    "</div>"
  );
}
function toggleMenu() {
  const expanded = $("links").classList.toggle("open");
  $("hamburger").setAttribute("aria-expanded", expanded);
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("links")?.classList.contains("open")) {
    toggleMenu();
    $("hamburger").focus();
  }
});
function selectAge(age) {
  ageChoice = age;
  rememberPage();
  document
    .querySelectorAll("[data-age]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.age === age));
}
function explore(subject) {
  filters = ["", subject, ageChoice];
  offset = 0;
  go("library");
}
function home() {
  const last = catalog[data.lang].findIndex(
    (m) => m.id === data.notes["last-" + data.lang],
  );
  const due = list().findIndex((_, i) => record(i).due <= Date.now());
  const title = tr("Mille façons d’apprendre.", "So many ways to learn.");
  return (
    '<section class="welcome"><div><small>' +
    tr("L’université de la mer", "The sea university") +
    "</small><h1>" +
    title +
    " <em>" +
    tr("Tout un océan à explorer.", "An ocean to explore.") +
    "</em></h1>" +
    btn(
      tr("Choisir ma matière ↓", "Choose a subject ↓"),
      "document.getElementById('choose').focus();document.getElementById('choose').scrollIntoView()",
    ) +
    "</div>" +
    art("island") +
    "</section>" +
    '<a href="renaissance/index.html" style="display:inline-block;margin:12px 0;padding:12px 20px;border-radius:20px;background:#104957;color:white;font-weight:bold">' + tr("Jouer à Port Mirabelle →","Play Port Mirabelle →") + "</a>" +
    Bay.invite() +
    (last >= 0
      ? btn(
          tr("Rejouer · ", "Play again · ") +
            esc(shortTitle(catalog[data.lang][last])),
          "launch(" + last + ")",
        )
      : "") +
    (due >= 0
      ? btn(
          tr("Réviser · ", "Review · ") + list()[due][0],
          "lesson(" + due + ",7)",
        )
      : "") +
    '<h2 tabindex="-1" id="choose">' +
    tr("Que veux-tu explorer ?", "What would you like to explore?") +
    '</h2><div class="ages">' +
    ["", ...Array.from({ length: 9 }, (_, i) => String(i))]
      .map(
        (a) =>
          '<button data-age="' +
          a +
          '" aria-pressed="' +
          (a === ageChoice) +
          '" onclick="selectAge(this.dataset.age)">' +
          (a === "" ? tr("Tous les âges", "All ages") : ages(Number(a))) +
          "</button>",
      )
      .join("") +
    '</div><div class="ports">' +
    list()
      .slice(0, 9)
      .map(
        (c, i) =>
          '<button onclick="explore(subjects[' +
          i +
          '])">' +
          art(subjects[i]) +
          "<strong>" +
          c[0] +
          " <span>→</span></strong></button>",
      )
      .join("") +
    "</div><p>" +
    btn(tr("Voir les 810 jeux", "Browse 810 games"), "explore('')") +
    btn(tr("Apprendre à apprendre", "Learning to learn"), "lesson(9)") +
    "</p>"
  );
}
function workshops() {
  return (
    '<div class="banner">' +
    art("captain") +
    "<h1>" +
    tr("Les dix escales", "Ten workshops") +
    "</h1>" +
    btn(tr("Vue liste", "List view"), "pref('compact')", !!data.prefs.compact) +
    '</div><div class="grid">' +
    list()
      .map(
        ([subject, guide, title], i) =>
          '<button class="island" onclick="lesson(' +
          i +
          ')">' +
          art(i === 9 ? "island" : subjects[i]) +
          "<small>" +
          subject +
          "</small><b>" +
          title +
          "</b><span>" +
          levels()[record(i).level] +
          "</span></button>",
      )
      .join("") +
    "</div>"
  );
}
function pageResults(rows) {
  const per = 10;
  if (offset >= rows.length) offset = 0;
  const visible = rows.slice(offset, offset + per);
  $("count").textContent = rows.length
    ? offset + 1 + "–" + (offset + visible.length) + " / " + rows.length
    : tr("Aucun jeu trouvé.", "No games found.");
  $("results").innerHTML =
    visible.map(gameRow).join("") +
    '<div class="pager">' +
    (offset ? btn(tr("← Précédents", "← Previous"), "turnPage(-10)") : "") +
    (offset + per < rows.length
      ? btn(tr("Suivants →", "Next →"), "turnPage(10)")
      : "") +
    "</div>";
}
function turnPage(delta) {
  offset += delta;
  search();
  $("results").querySelector("button")?.focus();
  $("count").scrollIntoView();
}
function clearFilters() {
  filters = ["", "", ""];
  offset = 0;
  go("library");
}
function gameRow(m) {
  const i = catalog[data.lang].indexOf(m),
    [, wins, , cups] = stats(m);
  const badge = cups
    ? " 🏆"
    : wins
      ? " ✓"
      : data.legacy.includes(m.id)
        ? " ✓ V2"
        : "";
  return (
    '<div class="courseRow"><button class="playLink" data-index="' +
    i +
    '" onclick="launch(' +
    i +
    ')">' +
    courseThumbnail(m) +
    "<span><small>" +
    list()[subjects.indexOf(m.s)][0] +
    " · " +
    ages(m.g) +
    "</small>" +
    esc(shortTitle(m)) +
    badge +
    "</span><b>▶ " +
    tr("Jouer", "Play") +
    "</b></button>" +
    btn(tr("Rappel libre", "Recall practice"), "recall(" + i + ")") +
    "</div>"
  );
}
function rememberPage(push = false) {
  try {
    history[push ? "pushState" : "replaceState"](
      {
        campus: true,
        page,
        id,
        step,
        offset,
        filters,
        currentIndex,
        ageChoice,
      },
      "",
      page === "bay" ? "#baie" : "#campus",
    );
  } catch {}
}
window.addEventListener("popstate", (event) => {
  const state = event.state;
  if (!state?.campus) return;
  ({ page, id, step, offset, filters, currentIndex, ageChoice } = state);
  if (page === "lesson") resetLab();
  if (page === "game") playMode = "play";
  render();
  if (page === "library") focusCourse();
});
function focusCourse() {
  const link = document.querySelector('[data-index="' + currentIndex + '"]');
  if (link) {
    link.focus({ preventScroll: true });
    link.scrollIntoView({ block: "center" });
  }
}
if (location.hash === "#baie") page = "bay";
rememberPage();
