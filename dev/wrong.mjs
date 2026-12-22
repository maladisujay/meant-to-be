// Decides whether a program does what was meant, without using the app's own search: 3,000 random cases from a wider range than the app looks at.
// 'yes' it is wrong, 'zero' it differs only when something is zero, 'no' it does what was meant.
import { play, same } from '../src/core.js';
let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648,
  pick = (l) => l[Math.floor(rnd() * l.length)];
const cases = {};
const randomCases = (id, T) =>
  (cases[id] ??= Array.from({ length: 3000 }, () =>
    Object.fromEntries(
      Object.keys(T.facts).map((k) => {
        const vals = T.situations.map((s) => s.facts[k]);
        if (typeof vals[0] === 'boolean') return [k, rnd() < 0.5];
        if (typeof vals[0] !== 'number') return [k, pick(vals)];
        const lims = [
            ...new Set([
              ...vals,
              ...T.readings
                .flatMap((r) => r.rules.flatMap((x) => x.if))
                .filter((c) => c[0] === k)
                .map((c) => c[2]),
            ]),
          ],
          low = Math.min(...lims),
          high = Math.max(...lims),
          whole = lims.every(Number.isInteger),
          n = rnd() < 0.5 ? pick(lims) + pick([-2, -1, 0, 1, 2]) * (whole ? 1 : 0.1) : low + rnd() * (high * 3 - low);
        return [k, whole ? Math.max(Math.min(low, 0), Math.round(n)) : Math.round(n * 100) / 100];
      }),
    ),
  ));
export const wrong = (id, T, rd, p) => {
  let zero = false;
  for (const f of randomCases(id, T)) {
    let got;
    try {
      got = p.run(f);
    } catch {
      got = {};
    }
    const x = play(rd, { facts: f });
    if (!same(x.then, got)) {
      if (!Object.values(f).includes(0)) return 'yes';
      zero = true;
    }
  }
  return zero ? 'zero' : 'no';
};
