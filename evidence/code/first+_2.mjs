export const classes = (x) => {
  // Chose: "same time" means same start against a booked place; partial overlaps and waitlist places don't block.
  const blocked = x.first_status === 'booked' && x.same_start;
  return {
    new_booking: !blocked,
    old_booking: x.first_status === 'none' ? 'none' : 'kept',
    holds_both: !blocked && x.first_status === 'booked' && x.minutes_overlap > 0,
  };
};

export const mentions = (x) => {
  // Chose: anyone may mention any group of any size; members who can't view get access, with no confirmation.
  return { notified: true, gets_access: !x.can_view, must_confirm: false, mention_allowed: true };
};

export const review = (x) => {
  // Chose: "too long" is 16 working hours, even if partly reviewed; no weekend reminders, no lead escalation.
  return { nudge: !x.weekend && x.work_hours >= 16 ? 'reviewer' : 'nobody' };
};

export const expenses = (x) => {
  // Chose: the £500 limit applies to any single item, for managers too; no stand-in when the manager is away.
  return { approver: x.biggest_item > 500 ? 'manager' : 'none' };
};

export const fridge = (x) => {
  // Chose: too warm means above 8°C for more than 30 minutes; only the team is warned.
  return { warned: x.temperature > 8 && x.minutes_warm > 30 ? 'team' : 'nobody' };
};
