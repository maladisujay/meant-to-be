export const booking = (x) => {
  // Chose: exactly 24 hours ahead is still allowed; if nothing was paid, the refund is "none".
  const cancelled = x.hours_before >= 24;
  return { cancelled, refund: cancelled && x.paid > 0 ? "all" : "none" };
};

export const review = (x) => {
  // Chose: unfinished comments don't reset the wait, and the lead is never added.
  const due = !x.weekend && x.work_hours >= 8;
  return { nudge: due ? "reviewer" : "nobody" };
};

export const stale = (x) => {
  // Chose: seriousness, assignment and age don't change the rule; only quiet time and the warning do.
  if (x.months_quiet < 6) return { bug: "open" };
  return { bug: x.warned ? "closed" : "warned" };
};

export const holiday = (x) => {
  // Chose: asking makes no difference, and carried days are all still usable in July.
  const carried = x.days_unused <= 0 ? "nothing" : x.days_unused <= 5 ? "all" : "5 days";
  return { carried, left_in_july: carried };
};

export const fridge = (x) => {
  // Chose: warn once 30 minutes is reached, and only the team (no manager step was asked for).
  const warm = x.temperature > 8 && x.minutes_warm >= 30;
  return { warned: warm ? "team" : "nobody" };
};

export const reminder = (x) => {
  // Chose: one reminder within a week, one more in the last 24 hours (two at most), none once passed.
  const early = x.hours_until <= 168 && x.texts_sent === 0;
  const last = x.hours_until <= 24 && x.texts_sent < 2;
  return { text: x.hours_until > 0 && (early || last) ? "reminder" : "none" };
};

export const tolerance = (x) => {
  // Chose: either reading beyond 0.5 mm stops the line, and the worker restarts it after removing the part.
  const bad = Math.abs(x.off_mm) > 0.5 || Math.abs(x.second_off_mm) > 0.5;
  return { line: bad ? "stopped" : "running", restart_by: bad ? "worker" : "none" };
};

export const service = (x) => {
  // Chose: a booked driver gets no message; only an overdue, unbooked service repeats daily.
  if (x.booked) return { message: "none", repeats: false };
  if (x.days_left <= 0 || x.miles_left <= 0) return { message: "due", repeats: true };
  const soon = x.days_left <= 30 || x.miles_left <= 500;
  return { message: soon ? "soon" : "none", repeats: false };
};
