// Calendário dos treinos: cada dia em que treinaste é uma estação cheia; dias seguidos ficam ligados por uma linha
class Calendar {
  static offset = 0; // 0 = este mês, -1 = mês passado…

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
    let count = 0, met = 0, rescued = 0;
    const cells = Array.from({ length: size }, (_, i) => {
      const d = DateUtils.toStr(new Date(y, m, i + 1)), col = (pad + i) % 7, on = progress.trained(d), goal = goals.has(d);
      if (on) count++;
      if (goal) met++;
      const saved = !goal && !!progress.data.saved[d], kept = day => progress.trained(day) || progress.data.saved[day];
      if (saved) rescued++;
      const linkL = kept(d) && col > 0 && kept(DateUtils.addDays(d, -1)), linkR = kept(d) && col < 6 && kept(DateUtils.addDays(d, 1));
      const xp = progress.data.cal[d], state = saved ? "saved" : on ? (goal ? "goal" : "on") : d > today ? "future" : d === today ? "" : d >= first ? "miss" : "before";
      const label = `${DateUtils.format(d)}: ${on ? `treinaste${xp > 1 ? `, ${xp} XP` : ""}${goal ? ", meta cumprida" : ""}${saved ? ", dia recuperado" : ""}` : saved ? "dia recuperado" : d > today ? "ainda não chegou" : d === today ? "ainda não treinaste" : "não treinaste"}`;
      return `<span class="cday ${state} ${d === today ? "today" : ""} ${linkL ? "ll" : ""} ${linkR ? "lr" : ""}" role="img" aria-label="${label}" title="${label}"><i>${i + 1}</i></span>`;
    }).join("");
    const name = start.toLocaleDateString("pt-PT", { month: "long", year: "numeric" });
    return `<div class="calhead"><button class="calnav" data-action="calmove" data-v="-1" aria-label="Mês anterior" ${off <= min ? "disabled" : ""}>←</button>
        <h3 aria-live="polite">${name[0].toUpperCase()}${name.slice(1)}</h3>
        <button class="calnav" data-action="calmove" data-v="1" aria-label="Mês seguinte" ${off >= 0 ? "disabled" : ""}>→</button></div>
      <div class="calgrid"><b>S</b><b>T</b><b>Q</b><b>Q</b><b>S</b><b>S</b><b>D</b>${"<span></span>".repeat(pad)}${cells}</div>
      <div class="callegend"><span><i class="goal"></i>Meta cumprida</span><span><i class="on"></i>Treinaste</span><span><i class="miss"></i>Não treinaste</span>${rescued ? `<span><i class="saved"></i>Recuperado</span>` : ""}</div>
      <p class="muted calsum">${count ? `${count} dia${count === 1 ? "" : "s"} de treino neste mês, ${met} com a meta cumprida.` : "Ainda sem treinos neste mês."}</p>`;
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

  static move(progress, n) {
    Calendar.offset += n;
    const box = document.getElementById("traincal");
    if (!box) return;
    box.innerHTML = Calendar.html(progress);
    const btn = box.querySelector(`[data-v="${n}"]`);
    (btn.disabled ? box.querySelector(".calnav:not(:disabled)") : btn)?.focus();
  }
}
