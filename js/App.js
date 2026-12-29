// Controlador principal: guarda o estado, troca de ecrã e distribui os cliques
class App {
  static STORAGE_KEY = "ingles-diario-v1";

  constructor() {
    this.storage = new Storage(App.STORAGE_KEY);
    this.dict = new Dictionary(THEMES, GLOSSARY);
    this.sentences = new SentenceBank(this.dict);
    this.ipa = new SentenceIpa(this.dict);
    this.grammar = GRAMMAR.map(g => new GrammarLesson(g));
    this.texts = TEXTS.map(t => new PracticalText(t));
    this.progress = new Progress(this.recover(this.storage.loadLocal()));
    this.toast = new Toast(document.getElementById("toast"));
    this.nav = new NavBar(this);
    this.dictDrawer = new DictDrawer(this);
    this.main = document.getElementById("app");
    this.trip = new DailyTrip(this);
    this.view = new HomeView(this);
    this.seenCount = this.progress.todayCount; // exercícios de hoje já mostrados no contador
    this.seenDay = DateUtils.today();
    this.seenProgress = this.progress;
    this.seenXp = this.progress.xp; // XP já mostrado no ecrã
    this.doneLessons = new Set(this.completedLessons());
  }

  // Se existir o ficheiro progresso-recuperado.js e este navegador ainda não tiver palavras estudadas, usa essa cópia.
  // Só acontece uma vez: depois disso manda sempre o que está guardado, mesmo que se apague o progresso
  recover(local) {
    const copy = window.RECOVERED_PROGRESS, flag = "englishupp-recuperado";
    try {
      if (!copy || localStorage.getItem(flag) || Object.keys(local?.words || {}).length) return local;
      if (local) localStorage.setItem(`${App.STORAGE_KEY}-antes`, JSON.stringify(local));
      localStorage.setItem(App.STORAGE_KEY, JSON.stringify(copy));
      localStorage.setItem(flag, DateUtils.today());
      return copy;
    } catch (e) {
      return local;
    }
  }

  // Lições com as 9 partes feitas; a festa só aparece para as que passam a concluídas agora
  completedLessons() {
    return this.dict.themes.filter(t => this.progress.lessonComplete(t.id)).map(t => t.id);
  }

  start() {
    document.addEventListener("click", e => this.handleClick(e));
    document.addEventListener("submit", e => this.handleSubmit(e));
    document.addEventListener("pointerdown", e => { Fx.pointer = { x: e.clientX, y: e.clientY }; }, true);
    document.addEventListener("keydown", e => {
      Fx.quiet = !/^[0-9a-z]$/i.test(e.key); // Enter e setas só navegam; números e letras respondem
      Fx.pointer = null;
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      this.view.onKey(e);
    });
    let fitting = 0;
    addEventListener("resize", () => { cancelAnimationFrame(fitting); fitting = requestAnimationFrame(Hub.fit); });
    this.render();
    Reminder.check(this);
    setInterval(() => Reminder.check(this), 60000);
    this.storage.connectRemote(this.progress.toJSON()).then(remote => {
      if (remote) {
        this.progress = new Progress(remote);
        this.seenXp = this.progress.xp;
        this.doneLessons = new Set(this.completedLessons());
      }
      this.render();
    });
  }

  render() {
    Fx.before(this);
    const last = this.shown;
    this.nav.render();
    document.body.classList.toggle("focus", !!this.view.focus); // exercícios: sem menu à volta
    this.main.innerHTML = this.trip.bar() + this.view.render();
    this.view.afterRender();
    Hub.sync(this);
    Hub.fit();
    this.shown = this.view;
    Fx.after(this, last);
    this.dictDrawer?.sync(this.view);
  }

  show(view) {
    this.view = view;
    this.render();
    window.scrollTo(0, 0);
  }

  go(name) {
    this.trip.on = false; // mudou de secção: a viagem espera no ecrã Hoje
    const views = {
      hoje: () => new HomeView(this),
      jogo: () => new GameView(this),
      escape: () => new EscapeView(this),
      temas: () => new ThemesView(this),
      teste: () => new TestView(this),
      textos: () => new TextsView(this),
      frases: () => new PhrasesView(this),
      gramatica: () => new GrammarView(this),
      verbos: () => new VerbsView(this),
      tempos: () => {
        this.progress.data.tensesSeen = true;
        this.save();
        return new VerbsView(this, null, "tenses");
      },
      preposicoes: () => new PrepositionView(this),
      conversas: () => new AdventureView(this),
      dicionario: () => new DictionaryView(this),
      progresso: () => new ProgressView(this),
      calendario: () => new ProgressView(this, "calendario"),
      conquistas: () => new ProgressView(this, "conquistas"),
      estatisticas: () => new ProgressView(this, "estatisticas"),
      copia: () => new ProgressView(this, "copia"),
    };
    this.show((views[name] || views.hoje)());
  }

  examContext() {
    return { dict: this.dict, progress: this.progress, grammar: this.grammar, texts: this.texts };
  }

