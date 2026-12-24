// The admin passcode as a salted hash. Run it in your own terminal: node tools/admin/hash.mjs
// The code is typed hidden, is never printed or saved; the printed line goes into src/ext/adminkey.js (ADMKEY='...').
import {pbkdf2Sync,randomBytes} from 'crypto';import readline from 'readline';
const ask=q=>new Promise(r=>{const i=readline.createInterface({input:process.stdin,output:process.stdout,terminal:true});i._writeToOutput=()=>{};process.stdout.write(q);i.question('',a=>{i.close();console.log();r(a)})});
if(!process.stdin.isTTY){console.error('Run this in a terminal.');process.exit(1)}
const a=await ask('Passcode (10 characters or more): '),b=await ask('Again: ');
if(a!==b){console.error('Not the same twice.');process.exit(1)}if(a.length<10){console.error('Too short.');process.exit(1)}
const N=600000,s=randomBytes(16);console.log('WCADM1.'+N+'.'+s.toString('hex')+'.'+pbkdf2Sync(a.normalize('NFC'),s,N,32,'sha256').toString('hex'));
