import { CONTACT_FIELDS, SECTIONS } from "../surveyData.js";

export const QUESTIONS = SECTIONS.flatMap((s) => s.questions.map((q) => ({ ...q, section: s.title })));

// Turn one stored answer into plain text.
export function answerText(q, value) {
  if (value == null) return "";
  if (q.type === "text") return String(value).trim();
  if (q.type === "top3") return (value || []).map((v) => v.trim()).filter(Boolean).join(" | ");
  const picked = q.type === "multi" ? value.picked || [] : value.picked ? [value.picked] : [];
  const other = value.other?.trim();
  return picked.map((p) => (other && /^others$/i.test(p) ? `Others: ${other}` : p)).join("; ");
}

export function contactOf(answers) {
  return {
    agency: answers?.agency || "",
    contact: answers?.contact || "",
    mobile: answers?.mobile || "",
  };
}

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export function toCsv(rows) {
  const head = ["Submitted", ...CONTACT_FIELDS.map((f) => f.label), ...QUESTIONS.map((q) => `Q${q.n}. ${q.text}`)];
  const lines = rows.map((r) => {
    const a = r.answers || {};
    return [
      new Date(r.created_at).toLocaleString(),
      ...CONTACT_FIELDS.map((f) => a[f.id] || ""),
      ...QUESTIONS.map((q) => answerText(q, a[q.id])),
    ];
  });
  return [head, ...lines].map((l) => l.map(csvCell).join(",")).join("\r\n");
}
