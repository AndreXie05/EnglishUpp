// Estilo visual da app: viagem (o principal), crianças, jovens ou adultos. Só muda o aspeto; guarda-se numa chave própria, fora do progresso
class Skin {
  static KEY = "englishupp-estilo";
  static NEW = "englishupp-estilo-viagem";
  static ALL = [
    ["viagem", "Viagem", "Cores fortes, como as placas do metro"],
    ["criancas", "Crianças", "Azul claro e letras redondas"],
    ["jovens", "Jovens", "O metro à noite, escuro"],
    ["adultos", "Adultos", "Sóbrio, com menos animação"],
  ];

  static get current() {
    try {
      // O estilo Viagem estreia-se uma vez para toda a gente; depois manda o que escolheres
      if (!localStorage.getItem(Skin.NEW)) {
        localStorage.setItem(Skin.NEW, "1");
        localStorage.setItem(Skin.KEY, "viagem");
      }
      const s = localStorage.getItem(Skin.KEY);
      return Skin.ALL.some(x => x[0] === s) ? s : "viagem";
    } catch (e) { return "viagem"; }
  }

  static apply(name = Skin.current) {
    const el = document.documentElement;
    el.dataset.skin = name;
    el.dataset.theme = name === "jovens" ? "dark" : "light";
  }

  static set(name) {
    try { localStorage.setItem(Skin.KEY, name); } catch (e) {}
    Skin.apply(name);
    Skin.mark();
  }

  static mark() {
    const cur = document.documentElement.dataset.skin;
    Skin.box?.querySelectorAll("[data-skin-pick]").forEach(b => b.setAttribute("aria-pressed", b.dataset.skinPick === cur));
  }

  // Janela com os estilos; ao carregar num, vê-se logo o resultado por trás
  static open() {
    if (!Skin.box) {
      const d = Skin.box = document.createElement("dialog");
      d.className = "skinbox";
      d.setAttribute("aria-label", "Escolher o estilo");
      d.innerHTML = `<h2>Escolhe o estilo</h2><div class="skins">${Skin.ALL.map(([id, name, desc]) =>
        `<button type="button" data-skin-pick="${id}" class="skin sk-${id}"><span class="skprev" aria-hidden="true"><i></i><i></i><i></i></span><b>${name}</b><span>${desc}</span></button>`).join("")}</div>
        <p class="muted">Só muda o aspeto. As lições e o teu progresso ficam iguais.</p><button type="button" class="btn" data-skin-close>Feito</button>`;
      d.addEventListener("click", e => {
        const pick = e.target.closest("[data-skin-pick]");
        if (pick) Skin.set(pick.dataset.skinPick);
        else if (e.target === d || e.target.closest("[data-skin-close]")) d.close();
      });
      d.addEventListener("keydown", e => e.stopPropagation()); // as teclas não chegam ao exercício por trás
      document.body.appendChild(d);
    }
    Skin.mark();
    Skin.box.showModal();
  }
}
if (document.documentElement) Skin.apply();
