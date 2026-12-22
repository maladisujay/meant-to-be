export const service = (x) => {
  // Chosen: due at 0 days or miles left; soon within 30 days or 500 miles.
  // Booking does not change the message, and the reminder never repeats daily.
  const due = x.days_left <= 0 || x.miles_left <= 0;
  const soon = x.days_left <= 30 || x.miles_left <= 500;
  return { message: due ? "due" : soon ? "soon" : "none", repeats: false };
};
