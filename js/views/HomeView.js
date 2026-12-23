// Ecrã inicial: a viagem do dia, o calendário e a meta; a lista de tarefas, o mapa e as palavras abrem-se à parte
class HomeView extends View {
  get tab() { return "hoje"; }

  static open = null; // o que está aberto em baixo: "lista", "mapa", "palavras" ou nada

  // À vista só a viagem, o treino e a meta; o resto abre-se com os botões de baixo
  render() {
    const open = HomeView.open;
    this.map = open === "mapa" ? new MetroMap(this.app) : null;
    return `${this.heroCard()}
      ${this.app.trip.banner()}
      ${this.app.trip.done ? RunView.banner(this.app) : ""}
      <div class="hcols">${this.trainCard()}${this.goalCard()}</div>
      ${this.quickRow()}
      <div id="hmore">${open === "lista" ? this.board() : open === "mapa" ? `<div id="metro">${this.map.render()}</div>` : open === "palavras" ? this.wordsOfMomentCard() : ""}</div>
      ${this.backupReminder()}`;
  }

  // Próxima lição, próximo boss e os botões que abrem o resto
  quickRow() {
    const p = this.progress, C = ThemesView.LEVEL_COLORS, next = p.nextTheme(this.dict), out = [];
    const btn = (color, title, info, attrs) => `<button class="hq" style="--lc:${color}" ${attrs}><b>${this.esc(title)}</b><small>${this.esc(info)}</small></button>`;
    const toggle = (id, color, title, info) => btn(color, title, info, `data-action="hopen" data-v="${id}" aria-expanded="${HomeView.open === id}"`);
    if (next) out.push(btn(C[next.level], next.pt, `Próxima lição, ${next.size} palavras`, `data-action="open" data-v="${next.id}"`));
    const foe = MiniExam.next(this.app.examContext());
    if (foe) {
      const left = foe.required - foe.lessonsDone, boss = BossArt.get(foe.boss);
      out.push(btn(boss.color, boss.name, foe.ready ? `${foe.title}: pronto para lutar` : `${foe.title}: ${left === 1 ? "falta 1 lição" : `faltam ${left} lições`}`, `data-action="gexam" data-v="${foe.id}"`));
    }
    out.push(toggle("lista", "#FFB627", "Mais para hoje", `${this.departures().length} coisas para fazer`), toggle("mapa", "#4C93FF", "Mapa das lições", "Todas as estações"));
    if (DailyFun.wordsOfMoment(this.app).length) out.push(toggle("palavras", "#F062B0", "Palavras do momento", "Mudam de vez em quando"));
    return `<div class="hquick">${out.join("")}</div>`;
  }

  /* ----- painel de partidas: cada linha é uma coisa para fazer hoje, pela ordem que mais ajuda ----- */

  // [cor, título, detalhe, estado, ação, valor]
  departures() {
    const p = this.progress, rows = [], C = ThemesView.LEVEL_COLORS;
    const errors = new ErrorReview(p, this.dict, this.app.grammar, this.app.texts).items.length;
    if (errors) rows.push(["#F4656A", "Rever erros", `${errors} por corrigir`, "", "nav", "teste"]);
    const due = p.dueKeys(this.dict).length;
    if (due) rows.push(["#3DBE7F", "Teste de hoje", `${due} palavra${due > 1 ? "s" : ""}`, "", "startTest", ""]);
    const done = p.studiedToday(this.dict).at(-1), next = p.nextTheme(this.dict);
    if (done) rows.push([C[done.level], done.pt, `Lição ${done.number}`, "Feita", "open", done.id]);
    if (next) rows.push([C[next.level], next.pt, `Lição ${next.number}, ${next.size} palavras`, done ? "Extra" : "", "open", next.id]);
    this.dueGrammar().slice(0, 2).forEach(l => rows.push(["#8C8DF5", l.pt, "Rever gramática", "", "planGrammar", l.id]));
    const foe = MiniExam.next(this.app.examContext());
    if (foe?.ready) rows.push([C[foe.level], `Lutar com ${BossArt.get(foe.boss).name}`, foe.title, "", "gexam", foe.id]);
    const best = p.data.daily?.date === DateUtils.today() ? p.data.daily.best : null;
    rows.push(["#1FBFAA", DailyFun.todaysChallenge()[1], "Desafio do dia", best != null ? `${best}%` : "+8 XP", "dchallenge", ""]);
    const story = StoryView.nextUnread(this.app);
    if (story) rows.push(["#F062B0", story.chapter.title, `História, ${story.city.city}`, "", "storyopen", story.chapter.id]);
    const text = this.suggestedText();
    if (text) rows.push([C[text.level], text.title, `Texto ${text.level}`, "", "planText", text.id]);
    const last = this.dict.themes.filter(t => p.lesson(t.id))
      .sort((a, b) => p.lesson(b.id).studied.localeCompare(p.lesson(a.id).studied))[0];
    if (last) rows.push(["#B27BEB", "Traduzir 10 frases", last.pt, "", "translate", last.id]);
    // Com a viagem do dia feita, a primeira que falta é a próxima partida (antes disso, a viagem é que está em destaque)
    const first = rows.find(r => r[3] !== "Feita");
    if (first && this.app.trip.done) first[3] = "Agora";
    return rows;
  }

