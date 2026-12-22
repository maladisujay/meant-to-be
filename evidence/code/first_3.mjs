export const booking = (x) => {
  // Chose: full refund with at least 24 hours' notice, otherwise none; nothing paid means nothing back.
  return { cancelled: true, refund: x.hours_before >= 24 && x.paid > 0 ? 'all' : 'none' };
};

export const classes = (x) => {
  // Chose: any clash swaps to the new class, dropping the old booking or waitlist place.
  let old_booking = 'none';
  if (x.first_status !== 'none') old_booking = x.same_start || x.minutes_overlap > 0 ? 'cancelled' : 'kept';
  return { new_booking: true, old_booking, holds_both: false };
};

export const basket = (x) => {
  // Chose: signed-in baskets are saved to the account; guest baskets last 7 days on the same device.
  const kept = x.signed_in || (x.same_device && x.days_away <= 7);
  return { basket: kept ? 'kept' : 'empty' };
};

export const painless = (x) => {
  // Chose: "any time" means any time before the start; refunds go at once.
  const cancelled = x.hours_before > 0 && !x.booking_over;
  const back = cancelled && x.paid > 0;
  return { cancelled, refund: back ? 'all' : 'none', money_sent: back ? 'now' : 'never' };
};

export const mentions = (x) => {
  // Chose: anyone may mention a group; over 50 people needs confirming; a mention never grants access.
  return { notified: x.can_view, gets_access: false, must_confirm: x.group_size > 50, mention_allowed: true };
};

export const lock = (x) => {
  // Chose: burst from a strange device needs support; 10 since sign-in needs email reset; 5 quick tries pause 15 minutes.
  if (!x.known_device && x.wrong_recent >= 10) return { lock: 'call support' };
  if (x.wrong_row >= 10) return { lock: 'email reset' };
  return { lock: x.wrong_recent >= 5 ? '15 minutes' : 'none' };
};

export const friday = (x) => {
  // Chose: a fix for something broken always goes; other Friday releases need urgent and lead approval.
  const ok = x.day !== 'Friday' || x.broken_now || (x.marked_urgent && x.lead_approved);
  return { release: ok ? 'goes out' : 'blocked' };
};

export const review = (x) => {
  // Chose: no nudge at weekends or within 24h of reviewer activity; 8 working hours nudges, 24 adds the lead.
  if (x.weekend || x.quiet_hours < 24 || x.work_hours < 8) return { nudge: 'nobody' };
  return { nudge: x.work_hours >= 24 ? 'reviewer and lead' : 'reviewer' };
};

export const stale = (x) => {
  // Chose: serious or assigned bugs stay open; others are warned after 12 quiet months, then closed.
  if (x.serious || x.assigned || x.months_quiet < 12) return { bug: 'open' };
  return { bug: x.warned ? 'closed' : 'warned' };
};

export const delivery = (x) => {
  // The £40 test applies to what is left to pay, after codes and gift cards.
  return { delivery_fee: x.left_to_pay >= 40 ? 0 : 4 };
};

export const discount = (x) => {
  // Chose: "returning" means any earlier order, however long ago; once per offer month.
  return { percent_off: x.this_month && x.has_ordered && !x.already_used ? 10 : 0 };
};

export const expenses = (x) => {
  // Chose: the claim total decides; a stand-in covers an absent manager, including for managers' claims.
  if (x.claim_total <= 500) return { approver: 'none' };
  return { approver: x.manager_away ? 'stand-in' : 'manager' };
};

export const holiday = (x) => {
  // Chose: all unused days move automatically, asked or not, and expire on 31 March.
  return { carried: x.days_unused > 0 ? 'all' : 'nothing', left_in_july: 'nothing' };
};

export const late = (x) => {
  // Chose: only on request; 15+ minutes late returns the delivery fee, 60+ returns everything.
  if (!x.asked || x.minutes_late < 15) return { money_back: 'nothing' };
  return { money_back: x.minutes_late >= 60 ? 'everything' : 'delivery fee' };
};

export const invoice = (x) => {
  // Chose: from 3 days before due, at most weekly, and no more than 3 reminders.
  const reminder = !x.paid && x.days_past_due >= -3 && x.days_quiet >= 7 && x.reminders_sent < 3;
  return { reminder };
};

export const fridge = (x) => {
  // Chose: above 8°C warns at once (manager too after 30 min); 7°C or more for 10 min warns the team.
  if (x.temperature > 8) return { warned: x.minutes_warm >= 30 ? 'team and manager' : 'team' };
  return { warned: x.temperature >= 7 && x.minutes_warm >= 10 ? 'team' : 'nobody' };
};

export const reminder = (x) => {
  // Chose: a confirm request 2 to 3 days ahead, and a reminder in the last 3 hours.
  if (x.hours_until > 0 && x.hours_until <= 3 && x.texts_sent < 2) return { text: 'reminder' };
  const ask = x.hours_until >= 48 && x.hours_until <= 72 && x.texts_sent === 0;
  return { text: ask ? 'confirm request' : 'none' };
};

export const tolerance = (x) => {
  // Chose: stop only if both measurements exceed 0.5 mm; a supervisor must restart.
  const stop = x.off_mm > 0.5 && x.second_off_mm > 0.5;
  return { line: stop ? 'stopped' : 'running', restart_by: stop ? 'supervisor' : 'none' };
};

export const transfer = (x) => {
  // Chose: $1,000+ to a new payee goes to staff; over $10,000 to a known payee, the sender confirms.
  if (x.new_payee && x.amount >= 1000) return { status: 'held', checker: 'staff' };
  if (x.amount > 10000) return { status: 'held', checker: 'sender' };
  return { status: 'sent', checker: 'none' };
};

export const service = (x) => {
  // Chose: "soon" within 14 days or 500 miles, once; "due" repeats daily; booking silences both.
  if (x.booked) return { message: 'none', repeats: false };
  if (x.days_left <= 0 || x.miles_left <= 0) return { message: 'due', repeats: true };
  return { message: x.days_left <= 14 || x.miles_left <= 500 ? 'soon' : 'none', repeats: false };
};
