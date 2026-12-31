'use strict';
// Read only Git metadata and versioned project files. Fetch is explicit and never merges.
const {spawnSync} = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const teams = {A:'team-a/west-art', B:'team-b/continuity', main:'main'};
const baseline = 'handoff/teams-370';
const interesting = /^(?:Source\/|Content\/|Assets\/|Canon\/|Guide\/|Project\/project\.json$|Ports\/|build\.cjs$)/;
const areas = [
  ['A1 廢礦與排水渠', /(?:bg|fx)_(mine|canal)\.|test374\.cjs/],
  ['A3 酒館、施粥棚、碼頭與公會', /bg_(loft|room|kitchen|wharf|archive)\./],
  ['A4 聲音', /^Assets\/Audio\/|\/(?:ambience|sound|feedback340|choices341)\.js$/],
  ['B1/B2 密信與六證', /\/(?:StoryReview\.md|test372\.cjs)$/],
  ['B3 戰鬥與終局', /\/(?:encounters|routes|canon336)\.js$|^Content\/rules\//],
  ['共同檔案', /^(?:Source\/(?:campaign\.js|core\.js|save\.js|build\.cjs)|Content\/story\/journey\.json|Project\/project\.json|build\.cjs)$/]
];
function cmd(cwd, ...args) {
  const r = spawnSync('git', args, {cwd, encoding:'utf8', timeout:30000,
    env:{...process.env, GIT_TERMINAL_PROMPT:'0', GIT_OPTIONAL_LOCKS:'0'}, maxBuffer:16*1024*1024});
  return r.status === 0 ? r.stdout : null;
}
function compare(cwd, refresh=false) {
  const git = (...args) => cmd(cwd, ...args);
  const warnings = [], work = {}, overlap = [], identical = [], copies = [], pending = [];
  const report = {source:refresh?'fetch':'cache',warnings,work,overlap,identical,copies,pending};
  const oid = ref => git('rev-parse','--verify','--quiet',ref+'^{commit}')?.trim();
  if (!oid('HEAD')) {warnings.push('缺少 Git 或提交，無法比對團隊。');return report}
  if (refresh) {
    const refs = [baseline,...Object.values(teams)].map(b => 'refs/heads/'+b+':refs/remotes/origin/'+b);
    if (git('fetch','--atomic','--no-tags','--no-recurse-submodules','origin',...refs) === null) {
      report.source='stale';
      warnings.push('無法更新 origin，以下只用現存參照。請核對分支、網路或權限。');
    }
  }
  const ref = b => oid('refs/remotes/origin/'+b);
  const local = b => oid('refs/heads/'+b);
  const anchor = ref(baseline) || local(baseline);
  if (!anchor) {warnings.push('缺少共同起點 '+baseline+'，無法判定重複工作。');return report}
  report.anchor=anchor;
  const snapshot = rev => {
    const out=git('ls-tree','-rz',rev);
    if (out===null) throw Error('無法讀取版本檔案');
    const files=new Map();
    for(const line of out.split('\0').filter(Boolean)){
      const i=line.indexOf('\t'), key=line.slice(i+1);
      if(interesting.test(key))files.set(key,line.slice(0,i));
    }
    return files;
  };
  const origin=snapshot(anchor), versions={};
  const status=(f,files)=>files.get(f)??'deleted';
  for(const [id,b] of Object.entries(teams)){
    const here=local(b),remote=ref(b);
    if(!remote)warnings.push('無 '+b+' 的遠端追蹤資料。');
    if(!here&&!remote)continue;
    const variants=[];
    if(remote)variants.push([id,remote]);
    if(here!==remote&&here){
      if(!remote)variants.push([id,here]);
      else if(git('merge-base','--is-ancestor',remote,here)!==null)variants[0][1]=here;
      else if(git('merge-base','--is-ancestor',here,remote)===null){
        warnings.push(b+' 本機與遠端分歧，分開列出。');
        variants.push([id+'(local)',here]);
      }
    }
    for(const [key,sha] of variants){
      if(git('merge-base','--is-ancestor',anchor,sha)===null){
        warnings.push(key+' 無法確認共同起點。請檢查分支或補齊歷史。');continue;
      }
      const files=snapshot(sha);
      const changed=[...new Set([...files.keys(),...origin.keys()])].filter(f=>status(f,files)!==status(f,origin)).sort();
      const touched=areas.filter(([,re])=>changed.some(f=>re.test(f))).map(([name])=>name);
      // Check concrete production evidence, including work that already landed on main.
      const evidence=[];
      const readVersion = file => files.has(file) ? git('show',sha+':'+file) : null;
      const raw = readVersion('Content/story/journey.json');
      if(raw) {
        try {
          const journey = JSON.parse(raw);
          const guide = readVersion('Guide/美術清單_430筆.txt') || '';
          for (const [task,site] of [['L015','mine'],['L016','canal'],['L017','loft'],['L018','room'],
              ['L019','kitchen'],['L020','wharf'],['L021','archive']]) {
            const asset = 'bg_'+site;
            const pic = files.has('Assets/Art/'+asset+'.png');
            if(['mine','canal'].includes(site)&&files.has('Assets/Audio/fx_'+site+'.wav'))evidence.push(task+' 有環境音檔');
            const index = Object.hasOwn(journey.backgrounds || {},site) && journey.art?.includes(asset);
            const listed = guide.split('\n').some(line=>line.startsWith(task+'　') && line.trimEnd().endsWith('　原圖'));
            if(pic || index || listed) evidence.push(task+' '+(pic?'有圖':'缺圖')+'／'+(index?'已索引':'待索引')+'／'+(listed?'清單原圖':'待核清單'));
          }
        } catch {warnings.push(key+' 旅程索引無法判讀。')}
      }
      for(const f of ['Guide/StoryReview.md','Source/test372.cjs','Guide/ArtReview.md','Source/test374.cjs']){
        if(files.has(f))evidence.push('已有 '+f);
      }
      work[key]={sha,remote,local:here,changed,touched,evidence};
      versions[key]=files;
    }
  }
  const owners=Object.keys(work);
  for(let i=0;i<owners.length;i++)for(const a of owners.slice(i+1)){
    const b=owners[i], left=versions[b],right=versions[a];
    const relevant=new Set(work[b].changed);
    const seen=new Map();
    for(const f of relevant)if(left.has(f)&&/^Assets\//.test(f))seen.set(left.get(f),f);
    for(const f of work[a].changed){
      if(relevant.has(f)){
        const same=status(f,left)===status(f,right);
        (same?identical:overlap).push({teams:[b,a],file:f});
      }
      const match=seen.get(right.get(f));
      if(match&&match!==f&&/^Assets\//.test(f))copies.push({teams:[b,a],files:[match,f]});
    }
  }
  const trees=git('worktree','list','--porcelain','-z');
  if(trees===null)warnings.push('無法檢查工作目錄。');
  const dirty={};
  for(const block of (trees||'').split('\0\0')){
    const fields=block.split('\0'), loc=fields[0].slice(9);
    const branch=fields.find(f=>f.startsWith('branch refs/heads/'))?.slice(18);
    const id=Object.keys(teams).find(k=>teams[k]===branch);
    if(!id)continue;
    const diff=cmd(loc,'diff','--no-ext-diff','--no-renames','--name-only','-z','HEAD');
    const extra=cmd(loc,'ls-files','--others','--exclude-standard','-z');
    if(diff===null||extra===null){warnings.push('無法檢查 '+id+' 的未提交檔案。');continue}
    dirty[id]=[...new Set((diff+extra).split('\0').filter(f=>interesting.test(f)))];
  }
  for(const [id,files] of Object.entries(dirty))for(const file of files){
    const other=[...new Set([...owners,...Object.keys(dirty)])].filter(k=>k.split('(')[0]!==id &&
      (dirty[k]?.includes(file)||work[k]?.changed.includes(file)));
    pending.push({id,file,other});
  }
  return report;
}
function print(r){
  const out=['[兩隊比對] '+(r.source==='fetch'?'已更新遠端':'本機可見版本')+'　起點 '+(r.anchor?.slice(0,8)||'未知')];
  for(const s of r.warnings)out.push('注意　'+s);
  for(const [id,row] of Object.entries(r.work)){
    out.push(id+' '+row.sha.slice(0,8)+'　變動 '+row.changed.length+' 件 '+row.touched.join('、'));
    if(row.local&&row.remote&&row.local!==row.remote)out.push('  本機 '+row.local.slice(0,8)+' 與遠端 '+row.remote.slice(0,8)+' 不同');
    if(row.evidence.length)out.push('  先查已有成果　'+row.evidence.join('、'));
    if(row.changed.length)out.push('  '+row.changed.join('、'));
  }
  for(const [kind,items] of [['同檔同內容',r.identical],['同檔有差異，請複核',r.overlap],['相同素材另存',r.copies]])
    for(const item of items)out.push(kind+'　'+item.teams.join('/')+'　'+(item.file||item.files.join(' ↔ ')));
  for(const p of r.pending)out.push('未提交　'+p.id+' '+p.file+(p.other.length?'　也涉及 '+p.other.join('/'):''));
  if(!r.warnings.length&&!r.overlap.length&&!r.pending.some(p=>p.other.length))out.push('已比對的檔案沒有待協調的同路徑差異。');
  return out.join('\n');
}
module.exports={compare,print};
if(require.main===module){
  const args=process.argv.slice(2);
  try {
    const result=compare(root,args.includes('--fetch'));
    console.log(args.includes('--json')?JSON.stringify(result,null,2):print(result));
    if(args.includes('--fetch') && result.warnings.length)process.exitCode=2;
  } catch(e) {console.warn('無法完成兩隊比對。'+e.message);process.exitCode=2}
}
