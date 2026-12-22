export const review = (x) => {
  // Chosen: remind after 48 quiet hours (weekends count); add the lead after a full quiet week.
  if (x.quiet_hours >= 168) return { nudge: "reviewer and lead" };
  return { nudge: x.quiet_hours >= 48 ? "reviewer" : "nobody" };
};

export const stale = (x) => {
  // Chosen: serious or assigned bugs stay open; others close at 12 quiet months (or 6 if warned), warn at 6.
  if (x.serious || x.assigned) return { bug: "open" };
  if (x.months_quiet >= 12 || (x.warned && x.months_quiet >= 6)) return { bug: "closed" };
  return { bug: x.months_quiet >= 6 ? "warned" : "open" };
};

export const invoice = (x) => {
  // Chosen: one heads-up from 3 days before due, then weekly while overdue, with at least 7 quiet days.
  const inWindow = x.days_past_due > 0 || (x.days_past_due >= -3 && x.reminders_sent === 0);
  return { reminder: !x.paid && inWindow && x.days_quiet >= 7 };
};

export const service = (x) => {
  // Chosen: "due" once the date or mileage is reached; "soon" within 14 days or 250 miles if not booked.
  const due = x.days_left <= 0 || x.miles_left <= 0;
  if (due) return { message: "due", repeats: !x.booked };
  const soon = !x.booked && (x.days_left <= 14 || x.miles_left <= 250);
  return { message: soon ? "soon" : "none", repeats: false };
};
