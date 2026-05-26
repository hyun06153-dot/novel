import type { WorkSettings } from "@/lib/app-settings-types";
import type { WorkId } from "@/lib/types";
import { withWritingHint } from "@/lib/writing-hints";

type WorkTopicPreset = Omit<
  WorkSettings,
  "enabled" | "genre" | "previousTitle" | "previousSynopsis" | "previousGenre" | "topicChangeCount"
>;

function topic(data: WorkTopicPreset): WorkTopicPreset {
  return data;
}

function preset(workId: WorkId, data: WorkTopicPreset): WorkSettings {
  return { enabled: true, ...data };
}

/** 작품 1 주제 풀 */
const WORK1_TOPICS: WorkTopicPreset[] = [
  topic({
    title: "저주받은 왕자와 마법사의 딸",
    description: "마법 아카데미에서 만난 두 사람, 100일 연재로 완결.",
    synopsis: withWritingHint(
      "왕국 최고의 마법 아카데미. 저주로 왕위를 포기한 왕자와, 평범해 보이지만 고대 마법 혈통을 이은 소녀가 우연히 같은 반·같은 기숙사 층에 배정된다.",
      "겉으로는 라이벌처럼 경쟁하지만, 밤마다 각자의 상처(왕자의 고독, 소녀의 숨겨진 힘)를 조금씩 드러낸다.",
      "100일 동안 학교 생활·시험·축제·위기를 거치며 서로를 치유하고, 저주와 운명의 진실에 맞선다.",
      "핵심 감정: '특별함을 숨기고 싶은 소녀'와 '특별함 때문에 외로운 왕자'의 거울 관계."
    ),
    characters: withWritingHint(
      "레온 — 저주받은 왕자. 차갑게 보이지만 책임감이 강함. 손 닿으면 저주가 옮는다는 소문.",
      "아리아 — 마법사의 딸. 겉으론 하급 마법사, 실은 고대 룬의 후예.",
      "교장 — 아리아의 혈통을 알고 있으나 침묵. 시험과 졸업을 통해 성장을 유도.",
      "라이벌 마법사 — 귀족 출신, 레온에게 경쟁심·질투·나중엔 우정까지.",
      "관계 힌트: 레온↔아리아는 처음엔 거리감 → 공동 위기 → 신뢰 → 사랑."
    ),
    world: withWritingHint(
      "마법 왕국 아르칸. 왕실·귀족·평민·마법사 계급이 공존.",
      "아카데미: 기숙사·실습실·도서관·경연장. 마법 검문·혈통 등급·저주 연구소.",
      "고대 룬과 저주: 왕실 저주, 별의 혈통, 금기된 계약 등 세계관 축.",
      "분위기: 판타지 학원 + 로맨스 + 점진적 세계관 확장."
    ),
    writingGuide: withWritingHint(
      "감정선과 마법·저주 설정을 균형 있게. 설명보다 행동·대화로 세계관을 드러내세요.",
      "Day별 집필 프롬프트는 '오늘 쓸 장면' 힌트로만 참고하고, 제목·인물·배경은 자유롭게 바꿔도 됩니다.",
      "로그라인은 한 장면·한 감정을 압축, 메인글은 대화·묘사·내적 독백을 섞어 3,500~4,500자 목표."
    ),
  }),
  topic({
    title: "달빛 아래 맺은 계약",
    description: "금기된 계약으로 묶인 두 사람, 100일의 운명.",
    synopsis: withWritingHint(
      "어둠의 숲 수호자와 왕실에서 추방된 공주. 생존을 위해 맺은 100일 계약이 두 사람의 운명을 바꾼다.",
      "계약 조건(금지·의무·비밀)을 하나씩 밝히며 긴장과 끌림이 교차.",
      "숲·왕국·마녀·고대 신전이 얽힌 비밀을 따라가며, 적대에서 동료·사랑으로."
    ),
    characters: withWritingHint(
      "세라 — 추방 공주. 체면과 두려움 사이.",
      "카일 — 숲 수호자. 인간을 불신하나 계약은 지킴.",
      "왕·마녀 — 각각 다른 목적의 압력.",
      "관계: 계약 → 의존 → 선택."
    ),
    world: withWritingHint(
      "인간 왕국과 어둠의 숲 경계. 달·계약·금기.",
      "계약 규칙 3~5개를 정해 두면 서사가 탄탄해짐."
    ),
    writingGuide: withWritingHint(
      "계약 조건을 매 막마다 하나씩 활용. 긴장감 있는 로맨스.",
      "프롬프트의 장면·분위기만 참고하고 계약 세부는 자유 창작."
    ),
  }),
  topic({
    title: "용의 숨결, 마녀의 눈물",
    description: "멸망 직전 대륙, 두 후예의 100일.",
    synopsis: withWritingHint(
      "대륙 5왕국이 붕괴 직전. 용의 숨결을 품은 소년과 눈물로 마법을 쓰는 소녀.",
      "고대 재앙·군주·현자가 얽힌 대서사 속에서 개인적 사랑과 세계 구원.",
      "스케일 큰 사건과 가까운 감정을 번갈아."
    ),
    characters: withWritingHint(
      "린 — 용의 후예. 분노와 책임.",
      "미라 — 마녀 후예. 눈물=마력.",
      "현자·군주 — 조력 또는 장애."
    ),
    world: withWritingHint(
      "5왕국·고대 용·마녀·재앙의 예언.",
      "지도·왕국 이름은 필요할 때만."
    ),
    writingGuide: withWritingHint(
      "큰 세계관과 두 사람의 감정을 병행.",
      "Day 힌트는 에피소드 아이디어로만 활용."
    ),
  }),
  topic({
    title: "시간을 거스르는 서재",
    description: "100년 전 책 속 세계와 사랑.",
    synopsis: withWritingHint(
      "마법 서재에서 과거 왕국으로 빨려든 사서.",
      "왕자와 함께 시간의 균열을 막아야 하며, 과거·현재가 교차.",
      "규칙(시간 역행·기억·책)을 정하면 긴장 유지."
    ),
    characters: withWritingHint(
      "은서 — 현대적 감각의 사서.",
      "과거 왕자 — 책 속 인물이 살아남.",
      "서고 수호령 — 단서 제공."
    ),
    world: withWritingHint(
      "마법 서재, 100년 전 왕국, 시간 균열.",
      "타임슬립 규칙 3가지를 미리 정하기."
    ),
    writingGuide: withWritingHint(
      "과거·현재 교차 시 독자 혼란 방지.",
      "프롬프트 장소는 '오늘의 배경' 힌트일 뿐."
    ),
  }),
  topic({
    title: "얼음 왕국의 봄",
    description: "영원한 겨울, 봄을 부르는 100일.",
    synopsis: withWritingHint(
      "얼음에 갇힌 왕국. 봄의 마법을 잃은 공주와 외부 모험가.",
      "사계를 되찾는 여정 = 관계 회복의 은유.",
      "동화적 톤 + 점진적 따뜻함."
    ),
    characters: withWritingHint(
      "아이스 — 얼음 공주.",
      "모험가 — 외부 세계 대변.",
      "얼음 마법사 — 적 또는 멘토."
    ),
    world: withWritingHint(
      "얼음 왕국, 사계 마법, 봄의 잃어버린 의식."
    ),
    writingGuide: withWritingHint(
      "계절·색·온도 묘사로 감정 전달.",
      "필수 장면은 참고용, 순서·내용 변경 가능."
    ),
  }),
  topic({
    title: "별을 삼킨 왕녀",
    description: "추방된 왕녀, 제국을 향한 100일.",
    synopsis: withWritingHint(
      "별의 힘을 품은 왕녀가 추방당함.",
      "100일 안에 제국·사랑·운명에 맞서며 성장.",
      "SF·판타지 혼합, 우주·별·기사."
    ),
    characters: withWritingHint(
      "왕녀 — 별의 힘, 추방.",
      "기사 — 충성과 사랑.",
      "황제·별의 사제."
    ),
    world: withWritingHint(
      "별의 제국, 우주 마법, 추방과 귀환."
    ),
    writingGuide: withWritingHint(
      "큰 서사 + 왕녀 1인칭 감정.",
      "Day 프롬프트는 장면 아이디어 힌트."
    ),
  }),
];

