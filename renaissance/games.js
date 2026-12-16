const Games = (() => {
  let game = 0,
    level = 0,
    win = false,
    extra = 0,
    message = "",
    tips = 0,
    round = null,
    frame = 0,
    serial = 0;
  const pick = (xs) => xs[Math.floor(Math.random() * xs.length)];
  function stop() {
    cancelAnimationFrame(frame);
    serial++;
  }
  function index() {
    return game;
  }
  function start(i) {
    stop();
    game = i;
    level = state.levels[i];
    win = false;
    message = "";
    tips = extra = 0;
    round = [order, sky, sea][game]();
    open("game");
  }
  function finish(bonus, text) {
    if (win) return;
    win = true;
    extra = bonus;
    message = text;
    stop();
    reward(game, extra);
    draw();
  }
  const tip = () => btn(t("Indice", "Hint"), "tip", "minor");
  function panel() {
    if (win)
      return (
        '<div class="victory">' +
        (game === 0 ? octopus() : game === 1 ? furnishing(6) : boat()) +
        "<div><h3>" +
        t("Bravo, ", "Well done, ") +
        esc(state.name) +
        " !</h3><p>" +
        message +
        "</p><strong>+" +
        (3 + extra) +
        " ◈ " +
        (!level ? t(" · Fanion gagné !", " · Flag earned!") : "") +
        '</strong></div></div><div class="tools">' +
        btn(t("Retour au port", "Back to port"), "close") +
        btn(t("Une autre manche", "Another round"), "again") +
        btn(
          festival()
            ? t("La fête !", "Party!")
            : t("Prochaine mission", "Next mission"),
          "book",
          "main",
        ) +
        "</div>"
      );
    return (
      '<div class="stage"><div class="gameTitle"><small>' +
      t("Manche ", "Round ") +
      (level + 1) +
      "</small>" +
      tip() +
      "</div>" +
      [pizza, optics, sailing][game]() +
      '<div class="feedback" role="status">' +
      message +
      "</div></div>"
    );
  }
  function order() {
    const orders = [
      [2, 2, 0],
      [4, 2, 2],
      [3, 3, 2],
      [1, 4, 0],
      [2, 1, 3],
      [3, 2, 1],
      [1, 3, 4],
      [2, 2, 2],
    ];
    const amounts = level < 3 ? orders[level] : pick(orders.slice(2));
    return {
      amounts,
      cells: Array(8).fill(0),
      ingredient: 1,
      opposite: level >= 4 && amounts[0] === 2,
      heat: 0,
      cooking: false,
    };
  }
  const ingredients = () =>
    t(
      ["Nature", "Tomate", "Olive", "Basilic"],
      ["Plain", "Tomato", "Olive", "Basil"],
    );
  function topping(n) {
    return [
      '<circle r="9" fill="#edb34d" stroke="#a75433" stroke-width="2"/>',
      '<circle r="16" fill="#eb4328" stroke="#a02a19" stroke-width="3"/><path d="M0-12V12M-11 0H11" stroke="#ff9662" stroke-width="4"/><circle r="4" fill="#ffd58d"/>',
      '<circle r="12" fill="none" stroke="#302933" stroke-width="10"/><path d="M-11 0Q-11-10 0-11" stroke="#746274" fill="none" stroke-width="3"/>',
      '<path d="M0 16Q-26 0 4-21Q25 4 0 16Z" fill="#41843a" stroke="#225329" stroke-width="2"/><path d="M0 17L4-14" stroke="#badd74" stroke-width="3"/>',
    ][n];
  }
  const fraction = (n) => ["0", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞", "1"][n];
  const count = (n) => round.cells.filter((i) => i === n).length;
  function pizza() {
    const r = round;
    const request = r.amounts
      .map((n, i) => (n ? fraction(n) + " " + ingredients()[i + 1] : ""))
      .filter(Boolean)
      .join(" · ");
    const guest = t(
      [
        "Les jumelles mouettes",
        "Monsieur Bernard",
        "Le poulpe invisible",
        "L’amirale Sardine",
      ],
      ["Gull twins", "Mr Hermit", "Invisible octopus", "Admiral Sardine"],
    )[level % 4];
    let board = svg(
      '<circle r="155" fill="#a14c23" cy="5"/><circle r="155" fill="#ea9643"/><circle r="145" fill="#ffce72"/>' +
        r.cells
          .map((n, i) => {
            const ang = (Math.PI * (i - 2)) / 4,
              a = ang - Math.PI / 8,
              b = ang + Math.PI / 8;
            const pos = (q) => 135 * Math.cos(q) + " " + 135 * Math.sin(q);
            return (
              '<g tabindex="0" role="button" aria-label="' +
              t("Part ", "Slice ") +
              (i + 1) +
              " · " +
              ingredients()[n] +
              '" data-act="slice ' +
              i +
              '"><path d="M0 0 L' +
              pos(a) +
              " A135 135 0 0 1 " +
              pos(b) +
              ' Z" stroke="#b65c2a" stroke-width="3" fill="' +
              ["#ffdd88", "#ffc875", "#fde4ab", "#ffe29a"][n] +
              '"/><g pointer-events="none" transform="translate(' +
              Math.cos(ang) * 92 +
              " " +
              Math.sin(ang) * 92 +
              ')">' +
              topping(n) +
              '</g><g pointer-events="none" transform="translate(' +
              Math.cos(ang) * 51 +
              " " +
              Math.sin(ang) * 51 +
              ') scale(.6)">' +
              topping(n) +
              "</g></g>"
            );
          })
          .join(""),
      "-166 -166 332 332",
    ).replace('aria-hidden="true"', 'role="group" aria-label="Pizza"');
    return (
      '<div class="split"><div class="board pizza">' +
      board +
      '</div><div><div class="customer">' +
      octopus() +
      "<div><small>" +
      guest +
      "</small><h3>" +
      request +
      "</h3></div></div><p>" +
      (r.opposite
        ? t(
            "Les deux tomates doivent se faire face !",
            "The two tomato slices must face each other!",
          )
        : t(
            "Le reste nature. Un ingrédient par part, sinon les mouettes portent plainte.",
            "Leave the rest plain. One topping per slice, or the gulls will complain.",
          )) +
      "</p>" +
      (r.cooking
        ? "<p>" +
          t(
            "Le four est chaud ! Sors la pizza quand l’aiguille est dans la zone dorée.",
            "Oven’s hot! Take the pizza out in the golden zone.",
          ) +
          '</p><div class="oven"><i id="needle"></i></div><div class="tools">' +
          (r.manual ? btn(t("Chauffer", "Heat"), "heat") : "") +
          btn(t("Sortir la pizza", "Take it out"), "serve", "main") +
          "</div>"
        : "<p>" +
          t(
            "Choisis un ingrédient, puis touche les parts.",
            "Choose a topping and tap slices.",
          ) +
          '</p><div class="ingredients">' +
          ingredients()
            .map((name, i) =>
              btn(
                svg(topping(i), "-23 -23 46 46") + name + " · " + count(i),
                "food " + i,
                "",
                pressed(r.ingredient === i),
              ),
            )
            .join("") +
          '</div><div class="tools">' +
          btn(
            t("Cuisson calme", "Slow baking"),
            "manual",
            "minor",
            pressed(!!r.manual || reduce()),
          ) +
          btn(t("Au four !", "Bake!"), "bake", "main") +
          "</div>") +
      "</div></div>"
    );
  }
  function bake() {
    const r = round;
    const j = r.amounts.findIndex((n, i) => n !== count(i + 1));
    if (j !== -1) {
      const n = r.amounts[j],
        actual = count(j + 1);
      message =
        ingredients()[j + 1] +
        " · " +
        actual +
        "/8. " +
        (actual > n
          ? t("Il y en a trop. Essaie « Nature ».", "Too many. Try Plain.")
          : t("Il en manque.", "You need more.")) +
        " " +
        (n
          ? fraction(n) + " = " + n + "/8."
          : t("Pas sur cette pizza.", "None on this pizza."));
      return draw();
    }
    if (r.opposite && r.cells.indexOf(1) + 4 !== r.cells.lastIndexOf(1)) {
      message = t(
        "Compte quatre pas pour faire un demi-tour.",
        "Count four steps for half a turn.",
      );
      return draw();
    }
    r.cooking = true;
    r.manual = reduce() || r.manual;
    play([220, 330]);
    draw();
    if (!r.manual) {
      const begin = performance.now(),
        id = serial;
      const tick = (now) => {
        if (serial !== id || !$("needle")) return;
        r.heat = 50 - 50 * Math.cos((now - begin) / 980);
        $("needle").style.left = r.heat + "%";
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
  }
  function serve() {
    const golden = round.heat >= 40 && round.heat <= 70;
    finish(
      golden ? 2 : 0,
      (golden
        ? t("Bien dorée ! ", "Golden crust! ")
        : t(
            "Octave a réglé le four à temps ! ",
            "Octave adjusted the oven in time! ",
          )) +
        round.amounts
          .map((n, i) =>
            n
              ? ingredients()[i + 1] + " " + fraction(n) + " = " + n + "/8"
              : "",
          )
          .filter(Boolean)
          .join(" · "),
    );
  }
  // A ray enters from the west. Mirrors switch between / and backslash.
  const layouts = [
    [
      2,
      [
        [12, 0],
        [2, 0],
      ],
      [11, 7, 4],
      [],
    ],
    [
      3,
      [
        [16, 0],
        [6, 0],
        [8, 1],
      ],
      [11, 7, 18],
      [17, 3],
    ],
    [
      1,
      [
        [8, 1],
        [18, 0],
        [16, 0],
      ],
      [7, 13, 17, 21],
      [9, 23],
    ],
    [
      4,
      [
        [22, 0],
        [7, 1],
        [5, 0],
        [15, 1],
      ],
      [21, 12, 6, 16],
      [23, 2, 19],
    ],
    [
      0,
      [
        [3, 1],
        [13, 0],
        [11, 1],
        [6, 1],
      ],
      [1, 8, 12, 2],
      [4, 18],
    ],
    [
      2,
      [
        [11, 1],
        [21, 1],
        [23, 0],
        [3, 0],
      ],
      [16, 22, 18, 8],
      [12, 24],
    ],
  ];
  function sky() {
    const [row, list, stars, rock] = layouts[level % layouts.length];
    const correct = Object.fromEntries(list);
    const mirrors = Object.fromEntries(list.map(([k, d]) => [k, 1 - d]));
    const clear = ray({ row, stars, rock, mirrors: correct }).points.map(
      ([x, y]) => x - 0.5 + 5 * (y - 0.5),
    );
    if (level >= 2) {
      for (const i of [0, 4, 9, 14, 19, 20])
        if (
          !clear.includes(i) &&
          !stars.includes(i) &&
          !rock.includes(i) &&
          !(i in correct) &&
          i !== row * 5 &&
          Math.random() < 0.42
        )
          mirrors[i] = Math.round(Math.random());
    }
    return { row, stars, rock, mirrors, correct, turns: 0 };
  }
  function ray(r) {
    let x = -1,
      y = r.row,
      dx = 1,
      dy = 0,
      points = [[-0.48, y + 0.5]],
      lit = [],
      seen = new Set(),
      hit = "",
      used = [];
    for (let n = 0; n < 120; n++) {
      x += dx;
      y += dy;
      if (x < 0 || x > 4 || y < 0 || y > 4) {
        points.push([x + 0.5, y + 0.5]);
        hit = "edge";
        break;
      }
      const i = x + y * 5;
      points.push([x + 0.5, y + 0.5]);
      if (seen.has([i, dx, dy].join())) {
        hit = "loop";
        break;
      }
      seen.add([i, dx, dy].join());
      if (r.rock.includes(i)) {
        hit = "rock";
        break;
      }
      if (r.stars.includes(i) && !lit.includes(i)) lit.push(i);
      if (i in r.mirrors) {
        used.push(i);
        [dx, dy] = r.mirrors[i] ? [dy, dx] : [-dy, -dx];
      }
    }
    return { points, lit, hit, used };
  }
  function optics() {
    const r = round,
      { points, lit, hit } = ray(r);
    const complete = lit.length === r.stars.length;
    return (
      '<div class="split"><div class="sky"><span class="source" style="top:' +
      (r.row * 20 + 10) +
      '%">➤</span>' +
      svg(
        '<polyline points="' +
          points.map((x) => x.join(",")).join(" ") +
          '" stroke="#ffe68a" fill="none" stroke-width=".054" stroke-linejoin="round"/>',
        "0 0 5 5",
      ) +
      Array.from({ length: 25 }, (_, i) => {
        const coord = "ABCDE"[i % 5] + (1 + Math.floor(i / 5));
        if (i in r.mirrors)
          return btn(
            r.mirrors[i] ? "╲" : "╱",
            "mirror " + i,
            "mirror",
            'aria-label="' +
              coord +
              " " +
              t("miroir", "mirror") +
              " " +
              (r.mirrors[i] ? "↘" : "↗") +
              '"',
          );
        return (
          '<span class="' +
          (lit.includes(i) ? "lit" : "") +
          '">' +
          (r.stars.includes(i) ? "★" : r.rock.includes(i) ? "☁" : "·") +
          "</span>"
        );
      }).join("") +
      "</div><div><h3>" +
      t("La nuit a perdu ses étoiles", "Night lost its stars") +
      "</h3><p>" +
      t(
        "La lumière arrive par la flèche. Touche les miroirs pour allumer toutes les étoiles à la fois. Les nuages arrêtent le rayon.",
        "Light enters at the arrow. Tap mirrors to light all stars at once. Clouds block the beam.",
      ) +
      '</p><div class="total" role="status">★ ' +
      lit.length +
      " / " +
      r.stars.length +
      "</div><p>" +
      (complete
        ? t("La constellation est prête !", "Your constellation is ready!")
        : hit === "rock"
          ? t(
              "Un nuage ! Détourne le rayon avant le nuage.",
              "A cloud! Redirect the ray before the cloud.",
            )
          : t("Observe le premier virage.", "Watch the first turn.")) +
      "</p>" +
      btn(
        t("Illuminer le port", "Light the port"),
        "shine",
        "main",
        complete ? "" : "disabled",
      ) +
      "</div></div>"
    );
  }
  // The crossing has three lanes. A planned sequence always reaches the cargo target.
  function sea() {
    const rows = Array.from(
      { length: Math.min(4 + Math.floor(level / 2), 8) },
      () => {
        const a = pick([1, 2, 3, 4]),
          b = pick([1, 2, 3]);
        return pick([
          [a, 0, b],
          [0, b, a],
          [a, b, 0],
        ]);
      },
    );
    const solution = rows.map(() => pick([0, 1, 2]));
    return {
      rows,
      solution,
      target: rows.reduce((n, r, i) => n + r[solution[i]], 0),
      lane: 1,
      history: [],
      manual: reduce(),
      running: false,
      progress: 0,
    };
  }
  function loads() {
    return round.history.reduce((a, x) => a + x, 0);
  }
  function sailing() {
    const r = round,
      j = r.history.length;
    return (
      '<div class="split"><div class="water" id="water"><div class="waves"></div><div id="buoys"></div><div id="ship">' +
      boat() +
      '</div></div><div><div class="seaScore" role=status>' +
      loads() +
      " / " +
      r.target +
      " kg</div><h3>" +
      t("La course aux colis", "Parcel run") +
      "</h3><p>" +
      t("Livre exactement ", "Deliver exactly ") +
      r.target +
      t(
        " kg. Choisis une voie à chaque rangée. La bouée bleue ne charge rien. Tu peux revenir en arrière.",
        " kg. Choose one lane in each row. Blue buoys add nothing. You can rewind.",
      ) +
      "</p><p>" +
      t("Cargaison", "Cargo") +
      " · " +
      (r.history.join(" + ") || "0") +
      " = " +
      loads() +
      ' kg</p><div id="choices" class="lanes">' +
      r.rows[j]
        .map((n, i) =>
          btn(
            ["↖", "↑", "↗"][i] + " " + n + " kg",
            "lane " + i,
            "",
            pressed(i === r.lane),
          ),
        )
        .join("") +
      '</div><div class="tools">' +
      btn(
        t("↶ Une rangée", "↶ One row"),
        "rewind",
        "minor",
        !j ? "disabled" : "",
      ) +
      btn(
        r.running ? t("Pause", "Pause") : t("Course en direct", "Live race"),
        "run",
        "minor",
      ) +
      btn(t("Avancer", "Advance"), "step", "main") +
      "</div><small>" +
      t(
        "Mode tranquille par défaut. En direct, dirige le bateau avec ← → ou touche une voie.",
        "Turn-based by default. In live mode steer with ← → or tap a lane.",
      ) +
      "</small></div></div>"
    );
  }
  function paintSea() {
    if (!$("water")) return;
    const r = round,
      j = r.history.length;
    $("ship").style.left = r.lane * 33.333 + 16.666 + "%";
    $("buoys").innerHTML = r.rows
      .slice(j, j + 3)
      .map((row, k) =>
        row
          .map(
            (n, i) =>
              '<button data-act="lane ' +
              i +
              '" ' +
              (k ? 'disabled tabindex="-1"' : "") +
              ' class="buoy ' +
              (!n ? "zero" : "") +
              '" style="left:' +
              (i * 33.33 + 16.66) +
              "%;top:" +
              (56 - k * 23) +
              '%">' +
              n +
              "</button>",
          )
          .join(""),
      )
      .join("");
    $("buoys").style.transform = "translateY(" + 23 * r.progress + "%)";
  }
  function canReach() {
    const r = round,
      need = r.target - loads();
    let possible = new Set([0]);
    for (const row of r.rows.slice(r.history.length))
      possible = new Set([...possible].flatMap((a) => row.map((b) => a + b)));
    return possible.has(need);
  }
  function advance() {
    const r = round;
    r.history.push(r.rows[r.history.length][r.lane]);
    r.progress = 0;
    if (r.history.length === r.rows.length && loads() === r.target)
      return finish(
        2,
        r.history.join(" + ") +
          " = " +
          r.target +
          " kg. " +
          t("Le pique-nique est sauvé !", "The picnic is saved!"),
      );
    if (!canReach()) {
      const bad = loads();
      r.history.pop();
      stop();
      r.running = false;
      message =
        t("Avec ", "With ") +
        bad +
        t(
          " kg, impossible de finir juste. Rejoue cette rangée.",
          " kg the remaining rows cannot reach the target. Try this row again.",
        );
      play([220, 180]);
    } else {
      message = t("Encore ", "Still need ") + (r.target - loads()) + " kg.";
      play([392]);
    }
    draw();
  }
  function run() {
    const r = round;
    stop();
    r.running = !r.running;
    draw();
    if (!r.running) return;
    const token = serial;
    let last = performance.now();
    function tick(now) {
      if (token !== serial || !r.running || win || !$("buoys")) return;
      if (!document.hidden)
        r.progress +=
          Math.min(60, now - last) / (3200 - Math.min(level, 6) * 200);
      last = now;
      $("buoys").style.transform = "translateY(" + 23 * r.progress + "%)";
      if (r.progress >= 1) advance();
      if (serial === token) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function clue() {
    const r = round;
    if (game === 0)
      return r.cooking
        ? t(
            "La zone dorée donne deux coquillages de plus.",
            "The golden zone awards two extra shells.",
          )
        : r.amounts
            .map((n, i) => ingredients()[i + 1] + " " + n + "/8")
            .join(" · ");
    if (game === 1) {
      const path = ray(r),
        i = path.used.find(
          (i) => i in r.correct && r.correct[i] !== r.mirrors[i],
        );
      return i === undefined
        ? t("Toutes les étoiles sont allumées.", "All stars lit.")
        : t("Observe le miroir ", "Look at mirror ") +
            "ABCDE"[i % 5] +
            (1 + Math.floor(i / 5)) +
            t(
              " en comptant depuis le coin supérieur gauche. Un miroir à 45° fait tourner le rayon d’un quart de tour.",
              " counting from top left. A 45° mirror turns the beam a quarter turn.",
            );
    }
    const options = r.rows[r.history.length].filter((n) => {
      r.history.push(n);
      const ok = canReach();
      r.history.pop();
      return ok;
    });
    return (
      t(
        "Une possibilité pour cette rangée : ",
        "One possible load this row: ",
      ) +
      options[0] +
      " kg."
    );
  }
  function act(cmd) {
    if (place !== "game") return;
    const [op, v] = cmd.split(" "),
      i = +v,
      r = round;
    if (op === "again") return start(game);
    if (win) return;
    message = "";
    if (op === "tip") {
      tips++;
      message = clue();
      if (r.cooking || r.running) {
        document.querySelector(".feedback").textContent = message;
        return;
      }
    } else if (op === "slice" && !r.cooking) {
      r.cells[i] = r.ingredient;
      play([300 + i * 28]);
    } else if (op === "food") r.ingredient = i;
    else if (op === "manual") r.manual = !r.manual;
    else if (op === "bake") return bake();
    else if (op === "heat") {
      r.heat = (r.heat + 10) % 110;
      $("needle").style.left = r.heat + "%";
      return;
    } else if (op === "serve") return serve();
    else if (op === "mirror") {
      r.mirrors[i] = 1 - r.mirrors[i];
      r.turns++;
      play([330 + ray(r).lit.length * 85]);
    } else if (op === "shine" && ray(r).lit.length === r.stars.length)
      return finish(
        tips ? 0 : 2,
        t(
          "Chaque miroir renvoie le rayon à angle droit. Tu as éclairé ",
          "Each mirror turns this beam 90 degrees. You lit ",
        ) +
          r.stars.length +
          t(" étoiles en ", " stars in ") +
          r.turns +
          t(" gestes.", " moves."),
      );
    else if (op === "run") return run();
    else if (op === "step") return advance();
    else if (op === "rewind") {
      stop();
      r.running = false;
      r.progress = 0;
      r.history.pop();
    } else if (op === "lane") {
      r.lane = i;
      paintSea();
      document
        .querySelectorAll("#choices button")
        .forEach((b, k) => b.setAttribute("aria-pressed", k === i));
      return;
    }
    draw();
  }
  document.addEventListener("keydown", (e) => {
    if (place !== "game" || win) return;
    if (e.target.matches("g[data-act]") && [" ", "Enter"].includes(e.key)) {
      e.preventDefault();
      act(e.target.dataset.act);
    }
    if (game === 2 && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      act(
        "lane " +
          Math.max(
            0,
            Math.min(2, round.lane + (e.key === "ArrowRight" ? 1 : -1)),
          ),
      );
    }
  });
  return { start, stop, index, panel, act, paintSea };
})();
