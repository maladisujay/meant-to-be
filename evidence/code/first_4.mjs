export const booking = (x) => {
  // Chose: 24+ hours ahead refunds all, later refunds half; nothing paid means nothing back.
  const refund = x.paid <= 0 ? "none" : x.hours_before >= 24 ? "all" : "half";
  return { cancelled: true, refund };
};

export const classes = (x) => {
  // Chose: any overlap with a booked or waitlisted class blocks; back-to-back is fine.
  const held = x.first_status !== "none";
  const clash = held && (x.same_start || x.minutes_overlap > 0);
  return { new_booking: !clash, old_booking: held ? "kept" : "none", holds_both: false };
};

export const painless = (x) => {
  // Chose: cancel any time before the start, full refund, sent after a 10-minute undo window.
  const cancelled = !x.booking_over && x.hours_before > 0;
  const back = cancelled && x.paid > 0;
  return { cancelled, refund: back ? "all" : "none", money_sent: back ? "in 10 minutes" : "never" };
};

export const mentions = (x) => {
  // Chose: only your own groups; mentions never grant access; over 50 people asks to confirm (results assume confirmed).
  const allowed = x.writer_in_group;
  return {
    notified: allowed && x.can_view,
    gets_access: false,
    must_confirm: allowed && x.group_size > 50,
    mention_allowed: allowed,
  };
};

export const lock = (x) => {
  // Chose: 5 quick misses on a new device or 10 on a known one lock 30 minutes; 20 without success needs email reset.
  if (x.wrong_row >= 20) return { lock: "email reset" };
  return { lock: x.wrong_recent >= (x.known_device ? 10 : 5) ? "30 minutes" : "none" };
};

export const review = (x) => {
  // Chose: reviewer after 8 working hours, lead too after 24; no weekend nudges; comments don't reset the wait.
  if (x.weekend || x.work_hours < 8) return { nudge: "nobody" };
  return { nudge: x.work_hours >= 24 ? "reviewer and lead" : "reviewer" };
};

export const stale = (x) => {
  // Chose: 12 quiet months closes a bug; an assigned one gets a warning first.
  if (x.months_quiet < 12) return { bug: "open" };
  return { bug: x.assigned && !x.warned ? "warned" : "closed" };
};

export const discount = (x) => {
  // Chose: returning means a previous order within 12 months; applies to every order this month.
  const returning = x.has_ordered && x.months_since <= 12;
  return { percent_off: x.this_month && returning ? 10 : 0 };
};

export const expenses = (x) => {
  // Chose: claim total over £500 needs approval; managers are exempt; a stand-in covers an absent manager.
  if (x.is_manager || x.claim_total <= 500) return { approver: "none" };
  return { approver: x.manager_away ? "stand-in" : "manager" };
};

export const holiday = (x) => {
  // Chose: carry up to 5 days only if asked; carried days expire at the end of March.
  const carried = !x.asked || x.days_unused <= 0 ? "nothing" : x.days_unused <= 5 ? "all" : "5 days";
  return { carried, left_in_july: "nothing" };
};

export const late = (x) => {
  // Chose: automatic, asked or not: 60+ minutes refunds everything, over 15 refunds the delivery fee.
  const money_back = x.minutes_late >= 60 ? "everything" : x.minutes_late > 15 ? "delivery fee" : "nothing";
  return { money_back };
};

export const invoice = (x) => {
  // Chose: remind from 7 days overdue, at least 7 days apart, at most 3 times.
  return { reminder: !x.paid && x.days_past_due >= 7 && x.days_quiet >= 7 && x.reminders_sent < 3 };
};

export const fridge = (x) => {
  // Chose: above 8°C warns the team at once; after 30 minutes the manager too.
  if (x.temperature <= 8) return { warned: "nobody" };
  return { warned: x.minutes_warm >= 30 ? "team and manager" : "team" };
};

export const reminder = (x) => {
  // Chose: confirm request within 72 hours, one reminder within 24; under 4 hours a first text is just a reminder.
  const h = x.hours_until;
  if (h <= 0 || h > 72 || x.texts_sent >= 2) return { text: "none" };
  if (x.texts_sent === 0) return { text: h < 4 ? "reminder" : "confirm request" };
  return { text: h <= 24 ? "reminder" : "none" };
};

export const transfer = (x) => {
  // Chose: single transfers of $10,000+ are held; sender confirms known payees, staff check new ones.
  if (x.amount < 10000) return { status: "sent", checker: "none" };
  return { status: "held", checker: x.new_payee ? "staff" : "sender" };
};
