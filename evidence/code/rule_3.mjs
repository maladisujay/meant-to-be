export const lock = (x) => {
  // Open choice: the lock counts wrong tries since the last success (any device, any pace); only support opens it.
  return { lock: x.wrong_row >= 10 ? "call support" : "none" };
};

export const friday = (x) => {
  // Open choice: urgent = fixes a live breakage; the tick and lead approval don't change the outcome.
  const blocked = x.day === "Friday" && !x.broken_now;
  return { release: blocked ? "blocked" : "goes out" };
};

export const review = (x) => {
  // Open choice: 48 calendar hours of reviewer silence, weekends included; no escalation to the lead.
  return { nudge: x.quiet_hours >= 48 ? "reviewer" : "nobody" };
};

export const stale = (x) => {
  // Open choice: close at 12 quiet months with no separate warning step; serious or assigned bugs stay open.
  const close = !x.serious && !x.assigned && x.months_quiet >= 12;
  return { bug: close ? "closed" : "open" };
};

export const fridge = (x) => {
  // Open choice: warn the team as soon as it is above 7°C, however long it has been; no manager escalation.
  return { warned: x.temperature > 7 ? "team" : "nobody" };
};

export const service = (x) => {
  // Open choice: due when either the date or mileage is reached (zero counts); no "soon" notice; daily only if unbooked.
  const due = x.days_left <= 0 || x.miles_left <= 0;
  return { message: due ? "due" : "none", repeats: due && !x.booked };
};
