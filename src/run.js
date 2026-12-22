// Runs the small function an AI hands in. The code is never given to the computer as code: it is read into a tree, and this file walks that tree.
// So it can only do sums, comparisons and choices. It can't reach Jira, storage, the network, the clock or anything else, whatever a ticket or an AI writes.
import { parse } from 'acorn';

export class Refused extends Error {}
const no = (m) => {
  throw new Refused(m);
};
const STEPS = 20000,
  LONG = 4000,
  own = (o, k) => Object.prototype.hasOwnProperty.call(o, k),
  HIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
// Only numbers, texts and yes or no may go into the built-in functions. A list inside a list inside a list could otherwise grow without end when it's turned into text.
const simple = (...vs) => {
  for (const v of vs)
    if (v !== null && (typeof v === 'object' || typeof v === 'function'))
      no('The code compares or adds things that aren’t numbers, texts or yes and no.');
  return vs;
};
const uses =
  (f, n) =>
  (...a) =>
    f(...simple(...a.slice(0, n)));
const few = (l) => (l.length > 1000 ? no('The code makes a list that’s too long.') : l),
  safe =
    (f) =>
    (...a) =>
      f(...simple(...a));
const pickFrom = (o, names) =>
  Object.fromEntries(
    names.map((n) => [
      n,
      typeof o[n] !== 'function' ? o[n] : ['min', 'max', 'pow', 'hypot'].includes(n) ? safe(o[n]) : uses(o[n], 1),
    ]),
  );
const MATH = pickFrom(Math, [
  'abs',
  'min',
  'max',
  'floor',
  'ceil',
  'round',
  'trunc',
  'sign',
  'pow',
  'sqrt',
  'cbrt',
  'hypot',
  'exp',
  'log',
  'log2',
  'log10',
  'PI',
  'E',
]);
const KNOWN = new Map([
  ['undefined', undefined],
  ['NaN', NaN],
  ['Infinity', Infinity],
  ['Math', MATH],
  [
    'Number',
    Object.assign(
      uses((...v) => Number(...v), 1),
      pickFrom(Number, [
        'isInteger',
        'isSafeInteger',
        'isFinite',
        'isNaN',
        'parseFloat',
        'EPSILON',
        'MAX_SAFE_INTEGER',
        'MIN_SAFE_INTEGER',
        'MAX_VALUE',
        'MIN_VALUE',
        'POSITIVE_INFINITY',
        'NEGATIVE_INFINITY',
        'NaN',
      ]),
      { parseInt: uses((v, r) => parseInt(v, r), 2) },
    ),
  ],
  ['String', uses((...v) => String(...v), 1)],
  ['Boolean', (v) => Boolean(v)],
  ['parseInt', uses((v, r) => parseInt(v, r), 2)],
  ['parseFloat', uses((v) => parseFloat(v), 1)],
  ['isNaN', uses((v) => isNaN(v), 1)],
  ['isFinite', uses((v) => isFinite(v), 1)],
  [
    'Object',
    {
      keys: (o) => few(Object.keys(o)),
      values: (o) => few(Object.values(o)),
      entries: (o) => few(Object.entries(o)),
      freeze: (o) => o,
      fromEntries: (l) => {
        const o = {};
        for (const e of l) {
          if (!Array.isArray(e)) no('“Object.fromEntries” needs a list of pairs.');
          simple(e[0]);
          if (HIDDEN.has(String(e[0]))) no(`The code can’t use “${e[0]}”.`);
          o[e[0]] = e[1];
        }
        return o;
      },
    },
  ],
  ['Array', { isArray: (v) => Array.isArray(v) }],
]);
const BUILTIN = new Map(['Math', 'Number', 'Object', 'Array'].map((n) => [KNOWN.get(n), n]));
const TEXT = new Set([
    'toLowerCase',
    'toUpperCase',
    'trim',
    'includes',
    'startsWith',
    'endsWith',
    'slice',
    'substring',
    'indexOf',
    'lastIndexOf',
    'split',
    'charAt',
    'at',
    'trimStart',
    'trimEnd',
    'padStart',
    'padEnd',
    'replace',
    'replaceAll',
    'repeat',
    'concat',
    'localeCompare',
    'toString',
  ]),
  ASK = new Set(['some', 'every', 'filter', 'map', 'find', 'findIndex', 'findLast', 'reduce', 'forEach']),
  NUM = new Set(['toFixed', 'toString']);
