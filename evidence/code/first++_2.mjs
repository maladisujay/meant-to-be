export const fridge = (x) => {
  // Chosen: too warm is above 8°C; team at 30+ minutes, manager added from 120 minutes.
  const tooWarm = x.temperature > 8 && x.minutes_warm >= 30;
  if (!tooWarm) return { warned: "nobody" };
  return { warned: x.minutes_warm >= 120 ? "team and manager" : "team" };
};
