// Lista de lições. Escolhes um nível (A1 a C2) e vês os temas desse nível
class ThemesView extends View {
  constructor(app, level = null) {
    super(app);
    this.level = level;
  }

  get tab() { return "temas"; }

  get hub() { return "temas"; }

  // Sem nível escolhido, abre o nível da próxima lição por estudar
  get currentLevel() {
    return this.level || this.progress.nextTheme(this.dict)?.level || "A1";
  }

  // A cidade do topo é a do nível que estás a ver
  get city() { return this.currentLevel; }

  static mapOpen = false;

  render() {
    this.map = ThemesView.mapOpen ? new MetroMap(this.app, { level: this.level, onLevel: l => this.setLevel(l) }) : null;
    return `<div class="dests" id="dests" role="group" aria-label="Nível">${ThemesView.destinations(this, this.currentLevel, "level")}</div>
      ${this.map ? `<div id="metro">${this.map.render()}</div>` : ""}
      <div id="lvbody" class="lvbody">${this.levelBody(this.currentLevel)}</div>`;
  }

  // Um bilhete por nível: a cidade, o código e quantas lições já fizeste
  static destinations(view, level, action) {
    return ProgressView.LEVELS.map(([code]) => {
      const themes = view.dict.themes.filter(t => t.level === code), done = themes.filter(t => view.progress.lessonComplete(t.id)).length;
      return `<button class="dest" style="--lc:${ThemesView.LEVEL_COLORS[code]}" data-action="${action}" data-v="${code}" aria-pressed="${code === level}">
        <span class="dart">${GameArt.svg(CityArt.THUMB[code])}</span><span class="dtext"><b>${code}</b><span>${CityArt.name(code)}</span></span>
        <span class="dbar" role="img" aria-label="${done} de ${themes.length} lições feitas"><i style="width:${themes.length ? done / themes.length * 100 : 0}%"></i></span></button>`;
    }).join("");
  }

