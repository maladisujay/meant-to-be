export const lock = (x) => {
  // Chosen: 10 wrong since last sign-in needs support; 8 in 15 minutes pauses for 15 minutes; any device alike.
  if (x.wrong_row >= 10) return { lock: "call support" };
  return { lock: x.wrong_recent >= 8 ? "15 minutes" : "none" };
};
