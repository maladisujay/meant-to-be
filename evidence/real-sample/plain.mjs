export const share = (x) => {
  // Choice: a hidden field means the request stays private, even with automatic sharing on,
  // because the customer can't see or stop the sharing. When shown, either the setting or the pick shares it.
  const shared = !x.hidden && (x.auto_share || x.picked_share);
  return { company_sees: shared, company_emailed: shared };
};
