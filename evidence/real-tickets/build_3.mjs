export const JRACLOUD_4812 = (x) => {
  // Anything the person typed is kept; an untouched or empty box gets the new type's template.
  return { description_after: x.description === "edited" ? "kept" : "new_template" };
};

export const JRACLOUD_85694 = (x) => {
  // The admin sets the default; a person's own show or hide wins for their view only.
  if (x.own_choice === "show") return { field_on_card: true };
  if (x.own_choice === "hide") return { field_on_card: false };
  return { field_on_card: x.admin_picked };
};

export const JRACLOUD_91595 = (x) => {
  // A drag saves at once, since it is easy to drag back; watchers are told only of moves of a week or more.
  return { saved: "at_once", others_told: x.days_moved >= 7 };
};

export const JRACLOUD_85680 = (x) => {
  // The other project's permissions still apply: tickets you cannot open are hidden, and moving needs edit rights.
  return {
    card: x.can_open ? "full" : "hidden",
    can_move: x.can_open && x.can_edit,
  };
};

export const JRACLOUD_91572 = (x) => {
  // The subtask always gets its new date; the story's end date is never changed without someone choosing to.
  return { subtask_moves: true, story_extends: false };
};

export const JRACLOUD_96247 = (x) => {
  // A personal pick counts only when the admin allows picks; otherwise the admin's spot is used.
  const usesOwn = x.own_allowed && x.own_spot !== "none";
  return { status_spot: usesOwn ? x.own_spot : x.admin_spot };
};

export const JRACLOUD_72631 = (x) => {
  // If anything would be lost, ask first; after a yes, what markdown cannot write is removed.
  const loses = x.extras > 0;
  return {
    switches: loses ? "after_yes" : "yes",
    formatting: loses ? "removed" : "kept",
  };
};

export const JRACLOUD_3156 = (x) => {
  // A project admin never changes other projects: a shared setting is copied for their project and the copy is edited.
  return { change: x.other_projects > 0 ? "own_copy" : "saved" };
};

export const JRACLOUD_37520 = (x) => {
  // Tickets that fit are copied; tickets missing a required field are left out and listed, not copied with blanks.
  return { good_copied: true, problem_copied: false };
};

export const JRACLOUD_85686 = (x) => {
  // Admins and members can add boards, and every board is shared with the project; viewers cannot add one.
  const canCreate = x.role === "admin" || x.role === "member";
  return { board: canCreate ? "shared" : "none" };
};

export const JRACLOUD_7266 = (x) => {
  // Any broken fill-in keeps the old template in use; a test email is optional.
  return { emails_use: x.broken_fields > 0 ? "old_template" : "new_template" };
};

export const JRACLOUD_92565 = (x) => {
  // The creator's pick wins, then the component lead; the lead is told only when the work lands on them.
  if (x.picked) return { goes_to: "picked_person", lead_told: false };
  if (x.has_lead) return { goes_to: "component_lead", lead_told: true };
  return { goes_to: "nobody", lead_told: false };
};

export const CONFCLOUD_46077 = (x) => {
  // Any size from 8 to 72 points is used as typed; outside that, text is unreadable or breaks the page.
  return { size_used: x.asked_size >= 8 && x.asked_size <= 72 };
};

export const CONFCLOUD_78513 = (x) => {
  // A new box can sit inside up to 3 others; deeper than that is too narrow and hard to follow.
  return { inserted: x.depth <= 3 };
};

export const CONFCLOUD_5095 = (x) => {
  // Works like view limits: every limit that applies must be passed, so a lower list can narrow but not widen.
  const passesTop = !x.inherit_on || x.on_top_list;
  const passesOwn = !x.own_list || x.on_own_list;
  return { can_edit: passesTop && passesOwn };
};

export const CONFCLOUD_71300 = (x) => {
  // The switch stops all new automatic spaces, even for earlier invites, and never deletes a space that exists.
  return { space_after: x.has_space };
};

export const CONFCLOUD_3191 = (x) => {
  // The copy keeps each page's readers, and copying a space never reveals a page hidden from the copier.
  return { can_read_copy: x.had_access };
};

