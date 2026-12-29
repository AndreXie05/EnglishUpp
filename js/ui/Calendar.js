// Calendário dos treinos: cada dia em que treinaste é uma estação cheia; dias seguidos ficam ligados por uma linha
class Calendar {
  static offset = 0; // 0 = este mês, -1 = mês passado…

  // Selo de ouro dos dias com a meta cumprida
  static get SEAL() {
    return `<svg class="cseal" viewBox="0 0 48 48" aria-hidden="true"><path d="M15 28l-5 18l8-3l5 5l4-17ZM33 28l5 18l-8-3l-5 5l-4-17Z" fill="#E5484D"/><path d="M${Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 16.5 : 19.5, a = i * Math.PI / 12; return `${(24 + r * Math.cos(a)).toFixed(1)} ${(20 + r * Math.sin(a)).toFixed(1)}`; }).join("L")}Z" fill="#DB8E08"/><circle cx="24" cy="20" r="14.5" fill="#FFC93C"/><path d="M12.5 17a12 12 0 0 1 9-9" fill="none" stroke="#FFF3BE" stroke-width="2.5" stroke-linecap="round"/><path d="M24 10l3 6.500l7 .8l-5.2 4.800l1.4 7l-6.2-3.500l-6.2 3.500l1.4-7l-5.2-4.800l7-.8Z" fill="#fff"/></svg>`;
  }

