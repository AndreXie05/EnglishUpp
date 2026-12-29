// Frases: úteis por situação (com treino de escolha) ou soltas, uma a uma, para vocabulário e pronúncia
class PhrasesView extends View {
  constructor(app, level = null) {
    super(app);
    this.level = level;
    this.open = null;
    this.mode = "situations"; // ou "loose"
    this.looseLevel = null;
    this.shuffleLoose();
  }

  get tab() { return "frases"; }

  get hub() { return "frases"; }

  // Frases soltas: as de looseSentences.js e as de freeSentences.js, sem repetidas: [{ en, pt, level }]
  static loose() {
    if (!PhrasesView._loose) {
      const seen = new Set();
      PhrasesView._loose = [...LOOSE_SENTENCES, ...FREE_SENTENCES].filter(([en]) => !seen.has(en) && seen.add(en)).map(([en, pt, level]) => ({ en, pt, level }));
    }
    return PhrasesView._loose;
  }

  shuffleLoose() {
    this.looseList = Utils.shuffle(PhrasesView.loose().filter(x => !this.looseLevel || x.level === this.looseLevel));
    this.pos = 0;
    this.reveal = false;
    this.wordInfo = null;
  }

  // Os dois modos, no mesmo estilo do seletor das partes da Gramática (mosaicos a ocupar a largura toda)
  modeSwitch() {
    const modes = [["situations", "street signs", "Por situação", `${PHRASES.length} situações`, "#B27BEB"], ["loose", "library books", "Frases soltas", `${PhrasesView.loose().length} frases`, "#FFB627"]];
    return `<div class="gsecs two" role="group" aria-label="Tipo de frases">${modes.map(([k, icon, name, sub, color]) =>
      `<button class="gsec" style="--sc:${color}" data-action="pmode" data-v="${k}" aria-pressed="${this.mode === k}">
        <span class="gspic" aria-hidden="true">${LessonArt.svg(icon)}</span><span class="gstext"><b>${name}</b><small>${sub}</small></span></button>`).join("")}</div>`;
  }

  render() {
    if (this.mode === "loose") return this.looseScreen();
    const levels = ["A1", "A2", "B1", "B2", "C1", "C2"].filter(l => PHRASES.some(p => p.level === l));
    const list = this.level ? PHRASES.filter(p => p.level === this.level) : PHRASES;
    const p = PHRASES[DateUtils.dayNumber() % PHRASES.length], line = p.lines[DateUtils.dayNumber() % p.lines.length];
    return `${this.open ? "" : View.feature({ svg: LessonArt.of(GameArt.phrase(p.id)), eyebrow: "Frase do dia", title: line[0], text: Array.isArray(line) ? line.find((x, i) => i && /[a-zà-ú]/i.test(x) && !/[ˈəɪʊæ]/.test(x)) || "" : "", attrs: `data-action="ptoggle" data-v="${p.id}"`, label: `Mais frases: ${this.esc(p.pt.toLowerCase())}` })}${this.modeSwitch()}
      <div class="tabs lvtabs" role="group" aria-label="Nível"><button data-action="plevel" data-v="" aria-pressed="${!this.level}">Todas</button>${levels.map(l =>
        `<button data-action="plevel" data-v="${l}" aria-pressed="${this.level === l}">${l}</button>`).join("")}</div>
      ${this.open ? this.openPanel(PHRASES.find(p => p.id === this.open)) : ""}
      <div class="scgrid">${list.map(p => this.card(p)).join("")}</div>`;
  }

  // Cartão de uma situação: o desenho, a primeira frase num balão e o título
  card(p) {
    const open = this.open === p.id;
    return View.sceneCard({ art: GameArt.phrase(p.id), color: ThemesView.LEVEL_COLORS[p.level], action: "ptoggle", value: p.id, level: p.level, title: p.pt,
      text: open ? "Aberta em cima" : `${p.lines.length} frases`, quote: p.lines[0][0], state: open ? "Aberta" : "", pressed: open });
  }

  // Frases da situação aberta, por cima da grelha
  openPanel(p) {
    const color = ThemesView.LEVEL_COLORS[p.level] || "var(--accent)";
    return `<section class="panel openphr" id="openphr" style="--lc:${color}"><div class="scenehead">${GameArt.svg(GameArt.phrase(p.id))}<div class="shbar"><h2>${this.esc(p.pt)}</h2><span class="sclevel">${p.level}</span><button class="btn ghost small" data-action="ptoggle" data-v="${p.id}">Fechar</button></div></div>
      <div class="phrgrid">${p.lines.map(([en, pt]) => this.line(en, pt)).join("")}</div>
      <div class="row"><button class="btn" data-action="ptrain" data-v="${p.id}">Treinar estas frases</button></div></section>`;
  }

  // Uma frase: inglês, pronúncia /…/ por baixo, tradução
  line(en, pt) {
    const ipa = PHRASE_IPA[en];
    return `<div class="phr"><strong>${this.esc(en)}</strong>
      ${ipa ? `<div class="ipa">/${this.esc(ipa)}/</div>` : ""}<div class="muted">${this.esc(pt)}</div></div>`;
  }

