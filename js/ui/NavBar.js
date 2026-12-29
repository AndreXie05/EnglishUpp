// Menu com as cinco zonas do site (Hub.AREAS), com ícones desenhados (SVG) e uma cor por zona
class NavBar {
  // Traços dos ícones (grelha 24×24)
  static ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r=".6" fill="currentColor"/><circle cx="18" cy="14" r=".6" fill="currentColor"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9"/>',
    book: '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><circle cx="12" cy="10" r="3.8"/><path d="M8.2 10h7.6M12 6.2c-2 2.4-2 5.2 0 7.6M12 6.2c2 2.4 2 5.2 0 7.6M9 17.8h6"/>',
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
    const area = Hub.area(this.app.view.hub || this.app.view.tab);
    this.el.innerHTML = Hub.AREAS.map(a =>
      `<button data-action="nav" data-v="${a.tabs[0][0]}" style="--nc:${a.color}" ${a === area ? 'aria-current="page"' : ""}><span class="navicon">${NavBar.icon(a.icon)}</span><span class="navlabel">${a.label}</span>${
        a.id === "rever" && due ? `<span class="badge">${due > 99 ? "99+" : due}</span>` : ""}</button>`).join("");
  }
}
