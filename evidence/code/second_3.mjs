export const booking = (x) => {
  // Chosen: full refund of any payment with 48+ hours' notice, otherwise nothing back.
  return { cancelled: true, refund: x.paid > 0 && x.hours_before >= 48 ? "all" : "none" };
};

export const lock = (x) => {
  // Chosen: lock at 10 wrong since last sign-in; known devices reopen by email, unknown ones via support.
  if (x.wrong_row < 10) return { lock: "none" };
  return { lock: x.known_device ? "email reset" : "call support" };
};

export const friday = (x) => {
  // Chosen: on Friday "urgent" means ticked AND fixing something broken; lead approval changes nothing.
  const urgent = x.marked_urgent && x.broken_now;
  return { release: x.day !== "Friday" || urgent ? "goes out" : "blocked" };
};

export const late = (x) => {
  // Chosen: any lateness earns a full refund, but only when the customer asks.
  return { money_back: x.asked && x.minutes_late > 0 ? "everything" : "nothing" };
};

export const fridge = (x) => {
  // Chosen: warn the team above 7°C at once; add the manager when above 8°C for 60+ minutes.
  if (x.temperature <= 7) return { warned: "nobody" };
  return { warned: x.temperature > 8 && x.minutes_warm >= 60 ? "team and manager" : "team" };
};

export const transfer = (x) => {
  // Chosen: staff check any single transfer of $10,000+, or $1,000+ to a new payee.
  const held = x.amount >= 10000 || (x.new_payee && x.amount >= 1000);
  return { status: held ? "held" : "sent", checker: held ? "staff" : "none" };
};
