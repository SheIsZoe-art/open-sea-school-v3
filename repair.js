// Create a near-miss from the live example, so prompts and explanations stay aligned.
function captainPuzzle(p, t) {
  const index = (n) => Math.floor(Math.random() * n);
  let lead = "";
  if (p.type === "pairs") {
    const i = index(p.pairs.length),
      j = p.pairs.findIndex((a) => a[1] !== p.pairs[i][1]);
    if (j < 0) return false;
    p.links = Object.fromEntries(p.pairs.map((_, k) => [k, k]));
    p.links[i] = j;
    p.links[j] = i;
    lead = t(
      "Pince a croisé deux liens. Retrouve les deux bonnes paires.",
      "Claw crossed two links. Restore both pairs.",
    );
  } else if (p.type === "order") {
    const indices = p.steps
      .map((_, i) => i)
      .filter((i) => i > 0 && p.steps[i] !== p.steps[i - 1]);
    if (!indices.length) return false;
    const i = indices[index(indices.length)];
    p.items.sort((a, b) => a.id - b.id);
    p.items.forEach((x) => (x.zone = 1));
    [p.items[i - 1], p.items[i]] = [p.items[i], p.items[i - 1]];
    lead = t(
      "Deux étapes voisines ont été inversées. Retire les étapes à partir de la première erreur puis replace-les.",
      "Two neighbours have traded places. Move the steps from the first error back to the tray and rebuild the ending.",
    );
  } else if (p.type === "sort") {
    if (p.zones.length < 3) return false;
    p.items.forEach((x) => (x.zone = x.dest));
    const x = p.items[index(p.items.length)];
    x.zone = (x.dest % (p.zones.length - 1)) + 1;
    lead = t(
      "Une pièce se cache dans la mauvaise famille. Déplace seulement celle-là.",
      "One item is in the wrong family. Move just that item.",
    );
  } else return false;
  p.prompt = lead + " " + p.prompt;
  return true;
}
function coachMove(p, t, reveal) {
  if (p.type === "sort") {
    const x =
      p.items.find((x) => x.zone && x.zone !== x.dest) ||
      p.items.find((x) => !x.zone);
    if (x)
      return (
        "« " +
        x.label +
        " » " +
        (reveal
          ? " → " + p.zones[x.dest]
          : t(
              " · Quel critère permet de ranger cet élément ?",
              " · Which rule would classify this item?",
            ))
      );
  }
  if (p.type === "pairs") {
    const i = p.pairs.findIndex(
      (a, k) => p.links[k] != null && p.pairs[p.links[k]][1] !== a[1],
    );
    const k = i < 0 ? p.pairs.findIndex((_, k) => p.links[k] == null) : i;
    if (k >= 0)
      return (
        "« " +
        p.pairs[k][0] +
        " » " +
        (reveal
          ? " → " + p.pairs[k][1]
          : t(
              " · Quel indice justifie cette association ?",
              " · What evidence supports this match?",
            ))
      );
  }
  if (p.type === "order") {
    const placed = p.items.filter((x) => x.zone === 1);
    const i = p.steps.findIndex((x, i) => placed[i]?.label !== x);
    if (i >= 0)
      return (
        t("Reprends à l’étape ", "Start again at step ") +
        (i + 1) +
        (reveal
          ? " → " + p.steps[i]
          : t(
              ". Que faut-il faire avant la suite ?",
              ". What needs to happen before the next step?",
            ))
      );
  }
  if (p.type === "tiles" && Number.isInteger(p.target)) {
    const diff = p.target - p.cells.filter(Boolean).length;
    return (
      (diff > 0 ? t("Ajoute ", "Add ") : t("Retire ", "Remove ")) +
      Math.abs(diff) +
      t(" pour atteindre la quantité demandée.", " to reach the target.")
    );
  }
  if (p.type === "sliders") {
    const i = p.controls.findIndex(
      (c, j) => Math.abs(p.values[j] - c[4]) > 0.00001,
    );
    if (i >= 0)
      return (
        p.controls[i][0] +
        (p.values[i] < p.controls[i][4]
          ? t(
              " · Trop bas. Augmente une seule valeur à la fois.",
              " · Too low. Increase one value at a time.",
            )
          : t(
              " · Trop haut. Diminue une seule valeur à la fois.",
              " · Too high. Decrease one value at a time.",
            ))
      );
  }
  return "";
}
