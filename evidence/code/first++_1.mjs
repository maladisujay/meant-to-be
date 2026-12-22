export const service = (x) => {
  // Chosen: due once either limit is reached (booked or not); "soon" within 14 days or 250 miles if unbooked; never repeats daily.
  const due = x.days_left <= 0 || x.miles_left <= 0;
  const soon = !x.booked && (x.days_left <= 14 || x.miles_left <= 250);
  return { message: due ? "due" : soon ? "soon" : "none", repeats: false };
};
