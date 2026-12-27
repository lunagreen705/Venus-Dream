// All times are in seconds. Keep the animation independent of the rendering clock.
const vCams={wide:'雙人遠景',push:'緩推雙人',left:'左側特寫',right:'右側特寫',enter:'跟拍進場',stay:'停步',look:'回望',near:'步步逼近',lean:'傾身',down:'低頭',shoe:'靴尖插鏡',back:'退步回望',seat:'遮鏡落座',drink:'借酒反打',return:'落杯',test:'門邊視線',wine:'桌邊近景',spin:'旋幣微距',blade:'刀鋒反打',trap:'銅幣落桌',eyes:'眼神分格'};
const vFX={'':'原鏡光影',veil:'前景擦鏡',shade:'純黑剪影',memory:'殘影疊印',quake:'短震',blue:'冷月',ink:'收光至黑',rain:'窗雨',iris:'光圈開場'};
const vSnd={'':'無',step:'腳步漸近',glass:'杯緣',rush:'急步',cloth:'衣料',boots:'退兩步',seat:'拉椅',sip:'取杯啜飲',put:'落杯',coin:'拋轉銅幣',rim:'金屬輕碰',fall:'銅幣失速',slap:'拍桌斷音'};
function vTrack(show){
 let total=0;const list=show.shots.map(c=>{const start=total,d=Math.max(.5,Math.min(12,Number(c.d)||2));total+=d;return {start,end:total,c,d}});
 return {list,total,at(t){return list.find(s=>s.end>t)||list.at(-1)}}
}
function theatre(canvas,create,atlas,sprites,show){
 const track=vTrack(show),W=canvas.width,H=canvas.height,k=W/800,C=canvas.getContext('2d'),sin=Math.sin,cos=Math.cos,pi=Math.PI;
 function layer(w,h,fn){let a=create(w,h),g=a.getContext('2d');fn(g);return a}
 const bg=layer(887,443,g=>g.drawImage(atlas,-887*(show.bg%2),-443*(show.bg>>1))),soft=layer(887,443,g=>{g.filter='blur(3px)';g.drawImage(bg,0,0)});
function tile(V){let id=V?show.r:show.l;
 let image=layer(225,443,g=>{if(sprites.width<500)g.drawImage(sprites,V?-225:0,0);else g.drawImage(sprites,-(V?103.5:102)-443.5*(id%4),-443*(id>>2))});
 if(id!==(V?3:0))image=layer(225,443,g=>g.drawImage(sprites,443.5*(id%4),443*(id>>2),443,443,-109,0,443,443));
 function part(poly){return layer(225,443,g=>{g.beginPath();for(let [x,y] of poly)g.lineTo(x,y);g.closePath();g.clip();g.drawImage(image,0,0)})}
 const head=V?[[0,0],[225,0],[225,86],[152,88],[121,88],[100,78],[80,106],[0,112]]:[[0,0],[225,0],[225,72],[150,74],[126,81],[103,70],[0,75]];
 const ll=V?[[16,318],[96,318],[101,355],[101,443],[0,443]]:[[60,327],[116,327],[116,443],[64,443]];
 const rr=V?[[118,318],[158,318],[158,352],[190,443],[113,443]]:[[126,322],[166,322],[166,378],[205,443],[122,443]];
 const body=layer(225,443,g=>{g.drawImage(image,0,0);g.globalCompositeOperation='destination-out';for(let p of [head,ll,rr]){g.beginPath();for(let [x,y] of p)g.lineTo(x,y);g.closePath();g.fill()}});
 const forearm=[[166,157],[178,149],[193,153],[192,164],[185,174],[177,184],[169,195],[156,194],[148,186],[152,174],[161,171]];
 const coat=layer(225,443,g=>{
  g.drawImage(body,0,0);g.save();g.globalCompositeOperation='destination-out';g.beginPath();for(let [x,y] of forearm)g.lineTo(x,y);g.closePath();g.fill();g.restore();
  g.save();g.beginPath();g.moveTo(145,168);g.lineTo(162,164);g.lineTo(167,200);g.lineTo(146,193);g.closePath();g.clip();g.drawImage(image,109,156,29,48,143,158,22,46);g.restore()
 });
 return {arm:part(forearm),coat,face:part(head),body,legs:[part(ll),part(rr)],image}
}
let dolls=[tile(0),tile(1)];
function E(t,a,b){let u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
function glow(x,y,r,c){let f=C.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'rgba(246,126,43,0)');C.fillStyle=f;C.fillRect(x-r,y-r,2*r,2*r)}
function shade(x,y,w,h){C.save();C.translate(x,y);C.scale(w,h);let g=C.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#100908f4');g.addColorStop(.62,'#120a0a90');g.addColorStop(1,'#12090600');C.fillStyle=g;C.fillRect(-1,-1,2,2);C.restore()}
const walk=[[.62,3.42,7,-338],[6.32,7.59,3,-118],[8.14,8.66,1,-54],[15.34,15.78,1,46],[15.91,16.36,1,58]];
function grad(g,x,y,X,Y,...stops){let f=g.createLinearGradient(x,y,X,Y);stops.forEach((s,i)=>f.addColorStop(i/(stops.length-1),s));return f}
function disk(g,x,y,r,R,fill,stroke,w=1){g.beginPath();g.ellipse(x,y,r,R,0,0,2*pi);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function line(g,x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function polygon(g,pts,col){g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=col;g.fill()}
function txt(x,y,size,s,color,align='center',max=738){C.textAlign=align;C.font='bold '+size+'px "Noto Serif CJK TC","Songti TC","PMingLiU",serif';C.fillStyle=color;C.shadowColor='#0a0404';C.shadowBlur=5;C.fillText(s,x,y,max);C.shadowBlur=0}
function rule(x,y,w){C.fillStyle='#c79b62';C.fillRect(x,y,w,.8)}
const coins=[0,1].map(side=>layer(310,310,g=>{
 g.translate(155,155);let brass=grad(g,20,-155,-10,155,'#ffdda0','#9e522b','#e49b54','#7d371c','#ffe098');
 disk(g,0,0,149,149,brass,'#4e2416',5);disk(g,0,0,136,136,'#8c4124','#ffcf79',5);
 for(let i=0;i<64;i++){g.rotate(pi/32);disk(g,0,-126,3.7,3.7,brass)}
 disk(g,0,0,114,114,brass,'#502615',3);
 for(let i=0;i<44;i++){g.rotate(pi/22);line(g,0,-111,0,-(i%2?51:78),'#733613',2)}
 if(!side){
 disk(g,0,-25,71,71,'#702d19','#ffd68a',3);
 g.fillStyle=brass;g.strokeStyle='#582415';g.lineWidth=4;
 const bust=new Path2D('M-77 66 Q-40 40 -47 0 Q-55 -73 -5 -80 Q44 -85 41 -24 Q44 31 78 65 Q13 139 -77 66Z');
 g.fill(bust);g.stroke(bust);disk(g,0,-21,30,44,'#55251a','#ffe3a0',3);
 for(let i=0;i<7;i++){line(g,-57+i*4,65,-36+i*4,21+i*5,'#78361a',2);line(g,55-i*4,65,36-i*4,21+i*5,'#78361a',2)}
 }else{
 disk(g,0,0,80,80,'#56251c','#ffd486',3);disk(g,0,0,65,65,brass);disk(g,22,-15,58,58,'#56251c');
 polygon(g,[24,-46,31,-16,54,-8,31,0,24,24,16,0,-5,-8,16,-16],'#ffd88c')}
 for(let i=0;i<190;i++)line(g,sin(i*81)*99,cos(i*7)*94,sin(i*81)*99+4,cos(i*7)*94-3,'#6d230e44',1.5)
}));
function coin(x,y,r,angle,tilt=0){
 const d=cos(angle),w=Math.abs(d),sh=sin(angle)*r*.098;
 shade(x+8,y+3,r*(.61+.42*w),7);C.save();C.translate(x,y-r);C.rotate(tilt);
 for(let i=8;i>0;i--)disk(C,sh*i/8,0,w*r+1,r,i%2?'#9d4d25':'#e4a959');
 C.save();C.scale(.01+w,1);C.drawImage(coins[d<0?1:0],-r,-r,r*2,r*2);
 disk(C,0,0,.97*r,.97*r,grad(C,-r,0,r,0,'#37130970','#fccc751f','#fff2b581','#71341630'));C.restore();
 if(w>.85){let b=E(w,.85,1),X=-w*r*.57,Y=-r*.79;glow(X,Y,21*b+.01,'#fff2c3cf');line(C,X-20*b,Y,X+20*b,Y,'#fffad5',.6);line(C,X,Y-9*b,X,Y+9*b,'#fffad5',.8)}
 C.restore()
}
const wood=layer(1400,300,g=>{
 g.fillStyle=grad(g,0,0,0,300,'#2b1715','#845339','#3c201a','#150f10');g.fillRect(0,0,1400,300);
 for(let i=0;i<2100;i++){let x=(i*171.37)%1420,y=i*57.09%300;line(g,x,y,x+34+sin(i*446)*98,y+sin(i*100)*3,i%3?'#160c0c90':'#d5a36b70',.9+i%2)}
 for(let i=0;i<5;i++){line(g,0,i*50,1400,i*50+3,'#1d1110',4);line(g,0,i*50+3,1400,i*50+6,'#c89156',1)}
 polygon(g,[830,0,992,0,1150,300,875,300],'#531c1bdb');for(let i of [837,842,975,980])line(g,i,0,i+(i>900?153:56),300,'#cc985f',2);
 for(let i=0;i<18;i++)polygon(g,[910+i*5.8,i*17,919+i*6,i*17+8,916+i*5.8,i*17+16,906+i*6,i*17+8],'#9d643d')
});
function cup(x,y,rot=0){
 C.save();C.translate(x,y);C.rotate(rot);const metal=grad(C,-22,0,22,0,'#291713','#a77650','#f4d09f','#774127','#271818','#b07a49');
 disk(C,0,0,17,4,metal,'#160b0a');C.fillStyle=metal;C.fillRect(-4,-29,8,29);disk(C,0,-15,6,5,metal);
 C.beginPath();C.moveTo(-22,-63);C.quadraticCurveTo(-21,-23,0,-22);C.quadraticCurveTo(21,-23,22,-63);C.fill();C.stroke();
 disk(C,0,-63,22,5,'#250f12','#eac491',2);disk(C,0,-62,19,3,'#620f22');line(C,-13,-62,-3,-61,'#d48358');line(C,-20,-54,20,-54,'#4e2e1e',2);
 for(let i=-2;i<=2;i++)polygon(C,[i*6,-50,i*6+3,-45,i*6,-40,i*6-3,-45],'#381c1a');
 C.restore()
}
function candle(x,y,r,t){
 C.save();C.translate(x,y);C.scale(r,r);shade(1,0,35,7);disk(C,0,-4,25,6,'#2c1814','#825639',2);
 C.fillStyle=grad(C,-9,0,9,0,'#6e3b21','#e09043','#ffcd7e','#6c3317');C.fillRect(-9,-50,18,46);
 disk(C,0,-50,9,3,'#f8cc84');line(C,0,-49,-1,-58,'#2b140b',1.7);glow(0,-61,82+sin(17*t)*3,'#fc952e86');
 let a=3*sin(t*7);C.beginPath();C.moveTo(a,-81+3*sin(t*13));C.bezierCurveTo(-15,-53,7,-47,5,-64);C.fillStyle='#fff1b2';C.fill();glow(0,-62,17,'#ffe5ac');C.restore()
}
function wipe(u){
 C.save();C.translate(860-u*2040,0);C.transform(1,0,-.16,1,0,0);C.fillStyle=grad(C,0,0,1210,0,'#1c0c0e00','#1c0d0f','#080609','#09070a','#09070a','#150e12','#180c1000');C.fillRect(0,0,1210,450);C.restore()
}
const times={enter:[0,3.3],stay:[3.3,4.85],look:[4.85,6.32],near:[6.32,9.5],lean:[9.5,11.7],down:[11.7,14.38],shoe:[14.38,16.67],back:[16.67,19.1]};
return function draw(time,reduced=false){
 const {c,start,d}=track.at(time),u=Math.min(1,Math.max(0,(time-start)/d)),v=E(u,0,1),cam=c.cam,A=times[cam],t=A?A[0]+(A[1]-A[0])*u:19.1+time,seat=cam==='seat',before=seat&&u<.24;
 const seated=!A&&!before&&!['wide','left','right','push'].includes(cam);
 const e=(a,b)=>E(t,a,b),pulse=(a,b,c,d)=>e(a,b)-e(c,d);
 let x=953,step=0,lift=[0,0],off=[0,0],bob=0;
 for(let [a,b,n,dx] of walk){
 let s=Math.min(n,Math.max(0,(t-a)*n/(b-a))),i=Math.floor(s),f=s-i,l=(step+i)%2;
 x+=dx*(i+f)/n;
 if(t>a&&t<b){let arc=sin(pi*f);bob=arc*4;lift[l]=arc*14;off[l]=arc*(2*f-1)*31*Math.sign(dx);off[1-l]=-off[l]*.68}
 step+=n}
 let recoil=e(8.79,9.17),relax=e(16.2,16.95),lean=e(9.95,10.7)-e(13.45,14.29);
 let hx=356-11*recoil+3*relax;
 if(!A){hx=before?348:317;x=before?547:566;tiltReset()}
 function tiltReset(){relax=recoil=1;lean=0}
 const grip=seat?E(u,.56,.78):cam==='return'?1-E(u,.32,.65):0;
 const fetchCup=seat?E(u,.76,.985):1,drop=E(u,0,.32);
 const xx=seat?421+88*fetchCup:cam==='drink'?710:509,yy=seat?320-29*E(u,.88,1):cam==='return'?280+40*drop-3*sin(pi*E(u,.32,.41)):320;
 hx+=(+c.left||0);x+=(+c.right||0);
 const sit=seated?(seat?E(u,.24,.59)+.078*sin(E(u,.24,.69)*pi*3):1):0;
 function actor(V){
 const a=dolls[V?1:0],X=V?x:hx,Y=(V?423:414)+sit*53,S=V?.818:.846;
 const breath=sin(t*3.05+(V?2:0)),bend=seated?(V?.059+(.056+.126*(1-fetchCup))*grip+.078*(cam==="wine"?v:0):-.016):V?.102*lean+.055*pulse(13.82,14.41,15.34,16.28):-.09*(recoil-relax)-.035*pulse(8.72,8.99,9,9.46);
 let hop=V?bob:3*sin(pi*recoil),tilt=V?.32*pulse(13.68,14.26,15.48,16.31)-.065*pulse(3.2,3.65,4.27,4.76)-.065*lean+.052*e(16.8,17.28):.17*pulse(11.32,11.91,13.2,13.7)+.08*pulse(4.59,4.86,4.9,5.28)-.065*pulse(8.66,8.88,9.3,9.66);
 if(seated)tilt=V?-.048+.058*sin(time*1.96)+(cam==='test'?.14*v:0):(cam==='drink'?.16*E(u,.16,.52):.048*sin(time*2.2));
 if(reduced)tilt*=.46;
 shade(X,Y-1,119,11);
 C.save();C.translate(X,Y);C.scale(V?-S:S,S);C.translate(-121,-434);C.imageSmoothingEnabled=false;
 if((V?show.r:show.l)!==(V?3:0)){C.rotate(sin(time*2)*.004);C.drawImage(a.image,0,-hop-breath*1.1);C.restore();return}
 if(!V){
 // Fold the lower edge of his cloak onto the floor, anchored under her shoe.
 let pull=e(15.58,15.98);
 C.save();C.beginPath();C.moveTo(148,315);C.lineTo(192,300);C.lineTo(205,398);C.lineTo(218,419);C.lineTo(268-54*pull,434);C.lineTo(262-53*pull,445);C.lineTo(162,436);C.closePath();C.clip();
 C.drawImage(a.image,49,242,22,87,146,299,130,149);C.fillStyle='#190d1c66';C.fillRect(140,297,150,160);
 C.strokeStyle='#402f38';C.lineWidth=2;C.beginPath();C.moveTo(184,360);C.lineTo(204,424);C.lineTo(259-46*pull,438);C.stroke();C.restore()
 }
 for(let i=0;i<2;i++){
 let dx=V?-off[i]:(i===0?-11:10)*(recoil-relax),dy=V?lift[i]:(i===0?9*sin(pi*recoil):3*sin(pi*relax));
 let px=i?146:83;
 C.save();C.translate(px,322);C.transform(1,0,dx/112,1-dy/112,0,0);C.drawImage(a.legs[i],-px,-322);C.restore()
 }
 C.translate(121,321);C.transform(1,-bend*.32,-bend,1+(breath*1.6+hop)/310,0,0);C.translate(-121,-321);
 C.drawImage(V&&grip>0?a.coat:a.body,0,0);
 C.save();C.translate(124,76);C.rotate(tilt);C.translate(-124,-76);
 C.fillStyle=V?'#40191a':'#211c20';C.fillRect(110,64,V?27:22,20);C.drawImage(a.face,0,1);
 C.restore();C.restore()
 }
 const close=cam==='shoe';
 let z=1.04+.09*e(0,5)+.32*e(5.6,8.82)+.36*e(9.55,11.63),cx=488-47*e(4.9,8.8)-37*e(8.78,10.2),cy=219-66*e(5.6,8.8)-29*e(9.5,11.63);
 if(close){z=3.08;cx=438+19*e(15.45,16.55);cy=366}
 if(cam==='back'||before){z=1.32-.17*e(16.7,19.1);cx=455;cy=183+19*e(16.7,19.1)}
 if(!A&&!before){
  [cx,cy,z]=({seat:[451,193+42*sit,1.31],drink:[hx+22,167,2.19+.31*v],return:[x-68,224-51*v,1.94],test:[419+63*v,194,1.45+.17*v],wine:[x-20,162,2.01+.16*v],blade:[x-39,168,2.75-.36*v],eyes:[x-20,171,2.8],left:[hx,105,2.04+.22*v],right:[x,126,2.2+.21*v],push:[443,223-71*v,1.04+.49*v]})[cam]||[444,221,1.05]
 }
 z=Math.max(1.02,z*(+c.zoom||1));cx+=Number(c.pan)||0;cx=Math.max(400/z,Math.min(886-400/z,cx));cy=Math.max(225/z,Math.min(442-225/z,cy));
 const shake=!reduced&&c.fx==='quake'?6*(1-u)**6:0;
 C.setTransform(k,0,0,k,0,0);C.fillStyle='#110e10';C.fillRect(0,0,800,450);
 C.save();C.translate(400+shake*sin(time*94),225+shake*cos(time*77));C.scale(z,z);C.translate(-cx,-cy);C.drawImage(bg,0,0);
 C.globalAlpha=seated?.91:close?.16:.73*pulse(5.6,10.4,16.66,16.67);C.drawImage(soft,0,0);C.globalAlpha=1;
 C.fillStyle='#130e12a3';C.fillRect(0,0,887,443);
 const f=.92+.05*sin(15*time)+.03*sin(time*30);
 if(!show.bg){glow(182,169,245,'#ffd8a132');glow(382,266,115*f,'#ffa54563');glow(382,266,32*f,'#ffb54ecb');glow(382,266,10*f,'#fffadb')}
 for(let i=0;i<46;i++){C.fillStyle='rgba(255,208,141,'+(.20+.17*sin(4*i+time*2))+')';C.fillRect(104+i*14+14*sin(i*3.1+time*.54),(i*77+460-time*(2+i%5))%420,1,1)}
 if(c.fx==='memory')for(let j=3;j>0;j--){C.save();C.translate(16*j*sin(time*1.7),0);C.globalAlpha=.24/j;actor(false);actor(true);C.restore()}
 if(c.fx==='shade')C.filter='brightness(0.04)';
 actor(false);actor(true);C.filter='none';
 if(seated){
  C.drawImage(wood,-55,289,944,183);
  candle(222,323,1.48,time);
  // Cut away on the grip, let the off-screen sound finish the action.
  shade(xx,320,38,6);
  // Two linked segments from her sleeve to the goblet stem.
  const reaching=grip>0&&show.r===3;
  let gX=xx+4,gY=yy-15,elbowX,elbowY,handX,handY;
  if(reaching){
   const anchorX=x-59-(11+14*(1-fetchCup))*grip,anchorY=247;
   handX=x-41+(gX-x+41)*grip;handY=271+(gY-271)*grip;
   elbowX=anchorX+(handX-anchorX)*.35-7*grip;elbowY=anchorY+grip*(handY-anchorY)*.46;
   C.save();C.lineCap='round';
   for(let [w,col] of [[26,'#160f11'],[21,'#44302a'],[13,'#624436']])line(C,anchorX,anchorY,elbowX,elbowY,col,w);
   disk(C,elbowX,elbowY,11,9,'#624537');C.restore()
  }
  C.save();C.translate(xx,yy);C.scale(.71,.71);cup(0,0,seat?-.12*E(u,.9,1):0);C.restore();
  if(reaching){
    let ang=Math.atan2(handY-elbowY,handX-elbowX),len=Math.hypot(handY-elbowY,handX-elbowX);
    C.save();C.imageSmoothingEnabled=false;C.translate(elbowX,elbowY);C.rotate(ang);C.scale(len/33,.85);C.rotate(-Math.atan2(28,-19));C.translate(-179,-156);C.drawImage(dolls[1].arm,0,0);C.restore()
  }
  if(cam==='test'||cam==='wine'||cam==='blade'||cam==='trap')glow(532,204,222,'#ee722021')
 }
 C.restore();
 if(cam==='enter'){C.save();C.translate(-184*v,0);C.fillStyle='#110b0def';C.fillRect(-15,0,70,450);candle(91,451,3.02,time);C.restore()}
 if(cam==='spin'||cam==='trap'){
  const trap=cam==='trap',p=trap?u:0;
  C.fillStyle='#130b0e';C.fillRect(0,0,800,450);C.drawImage(soft,0,-175,1000,500);C.fillStyle='#190e10ce';C.fillRect(0,0,800,450);
  C.save();C.translate(400,225);let scale=(trap?1.16:1+.1*v)*(+c.zoom||1);C.scale(scale,scale);C.translate(-400-(+c.pan||0),-225);
  glow(224,144,230*f,'#d881354c');C.drawImage(wood,-230,226,1170,240);
  candle(108,264,2.41,time);cup(712,276,-.04);let spin=trap?pi*(8*p-3*p*p):pi*(15*u-4*u*u-.5);
  let xx=trap?422-52*v:517-98*E(u,0,.33),yy=301-(trap?0:56*Math.abs(sin(pi*2*E(u,0,.33)))*(1-E(u,.05,.33)));
  glow(xx,289,184,'#ffac4b33');coin(xx,yy,87,spin,.12*sin(2*spin)+.2*p*sin(spin));
  C.restore()
 }
 if(cam==='eyes'){
  C.fillStyle='#100b0d';C.fillRect(0,0,800,450);
  const a=reduced?1:E(u,.055,.20);
  if(a>0){
   C.save();C.translate(0,190);C.scale(1,a);C.translate(0,-190);
   polygon(C,[0,109,800,39,800,284,0,339],'#c18b58');polygon(C,[0,112,800,42,800,281,0,336],'#250f15');C.clip();
   C.drawImage(soft,0,-64,800,400);C.fillStyle='#300d16b0';C.fillRect(0,0,800,400);
   for(let i=0;i<55;i++)line(C,i*18,318,i*18+64,37,'#0a06074f',3);
   C.imageSmoothingEnabled=false;C.save();C.translate(566+(reduced?0:31*v)-(+c.pan||0)+(+c.right||0),191);let mag=(+c.zoom||1)*6;C.scale(-mag,mag);C.drawImage(dolls[1].image,-123,-54);C.restore();
   polygon(C,[0,0,335,0,221,450,0,450],'#11090a');C.clip();glow(159,202,164,'#8f432e');coin(140,299,100,0,-.19);C.restore();
   line(C,318,83,257,317,'#daa366',2);
  }
 }
 if(seat&&!reduced&&u<.48)wipe(u/.48);
 if(c.fx==='rain'){for(let i=0;i<128;i++){let X=i*233.2%821,Y=(i*109+time*(270+i%7*25))%510;line(C,X,Y,X-7,Y+28,'#d6ecff52',.8)}}
 if(c.fx==='blue'||c.fx==='rain'){C.fillStyle='#1d497d69';C.fillRect(0,0,800,450)}
 if(c.fx==='veil'&&!reduced)wipe(u);
 if(c.fx==='ink'){C.fillStyle='rgba(6,4,6,'+v+')';C.fillRect(0,0,800,450)}
 if(c.fx==='iris'&&v<1){C.beginPath();C.rect(0,0,800,450);C.arc(400,219,480*v,0,pi*2);C.fillStyle='#070407';C.fill('evenodd')}
 let vign=C.createRadialGradient(400,200,86,400,200,508);vign.addColorStop(0,'#12070800');vign.addColorStop(1,'#0d070bc9');C.fillStyle=vign;C.fillRect(0,0,800,450);
 C.fillStyle='#0c090c';C.fillRect(0,0,800,21);C.fillRect(0,429,800,21);
 if(cam==='enter'){C.globalAlpha=E(u,.03,.29)-E(u,.71,.97);C.fillStyle='#160b0cb0';C.fillRect(62,102,199,127);rule(78,116,167);rule(78,215,167);txt(162,142,13,['渡 鴉 酒 館','冒 險 者 公 會','禮 拜 堂','夢 境 海 岸'][show.bg]+'　／　'+['朝聖者','艾莉諾','菲洛','薇拉','路西恩','書記','守鐘人','畫商'][show.r],'#eec48d' );txt(162,190,31,show.title==='半杯酒'?'半 杯 酒':show.title,'#fff1d2','center',162);C.globalAlpha=1}
 if(c.text){
  C.globalAlpha=E(time-start,cam==='eyes'?.28:0,cam==='eyes'?.51:.11);
  C.fillStyle=grad(C,0,305,0,439,'#0c080c00','#0c080cd6','#0b070bfc');C.fillRect(0,305,800,134);
  if(c.who){rule(265,361,76);rule(459,361,76);txt(400,367,15,c.who,c.who==='薇拉'?'#ffac91':'#f2d4aa','center',110)}
  txt(400,404,23,c.text,'#fff1db');C.globalAlpha=1
 }
 if(time<.48){C.fillStyle='rgba(9,6,9,'+(1-E(time,0,.47))+')';C.fillRect(0,0,800,450)}
}
}
