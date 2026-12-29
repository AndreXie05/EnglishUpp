// Os bosses dos exames (um por nível) e os sete mini-bosses, que se repetem de nível para nível: desenho com quatro expressões (calm, angry, hurt, down) e as falas
class BossArt {
  static ALL = {
    A1: { name: "O Revisor", color: "#4C6FBF", start: "Tickets, please!", half: "Hmm. Your answers are good.", low: "Wait! Stop!", win: "OK, OK. You can pass.", lose: "No ticket, no train." },
    A2: { name: "A Máquina de Bilhetes", color: "#1B8FA8", start: "Insert your answer.", half: "Correct again? That is strange.", low: "Error! Error!", win: "Out of order. You win.", lose: "Wrong change. Try again." },
    B1: { name: "A Toupeira", color: "#8A5AB8", start: "I've been digging here for years.", half: "You're better than I thought.", low: "If I had my glasses, I'd beat you!", win: "You've earned your way out.", lose: "You'll get lost down here." },
    B2: { name: "O Apagão", color: "#B8407F", start: "Let's see how you do in the dark.", half: "Who turned the lights on?", low: "I'm running out of power!", win: "Fine. The lights are back on.", lose: "Lights out." },
    C1: { name: "O Fantasma da Linha", color: "#5254B8", start: "Few have made it past this platform.", half: "You're harder to scare than most.", low: "I can barely hold myself together.", win: "At last, I can rest in peace.", lose: "Another soul left waiting on the platform." },
    C2: { name: "O Rei do Metro", color: "#C2562B", start: "Prove yourself worthy of the Crown.", half: "I must concede, you are no ordinary passenger.", low: "My reign hangs by a thread!", win: "The Underground is yours. Rule it wisely.", lose: "The throne remains mine." },
  };

  static MINIS = ["rat", "pigeon", "suitcase", "umbrella", "coffee", "clock", "gate"];
  static MINI = {
    rat: { name: "A Ratazana", color: "#5E7A46", start: "This is my tunnel!", half: "You are fast.", low: "Please, not my cheese!", win: "OK. You can use my tunnel.", lose: "The cheese is mine!" },
    pigeon: { name: "O Pombo", color: "#3F86B5", start: "Give me your sandwich.", half: "Hey! Watch my feathers!", low: "I need to fly away!", win: "You win. Keep your sandwich.", lose: "Thanks for the sandwich!" },
    suitcase: { name: "A Mala Perdida", color: "#A8563C", start: "Nobody can open me.", half: "Who gave you the key?", low: "I am falling apart!", win: "I am open. Take your clothes.", lose: "Still closed. Bye!" },
    umbrella: { name: "O Guarda-chuva", color: "#4A5FA5", start: "It always rains on you.", half: "Is that the sun?", low: "The wind is too strong!", win: "Fine. No rain today.", lose: "You are all wet!" },
    coffee: { name: "O Café Frio", color: "#7B5AA6", start: "You need me to wake up.", half: "You are awake already?", low: "I am almost empty!", win: "You don't need coffee today.", lose: "Go back to sleep." },
    clock: { name: "O Atraso", color: "#B0483F", start: "You are late again.", half: "How did you get here so fast?", low: "I am running out of time!", win: "You are right on time.", lose: "Too late. The train has left." },
    gate: { name: "O Torniquete", color: "#2F7F72", start: "Stop. You can't go through.", half: "Don't push me!", low: "I can't hold you much longer!", win: "Beep. Go through.", lose: "Beep beep. Try again." },
  };

  static get(key) {
    return BossArt.ALL[key] || BossArt.MINI[key] || BossArt.ALL.A1;
  }

  // Onde vive cada boss (sítios do LessonArt e do ChatArt; "tunnel" é daqui)
  static HOME = { A1: "platform", A2: "airport", B1: "tunnel", B2: "citynight", C1: "tunnel", C2: "stage", rat: "tunnel", pigeon: "park", suitcase: "airport", umbrella: "rain", coffee: "cafe", clock: "bedroom", gate: "platform" };

