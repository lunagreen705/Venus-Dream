'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const cwd = path.join(__dirname, 'Source');
const run = file => execFileSync(process.execPath, [file], {cwd, stdio: 'inherit'});
run('build.cjs');
console.log('已建置 App/game.html 與 App/editor.html');
if (process.argv.includes('--test')) {
  for (const file of fs.readdirSync(cwd).filter(f => /^test\d+\.cjs$/.test(f)).sort()) {
    console.log(file);
    run(file);
  }
}
