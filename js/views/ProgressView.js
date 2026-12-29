// Estatísticas, histórico de testes e palavras difíceis
class ProgressView extends View {
  static BOX_LABELS = ["Amanhã", "2 dias", "4 dias", "7 dias", "15 dias", "30 dias"];

  constructor(app, page = "progresso") {
    super(app);
    this.page = page; // uma das páginas do Passaporte (Hub)
    this.level = null; // nível dos carimbos à vista
    this.confirmReset = false;
  }

  get tab() { return this.page; }
  get hub() { return this.page; }

  render() {
    return {
      progresso: () => `${this.passport()}${this.examsPanel()}`,
      calendario: () => `${Calendar.card(this.progress)}${this.weekPart()}`,
      conquistas: () => this.badgesPanel(),
      estatisticas: () => `${this.numbers()}<div class="pcols">${this.boxesChart()}${this.hardWords()}</div><div class="pcols">${this.testsTable()}${this.writingStats()}</div>${this.levels()}`,
      copia: () => `${this.backupPanel()}${this.resetPanel()}<div class="sync">${this.esc(this.app.storage.label)}</div>`,
    }[this.page]();
  }

  /* ----- o passaporte: à esquerda quem és, à direita os carimbos de um nível ----- */

  passport() {
    const p = this.progress, lv = p.level, from = Progress.xpFor(lv), to = Progress.xpFor(lv + 1), pct = Math.round((p.xp - from) / (to - from) * 100);
    const level = this.level || p.currentTheme(this.dict)?.level || "A1", themes = this.dict.themes.filter(t => t.level === level);
    const done = themes.filter(t => p.lessonComplete(t.id)).length, all = this.dict.themes.filter(t => p.lessonComplete(t.id)).length;
    const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
    return `<section class="pass" style="--lc:${ThemesView.LEVEL_COLORS[level]}">
      <div class="passid"><div class="passlogo"><b>EnglishUpp</b><span>Passaporte</span></div><div class="pring" style="--p:${pct}"><b>${lv}</b><span>nível</span></div><h2>${this.esc(Rank.title(lv))}</h2><p>Faltam ${to - p.xp} XP para o nível ${lv + 1}</p>
        <dl>${row("XP", p.xp)}${row("Carimbos", `${all} de ${this.dict.themes.length}`)}${row("Dias seguidos", p.streak())}${row("Palavras", p.wordCount)}</dl><div class="passmrz" aria-hidden="true">P&lt;UPP&lt;&lt;${Rank.title(lv).normalize("NFD").replace(/[^a-z]/gi, "").toUpperCase().padEnd(16, "<").replace(/</g, "&lt;")}<br>${level}${String(p.xp).padStart(7, "0")}&lt;&lt;${String(all).padStart(3, "0")}&lt;${String(p.wordCount).padStart(4, "0")}&lt;&lt;</div></div>
      <div class="passpage"><div class="dests small" role="group" aria-label="Nível">${ThemesView.destinations(this, level, "plv")}</div>
        <div class="visa">${CityArt.svg(level)}<div class="visasign"><small>${CityArt.CITY[level][1]}</small><h2>${CityArt.name(level)}</h2></div><div class="visacount"><b>${done}</b> de ${themes.length}<i><u style="width:${done / themes.length * 100}%"></u></i></div></div>
        <div class="stamps">${themes.map(t => this.stampBtn(t)).join("")}</div></div></section>`;
  }

  static INKS = ["#2F62D9", "#C8452D", "#12805F", "#7B3FC4", "#B02A6B"];

  stampBtn(t) {
    const on = this.progress.lessonComplete(t.id), date = this.progress.lesson(t.id)?.studied, turn = (t.number * 37) % 13 - 6;
    return `<button class="stamp ${on ? "on" : ""}" style="--r:${turn}deg;--ink2:${ProgressView.INKS[(t.number * 2 + Math.floor(t.number / 7)) % 5]}" data-action="open" data-v="${t.id}" title="${this.esc(t.pt)}" aria-label="Lição ${t.number}, ${this.esc(t.pt)}: ${on ? "carimbada" : "por carimbar"}">${CityArt.stamp(t, on ? (date || DateUtils.today()).split("-").reverse().join(".") : "")}</button>`;
  }

