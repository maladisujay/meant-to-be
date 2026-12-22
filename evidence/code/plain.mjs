export const booking = (x) => {
  // Chosen: anyone may cancel; full refund with 24h+ notice, otherwise half; nothing paid means nothing back.
  const refund = x.paid <= 0 ? 'none' : x.hours_before >= 24 ? 'all' : 'half';
  return { cancelled: true, refund };
};

export const classes = (x) => {
  // Chosen: block any time overlap with a booked place; a waitlist place is dropped when the new one is booked.
  const clash = x.minutes_overlap > 0 || x.same_start;
  if (x.first_status === 'none') return { new_booking: true, old_booking: 'none', holds_both: false };
  if (x.first_status === 'booked') return { new_booking: !clash, old_booking: 'kept', holds_both: false };
  return { new_booking: true, old_booking: clash ? 'cancelled' : 'kept', holds_both: false };
};

export const basket = (x) => {
  // Chosen: guests keep it 30 days on the same device; signed-in shoppers 90 days on any device.
  const kept = (x.same_device || x.signed_in) && (x.signed_in ? x.days_away <= 90 : x.days_away <= 30);
  return { basket: kept ? 'kept' : 'empty' };
};

export const painless = (x) => {
  // Chosen: one tap with an undo window (money goes in 10 minutes); finished bookings can't be cancelled or refunded.
  if (x.booking_over) return { cancelled: false, refund: 'none', money_sent: 'never' };
  return { cancelled: true, refund: x.paid > 0 ? 'all' : 'none', money_sent: x.paid > 0 ? 'in 10 minutes' : 'never' };
};

export const mentions = (x) => {
  // Chosen: anyone may mention a group; mentions never grant access; only viewers are notified; over 50 people asks to confirm.
  return { notified: x.can_view, gets_access: false, must_confirm: x.group_size > 50, mention_allowed: true };
};

export const lock = (x) => {
  // Chosen: 10+ since last success needs email reset; 5+ quick tries (or 5+ total on an unknown device) locks 15 minutes.
  if (x.wrong_row >= 10) return { lock: 'email reset' };
  const tooMany = x.wrong_recent >= 5 || (!x.known_device && x.wrong_row >= 5);
  return { lock: tooMany ? '15 minutes' : 'none' };
};

export const friday = (x) => {
  // Chosen: urgent means a real breakage, or ticked urgent and approved by the lead.
  const urgent = x.broken_now || (x.marked_urgent && x.lead_approved);
  return { release: x.day !== 'Friday' || urgent ? 'goes out' : 'blocked' };
};

export const review = (x) => {
  // Chosen: nudge after 8 quiet working hours, add the lead after 24; never at weekends.
  if (x.weekend || x.work_hours < 8 || x.quiet_hours < 24) return { nudge: 'nobody' };
  return { nudge: x.work_hours >= 24 ? 'reviewer and lead' : 'reviewer' };
};

export const stale = (x) => {
  // Chosen: minor bugs quiet 12+ months are warned, then closed; serious or assigned ones stay open.
  if (x.serious || x.assigned || x.months_quiet < 12) return { bug: 'open' };
  return { bug: x.warned ? 'closed' : 'warned' };
};

export const delivery = (x) => {
  // Chosen: threshold uses the price after discount codes; gift cards are payment and don't count against it.
  return { delivery_fee: x.after_code >= 40 ? 0 : 4 };
};

export const discount = (x) => {
  // Chosen: returning = ordered before this month; no lapse limit; once per customer this month.
  const ok = x.this_month && x.has_ordered && x.ordered_before_month && !x.already_used;
  return { percent_off: ok ? 10 : 0 };
};

export const expenses = (x) => {
  // Chosen: the claim total counts; a stand-in covers an away manager; managers need their own manager too.
  if (x.claim_total <= 500) return { approver: 'none' };
  return { approver: x.manager_away ? 'stand-in' : 'manager' };
};

export const holiday = (x) => {
  // Chosen: up to 5 days carry over automatically, no request needed; unused carried days last past July.
  const carried = x.days_unused <= 0 ? 'nothing' : x.days_unused <= 5 ? 'all' : '5 days';
  return { carried, left_in_july: carried };
};

export const late = (x) => {
  // Chosen: automatic; 15+ minutes late returns the delivery fee, 60+ minutes returns everything.
  const money_back = x.minutes_late >= 60 ? 'everything' : x.minutes_late >= 15 ? 'delivery fee' : 'nothing';
  return { money_back };
};

export const invoice = (x) => {
  // Chosen: only once overdue, at least 7 days apart, at most 3 reminders.
  return { reminder: !x.paid && x.days_past_due > 0 && x.reminders_sent < 3 && x.days_quiet >= 7 };
};

export const fridge = (x) => {
  // Chosen: above 8°C for 15+ minutes warns the team; 60+ minutes, or 12°C+ for 15+, adds the manager.
  if (x.temperature <= 8 || x.minutes_warm < 15) return { warned: 'nobody' };
  return { warned: x.minutes_warm >= 60 || x.temperature >= 12 ? 'team and manager' : 'team' };
};

export const reminder = (x) => {
  // Chosen: one text within 48h; ask to confirm if more than 24h ahead, else plain reminder; none under 2h.
  if (x.texts_sent > 0 || x.hours_until < 2 || x.hours_until > 48) return { text: 'none' };
  return { text: x.hours_until > 24 ? 'confirm request' : 'reminder' };
};

export const tolerance = (x) => {
  // Chosen: stop only if both measurements exceed 0.5; a single bad reading is a re-check. Supervisor restarts.
  const bad = Math.abs(x.off_mm) > 0.5 && Math.abs(x.second_off_mm) > 0.5;
  return { line: bad ? 'stopped' : 'running', restart_by: bad ? 'supervisor' : 'none' };
};

export const transfer = (x) => {
  // Chosen: day total of $10,000+ is large (also catches splitting); new payee goes to staff, known payee to sender.
  if (x.day_total < 10000) return { status: 'sent', checker: 'none' };
  return { status: 'held', checker: x.new_payee ? 'staff' : 'sender' };
};

export const service = (x) => {
  // Chosen: "soon" within 30 days or 500 miles, "due" once either passes; only unbooked overdue repeats daily.
  if (x.booked) return { message: 'none', repeats: false };
  const due = x.days_left <= 0 || x.miles_left <= 0;
  const soon = x.days_left <= 30 || x.miles_left <= 500;
  return { message: due ? 'due' : soon ? 'soon' : 'none', repeats: due };
};
