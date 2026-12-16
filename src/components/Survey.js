import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { CONTACT_FIELDS, SECTIONS } from "../surveyData";
import { SUBMIT_URL } from "../config";
import { ArrowRight } from "./Icons";

function Check({ on, round }) {
  return (
    <View className={`h-6 w-6 items-center justify-center border-2 ${round ? "rounded-full" : "rounded-md"} ${on ? "border-brand-blue bg-brand-blue" : "border-brand-muted bg-white"}`}>
      {on ? <View className={`h-2.5 w-2.5 ${round ? "rounded-full" : "rounded-sm"} bg-white`} /> : null}
    </View>
  );
}

function Option({ label, on, round, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={round ? "radio" : "checkbox"}
      accessibilityState={{ checked: on }}
      className={`min-h-[48px] flex-row items-center gap-3 rounded-xl border-2 px-4 py-2.5 ${on ? "border-brand-blue bg-brand-chip" : "border-[#EADFD0] bg-white"}`}
    >
      <Check on={on} round={round} />
      <Text className="flex-1 font-body text-[15px] leading-5 text-brand-ink">{label}</Text>
    </Pressable>
  );
}

const inputCls = "min-h-[48px] rounded-xl border-2 border-[#EADFD0] bg-white px-4 py-3 font-body text-[15px] text-brand-ink";

function Question({ q, answers, setAnswer }) {
  const value = answers[q.id];

  if (q.type === "text") {
    return (
      <TextInput
        multiline
        value={value || ""}
        onChangeText={(t) => setAnswer(q.id, t)}
        placeholder="Your answer"
        placeholderTextColor="#8aa0ad"
        accessibilityLabel={q.text}
        className={`${inputCls} min-h-[110px]`}
        style={{ textAlignVertical: "top" }}
      />
    );
  }

  if (q.type === "top3") {
    const list = value || ["", "", ""];
    return (
      <View className="gap-3">
        {[0, 1, 2].map((i) => (
          <TextInput
            key={i}
            value={list[i]}
            onChangeText={(t) => setAnswer(q.id, list.map((v, j) => (j === i ? t : v)))}
            placeholder={`${i + 1}.`}
            placeholderTextColor="#8aa0ad"
            accessibilityLabel={`${q.text} ${i + 1}`}
            className={inputCls}
          />
        ))}
      </View>
    );
  }

  const isMulti = q.type === "multi";
  const picked = isMulti ? value?.picked || [] : value?.picked ? [value.picked] : [];
  const otherLabel = q.options.find((o) => typeof o === "object")?.label;
  const otherOn = otherLabel && picked.includes(otherLabel);

  const toggle = (label) => {
    if (!isMulti) return setAnswer(q.id, { ...value, picked: label });
    let next;
    if (picked.includes(label)) next = picked.filter((p) => p !== label);
    else if (picked.length >= q.max) return;
    else next = [...picked, label];
    setAnswer(q.id, { ...value, picked: next });
  };

  return (
    <View className="gap-2.5">
      {q.options.map((o) => {
        const label = typeof o === "string" ? o : o.label;
        return <Option key={label} label={label} on={picked.includes(label)} round={!isMulti} onPress={() => toggle(label)} />;
      })}
      {otherOn ? (
        <TextInput
          value={value?.other || ""}
          onChangeText={(t) => setAnswer(q.id, { ...value, other: t })}
          placeholder="Please specify"
          placeholderTextColor="#8aa0ad"
          accessibilityLabel="Others, please specify"
          className={inputCls}
        />
      ) : null}
    </View>
  );
}

export default function Survey({ onExit, onDone }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useState({ current: null })[0];

  const section = SECTIONS[step];
  const last = step === SECTIONS.length - 1;
  const setAnswer = (id, v) => setAnswers((a) => ({ ...a, [id]: v }));

  const go = (n) => {
    setStep(n);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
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
    } catch (e) {
      setError("Hindi naipadala ang sagot mo. Pakisubukan ulit.");
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView ref={(r) => (scrollRef.current = r)} contentContainerClassName="pb-16">
      <View className="w-full max-w-[720px] gap-6 self-center px-5 pt-6 md:px-8">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={step === 0 ? onExit : () => go(step - 1)} accessibilityRole="button" className="min-h-[44px] justify-center">
            <Text className="font-bodysemi text-[15px] text-brand-bluetext">← {step === 0 ? "Exit" : "Back"}</Text>
          </Pressable>
          <Text className="font-bodysemi text-[14px] text-brand-muted">
            Section {step + 1} of {SECTIONS.length}
          </Text>
        </View>

        <View className="h-2 flex-row overflow-hidden rounded-full bg-[#EADFD0]">
          <View className="h-2 bg-brand-yellow2" style={{ width: `${((step + 1) / SECTIONS.length) * 100}%` }} />
        </View>

        <Text className="font-head text-[28px] leading-9 text-brand-ink md:text-[34px] md:leading-[40px]">{section.title}</Text>

        {section.questions.map((q) => (
          <View key={q.id} className="gap-3 rounded-[20px] bg-white p-5 md:p-6">
            <Text className="font-headsemi text-[17px] leading-6 text-brand-ink">
              {q.n}. {q.text}
            </Text>
            {q.max ? <Text className="font-body text-[13px] text-brand-muted">Select up to {q.max}</Text> : null}
            <Question q={q} answers={answers} setAnswer={setAnswer} />
          </View>
        ))}

        {last ? (
          <View className="gap-3 rounded-[20px] bg-white p-5 md:p-6">
            <Text className="font-headsemi text-[17px] text-brand-ink">Optional contact details</Text>
            {CONTACT_FIELDS.map((f) => (
              <View key={f.id} className="gap-1.5">
                <Text className="font-bodysemi text-[14px] text-brand-muted">{f.label}</Text>
                <TextInput
                  value={answers[f.id] || ""}
                  onChangeText={(t) => setAnswer(f.id, t)}
                  accessibilityLabel={f.label}
                  className={inputCls}
                />
              </View>
            ))}
          </View>
        ) : null}

        {error ? <Text className="font-bodysemi text-[14px] text-[#B3261E]">{error}</Text> : null}

        <Pressable
          onPress={last ? submit : () => go(step + 1)}
          disabled={sending}
          accessibilityRole="button"
          className="min-h-[56px] flex-row items-center justify-center gap-2.5 self-start rounded-full bg-brand-yellow2 px-8 active:opacity-80"
        >
          <Text className="font-head text-[17px] text-brand-ink">{last ? (sending ? "Sending..." : "Submit survey") : "Next"}</Text>
          {last ? null : <ArrowRight />}
        </Pressable>
      </View>
    </ScrollView>
  );
}
