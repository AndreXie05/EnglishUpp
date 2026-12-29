// Cenas das conversas: o sítio, a pessoa (com expressões) e o que está à frente dela. Tudo em SVG, sem imagens externas
class ChatArt {
  /* ----- pessoa: 240×320, da cintura para cima ----- */

  // look: { skin, hair, style, top, wear, glasses, beard }; mood: "rest" | "talk" | "happy" | "unsure"
  static person(look, mood = "rest", words = 0, attrs = "") {
    const { rect: R, circle: C, path: P } = GameArt, { skin, hair, style, top, wear, glasses, beard } = look;
    const INK = "#2A2030", dark = "rgba(0,0,0,.16)", light = "rgba(255,255,255,.9)";
    const back = {
      long: P("M58 112c-6-68 34-86 62-86s68 18 62 86c-2 34 10 70 14 104H44c4-34 16-70 14-104Z", hair),
      bob: P("M56 112c-6-66 34-86 64-86s70 20 64 86c-1 22 4 40 2 60H54c-2-20 3-38 2-60Z", hair),
      bun: C(120, 22, 25, hair) + P("M62 120c-8-66 30-88 58-88s66 22 58 88Z", hair),
      curly: [[70, 70, 27], [92, 44, 28], [122, 36, 30], [152, 46, 27], [172, 72, 27], [64, 102, 22], [177, 104, 22]].map(a => C(...a, hair)).join(""),
      short: P("M64 118c-8-62 26-84 56-84s64 22 56 84Z", hair),
    }[style] || "";
    const front = {
      long: P("M66 106c2-44 26-60 54-60s52 16 54 60c-18-6-30-18-38-34c-14 20-40 32-70 34Z", hair),
      bob: P("M66 104c0-40 22-58 54-58s54 18 54 58c-22-20-82-22-108 0Z", hair),
      bun: P("M67 98c4-36 24-52 53-52s49 16 53 52c-20-26-36-32-53-32s-33 6-53 32Z", hair),
      curly: [[82, 70, 16], [104, 60, 17], [128, 58, 17], [150, 66, 16], [164, 82, 12]].map(a => C(...a, hair)).join(""),
      short: P("M66 100c-2-40 22-60 56-60c36 0 54 22 52 60c-6-10-10-18-14-26c-24 8-56 6-76-4c-8 8-14 18-18 30Z", hair),
    }[style] || "";
    const V = "M104 192l16 24l16-24Z";
    const clothes = {
      tee: P("M96 192c8 16 40 16 48 0", "none", dark, 7),
      hoodie: P("M84 196c6 26 66 26 72 0", "none", dark, 12) + P("M106 218v34M134 218v34", "none", light, 4),
      apron: P("M84 200l10 46h52l10-46", "none", "#F6F3EA", 9) + R(82, 242, 76, 90, "#F6F3EA", 8),
      blazer: P(V, "#F6F3EA") + P("M104 190l16 30l-14 34l-24-52ZM136 190l-16 30l14 34l24-52Z", "rgba(0,0,0,.22)") + P("M116 212h8l5 40l-9 12l-9-12Z", "#E5575B"),
      coat: P(V, "#5C9BD6") + P("M100 190l20 40l-14 30l-26-58ZM140 190l-20 40l14 30l26-58Z", "#DDE4EA") + P("M92 196c-4 50 8 62 22 64M148 196c4 40 0 50-6 60", "none", "#3E4654", 5) + C(142, 262, 9, "#8D99AE"),
      shirt: P("M98 188l22 26l-26 18ZM142 188l-22 26l26 18Z", light) + P("M120 216v100", "none", dark, 3) + [236, 262, 288].map(y => C(120, y, 3.5, light)).join(""),
      scarf: P("M82 186c16 22 60 22 76 0l6 20c-24 24-64 24-88 0Z", "#F4656A") + R(132, 208, 24, 54, "#F4656A", 6),
    }[wear] || "";
    const brows = mood === "unsure" ? P("M88 92q10-3 20 3M132 86q11-8 22-1", "none", INK, 4.5) : mood === "happy" ? P("M86 87q11-8 22-2M132 85q11-6 22 2", "none", INK, 4.5) : P("M87 91q10-6 21-2M132 89q11-4 21 2", "none", INK, 4.5);
    const eyes = mood === "happy" ? P("M88 109q9-11 18 0M134 109q9-11 18 0", "none", INK, 5) : `<g class="cpeyes">${C(97, 107, 6, INK)}${C(143, 107, 6, INK)}${C(99, 105, 2, "#fff")}${C(145, 105, 2, "#fff")}</g>`;
    const smile = P("M103 140q17 15 34 0", "none", INK, 4.5);
    const mouth = mood === "talk" ? `<g class="cptalk">${GameArt.path("M106 138q14-6 28 0q-2 17-14 17t-14-17Z", "#7A2434")}</g><g class="cprest">${smile}</g>`
      : mood === "happy" ? P("M101 136q19 5 38 0q-3 23-19 23t-19-23Z", "#7A2434") + P("M105 138q15 4 30 0l-2 6h-26Z", "#fff")
      : mood === "unsure" ? P("M108 147q8-7 15-1t13-3", "none", INK, 4.5) : smile;
    return `<svg class="cperson m-${mood}" viewBox="0 0 240 320" style="--w:${words}" aria-hidden="true" ${attrs}>${style === "short" || style === "curly" ? "" : back}
      ${P("M14 330c0-94 34-134 80-142h52c46 8 80 48 80 142Z", top)}${P("M52 330c0-34 2-52 8-66M188 330c0-34-2-52-8-66", "none", dark, 5)}
      ${P("M101 156h38v32q-19 20-38 0Z", skin)}${P("M101 170q19 16 38 0v-6h-38Z", dark)}${clothes}
      <g class="cphead">${style === "short" || style === "curly" ? back : ""}${C(68, 114, 11, skin)}${C(172, 114, 11, skin)}
        ${P("M70 98c0-34 20-50 50-50s50 16 50 50c0 44-20 74-50 74s-50-30-50-74Z", skin)}${beard ? P("M70 112c2 42 22 66 50 66s48-24 50-66c-8 14-12 16-20 16q-30-8-60 0c-8 0-12-2-20-16Z", hair) + P("M100 134q20-7 40 0q-2 22-20 22t-20-22Z", skin) : ""}
        ${C(84, 128, 8, "rgba(240,90,90,.22)")}${C(156, 128, 8, "rgba(240,90,90,.22)")}${front}${brows}${eyes}
        ${P("M120 110q-7 13 2 16", "none", "rgba(0,0,0,.25)", 3.5)}${mouth}
        ${glasses ? `${C(97, 107, 17, "none", `stroke="${INK}" stroke-width="4"`)}${C(143, 107, 17, "none", `stroke="${INK}" stroke-width="4"`)}${P("M114 105q6-4 12 0M80 104l-11-4M160 104l11-4", "none", INK, 4)}` : ""}</g></svg>`;
  }

