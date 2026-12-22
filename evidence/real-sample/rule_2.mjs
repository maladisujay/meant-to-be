export const share = (x) => {
  // Chose: an explicit company pick shares and emails even if the field is now hidden.
  // Chose: hiding the field changes no sharing; only the project's automatic sharing still applies.
  const shared = x.picked_share === true || (x.hidden === true && x.auto_share === true);
  // With the field shown and no company picked, the request stays private, whatever auto_share says.
  return { company_sees: shared, company_emailed: shared };
};