  static place(key) {
    const { rect: R, circle: C, path: P } = GameArt, id = BossArt.HOME[key] || "tunnel";
    if (id !== "tunnel") return `<g transform="translate(-19 0) scale(.31)">${(LessonArt.PLACES[id] || ChatArt.PLACES[id])[0]}</g>`;
    const arch = (r, c) => P(`M${120 - r} 130V${70}a${r} ${r * .82} 0 0 1 ${r * 2} 0v60Z`, c);
    return R(0, 0, 240, 130, "#2B2A45") + Array.from({ length: 7 }, (_, r) => P(`M0 ${r * 19 + 8}h240`, "none", "#363556", 2) + Array.from({ length: 9 }, (_, i) => P(`M${i * 30 + (r % 2) * 15} ${r * 19 - 11}v19`, "none", "#363556", 2)).join("")).join("")
      + arch(104, "#4A4870") + arch(92, "#1C1B33") + arch(66, "#16152A") + arch(38, "#3A3052") + arch(20, "#FFE9A8") + C(120, 88, 34, "rgba(255,225,150,.18)")
      + P("M112 100L40 130M128 100l72 30", "none", "#8C93B5", 4) + P("M104 106h32M92 113h56M74 121h92", "none", "#5B4A45", 4) + [34, 206].map(x => C(x, 40, 16, "rgba(255,220,130,.2)") + C(x, 40, 6, "#FFE9A8")).join("");
  }

  // Olhos, sobrancelhas e boca, conforme a expressão. o: { mouth: false (bico ou bigode por cima), eye: cor do branco dos olhos }
  static face(x, y, s, mood, ink = GameArt.INK, o = {}) {
    const { circle: C, path: G } = GameArt, P = (d, w = 4) => G(d, "none", ink, w), W = o.eye || "#fff", dark = o.eye ? "#14131F" : ink;
    const eyes = (py, r) => [-13, 13].map(x => `<ellipse cx="${x}" cy="0" rx="8" ry="9" fill="${W}"/>` + C(x + (x < 0 ? 1.5 : -1.5), py, r, dark) + C(x + (x < 0 ? 0 : -3), py - 2, 1.4, "#fff")).join("");
    const m = d => o.mouth === false ? "" : d;
    const parts = {
      calm: eyes(1, 4.6) + P("M-23-11q9-6 17-1M23-11q-9-6-17-1", 4) + m(P("M-10 18q12 7 21-3")),
      angry: eyes(2, 3.6) + `<path d="M-24-14L-3-3V-14ZM24-14L3-3V-14Z" fill="${o.lid || "rgba(0,0,0,.28)"}"/>` + P("M-24-13L-4-3M24-13L4-3", 5) + m(G("M-15 25q15-17 30 0q-15 5-30 0Z", ink) + G("M-9 19.500h18l-3 4h-12Z", "#fff")),
      hurt: P("M-20-6l12 6l-12 6M20-6l-12 6l12 6", 4.5) + m(`<ellipse cx="0" cy="20" rx="7" ry="8" fill="${ink}"/><ellipse cx="0" cy="24" rx="4" ry="3" fill="#F4656A"/>`) + G("M31-16q8 11 0 14q-8-3 0-14Z", "#9BD4FF"),
      down: P("M-19-6l11 11M-8-6l-11 11M8-6l11 11M19-6l-11 11", 4.5) + m(P("M-13 20q4-7 9 0t9 0t9 0")),
    };
    return `<g transform="translate(${x},${y}) scale(${s})">${parts[mood]}</g>`;
  }

