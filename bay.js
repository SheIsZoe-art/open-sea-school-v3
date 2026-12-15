// The lost song — an offline expedition. All distances are in grid units.
const Bay = (() => {
  const t = (a, b) => tr(a, b),
    key = () => "bay-v1-" + data.lang;
  const blank = (seed) => ({
    seed,
    done: [],
    stage: 0,
    weights: [1, 1],
    pings: [],
    guess: -1,
    path: [],
    notes: [],
    mix: [],
    attempts: [0, 0, 0, 0],
    help: 0,
  });
  let s,
    notice = "",
    playing = 0,
    sound;
  const pick = (arr) => arr[s.seed % arr.length];
  const spot = () => pick([8, 12, 16, 6, 13, 17, 7, 11, 18]);
  const target = () => pick([6, 8, 12, 4, 10, 9, 15, 16, 20]);
  const tune = () =>
    pick([
      [0, 2, 1, 3],
      [2, 1, 0, 2],
      [0, 1, 3, 2],
      [1, 0, 2, 1],
      [3, 1, 0, 1],
      [1, 2, 0, 3],
      [2, 0, 1, 2],
      [3, 2, 0, 1],
      [1, 3, 2, 0],
    ]);
  const ports = [0, 4, 20],
    letters = "ABCDE",
    pitch = () => t(["Do", "Ré", "Mi", "Fa", "Sol"], ["C", "D", "E", "F", "G"]);
  const coord = (i) => letters[i % 5] + (1 + Math.floor(i / 5));
  const dist = (i, j) =>
    Math.hypot((i % 5) - (j % 5), Math.floor(i / 5) - Math.floor(j / 5));
  const actions = ["↑", "→", "↓", "←"];
  const reefs = () =>
    pick([
      [7, 13, 16, 18],
      [6, 11, 18, 23],
      [6, 8, 13, 17],
      [2, 7, 11, 18],
      [3, 6, 12, 18],
      [7, 11, 13, 16],
      [8, 12, 17, 21],
      [6, 8, 12, 17],
      [7, 11, 13, 17],
    ]);
  const shift = (pos, d) => {
    let next = pos + [-5, 1, 5, -1][d];
    return next < 0 || next >= 25 || dist(next, pos) > 1 ? -1 : next;
  };
  function trace(path) {
    let pos = 20,
      trail = [20],
      fail = "";
    for (const d of path) {
      const next = shift(pos, d);
      if (next < 0 || reefs().includes(next)) {
        fail =
          (next < 0
            ? t("La carte s’arrête ici.", "Edge of the chart.")
            : t("Récif en ", "Reef at ") + coord(next) + ".") +
          t(" Change la commande ", " Change command ") +
          trail.length +
          " (" +
          actions[d] +
          ").";
        break;
      }
      pos = next;
      trail.push(pos);
    }
    return { pos, trail, fail, success: !fail && pos === spot() };
  }
  function shortest(from) {
    const queue = [[from, []]],
      seen = new Set([from]);
    for (const [p, path] of queue) {
      if (p === spot()) return path;
      for (let d = 0; d < 4; d++) {
        const q = shift(p, d);
        if (q >= 0 && !seen.has(q) && !reefs().includes(q)) {
          seen.add(q);
          queue.push([q, [...path, d]]);
        }
      }
    }
    throw Error("unreachable");
  }
  function restore() {
    let a = data.notes[key()];
    if (
      !a ||
      !Number.isInteger(a.seed) ||
      a.seed < 0 ||
      a.seed > 50000 ||
      !Number.isInteger(a.stage) ||
      a.stage < 0 ||
      a.stage > 5 ||
      ![a.done, a.weights, a.pings, a.path, a.notes, a.mix, a.attempts].every(
        (v) =>
          Array.isArray(v) &&
          v.length < 100 &&
          v.every((i) => Number.isInteger(i) && i >= 0 && i < 50000),
      ) ||
      a.attempts.length !== 4 ||
      a.done.some((i) => i < 1 || i > 4) ||
      a.weights.length !== 2 ||
      a.weights.some((i) => i < 1 || i > 5) ||
      a.path.some((i) => i > 3) ||
      a.pings.some((i) => i > 2) ||
      [...a.notes, ...a.mix].some((i) => i > 4) ||
      !Number.isInteger(a.guess) ||
      a.guess < -1 ||
      a.guess > 24 ||
      !Number.isInteger(a.help)
    )
      a = blank(Math.floor(Math.random() * 9));
    s = a;
  }
  function keep() {
    data.notes[key()] = s;
    save();
  }
  function button(label, command, pressed) {
    return (
      '<button type="button" data-do="' +
      command +
      '" ' +
      (pressed === undefined ? "" : 'aria-pressed="' + pressed + '"') +
      ' onclick="Bay.act(this.dataset.do)">' +
      label +
      "</button>"
    );
  }
  function dot(i) {
    return '<span class="star">' + (s.done.includes(i) ? "★" : "☆") + "</span>";
  }
  const names = () =>
    t(
      ["Carte", "La grue", "Les échos", "Le cap", "Le chant", "Retrouvailles"],
      ["Map", "The crane", "Echoes", "Course", "Song", "Reunion"],
    );
  const title = () => t("Le chant de la baie", "Song of the bay");
  function hero() {
    return (
      '<section class="night"><div><small>' +
      t("EXPÉDITION • SCIENCES & MUSIQUE", "EXPEDITION • SCIENCE & MUSIC") +
      "</small><h2>" +
      title() +
      "</h2><p>" +
      t(
        "Une petite baleine appelle dans la brume. Où est sa maman ?",
        "A little whale calls in the fog. Where is her mother?",
      ) +
      "</p>" +
      btn(
        s.done.length
          ? t("Reprendre", "Continue")
          : t("Partir avec Pince →", "Set sail →"),
        "go('bay')",
      ) +
      "</div></section>"
    );
  }
  function invite() {
    restore();
    return hero();
  }
  function main() {
    restore();
    notice = "";
    playing++;
    return '<section id="bay">' + screen() + "</section>";
  }
  function screen() {
    const head =
      '<div class="bayHead">' +
      (s.stage ? button("← " + names()[0], "map") : "") +
      "<h1>" +
      title() +
      '</h1><b aria-label="' +
      s.done.length +
      ' / 4">' +
      [1, 2, 3, 4].map(dot).join("") +
      "</b></div>";
    if (s.stage === 0)
      return (
        head +
        '<div class="night"><div><h2>' +
        t("Mila est seule.", "Mila is alone.") +
        "</h2><p>" +
        t(
          "La brume a séparé Mila de sa mère. Prépare le bateau et localise son appel. Tu peux commencer par l’un ou l’autre.",
          "Fog separated Mila from her mother. Prepare the boat and locate her call, in either order.",
        ) +
        '</p></div></div><div class="stops">' +
        [1, 2, 3, 4]
          .map(
            (i) =>
              '<button data-do="visit ' +
              i +
              '" onclick="Bay.act(this.dataset.do)" ' +
              (open(i) ? "" : "disabled") +
              "><small>" +
              dot(i) +
              " " +
              names()[i] +
              "</small><strong>" +
              t(
                [
                  "Équilibrer la grue",
                  "Trouver Mila",
                  "Programmer la traversée",
                  "Répondre en musique",
                ],
                [
                  "Balance the crane",
                  "Find Mila",
                  "Program the crossing",
                  "Answer in music",
                ],
              )[i - 1] +
              "</strong>" +
              (!open(i)
                ? i === 3
                  ? t("Après la grue et les échos", "After crane and echoes")
                  : t("Après la traversée", "After the crossing")
                : "→") +
              "</button>",
          )
          .join("") +
        "</div>" +
        (s.done.length === 4 ? button(names()[5], "visit 5") : "")
      );
    if (s.stage === 5) return ending();
    const i = s.stage;
    const lines = t(
      [
        "Le bateau de Pince est suspendu au quai. La grue ne démarrera que si la poutre est horizontale.",
        "Un appel vient de la baie. Les balises mesurent la distance, mais elles ne donnent pas la direction.",
        "Mila attend près des rochers. Pince a besoin d’un itinéraire précis pour la rejoindre.",
        "Mila est en vue ! Dans cette histoire, sa mère reconnaît un appel décalé d’une note.",
      ],
      [
        "Claw’s boat hangs at the dock. The crane will only start when its beam is level.",
        "A call from the bay! Beacons measure distance, but they cannot tell direction.",
        "Mila waits among the rocks. Claw needs precise instructions to reach her.",
        "There she is! In this story her mother recognises a call shifted up one note.",
      ],
    );
    return (
      head +
      '<article class="lab"><small>' +
      i +
      " / 4　" +
      names()[i] +
      "</small><div class=voice>" +
      art("captain") +
      "<i>" +
      lines[i - 1] +
      "</i></div>" +
      [null, crane, sonar, sail, sing][i]() +
      '<div id="result" role=status>' +
      notice +
      "</div>" +
      (s.done.includes(i) && !grade()
        ? '<div class="reward">' +
          why()[i - 1] +
          button(t("Continuer →", "Continue →"), "next") +
          "</div>"
        : button(t("Un coup de pince ?", "A clue?"), "help") +
          (s.help ? "<blockquote>" + hint() + "</blockquote>" : "")) +
      "</article>"
    );
  }
  function open(i) {
    return (
      i < 3 ||
      (i === 3 && s.done.includes(1) && s.done.includes(2)) ||
      (i === 4 && s.done.includes(3)) ||
      (i === 5 && s.done.length === 4)
    );
  }
  function why() {
    return t(
      [
        "Le poids seul ne suffit pas. À masse égale, doubler la distance au pivot double l’effet de rotation.",
        "Un seul signal donne un cercle de positions possibles. En croisant les mesures, tu as isolé un point.",
        "Tu as décomposé un trajet en instructions. Pour déboguer, cherche le premier pas où le chemin dévie.",
        "Tu as transposé le motif d’un degré dans la gamme. Le dessin monte et descend aux mêmes endroits.",
      ],
      [
        "Weight alone cannot decide it. At equal mass, doubling distance to the pivot doubles the turning effect.",
        "One reading gives a circle of possible locations. Combining the measurements isolates one point.",
        "You split a route into instructions. To debug it, find the first step where the route goes wrong.",
        "You moved the tune up one scale step. Its rises and falls stay in the same places.",
      ],
    );
  }
  function crane() {
    const [kg, arm] = s.weights,
      torque = kg * arm,
      left = target(),
      angle = Math.max(-13, Math.min(13, (torque - left) * 2));
    const cargo = [2, 3, 4, 5].find((i) => left % i === 0 && left / i <= 5);
    const block = (x, k, col) =>
      '<g transform="translate(' +
      x +
      " 0) rotate(" +
      -angle +
      ')"><path d="M0 0v24" stroke="#573d33" stroke-width="4"/><rect x="-32" y="23" width="64" height="43" rx="8" fill="' +
      col +
      '" stroke="#543e32" stroke-width="3"/><text y="51" text-anchor="middle" font-size="21" font-weight="bold">' +
      k +
      " kg</text></g>";
    return (
      "<h2>" +
      t("Libère le bateau de Pince", "Release the boat") +
      "</h2><p>" +
      t(
        "Équilibre la poutre. Change la masse orange ou éloigne-la du pivot. Une graduation vaut 1 m.",
        "Balance the beam. Change the orange mass or move it farther from the pivot. Each mark is 1 m.",
      ) +
      '</p><svg class="beam" role=img aria-label="' +
      t("Poutre", "Beam") +
      '" viewBox="0 0 640 230"><path d="M0 198q80 -19 160 0t160 0t160 0t160 0v60H0" fill="#63b8bd"/><path d="M320 89l-38 119h76Z" fill="#244c5d"/><g transform="translate(320 89) rotate(' +
      angle +
      ')"><rect x="-284" y="-10" width="568" height="20" rx="8" fill="#ad6944"/>' +
      Array.from(
        { length: 11 },
        (_, i) => '<circle cx="' + (i - 5) * 52 + '" r="5" fill="#ffe2b2"/>',
      ).join("") +
      '<g transform="translate(' +
      (-left / cargo) * 52 +
      " 0) rotate(" +
      -angle +
      ')"><path d="M0 0v30M-29 34L0 7l29 27" fill="none" stroke="#573d33" stroke-width="3"/><path d="M-46 31h92L31 63h-62Z" fill="#91d5dc" stroke="#163e49" stroke-width="3"/><text y="54" text-anchor="middle" font-size="21" font-weight="bold">' +
      cargo +
      " kg</text></g>" +
      block(arm * 52, kg, "#ffb16e") +
      '<circle r="12" fill="#f3cf68" stroke="#254b58" stroke-width="4"/></g></svg><p class="readout">' +
      cargo +
      " kg × " +
      left / cargo +
      " m　" +
      (left === torque ? "=" : left > torque ? "＞" : "＜") +
      "　" +
      kg +
      " kg × " +
      arm +
      " m</p>" +
      [t("Masse", "Mass"), t("Distance", "Distance")]
        .map(
          (name, i) =>
            '<div class="rack"><b>' +
            name +
            "</b>" +
            [1, 2, 3, 4, 5]
              .map((j) =>
                button(
                  j + (i ? " m" : " kg"),
                  "set " + i + " " + j,
                  s.weights[i] === j,
                ),
              )
              .join("") +
            "</div>",
        )
        .join("") +
      button(t("Lever le bateau", "Lift the boat"), "check")
    );
  }
  function grid(nav) {
    const r = trace(s.path),
      path = r.trail;
    const xy = (i) => [50 + (i % 5) * 100, 50 + Math.floor(i / 5) * 100];
    const rings = nav
      ? '<polyline points="' +
        path.map((i) => xy(i).join(",")).join(" ") +
        '" fill="none" stroke="#ffc878" stroke-width="9" stroke-linejoin="round" stroke-dasharray="14 8"/>'
      : s.pings
          .map(
            (j) =>
              '<circle cx="' +
              xy(ports[j])[0] +
              '" cy="' +
              xy(ports[j])[1] +
              '" r="' +
              dist(spot(), ports[j]) * 100 +
              '" stroke="' +
              ["#ffdd82", "#8ef4ec", "#ffadc6"][j] +
              '" fill="none" stroke-width="5"/>',
          )
          .join("");
    return (
      '<div class="sonar"><svg viewBox="0 0 500 500" aria-hidden="true">' +
      rings +
      "</svg>" +
      Array.from({ length: 25 }, (_, i) => {
        const pi = ports.indexOf(i);
        const symbol = nav
          ? i === r.pos
            ? "⛵"
            : i === spot()
              ? "🐋"
              : reefs().includes(i)
                ? "🪨"
                : i === 20
                  ? "⚓"
                  : ""
          : pi >= 0
            ? "📡"
            : s.guess === i
              ? i === spot() && s.done.includes(2)
                ? "🐋"
                : "✦"
              : "";
        const label =
          coord(i) +
          " " +
          ({
            "⛵": t("bateau", "boat"),
            "🐋": t("Mila", "Mila"),
            "🪨": t("récif", "reef"),
            "📡": t("balise", "beacon"),
            "⚓": t("départ", "start"),
            "✦": t("choix", "choice"),
          }[symbol] || "");
        const tag = nav ? "div" : "button";
        return (
          "<" +
          tag +
          ' aria-label="' +
          label +
          '" ' +
          (nav
            ? 'role="img"'
            : 'data-do="cell ' + i + '" onclick="Bay.act(this.dataset.do)"') +
          "><small>" +
          coord(i) +
          "</small>" +
          symbol +
          "</" +
          tag +
          ">"
        );
      }).join("") +
      "</div>"
    );
  }
  function sonar() {
    return (
      "<h2>" +
      t("Où est Mila ?", "Where is Mila?") +
      '</h2><div class="baySplit">' +
      grid(false) +
      "<div><p>" +
      t(
        "Active les balises 📡. Chaque cercle indique la distance de Mila à cette balise. Touche la case où les cercles se croisent.",
        "Activate the beacons 📡. Each circle shows Mila’s distance from that beacon. Select the square where the circles meet.",
      ) +
      "</p>" +
      ports
        .map((p, j) =>
          button(
            coord(p) +
              (s.pings.includes(j)
                ? " · " + dist(spot(), p).toFixed(2) + " km"
                : "　◉"),
            "ping " + j,
            s.pings.includes(j),
          ),
        )
        .join("") +
      "<p>" +
      t(
        "1 case = 1 km. Mesures arrondies.",
        "1 square = 1 km. Rounded readings.",
      ) +
      "</p>" +
      (s.guess >= 0
        ? "<p>" +
          coord(s.guess) +
          " → " +
          s.pings
            .map(
              (j) =>
                coord(ports[j]) +
                " · " +
                dist(s.guess, ports[j]).toFixed(2) +
                " km",
            )
            .join(" / ") +
          "</p>"
        : "") +
      button(t("Envoyer le signal", "Send signal"), "check") +
      "</div></div>"
    );
  }
  function sail() {
    const r = trace(s.path);
    return (
      "<h2>" +
      t("Du port A5 à Mila en ", "From A5 harbour to Mila at ") +
      coord(spot()) +
      '</h2><div class="baySplit">' +
      grid(true) +
      "<div><p>" +
      t(
        "Programme le pilote. Chaque flèche avance d’une case. Évite les récifs 🪨. Touche une commande du programme pour la retirer.",
        "Program the pilot. Each arrow moves one square. Avoid reefs 🪨. Select a command in the program to remove it.",
      ) +
      '</p><div class="arrows">' +
      actions.map((x, i) => button(x, "move " + i)).join("") +
      '</div><div class="route">' +
      s.path.map((d, i) => button(actions[d], "cut " + i)).join("") +
      "</div><p>" +
      coord(r.pos) +
      " · " +
      s.path.length +
      " / 12　" +
      r.fail +
      "</p>" +
      button(t("Partir", "Sail"), "check") +
      button(t("Effacer", "Clear"), "clear") +
      "</div></div>"
    );
  }
  function staff(notes) {
    return (
      '<div class="staff" aria-label="' +
      notes.map((i) => pitch()[i]).join(" ") +
      '">' +
      notes
        .map(
          (n, i) =>
            '<span data-beat="' +
            i +
            '" style="--lift:' +
            n +
            '">' +
            pitch()[n] +
            "</span>",
        )
        .join("") +
      "</div>"
    );
  }
  function keyboard(notes) {
    return (
      '<div class="keyboard">' +
      pitch()
        .map((p, i) => button(p, "note " + i))
        .join("") +
      "</div>" +
      button(t("↶ Retirer", "↶ Undo"), "remove") +
      button(t("▶ Écouter", "▶ Play"), "play")
    );
  }
  function sing() {
    return (
      "<h2>" +
      t("Une réponse pour Mila", "An answer for Mila") +
      "</h2><p>" +
      t(
        "Mila appelle. Réponds avec la même mélodie, mais monte chaque note d’un cran sur le clavier. Do devient Ré. Tu peux te fier aux marches colorées ou au son.",
        "Mila calls. Answer with the same tune, moving each note one key to the right. C becomes D. Use the coloured steps or sound.",
      ) +
      '</p><div class="duet"><div><b>Mila</b>' +
      staff(tune()) +
      button(t("▶ Son appel", "▶ Her call"), "call") +
      "</div><div><b>" +
      t("Ta réponse", "Your reply") +
      " · " +
      s.notes.length +
      "/4</b>" +
      staff(s.notes) +
      keyboard(s.notes) +
      "</div></div>" +
      button(t("Appeler sa mère", "Call her mother"), "check")
    );
  }
  function ending() {
    return (
      '<div class="night reunited"><div><h2>' +
      t("Deux souffles dans la brume", "Two breaths in the mist") +
      "</h2><p>" +
      t(
        "Une nageoire immense fend la baie. Mila plonge sous sa mère, remonte et reprend ta mélodie.",
        "A great fin breaks the surface. Mila dives beneath her mother, surfaces and sings your melody.",
      ) +
      "</p>" +
      button(t("▶ Leur duo", "▶ Their duet"), "duo") +
      "</div></div><article><h2>" +
      t("Compose leur chanson", "Compose their song") +
      "</h2><p>" +
      t(
        "Ajoute jusqu’à huit notes. La mère répond dans le grave. Ta création reste dans ton carnet sur cet appareil.",
        "Add up to eight notes. The mother answers in a lower octave. Your song stays in your log on this device.",
      ) +
      "</p>" +
      staff(s.mix) +
      keyboard(s.mix) +
      "<p role=status>" +
      notice +
      "</p><details><summary>" +
      t("Mes quatre découvertes", "My four discoveries") +
      "</summary>" +
      why()
        .map((w) => "<p>" + w + "</p>")
        .join("") +
      "</details>" +
      button(t("Autre traversée", "New crossing"), "again") +
      button(t("Mon carnet", "My log"), "log") +
      "</article>"
    );
  }
  function hint() {
    const [kg, arm] = s.weights;
    const hints = [
      [
        t(
          "À droite, essaie de déplacer la même masse de 1 à 3 m. Observe la pente.",
          "On the right, move the same mass from 1 to 3 m. Watch the slope.",
        ),
        t(
          "Cherche deux nombres dont le produit vaut ",
          "Find two numbers with product ",
        ) +
          target() +
          ". " +
          kg +
          " × " +
          arm +
          " = " +
          kg * arm,
      ],
      [
        t(
          "Ajoute une balise. Les deux premiers cercles ne suffisent pas toujours.",
          "Add a beacon. The first two circles may leave doubt.",
        ),
        t("Observe la colonne ", "Check column ") +
          coord(spot())[0] +
          t(
            " et compare les distances de la case aux trois mesures.",
            " and compare a square’s distances with the readings.",
          ),
      ],
      [
        t(
          "Repère les cases libres à côté du bateau. Tu peux retirer la commande qui bloque.",
          "Find open squares beside the boat. Delete a blocked move.",
        ),
        trace(s.path).fail ||
          t(
            "Un début de chemin court depuis le bateau → ",
            "A short route starts with ",
          ) + (actions[shortest(trace(s.path).pos)[0]] || "✓"),
      ],
      [
        t(
          "Le clavier se lit de gauche à droite, du grave vers l’aigu.",
          "Keys go from low to high, left to right.",
        ),
        t("Le début de la réponse est ", "The reply begins ") +
          tune()
            .slice(0, 2)
            .map((i) => pitch()[i + 1])
            .join(" · "),
      ],
    ];
    return hints[s.stage - 1][s.help > 1 ? 1 : 0];
  }
  function grade() {
    const [kg, arm] = s.weights;
    switch (s.stage) {
      case 1:
        return kg * arm === target()
          ? ""
          : kg * arm < target()
            ? t(
                "La gauche descend. Augmente la masse orange ou éloigne-la du pivot.",
                "The left side drops. Increase the orange mass or move it outward.",
              )
            : t(
                "La droite descend. Essaie la même masse plus près du centre.",
                "The right side drops. Try the same mass closer to the centre.",
              );
      case 2: {
        if (s.pings.length < 2)
          return t(
            "Active au moins deux balises pour croiser les indices.",
            "Activate at least two beacons to combine clues.",
          );
        if (s.guess < 0)
          return t(
            "Choisis une case sur la carte.",
            "Choose a square on the chart.",
          );
        if (s.guess === spot()) return "";
        const j = s.pings.find(
          (j) =>
            Math.abs(dist(s.guess, ports[j]) - dist(spot(), ports[j])) > 0.01,
        );
        if (j === undefined)
          return t(
            "Ce point correspond aussi aux deux distances ! Active la troisième balise.",
            "This point also fits both distances! Activate the third beacon.",
          );
        return (
          coord(s.guess) +
          (dist(s.guess, ports[j]) < dist(spot(), ports[j])
            ? t(" est trop près de ", " is too close to ")
            : t(" est trop loin de ", " is too far from ")) +
          coord(ports[j]) +
          "."
        );
      }
      case 3: {
        const r = trace(s.path);
        return r.success
          ? ""
          : r.fail ||
              t("Tu arrives en ", "You arrive at ") +
                coord(r.pos) +
                t(". Mila attend en ", ". Mila waits at ") +
                coord(spot()) +
                ".";
      }
      case 4: {
        if (s.notes.length !== 4)
          return t("Il faut quatre notes.", "You need four notes.");
        const j = tune().findIndex((v, i) => s.notes[i] !== v + 1);
        return j < 0
          ? ""
          : t("Compare la note ", "Check note ") +
              (j + 1) +
              " · " +
              pitch()[s.notes[j]] +
              (s.notes[j] <= tune()[j]
                ? t(" est trop grave.", " is too low.")
                : t(" est trop aiguë.", " is too high."));
      }
    }
  }
  function music(seq, reply = false) {
    const ticket = ++playing;
    if (!seq.length) return;
    const quiet =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      data.prefs.quiet;
    try {
      if (window.AudioContext) {
        sound ??= new AudioContext();
        sound.resume();
      }
    } catch {}
    const event = (n, i, low) =>
      setTimeout(() => {
        if (ticket !== playing || page !== "bay") return;
        if (!quiet)
          document
            .querySelectorAll("#bay .keyboard button")
            [n]?.animate(
              [
                { background: "#ffb55b", transform: "translateY(3px)" },
                { transform: "none" },
              ],
              { duration: 280 },
            );
        if (!sound) return;
        const at = sound.currentTime,
          osc = sound.createOscillator(),
          gain = sound.createGain();
        osc.frequency.value = [262, 294, 330, 349, 392][n] / (low ? 2 : 1);
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.13, at + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);
        osc.connect(gain);
        gain.connect(sound.destination);
        osc.start();
        osc.stop(at + 0.58);
      }, i * 350);
    seq.forEach((v, i) => event(v, i, false));
    if (reply) seq.forEach((v, i) => event(v, i + seq.length + 0.5, true));
  }
  function act(cmd) {
    const [op, x, y] = cmd.split(" "),
      a = +x,
      b = +y;
    const notes = s.stage === 5 ? s.mix : s.notes;
    notice = "";
    playing++;
    function visit(i) {
      if (open(i)) {
        s.stage = i;
        s.help = 0;
      }
    }
    switch (op) {
      case "log":
        go("log");
        return;
      case "map":
        visit(0);
        break;
      case "visit":
        visit(a);
        break;
      case "next":
        visit([1, 2, 3, 4].find((i) => !s.done.includes(i)) || 5);
        break;
      case "again": {
        if (
          !confirm(
            t(
              "Nouvelle carte ? Le carnet gardera ta dernière chanson terminée.",
              "New chart? The log will keep your last completed song.",
            ),
          )
        )
          return;
        s = blank((s.seed + 1) % 9);
        break;
      }
      case "set":
        s.weights[a] = b;
        break;
      case "ping":
      case "cell": {
        const j = op === "ping" ? a : ports.indexOf(a);
        if (j < 0) s.guess = a;
        else if (!s.pings.includes(j)) s.pings.push(j);
        break;
      }
      case "cut":
        s.path.splice(a, 1);
        break;
      case "move":
        if (s.path.length < 12 && !trace(s.path).fail) s.path.push(a);
        else
          notice = t(
            "Retire une commande avant de continuer.",
            "Remove a command first.",
          );
        break;
      case "clear":
        s.path = [];
        break;
      case "note":
        if (notes.length < (s.stage === 5 ? 8 : 4)) {
          notes.push(a);
          music([a]);
        } else
          notice = t(
            "Retire une note pour la remplacer.",
            "Remove a note to replace it.",
          );
        break;
      case "remove":
        notes.pop();
        break;
      case "call":
        music(tune());
        return;
      case "duo":
        music([...tune(), ...s.notes], true);
        return;
      case "play":
        if (notes.length) {
          music(notes, s.stage === 5);
          return;
        }
        notice = t("Ajoute une note.", "Add a note.");
        break;
      case "help":
        s.help++;
        break;
      case "check": {
        s.attempts[s.stage - 1]++;
        notice = grade();
        if (!notice) {
          if (!s.done.includes(s.stage)) s.done.push(s.stage);
          notice =
            t(
              [
                "Le bateau est à flot !",
                "Mila a répondu !",
                "Le bateau rejoint Mila !",
                "Sa mère répond !",
              ],
              [
                "The boat is afloat!",
                "Mila answered!",
                "You reached Mila!",
                "Her mother answers!",
              ],
            )[s.stage - 1] +
            (s.stage === 3
              ? t(" Commandes utilisées : ", " Commands used: ") +
                s.path.length +
                t(". Minimum possible : ", ". Fewest possible: ") +
                shortest(20).length
              : "");
        } else if (s.attempts[s.stage - 1] >= 2) s.help = Math.max(1, s.help);
        break;
      }
    }
    if (s.stage === 5 && s.mix.length)
      data.notes[key() + "-song"] = s.mix.map((i) => pitch()[i]).join(" · ");
    keep();
    $("bay").innerHTML = screen();
    const changed = ["next", "map", "visit", "again"].includes(op);
    if (changed) {
      $("app").focus();
      scrollTo(0, 0);
    } else {
      const focus = $("bay").querySelector('[data-do="' + cmd + '"]');
      focus?.focus({ preventScroll: true });
      if (op === "check" || op === "help")
        $("bay").lastElementChild.lastElementChild.scrollIntoView({
          block: "nearest",
        });
    }
  }
  function journal() {
    restore();
    if (!s.done.length && !data.notes[key() + "-song"]) return "";
    return (
      "<article><h2>" +
      title() +
      " · " +
      s.done.length +
      "/4</h2>" +
      s.done.map((i) => "<p>" + why()[i - 1] + "</p>").join("") +
      "<p>" +
      esc(data.notes[key() + "-song"]) +
      "</p>" +
      btn(t("Retour à la baie", "Back to the bay"), "go('bay')") +
      "</article>"
    );
  }
  return { act, main, invite, journal, shortest, trace, spot, target, tune };
})();
