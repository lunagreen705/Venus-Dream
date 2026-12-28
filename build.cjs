'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const cwd = path.join(__dirname, 'Source');
const run = file => execFileSync(process.execPath, [file], {cwd, stdio: 'inherit'});
// Compare local team branches without making the offline build depend on Git or the network.
const {compare,print} = require('./Source/checkTeams.cjs');
try {
  console.log(print(compare(__dirname,process.argv.includes('--fetch-teams'))));
} catch (e) {
  console.warn('團隊比對未完成，繼續離線建置。'+e.message);
}
run('build.cjs');
console.log('已建置 App/game.html 與 App/editor.html');
if (process.argv.includes('--test')) {
  for (const file of fs.readdirSync(cwd).filter(f => /^test\d+\.cjs$/.test(f)).sort()) {
    console.log(file);
    run(file);
  }
}
