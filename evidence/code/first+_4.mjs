export const painless = (x) => {
  // Chose: cancel any time before the start (hours_before > 0); refund is held 10 minutes for Undo.
  const ok = x.hours_before > 0;
  return { cancelled: ok, refund: ok ? "all" : "none", money_sent: ok ? "in 10 minutes" : "never" };
};

export const mentions = (x) => {
  // Chose: only your own groups; members who can't view are not notified or given access.
  const allowed = x.writer_in_group;
  return { notified: allowed && x.can_view, gets_access: false, must_confirm: false, mention_allowed: allowed };
};

export const lock = (x) => {
  // Chose: 30-minute lock at 4 recent misses on a new device, 10 on a known one.
  const limit = x.known_device ? 10 : 4;
  return { lock: x.wrong_recent >= limit ? "30 minutes" : "none" };
};

export const expenses = (x) => {
  // Chose: managers need approval only for a single item over £500, others for a total over £500; being away changes nothing.
  const amount = x.is_manager ? x.biggest_item : x.claim_total;
  return { approver: amount > 500 ? "manager" : "none" };
};

export const invoice = (x) => {
  // Chose: first reminder at 7 days overdue, then every 14 quiet days, three at most.
  const due = !x.paid && x.days_past_due >= 7 && x.reminders_sent < 3;
  return { reminder: due && (x.reminders_sent === 0 || x.days_quiet >= 14) };
};
