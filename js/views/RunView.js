// Último metro: responde para o metro não ficar sem energia. A cada 5 certas chegas a uma estação e escolhes uma melhoria.
// Cada viagem é diferente: as melhorias acumulam-se até a energia acabar
class RunView extends View {
  static HOP = 5; // respostas certas entre estações
  static STATIONS = ["Morden", "Brixton", "Stockwell", "Vauxhall", "Pimlico", "Victoria", "Green Park", "Oxford Circus", "Warren Street", "Euston", "King's Cross", "Camden Town", "Archway", "Highgate", "Finchley"];

  // [id, nome, o que faz, efeito]
  static PERKS = [
    ["tank", "Bateria maior", "Mais 10 segundos de energia máxima.", r => { r.max += 10; r.energy += 10; }],
    ["calm", "Marcha económica", "A energia gasta-se 15% mais devagar.", r => { r.drain *= 0.85; }],
    ["boost", "Motor novo", "Cada certa dá mais 1 segundo.", r => { r.gain += 1; }],
    ["shield", "Seguro de viagem", "Os próximos 2 erros não custam energia.", r => { r.shield += 2; }],
    ["fifty", "Bilhete 50/50", "Tira duas respostas erradas. Dá para 3 vezes.", r => { r.fifty += 3; }],
    ["gold", "Primeira classe", "Mais 25% de XP no fim da viagem.", r => { r.mult += 0.25; }],
    ["fast", "Reflexos", "Responder em menos de 3 segundos dá mais 2 segundos.", r => { r.quick += 2; }],
    ["full", "Carga completa", "Enche a energia toda agora.", r => { r.energy = r.max; }],
  ];

  static banner(app) {
    const best = app.progress.data.runBest || 0;
    return `<button class="runbanner" data-action="run"><span class="rbscene" aria-hidden="true">${ChatArt.station([1, 7, 11, 15].map(i => CHATS[i]), "C1", true)}</span>
      <span class="rbtext"><b>Último metro</b><span>Não sabes por onde começar? Entra e responde para o metro não parar.</span></span>
      <span class="rbgo"><span class="btn">Jogar agora</span>${best ? `<small>Recorde: ${best} certas</small>` : ""}</span></button>`;
  }

  static train() {
    const car = x => `<g transform="translate(${x},0)"><rect width="86" height="34" rx="7" fill="#F2F1EC"/><rect y="24" width="86" height="5" fill="#4C93FF"/><rect x="8" y="7" width="16" height="12" rx="2" fill="#14161F"/><rect x="62" y="7" width="16" height="12" rx="2" fill="#14161F"/><path d="M34 5h18v29H34zM43 5v29" fill="none" stroke="#9AA0B5" stroke-width="2"/></g>`;
    return `<svg class="train" viewBox="0 0 296 40">${car(0)}${car(92)}<g transform="translate(184,0)"><path d="M0 7a7 7 0 0 1 7-7h66c20 0 34 14 36 34H7a7 7 0 0 1-7-7Z" fill="#F2F1EC"/><path d="M0 24h107l2 5H0Z" fill="#4C93FF"/><rect x="8" y="7" width="16" height="12" rx="2" fill="#14161F"/><rect x="32" y="7" width="16" height="12" rx="2" fill="#14161F"/><path d="M72 7h4c10 0 18 5 23 12H72Z" fill="#14161F"/><circle cx="103" cy="27" r="3" fill="#FFB627"/></g></svg>`;
  }

  get tab() { return "jogo"; }

  // Palavras até à lição onde vais (pelo menos as 3 primeiras lições); se escolheste temas no Jogo, usa esses
  pool() {
    const scope = this.progress.data.gameScope || "all";
    if (scope !== "all") {
      const words = GameView.words(this.app);
      if (words.length >= 20) return words;
    }
    const at = this.progress.currentTheme(this.dict)?.index ?? this.dict.themes.length;
    return this.dict.themes.filter(t => t.index <= Math.max(2, at)).flatMap(t => t.words);
  }

