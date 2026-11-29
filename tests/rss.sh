#!/bin/bash
# sample total RSS (MB) of headless chrome processes while a page loads: prints the peak and a timeline
url="$1"; out=/tmp/rss_$$.txt; : > $out
node -e "
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({...devices['Pixel 7 landscape'],deviceScaleFactor:1});const p=await ctx.newPage();
await p.goto('$url',{waitUntil:'commit',timeout:60000});await p.waitForFunction(()=>window.__wcStarted,null,{timeout:400000,polling:2000});console.log('started');
await p.waitForTimeout(60000);console.log('done');await b.close()})();" &
NP=$!; t=0
while kill -0 $NP 2>/dev/null; do m=$(ps -eo rss,args | awk '/type=renderer/ {r+=$1} /type=gpu/ {g+=$1} END {print int(r/1024)"r/"int(g/1024)"g"}'); echo "$t $m" >> $out; sleep 2; t=$((t+2)); done
cat $out | tr "\n" " "; echo; awk 'NR%10==1' $out | tr '\n' ' '; echo
