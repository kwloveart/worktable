#!/usr/bin/env python3
"""모든 화면을 PC · 폰 크기로 열어 오류 · 옆 넘침 · 빈 화면이 없는지 본다.  python3 화면.py <작업대 폴더> <1280|390>"""
import sys, os
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '도구'))
from chrome import Chrome
from urllib.parse import quote
base, w = os.path.abspath(sys.argv[1]), int(sys.argv[2]); bad = n = 0
with Chrome() as c:
    c.cmd('Page.addScriptToEvaluateOnNewDocument', source="window.__e=[];addEventListener('error',e=>{if(e.message)__e.push(e.message)});window.alert=()=>{};window.confirm=()=>true;")
    c.size(w, 900)
    for f in sorted(os.listdir(base)) + ['homesite/log.html']:
        if not f.endswith('.html') or f.startswith('_'): continue
        c.go('file://' + quote(base + '/' + f))
        r = c.js("(async()=>{await new Promise(r=>setTimeout(r,500));return {오류:__e,넘침:document.documentElement.scrollWidth-innerWidth,글:document.body.textContent.length,알림:!!document.querySelector('#safe-alarm')}})()"); n += 1
        if r['오류'] or r['넘침'] > 0 or r['글'] < 50 or r['알림']: bad += 1; print('X', f, r)
print('화면 %d/%d' % (n - bad, n)); sys.exit(bool(bad))
