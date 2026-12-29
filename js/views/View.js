// Classe base de todos os ecrãs
class View {
  constructor(app) {
    this.app = app;
  }

  get dict() { return this.app.dict; }
  get progress() { return this.app.progress; }

  // Mostra o botão do dicionário rápido neste ecrã? (ecrãs de exercício)
  get dictOk() { return false; }

  // Ecrã limpo, sem o menu (exercícios com saída própria)
  get focus() { return false; }

  // Separador da barra de navegação que fica ativo neste ecrã
  get tab() { return null; }

  // Página de entrada de uma zona: mostra o topo com a paisagem e os separadores (Hub). Nos ecrãs de dentro é null
  get hub() { return null; }

  // Correção no fundo do ecrã, com o botão para continuar; body já vem com o HTML escapado
  static band(ok, body, action, label = "Continuar") {
    return `<div class="qband ${ok ? "good" : "bad"}"><div class="qbin"><i aria-hidden="true">${ok ? "✓" : "✕"}</i><div class="qbtext"><div class="fb ${ok ? "ok" : "no"}" role="status">${ok ? Utils.pick(["Certo!", "Boa!", "Isso mesmo!", "Acertaste!"]) : "A resposta certa é:"}</div>${body}</div>
      <button class="btn" id="nextbtn" data-action="${action}">${label}</button></div></div>`;
  }

  // Quem te faz as perguntas nos exercícios: uma das pessoas das conversas, que reage à resposta
  static asker(look, answered, body) {
    return `<div class="qask">${ChatArt.person(look, answered ? (answered.ok ? "happy" : "unsure") : "rest")}<div class="qbubble">${body}</div></div>`;
  }

  // Resumo dos últimos 7 dias
  weekPart() {
    const w = DailyFun.week(this.progress);
    if (!w.days && !w.xp) return "";
    const max = Math.max(1, ...w.per.map(d => d.xp));
    const bars = w.per.map(d => `<div class="wbar" title="${this.esc(d.d)}: ${d.xp} XP"><i style="height:${Math.round(d.xp / max * 100)}%"></i><span>${["D", "S", "T", "Q", "Q", "S", "S"][new Date(d.d + "T12:00").getDay()]}</span></div>`).join("");
    const diff = w.days - w.prevDays;
    const trend = diff > 0 ? `Mais ${diff} dia${diff > 1 ? "s" : ""} do que na semana passada.` : diff < 0 ? `Menos ${-diff} dia${diff < -1 ? "s" : ""} do que na semana passada. Vamos recuperar!` : "Igual à semana passada.";
    return `<section class="panel trainweek"><h2>Últimos 7 dias</h2>
      <div class="phchips"><span>${w.days}/7 dias de meta</span><span>${w.right} certas</span><span>${w.lessons} lições</span><span>${w.xp} XP</span></div>
      <div class="wbars" aria-hidden="true">${bars}</div>
      <p class="muted" style="margin:0">${trend}${w.xp ? ` Melhor dia: ${this.esc(DateUtils.format(w.best.d))} (${w.best.xp} XP).` : ""}</p></section>`;
  }

  // Cartão dos Textos e da Gramática: em cima uma amostra do que lá está, em baixo o título e uma casa por pergunta
  static previewCard({ top, topClass = "", color, level, action, value, title, sub, badge, state, on, total, meta }) {
    const e = Utils.esc, segs = Array.from({ length: total }, (_, k) => `<i class="${k < on ? "on" : ""}"></i>`).join("");
    return `<button class="scard pvcard ${state}" style="--lc:${ThemesView.LEVEL_COLORS[level] || "var(--accent)"};--pc:${color}" data-action="${action}" data-v="${e(value)}">
      <span class="pvtop ${topClass}" aria-hidden="true">${top}</span><span class="scstate ${state}">${badge}</span>
      <span class="scbody"><span class="sctitle"><b>${e(title)}</b><span class="sclevel">${e(level)}</span></span><span class="sctext">${e(sub)}</span>
        <span class="pvfoot"><span class="pvsegs">${segs}</span><span>${meta}</span></span></span></button>`;
  }

