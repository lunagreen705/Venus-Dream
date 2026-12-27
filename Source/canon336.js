// 上冊 v9、中冊 v6、下冊 v6。 Keep what happened separate from the willingness of a witness.
function cut336(s,id){
 const f=s.flags,v=s.web?.visits||{},left=s.life?.left?.[id];
 return v[id]===-1||['拒絕掠奪',lines360.cut336.note,'信任破裂',lines360.cut336.note_2].includes(left)||
  (id==='elin'&&((v.elin===1&&f.concealed)||f.elinSeized||left==='歸隊執勤'||(s.actions>=4&&!f.truce&&f.elinMet)))||
  (id==='lucien'&&(f.lucienBreak||f.prayerGiven))||
  (id==='vera'&&f.Vera_SelfSave);
}
function derive336(s){
 const f=s.flags,q=s.quill||{},v=s.web?.visits||{},cases=s.web?.cases||{};
 const paths={
  published:'具名公開',anonymous:lines360.derive336.anonymous,concealed:'只報結案',
  deposited:lines360.derive336.deposited,matched:lines360.derive336.matched,referral:'街坊作保',audited:'稽核封存',sealed:'密封'
 };
 const report=Object.keys(paths).find(k=>f[k])||'';
 const done=q.done||{},known=q.recall||{},tag=q.tags||{};
 const accepted=!!(known.z2_vow||tag[lines360.derive336.note]||f.miloAccepted);
 const kept=!!(f.miloKept||done.knock&&accepted);
 const returned=!!(f.miloReturned||done.vow&&!accepted&&bookData.events.some(e=>e.id==='vow'));
 const passed=!!(f.chapel||report||s.actions>=6||(!accepted&&s.actions>=4));
 const failed=!!(!kept&&(returned||passed)&&bookData.events.some(e=>e.id==='vow')&&bookData.events.some(e=>e.id==='knock'));
 const mark=(k,yes)=>{if(yes)f[k]=true;else delete f[k]};
 mark('miloAccepted',accepted);
 mark('miloReturned',returned);
 mark('miloKept',kept);
 mark('miloMet',kept||f.miloMet||q.met?.milo||s.node==='ink:night'||['ink:bread','ink:sea','ink:quiet'].includes(s.node));
 mark('miloShared',f.miloShared||s.node==='ink:quiet'||s.ending==='三人份的天明'||s.discovered?.includes(lines360.derive336.note_2));
 mark('Loin_PrepaidDeath',failed);
 mark('Elinor_WitnessVoid',v.elin===1&&report&&!f.concealed);
 mark('Philo_Neologism',f.copy||v.philo===1);
 mark('Vera_SelfSave',v.vera===-1);
 mark('Lucien_ForeheadTestimony',v.lucien===1&&hasPrayer335(s)&&!f.firstAggression&&!f.lucienBreak);
 if(f.Vera_SelfSave&&s.life){
  s.life.left.vera=lines360.derive336.Vera_SelfSave;
  s.life.team=s.life.team.filter(k=>k!=='vera');
 }
 // Every one of the thirteen decisions is tri-state: unresolved, first, second.
 const local={};
 for(const k of Object.keys(streets)){
  const n=cases[k]||0;
  local[k]=n;
  mark('street_'+k+'_a',n===1);mark('street_'+k+'_b',n===-1);
 }
 mark('NightMarket_Passage',local.demon===1&&local.gob===1);
 mark('Philo_ClayEvidence',f.Philo_Neologism&&local.made===1);
 mark('Giant_BorderRecord',local.giant===1);
 mark('Clay_Resignation',local.made===1);
 mark('Elinor_Signed',v.elin===1);
 mark('Philo_NameLost',v.philo===-1);
 mark('Lucien_Transferred',v.lucien===-1||f.prayerGiven);
 const companionsLost={};for(const id of ['elin','philo','vera','lucien'])companionsLost[id]=!!cut336(s,id);
 s.canon336={version:1,report,reportName:paths[report]||'',sponsor:f.referral||'',local,companionsLost,
  milo:kept?(f.miloShared?'shared':'kept'):returned?'returned':failed?(accepted?'unfulfilled':'absent'):accepted?'accepted':'open',
  witness:{signed:!!f.Elinor_Signed,withdrawn:!!(f.Elinor_Signed&&f.concealed),name:v.philo||0,
   folio:!!f.copy,guildCopy:!!s.life?.work?.handoff,prayer:v.lucien||0,
   original:!!hasPrayer335(s),attacked:!!f.firstAggression,bellTrace:!!f.bellLime,canvas:!!f.canvasSeal,
   courtOrder:!!f.writ,missing:!!f.missing,reunited:!!f.rescued},
  ending:s.ending||'',rain:!!f.sharedRain,keptBell:!!f.keptBell,returnedBell:!!f.bellReturned};
 return s
}
function completed336(s,c,before){
 const f=s.flags,v=c.effect?.visit;
 applyEffects360(content360.effects.onCanon,s,c,before);
 if(v?.[0]==='vera'&&v[1]===-1){
  remember(s,'vera',lines360.completed336.note);
 }
 derive336(s);
 if(s.actions===4&&!before.flags.departure&&before.actions<4&&f.Loin_PrepaidDeath)
  addNews(s,lines360.completed336.departure);
 if(f.bellLime&&!before.flags.bellLime&&!s.discovered.includes(lines360.completed336.bellLime))s.discovered.push(lines360.completed336.bellLime);
 return s
}

