# 반창회 프로토타입 v1

초중고 동창·반(班) 커뮤니티 "반창회"의 웹 프로토타입. 순수 HTML/CSS/JS(빌드 없음) + 더미 데이터로 P0 전 플로우가 동작한다. 서버 배포 없음 — 로컬 실행 전용.

## 실행

```bash
cd /Users/ideagent/dev_workspace/brands/etc/projects/banchang/prototype
python3 -m http.server 4300
# → http://localhost:4300
```

## 플로우 (전부 클릭으로 이동 가능)

스플래시 → 가입(본인인증 목업) → 학교 찾기(검색·지역/학교급 필터·폐교 토글) → 연도 선택(입학/졸업 토글·출생연도 계산) → 반 선택(학년 탭·반 그리드) → 분기:
- 멤버 있는 반(6-2) → 출석 신청 → 인증 대기(데모 버튼으로 승인 시뮬레이션) → 반 홈
- 빈 반 → 첫 출석(개설) → 예비 반 홈

반 홈(피드/출석부) · 동창 초대 · 알림(인증 요청 → 심사 화면) · 내 명찰(프로필). `점선 [데모]` 버튼 = 시뮬레이션 전용.

## 화면 바로가기 (스크린샷·데모용 상태 프리셋)

`?state=<프리셋>#/<라우트>` — fresh / onboard / picked / apply / waiting / create / member / founder

예: `http://localhost:4300/?state=member#/home`

## 근거 문서

- 기획: `shared_inbox/results/banchang_PROJECT.md`
- UI/UX: `banchang_uiux_design_plan.md` (P0 12장 + 알림·프로필 구현)
- 브랜딩: `banchang_brand_concept_naming.md` (크림 #FAF6EA + 칠판그린 #2F5A45/네이비 #2C3A55 + 형광펜 옐로 #FFD84D 1색, 반 팻말·출석부 모티프)
- 기술 타당성: `banchang_dev_feasibility_20260817.md` (학교 데이터는 실서비스에서 NEIS 연동)
