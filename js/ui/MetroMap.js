// Mapa da rede: cada nível é uma linha de metro, cada lição uma estação e cada exame final o terminal da linha.
// Arrasta-se com o rato ou o dedo, aproxima-se com os botões, Ctrl + roda ou dois dedos
class MetroMap {
  static ROW = 1600; // comprimento de cada troço horizontal
  static GAP = 240; // distância entre troços
  static JOG = 60; // subida a 45° a meio do troço
  static STEP = 78; // distância entre estações
  static PAD = 230;

  constructor(app, { level = null, onLevel = null } = {}) {
    this.app = app;
    this.level = level;
    this.onLevel = onLevel;
    this.build();
  }

  // Estações pela ordem das lições; no fim de cada nível, o terminal (exame)
  build() {
    const { dict, progress } = this.app;
    const here = progress.currentTheme(dict);
    this.stops = [];
    ProgressView.LEVELS.forEach(([level]) => {
      const themes = dict.themes.filter(t => t.level === level);
      if (!themes.length) return;
      themes.forEach(t => {
        const parts = progress.partsDone(t.id), done = progress.lessonComplete(t.id);
        this.stops.push({ level, theme: t, name: t.pt, parts, state: t === here ? "now" : done ? "done" : parts || progress.lesson(t.id) ? "doing" : "todo" });
      });
      const passed = progress.examPassed(level);
      this.stops.push({ level, exam: true, name: `Exame ${level}`, state: passed ? "done" : "todo" });
    });
    // Trajeto em serpentina, de baixo (A1) para cima (C2)
    const { ROW, GAP, JOG, STEP, PAD } = MetroMap, need = this.stops.length * STEP;
    const pts = [], len = [0];
    const add = (x, y) => {
      if (pts.length) len.push(len.at(-1) + Math.hypot(x - pts.at(-1)[0], y - pts.at(-1)[1]));
      pts.push([x, y]);
    };
    for (let r = 0; !r || len.at(-1) < need; r++) {
      const y = -r * GAP, right = r % 2 === 0, X = v => right ? v : ROW - v;
      add(X(0), y);
      add(X(ROW * 0.55), y);
      add(X(ROW * 0.55 + JOG), y - JOG);
      add(X(ROW), y - JOG);
      add(X(ROW + 50), y - JOG - 50); // curva para o troço de cima
      add(X(ROW + 50), y - GAP + 50);
    }
    this.pts = pts;
    this.len = len;
    this.stops.forEach((s, i) => Object.assign(s, this.at(i * STEP), { d: i * STEP }));
    const top = Math.min(...this.stops.map(s => s.y));
    this.oy = PAD - top;
    this.w = ROW + 50 + PAD * 2;
    this.h = this.oy + 120;
  }

