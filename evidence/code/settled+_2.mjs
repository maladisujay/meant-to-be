export const tolerance = (x) => {
  // Chosen: the first measurement alone decides (limit 0.5 passes), and the worker can always restart.
  const out = x.off_mm > 0.5;
  return { line: out ? 'stopped' : 'running', restart_by: out ? 'worker' : 'none' };
};