const WORDS = {
  NewExpression: '“new”',
  ThisExpression: '“this”',
  ImportDeclaration: 'an import',
  ImportExpression: 'an import',
  AwaitExpression: '“await”',
  ClassDeclaration: 'a class',
  ClassExpression: 'a class',
  TryStatement: '“try”',
  ThrowStatement: '“throw”',
  YieldExpression: '“yield”',
  TaggedTemplateExpression: 'a tagged template',
};

class Scope {
  constructor(up, home) {
    this.up = up;
    this.v = new Map();
    this.home = home ? this : up?.home;
  }
  find(k) {
    for (let s = this; s; s = s.up) if (s.v.has(k)) return s;
    return null;
  }
}

function machine() {
  let left = STEPS,
    deep = 0;
  const small = (s) => (typeof s === 'string' && s.length > LONG ? no('The code makes a text that’s too long.') : s);
  // Work on long texts and big lists costs more than one step, so nothing can take long without being counted.
  const pay = (n) => {
    left -= Math.floor(n / 50);
    if (left < 0) no('The code never finishes, or takes too many steps.');
  };
  const step = () => {
    if (--left < 0) no('The code never finishes, or takes too many steps.');
  };
  const text =
    (o, k) =>
    (...a) => {
      simple(...a);
      const [p, q] = a,
        wide = String(p ?? '').length,
        grow = k === 'repeat' ? o.length * Number(p) : k === 'padStart' || k === 'padEnd' ? Number(p) : 0;
      if (grow > LONG) no('The code makes a text that’s too long.');
      pay(
        ['includes', 'indexOf', 'lastIndexOf', 'split', 'replace', 'replaceAll'].includes(k)
          ? o.length * (1 + Math.min(wide, 200) / 20) +
              (k === 'replaceAll' ? (o.length * String(q ?? '').length) / 20 : 0)
          : o.length / 10,
      );
      const r = o[k](...a);
      return Array.isArray(r) ? few(r) : small(r);
    };
  const flat = (o, d) => {
    let l = o;
    for (let i = 0; i < Math.min(3, d); i++) l = few(l.flat());
    return l;
  };
  const MORE = {
    sort: (o) => (f) => {
      pay(o.length * 10);
      if (f === undefined) {
        simple(...o);
        return o.sort();
      }
      if (typeof f !== 'function') no('“sort” needs a function.');
      return o.sort((a, b) => simple(f(a, b))[0]);
    },
    toSorted: (o) => (f) => MORE.sort([...o])(f),
    reverse: (o) => () => o.reverse(),
    toReversed: (o) => () => [...o].reverse(),
    pop: (o) => () => o.pop(),
    shift: (o) => () => o.shift(),
    unshift:
      (o) =>
      (...a) => {
        few({ length: o.length + a.length });
        return o.unshift(...a);
      },
    flat:
      (o) =>
      (d = 1) =>
        flat(o, Number(simple(d)[0])),
    flatMap: (o) => (f) =>
      typeof f === 'function'
        ? flat(
            o.map((v, i) => f(v, i, o)),
            1,
          )
        : no('“flatMap” needs a function.'),
    lastIndexOf: (o) => (v) => o.lastIndexOf(v),
  };
  const listDo = (o, k) =>
    (pay(o.length) ?? own(MORE, k))
      ? MORE[k](o)
      : ASK.has(k)
        ? (f, ...a) => (typeof f === 'function' ? o[k](f, ...a) : no(`“${k}” needs a function.`))
        : ['includes', 'indexOf'].includes(k)
          ? (v) => o[k](v)
          : ['slice', 'at'].includes(k)
            ? (...a) => o[k](...simple(...a))
            : k === 'join'
              ? (by = ',') => {
                  simple(by, ...o);
                  return small(o.join(by));
                }
              : k === 'push'
                ? (...a) => {
                    few({ length: o.length + a.length });
                    return o.push(...a);
                  }
                : k === 'concat'
                  ? (...a) => few(o.concat(...a))
                  : no(`The code can’t use “${String(k)}” on a list.`);
  const member = (o, k) => {
    simple(k);
    if (HIDDEN.has(k)) no(`The code can’t use “${k}”.`);
    if (o == null) no(`The code reads “${String(k)}” from something empty.`);
    if (typeof o === 'string')
      return k === 'length'
        ? o.length
        : typeof k === 'number'
          ? o[k]
          : TEXT.has(k)
            ? text(o, k)
            : no(`The code can’t use “${String(k)}” on a text.`);
    if (typeof o === 'number')
      return NUM.has(k) ? (...a) => o[k](...simple(...a)) : no(`The code can’t use “${String(k)}” on a number.`);
    if (Array.isArray(o))
      return k === 'length' ? o.length : typeof k === 'number' || /^\d+$/.test(k) ? o[k] : listDo(o, k);
    if (BUILTIN.has(o)) return own(o, k) ? o[k] : no(`The code can’t use “${BUILTIN.get(o)}.${String(k)}”.`);
    if (o instanceof Set)
      return k === 'size'
        ? o.size
        : k === 'has'
          ? (v) => o.has(v)
          : k === 'add'
            ? (v) => {
                few({ length: o.size + 1 });
                return o.add(v);
              }
            : no(`The code can’t use “${String(k)}” on a set.`);
    if (o instanceof Map)
      return k === 'size'
        ? o.size
        : k === 'has' || k === 'get'
          ? (v) => o[k](v)
          : k === 'set'
            ? (v, w) => {
                few({ length: o.size + 1 });
                return o.set(v, w);
              }
            : no(`The code can’t use “${String(k)}” on a map.`);
    if (typeof o === 'object') return own(o, k) ? o[k] : undefined;
    return no(`The code can’t use “${String(k)}” there.`);
  };
  const BIN = {
    '===': (a, b) => a === b,
    '!==': (a, b) => a !== b,
    '==': (a, b) => a == b,
    '!=': (a, b) => a != b,
    '<': (a, b) => a < b,
    '<=': (a, b) => a <= b,
    '>': (a, b) => a > b,
    '>=': (a, b) => a >= b,
    '+': (a, b) => small(a + b),
    '-': (a, b) => a - b,
    '*': (a, b) => a * b,
    '/': (a, b) => a / b,
    '%': (a, b) => a % b,
    '**': (a, b) => a ** b,
    in: (a, b) => (simple(a) && b && typeof b === 'object' ? own(b, a) : no('“in” needs an object.')),
  };

  function bind(p, v, s) {
    if (p.type === 'Identifier') s.v.set(p.name, v);
    else if (p.type === 'AssignmentPattern') bind(p.left, v === undefined ? ev(p.right, s) : v, s);
    else if (p.type === 'ObjectPattern')
      for (const q of p.properties) {
        if (q.type === 'RestElement') {
          const taken = new Set(p.properties.filter((e) => e !== q).map((e) => String(e.key.name ?? e.key.value)));
          if (!v || typeof v !== 'object') no('That way of unpacking isn’t allowed.');
          bind(
            q.argument,
            Object.fromEntries(few(Object.entries(v)).filter(([k]) => !taken.has(k) && !HIDDEN.has(k))),
            s,
          );
          continue;
        }
        if (q.type !== 'Property' || q.computed) no('That way of unpacking isn’t allowed.');
        bind(q.value, member(v, q.key.name ?? q.key.value), s);
      }
    else if (p.type === 'ArrayPattern')
      p.elements.forEach(
        (q, i) =>
          q && (q.type === 'RestElement' ? bind(q.argument, [...list(v)].slice(i), s) : bind(q, member(v, i), s)),
      );
    else no('That way of unpacking isn’t allowed.');
  }
  const make = (n, up) => {
    if (n.async || n.generator) no('The function has to be a plain one.');
    return (...a) => {
      step();
      if (++deep > 60) no('The code never finishes, or takes too many steps.');
      try {
        const s = new Scope(up, true);
        n.params.forEach((p, i) =>
          p.type === 'RestElement' ? bind(p.argument, few(a.slice(i)), s) : bind(p, a[i], s),
        );
        if (n.body.type !== 'BlockStatement') return ev(n.body, s);
        const r = block(n.body.body, s);
        return r?.t === 'return' ? r.v : undefined;
      } finally {
        deep--;
      }
    };
  };
  function set(target, v, s) {
    if (target.type === 'Identifier') {
      const at = s.find(target.name);
      if (!at) no(`The code uses “${target.name}” before making it.`);
      if (at.fixed?.has(target.name)) no(`The code changes “${target.name}”, which is fixed.`);
      at.v.set(target.name, v);
      return v;
    }
    if (target.type === 'MemberExpression') {
      const o = ev(target.object, s),
        k = target.computed ? ev(target.property, s) : target.property.name;
      simple(k);
      if (HIDDEN.has(k) || !o || typeof o !== 'object' || o instanceof Set || o instanceof Map || BUILTIN.has(o))
        no('The code can’t change that.');
      if (Array.isArray(o) && !(Number.isInteger(k) && k >= 0 && k <= 1000)) no('The code can’t change that.');
      o[k] = v;
      return v;
    }
    return no('The code can’t change that.');
  }
  function ev(n, s) {
    step();
    switch (n.type) {
      case 'Literal':
        if (n.regex || n.bigint) no('The code can’t use patterns or very large numbers.');
        return n.value;
      case 'TemplateLiteral':
        return small(
          n.quasis
            .map(
              (q, i) =>
                q.value.cooked +
                (i < n.expressions.length
                  ? (() => {
                      const v = ev(n.expressions[i], s);
                      simple(v);
                      return String(v);
                    })()
                  : ''),
            )
            .join(''),
        );
      case 'Identifier': {
        const at = s.find(n.name);
        if (at) return at.v.get(n.name);
        return KNOWN.has(n.name) ? KNOWN.get(n.name) : no(`The code uses “${n.name}”, which doesn’t exist here.`);
      }
      case 'ArrowFunctionExpression':
      case 'FunctionExpression':
        return make(n, s);
      case 'ObjectExpression': {
        const o = {};
        for (const p of n.properties) {
          if (p.type === 'SpreadElement') {
            const v = ev(p.argument, s);
            if (v && typeof v === 'object') {
              const ks = few(Object.keys(v));
              pay(ks.length * 50);
              for (const k of ks) if (!HIDDEN.has(k)) o[k] = v[k];
            }
            continue;
          }
          if (p.kind !== 'init') no('The code can’t use that kind of object.');
          const k = p.computed ? ev(p.key, s) : (p.key.name ?? p.key.value);
          simple(k);
          if (HIDDEN.has(k)) no(`The code can’t use “${k}”.`);
          o[k] = ev(p.value, s);
        }
        return o;
      }
      case 'ArrayExpression':
        return few(
          n.elements.flatMap((e) =>
            e?.type === 'SpreadElement' ? [...list(ev(e.argument, s))] : [e ? ev(e, s) : undefined],
          ),
        );
      case 'UnaryExpression': {
        if (n.operator === 'typeof')
          return n.argument.type === 'Identifier' && !s.find(n.argument.name) && !KNOWN.has(n.argument.name)
            ? 'undefined'
            : typeof ev(n.argument, s);
        const v = ev(n.argument, s);
        if (n.operator === '!') return !v;
        simple(v);
        return n.operator === '-' ? -v : n.operator === '+' ? +v : no(`The code can’t use “${n.operator}”.`);
      }
      case 'BinaryExpression': {
        const a = ev(n.left, s),
          b = ev(n.right, s),
          f = own(BIN, n.operator) ? BIN[n.operator] : no(`The code can’t use “${n.operator}”.`);
        if (!['===', '!==', 'in'].includes(n.operator)) simple(a, b);
        return f(a, b);
      }
      case 'LogicalExpression': {
        const a = ev(n.left, s);
        return n.operator === '&&'
          ? a && ev(n.right, s)
          : n.operator === '||'
            ? a || ev(n.right, s)
            : (a ?? ev(n.right, s));
      }
      case 'SequenceExpression': {
        let v;
        for (const e of n.expressions) v = ev(e, s);
        return v;
      }
      case 'NewExpression': {
        const kind = n.callee.type === 'Identifier' && !s.find(n.callee.name) ? n.callee.name : '';
        if (!['Set', 'Map'].includes(kind) || n.arguments.length > 1)
          no(`The code uses ${WORDS.NewExpression}. Keep it to sums, comparisons and choices.`);
        const l = n.arguments.length ? list(ev(n.arguments[0], s)) : [];
        if (kind === 'Map' && !l.every(Array.isArray)) no('“new Map” needs a list of pairs.');
        pay(l.length * 10);
        return kind === 'Set' ? new Set(l) : new Map(l.map((e) => [e[0], e[1]]));
      }
      case 'ConditionalExpression':
        return ev(n.test, s) ? ev(n.consequent, s) : ev(n.alternate, s);
      case 'ChainExpression':
        try {
          return ev(n.expression, s);
        } catch (e) {
          if (e === EMPTY) return undefined;
          throw e;
        }
      case 'MemberExpression': {
        const o = ev(n.object, s);
        if (o == null && n.optional) throw EMPTY;
        return member(o, n.computed ? ev(n.property, s) : n.property.name);
      }
      case 'CallExpression': {
        const f = ev(n.callee, s);
        if (f == null && n.optional) throw EMPTY;
        if (typeof f !== 'function') no('The code calls something that isn’t a function.');
        return f(
          ...few(n.arguments.flatMap((a) => (a.type === 'SpreadElement' ? [...list(ev(a.argument, s))] : [ev(a, s)]))),
        );
      }
      case 'AssignmentExpression': {
        if (n.operator === '=')
          return n.left.type.endsWith('Pattern')
            ? no('That way of unpacking isn’t allowed.')
            : set(n.left, ev(n.right, s), s);
        const was = ev(n.left, s),
          op = n.operator.slice(0, -1);
        if (op === '??') return was ?? set(n.left, ev(n.right, s), s);
        if (op === '||') return was || set(n.left, ev(n.right, s), s);
        if (op === '&&') return was && set(n.left, ev(n.right, s), s);
        const b = ev(n.right, s);
        simple(was, b);
        return set(n.left, own(BIN, op) ? BIN[op](was, b) : no(`The code can’t use “${n.operator}”.`), s);
      }
      case 'UpdateExpression': {
        const was = ev(n.argument, s);
        simple(was);
        set(n.argument, n.operator === '++' ? was + 1 : was - 1, s);
        return n.prefix ? (n.operator === '++' ? was + 1 : was - 1) : was;
      }
      default:
        return no(
          `The code uses ${WORDS[n.type] || 'something this app can’t run'}. Keep it to sums, comparisons and choices.`,
        );
    }
  }
  const list = (v) =>
    Array.isArray(v)
      ? v
      : typeof v === 'string' || v instanceof Set || v instanceof Map
        ? few([...v])
        : no('The code goes through something that isn’t a list.');
  function block(body, s) {
    for (const n of body) if (n.type === 'FunctionDeclaration') s.v.set(n.id.name, make(n, s));
    for (const n of body) {
      const r = run(n, s);
      if (r) return r;
    }
    return undefined;
  }
  function run(n, s) {
    step();
    switch (n.type) {
      case 'ExportNamedDeclaration':
      case 'ExportDefaultDeclaration':
        return n.declaration
          ? /Declaration$/.test(n.declaration.type) && n.declaration.id !== null
            ? run(n.declaration, s)
            : void s.v.set('build', /Function/.test(n.declaration.type) ? make(n.declaration, s) : ev(n.declaration, s))
          : undefined;
      case 'FunctionDeclaration':
        if (n.id) s.v.set(n.id.name, make(n, s));
        return undefined;
      case 'VariableDeclaration':
        for (const d of n.declarations) {
          const at = n.kind === 'var' ? s.home : s;
          if (n.kind === 'var' && !d.init) {
            if (d.id.type === 'Identifier' && !at.v.has(d.id.name)) at.v.set(d.id.name, undefined);
            continue;
          }
          bind(d.id, d.init ? ev(d.init, s) : undefined, at);
          if (n.kind === 'const' && d.id.type === 'Identifier') (s.fixed ??= new Set()).add(d.id.name);
        }
        return undefined;
      case 'ExpressionStatement':
        ev(n.expression, s);
        return undefined;
      case 'EmptyStatement':
        return undefined;
      case 'BlockStatement':
        return block(n.body, new Scope(s));
      case 'IfStatement':
        return ev(n.test, s) ? run(n.consequent, s) : n.alternate ? run(n.alternate, s) : undefined;
      case 'ReturnStatement':
        return { t: 'return', v: n.argument ? ev(n.argument, s) : undefined };
      case 'BreakStatement':
        return n.label ? no('The code can’t use labels.') : { t: 'break' };
      case 'ContinueStatement':
        return n.label ? no('The code can’t use labels.') : { t: 'continue' };
      case 'SwitchStatement': {
        const v = ev(n.discriminant, s),
          in_ = new Scope(s);
        let at = n.cases.findIndex((c) => c.test && ev(c.test, in_) === v);
        if (at < 0) at = n.cases.findIndex((c) => !c.test);
        if (at < 0) return undefined;
        for (const c of n.cases.slice(at)) {
          const r = block(c.consequent, in_);
          if (r) return r.t === 'break' ? undefined : r;
        }
        return undefined;
      }
      case 'WhileStatement':
        while (ev(n.test, s)) {
          const r = run(n.body, s);
          if (r?.t === 'break') break;
          if (r?.t === 'return') return r;
        }
        return undefined;
      case 'DoWhileStatement':
        do {
          const r = run(n.body, s);
          if (r?.t === 'break') break;
          if (r?.t === 'return') return r;
        } while (ev(n.test, s));
        return undefined;
      case 'ForStatement': {
        let in_ = new Scope(s);
        if (n.init) n.init.type === 'VariableDeclaration' ? run(n.init, in_) : ev(n.init, in_);
        while (!n.test || ev(n.test, in_)) {
          const r = run(n.body, in_);
          if (r?.t === 'break') break;
          if (r?.t === 'return') return r;
          const next = new Scope(s);
          next.v = new Map(in_.v);
          next.fixed = in_.fixed;
          in_ = next;
          if (n.update) ev(n.update, in_);
        }
        return undefined;
      }
      case 'ForInStatement':
      case 'ForOfStatement': {
        if (n.await || n.left.type !== 'VariableDeclaration') no('The code can’t use that kind of loop.');
        const from = ev(n.right, s);
        for (const v of n.type === 'ForInStatement' ? few(Object.keys(from ?? {})) : list(from)) {
          const in_ = new Scope(s);
          bind(n.left.declarations[0].id, v, in_);
          const r = run(n.body, in_);
          if (r?.t === 'break') break;
          if (r?.t === 'return') return r;
        }
        return undefined;
      }
      default:
        return no(
          `The code uses ${WORDS[n.type] || 'something this app can’t run'}. Keep it to sums, comparisons and choices.`,
        );
    }
  }
  return { block };
}
const EMPTY = Symbol('nothing there');

