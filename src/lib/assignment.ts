// Two administrators have already read the same vacant bed in this schedule.
export function assignBed(strategy: string, reverse: boolean) {
  const order = reverse ? ["Ravi", "Mira"] : ["Mira", "Ravi"];
  const occupants: string[] = [];
  return order.map(student => {
    const conflict = strategy === "Unique constraint" && occupants.length > 0;
    if (!conflict) occupants.push(student);
    return { student, conflict };
  });
}
