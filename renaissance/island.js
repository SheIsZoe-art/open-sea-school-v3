const $ = (id) => document.getElementById(id);
const profile = "open-sea-mirabelle-1";
const initial = {
  lang: "fr",
  name: "Pip",
  coat: 0,
  fur: 0,
  hat: 0,
  shells: 4,
  levels: [0, 0, 0],
  owned: [0, 1],
  places: [0, 1, -1, -1, -1, -1, -1],
  secrets: [],
  sound: false,
  calm: false,
  party: false,
};
let state = structuredClone(initial);
try {
  const saved = JSON.parse(localStorage.getItem(profile));
  if (saved?.levels?.length === 3) state = { ...state, ...saved };
} catch {}
const t = (a, b) => (state.lang === "fr" ? a : b);
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (label, action, style = "", attrs = "") =>
  '<button class="' +
  style +
  '" data-act="' +
  action +
  '" ' +
  attrs +
  ">" +
  label +
  "</button>";
const pressed = (on) => 'aria-pressed="' + on + '"';
const names = () =>
  t(
    ["Chez Octave", "Observatoire", "Chantier naval", "Ma maison"],
    ["Octave’s pizza", "Observatory", "Boatyard", "My cottage"],
  );
const festival = () => state.levels.every((n) => n > 0);
const save = () => {
  try {
    localStorage.setItem(profile, JSON.stringify(state));
  } catch {
    $("alert").textContent = t(
      "Stockage local indisponible.",
      "Local storage unavailable.",
    );
  }
};
let voice,
  place = "",
  line = 0,
  moveToken = 0,
  selected = 1;
