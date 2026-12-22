export const JRACLOUD_4812 = (x) => {
  // Text someone edited is never overwritten; an empty or untouched box takes the new type's template.
  return { description_after: x.description === 'edited' ? 'kept' : 'new_template' };
};

export const JRACLOUD_85694 = (x) => {
  // The admin sets the default; a person's own show/hide choice wins for them.
  return { field_on_card: x.own_choice === 'none' ? x.admin_picked : x.own_choice === 'show' };
};

export const JRACLOUD_91595 = (x) => {
  // Any move of a shared date asks first (guards against accidental drags); no notification spam.
  return { saved: x.days_moved === 0 ? 'at_once' : 'after_yes', others_told: false };
};

export const JRACLOUD_85680 = (x) => {
  // Tickets the viewer may not open are not shown at all, so nothing leaks.
  return { card: x.can_open ? 'full' : 'hidden', can_move: x.can_open && x.can_edit };
};

export const JRACLOUD_91572 = (x) => {
  // The subtask takes its date; the story's date is never changed automatically.
  return { subtask_moves: true, story_extends: false };
};

export const JRACLOUD_96247 = (x) => {
  // A personal pick applies only when the admin allows picking.
  return { status_spot: x.own_allowed && x.own_spot !== 'none' ? x.own_spot : x.admin_spot };
};

export const JRACLOUD_72631 = (x) => {
  // Unsupported pieces are preserved as locked placeholders in text mode, so switching is safe.
  return { switches: 'yes', formatting: 'kept' };
};

export const JRACLOUD_3156 = (x) => {
  // A project admin's change to a shared setting goes into a copy for their project only.
  return { change: x.other_projects > 0 ? 'own_copy' : 'saved' };
};

export const JRACLOUD_37520 = (x) => {
  // Copy the tickets that fit; skip and report the rest rather than create blanks.
  return { good_copied: true, problem_copied: false };
};

export const JRACLOUD_85686 = (x) => {
  // Admins create shared boards, members private ones, viewers none.
  const board = x.role === 'admin' ? 'shared' : x.role === 'member' ? 'private' : 'none';
  return { board };
};

export const JRACLOUD_7266 = (x) => {
  // A template with broken fill-ins is never used; a test send is optional.
  return { emails_use: x.broken_fields === 0 ? 'new_template' : 'old_template' };
};

export const JRACLOUD_92565 = (x) => {
  // The creator's pick wins; the lead is messaged only when the ticket is auto-assigned to them.
  if (x.picked) return { goes_to: 'picked_person', lead_told: false };
  return { goes_to: x.has_lead ? 'component_lead' : 'nobody', lead_told: x.has_lead };
};

export const CONFCLOUD_46077 = (x) => {
  // Any size from 1 to 400 points is honoured.
  return { size_used: x.asked_size >= 1 && x.asked_size <= 400 };
};

export const CONFCLOUD_78513 = (x) => {
  // No nesting limit, so pasted or deeply structured content is never refused.
  return { inserted: true };
};

export const CONFCLOUD_5095 = (x) => {
  // Like view limits, edit limits add up: pass the inherited list and the page's own list.
  const passesTop = !x.inherit_on || x.on_top_list;
  const passesOwn = !x.own_list || x.on_own_list;
  return { can_edit: passesTop && passesOwn };
};

export const CONFCLOUD_71300 = (x) => {
  // Off stops all future automatic creation; existing spaces, even empty ones, are left alone.
  return { space_after: x.has_space };
};

export const CONFCLOUD_3191 = (x) => {
  // The copy keeps the original's read limits; copying grants nobody new access, not even the copier.
  return { can_read_copy: x.had_access };
};

export const CONFCLOUD_36137 = (x) => {
  // Custom CSS is for admins: site admins anywhere, space admins within their space.
  const saved = x.role === 'site_admin' || (x.role === 'space_admin' && x.target !== 'site');
  return { saved };
};