  // Destaque no topo de uma página: o texto à esquerda, a cena à direita com uma fala por cima
  static feature({ svg, eyebrow, title, text, quote = "", attrs, label }) {
    const e = Utils.esc;
    return `<section class="tvhero feature">${svg}${quote ? `<span class="ftquote" lang="en">${e(quote)}</span>` : ""}<div class="tvtext"><small>${e(eyebrow)}</small><h2>${e(title)}</h2><p>${e(text)}</p><button class="btn" ${attrs}>${label}</button></div></section>`;
  }

  // Cartão com uma cena desenhada (conversas, histórias e cidades)
  static sceneCard({ art, svg = "", color, action, value, level, title, text, quote = "", state, fresh = false, off = false, pressed = null }) {
    const e = Utils.esc;
    return `<button class="scard" style="--lc:${color || "var(--accent)"}" data-action="${action}" data-v="${e(value)}" ${off ? "disabled" : ""} ${pressed == null ? "" : `aria-pressed="${pressed}"`}>
      <span class="scart">${svg || LessonArt.of(art)}<span class="scstate ${fresh ? "new" : ""}">${e(state)}</span></span>
      <span class="scbody">${quote ? `<span class="scquote">${e(quote)}</span>` : ""}<span class="sctitle"><b>${e(title)}</b><span class="sclevel">${e(level)}</span></span><span class="sctext">${e(text)}</span></span></button>`;
  }

  // Cada ecrã devolve o seu HTML
  render() {
    return "";
  }

  // Chamado depois de o HTML estar na página (foco, eventos de escrita, etc.)
  afterRender() {}

  // Texto inglês com cada palavra num botão (action com a palavra em minúsculas); active = palavra escolhida
  tappable(text, active, action) {
    return text.split(/(\s+)/).map(tok => {
      const m = tok.match(/^([^A-Za-zÀ-ÿ]*)([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]*?)([^A-Za-zÀ-ÿ]*)$/);
      if (!m) return this.esc(tok);
      const w = m[2].toLowerCase().replace(/’/g, "'");
      return `${this.esc(m[1])}<button class="lw ${active === w ? "on" : ""}" data-action="${action}" data-v="${this.esc(w)}">${this.esc(m[2])}</button>${this.esc(m[3])}`;
    }).join("");
  }

  // Significado e pronúncia de uma palavra tocada (pelo dicionário, com went → go, cats → cat…)
  wordBox(w) {
    const e = this.dict.findEntry(w), ipa = this.app.ipa.word(w), full = TextDiff.CONTRACTIONS[w];
    return `<div class="wordbox"><b>${this.esc(w)}</b>${ipa ? ` <span class="ipa">/${this.esc(ipa)}/</span>` : ""}
      ${e ? `<span>= ${this.esc(e.pt)}</span>${e.en.toLowerCase() !== w ? ` <span class="muted">(de <i>${this.esc(e.en)}</i>)</span>` : ""}`
        : full ? `<span>= forma curta de <i>${this.esc(full)}</i></span>`
        : `<span class="muted">não está no dicionário: o sentido vê-se na tradução</span>`}</div>`;
  }

  // Conteúdo tapado: tentas lembrar-te e só depois carregas para ver (hidden = false mostra-o logo)
  static reveal(html, hidden = true) {
    if (!hidden) return html;
    return `<div class="reveal"><div class="rv-back" inert>${html}</div><button class="rv-cover" data-action="reveal">Lembras-te? Mostrar</button></div>`;
  }

  // Trata ações próprias do ecrã; devolve true se tratou
  onAction(action, value, el) {
    return false;
  }

