import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase.js";
import Appearance from "./Appearance.jsx";
import Admins from "./Admins.jsx";
import { QUESTIONS, answerText, contactOf, npsSummary, toCsv } from "../lib/format.js";

const fmt = (d) => new Date(d).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });

function Stat({ label, value }) {
  return (
    <div className="flex-1 rounded-[20px] bg-white p-5">
      <p className="text-sm text-brand-muted">{label}</p>
      <p className="font-head text-[32px] leading-10">{value}</p>
    </div>
  );
}

function Detail({ row, onClose }) {
  const a = row.answers || {};
  const c = contactOf(a);
  let lastSection = "";
  return (
    <div className="fixed inset-0 z-10 flex justify-end bg-black/40" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Survey response"
        className="h-full w-full max-w-[560px] overflow-y-auto bg-brand-cream p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-head text-xl">{c.agency || "Unnamed agency"}</h2>
            <p className="text-sm text-brand-muted">{fmt(row.created_at)}</p>
          </div>
          <button onClick={onClose} className="min-h-[44px] rounded-full border-2 border-brand-ink px-4 font-bodysemi text-sm">
            Close
          </button>
        </div>

        <dl className="mb-6 grid gap-1 rounded-2xl bg-white p-4 text-sm">
          <div><dt className="inline font-bodysemi">Contact person: </dt><dd className="inline">{c.contact || "—"}</dd></div>
          <div><dt className="inline font-bodysemi">Email: </dt><dd className="inline">{c.email || "—"}</dd></div>
          <div><dt className="inline font-bodysemi">Mobile/Viber/WhatsApp: </dt><dd className="inline">{c.mobile || "—"}</dd></div>
        </dl>

        {QUESTIONS.map((q) => {
          const head = q.section !== lastSection ? q.section : null;
          lastSection = q.section;
          const text = answerText(q, a[q.id]);
          return (
            <div key={q.id}>
              {head ? <h3 className="mb-2 mt-6 font-headsemi text-brand-bluetext">{head}</h3> : null}
              <div className="mb-2 rounded-2xl bg-white p-4">
                <p className="font-bodysemi text-sm">{q.n}. {q.text}</p>
                {q.type === "table" && text ? (
                  <ul className="mt-2 divide-y divide-[#F1E8DA] text-[14px]">
                    {q.rows.map((r) => (
                      <li key={r} className="flex justify-between gap-4 py-1.5"><span>{r}</span><span className="font-bodysemi">{a[q.id]?.[r] ?? "—"}</span></li>
                    ))}
                  </ul>
                ) : (
                  <p className={`mt-1 text-[15px] ${text ? "" : "text-brand-muted"}`}>{text || "No answer"}</p>
                )}
              </div>
            </div>
          );
        })}
      </aside>
    </div>
  );
}

export default function Dashboard({ email }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error } = await supabase
      .from("survey_responses")
      .select("id, created_at, answers")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) setError("Unable to load the responses. " + error.message);
    else setRows(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const q1 = QUESTIONS.find((q) => q.id === "q1");
    const q7 = QUESTIONS.find((q) => q.id === "q7");

  const filtered = useMemo(() => {
    const s = query.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => JSON.stringify(r.answers).toLowerCase().includes(s));
  }, [rows, query]);

  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const lastWeek = rows.filter((r) => new Date(r.created_at).getTime() >= weekAgo).length;
  const nps = useMemo(() => npsSummary(rows), [rows]);

  const [tab, setTab] = useState("responses");

  const exportCsv = () => {
    const blob = new Blob(["﻿" + toCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `potb-survey-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <header className="border-b border-[#EADFD0] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-5 py-2 md:px-8">
          <div className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}potb-logo.png`} alt="POTB" className="h-16 w-16 object-contain" />
            <span className="font-head text-lg">Survey Admin</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-brand-muted sm:inline">{email}</span>
            <button onClick={() => supabase.auth.signOut()} className="min-h-[44px] rounded-full border-2 border-brand-ink px-5 font-bodysemi">
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-8 md:px-8">
        <div className="flex gap-2" role="tablist">
          {[["responses", "Responses"], ["appearance", "Appearance"], ["admins", "Admins"]].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-[40px] rounded-full border-2 px-5 font-bodysemi text-sm ${tab === id ? "border-brand-navy bg-brand-navy text-white" : "border-[#EADFD0] bg-white text-brand-muted"}`}>
              {label}
            </button>
          ))}
        </div>

        {tab === "appearance" ? <Appearance /> : tab === "admins" ? <Admins /> : (
        <>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Stat label="Total responses" value={rows.length} />
          <Stat label="Last 7 days" value={lastWeek} />
          <Stat label="Avg. recommend score (0–10)" value={nps ? nps.avg.toFixed(1) : "—"} />
          <Stat label="Promoters (score 9–10)" value={nps ? `${Math.round(nps.promoterPct)}%` : "—"} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search agency, name, answers..."
            aria-label="Search responses"
            className="min-h-[48px] min-w-[240px] flex-1 rounded-xl border-2 border-[#EADFD0] bg-white px-4 text-[15px] focus:border-brand-blue focus:outline-none"
          />
          <button onClick={load} className="min-h-[48px] rounded-full border-2 border-brand-ink px-5 font-bodysemi text-sm">
            Refresh
          </button>
          <button
            onClick={exportCsv}
            disabled={!filtered.length}
            className="min-h-[48px] rounded-full bg-brand-yellow2 px-6 font-head text-sm transition hover:brightness-105 disabled:opacity-50"
          >
            Export CSV
          </button>
        </div>

        {error ? <p role="alert" className="font-bodysemi text-sm text-[#B3261E]">{error}</p> : null}

        <div className="overflow-x-auto rounded-[20px] bg-white">
          <table className="w-full min-w-[760px] text-left text-[14px]">
            <thead className="border-b border-[#EADFD0] text-brand-muted">
              <tr>
                {["Submitted", "Agency", "Contact", "Package", "Satisfaction", "Recommend"].map((h) => (
                  <th key={h} className="px-4 py-3 font-bodysemi">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-brand-muted">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-brand-muted">{rows.length ? "No results match your search." : "No responses yet."}</td></tr>
              ) : (
                filtered.map((r) => {
                  const c = contactOf(r.answers);
                  return (
                    <tr key={r.id} className="cursor-pointer border-b border-[#F3EBDD] last:border-0 hover:bg-brand-cream" onClick={() => setOpen(r)}>
                      <td className="whitespace-nowrap px-4 py-3">{fmt(r.created_at)}</td>
                      <td className="px-4 py-3 font-bodysemi">
                        <button className="text-left" onClick={(e) => { e.stopPropagation(); setOpen(r); }}>{c.agency || "—"}</button>
                      </td>
                      <td className="px-4 py-3">{c.contact || "—"}</td>
                      <td className="px-4 py-3">{answerText(q1, r.answers?.q1) || "—"}</td>
                      <td className="px-4 py-3">{answerText(q7, r.answers?.q7) || "—"}</td>
                      <td className="px-4 py-3">{typeof r.answers?.q22 === "number" ? `${r.answers.q22} / 10` : "—"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {rows.length >= 1000 ? <p className="text-sm text-brand-muted">Showing the latest 1,000 responses.</p> : null}
        </>
        )}
      </main>

      {open ? <Detail row={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}
