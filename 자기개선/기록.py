#!/usr/bin/env python3
"""바퀴 진행을 growth-data.js 의 「지금」 줄에 적는다. 「병합 현황」과 「자기개선」 화면이 몇 초마다 이 줄을 읽는다.
쓰는 법:  python3 기록.py <바퀴 번호> <단계 1~6> "제목" [--올리기]
--올리기: growth-data.js 하나만 인터넷에 올린다(2026-12-29 이 파일만 묻지 않고 올려도 된다고 허락받음). 다른 파일은 절대 함께 올리지 않는다.
단계: 1 고르기 · 2 예상 적기 · 3 고치기 · 4 다시 재기 · 5 남기기 · 6 끝    점수는 기록/번호_고치기전.txt · 번호_고친뒤.txt 에서 저절로 읽는다.
이 줄은 인터넷에도 올라갈 수 있다. 제목에 손님 정보를 적지 않는다."""
import sys, re, json, os, datetime, tempfile, subprocess
here = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(here, '..', 'growth-data.js')
up = '--올리기' in sys.argv; sys.argv = [a for a in sys.argv if a != '--올리기']
if len(sys.argv) != 4 or not sys.argv[1].isdigit() or sys.argv[2] not in '123456': sys.exit(__doc__)
n, step, title = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
def score(which):
    p = os.path.join(here, '기록', '%02d_%s.txt' % (n, which))
    m = re.search(r'^점수 (\d+)/(\d+)', open(p, encoding='utf-8').read(), re.M) if os.path.exists(p) else None
    return [int(m[1]), int(m[2])] if m else None
now = {'번호': n, '제목': title, '단계': step, '때': datetime.datetime.now().strftime('%Y-%m-%dT%H:%M:%S'), '전': score('고치기전') if step >= 3 else None, '후': score('고친뒤') if step >= 4 else None}
t = open(F, encoding='utf-8').read()
t, k = re.subn(r'^  지금: .*$', lambda m: '  지금: ' + json.dumps(now, ensure_ascii=False) + ',', t, flags=re.M)
if k != 1: sys.exit('growth-data.js 에서 「지금」 줄을 찾지 못했습니다')
fd, tmp = tempfile.mkstemp(dir=os.path.dirname(F)); os.write(fd, t.encode()); os.close(fd); os.chmod(tmp, 0o644); os.replace(tmp, F)
print('적었습니다:', now)

if up:
    W = os.path.join(here, '..'); f = 'growth-data.js'
    def git(*a, env=None, inp=None):
        r = subprocess.run(['git', *a], cwd=W, env=env, input=inp, capture_output=True, text=True)
        if r.returncode: sys.exit('적기는 했지만 올리지 못했습니다(git %s): %s' % (a[0], r.stderr[-300:]))
        return r.stdout.strip()
    if re.search(r'sk-ant-|ghp_|github_pat_|service_role|01[016789]-?\d{3,4}-?\d{4}', t): sys.exit('올리지 않았습니다. 열쇠나 전화번호 같은 글이 들어 있습니다')
    git('fetch', '-q', 'origin', 'main'); top = git('rev-parse', 'origin/main')
    if git('rev-parse', 'HEAD') != top or git('rev-parse', '--abbrev-ref', 'HEAD') != 'main': sys.exit('올리지 않았습니다. 내 컴퓨터와 깃허브의 판이 다릅니다')
    # 다른 고치던 파일이 섞이지 않게, 깃허브 판에 이 파일 하나만 바꾼 새 판을 따로 만든다
    blob = git('hash-object', '-w', '--stdin', inp=t)
    if git('rev-parse', 'HEAD:' + f) == blob: sys.exit(print('바뀐 것이 없어 올리지 않았습니다'))
    ix = tempfile.mktemp(prefix='gw-'); env = dict(os.environ, GIT_INDEX_FILE=ix)
    try:
        git('read-tree', top, env=env); git('update-index', '--cacheinfo', '100644,%s,%s' % (blob, f), env=env); tree = git('write-tree', env=env)
    finally:
        if os.path.exists(ix): os.remove(ix)
    new = git('commit-tree', tree, '-p', top, '-m', '자기개선 진행 기록 — %d번째 바퀴 %d단계\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>' % (n, step))
    if git('diff', '--name-only', top, new) != f: sys.exit('올리지 않았습니다. 다른 파일이 섞였습니다')
    git('push', '-q', 'origin', new + ':refs/heads/main')
    git('update-ref', 'refs/heads/main', new, top); git('update-index', '--cacheinfo', '100644,%s,%s' % (blob, f))
    print('진행 기록만 올렸습니다. 인터넷 화면에는 잠시 뒤에 나옵니다')
