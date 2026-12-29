// Efeitos visuais dos jogos: reagem ao que já está no ecrã (certo/errado), sem mexer nas regras nem no progresso
class Fx {
  static combo = 0;
  static quiet = true; // a última ação foi só navegar (não conta como resposta)
  static pointer = null;

  // Ações que só mudam de ecrã ou de pergunta: rever uma resposta antiga não conta como resposta nova
  static NAV = /^(nav|open|section|level|qprev|qnext|next|matchNext|dnext|redo\w*|wordlist|wprev|wnext|finish|gscope|toggle\w*)$/;

  static get motion() { return !matchMedia("(prefers-reduced-motion:reduce)").matches; }

  /* ----- antes e depois de cada ecrã desenhado ----- */

  static id(el) { return `${el.dataset.side || ""}:${el.dataset.v || ""}`; }

  static snapshot(main) {
    const all = s => [...main.querySelectorAll(s)].filter(e => !e.closest(".extile,.exlog,.lstext.over,.mkb,.keys"));
    return {
      ok: all(".opt.ok,.bcell.ok"), no: all(".opt.no"), fbOk: all(".fb.ok").length, fbNo: all(".fb.no").length,
      bars: all(".bar>i:not([id])").map(i => i.style.width),
    };
  }

  static before(app) {
    const s = Fx.snapshot(app.main);
    Fx.prev = { view: app.view, ...s, okIds: new Set(s.ok.map(Fx.id)), answered: s.ok.length + s.no.length + s.fbOk + s.fbNo > 0 };
  }

  static after(app, lastView) {
    const p = Fx.prev, main = app.main;
    if (lastView !== app.view) {
      Fx.combo = 0;
      return Fx.enter([...main.children]);
    }
    const s = Fx.snapshot(main);
    // As barras continuam de onde estavam, em vez de saltarem
    if (Fx.motion) main.querySelectorAll(".bar>i:not([id])").forEach((i, k) => {
      if (p.bars[k] && p.bars[k] !== i.style.width) i.animate([{ width: p.bars[k] }, { width: i.style.width }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
    if (Fx.quiet) {
      const card = main.querySelector(".quizcard,.question");
      if (p.answered && card && !s.ok.length && !s.no.length && !s.fbOk && !s.fbNo) Fx.enter([...card.children], 14, 0);
      return;
    }
    if (s.no.length > p.no.length || s.fbNo > p.fbNo) Fx.hit(false, s.no[0]);
    else if (s.ok.length > p.ok.length || s.fbOk > p.fbOk) Fx.hit(true, s.ok.filter(e => !p.okIds.has(Fx.id(e))).pop());
  }

  // Resposta dada: movimento e sequência de certas (só neste ecrã; não é guardada)
  static hit(ok, el) {
    Fx.combo = ok ? Fx.combo + 1 : 0;
    if (Fx.motion && el) {
      if (ok) {
        el.animate([{ transform: "scale(1)" }, { transform: "scale(1.045)" }, { transform: "scale(1)" }], { duration: 280, easing: "ease-out" });
        Fx.burst(el);
      } else el.animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 320 });
    }
    if (ok && Fx.combo >= 3) Fx.showCombo();
  }

  static enter(els, x = 0, y = 14) {
    if (!Fx.motion) return;
    els.slice(0, 8).forEach((el, i) => el.animate([{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: "none" }],
      { duration: 320, delay: i * 35, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
  }

  static float(cls, html, ms, style = "") {
    const el = document.createElement("div");
    el.className = cls;
    el.style.cssText = style;
    el.innerHTML = html;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), ms);
    return el;
  }

  static burst(el) {
    const r = el.getBoundingClientRect(), colors = ["#4C93FF", "#27BEE0", "#B27BEB", "#F062B0", "#FFB627", "#3DBE7F"];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, d = 40 + Math.random() * 40;
      Fx.float("spark", "", 620, `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${colors[i % 6]}`)
        .animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * (d + r.width / 3)}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 600, easing: "ease-out", fill: "forwards" });
    }
  }

  static showCombo() {
    document.querySelector(".combofx")?.remove();
    Fx.float("combofx", `<b>${Fx.combo}</b> seguidas`, 1300);
  }

  // XP acabado de ganhar: sobe do sítio onde carregaste
  static xp(n) {
    const p = Fx.pointer || { x: innerWidth / 2, y: innerHeight / 2 };
    Fx.float("xpfx", `+${n} XP`, 1200, `left:${Math.min(innerWidth - 60, Math.max(60, p.x))}px;top:${Math.max(70, p.y)}px`);
  }
}
