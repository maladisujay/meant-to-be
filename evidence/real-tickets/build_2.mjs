export const JRACLOUD_4812 = (x) => {
  // Typed text is never overwritten; an empty or untouched box takes the new type's template.
  return { description_after: x.description === 'edited' ? 'kept' : 'new_template' };
};

export const JRACLOUD_85694 = (x) => {
  // The admin sets the default; a person's own choice wins for their own view.
  return { field_on_card: x.own_choice === 'none' ? x.admin_picked : x.own_choice === 'show' };
};

export const JRACLOUD_91595 = (x) => {
  // Milestones are shared dates: any move needs a yes; watchers read the roadmap, so no messages.
  return { saved: x.days_moved === 0 ? 'at_once' : 'after_yes', others_told: false };
};

export const JRACLOUD_85680 = (x) => {
  // Tickets the viewer may not open are not revealed at all.
  if (!x.can_open) return { card: 'hidden', can_move: false };
  return { card: 'full', can_move: x.can_edit };
};

export const JRACLOUD_91572 = (x) => {
  // The subtask takes the date; the story's date is never changed silently (overrun is only shown).
  return { subtask_moves: true, story_extends: false };
};

export const JRACLOUD_96247 = (x) => {
  // A personal pick counts only if the admin allows picking.
  return { status_spot: x.own_allowed && x.own_spot === 'comments' ? 'comments' : x.admin_spot };
};

export const JRACLOUD_72631 = (x) => {
  // Warn before switching if anything would be lost.
  if (x.extras > 0) return { switches: 'after_yes', formatting: 'removed' };
  return { switches: 'yes', formatting: 'kept' };
};

export const JRACLOUD_3156 = (x) => {
  // A project admin never changes other projects: shared settings are copied first.
  return { change: x.other_projects > 0 ? 'own_copy' : 'saved' };
};

export const JRACLOUD_37520 = (x) => {
  // Copy what fits; hold back problem tickets rather than creating blanks.
  return { good_copied: true, problem_copied: false };
};

export const JRACLOUD_85686 = (x) => {
  // Admins make team boards, members make private ones, viewers none.
  const boards = { admin: 'shared', member: 'private' };
  return { board: boards[x.role] || 'none' };
};

export const JRACLOUD_7266 = (x) => {
  // A template with broken fill-ins is never used; a test send is optional.
  return { emails_use: x.broken_fields === 0 ? 'new_template' : 'old_template' };
};

export const JRACLOUD_92565 = (x) => {
  // The creator's pick wins; the lead is told only when the work goes to them.
  if (x.picked) return { goes_to: 'picked_person', lead_told: false };
  if (x.has_lead) return { goes_to: 'component_lead', lead_told: true };
  return { goes_to: 'nobody', lead_told: false };
};

export const CONFCLOUD_46077 = (x) => {
  // Any size from a readable 8pt up to 96pt.
  return { size_used: x.asked_size >= 8 && x.asked_size <= 96 };
};

export const CONFCLOUD_78513 = (x) => {
  // Nesting is capped at 5 surrounding boxes to keep pages usable.
  return { inserted: x.depth <= 5 };
};

export const CONFCLOUD_5095 = (x) => {
  // Like view limits: an inherited limit and the page's own list must both allow the person.
  const passesTop = !x.inherit_on || x.on_top_list;
  const passesOwn = !x.own_list || x.on_own_list;
  return { can_edit: passesTop && passesOwn };
};

export const CONFCLOUD_71300 = (x) => {
  // Turning auto-creation off stops new spaces only; existing ones are never removed.
  return { space_after: x.has_space };
};

export const CONFCLOUD_3191 = (x) => {
  // Page limits are copied as they are; copying grants no new reading rights.
  return { can_read_copy: x.had_access };
};

