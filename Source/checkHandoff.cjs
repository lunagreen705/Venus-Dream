'use strict';
// Run after node build.cjs from the repository root. Only the in-memory adapter is used.
// Print what this build does. A narrative choice is not made canonical by this check.
const {assert, loadApp} = require('./test335.cjs');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const json = name => JSON.parse(read(name));

function catalogue(g) {
  const plan = g.collect342(g.bookData, json('Content/author/art.json'),
    json('Content/characters/portraits.json').filter(x => !x[1]));
  const rows = read('Guide/美術清單_430筆.txt').split(/\r?\n/)
    .filter(line => /^[LEA]\d{3}　/.test(line))
    .map(line => [line.slice(0, 4), line.split('　｜　').at(-1).trim()]);
  const {cast, place, event, craft, cg, film} = plan.tabs;
  assert.deepEqual(rows, [...place, ...event, ...craft].map(r => [r.no, r.state]),
    'Guide and author gallery differ in ID or status');
  console.log('圖鑑編號與狀態相符', rows.length, '人物', cast.length, 'CG', cg.length, '觀賞項目', film.length);
  for (const list of [place, event, craft]) {
    const counts = {};
    for (const r of list) counts[r.state] = (counts[r.state] || 0) + 1;
    console.log(list[0].no[0], JSON.stringify(counts));
  }
  for (const p of place) {
    const refs = event.filter(e => e.site === p.key && e.borrow);
    if (p.state === '借景' || refs.length)
      console.log(p.no, p.name, p.state, refs.map(r => r.no + ' ' + r.key + '/' + r.back).join(' · '));
  }
}

async function check() {
  const g = await loadApp('game', 'base,getScene,choose,visitPlace,arcReady,beginArc,migrate335,bookData,collect342');
  catalogue(g);
  const options = x => g.getScene(x).choices;
  function pick(x, key, roll = .93) {
    const choices = options(x);
    const c = typeof key === 'number' ? choices[key - 1] :
      choices.find(c => c.to === key || c.key === key || c.ending === key);
    assert(c && !c.disabled, [x.arc?.id || x.node, key, ...choices.map(c => c.key || c.to)].join(' '));
    return g.choose(x, c, () => roll);
  }
  const step = (x, ...keys) => keys.reduce((s, k) => pick(s, k), x);
  const walk = (x, keys) => step(x, ...keys.split(' '));
  const hub = step(g.base(), 1, 3, 1, 2, 3, 3, 1, 1);
  const folio = step(g.visitPlace(hub, 'library'), 'philo', 1, 1, 'folio', 1);
  const end = step(folio, 'depart', 1, 'altar', 'bargain', 'lime336', 1, 1, 1, 1, 2, 1, 1);
  assert(g.arcReady(end));
  const start = g.beginArc(end);
  assert(!start.arc.sample);
  const year = walk(start, 'work family day day feast work family day day feast work family day day feast work family neighbor day day feast');
  const prep = walk(year, 'barter sea call capital wedding sword mirror prepare');
  const full = walk(prep, 'prayer clay box trial');
  console.log('正式路徑', end.ending, '跨部／庭前／入庭', ...[start, prep, full].map(x => x.arc.exhibits.map(Number).join('')));
  assert.equal(full.arc.exhibits.filter(Boolean).length, 6);
  const correct = (s, i) => step(s, 'proof' + 2*i, 'proof' + (2*i+1), 'submit');
  let winner;
  for (let mask = 0; mask < 8; mask++) {
    let x = full;
    for (let i = 0; i < 3; i++) x = mask & (1 << i) ? correct(x, i) : pick(x, 'pass');
    const a = x.arc;
    console.log([0, 1, 2].map(i => mask & (1 << i) ? '正' : '空').join(''), a.score,
      a.flipped, a.fates?.ANT_01, a.fates?.ANT_02);
    assert.equal(a.score, -4 + (mask & 1 ? 3 : 0) + (mask & 2 ? 3 : 0) + (mask & 4 ? 4 : 0));
    assert.equal(a.flipped, a.score >= 4);
    if (mask === 7) winner = x;
  }
  const selected = pick(full, 'proof0');
  const reload = g.migrate335(JSON.parse(JSON.stringify(selected)));
  assert.deepEqual(reload.arc, selected.arc);
  const wrong = walk(reload, 'proof0 proof4 proof3 submit');
  assert.equal(wrong.arc.score, -4);
  assert.deepEqual(wrong.arc.pair, []);
  console.log('序列化還原、撤回、錯配通過');
  let wax = pick(winner, 'squad');
  for (let i = 0; wax.arc.fight && i < 60; i++) {
    const key = ['mercy', 'free', 'rune', 'burst', 'art', 'guard'].find(k => options(wax).some(c => c.key === k));
    assert(key, 'No battle command');
    wax = pick(wax, key);
  }
  assert.equal(wax.arc.id, 'wax');
  // Keep the two outcomes descriptive, so this diagnostic never requires them to agree.
  for (const roll of [.01, .93]) {
    const seen = pick(wax, 'check', roll);
    assert.equal(seen.arc.spot, roll === .93);
    const letter = walk(seen, 'rain king deal regent mediate safe safe safe letter');
    const scene = g.getScene(letter);
    const after = pick(letter, 'horse');
    console.log('734', seen.arc.note, JSON.stringify({
      spot: seen.arc.spot, text: scene.text, choices: scene.choices.map(c => c.text),
      held: letter.Knowledge.wax_734, before: letter.ItemLedger.letter_734_source,
      press: options(letter).some(c=>c.key==='press734') ? pick(letter,'press734').ItemLedger.letter_734_source : null,
      unforced: after.ItemLedger.letter_734_source,
      fate: after.arc.fates?.ANT_04, letter: after.ItemLedger.letter_734, roster: after.arc.roster
    }));
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
