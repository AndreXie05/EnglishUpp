// Textos práticos: diálogos, emails, cartas, avisos... com perguntas de compreensão
class TextsView extends View {
  constructor(app, level = null, text = null) {
    super(app);
    this.level = level;
    this.text = text;
    this.kind = null;     // filtro por tipo
    this.answers = {};
    this.recorded = false;
    this.qi = 0;
  }

  get tab() { return "textos"; }

  get hub() { return this.text ? null : "textos"; }

  get dictOk() { return !!this.text; }

  get texts() { return this.app.texts; }

  get currentLevel() {
    return this.level || this.text?.level || "A1";
  }

  render() {
    return this.text ? this.textPage(this.text) : this.listPage();
  }

  listPage() {
    const level = this.currentLevel;
    const inLevel = this.texts.filter(t => t.level === level);
    const kinds = [...new Set(inLevel.map(t => t.kind))];
    const items = inLevel.filter(t => !this.kind || t.kind === this.kind);
    const next = inLevel.find(t => this.progress.data.texts[t.id] == null);
    return `${next ? View.feature({ svg: LessonArt.svg(TextsView.PLACE[next.kind] || "library books"), eyebrow: `Próximo texto, ${next.kindLabel.toLowerCase()}`, title: next.title, text: `${next.wordCount} palavras e ${next.questions.length} perguntas, nível ${next.level}.`, attrs: `data-action="topen" data-v="${next.id}"`, label: "Ler o texto" }) : ""}
      <div class="tabs lvtabs" role="group" aria-label="Nível">${ProgressView.LEVELS.map(([code]) => {
        const n = this.texts.filter(t => t.level === code).length;
        return `<button data-action="tlevel" data-v="${code}" aria-pressed="${code === level}">${code}<span class="tabcount">${n || "em breve"}</span></button>`;
      }).join("")}</div>
      ${kinds.length > 1 ? `<div class="tabs" role="group" aria-label="Tipo"><button data-action="tkind" data-v="" aria-pressed="${!this.kind}">Todos</button>${kinds.map(k =>
        `<button data-action="tkind" data-v="${k}" aria-pressed="${this.kind === k}">${PracticalText.KINDS[k]}</button>`).join("")}</div>` : ""}
      ${items.length ? `<div class="scgrid">${items.map(t => this.card(t)).join("")}</div>`
        : `<section class="panel"><p style="margin:0">Ainda não há textos deste tipo no nível ${level}.</p></section>`}`;
  }

  static ICONS = { dialogue: "💬", email: "✉️", message: "📱", letter: "💌", notice: "📌", ad: "📢", review: "⭐", blog: "📝", news: "📰", report: "📊", speech: "🎤", essay: "📚", interview: "🎙️" };

  // Cena de cada tipo de texto
  static PLACE = { dialogue: "cafe mug", email: "office laptop", message: "park hi", letter: "bedroom letter", notice: "class books", ad: "street signs", review: "restaurant plate", blog: "home laptop", news: "citynight newspaper", report: "office graph", speech: "stage", essay: "library books", interview: "office brief" };

  static KIND_COLORS = { dialogue: "#4C93FF", email: "#F062B0", message: "#2FAE74", letter: "#B27BEB", notice: "#D9A05B", ad: "#F4656A", review: "#FFB627", blog: "#1FBFAA", news: "#8D99AE", report: "#8C8DF5", speech: "#E07A5F", essay: "#5AA7A7", interview: "#6C63C7" };

  static CHAT = ["dialogue", "message", "interview"]; // textos com falas

  // Miniatura do texto, com as primeiras linhas a sério: balões, email, jornal, aviso…
  preview(t) {
    const e = s => this.esc(s), cut = (s, n) => (s.length > n ? `${s.slice(0, s.lastIndexOf(" ", n)).replace(/[.,;:]+$/, "")}…` : s);
    if (TextsView.CHAT.includes(t.kind)) {
      const says = t.lines.map(l => l && PracticalText.speech(l)).filter(Boolean).slice(0, 2);
      if (says.length) return says.map((x, i) => `<span class="pvb ${i ? "r" : ""}">${e(cut(x.say, 46))}</span>`).join("");
    }
    const text = t.lines.filter(l => l && !PracticalText.isHeader(l) && l.length > 25).join(" ").replace(/^[★☆\s]+/, ""), head = t.lines.find(l => l && PracticalText.isHeader(l));
    const top = { email: `<span class="pvline">${e(cut(head || "New message", 40))}</span>`, letter: "", news: `<b class="pvnews">THE DAILY NEWS</b>`, review: `<b class="pvstars">${(t.lines.join(" ").match(/[★☆]{3,}/) || ["★★★★★"])[0]}</b>`, ad: `<b class="pvbig">${e(t.title)}</b>`, notice: `<b class="pvbig">${e(t.title)}</b>`,
      report: `<span class="pvbars"><i></i><i></i><i></i><i></i></span>`, speech: `<b class="pvquote">“</b>` }[t.kind] || "";
    return `<span class="pvpaper">${top}<span class="pvtext">${e(cut(text || t.lines.filter(Boolean).join(" "), 150))}</span></span>`;
  }

