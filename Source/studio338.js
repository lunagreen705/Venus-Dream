// Author view only. Never included with the playable chapter.
function upperAudit338(project){
 const out=audit350(project);
 const baseline={pol:15,des:70,rep:5,rel:35,fai:72,eth:55};
 const current=project.rules337?.base??edition335.rules337.base;
 for(const [id,base] of Object.entries(baseline)){
  if(current[id]!==base)out.push((V.hidden[id]||id)+'　目前 '+(current[id]??'未設定')+'，下冊 v6 的起始值為 '+base+'。');
 }
 const prices={bread:2,z2_tea:2,oil:5,leather:8,brooch:8,axe:12,mail:16};
 for(const [id,base] of Object.entries(prices)){
  const row=project.wares.find(x=>x.id===id);
  if(!row){out.push(id+'　專案未收錄此品項。');continue}
  if(row.price!==base)out.push(row.name+'　目前 '+row.price+' G，附錄 04 的基價為 '+base+' G。')
 }
 for(const x of project.foes){
  if(x.origin338==='returned'&&x.talk>0)out.push(x.name+'　失控還屍者仍有交涉檢定，若能應答請確認分類。');
  if(x.look==='goblin'&&!['person','spirit'].includes(x.origin338))out.push(x.name+'　請確認非人敵人是否誤用守鐘人外觀。');
  if(Object.hasOwn(originalOrigins338,x.id)&&originalOrigins338[x.id]!==x.origin338)out.push(x.name+'　原作歸類為'+origins338[originalOrigins338[x.id]]+'。')
 }
 const scan=(context,x)=>{
  if(typeof x==='string'&&/[零一二三四五六七八九十百千兩\d]+\s*枚?金幣/.test(x))out.push(context+'　出現以金幣計價的台詞，請確認每枚是否確實為 20 G。');
  else if(x&&typeof x==='object')for(const v of Object.values(x))scan(context,v)
 };
 for(const x of project.patches)scan('原作 '+x.id,x);
 for(const x of project.events)scan('事件 '+x.title,x);
 return [...new Set(out)]
}
function upperPanel338(){
 const a=upperAudit338(p);
 const cells=[
 ['西北','鋼鐵山脈','黑鐵山脈聯邦'],['正北','北境永夜','北境魔王領'],['東北','無主邊境','自由邊境同盟'],
 ['正西','神聖西境與舊帝國','光明教廷直轄領、奧雷利亞帝國'],['中央','中央諸國','拉特爾王國'],['正東','東方大森林','艾爾維恩精靈王庭'],
 ['西南','緋月與西赤土','緋月公國'],['正南','南方黃金海','維斯塔商業共和國、潮汐諸城'],['東南','赤土荒原','赫爾加草原汗國、索爾曼蘇丹國']
 ];
 const audit=a.length?a.map(t=>'<p>◇ '+esc(t)+'</p>').join(''):'<p>本次抽查未見差異。範圍含起始值、人格門檻、跑商、洛茵、米洛、七項商品基價、原作敵人分類、還屍者交涉、守鐘人外觀和自訂事件／原作修改中的金幣字樣。</p>';
 const grid='<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">'+cells.map(([d,n,t],i)=>'<section style="border:1px solid #80705288;border-radius:6px;padding:9px;background:'+(i===4?'#bf9a4926':'#8881')+'"><small>'+d+'</small><br><strong>'+n+'</strong><br>'+t+'</section>').join('')+'</div>';
 show('三冊設定與第一章專案核對',
 '<p>作者查閱用，含後續劇透。原稿收在 Canon 資料夾。此頁只讀，提醒不會更改專案。</p>'+
 '<p><b>上冊 v9</b>　世界與編年。附錄 04 見第 54 頁，深層世界檔案見第 55–67 頁，總索引見第 68 頁。<br>'+
 '<b>中冊 v6</b>　人物與關係。依 001、009 與五位旅伴各自知情範圍核對台詞。第一章保留無名女子的遮面與姓名留白，洛茵的墨跡在左掌。<br>'+
 '<b>下冊 v6</b>　第一章規則、物證、三日排程與後續系統。第 5 頁列六項起始值。每格主行動另附一次街巷短時。</p>'+
 '<p>核對場景時，依序看表層體制、中層血肉、底層密史與核心微光。美術清單的建議製作欄只列提案。</p><h3>目前專案　·　'+a.length+' 項提醒</h3>'+audit+
 canonPanel350()+
 '<h3>第一章實裝規則</h3><p>敘事巡禮採下冊第 51 頁。生命 55%、傷害 60%、頭目破勢 −1、開場奧義至少 50%。布卷、海鹽、烏賊墨各限購一份，單日合計跑商淨利上限 4 G。米洛只在 11–13 日暮色敲門。渡夢人與守夢六年記憶各自觸發。</p>'+
 '<h3>王都帳簿　·　742 年</h3><p>'+currency338+' 兩枚銅子的委託不扣 G。無面銅幣另列為信物。</p><p>洛茵守夢一晚 2 G。權貴出十倍，即 20 G（一枚金索利都）。她拒絕插隊，已退回金幣。渡口票款 4 G。公會一般結案 12 G，交存姓名副本共 16 G，稽核員印信封存共 18 G。檐下妖精收購雨天依上冊 v9 第 54 頁給付 100 G。商店折扣、缺貨加價與基準價分開核對。</p>'+
 '<h3>三條施法來源　·　附錄 03</h3><p>奧術取巨神殘骨餘溫或潮間帶魂沫，過用侵蝕感官。藥墨與顯影留下指節蝕疤和畏光。</p><p>淨化派與裁判庭預支本名帳本。慈悲派、洛茵和渡夢人引動守夜與記掛的餘溫，代價落在體溫、睡眠與心血。</p><p>禁忌煉金提純魂鹽、魂沫或記憶碎片。醒夢露過量可能引起夢醒倒錯。陶偶每 5 至 30 年需更換記憶陶片。</p>'+
 '<h3>敵人與證人</h3><p>四類異常生態為失控還屍者、畸變獸、造物、無名殘響。另列有理智的當事人與能應答的亡者。守鐘人有親人與證詞。切勿把哥布林、北境魔族或仍有自我的還屍者當成可反覆討伐的目標。</p>'+
 '<h3>九宮方位　·　附錄 04</h3>'+grid+
 '<p>王都往灰堰村 40–50 日，商隊 15 G，護衛免票。急騎返王都 18 日。聯軍北進 35 日，無籍雪線至冰宮 12 日。維斯塔沿大河北上放貸，另繞西海岸向北境走私冬鹽和黑麥。</p>'+
 '<h3>伏筆保管　·　第一章只留收執聯</h3><p>赤鱗舊債續登留下 C3_ClaimReceipt，王室買斷留下 C3_ClaimBoughtOut。第三部追索吞併舊帳，第四部冰宮憑收執聯和平解封或另走隱藏戰。第一章不可說出欠客姓名、血契或藏屍位置。</p>'+
 '<p>第三部另有夢中婚姻教團、血婚祭壇和老王斷藥後的七日冰室。薇拉失聯、主角持幣、無籍夜集優先送信三者分開。主角賣出名單不會抹掉地下網絡。</p>');
 bindArc350()
}
