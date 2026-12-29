// Conversa em que respondes tu: ordenar palavras, escrever a palavra que falta ou escrever a frase toda
class ChatView extends View {
  // turns = índices das vezes a jogar (null = todas); back = lição para onde voltar
  constructor(app, chat, back = null, turns = null) {
    super(app);
    this.chat = chat;
    this.back = back;
    this.retry = !!turns; // repetir só os erros não conta para o resultado
    this.turns = turns || chat.turns.map((_, i) => i);
    this.index = 0;
    this.results = []; // { i, ok, given }
    this.seen = new Set(); // falas com a tradução à vista
    this.xp = 0;
    this.setup();
  }

  static key(chat) { return `chat-${chat.id}`; }
  static find(id) { return CHATS.find(c => c.id === id); }
  static ofTheme(id) { return CHATS.find(c => c.themes.includes(id)); }

  static card(app, c) {
    const r = app.progress.data.adv[ChatView.key(c)];
    return View.sceneCard({ svg: ChatArt.still(c), color: ThemesView.LEVEL_COLORS[c.level], action: "chat", value: c.id, level: c.level, title: c.title, text: c.intro, quote: c.turns[0][0], state: r ? `✓ ${r.best}%` : "" });
  }

  get focus() { return true; }

  get tab() { return this.back ? "temas" : "conversas"; }
  get turn() { return this.chat.turns[this.turns[this.index]]; }
  get finished() { return this.index >= this.turns.length; }

