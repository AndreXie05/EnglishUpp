// Viagem do dia: três paragens (revisão, um jogo e uma conversa), cerca de 10 minutos.
// Fica guardada em progress.data.trip, para se poder sair a meio e continuar mais tarde no mesmo dia
class DailyTrip {
  static STOPS = ["Revisão", "Jogo", "Conversa"];
  static KINDS = ["test", "game", "talk"];
  static REVIEW = 12; // perguntas da revisão
  static XP = 10;     // bónus ao chegar ao fim
  // Jogos de poucos minutos que podem sair na viagem
  static GAMES = ["run", "scramble", "fix", "mystery", "dictation", "duel", "challenge"];

  constructor(app) {
    this.app = app;
    this.on = false; // a fazer a viagem neste momento (e não a passear pelo site)
  }

  get progress() { return this.app.progress; }

  // A viagem de hoje; quando muda o dia começa outra (só fica guardada depois de partires)
  get today() {
    const t = this.progress.data.trip;
    return t?.date === DateUtils.today() ? t : null;
  }

  get step() { return this.today?.step || 0; }
  get done() { return this.step >= DailyTrip.STOPS.length; }
  get count() { return this.progress.data.trips || 0; }

  /* ----- o que calha hoje ----- */

  // Um jogo ao acaso, sem repetir os que saíram há pouco
  pickGame() {
    return this.progress.drawFromDeck("trip", DailyTrip.GAMES);
  }

  // Conversa ou história: primeiro as novas (dia sim, dia não um capítulo da história), depois a conversa feita há mais tempo
  pickTalk() {
    const adv = this.progress.data.adv, fresh = ADVENTURES.filter(a => !adv[a.id]);
    const chapter = StoryView.nextUnread(this.app)?.chapter;
    if (chapter && (this.count % 2 || (!fresh.length && CHATS.every(c => adv[ChatView.key(c)])))) return { story: chapter.id };
    const chat = CHATS.find(c => !adv[ChatView.key(c)]);
    if (chat) return { chat: chat.id };
    if (fresh.length) return { adv: fresh[0].id };
    return { adv: [...ADVENTURES].sort((a, b) => (adv[a.id].day || "").localeCompare(adv[b.id].day || ""))[0].id };
  }

  // Palavras da revisão: as que estão em atraso (conta como teste); senão, as já estudadas; no início, as da 1.ª lição
  review() {
    const p = this.progress, dict = this.app.dict, T = Question.TYPES;
    const due = p.dueKeys(dict), known = p.studiedKeys.filter(k => dict.has(k));
    if (due.length) return { keys: due, practice: false };
    if (known.length) return { keys: known, practice: true };
    return { keys: dict.themes[0].words.map(w => w.key), practice: true, types: [T.EN_PT, T.PT_EN, T.CTX] };
  }

  title(i) {
    const t = this.today;
    if (i === 0) return `${DailyTrip.REVIEW} perguntas`;
    if (!t) return i === 1 ? "Surpresa" : "Em inglês, tu respondes";
    if (i === 1) return t.game === "run" ? "Último metro" : GameView.GAMES.find(g => (g[1] || g[0]) === t.game)?.[3] || "Jogo";
    return ChatView.find(t.talk.chat)?.title || ADVENTURES.find(a => a.id === t.talk.adv)?.title || STORY.flatMap(c => c.chapters).find(c => c.id === t.talk.story)?.title || "Conversa";
  }

  /* ----- viajar ----- */

  // Abre a paragem onde vais (ou o fim da viagem)
  go() {
    if (!this.today) {
      this.progress.data.trip = { date: DateUtils.today(), step: 0, game: this.pickGame(), talk: this.pickTalk(), res: [] };
      this.app.save();
    }
    const app = this.app, step = this.step;
    this.on = !this.done;
    this.stop = step;
    if (this.done) return app.show(new TripView(app));
    if (step === 0) {
      const { keys, practice, types = null } = this.review();
      const quiz = new Quiz(keys, { dict: app.dict, progress: app.progress, practice, types, max: DailyTrip.REVIEW });
      return app.show(new QuizView(app, quiz));
    }
    if (step === 1) return this.openGame(this.today.game);
    const { adv, story, chat } = this.today.talk;
    app.show(chat ? new ChatView(app, ChatView.find(chat)) : story ? new StoryView(app, story) : new AdventureView(app, ADVENTURES.find(a => a.id === adv)));
  }