/** 작품 2 주제 풀 */
const WORK2_TOPICS: WorkTopicPreset[] = [
  topic({
    title: "비 오는 날, 너의 목소리",
    description: "도시 속 우연한 만남, 100일 현대 이야기.",
    synopsis: withWritingHint(
      "바쁜 서울, 퇴근길 지하철·비 오는 날·우산 없는 저녁.",
      "서로 다른 세계(직장·카페·야근·프리랜스)를 살던 두 사람이 반복되는 우연으로 가까워짐.",
      "100일 동안 만남·오해·선택·재회를 거쳐 사랑을 깨닫는 이야기.",
      "핵심: 일상 디테일(2호선, 라떼, 스마트폰, 한강)이 감정을 실어 나름."
    ),
    characters: withWritingHint(
      "지우 — 회사원 또는 프리랜서. 번아웃·고독.",
      "민서 — 카페·알바·창작 등 다른 궤적.",
      "전 연인·직장 상사 — 갈등 또는 거울.",
      "관계: 우연 → 친구 → 애매 → 고백."
    ),
    world: withWritingHint(
      "현대 서울. 지하철·카페·원룸·한강·IT·야근.",
      "계절·날씨·시간대로 분위기 변화."
    ),
    writingGuide: withWritingHint(
      "대화와 일상 디테일 중심. 짧은 호흡의 감정 묘사.",
      "Day 프롬프트 장소·상황은 참고만. 실제 배경·직업은 자유.",
      "현대물 = 스마트폰·교통·음식·소음 등 감각 디테일."
    ),
  }),
  topic({
    title: "옆집에 살던 그 사람",
    description: "이웃과의 소소한 일상, 따뜻한 100일.",
    synopsis: withWritingHint(
      "새 아파트 이사. 옆집 이웃과의 우연·소음·고양이·엘리베이터.",
      "큰 사건보다 관계의 미세한 변화.",
      "100일 후엔 '옆집'이 '특별한 사람'이 됨."
    ),
    characters: withWritingHint(
      "하은 — 주인공.",
      "준호 — 옆집.",
      "고양이·친구 — 촉매."
    ),
    world: withWritingHint(
      "아파트·동네 카페·공원·계절."
    ),
    writingGuide: withWritingHint(
      "소소한 일상·힐링 톤.",
      "프롬프트는 '오늘 쓸 소재' 힌트."
    ),
  }),
  topic({
    title: "카페 라떼, 두 번째 우연",
    description: "퇴사 전 100일, 카페에서의 인연.",
    synopsis: withWritingHint(
      "번아웃 직전 회사원. 퇴사 전 100일, 아침 카페 반복.",
      "바리스타·팀장·전 동료와의 관계.",
      "선택(퇴사·사랑·새 시작)의 무게."
    ),
    characters: withWritingHint(
      "태양 — 회사원.",
      "바리스타 — 인연.",
      "팀장·전 동료."
    ),
    world: withWritingHint(
      "IT 회사·동네 카페·출근길."
    ),
    writingGuide: withWritingHint(
      "직장 현실 + 로맨스. 내적 갈등.",
      "Day 장면은 에피소드 힌트."
    ),
  }),
  topic({
    title: "새벽 2시의 문자",
    description: "익명 문자와 100일의 추적.",
    synopsis: withWritingHint(
      "매일 새벽 2시, 알 수 없는 번호의 문자.",
      "보낸 이를 찾으며 벌어지는 미스터리·로맨스.",
      "매 Day 단서 하나씩."
    ),
    characters: withWritingHint(
      "수아 — 주인공.",
      "문자 보낸 이·형사·친구."
    ),
    world: withWritingHint(
      "현대 도시·온라인·오프라인."
    ),
    writingGuide: withWritingHint(
      "미스터리 힌트 + 감정. 단서는 참고용.",
      "프롬프트와 별개로 자체 수수께끼 설계 가능."
    ),
  }),
  topic({
    title: "우리들의 합주 연습",
    description: "밴드 동아리, 첫 공연까지 100일.",
    synopsis: withWritingHint(
      "대학 밴드 5인. 첫 공연까지 100일.",
      "갈등·화합·음악·청춘.",
      "그룹 다이내믹 중심."
    ),
    characters: withWritingHint(
      "보컬·기타·드럼·키보드·베이스 — 각자 사연."
    ),
    world: withWritingHint(
      "대학·연습실·공연장."
    ),
    writingGuide: withWritingHint(
      "음악·감정 연결. Day 힌트는 연습·공연 아이디어."
    ),
  }),
  topic({
    title: "할머니의 레시피",
    description: "100가지 레시피, 가족의 기억.",
    synopsis: withWritingHint(
      "돌아가신 할머니의 레시피 노트.",
      "100일 동안 하나씩 만들며 가족·기억·치유.",
      "음식 = 회상·대화의 매개."
    ),
    characters: withWritingHint(
      "손녀·부모·할머니(회상)·이웃."
    ),
    world: withWritingHint(
      "가정·시장·부엌·명절."
    ),
    writingGuide: withWritingHint(
      "따뜻한 톤. 레시피·향·손길 묘사.",
      "프롬프트 장면과 레시피 Day를 연결해도, 안 해도 됨."
    ),
  }),
];

