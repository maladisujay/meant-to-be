export const service = (x) => {
  // Booking does not silence the notice; "told once" means it never repeats daily.
  const due = x.days_left <= 0 || x.miles_left <= 0;
  return { message: due ? 'due' : 'none', repeats: false };
};
