/**
 * Portfolio deck for "작가 되기 습관 만들기" (writer-diary project)
 * Run: node scripts/build-portfolio-pptx.mjs
 */
import pptxgen from "pptxgenjs";
import { mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "portfolio");
const outFile = join(outDir, "작가-되기-습관-만들기-포트폴리오.pptx");

const C = {
  berry: "6D2E46",
  rose: "A26769",
  cream: "ECE2D0",
  ink: "2A1F24",
  muted: "5C4A52",
  white: "FFFFFF",
  light: "F8F4EF",
};

function makeShadow() {
  return { type: "outer", color: "000000", blur: 4, offset: 2, angle: 135, opacity: 0.12 };
}

function addTitleSlide(pres) {
  const slide = pres.addSlide();
  slide.background = { color: C.berry };
  slide.addShape(pres.shapes.OVAL, {
    x: 7.2,
    y: -0.8,
    w: 4,
    h: 4,
    fill: { color: C.rose, transparency: 35 },
  });
  slide.addShape(pres.shapes.OVAL, {
    x: -1.2,
    y: 3.8,
    w: 3.5,
    h: 3.5,
    fill: { color: C.cream, transparency: 70 },
  });
  slide.addText("作", {
    x: 0.6,
    y: 0.55,
    w: 1.1,
    h: 1.1,
    fontFace: "Georgia",
    fontSize: 44,
    color: C.cream,
    align: "center",
    valign: "middle",
    margin: 0,
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.5,
    y: 0.45,
    w: 1.3,
    h: 1.3,
    fill: { color: C.rose, transparency: 100 },
    line: { color: C.cream, width: 2 },
  });
  slide.addText("작가 되기 습관 만들기", {
    x: 0.5,
    y: 1.85,
    w: 9,
    h: 1.2,
    fontFace: "Georgia",
    fontSize: 36,
    bold: true,
    color: C.white,
    margin: 0,
  });
  slide.addText("Writer Diary — 웹 브라우저 100일 집필 습관 플랫폼", {
    x: 0.5,
    y: 3.1,
    w: 8.5,
    h: 0.6,
    fontSize: 16,
    color: C.cream,
    margin: 0,
  });
  slide.addText("포트폴리오 · Next.js 16 · React 19 · 2026", {
    x: 0.5,
    y: 4.85,
    w: 6,
    h: 0.4,
    fontSize: 11,
    color: C.cream,
    transparency: 25,
    margin: 0,
  });
}

function addSectionSlide(pres, title, subtitle) {
  const slide = pres.addSlide();
  slide.background = { color: C.light };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 0.12,
    h: 5.625,
    fill: { color: C.berry },
  });
  slide.addText(title, {
    x: 0.55,
    y: 2.0,
    w: 9,
    h: 0.9,
    fontFace: "Georgia",
    fontSize: 32,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55,
      y: 3.0,
      w: 8,
      h: 0.6,
      fontSize: 15,
      color: C.muted,
      margin: 0,
    });
  }
}

function addBullets(slide, items, opts = {}) {
  const { x = 0.55, y = 1.15, w = 4.6, h = 4, fontSize = 14 } = opts;
  slide.addText(
    items.map((text, i) => ({
      text,
      options: {
        bullet: true,
        breakLine: i < items.length - 1,
        fontSize,
        color: C.ink,
        paraSpaceAfter: 6,
      },
    })),
    { x, y, w, h, valign: "top", margin: 0 }
  );
}

