import type { Work } from "@/lib/types";

export const WORKS: Work[] = [
  {
    id: "romance-fantasy",
    title: "저주받은 왕자와 마법사의 딸",
    genre: "",
    description:
      "100일간의 연재로 한 편의 완결 작품을 완성합니다. 아래 주제·설정은 집필 참고 힌트입니다.",
    totalDays: 100,
    synopsis:
      "왕국 최고의 마법 아카데미, 그곳에서 저주로 인해 왕위를 포기한 왕자와 평범해 보이지만 고대 마법의 혈통을 이은 소녀가 만난다. 서로의 상처를 치유하며 진정한 사랑과 운명을 찾아가는 이야기.",
  },
  {
    id: "modern",
    title: "비 오는 날, 너의 목소리",
    genre: "",
    description:
      "100일간의 일기로 한 편의 완결 작품을 완성합니다. 아래 주제·설정은 집필 참고 힌트입니다.",
    totalDays: 100,
    synopsis:
      "바쁜 서울, 퇴근길 지하철에서 시작된 인연. 서로 다른 세계를 살던 두 사람이 우연과 선택 속에서 사랑을 깨닫는 이야기.",
  },
  {
    id: "wuxia",
    title: "검은 없고, 마음만 있을 뿐",
    genre: "",
    description:
      "100일간의 집필로 장편 한 편을 완성합니다. 아래 주제·설정은 집필 참고 힌트입니다.",
    totalDays: 100,
    synopsis:
      "검을 버린 전설의 검객과 복수를 꿈꾸는 소녀. 강호의 음모와 혈맹, 그리고 진정한 무(武)의 의미를 찾아가는 대서사.",
  },
];

export function getWork(id: string) {
  return WORKS.find((w) => w.id === id);
}
