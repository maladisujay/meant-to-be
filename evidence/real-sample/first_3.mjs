export const share = (x) => {
  // Chosen: a hidden field ignores any pick; only an explicit pick in a shown field emails, automatic sharing is silent.
  const picked = !x.hidden && x.picked_share;
  return {
    company_sees: x.auto_share || picked,
    company_emailed: picked,
  };
};
