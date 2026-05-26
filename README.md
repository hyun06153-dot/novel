# 작가 되기 습관 만들기

브라우저에서 매일 쌓는 **100일 × 3작품** 웹 집필 습관 플랫폼입니다.

- **로컬 실행:** [http://localhost:3000](http://localhost:3000)
- **저장소:** [github.com/hyun06153-dot/novel](https://github.com/hyun06153-dot/novel)
- **포트폴리오:** `portfolio/작가-되기-습관-만들기-포트폴리오.pptx`

## 주요 기능

- 작품 1·2·3 순차 해금, Day별 로그라인·메인글(3,000~5,000자) 집필
- 작품별 주제 랜덤 변경·이전 주제 복원
- AI 교정(원문 보존) + Notion 텍스트·PDF 백업
- 관리자·소유자 다중 계정, 소유자 3일 이내 복구

## 시작하기

```bash
npm install
cp .env.example .env.local   # OpenAI·Notion 키 (선택)
npm run dev
```

브라우저에서 `http://localhost:3000` 을 엽니다.

## 포트폴리오 PPT 재생성

```bash
node scripts/build-portfolio-pptx.mjs
```

## 기술 스택

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · OpenAI API · Notion API