  /* ----- sítios: 900×420 ----- */

  static get PLACES() {
    if (ChatArt.cache) return ChatArt.cache;
    const { rect: R, circle: C, path: P, text: X } = GameArt, D = "rgba(0,0,0,.14)", W = "#F6F3EA", WOOD = "#A86B42", WOOD2 = "#8A5433";
    const wall = (c, floor) => R(0, 0, 900, 420, c) + R(0, 340, 900, 80, floor);
    const lamp = (x, h, c) => P(`M${x} 0v${h}`, "none", "#2A2030", 4) + P(`M${x - 34} ${h + 30}q34-52 68 0Z`, c) + P(`M${x - 30} ${h + 30}h60l54 130h-168Z`, "rgba(255,236,170,.13)");
    const plant = (x, y) => P(`M${x} ${y}c-34-24-40-60-30-84c18 14 28 40 30 84c0-50 6-86 24-104c14 32 6 74-24 104c10-32 28-52 50-58c0 30-18 52-50 58Z`, "#2F8F5B") + P(`M${x - 25} ${y}h50l-7 48h-36Z`, "#D9764A");
    const frame = (x, y, w, h, c, inside = "") => R(x - 6, y - 6, w + 12, h + 12, WOOD2, 4) + R(x, y, w, h, c) + inside;
    const tree = (x, y, s = 1) => R(x - 7 * s, y - 50 * s, 14 * s, 54 * s, WOOD2) + C(x, y - 90 * s, 44 * s, "#3F9B5F") + C(x - 30 * s, y - 66 * s, 30 * s, "#4DB071") + C(x + 32 * s, y - 64 * s, 30 * s, "#358652");
    const cloud = (x, y) => P(`M${x} ${y}h96a19 19 0 0 0 0-38a31 31 0 0 0-60-9a24 24 0 0 0-36 47Z`, "rgba(255,255,255,.85)");
    const house = (x, w, h, c, win = "#FFE3A0") => R(x, 340 - h, w, h, c) + Array.from({ length: Math.floor(h / 58) }, (_, j) => Array.from({ length: Math.floor(w / 46) }, (_, i) => R(x + 15 + i * 46, 340 - h + 18 + j * 58, 24, 32, win, 3)).join("")).join("");
    const desk = (c, c2) => R(0, 346, 900, 74, c) + R(0, 338, 900, 16, c2);
    const cup = (x, y, c = W) => R(x, y, 40, 30, c, 7) + P(`M${x + 40} ${y + 6}q16 0 14 10t-16 8`, "none", c, 6) + P(`M${x + 12} ${y - 10}q-6-10 0-18M${x + 26} ${y - 10}q-6-10 0-18`, "none", "rgba(255,255,255,.6)", 4);
    const shirt = (x, y, c) => P(`M${x} ${y - 14}q0-10 8-10`, "none", "#2A2030", 3) + P(`M${x - 24} ${y}l24-12l24 12l22 24l-16 14l-10-10v66h-40v-66l-10 10l-16-14Z`, c);
    const street = () => R(0, 0, 900, 420, "#9BD3F0") + cloud(120, 80) + cloud(610, 64) + house(0, 150, 220, "#D9764A") + house(150, 116, 262, "#E9B44C") + house(266, 160, 196, "#5C84B1") + house(426, 130, 246, "#B65C6B") + house(556, 160, 206, "#EFE6D2", "#8FB8D8") + house(716, 184, 256, "#6B7FA8") + R(0, 338, 900, 20, "#D8D2C2") + R(0, 358, 900, 62, "#5B6072") + P("M20 392h90M190 392h90M360 392h90M530 392h90M700 392h90", "none", W, 6);
    return ChatArt.cache = {
      cafe: [wall("#2F6B5E", "#234F46") + frame(560, 70, 250, 170, "#27303A", X(685, 118, "MENU", 34, W) + X(685, 156, "Coffee  £2", 24, "#FFD98A") + X(685, 188, "Tea  £2", 24, "#FFD98A") + X(685, 220, "Bread  £3", 24, "#FFD98A")) + R(40, 150, 330, 12, WOOD) + R(40, 240, 330, 12, WOOD) + [60, 110, 160, 290].map((x, i) => R(x, 118, 34, 32, ["#F4656A", W, "#FFB627", "#6FA8FF"][i], 6)).join("") + [70, 130, 280, 330].map((x, i) => R(x, 192, 24, 48, ["#D9764A", W, "#8FC1B5", "#FFB627"][i], 5)).join("") + lamp(450, 60, "#FFB627") + lamp(860, 40, "#FFB627"),
        desk(WOOD2, "#C98A5A") + cup(560, 308) + cup(630, 308, "#FFD98A") + R(724, 332, 120, 8, W, 4) + P("M736 332q48-66 96 0Z", "#8A4B2F") + C(784, 290, 8, "#E5575B")],
      restaurant: [wall("#8C2F39", "#5E1E27") + frame(60, 60, 170, 190, "#1D2547", C(186, 100, 18, "#FFE3A0") + [[90, 90], [120, 130], [150, 80], [84, 160]].map(([x, y]) => C(x, y, 2.5, "#fff")).join("") + P("M145 60v190M60 155h170", "none", WOOD2, 6)) + frame(640, 90, 190, 120, "#F0C9A0", P("M640 210l60-70l40 40l34-30l56 60Z", "#6FB58C") + C(790, 122, 14, "#E5575B")) + lamp(330, 70, "#FFD98A") + lamp(560, 54, "#FFD98A") + P("M0 270h900", "none", "rgba(255,255,255,.12)", 6),
        P("M0 350h900v70H0Z", W) + P("M0 350h900", "none", "#D8D2C2", 6) + C(620, 352, 56, "#fff", 'transform="matrix(1 0 0 .28 0 254)"') + C(620, 352, 36, "#E4E0D4", 'transform="matrix(1 0 0 .28 0 254)"') + R(756, 296, 14, 54, "#fff", 3) + P("M763 296q-12-16 0-30q12 14 0 30Z", "#FFB627")],
      class: [wall("#F2C46D", "#C98A4A") + frame(420, 60, 400, 190, "#2E6B4F", X(620, 134, "Welcome!", 46, W) + X(620, 186, "a · an · the", 28, "#BFE3CF") + R(700, 236, 60, 8, W, 3)) + C(90, 100, 42, "#2A2030") + C(90, 100, 35, W) + P("M90 100v-22M90 100l16 10", "none", "#2A2030", 5) + plant(350, 290),
        desk("#B87642", "#D9945C") + R(560, 316, 130, 22, "#E5575B", 4) + R(570, 294, 116, 22, "#4C93FF", 4) + R(556, 272, 120, 22, "#FFB627", 4) + R(780, 288, 36, 50, "#8FC1B5", 5) + P("M790 288l-8-34M800 288v-40M808 288l8-32", "none", "#D9764A", 6)],
      home: [wall("#7DB8AB", "#B98258") + frame(60, 60, 96, 116, "#F0C9A0", C(108, 108, 20, "#C98F66") + P("M72 176q36-56 72 0Z", "#4C93FF")) + frame(560, 50, 130, 90, "#9BD3F0", P("M560 140l44-50l30 30l24-20l32 40Z", "#4DB071")) + R(440, 216, 400, 96, "#D9764A", 26) + R(424, 262, 432, 72, "#C4643B", 22) + R(500, 236, 70, 60, "#FFD98A", 10) + R(700, 236, 70, 60, W, 10) + P("M866 340v-196", "none", "#2A2030", 6) + P("M826 150l18-58h44l18 58Z", "#FFE3A0") + plant(350, 292), ""],
      shop: [wall("#F0A3BE", "#C9718F") + P("M400 84h460", "none", "#2A2030", 8) + shirt(470, 112, "#4C93FF") + shirt(570, 112, W) + shirt(670, 112, "#3DBE7F") + shirt(770, 112, "#FFB627") + R(40, 120, 270, 12, W) + R(40, 220, 270, 12, W) + [60, 150, 230].map((x, i) => P(`M${x} 218v-26h20l16 14q24 2 24 12Z`, ["#E5575B", "#2A2030", "#6C63C7"][i])).join("") + [70, 150, 230].map((x, i) => R(x, 80, 56, 40, ["#FFB627", "#8FC1B5", "#B27BEB"][i], 4)).join(""),
        desk("#7C4A6B", "#9C6388") + R(700, 278, 110, 60, "#3E4654", 8) + R(714, 290, 82, 26, "#BFE3CF", 4) + P("M560 338l8-62h70l8 62Z", "#FFD98A") + P("M584 280q19-40 38 0", "none", "#C98A4A", 6)],
      street: [street() + tree(500, 344, .9) + tree(850, 344, 1.05) + P("M690 346v-190", "none", "#3E4654", 9) + P("M690 160h112l20 20l-20 20h-112Z", "#23408F") + X(748, 189, "Station", 25, W) + P("M690 212h-96l-20 19l20 19h96Z", "#2FAE74") + X(638, 240, "Park", 25, W), ""],
      busstop: [street() + R(470, 188, 390, 150, "#D5333B", 18) + [488, 562, 636, 710].map(x => R(x, 210, 62, 54, "#CDE8F5", 6)).join("") + R(792, 206, 54, 120, "#CDE8F5", 6) + R(490, 280, 280, 24, "#A92730", 4) + X(630, 299, "10 · City Centre", 20, W) + C(548, 340, 27, "#2A2030") + C(548, 340, 11, "#8D99AE") + C(770, 340, 27, "#2A2030") + C(770, 340, 11, "#8D99AE") + P("M400 346v-220", "none", "#3E4654", 8) + C(400, 122, 28, "#D5333B") + X(400, 130, "BUS", 20, W), ""],
      clinic: [wall("#BFE3E0", "#8FBDB8") + frame(500, 60, 120, 170, W, X(560, 112, "E", 50, "#2A2030") + X(560, 148, "F P", 30, "#2A2030") + X(560, 178, "T O Z", 22, "#2A2030") + X(560, 204, "L P E D", 15, "#2A2030")) + R(690, 50, 160, 190, W, 8) + P("M770 58v174", "none", "#8FBDB8", 4) + P("M722 128h26M735 115v26", "none", "#E5575B", 9) + C(760, 150, 4, "#8D99AE") + C(780, 150, 4, "#8D99AE") + frame(50, 70, 120, 90, "#F4656A", P("M110 144c-60-34-32-70 0-46c32-24 60 12 0 46Z", W)) + plant(380, 292),
        desk("#E4EEF0", W) + R(690, 288, 90, 50, "#5C9BD6", 6) + R(702, 298, 66, 30, W, 3) + R(590, 292, 34, 46, "#D9764A", 6) + R(586, 284, 42, 12, W, 4)],
      hotel: [wall("#3B3F73", "#2A2D55") + frame(500, 60, 330, 170, "#5A3E2B", [0, 1, 2].map(j => [0, 1, 2, 3, 4, 5].map(i => C(530 + i * 54, 86 + j * 52, 5, "#FFD98A") + ((i + j) % 4 ? P(`M${530 + i * 54} ${92 + j * 52}v18`, "none", "#FFB627", 6) : "")).join("")).join("")) + X(200, 92, "HOTEL", 52, "#FFD98A") + [80, 200, 320].map(x => C(x, 158, 30, W) + P(`M${x} 158v-16M${x} 158l${x % 3 * 6 + 6} 6`, "none", "#2A2030", 4)).join("") + lamp(420, 40, "#FFD98A") + lamp(870, 40, "#FFD98A"),
        desk("#6B3F2A", "#9C6242") + P("M600 336q0-40 40-40t40 40Z", "#FFB627") + C(640, 292, 6, "#D9945C") + R(594, 332, 92, 8, "#2A2030", 3) + plant(800, 290)],
      office: [wall("#5C84B1", "#46688F") + frame(470, 50, 360, 190, "#BFE0F2", [[470, 80, 60], [530, 120, 50], [580, 60, 60], [660, 140, 56], [716, 96, 50], [776, 70, 54]].map(([x, h, w]) => R(x, 240 - h, w, h, "#7C9CC0")).join("") + P("M650 50v190", "none", WOOD2, 6)) + R(40, 110, 300, 12, W) + [["#E5575B", 60], ["#FFB627", 86], ["#2FAE74", 112], ["#F6F3EA", 230], ["#B27BEB", 256]].map(([c, x]) => R(x, 54, 22, 56, c, 3)).join("") + plant(380, 292),
        desk("#8A5433", "#B87642") + P("M590 338l16-76h130l16 76Z", "#2A2030") + C(671, 300, 7, W) + cup(800, 308, "#FFD98A")],
      park: [R(0, 0, 900, 420, "#9BD3F0") + C(800, 80, 38, "#FFE07A") + cloud(150, 90) + cloud(520, 74) + P("M0 300q200-110 430-20t470-40v180H0Z", "#6CC18A") + P("M0 340q300-50 900-6v90H0Z", "#4DB071") + tree(80, 330, 1.2) + tree(850, 330, 1.2) + P("M520 336v-116h200v116", "none", W, 8) + P("M540 224v110M570 224v110M600 224v110M630 224v110M660 224v110M690 224v110M522 250h196M522 280h196M522 310h196", "none", "rgba(255,255,255,.5)", 2), C(640, 380, 24, W) + P("M640 368l11 8l-4 13h-14l-4-13Z", "#2A2030")],
    };
  }

