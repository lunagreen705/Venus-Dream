const fs=require('fs'),r=n=>fs.readFileSync(n,'utf8'),uri=f=>'data:image/png;base64,'+fs.readFileSync('../Assets/Art/'+f+'.png').toString('base64');
const pics={atlas:uri('atlas'),sprites:uri('sprites')};
const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>半杯酒　·　薇拉的試探｜維納斯之夢</title><style>
${r('theatre.css')}
*{box-sizing:border-box}body{margin:0;display:grid;min-height:100dvh;place-items:center;background:#110c0d;color:#edd8b7;font-family:"Noto Serif CJK TC","PMingLiU",serif}
.ivGate{width:min(97%,1090px);position:relative;padding:20px 0}
header,footer{display:flex;justify-content:space-between;align-items:center;gap:15px;padding:12px 4px;flex-wrap:wrap}
header{letter-spacing:.32em;font-size:17px;color:#dbb476}header b{font-size:15px;letter-spacing:.14em}
main{position:relative;border:1px solid #9a714d;overflow:hidden;box-shadow:0 16px 110px #0005}
main canvas{display:block;width:100%;height:auto}
article{position:absolute;inset:0;display:flex;align-items:start;justify-content:center;flex-direction:column;padding:6%;background:linear-gradient(95deg,#0f090bf2,#170e11ad 23%,transparent 58%);text-shadow:0 2px 4px #000}
h1{font-size:clamp(33px,6.7vw,78px);font-weight:600;letter-spacing:.18em;margin:.1em 0;line-height:1.5;color:#ffefd4}
article small{color:#f6bf8d;letter-spacing:.23em;font-size:clamp(11px,1.3vw,16px)}
article p{font-size:clamp(14px,1.7vw,19px);margin:0 0 10%;color:#f6e0c5}
.ivGate button{padding:.72em 1.5em;font-size:clamp(14px,1.5vw,17px);letter-spacing:.12em;background:#561e23;border-color:#c58956;color:#fff0d2}
footer{font-size:14px;color:#b99d85}
@media(max-width:620px){article{padding:4%}article p{margin-bottom:4%}header,header b{font-size:13px}footer{font-size:12px}header{letter-spacing:.15em}}
</style></head><body><div class="ivGate"><header>維納斯之夢<b>幻象劇場　／　第一幕</b></header><main><canvas width="1280" height="720"></canvas><article><small>渡鴉酒館・薇拉</small><h1>半杯酒</h1><p>「你躲什麼？」</p><button type="button" disabled>正在入場</button></article></main><footer><span>約 43 秒　／　結尾可選擇回答　／　不寫入存檔</span><span>空白鍵暫停　·　Esc 離場</span></footer></div><script>
${['stage','sound','player'].map(f=>r(f+'.js')).join('\n')}
const show=${r('vera.json')},urls=${JSON.stringify(pics)},btn=document.querySelector('button');
vImages(urls).then(img=>{
const canvas=document.querySelector('canvas');
const poster=structuredClone(show);poster.shots[4].text='';poster.shots[4].pan=-103;
theatre(canvas,vLayer,...img,poster)(10.87);
btn.disabled=false;btn.textContent='▶　開始試演';
btn.onclick=()=>vPlayer(show,urls,{answers:vAnswers,done:why=>{btn.textContent=why==='error'?'重新載入':'▶　再看一次'}})
}).catch(e=>btn.textContent=e.message);
</script></body></html>`;
fs.mkdirSync('../Examples',{recursive:true});
fs.writeFileSync('../Examples/Vera.html',html)
