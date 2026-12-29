// Uma lição: palavras, leitura curta, texto longo com perguntas, exercícios e escrita
class LessonView extends View {
  static TABS = [
    ["palavras", "Palavras"], ["leitura", "Leitura"], ["texto", "Texto"],
    ["exercicios", "Exercícios"], ["escrita", "Traduzir"], ["conversa", "Conversa"],
  ];

  // Palavras mostradas em grupos pequenos, pela ordem da lição
  static GROUP = 5;

  // Exercícios arrumados do mais fácil para o mais difícil
  static EXERCISE_GROUPS = [
    ["Reconhecer", ["match", "translation"], "#6FA8FF"], ["Pronúncia", ["matchIpa", "ipa"], "#C08CF0"],
    ["Nas frases", ["fill", "fillWrite"], "#3CCFB8"], ["Escrever e testar", ["write", "mixed"], "#FFB627"],
  ];

  // [ação, título, descrição, tipos de pergunta (null = todos)]
  static EXERCISES = [
    ["fill", "Frases: escolhe a palavra", "Uma frase com um espaço em branco. Escolhe a palavra certa; às vezes vês também a tradução da frase.", [Question.TYPES.FILL]],
    ["fillWrite", "Frases: escreve a palavra", "A mesma ideia, mas és tu que escreves a palavra que falta; às vezes com a tradução da frase como ajuda.", [Question.TYPES.FILL_WRITE]],
    ["match", "Ligar palavra e tradução", "Junta palavras e traduções, em inglês→português, ao contrário, ou palavra→frase.", null],
    ["matchIpa", "Ligar palavra e pronúncia", "Junta cada palavra à transcrição /…/ que mostra como se diz, ou ao contrário.", null],
    ["translation", "Escolher a tradução", "Perguntas variadas: o que significa, a palavra numa frase e a tradução de frases inteiras.", [Question.TYPES.EN_PT, Question.TYPES.PT_EN]],
    ["ipa", "Pronúncia certa", "Liga a palavra à pronúncia /…/, e também ao contrário: vês a pronúncia e escolhes a palavra.", [Question.TYPES.IPA]],
    ["write", "Escrever a palavra", "Escreves a palavra em inglês a partir da tradução ou da pronúncia /…/.", [Question.TYPES.WRITE]],
    ["mixed", "Teste misto", "Um pouco de tudo, como no teste diário.", null],
  ];

  constructor(app, theme, section) {
    super(app);
    this.theme = theme;
    this.section = section || "palavras";
    this.wordIndex = 0; // palavra mostrada no separador Palavras
    this.log = null; // exercício com as respostas abertas
    this.shown = new Set(); // frases da leitura com a tradução à vista
    this.hidePt = false; // tradução tapada, para tentares lembrar-te
    this.wordList = false; // ver todas as palavras numa lista
    // respostas às perguntas do texto: índice da pergunta → índice da opção (guardadas, para voltares a vê-las)
    this.answers = { ...(this.progress.data.storyAns[theme.id] || {}) };
    this.qi = 0; // pergunta do texto mostrada (igual ao total = resultado)
    this.storyRecorded = !!theme.story && Object.keys(this.answers).length === theme.story.questions.length;
    if (theme.story) this.qi = this.storyRecorded ? theme.story.questions.length : Math.max(0, theme.story.questions.findIndex((q, i) => this.answers[i] === undefined));
  }

  get tab() { return "temas"; }

  get dictOk() { return true; }

  render() {
    const t = this.theme;
    const body = {
      palavras: () => this.wordsSection(),
      leitura: () => this.readingSection(),
      texto: () => this.storySection(),
      exercicios: () => this.exercisesSection(),
      escrita: () => this.writingSection(),
      conversa: () => this.chatSection(),
    }[this.section]();
    return `<div><button class="linkbtn" data-action="nav" data-v="temas">← Lições</button></div>
      ${this.header()}
      ${this.steps()}
      ${body}
      ${this.stepNav()}`;
  }

