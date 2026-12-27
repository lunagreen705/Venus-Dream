'use strict';
const {isDeepStrictEqual:equal}=require('node:util'),path=require('node:path');
// Run with the directory of a trusted, already built v3.5.0 development copy.
if(!process.argv[2])throw Error('請提供已建置的 v3.5.0 專案目錄');
const old=path.resolve(process.argv[2],'Source');
const norm=x=>JSON.parse(JSON.stringify(x,(k,v)=>k==='choiceId'||k==='choiceIds'?undefined:v));
function diff(a,b,p=''){
 if(equal(a,b))return;
 if(typeof a==='object'&&a&&typeof b==='object'&&b){
  for(let k of new Set([...Object.keys(a),...Object.keys(b)]))if(!equal(a[k],b[k]))return diff(a[k],b[k],p+'.'+k)
 }
 return p+' '+String(a).slice(0,26)+' -> '+String(b).slice(0,26)
}
(async()=>{
 const keys='base,getScene,choose,beginTrial,bookData,seedOriginal335,persona';
 const a=await require(old+'/test335.cjs').loadApp('game',keys);
 const b=await require('./test335.cjs').loadApp('game',keys);
 const cat=require(old+'/catalog.json');
 const now=require('./content360.cjs').loadContent().catalog;
 if(!equal(cat,norm(now)))throw Error('編輯器目錄不一致 '+diff(cat,norm(now)));
 let bad=0,total=0,trans=0;const seen=new Set();
 function compare(thing,x,y){
  const dx=diff(norm(x),norm(y));if(!dx)return;
  if(bad++<30)console.log(thing,dx)
 }
 const profiles=[{}, {writ:true,sealed:true,pennyDue:true,keptBell:true,delivered:true,missing:true,sawBreach:true,pennyFile:true,registered:true,shortcut:true},{sawAltar:true,pennyFile:true,miloAccepted:true,prayer:true,soup:true,worked:true,shortcut:true,inkCopy:true,truce:true,sharedRain:true,portrait:true,archive:true,copy:true,rubbing:true},{killedKeeper:true,soldRain:true,pennyKitchen:true,delivered:true,family:true,scout:true,pact:true,shortcut:true},{rescued:true,keptBell:true,pennyPaid:true,pennyCase:true,departure:'siege',pact:true,order_forgery:true,registered:true},{pennyPen:true,sawPrint:true,pennyRefused:true,departure:'hold',pactAnswer350:'respect',pact:true,portraitExamined:true}];
 for(let i=0;i<profiles.length;i++)for(const {id} of [...cat,...['battle','scrap','linen','witness','post_guild','post_crown','post_church','post_moon','post_north',...a.bookData.events.flatMap(e=>e.nodes.map(n=>'ink:'+n.id))].map(id=>({id})),...['guild','yard','market','library','temple','inn','gate','z2_port'].map(site=>({id:'hub:'+site}))]){
  const [node,place]=id.startsWith('hub:')?id.split(':'):[id];
  const make=g=>{
   const s=g.base();s.node=node;if(place)s.place=place;
   Object.assign(s.flags,profiles[i]);s.actions=i;s.day=1+Math.floor(i/2);s.slot=i%2;
   s.life.work.handoff=i===3;
   if(i>0){s.relation.elin=i;s.trait[['','power','faith','connection','hunger','doubt'][i]]=3;s.hidden.fai=i*10;s.hidden.des=i*10;s.hidden.pol=i*10;s.hidden.rel=i*10;s.web.cases.human=1;s.web.locals.human=i;
   for(let k of ['elin','vera','philo','lucien'])s.web.visits[k]=i%3-1;
   s.life.team=i%2?['elin','lucien']:['vera','philo']}
   g.seedOriginal335(s,{at:i});if(node==="battle")g.beginTrial(s);return s
  };
  let x=make(a),y=make(b),v=a.getScene(x),w=b.getScene(y);total++;seen.add(node);compare(id+'.'+i,v,w);
  if(i===0||i===2)for(let j=0;j<v.choices.length;j++){
   const act=(g,s,c)=>g.choose(structuredClone(s),structuredClone(c),()=>.7);
   const before=act(a,x,v.choices[j]);const after=act(b,y,w.choices[j]);compare(id+'.choice'+j,before,after);trans++
  }
 }
 console.log({total,unique:seen.size,trans,bad});
 if(bad)process.exitCode=1
})().catch(e=>{console.error(e.stack.slice(0,920));process.exitCode=1})
