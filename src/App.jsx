import { useState } from "react";
import Survey from "./components/Survey.jsx";
import { ArrowRight, Chat, Clock, Globe, Growth } from "./components/Icons.jsx";
import { SURVEY_URL } from "./config.js";

const STRIP = ["bg-brand-yellow1", "bg-brand-yellow2", "bg-brand-orange", "bg-brand-cyan", "bg-brand-blue"];

const TOPICS = [
  "Your POTB partnership",
  "How we can improve our service",
  "How we can help your business grow",
  "Your trust and recommendation",
  "Learning and development",
  "Moving forward together",
];

const BENEFITS = [
  { Icon: Chat, title: "Tell us what to fix", text: "Faster responses, better rates, clearer information. Pick the areas POTB should prioritize." },
  { Icon: Growth, title: "Grow your business", text: "Share your biggest challenges and the support you'd value most, from training to marketing materials." },
  { Icon: Globe, title: "Shape new initiatives", text: "Help us decide which partner programs, events and rewards to introduce next." },
];

function Container({ children, className = "" }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-5 md:px-8 ${className}`}>{children}</div>;
}

function SurveyButton({ onStart, children, className = "" }) {
  const cls = `inline-flex items-center gap-2.5 ${className}`;
  if (SURVEY_URL) {
    return (
      <a href={SURVEY_URL} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onStart} className={cls}>
      {children}
    </button>
  );
}

function Landing({ onStart }) {
  return (
    <div>
      <div className="flex h-2" aria-hidden="true">
        {STRIP.map((c) => (
          <div key={c} className={`flex-1 ${c}`} />
        ))}
      </div>

      <Container className="flex items-center justify-between py-2">
        <img src="/potb-logo.png" alt="Pinoy Online Travel Biz" className="-my-2 h-[88px] w-[88px] object-contain" />
        <SurveyButton onStart={onStart} className="min-h-[44px] rounded-full border-2 border-brand-ink px-5 font-bodysemi text-[15px] transition hover:bg-brand-ink hover:text-white">
          Take the survey
        </SurveyButton>
      </Container>

      <Container className="flex flex-col gap-10 pb-14 pt-6 md:flex-row md:items-center md:gap-14 md:pb-24 md:pt-10">
        <div className="flex flex-col gap-6 md:flex-1">
          <span className="self-start rounded-full bg-brand-chip px-3.5 py-1.5 font-bodysemi text-sm text-brand-bluetext">
            B2B Partner Feedback &amp; Improvement Survey
          </span>
          <h1 className="font-head text-[38px] leading-[44px] tracking-tight md:text-[58px] md:leading-[64px]">
            Your voice matters. Let's build a better POTB together.
          </h1>
          <p className="max-w-[540px] text-[17px] leading-7 text-brand-muted md:text-[19px]">
            Dear Ka-Travelpreneur, your success is our success. Tell us what's working, what isn't, and how we can help your travel
            business grow, whether you book with us every week or haven't booked in a while.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <SurveyButton onStart={onStart} className="min-h-[56px] rounded-full bg-brand-yellow2 px-8 font-head text-[17px] transition hover:brightness-105">
              Start the survey <ArrowRight />
            </SurveyButton>
            <span className="inline-flex items-center gap-2 text-[15px] text-brand-muted">
              <Clock /> Takes about 3–5 minutes
            </span>
          </div>
        </div>

        <aside className="w-full max-w-[440px] self-center rounded-[28px] bg-brand-navy p-8 text-white md:flex-1">
          <h2 className="mb-4 font-head text-[22px]">What we'll ask you</h2>
          <ol className="flex flex-col gap-3">
            {TOPICS.map((t, i) => (
              <li key={t} className="flex items-center gap-3.5">
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-yellow2 font-head text-sm text-brand-ink">
                  {i + 1}
                </span>
                <span className="text-base">{t}</span>
              </li>
            ))}
          </ol>
        </aside>
      </Container>

      <section className="border-y border-[#EADFD0] bg-white py-14 md:py-24">
        <Container className="flex flex-col gap-10 md:gap-12">
          <div className="flex max-w-[640px] flex-col gap-3">
            <h2 className="font-head text-[28px] leading-9 md:text-[40px] md:leading-[46px]">Listen better. Serve better. Do better.</h2>
            <p className="text-[17px] leading-7 text-brand-muted md:text-lg">
              Behind every travel business is a dream, hard work and determination. Your answers help us build programs that genuinely
              support your journey.
            </p>
          </div>
          <div className="flex flex-col gap-6 md:flex-row">
            {BENEFITS.map(({ Icon, title, text }) => (
              <article key={title} className="flex flex-col gap-3.5 rounded-[20px] bg-brand-cream p-8 transition hover:-translate-y-0.5 md:flex-1">
                <Icon />
                <h3 className="font-head text-[22px]">{title}</h3>
                <p className="leading-6 text-brand-muted">{text}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-14 md:py-24">
        <div className="flex flex-col items-center gap-5 rounded-[32px] bg-brand-navy px-6 py-12 text-center text-white md:px-10 md:py-16">
          <h2 className="max-w-[640px] font-head text-[28px] leading-9 md:text-[40px] md:leading-[46px]">Ready to help us serve you better?</h2>
          <p className="max-w-[560px] text-[17px] leading-7 text-[#CDE6F2] md:text-lg">
            Whether you're actively booking or haven't booked in a while, we want to hear from you.
          </p>
          <SurveyButton onStart={onStart} className="min-h-[56px] rounded-full bg-brand-yellow2 px-8 font-head text-[17px] text-brand-ink transition hover:brightness-105">
            Start the survey <ArrowRight />
          </SurveyButton>
        </div>
      </Container>

      <Container className="flex flex-wrap justify-between gap-3 pb-12 text-[15px] text-brand-muted">
        <span>Pinoy Online Travel Biz (POTB)</span>
        <span>POTB, your partner in growth.</span>
      </Container>
    </div>
  );
}

function Thanks({ onBack }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <img src="/potb-logo.png" alt="Pinoy Online Travel Biz" className="h-[120px] w-[120px] object-contain" />
      <h1 className="max-w-[560px] font-head text-[32px] leading-10">Thank you, Ka-Travelpreneur!</h1>
      <p className="max-w-[520px] text-[17px] leading-7 text-brand-muted">
        We sincerely appreciate your time, trust and honest feedback. Your feedback will help us listen better, serve better, and do better.
      </p>
      <button type="button" onClick={onBack} className="min-h-[44px] rounded-full border-2 border-brand-ink px-6 font-bodysemi text-[15px]">
        Back to home
      </button>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("landing");
  const go = (s) => {
    setScreen(s);
    window.scrollTo(0, 0);
  };

  if (screen === "survey") return <Survey onExit={() => go("landing")} onDone={() => go("thanks")} />;
  if (screen === "thanks") return <Thanks onBack={() => go("landing")} />;
  return <Landing onStart={() => go("survey")} />;
}
