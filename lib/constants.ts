export const ADMIN_EMAIL = "hyun06153@gmail.com";

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Notion URL 또는 page ID에서 page ID 추출 */
export function extractNotionPageId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // 32자 hex (하이픈 없음)
  const bare = trimmed.replace(/-/g, "");
  if (/^[0-9a-f]{32}$/i.test(bare)) return bare;

  // notion.so URL
  const urlMatch = trimmed.match(/([0-9a-f]{32})(?:\?|$)/i);
  if (urlMatch) return urlMatch[1];

  // notion.so/Title-{id} 형식
  const dashMatch = trimmed.match(/-([0-9a-f]{32})(?:\?|$)/i);
  if (dashMatch) return dashMatch[1];

  return null;
}

export function notionPageUrl(pageId: string): string {
  const id = pageId.replace(/-/g, "");
  return `https://www.notion.so/${id}`;
}