  board() {
    return `<section class="board" aria-label="Para hoje"><div class="bhead"><span>Para hoje</span><time id="bclock">${this.clock()}</time></div>
      <div class="brows">${this.departures().map(([c, title, info, st, act, v], i) =>
        `<button class="brow ${st === "Agora" ? "now" : ""}" style="--lc:${c};--i:${i}" data-action="${act}" data-v="${this.esc(v)}"><i class="bline"></i><span class="btitle">${this.esc(title)}</span><span class="binfo">${this.esc(info)}</span><span class="bst">${this.esc(st)}</span></button>`).join("")}</div>
      <button class="bticker" data-action="ticker" aria-label="Outra frase"><span id="bphrase">${this.tickerHtml()}</span></button></section>`;
  }

  clock() {
    return new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
  }

  // Uma frase inglesa do teu nível, com a tradução
  tickerHtml() {
    const level = this.progress.currentTheme(this.dict)?.level, all = PhrasesView.loose().filter(x => x.en.length < 60);
    const mine = all.filter(x => x.level === level), f = Utils.pick(mine.length ? mine : all);
    return `<b>${this.esc(f.en)}</b><small>${this.esc(f.pt)}</small>`;
  }

  nextPhrase() {
    const el = document.getElementById("bphrase");
    if (!el) return;
    el.innerHTML = this.tickerHtml();
    Fx.enter([el], 0, 10);
  }

  // Lembrete discreto: sem cópia de segurança há 7 dias (ou nunca, depois de começares a estudar)
  backupReminder() {
    const p = this.progress, last = p.data.backupAt;
    if (!p.wordCount || (last && DateUtils.addDays(last, 7) > DateUtils.today())) return "";
    return `<section class="panel"><div class="eyebrow">Cópia de segurança</div>
      <p class="muted" style="margin:0">${last ? `A última cópia foi a ${this.esc(DateUtils.format(last))}.` : "Ainda não guardaste nenhuma cópia."} Guarda o progresso num ficheiro, para não o perderes se o navegador limpar os dados.</p>
      <div class="row"><button class="btn small" data-action="nav" data-v="progresso">Fazer cópia agora</button></div></section>`;
  }

  // Cabeçalho: saudação conforme a hora e o nível com a barra de XP
  heroCard() {
    const p = this.progress, h = new Date().getHours();
    const hello = h < 6 ? "Boa noite" : h < 13 ? "Bom dia" : h < 20 ? "Boa tarde" : "Boa noite";
    const lv = p.level, from = Progress.xpFor(lv), to = Progress.xpFor(lv + 1);
    const pct = Math.round((p.xp - from) / (to - from) * 100);
    return `<div class="hhead"><div><h1>${hello}</h1><p class="muted">${this.esc(DateUtils.format(DateUtils.today()))}</p></div>
      <button class="hhlevel" data-action="nav" data-v="progresso"><span class="hhrank">Nível ${lv}, ${this.esc(Rank.title(lv))}</span><span class="hhxp">faltam ${to - p.xp} XP</span>
        <span class="bar"><i style="width:${pct}%"></i></span></button></div>`;
  }

