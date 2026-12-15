// Adapted from KETH / BEKW-code, Open Sea School V2. See CREDITS.md.
function captainSVG() {
  return `<svg viewBox="0 0 150 170" aria-hidden="true"><ellipse cx="76" cy="155" rx="48" ry="8" fill="#123f4b22"/><path d="M65 107q-26 27 0 40q22 14 43-2l-20-11" fill="#e88457" stroke="#a94e3b" stroke-width="3"/><path d="M64 126l28 7m-33 3l27 7" stroke="#ad533d" stroke-width="3"/><path d="M54 82L32 66M58 97l-27 5m29 10l-23 13m55-42l25-17m-20 31l25 6m-28 11l24 13" stroke="#b9553e" stroke-width="5" stroke-linecap="round"/><path d="M53 76L28 51m69 25l23-24" stroke="#cc6547" stroke-width="7"/><path d="M27 58q-30-3-19-28q7-18 17 4q1-28 13-18q22 31-11 42" fill="#e87a4e" stroke="#a64c37" stroke-width="3"/><path d="M121 58q29-2 20-28q-7-17-18 3q0-26-13-17q-21 32 11 42" fill="#e87a4e" stroke="#a64c37" stroke-width="3"/><ellipse cx="76" cy="87" rx="26" ry="37" fill="#f19566" stroke="#ac4f38" stroke-width="3"/><path d="M61 100q15 8 30 0m-31 10q16 8 30 0" stroke="#cd6f48" stroke-width="2" fill="none"/><path d="M63 57q-8-19-18-17m42 17q9-19 20-16" stroke="#ab513d" stroke-width="3" fill="none"/><ellipse cx="65" cy="72" rx="8" ry="10" fill="#fff9e4"/><ellipse cx="87" cy="72" rx="8" ry="10" fill="#fff9e4"/><circle cx="67" cy="74" r="4" fill="#183f49"/><circle cx="85" cy="74" r="4" fill="#183f49"/><circle cx="68" cy="72" r="1.5" fill="white"/><circle cx="86" cy="72" r="1.5" fill="white"/><path d="M68 88q8 8 16 0" fill="none" stroke="#8d4535" stroke-width="3" stroke-linecap="round"/><path d="M53 55l5-21q19-16 40 0l3 21z" fill="#f8f2d7" stroke="#456966" stroke-width="3"/><path d="M51 54h52" stroke="#234f58" stroke-width="8" stroke-linecap="round"/><circle cx="76" cy="41" r="7" fill="#e4ba5d"/><path d="M76 35v12m-5-4q5 7 10 0" stroke="#315a60" stroke-width="2" fill="none"/><path d="M60 117l15 7-13 8m13-8l14-8v16z" fill="#3e7d83" stroke="#285e65" stroke-width="2"/></svg>`;
}
function languageThumbnailArt(m) {
  const english = m.s === "en",
    labels = english
      ? [
          "Hi!",
          "Why?",
          "We",
          "Read",
          "Aa",
          "?",
          "Think",
          "If…",
          "Listen",
          "Write",
        ]
      : [
          "Salut",
          "Qui ?",
          "Nous",
          "Lire",
          "Aa",
          "?",
          "Idée",
          "Si…",
          "Écoute",
          "Écris",
        ],
    word = labels[m.k],
    ink = "#315d66";
  switch (m.k % 4) {
    case 0:
      return (
        '<path d="M38 40h138v60H95l-20 17v-17H38z" fill="#fff9e7" stroke="#719b92" stroke-width="2"/><text x="107" y="78" text-anchor="middle" font-size="24" font-family="system-ui" fill="' +
        ink +
        '">' +
        word +
        "</text>"
      );
    case 1:
      return (
        '<rect x="40" y="42" width="62" height="65" rx="10" fill="#fff9e7"/><rect x="119" y="42" width="62" height="65" rx="10" fill="#fff9e7"/><path d="M103 73h15" stroke="#598e88" stroke-width="3"/><text x="71" y="82" text-anchor="middle" font-size="18" font-family="system-ui" fill="' +
        ink +
        '">' +
        (english ? "If" : "Si") +
        '</text><text x="150" y="82" text-anchor="middle" font-size="18" font-family="system-ui" fill="' +
        ink +
        '">' +
        (english ? "Then" : "Alors") +
        "</text>"
      );
    case 2:
      return '<path d="M107 47q-32-17-65-3v67q33-14 65 2q32-16 65-2V44q-33-14-65 3z" fill="#fff9e7" stroke="#719b92" stroke-width="2"/><path d="M107 47v66M53 63h38m-38 13h38m-38 13h29m29-26h38m-38 13h38m-38 13h29" stroke="#6e9690" stroke-width="2"/>';
    default:
      return '<rect x="46" y="32" width="104" height="88" rx="10" fill="#fff9e7" stroke="#719b92" stroke-width="2"/><path d="M59 52h59m-59 13h45m-45 13h45m-45 13h36" stroke="#6e9690" stroke-width="3"/><path d="M126 100l31-41 10 8-31 41-13 6z" fill="#e8b764" stroke="#6c7965" stroke-width="2"/>';
  }
}
function thumbIcon(m) {
  const title = m.title.toLocaleLowerCase("fr");
  for (const [re, icon] of [
    [/fraction|partag|coquill/, "🐚"],
    [/forme|angle|géom/, "🔷"],
    [/plante|potager|graine/, "🌱"],
    [/mesur|longueur/, "📏"],
    [/robot|programme|algorith/, "🤖"],
    [/phrase|mot|lecture/, "📖"],
    [/rythme|mélodie|son/, "🎵"],
    [/prix|budget/, "🪙"],
    [/carte|trajet|voyage/, "🧭"],
  ])
    if (re.test(title)) return icon;
  return ["∑", "Aa", "⚗", "◎", "Hi", "✦", "✎", "♫", "⌘"][subjects.indexOf(m.s)];
}
function courseThumbnail(m) {
  if (!m) return "";
  const k = m.k,
    g = m.g,
    type = m.type,
    icon = thumbIcon(m),
    colours = [
      "#bee3e5",
      "#d7e6be",
      "#f4ddad",
      "#d9d8ef",
      "#c5e6d1",
      "#f0d0c4",
      "#c7dfef",
      "#ead8b6",
      "#d1e4ce",
    ],
    subjectIndex = subjects.indexOf(m.s),
    colour = colours[(k + g + subjectIndex) % 9],
    title = shortTitle(m),
    lobster = captainSVG()
      .replace(
        '<path d="M27 58',
        `<path transform="rotate(${-20 + k * 4} 35 65)" d="M27 58`,
      )
      .replace(
        '<path d="M121 58',
        `<path transform="rotate(${20 - k * 4} 115 65)" d="M121 58`,
      );
  let learning = "";
  if (m.s === "en" || m.s === "fr") learning = languageThumbnailArt(m);
  else if (/pixel|tiles|mirror|rotation|pattern/.test(type))
    learning = Array.from(
      { length: 12 },
      (_, i) =>
        `<rect x="${52 + (i % 4) * 27}" y="${43 + Math.floor(i / 4) * 27}" width="22" height="22" rx="4" fill="${["#f8f3da", "#43878a", "#e8ab67"][(i + k + g) % 3]}" stroke="#54817c"/>`,
    ).join("");
  else if (/program|route|debug/.test(type))
    learning = `<path d="M50 112h40V55h62v55" fill="none" stroke="#448b90" stroke-width="14" stroke-linejoin="round"/><text x="38" y="112" font-size="25">🤖</text><text x="135" y="60" font-size="28">🚩</text>`;
  else if (/binary|logic/.test(type))
    learning = Array.from(
      { length: 4 },
      (_, i) =>
        `<circle cx="${55 + i * 31}" cy="76" r="12" fill="${(k + i) % 2 ? "#f8d56b" : "#7da6ac"}" stroke="#315c64"/><text x="${55 + i * 31}" y="110" text-anchor="middle" font-size="13" fill="#234e54">${2 ** (3 - i)}</text>`,
    ).join("");
  else if (/rhythm|melody/.test(type))
    learning = `<path d="M40 50h130m-130 18h130m-130 18h130m-130 18h130" stroke="#68928c"/><text x="${48 + k * 2}" y="98" font-size="55" fill="#315a69">♫ ♪</text>`;
  else if (type === "pairs")
    learning = `<rect x="42" y="42" width="45" height="65" rx="10" fill="#fff9e7"/><rect x="125" y="42" width="45" height="65" rx="10" fill="#fff9e7"/><path d="M87 74h38" stroke="#598e88" stroke-width="4" stroke-dasharray="5 4"/><text x="50" y="85" font-size="29">${icon}</text><text x="133" y="85" font-size="29">${icon}</text>`;
  else
    learning = `<rect x="37" y="35" width="143" height="83" rx="14" fill="#fff9e7" stroke="#87aaa0"/><text x="62" y="89" font-size="44">${icon}</text><text x="128" y="87" font-size="30" fill="#377579">${["+", "?", "☆", "→", "✓", "≈", "×", "!", "÷", "∞"][k]}</text>`;
  return `<div class="course-thumbnail drawing" data-thumbnail="${m.id}"><svg viewBox="0 0 360 170" aria-hidden="true">${`<rect width="360" height="170" fill="${colour}"/><circle cx="${260 - k * 5}" cy="29" r="17" fill="#fff0b6"/><path d="M0 134Q90 ${109 + k * 2} 180 137T360 131v39H0" fill="#78b6b3" opacity=".5"/>`}${learning}<g transform="translate(${224 + (k % 3) * 5} 9)"><g class="card-captain-motion captain-move-${k}"><svg width="123" height="142" viewBox="0 0 150 170">${lobster.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg><text x="-5" y="91" font-size="25">${["🔎", "🐚", "🌱", "📏", "💡", "🎨", "🎵", "🧭", "📖", "⭐"][k]}</text></g></g></svg></div>`;
}