  // Cabeçalho: título, progresso e o botão para terminar, tudo num só sítio
  // O progresso sobe quando acertas e mantém-se quando erras
  header() {
    const t = this.theme, p = this.progress, prog = p.lessonProgress(t.id), n = p.partsDone(t.id), total = Progress.LESSON_PARTS.length;
    const st = p.lesson(t.id), done = p.lessonComplete(t.id);
    return `<section class="panel lshead" style="--lc:${ThemesView.LEVEL_COLORS[t.level] || "var(--accent)"}">
      <div class="lshtitle"><span class="lshart">${LessonArt.svg(t)}</span><div><div class="eyebrow">Lição ${t.number}, ${CityArt.name(t.level)} (${t.level})</div><h1>${this.esc(t.pt.replace(" · ", ", "))}</h1><span class="muted" lang="en">${this.esc(t.en.replace(" · ", ", "))}</span></div></div>
      <div class="lshprog"><div class="row"><b>${prog}%</b><span class="muted">${done ? "✓ Concluído" : `${n} de ${total} partes feitas`}</span></div>
        <div class="meter" role="progressbar" aria-label="Progresso da lição" aria-valuenow="${prog}" aria-valuemin="0" aria-valuemax="100"><i style="width:${prog}%"></i></div></div>
      <div class="lshend">${st
        ? `<span><b class="lsok">✓ Palavras guardadas</b> a ${this.esc(DateUtils.format(st.studied))}. Entram no teste do dia seguinte.${done ? " Podes repetir qualquer exercício quando quiseres." : " Faz os exercícios e as perguntas do texto para a lição ficar estudada."}</span>`
        : `<span>Já estudaste as palavras e leste o texto? As ${t.size} palavras entram no teste de amanhã.</span><button class="btn small" data-action="finish">Terminei a lição</button>`}</div></section>`;
  }

  exercisesDone() {
    return LessonView.EXERCISES.filter(([k]) => this.progress.partResult(this.theme.id, LessonView.PART[k])).length;
  }

  // O que falta em cada passo: [texto pequeno, estado]
  stepInfo(k) {
    const t = this.theme, saved = this.progress.lesson(t.id) ? "done" : "";
    if (k === "palavras") return [`${t.size} palavras`, saved];
    if (k === "leitura") return [`${t.text.length} frases`, saved];
    if (k === "texto") {
      const total = t.story.questions.length, n = Object.keys(this.answers).length;
      return [n ? `${n} de ${total} respostas` : `${total} perguntas`, n >= total ? "done" : n ? "doing" : ""];
    }
    if (k === "exercicios") {
      const total = LessonView.EXERCISES.length, n = this.exercisesDone();
      return [`${n} de ${total} feitos`, n === total ? "done" : n ? "doing" : ""];
    }
    if (k === "conversa") return [`${this.chat.turns.length} respostas`, this.progress.data.adv[ChatView.key(this.chat)] ? "done" : ""];
    return [`${this.app.sentences.count(t.id)} frases`, ""];
  }

  // Os passos da lição como paragens de uma linha
  steps() {
    return `<div class="lsteps" style="--lc:${ThemesView.LEVEL_COLORS[this.theme.level] || "var(--accent)"}">${this.tabs().map(([k, label], i) => {
      const [sub, state] = this.stepInfo(k);
      return `<button class="lstep ${state}" data-action="section" data-v="${k}" aria-pressed="${this.section === k}"><i aria-hidden="true">${state === "done" ? "✓" : i + 1}</i><b>${label}</b><small>${sub}</small></button>`;
    }).join("")}</div>`;
  }

  // Fundo de cada passo: anterior e seguinte. O seguinte só fica em destaque quando este passo está feito
  stepNav() {
    const tabs = this.tabs(), i = tabs.findIndex(([k]) => k === this.section), prev = tabs[i - 1], next = tabs[i + 1];
    const ready = this.section === "leitura" || this.stepInfo(this.section)[1] === "done" || (this.section === "palavras" && this.wordIndex >= this.theme.size - 1);
    const btn = (t, text, cls) => `<button class="btn ${cls}" data-action="section" data-v="${t[0]}" data-top="1">${text}</button>`;
    return `<div class="lsnav">${prev ? btn(prev, `← ${prev[1]}`, "ghost") : "<span></span>"}${next ? btn(next, `${next[1]} →`, ready ? "" : "ghost")
      : `<button class="btn ghost" data-action="nav" data-v="hoje">Ir para Hoje</button>`}</div>`;
  }

