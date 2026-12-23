// Exame final de um nível: pronúncia, significado, escrita, frases com espaço, gramática e perguntas sobre textos.
// Devolve uma "lição virtual" com as perguntas pela ordem das rondas; o combate é no BossView.
class LevelExam {
  static PASS = 70;
  static READY = 0.8; // fração das lições do nível que é preciso ter feito
  static COUNTS = { pron: 8, mean: 8, write: 12, fill: 8, grammar: 12, storyQs: 4, stories: 2 };
  // Rondas, pela ordem: [id, nome, o que se faz]
  static PARTS = [
    ["pron", "Pronúncia", "Escolher como se diz a palavra"], ["mean", "Significado", "Escolher a tradução certa entre parecidas"], ["write", "Escrita", "Escrever a palavra em inglês, sem opções"],
    ["fill", "Frases", "Escrever a palavra que falta"], ["grammar", "Gramática", "As regras do nível"], ["read", "Leitura", "Perguntas sobre três textos"],
  ];

  constructor(level, { dict, progress, grammar, texts }) {
    Object.assign(this, { id: level, level, dict, progress, grammar, texts });
    this.themes = dict.themes.filter(t => t.level === level);
  }

  get lessonsDone() {
    return this.themes.filter(t => this.progress.lesson(t.id)).length;
  }

  // Lições feitas que é preciso ter para o exame abrir
  get required() {
    return Math.ceil(this.themes.length * LevelExam.READY);
  }

  get ready() {
    return this.themes.length > 0 && this.lessonsDone >= this.required;
  }

  /* ----- o que muda entre o exame final e os mini-bosses (MiniExam) ----- */

  get counts() { return LevelExam.COUNTS; }
  get parts() { return LevelExam.PARTS.filter(([id]) => this.counts[id === "read" ? "stories" : id]); }
  get best() { return this.progress.data.exams[this.level]; }
  get passed() { return (this.best || 0) >= LevelExam.PASS; }
  get boss() { return this.level; }
  get title() { return `Exame final ${this.level}`; }
  get about() { return "Boss final do nível"; }

  record(percent) {
    this.progress.addExam(this.level, percent);
  }

  // Parte de uma tradução antes de " / " (as exercícios usam "/" para separar respostas)
  static clean(s) {
    return s.split(" / ")[0].trim();
  }

  static ok(s) {
    return s && !/[\/|]/.test(s);
  }

  pick(list, n) {
    return Utils.shuffle(list).slice(0, n);
  }

  choice(q, right, wrong, why = "") {
    return new GrammarExercise(["c", q, right, wrong.join("|"), "", why]);
  }

  words() {
    const known = this.themes.flatMap(t => t.words.map(w => ({ w, t }))).filter(({ w }) => this.progress.lesson(w.themeId));
    return known.length >= 12 ? known : this.themes.flatMap(t => t.words.map(w => ({ w, t })));
  }

  // Escolha entre 4: as opções erradas são as do teste diário (parecidas com a certa, mas nunca certas também)
  choices(pool, type, n, show, ask, why) {
    const out = [];
    for (const { w } of Utils.shuffle(pool)) {
      if (out.length >= n) break;
      const quiz = new Quiz([w.key], { dict: this.dict, progress: this.progress, practice: true, types: [type], max: 1 });
      const q = quiz.makeQuestion(w), right = show(w);
      if (q.type !== type || !LevelExam.ok(right)) continue;
      const wrong = [...new Set(q.options.filter(o => o.key !== w.key).map(show))].filter(s => LevelExam.ok(s) && s !== right);
      if (wrong.length >= 3) out.push(this.choice(ask(w), right, wrong.slice(0, 3), why(w)));
    }
    return out;
  }

  pronunciation(pool) {
    return this.choices(pool, Question.TYPES.IPA, this.counts.pron, w => `[${w.ipa}]`, w => `Como se pronuncia «${w.en}»?`, w => `${w.en} = [${w.ipa}]`);
  }

  meaning(pool) {
    return this.choices(pool, Question.TYPES.EN_PT, this.counts.mean, w => LevelExam.clean(w.pt), w => `O que significa «${w.en}»?`, w => `${w.en} = ${w.pt}`);
  }

  writing(pool) {
    const count = new Map();
    this.dict.allWords.forEach(w => { const k = LevelExam.clean(w.pt).toLowerCase(); count.set(k, (count.get(k) || 0) + 1); });
    const ok = pool.map(x => x.w).filter(w => LevelExam.ok(w.en) && LevelExam.ok(LevelExam.clean(w.pt)) && count.get(LevelExam.clean(w.pt).toLowerCase()) === 1);
    return this.pick(ok, this.counts.write).map(w => new GrammarExercise(["w", `Escreve em inglês: «${LevelExam.clean(w.pt)}»`, w.en, "", "", `${w.en} = ${w.pt}`]));
  }

  fill(pool) {
    const out = [];
    for (const { w, t } of Utils.shuffle(pool)) {
      if (out.length >= this.counts.fill) break;
      const r = t.wordRanges(w.exEn).find(x => x.key === w.key);
      if (!r) continue;
      const answer = w.exEn.slice(r.start, r.end);
      if (!LevelExam.ok(answer)) continue;
      out.push(new GrammarExercise(["w", w.exEn.slice(0, r.start) + "___" + w.exEn.slice(r.end), answer, "", `Palavra: ${LevelExam.clean(w.pt)}`, w.exPt]));
    }
    return out;
  }

  grammarPart() {
    const ex = this.grammar.filter(l => l.level === this.level).flatMap(l => l.exercises);
    return this.pick(ex, this.counts.grammar);
  }

  // Perguntas sobre um texto, com o texto à frente (x.passage)
  reading(title, paragraphs, questions, refPrefix, n) {
    const qs = questions.map((q, i) => ({ q, i }));
    return this.pick(qs, n).sort((a, b) => a.i - b.i).map(({ q, i }) => {
      const x = new GrammarExercise(["c", q.q, q.options[q.answer], q.options.filter((_, j) => j !== q.answer).join("|"), "", "Texto: " + title]);
      x.src = { kind: "r", ref: `${refPrefix}:${i}` };
      x.passage = { title, paragraphs };
      return x;
    });
  }

  readingPart() {
    const out = [];
    this.pick(this.themes.filter(t => t.story), this.counts.stories).forEach(t =>
      out.push(...this.reading(t.story.title, t.story.paragraphs, t.story.questions, t.id, this.counts.storyQs)));
    const tx = this.pick(this.texts.filter(t => t.level === this.level), 1)[0];
    if (tx) out.push(...this.reading(tx.title, tx.lines.filter(Boolean), tx.questions, tx.id, tx.questions.length));
    return out;
  }

  lesson() {
    const pool = this.words();
    const make = { pron: "pronunciation", mean: "meaning", write: "writing", fill: "fill", grammar: "grammarPart", read: "readingPart" };
    const exercises = this.parts.flatMap(([id]) => this[make[id]](pool).map(x => Object.assign(x, { part: id })));
    return {
      id: `exame-${this.id}`, exam: true, ordered: true, level: this.level, pt: this.title, exercises, size: exercises.length,
    };
  }
}
