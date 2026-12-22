export const share = (x) => {
  // Chosen: hiding only removes the field; auto-sharing still applies, a hidden pick is ignored, and sharing sends email.
  const shared = x.auto_share || (!x.hidden && x.picked_share);
  return { company_sees: shared, company_emailed: shared };
};