/** 작품 3 주제 풀 */
const WORK3_TOPICS: WorkTopicPreset[] = [
  topic({
    title: "검은 없고, 마음만 있을 뿐",
    description: "강호를 떠도는 무인, 100일 무협 완결.",
    synopsis: withWritingHint(
      "검을 버린 전설의 검객과 복수를 꿈꾸는 소녀.",
      "강호 음모·혈맹·문파 사이에서 진정한 '무(武)'의 의미를 찾음.",
      "액션과 인간 drama 교차. 무공보다 관계·선택·용서.",
      "100일: 입문 → 성장 → 위기 → 결전 → 에필로그."
    ),
    characters: withWritingHint(
      "무진 — 전설 검객. 검 없음.",
      "소련 — 복수녀. 스승·원수.",
      "문파 수장·암흑 세력·조력자.",
      "관계: 멘토↔제자, 복수↔용서."
    ),
    world: withWritingHint(
      "중원 강호. 문파·혈맹·무림대회·비급·내공.",
      "강호 규칙·금기·명예."
    ),
    writingGuide: withWritingHint(
      "무협 톤: 행동·대사·바람·검(또는 주먹).",
      "Day 프롬프트는 '오늘의 강호 장면' 힌트. 문파·인물명은 자유.",
      "무공 설명보다 감정·선택."
    ),
  }),
  topic({
    title: "낙화유수, 바람 따라",
    description: "강호 입문, 막내 제자의 100일.",
    synopsis: withWritingHint(
      "작은 문파 막내. 스승 유언 따라 강호 유람.",
      "매 Day 작은 깨달음·만남·시련.",
      "성장 서사."
    ),
    characters: withWritingHint(
      "연우 — 막내.",
      "스승·각派 고수."
    ),
    world: withWritingHint(
      "강호 입문·주막·산·강."
    ),
    writingGuide: withWritingHint(
      "약자→성장. Day 힌트는 에피소드.",
      "필수 장면 그대로 안 써도 됨."
    ),
  }),
  topic({
    title: "무림맹의 마지막 제자",
    description: "쇠퇴하는 맹, 마지막 제자의 100일.",
    synopsis: withWritingHint(
      "무너져 가는 무림맹.",
      "마지막 제자가 재건·배신·선택.",
      "정치·인간관계 무협."
    ),
    characters: withWritingHint(
      "청운 — 제자.",
      "맹주·배신자·各派."
    ),
    world: withWritingHint(
      "무림맹·중원 정세."
    ),
    writingGuide: withWritingHint(
      "선택의 무게. 프롬프트는 장면 힌트."
    ),
  }),
  topic({
    title: "혈검의 서약",
    description: "멸문 후예, 복수와 용서.",
    synopsis: withWritingHint(
      "어린 시절 멸문 목격. 10년 후 강호 복귀.",
      "진실·복수·용서 갈등.",
      "분노와 용서 균형."
    ),
    characters: withWritingHint(
      "혈검 — 후예.",
      "원수·조력자·스승."
    ),
    world: withWritingHint(
      "강호·멸문 비사·복수."
    ),
    writingGuide: withWritingHint(
      "복수 서사. Day 힌트 참고만."
    ),
  }),
  topic({
    title: "강호의 약자",
    description: "무공은 약하지만 재치로 살아남기.",
    synopsis: withWritingHint(
      "무공 하위권. 말·기지·운으로 위기 넘김.",
      "유머·반전·약자 시점.",
      "코미디 무협."
    ),
    characters: withWritingHint(
      "약자 — 주인공.",
      "강자·정보상."
    ),
    world: withWritingHint(
      "강호 각지·주막."
    ),
    writingGuide: withWritingHint(
      "유머와 반전. 프롬프트와 톤 다르면 자유롭게."
    ),
  }),
  topic({
    title: "산중 100일",
    description: "은거하며 깨달음을 찾는 100일.",
    synopsis: withWritingHint(
      "강호를 떠나 산에 올라 100일 수행.",
      "외부 소란·내면 갈등·검의 극意.",
      "내적·철학적 무협."
    ),
    characters: withWritingHint(
      "은거자·산신·지나가는 객."
    ),
    world: withWritingHint(
      "깊은 산·은거 동굴·자연."
    ),
    writingGuide: withWritingHint(
      "고독·자연·깨달음. Day 장면은 수행 에피소드 힌트."
    ),
  }),
];