  openGame(id) {
    const app = this.app;
    const view = id === "run" ? new RunView(app) : id === "challenge" ? new ChallengeView(app) : new (GameView.views()[id])(app);
    app.show(view);
    if (id === "run" || id === "challenge") view.begin();
  }

  // Outro jogo, se o que calhou não apetece
  swap() {
    if (!this.on || this.step !== 1) return;
    this.today.game = this.pickGame();
    this.app.save();
    this.go();
  }

  // Chamado sempre que se grava: se acabou agora um exercício do género desta paragem, a paragem fica feita
  check() {
    const end = this.progress.ended;
    this.progress.ended = null;
    const t = this.progress.data.trip;
    if (!end || !this.on || !t || t.step !== this.stop || DailyTrip.KINDS[t.step] !== end.kind) return;
    t.res[t.step] = end.text;
    t.step++;
    if (t.step === DailyTrip.STOPS.length) {
      this.progress.data.trips = this.count + 1;
      this.progress.addXp(DailyTrip.XP);
    }
  }

  /* ----- desenho ----- */

  // A linha com as três paragens
  line() {
    return `<ol class="tripline">${DailyTrip.STOPS.map((s, i) => {
      const state = i < this.step ? "done" : i === this.step ? "now" : "";
      return `<li class="${state}"><i aria-hidden="true">${state === "done" ? "✓" : i + 1}</i><span><b>${s}</b><small>${Utils.esc(state === "done" ? this.today.res[i] : this.title(i))}</small></span></li>`;
    }).join("")}</ol>`;
  }

  // Barra por cima do exercício: em que paragem vais e, quando acabas, o botão para a seguinte
  bar() {
    if (!this.on || !this.today) return "";
    const ready = this.step > this.stop, last = this.done;
    const dots = DailyTrip.STOPS.map((_, i) => `<i class="${i < this.step ? "done" : i === this.stop ? "now" : ""}"></i>`).join("");
    return `<div class="tripbar ${ready ? "ready" : ""}" role="status"><span class="tbdots" aria-hidden="true">${dots}</span>
      <span class="tbtext"><b>${ready ? (last ? "Chegaste ao fim" : "Paragem feita") : DailyTrip.STOPS[this.stop]}</b><small>${ready ? (last ? `+${DailyTrip.XP} XP de bónus` : `A seguir: ${Utils.esc(this.title(this.step))}`) : `Paragem ${this.stop + 1} de ${DailyTrip.STOPS.length}`}</small></span>
      ${ready ? `<button class="btn small" data-action="trip">${last ? "Ver a viagem" : "Continuar viagem"}</button>`
        : this.stop === 1 ? `<button class="linkbtn" data-action="tripswap">Trocar de jogo</button>` : ""}</div>`;
  }

  // Cartão do ecrã Hoje
  banner() {
    const n = this.step;
    if (this.done) return `<button class="tripcard over" data-action="trip"><span class="triphead"><b>Viagem de hoje feita</b><span>Amanhã há outra. Se ainda te apetece jogar, apanha o Último metro.</span></span>${this.line()}</button>`;
    return `<button class="tripcard" data-action="trip"><span class="triphead"><b>Viagem do dia</b><span>${n ? `Ficaste na paragem ${n + 1} de ${DailyTrip.STOPS.length}.` : "Revisão, um jogo e uma conversa. Cerca de 10 minutos e está feito."}</span></span>
      ${this.line()}<span class="btn">${n ? "Continuar" : "Partir"}</span></button>`;
  }
}