  // Níveis do Quadro Europeu Comum de Referência (descrições e equivalências indicadas pelo utilizador). Vocabulário: estimativas de Milton (2009) citadas por Paul Nation; variam entre autores
  static LEVELS = [
    ["A1", "Iniciante (Beginner)", "Utilizador elementar. Compreende e usa expressões quotidianas muito simples e frases básicas para satisfazer necessidades imediatas: apresentar-se, cumprimentar, fazer perguntas simples.", "menos de 1500 palavras"],
    ["A2", "Básico (Elementary)", "Utilizador elementar. Comunica em tarefas simples e rotineiras, trocando informação direta sobre assuntos familiares e do dia a dia: compras, direções, dados pessoais.", "1500 a 2500 palavras"],
    ["B1", "Intermédio (Intermediate)", "Utilizador independente. Lida com a maioria das situações em viagens, descreve experiências, acontecimentos e sonhos, e dá breves justificações para opiniões ou planos. Equivale a IELTS 4.0–5.0 / PET.", "2500 a 3250 palavras"],
    ["B2", "Intermédio superior (Upper-Intermediate)", "Utilizador independente. Compreende as ideias principais de textos complexos e interage com falantes nativos com espontaneidade e fluidez, sem esforço tenso. Equivale a IELTS 5.5–6.5 / FCE.", "mais de 3250 palavras"],
    ["C1", "Avançado (Advanced)", "Utilizador proficiente. Compreende textos longos e exigentes, reconhece sentidos implícitos e usa a língua com flexibilidade e eficácia para fins sociais, académicos e profissionais. Equivale a IELTS 7.0–8.0 / CAE.", "muito mais de 3250 palavras"],
    ["C2", "Domínio pleno (Proficiency)", "Utilizador proficiente. Compreende praticamente tudo o que ouve ou lê e resume informação de várias fontes orais e escritas com precisão e espontaneidade. Equivale a IELTS 8.5–9.0 / CPE.", "vocabulário muito vasto"],
  ];

  badgesPanel() {
    const p = this.progress, item = ([id, title, desc]) => {
      const date = p.data.badges[id], [have, need] = Achievements.goal(id, p), unit = id.startsWith("exam") ? "%" : "";
      return `<div class="bdg ${date ? "on" : ""} t${Achievements.TIER[id]}">${MedalArt.svg(id, Achievements.TIER[id])}<b>${this.esc(title)}</b><span class="muted">${date ? `Ganha a ${date.split("-").reverse().join("/")}` : this.esc(desc)}</span>${date ? "" : `<span class="bdgbar"><i style="width:${have / need * 100}%"></i></span><small>${have}${unit} de ${need}${unit}</small>`}</div>`;
    };
    return Achievements.GROUPS.map(([name, re]) => {
      const list = Achievements.LIST.filter(([id]) => re.test(id));
      return `<section class="panel bdgroup"><div class="passhead"><h2>${name}</h2><span>${list.filter(([id]) => p.data.badges[id]).length} de ${list.length}</span></div><div class="badges">${list.map(item).join("")}</div></section>`;
    }).join("");
  }

  examsPanel() {
    const levels = [...new Set(this.dict.themes.map(t => t.level))];
    const rows = levels.map(level => {
      const ex = new LevelExam(level, this.app.examContext());
      const best = this.progress.data.exams[level];
      const action = ex.ready ? `<button class="btn small" data-action="gexam" data-v="${level}">${best == null ? "Lutar" : "Repetir"}</button>`
        : `<button class="btn ghost small" data-action="gexam" data-v="${level}">Ver os bosses</button>`;
      const passed = this.progress.examPassed(level);
      const minis = MiniExam.all(level, this.app.examContext()).slice(0, -1);
      return `<div class="pexam ${passed ? "passed" : ""}" style="--lc:${ThemesView.LEVEL_COLORS[level]}"><span class="pexboss">${BossArt.svg(level, passed ? "down" : "calm")}<i>${passed ? "Vencido" : level}</i></span>
        <span class="pextext"><b>${BossArt.get(level).name}</b><span class="muted">${minis.filter(x => x.passed).length} de ${minis.length} mini-bosses vencidos</span><span class="muted">${best == null ? (ex.ready ? "Pronto para lutar" : `Abre com ${ex.required} lições (tens ${ex.lessonsDone})`) : `Melhor ${best}%${passed ? " · passaste" : ""}`}</span></span>${action}</div>`;
    }).join("");
    return `<section class="panel"><h2>Bosses dos exames finais</h2>
      <p class="muted" style="margin:0;font-size:.9rem">Um por nível, com cerca de 60 perguntas em seis rondas: pronúncia, significado, escrita, frases, gramática e leitura. Cai com ${LevelExam.PASS}% de respostas certas.</p><div class="pexams">${rows}</div></section>`;
  }

