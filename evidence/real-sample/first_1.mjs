export const share = (x) => {
  // Open choice: hiding the field also turns off automatic sharing, and a hidden field's pick is ignored.
  const shared = !x.hidden && x.picked_share;
  // Shown field: auto sharing still applies. Coworkers are emailed only when they can see the request.
  const sees = !x.hidden && (shared || x.auto_share);
  return { company_sees: sees, company_emailed: sees };
};
