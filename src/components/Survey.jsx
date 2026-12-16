import { useState } from "react";
import { CONTACT_FIELDS, SECTIONS } from "../surveyData.js";
import { SUBMIT_URL } from "../config.js";
import { ArrowRight } from "./Icons.jsx";

const inputCls =
  "min-h-[48px] w-full rounded-xl border-2 border-[#EADFD0] bg-white px-4 py-3 text-[15px] text-brand-ink placeholder:text-[#8aa0ad] focus:border-brand-blue focus:outline-none";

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

function Question({ q, answers, setAnswer }) {
  const value = answers[q.id];

  if (q.type === "text") {
    return (
      <textarea
        value={value || ""}
        onChange={(e) => setAnswer(q.id, e.target.value)}
        placeholder="Your answer"
        aria-label={q.text}
        rows={4}
        className={inputCls}
      />
    );
  }

  if (q.type === "top3") {
    const list = value || ["", "", ""];
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <input
            key={i}
            value={list[i]}
            onChange={(e) => setAnswer(q.id, list.map((v, j) => (j === i ? e.target.value : v)))}
            placeholder={`${i + 1}.`}
            aria-label={`${q.text} ${i + 1}`}
            className={inputCls}
          />
        ))}
      </div>
    );
  }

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
          onChange={(e) => setAnswer(q.id, { ...value, other: e.target.value })}
          placeholder="Please specify"
          aria-label="Others, please specify"
          className={inputCls}
        />
      ) : null}
    </div>
  );
}

export default function Survey({ onExit, onDone }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const section = SECTIONS[step];
  const last = step === SECTIONS.length - 1;
  const setAnswer = (id, v) => setAnswers((a) => ({ ...a, [id]: typeof v === "function" ? v(a[id]) : v }));

  const go = (n) => {
    setStep(n);
    window.scrollTo(0, 0);
  };

  const submit = async () => {
    setSending(true);
    setError("");
    try {
      if (SUBMIT_URL) {
        const res = await fetch(SUBMIT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ submittedAt: new Date().toISOString(), answers }),
        });
        if (!res.ok) throw new Error("Request failed");
      } else {
        console.log("POTB survey answers", JSON.stringify(answers, null, 2));
      }
      onDone();
    } catch {
      setError("Hindi naipadala ang sagot mo. Pakisubukan ulit.");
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
        <div className="h-2 bg-brand-yellow2 transition-all" style={{ width: `${((step + 1) / SECTIONS.length) * 100}%` }} />
      </div>

      <h1 className="font-head text-[28px] leading-9 md:text-[34px] md:leading-[40px]">{section.title}</h1>

      {section.questions.map((q) => (
        <div key={q.id} className="flex flex-col gap-3 rounded-[20px] bg-white p-5 md:p-6">
          <h2 className="font-headsemi text-[17px] leading-6">
            {q.n}. {q.text}
          </h2>
          {q.max ? <p className="text-[13px] text-brand-muted">Select up to {q.max}</p> : null}
          <Question q={q} answers={answers} setAnswer={setAnswer} />
        </div>
      ))}

      {last ? (
        <div className="flex flex-col gap-3 rounded-[20px] bg-white p-5 md:p-6">
          <h2 className="font-headsemi text-[17px]">Optional contact details</h2>
          {CONTACT_FIELDS.map((f) => (
            <label key={f.id} className="flex flex-col gap-1.5">
              <span className="font-bodysemi text-sm text-brand-muted">{f.label}</span>
              <input value={answers[f.id] || ""} onChange={(e) => setAnswer(f.id, e.target.value)} className={inputCls} />
            </label>
          ))}
        </div>
      ) : null}

      {error ? <p className="font-bodysemi text-sm text-[#B3261E]">{error}</p> : null}

      <button
        type="button"
        onClick={last ? submit : () => go(step + 1)}
        disabled={sending}
        className="inline-flex min-h-[56px] items-center gap-2.5 self-start rounded-full bg-brand-yellow2 px-8 font-head text-[17px] transition hover:brightness-105 disabled:opacity-60"
      >
        {last ? (sending ? "Sending..." : "Submit survey") : "Next"}
        {last ? null : <ArrowRight />}
      </button>
    </main>
  );
}