  // Meta diária: a roleta decide quantos exercícios são precisos para a sequência subir hoje
  goalCard() {
    const p = this.progress;
    const rules = `<details class="hrules"><summary>O que conta para a meta?</summary><span class="muted" style="font-size:.85rem">Contam os exercícios de cada lição (frases, ligar, escolher a tradução, pronúncia, escrever e teste misto), as perguntas de um texto, cada jogo que acabas, as lições de gramática, o desafio do dia, os desafios de 60 segundos, os cartões, as conversas, a revisão dos erros e as traduções. Ler as palavras e o mini-texto não conta. Cada um só conta uma vez por dia.</span></details>`;
    if (!p.spun) {
      return `<section class="panel goalp"><div class="eyebrow">Meta de hoje</div>
        <h2>Roda a roleta!</h2>
        <p class="muted" style="margin:0">A sorte decide quantos exercícios tens de fazer hoje (de 2 a 10) para a sequência subir.${p.todayCount ? ` Os ${p.todayCount} que já fizeste hoje contam.` : ""}</p>
        ${this.wheel()}
        <div class="row" style="justify-content:center"><button class="btn" data-action="spin">Rodar</button></div>${rules}</section>`;
    }
    const pct = Math.min(100, Math.round(p.todayCount / p.goal * 100));
    const left = p.goal - p.todayCount;
    const msg = p.goalMet
      ? `Meta cumprida! Hoje a tua sequência subiu para ${p.streak()} dia${p.streak() === 1 ? "" : "s"}.`
      : `Faltam ${left} exercício${left === 1 ? "" : "s"} para a sequência subir hoje.`;
    return `<section class="panel hgoal ${p.goalMet ? "met" : ""}"><div class="hring" style="--p:${pct}"><b>${Math.min(p.todayCount, p.goal)}<small>/${p.goal}</small></b></div>
      <div class="hgtext"><div class="eyebrow">Meta de hoje</div>
        <h2 style="margin:0">${p.goalMet ? "Meta cumprida!" : `${Math.min(p.todayCount, p.goal)} de ${p.goal} exercícios`}</h2>
        <p class="muted" style="margin:0">${msg}</p>${rules}</div></section>`;
  }

  // Roleta com os números de 2 a 10; o ponteiro está no topo
  wheel() {
    const n = Progress.GOAL_MAX - Progress.GOAL_MIN + 1, seg = 360 / n;
    const colors = ["#4C93FF", "#F062B0", "#FFB627"]; // 9 fatias: três voltas às três cores
    const stops = Array.from({ length: n }, (_, i) => `${colors[i % 3]} ${i * seg}deg ${(i + 1) * seg}deg`).join(",");
    const labels = Array.from({ length: n }, (_, i) =>
      `<span class="wl" style="transform:rotate(${(i + 0.5) * seg}deg) translateY(-92px)">${Progress.GOAL_MIN + i}</span>`).join("");
    return `<div class="wheelbox"><div class="wpointer"></div><div class="wheel" id="wheel" style="background:conic-gradient(${stops})">${labels}</div></div>`;
  }

  spinWheel() {
    if (this.spinning) return;
    this.spinning = true;
    const goal = this.progress.spin();
    this.app.save();
    const seg = 360 / (Progress.GOAL_MAX - Progress.GOAL_MIN + 1);
    const turn = 360 * 5 - (goal - Progress.GOAL_MIN + 0.5) * seg;
    const el = document.getElementById("wheel");
    if (!el) { this.spinning = false; return this.app.render(); }
    el.style.transform = `rotate(${turn}deg)`;
    setTimeout(() => {
      this.spinning = false;
      if (this.app.view === this) this.app.render();
    }, 4200);
  }

  dueGrammar() {
    const ids = this.progress.grammarDue(this.app.grammar);
    return this.app.grammar.filter(l => ids.includes(l.id));
  }