export const WORK_TOPIC_POOLS: Record<WorkId, WorkTopicPreset[]> = {
  "romance-fantasy": WORK1_TOPICS,
  modern: WORK2_TOPICS,
  wuxia: WORK3_TOPICS,
};

const WORK_IDS: WorkId[] = ["romance-fantasy", "modern", "wuxia"];

function topicKey(workId: WorkId, title: string): string {
  return `${workId}:${title.trim()}`;
}

/** 관리자 기본 3작품 (각 풀의 첫 번째) */
export const ADMIN_WORK_PRESET: Record<WorkId, WorkSettings> = {
  "romance-fantasy": preset("romance-fantasy", WORK1_TOPICS[0]),
  modern: preset("modern", WORK2_TOPICS[0]),
  wuxia: preset("wuxia", WORK3_TOPICS[0]),
};

/** 소유자 슬롯별 초기 3작품 (풀 인덱스로 배정) */
export function getOwnerWorkPreset(
  ownerIndex: number
): Record<WorkId, WorkSettings> {
  return {
    "romance-fantasy": preset(
      "romance-fantasy",
      WORK1_TOPICS[(ownerIndex + 1) % WORK1_TOPICS.length]
    ),
    modern: preset(
      "modern",
      WORK2_TOPICS[(ownerIndex + 1) % WORK2_TOPICS.length]
    ),
    wuxia: preset(
      "wuxia",
      WORK3_TOPICS[(ownerIndex + 1) % WORK3_TOPICS.length]
    ),
  };
}

