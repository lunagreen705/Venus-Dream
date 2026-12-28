'use strict';
// Independent of the game saves. Tests run in a disposable repo and use no network.
const {compare} = require('./checkTeams.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {tmpdir} = require('node:os');
const {execFileSync} = require('node:child_process');
const dir=fs.mkdtempSync(path.join(tmpdir(),'venus-teams-'));
const git=(...args)=>execFileSync('git',['-c','user.name=Team test','-c','user.email=test@example.invalid','-c','commit.gpgsign=false',...args],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const write=(f,s)=>{const file=path.join(dir,f);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,s)};
const commit=()=>{git('add','.');git('commit','-qm','fixture')};
try{
  assert(compare(dir).warnings.length);
  git('init','-q','-b','main');
  write('Source/campaign.js','base\n');commit();
  const start=git('rev-parse','HEAD');
  for(const b of ['main','handoff/teams-370','team-a/west-art','team-b/continuity'])git('update-ref','refs/remotes/origin/'+b,start);
  assert.deepEqual(compare(dir).warnings,[]);
  git('switch','-qc','team-a/west-art');
  write('Source/campaign.js','art\n');write('Guide/筆記.md','same\n');write('Assets/a.png','image');commit();
  write('Assets/Art/bg_mine.png','mine image');
  write('Content/story/journey.json',JSON.stringify({backgrounds:{mine:'西郊廢礦'},art:['bg_mine']}));
  write('Guide/美術清單_430筆.txt','L015　西郊廢礦　｜　原圖');
  commit();
  git('switch','-qc','team-b/continuity','main');
  write('Guide/StoryReview.md','開庭前的三次奔走');
  write('Source/campaign.js','story\n');write('Guide/筆記.md','same\n');write('Assets/b.png','image');commit();
  git('worktree','add','-q','other','team-a/west-art');
  write('other/Source/draft.js','A');write('Source/draft.js','B');
  const check=compare(dir);
  assert(check.work.A.evidence.includes('L015 有圖／已索引／清單原圖'));
  assert(check.work.B.evidence.includes('已有 Guide/StoryReview.md'));
  assert.deepEqual(check.overlap.map(x=>x.file),['Source/campaign.js']);
  assert.deepEqual(check.identical.map(x=>x.file),['Guide/筆記.md']);
  assert.deepEqual(check.copies[0].files,['Assets/a.png','Assets/b.png']);
  assert(check.pending.some(p=>p.id==='B' && p.file==='Source/draft.js' && p.other.includes('A')));
  git('remote','add','origin',dir);
  assert.equal(compare(dir,true).source,'stale');
  git('branch','handoff/teams-370','main');
  const updated=compare(dir,true);
  assert.equal(updated.source,'fetch');assert.deepEqual(updated.warnings,[]);
  assert.equal(updated.work.B.remote,git('rev-parse','HEAD'));
  console.log('PASS teams · same, changed, duplicate assets, two dirty worktrees, fetch and missing refs');
} finally {
  fs.rmSync(dir,{recursive:true,force:true});
}
