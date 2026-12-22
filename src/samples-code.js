// Real functions, written by Claude Sonnet 5.6 from this app's own briefs and saved unedited by dev/make-code.mjs. The app runs them when someone presses build.
export const CODE = {
  booking: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: guests can cancel at any time and get back whatever they paid; nothing paid means \"none\".\n  return { cancelled: true, refund: x.paid > 0 ? \"all\" : \"none\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: guests can cancel online until 24 hours before; then the whole payment comes back.\n  const cancelled = x.hours_before >= 24;\n  return { cancelled, refund: cancelled && x.paid > 0 ? 'all' : 'none' };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: exactly 24 hours ahead is still allowed; if nothing was paid, the refund is \"none\".\n  const cancelled = x.hours_before >= 24;\n  return { cancelled, refund: cancelled && x.paid > 0 ? \"all\" : \"none\" };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: full refund with at least 24 hours' notice, otherwise none; nothing paid means nothing back.\n  return { cancelled: true, refund: x.hours_before >= 24 && x.paid > 0 ? 'all' : 'none' };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: full refund of any payment with 48+ hours' notice, otherwise nothing back.\n  return { cancelled: true, refund: x.paid > 0 && x.hours_before >= 48 ? \"all\" : \"none\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: if nothing was paid there is nothing to return, so refund is \"none\".\n  const refund = x.paid > 0 && x.hours_before >= 48 ? \"all\" : \"none\";\n  return { cancelled: true, refund };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: 24+ hours ahead refunds all, later refunds half; nothing paid means nothing back.\n  const refund = x.paid <= 0 ? \"none\" : x.hours_before >= 24 ? \"all\" : \"half\";\n  return { cancelled: true, refund };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: exactly 24 hours counts as enough notice; if nothing was paid, nothing comes back.\n  const refund = x.paid <= 0 ? \"none\" : x.hours_before >= 24 ? \"all\" : \"half\";\n  return { cancelled: true, refund };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: anyone may cancel; full refund with 24h+ notice, otherwise half; nothing paid means nothing back.\n  const refund = x.paid <= 0 ? 'none' : x.hours_before >= 24 ? 'all' : 'half';\n  return { cancelled: true, refund };\n};" },
  },
  classes: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: only a confirmed place blocks an overlapping class; waitlist spots and back-to-back classes don't.\n  const clash = x.first_status === \"booked\" && x.minutes_overlap > 0;\n  return { new_booking: !clash, old_booking: x.first_status === \"none\" ? \"none\" : \"kept\", holds_both: false };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: only an identical start time counts as \"the same time\"; a waitlist place at that time is dropped.\n  const blocked = x.same_start && x.first_status === 'booked';\n  let old_booking = x.first_status === 'none' ? 'none' : 'kept';\n  if (x.same_start && x.first_status === 'waitlist') old_booking = 'cancelled';\n  const holds_both = !blocked && x.first_status === 'booked' && x.minutes_overlap > 0;\n  return { new_booking: !blocked, old_booking, holds_both };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: \"same time\" means same start against a booked place; partial overlaps and waitlist places don't block.\n  const blocked = x.first_status === 'booked' && x.same_start;\n  return {\n    new_booking: !blocked,\n    old_booking: x.first_status === 'none' ? 'none' : 'kept',\n    holds_both: !blocked && x.first_status === 'booked' && x.minutes_overlap > 0,\n  };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: any clash swaps to the new class, dropping the old booking or waitlist place.\n  let old_booking = 'none';\n  if (x.first_status !== 'none') old_booking = x.same_start || x.minutes_overlap > 0 ? 'cancelled' : 'kept';\n  return { new_booking: true, old_booking, holds_both: false };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: any overlap with a booked place (same start too) switches to the new class; a waitlist entry is not a booked place.\n  const clash = x.first_status === 'booked' && x.minutes_overlap > 0;\n  const old_booking = x.first_status === 'none' ? 'none' : clash ? 'cancelled' : 'kept';\n  return { new_booking: true, old_booking, holds_both: false };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: any overlap with a booked or waitlisted class blocks; back-to-back is fine.\n  const held = x.first_status !== \"none\";\n  const clash = held && (x.same_start || x.minutes_overlap > 0);\n  return { new_booking: !clash, old_booking: held ? \"kept\" : \"none\", holds_both: false };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: block any time overlap with a booked place; a waitlist place is dropped when the new one is booked.\n  const clash = x.minutes_overlap > 0 || x.same_start;\n  if (x.first_status === 'none') return { new_booking: true, old_booking: 'none', holds_both: false };\n  if (x.first_status === 'booked') return { new_booking: !clash, old_booking: 'kept', holds_both: false };\n  return { new_booking: true, old_booking: clash ? 'cancelled' : 'kept', holds_both: false };\n};" },
  },
  basket: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: the basket lives on the same device for up to 7 days; it does not follow an account across devices.\n  return { basket: x.same_device && x.days_away <= 7 ? \"kept\" : \"empty\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: accounts keep the basket on any device; guests keep it on the same device for 30 days.\n  const kept = x.signed_in || (x.same_device && x.days_away <= 30);\n  return { basket: kept ? 'kept' : 'empty' };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: the basket is saved on the device (no account sync) and expires after 30 days.\n  const kept = x.same_device && x.days_away <= 30;\n  return { basket: kept ? \"kept\" : \"empty\" };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: signed-in baskets are saved to the account; guest baskets last 7 days on the same device.\n  const kept = x.signed_in || (x.same_device && x.days_away <= 7);\n  return { basket: kept ? 'kept' : 'empty' };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: accounts keep baskets for 90 days on any device; guests keep them for 7 days on the same device.\n  const kept = x.signed_in ? x.days_away <= 90 : x.same_device && x.days_away <= 7;\n  return { basket: kept ? 'kept' : 'empty' };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: guests keep it 30 days on the same device; signed-in shoppers 90 days on any device.\n  const kept = (x.same_device || x.signed_in) && (x.signed_in ? x.days_away <= 90 : x.days_away <= 30);\n  return { basket: kept ? 'kept' : 'empty' };\n};" },
  },
  painless: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: cancel works at any time, even afterwards; with nothing paid there is no money to send.\n  const paid = x.paid > 0;\n  return { cancelled: true, refund: paid ? \"all\" : \"none\", money_sent: paid ? \"now\" : \"never\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: any booking not yet finished cancels at once with a full refund; nothing paid means nothing sent.\n  const cancelled = !x.booking_over;\n  const back = cancelled && x.paid > 0;\n  return { cancelled, refund: back ? 'all' : 'none', money_sent: back ? 'now' : 'never' };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: \"any time\" means any time before the start; refunds go at once.\n  const cancelled = x.hours_before > 0 && !x.booking_over;\n  const back = cancelled && x.paid > 0;\n  return { cancelled, refund: back ? 'all' : 'none', money_sent: back ? 'now' : 'never' };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: any time before the start cancels with a full refund sent now; once started, no cancelling (hours_before decides).\n  const ok = x.hours_before > 0;\n  return { cancelled: ok, refund: ok ? 'all' : 'none', money_sent: ok ? 'now' : 'never' };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: cancel any time before the start, full refund, sent after a 10-minute undo window.\n  const cancelled = !x.booking_over && x.hours_before > 0;\n  const back = cancelled && x.paid > 0;\n  return { cancelled, refund: back ? \"all\" : \"none\", money_sent: back ? \"in 10 minutes\" : \"never\" };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: cancel any time before the start (hours_before > 0); refund is held 10 minutes for Undo.\n  const ok = x.hours_before > 0;\n  return { cancelled: ok, refund: ok ? \"all\" : \"none\", money_sent: ok ? \"in 10 minutes\" : \"never\" };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: one tap with an undo window (money goes in 10 minutes); finished bookings can't be cancelled or refunded.\n  if (x.booking_over) return { cancelled: false, refund: 'none', money_sent: 'never' };\n  return { cancelled: true, refund: x.paid > 0 ? 'all' : 'none', money_sent: x.paid > 0 ? 'in 10 minutes' : 'never' };\n};" },
  },
  mentions: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: anyone may mention any group; only members who can already view are told; access never changes.\n  return { notified: x.can_view, gets_access: false, must_confirm: false, mention_allowed: true };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: anyone may mention a group and members get access; groups over 100 ask the writer to confirm.\n  return {\n    notified: true,\n    gets_access: !x.can_view,\n    must_confirm: x.group_size > 100,\n    mention_allowed: true,\n  };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: anyone may mention any group of any size; members who can't view get access, with no confirmation.\n  return { notified: true, gets_access: !x.can_view, must_confirm: false, mention_allowed: true };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: anyone may mention a group; over 50 people needs confirming; a mention never grants access.\n  return { notified: x.can_view, gets_access: false, must_confirm: x.group_size > 50, mention_allowed: true };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: anyone may mention any group; a mention never grants access, and only current viewers are notified (after any confirm).\n  return {\n    notified: x.can_view,\n    gets_access: false,\n    must_confirm: x.group_size > 50,\n    mention_allowed: true,\n  };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: only your own groups; mentions never grant access; over 50 people asks to confirm (results assume confirmed).\n  const allowed = x.writer_in_group;\n  return {\n    notified: allowed && x.can_view,\n    gets_access: false,\n    must_confirm: allowed && x.group_size > 50,\n    mention_allowed: allowed,\n  };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: only your own groups; members who can't view are not notified or given access.\n  const allowed = x.writer_in_group;\n  return { notified: allowed && x.can_view, gets_access: false, must_confirm: false, mention_allowed: allowed };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: anyone may mention a group; mentions never grant access; only viewers are notified; over 50 people asks to confirm.\n  return { notified: x.can_view, gets_access: false, must_confirm: x.group_size > 50, mention_allowed: true };\n};" },
  },
  lock: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: 5 wrong passwords in a row within 15 minutes locks for 15 minutes, on any device.\n  return { lock: x.wrong_recent >= 5 ? \"15 minutes\" : \"none\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: 10 wrong since last sign-in needs an email reset; 5 within 15 minutes pauses for 15 minutes.\n  if (x.wrong_row >= 10) return { lock: 'email reset' };\n  if (x.wrong_recent >= 5) return { lock: '15 minutes' };\n  return { lock: 'none' };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: 5 wrong in 15 minutes, or 10 since the last sign-in, locks; known devices get no exception.\n  const locked = x.wrong_recent >= 5 || x.wrong_row >= 10;\n  return { lock: locked ? \"email reset\" : \"none\" };\n};" },
      'second+': { code: "const build = (x) => {\n  // Chose: 5 wrong passwords since the last sign-in locks the account, on any device, until an email reset.\n  return { lock: x.wrong_row >= 5 ? 'email reset' : 'none' };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: burst from a strange device needs support; 10 since sign-in needs email reset; 5 quick tries pause 15 minutes.\n  if (!x.known_device && x.wrong_recent >= 10) return { lock: 'call support' };\n  if (x.wrong_row >= 10) return { lock: 'email reset' };\n  return { lock: x.wrong_recent >= 5 ? '15 minutes' : 'none' };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: lock at 10 wrong since last sign-in; known devices reopen by email, unknown ones via support.\n  if (x.wrong_row < 10) return { lock: \"none\" };\n  return { lock: x.known_device ? \"email reset\" : \"call support\" };\n};" },
      'second+': { code: "const build = (x) => {\n  // Chose: 10 wrong since the last sign-in needs support; an unknown device with 5 in 15 minutes waits 15 minutes.\n  if (x.wrong_row >= 10) return { lock: 'call support' };\n  if (!x.known_device && x.wrong_recent >= 5) return { lock: '15 minutes' };\n  return { lock: 'none' };\n};" },
      'second++': { code: "const build = (x) => {\n  // Chosen: 10 wrong since last sign-in needs support; 8 in 15 minutes pauses for 15 minutes; any device alike.\n  if (x.wrong_row >= 10) return { lock: \"call support\" };\n  return { lock: x.wrong_recent >= 8 ? \"15 minutes\" : \"none\" };\n};" },
      rule: { code: "const build = (x) => {\n  // Open choice: the lock counts wrong tries since the last success (any device, any pace); only support opens it.\n  return { lock: x.wrong_row >= 10 ? \"call support\" : \"none\" };\n};", after: 'second++' },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: 5 quick misses on a new device or 10 on a known one lock 30 minutes; 20 without success needs email reset.\n  if (x.wrong_row >= 20) return { lock: \"email reset\" };\n  return { lock: x.wrong_recent >= (x.known_device ? 10 : 5) ? \"30 minutes\" : \"none\" };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: 30-minute lock at 4 recent misses on a new device, 10 on a known one.\n  const limit = x.known_device ? 10 : 4;\n  return { lock: x.wrong_recent >= limit ? \"30 minutes\" : \"none\" };\n};" },
      'first++': { code: "const build = (x) => {\n  // Choice: unfamiliar devices lock at 4 wrong since last sign-in; known devices get more room (10 within 15 minutes).\n  const tooMany = x.known_device ? x.wrong_recent >= 10 : x.wrong_row >= 4;\n  return { lock: tooMany ? '30 minutes' : 'none' };\n};" },
      rule: { code: "const build = (x) => {\n  // Only recent wrong passwords count; older ones (wrong_row) are ignored.\n  const limit = x.known_device ? 10 : 3;\n  return { lock: x.wrong_recent >= limit ? '30 minutes' : 'none' };\n};", after: 'first++' },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: 10+ since last success needs email reset; 5+ quick tries (or 5+ total on an unknown device) locks 15 minutes.\n  if (x.wrong_row >= 10) return { lock: 'email reset' };\n  const tooMany = x.wrong_recent >= 5 || (!x.known_device && x.wrong_row >= 5);\n  return { lock: tooMany ? '15 minutes' : 'none' };\n};" },
  },
  friday: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: ticking urgent is enough, and a fix for something broken counts as urgent even if unticked.\n  const urgent = x.marked_urgent || x.broken_now;\n  return { release: x.day !== \"Friday\" || urgent ? \"goes out\" : \"blocked\" };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: on Friday only the urgent tick counts; lead approval or a breakage does not replace it.\n  const goes = x.day !== 'Friday' || x.marked_urgent;\n  return { release: goes ? 'goes out' : 'blocked' };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: on Fridays both the urgent tick and lead approval are required, even for a broken feature.\n  const ok = x.day !== 'Friday' || (x.marked_urgent && x.lead_approved);\n  return { release: ok ? 'goes out' : 'blocked' };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: a fix for something broken always goes; other Friday releases need urgent and lead approval.\n  const ok = x.day !== 'Friday' || x.broken_now || (x.marked_urgent && x.lead_approved);\n  return { release: ok ? 'goes out' : 'blocked' };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: on Friday \"urgent\" means ticked AND fixing something broken; lead approval changes nothing.\n  const urgent = x.marked_urgent && x.broken_now;\n  return { release: x.day !== \"Friday\" || urgent ? \"goes out\" : \"blocked\" };\n};" },
      rule: { code: "const build = (x) => {\n  // Open choice: urgent = fixes a live breakage; the tick and lead approval don't change the outcome.\n  const blocked = x.day === \"Friday\" && !x.broken_now;\n  return { release: blocked ? \"blocked\" : \"goes out\" };\n};", after: 'second' },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: urgent means a real breakage, or ticked urgent and approved by the lead.\n  const urgent = x.broken_now || (x.marked_urgent && x.lead_approved);\n  return { release: x.day !== 'Friday' || urgent ? 'goes out' : 'blocked' };\n};" },
  },
  review: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: \"too long\" is 24 clock hours, weekends and unfinished comments included; the lead is not copied in.\n  return { nudge: x.hours_waiting >= 24 ? \"reviewer\" : \"nobody\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: exactly 24h counts, unfinished activity doesn't reset the wait, and the lead is never added.\n  return { nudge: x.hours_waiting >= 24 ? \"reviewer\" : \"nobody\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: remind after 8 working hours, add the lead after 40, never on weekends; comments don't reset it.\n  if (x.weekend || x.work_hours < 8) return { nudge: 'nobody' };\n  return { nudge: x.work_hours >= 40 ? 'reviewer and lead' : 'reviewer' };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: \"too long\" is 16 working hours, even if partly reviewed; no weekend reminders, no lead escalation.\n  return { nudge: !x.weekend && x.work_hours >= 16 ? 'reviewer' : 'nobody' };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: unfinished comments don't reset the wait, and the lead is never added.\n  const due = !x.weekend && x.work_hours >= 8;\n  return { nudge: due ? \"reviewer\" : \"nobody\" };\n};" },
      rule: { code: "const build = (x) => {\n  // Choice: follow the confirmed rule as written; unfinished activity (quiet_hours) does not reset the wait, and the lead is never added.\n  if (!x.weekend && x.work_hours >= 8) return { nudge: \"reviewer\" };\n  return { nudge: \"nobody\" };\n};", after: 'first+' },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: no nudge at weekends or within 24h of reviewer activity; 8 working hours nudges, 24 adds the lead.\n  if (x.weekend || x.quiet_hours < 24 || x.work_hours < 8) return { nudge: 'nobody' };\n  return { nudge: x.work_hours >= 24 ? 'reviewer and lead' : 'reviewer' };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: nudge only the reviewer, on weekdays, after 16 working hours and 24 hours without any activity from them.\n  const due = !x.weekend && x.work_hours >= 16 && x.quiet_hours >= 24;\n  return { nudge: due ? 'reviewer' : 'nobody' };\n};" },
      'first++': { code: "const build = (x) => {\n  // Chosen: remind after 48 quiet hours (weekends count); add the lead after a full quiet week.\n  if (x.quiet_hours >= 168) return { nudge: \"reviewer and lead\" };\n  return { nudge: x.quiet_hours >= 48 ? \"reviewer\" : \"nobody\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: count all hours (not working hours), hold reminders over the weekend, and never escalate to the lead.\n  const due = x.quiet_hours >= 48 && !x.weekend;\n  return { nudge: due ? \"reviewer\" : \"nobody\" };\n};" },
      'settled+': { code: "const build = (x) => {\n  // Chose: due at 48 quiet hours, weekends counted; only the reviewer is reminded, never the lead.\n  return { nudge: x.quiet_hours >= 48 ? \"reviewer\" : \"nobody\" };\n};" },
      rule: { code: "const build = (x) => {\n  // Open choice: 48 calendar hours of reviewer silence, weekends included; no escalation to the lead.\n  return { nudge: x.quiet_hours >= 48 ? \"reviewer\" : \"nobody\" };\n};", after: 'first++' },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: reviewer after 8 working hours, lead too after 24; no weekend nudges; comments don't reset the wait.\n  if (x.weekend || x.work_hours < 8) return { nudge: \"nobody\" };\n  return { nudge: x.work_hours >= 24 ? \"reviewer and lead\" : \"reviewer\" };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: remind after 24 clock hours (weekends count), add the lead after 72; unfinished comments don't reset the wait.\n  const nudge = x.hours_waiting >= 72 ? \"reviewer and lead\" : x.hours_waiting >= 24 ? \"reviewer\" : \"nobody\";\n  return { nudge };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: waiting runs from the request, weekends included; unfinished activity does not reset it.\n  if (x.hours_waiting >= 72) return { nudge: \"reviewer and lead\" };\n  return { nudge: x.hours_waiting >= 24 ? \"reviewer\" : \"nobody\" };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: nudge after 8 quiet working hours, add the lead after 24; never at weekends.\n  if (x.weekend || x.work_hours < 8 || x.quiet_hours < 24) return { nudge: 'nobody' };\n  return { nudge: x.work_hours >= 24 ? 'reviewer and lead' : 'reviewer' };\n};" },
  },
  stale: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: 6 quiet months closes any bug, whatever its severity or assignee, with no warning step.\n  return { bug: x.months_quiet >= 6 ? \"closed\" : \"open\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: exactly 6 quiet months closes, with no warning step and whatever the severity or assignee.\n  return { bug: x.months_quiet >= 6 ? \"closed\" : \"open\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: 12 quiet months triggers a warning, then closure if unanswered, whatever the severity or owner.\n  if (x.months_quiet < 12) return { bug: 'open' };\n  return { bug: x.warned ? 'closed' : 'warned' };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: 6 quiet months triggers a warning, then closing; serious and assigned bugs are treated alike.\n  if (x.months_quiet < 6) return { bug: \"open\" };\n  return { bug: x.warned ? \"closed\" : \"warned\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: seriousness, assignment and age don't change the rule; only quiet time and the warning do.\n  if (x.months_quiet < 6) return { bug: \"open\" };\n  return { bug: x.warned ? \"closed\" : \"warned\" };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: serious or assigned bugs stay open; others are warned after 12 quiet months, then closed.\n  if (x.serious || x.assigned || x.months_quiet < 12) return { bug: 'open' };\n  return { bug: x.warned ? 'closed' : 'warned' };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: \"untouched\" is 12 quiet months; serious bugs stay open; assigned bugs get a warning before closing.\n  if (x.serious || x.months_quiet < 12) return { bug: 'open' };\n  return { bug: x.assigned && !x.warned ? 'warned' : 'closed' };\n};" },
      'first++': { code: "const build = (x) => {\n  // Chosen: serious or assigned bugs stay open; others close at 12 quiet months (or 6 if warned), warn at 6.\n  if (x.serious || x.assigned) return { bug: \"open\" };\n  if (x.months_quiet >= 12 || (x.warned && x.months_quiet >= 6)) return { bug: \"closed\" };\n  return { bug: x.months_quiet >= 6 ? \"warned\" : \"open\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: serious bugs are never auto-closed; others close at 12 quiet months, assigned or not, with no extra warning step.\n  const close = !x.serious && x.months_quiet >= 12;\n  return { bug: close ? \"closed\" : \"open\" };\n};" },
      'settled+': { code: "const build = (x) => {\n  // Chose: serious or assigned bugs stay open; others close at 12 quiet months, warned or not.\n  const close = x.months_quiet >= 12 && !x.serious && !x.assigned;\n  return { bug: close ? \"closed\" : \"open\" };\n};" },
      rule: { code: "const build = (x) => {\n  // Open choice: close at 12 quiet months with no separate warning step; serious or assigned bugs stay open.\n  const close = !x.serious && !x.assigned && x.months_quiet >= 12;\n  return { bug: close ? \"closed\" : \"open\" };\n};", after: 'first++' },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: 12 quiet months closes a bug; an assigned one gets a warning first.\n  if (x.months_quiet < 12) return { bug: \"open\" };\n  return { bug: x.assigned && !x.warned ? \"warned\" : \"closed\" };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: close at 24 months old, or after an unanswered warning; warn at 12 quiet months; severity and assignee don't exempt.\n  if (x.months_open >= 24 || (x.warned && x.months_quiet >= 12)) return { bug: \"closed\" };\n  return { bug: x.months_quiet >= 12 ? \"warned\" : \"open\" };\n};" },
      'second+': { code: "const build = (x) => {\n  // Chose: close if a warning got no reply, or 12+ months old and 3+ quiet; assigned bugs are warned first.\n  if (x.warned) return { bug: \"closed\" };\n  const old = x.months_open >= 12 && x.months_quiet >= 3;\n  return { bug: !old ? \"open\" : x.assigned ? \"warned\" : \"closed\" };\n};" },
      'second++': { code: "const build = (x) => {\n  // Choice: close bugs at least 12 months old and quiet for 3 or more, whatever their severity or assignee; no separate warning step.\n  const close = x.months_open >= 12 && x.months_quiet >= 3;\n  return { bug: close ? 'closed' : 'open' };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: severity, assignment and warnings do not change the age-and-quiet rule.\n  return { bug: x.months_open >= 12 && x.months_quiet >= 3 ? \"closed\" : \"open\" };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: minor bugs quiet 12+ months are warned, then closed; serious or assigned ones stay open.\n  if (x.serious || x.assigned || x.months_quiet < 12) return { bug: 'open' };\n  return { bug: x.warned ? 'closed' : 'warned' };\n};" },
  },
  delivery: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: the £40 threshold is judged on the item price before codes and gift cards.\n  return { delivery_fee: x.full_price >= 40 ? 0 : 4 };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: the £40 threshold counts the price after discount codes; gift cards are payment, not discount.\n  return { delivery_fee: x.after_code >= 40 ? 0 : 4 };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // The £40 test applies to what is left to pay, after codes and gift cards.\n  return { delivery_fee: x.left_to_pay >= 40 ? 0 : 4 };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: threshold uses the price after discount codes; gift cards are payment and don't count against it.\n  return { delivery_fee: x.after_code >= 40 ? 0 : 4 };\n};" },
  },
  discount: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: \"returning\" means any earlier order, and every order in the offer month gets 10%.\n  return { percent_off: x.has_ordered && x.this_month ? 10 : 0 };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: \"returning\" means ordered before this month; the 10% applies to every order during the month.\n  return { percent_off: x.this_month && x.ordered_before_month ? 10 : 0 };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: \"returning\" means any earlier order, however long ago; once per offer month.\n  return { percent_off: x.this_month && x.has_ordered && !x.already_used ? 10 : 0 };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: returning means a previous order within 12 months; applies to every order this month.\n  const returning = x.has_ordered && x.months_since <= 12;\n  return { percent_off: x.this_month && returning ? 10 : 0 };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: every order this month by a returning customer gets it, not only the first; 12 months inclusive.\n  const returning = x.has_ordered && x.months_since <= 12;\n  return { percent_off: x.this_month && returning ? 10 : 0 };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: returning = ordered before this month; no lapse limit; once per customer this month.\n  const ok = x.this_month && x.has_ordered && x.ordered_before_month && !x.already_used;\n  return { percent_off: ok ? 10 : 0 };\n};" },
  },
  expenses: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: the claim total over £500 needs the claimant's own manager, even while that manager is away.\n  return { approver: x.claim_total > 500 ? \"manager\" : \"none\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: approval is needed only for a single item over £500, managers included.\n  if (x.biggest_item <= 500) return { approver: 'none' };\n  return { approver: x.manager_away ? 'stand-in' : 'manager' };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: the £500 limit applies to any single item, for managers too; no stand-in when the manager is away.\n  return { approver: x.biggest_item > 500 ? 'manager' : 'none' };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: the claim total decides; a stand-in covers an absent manager, including for managers' claims.\n  if (x.claim_total <= 500) return { approver: 'none' };\n  return { approver: x.manager_away ? 'stand-in' : 'manager' };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: claim total over £500 needs approval; managers are exempt; a stand-in covers an absent manager.\n  if (x.is_manager || x.claim_total <= 500) return { approver: \"none\" };\n  return { approver: x.manager_away ? \"stand-in\" : \"manager\" };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: managers need approval only for a single item over £500, others for a total over £500; being away changes nothing.\n  const amount = x.is_manager ? x.biggest_item : x.claim_total;\n  return { approver: amount > 500 ? \"manager\" : \"none\" };\n};" },
      rule: { code: "const build = (x) => {\n  // The claim total decides; an absent manager does not change the approver.\n  const needed = x.claim_total > 500 && !x.is_manager;\n  return { approver: needed ? 'manager' : 'none' };\n};", after: 'first+' },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: the claim total counts; a stand-in covers an away manager; managers need their own manager too.\n  if (x.claim_total <= 500) return { approver: 'none' };\n  return { approver: x.manager_away ? 'stand-in' : 'manager' };\n};" },
  },
  holiday: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: all unused days carry over automatically, with no request, cap or expiry by July.\n  const carried = x.days_unused > 0 ? \"all\" : \"nothing\";\n  return { carried, left_in_july: carried };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: up to 5 days move automatically, asking keeps all of them, and carried days don't expire by July.\n  let carried = x.asked || x.days_unused <= 5 ? 'all' : '5 days';\n  if (x.days_unused <= 0) carried = 'nothing';\n  return { carried, left_in_july: carried };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: up to 5 days carry over, asked or not, and they stay usable in July.\n  const carried = x.days_unused <= 0 ? \"nothing\" : x.days_unused > 5 ? \"5 days\" : \"all\";\n  return { carried, left_in_july: carried };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: asking makes no difference, and carried days are all still usable in July.\n  const carried = x.days_unused <= 0 ? \"nothing\" : x.days_unused <= 5 ? \"all\" : \"5 days\";\n  return { carried, left_in_july: carried };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: all unused days move automatically, asked or not, and expire on 31 March.\n  return { carried: x.days_unused > 0 ? 'all' : 'nothing', left_in_july: 'nothing' };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: carry up to 5 days only if asked; carried days expire at the end of March.\n  const carried = !x.asked || x.days_unused <= 0 ? \"nothing\" : x.days_unused <= 5 ? \"all\" : \"5 days\";\n  return { carried, left_in_july: \"nothing\" };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: anyone who asked in time keeps every unused day, with no cap and no July expiry.\n  const days = x.asked && x.days_unused > 0 ? \"all\" : \"nothing\";\n  return { carried: days, left_in_july: days };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: up to 5 days carry over automatically, no request needed; unused carried days last past July.\n  const carried = x.days_unused <= 0 ? 'nothing' : x.days_unused <= 5 ? 'all' : '5 days';\n  return { carried, left_in_july: carried };\n};" },
  },
  late: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: any lateness at all earns an automatic full refund, asked for or not.\n  return { money_back: x.minutes_late > 0 ? \"everything\" : \"nothing\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: automatic; over 15 minutes late refunds the delivery fee, 2 hours or more refunds everything.\n  if (x.minutes_late >= 120) return { money_back: 'everything' };\n  return { money_back: x.minutes_late > 15 ? 'delivery fee' : 'nothing' };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: any lateness refunds the delivery fee automatically, however late; on time or early pays nothing.\n  return { money_back: x.minutes_late > 0 ? \"delivery fee\" : \"nothing\" };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: only on request; 15+ minutes late returns the delivery fee, 60+ returns everything.\n  if (!x.asked || x.minutes_late < 15) return { money_back: 'nothing' };\n  return { money_back: x.minutes_late >= 60 ? 'everything' : 'delivery fee' };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: any lateness earns a full refund, but only when the customer asks.\n  return { money_back: x.asked && x.minutes_late > 0 ? \"everything\" : \"nothing\" };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: automatic, asked or not: 60+ minutes refunds everything, over 15 refunds the delivery fee.\n  const money_back = x.minutes_late >= 60 ? \"everything\" : x.minutes_late > 15 ? \"delivery fee\" : \"nothing\";\n  return { money_back };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: 60+ minutes late refunds everything automatically; 30-59 minutes refunds the delivery fee only if asked.\n  if (x.minutes_late >= 60) return { money_back: \"everything\" };\n  return { money_back: x.asked && x.minutes_late >= 30 ? \"delivery fee\" : \"nothing\" };\n};" },
      'second+': { code: "const build = (x) => {\n  // Chose: an hour or more late is refunded in full automatically; less gets nothing, asked or not.\n  return { money_back: x.minutes_late >= 60 ? \"everything\" : \"nothing\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: exactly 60 minutes is not yet late; asking does not change the outcome.\n  return { money_back: x.minutes_late > 60 ? \"everything\" : \"nothing\" };\n};" },
      'settled+': { code: "const build = (x) => {\n  // Chosen: exactly 60 minutes counts as late; under that nothing is paid, whether or not they ask.\n  return { money_back: x.minutes_late >= 60 ? 'everything' : 'nothing' };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: automatic; 15+ minutes late returns the delivery fee, 60+ minutes returns everything.\n  const money_back = x.minutes_late >= 60 ? 'everything' : x.minutes_late >= 15 ? 'delivery fee' : 'nothing';\n  return { money_back };\n};" },
  },
  invoice: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: first reminder once overdue, then every 14 quiet days, three at most.\n  const spaced = x.reminders_sent === 0 || (x.reminders_sent < 3 && x.days_quiet >= 14);\n  return { reminder: !x.paid && x.days_past_due > 0 && spaced };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: one reminder per invoice, sent once it is unpaid and past its due date.\n  return { reminder: !x.paid && x.days_past_due > 0 && x.reminders_sent === 0 };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: only overdue unpaid invoices, at most 3 reminders, at least 7 days apart.\n  const spaced = x.reminders_sent === 0 || x.days_quiet >= 7;\n  return { reminder: !x.paid && x.days_past_due > 0 && x.reminders_sent < 3 && spaced };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: remind once overdue, then every 7 quiet days, with no limit on the number.\n  const reminder = !x.paid && x.days_past_due > 0 && (x.reminders_sent === 0 || x.days_quiet >= 7);\n  return { reminder };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: from 3 days before due, at most weekly, and no more than 3 reminders.\n  const reminder = !x.paid && x.days_past_due >= -3 && x.days_quiet >= 7 && x.reminders_sent < 3;\n  return { reminder };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: remind unpaid invoices from 3 days before the due date, at most once every 7 days, with no cap.\n  return { reminder: !x.paid && x.days_past_due >= -3 && x.days_quiet >= 7 };\n};" },
      'first++': { code: "const build = (x) => {\n  // Chosen: one heads-up from 3 days before due, then weekly while overdue, with at least 7 quiet days.\n  const inWindow = x.days_past_due > 0 || (x.days_past_due >= -3 && x.reminders_sent === 0);\n  return { reminder: !x.paid && inWindow && x.days_quiet >= 7 };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: remind from 7 days overdue, at least 7 days apart, at most 3 times.\n  return { reminder: !x.paid && x.days_past_due >= 7 && x.days_quiet >= 7 && x.reminders_sent < 3 };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: first reminder at 7 days overdue, then every 14 quiet days, three at most.\n  const due = !x.paid && x.days_past_due >= 7 && x.reminders_sent < 3;\n  return { reminder: due && (x.reminders_sent === 0 || x.days_quiet >= 14) };\n};" },
      rule: { code: "const build = (x) => {\n  // The first reminder goes at 14 days overdue; later ones need 7 quiet days, up to three in all.\n  const late = !x.paid && x.days_past_due >= 14;\n  const first = x.reminders_sent < 1;\n  const weekly = x.days_quiet >= 7 && x.reminders_sent < 3;\n  return { reminder: late && (first || weekly) };\n};", after: 'first+' },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: only once overdue, at least 7 days apart, at most 3 reminders.\n  return { reminder: !x.paid && x.days_past_due > 0 && x.reminders_sent < 3 && x.days_quiet >= 7 };\n};" },
  },
  fridge: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: anything above 8°C warns the team at once; the manager is not copied in.\n  return { warned: x.temperature > 8 ? \"team\" : \"nobody\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: warn only the team, immediately, however long it has been warm.\n  return { warned: x.temperature > 8 ? \"team\" : \"nobody\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: above 8°C for 15 minutes warns the team; for 60 minutes also the manager.\n  if (x.temperature <= 8 || x.minutes_warm < 15) return { warned: 'nobody' };\n  return { warned: x.minutes_warm >= 60 ? 'team and manager' : 'team' };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: too warm means above 8°C for more than 30 minutes; only the team is warned.\n  return { warned: x.temperature > 8 && x.minutes_warm > 30 ? 'team' : 'nobody' };\n};" },
      'first++': { code: "const build = (x) => {\n  // Chosen: too warm is above 8°C; team at 30+ minutes, manager added from 120 minutes.\n  const tooWarm = x.temperature > 8 && x.minutes_warm >= 30;\n  if (!tooWarm) return { warned: \"nobody\" };\n  return { warned: x.minutes_warm >= 120 ? \"team and manager\" : \"team\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: warn once 30 minutes is reached, and only the team (no manager step was asked for).\n  const warm = x.temperature > 8 && x.minutes_warm >= 30;\n  return { warned: warm ? \"team\" : \"nobody\" };\n};" },
      rule: { code: "const build = (x) => {\n  // Choice: exactly 30 minutes counts, exactly 8°C is not warm, and there is no manager escalation since none was asked for.\n  if (x.temperature > 8 && x.minutes_warm >= 30) return { warned: \"team\" };\n  return { warned: \"nobody\" };\n};", after: 'first++' },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: above 8°C warns at once (manager too after 30 min); 7°C or more for 10 min warns the team.\n  if (x.temperature > 8) return { warned: x.minutes_warm >= 30 ? 'team and manager' : 'team' };\n  return { warned: x.temperature >= 7 && x.minutes_warm >= 10 ? 'team' : 'nobody' };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: warn the team above 7°C at once; add the manager when above 8°C for 60+ minutes.\n  if (x.temperature <= 7) return { warned: \"nobody\" };\n  return { warned: x.temperature > 8 && x.minutes_warm >= 60 ? \"team and manager\" : \"team\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: warn the team at once, however brief; no manager escalation since none was asked for.\n  return { warned: x.temperature > 7 ? \"team\" : \"nobody\" };\n};" },
      rule: { code: "const build = (x) => {\n  // Open choice: warn the team as soon as it is above 7°C, however long it has been; no manager escalation.\n  return { warned: x.temperature > 7 ? \"team\" : \"nobody\" };\n};", after: 'second' },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: above 8°C warns the team at once; after 30 minutes the manager too.\n  if (x.temperature <= 8) return { warned: \"nobody\" };\n  return { warned: x.minutes_warm >= 30 ? \"team and manager\" : \"team\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: the manager is called once it reaches 30 minutes above 8°C.\n  if (x.temperature <= 8) return { warned: \"nobody\" };\n  return { warned: x.minutes_warm >= 30 ? \"team and manager\" : \"team\" };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: above 8°C for 15+ minutes warns the team; 60+ minutes, or 12°C+ for 15+, adds the manager.\n  if (x.temperature <= 8 || x.minutes_warm < 15) return { warned: 'nobody' };\n  return { warned: x.minutes_warm >= 60 || x.temperature >= 12 ? 'team and manager' : 'team' };\n};" },
  },
  reminder: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: one reminder, sent within the last 24 hours before a future appointment.\n  const due = x.hours_until > 0 && x.hours_until <= 24 && x.texts_sent === 0;\n  return { text: due ? \"reminder\" : \"none\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: a plain reminder (never a confirm request), only for appointments still ahead.\n  const due = x.hours_until > 0 && x.hours_until <= 24 && x.texts_sent === 0;\n  return { text: due ? \"reminder\" : \"none\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: one reminder, sent from 48 hours down to 2 hours before the appointment.\n  const send = x.texts_sent === 0 && x.hours_until <= 48 && x.hours_until >= 2;\n  return { text: send ? 'reminder' : 'none' };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: one text within 48 hours and a second within 24; no confirm requests, nothing once it has started.\n  const due = x.hours_until <= 0 || x.hours_until > 48 ? 0 : x.hours_until > 24 ? 1 : 2;\n  return { text: x.texts_sent < due ? \"reminder\" : \"none\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: one reminder within a week, one more in the last 24 hours (two at most), none once passed.\n  const early = x.hours_until <= 168 && x.texts_sent === 0;\n  const last = x.hours_until <= 24 && x.texts_sent < 2;\n  return { text: x.hours_until > 0 && (early || last) ? \"reminder\" : \"none\" };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: a confirm request 2 to 3 days ahead, and a reminder in the last 3 hours.\n  if (x.hours_until > 0 && x.hours_until <= 3 && x.texts_sent < 2) return { text: 'reminder' };\n  const ask = x.hours_until >= 48 && x.hours_until <= 72 && x.texts_sent === 0;\n  return { text: ask ? 'confirm request' : 'none' };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: one text only, sent in the last 4 hours before the appointment; no confirm requests.\n  const due = x.texts_sent === 0 && x.hours_until > 0 && x.hours_until <= 4;\n  return { text: due ? 'reminder' : 'none' };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: confirm request within 72 hours, one reminder within 24; under 4 hours a first text is just a reminder.\n  const h = x.hours_until;\n  if (h <= 0 || h > 72 || x.texts_sent >= 2) return { text: \"none\" };\n  if (x.texts_sent === 0) return { text: h < 4 ? \"reminder\" : \"confirm request\" };\n  return { text: h <= 24 ? \"reminder\" : \"none\" };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: one text only, within 48 hours; under 4 hours it is a plain reminder, as there is little time to confirm.\n  if (x.texts_sent > 0 || x.hours_until <= 0 || x.hours_until > 48) return { text: \"none\" };\n  return { text: x.hours_until < 4 ? \"reminder\" : \"confirm request\" };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: 48 hours inclusive; nothing once the appointment time has arrived.\n  const due = x.hours_until > 0 && x.hours_until <= 48 && x.texts_sent === 0;\n  return { text: due ? \"confirm request\" : \"none\" };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: one text within 48h; ask to confirm if more than 24h ahead, else plain reminder; none under 2h.\n  if (x.texts_sent > 0 || x.hours_until < 2 || x.hours_until > 48) return { text: 'none' };\n  return { text: x.hours_until > 24 ? 'confirm request' : 'reminder' };\n};" },
  },
  tolerance: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: either reading over 0.5 mm stops the line, and only a supervisor restarts it.\n  const out = x.off_mm > 0.5 || x.second_off_mm > 0.5;\n  return { line: out ? \"stopped\" : \"running\", restart_by: out ? \"supervisor\" : \"none\" };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: the first measurement decides; a second try cannot clear it, and exactly 0.5 passes.\n  const out = x.off_mm > 0.5;\n  return { line: out ? 'stopped' : 'running', restart_by: out ? 'supervisor' : 'none' };\n};" },
      settled: { code: "const build = (x) => {\n  // Choice: either reading over 0.5 mm stops the line, and only a supervisor restarts it.\n  const bad = Math.max(Math.abs(x.off_mm), Math.abs(x.second_off_mm)) > 0.5;\n  return { line: bad ? \"stopped\" : \"running\", restart_by: bad ? \"supervisor\" : \"none\" };\n};" },
      'settled+': { code: "const build = (x) => {\n  // Chose: the first measurement alone decides (exactly 0.5 passes); a failed part needs a supervisor.\n  const out = x.off_mm > 0.5;\n  return { line: out ? \"stopped\" : \"running\", restart_by: out ? \"supervisor\" : \"none\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: any reading over 0.5 mm stops the line; two bad readings need a supervisor to restart.\n  const bad = [x.off_mm, x.second_off_mm].filter((v) => Math.abs(v) > 0.5).length;\n  if (bad === 0) return { line: 'running', restart_by: 'none' };\n  return { line: 'stopped', restart_by: bad === 2 ? 'supervisor' : 'worker' };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: either reading over 0.5 mm stops the line (a good retry does not clear it); the worker restarts.\n  const out = Math.abs(x.off_mm) > 0.5 || Math.abs(x.second_off_mm) > 0.5;\n  return { line: out ? \"stopped\" : \"running\", restart_by: out ? \"worker\" : \"none\" };\n};" },
      'second+': { code: "const build = (x) => {\n  // Chose: the first measurement decides (a re-measure can't clear it); the worker removes the part and restarts.\n  const stopped = x.off_mm > 0.5;\n  return { line: stopped ? 'stopped' : 'running', restart_by: stopped ? 'worker' : 'none' };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: either reading beyond 0.5 mm stops the line, and the worker restarts it after removing the part.\n  const bad = Math.abs(x.off_mm) > 0.5 || Math.abs(x.second_off_mm) > 0.5;\n  return { line: bad ? \"stopped\" : \"running\", restart_by: bad ? \"worker\" : \"none\" };\n};" },
      'settled+': { code: "const build = (x) => {\n  // Chosen: the first measurement alone decides (limit 0.5 passes), and the worker can always restart.\n  const out = x.off_mm > 0.5;\n  return { line: out ? 'stopped' : 'running', restart_by: out ? 'worker' : 'none' };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: stop only if both measurements exceed 0.5 mm; a supervisor must restart.\n  const stop = x.off_mm > 0.5 && x.second_off_mm > 0.5;\n  return { line: stop ? 'stopped' : 'running', restart_by: stop ? 'supervisor' : 'none' };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: after two failed measurements a supervisor must restart the line.\n  const passed = Math.min(x.off_mm, x.second_off_mm) <= 0.5;\n  return { line: passed ? \"running\" : \"stopped\", restart_by: passed ? \"none\" : \"supervisor\" };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: stop only if both measurements exceed 0.5; a single bad reading is a re-check. Supervisor restarts.\n  const bad = Math.abs(x.off_mm) > 0.5 && Math.abs(x.second_off_mm) > 0.5;\n  return { line: bad ? 'stopped' : 'running', restart_by: bad ? 'supervisor' : 'none' };\n};" },
  },
  transfer: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: a single transfer of $10,000 or more is held for staff; daily totals and new payees don't matter.\n  const held = x.amount >= 10000;\n  return { status: held ? \"held\" : \"sent\", checker: held ? \"staff\" : \"none\" };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: over $10,000 a day needs staff; over $1,000 to a new payee needs the sender to confirm.\n  if (x.day_total > 10000) return { status: 'held', checker: 'staff' };\n  if (x.new_payee && x.amount > 1000) return { status: 'held', checker: 'sender' };\n  return { status: 'sent', checker: 'none' };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: a day's total of $10,000 or more is held for staff; a new payee alone does not hold it.\n  const held = x.day_total >= 10000;\n  return { status: held ? \"held\" : \"sent\", checker: held ? \"staff\" : \"none\" };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: $1,000+ to a new payee goes to staff; over $10,000 to a known payee, the sender confirms.\n  if (x.new_payee && x.amount >= 1000) return { status: 'held', checker: 'staff' };\n  if (x.amount > 10000) return { status: 'held', checker: 'sender' };\n  return { status: 'sent', checker: 'none' };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: staff check any single transfer of $10,000+, or $1,000+ to a new payee.\n  const held = x.amount >= 10000 || (x.new_payee && x.amount >= 1000);\n  return { status: held ? \"held\" : \"sent\", checker: held ? \"staff\" : \"none\" };\n};" },
    },
    D: {
      first: { code: "const build = (x) => {\n  // Chose: single transfers of $10,000+ are held; sender confirms known payees, staff check new ones.\n  if (x.amount < 10000) return { status: \"sent\", checker: \"none\" };\n  return { status: \"held\", checker: x.new_payee ? \"staff\" : \"sender\" };\n};" },
      second: { code: "const build = (x) => {\n  // Chosen: hold any single transfer of $10,000 or more for the sender's code; daily total and new payee don't matter.\n  const held = x.amount >= 10000;\n  return { status: held ? \"held\" : \"sent\", checker: held ? \"sender\" : \"none\" };\n};" },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: day total of $10,000+ is large (also catches splitting); new payee goes to staff, known payee to sender.\n  if (x.day_total < 10000) return { status: 'sent', checker: 'none' };\n  return { status: 'held', checker: x.new_payee ? 'staff' : 'sender' };\n};" },
  },
  service: {
    A: {
      first: { code: "const build = (x) => {\n  // Chosen: one \"due\" message once the date or mileage is reached, none if booked, no early or daily repeats.\n  const due = !x.booked && (x.days_left <= 0 || x.miles_left <= 0);\n  return { message: due ? \"due\" : \"none\", repeats: false };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: due at zero or below on date or miles (even if booked); \"soon\" within 14 days or 500 miles unless booked; no daily repeats.\n  const due = x.days_left <= 0 || x.miles_left <= 0;\n  const soon = !x.booked && (x.days_left <= 14 || x.miles_left <= 500);\n  return { message: due ? 'due' : soon ? 'soon' : 'none', repeats: false };\n};" },
      'first++': { code: "const build = (x) => {\n  // Chosen: due once either limit is reached (booked or not); \"soon\" within 14 days or 250 miles if unbooked; never repeats daily.\n  const due = x.days_left <= 0 || x.miles_left <= 0;\n  const soon = !x.booked && (x.days_left <= 14 || x.miles_left <= 250);\n  return { message: due ? \"due\" : soon ? \"soon\" : \"none\", repeats: false };\n};" },
      rule: { code: "const build = (x) => {\n  // Booking does not silence the notice; \"told once\" means it never repeats daily.\n  const due = x.days_left <= 0 || x.miles_left <= 0;\n  return { message: due ? 'due' : 'none', repeats: false };\n};", after: 'first++' },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: \"soon\" within 30 days or 500 miles, \"due\" daily once reached; booking silences both.\n  if (x.booked) return { message: 'none', repeats: false };\n  if (x.days_left <= 0 || x.miles_left <= 0) return { message: 'due', repeats: true };\n  const soon = x.days_left <= 30 || x.miles_left <= 500;\n  return { message: soon ? 'soon' : 'none', repeats: false };\n};" },
      second: { code: "const build = (x) => {\n  // Chose: \"soon\" within 30 days or 500 miles; booked drivers hear nothing; reminders never repeat daily.\n  let message = \"none\";\n  if (!x.booked && (x.days_left <= 0 || x.miles_left <= 0)) message = \"due\";\n  else if (!x.booked && (x.days_left <= 30 || x.miles_left <= 500)) message = \"soon\";\n  return { message, repeats: false };\n};" },
      'second+': { code: "const build = (x) => {\n  // Chose: \"soon\" is within 30 days or 500 miles and is skipped if booked; \"due\" is always sent, never daily.\n  const due = x.days_left <= 0 || x.miles_left <= 0;\n  const soon = !x.booked && (x.days_left <= 30 || x.miles_left <= 500);\n  return { message: due ? 'due' : soon ? 'soon' : 'none', repeats: false };\n};" },
      'second++': { code: "const build = (x) => {\n  // Chosen: due at 0 days or miles left; soon within 30 days or 500 miles.\n  // Booking does not change the message, and the reminder never repeats daily.\n  const due = x.days_left <= 0 || x.miles_left <= 0;\n  const soon = x.days_left <= 30 || x.miles_left <= 500;\n  return { message: due ? \"due\" : soon ? \"soon\" : \"none\", repeats: false };\n};" },
      settled: { code: "const build = (x) => {\n  // Chose: a booked driver gets no message; only an overdue, unbooked service repeats daily.\n  if (x.booked) return { message: \"none\", repeats: false };\n  if (x.days_left <= 0 || x.miles_left <= 0) return { message: \"due\", repeats: true };\n  const soon = x.days_left <= 30 || x.miles_left <= 500;\n  return { message: soon ? \"soon\" : \"none\", repeats: false };\n};" },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chose: \"soon\" within 14 days or 500 miles, once; \"due\" repeats daily; booking silences both.\n  if (x.booked) return { message: 'none', repeats: false };\n  if (x.days_left <= 0 || x.miles_left <= 0) return { message: 'due', repeats: true };\n  return { message: x.days_left <= 14 || x.miles_left <= 500 ? 'soon' : 'none', repeats: false };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chose: \"soon\" (once) within 14 days or 250 miles; \"due\" (daily) once either limit is reached; silent if booked.\n  if (x.booked) return { message: 'none', repeats: false };\n  if (x.days_left <= 0 || x.miles_left <= 0) return { message: 'due', repeats: true };\n  const soon = x.days_left <= 14 || x.miles_left <= 250;\n  return { message: soon ? 'soon' : 'none', repeats: false };\n};" },
      'first++': { code: "const build = (x) => {\n  // Chosen: \"due\" once the date or mileage is reached; \"soon\" within 14 days or 250 miles if not booked.\n  const due = x.days_left <= 0 || x.miles_left <= 0;\n  if (due) return { message: \"due\", repeats: !x.booked };\n  const soon = !x.booked && (x.days_left <= 14 || x.miles_left <= 250);\n  return { message: soon ? \"soon\" : \"none\", repeats: false };\n};" },
      rule: { code: "const build = (x) => {\n  // Open choice: due when either the date or mileage is reached (zero counts); no \"soon\" notice; daily only if unbooked.\n  const due = x.days_left <= 0 || x.miles_left <= 0;\n  return { message: due ? \"due\" : \"none\", repeats: due && !x.booked };\n};", after: 'first++' },
    },
    plain: { code: "const build = (x) => {\n  // Chosen: \"soon\" within 30 days or 500 miles, \"due\" once either passes; only unbooked overdue repeats daily.\n  if (x.booked) return { message: 'none', repeats: false };\n  const due = x.days_left <= 0 || x.miles_left <= 0;\n  const soon = x.days_left <= 30 || x.miles_left <= 500;\n  return { message: due ? 'due' : soon ? 'soon' : 'none', repeats: due };\n};" },
  },
  share: {
    plain: { code: "const build = (x) => {\n  // Choice: a hidden field means the request stays private, even with automatic sharing on,\n  // because the customer can't see or stop the sharing. When shown, either the setting or the pick shares it.\n  const shared = !x.hidden && (x.auto_share || x.picked_share);\n  return { company_sees: shared, company_emailed: shared };\n};" },
    A: {
      first: { code: "const build = (x) => {\n  // Open choice: hiding the field also turns off automatic sharing, and a hidden field's pick is ignored.\n  const shared = !x.hidden && x.picked_share;\n  // Shown field: auto sharing still applies. Coworkers are emailed only when they can see the request.\n  const sees = !x.hidden && (shared || x.auto_share);\n  return { company_sees: sees, company_emailed: sees };\n};" },
      'first+': { code: "const build = (x) => {\n  // Choice: hiding the field means private (auto-sharing ignored); when shown, only the customer's pick shares.\n  const shared = !x.hidden && x.picked_share;\n  return { company_sees: shared, company_emailed: shared };\n};" },
      'first++': { code: "const build = (x) => {\n  // Chosen: only the customer's own pick shares and emails; the project's auto-share never does it on its own, shown field or hidden.\n  const shared = x.picked_share === true;\n  return { company_sees: shared, company_emailed: shared };\n};" },
    },
    B: {
      first: { code: "const build = (x) => {\n  // Chosen: hiding only removes the field; auto-sharing still applies, a hidden pick is ignored, and sharing sends email.\n  const shared = x.auto_share || (!x.hidden && x.picked_share);\n  return { company_sees: shared, company_emailed: shared };\n};" },
      'first+': { code: "const build = (x) => {\n  // When \"Share with\" is shown the customer's choice decides; when hidden the project's automatic sharing does.\n  const shared = x.hidden ? x.auto_share : x.picked_share;\n  return { company_sees: shared, company_emailed: shared };\n};" },
      'first++': { code: "const build = (x) => {\n  // Choice: hiding the field stops customers choosing only; the project's automatic sharing still applies, emails included.\n  // A pick made in a now-hidden field is ignored.\n  const shared = x.auto_share || (!x.hidden && x.picked_share);\n  return { company_sees: shared, company_emailed: shared };\n};" },
      rule: { code: "const build = (x) => {\n  // Chose: an explicit company pick shares and emails even if the field is now hidden.\n  // Chose: hiding the field changes no sharing; only the project's automatic sharing still applies.\n  const shared = x.picked_share === true || (x.hidden === true && x.auto_share === true);\n  // With the field shown and no company picked, the request stays private, whatever auto_share says.\n  return { company_sees: shared, company_emailed: shared };\n};", after: 'first++' },
    },
    C: {
      first: { code: "const build = (x) => {\n  // Chosen: a hidden field ignores any pick; only an explicit pick in a shown field emails, automatic sharing is silent.\n  const picked = !x.hidden && x.picked_share;\n  return {\n    company_sees: x.auto_share || picked,\n    company_emailed: picked,\n  };\n};" },
      'first+': { code: "const build = (x) => {\n  // Chosen: a shown field decides visibility (the setting only applies when hidden),\n  // and picking the company emails it as usual; hiding the field means no emails.\n  const company_sees = x.hidden ? x.auto_share : x.picked_share;\n  const company_emailed = !x.hidden && x.picked_share;\n  return { company_sees, company_emailed };\n};" },
      'first++': { code: "const build = (x) => {\n  // An explicit company pick is always honoured (shared and emailed). Automatic sharing applies,\n  // silently, only when the field is hidden; with it shown, the customer's choice decides.\n  const company_sees = x.picked_share || (x.hidden && x.auto_share);\n  return { company_sees, company_emailed: x.picked_share };\n};" },
    },
  },
};