  // Ponto a uma distância do início da rede, e se nesse ponto a linha vai na vertical
  at(d) {
    let i = 1;
    while (i < this.len.length - 1 && this.len[i] < d) i++;
    const [a, b] = [this.pts[i - 1], this.pts[i]], t = (d - this.len[i - 1]) / (this.len[i] - this.len[i - 1]);
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, side: (i - 1) % 6 >= 3 ? (a[0] > MetroMap.ROW / 2 ? 1 : -1) : 0 }; // 6 pontos por troço: os últimos 3 são a curva
  }

  path(from, to) {
    const p = [this.at(from), ...this.pts.filter((_, i) => this.len[i] > from && this.len[i] < to).map(([x, y]) => ({ x, y })), this.at(to)];
    return "M" + p.map(q => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join("L");
  }

  static color(level) { return ThemesView.LEVEL_COLORS[level]; }

  render() {
    const esc = Utils.esc, S = this.stops, levels = [...new Set(S.map(s => s.level))];
    let from = 0;
    const lines = levels.map(l => {
      const to = S.filter(s => s.level === l).at(-1).d;
      const el = `<path d="${this.path(from, to)}" stroke="${MetroMap.color(l)}"/>`;
      from = to;
      return el;
    }).join("");
    const nodes = S.map((s, i) => {
      const name = s.name.length > 24 ? s.name.slice(0, 23) + "…" : s.name;
      const label = s.side ? `<text x="${s.side * 22}" y="5" text-anchor="${s.side > 0 ? "start" : "end"}">${esc(name)}</text>`
        : `<text transform="translate(8,-18) rotate(-45)">${esc(name)}</text>`;
      const status = { now: "estás aqui", done: "concluída", doing: "em curso", todo: "por fazer" }[s.state];
      return `<g class="ms ${s.state} ${s.exam ? "term" : ""}" data-i="${i}" role="button" tabindex="-1" aria-label="${esc(s.name)}, ${s.level}, ${status}" transform="translate(${s.x.toFixed(1)},${s.y.toFixed(1)})" style="--lc:${MetroMap.color(s.level)}">
        ${s.state === "now" ? `<circle class="mping" r="13"/>` : ""}<circle class="mhit" r="30"/><circle class="mdot" r="${s.exam ? 17 : s.state === "now" ? 14 : 10}"/>${s.exam ? `<circle class="min" r="7"/>` : ""}${label}</g>`;
    }).join("");
    return `<section class="metro" aria-label="Mapa das lições">
      <div class="mtop"><div class="mlines" role="group" aria-label="Linhas">${levels.map(l => `<button data-mlevel="${l}" style="--lc:${MetroMap.color(l)}">${l}</button>`).join("")}</div>
        <div class="mzoom"><button data-mz="here">Onde estou</button><button data-mz="out" aria-label="Afastar">−</button><button data-mz="in" aria-label="Aproximar">+</button></div></div>
      <svg class="msvg"><g class="mworld"><path class="mriver" d="M-600 140C300 ${-this.oy * 0.42} 500 ${-this.oy * 0.1} 950 ${-this.oy * 0.4}S1500 ${-this.oy * 0.9} 2300 ${-this.oy * 0.7}"/><g class="mline">${lines}</g>${nodes}</g></svg>
      <div class="mcard" aria-live="polite"></div></section>`;
  }

  mount(root) {
    this.root = root;
    this.svg = root.querySelector(".msvg");
    this.world = root.querySelector(".mworld");
    this.k = innerWidth < 700 ? 0.75 : 0.8;
    const now = this.stops.findIndex(s => s.state === "now");
    const first = this.level ? this.firstOf(this.level) : now;
    this.select(first < 0 ? this.stops.length - 1 : first, false);
    this.pointers = new Map();
    this.svg.addEventListener("pointerdown", e => this.down(e));
    this.svg.addEventListener("pointermove", e => this.move(e));
    ["pointerup", "pointercancel"].forEach(n => this.svg.addEventListener(n, e => this.up(e)));
    this.svg.addEventListener("wheel", e => {
      if (!e.ctrlKey && !e.metaKey) return; // sem Ctrl, a roda continua a deslizar a página
      e.preventDefault();
      const r = this.svg.getBoundingClientRect();
      this.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    root.addEventListener("keydown", e => this.key(e));
    root.addEventListener("click", e => {
      const z = e.target.closest("[data-mz]")?.dataset.mz, l = e.target.closest("[data-mlevel]")?.dataset.mlevel;
      if (l) { this.select(this.firstOf(l), true); this.onLevel?.(l); }
      if (z === "here" && now >= 0) this.select(now, true);
      if (z === "in" || z === "out") this.smooth(() => this.zoom(z === "in" ? 1.3 : 1 / 1.3));
    });
  }

  // Primeira estação por concluir da linha (ou a primeira de todas)
  firstOf(level) {
    const i = this.stops.findIndex(s => s.level === level && !s.exam && s.state !== "done");
    return i >= 0 ? i : this.stops.findIndex(s => s.level === level);
  }

  get box() { return this.svg.getBoundingClientRect(); }

  // Mantém sempre parte da rede à vista
  apply() {
    const b = this.box, k = this.k, clamp = (v, a, c) => Math.max(Math.min(a, c), Math.min(Math.max(a, c), v));
    const margin = 150 * k, left = b.width - (MetroMap.ROW + 50) * k - margin;
    // Se a rede cabe na largura fica ao centro; senão, não passa das margens
    this.x = left > margin ? (left + margin) / 2 : clamp(this.x, left, margin);
    this.y = clamp(this.y, b.height / 2, b.height / 2 + this.oy * k);
    this.world.style.transform = `translate(${this.x}px,${this.y}px) scale(${k})`;
    this.svg.classList.toggle("far", k < 0.5);
  }

  smooth(fn) {
    this.world.classList.add("glide");
    fn();
    clearTimeout(this.gt);
    this.gt = setTimeout(() => this.world.classList.remove("glide"), 650);
  }

  zoom(f, px = this.box.width / 2, py = this.box.height / 2) {
    const k = Math.max(0.28, Math.min(1.8, this.k * f)), r = k / this.k;
    this.x = px - (px - this.x) * r;
    this.y = py - (py - this.y) * r;
    this.k = k;
    this.apply();
  }

  center(s) {
    const b = this.box;
    this.x = b.width / 2 - s.x * this.k;
    this.y = b.height * 0.5 - s.y * this.k;
    this.apply();
  }

  select(i, glide = true, focus = false) {
    const s = this.stops[i];
    if (!s) return;
    this.sel = i;
    this.world.querySelector(".ms.sel")?.classList.remove("sel");
    this.world.querySelector('.ms[tabindex="0"]')?.setAttribute("tabindex", "-1");
    const g = this.world.querySelector(`.ms[data-i="${i}"]`);
    g.classList.add("sel");
    g.setAttribute("tabindex", "0");
    if (glide) this.smooth(() => this.center(s)); else this.center(s);
    if (focus) g.focus({ preventScroll: true });
    this.root.querySelectorAll("[data-mlevel]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mlevel === s.level));
    this.root.querySelector(".mcard").innerHTML = this.card(s);
  }

  card(s) {
    const esc = Utils.esc, p = this.app.progress, head = t => `<div class="mchead" style="--lc:${MetroMap.color(s.level)}"><b>${s.level}</b><span>${t}</span></div>`;
    if (s.exam) {
      const ready = new LevelExam(s.level, this.app.examContext()).ready, best = p.data.exams[s.level];
      return `${head("Terminal da linha")}<h3>Boss: ${BossArt.get(s.level).name}</h3><p>${best != null ? `O teu melhor resultado: ${best}%.` : ready ? "Já o podes enfrentar." : "Estuda mais lições desta linha para o enfrentares."}</p>
        <button class="btn" data-action="gexam" data-v="${s.level}">${ready ? "Lutar" : "Ver o boss"}</button>`;
    }
    const t = s.theme, total = Progress.LESSON_PARTS.length;
    return `${head(`Estação ${t.number}`)}<h3>${esc(t.pt)}</h3><p>${esc(t.en)} · ${t.size} palavras</p>
      <div class="lc-parts" role="img" aria-label="${s.parts} de ${total} partes feitas" style="--lc:${MetroMap.color(s.level)}">${Array.from({ length: total }, (_, i) => `<i class="${i < s.parts ? "on" : ""}"></i>`).join("")}</div>
      <p class="mcwords">${t.words.slice(0, 4).map(w => esc(w.en)).join(", ")}…</p>
      <button class="btn" data-action="open" data-v="${t.id}">${s.state === "done" ? "Rever lição" : s.parts ? "Continuar lição" : "Abrir lição"}</button>`;
  }

  down(e) {
    this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
    this.start = [e.clientX, e.clientY];
    this.hit = e.target.closest(".ms");
    this.moved = false;
    this.world.classList.remove("glide");
    this.svg.setPointerCapture(e.pointerId);
  }

  move(e) {
    const last = this.pointers.get(e.pointerId);
    if (!last) return;
    const others = [...this.pointers].filter(([id]) => id !== e.pointerId).map(x => x[1]);
    this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (others.length) {
      const [o] = others, r = this.box, dist = p => Math.hypot(p[0] - o[0], p[1] - o[1]) || 1;
      this.moved = true;
      return this.zoom(dist([e.clientX, e.clientY]) / dist(last), (e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top);
    }
    if (!this.moved && Math.hypot(e.clientX - this.start[0], e.clientY - this.start[1]) < 6) return;
    this.moved = true;
    this.svg.classList.add("drag");
    this.x += e.clientX - last[0];
    this.y += e.clientY - last[1];
    this.apply();
  }

  up(e) {
    if (!this.pointers.delete(e.pointerId)) return;
    this.svg.classList.remove("drag");
    if (!this.moved && this.hit && e.type === "pointerup") this.select(Number(this.hit.dataset.i), true);
  }

  // Setas: estação anterior/seguinte; Enter abre a estação escolhida
  key(e) {
    if (!e.target.closest(".ms")) return;
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (d) this.select(Math.max(0, Math.min(this.stops.length - 1, this.sel + d)), true, true);
    else if (e.key === "Enter" || e.key === " ") this.root.querySelector(".mcard .btn:not(:disabled)")?.click();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
}
