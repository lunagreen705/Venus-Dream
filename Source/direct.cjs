module.exports=function(kit,r){
 const player=['stage','sound','player'].map(f=>r(f+'.js')).join('\n');
 function patch(x,y){if(!kit.core.includes(x))throw Error(x);kit.core=kit.core.replace(x,()=>y)}
 kit.css+='\n'+r('theatre.css')+'\n'+r('scene.css')+'\n'+r('ux339.css')+r('panels340.css')+r('gallery342.css')+r('campaign.css')+r('board375.css');
 patch('const STORAGE=',player+'\n'+r('perform.js')+'\nconst STORAGE=');
 patch('  if(!restoringIntro&&stage&&cue?.film', '  if(stage&&vEligible(key,s)&&vShow(key,resume))return;\n  if(!restoringIntro&&stage&&cue?.film');
 patch("['quiet','減少動畫']","['quiet','減少動畫'],['noTheatre','略過幻象劇場']");
 patch("function play(){let sc=getScene(s);return top()",r('scene.js')+"\nfunction play(){let sc=getScene(s);if(s.node!=='hub')return scenePage(sc);return top()");
 patch("former=s;runCue();","{const pairing=s?.arc?.id==='trial'&&former?.arc?.id==='trial'&&former.arc.round===s.arc.round;former=s;mountSceneSound();mountReader339();if(!home&&s.node!=='hub'&&!pairing)focusScene();runCue();}");
 patch("else if(s.node==='battle'&&prev?.node==='battle')aim('.battleStatus');\n else if(s.node==='battle')aim('.battleStatus',true);\n else if(window.scrollY>0)aim('.dialog',true);","// Scene rendering starts at the stage, including combat.");
 patch("overlay=null;render();aim('.battleStatus')","overlay=null;render()");
 // Opening a book should keep the current choice, expanded text and scroll position.
 patch("if(!old||former!==s||home!==app.classList.contains('atHome')){","if((!old&&!overlay)||former!==s||home!==app.classList.contains('atHome')){");
 return player
}