function wasAtWedding336(s){return s.web.cases.dead===1&&!cut336(s,'lucien')&&s.flags.lucienMet}
function night336(s,sc){
 const f=s.flags,v=s.web.visits;
 if(v.elin===1&&f.concealed){
  sc.speaker='艾莉諾';sc.cast=['hero','elin'];
  sc.text=lines360.night336.concealed;
  sc.voice=lines360.night336.concealed_2;
 }else{
  const id=({艾莉諾:'elin',菲洛:'philo',菲洛的信:'philo',薇拉:'vera',路西恩:'lucien'})[sc.speaker];
  if(id&&cut336(s,id)){
   sc.speaker='酒保';sc.cast=['hero'];
   sc.text=({elin:s.life.left.elin==='拒絕掠奪'?lines360.night336.elin:lines360.night336.elin_2,
    philo:lines360.night336.philo,
    lucien:f.firstAggression?lines360.night336.firstAggression:lines360.night336.firstAggression_2,
    vera:lines360.night336.vera})[id];
  }
 }
 const lines=[];
 if(wasAtWedding336(s))lines.push(lines360.night336.note);
 if(f.rescued)lines.push(lines360.night336.rescued);
 if(f.missing)lines.push(f.sealed||f.concealed?lines360.night336.sealed:lines360.night336.sealed_2);
 if(f.truce)lines.push(lines360.night336.truce);
 if(f.delivered)lines.push(lines360.night336.delivered);
 if(f.soup&&!f.delivered)lines.push(lines360.night336.soup);
 if(f.Vera_SelfSave&&!f.ashesSeen)lines.push(lines360.night336.Vera_SelfSave);
 if(f.Loin_PrepaidDeath){
  lines.push(lines360.night336.Loin_PrepaidDeath);
  if(!f.palmSeen)lines.push(lines360.night336.palmSeen);
 }else if(f.miloKept&&!f.sawShoes&&!f.watchTold)lines.push(lines360.night336.miloKept);
 if(lines.length)sc.text=lines.join('\n')+'\n\n'+sc.text;
}

