// Port Mirabelle — reusable articulated vector characters and props
const svg = (body, view = "0 0 120 130") =>
  '<svg aria-hidden="true" viewBox="' +
  view +
  '" xmlns="http://www.w3.org/2000/svg">' +
  body +
  "</svg>";
const colors = ["#128c93", "#d4483a", "#6a57b9", "#e79b1f", "#497940"];
function otter() {
  const coat = colors[state.coat],
    fur = ["#a75830", "#754332", "#d69551", "#655a64"][state.fur];
  const hat = [
    '<path fill="#fff6da" d="M22 33Q-5 5 41 9Q85-8 104 18Q106 30 93 34Z"/><path fill="#183f58" d="M23 27Q53 18 98 27L97 37Q64 29 22 38Z"/><circle cx="60" cy="24" r="8" fill="#ffc756"/>',
    '<path fill="' +
      coat +
      '" d="M18 38Q21 8 56 10Q91 5 103 36Z"/><circle cx="59" cy="10" r="8" fill="#ffe1a3"/><rect x="14" y="29" width="93" height="13" rx="6" fill="' +
      coat +
      '"/>',
    '<path fill="#eab65d" d="M23 32L34 13Q60 3 86 13L96 33Z"/><path fill="' +
      coat +
      '" d="M27 24H92V34H27Z"/><ellipse cx="60" cy="34" rx="57" ry="7" fill="#ffda7c"/>',
    "",
  ][state.hat];
  return svg(`<g stroke="#422e2c" stroke-width="3" stroke-linejoin="round" fill="${fur}">
 <path d="M36 97Q17 115 7 97Q0 130 44 114Z"/>
 <ellipse class="paw" cx="44" cy="117" rx="14" ry="8"/><ellipse class="paw back" cx="77" cy="117" rx="14" ry="8"/>
 <path fill="${coat}" d="M40 77Q24 93 34 113Q60 121 86 113Q92 90 79 77Z"/>
 <path stroke="#fff1d2" stroke-width="6" fill="none" d="M33 102Q60 110 88 102"/>
 <ellipse cx="32" cy="98" rx="9" ry="13" transform="rotate(25 32 98)"/><ellipse class="wave" cx="89" cy="96" rx="9" ry="14" transform="rotate(-25 89 96)"/>
 <path fill="#ffc35b" d="M35 79L60 100L84 79Z"/>
 <circle cx="20" cy="42" r="13"/><circle cx="100" cy="42" r="13"/>
 <circle cx="20" cy="42" r="6" fill="#f3a978"/><circle cx="100" cy="42" r="6" fill="#f3a978"/>
 <path d="M60 22C114 18 128 89 63 89C-7 91 5 23 60 22Z"/>
 <g stroke="none"><ellipse cx="60" cy="71" rx="28" ry="16" fill="#ffe1b2"/>
 <g class="blink" fill="#281f25"><ellipse cx="38" cy="57" rx="6" ry="8"/><ellipse cx="82" cy="57" rx="6" ry="8"/><circle cx="40" cy="54" r="2" fill="white"/><circle cx="84" cy="54" r="2" fill="white"/></g>
 <path d="M52 62Q60 58 68 62Q68 69 60 69Q52 69 52 62" fill="#35222a"/>
 <ellipse cx="26" cy="67" rx="7" ry="4" fill="#f39076"/><ellipse cx="94" cy="67" rx="7" ry="4" fill="#f39076"/></g>
 <path d="M50 72Q55 78 60 70Q65 78 70 72M30 70L8 68M29 75L10 80M90 70L112 68M91 75L110 80" fill="none" stroke-width="2.3" stroke-linecap="round"/>${hat}</g>`);
}
function octopus() {
  return svg(`<g stroke="#71354b" stroke-width="3" fill="#df6171"><path d="M26 88C-8 9 127 14 95 89Q106 101 114 87Q126 120 92 109Q88 129 62 113Q38 131 29 108Q-3 116 6 91Q15 105 26 88Z"/>
 <path d="M30 45L26 30C2 25 19 1 36 11C40 -2 68 0 71 10C99 -3 115 30 91 35L89 46Z" fill="#fff3db"/>
 <path d="M30 36L90 37" stroke="#cfb28f"/><g class="blink" fill="#35233b"><ellipse cx="43" cy="67" rx="4" ry="7"/><ellipse cx="77" cy="67" rx="4" ry="7"/></g><circle cx="60" cy="80" r="8" fill="#ffb38b"/><circle cx="60" cy="80" r="3" fill="#452533"/></g>`);
}
function gem() {
  return svg(
    '<path d="M60 108C39 100-4 60 16 39Q22 26 35 28Q46 6 60 19Q76 8 86 28Q109 24 110 51Q109 76 60 108" fill="#ffd47a" stroke="#903b2c" stroke-width="6"/><path d="M60 97V28M55 97L35 39M66 97L87 39M50 95L21 53M70 95L100 53" fill="none" stroke="#d98438" stroke-width="6" stroke-linecap="round"/>',
  );
}
function boat() {
  return svg(
    '<path d="M16 98Q55 112 106 94L91 117Q59 127 32 117Z" fill="#d05837" stroke="#50382d" stroke-width="4"/><path d="M59 96V9" stroke="#513730" stroke-width="6"/><path fill="#fff1c8" stroke="#8b583e" stroke-width="3" d="M53 22L10 90L54 87ZM65 37L67 87L106 89Z"/><path d="M61 6L97 17L61 28Z" fill="#fa6343"/>',
  );
}
function furnishing(i) {
  const wood = "#995936";
  const shapes = [
    '<ellipse cx="60" cy="96" rx="57" ry="27" fill="#166e77"/><ellipse cx="60" cy="96" rx="48" ry="21" stroke="#ffda88" stroke-width="3" fill="#309598"/><path fill="#ffdf95" d="M60 79L69 92L96 96L69 101L60 113L51 101L24 96L51 92Z"/>',
    '<path d="M60 78Q-5 70 10 34Q45 33 60 78Q36 17 61 4Q91 18 60 78Q83 24 113 31Q110 69 60 78" fill="#4a9959" stroke="#215642" stroke-width="3"/><path d="M27 68H93L82 117H38Z" fill="#db7243"/><rect x="21" y="66" width="78" height="15" rx="6" fill="#ffb071"/>',
    '<path d="M46 51H75L84 118H37Z" fill="#e6ab65"/><path d="M15 60L35 13H85L105 60Z" fill="#ffd670"/><ellipse cx="60" cy="117" rx="44" ry="7" fill="' +
      wood +
      '"/><path d="M32 50H89" stroke="#ea7732" stroke-width="7"/>',
    '<path d="M17 68Q0 10 59 12Q118 10 103 68L99 115H22Z" fill="#166e78"/><rect x="19" y="67" width="82" height="38" rx="16" fill="#8cd0bb"/><rect x="7" y="58" width="21" height="56" rx="10" fill="#369991"/><rect x="91" y="58" width="21" height="56" rx="10" fill="#369991"/><rect x="40" y="35" width="40" height="34" rx="8" fill="#ffcb64" transform="rotate(-10 60 52)"/>',
    '<rect x="6" y="58" width="108" height="60" rx="9" fill="#7e462d"/><path d="M6 57Q6 21 36 21H83Q114 21 114 57Z" fill="#b67040"/><path d="M24 28V116M95 28V116M6 58H114" stroke="#ffc65d" stroke-width="8"/><rect x="47" y="50" width="24" height="26" rx="5" fill="#ffdf80"/>',
    '<rect x="5" y="21" width="110" height="91" rx="19" fill="#63c7c7"/><path d="M5 33H115M9 112H111" stroke="#78422f" stroke-width="10"/><path fill="#ff8b38" d="M72 69Q49 40 24 69Q49 97 72 69L93 50V88Z"/><circle cx="41" cy="66" r="4"/><circle cx="25" cy="52" r="5" fill="white"/>',
    '<path d="M59 8L75 43L114 50L87 81L96 120L60 100L22 120L33 79L5 50L45 44Z" fill="#ffd347" stroke="#ed852e" stroke-width="5"/><path d="M47 64V70M73 64V70M53 81Q60 88 67 81" fill="none" stroke="#522f36" stroke-width="5" stroke-linecap="round"/>',
  ];
  return svg(shapes[i]);
}
function captain() {
  return '<svg viewBox="0 0 150 170" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="76" cy="155" rx="48" ry="8" fill="#123f4b22"></ellipse><path d="M65 107q-26 27 0 40q22 14 43-2l-20-11" fill="#e88457" stroke="#a94e3b" stroke-width="3"></path><path d="M64 126l28 7m-33 3l27 7" stroke="#ad533d" stroke-width="3"></path><path d="M54 82L32 66M58 97l-27 5m29 10l-23 13m55-42l25-17m-20 31l25 6m-28 11l24 13" stroke="#b9553e" stroke-width="5" stroke-linecap="round"></path><path d="M53 76L28 51m69 25l23-24" stroke="#cc6547" stroke-width="7"></path><path class="pincer" d="M27 58q-30-3-19-28q7-18 17 4q1-28 13-18q22 31-11 42" fill="#e87a4e" stroke="#a64c37" stroke-width="3"></path><path d="M121 58q29-2 20-28q-7-17-18 3q0-26-13-17q-21 32 11 42" fill="#e87a4e" stroke="#a64c37" stroke-width="3"></path><ellipse cx="76" cy="87" rx="26" ry="37" fill="#f19566" stroke="#ac4f38" stroke-width="3"></ellipse><path d="M61 100q15 8 30 0m-31 10q16 8 30 0" stroke="#cd6f48" stroke-width="2" fill="none"></path><path d="M63 57q-8-19-18-17m42 17q9-19 20-16" stroke="#ab513d" stroke-width="3" fill="none"></path><ellipse cx="65" cy="72" rx="8" ry="10" fill="#fff9e4"></ellipse><ellipse cx="87" cy="72" rx="8" ry="10" fill="#fff9e4"></ellipse><circle cx="67" cy="74" r="4" fill="#183f49"></circle><circle cx="85" cy="74" r="4" fill="#183f49"></circle><circle cx="68" cy="72" r="1.5" fill="white"></circle><circle cx="86" cy="72" r="1.5" fill="white"></circle><path class="smile" d="M68 88q8 8 16 0" fill="none" stroke="#8d4535" stroke-width="3" stroke-linecap="round"></path><path d="M53 55l5-21q19-16 40 0l3 21z" fill="#f8f2d7" stroke="#456966" stroke-width="3"></path><path d="M51 54h52" stroke="#234f58" stroke-width="8" stroke-linecap="round"></path><circle cx="76" cy="41" r="7" fill="#e4ba5d"></circle><path d="M76 35v12m-5-4q5 7 10 0" stroke="#315a60" stroke-width="2" fill="none"></path><path d="M60 117l15 7-13 8m13-8l14-8v16z" fill="#3e7d83" stroke="#285e65" stroke-width="2"></path></svg>';
}
