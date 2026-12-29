// Paisagens largas (1600×320) do topo de cada secção: uma cidade por nível, a feira, a biblioteca e o aeroporto. Também desenha os carimbos
class CityArt {
  // Cada nível é uma cidade da viagem: [nome, país, cor do céu escura para o carimbo]
  static CITY = { A1: ["Londres", "Inglaterra"], A2: ["Dublin", "Irlanda"], B1: ["Edimburgo", "Escócia"], B2: ["Nova Iorque", "Estados Unidos"], C1: ["Toronto", "Canadá"], C2: ["Sydney", "Austrália"] };
  static THUMB = { A1: "london", A2: "dublin", B1: "edinburgh", B2: "newyork", C1: "toronto", C2: "sydney" };

  static name(level) { return CityArt.CITY[level]?.[0] || level; }

  /* ----- peças ----- */
  static cloud(x, y, s = 1, fill = "rgba(255,255,255,.8)") {
    return `<g transform="translate(${x} ${y}) scale(${s})">${GameArt.path("M0 0h118a22 22 0 0 0 0-44a40 40 0 0 0-76-12a30 30 0 0 0-42 56Z", fill)}</g>`;
  }

  static tree(x, y, s = 1, c = "#2F8F5B", c2 = "#3FAE70") {
    const { rect: R, circle: C } = GameArt;
    return `<g transform="translate(${x} ${y}) scale(${s})">${R(-5, -36, 10, 38, "#7A4B32")}${C(0, -60, 30, c)}${C(-18, -46, 20, c2)}${C(19, -48, 21, c)}</g>`;
  }

  // Prédio com janelas; as acesas seguem um padrão fixo
  static tower(x, y, w, base, fill, lit, dx = 20, dy = 24) {
    const { rect: R } = GameArt;
    let out = R(x, y, w, base - y, fill);
    const cols = Math.floor((w - 10) / dx), pad = (w - cols * dx + dx - 10) / 2;
    for (let i = 0; i < cols; i++) for (let j = 0; y + 16 + j * dy < base - 16; j++) if ((i * 5 + j * 3 + w) % 4) out += R(x + pad + i * dx, y + 14 + j * dy, 10, 13, lit, 1);
    return out;
  }

  // Água com reflexos
  static water(y, c, c2) {
    const { rect: R, path: P } = GameArt;
    return R(0, y, 1600, 320 - y, c) + P([[60, 14], [300, 26], [540, 12], [760, 30], [1010, 16], [1240, 28], [1450, 14]].map(([x, d]) => `M${x} ${y + d}h90M${x + 120} ${y + d}h24`).join(""), "none", c2, 5);
  }

  // O metro que atravessa a paisagem por cima da ponte
  static metro(color = "#E5484D") {
    const { rect: R, path: P, circle: C } = GameArt, W = "#F6F3EA";
    const car = x => R(x, 0, 148, 34, W, 6) + R(x, 22, 148, 6, color) + [12, 38, 86, 112].map(k => R(x + k, 6, 20, 12, "#26304F", 3)).join("") + R(x + 64, 5, 16, 24, "#D9DEE8", 2);
    return `<g class="cvtrain">${car(0)}${car(152)}${P("M304 0h112c26 0 40 16 44 34H304Z", W)}${R(304, 22, 152, 6, color)}${[316, 342, 368].map(k => R(k, 6, 20, 12, "#26304F", 3)).join("")}${P("M400 6h14c12 0 20 6 25 13h-39Z", "#26304F")}${C(449, 28, 3, "#FFE07A")}</g>`;
  }

  // Viaduto por onde passa o metro
  static viaduct(y, c, dark) {
    const { rect: R, path: P } = GameArt;
    return R(0, y, 1600, 14, c) + R(0, y + 14, 1600, 320 - y, dark) + P(Array.from({ length: 14 }, (_, i) => `M${i * 120 - 30} 330v-${300 - y - 22}q0-26 46-26t46 26v${300 - y - 22}Z`).join(""), c);
  }