  card(t) {
    const best = this.progress.data.texts[t.id], total = t.questions.length;
    return View.previewCard({ top: `${LessonArt.svg((TextsView.PLACE[t.kind] || "library").split(" ")[0])}${this.preview(t)}`, topClass: `k-${t.kind}`, color: TextsView.KIND_COLORS[t.kind] || "#8C8DF5", level: t.level, action: "topen", value: t.id, title: t.title,
      sub: `${t.kindLabel}, ${t.wordCount} palavras`, badge: best == null ? "" : best === total ? "Perfeito" : "Feito", state: best == null ? "new" : best === total ? "done" : "doing", on: best || 0, total, meta: `${best || 0}/${total}` });
  }

  textPage(t) {
    return `<div class="row" style="justify-content:space-between"><span class="eyebrow">${this.esc(t.kindLabel)} · ${t.level}</span><button class="linkbtn" data-action="tback">← Todos os textos</button></div>
      <div class="vhero tview" style="--vc:${ThemesView.LEVEL_COLORS[t.level] || "var(--accent)"}"><span class="vheroicon" aria-hidden="true">${TextsView.ICONS[t.kind] || "📄"}</span><h1>${this.esc(t.title)}</h1></div>
      <div class="panel reading ptext-${t.kind} ${TextsView.CHAT.includes(t.kind) ? "talk" : ""}">${this.body(t)}</div>
      <p class="muted" style="margin:0;font-size:.9rem">Se não souberes uma palavra, procura-a no <button class="linkbtn" data-action="nav" data-v="dicionario">Dicionário</button>. Depois responde às perguntas.</p>
      ${this.stepper(t.questions, this.answers, this.qi, "tpick", "tagain")}`;
  }

  // Os diálogos aparecem como uma conversa: a primeira pessoa à esquerda, a segunda à direita
  body(t) {
    const chat = TextsView.CHAT.includes(t.kind), people = [];
    return t.lines.map(line => {
      if (!line) return `<div style="height:6px"></div>`;
      const sp = chat ? PracticalText.speech(line) : null;
      if (sp) {
        if (!people.includes(sp.who)) people.push(sp.who);
        const n = people.indexOf(sp.who);
        return `<div class="chat ${n === 1 ? "me" : "npc"} w${n % 4}"><span class="cava" aria-hidden="true">${this.esc(sp.who[0])}</span><span class="cwho">${this.esc(sp.who)}</span><div class="cb"><span>${this.esc(sp.say)}</span></div></div>`;
      }
      if (PracticalText.isHeader(line)) return `<p class="muted dh">${this.esc(line)}</p>`;
      return `<p class="sentence">${this.esc(line)}</p>`;
    }).join("");
  }

  pick(index, option) {
    if (this.answers[index] !== undefined) return;
    const t = this.text, q = t.questions[index];
    this.answers[index] = option;
    this.progress.recordError({ kind: "r", ref: `${t.id}:${index}` }, option === q.answer);
    if (!this.recorded && Object.keys(this.answers).length === t.questions.length) {
      const score = t.questions.filter((x, i) => this.answers[i] === x.answer).length;
      this.progress.addText(t.id, score, t.questions.length);
      this.recorded = true;
    }
    this.app.save();
  }

  onKey(e) {
    if (!this.text) return;
    const n = Number(e.key), qs = this.text.questions;
    if (e.key === "ArrowRight" || (e.key === "Enter" && e.target.tagName !== "BUTTON" && this.answers[this.qi] !== undefined)) this.onAction("qnext");
    else if (e.key === "ArrowLeft") this.onAction("qprev");
    else if (n >= 1 && n <= 4 && this.qi < qs.length && this.answers[this.qi] === undefined && qs[this.qi].options[n - 1] !== undefined) {
      this.onAction("tpick", String(n - 1), { dataset: { q: String(this.qi) } });
    }
  }

  onAction(action, value, el) {
    switch (action) {
      case "tlevel":
        this.level = value;
        this.kind = null;
        break;
      case "tkind":
        this.kind = value || null;
        break;
      case "topen":
        this.text = this.texts.find(t => t.id === value);
        this.answers = {};
        this.recorded = false;
        this.qi = 0;
        window.scrollTo(0, 0);
        break;
      case "tback":
        this.level = this.text.level;
        this.text = null;
        break;
      case "tpick":
        this.pick(Number(el.dataset.q), Number(value));
        break;
      case "tagain":
        this.answers = {};
        this.recorded = false;
        this.qi = 0;
        break;
      case "qprev":
      case "qnext": {
        const n = this.stepIndex(this.qi, action === "qnext" ? 1 : -1, this.text.questions.length, this.answers[this.qi] !== undefined);
        if (n === null) return true;
        this.qi = n;
        break;
      }
      default:
        return false;
    }
    this.app.render();
    return true;
  }
}
