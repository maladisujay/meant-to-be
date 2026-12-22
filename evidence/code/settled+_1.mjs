export const tolerance = (x) => {
  // Chose: the first measurement alone decides (exactly 0.5 passes); a failed part needs a supervisor.
  const out = x.off_mm > 0.5;
  return { line: out ? "stopped" : "running", restart_by: out ? "supervisor" : "none" };
};