  static draw(level, mood) {
    const { INK, PAPER, AMBER, rect: R, circle: C, path: P, text: X } = GameArt, F = BossArt.face, off = mood === "down", lit = "rgba(255,255,255,.22)", dim = "rgba(10,10,40,.16)", B = 'font-weight="700"';
    switch (level) {
      case "rat":
        return P("M156 118c40 8 52-8 44-28s4-30 20-26", "none", "#E79AA8", 7) + P("M68 128c-6-44 18-66 52-66s58 22 52 66Z", "#857E93") + P("M88 128c-2-30 12-44 32-44s34 14 32 44Z", "#CFC7D6") + [[84, 30], [156, 30]].map(([x, y]) => C(x, y, 22, "#857E93") + C(x, y, 14, "#E79AA8") + C(x + 3, y + 4, 9, "#CF7C8E")).join("")
          + P("M80 56c0-24 18-36 40-36s40 12 40 36c0 20-20 40-40 40S80 76 80 56Z", "#A79FB3") + P("M88 42c6-12 18-17 32-17", "none", lit, 6) + `<ellipse cx="120" cy="76" rx="20" ry="15" fill="#CFC7D6"/>` + F(120, 50, 1, mood, INK, { mouth: false }) + `<ellipse cx="120" cy="66" rx="7" ry="5" fill="#E5627A"/>`
          + (mood === "calm" ? P("M110 78q10 6 20-2", "none", INK, 3) : mood === "hurt" ? C(120, 82, 6, INK) : off ? P("M108 81q4-5 8 0t8 0t8 0", "none", INK, 3) : P("M108 78h24q-2 11-12 11t-12-11Z", INK)) + (off ? "" : R(115, 77, 5, 8, "#fff", 1.5) + R(121, 77, 5, 8, "#fff", 1.5)) + P("M98 72l-30-6M98 77l-29 5M142 72l30-6M142 77l29 5", "none", "#F1ECF5", 2)
          + P("M92 128v-20l56-16v36Z", "#FFC93C") + P("M92 108l56-16v7l-56 16Z", "#FFE07A") + C(108, 119, 5, "#E09C12") + C(132, 111, 6, "#E09C12") + C(140, 123, 4, "#E09C12") + [90, 150].map(x => R(x - 8, 102, 16, 12, "#E79AA8", 6)).join("");
      case "pigeon":
        return P("M158 112l44 12l-8-22Z", "#4F5B73") + P("M64 126c-8-40 16-64 56-64s64 24 56 64Z", "#7888A3") + P("M96 126c0-26 8-38 24-38s24 12 24 38Z", "#A9B6CB") + P("M70 126q-10-38 22-52q8 32 0 52ZM170 126q10-38-22-52q-8 32 0 52Z", "#5C6B87") + P("M74 112q10 4 18-2M76 98q10 4 18-2M166 112q-10 4-18-2M164 98q-10 4-18-2", "none", "#45526B", 3)
          + P("M88 74q32 24 64 0l-6-26H94Z", "#2FB08A") + P("M92 66q28 20 56 0", "none", "#8C6FE0", 7) + C(120, 40, 33, "#93A3BE") + P("M94 32q6-17 24-20", "none", lit, 6) + P("M114 9q-2-9 6-9M122 8q2-8 10-6", "none", "#93A3BE", 5) + F(120, 36, 1.05, mood, INK, { mouth: false, eye: "#FFE3A0" })
          + (mood === "calm" || off ? P("M108 47h24l-12 17Z", "#FF9A2E") + P("M108 47h24l-3 5h-18Z", "#FFC072") : P("M106 46h28l-14 12Z", "#FF9A2E") + P("M110 60h20l-10 10Z", "#E07C12")) + C(113, 46, 4, "#F4F6FA") + C(127, 46, 4, "#F4F6FA")
          + `<g transform="rotate(-8 38 108)">${P("M14 104c0-16 50-16 50 0Z", "#E9A95C")}${R(12, 104, 54, 6, "#57B368", 3)}${R(14, 110, 50, 6, "#E5484D", 2)}${R(14, 115, 50, 10, "#D99548", 5)}${C(28, 98, 1.6, PAPER)}${C(38, 96, 1.6, PAPER)}${C(50, 99, 1.6, PAPER)}</g>`;
      case "suitcase":
        return P("M98 24V12q0-4 4-4h36q4 0 4 4v12", "none", "#2A2438", 7) + R(54, 22, 132, 98, "#C98540", 14) + R(54, 22, 132, 88, "#E2A35C", 14) + R(62, 28, 116, 7, lit, 4) + [74, 154].map(x => R(x, 22, 12, 98, "#8A5630") + R(x - 2, 88, 16, 12, "#FFC93C", 3) + R(x + 2, 91, 8, 6, "#8A5630", 1)).join("") + F(120, 58, 1.15, mood)
          + R(104, 92, 32, 18, "#FFC93C", 4) + C(120, 99, 3.5, INK) + P("M120 100v6", "none", INK, 3) + C(76, 122, 7, "#2A2438") + C(164, 122, 7, "#2A2438") + `<g transform="rotate(-12 66 44)">${R(56, 36, 26, 17, "#2F62D9", 3)}${X(69, 49, "LHR", 9, "#fff", B)}</g>` + C(170, 38, 10, "#2FB398") + P("M165 39l4 4l7-9", "none", "#fff", 3)
          + (off ? P("M58 26l-20 20M182 26l20 14", "none", "#2A2438", 4) + R(20, 44, 28, 20, "#E5484D", 6) + R(194, 38, 24, 26, "#4C93FF", 6) : P("M180 60q12 0 16-8", "none", PAPER, 2) + `<g transform="rotate(14 206 70)">${P("M194 52h18l8 10v28h-26Z", PAPER)}${C(206, 60, 2.5, "#8A5630")}${X(207, 84, "?", 20, "#E5484D", B)}</g>`);
      case "umbrella":
        return P("M120 18V5", "none", "#2A2438", 5) + P("M120 78v34q0 14 14 14t14-14", "none", "#A8703F", 7) + P("M38 82C38 34 76 14 120 14s82 20 82 68q-14-13-27 0q-14-13-28 0q-13-13-27 0q-13-13-27 0q-14-13-28 0q-13-13-27 0Z", "#E5484D") + P("M93 82c0-40 10-58 27-68c17 10 27 28 27 68q-13-13-27 0q-13-13-27 0Z", "#FF7378") + P("M38 82c0-40 28-60 60-66c-22 14-32 34-33 66q-13-13-27 0Z", "#C93440") + P("M58 46q12-16 30-21", "none", lit, 6) + F(120, 50, 1, mood)
          + P("M46 98q-14 0-14-14M194 98q14 0 14-14", "none", "#C93440", 6) + (off ? C(206, 22, 13, "#FFC93C") + P("M206 1v-4M185 22h-6M191 8l-4-4", "none", "#FFC93C", 4) : P("M28 18l-7 16M54 4l-6 14M212 14l-7 16M224 48l-7 16M20 56l-6 14M72 98l-6 15M172 98l-6 15M96 104l-5 13", "none", "#BFE0FF", 4.5));
      case "coffee":
        return P("M80 32h80l-10 92H90Z", "#FFFDF6") + P("M140 32h20l-10 92h-16Z", "#E3DCCB") + P("M83 54h74l-5 48H88Z", "#A3623C") + P("M138 54h19l-5 48h-17Z", "#8A4F2E") + R(72, 22, 96, 13, "#3A2B45", 6) + R(84, 11, 72, 13, "#4D3A5C", 5) + R(92, 13, 40, 4, lit, 2) + F(120, 70, 1.1, mood, "#22161B")
          + P("M84 80q-20 4-24 22M156 80q20 4 24-10", "none", "#3A2B45", 6) + (off ? P("M88 122q-28-2-40 4h70Z", "#6B3A22") : [[196, 46, 1], [40, 40, .8], [212, 96, .6]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${P("M0-20v40M-17-10l34 20M17-10l-34 20M-5-17l5 5l5-5M-5 17l5-5l5 5", "none", "#D8ECFF", 4)}</g>`).join("") + P("M96 4q4-6 0-10M120 6q4-6 0-12", "none", "#D8ECFF", 3) + P("M90 35v12q0 4 3 4t3-4V35ZM106 35v18q0 4 3 4t3-4V35ZM128 35v10q0 4 3 4t3-4V35Z", "#BFE0FF"));
      case "clock":
        return P("M86 110l-14 16M154 110l14 16", "none", "#2A2438", 9) + [[80, -28], [160, 28]].map(([x, a]) => `<g transform="rotate(${a} ${x} 24)">${P(`M${x - 21} 30a21 21 0 0 1 42 0Z`, "#FFC02E")}${P(`M${x - 14} 24a15 15 0 0 1 10-10`, "none", "#FFE48F", 4)}${R(x - 3, 3, 6, 8, "#2A2438", 2)}</g>`).join("") + P("M108 6h24", "none", "#2A2438", 6) + R(117, 6, 6, 12, "#2A2438") + C(120, 68, 53, "#C93440") + C(120, 68, 53, "none", `stroke="${dim}" stroke-width="3"`) + C(120, 68, 43, "#FFFDF6") + P("M83 40a48 48 0 0 1 22-17", "none", lit, 5)
          + Array.from({ length: 12 }, (_, i) => `<path d="M120 29v${i % 3 ? 3 : 7}" stroke="#2A2438" stroke-width="${i % 3 ? 2 : 4}" stroke-linecap="round" transform="rotate(${i * 30} 120 68)"/>`).join("") + F(120, 62, 1.05, mood) + P("M120 98V90M120 98l14-5", "none", "#E5484D", 4) + C(120, 98, 3.5, "#E5484D") + (off ? "" : P("M50 20q-10 8-12 20M190 20q10 8 12 20M38 14Q24 26 22 42M202 14q14 12 16 28", "none", "#FFE48F", 4));
      case "gate":
        return [[34, 0], [158, 1]].map(([x, k]) => R(x, 38, 48, 90, "#6E7FA3", 9) + R(x, 38, 48, 78, "#A9B6D0", 9) + R(x + 5, 43, 38, 5, lit, 3) + C(x + 24, 64, 13, "#26304F") + C(x + 24, 64, 9, off ? "#35D08A" : "#FF4D57") + (off ? P(`M${x + 19} 64l4 4l7-8`, "none", "#fff", 3) : P(`M${x + 20} 60l8 8M${x + 28} 60l-8 8`, "none", "#fff", 3)) + R(x + 10, 86, 28, 7, "#26304F", 3) + R(x + 15, 88, 18, 15, "#FFC93C", 2)).join("")
          + R(74, 12, 92, 72, "#7F8FB3", 16) + R(74, 12, 92, 66, "#DDE4F2", 16) + R(82, 20, 76, 50, "#26304F", 10) + F(120, 40, 1, mood, "#7DF5D0", { eye: "#7DF5D0" }) + R(112, 4, 16, 9, off ? "#35D08A" : "#FF4D57", 4) + (off ? P("M84 98l-14 26M156 98l14 26", "none", "#E5484D", 9) : R(80, 94, 80, 12, PAPER, 6) + [86, 106, 126, 146].map(x => P(`M${x} 94h9l-6 12h-9Z`, "#E5484D")).join(""));
      case "A2":
        return P("M72 62H48l-10 26M168 62h22l10-28", "none", "#5E6E93", 10) + C(38, 92, 11, "#DDE4F2") + C(201, 30, 11, "#DDE4F2") + P("M32 86l-5-8M42 84l2-9M195 23l-5-7M204 20l2-9M210 26l8-4", "none", "#DDE4F2", 5) + R(70, 6, 100, 120, "#6E7FA3", 14) + R(70, 6, 100, 108, "#DDE4F2", 14) + R(78, 11, 84, 5, "#fff", 3) + R(80, 20, 80, 56, "#26304F", 10) + R(85, 25, 70, 46, off ? "#454D66" : mood === "angry" ? "#FF8A7E" : "#A6F2D4", 7) + P("M90 66l22-38h12l-22 38Z", "rgba(255,255,255,.2)") + F(120, 42, .95, mood)
          + R(80, 82, 44, 9, "#26304F", 4) + `<g transform="rotate(-4 102 98)">${R(84, 87, 36, 22, "#FFC93C", 3)}${X(102, 103, "A2", 14, INK, B)}</g>` + [0, 1, 2].map(i => R(131 + i * 10, 83, 7, 7, ["#FF4D57", "#FFC93C", "#35D08A"][i], 3)).join("") + R(131, 96, 27, 5, "#26304F", 2) + C(144, 108, 4, "#6E7FA3") + (off ? P("M66 14l-14-8M174 14l12-10M120 4V-4", "none", "#FFC93C", 4) + C(150, 0, 9, "rgba(230,230,240,.6)") + C(92, -2, 12, "rgba(230,230,240,.6)") : R(104, 0, 32, 8, "#FF4D57", 4));
      case "B1":
        return P("M76 120V66a44 44 0 0 1 88 0v54Z", "#6B5566") + P("M90 120V92a30 30 0 0 1 60 0v28Z", "#B79CAD") + P("M82 62a38 34 0 0 1 14-24", "none", lit, 5) + F(120, 62, .95, mood, "#1A1216", { mouth: false }) + `<ellipse cx="120" cy="82" rx="19" ry="13" fill="#CDB4C2"/><ellipse cx="120" cy="75" rx="9" ry="7" fill="#FF8FA3"/>${C(117, 73, 2, "#fff")}`
          + (mood === "hurt" ? C(120, 90, 5, "#1A1216") : off ? P("M110 90q3-5 7 0t7 0t6 0", "none", "#1A1216", 3) : P("M111 88q9 6 18-1", "none", "#1A1216", 3) + R(115, 89, 4, 6, "#fff", 1) + R(120, 89, 4, 6, "#fff", 1)) + [[107, 62], [133, 62]].map(([x, y]) => off ? "" : C(x, y, 14, "none", 'stroke="#3A2B45" stroke-width="3"')).join("") + (off ? "" : P("M120 60h1", "none", "#3A2B45", 4))
          + P("M76 46C76 14 98 4 120 4s44 10 44 42Z", "#FFB91F") + P("M110 5h20v41h-20Z", "#FFD666") + P("M84 38c2-14 10-22 20-26", "none", "rgba(255,255,255,.5)", 5) + R(66, 43, 108, 9, "#DB8E08", 5) + C(120, 28, 12, "#3A2B45") + C(120, 28, 8.5, off ? "#8D99AE" : "#FFF7D6") + (off ? "" : P("M120 28L84-10h72Z", "rgba(255,247,214,.35)"))
          + P("M0 132V112q28-16 62-6q26-10 58 4q36-14 62-4q34-10 58 6v20Z", "#6E4528") + P("M0 112q28-16 62-6q26-10 58 4q36-14 62-4q34-10 58 6", "none", "#94623C", 5) + [[30, 122], [96, 124], [150, 120], [212, 122]].map(([x, y]) => C(x, y, 4, "#4F2F1A")).join("") + [[64, 100], [176, 100]].map(([x, y]) => C(x, y, 15, "#7D6577") + P(`M${x - 9} ${y + 7}l-4 11M${x} ${y + 9}v12M${x + 9} ${y + 7}l4 11`, "none", "#FFF4DC", 5)).join("")
          + `<g transform="rotate(24 206 74)">${R(203, 46, 6, 62, "#A8703F", 3)}${P("M184 52q22-16 44 0q-22-6-44 0Z", "#C5D0E4", "#C5D0E4", 3)}</g>`;
      case "B2":
        return R(-40, -40, 320, 200, off ? "rgba(10,8,30,.1)" : "rgba(10,8,30,.55)") + P("M62 116q-30-4-26-36q-10-30 24-36q10-36 46-28q28-20 50 6q36-4 36 34q24 14 6 40q-4 26-36 20q-22 14-48 2q-28 12-52-2Z", "#4B2A6E") + P("M68 110q-26-4-22-32q-8-26 22-30q10-32 42-24q24-18 44 6q32-4 32 30q20 12 4 34q-4 22-32 18q-20 12-42 2q-26 10-48-4Z", "#17132B") + P("M62 62q8-26 34-28M120 24q18-6 28 8", "none", "rgba(170,130,255,.4)", 5) + F(120, 62, 1.5, mood, off ? "#9AA6C4" : "#FFC93C", { eye: off ? "" : "#FFC93C" })
          + (off ? P("M206 20a13 13 0 1 1 10 22l-1 8h-10l-1-8a13 13 0 0 1 2-22Z", "#FFE48F") + C(210, 32, 24, "rgba(255,228,143,.25)") : P("M36 16l-14 20h13l-10 22l26-28H38l10-14ZM210 6l-14 20h13l-10 22l26-28h-13l10-14Z", "#FFC93C") + P("M28 92l-10 4l8 6l-10 6M214 88l10 4l-8 6l10 6", "none", "#B48CFF", 3) + P("M54 104q-12 2-16 14M186 104q12 2 16 14", "none", "#17132B", 11));
      case "C1":
        return C(120, 66, 62, "rgba(160,190,255,.14)") + C(120, 66, 50, "rgba(160,190,255,.16)") + `<g opacity="${off ? .55 : .97}">${P("M78 84q-24 4-32-20q10 4 14-2q8 8 20 4ZM162 84q24 4 32-20q-10 4-14-2q-8 8-20 4Z", "#D5DEFF")}${P("M76 126V62a44 46 0 0 1 88 0v64l-14-14l-15 14l-15-14l-15 14l-15-14Z", "#D5DEFF")}${P("M76 118V62a44 46 0 0 1 74-34c-30 6-46 24-46 58v28l-13-12Z", "#F6F8FF")}</g>` + F(120, 58, 1.2, mood, "#262350", { eye: "#262350" }) + (off || mood === "hurt" ? "" : C(105, 59, 4, "#7FE7FF") + C(135, 59, 4, "#7FE7FF")) + `<ellipse cx="92" cy="78" rx="7" ry="4" fill="rgba(255,140,190,.5)"/><ellipse cx="148" cy="78" rx="7" ry="4" fill="rgba(255,140,190,.5)"/>`
          + P("M86 26c0-26 68-26 68 0Z", "#33407E") + R(80, 22, 80, 8, "#1C2450", 4) + R(112, 8, 16, 9, "#FFC93C", 3) + P("M196 66v14", "none", "#FFC93C", 3) + R(187, 80, 19, 26, "#2A2438", 5) + R(190, 84, 13, 18, "#FFE48F", 3) + C(196, 93, 20, "rgba(255,228,143,.25)");
      case "C2":
        return P("M52 128c0-40 26-54 68-54s68 14 68 54Z", "#7A1238") + P("M52 128c0-28 12-44 34-50l-8 50ZM188 128c0-28-12-44-34-50l8 50Z", "#A31C4C") + P("M78 80q42 30 84 0l8 15q-50 32-100 0Z", "#FFFDF6") + [84, 100, 120, 140, 156].map((x, i) => P(`M${x} ${[93, 101, 104, 101, 93][i]}v6`, "none", INK, 4)).join("") + R(108, 110, 24, 18, "#FFC93C", 4) + C(120, 119, 5, "#E5484D") + C(120, 58, 31, "#EDBE98") + F(120, 52, .95, mood, INK, { mouth: false }) + `<ellipse cx="120" cy="63" rx="6" ry="5" fill="#DC9A74"/>`
          + P("M89 56c-2 46 14 48 31 48s33-2 31-48c-4 14-14 16-31 12c-17 4-27 2-31-12Z", "#F0F2F8") + P("M100 84q4 12 10 14M140 84q-4 12-10 14M120 86v14", "none", "#C9D0E2", 3) + (mood === "calm" ? P("M111 76q9 5 18 0", "none", INK, 3.5) : mood === "angry" ? P("M108 81q12-12 24 0Z", INK) : mood === "hurt" ? C(120, 78, 6, INK) : P("M109 79q4-5 8 0t8 0t6 0", "none", INK, 3.5)) + P("M98 70q11-8 22 0q11-8 22 0q-9 7-22 2q-13 5-22-2Z", "#F0F2F8")
          + `<g transform="${off ? "rotate(22 120 30) translate(14 -2)" : ""}">${P("M84 38L78 2l22 17L120-6l20 25L162 2l-6 36Z", "#FFB91F") + P("M84 38l-3-18l22 9l17-20l17 20l22-9l-3 18Z", "#FFD666") + R(83, 33, 74, 9, "#DB8E08", 3) + C(120, 37, 4.5, "#E5484D") + C(100, 37, 3.5, "#4C93FF") + C(140, 37, 3.5, "#35C9B1") + C(78, 2, 4, "#FF7378") + C(162, 2, 4, "#FF7378") + C(120, -4, 5, "#FF7378")}</g>`
          + R(202, 46, 8, 84, "#DB8E08", 3) + R(202, 46, 3, 84, "#FFD666", 1) + C(206, 34, 16, "none", 'stroke="#E5484D" stroke-width="7"') + R(182, 29, 48, 10, "#2F4FB0", 2) + C(194, 92, 10, "#EDBE98");
      default:
        return P("M52 130c0-36 26-50 68-50s68 14 68 50Z", "#22305F") + P("M102 82l18 24l18-24Z", "#fff") + P("M114 92h12l5 32l-11 8l-11-8Z", "#E5484D") + P("M102 82l-14 8l20 30M138 82l14 8l-20 30", "#2F4180") + C(76, 112, 8, "#FFC93C") + P("M73 112l2 3l5-6", "none", "#22305F", 2) + C(152, 122, 3, "#FFC93C") + R(110, 74, 20, 16, "#D69D74", 6) + C(88, 58, 7, "#EDBE98") + C(152, 58, 7, "#EDBE98") + R(89, 26, 62, 60, "#EDBE98", 28) + F(120, 56, .95, mood, INK, { mouth: false }) + `<ellipse cx="120" cy="66" rx="7" ry="6" fill="#DC9A74"/>`
          + (mood === "hurt" ? `<ellipse cx="120" cy="82" rx="7" ry="5" fill="${INK}"/>` : "") + P("M92 80q-3-10 10-11q10-1 18 3q8-4 18-3q13 1 10 11q-4-4-10-1q-10 4-18-2q-8 6-18 2q-6-3-10 1Z", "#5A3420") + P("M80 40c-6-40 86-40 80 0Z", "#22305F") + P("M80 40c-1-9 3-16 9-20c14-9 48-9 62 0c6 4 10 11 9 20Z", "#2F4180") + P("M82 38h76v8H82Z", "#E5484D") + P("M84 45q36-10 72 0q-6 9-36 8q-30 1-36-8Z", "#141A38") + C(120, 25, 9, "#FFC93C") + C(120, 25, 5, "none", 'stroke="#22305F" stroke-width="2.5"')
          + P("M174 112l22-28", "none", "#2F4180", 17) + C(200, 78, 10, "#EDBE98") + `<g transform="rotate(14 206 52)">${R(184, 34, 46, 30, "#FFFDF6", 4)}${R(184, 34, 46, 8, "#E5484D", 3)}${X(207, 59, "A1", 16, INK, B)}</g>`;
    }
  }

  static svg(level, mood = "calm") {
    const { rect: R, path: P, circle: C } = GameArt, c = BossArt.get(level).color;
    const star = (x, y, r) => `<path d="M0-6l1.8 4l4.2.4l-3.2 2.800l1 4.300l-3.8-2.300l-3.8 2.300l1-4.300l-3.2-2.800l4.2-.4Z" fill="#FFD54A" transform="translate(${x} ${y}) rotate(${r}) scale(1.3)"/>`;
    return `<svg class="art boss-${mood}" viewBox="0 0 240 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${BossArt.place(level)}${R(0, 0, 240, 130, c, 0, 'opacity=".42"')}${C(120, 62, 78, "rgba(255,255,255,.13)")}${C(120, 62, 58, "rgba(255,255,255,.13)")}<ellipse cx="120" cy="127" rx="82" ry="7" fill="rgba(8,8,30,.35)"/><g class="bossbody"><g transform="translate(120 130) scale(.93) translate(-120 -130)">${BossArt.draw(level, mood)}</g></g>${mood === "down" ? star(78, 14, 10) + star(120, 5, -12) + star(164, 14, 24) : mood === "hurt" ? P("M54 34l-12-8M50 52l-15 1M186 34l12-8M190 52l15 1", "none", "#fff", 5) : ""}</svg>`;
  }
}