export const CONFCLOUD_36137 = (x) => {
  // People can style what they manage: writers a page, space admins a space and its pages, site admins everything.
  const reach = { writer: 1, space_admin: 2, site_admin: 3 };
  const needed = { page: 1, space: 2, site: 3 };
  return { saved: reach[x.role] >= needed[x.target] };
};

export const CONFCLOUD_67862 = (x) => {
  // Every listed macro can go inside a step at any list depth, and the numbering carries on.
  return { added: true };
};

export const CONFCLOUD_77328 = (x) => {
  // Good rows are saved and bad rows are reported back, so one mistake does not block the rest.
  return { good_rows_saved: x.rows_sent > x.bad_rows };
};

export const CONFCLOUD_1732 = (x) => {
  // Only numbered headings affect the count; a plain heading of any size never restarts it.
  return { carries_on: true };
};

export const CONFCLOUD_7089 = (x) => {
  // Editors and space admins can both add people, and access covers only the shared page, not pages under it.
  return { can_view: !x.sub_page };
};

export const CONFCLOUD_4538 = (x) => {
  // Only reviewed spaces are listed, and a template shares page titles and structure, never the writing.
  return { listed: x.checked, text_copied: false };
};

export const CONFCLOUD_30449 = (x) => {
  // Staff always see history, contractors only on pages they can edit, customers and the public never.
  const sees = x.who === "staff" || (x.who === "contractor" && x.can_edit);
  return { sees_history: sees };
};

export const JSDCLOUD_4328 = (x) => {
  // Fields the admin listed always show; an agent can also show an unlisted field on one ticket by ticking it.
  return { customer_sees: x.admin_listed || x.agent_ticked };
};

export const JSDCLOUD_4698 = (x) => {
  // Every kind of email gets up to 3 tries; an admin is told once the tries run out.
  const outOfTries = x.tries >= 3;
  return {
    sent_again: x.failed && !outOfTries,
    admin_alerted: x.failed && outOfTries,
  };
};

export const JSDCLOUD_4642 = (x) => {
  // A value is emailed if the customer can already see it on the portal or an admin marked it safe.
  return { value_in_email: x.portal_shows || x.admin_approved };
};

export const JSDCLOUD_4685 = (x) => {
  // The same person keeps access; anyone else, coworkers included, is added only if the agent ticks add.
  return { sender_added: x.same_person || x.agent_ticked };
};

export const JSDCLOUD_12765 = (x) => {
  // Empty fields are filled straight away; a value already set by anyone is replaced only if the agent confirms.
  return { field_changed: x.filled_by === "nobody" || x.agent_says_yes };
};

export const JSDCLOUD_1422 = (x) => {
  // The reporter hears about every tagged sub-task; participants only if added to it; internal notes are never emailed.
  const customerFacing = x.tagged && x.change !== "note";
  const follows = x.person === "reporter" || x.on_subtask;
  return { emailed: customerFacing && follows };
};

export const JSDCLOUD_1476 = (x) => {
  // A customer can be mentioned only where they can read it: public replies on a request they are part of.
  const canRead = !x.internal && x.role !== "outsider";
  return { can_pick: canRead, can_read: canRead };
};

export const JSDCLOUD_1914 = (x) => {
  // A ticket counts once under each service it lists (3 is the most allowed); with no service it counts once under none.
  if (x.services === 0) return { times_counted: 1, row: "none" };
  return { times_counted: Math.min(x.services, 3), row: "service" };
};

export const JSDCLOUD_10908 = (x) => {
  // Hiding the field leaves the project's sharing setting as it is; coworkers are emailed only if the customer picked them.
  const picked = !x.hidden && x.picked_share;
  return { company_sees: picked || x.auto_share, company_emailed: picked };
};

export const JSDCLOUD_1511 = (x) => {
  // Anyone with an account can be added by full address; an unknown address is refused, as it may be a typing mistake.
  return { added: x.who !== "new", account_made: false };
};

export const JSDCLOUD_328 = (x) => {
  // The assignee's full name shows from the moment they are assigned, unless they chose to keep it private.
  return { customer_sees: x.agent_hides ? "nothing" : "full" };
};

export const JSDCLOUD_5746 = (x) => {
  // Nothing changes until the new address is confirmed; confirming an address with its own account joins the two.
  return {
    emails_go_to: x.confirmed ? "new" : "old",
    accounts_joined: x.confirmed && x.address_taken,
  };
};