  static layer(place, i, cls = "", prop = "") {
    return `<svg class="${cls}" viewBox="0 0 900 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${(ChatArt.PLACES[place] || LessonArt.PLACES[place])[i]}${i && prop ? LessonArt.prop([prop, 250, 400, 2.5, 0, false]) : ""}</svg>`;
  }

  // Ecrã Hoje: o metro a passar por cima da cidade do nível, com as pessoas das conversas às janelas. night = de noite, com as luzes acesas
  static station(chats, level = "A1", night = false) {
    const { rect: R, circle: C, path: P, text: X } = GameArt, W = "#FBFAF5", G = "#1D2342", line = ThemesView.LEVEL_COLORS[level], run = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
    const day = CityArt.SCENES[level], city = night && level !== "C1" ? day.replace(/<circle [^>]*>/, "") : day, sky = city.match(/fill="([^"]+)"/)[1];
    const stars = run(46, i => C((i * 337) % 1600, (i * 71) % 230 + 6, i % 3 ? 1.8 : 3, "#fff", `class="ststar" style="--i:${i % 7}"`));
    const back = R(0, 0, 1600, 520, sky) + CityArt.cloud(330, 104, .8, "rgba(255,255,255,.5)") + CityArt.cloud(1090, 92, .7, "rgba(255,255,255,.5)") + `<g transform="translate(0 112)">${city}</g>`
      + (night && level !== "C1" ? R(0, 0, 1600, 520, "rgba(18,20,74,.62)") + stars + P("M1036 132a34 34 0 1 0 34 46a28 28 0 1 1-34-46Z", "#FFF0C4") : "");
    // Viaduto e arbustos à frente
    const front = R(0, 478, 1600, 42, "#39406B") + R(0, 478, 1600, 8, "#5A6396") + run(27, i => R(i * 62, 470, 26, 9, "#2A3055", 2)) + R(0, 466, 1600, 5, "#C9D0E4") + P(run(9, i => `M${i * 190 - 20} 524q75-44 150 0Z`), "#262C50");
    // Uma janela com a carruagem por dentro: luz, varões, a pessoa e o reflexo do vidro
    const seat = (c, i) => { const x = 150 + i * 290; return `<svg x="${x}" y="326" width="180" height="92" viewBox="-37 12 314 160" preserveAspectRatio="xMidYMin slice">${R(-60, 0, 400, 200, night ? "#FFE6A3" : "#FFF1CF")}${R(-60, 118, 400, 80, "#E9B96E")}${P("M-14 0V200M254 0V200", "none", "#C99A3C", 6)}${P("M-60 22H340", "none", "#C99A3C", 5)}${[-40, 28, 212, 280].map(k => P(`M${k} 22v14`, "none", "#7B6330", 4) + C(k, 45, 9, "none", 'stroke="#7B6330" stroke-width="5"')).join("")}${ChatArt.person(c.look, i % 2 ? "happy" : "rest", 0, 'x="0" y="0" width="240" height="320"')}${P("M-50 172L60 0H104L-6 172ZM22 172L132 0H146L36 172Z", "rgba(255,255,255,.2)")}</svg>`
      + R(x, 326, 180, 92, "none", 16, `stroke="${G}" stroke-width="8"`) + R(x + 24, 418, 132, 5, "rgba(0,0,0,.1)", 3); };
    const door = x => R(x, 318, 82, 138, "rgba(0,0,0,.12)", 10) + R(x + 3, 321, 76, 135, line, 8) + [8, 43].map(k => R(x + k, 332, 31, 70, G, 8) + R(x + k + 4, 336, 23, 62, night ? "#FFE6A3" : "#CFE8F8", 6) + P(`M${x + k + 6} 392l16-40`, "none", "rgba(255,255,255,.7)", 4)).join("") + P(`M${x + 41} 322v133`, "none", "rgba(0,0,0,.3)", 3) + C(x + 41, 424, 5, "#fff");
    const wheel = x => C(x, 462, 15, "#1B2040") + C(x, 462, 6, "#8D97BC");
    const body = "M-40 300H1196c96 0 168 34 214 96c18 26 28 40 28 52c0 10-8 14-20 14H-40Z";
    const train = `<clipPath id="stbody"><path d="${body}"/></clipPath>` + R(-40, 288, 1190, 16, "#8E99BD", 6) + run(6, i => R(60 + i * 200, 280, 96, 12, "#6F7AA3", 5)) + P("M640 282l34-40l34 40M646 241h56", "none", "#4A5380", 5)
      + [70, 140, 520, 590, 850, 920, 1180, 1250].map(wheel).join("") + P(body, W) + `<g clip-path="url(#stbody)">${R(-40, 300, 1500, 14, "#fff")}${R(-40, 314, 1500, 4, "rgba(0,0,0,.07)")}${R(-40, 430, 1500, 13, line)}${R(-40, 443, 1500, 6, "#FFC72E")}${R(-40, 449, 1500, 16, "#D5DBEA")}${P("M1250 465c30-50 90-78 200-84v84Z", line)}${P("M1236 465c34-60 96-90 214-94", "none", "#FFC72E", 7)}</g>`
      + P("M1246 318c70 4 116 26 148 70c4 6 2 10-6 10h-124c-12 0-18-6-18-16Z", G) + P("M1290 324l-20 70M1318 334l-22 60", "none", "rgba(255,255,255,.22)", 12) + P("M1380 420l40-4l10 18l-44 4Z", "#FFF3BE")
      + P("M1428 424L1640 398V486L1434 436Z", night ? "rgba(255,240,170,.34)" : "rgba(255,240,170,.16)")
      + door(55) + chats.map(seat).join("") + [345, 635, 925].map(door).join("") + R(1112, 303, 116, 20, G, 5) + X(1170, 318.5, CityArt.name(level).toUpperCase(), 14, "#FFC72E", 'font-weight="700" letter-spacing="1"');
    const svg = (cls, inner) => `<svg class="${cls}" viewBox="0 0 1600 520" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${inner}</svg>`;
    return svg("stwall", back) + svg("stfront", front) + svg("sttrain", train);
  }

  // Cena larga, com a pessoa ao meio, para o destaque das Conversas
  static wide(c) {
    const [back, front] = ChatArt.PLACES[c.place];
    return `<svg class="art" viewBox="0 60 900 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${back}${ChatArt.person(c.look, "happy", 0, 'x="215" y="74" width="262" height="350"')}${front}</svg>`;
  }

  // Conversas de escolher: quem fala e onde se passa cada cena ("sítio objeto")
  static SETS = {
    restaurant: { place: "restaurant", look: { skin: "#C98F66", hair: "#2B1D16", style: "short", top: "#2A2F40", wear: "blazer" } },
    airport: { place: "airport", look: { skin: "#F1C7A5", hair: "#C0562F", style: "bun", top: "#2450A8", wear: "blazer" } },
    interview: { place: "office", look: { skin: "#8D5A3B", hair: "#241814", style: "bob", top: "#1F7A8C", wear: "blazer", glasses: true } },
    lostwallet: { place: "street wallet", scenes: { d: "office", e: "garden keys", f: "bedroom wallet", g: "garden", h: "bedroom wallet" }, looks: { "Police officer": { skin: "#C98F66", hair: "#2B1D16", style: "short", top: "#2B4C8C", wear: "shirt" }, Emma: { skin: "#F1C7A5", hair: "#B5532F", style: "long", top: "#4C93FF", wear: "tee" } } },
    invitation: { place: "bedroom letter", scenes: { b: "library books", c: "kitchen letter", d: "home party", e: "home", end1: "home party" }, looks: { Voice: { skin: "#C98F66", hair: "#241814", style: "bob", top: "#F062B0", wear: "hoodie" } } },
    lostcity: { place: "street signs", scenes: { b: "street", c: "street mug", d: "street", e: "street museum", end1: "platform", end2: "platform clock" }, looks: { Woman: { skin: "#F1C7A5", hair: "#A9A9B8", style: "bob", top: "#2FAE74", wear: "scarf", glasses: true } } },
  };

  // Cena parada, para os cartões
  static still(c) {
    const [back, front] = ChatArt.PLACES[c.place];
    return `<svg class="art" viewBox="180 0 560 304" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(20 0) scale(.72)"><g transform="translate(222 0)">${back}</g></g>${ChatArt.person(c.look, "rest", 0, 'x="330" y="42" width="215" height="287"')}<g transform="translate(180 0) scale(.72)">${front}</g></svg>`;
  }
}
