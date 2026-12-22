export const stale = (x) => {
  // Chose: close if a warning got no reply, or 12+ months old and 3+ quiet; assigned bugs are warned first.
  if (x.warned) return { bug: "closed" };
  const old = x.months_open >= 12 && x.months_quiet >= 3;
  return { bug: !old ? "open" : x.assigned ? "warned" : "closed" };
};

export const late = (x) => {
  // Chose: an hour or more late is refunded in full automatically; less gets nothing, asked or not.
  return { money_back: x.minutes_late >= 60 ? "everything" : "nothing" };
};
