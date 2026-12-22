export const late = (x) => {
  // Chosen: exactly 60 minutes counts as late; under that nothing is paid, whether or not they ask.
  return { money_back: x.minutes_late >= 60 ? 'everything' : 'nothing' };
};
