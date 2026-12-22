export const review = (x) => {
  // Choice: follow the confirmed rule as written; unfinished activity (quiet_hours) does not reset the wait, and the lead is never added.
  if (!x.weekend && x.work_hours >= 8) return { nudge: "reviewer" };
  return { nudge: "nobody" };
};

export const fridge = (x) => {
  // Choice: exactly 30 minutes counts, exactly 8°C is not warm, and there is no manager escalation since none was asked for.
  if (x.temperature > 8 && x.minutes_warm >= 30) return { warned: "team" };
  return { warned: "nobody" };
};
