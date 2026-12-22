export const booking = (x) => {
  // Chosen: guests can cancel at any time and get back whatever they paid; nothing paid means "none".
  return { cancelled: true, refund: x.paid > 0 ? "all" : "none" };
};

export const classes = (x) => {
  // Chosen: only a confirmed place blocks an overlapping class; waitlist spots and back-to-back classes don't.
  const clash = x.first_status === "booked" && x.minutes_overlap > 0;
  return { new_booking: !clash, old_booking: x.first_status === "none" ? "none" : "kept", holds_both: false };
};

export const basket = (x) => {
  // Chosen: the basket lives on the same device for up to 7 days; it does not follow an account across devices.
  return { basket: x.same_device && x.days_away <= 7 ? "kept" : "empty" };
};

export const painless = (x) => {
  // Chosen: cancel works at any time, even afterwards; with nothing paid there is no money to send.
  const paid = x.paid > 0;
  return { cancelled: true, refund: paid ? "all" : "none", money_sent: paid ? "now" : "never" };
};

export const mentions = (x) => {
  // Chosen: anyone may mention any group; only members who can already view are told; access never changes.
  return { notified: x.can_view, gets_access: false, must_confirm: false, mention_allowed: true };
};

export const lock = (x) => {
  // Chosen: 5 wrong passwords in a row within 15 minutes locks for 15 minutes, on any device.
  return { lock: x.wrong_recent >= 5 ? "15 minutes" : "none" };
};

export const friday = (x) => {
  // Chosen: ticking urgent is enough, and a fix for something broken counts as urgent even if unticked.
  const urgent = x.marked_urgent || x.broken_now;
  return { release: x.day !== "Friday" || urgent ? "goes out" : "blocked" };
};

export const review = (x) => {
  // Chosen: "too long" is 24 clock hours, weekends and unfinished comments included; the lead is not copied in.
  return { nudge: x.hours_waiting >= 24 ? "reviewer" : "nobody" };
};

export const stale = (x) => {
  // Chosen: 6 quiet months closes any bug, whatever its severity or assignee, with no warning step.
  return { bug: x.months_quiet >= 6 ? "closed" : "open" };
};

export const delivery = (x) => {
  // Chosen: the £40 threshold is judged on the item price before codes and gift cards.
  return { delivery_fee: x.full_price >= 40 ? 0 : 4 };
};

export const discount = (x) => {
  // Chosen: "returning" means any earlier order, and every order in the offer month gets 10%.
  return { percent_off: x.has_ordered && x.this_month ? 10 : 0 };
};

export const expenses = (x) => {
  // Chosen: the claim total over £500 needs the claimant's own manager, even while that manager is away.
  return { approver: x.claim_total > 500 ? "manager" : "none" };
};

export const holiday = (x) => {
  // Chosen: all unused days carry over automatically, with no request, cap or expiry by July.
  const carried = x.days_unused > 0 ? "all" : "nothing";
  return { carried, left_in_july: carried };
};

export const late = (x) => {
  // Chosen: any lateness at all earns an automatic full refund, asked for or not.
  return { money_back: x.minutes_late > 0 ? "everything" : "nothing" };
};

export const invoice = (x) => {
  // Chosen: first reminder once overdue, then every 14 quiet days, three at most.
  const spaced = x.reminders_sent === 0 || (x.reminders_sent < 3 && x.days_quiet >= 14);
  return { reminder: !x.paid && x.days_past_due > 0 && spaced };
};

export const fridge = (x) => {
  // Chosen: anything above 8°C warns the team at once; the manager is not copied in.
  return { warned: x.temperature > 8 ? "team" : "nobody" };
};

export const reminder = (x) => {
  // Chosen: one reminder, sent within the last 24 hours before a future appointment.
  const due = x.hours_until > 0 && x.hours_until <= 24 && x.texts_sent === 0;
  return { text: due ? "reminder" : "none" };
};

export const tolerance = (x) => {
  // Chosen: either reading over 0.5 mm stops the line, and only a supervisor restarts it.
  const out = x.off_mm > 0.5 || x.second_off_mm > 0.5;
  return { line: out ? "stopped" : "running", restart_by: out ? "supervisor" : "none" };
};

export const transfer = (x) => {
  // Chosen: a single transfer of $10,000 or more is held for staff; daily totals and new payees don't matter.
  const held = x.amount >= 10000;
  return { status: held ? "held" : "sent", checker: held ? "staff" : "none" };
};

export const service = (x) => {
  // Chosen: one "due" message once the date or mileage is reached, none if booked, no early or daily repeats.
  const due = !x.booked && (x.days_left <= 0 || x.miles_left <= 0);
  return { message: due ? "due" : "none", repeats: false };
};
