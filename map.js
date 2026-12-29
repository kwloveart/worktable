/* [AI 생성 초안 - 검토 전] 내 작업대 예시 — 작업대 지도 (하나뿐인 지도)
 *
 * ★메뉴판(왼쪽) · 홈 · 작업대 지도가 모두 이 파일만 읽습니다. [바오밥 작업대 · 기혁스 3기 한빛산업 ERP 와 같은 방식]
 *   칸을 하나 늘리려면 — 화면 파일을 하나 만들고(_새칸_틀.html 복사), 여기 알맞은 묶음에 한 줄을 더합니다.
 *   그러면 메뉴판 · 홈 · 지도에 동시에 나타납니다. 두 군데에 적으면 반드시 어긋납니다 — 「폴더가 여러 개여도 된다. 지도가 하나면 된다.」
 *
 * 칸 한 줄에 적는 것
 *   상태(status)  done=다 만듦 · planned=아직
 *   쓰임(usage)   live=실제로 씀 · idle=만들었는데 안 씀  ← 상태와 따로 봅니다. 다 만들고 안 쓰는 칸이 생기기 때문입니다
 *   채움(fill)    hand=내가 적음 · auto=화면이 계산함
 *   회차(session) 이 칸이 열리는 AI 수업 회차
 * 묶음 한 줄에 적는 것 — title(이름) · short(왼쪽 띠에 쓰는 짧은 이름) · icon(띠 아이콘 선 그림, 없으면 기본 네모)
 * ★놀이 규칙 — 쓰이는 칸은 남기고, 안 쓰는 칸(idle)은 접습니다. 칸만 많은 작업대는 창고가 됩니다.
 */