  // Os quatro números principais, cada um com o seu desenho
  numbers() {
    const p = this.progress, tests = p.data.tests, right = tests.reduce((n, t) => n + t.score, 0), all = tests.reduce((n, t) => n + t.total, 0);
    const box = (c, icon, n, title, sub) => `<div class="snum" style="--sc:${c}">${MedalArt.icon(icon)}<div><b>${n}</b><span>${title}</span><small>${sub}</small></div></div>`;
    return `<div class="snums">${box("#C8452D", "streak3", p.streak(), p.streak() === 1 ? "dia seguido" : "dias seguidos", `Recorde: ${p.longestStreak()}`)}${box("#2F62D9", "lessons25", p.wordCount, "palavras estudadas", `de ${this.dict.allWords.length} nas lições`)}${box("#12805F", "days10", p.masteredCount, "palavras dominadas", p.wordCount ? `${Math.round(p.masteredCount / p.wordCount * 100)}% das que estudaste` : "Ainda nenhuma")}${box("#7B3FC4", "examPerfect", all ? `${Math.round(right / all * 100)}%` : "–", "certas nos testes", `${tests.length} ${tests.length === 1 ? "teste ou treino" : "testes e treinos"}`)}</div>`;
  }

  // Treinos de tradução dos últimos 7 dias
  writingStats() {
    this.progress.purgeRounds();
    const rounds = this.progress.weekRounds(), best = rounds.length ? Math.max(...rounds.map(r => r.points)) : 0;
    return `<section class="panel swrite">${TestView.banner("office letter")}<h2>Treinos de tradução</h2>${rounds.length
      ? `<div class="calnums"><div><b>${rounds.length}</b><span>nos últimos 7 dias</span></div><div><b>${this.progress.weekPoints()}</b><span>pontos</span></div><div><b>${best}</b><span>melhor treino</span></div></div>`
      : `<p class="muted">Nenhum nos últimos 7 dias. Traduz frases e ganha pontos.</p><button class="btn" data-action="nav" data-v="jogo">Ver os jogos</button>`}</section>`;
  }

  // Os seis níveis como seis cidades, com o que já fizeste em cada uma
  levels() {
    const codes = ProgressView.LEVELS.map(l => l[0]), p = this.progress;
    const studied = this.dict.themes.filter(t => p.lesson(t.id)).map(t => codes.indexOf(t.level)), current = studied.length ? Math.max(...studied) : 0;
    return `<section class="panel"><h2>Caminho até ao C2</h2>
      <p class="muted" style="margin:0">Os níveis A1 e A2 seguem a lista oficial da Cambridge. Os mais altos são um ponto de partida: para lá chegares precisas também de ler muito, ouvir inglês e falar com pessoas. O número de palavras é uma estimativa e varia entre autores.</p>
      <ol class="slevels">${ProgressView.LEVELS.map(([code, name, desc, vocab], i) => {
        const list = this.dict.themes.filter(t => t.level === code), done = list.filter(t => p.lessonComplete(t.id)).length;
        return `<li class="${i === current ? "now" : ""}" style="--lc:${ThemesView.LEVEL_COLORS[code]}"><div class="slart">${CityArt.svg(code)}<i>${code}</i>${i === current ? "<em>Estás aqui</em>" : ""}</div>
          <div class="slbody"><button class="linkbtn" data-action="level" data-v="${code}">${name}</button><span class="slbar"><i style="width:${done / list.length * 100}%"></i></span><b>${done} de ${list.length} lições</b><p>${desc}</p><small>${vocab[0].toUpperCase()}${vocab.slice(1)}</small></div></li>`;
      }).join("")}</ol></section>`;
  }

