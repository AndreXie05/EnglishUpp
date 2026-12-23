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

  // Olhos, sobrancelhas e boca, conforme a expressão
  static face(x, y, s, mood, ink = GameArt.INK) {
    const P = (d, w = 4) => GameArt.path(d, "none", ink, w), eye = GameArt.circle(-12, 0, 4.5, ink) + GameArt.circle(12, 0, 4.5, ink);
    const cross = P("M-17-5l10 10M-7-5l-10 10M7-5l10 10M17-5l-10 10");
    const parts = {
      calm: eye + P("M-9 17h18"),
      angry: eye + P("M-20-13l14 6M20-13l-14 6") + P("M-10 20q10-9 20 0"),
      hurt: P("M-17-5l9 5l-9 5M17-5l-9 5l9 5") + GameArt.circle(0, 18, 6, ink),
      down: cross + P("M-12 18q4-6 8 0t8 0t8 0"),
    };
    return `<g transform="translate(${x},${y}) scale(${s})">${parts[mood]}</g>`;
  }

  static draw(level, mood) {
    const { INK, PAPER, AMBER, rect: R, circle: C, path: P, text: X } = GameArt, F = BossArt.face;
    switch (level) {
      case "rat":
        return P("M158 112q44 6 40-26q-2-18 18-20", "none", "#D99AA5", 7) + P("M70 122c-4-40 16-62 50-62s54 22 50 62Z", "#8D8794") + C(88, 34, 19, "#8D8794") + C(152, 34, 19, "#8D8794") + C(88, 34, 11, "#D99AA5") + C(152, 34, 11, "#D99AA5") + P("M82 58a38 34 0 0 1 76 0c0 22-20 36-38 36s-38-14-38-36Z", "#A7A1AE") + F(120, 54, 1, mood) + C(120, 65, 5, "#D9667A")
          + P("M96 66l-26-4M96 71l-24 6M144 66l26-4M144 71l24 6", "none", PAPER, 2) + P("M98 122v-18l44-12v30Z", AMBER) + C(112, 112, 4, "#D98F00") + C(130, 107, 5, "#D98F00");
      case "pigeon":
        return P("M66 124c-8-36 18-58 54-58s62 22 54 58Z", "#6C7A92") + P("M74 122q-6-30 18-42q4 28-2 42ZM166 122q6-30-18-42q-4 28 2 42Z", "#4F5B73") + P("M90 82q30 18 60 0l-6-22H96Z", "#3DA88A") + C(120, 46, 32, "#8796B0") + F(120, 42, 1, mood) + P("M112 50h16l-8 12Z", AMBER) + R(20, 96, 40, 24, "#E0A95C", 8) + R(20, 104, 40, 6, "#3D8B4F") + R(20, 110, 40, 5, "#E5484D");
      case "suitcase":
        return P("M100 26V12h40v14", "none", INK, 7) + R(58, 26, 124, 92, "#D9A05B", 12) + R(76, 26, 10, 92, "#8A6240") + R(154, 26, 10, 92, "#8A6240") + F(120, 62, 1.15, mood) + R(108, 98, 24, 14, AMBER, 3) + C(120, 105, 3, INK) + C(76, 122, 7, INK) + C(164, 122, 7, INK) + `<g transform="rotate(12 188 56)">${R(178, 42, 30, 40, PAPER, 4)}${X(193, 69, "?", 22, "#E5484D")}</g>`;
      case "umbrella":
        return P("M120 20V6", "none", INK, 5) + P("M120 76v36q0 14 13 14t13-13", "none", "#8A6240", 7) + P("M44 78a76 62 0 0 1 152 0q-13-12-25 0q-13-12-26 0q-12-12-25 0q-13-12-25 0q-13-12-26 0q-12-12-25 0Z", "#E5484D") + P("M95 78q-2-40 25-62q27 22 25 62q-13-12-25 0q-12-12-25 0Z", "#F4767A") + F(120, 48, 0.95, mood)
          + (mood === "down" ? "" : P("M30 20l-6 14M52 6l-6 14M206 14l-6 14M222 42l-6 14M24 62l-6 14M76 96l-5 12M176 96l-5 12", "none", "#9BC8FF", 5));
      case "coffee":
        return P("M80 34h80l-10 86H90Z", PAPER) + P("M83 58h74l-5 40H88Z", "#A9714B") + R(74, 24, 92, 13, INK, 5) + R(86, 14, 68, 12, INK, 4) + F(120, 72, 1.05, mood, PAPER) + (mood === "down" ? "" : P("M196 40v34M182 48l28 18M210 48l-28 18", "none", "#CFE4FF", 5)) + P("M40 110q-10-30 14-34q2 20-14 34Z", "#5DB569");
      case "clock":
        return P("M84 112l-12 14M156 112l12 14", "none", INK, 9) + C(82, 24, 15, AMBER) + C(158, 24, 15, AMBER) + P("M120 14V6M110 6h20", "none", INK, 5) + C(120, 68, 52, INK) + C(120, 68, 44, PAPER) + [0, 90, 180, 270].map(a => `<path d="M120 28v7" stroke="${INK}" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 120 68)"/>`).join("") + P("M120 46V36M120 46l12 4", "none", "#E5484D", 4) + F(120, 66, 1.05, mood);
      case "gate":
        return R(40, 40, 44, 84, "#8D99AE", 8) + R(156, 40, 44, 84, "#8D99AE", 8) + R(78, 14, 84, 66, "#D7DBE6", 12) + F(120, 42, 1.1, mood) + P("M84 96h72", "none", "#E5484D", 10) + P("M96 96h10M120 96h10M144 96h8", "none", PAPER, 10) + C(62, 60, 9, mood === "down" ? "#2FAE74" : "#E5484D") + C(178, 60, 9, mood === "down" ? "#2FAE74" : "#E5484D") + R(50, 80, 24, 6, INK, 3) + R(166, 80, 24, 6, INK, 3);
      case "A2":
        return R(74, 10, 92, 112, "#D7DBE6", 10) + R(74, 104, 92, 18, "#8D99AE", 6) + R(84, 20, 72, 52, mood === "down" ? "#5A6072" : "#9BE8C8", 6) + F(120, 40, 1.1, mood) + R(88, 82, 34, 8, INK, 3) + R(92, 86, 26, 18, AMBER, 2) + X(105, 99, "A2", 11)
          + [0, 1, 2].map(i => C(134 + i * 9, 86, 3, i ? "#5A6072" : "#E5484D")).join("") + P("M74 60H54l-8 22M166 60h20l8-22", "none", "#8D99AE", 9) + C(46, 84, 9, "#D7DBE6") + C(194, 36, 9, "#D7DBE6");
      case "B1":
        return P("M0 130V104q40-22 80-8q40-14 80 0q40-14 80 8v26Z", "#5A3A22") + P("M76 116V68a44 44 0 0 1 88 0v48Z", "#6D5A66") + P("M94 116V92a26 26 0 0 1 52 0v24Z", "#A38C9C") + F(120, 64, 1, mood, "#17120F") + C(120, 76, 7, "#F28C9A")
          + P("M78 50a42 34 0 0 1 84 0Z", AMBER) + R(70, 47, 100, 8, "#D98F00", 4) + C(120, 32, 10, PAPER) + (mood === "down" ? "" : P("M120 32L96 0h48Z", "rgba(255,247,214,.35)"))
          + [[62, 100, -1], [178, 100, 1]].map(([x, y, d]) => C(x, y, 13, "#6D5A66") + P(`M${x - 8} ${y + 8}l-3 10M${x} ${y + 10}v11M${x + 8} ${y + 8}l3 10`, "none", PAPER, 4)).join("");
      case "B2":
        return R(0, 0, 240, 130, "rgba(0,0,0,.45)") + P("M64 112q-26-6-20-32q-12-28 18-34q8-32 42-26q26-20 48 4q34-4 34 30q24 14 8 38q-2 24-32 20q-24 14-46 2q-28 12-52-2Z", "#0B0C12") + F(120, 62, 1.45, mood, mood === "down" ? "#8D99AE" : AMBER)
          + (mood === "down" ? "" : P("M40 22l-12 16h12l-10 16M206 12l-12 16h12l-10 16", "none", AMBER, 5));
      case "C1":
        return R(56, 0, 128, 130, "#23254A") + R(62, 0, 56, 130, "#34376B") + R(122, 0, 56, 130, "#34376B") + `<g opacity="${mood === "down" ? 0.55 : 0.96}">${P("M78 122V62a42 42 0 0 1 84 0v60l-14-12l-14 12l-14-12l-14 12l-14-12Z", "#F2F4FF")}${P("M80 84q-20 2-26-16M160 84q20 2 26-16", "none", "#F2F4FF", 13)}</g>` + F(120, 58, 1.25, mood);
      case "C2":
        return P("M62 130c0-34 22-46 58-46s58 12 58 46Z", "#7A1F3D") + P("M84 92q36 26 72 0l6 12q-42 28-84 0Z", PAPER) + C(120, 62, 30, "#E8B48C") + P("M90 66c0 52 60 52 60 0c-8 12-52 12-60 0Z", "#D7DBE6") + F(120, 56, 0.95, mood) + P("M86 38L82 6l20 16l18-20l18 20l20-16l-4 32Z", AMBER) + C(120, 26, 5, "#E5484D") + C(100, 29, 3.5, "#4C93FF") + C(140, 29, 3.5, "#4C93FF")
          + P("M196 126V46", "none", "#D98F00", 7) + C(196, 38, 13, "none", 'stroke="#E5484D" stroke-width="6"') + R(178, 34, 36, 8, "#2B4BA0");
      default:
        return P("M66 130c0-32 20-44 54-44s54 12 54 44Z", "#1F2C56") + P("M106 88l14 18l14-18Z", PAPER) + P("M120 98v26", "none", "#E5484D", 7) + C(120, 60, 30, "#E8B48C") + P("M98 74q11-8 22 0q11-8 22 0q-8 9-22 3q-14 6-22-3Z", "#4A2C1A") + F(120, 57, 0.95, mood)
          + P("M84 44c-2-30 74-30 72 0Z", "#1F2C56") + R(82, 40, 76, 9, INK, 4) + C(120, 29, 7, AMBER) + P("M170 108l24-22", "none", "#1F2C56", 15) + C(196, 82, 9, "#E8B48C") + `<g transform="rotate(14 206 58)">${R(188, 40, 38, 24, PAPER, 3)}${X(207, 57, "A1", 14)}</g>`;
    }
  }

  static svg(level, mood = "calm") {
    return `<svg class="art" viewBox="0 0 240 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${GameArt.rect(0, 0, 240, 130, BossArt.get(level).color)}${GameArt.path("M0 130a120 120 0 0 1 240 0Z", "rgba(0,0,0,.18)")}${BossArt.draw(level, mood)}</svg>`;
  }
}