export const CONFCLOUD_36137 = (x) => {
  // Custom CSS is an admin setting: site admins anywhere, space admins within their space.
  const ok = x.role === 'site_admin' || (x.role === 'space_admin' && x.target !== 'site');
  return { saved: ok };
};

export const CONFCLOUD_67862 = (x) => {
  // Every macro type is allowed at every list level.
  return { added: true };
};

export const CONFCLOUD_77328 = (x) => {
  // Partial success: good rows are saved and bad ones reported back.
  return { good_rows_saved: x.rows_sent > x.bad_rows };
};

export const CONFCLOUD_1732 = (x) => {
  // Unnumbered headings of any size leave the numbering counter alone.
  return { carries_on: true };
};

export const CONFCLOUD_7089 = (x) => {
  // Only a space admin can open a page to outsiders, and only that page, not its children.
  return { can_view: x.adder === 'space_admin' && !x.sub_page };
};

export const CONFCLOUD_4538 = (x) => {
  // Nothing is public before review; approved templates include their writing.
  return { listed: x.checked, text_copied: x.checked && x.has_text };
};

export const CONFCLOUD_30449 = (x) => {
  // Staff always see history; contractors only where they can edit; external users never.
  return { sees_history: x.who === 'staff' || (x.who === 'contractor' && x.can_edit) };
};

export const JSDCLOUD_4328 = (x) => {
  // Either the admin's list or the agent's per-ticket tick shows the value.
  return { customer_sees: x.admin_listed || x.agent_ticked };
};

export const JSDCLOUD_4698 = (x) => {
  // Up to 3 tries; admins hear of any failed approval at once, others after the last try.
  return {
    sent_again: x.failed && x.tries < 3,
    admin_alerted: x.failed && (x.kind === 'approval' || x.tries >= 3),
  };
};

export const JSDCLOUD_4642 = (x) => {
  // Only fields the admin marked safe go into email, which can be forwarded.
  return { value_in_email: x.admin_approved };
};

export const JSDCLOUD_4685 = (x) => {
  // The same person keeps access; anyone else needs the agent's tick.
  return { sender_added: x.same_person || x.agent_ticked };
};

export const JSDCLOUD_12765 = (x) => {
  // Empty fields are filled; replacing a value needs the agent's confirmation.
  return { field_changed: x.filled_by === 'nobody' || x.agent_says_yes };
};

export const JSDCLOUD_1422 = (x) => {
  // Internal notes never email; reporters follow sub-tasks, participants only if added.
  const visible = x.tagged && x.change !== 'note';
  return { emailed: visible && (x.person === 'reporter' || x.on_subtask) };
};

export const JSDCLOUD_1476 = (x) => {
  // Customers can be mentioned only on public replies to their own request.
  const ok = !x.internal && x.role !== 'outsider';
  return { can_pick: ok, can_read: ok };
};

export const JSDCLOUD_1914 = (x) => {
  // Each ticket counts once so totals match the ticket count; multi-service ones are grouped.
  const row = x.services === 0 ? 'none' : x.services === 1 ? 'service' : 'several';
  return { times_counted: 1, row };
};

export const JSDCLOUD_10908 = (x) => {
  // Hiding the field also stops sharing, since the customer can no longer opt out.
  const shared = !x.hidden && (x.auto_share || x.picked_share);
  return { company_sees: shared, company_emailed: shared };
};

export const JSDCLOUD_1511 = (x) => {
  // Only existing accounts can be added; the portal form never creates one.
  return { added: x.who !== 'new', account_made: false };
};

export const JSDCLOUD_328 = (x) => {
  // The assignee's name is shown unless the agent keeps it private.
  return { customer_sees: x.agent_hides ? 'nothing' : 'full' };
};

export const JSDCLOUD_5746 = (x) => {
  // Switch only to a confirmed, unused address; accounts are never merged automatically.
  const ok = x.confirmed && !x.address_taken;
  return { emails_go_to: ok ? 'new' : 'old', accounts_joined: false };
};
