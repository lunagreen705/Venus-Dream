// Engine boundary. Only the named queries below have access to game services.
const index360=new Map(content360.scenes.map(row=>[row.id,row]));
function context360(key,s){
 const site=s.place||'guild';
 if(key.startsWith('voice.'))return voice(s,key.slice(6));
 if(key.startsWith('licensed.'))return licensed(s.web,key.slice(9));
 if(key.startsWith('site.'))return siteOf(s,key.slice(5));
 if(key.startsWith('window.'))return windows[key.slice(7)];
 if(key.startsWith('gate.'))return R337.gates[key.slice(5)];
 switch(key){
  case 'canDream':return canDream(s);
  case 'canTrade':return canTrade(s);
  case 'witness':return Object.keys(s.web.cases).some(k=>value(s.web.locals,k)>=2);
  case 'siteArt':return site==='temple'?'chapel':['inn','market'].includes(site)?'inn':'guild';
  case 'place':return site;
  case 'places':return places;
  case 'hours':return hours;
  case 'situations':return situations;
  case 'short':return short337(s);
  case 'rain':return money338.rain;
  case 'headlines':return headlines(s);
  case 'hasPrayer335':return hasPrayer335(s);
  case 'patrol':return patrol(s);
  case 'trusted':return trustedByElin(s);
  case 'final':return vState(s).final;
  case 'siegeTrial':return !!trials.siege337;
  default:throw Error('未定義的內容查詢 '+key)
 }
}
function operate360(op,a,b){
 switch(op){
  case '!':return !a;
  case '===':return a===b;
  case '<':return a<b;
  case '>':return a>b;
  case '>=':return a>=b;
  case '<=':return a<=b;
  case '%':return a%b;
  case '+':return a+b;
  case '-':return a-b;
  case 'includes':return a?.includes(b)??false;
  default:throw Error('未知運算 '+op)
 }
}
function own360(obj,k){return obj!=null&&Object.hasOwn(obj,k)?obj[k]:undefined}
function read360(v,s){
 if(v===null||typeof v!=='object')return v;
 const read=x=>read360(x,s);
 if(Array.isArray(v)){
  const out=[];
  for(const x of v)if(x?.$spread)out.push(...read(x.$spread));else out.push(read(x));
  return out
 }
 if(v.$get)return v.$get.split('.').reduce(own360,s);
 if(v.$context)return context360(v.$context,s);
 if(v.$index)return own360(read(v.$index[0]),read(v.$index[1]));
 if(v.$if)return read(v.$if[read(v.$if[0])?1:2]);
 if(v.$op){
  const [op,l,r]=v.$op,a=read(l);
  if(op==='&&')return a&&read(r);
  if(op==='||')return a||read(r);
  return operate360(op,a,read(r))
 }
 return Object.fromEntries(Object.entries(v).map(([key,val])=>[key,read(val)]))
}
function choices360(s,row,stage){
 const out=[];
 for(const {stage:at,when,provide,...entry} of row?.choices||[]){
  if(at!==stage||when!==undefined&&!read360(when,s))continue;
  if(provide==='district'){
   out.push(...district(s,s.place||'guild').opts);
   continue
  }
  if(provide==='witness'){
   for(const k of Object.keys(s.web.cases)){
    if(value(s.web.locals,k)<2)continue;
    const c=read360(entry,s),community=streets[k];
    c.text=c.text.replace('{community}',community[1]);
    c.hint=c.hint.replace('{house}',houses[community[7]][0]);
    c.flags.referral=k;c.choiceId+='.'+k;out.push(c)
   }
   continue
  }
  const option=read360(entry,s);
  // The legacy condition is tri-state. Only an explicit false hides the choice.
  if(option.cond!==false)out.push(option)
 }
 return out
}
function append360(s,sc,stage){sc.choices.push(...choices360(s,index360.get(s.node),stage))}
function render360(s,kind,key=s.node){
 const row=index360.get(key);
 if(!row||row.kind!==kind)return;
 const {id,kind:category,editor,choices,...fields}=row;
 const scene=read360(fields,s);
 if(category==='extra')scene.id=id;
 scene.choices=choices360(s,row);
 return scene
}


// A variant runs before the relationship layer or after all chapter systems.
// The order is part of the contract because several notes can be visible at once.
function variants360(s,sc,stage){
 for(const change of content360.variants.scenes[s.node]||[]){
  if(change.stage!==stage||!read360(change.when,s))continue;
  if(change.set)Object.assign(sc,read360(change.set,s));
  if(change.choice){
   const option=sc.choices.find(c=>c.choiceId===change.choice);
   if(option){
    const id=read360(change.labelId,s),i=edition335.choiceIds[s.node].indexOf(id);
    option.choiceId=id;option.text=edition335.labels[s.node][i]
   }
  }
  if(change.replace)sc.text=sc.text.replace(...change.replace);
  if(change.before)sc.text=change.before+sc.text;
  if(change.after)sc.text+=change.after;
  for(const key of change.append||[])sc.text+='\n'+rules350.choices[key];
  if(change.offer)sc.choices=change.offer.map(({line,...item})=>({...read360(item,s),text:rules350.choices[line]}))
 }
 return sc
}
function district(s,key){
 const {closed,empty,routes}=content360.world.district;
 if(s.actions===lastWatch)return {opts:[],note:closed};
 const opts=[],end=[];
 let note='';
 for(const {when,note:status,late,...choice} of routes[key]||[]){
  if(!read360(when,s))continue;
  if(status)note=read360(status,s);
  else (late?end:opts).push(read360(choice,s))
 }
 opts.push(...leads(s,key),...end);
 return {opts,note:note||(!opts.length?empty:'')}
}

// Conditions see the original state, selected action and the evolving next state.
// Rules are ordered and can redirect a transition without writing to old saves.
function applyEffects360(steps,s,c,old){
 if(!steps)return;
 const frame={...old,selected:c,next:s,nextNode:s.node,breadLeft:qty(s,'bread')};
 for(const step of steps){
  if(!read360(step.when,frame))continue;
  Object.assign(s.flags,read360(step.flags,frame));
  for(const key of step.remove||[])delete s.flags[key];
  if(step.redirect)s.node=step.redirect
 }
}