  // Muda só a lista e a cidade (o mapa, se estiver aberto, fica onde está)
  setLevel(level) {
    this.level = level;
    document.getElementById("lvbody").innerHTML = this.levelBody(level);
    document.querySelectorAll("#dests .dest").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === level));
    Hub.sync(this.app);
    this.watchCards();
  }

  // As lições em zonas de cinco; cada zona acaba no seu mini-boss e a última no boss final
  levelBody(level) {
    const info = ProgressView.LEVELS.find(l => l[0] === level), themes = this.dict.themes.filter(t => t.level === level);
    const head = extra => `<div class="lvhead"><div><h2>${this.esc(info[1].replace(/ \(.*\)$/, ""))}</h2><p>${this.esc(info[2])}</p></div>${extra}</div>`;
    if (!themes.length) return `${head("")}<section class="panel"><p style="margin:0">Ainda não há lições de nível ${level} na app.</p></section>`;
    const next = this.progress.nextTheme(this.dict), exams = MiniExam.all(level, this.app.examContext()), size = MiniExam.SIZE;
    const zones = exams.map((x, i) => [x, x instanceof MiniExam ? themes.slice(i * size, (i + 1) * size) : themes.slice(i * size)]);
    return `${head(`<button class="btn ghost" data-action="mapa" aria-expanded="${ThemesView.mapOpen}">${ThemesView.mapOpen ? "Fechar o mapa" : "Ver o mapa"}</button>`)}
      <div class="zones" style="--lc:${ThemesView.LEVEL_COLORS[level]}">${zones.map(([x, ts], i) => this.zone(x, ts, i + 1, next)).join("")}</div>`;
  }

  zone(exam, themes, n, next) {
    const done = themes.filter(t => this.progress.lessonComplete(t.id)).length, final = !(exam instanceof MiniExam), k = themes.length;
    const range = k ? (k === 1 ? `Lição ${themes[0].number}` : `Lições ${themes[0].number} a ${themes.at(-1).number}`) : "Boss final";
    // O boss final ocupa o que sobra da linha, seja qual for o número de colunas
    const span = c => c - k % c;
    return `<section class="zone ${k && done === k ? "full" : ""}"><div class="zhead"><h3>${final ? "Última zona" : `Zona ${n}`}</h3><span>${range}</span>${k ? `<b>${done}/${k}</b>` : ""}</div>
      <div class="zline ${final ? "final" : ""}" style="--s6:${span(6)};--s3:${span(3)};--s2:${span(2)}">${themes.map(t => this.card(t, t === next)).join("")}${this.bossStop(exam, final)}</div></section>`;
  }

  // O boss no fim da zona
  bossStop(x, final) {
    const b = BossArt.get(x.boss), left = x.required - x.lessonsDone;
    const info = x.passed ? `Vencido, ${x.best}%` : x.ready ? "Pronto para lutar" : left === 1 ? "Falta 1 lição" : `Faltam ${left} lições`;
    return `<button class="zc zboss ${x.passed ? "done" : x.ready ? "next" : "locked"} ${final ? "big" : ""}" style="--bc:${b.color}" data-action="gexam" data-v="${x.id}"><span class="zcart">${BossArt.svg(x.boss, x.passed ? "down" : "calm")}</span>
      <i class="zdot" aria-hidden="true"></i><span class="zcbody"><small>${final ? `Boss final do ${x.level}` : "Mini-boss"}</small><b>${this.esc(b.name)}</b><span class="zcst">${info}</span></span></button>`;
  }

  // Cor de cada nível (sem verde, amarelo nem vermelho, que ficam para o resultado dos exercícios)
  static LEVEL_COLORS = { A1: "#4C93FF", A2: "#27BEE0", B1: "#B27BEB", B2: "#F062B0", C1: "#8C8DF5", C2: "#F27A3F" };

  // Ícone do tema: procura palavras-chave no nome em inglês (a primeira regra que bater ganha)
  static ICONS = [
    [/greeting/, "👋"], [/family|relationship|neighbour/, "👨‍👩‍👧"], [/food|fruit|nutrition|cooking|flavour|restaurant/, "🍽️"],
    [/home|house|housing|furniture|appliance|housework|repair/, "🏠"], [/routine|habit|lifestyle/, "⏰"], [/time|calendar|month|season|schedule/, "📅"],
    [/weather|nature|wildlife|countryside|environment|sustain|energy/, "🌿"], [/city|urban|place|building|direction|transport|driving|travel|holiday|mishap/, "🧭"],
    [/feeling|emotion|psycholog|mind|attitude/, "💭"], [/work|career|job|employment|business|management|service/, "💼"], [/school|study|education|universit|academic|student/, "🎓"],
    [/colour|color/, "🎨"], [/number|money|bank|financ|econom|trade|payment/, "💶"], [/body|health|medic|fitness|wellbeing/, "🩺"],
    [/cloth|fashion|accessor/, "👕"], [/animal/, "🐾"], [/personal|people|personality|describing/, "🧑"], [/shop/, "🛍️"],
    [/hobb|sport|leisure|competition|club|entertain|film|music|media|culture/, "🎬"], [/technolog|phone|communication|social media|internet|innovation/, "💻"],
    [/countr|language|linguist/, "🌍"], [/\bart|literar|narrative|rhetoric|poetic/, "📚"], [/law|crime|justice|govern|politic|power|ethic/, "⚖️"],
    [/scien|research|statistic|discover/, "🔬"], [/news|journal/, "📰"], [/opinion|argu|debat|reasoning|thought|philosoph|abstract|discourse|formal|hedging|nuance|speech|trend|cause/, "💬"],
    [/idiom|phrasal|colloc/, "🧩"], [/opposite|verb/, "🔁"], [/society|community|manner|behaviour/, "🤝"],
  ];

  static icon(t) {
    const rule = ThemesView.ICONS.find(([re]) => re.test(t.en.replace(/·.*$/, "").toLowerCase()));
    return rule ? rule[1] : "📖";
  }

  // Espreitar: ao passar o rato por cima de um cartão, mostra as palavras da lição uma a uma (muda a cada 3 segundos)
  static PEEK_MS = 3000;

  peekWord(t, i) {
    const w = t.words[i % t.size];
    return `<b>${this.esc(w.en)}</b><span class="ipa">/${this.esc(w.ipa)}/</span><span class="lp-pt">${this.esc(w.pt)}</span><span class="lp-n">${i % t.size + 1} / ${t.size}</span>`;
  }

  afterRender() {
    this.map?.mount(document.querySelector("#metro .metro"));
    this.watchCards();
  }

  watchCards() {
    document.querySelectorAll(".zc[data-action=open]").forEach(card => {
      const t = this.dict.theme(card.dataset.v), box = card.querySelector(".lp-word");
      if (!t || !box) return;
      let i = 0, timer = null;
      const stop = () => { clearInterval(timer); timer = null; i = 0; box.innerHTML = this.peekWord(t, 0); };
      const start = () => {
        if (timer) return;
        timer = setInterval(() => {
          if (!card.isConnected) return clearInterval(timer); // o ecrã mudou
          box.classList.remove("fresh");
          void box.offsetWidth; // recomeça a animação
          box.innerHTML = this.peekWord(t, ++i);
          box.classList.add("fresh");
        }, ThemesView.PEEK_MS);
      };
      card.addEventListener("mouseenter", start);
      card.addEventListener("mouseleave", stop);
      card.addEventListener("focus", start);
      card.addEventListener("blur", stop);
    });
  }

  // Uma paragem: o desenho do tema, a bola na linha, o nome e uma casa por cada parte feita
  card(t, isNext) {
    const parts = Progress.LESSON_PARTS, done = this.progress.lessonComplete(t.id), n = this.progress.partsDone(t.id);
    const score = this.progress.themeScore(t.id), state = done ? "done" : isNext ? "next" : n || this.progress.lesson(t.id) ? "doing" : "new";
    return `<button class="zc ${state}" data-action="open" data-v="${t.id}"><span class="zcart">${LessonArt.svg(t)}<span class="zcpeek" aria-hidden="true"><span class="lp-word">${this.peekWord(t, 0)}</span></span></span>
      <i class="zdot" aria-hidden="true">${done ? "✓" : ""}</i><span class="zcbody"><small>${done ? `Lição ${t.number}, feita` : isNext ? "Próxima paragem" : `Lição ${t.number}`}</small><b>${this.esc(t.pt.replace(" · ", ", "))}</b>
        <span class="zcst">${t.size} palavras${score == null ? "" : ` <span class="schip ${Progress.band(score)}">${score}%</span>`}</span>
        <span class="zcparts" role="img" aria-label="${n} de ${parts.length} partes feitas">${parts.map((_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span></span></button>`;
  }

  onAction(action, value) {
    if (action === "mapa") {
      ThemesView.mapOpen = !ThemesView.mapOpen;
      this.app.render();
      return true;
    }
    if (action !== "level") return false;
    this.setLevel(value);
    this.map?.select(this.map.firstOf(value));
    return true;
  }
}