  // Perguntas sobre um texto, uma de cada vez: Anterior / Seguinte e, no fim, o resultado.
  // qi = pergunta atual (qi >= total mostra o resultado); pick/again = nomes das ações do ecrã
  stepper(qs, answers, qi, pick, again) {
    const total = qs.length;
    const score = qs.filter((q, i) => answers[i] === q.answer).length;
    if (qi >= total) {
      const pct = score / total;
      return `<section class="panel"><h2>Resultado</h2>
        <div class="fb ${pct >= 0.7 ? "ok" : "no"}">${score} de ${total} certas. ${score === total ? "Perfeito!" : pct >= 0.7 ? "Muito bem!" : "Lê o texto outra vez e tenta de novo."}</div>
        ${qs.map((q, i) => `<div class="ans ${answers[i] === q.answer ? "ok" : "no"}"><span>${answers[i] === q.answer ? "✓" : "✗"} ${i + 1}. ${this.esc(q.q)}</span><span class="muted">${answers[i] === undefined ? "—" : this.esc(q.options[answers[i]])}${answers[i] === q.answer ? "" : ` → <strong>${this.esc(q.options[q.answer])}</strong>`}</span></div>`).join("")}
        <div class="row"><button class="btn ghost small" data-action="qprev">← Rever perguntas</button><button class="btn small" data-action="${again}">Tentar outra vez</button></div></section>`;
    }
    const q = qs[qi], given = answers[qi], answered = given !== undefined;
    return `<section class="panel"><div class="row" style="justify-content:space-between"><h2>Perguntas sobre o texto</h2><span class="muted">${qi + 1} de ${total}</span></div>
      <div class="bar"><i style="width:${Math.round((qi + (answered ? 1 : 0)) / total * 100)}%"></i></div>
      <div class="question"><strong>${this.esc(q.q)}</strong>
        <div class="opts stacked">${q.options.map((o, k) => {
          const state = answered ? (k === q.answer ? "ok" : k === given ? "no" : "") : "";
          return `<button class="opt ${state}" data-action="${pick}" data-q="${qi}" data-v="${k}" ${answered ? "disabled" : ""}>${this.esc(o)}</button>`;
        }).join("")}</div></div>
      <div class="wordnav"><button class="btn ghost" data-action="qprev" aria-label="Pergunta anterior" ${qi === 0 ? "disabled" : ""}>←</button>
        <button class="btn" data-action="qnext" ${answered ? "" : "disabled"}>${qi === total - 1 ? "Ver resultado" : "Seguinte →"}</button></div>
      <span class="muted" style="font-size:.85rem">Também podes usar as teclas 1 a ${q.options.length} para responder, Enter para seguir e as setas ← → para andar.</span></section>`;
  }

  // Passos do stepper; devolve o novo índice ou null se não se mexe
  stepIndex(qi, d, total, answered) {
    const n = Math.max(0, Math.min(total, qi + d));
    return n === qi || (d > 0 && !answered) ? null : n;
  }

  // Trata teclas premidas fora dos campos de texto
  onKey(e) {}

  // Trata o envio de formulários do ecrã
  onSubmit(form) {
    return false;
  }

  esc(s) {
    return Utils.esc(s);
  }

  // Frase de exemplo: inglês, pronúncia /…/ (se houver) e tradução (se houver)
  example(en, pt) {
    const ipa = this.app.ipa.of(en);
    return `<div class="ex">${this.esc(en)}${ipa ? `<div class="ipa">/${this.esc(ipa)}/</div>` : pt ? "<br>" : ""}${pt ? `<i>${this.esc(pt)}</i>` : ""}</div>`;
  }

  cambridgeLink(word) {
    return `<a class="cam" href="${Utils.cambridgeUrl(word.en)}" target="_blank" rel="noopener">Ouvir no Cambridge ↗</a>`;
  }

  stats() {
    const p = this.progress;
    return `<div class="stats">
      <div class="stat streakstat ${p.data.days.includes(DateUtils.today()) ? "lit" : ""}"><b><span class="flame" aria-hidden="true">🔥</span> ${p.streak()}</b><span>dias seguidos</span></div>
      <div class="stat st2"><b><span aria-hidden="true">✏️</span> ${p.spun ? `${Math.min(p.todayCount, p.goal)}/${p.goal}` : p.todayCount}</b><span>exercícios hoje</span></div>
      <div class="stat st3"><b><span aria-hidden="true">📚</span> ${p.wordCount}</b><span>palavras estudadas</span></div>
      <div class="stat st4"><b><span aria-hidden="true">⭐</span> ${p.masteredCount}</b><span>palavras dominadas</span></div>
    </div>`;
  }
}
