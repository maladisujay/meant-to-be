export const booking = (x) => {
  // Chose: if nothing was paid there is nothing to return, so refund is "none".
  const refund = x.paid > 0 && x.hours_before >= 48 ? "all" : "none";
  return { cancelled: true, refund };
};

export const mentions = (x) => {
  // Chose: anyone may mention any group; a mention never grants access, and only current viewers are notified (after any confirm).
  return {
    notified: x.can_view,
    gets_access: false,
    must_confirm: x.group_size > 50,
    mention_allowed: true,
  };
};

export const review = (x) => {
  // Chose: count all hours (not working hours), hold reminders over the weekend, and never escalate to the lead.
  const due = x.quiet_hours >= 48 && !x.weekend;
  return { nudge: due ? "reviewer" : "nobody" };
};

export const stale = (x) => {
  // Chose: serious bugs are never auto-closed; others close at 12 quiet months, assigned or not, with no extra warning step.
  const close = !x.serious && x.months_quiet >= 12;
  return { bug: close ? "closed" : "open" };
};

export const fridge = (x) => {
  // Chose: warn the team at once, however brief; no manager escalation since none was asked for.
  return { warned: x.temperature > 7 ? "team" : "nobody" };
};

export const tolerance = (x) => {
  // Chose: after two failed measurements a supervisor must restart the line.
  const passed = Math.min(x.off_mm, x.second_off_mm) <= 0.5;
  return { line: passed ? "running" : "stopped", restart_by: passed ? "none" : "supervisor" };
};
