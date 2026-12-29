// Medalhas das conquistas: fita, forma conforme o valor (1 bronze · 2 prata · 3 ouro · 4 diamante) e um desenho no meio
class MedalArt {
  static TIERS = [, ["#F0B27A", "#B8692F", "#8F4A1C", "#E5484D"], ["#EEF2FA", "#A3B0C9", "#6F7E9E", "#2F62D9"], ["#FFE27A", "#F2AE1C", "#B87A06", "#7B3FC4"], ["#D6F6FF", "#6FC6F2", "#4A5FD0", "#D93A76"]];

  // Contorno com n pontas entre os raios a e b
  static star(n, a, b, fill) {
    return `<path d="M${Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = Math.PI * i / n - Math.PI / 2; return `${(60 + r * Math.cos(t)).toFixed(1)} ${(56 + r * Math.sin(t)).toFixed(1)}`; }).join("L")}Z" fill="${fill}" stroke="${fill}" stroke-width="5" stroke-linejoin="round"/>`;
  }

  // Desenhos do meio, à volta de (60, 56), com uns 50 de lado: [cor do fundo, desenho]
  static get ICONS() {
    if (MedalArt.icons) return MedalArt.icons;
    const { rect: R, circle: C, path: P, text: X } = GameArt, W = "#FFFDF6", I = "#1D2342", Y = "#FFC93C", E = "#E5484D", G = "#35B56F", B = "#2F62D9";
    const prop = (id, k, y = 80) => LessonArt.prop([id, 60, y, k]);
    const book = (y, c, w = 40) => R(60 - w / 2, y, w, 11, c, 2) + R(60 - w / 2 + 5, y + 3, w - 5, 5, W, 1);
    const cap = P("M60 34L28 48l32 14l32-14Z", I) + P("M42 56v14q18 12 36 0V56l-18 8Z", "#3A4680") + P("M88 50v18", "none", Y, 3) + C(88, 70, 4, Y);
    const flame = P("M60 26c4 14 22 20 22 38c0 14-10 22-22 22s-22-8-22-22c0-10 6-14 9-22c5 3 7 6 8 10c5-6 7-16 5-26Z", "#FF7A2E") + P("M60 52c3 8 11 11 11 20c0 8-5 13-11 13s-11-5-11-13c0-7 8-11 11-20Z", Y);
    return MedalArt.icons = {
      streak3: ["#4A1E3D", flame], streak7: ["#33308C", P("M66 24L38 62h18l-8 28l34-42H62l10-24Z", Y) + P("M64 28L44 58h6l18-30Z", "#FFF0B0")],
      streak30: ["#FFB37A", C(82, 40, 8, "#FFF0B0") + P("M20 92l26-44h28l26 44Z", "#6B4153") + P("M46 48h28l5 9l-8 6l-6-6l-5 14l-6-12l-8 4l-4-8Z", "#FF5D3A") + P("M52 48q2-16 8-20q6 6 8 20Z", "#FF8A3A") + C(48, 30, 4, "#FF7A2E") + C(72, 26, 3, Y)],
      streak100: ["#7A1238", P("M34 74L28 38l18 14l14-24l14 24l18-14l-6 36Z", Y) + P("M34 74l-3-18l17 6l12-18l12 18l17-6l-3 18Z", "#FFE07A") + R(33, 72, 54, 9, "#DB8E08", 3) + C(60, 76, 4, E) + C(45, 76, 3, "#4C93FF") + C(75, 76, 3, "#4C93FF") + C(60, 28, 4, E) + C(28, 38, 3.5, E) + C(92, 38, 3.5, E)],
      days10: ["#BFE4F5", C(60, 58, 27, E) + C(60, 58, 20, W) + C(60, 58, 13, E) + C(60, 58, 6, W) + P("M60 58L86 32", "none", I, 4) + P("M80 30l4-9l3 7l8 3l-9 5Z", Y)],
      days50: ["#CFE8FB", R(34, 34, 52, 48, W, 7) + P("M34 48V41q0-7 7-7h38q7 0 7 7v7Z", E) + [46, 74].map(x => R(x - 2, 28, 5, 12, I, 2)).join("") + [0, 1, 2, 3, 4, 5, 6, 7].map(i => R(40 + (i % 4) * 11, 53 + (i >> 2) * 13, 8, 9, i > 6 ? Y : G, 2)).join("")],
      words50: ["#BDEBD3", P("M30 84q30-14 60 0v12H30Z", "#8A5630") + P("M60 80V52", "none", "#2B8F56", 5) + P("M60 56C40 58 34 46 34 36c16-2 26 6 26 20Z", G) + P("M60 50c0-16 12-22 26-20c0 14-10 22-26 20Z", "#5CD090")],
      words250: ["#D7F0C8", P("M60 88V34", "none", "#2B8F56", 4) + [[78, 1], [64, 1], [50, 1]].map(([y], i) => P(`M60 ${y}c-18 2-26-8-26-18c16-2 26 4 26 18Z`, i % 2 ? "#5CD090" : G) + P(`M60 ${y - 6}c18 2 26-8 26-18c-16-2-26 4-26 18Z`, i % 2 ? G : "#5CD090")).join("") + P("M60 38c-8-6-6-14 0-20c6 6 8 14 0 20Z", G)],
      words500: ["#A9DCF6", P("M20 86q40-14 80 0v14H20Z", "#5DB878") + R(55, 60, 10, 28, "#8A5630", 3) + C(60, 42, 18, "#2F9E6B") + C(43, 52, 13, "#2F9E6B") + C(77, 52, 13, "#2F9E6B") + C(54, 38, 9, "#55C48C") + [[48, 52], [68, 44], [74, 56], [60, 54]].map(([x, y]) => C(x, y, 3, E)).join("")],
      words1000: ["#FFD0A6", C(84, 36, 9, "#FFF0B0") + P("M12 92l34-46l18 24l12-14l32 36Z", "#7C6AAE") + P("M14 92l34-58l34 58Z", "#5A4A90") + P("M48 34l13 22l-7-2l-5 7l-6-7l-8 2Z", W) + P("M48 34V20", "none", I, 3) + P("M48 20l14 4l-14 5Z", E)],
      words2500: ["#1F2358", [[34, 34], [88, 40], [82, 74], [30, 62]].map(([x, y]) => C(x, y, 2, W)).join("") + `<g transform="rotate(32 60 56)">${P("M52 78h16l-8 20Z", Y) + P("M55 78h10l-5 11Z", E) + P("M46 60L36 78h12ZM74 60l10 18H72Z", E) + P("M60 20c16 12 18 36 12 58H48c-6-22-4-46 12-58Z", W) + P("M60 20c6 5 10 11 12 18H48c2-7 6-13 12-18Z", E) + C(60, 52, 7, B) + C(58, 50, 2.5, W)}</g>`],
      master100: ["#5C3A8C", prop("brain", .52, 84)], master500: ["#2A2A66", P("M40 34h40l14 18L60 88L26 52Z", "#6FD6FF") + P("M40 34L26 52h20ZM80 34l14 18H74ZM60 34L46 52h28Z", "#C6F1FF") + P("M46 52l14 36l14-36Z", "#3FB4EE") + P("M88 28v10M83 33h10", "none", W, 3)],
      lessons5: ["#FFD9A8", `<g transform="rotate(-8 60 56)">${R(38, 32, 44, 52, "#1F48A8", 5) + R(42, 32, 40, 47, B, 4) + R(46, 78, 36, 4, W) + R(50, 42, 24, 12, W, 2) + R(54, 46, 16, 3, B)}${P("M68 78v14l5-4l5 4V78Z", E)}</g>`],
      lessons25: ["#BFE4F5", book(74, B, 48) + book(63, E, 42) + book(52, G, 46) + book(41, Y, 38) + C(60, 33, 7, E) + P("M60 27q1-5 5-6", "none", "#2B8F56", 3)], lessons100: ["#C9BDF2", cap + R(44, 78, 32, 8, W, 4) + C(60, 82, 5, E)],
      grammar5: ["#D8F0EA", P("M32 84V34l52 50Z", Y) + P("M42 74V56l18 18Z", "#D8F0EA") + P("M34 76h5M34 66h4M34 56h5M44 82v-4M56 82v-5M68 82v-4", "none", "#B87A06", 2) + P("M84 30L58 56l-4 10l10-4l26-26Z", E) + P("M58 56l-4 10l10-4Z", W)],
      grammar25: ["#A9DCF6", R(36, 30, 6, 60, Y) + P("M30 34h58M39 24L30 34M39 24l44 10", "none", "#DB8E08", 4) + P("M78 36v14", "none", I, 2) + R(68, 50, 20, 9, E, 1) + [0, 1, 2].map(r => [0, 1].map(k => R(52 + k * 20 - (r % 2) * 4, 82 - r * 10, 18, 8, r % 2 ? "#F4767A" : E, 1)).join("")).join("") + R(26, 90, 70, 5, "#5B4A45")],
      texts5: ["#FFD0A6", P("M60 44C50 36 38 36 28 38v42c10-2 22-2 32 6Z", W) + P("M60 44c10-8 22-8 32-6v42c-10-2-22-2-32 6Z", "#E9E2D0") + P("M36 50q8-1 16 3M36 59q8-1 16 3M36 68q8-1 16 3M84 50q-8-1-16 3M84 59q-8-1-16 3M84 68q-8-1-16 3", "none", "#8D94B8", 2.5) + P("M74 38v18l4-4l4 4V37Z", E)],
      texts30: ["#2C2A6B", C(84, 32, 8, "#FFF0C2") + P("M38 34l8 8h28l8-8v34a22 22 0 0 1-44 0Z", "#A8703F") + P("M48 66a12 12 0 0 1 24 0v18H48Z", "#E7C08F") + C(50, 54, 10, W) + C(70, 54, 10, W) + C(51, 54, 5, I) + C(69, 54, 5, I) + P("M55 60h10l-5 9Z", Y) + R(28, 88, 64, 5, "#6B4128", 2)],
      examPerfect: ["#7B3FC4", X(60, 68, "100", 32, W, 'font-weight="800"') + P("M38 78q22 8 44 0", "none", Y, 5) + P("M60 24l3 7l8 .8l-6 5l2 7.6l-7-4l-7 4l2-7.6l-6-5l8-.8Z", Y)],
    };
  }

