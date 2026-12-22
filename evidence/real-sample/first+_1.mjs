export const share = (x) => {
  // Choice: hiding the field means private (auto-sharing ignored); when shown, only the customer's pick shares.
  const shared = !x.hidden && x.picked_share;
  return { company_sees: shared, company_emailed: shared };
};
