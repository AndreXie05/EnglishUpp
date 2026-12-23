// Mini-boss: um exame curto com as palavras de 5 lições seguidas de um nível. O id é "A1-1", "A1-2"…
// As lições que sobram no fim do nível (menos de 5) ficam para o boss final
class MiniExam extends LevelExam {
  static SIZE = 5;
  static XP = 15; // da primeira vez que o vences

  static count(dict, level) {
    return Math.floor(dict.themes.filter(t => t.level === level).length / MiniExam.SIZE);
  }

  // Exame de um id: o final ("A1") ou um mini ("A1-2")
  static of(id, ctx) {
    return id.includes("-") ? new MiniExam(id, ctx) : new LevelExam(id, ctx);
  }

  // Todos os bosses de um nível, com o final em último
  static all(level, ctx) {
    return [...Array.from({ length: MiniExam.count(ctx.dict, level) }, (_, i) => new MiniExam(`${level}-${i + 1}`, ctx)), new LevelExam(level, ctx)];
  }

  // O próximo a enfrentar: o primeiro por vencer que já está aberto; senão, o primeiro por vencer
  static next(ctx) {
    const levels = [...new Set(ctx.dict.themes.map(t => t.level))], left = levels.flatMap(l => MiniExam.all(l, ctx)).filter(x => !x.passed);
    return left.find(x => x.ready) || left[0] || null;
  }

  constructor(id, ctx) {
    const [level, n] = id.split("-");
    super(level, ctx);
    this.id = id;
    this.n = Number(n);
    this.themes = this.themes.slice((this.n - 1) * MiniExam.SIZE, this.n * MiniExam.SIZE);
  }

  get counts() { return { pron: 3, mean: 3, write: 5, fill: 4 }; }
  get required() { return this.themes.length; }
  get best() { return this.progress.data.minis[this.id]; }
  get boss() { return BossArt.MINIS[(this.n - 1) % BossArt.MINIS.length]; }
  get title() { return `Mini-boss ${this.n} do ${this.level}`; }
  get about() { return `Lições ${this.themes[0].number} a ${this.themes.at(-1).number}`; }

  record(percent) {
    this.progress.addMini(this.id, percent);
  }
}
