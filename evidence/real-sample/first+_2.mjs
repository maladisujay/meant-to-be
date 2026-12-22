export const share = (x) => {
  // When "Share with" is shown the customer's choice decides; when hidden the project's automatic sharing does.
  const shared = x.hidden ? x.auto_share : x.picked_share;
  return { company_sees: shared, company_emailed: shared };
};
