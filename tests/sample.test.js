// 開いた時点の例（yorozu-plans QUEUE Q-2272）
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../calc.js');
const P = require('../presets.js');

const MAIN = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const T = C.sampleTrip(P.SAMPLE, '2026-12-22');

test('1泊2日。出発は、いつ開いても 4 週間後から 34 日後までの土曜', () => {
  assert.equal(T.start, '2027-01-23');
  assert.equal(T.end, '2027-01-24');
  assert.equal(C.nightsLabel(T.start, T.end), '1泊2日');
  assert.equal(T.days.length, 2);
  for (let i = 0; i < 400; i++) {
    const today = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
    const s = C.sampleTrip(P.SAMPLE, today).start;
    const gap = (Date.parse(s) - Date.parse(today)) / 86400000;
    assert.ok(gap >= 28 && gap <= 34, `${today} → ${s}`);
    assert.equal(new Date(s + 'T00:00:00Z').getUTCDay(), 6);
  }
});

test('着く時刻が出て、間に合わない所は 1 か所だけ', () => {
  const rows = T.days.flatMap((d) => C.daySummary(d.items).rows);
  assert.ok(rows.filter((r) => r.arrive).length >= 4);
  const late = rows.filter((r) => r.late);
  assert.equal(late.length, 1);
  assert.deepEqual([late[0].arrive, late[0].lateBy], ['11:00', 30]);
});

test('立て替えの精算が出る', () => {
  const r = C.settle(T.members.length, T.budget);
  assert.equal(r.total, 42000);
  assert.deepEqual(r.transfers.map((x) => [T.members[x.from], T.members[x.to], x.amount]), [['Cさん', 'Aさん', 14000], ['Bさん', 'Aさん', 2000]]);
});

test('丸めで落ちる値が無い。電話番号・住所は入れない。人は A さんの形', () => {
  P.SAMPLE.days.forEach((d, di) => d.items.forEach((it, i) => { for (const k of Object.keys(it)) assert.equal(T.days[di].items[i][k], it[k]); }));
  assert.ok(T.members.every((m) => /^[A-Z]さん$/.test(m)));
  assert.equal(T.contacts.length, 0);
  assert.ok(T.stays.every((s) => !s.tel && !s.addr));
});

test('出す条件: 保存が無い時だけ。共有リンクと #new では出さない', () => {
  const m = MAIN.match(/\n  var sample = (.*);\n/);
  assert.ok(m, 'main.js に sample の 1 行が無い');
  const run = (saved, hash) => new Function('store', 'location', 'C', 'P', 'today', 'return ' + m[1])(
    { get: (k, f) => (saved === undefined ? f : saved) }, { hash }, C, P, () => '2026-12-22');
  assert.ok(run(undefined, ''));
  assert.equal(run(undefined, '#s=zabc'), null);
  assert.equal(run(undefined, '#new'), null);
  assert.equal(run(C.normalizeStore(null), ''), null, '消した後の白紙だけの保存');
});
