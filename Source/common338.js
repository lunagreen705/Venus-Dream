// Upper volume v9, appendices 03 and 04. This small dictionary is shared by
// the studio, playtest, exported game and desktop build. No future plot text here.
const money338={unit:'銀格羅申',copper:10,gold:20,caravan:15,report:12,copy:16,audit:18,rain:100};
const currency338='1 G ＝ 1 枚王都標準銀格羅申 ＝ '+money338.copper+' 銅子。1 枚金索利都 ＝ '+money338.gold+' G。';
const origins338={
 person:'有理智的當事人',spirit:'保有意識的亡者',
 returned:'735 年失控還屍者',beast:'巨神殘骸畸變獸',
 craft:'失控造物或演訓機關',echo:'潮間帶無名殘響'
};
const originalOrigins338={bell:'person',siege337:'person',drill:'craft',red337:'returned',z2_bell:'spirit',ferry:'spirit'};
const crestNames338={mine338:'廢礦・裂盔',patrol338:'渡口・鈴竿',dummy338:'校場・劍偶',boat338:'船夫・河燈',guard338:'先鋒營・紅蠟白盾'};
const originalLooks338={red337:['goblin','mine338'],z2_bell:['goblin','patrol338'],drill:['clerk','dummy338'],ferry:['clerk','boat338'],siege337:['elin','guard338']};
function normalizeFoes338(rows){
 for(const o of rows){
  if(o.origin338!=null)continue;
  const pair=Object.hasOwn(originalLooks338,o.id)&&originalLooks338[o.id];
  if(pair&&o.look===pair[0])o.look=pair[1];
  o.origin338=Object.hasOwn(originalOrigins338,o.id)?originalOrigins338[o.id]:'person'
 }
}
function badge338(id,studio=false){
 const title=crestNames338[id],gold='#d7b77a',ivory='#e2dac0',ink='#171d23';
 // Portrait-size woodcut insignia for encounters without a dedicated portrait.
 const motifs={
  mine338:'<path d="M18 25 80 115M83 25 21 115" stroke="#987451" stroke-width="6"/><path d="M11 46Q27 10 57 19L34 29ZM88 46Q73 10 43 19L66 29Z" fill="#b3a78e"/><path d="M22 65Q23 31 50 30Q77 31 78 65L85 73H15Z" fill="#768287"/><path d="M24 74V98L38 110V78H62V110L76 98V74Z" fill="#a49b86"/><path d="M46 31 56 45 46 52 54 66M20 65H80" stroke="#211f22" fill="none" stroke-width="4"/><path d="M38 86 47 90M62 86 53 90" stroke="#ec9767" stroke-width="4"/>',
  patrol338:'<path d="M50 14V112M20 32 80 24M24 32V50M73 25V62" stroke-width="4"/><path d="M13 68Q17 61 17 54Q24 40 31 54Q31 61 35 68ZM62 80Q66 73 66 66Q73 52 80 66Q80 73 84 80Z" fill="#b99154"/><circle cx="24" cy="72" r="3"/><circle cx="73" cy="84" r="3"/><path d="M12 96Q21 90 31 96T50 96T69 96T88 96M23 106Q33 100 43 106T63 106T78 106" stroke="#9ab7b8" fill="none"/>',
  dummy338:'<path d="M14 29 82 103M86 29 18 103" stroke="#aa8260" stroke-width="7"/><circle cx="50" cy="65" r="34" fill="#76523c"/><circle cx="50" cy="65" r="29" stroke-width="3" stroke-dasharray="5 5" fill="none"/><path d="M34 48Q50 35 66 48L64 76 50 88 36 76Z" fill="#d7b382"/><path d="M38 55 47 59M62 55 53 59M48 66H52M44 74H56" stroke="#3b2e29" stroke-width="3" fill="none"/><path d="M51 44 47 51 51 53" stroke="#82513e" fill="none"/>',
  boat338:'<path d="M15 87Q50 96 85 80L68 102H32Z" fill="#8e6e50"/><path d="M12 110Q21 104 31 110T50 110T69 110T88 110M14 23 85 109" fill="none" stroke="#879897"/><path d="M35 40Q50 8 65 40M26 48H74L69 77H31ZM22 48 50 29 78 48Z" fill="#695640"/><path d="M37 53H63V72H37Z" fill="#eec584"/><path d="M45 53V72M55 53V72" stroke="#5f5140"/>',
  guard338:'<path d="M13 24H87V67Q86 97 50 115Q14 97 13 67Z" fill="#91a3ba" stroke="#394253"/><path d="M19 30H81V66Q80 93 50 108Q20 93 19 66Z" fill="#ebe9dd" stroke="#d9dedd"/><path d="M22 32L79 82 74 91 17 40Z" fill="#821e29" stroke="#5e1b21"/><path d="M24 35L72 79" stroke="#bb5140"/><path d="M33 49V56M62 74V82" stroke="#862127" stroke-width="4"/>'
 };
 return '<div class="'+(studio?'sprite':'pixel')+' crest338" style="background:none;display:grid;place-items:center" data-crest="'+id+'"><svg viewBox="0 0 100 148" width="100%" height="100%" role="img" aria-label="'+title+'" style="max-height:100%;overflow:visible;filter:drop-shadow(0 5px 8px #0009)"><path d="M4 18 50 3 96 18V95L50 140 4 95Z" fill="'+ink+'" stroke="'+gold+'" stroke-width="2"/><path d="M9 22 50 9 91 22V93L50 132 9 93Z" stroke="#92734e" fill="none" stroke-dasharray="2 3"/><g fill="'+ivory+'" stroke="'+gold+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+motifs[id]+'</g><path d="M50 119 54 123 50 127 46 123Z" fill="'+gold+'"/></svg></div>'
}
