export const stale = (x) => {
  // Choice: close bugs at least 12 months old and quiet for 3 or more, whatever their severity or assignee; no separate warning step.
  const close = x.months_open >= 12 && x.months_quiet >= 3;
  return { bug: close ? 'closed' : 'open' };
};