  // Quando volta cada palavra: seis prédios, mais altos quanto mais palavras têm
  boxesChart() {
    const boxes = this.progress.boxCounts(), max = Math.max(1, ...boxes);
    return `<section class="panel stown"><h2>Quando voltam as palavras</h2>
      <p class="muted" style="margin:0">Cada acerto empurra a palavra para mais longe. Os prédios verdes são as que já dominas.</p>
      <div class="town">${boxes.map((n, i) => `<div class="${i >= Progress.MASTERED_BOX ? "fixed" : ""}"><b>${n}</b><i style="height:${n ? Math.max(8, n / max * 100) : 2}%"></i></div>`).join("")}</div>
      <div class="townl">${ProgressView.BOX_LABELS.map(l => `<span>${l}</span>`).join("")}</div></section>`;
  }

  // Os últimos dez testes, do mais antigo para o mais recente
  testsTable() {
    const tests = this.progress.recentTests(10).reverse();
    return `<section class="panel stests"><h2>Últimos testes</h2>${tests.length ? `<div class="tcols">${tests.map(x => {
      const pct = Math.round(x.score / x.total * 100), day = x.date.split("-").reverse().slice(0, 2).join("/");
      return `<div class="${Progress.band(pct)}" title="${x.practice ? "Treino" : "Teste"}, ${this.esc(DateUtils.format(x.date))}"><b>${x.score}/${x.total}</b><span class="tcol"><i style="height:${Math.max(4, pct)}%"></i></span><small>${day}</small></div>`;
    }).join("")}</div><p class="muted" style="margin:0">Respostas certas em cada teste ou treino. O mais recente está à direita.</p>` : `<p class="muted" style="margin:0">Ainda não fizeste nenhum teste.</p>`}</section>`;
  }

  hardWords() {
    const hard = this.progress.hardestWords(this.dict, 10);
    return `<section class="panel"><h2>Palavras difíceis</h2>${hard.length
      ? `<ol class="shard">${hard.map(({ word, wrong }) => `<li><b>${this.esc(word.en)}</b><span>${this.esc(word.pt)}</span><small>${wrong === 1 ? "1 erro" : `${wrong} erros`}</small></li>`).join("")}</ol><button class="btn" data-action="nav" data-v="teste">Treinar os erros</button>`
      : `<p class="muted" style="margin:0">Ainda sem erros registados.</p>`}</section>`;
  }

  /* ----- cópia de segurança: exportar e importar o progresso ----- */

  static BACKUP_APP = "EnglishUpp";

  backupText() {
    return JSON.stringify({ app: ProgressView.BACKUP_APP, version: 1, exportedAt: new Date().toISOString(), data: this.progress.toJSON() });
  }

  // Lê o texto de uma cópia e devolve { data } ou { error }
  static parseBackup(text) {
    try {
      const obj = JSON.parse(text);
      // aceita também as cópias antigas, feitas quando a app ainda se chamava EnglishUp
      const data = [ProgressView.BACKUP_APP, "EnglishUp"].includes(obj?.app) ? obj.data : null;
      if (!data || typeof data !== "object" || typeof data.words !== "object" || typeof data.lessons !== "object") {
        return { error: "Este ficheiro não parece uma cópia do EnglishUpp." };
      }
      return { data, exportedAt: obj.exportedAt };
    } catch (e) {
      return { error: "Não consegui ler este ficheiro (não é uma cópia válida)." };
    }
  }

