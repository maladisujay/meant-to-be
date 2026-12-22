export const review = (x) => {
  // Choice: exactly 24h counts, unfinished activity doesn't reset the wait, and the lead is never added.
  return { nudge: x.hours_waiting >= 24 ? "reviewer" : "nobody" };
};

export const stale = (x) => {
  // Choice: exactly 6 quiet months closes, with no warning step and whatever the severity or assignee.
  return { bug: x.months_quiet >= 6 ? "closed" : "open" };
};

export const fridge = (x) => {
  // Choice: warn only the team, immediately, however long it has been warm.
  return { warned: x.temperature > 8 ? "team" : "nobody" };
};

export const reminder = (x) => {
  // Choice: a plain reminder (never a confirm request), only for appointments still ahead.
  const due = x.hours_until > 0 && x.hours_until <= 24 && x.texts_sent === 0;
  return { text: due ? "reminder" : "none" };
};

export const tolerance = (x) => {
  // Choice: either reading over 0.5 mm stops the line, and only a supervisor restarts it.
  const bad = Math.max(Math.abs(x.off_mm), Math.abs(x.second_off_mm)) > 0.5;
  return { line: bad ? "stopped" : "running", restart_by: bad ? "supervisor" : "none" };
};
