// Verifica as opções das perguntas de escolha: 4 diferentes, nenhuma com o mesmo sentido da certa ou de outra opção,
// e as frases com espaço sempre com tradução (sem ela, várias palavras podiam servir).
// Uso: node tools/check-options.js [tipo] [--sample] [--parte=1/4]  (a parte divide o trabalho por vários processos; tipo: en-pt, sent-en…, para verificar só um; com --sample mostra perguntas ao acaso)
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]).filter(s => s !== "js/main.js");
const ctx = vm.createContext({ console, window: {}, document: { addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} } });
scripts.forEach(s => vm.runInContext(fs.readFileSync(path.join(root, s), "utf8"), ctx, { filename: s }));
ctx.ONLY = process.argv.slice(2).find(a => !a.startsWith("--")) || null;
const part = (process.argv.find(a => /^--parte=/.test(a)) || "--parte=1/1").slice(8).split("/").map(Number);
ctx.PART = part[0] - 1;
ctx.PARTS = part[1];
ctx.SAMPLE = process.argv.includes("--sample");

const bad = vm.runInContext(`(() => {
  const dict = new Dictionary(THEMES, GLOSSARY), T = Question.TYPES, bad = {}, app = {};
  const types = [T.EN_PT, T.PT_EN, T.FILL, T.IPA, T.IPA_EN, T.CTX, T.SENT_PT, T.SENT_EN].filter(t => !ONLY || t === ONLY);
  const note = (k, q) => (bad[k] = bad[k] || []).push(q.type + ": " + q.word.en + " → " + q.options.map(o => GameView.label(q, o)).join(" | "));
  let total = 0;
  types.forEach(t => {
    const quiz = new Quiz([dict.allWords[0].key], { dict, progress: new Progress(null), practice: true, types: [t], max: 1 });
    dict.themes.flatMap(x => x.words).forEach((w, i) => {
      if (i % PARTS !== PART) return;
      quiz.level = i % 3 - 1;
      const q = quiz.makeQuestion(w), labels = q.options.map(o => GameView.label(q, o).toLowerCase());
      total++;
      if (new Set(labels).size !== 4) note("não são 4 opções diferentes", q);
      if (q.options.filter(o => o.key === w.key).length !== 1) note("não tem exatamente uma certa", q);
      if (q.type === T.FILL) note("frase com espaço sem tradução", q);
      if (q.type !== T.IPA && q.type !== T.IPA_EN) q.options.forEach((a, x) => q.options.forEach((b, y) => {
        if (x < y && (Quiz.similarPt(a.pt, b.pt) || Quiz.synonymsOf(a.en).includes(b.en.toLowerCase()))) note("duas opções com o mesmo sentido", q);
      }));
      if (SAMPLE && Math.random() < 0.0012) console.log("[" + q.type + "] " + (q.type === T.EN_PT || q.type === T.IPA ? w.en : q.type === T.PT_EN ? w.pt : q.type === T.IPA_EN ? w.ipa : (q.sentence.en + " / " + q.sentence.pt)) + "\\n    " + q.options.map(o => (o.key === w.key ? "*" : "") + GameView.label(q, o)).join("  |  "));
    });
  });
  return JSON.stringify({ total, bad });
})()`, ctx);
const r = JSON.parse(bad);
console.log(`${r.total} perguntas verificadas`);
Object.entries(r.bad).forEach(([k, l]) => { console.log(`${k}: ${l.length}`); l.slice(0, 8).forEach(x => console.log("  " + x)); });
if (!Object.keys(r.bad).length) console.log("Tudo certo.");
process.exit(Object.keys(r.bad).length ? 1 : 0);
