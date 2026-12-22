export const review = (x) => {
  // Chosen: remind after 24 clock hours (weekends count), add the lead after 72; unfinished comments don't reset the wait.
  const nudge = x.hours_waiting >= 72 ? "reviewer and lead" : x.hours_waiting >= 24 ? "reviewer" : "nobody";
  return { nudge };
};

export const stale = (x) => {
  // Chosen: close at 24 months old, or after an unanswered warning; warn at 12 quiet months; severity and assignee don't exempt.
  if (x.months_open >= 24 || (x.warned && x.months_quiet >= 12)) return { bug: "closed" };
  return { bug: x.months_quiet >= 12 ? "warned" : "open" };
};

export const holiday = (x) => {
  // Chosen: anyone who asked in time keeps every unused day, with no cap and no July expiry.
  const days = x.asked && x.days_unused > 0 ? "all" : "nothing";
  return { carried: days, left_in_july: days };
};

export const late = (x) => {
  // Chosen: 60+ minutes late refunds everything automatically; 30-59 minutes refunds the delivery fee only if asked.
  if (x.minutes_late >= 60) return { money_back: "everything" };
  return { money_back: x.asked && x.minutes_late >= 30 ? "delivery fee" : "nothing" };
};

export const reminder = (x) => {
  // Chosen: one text only, within 48 hours; under 4 hours it is a plain reminder, as there is little time to confirm.
  if (x.texts_sent > 0 || x.hours_until <= 0 || x.hours_until > 48) return { text: "none" };
  return { text: x.hours_until < 4 ? "reminder" : "confirm request" };
};

export const transfer = (x) => {
  // Chosen: hold any single transfer of $10,000 or more for the sender's code; daily total and new payee don't matter.
  const held = x.amount >= 10000;
  return { status: held ? "held" : "sent", checker: held ? "sender" : "none" };
};