  // Conversa ligada ao tema (só algumas lições têm)
  get chat() { return ChatView.ofTheme(this.theme.id); }

  chatSection() {
    const c = this.chat, r = this.progress.data.adv[ChatView.key(c)];
    return `<section class="panel lswrite"><div class="lswtext"><h2>${this.esc(c.title)}</h2><p>${this.esc(c.intro)}</p>
        <div class="phchips"><span>${c.turns.length} respostas tuas</span>${r ? `<span>Melhor: ${r.best}%</span>` : ""}</div>
        <button class="btn" data-action="chat" data-v="${c.id}" data-theme="${this.theme.id}">${r ? "Falar outra vez" : `Falar com ${this.esc(c.who)}`}</button></div>
      <div class="lschat" aria-hidden="true">${ChatArt.still(c)}<span class="scquote">${this.esc(c.turns[0][0])}</span></div></section>`;
  }

  // Primeiro exercício por fazer, pela ordem dos grupos
  nextExercise() {
    return LessonView.EXERCISE_GROUPS.flatMap(g => g[1]).find(k => !this.progress.partResult(this.theme.id, LessonView.PART[k]));
  }

  // Sem leitura curta (níveis B1 a C2) ou sem texto, o separador não aparece
  tabs() {
    return LessonView.TABS.filter(([k]) => (k !== "leitura" || this.theme.text.length) && (k !== "texto" || this.theme.story) && (k !== "conversa" || this.chat));
  }

  wordEntry(w, i) {
    return `<article class="entry"><span class="num">${i + 1}</span><div class="body">
        <div class="hw"><h3>${this.esc(w.en)}</h3><span class="ipa">/${this.esc(w.ipa)}/</span><span class="pos">${this.esc(w.pos)}</span></div>
        ${View.reveal(`<div class="pt">${this.esc(w.pt)}</div>
        <div class="ex">${this.esc(w.exEn)}<br><i>${this.esc(w.exPt)}</i></div>
        ${this.cambridgeLink(w)}`, this.hidePt)}
      </div></article>`;
  }

  // Grupos de palavras: [[primeira, última], …]. Se sobrar só uma palavra, junta-se ao grupo anterior
  wordGroups() {
    const n = this.theme.size, g = LessonView.GROUP, out = [];
    for (let i = 0; i < n; i += g) out.push([i, Math.min(n, i + g) - 1]);
    if (out.length > 1 && out.at(-1)[0] === out.at(-1)[1]) { out.pop(); out.at(-1)[1] = n - 1; }
    return out;
  }

  // Uma palavra de cada vez, em grupos: setas do ecrã ou do teclado (← →) para passar à anterior ou à seguinte
  wordsSection() {
    const words = this.theme.words, n = words.length, groups = this.wordGroups();
    const tools = `<div class="lstools"><div class="lsseg"><button data-action="wordlist" data-v="0" aria-pressed="${!this.wordList}">Uma a uma</button><button data-action="wordlist" data-v="1" aria-pressed="${this.wordList}">Lista</button></div>
      <button class="btn ghost small" data-action="toggleHide">${this.hidePt ? "Mostrar as traduções" : "Tapar as traduções"}</button></div>`;
    const intro = `<p class="muted lshint">Lê cada palavra em voz alta duas ou três vezes. A transcrição /…/ mostra como se diz. Para ouvir a pronúncia, abre o link do Cambridge.${this.wordList ? "" : " Podes usar as setas ← → do teclado."}</p>`;
    if (this.wordList) {
      return `${tools}${groups.map(([a, b], g) => `<section class="lsgroup"><h2>Grupo ${g + 1} <small>palavras ${a + 1} a ${b + 1}</small></h2>
        <div class="entries ${b - a === 5 ? "six" : ""}">${words.slice(a, b + 1).map((w, k) => this.wordEntry(w, a + k)).join("")}</div></section>`).join("")}${intro}`;
    }
    const i = Math.min(this.wordIndex, n - 1), g = groups.findIndex(([, b]) => i <= b), [a, b] = groups[g];
    return `${tools}
      <div class="lsgroups" role="group" aria-label="Grupos de palavras">${groups.map(([x, y], k) => `<button data-action="wgo" data-v="${x}" aria-pressed="${k === g}" aria-label="Grupo ${k + 1}, palavras ${x + 1} a ${y + 1}">${x + 1}–${y + 1}</button>`).join("")}</div>
      <div class="lswords"><div class="lschips">${words.slice(a, b + 1).map((w, k) => `<button data-action="wgo" data-v="${a + k}" aria-pressed="${a + k === i}">${this.esc(w.en)}</button>`).join("")}</div>
      <div class="lsmain"><div class="entries wordone">${this.wordEntry(words[i], i)}</div>
        <div class="wordnav"><button class="btn ghost" data-action="wprev" aria-label="Palavra anterior" ${i === 0 ? "disabled" : ""}>←</button>
          <span class="muted">${i + 1} de ${n}</span>
          <button class="btn" data-action="wnext" aria-label="Palavra seguinte" ${i === n - 1 ? "disabled" : ""}>→</button></div></div></div>
      ${intro}`;
  }

