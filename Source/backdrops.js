// The game, editor and album share location fallbacks. An explicit plate wins.
function scenePlace(id,locations){
 if(id.startsWith('case_'))return content360.world.streets[id.slice(5)]?.[2];
 if(id.startsWith('post_'))return content360.world.houses[id.slice(5)]?.[1];
 return locations[id]
}
function fightPlace(id){
 return ({drill:'yard',ferry:'wharf',bell:'chapel',red337:'mine',siege337:'chapel',z2_bell:'z2_port'})[id]
}
function siteArt(art,site){
 const plates=content360.journey.backgrounds;
 return Object.hasOwn(plates,site)&&!Object.hasOwn(plates,art)?site:art
}

// Transient props belong to the event, never to a save or a background PNG.
function plateTime(x,art){
 if(!['gate','bridge','town','market','yard','library','temple','z2_port'].includes(art)||
    x.arc||bookData.media?.cues?.[cueKey(x)]?.time)return '';
 return x.actions>=6?' nightPlate':x.actions%2?' duskPlate':''
}
function sceneProps(key,art,cue,state){
 if(!key?.startsWith('orig:')||cue?.background||cue?.cg)return '';
 const id=key.slice(5);
 // Match center/cover in plate coordinates. Only the discovery shows the box.
 if(art==='canal'&&id==='side'){
  return '<svg data-prop="leadBox" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice">'+
   '<g transform="translate(787 416)" stroke-linejoin="round">'+
   '<ellipse cx="3" cy="2" rx="71" ry="7" fill="#160e0bc2"/>'+
   '<g stroke="#211b1a" stroke-width="3"><path fill="#575257" d="M-58-41H34L53-49V-6L34 0H-58Z"/>'+
   '<path fill="#393337" d="M34-40L53-49V-6L34 0Z"/>'+
   '<path fill="#706963" d="M-61-43L-43-52H55V-40L35-32H-61Z"/>'+
   '<path fill="#a59a87" d="M-61-43L-43-53H55L35-43Z"/>'+
   '<path fill="#504845" d="M35-43L55-53V-40L35-32Z"/>'+
   '<path fill="#937e60" d="M-20-36H-4V-20L-12-15L-20-20Z"/></g>'+
   '<path stroke="#cbb69a" stroke-width="2" d="M-58-42H32M-56-30V-5M-17-34H-6M32-28V-7M-40-50H27"/>'+
   '<path stroke="#332927" stroke-width="2" d="M-53-8H27M-12-28v6M-46-27l-7 8m9-4-8 12m16-10-6 9m68-7-7 9m10-6-4 6M37-10l13-10m-14 3 14-11M-52-38h21m32 0h19"/>'+
   '<path stroke="#b59e7e" stroke-width="2" d="M-50-25h3m68 0h3M-33-13l9-2M7-23l6-2m-50-22h14"/></g></svg>'
 }
 let drawing='',kind=id;
 if(art==='forest'&&(id==='road'||id==='roadFail')){
  const pressed=id==='roadFail';
  kind=pressed?'pressed':'tracks';
  // The outgoing line is shallower. Only the failed inspection exposes the rim.
  for(let i=0;i<7;i++){
   const t=i/6,y=468-218*t+87*t*t,x=660-143*t+185*t*t,scale=.88-.65*t;
   for(const outward of [false,true]){
    const side=i%2?1:-1,dx=(outward?39:-28)+side*10;
    const rim=pressed?'#c39a72':'#9b795d';
    const turn=(outward?180:0)+side*7+44*t-13;
    drawing+='<g transform="translate('+(x+scale*dx)+' '+(y+(outward?10*scale:0))+') scale('+scale+' '+(scale*.66)+') rotate('+turn+')" opacity="'+(outward ? .53 : .96)+'">'+
     '<path fill="#211715" d="M-8 11Q-6 4-12-11C-16-33 9-40 12-20Q13-11 7 5L9 20Q2 27-8 22Z"/>'+
     '<path fill="none" stroke="'+rim+'" stroke-width="2.5" d="M-8 5Q-18-21-6-28M-9 12L-9 22Q-2 26 6 22M10-18l-1 5M-8 9l12-1"/>'+
     '<path stroke="#70503a" stroke-width="1.5" d="M-6-19l6-3M-7-12l12-6M-7-6L6-12M-3-1l7-3M-5 18l9-4"/>'+
     (pressed?'<path fill="none" stroke="#35231d" stroke-width="4" d="M-12 9Q-22-29-6-34Q18-39 13-9L11 21Q-1 31-13 21Z"/><path fill="none" stroke="#bf916a" stroke-width="2.4" d="M-16-16l2-8 6-8m13-3 7 4 4 9-1 8M12 8l1 13-5 4M-6 26l-8-5-1-6"/>':'')+'</g>'
   }
  }
 }
 if(art==='yard'&&['elin','elin2','orders','accepted','refused','visit_elin'].includes(id)){
  const meal=id==='elin'||id==='elin2',form=id==='visit_elin';
  kind=meal?'meal':form?'roster':'orders';
  drawing='<g stroke="#251719" stroke-width="3" stroke-linejoin="round">'+
   '<path fill="#4e3127" d="M363 444H637V461H363Z M378 460H402V508H378Z M598 460H622V508H598Z"/>'+
   '<path fill="#885339" d="M363 444L398 392H602L637 444Z"/>'+
   '<path stroke="#46291e" stroke-width="2" d="M391 399l63 1m8 0h56m46 0h36M388 407H612M375 426H624M376 439H461M532 403H585M368 451H524M542 454H606M376 447h28m13 0h114m20 0h58m-211-27 46 1m20 0h80m12 0h50m-229 15 42 1m14 0h28m13 0h143m-227 26v31m217-31v31"/>'+
   '<path fill="#d5b283" d="M478 430L497 398L584 403L575 435Z"/>'+
   '<path fill="none" stroke="#744c36" stroke-width="2" d="M508 405l22 2-5-3 16 4m-34 4 58 3m-62 4 63 3m-68 3 66 3'+(form?'M533 415l-5 12M552 416l-4 12':'')+'"/>'+
   '<path fill="#211b1c" d="M574 409v-14h5v-6h9v6h5v14Z"/>'+
   '<path fill="#d0b790" stroke-width="1.6" d="M584 392l19-37q-18 4-19 37l-2 6 11-17-4 1 7-8Z"/>';
  if(meal){
   drawing+='<path fill="#c78646" d="M410 407Q407 374 452 372Q491 375 491 401Q458 413 410 407Z"/>'+
    '<path stroke="#774226" stroke-width="5" fill="none" d="M438 376q-9 7-10 19m28-21q-11 6-11 19m26-16q-9 6-10 15"/>';
   drawing+='<path fill="none" stroke="#885433" stroke-width="2" d="M411 399l11-12m-9 17 16-19m-6 19 14-16m-7 15 10-10m-2 10 5-5m6 5 7-9m-2 9 10-11m-5 12 9-10m-3 10 14-16m-7 15 9-10m-2 8 8-7"/>';
   for(const [x,y,r] of [[425,419,1],[467,418,.76]]){
    drawing+='<g transform="translate('+x+' '+y+') scale('+r+')"><ellipse fill="#35211c" cx="3" cy="12" rx="20" ry="5"/>'+
     '<path fill="#9e3827" d="M0-15C-28-25-23 13-5 14H5C23 9 24-26 0-15Z"/>'+
     '<path stroke="#642520" fill="none" stroke-width="2" d="M-10 9l10 3 9-3 6-9m-25 6 10 3 7-3 6-9m-6 5 5-8"/>'+
     '<path stroke="#e6985a"  fill="none" d="M-14-5q1-8 8-7"/><path d="M0-13l-4-13"/></g>'
   }
  }
  drawing+='</g>'
 }
 if(art==='library'&&['philo','philo2','folio','rubbing'].includes(id)){
  drawing='<g stroke="#251719" stroke-width="3" stroke-linejoin="round">'+
   '<path fill="#e3c492" d="M399 460L428 426L560 432L582 464L476 461L463 464L442 460Z"/>';
  if(id==='philo')drawing+='<path fill="#c7a275" d="M508 439v-14l76 3 17 15-77 4Z"/><path fill="#63372a" d="M505 425l77-3 20 13-81 5Z"/>';
  if(id==='folio'){
   drawing+='<path fill="#674831" stroke-width="6" d="M573 412l-9 30"/><ellipse cx="581" cy="388" rx="31" ry="37" fill="#aa7948"/>'+
    '<ellipse cx="581" cy="388" rx="25" ry="31" fill="#99928a"/><path stroke="#efe3c6" stroke-width="5" d="M562 386l22-22M564 397l29-29"/>'+
    '<path stroke-width="2" fill="none" d="M570 401l3-5 3 4 5-5 4 4 5-6 5 7M538 444l-10-5-6 4-4-5-12 6-7-6-9 6-4-5-12 6-9-6-11 6-7-5"/>'
  }
  if(id==='rubbing'||id==='philo2'){
   if(id==='rubbing')drawing+='<path stroke="#534437" stroke-width="5" stroke-dasharray="6 3 11 2" opacity=".65" d="M448 436h86m-93 5h95m-103 5h111m-105 5h110m-119 5h104"/>';
   drawing+='<path fill="#cdaa78" d="M473 451q9-2 9-10q9-10 18 0q0 8 9 10Z M488 455h6"/>';
   if(id==='philo2')drawing+='<path fill="#d5b282" stroke-width="2" d="M456 445q35-19 70 0q-35 20-70 0Z"/><circle cx="491" cy="445" r="5" fill="#392723"/>'
  }
  drawing+='</g>'
 }
 // Window light catches only a trace of ink. Never paint the missing face.
 if(art==='home'&&['past2','past3','wake'].includes(id)){
  kind=id==='wake'?'notice':'blot';
  const line=id==='wake'?'M727 354l7 2 9-3 6 4 5-3 13 1 7 3 4-4 8 3 10-2 9 3m-70 2 8-2 8 3 11-2m33 2 13-1':'M739 347q10-6 19 0m-15 4 8-2m-7 4 4-1';
  drawing='<path stroke="#352427" fill="none" stroke-width="2" opacity="'+(id==='past2' ? .45 : .8)+'" d="'+line+'"/><g fill="#362622" opacity=".7"><circle cx="818" cy="370" r="3"/><circle cx="813" cy="365" r="1.5"/></g>'
 }
 if(art==='gate'&&(id==='linen'||state?.flags?.bandage&&id==='depart')){
  const rolls=state?.flags?.bandage?1:2;
  kind='linen'+rolls;
  for(let i=0;i<rolls;i++){
   drawing+='<g transform="translate('+(48+42*i)+' 244) rotate(-5)" stroke="#372622" stroke-width="2">'+
    '<path fill="#c1a581" d="M-18 0l18-9q20-1 20 14L3 17H-15Z"/><ellipse cx="-6" cy="8" rx="13" ry="10" fill="#e3d1ab"/>'+
    '<path d="M-12 12q-8-10 5-10Q8 5-2 12q-9 4-8-3l3-2 4 2M1-6Q12-5 12 9M6-8Q17-4 17 6" fill="none" stroke="#755848"/></g>'
  }
 }
 if(art==='gate'&&id==='depart'&&state&&patrol(state)==='hold'){
  kind=drawing?'linen1-column':'column';
  for(const [x,y,r] of [[411,326,.56],[430,321,.50],[559,318,.45],[574,324,.54],[590,328,.58]]){
   drawing+='<g transform="translate('+x+' '+y+') scale('+r+')" fill="#362e2c" opacity=".81"><path d="M-5-55q6-14 11 0l2 5h-3v7l5 4 5 32-9-1v8h-4l-2-12-4 12h-4l1-8-7 2 6-33 4-4v-7h-4Z M11 0l3-76 3-8 1 8-5 76Z"/><path fill="#793b36" d="M14-74l-21 4 20 6Z"/></g>'
  }
 }
 if(art==='bridge'&&id==='deliver'){
  kind='soup';
  drawing='<g transform="translate(504 412)" stroke="#251719" stroke-width="3"><ellipse cx="9" cy="24" rx="56" ry="8" fill="#291f1b" opacity=".6"/>'+
   '<path fill="#8e5a39" d="M-34-13q-23 19 0 35h46q16-18-3-34l4-8h-50Z"/><ellipse cx="-12" cy="-16" rx="26" ry="6" fill="#c28a48"/>'+
   '<path fill="none" stroke="#523529" d="M-39 7l12 3h39M-37 13l12 3h36M-31-20q24-45 38 0"/>'+
   '<path fill="#d5a870" d="M10 22l51-8q26-17 21-1-3 8-18 6l-51 8Z"/></g>'
 }
 if(art==='bridge'&&id==='pennyBridge'){
  kind='cobbler';
  drawing='<g transform="translate(315 424)" stroke="#271b17" stroke-width="2.5" stroke-linejoin="round">'+
   '<path fill="#6c4937" d="M-90-11h58v66h-58Z M27-11h58v66h-58Z"/>'+
   '<path stroke="#ae8051" fill="none" stroke-width="5" d="M-85 0l48 47m0-47-48 47M32 0l48 47m0-47L32 47"/>'+
   '<path fill="#aa784b" d="M-115-10l22-35H87l23 35V1h-225Z"/><path fill="none" stroke="#563423" d="M-110-10h215m-210-14h199m-196-8h188M-85-6h50m60 0h27"/>'+
   '<path fill="#422920" d="M-76-30l-2-26h23q-2 19 19 17l6 10-38 4Z"/><path stroke="#a88358" fill="none" d="M-77-30h46m-32-18 10-2m-8 6 10-2"/>'+
   '<path stroke="#e4c396" fill="none" d="M-6-33q14-18 38-9t35-9"/>';
  for(let i=0;i<7;i++)drawing+='<path transform="translate('+(-49+i*16)+' -21)" stroke="#4c2e21" fill="none" d="M0 0v8m5-7 3 4-2 3"/>';
  drawing+='</g>'
 }
 return drawing?'<svg data-prop="'+kind+'" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" viewBox="0 0 1000 500" preserveAspectRatio="none">'+drawing+'</svg>':''
}