  // Resposta completa, sem as chavetas das lacunas
  static full(turn) { return turn[4].replace(/\{([^|}]+)[^}]*\}/, "$1"); }

  // Palavras soltas: sem pontuação nem maiúsculas a mais, para não denunciar a ordem
  static words(s) {
    return s.replace(/[.,!?]/g, "").split(/\s+/).map(w => (/^(I|I'm|Marta|Porto|Friday|T-shirt)$/.test(w) ? w : w.toLowerCase()));
  }

  setup() {
    this.checked = null;
    this.built = [];
    this.draft = "";
    this.fresh = true; // fala nova: aparece "a escrever…" antes do texto
    if (this.finished || this.turn[2] !== "order") return;
    const right = ChatView.words(this.turn[4]);
    this.chips = Utils.shuffle([...right, ...(this.turn[5] || [])].map((w, i) => ({ w, i })));
    if (right.every((w, k) => this.chips[k].w === w)) this.chips.reverse();
  }

  /* ----- desenho ----- */

  // Barra de cima, igual nas duas conversas: sair, título e uma peça por resposta
  static top(c, exit, results, total) {
    return `<div class="cttop"><button class="ctclose" data-action="${exit}" title="Sair (Esc)"><i aria-hidden="true">✕</i>Sair</button>
        <div class="ctname"><b>${Utils.esc(c.title)}</b><span class="sclevel" style="--lc:${ThemesView.LEVEL_COLORS[c.level]}">${c.level}</span></div>
        <div class="ctsteps" role="progressbar" aria-label="Respostas dadas" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${results.length}">${Array.from({ length: total }, (_, k) => `<i class="${k < results.length ? (results[k] ? "ok" : "no") : k === results.length ? "now" : ""}">${k < results.length ? (results[k] ? "✓" : "✕") : ""}</i>`).join("")}</div></div>`;
  }

  // O sítio, quem fala (ou um objeto, nas partes contadas), o balão e a tua resposta
  static scene({ place, prop, look, who, mood, words, talk, react, said, pt, shown, action, value, mine }) {
    const text = talk ? said.split(" ").map((w, i) => `<span style="--i:${i}">${Utils.esc(w)}</span>`).join(" ") : Utils.esc(said);
    return `<div class="ctstage pl-${place} ${look ? "" : "told"} ${mine ? "answered" : ""} ${react ? "react" : ""}">${ChatArt.layer(place, 0, "ctback")}${look ? ChatArt.person(look, mood, words) : ""}${ChatArt.layer(place, 1, "ctfront", prop)}
      <button class="ctsaid ${talk ? "talk" : ""}" data-action="${action}" data-v="${value}" aria-expanded="${shown}">${who ? `<b>${Utils.esc(who)}</b>` : ""}<span lang="en">${text}</span>${pt ? (shown ? `<small>${Utils.esc(pt)}</small>` : `<em>Ver tradução</em>`) : ""}</button>
      ${mine ? `<div class="ctmine"><b>Tu</b><span lang="en">${Utils.esc(mine)}</span></div>` : ""}</div>`;
  }

  render() {
    const c = this.chat, total = this.turns.length;
    const state = this.finished ? "end" : this.checked ? (this.checked.ok ? "good" : "bad") : "ask";
    return `<div class="ctwrap">${ChatView.top(c, "ctexit", this.results.map(r => r.ok), total)}
      <section class="ctcard">${this.stage()}<div class="cttray ${state} ${this.fresh && !this.finished ? "wait" : ""}">${this.finished ? this.endBox() : this.checked ? this.feedback() : this.task()}</div></section>
      ${this.finished ? this.transcript() : !this.index && !this.checked ? `<p class="muted lshint">${this.esc(c.intro)}</p>` : ""}</div>`;
  }

  // O sítio, a pessoa a falar e, depois de responderes, o teu balão
  stage() {
    const c = this.chat, r = this.checked, turn = this.finished ? c.end : this.turn, id = this.finished ? "end" : String(this.turns[this.index]);
    const words = turn[0].split(" "), shown = this.seen.has(id), talk = this.fresh && Fx.motion;
    const mood = r ? (r.ok ? "happy" : "unsure") : talk ? "talk" : this.finished ? "happy" : "rest";
    return ChatView.scene({ place: c.place, look: c.look, who: c.who, mood, words: words.length, talk, react: this.react, said: turn[0], pt: turn[1], shown, action: "ctpt", value: id, mine: r ? r.said : "" });
  }

  // No fim: a conversa toda, com as respostas certas
  transcript() {
    const line = (who, en, pt, cls = "") => `<li class="${cls}"><b>${this.esc(who)}</b><span><span lang="en">${this.esc(en)}</span><small>${this.esc(pt)}</small></span></li>`;
    return `<section class="panel"><h2>A conversa toda</h2><ol class="ctlog">${this.results.map(r => {
      const t = this.chat.turns[r.i];
      return line(this.chat.who, t[0], t[1]) + line("Tu", r.ok ? r.said : ChatView.full(t), t[3], r.ok ? "me" : "me no");
    }).join("")}${line(this.chat.who, ...this.chat.end)}</ol></section>`;
  }

  task() {
    const [, , kind, pt, en] = this.turn;
    const head = { order: "Põe as palavras na ordem", gap: "Escreve a palavra que falta", write: "Responde em inglês" }[kind];
    let body;
    if (kind === "order") {
      const used = new Set(this.built.map(c => c.i));
      body = `<div class="ctline">${this.built.map(c => `<button class="ctchip" data-action="ctout" data-v="${c.i}">${this.esc(c.w)}</button>`).join("") || `<span class="muted">Toca nas palavras</span>`}</div>
        <div class="ctpool">${this.chips.map(c => `<button class="ctchip" data-action="ctin" data-v="${c.i}" ${used.has(c.i) ? "disabled" : ""}>${this.esc(c.w)}</button>`).join("")}</div>
        <div class="row"><button class="btn" data-action="ctcheck" ${this.built.length ? "" : "disabled"}>Responder</button></div>`;
    } else {
      const attrs = `type="text" id="ctinput" value="${this.esc(this.draft)}" autocomplete="off" autocapitalize="off" spellcheck="false"`;
      const [before, after] = en.split(/\{[^}]*\}/);
      const field = kind === "gap" ? `<p class="ctgap" lang="en">${this.esc(before)}<input ${attrs} aria-label="Palavra que falta">${this.esc(after)}</p>` : `<input ${attrs} aria-label="A tua resposta em inglês">`;
      body = `<form id="ctform" class="ctform">${field}<button class="btn">Responder</button></form>`;
    }
    return `<div class="cttask"><span class="cthead">${head}</span><b class="ctsay">${this.esc(pt)}</b>${body}</div>`;
  }

  feedback() {
    const r = this.checked, last = this.index + 1 >= this.turns.length;
    return `<div class="ctafter" role="status"><i aria-hidden="true">${r.ok ? "✓" : "✕"}</i><div><b>${r.ok ? "Certo!" : "Diz-se assim:"}</b>${r.ok ? "" : `<span lang="en">${this.esc(ChatView.full(this.turn))}</span>`}</div>
      <button class="btn" id="nextbtn" data-action="ctnext">${last ? "Acabar a conversa" : "Continuar"}</button></div>`;
  }

  endBox() {
    const score = this.results.filter(r => r.ok).length, total = this.results.length, miss = total - score;
    const stars = miss === 0 ? 3 : score / total >= .6 ? 2 : 1;
    return `<div class="ctend"><div class="ctstars" role="img" aria-label="${stars} de 3 estrelas">${[1, 2, 3].map(k => `<i class="${k <= stars ? "on" : ""}" style="--i:${k}">★</i>`).join("")}</div>
      <h2>${miss ? `${score} de ${total} respostas certas` : "Conversa perfeita!"}</h2>${this.xp ? `<p>+${this.xp} XP</p>` : ""}
      <div class="row">${miss ? `<button class="btn" data-action="ctmiss">Treinar ${miss === 1 ? "a que falhei" : `as ${miss} que falhei`}</button>` : ""}
        <button class="btn ${miss ? "ghost" : ""}" data-action="ctexit">${this.back ? "Voltar à lição" : "Outras conversas"}</button>
        <button class="btn ghost" data-action="ctagain">Repetir tudo</button></div></div>`;
  }

  afterRender() {
    this.fresh = this.react = false;
    (document.getElementById("ctinput") || document.getElementById("nextbtn"))?.focus({ preventScroll: true });
    document.getElementById("ctinput")?.addEventListener("keydown", e => { if (e.key === "Escape") this.onKey(e); });
    // Em ecrãs baixos, desce o necessário para se ver a resposta
    document.querySelector(".cttray")?.scrollIntoView({ block: "nearest", behavior: Fx.motion ? "smooth" : "auto" });
  }

  /* ----- jogo ----- */

  static right(turn, said) {
    const [, , kind, , en, extra = []] = turn;
    if (kind === "gap") return en.match(/\{([^}]*)\}/)[1].toLowerCase().split("|").includes(said.trim().toLowerCase().replace(/[.,!?]+$/, ""));
    const options = kind === "write" ? [en, ...extra] : [en];
    return options.some(x => TextDiff.compare(said, x).errors === 0);
  }

  answer(text) {
    if (this.checked || this.finished || !text.trim()) return;
    const t = this.turn, ok = ChatView.right(t, text);
    // No balão fica a frase bem escrita; se escreveste outra forma certa, fica a tua
    const same = t[2] !== "write" || TextDiff.compare(text, t[4]).exact;
    const typed = t[2] === "gap" ? t[4].replace(/\{[^}]*\}/, text.trim()) : text.trim();
    const said = ok && same && t[2] !== "gap" ? t[4] : typed;
    this.checked = { i: this.turns[this.index], ok, said: said[0].toUpperCase() + said.slice(1) };
    this.react = true; // a pessoa reage à resposta
    this.results.push(this.checked);
    this.app.render();
  }

  next() {
    if (!this.checked) return;
    this.index++;
    this.setup();
    if (this.finished && !this.retry) {
      this.xp = this.progress.addAdventure(ChatView.key(this.chat), this.results.filter(r => r.ok).length, this.results.length);
      this.app.save();
    }
    this.app.render();
  }

  onSubmit(form) {
    if (form.id !== "ctform") return false;
    this.answer(document.getElementById("ctinput").value);
    return true;
  }

  onKey(e) {
    if (e.key === "Escape") return this.onAction("ctexit");
    if (this.finished || this.checked || this.turn[2] !== "order") return;
    if (e.key === "Backspace") { this.built.pop(); this.app.render(); }
    else if (e.key === "Enter" && e.target.tagName !== "BUTTON") this.onAction("ctcheck");
  }

  onAction(action, value) {
    switch (action) {
      case "ctpt":
        this.draft = document.getElementById("ctinput")?.value || "";
        if (!this.seen.delete(value)) this.seen.add(value);
        break;
      case "ctin": this.built.push(this.chips.find(c => c.i === Number(value))); break;
      case "ctout": this.built = this.built.filter(c => c.i !== Number(value)); break;
      case "ctcheck": this.answer(this.built.map(c => c.w).join(" ")); return true;
      case "ctnext": this.next(); return true;
      case "ctmiss": this.app.show(new ChatView(this.app, this.chat, this.back, this.results.filter(r => !r.ok).map(r => r.i))); return true;
      case "ctagain": this.app.show(new ChatView(this.app, this.chat, this.back)); return true;
      case "ctexit": this.app.show(this.back ? new LessonView(this.app, this.back, "conversa") : new AdventureView(this.app)); return true;
      default: return false;
    }
    this.app.render();
    return true;
  }
}