  begin() {
    this.words = this.pool();
    this.factory = GameView.factory(this.app);
    Object.assign(this, { state: "play", energy: 30, max: 40, drain: 1, gain: 4, quick: 0, shield: 0, fifty: 0, mult: 1, right: 0, missed: [], perks: [], used: new Set(), msg: "" });
    this.ask();
    this.app.render();
    clearInterval(this.timer);
    this.last = performance.now();
    this.timer = setInterval(() => this.tick(), 100);
  }

  get station() { return Math.floor(this.right / RunView.HOP); }

  stationName(n) { return RunView.STATIONS[n % RunView.STATIONS.length]; }

  ask() {
    this.q = GameView.draw(this.factory, this.words, this.used);
    this.chosen = null;
    this.cut = [];
    this.asked = performance.now();
    this.state = "play";
  }

  // A energia só desce enquanto pensas; parado numa estação ou a ver a correção, o tempo não conta
  tick() {
    if (this.app.view !== this || this.state === "over") return clearInterval(this.timer);
    const now = performance.now(), dt = Math.min(1, (now - this.last) / 1000);
    this.last = now;
    if (this.state !== "play") return;
    this.energy -= dt * this.drain * (1 + this.station * 0.08);
    this.paint();
    if (this.energy <= 0) this.end();
  }

  paint() {
    const bar = document.getElementById("runbar"), n = document.getElementById("runsec");
    if (!bar) return;
    bar.style.width = `${Math.max(0, this.energy / this.max * 100)}%`;
    bar.parentElement.classList.toggle("low", this.energy < 8);
    n.textContent = Math.max(0, Math.ceil(this.energy));
  }

  render() {
    if (!this.state) return "";
    if (this.state === "over") return this.overScreen();
    const hop = this.right % RunView.HOP, stop = this.state === "station";
    const dots = Array.from({ length: RunView.HOP }, (_, i) => `<i class="${stop || i < hop ? "on" : ""}"></i>`).join("");
    const top = `<div class="runtop"><b>${this.right} certa${this.right === 1 ? "" : "s"}</b><span class="runhops" aria-hidden="true">${dots}</span><span>${stop ? "" : "A seguir: "}${this.stationName(stop ? this.station - 1 : this.station)}</span><button class="linkbtn" data-action="runquit">Terminar</button></div>
      <div class="tunnel ${stop ? "stop" : ""}" style="--sp:${Math.max(0.35, 1.3 - this.station * 0.12)}s" aria-hidden="true">${stop ? `<span class="tsign">${this.stationName(this.station - 1)}</span>` : ""}${RunView.train()}</div>
      <div class="energy ${this.energy < 8 ? "low" : ""}"><i id="runbar" style="width:${Math.max(0, this.energy / this.max * 100)}%"></i><b><span id="runsec">${Math.ceil(this.energy)}</span>&nbsp;s</b></div>`;
    if (stop) return `${top}<section class="perks"><h1>Escolhe uma melhoria</h1><div class="perkgrid">${this.offer.map(([id, name, desc], i) =>
      `<button class="perk" data-action="runperk" data-v="${id}"><kbd>${i + 1}</kbd><b>${name}</b><span>${desc}</span></button>`).join("")}</div></section>`;
    const a = this.chosen !== null;
    return `${top}<section class="panel quizcard runq">${GameView.questionHtml(this, this.q, this.chosen, "runpick")}
      <div class="runfoot"><span class="muted" role="status">${a ? this.msg : this.shield ? `Seguro para ${this.shield} erro${this.shield > 1 ? "s" : ""}` : ""}</span>
      ${this.fifty && !a ? `<button class="btn ghost small" data-action="runfifty" ${this.cut.length ? "disabled" : ""}>50/50 (${this.fifty})</button>` : ""}${a && this.state === "wrong" ? `<button class="btn small" data-action="next" id="nextbtn">Continuar</button>` : ""}</div></section>`;
  }

  afterRender() {
    this.cut?.forEach(k => { const b = [...document.querySelectorAll(".qsopt")].find(x => x.dataset.v === k); if (b) { b.disabled = true; b.classList.add("cut"); } });
    if (this.state === "wrong") document.getElementById("nextbtn")?.focus();
  }

