// Ecrã do teste diário (antes de começar)
class TestView extends View {
  constructor(app) {
    super(app);
    this.level = null; // nível escolhido no treino de erros
    this.group = null; // tema ou lição de gramática escolhido
  }

  get tab() { return "teste"; }

  get hub() { return "teste"; }

  get scope() {
    return { level: this.level, group: this.group };
  }

  get review() {
    return new ErrorReview(this.progress, this.dict, this.app.grammar, this.app.texts);
  }

  // Faixa desenhada no topo de um painel
  static banner(scene) { return `<div class="tvart">${LessonArt.svg(scene)}</div>`; }

  // Treino dos erros: palavras e gramática que ainda falhas, por nível ou por tema
  errorsCard() {
    const er = this.review;
    if (!er.items.length) {
      return `<section class="panel tcardx tvcard" style="--tc:#F4656A">${TestView.banner("gym target")}<div class="tchead"><h2>Treino dos teus erros</h2></div>
        <p class="muted" style="margin:0">Ainda não tens erros por rever. Quando falhares uma palavra ou um exercício de gramática, aparece aqui.</p></section>`;
    }
    const c = er.counts(this.scope);
    const levels = ProgressView.LEVELS.map(([code]) => [code, er.levelCount(code)]).filter(([, n]) => n);
    const tab = (code, label, n) => `<button data-action="elevel" data-v="${code}" aria-pressed="${(this.level || "") === code}">${label}<span class="tabcount">${n}</span></button>`;
    const groups = er.groups(this.level);
    // Temas com erros neste nível: uma grelha de cartõezinhos (o nome longo corta-se em duas linhas), sem ter de arrastar
    const total = groups.reduce((n, g) => n + g.n, 0);
    const chips = this.level ? `<div class="egroups" role="group" aria-label="Tema">${[
      `<button class="egroup all" data-action="egroup" data-v="" aria-pressed="${!this.group}"><span class="egname">Todos os temas</span><span class="egn">${total}</span></button>`,
      ...groups.map(g => `<button class="egroup" data-action="egroup" data-v="${this.esc(g.id)}" aria-pressed="${this.group === g.id}" title="${this.esc(g.label)}">
        <span class="egname">${this.esc(g.label.replace(/^(Gramática|Texto): /, ""))}</span><span class="egn">${g.n}</span></button>`)].join("")}</div>` : "";
    const buttons = [];
    if (c.w) buttons.push(`<button class="btn" data-action="trainWords">Palavras (${c.w})</button>`);
    if (c.g) buttons.push(`<button class="btn ${c.w ? "ghost" : ""}" data-action="trainGrammar">Gramática (${c.g})</button>`);
    return `<section class="panel tcardx tvcard" style="--tc:#F4656A">${TestView.banner("gym target")}<div class="tchead"><h2>Treino dos teus erros</h2><span class="tcbig">${er.levelCount(null)}</span></div>
      <div class="ecounts"><span>${c.w} palavra${c.w === 1 ? "" : "s"}</span><span>${c.g} de gramática</span></div>
      <p class="muted" style="margin:0">Cada treino é novo: escolho ao acaso entre as perguntas que ainda falhas. O que acertares sai da lista; o que errares fica para o próximo treino.</p>
      <div class="tabs lvtabs" role="group" aria-label="Nível">${tab("", "Todos", er.levelCount(null))}${levels.map(([code, n]) => tab(code, code, n)).join("")}</div>
      ${chips}
      <div class="row">${buttons.join("")}</div></section>`;
  }

  onAction(action, value) {
    switch (action) {
      case "elevel":
        this.level = value || null;
        this.group = null;
        break;
      case "egroup":
        this.group = value || null;
        break;
      case "trainWords":
        this.app.startQuiz(this.review.wordKeys(this.scope), false, null, null, true);
        return true;
      case "weakdrill": {
        const [kind, id] = value.split(/:(.*)/s);
        const ws = new WeakSpots(this.progress, this.dict);
        const spot = ws.list(50).find(s => s.kind === kind && s.id === id);
        if (spot) this.app.startQuiz(ws.keys(spot), true, spot.kind === "type" ? [spot.id] : null);
        return true;
      }
      case "trainGrammar": {
        const lesson = this.review.reviewLesson(this.scope);
        if (lesson) this.app.show(new GrammarQuizView(this.app, new GrammarQuiz(lesson)));
        return true;
      }
      default:
        return false;
    }
    this.app.render();
    return true;
  }

