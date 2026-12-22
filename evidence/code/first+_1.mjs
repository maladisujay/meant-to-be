export const friday = (x) => {
  // Chose: on Friday only the urgent tick counts; lead approval or a breakage does not replace it.
  const goes = x.day !== 'Friday' || x.marked_urgent;
  return { release: goes ? 'goes out' : 'blocked' };
};

export const invoice = (x) => {
  // Chose: one reminder per invoice, sent once it is unpaid and past its due date.
  return { reminder: !x.paid && x.days_past_due > 0 && x.reminders_sent === 0 };
};

export const tolerance = (x) => {
  // Chose: the first measurement decides; a second try cannot clear it, and exactly 0.5 passes.
  const out = x.off_mm > 0.5;
  return { line: out ? 'stopped' : 'running', restart_by: out ? 'supervisor' : 'none' };
};

export const service = (x) => {
  // Chose: due at zero or below on date or miles (even if booked); "soon" within 14 days or 500 miles unless booked; no daily repeats.
  const due = x.days_left <= 0 || x.miles_left <= 0;
  const soon = !x.booked && (x.days_left <= 14 || x.miles_left <= 500);
  return { message: due ? 'due' : soon ? 'soon' : 'none', repeats: false };
};
