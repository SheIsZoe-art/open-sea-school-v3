let value = 0,
  marks = [],
  hiddenCode = false,
  n = 3,
  variant = 0,
  assisted = false;
const phrases = {
  1: [
    "La barque des marins|avance|avancent",
    "Les voiles du bateau|claquent|claque",
    "Les oiseaux du port|chantent|chante",
    "Le phare des îles|brille|brillent",
    "La carte des ports|tombe|tombent",
    "Les clés du coffre|tombent|tombe",
    "Les vagues du large|arrivent|arrive",
    "Le vent des mers|souffle|soufflent",
  ],
  4: [
    "Where … the boat?|is|are",
    "Where … the boats?|are|is",
    "Where … my friends?|are|is",
    "Where … the harbour?|is|are",
    "Where … the island?|is|are",
    "Where … our maps?|are|is",
    "Where … the sailors?|are|is",
    "Where … the flag?|is|are",
  ],
};
function resetLab() {
  variant = (variant + 1) % 4;
  n = 1 + ((variant + step) % 5);
  if (id === 9) n = String(Math.floor(100 + Math.random() * 900));
  marks = [];
  value = 0;
  hiddenCode = false;
  assisted = false;
}
function model() {
  const t = step >= 5,
    sentence = phrases[id]?.[variant + (t ? 4 : 0)]?.split("|");
  const target = [n, 1, t ? 10 - n : n, n, 1, n, 11 - n, t ? 8 - n : n, n, n][
    id
  ];
  const shown = t
    ? [n + "/8", "", n, n * 2, "", 20 - 2 * n, n, n, 1 + 2 * n, ""][id]
    : id === 9
      ? ""
      : n;
  const prompt = sentence
    ? (t ? course()[13] : course()[11]) + " " + sentence[0]
    : t
      ? course()[13] + " " + shown
      : course()[11] + " " + shown + " " + course()[12];
  return { sentence, target, prompt };
}
function diagram() {
  const total = marks.filter(Boolean).length;
  const strip = (a, b) =>
    '<div class="strip" aria-hidden="true">' +
    Array.from(
      { length: b },
      (_, i) => "<i>" + (i < a ? "●" : "·") + "</i>",
    ).join("") +
    "</div>";
  const range = (label, max = 10) =>
    "<label>" +
    label +
    " <input type=range min=0 max=" +
    max +
    ' value="' +
    value +
    '" oninput="setAnswer(+this.value);updateReading()"></label>';
  const { sentence } = model();
  if (sentence)
    return [1, 2]
      .sort(() => 0)
      .map((k) => (variant % 2 ? 3 - k : k))
      .map((k) => btn(sentence[k], "choose(" + k + ")", value === k))
      .join("");
  if (id === 9)
    return hiddenCode
      ? "<label>" +
          tr("Code mémorisé", "Recalled code") +
          ' <input inputmode=numeric maxlength=3 oninput="setAnswer(this.value)"></label>'
      : "<h2>" +
          n +
          "</h2>" +
          btn(tr("Cacher", "Hide"), "hiddenCode=true;redraw()");
  if (id === 6)
    return (
      '<div class="mirror">' +
      Array.from({ length: 10 }, (_, i) =>
        btn(
          i + 1 + (i + 1 === n ? " ★" : ""),
          "choose(" + (i + 1) + ")",
          value === i + 1,
        ),
      ).join("") +
      "</div>"
    );
  if ([0, 7].includes(id))
    return (
      '<div class="tiles">' +
      Array.from({ length: 8 }, (_, i) =>
        btn(
          i + 1 + " " + (marks[i] ? "●" : "○"),
          "toggleMark(" + i + ")",
          !!marks[i],
        ),
      ).join("") +
      "</div>" +
      (id === 7 ? btn(tr("Écouter", "Play"), "playBeat()") : "") +
      "<p>" +
      total +
      " / 8 · " +
      (id === 7 ? tr("frappes", "hits") : tr("parts", "slices")) +
      "</p>"
    );
  return (
    range(
      {
        2: tr("Vapeur", "Vapour"),
        3: tr("Cases", "Squares") + " × 2 km",
        5: tr("Cordes", "Ropes") + " × 2",
        8: tr("Tours", "Turns") + " × 2",
      }[id],
    ) +
    '<output id="reading">' +
    readout() +
    "</output>" +
    strip(value, 10)
  );
}
function readout() {
  return (
    value +
    " → " +
    {
      2: 10 - value + tr(" liquides", " liquid"),
      3: value * 2 + " km",
      5: 20 - value + tr(" jetons", " tokens"),
      8: "1 + " + value + " × 2 = " + (1 + value * 2),
    }[id]
  );
}
function updateReading() {
  $("reading").innerHTML = readout();
  document
    .querySelectorAll(".strip i")
    .forEach((el, i) => (el.textContent = i < value ? "●" : "·"));
  $("feedback").textContent = "";
}
function redraw() {
  const pos = Array.from($("lab").querySelectorAll("button")).indexOf(
    document.activeElement,
  );
  $("lab").innerHTML = diagram();
  $("feedback").textContent = "";
  const buttons = $("lab").querySelectorAll("button");
  if (buttons[pos]) buttons[pos].focus();
  else $("lab").querySelector("input")?.focus();
}
function choose(k) {
  value = k;
  redraw();
}
function toggleMark(i) {
  marks[i] = !marks[i];
  value = marks.filter(Boolean).length;
  redraw();
}
let audio;
function playBeat() {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  marks.forEach((on, i) => {
    if (on) {
      const osc = audio.createOscillator(),
        gain = audio.createGain(),
        at = audio.currentTime + i * 0.38;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(at);
      osc.stop(at + 0.12);
    }
  });
}
function check() {
  const m = model(),
    r = record();
  if (id === 9 && !hiddenCode) return;
  r.attempts++;
  if (String(value) !== String(m.target)) {
    assisted = true;
    r.errors++;
    r.level = Math.max(r.level, 2);
    $("feedback").textContent =
      (m.sentence
        ? course()[5]
        : id === 9
          ? tr(
              "Regroupe les chiffres puis recommence.",
              "Group digits and start again.",
            )
          : id === 6
            ? course()[5]
            : value < m.target
              ? tr("Essaie une valeur plus grande.", "Try a larger value.")
              : tr("Essaie une valeur plus petite.", "Try a smaller value.")) +
      " " +
      (r.errors >= 2 ? course()[7] : "");
    save();
    return;
  }
  const now = Date.now();
  if (step === 4 && !assisted) r.solo = true;
  if (step === 5 && !assisted && r.solo && r.level < 4) {
    r.level = 4;
    r.due = now + 86400000;
  }
  if (step === 7 && !assisted && r.due && r.due <= now) {
    r.level = 5;
    r.due = now + 604800000;
  }
  r.level = Math.max(r.level, r.solo ? 3 : 2);
  save();
  $("lab").innerHTML =
    "<strong>" +
    tr("Réussi", "Success") +
    " · " +
    levels()[r.level] +
    "</strong>";
  $("feedback").textContent = course()[5];
  $("verify").disabled = true;
  $("again").focus();
}

function setAnswer(v) {
  value = v;
}
