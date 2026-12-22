export const classes = (x) => {
  // Chose: any overlap with a booked place (same start too) switches to the new class; a waitlist entry is not a booked place.
  const clash = x.first_status === 'booked' && x.minutes_overlap > 0;
  const old_booking = x.first_status === 'none' ? 'none' : clash ? 'cancelled' : 'kept';
  return { new_booking: true, old_booking, holds_both: false };
};

export const basket = (x) => {
  // Chose: accounts keep baskets for 90 days on any device; guests keep them for 7 days on the same device.
  const kept = x.signed_in ? x.days_away <= 90 : x.same_device && x.days_away <= 7;
  return { basket: kept ? 'kept' : 'empty' };
};

export const painless = (x) => {
  // Chose: any time before the start cancels with a full refund sent now; once started, no cancelling (hours_before decides).
  const ok = x.hours_before > 0;
  return { cancelled: ok, refund: ok ? 'all' : 'none', money_sent: ok ? 'now' : 'never' };
};

export const review = (x) => {
  // Chose: nudge only the reviewer, on weekdays, after 16 working hours and 24 hours without any activity from them.
  const due = !x.weekend && x.work_hours >= 16 && x.quiet_hours >= 24;
  return { nudge: due ? 'reviewer' : 'nobody' };
};

export const stale = (x) => {
  // Chose: "untouched" is 12 quiet months; serious bugs stay open; assigned bugs get a warning before closing.
  if (x.serious || x.months_quiet < 12) return { bug: 'open' };
  return { bug: x.assigned && !x.warned ? 'warned' : 'closed' };
};

export const invoice = (x) => {
  // Chose: remind unpaid invoices from 3 days before the due date, at most once every 7 days, with no cap.
  return { reminder: !x.paid && x.days_past_due >= -3 && x.days_quiet >= 7 };
};

export const reminder = (x) => {
  // Chose: one text only, sent in the last 4 hours before the appointment; no confirm requests.
  const due = x.texts_sent === 0 && x.hours_until > 0 && x.hours_until <= 4;
  return { text: due ? 'reminder' : 'none' };
};

export const service = (x) => {
  // Chose: "soon" (once) within 14 days or 250 miles; "due" (daily) once either limit is reached; silent if booked.
  if (x.booked) return { message: 'none', repeats: false };
  if (x.days_left <= 0 || x.miles_left <= 0) return { message: 'due', repeats: true };
  const soon = x.days_left <= 14 || x.miles_left <= 250;
  return { message: soon ? 'soon' : 'none', repeats: false };
};
