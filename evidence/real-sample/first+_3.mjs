export const share = (x) => {
  // Chosen: a shown field decides visibility (the setting only applies when hidden),
  // and picking the company emails it as usual; hiding the field means no emails.
  const company_sees = x.hidden ? x.auto_share : x.picked_share;
  const company_emailed = !x.hidden && x.picked_share;
  return { company_sees, company_emailed };
};