// Reads the code once. Gives back a function from a case to its results, plus every number written in the code.
// The code starts again from nothing for every case, so it can't remember what it was asked before.
export function load(source) {
  let src = String(source ?? '').trim();
  const fenced = src.match(/```(?:\w+)?\s*\n([\s\S]*?)```/);
  if (fenced) src = fenced[1].trim();
  if (!src) no('There’s no code to run.');
  if (src.length > LONG) no('The code is too long. Send only the function, at most 4,000 characters.');
  let tree;
  try {
    tree = parse(src, { ecmaVersion: 2024, sourceType: 'module' });
  } catch (e) {
    no(`The code has a writing mistake: ${String(e.message).slice(0, 120)}`);
  }
  // Some AIs add a line that shares the function with other files. It means nothing here.
  const shares = (n) => {
    let l = n.type === 'ExpressionStatement' && n.expression.type === 'AssignmentExpression' ? n.expression.left : null;
    if (l?.type !== 'MemberExpression') return false;
    while (l.type === 'MemberExpression') l = l.object;
    return l.type === 'Identifier' && ['module', 'exports'].includes(l.name);
  };
  const body = tree.body;
  for (let i = body.length - 1; i >= 0; i--) if (shares(body[i])) body.splice(i, 1);
  const f = body.at(-1);
  if (f?.type === 'ExpressionStatement' && /Function/.test(f.expression.type)) {
    body.pop();
    body.push({ type: 'ExportDefaultDeclaration', declaration: f.expression });
  }
  const start = () => {
    const top = new Scope(null, true);
    machine().block(body, top);
    const fs = [...top.v.values()].filter((v) => typeof v === 'function'),
      b = top.v.get('build');
    return typeof b === 'function'
      ? b
      : fs.at(-1) || no('Send one function, named build, that takes x and returns the results.');
  };
  const guard = (g) => {
    try {
      return g();
    } catch (e) {
      if (e instanceof Refused) throw e;
      return no(e === EMPTY ? 'The code reads something that isn’t there.' : 'The code broke while it was running.');
    }
  };
  guard(start);
  const numbers = new Set(),
    todo = [tree];
  while (todo.length) {
    const n = todo.pop();
    if (n?.type === 'Literal' && typeof n.value === 'number') numbers.add(n.value);
    for (const v of Object.values(n)) if (v && typeof v === 'object') todo.push(v);
  }
  return {
    code: src,
    numbers: [...numbers],
    run: (facts) =>
      guard(() => {
        const r = start()({ ...facts });
        return r && typeof r === 'object' && !Array.isArray(r)
          ? Object.fromEntries(Object.entries(r).filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v)))
          : no('The function has to return an object with the results.');
      }),
  };
}
