// Separadores do topo, com ícones desenhados (SVG) e uma cor por secção
class NavBar {
  static ITEMS = [["hoje", "Hoje", "home", "#FFB627"], ["jogo", "Jogo", "game", "#F4656A"], ["temas", "Temas", "layers", "#4C93FF"],
    ["teste", "Teste", "check", "#3DBE7F"], ["textos", "Textos", "file", "#1FBFAA"], ["frases", "Frases", "chat", "#B27BEB"],
    ["gramatica", "Gramática", "pen", "#8C8DF5"], ["dicionario", "Dicionário", "book", "#F062B0"], ["progresso", "Progresso", "chart", "#27BEE0"]];

  // Traços dos ícones (grelha 24×24)
  static ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r=".6" fill="currentColor"/><circle cx="18" cy="14" r=".6" fill="currentColor"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9"/>',
    file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8Z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h5"/>',
    chat: '<path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1-4.4A8.5 8.5 0 1 1 20.5 12Z"/><path d="M8.5 10.5h7M8.5 14h4.5"/>',
    pen: '<path d="M4 20l1-4.5L16 4.5a2.1 2.1 0 0 1 3 3L8 18.5Z"/><path d="m14 6.5 3 3"/><path d="M13 20h7"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v14H6.5A2.5 2.5 0 0 0 4 19.5Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><circle cx="12" cy="9.5" r="3"/><path d="m14.2 11.7 2 2"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    chart: '<path d="M3.5 3.5v17h17"/><path d="m7.5 15 4-4.5 3 3 5.5-6"/><path d="M15.5 7.5H20V12"/>',
  };

  static icon(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NavBar.ICONS[name]}</svg>`;
  }

  constructor(app) {
    this.app = app;
    this.el = document.getElementById("nav");
    this.info = document.getElementById("topinfo");
    // Altura do cabeçalho, para a barra da Viagem do dia parar logo por baixo dele
    const head = this.el.closest("header") || document.querySelector("header");
    new ResizeObserver(() => document.documentElement.style.setProperty("--headh", `${head.offsetHeight}px`)).observe(head);
    // No telemóvel cabem quatro separadores; o "Mais" abre os outros
    this.el.addEventListener("click", e => {
      const more = e.target.closest(".navmore");
      if (more) more.setAttribute("aria-expanded", this.el.classList.toggle("open"));
    });
  }

  // Ao lado do nome da app: a sequência de dias e o nível
  renderInfo() {
    if (!this.info) return;
    const p = this.app.progress, lit = p.data.days.includes(DateUtils.today());
    this.info.innerHTML = `<span class="ti ${lit ? "lit" : ""}"><b>${p.streak()}</b> dia${p.streak() === 1 ? "" : "s"}</span><span class="ti">Nível <b>${p.level}</b></span>`;
  }

  render() {
    this.renderInfo();
    const due = this.app.progress.dueKeys(this.app.dict).length;
    const current = this.app.view.tab;
    this.el.innerHTML = NavBar.ITEMS.map(([k, label, icon, color]) =>
      `<button data-action="nav" data-v="${k}" style="--nc:${color}" ${current === k ? 'aria-current="page"' : ""}><span class="navicon">${NavBar.icon(icon)}</span><span class="navlabel">${label}</span>${
        k === "teste" && due ? `<span class="badge">${due}</span>` : ""}</button>`).join("") + `<button class="navmore ${NavBar.ITEMS.slice(4).some(i => i[0] === current) ? "has" : ""}" type="button" aria-expanded="false"><span class="navicon">${NavBar.icon("more")}</span><span class="navlabel">Mais</span></button>`;
    this.el.classList.remove("open");
  }
}
