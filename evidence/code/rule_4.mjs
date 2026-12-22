export const lock = (x) => {
  // Only recent wrong passwords count; older ones (wrong_row) are ignored.
  const limit = x.known_device ? 10 : 3;
  return { lock: x.wrong_recent >= limit ? '30 minutes' : 'none' };
};

export const expenses = (x) => {
  // The claim total decides; an absent manager does not change the approver.
  const needed = x.claim_total > 500 && !x.is_manager;
  return { approver: needed ? 'manager' : 'none' };
};

export const invoice = (x) => {
  // The first reminder goes at 14 days overdue; later ones need 7 quiet days, up to three in all.
  const late = !x.paid && x.days_past_due >= 14;
  const first = x.reminders_sent < 1;
  const weekly = x.days_quiet >= 7 && x.reminders_sent < 3;
  return { reminder: late && (first || weekly) };
};
