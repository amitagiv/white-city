#!/usr/bin/env python3
"""Portable build for White City (replaces the old mk.sh).

Usage:  python build_all.py            (from the repo root, any OS)
Output: dist/index.html  -> production page (three.js from CDN) — this is what gets published
        www/index.html   -> local test page (uses www/three.min.js), served by serve.py
Then runs `node --check` on the main game script if node is installed.
"""
import os, sys, shutil, subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
DIST = os.path.join(ROOT, 'dist')
WWW = os.path.join(ROOT, 'www')
CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'

# Order matters: each patcher edits index.html/test.html in place and asserts its anchors.
STEPS = ['build.py', 'build3.py', 'build4.py', 'build5.py', 'build6.py', 'build7.py',
         'build8.py', 'build9.py', 'build10.py', 'build11.py', 'skywater.py', 'build12.py',
         'build13.py', 'build14.py', 'build15.py', 'build16.py', 'build17.py', 'build18.py',
         'build19.py', 'build20.py', 'build21.py', 'build22.py', 'build23.py', 'build24.py', 'build25.py', 'build26.py', 'build27.py', 'build28.py', 'build29.py', 'build30.py', 'build31.py', 'build32.py', 'build33.py', 'build34.py', 'build35.py', 'build36.py', 'build37.py', 'build38.py', 'build39.py', 'build40.py', 'build41.py', 'build42.py', 'build43.py', 'build44.py', 'build45.py', 'build46.py', 'build47.py', 'build48.py','build49.py','build50.py','build51.py','build52.py','build53.py','build54.py','build55.py','build56.py','build57.py','build58.py', 'build59.py', 'build60.py', 'build61.py', 'build62.py', 'build63.py', 'build64.py', 'build65.py', 'build66.py', 'build67.py', 'build68.py', 'build69.py', 'build70.py', 'build71.py', 'build72.py', 'build73.py', 'build74.py', 'build75.py', 'build76.py', 'build77.py', 'build78.py', 'build79.py', 'build80.py', 'build81.py', 'build82.py', 'build83.py', 'build84.py', 'build85.py','build86.py','build87.py','build88.py','build89.py','build90.py','build91.py','build92.py','build93.py','build94.py']


def main():
    os.makedirs(DIST, exist_ok=True)
    os.chdir(SRC)
    shutil.copy('index_v1.html', 'index.html')
    shutil.copy('test_v1.html', 'test.html')
    for st in STEPS:
        args = [sys.executable, st] + ([] if st == 'build.py' else ['index.html', 'test.html'])
        # PYTHONUTF8 so open() reads the Hebrew sources correctly on Windows (default cp1252 would break)
        r = subprocess.run(args, stdout=subprocess.DEVNULL, env=dict(os.environ, PYTHONUTF8='1'))
        if r.returncode:
            sys.exit('BUILD FAILED at ' + st)
    t = open('test.html', encoding='utf-8').read()
    open(os.path.join(WWW, 'index.html'), 'w', encoding='utf-8').write(t.replace(CDN, 'three.min.js'))
    s = open('index.html', encoding='utf-8').read()
    open(os.path.join(DIST, 'index.html'), 'w', encoding='utf-8').write(s)
    i = s.index('use strict'); a = s.rindex('<script>', 0, i) + 8; j = s.index('</script>', i)
    chk = os.path.join(DIST, '_check.js')
    open(chk, 'w', encoding='utf-8').write(s[a:j])
    if shutil.which('node'):
        r = subprocess.run(['node', '--check', chk])
        if r.returncode:
            sys.exit('SYNTAX ERROR in built script (see above)')
    os.remove('index.html'); os.remove('test.html')
    print('BUILD OK  ->  dist/index.html (%d KB), www/index.html' % (len(s) // 1024))


if __name__ == '__main__':
    main()