  pick(key) {
    if (this.state !== "play" || this.chosen !== null || this.cut.includes(key)) return;
    const q = this.q, ok = key === q.word.key, quick = performance.now() - this.asked < 3000;
    this.chosen = key;
    this.progress.recordStat?.(q.word, q.type, ok);
    if (ok) {
      const plus = this.gain + (quick ? this.quick : 0);
      this.right++;
      this.energy = Math.min(this.max, this.energy + plus);
      this.msg = `+${plus} s`;
      this.state = "ok";
      setTimeout(() => {
        if (this.app.view !== this || this.state !== "ok") return;
        if (this.right % RunView.HOP === 0) this.arrive(); else this.ask();
        Fx.quiet = true;
        this.app.render();
      }, 550);
    } else {
      this.missed.push(q.word);
      if (this.shield) { this.shield--; this.msg = "O seguro cobriu este erro."; } else { this.energy -= 5; this.msg = "−5 s"; }
      if (this.energy <= 0) return this.end();
      this.state = "wrong"; // o tempo para, para poderes ler a resposta certa
    }
    this.app.render();
  }

  arrive() {
    this.state = "station";
    this.offer = Utils.shuffle(RunView.PERKS).slice(0, 3);
  }

  perk(id) {
    const p = this.offer.find(x => x[0] === id);
    if (this.state !== "station" || !p) return;
    p[3](this);
    this.energy = Math.min(this.max, this.energy);
    this.perks.push(p[1]);
    this.ask();
    this.app.render();
  }

  end() {
    if (this.state === "over") return;
    clearInterval(this.timer);
    this.state = "over";
    const d = this.progress.data;
    this.record = this.right > (d.runBest || 0);
    d.runBest = Math.max(this.right, d.runBest || 0);
    this.xp = Math.min(30, Math.round(this.right / 2 * this.mult));
    // Uma viagem sem nenhuma certa não conta para a meta
    if (this.right) this.progress.addGame(this.xp, "run");
    this.app.save();
    this.app.render();
  }

  overScreen() {
    const seen = new Set(), miss = this.missed.filter(w => !seen.has(w.key) && seen.add(w.key));
    const where = this.station ? `Chegaste a ${this.stationName(this.station - 1)}.` : "O metro parou antes da primeira estação.";
    return `<section class="runover"><h1>${this.record && this.right ? "Novo recorde" : "Fim da viagem"}</h1><div class="runscore">${this.right}</div>
      <p>${this.right === 1 ? "resposta certa" : "respostas certas"}. ${where} Ganhaste ${this.xp} XP.${this.record ? "" : ` O teu recorde é ${this.progress.data.runBest}.`}</p>
      <div class="row"><button class="btn" data-action="run">Outra viagem</button><button class="btn ghost" data-action="nav" data-v="jogo">Ver os jogos</button></div></section>
      ${miss.length ? `<section class="panel"><h2>Palavras que falhaste</h2><div class="wodgrid">${miss.slice(0, 12).map(w => `<div class="wodword"><div class="hw"><h3>${this.esc(w.en)}</h3><span class="ipa">/${this.esc(w.ipa)}/</span></div>${View.reveal(`<div class="pt">${this.esc(w.pt)}</div><div class="ex">${this.esc(w.exEn)}</div>`)}</div>`).join("")}</div></section>` : ""}`;
  }

  onKey(e) {
    const n = Number(e.key);
    if (this.state === "station" && n >= 1 && n <= 3) { Fx.quiet = true; return this.perk(this.offer[n - 1][0]); }
    if (this.state === "play" && n >= 1 && n <= 4) this.pick(this.q.options[n - 1].key);
    else if (this.state === "wrong" && e.key === "Enter" && e.target.tagName !== "BUTTON") this.onAction("next");
  }

  onAction(action, value) {
    switch (action) {
      case "runpick": this.pick(value); return true;
      case "runperk": Fx.quiet = true; this.perk(value); return true;
      case "runquit": this.end(); return true;
      case "runfifty":
        if (this.state !== "play" || !this.fifty || this.cut.length) return true;
        this.fifty--;
        this.cut = Utils.shuffle(this.q.options.filter(o => o.key !== this.q.word.key)).slice(0, 2).map(o => o.key);
        this.app.render();
        return true;
      case "next":
        if (this.state === "wrong") { this.ask(); this.app.render(); }
        return true;
    }
    return false;
  }
}
