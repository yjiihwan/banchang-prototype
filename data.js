/* 반창회 프로토타입 — 더미 데이터 (실서비스는 NEIS OpenAPI 연동, 타당성 문서 §1 참조) */
const SCHOOLS = [
  { id: 1,  name: "한들초등학교",   kind: "초", region: "서울", addr: "서울 강동구 한들로 12",     open: 1978, closed: null, rooms: 4 },
  { id: 2,  name: "한빛중학교",     kind: "중", region: "서울", addr: "서울 강동구 상암로 88",     open: 1984, closed: null, rooms: 3 },
  { id: 3,  name: "가락고등학교",   kind: "고", region: "서울", addr: "서울 송파구 송이로 42",     open: 1988, closed: null, rooms: 2 },
  { id: 4,  name: "중앙초등학교",   kind: "초", region: "서울", addr: "서울 종로구 자하문로 21",   open: 1955, closed: null, rooms: 1 },
  { id: 5,  name: "중앙초등학교",   kind: "초", region: "경기", addr: "경기 수원시 팔달구 중부대로 5", open: 1962, closed: null, rooms: 0 },
  { id: 6,  name: "달빛초등학교",   kind: "초", region: "강원", addr: "강원 정선군 사북읍 달빛길 3", open: 1948, closed: 2013, rooms: 2 },
  { id: 7,  name: "은계초등학교",   kind: "초", region: "경기", addr: "경기 시흥시 은계중앙로 27",  open: 1996, closed: null, rooms: 0 },
  { id: 8,  name: "샘터초등학교",   kind: "초", region: "서울", addr: "서울 노원구 샘터길 15",     open: 1985, closed: null, rooms: 1 },
  { id: 9,  name: "동성중학교",     kind: "중", region: "부산", addr: "부산 동래구 충렬대로 107",  open: 1972, closed: null, rooms: 0 },
  { id: 10, name: "청송중학교",     kind: "중", region: "경북", addr: "경북 청송군 청송읍 중앙로 234", open: 1953, closed: null, rooms: 0 },
  { id: 11, name: "매화여자고등학교", kind: "고", region: "서울", addr: "서울 성북구 매화길 40",   open: 1968, closed: null, rooms: 1 },
  { id: 12, name: "백사분교",       kind: "초", region: "전남", addr: "전남 여수시 화정면 백사길 9", open: 1961, closed: 1999, rooms: 1 },
  { id: 13, name: "덕수상업고등학교", kind: "고", region: "서울", addr: "서울 중구 통일로 26 (통폐합)", open: 1910, closed: 2007, rooms: 3 },
  { id: 14, name: "송화초등학교",   kind: "초", region: "서울", addr: "서울 강서구 송화길 22",     open: 1982, closed: null, rooms: 0 },
  { id: 15, name: "반포중학교",     kind: "중", region: "서울", addr: "서울 서초구 반포대로 51",   open: 1979, closed: null, rooms: 2 },
  { id: 16, name: "온천초등학교",   kind: "초", region: "부산", addr: "부산 동래구 온천천로 143",  open: 1957, closed: null, rooms: 1 },
  { id: 17, name: "두레초등학교",   kind: "초", region: "경기", addr: "경기 안산시 단원구 두레길 6", open: 1993, closed: null, rooms: 0 },
  { id: 18, name: "구봉초등학교",   kind: "초", region: "충남", addr: "충남 논산시 연무읍 구봉로 18", open: 1946, closed: 2004, rooms: 0 },
  { id: 19, name: "새솔고등학교",   kind: "고", region: "경기", addr: "경기 화성시 새솔로 30",     open: 2018, closed: null, rooms: 0 },
  { id: 20, name: "미리내초등학교", kind: "초", region: "대전", addr: "대전 유성구 미리내길 77",   open: 1990, closed: null, rooms: 1 },
];

const REGIONS = ["전체", "서울", "경기", "부산", "강원", "그 외"];

/* 반 현황 (한들초 2002년 입학 기준) — 학년별 12반, 일부만 개설됨 */
const CLASS_STATUS = {
  6: {
    2: { members: 5, activity: "오늘 대화 3" },
    5: { members: 2, activity: "이번 주 새 글" },
    9: { members: 1, activity: "예비 반" },
  },
  5: { 1: { members: 1, activity: "예비 반" } },
  3: { 7: { members: 3, activity: "이번 주 대화" } },
};

const CLASSMATES = [
  { name: "박준호", initial: "박" },
  { name: "이슬기", initial: "이" },
  { name: "최민재", initial: "최" },
  { name: "정다은", initial: "정" },
  { name: "오세훈", initial: "오" },
];

/* 출석부: joined=가입 / vacant=빈자리(멤버가 적어둔 이름, 마스킹) / blank=빈칸 */
const ROSTER = [
  { no: 1,  type: "joined", name: "박준호" },
  { no: 2,  type: "vacant", name: "강O린" },
  { no: 3,  type: "joined", name: "정다은" },
  { no: 4,  type: "blank" },
  { no: 5,  type: "vacant", name: "김O진" },
  { no: 6,  type: "joined", name: "이슬기" },
  { no: 7,  type: "me",     name: "김서연" },
  { no: 8,  type: "vacant", name: "윤O호" },
  { no: 9,  type: "blank" },
  { no: 10, type: "joined", name: "최민재" },
  { no: 11, type: "vacant", name: "서O원" },
  { no: 12, type: "joined", name: "오세훈" },
  { no: 13, type: "blank" },
  { no: 14, type: "vacant", name: "한O름" },
  { no: 15, type: "blank" },
];

const FEED_POSTS = [
  {
    type: "welcome",
    body: "김서연님이 18년 만에 출석했습니다. 모두 환영해 주세요!",
    time: "방금 전",
  },
  {
    type: "prompt",
    label: "추억 프롬프트",
    body: "우리 반 급식 최고 메뉴는 뭐였을까요?",
  },
  {
    type: "post", author: "박준호", initial: "박", time: "2시간 전",
    body: "창가 둘째 줄 앉던 사람들 다 모여라. 본가 가서 그때 소풍 사진 찾으면 올린다. 진짜 있음.",
    comments: 3, likes: 5,
  },
  {
    type: "post", author: "정다은", initial: "정", time: "어제",
    body: "담임 백은영 선생님 소식 아는 사람 있어요? 몇 년 전에 정년퇴임하셨다고 얼핏 들었는데, 연락처 아는 분 계시면 스승의 날에 다 같이 인사드리러 가요.",
    comments: 7, likes: 9,
  },
  {
    type: "post", author: "오세훈", initial: "오", time: "3일 전",
    body: "운동회 때 6반한테 계주 역전당한 거 아직도 기억난다. 마지막 주자 누구였는지 기억하는 사람?",
    comments: 4, likes: 6,
  },
];

/* 인증 심사 대상 (내가 한빛중 3-1 verified 멤버라는 설정) */
const REVIEW_TARGET = {
  name: "윤도현",
  initial: "윤",
  meta: "1995년생 · 2008년 한빛중 입학",
  klass: "한빛중 3학년 1반",
  memory: "축구부였고, 3반 담임이 국어 선생님이었어요. 점심시간마다 운동장 조회대 앞에서 공 찼습니다.",
  cross: "가락고 2-4에서 인증됨",
};

const MY_SCHOOL = SCHOOLS[0]; // 한들초
const MY = {
  name: "김서연",
  nick: "서연",
  birth: 1995,
  entryYear: 2002,
  gradYear: 2008,
  grade: 6,
  classNo: 2,
};
