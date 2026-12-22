// How to write versions. Rovo has the same rules in its prompt; every other AI gets them from get-request, and again whenever save-versions turns something down.
export const FORMAT = {
  what: 'Send one JSON object as text in "versions". "readings" are the versions: 3 or 4 ways careful builders would really build this, although each follows every word. If the request settles everything, give 1.',
  example: {
    can_play: true,
    actor: 'a guest',
    action: 'Cancel booking',
    facts: { hours_before: 'full hours until the booking starts', paid: 'what the guest paid, in pounds' },
    results: { cancelled: 'whether the booking is cancelled', refund: 'pounds the guest gets back' },
    situations: [
      { id: 's1', text: 'Maya paid £40 and cancels 5 hours before.', facts: { hours_before: 5, paid: 40 } },
      { id: 's2', text: 'Ben paid £60 and cancels 30 hours before.', facts: { hours_before: 30, paid: 60 } },
    ],
    lines: [],
    readings: [
      {
        id: 'A',
        name: 'Always all the money',
        rules: [
          {
            if: [],
            then: { cancelled: true, refund: '{paid}' },
            say: 'Cancelled. Your £{paid} is on its way.',
            means: 'Guests can cancel at any time and get all their money back.',
          },
        ],
      },
      {
        id: 'B',
        name: 'No money back inside a day',
        rules: [
          {
            if: [['hours_before', '<', 24]],
            then: { cancelled: true, refund: 0 },
            say: 'Cancelled. Your £{paid} is not refunded.',
            means: 'Inside 24 hours, guests can cancel but get nothing back.',
          },
          {
            if: [],
            then: { cancelled: true, refund: '{paid}' },
            say: 'Cancelled. Your £{paid} is on its way.',
            means: 'Up to 24 hours before, guests get all their money back.',
          },
        ],
      },
    ],
  },
  rules: [
    'Give 5 or 6 situations, each about a named person. Each has a value for every fact, and "id" has at most 12 letters. Put the cases where the readings part ways first.',
    'Facts and results hold only numbers, true/false or short words.',
    '"if" is a list of [fact, sign, value]. Signs: = != < <= > >=. The first rule that fits is used, and the last rule of every reading has "if": [].',
    'Every rule sets every result in "then". "say" is what the person sees, at most 9 words. "means" is one plain sentence that could be added to the request.',
    '"say" and "means" may use {fact_name}, so people see the number of their own case, such as "10 hours ago" instead of "the hours".',
    'Every number in "if" also stands in "means", as digits.',
    '"lines" is for things the request itself says must happen: {"quote": "exact words", "check": {"if": [[fact, sign, value]], "then": [result, "=", value]}}. If it says none, send [].',
    'Readings differ in what happens to people, money, access or time, never in wording or color. Use words that someone who has never built software understands.',
    'Only when nothing could ever depend on the case, send {"can_play": false, "why_not": "one short sentence"}.',
  ],
};
