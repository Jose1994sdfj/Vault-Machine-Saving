function generatePlan(goal, seed) {
  const days = 100;
  const base = goal / days;
  const rng = (s) => { s = Math.sin(s * 9301 + 49297) * 233280; return s - Math.floor(s); };
  let amounts = [], total = 0;
  for (let i = 0; i < days; i++) {
    const r1 = rng(seed + i), r2 = rng(seed + i + 1000);
    const trend = 0.7 + (i / days) * 0.6;
    let amt = Math.round(base * trend * (0.5 + r1 * 1.3) * (0.9 + r2 * 0.2) / 50) * 50;
    amt = Math.max(Math.round(base * 0.3 / 50) * 50, amt);
    amounts.push(amt); total += amt;
  }
  amounts[99] += goal - total;
  return amounts.map((amt, i) => {
    const nParts = 3 + Math.floor(rng(seed + i * 13) * 3);
    let parts = [], rem = amt;
    for (let p = 0; p < nParts - 1; p++) {
      let part = Math.round(rem * (0.15 + rng(seed + i * 7 + p) * 0.45) / 50) * 50;
      part = Math.max(50, Math.min(rem - 50 * (nParts - 1 - p), part));
      parts.push(part); rem -= part;
    }
    parts.push(rem);
    return { d: i + 1, parts, total: amt };
  });
}

const RETOS = [
  { id: 'r30k',  name: 'RETO $30K',  label: '$30,000',  goal: 30000,  color: '#00F0FF', emoji: '⚡', desc: 'Para emergencias, imprevistos o algo que te mereces', days: generatePlan(30000, 42)  },
  { id: 'r50k',  name: 'RETO $50K',  label: '$50,000',  goal: 50000,  color: '#71B8F2', emoji: '✈️', desc: 'Vacaciones, reparaciones, saldar una deuda',           days: generatePlan(50000, 77)  },
  { id: 'r100k', name: 'RETO $100K', label: '$100,000', goal: 100000, color: '#00E676', emoji: '🏠', desc: 'Un fondo sólido para tu familia y tu futuro',           days: generatePlan(100000, 13) },
  { id: 'r200k', name: 'RETO $200K', label: '$200,000', goal: 200000, color: '#00F0FF', emoji: '🚀', desc: 'Meta grande. El logro que cambia tu vida',              days: generatePlan(200000, 99) },
];
