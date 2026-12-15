for (const [lang, text] of Object.entries({
  fr: `La cité engloutie|Reconstitue une mosaïque.|La mosaïque mesure 3 rangées de 6 carreaux. Combien de carreaux ?|18|9|Compte six carreaux pour chacune des trois rangées.|Un tiers est bleu. Combien de carreaux bleus ?|6|3|Partage les dix-huit en trois groupes.|Quelle légende reste fidèle à cette observation ?|Six carreaux bleus|Un temple de la mer|Le décor seul ne prouve pas la fonction du bâtiment.|Ta légende entre au musée.
La migration des baleines|Compare deux relevés.|Lundi 4 baleines, mardi 6. Combien d’observations ?|10|2|Additionne les relevés.|Est-ce forcément dix animaux distincts ?|Non|Oui|Un individu peut revenir.|Quel détail aiderait à reconnaître un individu ?|Un motif distinctif sur sa nageoire|Le seul jour de la semaine|Une date peut être commune à tout le groupe.|L’atlas accueille tes premières observations.
Le festival des îles|Prépare un spectacle.|Trois groupes jouent six minutes chacun. Durée totale sans pause ?|18 minutes|9 minutes|Additionne trois durées de six minutes.|Deux pauses de trois minutes s’ajoutent. Quelle durée prévoir ?|24 minutes|21 minutes|Compte les deux pauses.|Quelle annonce est correcte ?|Les artistes du port arrivent.|Les artistes du port arrive.|Qui arrive ? Les artistes.|Le rideau se lève.
La bibliothèque disparue|Retrouve les pages d’un carnet.|« Avant de partir, Lina plia la carte. » Quelle action vient d’abord ?|Plier la carte|Partir|Le mot avant indique l’ordre.|« Elle la glissa dans sa poche. » Que désigne la ?|La carte|Lina|Cherche un objet féminin singulier.|Quel titre résume ces deux phrases ?|Préparatifs de départ|Retour au port|Les gestes ont lieu avant le voyage.|Le carnet retrouve sa place.
Objectif Lune|Planifie une mission imaginaire.|Le robot utilise 3 unités par heure. Sa batterie contient 18 unités. Durée maximale ?|6 heures|15 heures|Compte les groupes de trois.|Une photo toutes les heures, la première après une heure. Combien en six heures ?|6|7|Il n’y a pas de photo au départ.|Chaque photo occupe 2 Mo. Quelle place faut-il ?|12 Mo|8 Mo|Multiplie le nombre de photos par deux.|Les images arrivent à l’observatoire.
Le conseil des océans|Prépare un débat.|Trois des douze personnes interrogées choisissent le projet A. Quelle part ?|Un quart|Un tiers|Divise les deux nombres par trois.|Toutes viennent du même club. Représentent-elles forcément la ville ?|Non|Oui|Qui manque dans cette enquête ?|Quelle action améliore la diversité des réponses ?|Interroger plusieurs quartiers|Reposer la question au même club|Varie les lieux de recrutement.|Le conseil lance une consultation élargie.`,
  en: `Sunken city|Rebuild the mosaic.|Three rows of six tiles. How many tiles?|18|9|Count six three times.|One third are blue. How many?|6|3|Make three equal groups.|Which caption reports an observation?|Six blue tiles|A sea temple|Decoration alone cannot prove use.|Your caption joins the museum.
Whale migration|Compare two records.|Four whales on Monday and six on Tuesday. Sightings?|10|2|Add both counts.|Must they be ten distinct animals?|No|Yes|Individuals may return.|What might identify one individual?|A distinctive fin pattern|Weekday alone|The group shares a date.|The atlas gains your observations.
Island festival|Plan a concert.|Three groups play six minutes each. Total without breaks?|18 minutes|9 minutes|Add three durations.|Add two breaks of three minutes. Total?|24 minutes|21 minutes|Count both breaks.|Which announcement is correct?|The artists are arriving.|The artists is arriving.|Artists is plural.|Curtain up!
Lost library|Find the log pages.|Before leaving Lina folded the map. What happened first?|Folding the map|Leaving|Before signals order.|She slipped it into her pocket. What does it mean?|The map|Lina|Find an object.|Which title fits?|Preparing to leave|Coming home|These events precede departure.|The log is back on the shelf.
Moon mission|Plan an imaginary mission.|The rover uses three units per hour. It has eighteen. Maximum duration?|6 hours|15 hours|Count groups of three.|One photo each hour starting after one hour. How many in six hours?|6|7|No photo at the start.|Each photo needs two MB. Total?|12 MB|8 MB|Multiply photos by two.|The pictures reach the observatory.
Ocean council|Prepare a debate.|Three of twelve respondents favour plan A. What share?|One quarter|One third|Divide both numbers by three.|All belong to one club. Must they represent the city?|No|Yes|Who is missing?|How can we diversify responses?|Ask in several districts|Ask the same club again|Vary where you recruit.|The council launches a wider survey.`,
}))
  for (const line of text.split("\n")) {
    const a = line.split("|");
    if (a.length !== 15) throw Error(a[0]);
    adventures[lang].push([
      a[0],
      a[1],
      ...[2, 6, 10].map((i) => a.slice(i, i + 4).join("|")),
      a[14],
    ]);
  }