  // Primeiro texto por fazer, do nível da última lição estudada (ou do mais baixo que falte)
  suggestedText() {
    const todo = this.app.texts.filter(t => this.progress.data.texts[t.id] == null);
    if (!todo.length) return null;
    const last = this.dict.themes.filter(t => this.progress.lesson(t.id))
      .sort((a, b) => this.progress.lesson(b.id).studied.localeCompare(this.progress.lesson(a.id).studied))[0];
    return todo.find(t => t.level === last?.level) || todo[0];
  }

  /* ----- mascote, palavras do momento, desafio do dia e resumo da semana ----- */

  wordsOfMomentCard() {
    const html = this.wordsOfMomentHtml();
    return html ? `<section class="panel wod" id="wod">${html}</section>` : "";
  }

  wordsOfMomentHtml() {
    const words = DailyFun.wordsOfMoment(this.app);
    if (!words.length) return "";
    const item = w => {
      const e = DailyFun.examples(this.app, w)[0];
      return `<div class="wodword"><div class="hw"><h2>${this.esc(w.en)}</h2><span class="ipa">/${this.esc(w.ipa)}/</span><span class="pos">${this.esc(w.pos)}</span></div>
        ${View.reveal(`<div class="pt" style="font-weight:700">${this.esc(w.pt)}</div>
        <div class="ex">${this.esc(e.en)}${e.pt ? `<br><i>${this.esc(e.pt)}</i>` : ""}</div>${this.cambridgeLink(w)}`)}</div>`;
    };
    return `<div class="row" style="justify-content:space-between"><h2>Palavras do momento</h2><span class="muted wodtime">novas em <b id="wodleft">${this.momentLeftText()}</b></span></div><div class="wodgrid">${words.map(item).join("")}</div>`;
  }

  momentLeftText() {
    const s = Math.ceil(DailyFun.momentLeft() / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  // Calendário e sequências
  trainCard() {
    return `<section class="panel traincard"><h2>O teu treino</h2><div class="traincols"><div id="traincal">${Calendar.html(this.progress)}</div>
      <div class="strks">${Calendar.streaks(this.progress)}</div></div></section>`;
  }

  onAction(action, value) {
    switch (action) {
      case "hopen":
        HomeView.open = HomeView.open === value ? null : value;
        this.app.render();
        if (HomeView.open) document.getElementById("hmore").scrollIntoView({ block: "nearest", behavior: Fx.motion ? "smooth" : "auto" });
        return true;
      case "storyopen":
        this.app.show(new StoryView(this.app, value));
        return true;
      case "dchallenge":
        this.app.show(new GrammarQuizView(this.app, new GrammarQuiz(DailyFun.challengeLesson(this.app))));
        return true;
      case "spin":
        this.spinWheel();
        return true;
      case "planGrammar":
        this.app.show(new GrammarQuizView(this.app, new GrammarQuiz(this.app.grammar.find(l => l.id === value))));
        return true;
      case "ticker":
        this.nextPhrase();
        return true;
      case "planText":
        this.app.show(new TextsView(this.app, null, this.app.texts.find(t => t.id === value)));
        return true;
    }
    return false;
  }

  afterRender() {
    this.watchMoment();
    this.map?.mount(document.querySelector("#metro .metro"));
    clearInterval(this.boardTimer);
    this.boardTimer = setInterval(() => {
      const el = document.getElementById("bclock");
      if (!el || this.app.view !== this) return clearInterval(this.boardTimer); // o utilizador mudou de ecrã
      el.textContent = this.clock();
      this.nextPhrase();
    }, 9000);
  }

  // Contagem decrescente das palavras do momento; quando chega a zero, troca as palavras sem refazer o ecrã
  watchMoment() {
    clearInterval(this.momentTimer);
    if (!document.getElementById("wod")) return;
    let moment = DailyFun.moment();
    this.momentTimer = setInterval(() => {
      const box = document.getElementById("wod");
      if (!box || this.app.view !== this) return clearInterval(this.momentTimer); // o utilizador mudou de ecrã
      if (DailyFun.moment() !== moment) {
        moment = DailyFun.moment();
        box.innerHTML = this.wordsOfMomentHtml();
        box.classList.remove("fresh");
        void box.offsetWidth; // recomeça a animação
        box.classList.add("fresh");
      } else document.getElementById("wodleft").textContent = this.momentLeftText();
    }, 1000);
  }
}