  static get SCENES() {
    if (CityArt.cache) return CityArt.cache;
    const { rect: R, circle: C, path: P, text: X } = GameArt, { cloud, tree, tower, water, metro } = CityArt, W = "#F6F3EA", INK = "#1B2140";
    const sky = c => R(0, 0, 1600, 320, c);
    const run = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
    const bridge = (y, c, c2) => `<g transform="translate(0 ${y - 34})">${metro()}</g>` + R(0, y, 1600, 12, c) + run(17, i => R(i * 100 + 20, y + 12, 16, 320 - y, c2));
    return CityArt.cache = {
      // Londres de manhã: roda gigante, Parlamento, Big Ben e a ponte da Torre
      A1: sky("#9AD0F5") + C(300, 74, 38, "#FFF1C9") + cloud(120, 110) + cloud(620, 74, .8) + cloud(1290, 88, 1.1)
        + P("M0 250V196l50-12v-30h40v26l70-14v-42h34v50h60v-26h46v30l80 10v62Z", "#7FB3D9") + P("M1180 250V170h54v-34h30v50h70v-30h48l20 18v32h70v-60h34v44h94v60Z", "#7FB3D9")
        + run(12, i => `<g transform="rotate(${i * 30} 480 148)">${P("M480 148V52", "none", "#DCEBF7", 3)}${R(472, 42, 16, 18, "#E5484D", 8)}</g>`) + C(480, 148, 94, "none", 'stroke="#fff" stroke-width="8"') + C(480, 148, 11, "#fff") + P("M480 148l-46 112M480 148l46 112", "none", "#fff", 9)
        + R(640, 176, 330, 84, "#D9A764") + run(16, i => R(652 + i * 20, 192, 8, 42, "#A87740", 3)) + run(8, i => P(`M${640 + i * 44} 176l11-26l11 26Z`, "#B98548")) + R(690, 134, 40, 44, "#C99654") + P("M686 134l24-34l24 34Z", "#6E5A78")
        + R(930, 62, 54, 198, "#E3B36F") + R(924, 92, 66, 8, "#B98548") + R(924, 156, 66, 8, "#B98548") + C(957, 126, 23, "#fff", 'stroke="#8B5E2E" stroke-width="5"') + P("M957 126v-15M957 126l10 6", "none", INK, 4) + run(3, i => R(940 + i * 14, 176, 7, 66, "#A87740", 3)) + P("M928 62l29-58l29 58Z", "#55708C")
        + R(1100, 206, 420, 12, "#5C84B1") + [1180, 1390].map(x => R(x, 96, 58, 164, "#C9B99A") + R(x + 10, 116, 14, 26, "#7F7391", 7) + R(x + 34, 116, 14, 26, "#7F7391", 7) + R(x + 10, 160, 14, 26, "#7F7391", 7) + R(x + 34, 160, 14, 26, "#7F7391", 7) + P(`M${x - 4} 96l33-46l33 46Z`, "#4E6E93") + P(`M${x + 1} 96v-20M${x + 57} 96v-20`, "none", "#4E6E93", 6)).join("") + R(1238, 122, 152, 12, "#5C84B1") + P("M1100 206q60-10 80-86M1520 206q-50-10-72-86", "none", "#5C84B1", 7)
        + [40, 90, 1050, 1560].map(x => tree(x, 262, 1)).join("") + R(0, 258, 1600, 62, "#4A86B8") + bridge(266, "#2B4C74", "#3A6596"),
      // Dublin: casas às cores, a ponte Ha'penny e colinas
      A2: sky("#C9EBD8") + C(1330, 70, 34, "#FFE9A8") + cloud(210, 90, 1, "#fff") + cloud(960, 70, .8, "#fff")
        + P("M0 220q200-90 420-30t420-20t420 4t340-24v170H0Z", "#8FCBA6") + P("M0 240q260-60 560-20t560-6t480-16v122H0Z", "#6DB58B")
        + run(18, i => { const x = i * 90 - 10, h = [104, 128, 96, 140, 112, 122][i % 6], c = ["#E5674E", "#F2B84B", "#4F86B8", "#F4EAD6", "#8C5A86", "#E08B5A", "#3E9C8F"][i % 7], y = 262 - h; return R(x, y, 90, h, c) + P(`M${x - 3} ${y}l48-26l48 26Z`, "#3F4860") + R(x + 62, y - 32, 14, 26, "#7A4B45") + [0, 1].map(k => R(x + 14 + k * 38, y + 16, 22, 28, "#fff", 2) + R(x + 17 + k * 38, y + 19, 16, 22, i % 3 === k ? "#FFE08A" : "#5E7C99")).join("") + R(x + 32, 220, 26, 42, ["#1F6F5C", "#C9333A", "#26304F", "#F2B84B"][i % 4], 12) + C(x + 53, 243, 2.5, "#fff"); })
        + water(262, "#2F6F8F", "#5FA3BF") + P("M560 292q240-108 480 0", "none", "#fff", 12) + P("M560 262q240-108 480 0", "none", "#fff", 5) + run(13, i => { const t = i / 12, x = 560 + t * 480, y = 292 - 54 * (1 - (2 * t - 1) ** 2); return P(`M${x} ${y}v-30`, "none", "#fff", 4); }) + [680, 800, 920].map(x => P(`M${x} 212v-26`, "none", "#26304F", 4) + C(x, 182, 7, "#FFE08A")).join(""),
      // Edimburgo ao fim da tarde: o castelo no rochedo
      B1: sky("#B9A4E8") + C(420, 96, 44, "#FFD9B0") + cloud(180, 80, 1, "rgba(255,255,255,.55)") + cloud(1120, 66, .9, "rgba(255,255,255,.55)")
        + P("M0 230l130-70l120 40l170-90l190 100l160-40l200 60h630v90H0Z", "#9882D0") + P("M1060 230q160-120 300-104t240 90v104h-540Z", "#7C68B8")
        + P("M520 280c60-10 70-96 130-120l60-14h300c60 20 70 40 100 76l80 58Z", "#4B4668") + P("M600 280c50-30 70-80 120-90s80 20 140 14s100 20 150 76Z", "#5C5580")
        + R(690, 104, 110, 60, "#C4AE93") + R(790, 80, 84, 84, "#D3BEA3") + R(870, 100, 130, 62, "#C4AE93") + R(896, 62, 46, 60, "#D3BEA3") + [[690, 4], [870, 5]].map(([x, n]) => run(n, i => R(x + i * 28, 92, 16, 14, "#C4AE93"))).join("") + run(4, i => R(790 + i * 23, 68, 14, 14, "#D3BEA3")) + run(2, i => R(896 + i * 30, 50, 16, 14, "#D3BEA3")) + [712, 748, 812, 844, 912, 960].map(x => R(x, 116, 10, 20, "#4B4668", 5)).join("") + P("M918 50V10", "none", "#3A3558", 5) + `<g class="cvflag">${R(920, 10, 48, 28, "#2B62C4")}${P("M922 12l44 24M966 12l-44 24", "none", "#fff", 5)}</g>`
        + run(20, i => { const x = i * 84 - 20, h = [60, 84, 70, 96, 64][i % 5]; return x > 560 && x < 1080 ? "" : R(x, 276 - h, 84, h, ["#6E5F88", "#83708F", "#75658F"][i % 3]) + P(`M${x - 2} ${276 - h}l24-22h40l24 22Z`, "#3A3558") + [0, 1, 2].map(k => R(x + 12 + k * 24, 276 - h + 14, 11, 18, (i + k) % 3 ? "#FFD98A" : "#4B4668", 2)).join(""); }) + P("M1290 200l22-120l22 120Z", "#3A3558") + R(1290, 196, 44, 80, "#4B4668")
        + R(0, 262, 1600, 60, "#3E7A5E") + [70, 330, 480, 1130, 1420, 1540].map((x, i) => tree(x, 276, .9, "#2C6049", "#39785C")).join("") + bridge(282, "#3A3558", "#4B4668"),
      // Nova Iorque ao pôr do sol
      B2: sky("#FF9A62") + R(0, 150, 1600, 170, "#FFB877") + C(1010, 170, 74, "#FFE3A0") + cloud(130, 80, 1, "rgba(255,255,255,.45)") + cloud(1300, 64, 1, "rgba(255,255,255,.45)")
        + run(22, i => R(i * 76, 150 + (i * 47) % 70, 70, 170, "#E0706B")) + [[360, 96, 80], [452, 130, 70], [528, 72, 84], [618, 118, 74], [860, 104, 76], [944, 142, 66], [1090, 88, 84], [1182, 126, 74], [1264, 70, 78], [1350, 112, 88], [1446, 84, 70], [1524, 132, 80]].map(([x, y, w], i) => tower(x, y, w, 280, ["#4A2C5E", "#5B3569", "#3C244F"][i % 3], "#FFD98A")).join("")
        + tower(716, 92, 120, 280, "#2E1B40", "#FFD98A") + R(740, 60, 72, 34, "#2E1B40") + R(758, 36, 36, 26, "#2E1B40") + P("M776 36V4", "none", "#2E1B40", 7) + P("M1303 70V34", "none", "#4A2C5E", 6)
        + water(272, "#8C3F66", "#FFB08A") + P("M96 288l12-46h60l12 46Z", "#6B4A78") + R(112, 226, 52, 18, "#7F5A8C") + P("M118 228c-2-50 6-66 20-70c16 4 24 24 22 70Z", "#63B5A0") + C(139, 148, 10, "#63B5A0") + P("M128 138l-7-10M134 134l-3-13M142 134l3-13M150 139l8-9", "none", "#63B5A0", 4) + P("M152 170l16-44", "none", "#63B5A0", 9) + P("M170 124c-8-10 2-14 1-24c10 8 12 16 5 24Z", "#FFD24D") + R(120, 178, 13, 20, "#4E9A88", 2)
        + bridge(292, "#3C244F", "#4A2C5E"),
      // Toronto numa noite de neve
      C1: sky("#1F3A73") + run(34, i => C((i * 211) % 1600, (i * 67) % 170 + 8, i % 3 ? 2 : 3, "#fff")) + C(1290, 74, 32, "#FFF3D0") + P("M0 250l220-70l240 50l260-60l300 60l260-40l320 50v80H0Z", "#2B4C8C")
        + [[60, 150, 80], [148, 118, 70], [226, 164, 88], [420, 112, 84], [512, 146, 70], [590, 98, 84], [930, 130, 84], [1022, 96, 74], [1104, 150, 88], [1200, 122, 80], [1390, 140, 84], [1482, 108, 74]].map(([x, y, w], i) => tower(x, y, w, 282, ["#35609E", "#2A5190", "#4171AE"][i % 3], "#FFE59A") + R(x - 3, y - 5, w + 6, 8, "#fff", 4)).join("")
        + P("M776 290l16-240h16l16 240Z", "#DDE6F2") + P("M744 96h112l-20 30h-72Z", "#E5484D") + R(756, 88, 88, 9, "#fff", 4) + run(6, i => R(764 + i * 13, 104, 7, 8, "#FFE59A")) + P("M800 50V4", "none", "#DDE6F2", 6) + C(800, 5, 5, "#FF6B6E")
        + P("M0 276q200-22 400 0t400 0t400 0t400 0v44H0Z", "#EAF1FB") + [330, 380, 690, 900, 1340, 1580].map(x => R(x - 4, 256, 8, 26, "#5B4336") + P(`M${x} 176l34 50h-14l22 34h-84l22-34h-14Z`, "#2C6E63") + P(`M${x} 176l16 24q-16 9-32 0Z`, "#fff")).join("") + bridge(292, "#B9CBE4", "#CBD9EC"),
      // Sydney: a Ópera e a ponte
      C2: sky("#FFD27A") + C(330, 92, 48, "#FFF4CF") + cloud(560, 70, .9, "rgba(255,255,255,.7)") + cloud(1360, 66, 1, "rgba(255,255,255,.7)")
        + [[1080, 150, 60], [1146, 110, 66], [1218, 136, 58], [1282, 96, 70], [1358, 146, 64], [1428, 120, 68], [1502, 150, 90]].map(([x, y, w], i) => tower(x, y, w, 270, ["#E08F5A", "#D47C50", "#E9A468"][i % 3], "#FFF0C2")).join("")
        + P("M60 250q250-250 500 0", "none", "#5D5673", 15) + P("M60 250q250-190 500 0", "none", "#5D5673", 7) + run(13, i => { const t = (i + 1) / 14, x = 60 + 500 * t, y = 250 - 500 * t * (1 - t); return P(`M${x} ${y}V232`, "none", "#5D5673", 4); }) + R(0, 226, 640, 13, "#5D5673") + [34, 548].map(x => R(x, 170, 44, 104, "#C98F62") + R(x - 5, 162, 54, 12, "#E0A878")).join("")
        + R(690, 244, 340, 34, "#B4573A") + R(690, 238, 340, 10, "#D4774F") + [[716, 128, 100], [784, 92, 134], [872, 120, 108], [950, 160, 72]].map(([x, y, h]) => P(`M${x} 240C${x - 6} ${y + h * .5} ${x + 18} ${y + 10} ${x + 66} ${y}C${x + 92} ${y + h * .4} ${x + 86} ${y + h * .8} ${x + 72} 240Z`, "#fff", "#E3D9CF", 3) + P(`M${x + 66} ${y}C${x + 50} ${y + h * .4} ${x + 44} ${y + h * .8} ${x + 42} 240`, "none", "#E3D9CF", 4)).join("")
        + water(268, "#1B8AA0", "#7FD3DC") + P("M1110 268l64 0l-10 20h-44ZM1138 262v-62l38 58Z", "#fff") + P("M1132 262v-50l-24 50Z", "#E5484D") + P("M400 284h110l-14 24h-82Z", "#F4F1E8") + R(420, 264, 62, 20, "#2F8F5B", 3) + run(4, i => R(426 + i * 14, 269, 8, 8, "#fff")),
      // A feira à noite: roda, tendas e luzes
      praticar: sky("#4B2A8C") + R(0, 190, 1600, 130, "#5E36A6") + run(30, i => C((i * 173) % 1600, (i * 53) % 150 + 6, i % 4 ? 2 : 3.5, "#FFE9A8")) + C(1420, 66, 30, "#FFE9A8")
        + `<g class="cvwheel">${run(12, i => `<g transform="rotate(${i * 30} 800 152)">${P("M800 152V44", "none", "#C9B4F2", 4)}</g>`)}${C(800, 152, 108, "none", 'stroke="#fff" stroke-width="7"')}${C(800, 152, 78, "none", 'stroke="#C9B4F2" stroke-width="4"')}${run(12, i => { const a = i * Math.PI / 6; return C(800 + 108 * Math.sin(a), 152 - 108 * Math.cos(a), 13, ["#FF5D6C", "#FFC72E", "#35C9B1", "#FF8FC7"][i % 4]); })}</g>` + P("M800 152l-62 140M800 152l62 140", "none", "#fff", 11) + C(800, 152, 15, "#FFC72E")
        + P("M1010 282V190c0-60 60-60 60 0s60 90 120 20s90-130 140-60s50 60 100 132", "none", "#FF8FC7", 10) + run(9, i => P(`M${1030 + i * 48} 282v-${[70, 40, 66, 96, 110, 140, 132, 84, 40][i]}`, "none", "#8E63D9", 5)) + R(1226, 108, 74, 28, "#FFC72E", 9) + C(1246, 104, 9, "#F0BD94") + C(1276, 104, 9, "#9A6242")
        + [[70, "#FF5D6C"], [330, "#35C9B1"]].map(([x, c]) => R(x + 14, 206, 192, 80, "#F6F3EA") + run(5, i => P(`M${x + i * 44} 206l22-0h22v18a22 14 0 0 1-44 0Z`, i % 2 ? "#fff" : c)) + P(`M${x} 206l110-76l110 76Z`, c) + P(`M${x + 66} 206l44-76l44 76Z`, "#fff") + P(`M${x + 110} 130v-26`, "none", "#fff", 4) + P(`M${x + 110} 104l26 8l-26 9Z`, "#FFC72E") + R(x + 82, 232, 56, 54, "#4B2A8C", 26)).join("")
        + [590, 648].map((x, i) => R(x, 196, 50, 90, ["#FFC72E", "#35C9B1"][i], 8) + R(x + 8, 208, 34, 28, INK, 4) + C(x + 25, 222, 7, ["#35C9B1", "#FF5D6C"][i]) + C(x + 15, 250, 4, INK) + C(x + 34, 250, 4, "#FF5D6C")).join("")
        + P("M0 40q200 70 400 0t400 0t400 0t400 0", "none", "#2F1862", 4) + run(32, i => { const x = i * 50 + 25, t = (x % 400) / 400, up = Math.floor(x / 400) % 2; return C(x, 46 + 34 * (up ? -.9 : 1) * Math.sin(Math.PI * t), 6, ["#FFC72E", "#FF8FC7", "#35C9B1", "#fff"][i % 4]); }) + R(0, 284, 1600, 36, "#2F1862") + R(0, 284, 1600, 7, "#FFC72E"),
      // A biblioteca: estantes, escada e candeeiros
      rever: sky("#12695A") + [0, 1, 2].map(r => R(0, 88 + r * 84, 1600, 12, "#B97A45") + run(74, i => { const k = (i * 7 + r * 5) % 11, h = 44 + (k * 5) % 28, x = i * 22; return (i + r * 9) % 19 > 16 ? "" : R(x, 88 + r * 84 - h, 18, h, ["#FF6B5E", "#FFC72E", "#F6F3EA", "#4C93FF", "#F29BC1", "#2FB398", "#8C6FE0"][k % 7], 2) + R(x + 3, 88 + r * 84 - h + 8, 12, 4, "rgba(0,0,0,.22)"); })).join("")
        + [240, 640, 1040, 1440].map(x => R(x - 9, 0, 18, 320, "#8A5633")).join("") + P("M1120 320l54-310M1190 320l54-310", "none", "#F0C48E", 10) + P(run(8, i => `M${1127 + i * 6.8} ${282 - i * 38}h70`), "none", "#F0C48E", 8)
        + [440, 840].map(x => P(`M${x} 0v44`, "none", "#0A3F36", 5) + P(`M${x - 40} 78q40-62 80 0Z`, "#FFC72E") + P(`M${x - 36} 78h72l70 242h-212Z`, "rgba(255,240,180,.16)")).join("")
        + R(0, 292, 1600, 28, "#0C4A40") + [[800, "#8C6FE0"], [806, "#FF6B5E"], [796, "#F6F3EA"]].map(([x, c], i) => R(x, 272 - i * 20, 120, 20, c, 4) + R(x + 8, 277 - i * 20, 104, 4, "rgba(0,0,0,.18)")).join("") + P("M836 232c-14-24 0-40 20-36c22-8 38 12 22 36c-8 8-32 8-42 0Z", "#E5484D") + P("M857 198q2-14 12-18", "none", "#7A4B32", 5) + tree(590, 292, .9, "#3FAE70", "#5CC488"),
      // O aeroporto: a pista pela janela, malas e o quadro
      passaporte: sky("#F26B4E") + R(0, 24, 1600, 216, "#FFD9A8") + C(1120, 172, 60, "#FF9A62") + cloud(180, 110, 1, "#fff") + cloud(1300, 96, 1.1, "#fff") + cloud(690, 84, .7, "#fff") + R(0, 206, 1600, 34, "#8D7B9C") + P("M40 224h100M240 224h100M440 224h100M640 224h100M840 224h100M1040 224h100M1240 224h100M1440 224h100", "none", "#fff", 5)
        + `<g class="cvplane" transform="translate(600 72)">${P("M10 62c0-16 24-24 60-24h250c40 0 66 16 76 34c-10 14-36 20-76 20H70C30 92 10 80 10 62Z", "#fff")}${P("M14 58L-10-2h40l44 42Z", "#3558C9")}${P("M190 66l-70 66h44l98-66Z", "#C9D3E6")}${run(9, i => R(100 + i * 24, 54, 12, 14, "#3558C9", 6))}${P("M350 52h22c10 4 16 10 20 16h-42Z", "#26304F")}${P("M20 78h370", "none", "#FFC72E", 6)}</g>`
        + run(6, i => R(i * 320 - 8, 0, 16, 246, "#C24A35")) + R(0, 236, 1600, 14, "#C24A35") + R(0, 250, 1600, 70, "#A83A2C") + [[150, 86, 92, "#3558C9"], [250, 62, 70, "#FFC72E"], [1230, 96, 84, "#2FB398"], [1326, 66, 96, "#3558C9"], [1436, 90, 66, "#F6F3EA"]].map(([x, h, w, c]) => R(x + w / 2 - 14, 292 - h, 28, 20, "none", 5, `stroke="${INK}" stroke-width="6"`) + R(x, 304 - h, w, h, c, 10) + R(x + 14, 304 - h, 6, h, "rgba(0,0,0,.2)") + R(x + w - 20, 304 - h, 6, h, "rgba(0,0,0,.2)") + C(x + 16, 306, 6, INK) + C(x + w - 16, 306, 6, INK)).join("")
        + R(420, 34, 150, 78, INK, 8) + [["LON", "10:15"], ["DUB", "12:40"], ["NYC", "18:05"]].map(([a, b], i) => X(456, 60 + i * 21, a, 16, "#FFC72E", 'font-weight="700"') + X(530, 60 + i * 21, b, 16, "#fff")).join(""),
    };
  }

