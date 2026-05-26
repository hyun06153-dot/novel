import type { DiaryEntry } from "@/lib/types";
import { entryToPlainText, generateEntryPdf, generateWorkPdf } from "@/lib/pdf-export";
import { getWork } from "@/data/works";

const NOTION_VERSION = "2022-06-28";

function getNotionConfig(pageIdOverride?: string) {
  const token = process.env.NOTION_API_KEY;
  const pageId =
    pageIdOverride ??
    process.env.NOTION_PAGE_ID ??
    "36c5da8c13d0801697edc7f57a5ed48b";
  if (!token) throw new Error("NOTION_API_KEY가 설정되지 않았습니다.");
  if (!pageId) throw new Error("Notion 페이지 ID가 설정되지 않았습니다.");
  return { token, pageId: pageId.replace(/-/g, "") };
}

async function notionFetch(
  path: string,
  token: string,
  options: RequestInit = {}
) {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Notion API ${res.status}: ${err}`);
  }

  return res.json();
}

function chunkText(text: string, size = 1800): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + size));
    i += size;
  }
  return chunks;
}

function textToBlocks(text: string): Record<string, unknown>[] {
  return chunkText(text).map((chunk) => ({
    object: "block",
    type: "paragraph",
    paragraph: {
      rich_text: [{ type: "text", text: { content: chunk } }],
    },
  }));
}

async function uploadFileToNotion(
  token: string,
  filename: string,
  buffer: Buffer
): Promise<string> {
  const createRes = await fetch("https://api.notion.com/v1/file_uploads", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": "2022-06-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filename,
      content_type: "application/pdf",
    }),
  });

  if (!createRes.ok) {
    throw new Error(`File upload create failed: ${await createRes.text()}`);
  }

  const uploadMeta = await createRes.json();
  const uploadUrl = uploadMeta.upload_url;
  const fileUploadId = uploadMeta.id;

  const sendRes = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": "2022-06-28",
      "Content-Type": "application/pdf",
    },
    body: new Uint8Array(buffer),
  });

  if (!sendRes.ok) {
    throw new Error(`File upload send failed: ${await sendRes.text()}`);
  }

  return fileUploadId as string;
}

async function createChildPage(
  token: string,
  parentId: string,
  title: string,
  textContent: string,
  pdfBuffer?: Buffer,
  pdfName?: string
) {
  const children: Record<string, unknown>[] = [...textToBlocks(textContent)];

  if (pdfBuffer && pdfName) {
    try {
      const fileId = await uploadFileToNotion(token, pdfName, pdfBuffer);
      children.push({
        object: "block",
        type: "file",
        file: {
          type: "file_upload",
          file_upload: { id: fileId },
          name: pdfName,
        },
      });
    } catch {
      children.push({
        object: "block",
        type: "paragraph",
        paragraph: {
          rich_text: [
            {
              type: "text",
              text: {
                content: `[PDF: ${pdfName} — 파일 업로드 API 미지원 시 웹에서 다운로드]`,
              },
            },
          ],
        },
      });
    }
  }

  return notionFetch("/pages", token, {
    method: "POST",
    body: JSON.stringify({
      parent: { page_id: parentId },
      properties: {
        title: {
          title: [{ text: { content: title } }],
        },
      },
      children: children.slice(0, 100),
    }),
  });
}

export type NotionSyncResult = {
  synced: number;
  pages: { day: number; url?: string }[];
  errors: string[];
};

export async function syncEntriesToNotion(
  workId: string,
  entries: DiaryEntry[],
  notionPageId?: string
): Promise<NotionSyncResult> {
  const { token, pageId } = getNotionConfig(notionPageId);
  const work = getWork(workId);
  const result: NotionSyncResult = { synced: 0, pages: [], errors: [] };

  await notionFetch(`/pages/${pageId}`, token);

  for (const entry of entries.sort((a, b) => a.day - b.day)) {
    try {
      const text = entryToPlainText(entry);
      const pdf = await generateEntryPdf(entry);
      const title = `${work?.title ?? workId} — Day ${entry.day}`;
      const pdfName = `${workId}-day-${entry.day}.pdf`;

      const page = await createChildPage(
        token,
        pageId,
        title,
        text,
        pdf,
        pdfName
      );

      result.synced++;
      result.pages.push({ day: entry.day, url: page.url });
    } catch (e) {
      result.errors.push(
        `Day ${entry.day}: ${e instanceof Error ? e.message : "unknown"}`
      );
    }
  }

  if (entries.length > 0) {
    try {
      const fullPdf = await generateWorkPdf(workId, entries);
      const fullText = entries
        .map((e) => entryToPlainText(e))
        .join("\n\n---\n\n");
      await createChildPage(
        token,
        pageId,
        `[전체 PDF] ${work?.title ?? workId}`,
        fullText.slice(0, 5000) + (fullText.length > 5000 ? "\n\n(전체 텍스트는 Day별 페이지 참조)" : ""),
        fullPdf,
        `${workId}-complete.pdf`
      );
    } catch (e) {
      result.errors.push(
        `전체 PDF: ${e instanceof Error ? e.message : "unknown"}`
      );
    }
  }

  return result;
}

export async function setupNotionIndexPage(
  notionPageId?: string
): Promise<{ url?: string }> {
  const { token, pageId } = getNotionConfig(notionPageId);

  await notionFetch(`/blocks/${pageId}/children`, token, {
    method: "POST",
    body: JSON.stringify({
      children: [
        {
          object: "block",
          type: "heading_1",
          heading_1: {
            rich_text: [{ text: { content: "작가 되기 습관 만들기 — 원고 보관소" } }],
          },
        },
        {
          object: "block",
          type: "paragraph",
          paragraph: {
            rich_text: [
              {
                text: {
                  content:
                    "월~금 집필 원고가 Day별 텍스트 + PDF로 자동 업로드됩니다. 웹페이지에서 「Notion 업로드」 버튼을 누르세요.",
                },
              },
            ],
          },
        },
        {
          object: "block",
          type: "bulleted_list_item",
          bulleted_list_item: {
            rich_text: [{ text: { content: "작품 1 — 저주받은 왕자와 마법사의 딸" } }],
          },
        },
        {
          object: "block",
          type: "bulleted_list_item",
          bulleted_list_item: {
            rich_text: [{ text: { content: "작품 2 — 비 오는 날, 너의 목소리" } }],
          },
        },
        {
          object: "block",
          type: "bulleted_list_item",
          bulleted_list_item: {
            rich_text: [{ text: { content: "작품 3 — 검은 없고, 마음만 있을 뿐" } }],
          },
        },
      ],
    }),
  });

  const page = await notionFetch(`/pages/${pageId}`, token);
  return { url: page.url };
}