  static month(offset) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + offset, 1);
  }

  // Dia do primeiro treino (hoje, se ainda não houver nenhum)
  static firstDay(progress) {
    return Object.keys(progress.data.cal).sort()[0] || DateUtils.today();
  }

  // Quantos meses se pode recuar: até ao mês do primeiro treino
  static minOffset(progress) {
    const first = Calendar.firstDay(progress);
    const [y, m] = first.split("-").map(Number), now = new Date();
    return Math.min(0, (y - now.getFullYear()) * 12 + m - 1 - now.getMonth());
  }

  static html(progress) {
    const min = Calendar.minOffset(progress), off = Calendar.offset = Math.max(min, Math.min(0, Calendar.offset));
    const start = Calendar.month(off), y = start.getFullYear(), m = start.getMonth();
    const size = new Date(y, m + 1, 0).getDate(), pad = (start.getDay() + 6) % 7; // a semana começa à segunda
    const today = DateUtils.today(), first = Calendar.firstDay(progress), goals = new Set(progress.data.days);
    let count = 0, met = 0, rescued = 0, total = 0, best = { xp: 0 };
    const cells = Array.from({ length: size }, (_, i) => {
      const d = DateUtils.toStr(new Date(y, m, i + 1)), col = (pad + i) % 7, on = progress.trained(d), goal = goals.has(d);
      if (on) count++;
      if (goal) met++;
      const saved = !goal && !!progress.data.saved[d], kept = day => progress.trained(day) || progress.data.saved[day];
      if (saved) rescued++;
      const linkL = kept(d) && i > 0 && col > 0 && kept(DateUtils.addDays(d, -1)), linkR = kept(d) && i < size - 1 && col < 6 && kept(DateUtils.addDays(d, 1));
      const xp = progress.data.cal[d], state = saved ? "saved" : on ? (goal ? "goal" : "on") : d > today ? "future" : d === today ? "" : d >= first ? "miss" : "before";
      const label = `${DateUtils.format(d)}: ${on ? `treinaste${xp > 1 ? `, ${xp} XP` : ""}${goal ? ", meta cumprida" : ""}${saved ? ", dia recuperado" : ""}` : saved ? "dia recuperado" : d > today ? "ainda não chegou" : d === today ? "ainda não treinaste" : "não treinaste"}`;
      if (on && xp > 1) { total += xp; if (xp > best.xp) best = { xp, day: i + 1 }; }
      return `<span class="cday ${state} ${d === today ? "today" : ""} ${linkL ? "ll" : ""} ${linkR ? "lr" : ""}" role="img" aria-label="${label}" title="${label}"><i>${i + 1}</i>${goal ? Calendar.SEAL : on || saved ? `<em>${saved ? "✓" : "•"}</em>` : ""}<small>${on && xp > 1 ? `${xp} XP` : d === today ? "Hoje" : ""}</small></span>`;
    }).join("");
    const name = start.toLocaleDateString("pt-PT", { month: "long" }), box = (n, t) => `<div><b>${n}</b><span>${t}</span></div>`;
    return `<div class="calmain"><div class="calart">${SeasonArt.svg(m)}
        <h3 aria-live="polite">${name[0].toUpperCase()}${name.slice(1)}<small>${y}</small></h3><span class="calmv"><button class="calnav" data-action="calmove" data-v="-1" aria-label="Mês anterior" ${off <= min ? "disabled" : ""}>←</button><button class="calnav" data-action="calmove" data-v="1" aria-label="Mês seguinte" ${off >= 0 ? "disabled" : ""}>→</button></span></div>
      <div class="calgrid">${["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map(d => `<b>${d}</b>`).join("")}${"<span></span>".repeat(pad)}${cells}</div>
      <div class="callegend"><span>${Calendar.SEAL}Meta cumprida</span><span><i class="on"></i>Treinaste</span><span><i class="miss"></i>Não treinaste</span>${rescued ? `<span><i class="saved"></i>Recuperado</span>` : ""}</div></div>
      <div class="calside"><div class="calnums">${box(count, count === 1 ? "dia de treino" : "dias de treino")}${box(met, met === 1 ? "meta cumprida" : "metas cumpridas")}${box(total, "XP neste mês")}${box(best.day ? `Dia ${best.day}` : "–", best.day ? `o melhor, ${best.xp} XP` : "o teu melhor dia")}</div>
        <div class="strks">${Calendar.streaks(progress)}</div></div>`;
  }

  // Doze meses a partir do primeiro treino (ou os últimos doze): um quadradinho por dia; toca-se para abrir o mês
  static year(progress) {
    const from = Math.max(Calendar.minOffset(progress), -11), goals = new Set(progress.data.days);
    return `<section class="panel calyear"><h2>Mês a mês</h2><div class="calmonths">${Array.from({ length: 12 }, (_, k) => {
      const off = from + k, s = Calendar.month(off), y = s.getFullYear(), m = s.getMonth(), size = new Date(y, m + 1, 0).getDate(), name = s.toLocaleDateString("pt-PT", { month: "long" });
      let n = 0;
      const dots = Array.from({ length: size }, (_, i) => { const d = DateUtils.toStr(new Date(y, m, i + 1)), on = progress.trained(d); if (on) n++; return `<i class="${goals.has(d) ? "goal" : on ? "on" : progress.data.saved[d] ? "saved" : ""}"></i>`; }).join("");
      return `<button data-action="calgo" data-v="${off}" ${off > 0 ? "disabled" : ""} aria-pressed="${off === Calendar.offset}"><b>${name[0].toUpperCase()}${name.slice(1)}</b><span class="cmdots" aria-hidden="true">${"<u></u>".repeat((s.getDay() + 6) % 7)}${dots}</span><small>${off > 0 ? "Por vir" : n === 1 ? "1 dia" : `${n} dias`}</small></button>`;
    }).join("")}</div></section>`;
  }

  // Sequências de dias (meta cumprida) e de semanas (3 dias de treino ou mais)
  static streaks(progress) {
    const day = progress.streak(), week = progress.weekStreak(), need = Progress.WEEK_DAYS, done = Math.min(need, week.now);
    const s = n => (n === 1 ? "" : "s"), r = progress.rescuable, did = Math.min(Progress.RESCUE, progress.todayCount);
    const lost = r ? `<div class="strk rescue"><div class="stbig">${did}/${Progress.RESCUE}</div><div><b>Falhaste ontem, mas dá para recuperar</b>
          <span class="wpips" aria-hidden="true">${Array.from({ length: Progress.RESCUE }, (_, i) => `<i class="${i < did ? "on" : ""}"></i>`).join("")}</span>
          <small>Faz ${Progress.RESCUE} exercícios hoje para não perderes ${r.n === 1 ? "o teu dia seguido" : `os teus ${r.n} dias seguidos`}. Também contam para a meta de hoje.</small></div></div>` : "";
    return `${lost}<div class="strk ${progress.goalMet ? "lit" : ""}"><div class="stbig">${day}</div><div><b>dia${s(day)} seguido${s(day)}</b>
          <small>${progress.goalMet ? "Meta de hoje cumprida." : day ? "Cumpre a meta de hoje para não a perderes." : "Cumpre a meta de hoje para começar."}</small><small>Recorde: ${progress.longestStreak()}</small></div></div>
      <div class="strk ${week.now >= need ? "lit" : ""}"><div class="stbig">${week.streak}</div><div><b>semana${s(week.streak)} seguida${s(week.streak)}</b>
          <span class="wpips" aria-hidden="true">${Array.from({ length: need }, (_, i) => `<i class="${i < done ? "on" : ""}"></i>`).join("")}</span>
          <small>${week.now >= need ? `Esta semana já conta: ${week.now} dias de treino.` : `Esta semana: ${week.now} de ${need} dias de treino.`}</small><small>Recorde: ${week.best}</small></div></div>`;
  }

  // Página do calendário: o mês grande, os números e as sequências ao lado, e os meses todos em baixo
  static card(progress) {
    return `<section class="panel calpage" id="traincal">${Calendar.html(progress)}</section>${Calendar.year(progress)}`;
  }

  // Resumo da semana: um dia por carruagem, de segunda a domingo, e as duas sequências
  static week(progress) {
    const today = DateUtils.today(), col = (new Date().getDay() + 6) % 7, goals = new Set(progress.data.days), n = progress.streak(), w = progress.weekStreak().streak;
    const days = ["S", "T", "Q", "Q", "S", "S", "D"].map((l, i) => {
      const d = DateUtils.addDays(today, i - col), on = progress.trained(d), goal = goals.has(d), saved = progress.data.saved[d];
      const state = goal ? "goal" : on ? "on" : saved ? "saved" : "";
      return `<span class="wkday ${state} ${d === today ? "today" : ""}" role="img" aria-label="${DateUtils.format(d)}: ${goal ? "meta cumprida" : on ? "treinaste" : saved ? "dia recuperado" : d > today ? "ainda não chegou" : "sem treino"}">${goal ? `<i>${Calendar.SEAL}</i>` : `<i>${saved ? "✓" : ""}</i>`}${l}</span>`;
    }).join("");
    const r = progress.rescuable, did = Math.min(Progress.RESCUE, progress.todayCount);
    return `<section class="panel wkcard"><div class="wktop"><b>${n}</b><div><h2>${n === 1 ? "dia seguido" : "dias seguidos"}</h2><span class="muted">${w} ${w === 1 ? "semana seguida" : "semanas seguidas"}, recorde de ${progress.longestStreak()} dias</span></div></div>
      <div class="wkdays">${days}</div>
      ${r ? `<p class="wkresc"><b>Falhaste ontem, mas dá para recuperar.</b> Faz ${Progress.RESCUE} exercícios hoje: já vais em ${did}.</p>` : ""}
      <button class="linkbtn" data-action="nav" data-v="calendario">Ver o calendário</button></section>`;
  }

  static move(progress, n) {
    Calendar.offset += n;
    const box = document.getElementById("traincal");
    if (!box) return;
    box.innerHTML = Calendar.html(progress);
    document.querySelectorAll(".calmonths button").forEach(b => b.setAttribute("aria-pressed", Number(b.dataset.v) === Calendar.offset));
    const btn = box.querySelector(`[data-v="${n}"]`);
    if (btn) (btn.disabled ? box.querySelector(".calnav:not(:disabled)") : btn)?.focus();
  }

  static open(progress, offset) {
    Calendar.offset = offset;
    Calendar.move(progress, 0);
    document.getElementById("traincal").scrollIntoView({ behavior: Fx.motion ? "smooth" : "auto", block: "start" });
  }
}
