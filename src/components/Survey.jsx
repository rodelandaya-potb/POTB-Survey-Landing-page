import { useState } from "react";
import { CONTACT_FIELDS, SECTIONS } from "../surveyData.js";
import { PRIVACY, PRIVACY_EMAIL } from "../privacyNotice.js";
import { supabase } from "../lib/supabase.js";
import { ArrowRight } from "./Icons.jsx";

const inputCls =
  "min-h-[48px] w-full rounded-xl border-2 border-[#EADFD0] bg-white px-4 py-3 text-[15px] text-brand-ink placeholder:text-[#8aa0ad] focus:border-brand-blue focus:outline-none";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Is this question answered? Optional questions always count as answered.
function isAnswered(q, v) {
  if (q.optional) return true;
  if (q.type === "text") return Boolean(String(v || "").trim());
  if (q.type === "nps") return typeof v === "number";
  if (q.type === "table") return q.rows.every((r) => v && v[r] != null);
  if (q.type === "multi") return (v?.picked || []).length > 0;
  return Boolean(v?.picked);
}

function Option({ label, on, round, onClick }) {
  return (
    <button
      type="button"
      role={round ? "radio" : "checkbox"}
      aria-checked={on}
      onClick={onClick}
      className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-left text-[15px] leading-5 ${
        on ? "border-brand-blue bg-brand-chip" : "border-[#EADFD0] bg-white"
      }`}
    >
      <span
        className={`flex h-6 w-6 flex-none items-center justify-center border-2 ${round ? "rounded-full" : "rounded-md"} ${
          on ? "border-brand-blue bg-brand-blue" : "border-brand-muted bg-white"
        }`}
      >
        {on ? <span className={`h-2.5 w-2.5 bg-white ${round ? "rounded-full" : "rounded-sm"}`} /> : null}
      </span>
      <span className="flex-1">{label}</span>
    </button>
  );
}

const chip = (on) =>
  `flex min-h-[44px] items-center justify-center rounded-xl border-2 px-1 font-bodysemi text-[14px] ${
    on ? "border-brand-blue bg-brand-chip text-brand-ink" : "border-[#EADFD0] bg-white text-brand-muted"
  }`;

function RatingTable({ q, value, setAnswer }) {
  const v = value || {};
  const set = (row, val) => setAnswer(q.id, (prev) => ({ ...(prev || {}), [row]: val }));
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[13px] leading-5 text-brand-muted">{q.scaleNote}</p>
      {q.rows.map((row) => (
        <div key={row} className="flex flex-col gap-2 border-t border-[#F1E8DA] pt-3" role="radiogroup" aria-label={row}>
          <p className="text-[15px] leading-5">{row}</p>
          <div className="grid grid-cols-6 gap-2">
            {[1, 2, 3, 4, 5, "N/A"].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={v[row] === n}
                aria-label={n === "N/A" ? "Not applicable" : `${n}, ${q.scale[n - 1]}`}
                onClick={() => set(row, n)}
                className={`${chip(v[row] === n)} ${n === "N/A" ? "text-[12px]" : ""}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Scale010({ q, value, setAnswer }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-11" role="radiogroup" aria-label={q.text}>
        {Array.from({ length: 11 }, (_, n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} onClick={() => setAnswer(q.id, n)} className={chip(value === n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between gap-4 text-[12px] text-brand-muted">
        <span>{q.low}</span>
        <span className="text-right">{q.high}</span>
      </div>
    </div>
  );
}

function Question({ q, answers, setAnswer }) {
  const value = answers[q.id];

  if (q.type === "text") {
    return (
      <textarea
        value={value || ""}
        onChange={(e) => setAnswer(q.id, e.target.value)}
        placeholder="Your answer"
        aria-label={q.text}
        rows={5}
        className={inputCls}
      />
    );
  }

  if (q.type === "table") return <RatingTable q={q} value={value} setAnswer={setAnswer} />;
  if (q.type === "nps") return <Scale010 q={q} value={value} setAnswer={setAnswer} />;

  const isMulti = q.type === "multi";
  const picked = isMulti ? value?.picked || [] : value?.picked ? [value.picked] : [];
  const otherLabel = q.options.find((o) => typeof o === "object")?.label;
  const otherOn = otherLabel && picked.includes(otherLabel);

  const toggle = (label) =>
    setAnswer(q.id, (prev) => {
      const cur = isMulti ? prev?.picked || [] : [];
      if (!isMulti) return { ...prev, picked: label };
      if (cur.includes(label)) return { ...prev, picked: cur.filter((p) => p !== label) };
      if (cur.length >= q.max) return prev;
      return { ...prev, picked: [...cur, label] };
    });

  return (
    <div className="flex flex-col gap-2.5" role={isMulti ? "group" : "radiogroup"} aria-label={q.text}>
      {q.options.map((o) => {
        const label = typeof o === "string" ? o : o.label;
        return <Option key={label} label={label} on={picked.includes(label)} round={!isMulti} onClick={() => toggle(label)} />;
      })}
      {otherOn ? (
        <input
          value={value?.other || ""}
          onChange={(e) => setAnswer(q.id, (prev) => ({ ...prev, other: e.target.value }))}
          placeholder="Please specify"
          aria-label="Others, please specify"
          className={inputCls}
        />
      ) : null}
    </div>
  );
}

function PrivacyNotice({ onAgree, onExit }) {
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState(false);
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-5 pb-16 pt-6 md:px-8">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onExit} className="min-h-[44px] font-bodysemi text-[15px] text-brand-bluetext">
          ← Exit
        </button>
      </div>
      <div className="step-in flex flex-col gap-5">
        <div>
          <span className="rounded-full bg-brand-chip px-3 py-1 font-bodysemi text-[13px] text-brand-bluetext">Before you begin</span>
          <h1 className="mt-3 font-head text-[28px] leading-9 md:text-[34px] md:leading-[40px]">Data Privacy, Confidentiality &amp; Consent</h1>
          <p className="mt-2 text-[15px] text-brand-muted">Estimated completion time: 5 minutes. Participation is voluntary and confidential.</p>
        </div>

        <div className="max-h-[360px] overflow-y-auto rounded-[20px] bg-white p-5 text-[14px] leading-6 md:p-6" tabIndex={0} aria-label="Data privacy notice">
          {PRIVACY.map((b, i) => (
            <section key={i} className="mb-4 last:mb-0">
              {b.h ? <h2 className="mb-1 font-headsemi text-[15px]">{b.h}</h2> : null}
              {b.p.map((t, j) => (
                <p key={j} className="mb-2 text-brand-muted">
                  {t}
                </p>
              ))}
              {b.list ? (
                <ul className="mb-2 list-disc pl-5 text-brand-muted">
                  {b.list.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              ) : null}
              {b.email ? <p className="font-bodysemi">Email: {PRIVACY_EMAIL}</p> : null}
            </section>
          ))}
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-6">
          <input
            type="checkbox"
            checked={ok}
            onChange={(e) => {
              setOk(e.target.checked);
              setErr(false);
            }}
            className="mt-1 h-5 w-5 flex-none accent-[#1293C6]"
          />
          <span>I have read and understood the Data Privacy and Confidentiality Notice, and I voluntarily agree to take this survey.</span>
        </label>
        {err ? (
          <p role="alert" className="font-bodysemi text-sm text-[#B3261E]">
            Please tick the box to continue.
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => (ok ? onAgree() : setErr(true))}
          className="inline-flex min-h-[56px] items-center gap-2.5 self-start rounded-full bg-brand-yellow2 px-8 font-head text-[17px] transition hover:brightness-105"
        >
          Start the survey
          <ArrowRight />
        </button>
      </div>
    </main>
  );
}

export default function Survey({ onExit, onDone }) {
  const [agreed, setAgreed] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState([]);

  const section = SECTIONS[step];
  const last = step === SECTIONS.length - 1;
  const setAnswer = (id, v) => setAnswers((a) => ({ ...a, [id]: typeof v === "function" ? v(a[id]) : v }));

  if (!agreed) return <PrivacyNotice onAgree={() => { setAgreed(true); window.scrollTo(0, 0); }} onExit={onExit} />;

  const go = (n) => {
    setStep(n);
    setMissing([]);
    setError("");
    window.scrollTo(0, 0);
  };

  // Returns true when this section is complete; otherwise marks and scrolls to the first gap.
  const check = () => {
    const gaps = section.questions.filter((q) => !isAnswered(q, answers[q.id])).map((q) => q.id);
    const badEmail = last && answers.email && !EMAIL_RE.test(answers.email.trim());
    if (badEmail) gaps.push("email");
    setMissing(gaps);
    if (gaps.length) {
      setError(
        badEmail && gaps.length === 1
          ? "Please enter a valid email address, or leave it blank."
          : `Please answer all required questions (${gaps.filter((g) => g !== "email").length} remaining).`
      );
      document.getElementById(`q-${gaps[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    setError("");
    return true;
  };

  const next = () => {
    if (check()) go(step + 1);
  };

  const submit = async () => {
    if (!check()) return;
    setSending(true);
    setError("");
    try {
      if (!supabase) throw new Error("Supabase is not configured");
      const { error } = await supabase.from("survey_responses").insert({ answers });
      if (error) throw error;
      onDone();
    } catch {
      setError("Your response could not be submitted. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-5 pb-16 pt-6 md:px-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={step === 0 ? onExit : () => go(step - 1)}
          className="min-h-[44px] font-bodysemi text-[15px] text-brand-bluetext"
        >
          ← {step === 0 ? "Exit" : "Back"}
        </button>
        <span className="font-bodysemi text-sm text-brand-muted">
          Section {step + 1} of {SECTIONS.length}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-[#EADFD0]" role="progressbar" aria-valuemin={1} aria-valuemax={SECTIONS.length} aria-valuenow={step + 1}>
        <div className="h-2 bg-brand-yellow2 transition-all duration-500 ease-out" style={{ width: `${((step + 1) / SECTIONS.length) * 100}%` }} />
      </div>

      <div key={step} className="step-in flex flex-col gap-6">
        <div>
          <h1 className="font-head text-[28px] leading-9 md:text-[34px] md:leading-[40px]">{section.title}</h1>
          {section.objective ? <p className="mt-2 text-[15px] italic text-brand-muted">Objective: {section.objective}</p> : null}
        </div>

        {section.questions.map((q) => (
          <div
            key={q.id}
            id={`q-${q.id}`}
            className={`flex flex-col gap-3 rounded-[20px] bg-white p-5 md:p-6 ${missing.includes(q.id) ? "ring-2 ring-[#B3261E]" : ""}`}
          >
            <h2 className="font-headsemi text-[17px] leading-6">
              {q.n}. {q.text}
              {q.optional ? <span className="font-body text-[14px] text-brand-muted"> (optional)</span> : null}
            </h2>
            {q.note ? <p className="text-[13px] italic leading-5 text-brand-muted">{q.note}</p> : null}
            {q.max ? <p className="text-[13px] text-brand-muted">Select up to {q.max}</p> : null}
            <Question q={q} answers={answers} setAnswer={setAnswer} />
            {missing.includes(q.id) ? (
              <p role="alert" className="font-bodysemi text-sm text-[#B3261E]">
                This question needs an answer.
              </p>
            ) : null}
          </div>
        ))}

        {last ? (
          <div className="flex flex-col gap-3 rounded-[20px] bg-white p-5 md:p-6">
            <h2 className="font-headsemi text-[17px]">Optional contact information</h2>
            <p className="text-[13px] leading-5 text-brand-muted">
              Providing your identity and contact information is entirely voluntary and is not a condition for survey participation. If you would like POTB to
              personally address your feedback, explore your recommendations, or assist you with specific concerns, you may provide the following information.
            </p>
            {CONTACT_FIELDS.map((f) => (
              <label key={f.id} id={`q-${f.id}`} className="flex flex-col gap-1.5">
                <span className="font-bodysemi text-sm text-brand-muted">{f.label}</span>
                <input
                  type={f.type || "text"}
                  value={answers[f.id] || ""}
                  onChange={(e) => setAnswer(f.id, e.target.value)}
                  className={`${inputCls} ${missing.includes(f.id) ? "border-[#B3261E]" : ""}`}
                />
              </label>
            ))}
            <p className="text-[13px] leading-5 text-brand-muted">
              By voluntarily providing your contact information in this section, you authorize POTB's designated representatives to contact you exclusively for
              clarification, consultation, assistance, or resolution of matters relating to your survey responses. This authorization does not constitute consent
              to receive unrelated promotional or marketing communications.
            </p>
          </div>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="font-bodysemi text-sm text-[#B3261E]">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={last ? submit : next}
        disabled={sending}
        className="inline-flex min-h-[56px] items-center gap-2.5 self-start rounded-full bg-brand-yellow2 px-8 font-head text-[17px] transition hover:brightness-105 disabled:opacity-60"
      >
        {last ? (sending ? "Sending..." : "Submit survey") : "Next"}
        {last ? null : <ArrowRight />}
      </button>
    </main>
  );
}