/** @deprecated OWNER_WORK_PRESETS — 하위 호환용 빈 배열 */
export const OWNER_WORK_PRESETS: Record<WorkId, WorkSettings>[] = [];

export function cloneWorkPreset(
  set: Record<WorkId, WorkSettings>
): Record<WorkId, WorkSettings> {
  return {
    "romance-fantasy": { ...set["romance-fantasy"] },
    modern: { ...set.modern },
    wuxia: { ...set.wuxia },
  };
}

export function getAdminWorkPreset(): Record<WorkId, WorkSettings> {
  return cloneWorkPreset(ADMIN_WORK_PRESET);
}

/** 역할별 작품 주제 풀 (관리자: 6개, 소유자: 5개 — admin 첫 세트 제외) */
export function getTopicPoolForWork(
  workId: WorkId,
  role: "admin" | "owner"
): WorkTopicPreset[] {
  const pool = WORK_TOPIC_POOLS[workId];
  if (role === "admin") return pool;
  return pool.slice(1);
}

export type { WorkTopicPreset };

/** 제목으로 프리셋 찾기 (이전 주제 복원용) */
export function findTopicPresetByTitle(
  workId: WorkId,
  title: string,
  role: "admin" | "owner"
): WorkTopicPreset | null {
  const needle = title.trim();
  if (!needle) return null;
  const found = getTopicPoolForWork(workId, role).find(
    (item) => item.title?.trim() === needle
  );
  return found ?? null;
}