  static svg(id) {
    return `<svg class="cityart" viewBox="0 0 1600 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${CityArt.SCENES[id] || ""}</svg>`;
  }

  /* ----- carimbos do passaporte ----- */

  // Símbolos de cada cidade a uma só cor, em 60×44; "var(--stp)" é a cor do papel, para os recortes
  static MARKS = {
    A1: ["M24 44V14h12v30ZM22 14h16l-8-14Z|M30 18a4.5 4.5 0 1 0 .1 0Z", "M2 44V16h56v28ZM2 14q0-6 6-6h44q6 0 6 6Z|M7 19h10v8H7ZM20 19h10v8H20ZM33 19h10v8H33ZM46 19h7v8h-7ZM7 31h34v4H7Z", "M6 44V14l6-9l6 9v30ZM42 44V14l6-9l6 9v30ZM18 14h24v4H18ZM0 32h60v5H0Z|M10 18h4v8h-4ZM46 18h4v8h-4Z", "M18 44V8q0-6 12-6t12 6v36Z|M22 12h16v24H22Z+M29 12h2v24h-2ZM22 19h16v2H22ZM22 27h16v2H22Z", "M8 40L4 12l14 11L30 4l12 19l14-11l-4 28Z|M10 32h40v3H10Z"],
    A2: ["M30 22c-14-2-16-20-4-20q4 0 4 5q0-5 4-5c12 0 10 18-4 20c4-13 22-10 20 2q-1 5-6 4q4 4-1 7c-8 4-14-4-13-13q0 14 5 22h-5q-3-10-3-20c-2 12-12 16-19 11q-4-4 0-7q-5 0-5-5c0-12 18-12 26-1Z|", "M14 44V6h26v38ZM40 14h7q7 0 7 7v8q0 7-7 7h-7v-5h6q3 0 3-3v-6q0-3-3-3h-6Z|M18 10h18v7H18Z", "M2 44q28-34 56 0h-8q-20-20-40 0ZM0 28q30-22 60 0v4q-30-22-60 0Z|", "M44 44H30V4c-18 6-26 24-22 40h8M34 44V6h4v38ZM42 44V12h3v32Z|M26 14v24q-10 2-12 2q0-16 12-26Z", "M6 44V18l12-10l12 10v26ZM32 44V14l11-10l11 10v30Z|M14 44V32h8v12ZM40 44V30h7v14ZM14 20h8v6h-8ZM40 18h7v6h-7Z"],
    B1: ["M4 44V18h6v5h5v-5h6v5h5V8h5v5h4V8h5v15h5v-5h6v5h4v21Z|M26 44V34q4-7 8 0v10Z", "M4 36q12-26 26-26t26 26l-4 6H8Z|M10 34q20-12 40 0v2q-20-10-40 0ZM18 24q12-7 24 0v2q-12-6-24 0Z", "M8 44L30 2l22 42Z|M30 8l7 14l-5-3l-3 5l-4-5l-3 2Z", "M26 44V14h8v30ZM22 14h16l-8-13ZM14 44V30h32v14Z|M27 44V34h6v10Z", "M12 42q-8-12 6-16l24-24l4 4l-20 24q2 16-14 12ZM30 26l22-14v5L33 30Z|M16 32a3 3 0 1 0 .1 0Z"],
    B2: ["M26 44V20h-6L30 0l10 20h-6v24ZM10 44V24h12v20ZM38 44V28h14v16Z|M28 24h4v4h-4ZM28 32h4v4h-4ZM14 28h4v4h-4ZM42 32h5v4h-5Z", "M22 44l3-24h10l3 24ZM36 20l5-14l4 1l-6 16ZM25 11a5 5 0 1 0 10 0a5 5 0 1 0-10 0M20 6l5 3l1-8l4 6l4-6l1 8l5-3l-4 7H24ZM18 40h24v4H18Z|", "M4 36V26q0-4 5-5l8-10h22l9 10q8 1 8 6v9ZM24 6h12v4H24Z|M20 14h8v7H14ZM31 14h6l6 7H31ZM10 28h40v3H10Z", "M30 44C10 36 4 18 6 6q12 4 24-4q12 8 24 4c2 12-4 30-24 38Z|M30 10l3.5 8h8l-6.5 5l2.5 8l-7.5-5l-7.5 5l2.5-8l-6.5-5h8Z", "M6 44V10h4v34ZM50 44V10h4v34ZM0 34h60v5H0ZM8 12q22 30 44 0v5q-22 28-44 0Z|"],
    C1: ["M28 44l1-26h2l1 26ZM22 14q8-6 16 0l-3 7H25ZM29 0h2v12h-2Z|", "M30 0l5 9l6-3l-3 15l8-8l2 5l9-1l-4 9l4 3l-13 9l2 5l-14-2v13h-4V31l-14 2l2-5L3 19l4-3l-4-9l9 1l2-5l8 8l-3-15l6 3Z|", "M20 36L8 36L20 22H12L24 10H18L30 0L42 10H36L48 22H40L52 36H34v8H26v-8Z|", "M14 36L46 4l4 4L20 38q-4 4-12 4q-6 0-4-4q6 2 10-2ZM40 36a8 4 0 1 0 16 0a8 4 0 1 0-16 0Z|", "M4 22h52l-6 22H10ZM28 2h4v20h-4ZM32 4l20 16H32ZM26 6L10 20h16Z|"],
    C2: ["M2 42q2-24 18-32q2 18-6 32ZM16 42Q20 14 38 2q4 24-8 40ZM34 42q6-20 20-28q6 16-6 28ZM0 40h60v4H0Z|", "M0 36q30-52 60 0h-6q-24-38-48 0ZM0 32h60v5H0ZM12 22h3v12h-3ZM22 14h3v20h-3ZM35 14h3v20h-3ZM45 22h3v12h-3ZM2 36h8v8H2ZM50 36h8v8h-8Z|", "M40 2q6 0 8 8q4 2 2 5q-4 2-6 1q4 14-6 22l6 4v2H30l2-6q-10-4-14 2q-8 6-18 2q12 0 16-10q4-12 18-14q0-8 4-10q-2-4 2-6Z|", "M30 2L6 34h24ZM33 8v26h20ZM4 37h52l-8 7H12Z|", "M30 14a11 11 0 1 0 .1 0ZM28 0h4v9h-4ZM8 9l3-3l6 6l-3 3ZM52 9l-3-3l-6 6l3 3ZM2 24h9v4H2ZM49 24h9v4h-9ZM4 38q6-5 13 0t13 0t13 0t13 0v5H4Z|"],
  };

