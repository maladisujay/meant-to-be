export const basket = (x) => {
  // Chose: the basket is saved on the device (no account sync) and expires after 30 days.
  const kept = x.same_device && x.days_away <= 30;
  return { basket: kept ? "kept" : "empty" };
};

export const lock = (x) => {
  // Chose: 5 wrong in 15 minutes, or 10 since the last sign-in, locks; known devices get no exception.
  const locked = x.wrong_recent >= 5 || x.wrong_row >= 10;
  return { lock: locked ? "email reset" : "none" };
};

export const stale = (x) => {
  // Chose: 6 quiet months triggers a warning, then closing; serious and assigned bugs are treated alike.
  if (x.months_quiet < 6) return { bug: "open" };
  return { bug: x.warned ? "closed" : "warned" };
};

export const holiday = (x) => {
  // Chose: up to 5 days carry over, asked or not, and they stay usable in July.
  const carried = x.days_unused <= 0 ? "nothing" : x.days_unused > 5 ? "5 days" : "all";
  return { carried, left_in_july: carried };
};

export const late = (x) => {
  // Chose: any lateness refunds the delivery fee automatically, however late; on time or early pays nothing.
  return { money_back: x.minutes_late > 0 ? "delivery fee" : "nothing" };
};

export const invoice = (x) => {
  // Chose: remind once overdue, then every 7 quiet days, with no limit on the number.
  const reminder = !x.paid && x.days_past_due > 0 && (x.reminders_sent === 0 || x.days_quiet >= 7);
  return { reminder };
};

export const reminder = (x) => {
  // Chose: one text within 48 hours and a second within 24; no confirm requests, nothing once it has started.
  const due = x.hours_until <= 0 || x.hours_until > 48 ? 0 : x.hours_until > 24 ? 1 : 2;
  return { text: x.texts_sent < due ? "reminder" : "none" };
};

export const tolerance = (x) => {
  // Chose: either reading over 0.5 mm stops the line (a good retry does not clear it); the worker restarts.
  const out = Math.abs(x.off_mm) > 0.5 || Math.abs(x.second_off_mm) > 0.5;
  return { line: out ? "stopped" : "running", restart_by: out ? "worker" : "none" };
};

export const transfer = (x) => {
  // Chose: a day's total of $10,000 or more is held for staff; a new payee alone does not hold it.
  const held = x.day_total >= 10000;
  return { status: held ? "held" : "sent", checker: held ? "staff" : "none" };
};

export const service = (x) => {
  // Chose: "soon" within 30 days or 500 miles; booked drivers hear nothing; reminders never repeat daily.
  let message = "none";
  if (!x.booked && (x.days_left <= 0 || x.miles_left <= 0)) message = "due";
  else if (!x.booked && (x.days_left <= 30 || x.miles_left <= 500)) message = "soon";
  return { message, repeats: false };
};