const reduce = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches || state.calm;
function play(notes = [440, 660]) {
  if (!state.sound || !window.AudioContext) return;
  voice ??= new AudioContext();
  voice.resume();
  notes.forEach((f, i) => {
    const a = voice.currentTime + 0.12 * i,
      o = voice.createOscillator(),
      g = voice.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.001, a);
    g.gain.linearRampToValueAtTime(0.11, a + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, a + 0.4);
    o.connect(g);
    g.connect(voice.destination);
    o.start(a);
    o.stop(a + 0.45);
  });
}
function shell() {
  return (
    '<span class="money">' +
    gem() +
    " " +
    state.shells +
    ' <span class="sr">' +
    t("coquillages", "shells") +
    "</span></span>"
  );
}
const areas = [
  [26, 29, 25, 32],
  [76, 23, 23, 36],
  [19, 60, 30, 31],
  [79, 59, 25, 32],
];
const destinations = [
  [31, 38],
  [71, 38],
  [36, 61],
  [68, 70],
  [54, 55],
  [51, 42],
  [45, 74],
  [63, 67],
];
function flag(i) {
  return (
    '<span class="flag" style="--pole:' +
    ["#ff7b55", "#ffdc62", "#51dfcf"][i] +
    '">★</span>'
  );
}
function world() {
  document.documentElement.lang = state.lang;
  document.body.classList.toggle("still", state.calm);
  $("world").innerHTML =
    '<div class="top">' +
    btn(otter() + "<b>" + esc(state.name) + "</b>", "dress", "profile") +
    '<div class="brand">Port Mirabelle <small>Open Sea School</small></div>' +
    btn(shell(), "book", "wallet") +
    btn("☰", "menu", "menu", 'aria-label="Menu"') +
    "</div>" +
    '<section id="map" class="' +
    (state.party ? "sunset" : "") +
    '" aria-label="Port Mirabelle"><img class="isle" src="island.png" draggable="false" alt="">' +
    Array.from(
      { length: 16 },
      (_, i) =>
        '<i class="spark" style="left:' +
        (2 + i * 6.3) +
        "%;top:" +
        (i % 2 ? 7 + (i % 6) : 89 + (i % 7)) +
        "%;animation-delay:-" +
        i * 0.33 +
        's">✦</i>',
    ).join("") +
    (state.party
      ? Array.from(
          { length: 14 },
          (_, i) =>
            '<i class="lantern" style="left:' +
            (8 + i * 6.4) +
            "%;top:" +
            (8 + Math.sin(i * 0.7) * 3) +
            "%;animation-delay:-" +
            i * 0.36 +
            's"></i>',
        ).join("")
      : "") +
    areas
      .map(([x, y, w, h], i) =>
        btn(
          "<span>" + names()[i] + "</span>" + (state.levels[i] ? flag(i) : ""),
          "door " + i,
          "door d" + i,
          'style="left:' +
            x +
            "%;top:" +
            y +
            "%;width:" +
            w +
            "%;height:" +
            h +
            '%"',
        ),
      )
      .join("") +
    btn(
      captain() + "<span>!</span>",
      "door 4",
      "captain",
      'aria-label="' + t("Parler à Pince", "Talk to Claw") + '"',
    ) +
    ["Phare", "Étoile", "Boîte aux lettres"]
      .map((v, i) =>
        btn(
          state.secrets.includes(i) ? "" : "✦",
          "door " + (5 + i),
          "secret s" + i,
          'aria-label="' + t(v, ["Lighthouse", "Starfish", "Mailbox"][i]) + '"',
        ),
      )
      .join("") +
    '<div id="pip">' +
    otter() +
    '</div><div id="toast" role=status></div></section>' +
    "<nav>" +
    btn(
      captain() + "<span>" + t("Pince", "Claw") + "</span>",
      "door 4",
      "talk",
    ) +
    btn(
      "<b>" +
        t("La fête des lanternes", "Lantern festival") +
        "</b><span>" +
        state.levels.map((v, i) => (v ? "★" : "☆")).join(" ") +
        "　" +
        (festival() ? t("Prête !", "Ready!") : t("Mon carnet", "My log")) +
        "</span>",
      "book",
      "journal",
    ) +
    btn(t("Ma maison", "My cottage"), "door 3", "home") +
    '</nav><div class="mobile">' +
    "<strong>" +
    (festival()
      ? t("Les mouettes sont là !", "The gulls are here!")
      : t(
          "400 mouettes, trois chips… Au secours !",
          "400 gulls, three crisps… Help!",
        )) +
    "</strong>" +
    names()
      .slice(0, 3)
      .map((v, i) =>
        btn(
          [octopus(), furnishing(6), boat()][i] +
            "<span>" +
            v +
            "<small>" +
            t(
              [
                "Partage une pizza en huit",
                "Fais ricocher la lumière",
                "Pilote le bateau de livraison",
              ],
              [
                "Split a pizza into eighths",
                "Bounce a beam of light",
                "Steer the delivery boat",
              ],
            )[i] +
            "</small></span>" +
            (state.levels[i] ? "★" : "→"),
          "door " + i,
        ),
      )
      .join("") +
    "</div>";
}
let toastId;
function toast(text) {
  $("toast").textContent = text;
  clearTimeout(toastId);
  toastId = setTimeout(() => ($("toast").textContent = ""), 4700);
}
async function walk(i, x, y) {
  const token = ++moveToken,
    pip = $("pip");
  const dest = destinations[i] || [x, y];
  const route = [[49, 54], dest];
  if (i === -1 || Math.abs(parseFloat(pip.style.left || 47) - 49) < 6)
    route.shift();
  pip.classList.add("walking");
  for (const [a, b] of route) {
    if (token !== moveToken) return;
    const ms = reduce()
      ? 0
      : Math.min(
          520,
          Math.hypot(
            a - parseFloat(pip.style.left || 47),
            b - parseFloat(pip.style.top || 58),
          ) * 23,
        );
    pip.style.transitionDuration = ms + "ms";
    pip.style.left = a + "%";
    pip.style.top = b + "%";
    pip.style.setProperty("--size", 0.56 + b / 125);
    if (ms) await new Promise((r) => setTimeout(r, ms));
  }
  if (token !== moveToken) return;
  pip.classList.remove("walking");
  if (i === -1) return;
  if (i < 3) {
    Games.start(i);
    return;
  }
  if (i === 3) return open("house");
  if (i === 4) return open("talk");
  const found = i - 5;
  if (!state.secrets.includes(found)) {
    state.secrets.push(found);
    state.shells += 2;
    save();
    world();
    play([523, 660, 784]);
    toast(
      t("Trouvaille ! +2 coquillages. ", "Found it! +2 shells. ") +
        secretLines()[found],
    );
  } else toast(secretLines()[found]);
}
function secretLines() {
  return t(
    [
      "Le phare cligne de l’œil. Deux fois.",
      "Cette étoile a cinq bras et zéro envie de faire la vaisselle.",
      "Une lettre de maman. « Pense à rentrer avant tes 40 ans. »",
    ],
    [
      "The lighthouse winked. Twice.",
      "Five arms, zero interest in washing dishes.",
      "A letter from Mum. “Be home before you turn 40.”",
    ],
  );
}
function open(view) {
  moveToken++;
  place = view;
  if (!$("window").open) $("window").showModal();
  draw();
  $("window").scrollTop = 0;
}
function draw() {
  const focus = document.activeElement?.dataset.act;
  $("window").className = place;
  const title = {
    menu: "Menu",
    talk: t("Capitaine Pince", "Captain Claw"),
    house: names()[3],
    book: t("La fête des lanternes", "Lantern festival"),
    dress: t("Ma petite loutre", "My little otter"),
    game: names()[Games.index()],
  }[place];
  const html = { menu, book, house, dress, talk, game: Games.panel }[place]();
  $("panel").innerHTML =
    "<header><h2>" +
    title +
    "</h2>" +
    shell() +
    btn(
      "×",
      "close",
      "close",
      'aria-label="' + t("Retour au port", "Back to port") + '"',
    ) +
    "</header>" +
    html;
  Games.paintSea();
  const active = Array.from($("panel").querySelectorAll("[data-act]")).find(
    (b) => b.dataset.act === focus,
  );
  (active || $("panel").querySelector(".close")).focus({ preventScroll: true });
}
function menu() {
  return (
    '<div class="menuList">' +
    btn(
      t("Son", "Sound") + " · " + (state.sound ? "ON" : "OFF"),
      "audio",
      "",
      pressed(state.sound),
    ) +
    btn(
      t("Mouvements réduits", "Reduced motion"),
      "calm",
      "",
      pressed(state.calm),
    ) +
    btn(t("English", "Français"), "language") +
    btn(t("Personnaliser ma loutre", "Customise my otter"), "dress") +
    '<a href="../index.html">' +
    t("Retour au campus V3", "Back to V3 campus") +
    "</a></div><p>Open Sea School · Renaissance · KETH / BEKW-code · SheIsZoe</p><p>" +
    t(
      "La progression reste sur cet appareil dans ce navigateur.",
      "Progress stays on this device in this browser.",
    ) +
    "</p>"
  );
}
function talk() {
  const lines = t(
    [
      "Pip ! J’ai promis une fête aux mouettes. Elles sont déjà 400 et je n’ai que trois chips.",
      "Gagne un fanion dans chaque lieu. Sers une pizza, guide la lumière et rapporte des provisions du large.",
      "Si tu trouves trois petites étincelles sur l’île, tu auras de quoi décorer ta maison. Moi, j’ai trouvé une chaussette.",
      "Je suis le seul capitaine qui puisse applaudir en épluchant une banane. Enfin… en théorie.",
    ],
    [
      "Pip! I promised the gulls a party. Four hundred guests, three crisps.",
      "Earn one flag at each stop. Serve pizza, guide light and bring supplies from sea.",
      "Find three sparkles on the island to decorate your cottage. All I found was a sock.",
      "I’m the only captain who can clap while peeling a banana. In theory.",
    ],
  );
  return (
    '<div class="chat">' +
    captain() +
    "<p>" +
    esc(lines[line % 4].replace("Pip", state.name)) +
    "</p></div>" +
    btn(t("Et ensuite ?", "Tell me more"), "chat") +
    btn(t("Voir les missions", "See missions"), "book", "main")
  );
}
function book() {
  return (
    "<p>" +
    t(
      "Trois fanions pour allumer le port ! Chaque réussite rapporte des coquillages pour ta maison.",
      "Light the port with three flags! Each win earns shells for your cottage.",
    ) +
    "</p>" +
    names()
      .slice(0, 3)
      .map((n, i) =>
        btn(
          (state.levels[i] ? "★ " : "☆ ") + n + " · " + state.levels[i] + " →",
          "start " + i,
          "task",
        ),
      )
      .join("") +
    "<p>" +
    t("Secrets trouvés", "Secrets found") +
    " · " +
    state.secrets.length +
    "/3</p>" +
    btn(t("Décorer", "Decorate"), "house") +
    (festival()
      ? btn(
          state.party
            ? t("Revenir au matin", "Return to daytime")
            : t("Allumer les lanternes", "Light the lanterns"),
          "party",
          "main",
        )
      : "")
  );
}
function dress() {
  return (
    '<div class="dresser">' +
    otter() +
    "<div><label>" +
    t("Surnom", "Nickname") +
    ' <input maxlength="14" id="name" value="' +
    esc(state.name) +
    '"></label>' +
    ["fur", "coat", "hat"]
      .map(
        (k, i) =>
          '<div class="line"><strong>' +
          t(["Pelage", "Veste", "Chapeau"], ["Fur", "Jacket", "Hat"])[i] +
          "</strong>" +
          Array.from({ length: [4, 5, 4][i] }, (_, j) =>
            btn(
              i === 2
                ? t(
                    ["Mer", "Laine", "Paille", "Sans"],
                    ["Sea", "Wool", "Straw", "None"],
                  )[j]
                : '<i class="swatch" style="background:' +
                    (i === 0
                      ? ["#a75830", "#754332", "#d69551", "#655a64"]
                      : colors)[j] +
                    '"></i>',
              "wear " + k + " " + j,
              "",
              pressed(state[k] === j) +
                ' aria-label="' +
                k +
                " " +
                (j + 1) +
                '"',
            ),
          ).join("") +
          "</div>",
      )
      .join("") +
    "</div></div>" +
    btn(t("Au port !", "Back to port"), "close", "main")
  );
}
const prices = [0, 0, 3, 5, 6, 8, 9],
  spots = [
    [47, 96],
    [13, 80],
    [83, 80],
    [28, 92],
    [68, 93],
    [12, 98],
    [90, 98],
  ];
