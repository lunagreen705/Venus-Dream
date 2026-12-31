'use strict';
// Actual generated desktop game script, normal journey choices, in-memory save adapter.
// This is not a browser viewport or Windows EXE test.
const {loadApp,assert}=require('./test335.cjs');
const {api,actions,routes}=require('./test372.cjs');
async function run(){
 const g=await loadApp('game',api+',hearingOutlook375,settings,gameHelp340,write337');
 const u=actions(g),r=routes(g,u),{pick,walk,keys}=u;
 const bits=x=>x.arc.exhibits.map(Number).join('');
 assert.equal(bits(r.basic),'000000');
 const empty=pick(r.basic,'trial');
 assert.match(g.view(empty),/理論最高 \+6。以手中證物已無法翻盤/);
 assert.match(g.arcJournal(empty),/以手中證物已無法翻盤/);
 for(const name of g.content360.journey.exhibits)assert(!g.view(empty).replace(/<[^>]+>/g,'').includes(name));
 assert.match(g.settings(),/1–6 固定對應證物/);
 assert(!g.settings().includes('B 開背包'));
 assert.match(g.gameHelp340(),/三輪均採信/);

 // Four exhibits legally obtained from the three available trips; the last pair is missing.
 const incomplete=walk(r.basic,'prayer clay lime trial');
 assert.equal(bits(incomplete),'111100');
 assert.match(g.view(incomplete),/理論最高 \+6。以手中證物已無法翻盤/);
 const miss=walk(incomplete,'proof0 proof2 submit');
 assert.equal(miss.arc.score,-4);
 assert.equal(miss.arc.round,1);
 assert.deepEqual(g.hearingOutlook375(miss.arc),{theory:3,held:-1,canFlip:false});
 assert.match(g.view(miss),/理論最高 \+3。以手中證物已無法翻盤/);
 assert(!g.view(miss).includes('最高 −1'),'do not print held maximum: it may leak which remaining round lacks evidence');

 // Existing choice IDs, fixed keys, both views, and existing winning / losing mechanics.
 assert.equal(bits(r.full),'111111');
 assert.match(g.view(r.full),/理論最高 \+6。以手中證物仍有翻盤機會/);
 const one=pick(r.full,'proof1');
 assert.match(g.view(one),/data-arc-key="proof1" data-proof-number="2" aria-pressed="true"/);
 assert.match(g.view(one),/data-proof-number="7"/);
 assert(!g.view(one).includes('data-proof-number="8"'));
 const two=pick(one,'proof0');
 assert.match(g.view(two),/data-arc-key="proof0" data-proof-number="1" aria-pressed="true"/);
 assert.match(g.view(two),/data-proof-number="8"/);
 assert.match(g.arcJournal(two),/data-book375/);
 assert.match(g.arcJournal(two),/data-proof-number="8"/);
 const undo=pick(two,'proof0');
 assert.deepEqual(undo.arc.pair,[1]);
 assert(!keys(undo).includes('submit'));
 assert.equal(r.allYes.arc.score,6);
 assert.equal(r.allYes.arc.flipped,true);
 const lost=walk(empty,'pass pass pass');
 assert.equal(lost.arc.score,-4);
 assert(!lost.arc.flipped);
 g.view(r.depart(u.saved,true));
 assert(!g.settings().includes('公審中'));
 assert(!g.gameHelp340().includes('公審拍證'));
 assert(g.write337(r.allYes),'P1 save handling coexists with the P2 hearing projection');
 console.log('PASS player3752 generated desktop game: real proof routes, non-spoiler feasibility, fixed choice numbers, journal, contextual shortcuts and P1 persistence');
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
