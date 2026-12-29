// Conversas e histórias com escolhas: lês o que dizem, escolhes a resposta em inglês e o final muda
class AdventureView extends View {
  constructor(app, adv = null) {
    super(app);
    this.showPt = false;
    this.begin(adv);
  }

  get tab() { return "conversas"; }

  get hub() { return this.adv ? null : "conversas"; }

  get focus() { return !!this.adv; }

  get dictOk() { return !!this.adv; }

  begin(adv) {
    // As respostas mudam de ordem de cada vez (nos dados, a certa vem quase sempre primeiro)
    this.adv = adv && { ...adv, scenes: Object.fromEntries(Object.entries(adv.scenes).map(([k, s]) => [k, s.choices ? { ...s, choices: Utils.shuffle(s.choices) } : s])) };
    this.scene = adv ? adv.scenes[adv.start] : null;
    this.history = []; // cenas já passadas: { scene, choice }
    this.picked = null; // índice da opção escolhida na cena atual
    this.score = 0;
    this.total = 0;
    this.xp = 0;
    this.saved = false;
    this.fresh = true; // fala nova: as palavras aparecem uma a uma
  }

  render() {
    return this.adv ? this.playPage() : this.listPage();
  }

  /* ----- lista ----- */

  listPage() {
    const group = (kind, title, text) => `<section class="panel cvpanel"><h2>${title}</h2><p class="muted" style="margin:0">${text}</p>
      <div class="scgrid">${ADVENTURES.filter(a => a.kind === kind).map(a => this.card(a)).join("")}</div></section>`;
    const done = c => this.progress.data.adv[ChatView.key(c)], c = CHATS.find(x => !done(x)) || CHATS[DateUtils.dayNumber() % CHATS.length], left = CHATS.filter(x => !done(x)).length;
    return `${View.feature({ svg: ChatArt.wide(c), eyebrow: left ? `Próxima conversa, nível ${c.level}` : `Para repetir, nível ${c.level}`, title: c.title, text: c.intro, quote: c.turns[0][0], attrs: `data-action="chat" data-v="${c.id}"`, label: `Falar com ${c.who}` })}
      <section class="panel cvpanel"><h2>Responde tu</h2><p class="muted" style="margin:0">Alguém fala contigo em inglês: pões as palavras na ordem, completas o que falta e escreves as respostas.</p>
        <div class="scgrid four">${CHATS.map(c => ChatView.card(this.app, c)).join("")}</div></section>
      ${group("dialogue", "Escolhe a resposta", "Situações reais: pedir comida, fazer o check-in, uma entrevista.")}
      ${group("story", "Histórias", "As tuas escolhas mudam o final.")}`;
  }

  card(a) {
    const r = this.progress.data.adv?.[a.id], first = a.scenes[a.start];
    return View.sceneCard({ art: a.id, color: ThemesView.LEVEL_COLORS[a.level], action: "advopen", value: a.id, level: a.level, title: a.title, text: a.intro,
      quote: first.say.length > 74 ? `${first.say.slice(0, first.say.lastIndexOf(" ", 72))}…` : first.say, state: r ? `✓ ${r.best}%` : "" });
  }

  /* ----- jogo ----- */

  // Respostas que faltam pelo caminho mais curto até ao fim (nas histórias depende do que escolhes)
  left(scene = this.scene) {
    let level = [scene];
    for (let n = 0; n < 20; n++) {
      if (level.some(s => s.end)) return n;
      level = [...new Set(level.flatMap(s => s.choices.map(c => this.adv.scenes[c[3]])))];
    }
    return 0;
  }

