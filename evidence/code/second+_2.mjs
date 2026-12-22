export const lock = (x) => {
  // Chose: 5 wrong passwords since the last sign-in locks the account, on any device, until an email reset.
  return { lock: x.wrong_row >= 5 ? 'email reset' : 'none' };
};

export const tolerance = (x) => {
  // Chose: the first measurement decides (a re-measure can't clear it); the worker removes the part and restarts.
  const stopped = x.off_mm > 0.5;
  return { line: stopped ? 'stopped' : 'running', restart_by: stopped ? 'worker' : 'none' };
};

export const service = (x) => {
  // Chose: "soon" is within 30 days or 500 miles and is skipped if booked; "due" is always sent, never daily.
  const due = x.days_left <= 0 || x.miles_left <= 0;
  const soon = !x.booked && (x.days_left <= 30 || x.miles_left <= 500);
  return { message: due ? 'due' : soon ? 'soon' : 'none', repeats: false };
};