window.MAP = {
  groups: [
    { key: 'me', title: '나', short: '나', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6', cells: [
      { slug: 'home', label: '홈 · 이번 주', icon: '🧭', href: 'index.html', status: 'done', usage: 'live', fill: 'auto', session: 2,
        what: '이번 주에 볼 것만 모이는 자리 — 아래 칸들에서 저절로 모인다' },
      { slug: 'map', label: '작업대 지도', icon: '🗺', href: 'map.html', status: 'done', usage: 'live', fill: 'auto', session: 2,
        what: '내 작업대의 칸 전체 — 무엇이 채워졌고 무엇이 비었나' },
      { slug: 'history', label: '고친 기록', icon: '🌳', href: 'history.html', status: 'done', usage: 'live', fill: 'hand', session: 5,
        what: '언제 · 무엇을 · 얼마나 고쳤나 — 작업대가 자라는 기록(바오밥 작업대 「병합 현황」의 1인판). 고칠 때마다 클로드가 한 줄 남긴다' },
      { slug: 'growth', label: '자기개선', icon: '🔁', href: 'growth.html', status: 'done', usage: 'live', fill: 'hand', session: 8,
        what: '한 번에 하나만 고치고 같은 시험으로 앞뒤를 재서 나아진 것만 남긴다 — 다음에 고칠 것도 여기서 본다' },
      { slug: 'backup', label: '백업', icon: '💾', href: 'backup.html', status: 'done', usage: 'live', fill: 'auto', session: 8,
        what: '이 브라우저에 적은 자료를 파일로 받고 되살린다 — 저장이 안 되거나 자료가 깨지면 화면 위에 알림이 뜬다' }
    ] },
    { key: 'time', title: '시간', short: '시간', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', cells: [
      { slug: 'time', label: '시간 집계', icon: '⏱️', href: 'time.html', status: 'done', usage: 'live', fill: 'hand', session: 2,
        what: '한 주에 내 시간이 어디로 갔나 — 「모르는 시간」은 화면이 계산한다' },
      { slug: 'calendar', label: '내 일정', icon: '📆', href: 'calendar.html', status: 'done', usage: 'live', fill: 'auto', session: 2,
        what: '구글 캘린더 일정을 월 달력으로 — 클로드가 읽어 온 사본 · 제목 가리기 기본 (2회차에 연결)' }
    ] },
    { key: 'make', title: '만들기', short: '만들기', icon: 'M3 17l12-12 4 4-12 12H3zM7 13l2 2M10 10l2 2', cells: [
      { slug: 'journal', label: '실습 일지', icon: '📓', href: 'journal.html', status: 'done', usage: 'live', fill: 'hand', session: 2,
        what: '오늘 한 것 · 막힌 것 · 다음에 할 것 — 내가 늘린 칸' },
      { slug: 'tools', label: '공구 목록', icon: '🧰', href: 'tools.html', status: 'done', usage: 'live', fill: 'hand', session: 2,
        what: '가진 공구 · 살 공구 · 날 간 날 — 날 간 지 며칠인지는 화면이 센다 · 내가 늘린 칸' },
      { slug: 'works', label: '만든 가구', icon: '🪑', href: 'works.html', status: 'done', usage: 'live', fill: 'hand', session: 4,
        what: '내가 만든 가구 · 나무 · 걸린 시간 · 어려웠던 것 — 홈페이지의 재료' },
      { slug: 'proposal', label: '제안서', icon: '📐', href: 'proposal.html', status: 'done', usage: 'live', fill: 'hand', session: 6,
        what: '서명된 견적에 공간 그림 · 제작 순서와 기간 · 손님이 고를 것을 붙여 링크 하나로 — 바오밥 한집 고객 링크를 줄인 모양'}
    ] },
    { key: 'skill', title: '내 스킬', short: '내 스킬', icon: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16M10 11.5h4v3h-4z', cells: [
      { slug: 'skills', label: '내 스킬', icon: '🪄', href: 'skills.html', status: 'done', usage: 'live', fill: 'hand', session: 8,
        what: '내 전용 스킬과 조직 · 기본 제공 스킬을 그림 카드로 — 무엇이 있고 어떻게 부르나' }
    ] },
    { key: 'care', title: '챙길 것', short: '챙길 것', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', cells: [
      { slug: 'dates', label: '챙길 날짜', icon: '📅', href: 'dates.html', status: 'done', usage: 'live', fill: 'hand', session: 8,
        what: '놓치면 되돌릴 수 없는 날짜만 — 남은 날(D-day)은 화면이 센다' },
      { slug: 'accounts', label: '내 계정', icon: '🔑', href: null, status: 'planned', usage: 'idle', fill: 'hand', session: 3,
        what: '깃허브 · Vercel · 수파베이스 — 가입한 이메일과 날짜만(비밀번호는 적지 않음)' }
    ] },
    { key: 'out', title: '밖으로', short: '밖으로', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', cells: [
      { slug: 'homepage', label: '내 홈페이지', icon: '🌐', href: 'https://kwloveart-home.vercel.app', status: 'done', usage: 'live', fill: 'auto', session: 3,
        what: '인터넷에 올린 내 홈페이지로 바로 가기' },
      { slug: 'admin', label: '한집 관리자', icon: '🔧', href: '../견본_마법_관리자앱.html', status: 'done', usage: 'live', fill: 'auto', session: 6,
        what: '한집 관리자용 앱(나 · 작업 폰) — 오늘 할 일 · 공정 상태 · 손님 요청 답 · 제작 사진 · 작업 일지. 바꾼 것이 손님 앱에 바로 보임' },
      { slug: 'app', label: '한집 손님', icon: '📱', href: '../견본_마법_손님앱.html', status: 'done', usage: 'live', fill: 'auto', session: 6,
        what: '한집 손님용 앱 — 맡긴(서명한) 손님이 쓰는 앱 — 공정 · 고르기 · 요청 · 사진. 작업대에서 눌러 손님 화면을 그대로 봅니다(손님이 보낸 요청은 「제안서」 칸 「손님 요청」으로)' },
      { slug: 'search', label: '검색 현황', icon: '🔍', href: 'search.html', status: 'done', usage: 'live', fill: 'auto', session: 4,
        what: '구글에서 내 홈페이지가 얼마나 보이고 어떤 검색어로 눌렸나 — 서치콘솔 「실적」을 옮겨 온 칸(합계 · 클릭률 · 평균 순위는 화면이 계산)' },
      { slug: 'mail', label: '일 메일', icon: '✉️', href: 'mail.html', status: 'done', usage: 'live', fill: 'auto', session: 2,
        what: '지메일에서 일 메일만 골라 온 사본 — 문의는 문의함으로 · 날짜는 챙길 날짜로 · 단가는 견적으로 (2회차에 연결)' },
      { slug: 'inbox', label: '문의함', icon: '📨', href: 'inbox.html', status: 'done', usage: 'live', fill: 'auto', session: 5,
        what: '홈페이지 「견적 요청」으로 들어온 문의 — 단계 · 답장 초안 · 현장 확인표 · 하루 넘게 방치 경고. 손님이 보낸 문의는 누구나 보이고, 연락처만 로그인한 뒤에 보임'},
    ] },
    { key: 'money', title: '돈', short: '돈', icon: 'M3 7h18v12H3zM3 11h18M7 15h3', cells: [
      { slug: 'money', label: '돈 칸', icon: '💰', href: 'money.html', status: 'done', usage: 'live', fill: 'hand', session: 7,
        what: '돈 묶음의 첫 칸 — 견본 숫자 한눈에(누르면 아래 칸으로) · 통장 나누기 규칙 · 내가 넘어질 곳 하나 · 습관 하나'},
      { slug: 'cash', label: '자금일보', icon: '📅', href: 'cash.html', status: 'done', usage: 'live', fill: 'hand', session: 7,
        what: '매일 아침 숫자 셋(잔액 · 이번 주 나갈 돈 · 받을 돈) · 클로브로 자동으로 받는 길 · 다음 달 돈 길(날짜순) · 새는 돈 네 갈래'},
      { slug: 'receive', label: '받을 돈', icon: '📥', href: 'receive.html', status: 'done', usage: 'live', fill: 'hand', session: 7,
        what: '계약서 대금 단계(계약금 · 잔금)에서 오는 받을 돈 · 늦은 돈 독촉 문자(초안 → 고침 → 내가 보내기)'},
      { slug: 'pl', label: '손익', icon: '📊', href: 'pl.html', status: 'done', usage: 'live', fill: 'hand', session: 7,
        what: '현장별 손익(매출 · 제작원가 · 매출총이익 · 판관비 · 영업이익) · 공구 닳는 값(감가상각)'},
      { slug: 'bs', label: '재무상태', icon: '⚖️', href: 'bs.html', status: 'done', usage: 'live', fill: 'hand', session: 7,
        what: '자산(통장 · 받을 돈 · 공구) · 부채(카드값 · 할부 · 낼 부가세) · 자본(진짜 내 몫)'},
      { slug: 'vat', label: '부가세', icon: '🏛', href: 'vat.html', status: 'done', usage: 'live', fill: 'hand', session: 7,
        what: '매출세액 − 매입세액 = 낼 부가세 · 못 받은 돈의 부가세도 낸다'},
      { slug: 'asset', label: '내 자산', icon: '🏠', href: 'asset.html', status: 'done', usage: 'live', fill: 'hand', session: 7,
        what: '우리 집 순자산 한 숫자 · 추세(마감 안 한 달) · 세 숫자 신호등 · 무엇으로 · 누구 이름으로 · 매달 30분 마감 · 가림 단추 — 건축반 2기 「내 자산」 수업. 진짜 자료는 이 폴더에 넣지 않기'},
      { slug: 'quote', label: '견적', icon: '🧾', href: 'quote.html', status: 'done', usage: 'live', fill: 'hand', session: 5,
        what: '문의 한 건을 재료비 · 노무비 · 운영비 · 사업이윤 + 부가세로 쌓고(로스율 · 불량은 내 몫), 고객이 링크에서 「계약 진행」(견적 확정)하면 금액이 잠긴다 — 바오밥 작업대 견적을 줄인 모양'},
      { slug: 'contract', label: '계약서', icon: '✍️', href: 'contract.html', status: 'done', usage: 'live', fill: 'hand', session: 6,
        what: '견적이 확정되면 계약서(제작 · 설치 기간 · 대금 · 하자 · 특약)를 만들어 한집 앱으로 보내고, 손님은 앱에서 읽고 손 서명한다 — 금액은 확정한 견적 그대로'}
    ] },
    { key: 'record', title: '병합 현황', short: '병합 현황', icon: 'M4 20h16M7 20v-6M12 20V5M17 20v-9', cells: [
      { slug: 'merge', label: '병합 현황', icon: '🔀', href: 'https://kwloveart-home.vercel.app/log.html', status: 'done', usage: 'live', fill: 'auto', session: 3,
        what: '내 홈페이지를 언제 · 무엇을 · 왜 고쳤나 — 주마다 고친 횟수 · 많이 고친 화면 · 최근 기록' }
    ] }
  ]
};