  // Carimbo de tinta de uma lição: a forma e o símbolo da cidade mudam de lição para lição. Sem data fica por carimbar
  static stamp(t, date = "") {
    const { path: P } = GameArt, S = "currentColor", n = t.number, k = (n * 5 + Math.floor(n / 6)) % 6, name = Utils.esc(t.pt.replace(/ · .*/, "")), part = t.pt.match(/ · parte (\d)/)?.[1];
    const T = (y, s, f, fill = S, a = "") => `<text x="80" y="${y}" font-size="${f}" font-weight="800" text-anchor="middle" fill="${fill}" ${a}>${s}</text>`;
    const wave = Array.from({ length: 56 }, (_, i) => { const r = i % 2 ? 60 : 65, a = i * Math.PI / 28; return `${(80 + r * Math.cos(a)).toFixed(1)} ${(68 + r * Math.sin(a)).toFixed(1)}`; }).join("L");
    // [contorno, linha de dentro, largura da faixa]
    const [out, inn, w] = [
      ["M80 5a63 63 0 1 0 .1 0Z", "M80 12a56 56 0 1 0 .1 0Z", 148], ["M20 12h120q10 0 10 10v92q0 10-10 10H20q-10 0-10-10V22q0-10 10-10Z", "M24 18h112q8 0 8 8v84q0 8-8 8H24q-8 0-8-8V26q0-8 8-8Z", 156],
      ["M44 8h72l38 60l-38 60H44L6 68Z", "M48 15h64l33 53l-33 53H48L15 68Z", 158], [`M${wave}Z`, "M80 14a54 54 0 1 0 .1 0Z", 148],
      ["M80 8c44 0 74 26 74 60s-30 60-74 60S6 102 6 68S36 8 80 8Z", "M80 15c40 0 67 23 67 53s-27 53-67 53s-67-23-67-53S40 15 80 15Z", 158], ["M18 14q31 4 62-8q31 12 62 8v56q0 40-62 60q-62-20-62-60Z", "M25 21q28 3 55-7q27 10 55 7v49q0 34-55 52q-55-18-55-52Z", 150],
    ][k];
    if (!date) return `<svg class="stampart" viewBox="0 0 160 136" aria-hidden="true">${P(out, "none", "currentColor", 2.5).replace("<path", '<path stroke-dasharray="7 7"')}${T(78, n, 34)}${T(96, name.length > 20 ? `${name.slice(0, 18)}…` : name, Math.min(12, 190 / Math.min(20, name.length)).toFixed(1))}</svg>`;
    const [ink, paper = ""] = CityArt.MARKS[t.level][(n + Math.floor(n / 5)) % 5].split("|"), [hole, line] = paper.split("+"), size = Math.min(15.5, (w - 12) / name.length * 1.75).toFixed(1), x = 80 - w / 2;
    return `<svg class="stampart" viewBox="0 0 160 136" aria-hidden="true">${P(out, "var(--stp)")}${P(out, "none", S, 4.5)}${P(inn, "none", S, 1.5)}<g transform="translate(${80 - 27} 21) scale(.9)">${P(ink, S)}${hole ? P(hole, "var(--stp)") : ""}${line ? P(line, S) : ""}</g>${P(`M${x} 65h${w}l-5 12l5 12h${-w}l5-12Z`, S)}${T(82, name, size, "var(--stp)")}${T(103, date, 11.5)}${T(116, part ? `PARTE ${part}` : `Nº ${n}`, 9)}</svg>`;
  }
}
