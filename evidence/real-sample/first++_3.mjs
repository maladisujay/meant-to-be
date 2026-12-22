export const share = (x) => {
  // An explicit company pick is always honoured (shared and emailed). Automatic sharing applies,
  // silently, only when the field is hidden; with it shown, the customer's choice decides.
  const company_sees = x.picked_share || (x.hidden && x.auto_share);
  return { company_sees, company_emailed: x.picked_share };
};
