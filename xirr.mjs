export function calculateXIRR(cashflows, guess = 0.1) {
  if (!cashflows || cashflows.length < 2) return 0;
  const t0 = new Date(cashflows[0].date).getTime();
  const years = cashflows.map(cf => (new Date(cf.date).getTime() - t0) / (365 * 24 * 3600 * 1000));

  let rate = guess;
  for (let iter = 0; iter < 100; iter++) {
    let npv = 0, dNpv = 0;
    for (let i = 0; i < cashflows.length; i++) {
      const f = Math.pow(1 + rate, years[i]);
      npv += cashflows[i].amount / f;
      dNpv -= (years[i] * cashflows[i].amount) / (f * (1 + rate));
    }
    if (Math.abs(dNpv) < 1e-10) break;
    const next = rate - npv / dNpv;
    if (Math.abs(next - rate) < 1e-7) return Number((next * 100).toFixed(2));
    rate = next;
  }
  return Number((rate * 100).toFixed(2));
}

export function forecastCashFlowClashes(startingLiquidPaise, scheduledBills) {
  const sorted = [...scheduledBills].sort((a, b) => a.dayOfMonth - b.dayOfMonth);
  let running = startingLiquidPaise;
  const clashes = [];
  for (const bill of sorted) {
    running -= bill.amountPaise;
    if (running < 0) {
      clashes.push({ billName: bill.name, dayOfMonth: bill.dayOfMonth, shortfallPaise: Math.abs(running) });
    }
  }
  return { endingBalancePaise: running, clashes };
}