function house() {
  const items = t(
    ["Tapis", "Palmier", "Lampe", "Fauteuil", "Coffre", "Aquarium", "Étoile"],
    ["Rug", "Palm", "Lamp", "Chair", "Chest", "Aquarium", "Star"],
  );
  return (
    '<div class="room">' +
    spots
      .map(([x, y], j) => {
        const i = state.places.indexOf(j);
        return btn(
          i < 0 ? "+" : furnishing(i),
          "spot " + j,
          "prop " + (i === 0 ? "rug" : ""),
          'style="left:' +
            x +
            "%;bottom:" +
            (100 - y) +
            '%" aria-label="' +
            (items[i] || t("Emplacement", "Spot")) +
            " " +
            (j + 1) +
            '"',
        );
      })
      .join("") +
    "</div><p>" +
    t(
      "Choisis un objet, puis touche son emplacement. Deux objets peuvent échanger leur place.",
      "Pick a furnishing, then its spot. Items can swap places.",
    ) +
    '</p><div class="shop">' +
    items
      .map((n, i) =>
        btn(
          furnishing(i) +
            n +
            (state.owned.includes(i) ? "" : " · " + prices[i] + " ◈"),
          "item " + i,
          "",
          pressed(selected === i),
        ),
      )
      .join("") +
    "</div>" +
    (state.owned.includes(selected)
      ? btn(t("Ranger cet objet", "Store item"), "store")
      : btn(
          t("Acheter pour ", "Buy for ") + prices[selected] + " ◈",
          "buy",
          "main",
          state.shells < prices[selected] ? "disabled" : "",
        )) +
    '<span id="receipt" role="status"></span>'
  );
}
function closeView() {
  Games.stop();
  $("window").close();
  place = "";
  world();
  $("world").focus({ preventScroll: true });
}
function reward(i, bonus) {
  state.levels[i]++;
  state.shells += 3 + bonus;
  save();
  world();
  play([392, 523, 659, 784]);
}
function action(cmd) {
  const [op, v, w] = cmd.split(" "),
    i = +v;
  if (op === "door") return walk(i);
  if (op === "close") return closeView();
  if (["book", "menu", "house", "dress"].includes(op)) {
    Games.stop();
    return open(op);
  }
  if (op === "start") return Games.start(i);
  if (op === "chat") line++;
  else if (op === "audio") {
    state.sound = !state.sound;
    play();
  } else if (op === "calm") state.calm = !state.calm;
  else if (op === "language") state.lang = t("en", "fr");
  else if (op === "party") {
    state.party = !state.party;
    save();
    play([392, 494, 587, 784, 880, 784]);
    return closeView();
  } else if (op === "wear") state[v] = +w;
  else if (op === "item") selected = i;
  else if (op === "store") state.places[selected] = -1;
  else if (
    op === "buy" &&
    !state.owned.includes(selected) &&
    state.shells >= prices[selected]
  ) {
    state.shells -= prices[selected];
    state.owned.push(selected);
    play();
    state.places[selected] = spots.findIndex(
      (_, j) => !state.places.includes(j),
    );
  } else if (op === "spot") {
    if (!state.owned.includes(selected)) {
      $("receipt").textContent = t(
        " Achète cet objet d’abord.",
        " Buy this item first.",
      );
      return;
    }
    const old = state.places.indexOf(i);
    if (old !== -1) state.places[old] = state.places[selected];
    state.places[selected] = i;
  } else return Games.act(cmd);
  save();
  world();
  draw();
}
document.addEventListener("click", (e) => {
  const item = e.target.closest("[data-act]");
  if (item) return action(item.dataset.act);
  if (e.target.closest("#map")) {
    const r = $("map").getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * 100,
      y = ((e.clientY - r.top) / r.height) * 100;
    walk(-1, Math.min(61, Math.max(38, x)), Math.min(69, Math.max(45, y)));
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "name") {
    state.name = e.target.value.trim() || "Pip";
    save();
    world();
  }
});
$("window").oncancel = (e) => {
  e.preventDefault();
  closeView();
};
world();
