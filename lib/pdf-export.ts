import PDFDocument from "pdfkit";
import path from "path";
import type { DiaryEntry } from "@/lib/types";
import { getWork } from "@/data/works";
import { getDayPrompt } from "@/lib/prompts";
import { formatDate } from "@/lib/utils";

type PDFDoc = InstanceType<typeof PDFDocument>;

const FONT_PATH = path.join(
  process.cwd(),
  "public",
  "fonts",
  "Malgun.ttf"
);

function createDoc(): PDFDoc {
  const doc = new PDFDocument({ margin: 50, size: "A4" });
  try {
    doc.font(FONT_PATH);
  } catch {
    doc.font("Helvetica");
  }
  return doc;
}

function docToBuffer(doc: PDFDoc): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(Buffer.from(c)));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}

export async function generateEntryPdf(entry: DiaryEntry): Promise<Buffer> {
  const work = getWork(entry.workId);
  const prompt = getDayPrompt(entry.workId, entry.day);
  const doc = createDoc();

  doc.fontSize(18).text(`${work?.title ?? entry.workId} — Day ${entry.day}`, {
    underline: true,
  });
  doc.moveDown(0.5);
  doc.fontSize(10).fillColor("#666");
  doc.text(`${work?.genre ?? ""} | ${prompt?.phaseLabel ?? ""}`);
  if (entry.savedAt) doc.text(`저장: ${formatDate(entry.savedAt)}`);
  doc.moveDown();
  doc.fillColor("#000");

  if (entry.logline) {
    doc.fontSize(13).text("■ 로그라인", { continued: false });
    doc.moveDown(0.3);
    doc.fontSize(11).text(entry.logline);
    doc.moveDown();
  }

  doc.fontSize(13).text("■ 메인글");
  doc.moveDown(0.3);
  doc.fontSize(11).text(entry.mainContent, { align: "left", lineGap: 4 });
  doc.moveDown();
  doc.fontSize(9).fillColor("#888");
  doc.text(`글자 수(공백 제외): ${entry.charCount.toLocaleString()}자`);

  return docToBuffer(doc);
}

export async function generateWorkPdf(
  workId: string,
  entries: DiaryEntry[]
): Promise<Buffer> {
  const work = getWork(workId);
  const doc = createDoc();

  doc.fontSize(20).text(work?.title ?? workId, { underline: true });
  doc.moveDown(0.5);
  doc.fontSize(11).fillColor("#444").text(work?.synopsis ?? "");
  doc.moveDown();
  doc.fillColor("#000").text(`총 ${entries.length}일분 원고`);
  doc.moveDown();

  for (const entry of [...entries].sort((a, b) => a.day - b.day)) {
    doc.addPage();
    doc.fontSize(14).text(`Day ${entry.day}`, { underline: true });
    doc.moveDown(0.3);
    if (entry.logline) {
      doc.fontSize(10).fillColor("#555").text(`[로그라인] ${entry.logline}`);
      doc.moveDown(0.5);
    }
    doc.fillColor("#000").fontSize(11).text(entry.mainContent, { lineGap: 4 });
  }

  return docToBuffer(doc);
}

export function entryToPlainText(entry: DiaryEntry): string {
  const work = getWork(entry.workId);
  const prompt = getDayPrompt(entry.workId, entry.day);
  return [
    `# ${work?.title ?? entry.workId} — Day ${entry.day}`,
    `${work?.genre ?? ""} | ${prompt?.phaseLabel ?? ""}`,
    entry.savedAt ? `저장: ${formatDate(entry.savedAt)}` : "",
    "",
    "## 로그라인",
    entry.logline || "(없음)",
    "",
    "## 메인글",
    entry.mainContent,
    "",
    `---`,
    `글자 수: ${entry.charCount.toLocaleString()}자`,
  ]
    .filter(Boolean)
    .join("\n");
}
