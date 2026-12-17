import { CONTACT_FIELDS, SECTIONS } from "../surveyData.js";

export const QUESTIONS = SECTIONS.flatMap((s) => s.questions.map((q) => ({ ...q, section: s.title })));

const otherLabelOf = (q) => q.options?.find((o) => typeof o === "object")?.label;

// Turn one stored answer into plain text.
export function answerText(q, value) {
  if (value == null) return "";
  if (q.type === "text") return String(value).trim();
  if (q.type === "nps") return typeof value === "number" ? String(value) : "";
  if (q.type === "table") return q.rows.map((r) => (value[r] != null ? `${r}: ${value[r]}` : "")).filter(Boolean).join(" | ");
  const picked = q.type === "multi" ? value.picked || [] : value.picked ? [value.picked] : [];
  const other = value.other?.trim();
  const otherLabel = otherLabelOf(q);
  return picked.map((p) => (other && p === otherLabel ? `${p}: ${other}` : p)).join("; ");
}

export function contactOf(answers) {
  return {
    agency: answers?.agency || "",
    contact: answers?.contact || "",
    email: answers?.email || "",
    mobile: answers?.mobile || "",
  };
}

// Average of the 1 to 5 ratings in a table answer (N/A is ignored). Returns null if none.
export function tableAverage(q, value) {
  const nums = q.rows.map((r) => value?.[r]).filter((n) => typeof n === "number");
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
}

// Net Promoter Score style summary from Q22 (0 to 10).
export function npsSummary(rows) {
  const scores = rows.map((r) => r.answers?.q22).filter((n) => typeof n === "number");
  if (!scores.length) return null;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const promoters = scores.filter((n) => n >= 9).length;
  const detractors = scores.filter((n) => n <= 6).length;
  return { avg, count: scores.length, promoterPct: (promoters / scores.length) * 100, nps: Math.round(((promoters - detractors) / scores.length) * 100) };
}

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

// One column per question; rating tables get one column per row so they can be analysed in a spreadsheet.
const columns = () =>
  QUESTIONS.flatMap((q) =>
    q.type === "table"
      ? q.rows.map((r) => ({ head: `Q${q.n}. ${q.text} - ${r}`, get: (a) => a[q.id]?.[r] ?? "" }))
      : [{ head: `Q${q.n}. ${q.text}`, get: (a) => answerText(q, a[q.id]) }]
  );

export function toCsv(rows) {
  const cols = columns();
  const head = ["Submitted", ...CONTACT_FIELDS.map((f) => f.label), ...cols.map((c) => c.head)];
  const lines = rows.map((r) => {
    const a = r.answers || {};
    return [new Date(r.created_at).toLocaleString(), ...CONTACT_FIELDS.map((f) => a[f.id] || ""), ...cols.map((c) => c.get(a))];
  });
  return [head, ...lines].map((l) => l.map(csvCell).join(",")).join("\r\n");
}
