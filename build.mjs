#!/usr/bin/env node
// White City build (v106+). No dependencies: Node 18+ only.
//
//   node build.mjs            build dist/index.html (production) + www/index.html (test hooks), syntax-check
//   node build.mjs --dev      build, serve www/ on :8080, rebuild + live-reload the browser on every src/ change
//   node build.mjs --check    build in memory and syntax-check only (writes nothing)
//
// Source = src/page.html. Directives (all are JS/CSS comments, so every source file stays valid on its own):
//   /*@include src/path.js*/          paste that file here (recursive, path from the repo root)
//   /*@base64 src/ext/tex/x.png*/     paste the file as base64
//   /*@if test*/A/*@else*/B/*@endif*/ A in the test build (www/), B in production (dist/); @else part optional
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const INC = /\/\*@include ([^*]+?)\*\//g, B64 = /\/\*@base64 ([^*]+?)\*\//g;
const COND = /\/\*@if (\w+)\*\/([\s\S]*?)(?:\/\*@else\*\/([\s\S]*?))?\/\*@endif\*\//g;

function expand(p, stack = [], used = new Set()) {
  if (stack.includes(p)) throw new Error('include cycle: ' + [...stack, p].join(' -> '));
  used.add(p);
  return rd(p)
    .replace(INC, (_, q) => expand(q.trim(), [...stack, p], used))
    .replace(B64, (_, q) => (used.add(q.trim()), fs.readFileSync(path.join(ROOT, q.trim())).toString('base64')));
}
const flags = t => ({ test: t });
const resolve = (s, f) => s.replace(COND, (_, k, a, b) => (f[k] ? a : (b || '')));

export function build({ write = true } = {}) {
  const t0 = Date.now(), used = new Set();
  const src = expand('src/page.html', [], used);
  const prod = resolve(src, flags(false)), test = resolve(src, flags(true));
  // syntax check of the main game script (one IIFE: "(function(){'use strict'; ... })();")
  const i = prod.indexOf("(function(){'use strict';if(!window.THREE)return;"), j = prod.indexOf('</script>', i);
  if (i < 0 || j < 0) throw new Error('main script not found');
  for (const [name, s] of [['prod', prod], ['test', test]]) {
    const a = s.indexOf("(function(){'use strict';if(!window.THREE)return;"), b = s.indexOf('</script>', a);
    const chk = path.join(ROOT, 'dist', `_check_${name}.js`);
    fs.mkdirSync(path.dirname(chk), { recursive: true });
    fs.writeFileSync(chk, s.slice(a, b));
    try { execFileSync(process.execPath, ['--check', chk], { stdio: 'pipe' }); }
    catch (e) { throw new Error(`SYNTAX ERROR (${name} build):\n` + String(e.stderr).slice(0, 2000)); }
    finally { fs.rmSync(chk, { force: true }); }
  }
  if (write) {
    fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'dist/index.html'), prod);
    fs.writeFileSync(path.join(ROOT, 'www/index.html'), test);
  }
  return { ms: Date.now() - t0, kb: prod.length >> 10, files: used.size };
}

function dev(port = 8080) {
  const clients = new Set();
  let timer = null, last = '';
  const rebuild = () => {
    try { const r = build(); last = ''; console.log(`rebuilt in ${r.ms} ms (${r.files} files)`); for (const c of clients) c.write('data: reload\n\n'); }
    catch (e) { last = String(e.message); console.error(last); for (const c of clients) c.write('data: ' + JSON.stringify(last) + '\n\n'); }
  };
  fs.watch(path.join(ROOT, 'src'), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 150); });
  const LR = `<script>(()=>{const e=new EventSource('/__lr');e.onmessage=m=>{if(m.data==='reload')location.reload();else console.error('BUILD',JSON.parse(m.data))}})()</script>`;
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
    '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
  http.createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/__lr') { s.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); clients.add(s); q.on('close', () => clients.delete(s)); return; }
    const f = path.join(ROOT, 'www', path.normalize(u === '/' ? '/index.html' : u));
    if (!f.startsWith(path.join(ROOT, 'www'))) { s.writeHead(403); return s.end(); }
    fs.readFile(f, (err, d) => {
      if (err) { s.writeHead(404); return s.end('not found'); }
      const ext = path.extname(f);
      if (ext === '.html' && f.endsWith('index.html')) d = Buffer.from(d.toString().replace('</body>', LR + '</body>'));
      s.writeHead(200, { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(d);
    });
  }).listen(port, () => console.log(`dev server: http://localhost:${port}/index.html#test  (live reload on src/ changes)`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  try {
    const r = build({ write: !a.includes('--check') });
    console.log(`BUILD OK  ->  dist/index.html (${r.kb} KB), www/index.html  [${r.files} source files, ${r.ms} ms]`);
    if (a.includes('--dev')) dev(+(a[a.indexOf('--port') + 1]) || 8080);
  } catch (e) { console.error(e.message); process.exit(1); }
}
