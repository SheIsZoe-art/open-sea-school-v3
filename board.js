// Runs in the board's own document. No local file access across frames is needed.
if (
  parent !== window &&
  new URLSearchParams(location.search).has("board") &&
  activeCourse
) {
  const fr = document.documentElement.lang.startsWith("fr");
  const t = (a, b) => (fr ? a : b);
  const send = (kind, extra = {}) =>
    parent.postMessage({ kind, course: activeCourse.id, ...extra }, "*");
  const steps = Object.fromEntries(
    `distribute|Sélectionne un objet puis sa destination. Compte ce qui reste avant le prochain déplacement.|Select an object, then its destination. Count what remains before moving again.
sort|Choisis une pièce et la catégorie qui lui correspond. Vérifie que le même critère fonctionne pour les autres.|Choose a piece and its category. Check whether the same rule works for the others.
order|Trouve ce qui doit venir en premier. Déplace ensuite une étape à la fois.|Find what must happen first. Move one step at a time.
pairs|Choisis un élément dans chaque colonne. Commence par une paire dont tu es sûr.|Choose an item in each column. Start with a pair you know.
sliders|Déplace un seul curseur et observe le résultat. Utilise les flèches pour affiner.|Change one slider and watch the result. Use arrow keys for fine adjustments.
bars|Lis les étiquettes puis ajuste chaque hauteur. Contrôle les unités.|Read each label and adjust the heights. Check the units.
tiles|Active une case ou une part à la fois. Compte les éléments sélectionnés.|Toggle one tile or slice at a time. Count the selected pieces.
annotate|Relis la consigne puis sélectionne dans le texte les mots qui la justifient.|Read the task and select the words that support your choice.
wordforge|Lis l’indice puis assemble les lettres. Relis le début du mot avant de continuer.|Read the clue and build the word. Check its beginning before continuing.
select|Cherche un indice précis pour chaque choix. Plusieurs réponses peuvent convenir.|Find evidence for each choice. Several answers may fit.
route|Repère la destination puis avance d’une case. Vérifie les obstacles à chaque détour.|Find the destination and move one square. Watch for obstacles at each turn.
allocate|Commence par les quantités minimales. Vérifie la réserve avant de répartir le reste.|Start with minimum amounts. Check the reserve before allocating the rest.
mix|Change une composante à la fois et compare les valeurs au modèle.|Change one channel at a time and compare the values to the model.
pixel|Choisis une couleur et peins une ligne à la fois.|Choose a colour and paint one row at a time.
mirror|Mesure l’écart au miroir puis reporte la même distance de l’autre côté.|Count from the mirror and use the same distance on the other side.
rotation|Suis d’abord une case de coin pendant la rotation, puis ses voisines.|Track a corner through the turn first, then its neighbours.
layer|Repère les éléments qui se recouvrent. Vérifie qui se trouve devant.|Find overlapping objects. Check which one is in front.
pattern|Repère le plus petit groupe qui se répète, puis poursuis le motif.|Find the smallest repeating group and continue the pattern.
poster|Vérifie chaque choix en fonction du message à transmettre.|Check each choice against the message you want to convey.
rhythm|Compte les temps à voix haute. Garde une pulsation régulière pendant les silences.|Count aloud. Keep the pulse steady during rests.
melody|Compare les notes deux par deux. La suivante monte-t-elle ou descend-elle ?|Compare two notes at a time. Does the next one rise or fall?
program|Prévois où mène la première commande. Exécute et compare avec ta prévision.|Predict where the first command leads. Run it and compare with your prediction.
binary|Observe la valeur de chaque lampe puis additionne les valeurs allumées.|Check each lamp’s value and add those that are on.
logic|Change une seule entrée. Observe si la sortie change aussi.|Change one input. See whether the output changes too.
debug|Suis les instructions dans l’ordre et repère la première étape où le trajet dévie.|Trace the instructions and find where the route first goes wrong.`
      .split("\n")
      .map((line) => {
        const [key, a, b] = line.split("|");
        return [key, t(a, b)];
      }),
  );
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let past = [],
    mode = "play",
    goal = null,
    round = 1,
    usedHelp = false;
  const style = document.createElement("style");
  style.textContent = `
 body,html,.shell,#main,.game-layout,.course-body{margin:0!important;padding:0!important;width:100%!important;max-width:none!important;min-height:0!important;height:auto!important;display:block!important;background:white!important;box-shadow:none!important;border:none!important}
 .layout>header,body>:not(.shell):not(.drag-ghost),.shell>:not(#main):not(:has(#main)),#main>:not(.game-layout),.game-layout>:not(.course-body),.course-body>:not(.quest-statement):not(#course-board):not(#course-feedback):not(.course-actions):not(#tools),#course-next,.course-actions>:not(#course-check):not(#course-reset):not(#course-hint){display:none!important}
 .course-actions,#tools{display:flex!important;position:static!important;gap:8px;flex-wrap:wrap;justify-content:center;padding:8px!important;flex-direction:row!important}
 #course-reset,#course-hint{display:inline-flex!important}
 .quest-statement{font:bold 1.17rem/1.45 system-ui!important;margin:0 auto 12px!important;text-align:center;padding:6px!important}
 #course-board{margin:auto;max-width:100%;overflow-x:auto}
 #tools button{font:600 1rem system-ui;border:1px solid #588680;color:#134e49;background:#effaf8;border-radius:12px;padding:10px;min-height:44px}

 #course-board .game-help,#course-board .board-caption,.drop-count{font-size:1rem!important;line-height:1.55!important;color:#163f4b!important}
 .course-body{border:0!important;padding:10px!important}
 .quest-statement{background:#fff1cf!important;border-radius:14px;padding:12px!important;font-weight:600!important}
 .course-actions .btn,#tools button{border-radius:14px!important;font-size:1rem!important}
 #course-check{background:#b54122!important;color:white!important}
 @media(max-width:600px){.course-body{padding:5px!important}.drop-zones .piece{min-width:40px!important;padding:5px!important}.drop-zone{padding:6px!important}.quest-statement{font-size:1rem!important}}
 #tools button:disabled{opacity:.55}
 .course-actions .btn{flex:auto!important;width:auto!important;max-width:100%;white-space:normal!important}
 .big{font-size:125%}.spaced body{letter-spacing:.08em}.strong body{filter:contrast(1.35)}
 :focus-visible{outline:4px solid #aa3900!important;outline-offset:2px}
 `;
  document.head.append(style);
  const params = new URLSearchParams(location.search);
  for (const flag of ["big", "strong", "spaced"])
    if (params.has(flag)) document.documentElement.classList.add(flag);
  function size() {
    send("size", {
      height:
        Math.ceil(
          document.querySelector(".course-body").getBoundingClientRect().bottom,
        ) + 12,
    });
  }
  new ResizeObserver(size).observe(document.body);
  function signature(p) {
    if (p.type === "order")
      return JSON.stringify(p.items.filter((i) => i.zone).map((i) => i.label));
    if (["sort", "distribute"].includes(p.type))
      return JSON.stringify(
        p.zones.map((_, z) =>
          p.items
            .filter((i) => i.zone === z)
            .map((i) => i.label)
            .sort(),
        ),
      );
    return JSON.stringify([
      p.values,
      p.chosen,
      p.entry,
      p.moves,
      p.grid,
      p.selected,
      p.beats,
      p.played,
      p.commands,
      p.on,
      p.cells,
      Object.entries(p.links || {}).sort(),
    ]);
  }
  function message(text) {
    const f = $("#course-feedback");
    f.hidden = false;
    f.className = "course-feedback";
    f.textContent = text;
  }
  function tool(text, action) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = action;
    $("#tools").append(b);
    return b;
  }
  function redraw(p) {
    courseMission = clone(p);
    courseWon = false;
    courseSelected = courseLeft = null;
    renderCourse();
    decorate();
    $("#course-board").tabIndex = -1;
    $("#course-board").focus({ preventScroll: true });
  }
  function decorate() {
    if (
      fr &&
      activeCourse.id === "math-0" &&
      courseMission.counts?.length === 1
    ) {
      $(".quest-statement").textContent =
        "Mets " +
        courseMission.counts[0] +
        " coquillages dans le seau. Laisse les autres dans le panier.";
    }
    const helpText = $("#course-board .game-help");
    if (
      helpText &&
      ["distribute", "sort", "order"].includes(courseMission.type)
    ) {
      helpText.textContent = t(
        "Fais glisser une pièce ou touche-la puis choisis sa destination.",
        "Drag a piece or select it and then choose its destination.",
      );
    }
    const tools = document.createElement("div");
    tools.id = "tools";
    $(".course-actions").after(tools);
    const check = $("#course-check"),
      hint = $("#course-hint"),
      validate = check.onclick;
    const free = mode === "free" || mode === "copy";
    if (free) {
      $(".quest-statement").textContent =
        mode === "copy"
          ? t(
              "Reconstitue le modèle de ton partenaire de mémoire.",
              "Rebuild your partner’s model from memory.",
            )
          : t(
              "Modifie le plateau, montre-le à un partenaire et lance ton défi.",
              "Change the board, show it to a partner and start your challenge.",
            );
      hint.style.setProperty("display", "none", "important");
      check.textContent =
        mode === "copy"
          ? t("Comparer au modèle", "Compare with model")
          : t("Masquer mon modèle", "Hide my model");
    }
    $("#course-reset").onclick = () => {
      past = [];
      redraw(courseInitial);
    };
    const guide = tool(t("Comment jouer ?", "How to play"), () =>
      message(steps[courseMission.type]),
    );
    const undo = tool(t("↶ Annuler une action", "↶ Undo move"), () => {
      while (past.length) {
        const p = past.pop();
        if (signature(p) !== signature(courseMission)) {
          redraw(p);
          break;
        }
      }
    });
    undo.id = "undo";
    undo.disabled = !past.length;
    hint.addEventListener("click", () => (usedHelp = true));
    check.onclick = () => {
      if (mode === "free") {
        if (signature(courseMission) === signature(courseInitial))
          return message(
            t("Change au moins un élément.", "Change at least one thing."),
          );
        goal = clone(courseMission);
        mode = "copy";
        past = [];
        redraw(courseInitial);
        return;
      }
      if (mode === "copy") {
        const win = signature(goal) === signature(courseMission);
        message(
          win
            ? t("Bravo, modèle reproduit !", "Model matched!")
            : t(
                "Il reste une différence. Essaie encore.",
                "Something differs. Try again.",
              ),
        );
        if (!$("#reveal"))
          tool(t("Revoir le modèle", "See model"), () => {
            mode = "free";
            past = [];
            redraw(goal);
          }).id = "reveal";
        return;
      }
      if (courseWon) return;
      validate.call(check);
      send("result", {
        win: courseWon,
        solo: !usedHelp && !courseHint && courseChecks === 1,
        round,
        mode,
      });
      if (!courseWon) {
        usedHelp = true;
        const tip = document.createElement("p");
        tip.textContent =
          coachMove(courseMission, t, courseChecks >= 2) ||
          steps[courseMission.type];
        $("#course-feedback").append(tip);
        return;
      }
      undo.disabled = true;
      $("#course-reset").style.setProperty("display", "none", "important");
      hint.style.setProperty("display", "none", "important");
      const next = tool(
        mode === "sprint" && round < 3
          ? t("Manche suivante →", "Next round →")
          : t("Rejouer ↻", "Replay ↻"),
        () => start(mode, mode === "sprint" && round < 3 ? round + 1 : 1),
      );
      next.id = "replay";
      if (mode !== "sprint" || round === 3) {
        tool(t("Changer de jeu →", "Try a different game →"), () =>
          send("vary"),
        );
        tool(t("Cours suivant →", "Next course →"), () => send("next"));
      }
      next.focus({ preventScroll: true });
    };
    size();
  }
  function start(name, r = 1) {
    mode = name;
    round = r;
    past = [];
    goal = null;
    usedHelp = false;
    startCourse(activeCourse.id);
    if (
      (mode === "repair" || (mode === "sprint" && round === 2)) &&
      captainPuzzle(courseMission, t)
    ) {
      courseInitial = clone(courseMission);
      renderCourse();
    }
    decorate();
    send("round", { mode, round });
  }
  for (const type of [
    "pointerdown",
    "keydown",
    "click",
    "beforeinput",
    "focusin",
  ]) {
    document.addEventListener(
      type,
      (e) => {
        if (courseWon || !e.target.closest("#course-board")) return;
        if (
          !past.length ||
          signature(past.at(-1)) !== signature(courseMission)
        ) {
          past.push(clone(courseMission));
          if (past.length > 40) past.shift();
        }
        $("#undo").disabled = false;
      },
      true,
    );
  }
  window.addEventListener("message", (e) => {
    if (e.source !== parent) return;
    if (e.data === "help") usedHelp = true;
    if (["play", "sprint", "free", "repair"].includes(e.data)) start(e.data);
  });
  decorate();
  send("ready");
}
