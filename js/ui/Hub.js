// As cinco zonas do site e o topo de cada uma: a paisagem, a placa com o nome e as páginas que tem lá dentro
class Hub {
  // [id, nome, ícone, cor, páginas: [id, nome, descrição]]
  static AREAS = [
    { id: "hoje", label: "Hoje", icon: "home", color: "#5B36C9", tabs: [["hoje", "Hoje"]] },
    { id: "aprender", label: "Aprender", icon: "layers", color: "#2F62D9", tabs: [["temas", "Lições"], ["gramatica", "Gramática"], ["verbos", "Verbos"], ["tempos", "Tempos verbais"], ["preposicoes", "Preposições"]] },
    { id: "praticar", label: "Praticar", icon: "game", color: "#D93A76", tabs: [["jogo", "Jogos"], ["conversas", "Conversas"], ["textos", "Textos"], ["frases", "Frases"]] },
    { id: "rever", label: "Rever", icon: "check", color: "#12805F", tabs: [["teste", "Teste e erros"], ["dicionario", "Dicionário"]] },
    { id: "passaporte", label: "Passaporte", icon: "book", color: "#C8452D", tabs: [["progresso", "Carimbos"], ["calendario", "Calendário"], ["conquistas", "Conquistas"], ["estatisticas", "Estatísticas"], ["copia", "Cópia"]] },
  ];

  static area(tab) { return Hub.AREAS.find(a => a.tabs.some(t => t[0] === tab)) || Hub.AREAS[0]; }

  // Frase curta por baixo do nome de cada página
  static info(app, tab) {
    const p = app.progress, d = app.dict, n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
    return {
      temas: () => `${d.themes.filter(t => p.lessonComplete(t.id)).length} de ${d.themes.length} lições feitas`,
      gramatica: () => `${app.grammar.filter(l => p.grammarScore(l.id) != null).length} de ${app.grammar.length} regras feitas`,
      verbos: () => `${Verb.all().length} verbos, ${Verb.all().filter(v => v.irregular).length} irregulares`,
      tempos: () => `${TENSE_GUIDE.length} tempos, com exemplos`,
      preposicoes: () => "Onde está cada coisa",
      jogo: () => `${GameView.GAMES.length} jogos com as tuas palavras`,
      conversas: () => `${CHATS.length + ADVENTURES.length} conversas e histórias`,
      textos: () => `${Object.keys(p.data.texts).length} de ${app.texts.length} textos lidos`,
      frases: () => `${PHRASES.length} situações do dia a dia`,
      teste: () => { const k = p.dueKeys(d).length; return k ? n(k, "palavra à espera", "palavras à espera") : "Revisão em dia"; },
      dicionario: () => `${d.entries.length} palavras`,
      progresso: () => `Nível ${p.level}, ${Rank.title(p.level)}`,
      calendario: () => n(p.streak(), "dia seguido", "dias seguidos"),
      conquistas: () => `${Achievements.LIST.filter(([id]) => p.data.badges[id]).length} de ${Achievements.LIST.length}`,
      estatisticas: () => n(p.wordCount, "palavra estudada", "palavras estudadas"),
      copia: () => "Guarda o progresso num ficheiro",
    }[tab]?.() || "";
  }

  // Põe o topo certo no ecrã atual. Só refaz o desenho quando muda, para o metro não voltar ao início a cada clique
  static sync(app) {
    const el = document.getElementById("hub"), view = app.view, tab = view.hub, area = Hub.area(tab || view.tab);
    document.body.dataset.area = area.id;
    document.body.style.setProperty("--ac", area.color);
    el.hidden = !tab;
    if (!tab) { el.dataset.key = ""; return; }
    const [, name] = area.tabs.find(t => t[0] === tab), level = area.id === "aprender" ? view.city || "A1" : "", scene = level || area.id;
    if (el.dataset.key !== scene) {
      el.dataset.key = scene;
      el.innerHTML = `<div class="hubart">${CityArt.svg(scene)}<div class="hubsign"><small></small><h1></h1><p></p></div></div><div class="hubtabs" role="group" aria-label="${area.label}">${area.tabs.map(([k, l]) =>
        `<button data-action="nav" data-v="${k}"><i aria-hidden="true"></i><span>${l}</span></button>`).join("")}</div>`;
    }
    el.querySelector("small").textContent = level ? `${level}, ${CityArt.name(level)}` : area.label;
    el.querySelector("h1").textContent = name;
    el.querySelector("p").textContent = Hub.info(app, tab);
    el.querySelectorAll(".hubtabs button").forEach(b => b.dataset.v === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    const on = el.querySelector("[aria-current]"), box = on.parentElement;
    box.scrollLeft = on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
  }

  /* ----- grelhas sem cartões sozinhos na última linha ----- */

  // [seletor, largura mínima de um cartão]
  static GRIDS = [[".scgrid:not(.four)", 230], [".gamegrid", 235], [".badges", 150], [".bs-track", 125], [".vgrid", 230], [".pgrid", 240]];

  // Escolhe o número de colunas (o máximo que cabe, ou um pouco menos) que deixa menos buracos no fim
  static fit() {
    Hub.GRIDS.forEach(([sel, min]) => document.querySelectorAll(`main ${sel}`).forEach(g => {
      const n = g.children.length, gap = parseFloat(getComputedStyle(g).columnGap) || 0, max = Math.max(innerWidth < 560 && min < 240 && !g.matches(".scgrid") ? 2 : 1, Math.floor((g.clientWidth + gap) / (min + gap)));
      if (!n || !g.clientWidth) return;
      let best = Math.min(max, n);
      const holes = c => (c - n % c) % c;
      for (let c = best - 1; c >= Math.max(2, Math.ceil(max * .55)); c--) if (holes(c) < holes(best)) best = c;
      g.style.gridTemplateColumns = `repeat(${best},minmax(0,1fr))`;
    }));
  }
}