  // Só o desenho, dentro de um círculo
  static icon(id) {
    const [bg, art] = MedalArt.ICONS[id];
    return `<svg class="mdicon" viewBox="22 18 76 76" aria-hidden="true">${GameArt.circle(60, 56, 38, bg)}${art}</svg>`;
  }

  static svg(id, tier) {
    const { circle: C, path: P } = GameArt, [hi, mid, low, rib] = MedalArt.TIERS[tier], exam = id.match(/^exam([ABC]\d)$/)?.[1];
    const [bg, art] = exam ? [BossArt.get(exam).color, `<g transform="translate(-21 19) scale(.675)">${BossArt.draw(exam, "calm")}</g>`] : MedalArt.ICONS[id] || MedalArt.ICONS.lessons5;
    const shape = tier === 1 ? MedalArt.star(18, 50, 46, low) + C(60, 56, 46, mid) : tier === 2 ? MedalArt.star(6, 52, 47, low) + MedalArt.star(6, 49, 44, mid) : tier === 3 ? MedalArt.star(12, 55, 45, low) + MedalArt.star(12, 52, 42, mid) : MedalArt.star(8, 56, 44, low) + MedalArt.star(8, 52, 41, mid);
    return `<svg class="medalart" viewBox="0 -6 120 142" aria-hidden="true"><clipPath id="md-${id}"><circle cx="60" cy="56" r="34"/></clipPath>${P("M36 84L22 130l17-6l9 12l12-40ZM84 84l14 46l-17-6l-9 12l-12-40Z", rib)}${P("M36 84l-5 16l22 16l7-20ZM84 84l5 16l-22 16l-7-20Z", "rgba(0,0,0,.2)")}${shape}${C(60, 56, 40, hi)}${C(60, 58, 35, low)}<g clip-path="url(#md-${id})">${C(60, 56, 36, bg)}${C(60, 56, 25, "rgba(255,255,255,.12)")}${art}</g>${P("M27 40a37 37 0 0 1 22-19", "none", "#fff", 4)}${tier === 4 ? [[60, 4], [97, 19], [23, 19]].map(([x, y]) => P(`M${x} ${y - 6}l5 6l-5 6l-5-6Z`, "#fff")).join("") : ""}</svg>`;
  }
}
