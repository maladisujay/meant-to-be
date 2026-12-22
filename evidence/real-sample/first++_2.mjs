export const share = (x) => {
  // Choice: hiding the field stops customers choosing only; the project's automatic sharing still applies, emails included.
  // A pick made in a now-hidden field is ignored.
  const shared = x.auto_share || (!x.hidden && x.picked_share);
  return { company_sees: shared, company_emailed: shared };
};
