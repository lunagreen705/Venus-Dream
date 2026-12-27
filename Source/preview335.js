// Keep the sandbox isolated. Only the small loader goes into the iframe attribute.
// A transferred buffer carries the generated, self-contained page and its local assets.
function openPreview335(frame,output){
 const bytes=new TextEncoder().encode(output);
 frame.addEventListener('load',()=>{
  if(frame.isConnected)frame.contentWindow.postMessage({venusPreview335:bytes.buffer},'*',[bytes.buffer])
 },{once:true});
 frame.srcdoc='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><body style="background:#151318;color:#f2ddbc">載入試玩場景…<script>'+
  'addEventListener("message",function show(e){if(e.source!==parent||!(e.data?.venusPreview335 instanceof ArrayBuffer))return;removeEventListener("message",show);'+
  'const page=new TextDecoder().decode(e.data.venusPreview335);document.open();document.write(page);document.close()})<\/script></body></html>'
}
