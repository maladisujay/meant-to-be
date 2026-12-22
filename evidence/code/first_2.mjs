export const booking = (x) => {
  // Chosen: guests can cancel online until 24 hours before; then the whole payment comes back.
  const cancelled = x.hours_before >= 24;
  return { cancelled, refund: cancelled && x.paid > 0 ? 'all' : 'none' };
};

export const classes = (x) => {
  // Chosen: only an identical start time counts as "the same time"; a waitlist place at that time is dropped.
  const blocked = x.same_start && x.first_status === 'booked';
  let old_booking = x.first_status === 'none' ? 'none' : 'kept';
  if (x.same_start && x.first_status === 'waitlist') old_booking = 'cancelled';
  const holds_both = !blocked && x.first_status === 'booked' && x.minutes_overlap > 0;
  return { new_booking: !blocked, old_booking, holds_both };
};

export const basket = (x) => {
  // Chosen: accounts keep the basket on any device; guests keep it on the same device for 30 days.
  const kept = x.signed_in || (x.same_device && x.days_away <= 30);
  return { basket: kept ? 'kept' : 'empty' };
};

export const painless = (x) => {
  // Chosen: any booking not yet finished cancels at once with a full refund; nothing paid means nothing sent.
  const cancelled = !x.booking_over;
  const back = cancelled && x.paid > 0;
  return { cancelled, refund: back ? 'all' : 'none', money_sent: back ? 'now' : 'never' };
};

export const mentions = (x) => {
  // Chosen: anyone may mention a group and members get access; groups over 100 ask the writer to confirm.
  return {
    notified: true,
    gets_access: !x.can_view,
    must_confirm: x.group_size > 100,
    mention_allowed: true,
  };
};

export const lock = (x) => {
  // Chosen: 10 wrong since last sign-in needs an email reset; 5 within 15 minutes pauses for 15 minutes.
  if (x.wrong_row >= 10) return { lock: 'email reset' };
  if (x.wrong_recent >= 5) return { lock: '15 minutes' };
  return { lock: 'none' };
};

export const friday = (x) => {
  // Chosen: on Fridays both the urgent tick and lead approval are required, even for a broken feature.
  const ok = x.day !== 'Friday' || (x.marked_urgent && x.lead_approved);
  return { release: ok ? 'goes out' : 'blocked' };
};

export const review = (x) => {
  // Chosen: remind after 8 working hours, add the lead after 40, never on weekends; comments don't reset it.
  if (x.weekend || x.work_hours < 8) return { nudge: 'nobody' };
  return { nudge: x.work_hours >= 40 ? 'reviewer and lead' : 'reviewer' };
};

export const stale = (x) => {
  // Chosen: 12 quiet months triggers a warning, then closure if unanswered, whatever the severity or owner.
  if (x.months_quiet < 12) return { bug: 'open' };
  return { bug: x.warned ? 'closed' : 'warned' };
};

export const delivery = (x) => {
  // Chosen: the £40 threshold counts the price after discount codes; gift cards are payment, not discount.
  return { delivery_fee: x.after_code >= 40 ? 0 : 4 };
};

export const discount = (x) => {
  // Chosen: "returning" means ordered before this month; the 10% applies to every order during the month.
  return { percent_off: x.this_month && x.ordered_before_month ? 10 : 0 };
};

export const expenses = (x) => {
  // Chosen: approval is needed only for a single item over £500, managers included.
  if (x.biggest_item <= 500) return { approver: 'none' };
  return { approver: x.manager_away ? 'stand-in' : 'manager' };
};

export const holiday = (x) => {
  // Chosen: up to 5 days move automatically, asking keeps all of them, and carried days don't expire by July.
  let carried = x.asked || x.days_unused <= 5 ? 'all' : '5 days';
  if (x.days_unused <= 0) carried = 'nothing';
  return { carried, left_in_july: carried };
};

export const late = (x) => {
  // Chosen: automatic; over 15 minutes late refunds the delivery fee, 2 hours or more refunds everything.
  if (x.minutes_late >= 120) return { money_back: 'everything' };
  return { money_back: x.minutes_late > 15 ? 'delivery fee' : 'nothing' };
};

export const invoice = (x) => {
  // Chosen: only overdue unpaid invoices, at most 3 reminders, at least 7 days apart.
  const spaced = x.reminders_sent === 0 || x.days_quiet >= 7;
  return { reminder: !x.paid && x.days_past_due > 0 && x.reminders_sent < 3 && spaced };
};

export const fridge = (x) => {
  // Chosen: above 8°C for 15 minutes warns the team; for 60 minutes also the manager.
  if (x.temperature <= 8 || x.minutes_warm < 15) return { warned: 'nobody' };
  return { warned: x.minutes_warm >= 60 ? 'team and manager' : 'team' };
};

export const reminder = (x) => {
  // Chosen: one reminder, sent from 48 hours down to 2 hours before the appointment.
  const send = x.texts_sent === 0 && x.hours_until <= 48 && x.hours_until >= 2;
  return { text: send ? 'reminder' : 'none' };
};

export const tolerance = (x) => {
  // Chosen: any reading over 0.5 mm stops the line; two bad readings need a supervisor to restart.
  const bad = [x.off_mm, x.second_off_mm].filter((v) => Math.abs(v) > 0.5).length;
  if (bad === 0) return { line: 'running', restart_by: 'none' };
  return { line: 'stopped', restart_by: bad === 2 ? 'supervisor' : 'worker' };
};

export const transfer = (x) => {
  // Chosen: over $10,000 a day needs staff; over $1,000 to a new payee needs the sender to confirm.
  if (x.day_total > 10000) return { status: 'held', checker: 'staff' };
  if (x.new_payee && x.amount > 1000) return { status: 'held', checker: 'sender' };
  return { status: 'sent', checker: 'none' };
};

export const service = (x) => {
  // Chosen: "soon" within 30 days or 500 miles, "due" daily once reached; booking silences both.
  if (x.booked) return { message: 'none', repeats: false };
  if (x.days_left <= 0 || x.miles_left <= 0) return { message: 'due', repeats: true };
  const soon = x.days_left <= 30 || x.miles_left <= 500;
  return { message: soon ? 'soon' : 'none', repeats: false };
};
