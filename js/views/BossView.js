// Exame final em forma de combate. As regras são as do exame: o boss cai quando chegas à nota para passar (LevelExam.PASS)
// e tu cais quando já erraste perguntas a mais para lá chegar. O que fica guardado é a percentagem, como antes
class BossView extends GrammarQuizView {
  get asks() { return false; }

  // id: "A1" (exame final) ou "A1-2" (mini-boss)
  constructor(app, id) {
    super(app, null);
    const exam = MiniExam.of(id, app.examContext());
    Object.assign(this, { id, exam, boss: BossArt.get(exam.boss), over: false, extra: false });
  }

  get tab() { return "hoje"; }

  // Durante o combate não há dicionário
  get dictOk() { return !this.quiz || this.over; }

  // Certas necessárias para a nota (arredondada) chegar à de passar
  static need(total) {
    let n = 0;
    while (Math.round(n / total * 100) < LevelExam.PASS) n++;
    return n;
  }

  get total() { return this.quiz.items.length; }
  get maxHp() { return BossView.need(this.total); }
  get maxLife() { return this.total - this.maxHp + 1; }
  get hp() { return Math.max(0, this.maxHp - this.quiz.score); }
  get life() { return Math.max(0, this.maxLife - this.quiz.wrong.length); }
  get won() { return !!this.quiz && this.hp === 0; }

  begin(saved = null) {
    this.quiz = saved || new GrammarQuiz(this.exam.lesson());
    this.progress.fight = { id: this.id, quiz: this.quiz };
    this.app.render();
    window.scrollTo(0, 0);
  }

  render() {
    if (!this.quiz) return this.intro();
    return this.over ? this.resultScreen() : this.fightScreen();
  }

  scene(mood, line, body) {
    return `<section class="arena" style="--lc:${this.boss.color}"><div class="bs-art" id="bossart">${BossArt.svg(this.exam.boss, mood)}<span class="scquote">${this.esc(line)}</span></div><div class="bs-side">${body}</div></section>`;
  }

  /* ----- antes do combate ----- */

  intro() {
    const ex = this.exam, need = ex.required, best = ex.best, left = need - ex.lessonsDone;
    const fight = this.progress.fight, paused = fight?.id === this.id ? fight.quiz : null;
    const go = !ex.ready
      ? `<p class="bs-lock">${left === 1 ? "Falta 1 lição" : `Faltam ${left} lições`} para lutares.</p>${this.meter("Lições feitas", ex.lessonsDone, need, "you")}<div class="row"><button class="btn" data-action="open" data-v="${(ex.themes.find(t => !this.progress.lesson(t.id)) || ex.themes[0]).id}">Fazer a próxima lição</button></div>`
      : `<div class="row">${paused ? `<button class="btn" data-action="bresume">Continuar o combate</button><button class="btn ghost" data-action="bstart">Começar outro</button>` : `<button class="btn" data-action="bstart">Lutar</button>`}</div>`;
    return `<div class="row" style="justify-content:space-between"><span class="eyebrow">${ex.title}. ${ex.about}</span><button class="linkbtn" data-action="nav" data-v="hoje">Voltar</button></div>
      ${this.scene(ex.passed ? "down" : "calm", ex.passed ? this.boss.win : this.boss.start, `<h1>${this.esc(this.boss.name)}</h1>
        <p class="muted">Cada resposta certa tira-lhe vida. Cada erro tira-te a ti. Para ganhares precisas de ${LevelExam.PASS}% de respostas certas.</p>${best != null ? `<p class="muted">O teu melhor resultado: ${best}%.</p>` : ""}${go}`)}
      ${this.track()}
      <section class="panel"><h2>As ${ex.parts.length} rondas</h2><ol class="bs-rounds">${ex.parts.map(([, name, info]) => `<li><b>${name}</b><span class="muted">${info}</span></li>`).join("")}</ol></section>`;
  }

  // Os bosses todos deste nível: os mini-bosses e o final
  track() {
    const items = MiniExam.all(this.exam.level, this.app.examContext());
    return `<section class="panel"><h2>Bosses do ${this.exam.level}</h2><div class="bs-track">${items.map(x => {
      const state = x.passed ? "won" : x.ready ? "ready" : "locked", b = BossArt.get(x.boss);
      const info = x.passed ? `Vencido, ${x.best}%` : x.ready ? "Pronto para lutar" : `${x.lessonsDone} de ${x.required} lições`;
      return `<button class="bs-tile ${state}" data-action="gexam" data-v="${x.id}" ${x.id === this.id ? `aria-current="true"` : ""}><span class="bs-pic">${BossArt.svg(x.boss, x.passed ? "down" : "calm")}</span><b>${this.esc(b.name)}</b><small>${x.about}</small><small class="bs-st">${info}</small></button>`;
    }).join("")}</div></section>`;
  }