/** 한 작품만 랜덤 주제 배정. 이전 주제 기록 유지 */
export function pickRandomWorkTopicForTrack(
  workId: WorkId,
  current: WorkSettings,
  role: "admin" | "owner"
): WorkSettings | null {
  const pool = getTopicPoolForWork(workId, role);
  const currentTitle = current.title?.trim() ?? "";
  const seen = new Set<string>();
  const candidates: WorkTopicPreset[] = [];

  for (const item of pool) {
    const title = item.title?.trim() ?? "";
    if (!title || title === currentTitle || seen.has(title)) continue;
    seen.add(title);
    candidates.push(item);
  }

  if (candidates.length === 0) return null;

  const picked = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    ...picked,
    enabled: true,
    previousTitle: currentTitle || undefined,
    previousSynopsis: current.synopsis?.trim() || undefined,
    topicChangeCount: current.topicChangeCount,
  };
}

/** 3작품 모두 랜덤 (초기 설정용). 각 작품 독립 랜덤 */
export function pickRandomWorkTopics(
  current: Record<WorkId, WorkSettings>,
  role: "admin" | "owner"
): Record<WorkId, WorkSettings> | null {
  const next: Partial<Record<WorkId, WorkSettings>> = {};
  let changed = false;

  for (const workId of WORK_IDS) {
    const randomOne = pickRandomWorkTopicForTrack(
      workId,
      current[workId],
      role
    );
    if (randomOne && randomOne.title !== current[workId]?.title) {
      next[workId] = randomOne;
      changed = true;
    } else {
      next[workId] = current[workId];
    }
  }

  if (!changed) return null;

  return next as Record<WorkId, WorkSettings>;
}

/** @deprecated getTopicPresetPool — 하위 호환 */
export function getTopicPresetPool(
  role: "admin" | "owner"
): Record<WorkId, WorkSettings>[] {
  const len = role === "admin" ? WORK1_TOPICS.length : WORK1_TOPICS.length - 1;
  const start = role === "admin" ? 0 : 1;
  const sets: Record<WorkId, WorkSettings>[] = [];
  for (let i = 0; i < len; i++) {
    sets.push({
      "romance-fantasy": preset(
        "romance-fantasy",
        WORK1_TOPICS[(start + i) % WORK1_TOPICS.length]
      ),
      modern: preset("modern", WORK2_TOPICS[(start + i) % WORK2_TOPICS.length]),
      wuxia: preset("wuxia", WORK3_TOPICS[(start + i) % WORK3_TOPICS.length]),
    });
  }
  return sets;
}

export { topicKey };
