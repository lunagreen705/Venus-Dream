function vSounds(show){
const track=vTrack(show);
let r=24000,B=new Float32Array(Math.ceil(r*track.total)),seed=3431,R=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1),sin=Math.sin;
function hit(t,d,g,f,n,b=1){
let lo=0,rum=0,p=0;
for(let i=0;i<r*d;i++){
 let s=i/r,u=s/d,at=Math.round(t*r)+i;
 lo+=(R()-lo)*b;rum+=(lo-rum)*.078;
 p+=6.28*f*(1-.25*u)/r;
 if(at>=0&&at<B.length)B[at]+=g*Math.min(1,i/48)*Math.exp(-u*5)*((1-n)*sin(p)+n*(lo-rum)*1.75+rum*.5)
}}
function shoe(t,g){hit(t,.26,g,106,.35,.26);hit(t+.056,.15,g*.68,221,.72,.57);hit(t-.092,.185,g*.14,1,1,.63);hit(t+.085,.4,g*.11,122,.52,.29)}
function ring(t,g=1,F=1733){
 for(let [a,l] of [[1,.52],[1.57,.38],[2.91,.16],[3.7,.22]]){
 for(let i=0;i<r*l;i++){let j=Math.round(t*r)+i;if(j>=0&&j<B.length)B[j]+=.066*g/a*Math.exp(-7*i/(l*r))*Math.min(1,i/13)*sin(i*6.283*a*F/r)}
 }}
function cloth(t,n=13,g=1){for(let i=0;i<n;i++)hit(t+i*.022,.26,.026*g*sin(i*3.14159/n),20,1,.33)}
let m=0,j=0;
for(let i=0;i<B.length;i++){m+=(R()-m)*.044;j+=(m-j)*.017;B[i]+=(m-j)*.079+j*.17;if(R()>.99935)hit(i/r,.06,.014+.012*R(),416,.89)}
for(const {start:t,d,c} of track.list){
 const q=u=>t+d*u;
 switch(c.sound){
 case 'step':for(let i=0;i<7;i++)shoe(q(.292+.116*i),.13+i*.023);break;
 case 'glass':ring(q(.43),.52,1367);break;
 case 'rush':for(let i=0;i<3;i++)shoe(q(.125+i*.134),.26);shoe(q(.72),.30);shoe(q(.885),.19);cloth(q(.75));break;
 case 'cloth':cloth(q(.2));break;
 case 'boots':cloth(q(.46));shoe(q(.61),.24);shoe(q(.85),.2);break;
 case 'seat':cloth(q(.06),35,2.6);hit(q(.42),.64,.16,118,.6,.25);hit(q(.48),.49,.09,330,.25,.5);hit(q(.59),.42,.28,87,.32,.27);cloth(q(.66),20,1.5);ring(q(.92),.54,975);break;
 case 'sip':ring(q(.08),1.1,1260);for(let j=0;j<15;j++)hit(q(.25+j*.025),.118,.038,470+R()*230,.37,.29);hit(q(.62),.27,.09,208,.44,.17);break;
 case 'put':hit(q(.32),.28,.3,148,.5,.34);ring(q(.323),1.55,1250);break;
 case 'coin':cloth(q(.01));ring(q(.025),1.65,2147);for(let i of [.006,.165,.32]){hit(q(i),.12,.16,377,.6);ring(q(i),1.5,1999)}
 for(let j=0;j<13;j++)hit(q(.32+j*.05),.13,.039,1288,.82,.8);break;
 case 'rim':ring(q(.21),.55,2163);break;
 case 'fall':for(let i=0;i<15;i++){let tm=q(1-(1-i/15)**1.52);hit(tm,.16,.1,469,.56);ring(tm,.65,1940)}break;
 case 'slap':B.fill(0,Math.floor(t*r),Math.floor(q(1)*r));hit(t,.45,.59,72,.21,.4);hit(t,.16,.38,146,.79,.69);hit(t+.024,.25,.18,285,.64,.5);break
 }}
for(let i=0;i<B.length;i++)B[i]=Math.tanh(B[i]*1.53)*Math.min(1,i/r*25,(B.length-i)/r*5);
return B
}