  backupPanel() {
    const last = this.progress.data.backupAt;
    const pending = this.pendingBackup;
    const d = pending?.data;
    const confirm = pending ? `<div class="fb no">Esta cópia tem ${Object.keys(d.words || {}).length} palavras, ${Object.keys(d.lessons || {}).length} lições e ${d.xp || 0} XP${pending.exportedAt ? ` (guardada a ${this.esc(DateUtils.format(pending.exportedAt.slice(0, 10)))})` : ""}. Vai <b>substituir</b> o progresso atual. Tens a certeza?</div>
      <div class="row"><button class="btn" data-action="bkconfirm">Sim, substituir</button><button class="btn ghost" data-action="bkcancel">Cancelar</button></div>` : "";
    return `<section class="panel"><h2>Cópia de segurança</h2>
      <p class="muted" style="margin:0">Guarda o teu progresso num ficheiro. Se o navegador limpar os dados ou mudares de computador, carregas o ficheiro e recuperas tudo. ${last ? `Última cópia: ${this.esc(DateUtils.format(last))}.` : "Ainda não guardaste nenhuma cópia."}</p>
      <div class="row"><button class="btn" data-action="bkexport">Guardar cópia</button>
        <button class="btn ghost" data-action="bkcopy">Copiar como texto</button>
        <label class="btn ghost" for="bkfile" style="cursor:pointer">Carregar cópia…</label>
        <input type="file" id="bkfile" accept=".json,application/json" hidden></div>
      <details><summary>Colar uma cópia em texto</summary>
        <textarea id="bkpaste" rows="3" style="width:100%;margin-top:8px" placeholder="Cola aqui o texto da cópia" aria-label="Texto da cópia"></textarea>
        <div class="row"><button class="btn ghost small" data-action="bkpaste">Usar este texto</button></div></details>
      ${this.backupMsg ? `<div class="fb ${this.backupMsg.ok ? "ok" : "no"}">${this.esc(this.backupMsg.text)}</div>` : ""}${confirm}</section>`;
  }

  afterRender() {
    document.getElementById("bkfile")?.addEventListener("change", e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => this.offerBackup(String(reader.result));
      reader.onerror = () => { this.backupMsg = { ok: false, text: "Não consegui abrir o ficheiro." }; this.app.render(); };
      reader.readAsText(file);
    });
  }

  offerBackup(text) {
    const r = ProgressView.parseBackup(text);
    this.backupMsg = r.error ? { ok: false, text: r.error } : null;
    this.pendingBackup = r.error ? null : r;
    this.app.render();
  }

  noteBackup() {
    this.progress.data.backupAt = DateUtils.today();
    this.app.save();
  }

  resetPanel() {
    const inner = this.confirmReset
      ? `<p style="margin:0">Isto apaga todo o progresso. Tens a certeza?</p><div class="row"><button class="btn" style="background:var(--bad)" data-action="reset">Sim, apagar tudo</button><button class="btn ghost" data-action="cancelReset">Cancelar</button></div>`
      : `<div class="row"><button class="btn ghost small" data-action="askReset">Apagar progresso</button></div>`;
    return `<section class="panel"><h2>Recomeçar</h2>${inner}</section>`;
  }

  onAction(action, value) {
    if (action === "plv") {
      this.level = value;
      this.app.render();
      return true;
    }
    if (action === "bkexport") {
      const blob = new Blob([this.backupText()], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `englishupp-progresso-${DateUtils.today()}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      this.noteBackup();
      this.backupMsg = { ok: true, text: "Cópia guardada. Procura o ficheiro nas transferências do navegador." };
      this.app.render();
      return true;
    }
    if (action === "bkcopy") {
      const done = ok => { this.backupMsg = { ok, text: ok ? "Texto copiado. Cola-o num sítio seguro (por exemplo, uma nota)." : "Não consegui copiar. Usa “Guardar cópia”." }; if (ok) this.noteBackup(); this.app.render(); };
      (navigator.clipboard?.writeText(this.backupText()) || Promise.reject()).then(() => done(true), () => done(false));
      return true;
    }
    if (action === "bkpaste") {
      this.offerBackup(document.getElementById("bkpaste")?.value || "");
      return true;
    }
    if (action === "bkcancel") {
      this.pendingBackup = null;
      this.app.render();
      return true;
    }
    if (action === "bkconfirm" && this.pendingBackup) {
      this.app.progress = new Progress(this.pendingBackup.data);
      this.app.doneLessons = new Set(this.app.completedLessons()); // sem festa para as lições que já vinham concluídas
      this.pendingBackup = null;
      this.backupMsg = { ok: true, text: "Progresso recuperado!" };
      this.app.save();
      this.app.render();
      return true;
    }
    if (action === "askReset" || action === "cancelReset") {
      this.confirmReset = action === "askReset";
      this.app.render();
      return true;
    }
    if (action === "reset") {
      this.progress.reset();
      this.app.save();
      this.app.toast.show("Progresso apagado.");
      this.app.go("hoje");
      return true;
    }
    return false;
  }
}