  // Uma frase solta de cada vez: cada palavra pode ser tocada para ver o significado e a pronúncia
  looseScreen() {
    const list = this.looseList, x = list[this.pos], total = PhrasesView.loose().length;
    const levels = ["A1", "A2", "B1", "B2", "C1"];
    const tabs = `<div class="tabs lvtabs" role="group" aria-label="Nível"><button data-action="plooselevel" data-v="" aria-pressed="${!this.looseLevel}">Todas</button>${levels.map(l =>
      `<button data-action="plooselevel" data-v="${l}" aria-pressed="${this.looseLevel === l}">${l}</button>`).join("")}</div>`;
    const color = ThemesView.LEVEL_COLORS[x.level] || "var(--accent)";
    const words = this.tappable(x.en, this.wordInfo, "pword");
    const ipa = this.app.ipa.of(x.en);
    return `<div><div class="eyebrow">${total} frases para vocabulário e pronúncia</div><h1>Frases úteis</h1></div>
      ${this.modeSwitch()}
      ${tabs}
      <section class="panel loosecard" style="--lc:${color}">
        <div class="lsc-top"><span class="lsc-level">${x.level}</span><span class="lsc-count">Frase ${this.pos + 1} de ${list.length}</span>
          <span class="lsc-bar" aria-hidden="true"><i style="width:${(this.pos + 1) / list.length * 100}%"></i></span></div>
        <div class="lsc-body">
          <p class="loose-en">${words}</p>
          ${ipa ? `<div class="loose-ipa"><span aria-hidden="true">🗣️</span><span class="ipa">/${this.esc(ipa)}/</span></div>` : ""}
          ${this.wordInfo ? this.wordBox(this.wordInfo) : `<p class="lsc-hint">👆 Toca numa palavra para ver o que significa</p>`}
          ${this.reveal ? `<div class="loose-pt"><span aria-hidden="true">🇵🇹</span>${this.esc(x.pt)}</div>`
            : `<button class="lsc-reveal" data-action="preveal"><span aria-hidden="true">👁</span> Toca para ver a tradução</button>`}
        </div>
      </section>
      <div class="lsc-nav"><button class="lsc-arrow" data-action="pstep" data-v="-1" ${this.pos === 0 ? "disabled" : ""} aria-label="Frase anterior">←</button>
        <button class="lsc-shuffle" data-action="pshuffle">🔀 Baralhar</button>
        <button class="lsc-arrow next" data-action="pstep" data-v="1" aria-label="Frase seguinte">→</button></div>
      <p class="muted" style="margin:0;font-size:.8rem;text-align:center">Teclas: ← → para mudar · Enter para ver a tradução</p>`;
  }

  onKey(e) {
    if (this.mode !== "loose") return;
    if (e.key === "ArrowRight") this.onAction("pstep", 1);
    else if (e.key === "ArrowLeft") this.onAction("pstep", -1);
    else if (e.key === "Enter" && e.target.tagName !== "BUTTON") this.onAction("preveal");
  }

  // Treino: dada a frase em português, escolher a frase em inglês
  lesson(p) {
    const exercises = p.lines.map(([en, pt]) => {
      const wrong = Utils.shuffle(p.lines.filter(l => l[0] !== en)).slice(0, 2).map(l => l[0]);
      return new GrammarExercise(["c", `Como se diz: «${pt}»?`, en, wrong.join("|"), "", en]);
    });
    return { id: `frases-${p.id}`, review: true, pt: `Frases: ${p.pt}`, exercises, size: exercises.length, backLabel: "Voltar às frases", back: app => app.go("frases"), fresh: () => this.lesson(p) };
  }

  onAction(action, value) {
    switch (action) {
      case "plevel": this.level = value || null; break;
      case "pmode": this.mode = value; break;
      case "plooselevel": this.looseLevel = value || null; this.shuffleLoose(); break;
      case "pshuffle": this.shuffleLoose(); break;
      case "preveal": this.reveal = true; break;
      case "pword": this.wordInfo = this.wordInfo === value ? null : value; break;
      case "pstep": {
        const pos = this.pos + Number(value);
        if (pos < 0) return true;
        // Ao chegar ao fim, baralha outra vez e recomeça
        if (pos >= this.looseList.length) this.shuffleLoose();
        else { this.pos = pos; this.reveal = false; this.wordInfo = null; }
        break;
      }
      case "ptoggle":
        this.open = this.open === value ? null : value;
        this.app.render();
        // As frases abrem por cima dos cartões: leva até lá
        if (this.open) document.getElementById("openphr").scrollIntoView({ block: "start", behavior: Fx.motion ? "smooth" : "auto" });
        return true;
      case "ptrain":
        this.app.show(new GrammarQuizView(this.app, new GrammarQuiz(this.lesson(PHRASES.find(p => p.id === value)))));
        return true;
      default: return false;
    }
    this.app.render();
    return true;
  }
}