  moveWord(d) {
    const i = Math.max(0, Math.min(this.theme.words.length - 1, this.wordIndex + d));
    if (i === this.wordIndex) return;
    this.wordIndex = i;
    this.app.render();
  }

  onKey(e) {
    if (this.section === "texto" && this.theme.story) {
      const k = e.key, n = Number(k), qs = this.theme.story.questions;
      if (k === "ArrowRight" || (k === "Enter" && e.target.tagName !== "BUTTON" && this.answers[this.qi] !== undefined)) this.onAction("qnext");
      else if (k === "ArrowLeft") this.onAction("qprev");
      else if (n >= 1 && n <= 4 && this.qi < qs.length && this.answers[this.qi] === undefined && qs[this.qi].options[n - 1] !== undefined) {
        this.onAction("storyPick", String(n - 1), { dataset: { q: String(this.qi) } });
      }
      return;
    }
    if (this.section !== "palavras" || this.wordList) return;
    if (e.key === "ArrowRight") { this.moveWord(1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { this.moveWord(-1); e.preventDefault(); }
  }

  readingSection() {
    const text = this.theme.text, all = this.shown.size === text.length;
    return `<div class="lstools"><p class="muted lshint">Lê primeiro sem tradução. Se não souberes uma palavra, procura-a no <button class="linkbtn" data-action="nav" data-v="dicionario">Dicionário</button>.</p>
        <button class="btn ghost small" data-action="toggleTranslation">${all ? "Esconder" : "Mostrar"} tradução</button></div>
      <ol class="lsread">${text.map((s, i) => `<li><i aria-hidden="true">${i + 1}</i><p>${Sentence.render(s.en, this.theme)}</p>
        <button data-action="showLine" data-v="${i}" aria-expanded="${this.shown.has(i)}">${this.shown.has(i) ? this.esc(s.pt) : "Ver tradução"}</button></li>`).join("")}</ol>`;
  }

  // Texto longo (200-300 palavras) e perguntas de escolha múltipla
  storySection() {
    const s = this.theme.story;
    const words = s.paragraphs.join(" ").split(/\s+/).length;
    return `<p class="muted lshint">Lê o texto com calma. Se não souberes uma palavra, procura-a no <button class="linkbtn" data-action="nav" data-v="dicionario">Dicionário</button>. Depois responde às perguntas.</p>
      <div class="lstext ${this.qi >= s.questions.length ? "over" : ""}"><div class="panel reading"><div class="eyebrow">Texto · ${words} palavras</div><h2>${this.esc(s.title)}</h2>
        ${s.paragraphs.map(p => `<p class="sentence">${Sentence.render(p, this.theme)}</p>`).join("")}</div>
      ${this.stepper(s.questions, this.answers, this.qi, "storyPick", "storyAgain")}</div>`;
  }

  // Id da parte de cada exercício (o mesmo que usa addTest)
  static PART = { fill: "fill", fillWrite: "fill-write", match: "match-pt", matchIpa: "match-ipa", translation: "en-pt+pt-en", ipa: "ipa", write: "write", mixed: "all" };

  exercisesSection() {
    const result = k => this.progress.partResult(this.theme.id, LessonView.PART[k]);
    const next = this.nextExercise();
    const item = k => {
      const [, title, desc] = LessonView.EXERCISES.find(e => e[0] === k), r = result(k);
      const top = `<span class="extop" aria-hidden="true">${this.sample(k)}</span>`;
      if (!r) return `<article class="extile ${k === next ? "next" : ""}">${top}<h3>${title}</h3><p>${desc}</p>
        <div class="exfoot"><button class="btn ${k === next ? "" : "ghost"}" data-action="exercise" data-v="${k}" aria-label="Começar: ${title}">Começar</button></div></article>`;
      const pct = Math.round(r.score / r.total * 100);
      if (this.confirming === k) return `<article class="extile done">${top}<h3>${title}</h3><p>Tens a certeza? Vais fazer só este exercício de novo e o resultado guardado será substituído.</p>
        <div class="exfoot"><button class="btn small" data-action="exercise" data-v="${k}">Sim, repetir</button><button class="btn ghost small" data-action="redoNo">Cancelar</button></div></article>`;
      const errs = r.log === null && r.total ? ` · ${r.total - r.score} erro${r.total - r.score === 1 ? "" : "s"} nas ligações` : pct >= 85 ? " · feito!" : "";
      return `<article class="extile done ${Progress.band(pct)}">${top}<h3>${title}</h3>
        <div class="exres"><b>${pct}%</b><span>${r.score} de ${r.total} respostas certas${errs}</span></div>
        <div class="exfoot"><button class="btn ghost small" data-action="redoAsk" data-v="${k}">Tentar de novo</button>${r.log?.length ? `<button class="linkbtn" data-action="exlog" data-v="${k}" aria-expanded="${this.log === k}">${this.log === k ? "Fechar respostas" : "Ver respostas"}</button>` : ""}</div></article>`;
    };
    // Respostas do exercício escolhido: num painel largo por baixo, para os cartões ficarem todos do mesmo tamanho
    const log = this.log && result(this.log)?.log;
    const mine = log?.length ? `<section class="panel exlog"><div class="lstools"><h2>As minhas respostas · ${LessonView.EXERCISES.find(e => e[0] === this.log)[1]}</h2><button class="btn ghost small" data-action="exlog" data-v="${this.log}">Fechar</button></div>
      <div class="anscols">${log.map(([q, given, right, ok]) =>
        `<div class="ans ${ok ? "ok" : "no"}"><span>${ok ? "✓" : "✗"} ${this.esc(q)}</span><span class="muted">${ok ? this.esc(given) : `${this.esc(given)} → <strong>${this.esc(right)}</strong>`}</span></div>`).join("")}</div></section>` : "";
    return `<p class="muted lshint">Faz os exercícios pela ordem ou escolhe um. Contam como treino, não mexem no teste de amanhã. O resultado de cada um fica guardado até carregares em “Tentar de novo”.</p>
      <div class="exgroups">${LessonView.EXERCISE_GROUPS.map(([name, ks, color], i) => `<section class="exgroup" style="--gc:${color}"><h2><i aria-hidden="true">${i + 1}</i>${name}</h2>${ks.map(item).join("")}</section>`).join("")}</div>${mine}`;
  }

  // Amostra de cada exercício, com palavras da própria lição
  sample(k) {
    const e = x => this.esc(x), words = this.theme.words, short = [...words].sort((a, b) => a.en.length + a.pt.length - b.en.length - b.pt.length);
    const a = short[0], b = short[1], gap = "<u></u>";
    const f = words.filter(w => this.theme.hasInExample(w)).sort((x, y) => x.exEn.length - y.exEn.length);
    const blank = w => w ? Sentence.render(w.exEn, this.theme, w.key) : gap;
    return {
      match: `<b>${e(a.en)}</b><em>↔</em><b>${e(a.pt)}</b>`, translation: `<b>${e(b.en)}</b><em>=</em><b>?</b>`,
      matchIpa: `<b>${e(a.en)}</b><em>↔</em><b class="ipa">/${e(a.ipa)}/</b>`, ipa: `<b class="ipa">/${e(b.ipa)}/</b><em>=</em><b>?</b>`,
      fill: `<span>${blank(f[0])}</span>`, fillWrite: `<span>${blank(f[1])}</span>`,
      write: `<b>${e(b.pt)}</b><em>→</em>${gap}`, mixed: `<b>Aa</b><em>+</em><b class="ipa">/ə/</b><em>+</em><b>?</b>`,
    }[k];
  }

  writingSection() {
    const ex = [...this.theme.words].sort((a, b) => a.exPt.length - b.exPt.length).slice(0, 3);
    return `<section class="panel lswrite"><div class="lswtext"><h2>Traduzir frases</h2>
        <p>Treino de 10 frases em português para escreveres em inglês. Ganhas pontos, e o treino fica no registo da semana.</p>
        <div class="phchips"><span>Este tema tem ${this.app.sentences.count(this.theme.id)} frases</span><span>10 por treino</span></div>
        <button class="btn" data-action="translate" data-v="${this.theme.id}">Treinar este tema</button></div>
      <div class="lswdemo" aria-hidden="true">${ex.map(w => `<div><b>${this.esc(w.exPt)}</b><span>Em inglês: <u></u></span></div>`).join("")}</div></section>`;
  }

  pickAnswer(index, option) {
    if (this.answers[index] !== undefined) return;
    this.answers[index] = option;
    this.progress.data.storyAns[this.theme.id] = { ...this.answers };
    const story = this.theme.story;
    this.progress.recordError({ kind: "r", ref: `${this.theme.id}:${index}` }, option === story.questions[index].answer);
    this.app.save();
    if (!this.storyRecorded && Object.keys(this.answers).length === story.questions.length) {
      const score = story.questions.filter((q, i) => this.answers[i] === q.answer).length;
      this.progress.addTest(score, story.questions.length, true, `${this.theme.id}:story`);
      this.app.save();
      this.storyRecorded = true;
    }
  }

  onAction(action, value, el) {
    switch (action) {
      case "section":
        this.section = value;
        this.app.render();
        if (el?.dataset.top) window.scrollTo(0, 0);
        return true;
      case "wprev":
        this.moveWord(-1);
        return true;
      case "wnext":
        this.moveWord(1);
        return true;
      case "wgo":
        this.wordIndex = Number(value);
        this.app.render();
        return true;
      case "wordlist":
        this.wordList = value === "1";
        this.app.render();
        return true;
      case "toggleHide":
        this.hidePt = !this.hidePt;
        this.app.render();
        return true;
      case "toggleTranslation":
        this.shown = new Set(this.shown.size === this.theme.text.length ? [] : this.theme.text.keys());
        this.app.render();
        return true;
      case "showLine": {
        const i = Number(value);
        if (!this.shown.delete(i)) this.shown.add(i);
        this.app.render();
        return true;
      }
      case "exlog":
        this.log = this.log === value ? null : value;
        this.app.render();
        if (this.log) this.app.main.querySelector(".exlog")?.scrollIntoView({ block: "nearest" });
        return true;
      case "storyPick":
        this.pickAnswer(Number(el.dataset.q), Number(value));
        this.app.render();
        return true;
      case "qprev":
      case "qnext": {
        const qs = this.theme.story.questions;
        const n = this.stepIndex(this.qi, action === "qnext" ? 1 : -1, qs.length, this.answers[this.qi] !== undefined);
        if (n !== null) { this.qi = n; this.app.render(); }
        return true;
      }
      case "storyAgain":
        this.answers = {};
        this.qi = 0;
        delete this.progress.data.storyAns[this.theme.id];
        this.app.save();
        this.storyRecorded = false;
        this.app.render();
        window.scrollTo(0, 0);
        return true;
      case "redoAsk":
        this.confirming = value;
        this.app.render();
        return true;
      case "redoNo":
        this.confirming = null;
        this.app.render();
        return true;
      case "exercise": {
        this.confirming = null;
        if (value === "match" || value === "matchIpa") {
          this.app.show(new MatchView(this.app, this.theme, value === "matchIpa" ? "ipa" : "pt"));
          return true;
        }
        const ex = LessonView.EXERCISES.find(e => e[0] === value);
        this.app.startQuiz(this.theme.words.map(w => w.key), true, ex[3], this.theme);
        return true;
      }
      case "finish":
        this.progress.finishLesson(this.theme);
        this.app.save();
        this.app.toast.show("Lição terminada! As palavras entram no teste de amanhã.");
        this.app.render();
        return true;
    }
    return false;
  }
}