function plan() {
  const l = list(),
    wins = l.filter((_, i) => record(i).level >= 3).length;
  const todo = l.map((_, i) => i).sort((a, b) => priority(b) - priority(a))[0];
  const score = record(todo);
  return (
    "<article><small>" +
    tr("MON CAP", "MY COURSE") +
    " · " +
    esc(data.alias || "") +
    "</small><h2>" +
    l[todo][2] +
    "</h2><p>" +
    tr("Escales autonomes", "Independent stops") +
    " · " +
    wins +
    "/10　" +
    ("◆".repeat(wins) + "◇".repeat(10 - wins)) +
    "</p>" +
    btn(
      tr("Ma prochaine étape", "My next step"),
      "lesson(" +
        todo +
        "," +
        (score.due <= Date.now()
          ? 7
          : score.errors && !score.solo
            ? 2
            : score.solo
              ? 5
              : score.level
                ? 4
                : 0) +
        ")",
    ) +
    "</article>"
  );
}
function priority(i) {
  let r = record(i);
  return r.due <= Date.now()
    ? 10
    : r.level >= 4
      ? 0
      : r.level === 0
        ? 1
        : r.level + 1;
}
function profile() {
  return (
    "<label>" +
    tr(
      "Surnom facultatif sur cet appareil",
      "Optional nickname on this device",
    ) +
    '<input maxlength=32 value="' +
    esc(data.alias) +
    '" oninput="data.alias=this.value;save()"></label>' +
    btn(
      tr("Parcours adulte", "Adult path"),
      'pref("adult")',
      !!data.prefs.adult,
    )
  );
}
function adultTask() {
  const tasks = tr(
    [
      "Adapte une recette pour passer de quatre à six portions.",
      "Relis un courriel professionnel en soulignant les sujets des verbes.",
      "Explique la buée sur une fenêtre au réveil.",
      "Calcule un itinéraire à partir de la légende d’un plan.",
      "Prépare un appel en anglais pour demander où se trouvent tes bagages.",
      "Répartis 80 unités entre trois postes en gardant une réserve de 10.",
      "Dessine un logo symétrique pour une association.",
      "Compose un motif de huit temps pour ouvrir un podcast.",
      "Écris une boucle pour numéroter les lignes impaires d’un tableau.",
      "Crée des cartes de rappel pour une formation professionnelle.",
    ],
    [
      "Scale a recipe from four servings to six.",
      "Proofread a work email for subject agreement.",
      "Explain morning condensation on a window.",
      "Measure a commute on a scaled map.",
      "Call to ask where your bags are.",
      "Split 80 units across three items keeping ten in reserve.",
      "Design a symmetrical logo for a club.",
      "Write an eight-beat podcast opener.",
      "Write a loop numbering odd rows.",
      "Make recall cards for a training course.",
    ],
  );
  return tasks[id];
}
render();