  playPage() {
    const a = this.adv, s = this.scene, set = ChatArt.SETS[a.id], c = this.picked === null ? null : s.choices[this.picked];
    const [place, prop] = ((set.scenes || {})[Object.keys(a.scenes).find(k => a.scenes[k] === s)] || set.place).split(" "), look = s.who === "Narrator" ? null : (set.looks || {})[s.who] || set.look;
    const talk = this.fresh && Fx.motion, words = s.say.split(" ").length, results = this.history.map(h => h.choice[2]).concat(c ? [c[2]] : []);
    const stage = ChatView.scene({ place, prop: look ? "" : prop, look, who: look ? s.who : "", mood: c ? (c[2] ? "happy" : "unsure") : talk ? "talk" : s.end ? "happy" : "rest", words, talk, react: this.react, said: s.say, pt: s.pt, shown: this.showPt, action: "advpt", value: "", mine: c ? c[0] : "" });
    const tray = s.end ? this.endBox() : c ? `<div class="ctafter" role="status"><i aria-hidden="true">${c[2] ? "✓" : "✕"}</i><div><b>${c[2] ? "Certo!" : "Não é bem assim"}</b><span class="ctwhy">${this.esc(c[4])}</span></div><button class="btn" id="nextbtn" data-action="advnext">Continuar</button></div>`
      : `<div class="cttask"><span class="cthead">${look ? "O que respondes?" : "O que fazes?"}</span><div class="ctopts">${s.choices.map((o, i) => `<button class="ctopt" data-action="advpick" data-v="${i}"><i aria-hidden="true">${i + 1}</i><span><span lang="en">${this.esc(o[0])}</span>${this.showPt && o[1] ? `<small>${this.esc(o[1])}</small>` : ""}</span></button>`).join("")}</div></div>`;
    return `<div class="ctwrap">${ChatView.top(a, "advexit", results, this.history.length + this.left())}
      <section class="ctcard">${stage}<div class="cttray ${s.end ? "end" : c ? (c[2] ? "good" : "bad") : "ask"} ${talk && !s.end ? "wait" : ""}">${tray}</div></section>${s.end ? this.transcript() : ""}</div>`;
  }

  // No fim: tudo o que foi dito
  transcript() {
    const line = (who, en, pt, cls = "") => `<li class="${cls}"><b>${this.esc(who === "Narrator" ? "" : who)}</b><span><span lang="en">${this.esc(en)}</span>${pt ? `<small>${this.esc(pt)}</small>` : ""}</span></li>`;
    return `<section class="panel"><h2>${this.adv.kind === "story" ? "A história toda" : "A conversa toda"}</h2><ol class="ctlog">${this.history.map(({ scene: s, choice: c }) => line(s.who, s.say, s.pt) + line("Tu", c[0], c[2] ? c[1] : c[4], c[2] ? "me" : "me no")).join("")}${line(this.scene.who, this.scene.say, this.scene.pt)}</ol></section>`;
  }

  endBox() {
    const pct = this.total ? this.score / this.total : 0, stars = pct === 1 ? 3 : pct >= .6 ? 2 : 1;
    return `<div class="ctend"><div class="ctstars" role="img" aria-label="${stars} de 3 estrelas">${[1, 2, 3].map(k => `<i class="${k <= stars ? "on" : ""}" style="--i:${k}">★</i>`).join("")}</div>
      <h2>${this.esc(this.scene.title)}</h2><p>${this.score} de ${this.total} certas${this.xp ? `, +${this.xp} XP` : ""}</p>
      <div class="row"><button class="btn" data-action="advexit">Outras conversas</button><button class="btn ghost" data-action="advagain">Jogar outra vez</button></div></div>`;
  }

  pick(i) {
    if (this.picked !== null || this.scene.end || !this.scene.choices[i]) return;
    this.picked = i;
    this.react = true;
    this.total++;
    if (this.scene.choices[i][2]) this.score++;
  }

  next() {
    if (this.picked === null) return;
    const choice = this.scene.choices[this.picked];
    this.history.push({ scene: this.scene, choice });
    this.scene = this.adv.scenes[choice[3]];
    this.picked = null;
    this.fresh = true;
    if (this.scene.end && !this.saved) {
      this.saved = true;
      this.xp = this.progress.addAdventure(this.adv.id, this.score, this.total);
      this.app.save();
    }
  }

  onKey(e) {
    if (!this.adv) return;
    if (e.key === "Escape") return this.onAction("advexit");
    const n = Number(e.key);
    if (n >= 1 && n <= 4) { this.pick(n - 1); this.app.render(); }
    else if (e.key === "ArrowRight" && this.picked !== null) { this.next(); this.app.render(); }
  }

  afterRender() {
    this.fresh = this.react = false;
    if (!this.adv) return;
    document.getElementById("nextbtn")?.focus({ preventScroll: true });
    document.querySelector(".cttray")?.scrollIntoView({ block: "nearest", behavior: Fx.motion ? "smooth" : "auto" });
  }

  onAction(action, value) {
    switch (action) {
      case "advopen": this.begin(ADVENTURES.find(a => a.id === value)); break;
      case "advpick": this.pick(Number(value)); break;
      case "advnext": this.next(); break;
      case "advpt": this.showPt = !this.showPt; break;
      case "advagain": this.begin(ADVENTURES.find(a => a.id === this.adv.id)); break;
      case "advexit": this.begin(null); break;
      default: return false;
    }
    this.app.render();
    return true;
  }
}
