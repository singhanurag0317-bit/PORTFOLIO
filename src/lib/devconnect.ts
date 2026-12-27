// Campus atlas fixture and scoring rules from DevConnect, revision 6981819.
export function matchCampus(skills: string[], role: string, hours: number | null) {
  const known = new Set(skills.map(s => s.toLowerCase().trim()).filter(Boolean));
  const matches = ["react", "css"].filter(s => known.has(s)).length;
  const factors = [
    { name: "Skills", weight: 70, value: known.size ? matches / 2 : null },
    { name: "Role", weight: 20, value: role ? Number(role === "Frontend") : null },
    { name: "Availability", weight: 10, value: hours === null ? null : Math.min(1, hours / 4) },
  ];
  const total = factors.reduce((sum, f) => sum + (f.value === null ? 0 : f.weight), 0);
  const rows = factors.map(f => ({
    ...f, points: f.value === null ? null : f.value * f.weight / total * 100,
  }));
  return { rows, total, score: total ? Math.min(100, rows.reduce((sum, r) => sum + (r.points ?? 0), 0)) : null };
}

// The separate-read branch is a counterexample. Both writes use the same snapshot.
export function reviewPair(conditional: boolean, owner: boolean, reverse: boolean) {
  let slots = 1;
  const snapshot = slots;
  const pending = new Set(["Ira", "Sam"]);
  const order = [...pending];
  if (reverse) order.reverse();
  const results = order.map(name => {
    const available = conditional ? slots : snapshot;
    const accepted = owner && pending.has(name) && available > 0;
    if (accepted) {
      pending.delete(name);
      slots = available - 1;
    }
    return { name, accepted };
  });
  return { slots, results, accepted: results.filter(r => r.accepted).length };
}