  /* ----- combate ----- */

  meter(label, n, max, who) {
    return `<div class="bs-meter ${who} ${n / max <= 0.25 && who !== "ok" ? "low" : ""}"><span>${label}</span><b>${n}/${max}</b><div class="bs-bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuenow="${n}" aria-valuemax="${max}"><i style="width:${n / max * 100}%"></i></div></div>`;
  }

  fightScreen() {
    const qz = this.quiz, a = qz.answered, x = qz.current, parts = this.exam.parts, part = parts.findIndex(p => p[0] === x.part);
    const left = this.hp / this.maxHp, b = this.boss;
    const mood = this.won ? "down" : a?.ok ? "hurt" : left <= 0.5 ? "angry" : "calm";
    const line = this.won ? b.win : left <= 0.25 ? b.low : left <= 0.5 ? b.half : b.start;
    return `<div class="row" style="justify-content:space-between"><span class="eyebrow">Ronda ${part + 1} de ${parts.length}: ${parts[part][1]}. Pergunta ${qz.index + 1} de ${this.total}</span><button class="linkbtn" data-action="gexit">Sair</button></div>
      ${this.scene(mood, line, `<h1>${this.esc(b.name)}</h1>${this.meter("Vida do boss", this.hp, this.maxHp, "foe")}${this.extra ? `<p class="muted">Já ganhaste. Agora é só para subir a nota: ${qz.score} certas.</p>` : this.meter("A tua vida", this.life, this.maxLife, "you")}`)}
      <div class="${x.passage ? "bossread" : "bossq"}">${this.questionBody()}</div>`;
  }

  submit(value) {
    const before = this.quiz.answered;
    super.submit(value);
    const now = this.quiz.answered;
    if (before || !now || !Fx.motion) return;
    // Golpe: abana quem o levou
    const el = now.ok ? document.getElementById("bossart") : document.querySelector(".bs-meter.you");
    el?.animate([0, -12, 10, -7, 4, 0].map(d => ({ transform: `translateX(${d}px)` })), { duration: 380 });
  }

  next() {
    this.quiz.next();
    const ended = this.quiz.finished || (!this.extra && (this.won || !this.life));
    if (!ended) return this.app.render();
    this.over = true;
    this.progress.fight = null;
    // A continuação depois de ganhar só melhora a nota: não volta a dar XP
    if (this.extra) this.progress.data[this.id === this.exam.level ? "exams" : "minis"][this.id] = Math.max(this.quiz.percent, this.exam.best || 0);
    else this.exam.record(this.quiz.percent);
    this.app.save();
    this.app.render();
    window.scrollTo(0, 0);
    if (this.won && !this.extra) Celebration.boss(this.boss.name);
  }

  /* ----- fim ----- */

  resultScreen() {
    const qz = this.quiz, left = this.total - qz.index;
    const more = this.won && left > 0;
    return `<div class="row" style="justify-content:space-between"><span class="eyebrow">${this.exam.title}</span></div>
      ${this.scene(this.won ? "down" : "angry", this.won ? this.boss.win : this.boss.lose, `<h1>${this.won ? "Boss derrotado!" : "Desta vez ganhou o boss"}</h1>
        <p class="muted">${this.won ? `${this.id === this.exam.level ? `Passaste no exame ${this.id}` : "Venceste"} com ${qz.percent}%.${more ? ` Ainda há ${left} ${left === 1 ? "pergunta" : "perguntas"}: se continuares, a nota só pode subir.` : ""}` : `Acertaste ${qz.score} e tiraste-lhe ${Math.round(qz.score / this.maxHp * 100)}% da vida. Vê em baixo o que falhou e volta a tentar.`}</p>
        <div class="row">${more ? `<button class="btn" data-action="bmore">Continuar até ao fim</button>` : `<button class="btn" data-action="bstart">Lutar outra vez</button>`}<button class="btn ghost" data-action="gexit">Voltar ao início</button></div>`)}
      ${this.wrongList()}`;
  }

  onAction(action, value) {
    switch (action) {
      case "bstart":
        this.over = this.extra = false;
        this.begin();
        return true;
      case "bresume":
        this.begin(this.progress.fight.quiz);
        return true;
      case "bmore":
        this.over = false;
        this.extra = true;
        this.app.render();
        return true;
      case "gnext":
        this.next();
        return true;
      case "gexit":
        this.app.go("hoje");
        return true;
    }
    return super.onAction(action, value);
  }

  afterRender() {
    if (this.quiz && !this.over) super.afterRender();
  }
}
