export const lock = (x) => {
  // Chose: 10 wrong since the last sign-in needs support; an unknown device with 5 in 15 minutes waits 15 minutes.
  if (x.wrong_row >= 10) return { lock: 'call support' };
  if (!x.known_device && x.wrong_recent >= 5) return { lock: '15 minutes' };
  return { lock: 'none' };
};
