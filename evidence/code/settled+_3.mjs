export const review = (x) => {
  // Chose: due at 48 quiet hours, weekends counted; only the reviewer is reminded, never the lead.
  return { nudge: x.quiet_hours >= 48 ? "reviewer" : "nobody" };
};

export const stale = (x) => {
  // Chose: serious or assigned bugs stay open; others close at 12 quiet months, warned or not.
  const close = x.months_quiet >= 12 && !x.serious && !x.assigned;
  return { bug: close ? "closed" : "open" };
};
