// Fim da Viagem do dia: o resumo das três paragens
class TripView extends View {
  get tab() { return "hoje"; }

  render() {
    const trip = this.app.trip, n = trip.count, p = this.progress;
    const left = p.spun ? p.goal - p.todayCount : 0;
    const goal = !p.spun ? "Falta só rodares a roleta da meta de hoje, no ecrã Hoje." : left > 0 ? `Para a sequência subir faltam ${left} exercício${left > 1 ? "s" : ""}.` : "A meta de hoje também está cumprida.";
    return `<section class="runover"><h1>Viagem completa</h1>
      <p>${n === 1 ? "É a tua primeira viagem." : `Já fizeste ${n} viagens.`} Ganhaste mais ${DailyTrip.XP} XP de bónus. ${goal}</p></section>
      <section class="panel">${trip.line()}</section>
      <div class="row" style="justify-content:center"><button class="btn" data-action="nav" data-v="hoje">Voltar a Hoje</button><button class="btn ghost" data-action="run">Jogar o Último metro</button></div>`;
  }
}
