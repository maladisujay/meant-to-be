export const lock = (x) => {
  // Choice: unfamiliar devices lock at 4 wrong since last sign-in; known devices get more room (10 within 15 minutes).
  const tooMany = x.known_device ? x.wrong_recent >= 10 : x.wrong_row >= 4;
  return { lock: tooMany ? '30 minutes' : 'none' };
};