  save() {
    this.trip.check();
    const won = Achievements.update(this.progress);
    if (this.seenProgress !== this.progress) {
      // Progresso trocado (cópia carregada ou conta): não é XP ganho nem lições acabadas de concluir
      if (this.seenProgress) { this.seenXp = this.progress.xp; this.doneLessons = new Set(this.completedLessons()); }
      this.seenProgress = this.progress;
    }
    const gained = this.progress.xp - this.seenXp;
    this.seenXp = this.progress.xp;
    if (gained > 0) Fx.xp(gained);
    // Sequência: festa na primeira vez que a meta de hoje fica cumprida
    const today = DateUtils.today();
    if (this.progress.data.days.includes(today) && this.progress.data.streakShown !== today) {
      this.progress.data.streakShown = today;
      Celebration.streak(this.progress.streak());
    }
    this.tickCount();
    const finished = this.completedLessons().filter(id => !this.doneLessons.has(id));
    finished.forEach(id => this.doneLessons.add(id));
    if (finished.length) Celebration.lesson(this.dict.theme(finished[0]));
    const lv = this.progress.level;
    const msgs = [];
    if (won.length) msgs.push(`Conquista: ${won.join(", ")}`);
    if (lv > (this.progress.data.lvl || 1)) msgs.push(`Subiste ao nível ${lv}: ${Rank.title(lv)}!`);
    this.progress.data.lvl = lv;
    if (this.progress.rescued) {
      this.progress.rescued = false;
      const n = this.progress.streak();
      msgs.unshift(`Dia recuperado! Tens ${n} dias seguidos`);
    }
    if (msgs.length) this.toast.show(msgs.join(" · "));
    this.storage.save(this.progress.toJSON());
  }

  // Depois de cada exercício novo: mostra um contador discreto (3/9) até a meta de hoje ser cumprida
  tickCount() {
    const p = this.progress, today = DateUtils.today(), n = p.todayCount;
    if (this.seenDay !== today) { this.seenDay = today; this.seenCount = 0; }
    if (n > this.seenCount && p.spun && n < p.goal) Celebration.tick(n, p.goal);
    this.seenCount = n;
  }

  // Palavras de um exercício da lição: 20 no total, sorteadas de novo de cada vez.
  // Lição 1: 20 do tema. Lição 2: 17 do tema + 3 da lição 1. Da 3.ª em diante: 15 do tema + 5 de lições anteriores
  // (de preferência palavras que já erraste). Nunca de lições à frente
  lessonKeys(theme) {
    const total = 20, own = theme.index === 0 ? total : theme.index === 1 ? 17 : 15;
    const mine = Utils.shuffle(theme.words.map(w => w.key)).slice(0, own);
    const past = this.dict.themes.filter(t => t.index < theme.index).flatMap(t => t.words.map(w => w.key));
    const wrong = k => (this.progress.wordState(k)?.wrong || 0) > 0;
    const ordered = [...Utils.shuffle(past.filter(wrong)), ...Utils.shuffle(past.filter(k => !wrong(k)))];
    // Se o tema tiver poucas palavras, as que faltam também vêm das anteriores
    return mine.concat(ordered.slice(0, total - mine.length));
  }

  // types: tipos de pergunta (null = todos); backTheme: lição para onde voltar no fim
  startQuiz(keys, practice, types = null, backTheme = null, review = false) {
    if (backTheme && practice && !review) keys = this.lessonKeys(backTheme);
    if (!keys.length) return;
    const quiz = new Quiz(keys, { dict: this.dict, progress: this.progress, practice, types: backTheme && practice ? Question.expand(types) : types, max: practice ? 20 : 25, review, counts: backTheme ? `${backTheme.id}:${types ? types.join("+") : "all"}` : null });
    this.show(new QuizView(this, quiz, backTheme));
  }

  handleClick(e) {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    const value = el.dataset.v;
    Fx.quiet = Fx.NAV.test(action);
    if (this.view.onAction(action, value, el)) return;

    switch (action) {
      case "skin":
        Skin.open();
        break;
      case "calgo":
        Calendar.open(this.progress, Number(value));
        break;
      case "calmove":
        Calendar.move(this.progress, Number(value));
        break;
      case "trip":
        this.trip.go();
        break;
      case "tripswap":
        this.trip.swap();
        break;
      case "run": {
        // O Último Metro começa logo
        const view = new RunView(this);
        this.show(view);
        view.begin();
        break;
      }
      case "reveal": {
        // Cartões com a tradução tapada
        const back = el.parentElement.querySelector(".rv-back");
        el.parentElement.classList.add("open");
        back.inert = false;
        break;
      }
      case "gexam":
        this.show(new BossView(this, value));
        break;
      case "nav":
        this.go(value);
        break;
      case "level":
        this.show(new ThemesView(this, value));
        break;
      case "open":
        this.show(new LessonView(this, this.dict.theme(value), el.dataset.section));
        break;
      case "translate":
        this.show(new TranslationView(this, [this.dict.theme(value)], this.dict.theme(value).pt));
        break;
      case "chat":
        this.show(new ChatView(this, ChatView.find(value), el.dataset.theme ? this.dict.theme(el.dataset.theme) : null));
        break;
      case "exnext": {
        // Exercício seguinte da lição, sem ter de voltar à lista
        const lesson = new LessonView(this, this.dict.theme(value), "exercicios"), k = lesson.nextExercise();
        if (k) lesson.onAction("exercise", k); else this.show(lesson);
        break;
      }
      case "adventures":
        this.show(new AdventureView(this));
        break;
      case "vchallenge": {
        // O desafio de verbos começa logo, sem ecrã de apresentação
        const view = new VerbChallengeView(this);
        this.show(view);
        view.begin();
        break;
      }
      case "startTest":
        this.startQuiz(this.progress.dueKeys(this.dict), false);
        break;
      case "practiceAll":
        this.startQuiz(this.progress.studiedKeys.filter(k => this.dict.has(k)), true);
        break;
    }
  }

  handleSubmit(e) {
    e.preventDefault();
    Fx.quiet = false;
    this.view.onSubmit(e.target);
  }
}