  // Os teus pontos fracos: o que mais falhas, com um treino à medida
  weakCard() {
    const ws = new WeakSpots(this.progress, this.dict), list = ws.list();
    const kinds = { pos: "Classe de palavra", theme: "Tema", type: "Tipo de exercício" };
    const body = list.length
      ? `<div class="weakgrid">${list.map(s => {
          const pct = Math.round(s.rate * 100);
          return `<div class="weakrow"><div class="wkring" style="--p:${pct}"><b>${pct}%</b></div>
            <div class="wktext"><span class="eyebrow">${kinds[s.kind]}</span><b>${this.esc(s.label)}</b><span class="muted" style="font-size:.8rem">erras em ${s.n} respostas</span></div>
            <button class="btn ghost small" data-action="weakdrill" data-v="${s.kind}:${this.esc(s.id)}">Treinar</button></div>`;
        }).join("")}</div>`
      : `<p class="muted" style="margin:0">Ainda não há dados suficientes. Faz alguns exercícios e testes; quando houver um padrão de erros, aparece aqui.</p>`;
    return `<section class="panel tvweak ${list.length ? "" : "empty"}">${TestView.banner("lab graph")}<div class="tvbody"><div class="tchead"><div><h2>Os teus pontos fracos</h2></div></div>${body}</div></section>`;
  }

  render() {
    const due = this.progress.dueKeys(this.dict).length;
    const learned = this.progress.wordCount;
    // Três cartas com palavras que estão mesmo à espera (ou, se não houver, já estudadas)
    const words = (due ? this.progress.dueKeys(this.dict) : this.progress.studiedKeys).map(k => this.dict.word(k)?.en).filter(w => w && w.length < 12).slice(0, 3);
    const hero = (n, title, text, btn) => `<section class="tvhero">${LessonArt.svg("library")}<div class="tvcards" aria-hidden="true">${words.map((w, i) => `<span style="--i:${i - (words.length - 1) / 2}">${this.esc(w)}</span>`).join("")}</div>
      <div class="tvtext">${n ? `<div class="tbig">${n}</div>` : ""}<h2>${title}</h2><p>${text}</p>${btn}</div></section>`;
    const card = due ? hero(due, `palavra${due > 1 ? "s" : ""} para testar hoje`, "Escolhes a tradução e escreves a palavra em inglês. Cada acerto empurra a palavra para mais longe.", `<button class="btn" data-action="startTest">Começar o teste</button>`)
      : learned ? hero(0, "Revisão feita!", "Hoje não há mais nada à espera. Podes praticar todas as palavras na mesma.", `<button class="btn" data-action="practiceAll">Praticar todas (${learned})</button>`)
        : hero(0, "Nada para testar hoje", "Estuda uma lição primeiro. O teste aparece no dia seguinte.", `<button class="btn" data-action="nav" data-v="hoje">Ir para a lição</button>`);
    const next = learned && !due ? this.progress.nextDueDate() : null;
    // A estante: em cada prateleira, as palavras que voltam daí a tantos dias
    const boxes = this.progress.boxCounts(), max = Math.max(1, ...boxes), INK = ["#E5574F", "#F5BC3D", "#4A86D8", "#2FA98C", "#E88BB4", "#8267CF"];
    const shelf = !learned ? "" : `<section class="panel tvshelf"><div class="passhead"><h2>A tua estante</h2><span>${this.progress.masteredCount} de ${learned} palavras dominadas</span></div><p class="muted">Cada acerto passa a palavra para a prateleira seguinte. ${next ? `O próximo teste é ${this.esc(DateUtils.format(next))}.` : ""}</p>
      <div class="shelves">${boxes.map((n, i) => `<div class="shelf"><div class="shbooks" aria-hidden="true">${Array.from({ length: n ? Math.max(1, Math.round(n / max * 11)) : 0 }, (_, k) => `<i style="--h:${62 + (k * 23 + i * 11) % 36}%;--c:${INK[(k * 5 + i) % 6]}"></i>`).join("")}</div><b>${n}</b><span>${ProgressView.BOX_LABELS[i]}</span></div>`).join("")}</div></section>`;
    return `${card}<div class="revcols">${this.errorsCard()}${this.weakCard()}</div>${shelf}`;
  }
}
