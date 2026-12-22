export const share = (x) => {
  // Chosen: only the customer's own pick shares and emails; the project's auto-share never does it on its own, shown field or hidden.
  const shared = x.picked_share === true;
  return { company_sees: shared, company_emailed: shared };
};
