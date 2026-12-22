export const booking = (x) => {
  // Choice: exactly 24 hours counts as enough notice; if nothing was paid, nothing comes back.
  const refund = x.paid <= 0 ? "none" : x.hours_before >= 24 ? "all" : "half";
  return { cancelled: true, refund };
};

export const review = (x) => {
  // Choice: waiting runs from the request, weekends included; unfinished activity does not reset it.
  if (x.hours_waiting >= 72) return { nudge: "reviewer and lead" };
  return { nudge: x.hours_waiting >= 24 ? "reviewer" : "nobody" };
};

export const stale = (x) => {
  // Choice: severity, assignment and warnings do not change the age-and-quiet rule.
  return { bug: x.months_open >= 12 && x.months_quiet >= 3 ? "closed" : "open" };
};

export const discount = (x) => {
  // Choice: every order this month by a returning customer gets it, not only the first; 12 months inclusive.
  const returning = x.has_ordered && x.months_since <= 12;
  return { percent_off: x.this_month && returning ? 10 : 0 };
};

export const late = (x) => {
  // Choice: exactly 60 minutes is not yet late; asking does not change the outcome.
  return { money_back: x.minutes_late > 60 ? "everything" : "nothing" };
};

export const fridge = (x) => {
  // Choice: the manager is called once it reaches 30 minutes above 8°C.
  if (x.temperature <= 8) return { warned: "nobody" };
  return { warned: x.minutes_warm >= 30 ? "team and manager" : "team" };
};

export const reminder = (x) => {
  // Choice: 48 hours inclusive; nothing once the appointment time has arrived.
  const due = x.hours_until > 0 && x.hours_until <= 48 && x.texts_sent === 0;
  return { text: due ? "confirm request" : "none" };
};
