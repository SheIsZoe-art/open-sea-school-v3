function recallKey(i) {
  return data.lang + "-" + catalog[data.lang][i].id;
}
function recall(i) {
  const m = catalog[data.lang][i],
    k = recallKey(i);
  $("app").innerHTML =
    btn(tr("Bibliothèque", "Library"), "go('library')") +
    "<h1>" +
    esc(m.title) +
    "</h1><article><h2>" +
    tr("Explique cette idée de mémoire", "Explain this idea from memory") +
    "</h2><label>" +
    tr(
      "Invente un exemple et justifie-le.",
      "Invent an example and justify it.",
    ) +
    "<textarea id=free maxlength=3000></textarea></label><details><summary>" +
    tr("Comparer avec le cours", "Compare with the lesson") +
    "</summary><p>" +
    esc(m.lesson) +
    "</p><blockquote>" +
    esc(m.example) +
    "</blockquote><p>" +
    esc(m.activity) +
    "</p><p>" +
    tr(
      "As-tu utilisé la notion dans une situation différente ?",
      "Did you use the idea in a different setting?",
    ) +
    "</p>" +
    btn(
      tr("À revoir demain", "Revisit tomorrow"),
      "scheduleCard(" + i + ",1)",
    ) +
    btn(
      tr("À revoir dans une semaine", "Revisit in a week"),
      "scheduleCard(" + i + ",7)",
    ) +
    "</details><details><summary>" +
    tr("Ma dernière explication", "My last explanation") +
    "</summary>" +
    esc(data.notes[k]) +
    "</details></article>";
  $("free").value = data.notes[k + "draft"] || "";
  $("free").oninput = () => {
    data.notes[k + "draft"] = $("free").value;
    save();
  };
  $("app").focus();
  scrollTo(0, 0);
}
function scheduleCard(i, days) {
  const k = recallKey(i);
  data.notes[k] = $("free").value;
  delete data.notes[k + "draft"];
  data.notes[k + "due"] = Date.now() + days * 86400000;
  go("log");
}
function scheduled() {
  return catalog[data.lang]
    .map((m, i) => [m, i, data.notes[recallKey(i) + "due"]])
    .filter((v) => Number.isSafeInteger(v[2]))
    .sort((a, b) => a[2] - b[2])
    .map(([m, i, d]) =>
      btn(
        (d <= Date.now() ? "⚑ " : "") +
          new Date(d).toLocaleDateString(data.lang) +
          " · " +
          esc(m.title),
        "recall(" + i + ")",
      ),
    )
    .join("");
}