function tell336(s,sc){
 const f=s.flags,n=s.node,w=s.web,party=s.life.team,has=k=>party.includes(k);
 const add=t=>sc.text+='\n'+t;
 if(n==='hub'&&f.registered&&!f.departure&&s.actions<6){
  const offer=(to,text,hint)=>sc.choices.splice(Math.max(0,sc.choices.length-2),0,{to,text,free:true,hint:lines360.tell336.hub+hint});
  if(s.place==='temple'&&s.actions===4&&f.Loin_PrepaidDeath&&!f.palmSeen)
   offer('palm336',lines360.tell336.temple,'抄錄桌旁');
  if(s.place==='inn'&&f.Vera_SelfSave&&!f.ashesSeen)
   offer('ash336',lines360.tell336.inn,lines360.tell336.inn_2);
  if(f.miloShared&&f.miloKept&&!f.watchTold&&siteOf(s,'lorin')===s.place)
   offer('vowEcho336',lines360.tell336.miloShared,lines360.tell336.miloShared_2);
 }
 if(n==='hub'&&s.place==='market'&&s.actions<6&&f.ferryPeace&&(f.miloShared||f.teaLorin)&&has('lorin')&&!f.boatAsked)
  sc.choices.splice(-2,0,{to:'boat336',text:lines360.tell336.hub_2,free:true,hint:lines360.tell336.hub_3});
 if(n==='past1')sc.text=lines360.tell336.past1+'\n\n'+sc.text;
 if(n==='wake')add(lines360.tell336.wake);
 if(n==='guild2')add(lines360.tell336.guild2);
 if(n==='writ')add(lines360.tell336.writ);
 if(n==='elin2'&&w.cases.dwarf===1)add(lines360.tell336.elin2);
 if(n==='orders'&&f.writ)add(lines360.tell336.orders);
 if(n==='orders'&&f.copy&&s.actions===3)add(lines360.tell336.orders_2);
 if(n==='orders'&&persona(s)==='權力的觀察者')add(lines360.tell336.orders_3);
 if(n==='depart'&&has('elin')&&w.bonds.elin.trust>=2)add(lines360.tell336.depart);
 if(n==='visit_elin'&&sc.choices.some(c=>c.effect?.visit?.[1]===1)){
  add(lines360.tell336.visit_elin);
  if(f.writ||licensed(w,'crown'))add(lines360.tell336.writ_2);
 }
 if(n==='visit_philo'&&sc.choices.some(c=>c.effect?.visit?.[1]===1)){
  add(lines360.tell336.visit_philo);
  if(w.cases.made===1)add(lines360.tell336.visit_philo_2);
 }
 if(n==='visit_lucien'&&w.bonds.lucien.trust>=2)add(lines360.tell336.visit_lucien);
 if(n==='lucien')sc.text=lines360.tell336.lucien+'\n'+sc.text;
 if(n==='merchant'&&has('vera'))add(rules350.choices.coldWax);
 if(n==='case_human'){
  add(lines360.tell336.case_human);
  if(has('elin')||f.elinMet&&!cut336(s,'elin')&&siteOf(s,'elin')==='yard')add(lines360.tell336.elinMet);
 }
 if(n==='case_dead')add(lines360.tell336.case_dead);
 if(n==='case_made')add(lines360.tell336.case_made);
 if(n==='case_giant')add(lines360.tell336.case_giant);
 if(n==='case_dragon')add(lines360.tell336.case_dragon);
 if(n==='ink:key'&&sc.text.includes(lines360.tell336.note))sc.text=sc.text.replace(lines360.tell336.note_2,lines360.tell336.note_3);
 if(n==='ink:key'&&f.dreamWatch)add(lines360.tell336.dreamWatch);
 if(n==='depart'&&s.actions===5&&!has('lorin'))add(lines360.tell336.depart_2);
 if(n==='depart'&&f.miloAccepted&&!f.miloKept&&!f.Loin_PrepaidDeath)add(lines360.tell336.depart_3);
 if(n==='depart'&&s.actions===2&&s.place==='z2_port'&&!has('lorin'))add(lines360.tell336.depart_4);
 if(n==='ink:night'&&!sc.text.includes('冷海水'))add(lines360.tell336.note_4);
 if(n==='ink:sister'&&!f.miloKept&&!sc.text.includes('冷海水'))sc.text=lines360.tell336.miloKept+'\n'+sc.text;
 if(n==='ink:song'&&has('lorin'))add(lines360.tell336.note_5);
 append360(s,sc,'interlude');
 if(n==='resolve'&&has('elin'))add(lines360.tell336.resolve);
 if(n==='after')sc.choices=sc.choices.filter(c=>!c.flags?.confidant||!cut336(s,c.flags.confidant));
 if(n==='end'&&!vState(s).final&&f.endAwake&&s.life.finished?.includes('philo'))add(lines360.tell336.end);
 return sc
}
