let currentIndex = 0,
  filters = ["", "", ""],
  playMode = "play";
const currentGame = () => catalog[data.lang][currentIndex];
const gameKey = (m) => "game:" + data.lang + ":" + m.id;
function stats(m) {
  const [tries, wins, solo, cups] = String(data.notes[gameKey(m)] || "")
    .split(",")
    .map(Number);
  return [tries || 0, wins || 0, solo || 0, cups || 0];
}
function launch(i) {
  currentIndex = i;
  const m = currentGame(),
    track = "recent-" + data.lang;
  data.notes[track] = [
    m.type,
    ...String(data.notes[track] || "")
      .split(",")
      .filter(Boolean),
  ]
    .slice(0, 5)
    .join(",");
  data.notes["last-" + data.lang] = currentGame().id;
  playMode = "play";
  go("game");
}
function statsText(m) {
  const [tries, wins, solo, cups] = stats(m);
  return (
    tr("Essais ", "Attempts ") +
    tries +
    " · " +
    tr("Victoires ", "Wins ") +
    wins +
    " · " +
    tr("Sans aide au premier essai ", "First try without help ") +
    solo +
    " · 🏆 " +
    cups
  );
}
function scoreboard() {
  const played = catalog[data.lang].filter((m) => stats(m)[0]);
  if (!played.length) return "";
  return (
    "<details><summary>" +
    tr("Jeux pratiqués", "Games played") +
    " · " +
    played.length +
    " / 810</summary>" +
    played
      .map(
        (m) =>
          btn(esc(m.title), "launch(" + catalog[data.lang].indexOf(m) + ")") +
          "<p>" +
          statsText(m) +
          "</p>",
      )
      .join("") +
    "</details>"
  );
}
function game() {
  const m = currentGame(),
    lang = data.lang;
  const src =
    "legacy/" +
    lang +
    "/OPEN-SEA-SCHOOL.html?board=1&course=" +
    encodeURIComponent(m.id) +
    (data.prefs.large ? "&big" : "") +
    (data.prefs.space ? "&spaced" : "") +
    (data.prefs.contrast ? "&strong" : "");
  const teacher =
    "legacy/" +
    lang +
    "/" +
    tr("LA-CLASSE-DU-CAPITAINE-PINCE", "CAPTAIN-CLAW-CLASSROOM") +
    ".html#" +
    encodeURIComponent(m.id);
  return (
    '<div class="gamebar">' +
    btn(tr("← Cours", "← Courses"), "go('library')") +
    courseThumbnail(m) +
    "<div><small>" +
    list()[subjects.indexOf(m.s)][0] +
    " · " +
    ages(m.g) +
    "</small><h1>" +
    esc(shortTitle(m)) +
    '</h1></div></div><div class="controls">' +
    [
      tr("Jouer", "Play"),
      tr("Défi · 3 manches", "3-round challenge"),
      tr("Créer à deux", "Create together"),
    ]
      .map((label, i) =>
        btn(label, "switchBoard('" + ["play", "sprint", "free"][i] + "')", !i),
      )
      .join("") +
    (["sort", "order", "pairs"].includes(m.type)
      ? btn(
          tr("Corriger Pince", "Correct Claw"),
          "switchBoard('repair')",
          false,
        )
      : "") +
    btn(art("captain") + tr("Comprendre", "Understand"), "showTutor()") +
    "</div><div id=mission role=status>" +
    tr("Préparation du plateau…", "Preparing the board…") +
    '</div><dialog id=tutor><button onclick="this.parentElement.close()">' +
    tr("← Revenir au jeu", "← Back to game") +
    '</button><iframe title="' +
    tr("Leçon guidée", "Guided lesson") +
    '" data-src="' +
    teacher +
    '"></iframe></dialog><iframe id=board title="' +
    esc(m.title) +
    '" src="' +
    src +
    '"></iframe><p id=score>' +
    statsText(m) +
    "</p><details ontoggle=\"if(this.open)tellBoard('help')\"><summary>" +
    tr("Exemple et expérience sans écran", "Example and offline experiment") +
    "</summary><p>" +
    esc(m.lesson) +
    "</p><blockquote>" +
    esc(m.example) +
    "</blockquote>" +
    esc(m.activity) +
    "</details>" +
    btn(tr("Rappel libre", "Recall practice"), "recall(currentIndex)") +
    btn(tr("Cours suivant →", "Next course →"), "advanceGame()")
  );
}
function advanceGame() {
  const m = currentGame(),
    path = catalog[data.lang]
      .filter((x) => x.s === m.s)
      .sort((a, b) => a.g - b.g);
  launch(catalog[data.lang].indexOf(path[(path.indexOf(m) + 1) % path.length]));
}
function tellBoard(cmd) {
  $("board")?.contentWindow.postMessage(cmd, "*");
}
function showTutor() {
  tellBoard("help");
  const frame = $("tutor").querySelector("iframe");
  if (!frame.src) frame.src = frame.dataset.src;
  $("tutor").showModal();
}
function switchBoard(mode) {
  if (mode !== playMode) tellBoard(mode);
}
function updateBar(round) {
  document
    .querySelectorAll(".controls button[aria-pressed]")
    .forEach((b, i) =>
      b.setAttribute(
        "aria-pressed",
        playMode === ["play", "sprint", "free", "repair"][i],
      ),
    );
  $("mission").hidden = playMode === "play";
  $("mission").textContent =
    playMode === "repair"
      ? tr(
          "Pince a fait une erreur. Inspecte le plateau avant de le modifier.",
          "Claw made a mistake. Inspect the board before changing it.",
        )
      : playMode === "sprint"
        ? tr("Manche ", "Round ") +
          round +
          " / 3 · " +
          tr(
            "Réussis les trois pour remporter une coupe.",
            "Win all three to earn a cup.",
          )
        : playMode === "free"
          ? tr("Création libre · sans score", "Free creation · unscored")
          : tr(
              "Essaie librement. Tu peux annuler une action ou demander un indice.",
              "Experiment freely. Undo a move or ask for a hint.",
            );
}
window.addEventListener("message", (e) => {
  if (
    page !== "game" ||
    !$("board") ||
    e.source !== $("board").contentWindow ||
    e.data?.course !== currentGame().id
  )
    return;
  const { kind, height, mode, win, solo, round } = e.data;
  if (kind === "size" && Number.isFinite(height))
    $("board").style.height = Math.min(10000, Math.max(260, height)) + "px";
  if (kind === "ready") {
    playMode = "play";
    updateBar(1);
  }
  if (kind === "round") {
    playMode = mode;
    updateBar(round);
  }
  if (kind === "vary") surprise(currentGame().g);
  if (kind === "next") advanceGame();
  if (kind === "result") {
    const m = currentGame(),
      a = stats(m);
    a[0]++;
    if (win) {
      a[1]++;
      if (solo) a[2]++;
      if (mode === "sprint" && round === 3) {
        a[3]++;
        $("mission").textContent = tr(
          "🏆 Trois manches réussies !",
          "🏆 Three rounds won!",
        );
      }
    }
    data.notes[gameKey(m)] = a.join(",");
    save();
    $("score").textContent = statsText(m);
  }
});
// A fresh interaction from the same age band, favouring games not yet won.
function surprise(g) {
  const recent = String(data.notes["recent-" + data.lang] || "").split(",");
  const pool = catalog[data.lang].filter(
    (m) => (g === "" || m.g === Number(g)) && !recent.includes(m.type),
  );
  const fresh = pool.filter((m) => !stats(m)[1]);
  const choices = fresh.length ? fresh : pool;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const family = pick([...new Set(choices.map((m) => m.type))]);
  const m = pick(choices.filter((x) => x.type === family));
  if (m) launch(catalog[data.lang].indexOf(m));
}
