// Keep navigation and all response handlers in the original game. Share the story view
// between game, editor preview and web release.
function scenePage(sc){
 if(s.arc)return arcPage(sc);
 const duel=s.node==='battle',last=s.node==='end';
 const party=s.flags.registered&&!last?partyLine(s):'';
 const talk='<article class="panel dialog" aria-live="polite"><div class="speaker">'+esc(sc.speaker)+'<button class="flat recap" data-modal="reading">回顧</button></div>'+paper339(sc.text)+(sc.voice?'<div class="voice">'+esc(sc.voice)+'</div>':'')+rollMarkup()+resultStrip()+'</article>';
 const alert=s.node!=='depart'&&sc.choices.some(c=>c.time||c.free)?warningBar(s):'';
 const label=duel?'戰鬥指令':last?'旅程終點':sc.choices.length===1?'下一步':'你的選擇';
 const controls='<section class="responses" aria-label="'+label+'"><div class="responseTitle"><strong>'+label+'</strong><i></i></div>'+alert+choiceMarkup(sc)+'</section>';
 const stats='<details class="travelNotes"><summary><strong>旅人、目標與線索</strong><span>生命 '+s.hp+' / '+s.maxhp+'　技能 '+s.sp+' / '+s.maxsp+'　'+s.gold+' G</span></summary>'+side(sc.voice)+'</details>';
 return top()+party+'<main class="main story'+(duel?' fighting'+(sc.art==='mine'&&sc.text===s.battle.log?' sameIntro':''):'')+'"><section class="comic"><div class="sceneColumn">'+stage(sc)+talk+(duel?battleExtras340(s.battle):'')+'</div><div class="decisionColumn">'+controls+stats+'</div></section></main>'
}
function focusScene(){
 const fight=s.node==='battle',again=fight&&lastShot340==='battle';
 lastShot340=s.node;
 const panel=app.querySelector(fight?'.battleStatus':'.story .dialog');
 if(!panel)return;
 if(fight){
  // Show the mine entrance on arrival. After the first command keep the controls in view.
  const arrival=!again&&app.querySelector('.story .stage.mine')&&window.innerHeight>=640;
  if(!arrival&&(again||window.innerWidth<=860)){
   const y=panel.getBoundingClientRect().top+window.scrollY;
   const small=window.innerWidth<=860;
   const top=app.querySelector('.story .dialog')?.getBoundingClientRect().top+window.scrollY;
   const bottom=app.querySelector('.orders')?.getBoundingClientRect().bottom+window.scrollY;
   const fits=small&&bottom-top+80<window.innerHeight;
   window.scrollTo(0,Math.max(0,fits?top-70:y-(small?72:124)))
  }else window.scrollTo(0,0);
  const keep=again&&recent340?Array.from(app.querySelectorAll('[data-battle]')).find(b=>b.dataset.battle===recent340&&!b.disabled):null;
  if(keep){keep.focus({preventScroll:true});return}
 }else window.scrollTo(0,0);
 panel.tabIndex=-1;panel.focus({preventScroll:true})
}
let gameSoundButton=null;
function mountSceneSound(){
 const bar=app.querySelector('.top .toolbar');
 if(gameSoundButton&&bar)bar.append(gameSoundButton);
 if(home||s.node==='hub')lastShot340=null
}