function addCard(slide, pres, { x, y, w, h, title, body, accent }) {
  slide.addShape(pres.shapes.RECTANGLE, {
    x,
    y,
    w,
    h,
    fill: { color: C.white },
    line: { color: C.cream, width: 1 },
    shadow: makeShadow(),
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x,
    y,
    w: 0.08,
    h,
    fill: { color: accent || C.berry },
  });
  slide.addText(title, {
    x: x + 0.25,
    y: y + 0.15,
    w: w - 0.35,
    h: 0.45,
    fontSize: 13,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  slide.addText(body, {
    x: x + 0.25,
    y: y + 0.55,
    w: w - 0.35,
    h: h - 0.65,
    fontSize: 11,
    color: C.muted,
    margin: 0,
  });
}

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.author = "Writer Diary Project";
pres.title = "작가 되기 습관 만들기 — 포트폴리오";

addTitleSlide(pres);

// 2. Problem
{
  const slide = pres.addSlide();
  slide.background = { color: C.light };
  slide.addText("왜 만들었나", {
    x: 0.5,
    y: 0.4,
    w: 9,
    h: 0.55,
    fontFace: "Georgia",
    fontSize: 28,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  addBullets(
    slide,
    [
      "웹소설·장편을 쓰고 싶지만 매일 쓰는 습관이 없다",
      "설치형 에디터·복잡한 툴은 부담, 노트북 브라우저만으로 시작하고 싶다",
      "로그라인·분량·연재 일정을 한곳에서 관리하기 어렵다",
      "원고 백업·교정 피드백을 별도 도구로 옮기는 번거로움",
    ],
    { y: 1.05, w: 5.2 }
  );
  addCard(slide, pres, {
    x: 5.85,
    y: 1.2,
    w: 3.65,
    h: 1.55,
    title: "목표",
    body: "100일 × 3작품으로\n완결 1편 + 공모전 도전까지\n월~금 습관으로 완주",
    accent: C.rose,
  });
  addCard(slide, pres, {
    x: 5.85,
    y: 3.0,
    w: 3.65,
    h: 1.55,
    title: "한 줄 정의",
    body: "브라우저에서 매일 쌓는\n작가 되기 습관 만들기",
    accent: C.berry,
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 5.85,
    y: 4.75,
    w: 3.65,
    h: 0.55,
    fill: { color: C.berry },
  });
  slide.addText("설치 불필요 · 로컬 저장 · Wi-Fi 접속", {
    x: 5.95,
    y: 4.82,
    w: 3.45,
    h: 0.4,
    fontSize: 12,
    color: C.white,
    align: "center",
    margin: 0,
  });
}

// 3. Solution overview
addSectionSlide(pres, "솔루션 개요", "100일 집필 로드맵을 브라우저 하나로");

{
  const slide = pres.addSlide();
  slide.background = { color: C.light };
  slide.addText("핵심 가치", {
    x: 0.5,
    y: 0.4,
    w: 9,
    h: 0.5,
    fontFace: "Georgia",
    fontSize: 26,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  const cards = [
    ["100일 × 3작품", "작품 1·2·3 순차 해금\n소유자별 독립 주제 세트"],
    ["월~금 습관", "로그라인 1개 + 메인글\n3,000~5,000자"],
    ["Day별 가이드", "100일 프롬프트\n참고 힌트·집필 팁"],
    ["AI 교정", "원문 보존 + JSON 피드백\n오프라인 폴백"],
    ["Notion 백업", "텍스트 + PDF 자동 업로드"],
    ["다중 사용자", "관리자·소유자\n로그인·설정·3일 복구"],
  ];
  cards.forEach(([title, body], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    addCard(slide, pres, {
      x: 0.5 + col * 3.15,
      y: 1.1 + row * 2.15,
      w: 2.95,
      h: 1.95,
      title,
      body,
      accent: i % 2 === 0 ? C.berry : C.rose,
    });
  });
}

// 4. User flow
{
  const slide = pres.addSlide();
  slide.background = { color: C.light };
  slide.addText("사용자 흐름", {
    x: 0.5,
    y: 0.35,
    w: 9,
    h: 0.5,
    fontFace: "Georgia",
    fontSize: 26,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  const steps = [
    ["1", "로그인·설정", "주제·저장 방식"],
    ["2", "집필", "Day N 로그라인 + 메인글"],
    ["3", "교정", "AI 분석·저장"],
    ["4", "캘린더", "100일 완료 현황"],
    ["5", "Notion", "원고 백업"],
  ];
  steps.forEach(([num, title, desc], i) => {
    const x = 0.45 + i * 1.88;
    slide.addShape(pres.shapes.OVAL, {
      x: x + 0.55,
      y: 1.35,
      w: 0.65,
      h: 0.65,
      fill: { color: C.berry },
    });
    slide.addText(num, {
      x: x + 0.55,
      y: 1.35,
      w: 0.65,
      h: 0.65,
      fontSize: 18,
      bold: true,
      color: C.white,
      align: "center",
      valign: "middle",
      margin: 0,
    });
    slide.addText(title, {
      x: x,
      y: 2.15,
      w: 1.75,
      h: 0.4,
      fontSize: 13,
      bold: true,
      color: C.ink,
      align: "center",
      margin: 0,
    });
    slide.addText(desc, {
      x: x,
      y: 2.55,
      w: 1.75,
      h: 0.7,
      fontSize: 10,
      color: C.muted,
      align: "center",
      margin: 0,
    });
    if (i < steps.length - 1) {
      slide.addShape(pres.shapes.LINE, {
        x: x + 1.75,
        y: 1.65,
        w: 0.35,
        h: 0,
        line: { color: C.rose, width: 2 },
      });
    }
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.5,
    y: 3.55,
    w: 9,
    h: 1.65,
    fill: { color: C.white },
    line: { color: C.cream, width: 1 },
  });
  slide.addText(
    [
      { text: "로컬 스토리지", options: { bold: true, color: C.berry, breakLine: true } },
      {
        text: "원고·교정 결과는 브라우저 localStorage에 저장 — 서버 DB 없이도 즉시 사용",
        options: { fontSize: 12, color: C.muted },
      },
    ],
    { x: 0.7, y: 3.75, w: 8.6, h: 1.2, margin: 0 }
  );
}

// 5. Tech stack
{
  const slide = pres.addSlide();
  slide.background = { color: C.berry };
  slide.addText("기술 스택", {
    x: 0.5,
    y: 0.4,
    w: 9,
    h: 0.55,
    fontFace: "Georgia",
    fontSize: 28,
    bold: true,
    color: C.white,
    margin: 0,
  });
  const stack = [
    ["Frontend", "Next.js 16 (App Router)\nReact 19 · TypeScript"],
    ["UI", "Tailwind CSS 4\nshadcn/ui · Lucide"],
    ["AI", "OpenAI API (gpt-4o-mini)\nJSON 교정 + 폴백"],
    ["Export", "jsPDF · pdfkit\nNotion API 연동"],
    ["Fonts", "Noto Sans/Serif KR\nnext/font"],
  ];
  stack.forEach(([label, tech], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 4.85;
    const y = 1.15 + row * 1.35;
    slide.addShape(pres.shapes.RECTANGLE, {
      x,
      y,
      w: 4.55,
      h: 1.15,
      fill: { color: C.white, transparency: 8 },
      line: { color: C.cream, width: 0.5 },
    });
    slide.addText(label, {
      x: x + 0.2,
      y: y + 0.12,
      w: 1.2,
      h: 0.35,
      fontSize: 11,
      bold: true,
      color: C.cream,
      margin: 0,
    });
    slide.addText(tech, {
      x: x + 1.35,
      y: y + 0.12,
      w: 3.05,
      h: 0.9,
      fontSize: 12,
      color: C.white,
      margin: 0,
    });
  });
}

// 6. Architecture
{
  const slide = pres.addSlide();
  slide.background = { color: C.light };
  slide.addText("아키텍처", {
    x: 0.5,
    y: 0.35,
    w: 9,
    h: 0.5,
    fontFace: "Georgia",
    fontSize: 26,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  addBullets(
    slide,
    [
      "app/ — /, /login, /works-setup, /write, /review, /calendar",
      "components/ — Dashboard, WritingPage, ReviewPage, Setup",
      "lib/ — storage, work-presets, user-management, notion-sync",
      "app/api/analyze — OpenAI 교정 API",
      "app/api/settings — 관리자·소유자 설정 JSON",
      "app/api/notion/sync — 원고 PDF·텍스트 업로드",
    ],
    { y: 0.95, w: 5.4, fontSize: 12 }
  );
  slide.addChart(
    pres.charts.PIE,
    [
      {
        name: "구성",
        labels: ["UI·페이지", "프롬프트·데이터", "API·연동"],
        values: [45, 35, 20],
      },
    ],
    {
      x: 5.6,
      y: 1.0,
      w: 4.0,
      h: 3.8,
      chartColors: [C.berry, C.rose, C.cream],
      showLegend: true,
      legendPos: "b",
      showTitle: true,
      title: "코드 영역 비중(개념)",
      titleColor: C.ink,
      titleFontSize: 11,
    }
  );
}

// 7. AI Review
{
  const slide = pres.addSlide();
  slide.background = { color: C.light };
  slide.addText("AI 교정 (원문 보존)", {
    x: 0.5,
    y: 0.35,
    w: 9,
    h: 0.5,
    fontFace: "Georgia",
    fontSize: 26,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  addCard(slide, pres, {
    x: 0.5,
    y: 1.05,
    w: 4.35,
    h: 2.0,
    title: "원칙",
    body: "작가 원고를 절대 수정하지 않음\n인용은 따옴표로 그대로 복사\n장르별 시스템 프롬프트",
  });
  addCard(slide, pres, {
    x: 0.5,
    y: 3.25,
    w: 4.35,
    h: 1.85,
    title: "출력",
    body: "문체·구조·캐릭터·대화·장면\n강점 / 개선점 / 다음 Day 제안\nJSON 검증 + 로컬 캐시",
  });
  addCard(slide, pres, {
    x: 5.1,
    y: 1.05,
    w: 4.4,
    h: 4.05,
    title: "폴백",
    body: "OPENAI_API_KEY 없을 때\n규칙 기반 enhanced fallback\n오프라인에서도 교정 화면 사용 가능",
    accent: C.rose,
  });
}

// 8. 3 works
{
  const slide = pres.addSlide();
  slide.background = { color: C.light };
  slide.addText("3작품 로드맵", {
    x: 0.5,
    y: 0.35,
    w: 9,
    h: 0.5,
    fontFace: "Georgia",
    fontSize: 26,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  const works = [
    ["작품 1", "저주받은 왕자와 마법사의 딸", "6종 주제 풀", "즉시 시작"],
    ["작품 2", "비 오는 날, 너의 목소리", "작품별 랜덤 변경", "1작품 20일+ 해금"],
    ["작품 3", "검은 없고, 마음만 있을 뿐", "이전 주제 복원", "2작품 20일+ 해금"],
  ];
  works.forEach(([badge, title, feature, lock], i) => {
    const y = 1.05 + i * 1.45;
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.5,
      y,
      w: 9,
      h: 1.25,
      fill: { color: C.white },
      line: { color: C.cream, width: 1 },
      shadow: makeShadow(),
    });
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.5,
      y,
      w: 0.9,
      h: 1.25,
      fill: { color: C.berry },
    });
    slide.addText(badge, {
      x: 0.5,
      y,
      w: 0.9,
      h: 1.25,
      fontSize: 12,
      bold: true,
      color: C.white,
      align: "center",
      valign: "middle",
      margin: 0,
    });
    slide.addText(title, {
      x: 1.55,
      y: y + 0.15,
      w: 5.5,
      h: 0.4,
      fontSize: 14,
      bold: true,
      color: C.ink,
      margin: 0,
    });
    slide.addText(`${feature} · ${lock}`, {
      x: 1.55,
      y: y + 0.55,
      w: 5.5,
      h: 0.5,
      fontSize: 11,
      color: C.muted,
      margin: 0,
    });
    slide.addText("100일", {
      x: 8.0,
      y: y + 0.35,
      w: 1.2,
      h: 0.5,
      fontSize: 18,
      bold: true,
      color: C.rose,
      align: "right",
      margin: 0,
    });
  });
}

// 9. Design
{
  const slide = pres.addSlide();
  slide.background = { color: C.cream };
  slide.addText("UI/UX", {
    x: 0.5,
    y: 0.35,
    w: 9,
    h: 0.5,
    fontFace: "Georgia",
    fontSize: 26,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  const uiPoints = [
    "와인·크림 톤(primary #881337) — 집필·문학 무드",
    "Noto Serif/Sans KR — 가독성·한글 타이포",
    "글자 수 실시간 표시(3k~5k 목표)",
    "주말 알림 + 보충 작성 허용",
    "Sticky 헤더·카드형 대시보드·100일 캘린더",
  ];
  addBullets(slide, uiPoints, { y: 1.0, w: 5.0, fontSize: 13 });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 5.5,
    y: 1.0,
    w: 4.0,
    h: 4.2,
    fill: { color: C.white },
    line: { color: C.rose, width: 2 },
  });
  slide.addText("브라우저 미리보기", {
    x: 5.7,
    y: 1.2,
    w: 3.6,
    h: 0.4,
    fontSize: 12,
    bold: true,
    color: C.berry,
    margin: 0,
  });
  slide.addText("http://localhost:3000\n\n대시보드 → 집필 → 교정", {
    x: 5.7,
    y: 2.0,
    w: 3.6,
    h: 2.5,
    fontSize: 14,
    color: C.muted,
    align: "center",
    valign: "middle",
    margin: 0,
  });
}

// 10. Closing
{
  const slide = pres.addSlide();
  slide.background = { color: C.berry };
  slide.addText("정리", {
    x: 0.5,
    y: 0.5,
    w: 9,
    h: 0.55,
    fontFace: "Georgia",
    fontSize: 30,
    bold: true,
    color: C.white,
    margin: 0,
  });
  slide.addText(
    [
      {
        text: "작가 되기 습관 만들기",
        options: { fontSize: 22, bold: true, color: C.cream, breakLine: true },
      },
      {
        text: "브라우저만으로 100일 집필 습관 → 3작품 완결 → 공모전 도전",
        options: { fontSize: 15, color: C.white, breakLine: true, paraSpaceAfter: 14 },
      },
      {
        text: "Next.js 풀스택 웹앱 · AI 교정 · Notion 백업 · 로컬 우선",
        options: { fontSize: 13, color: C.cream },
      },
    ],
    { x: 0.5, y: 1.5, w: 9, h: 2.5, margin: 0 }
  );
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.5,
    y: 4.35,
    w: 9,
    h: 0.75,
    fill: { color: C.rose },
  });
  slide.addText("github.com/hyun06153-dot/novel · localhost:3000", {
    x: 0.6,
    y: 4.48,
    w: 8.8,
    h: 0.5,
    fontSize: 13,
    color: C.white,
    align: "center",
    margin: 0,
  });
}

mkdirSync(outDir, { recursive: true });
await pres.writeFile({ fileName: outFile });
console.log("Created:", outFile);