export const CONFCLOUD_67862 = (x) => {
  // Every supported block can sit inside a list step at any depth.
  return { added: true };
};

export const CONFCLOUD_77328 = (x) => {
  // Partial success: valid rows are saved and bad rows are returned with errors.
  return { good_rows_saved: true };
};

export const CONFCLOUD_1732 = (x) => {
  // A plain top-level (size 1) heading starts a new part; smaller plain headings don't restart.
  return { carries_on: x.plain_level !== 1 };
};

export const CONFCLOUD_7089 = (x) => {
  // Only a space admin can open a restricted space's page to outsiders, and only that one page.
  return { can_view: x.adder === 'space_admin' && !x.sub_page };
};

export const CONFCLOUD_4538 = (x) => {
  // Nothing is public before review; approved templates include their writing.
  return { listed: x.checked, text_copied: x.checked && x.has_text };
};

export const CONFCLOUD_30449 = (x) => {
  // Staff always see history; contractors only where they can edit; external visitors never.
  const sees = x.who === 'staff' || (x.who === 'contractor' && x.can_edit);
  return { sees_history: sees };
};

export const JSDCLOUD_4328 = (x) => {
  // The admin's portal list alone decides, so agents cannot expose unlisted fields.
  return { customer_sees: x.admin_listed };
};

export const JSDCLOUD_4698 = (x) => {
  // Retry up to 3 tries; alert at once for approvals, otherwise after the last try.
  return {
    sent_again: x.failed && x.tries < 3,
    admin_alerted: x.failed && (x.kind === 'approval' || x.tries >= 3),
  };
};

export const JSDCLOUD_4642 = (x) => {
  // Only fields the admin marked safe are written into customer email.
  return { value_in_email: x.admin_approved };
};

export const JSDCLOUD_4685 = (x) => {
  // The same person is added automatically; anyone else only if the agent ticks add.
  return { sender_added: x.same_person || x.agent_ticked };
};

export const JSDCLOUD_12765 = (x) => {
  // Empty fields are filled; replacing anyone's value needs the agent's confirmation.
  return { field_changed: x.filled_by === 'nobody' || x.agent_says_yes };
};

export const JSDCLOUD_1422 = (x) => {
  // Public changes email the reporter and anyone added to the sub-task; internal notes email none.
  const follows = x.person === 'reporter' || x.on_subtask;
  return { emailed: x.tagged && x.change !== 'note' && follows };
};

export const JSDCLOUD_1476 = (x) => {
  // A customer can be mentioned only where they can read: public comments on their own request.
  const ok = !x.internal && x.role !== 'outsider';
  return { can_pick: ok, can_read: ok };
};

export const JSDCLOUD_1914 = (x) => {
  // Each ticket counts once so totals stay true; multi-service tickets get a "several" row.
  const row = x.services === 0 ? 'none' : x.services === 1 ? 'service' : 'several';
  return { times_counted: 1, row };
};

export const JSDCLOUD_10908 = (x) => {
  // Hiding the field also stops auto-sharing; email goes only when the customer chose to share.
  const sees = x.picked_share || (x.auto_share && !x.hidden);
  return { company_sees: sees, company_emailed: x.picked_share };
};

export const JSDCLOUD_1511 = (x) => {
  // Existing customers can be added; unknown addresses are rejected so typos create no accounts.
  return { added: x.who !== 'new', account_made: false };
};

export const JSDCLOUD_328 = (x) => {
  // The assignee's full name shows unless the agent chose to keep it private.
  return { customer_sees: x.agent_hides ? 'nothing' : 'full' };
};

export const JSDCLOUD_5746 = (x) => {
  // Switch only after confirmation of a free address; accounts are never merged automatically.
  const useNew = x.confirmed && !x.address_taken;
  return { emails_go_to: useNew ? 'new' : 'old', accounts_joined: false };
};
