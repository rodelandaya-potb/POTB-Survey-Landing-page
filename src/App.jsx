import { useState } from "react";
import Survey from "./components/Survey.jsx";
import Reveal, { useInView } from "./components/Reveal.jsx";
import { bgImage, useSiteSettings } from "./lib/siteSettings.js";
import { ArrowRight, Chat, Clock, Globe, Growth, Plane } from "./components/Icons.jsx";
import { SURVEY_URL } from "./config.js";

const STRIP = ["bg-brand-yellow1", "bg-brand-yellow2", "bg-brand-orange", "bg-brand-cyan", "bg-brand-blue"];

const TOPICS = [
  "Your partner profile and business activity",
  "Customer service and partner experience",
  "Product competitiveness and profitability",
  "Business development and partner support",
  "Learning, development and engagement",
  "Partnership value, trust and loyalty",
  "Moving forward together",
];

const BENEFITS = [
  { accent: "#FFDC48", Icon: Chat, title: "Tell us what to fix", text: "Faster responses, better rates, clearer information. Pick the areas POTB should prioritize." },
  { accent: "#28CFE5", Icon: Growth, title: "Grow your business", text: "Share your biggest challenges and the support you'd value most, from training to marketing materials." },
  { accent: "#FCAE47", Icon: Globe, title: "Shape new initiatives", text: "Help us decide which partner programs, events and rewards to introduce next." },
];

function Container({ children, className = "" }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-5 md:px-8 ${className}`}>{children}</div>;
}

function SurveyButton({ onStart, children, className = "", plane = false, drop = false, flightColor }) {
  const cls = `group inline-flex items-center gap-2.5 transition-transform duration-150 hover:-translate-y-0.5 ${plane ? "btn-plane" : ""} ${className}`;
  const flight = plane ? (
    <>
      <span className="flight-line" aria-hidden="true" />
      <Plane size={16} color="#0E2433" className="flight-plane" />
    </>
  ) : null;
  const el = SURVEY_URL ? (
    <a href={SURVEY_URL} target="_blank" rel="noopener noreferrer" className={cls}>
      {flight}
      {children}
    </a>
  ) : (
    <button type="button" onClick={onStart} className={cls}>
      {flight}
      {children}
    </button>
  );
  if (!drop) return el;
  return (
    <span className="relative inline-block" style={flightColor ? { "--flight": flightColor } : undefined}>
      {el}
      <span className="drop-flight" aria-hidden="true">
        <span className="drop-line" />
        <Plane size={26} color={flightColor || "#28CFE5"} className="drop-plane" />
      </span>
    </span>
  );
}

// Dekorasyon ng hero kapag walang na-upload na background image sa admin.
function HeroDecor({ planeColor, trailColor }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <span className="decor-blob decor-b1" />
      <span className="decor-blob decor-b2" />
      <span className="decor-blob decor-b3" />
      <span className="decor-cloud decor-c1" />
      <span className="decor-cloud decor-c2" />
      <span className="decor-trail" style={{ borderColor: trailColor }} />
      <Plane size={34} color={planeColor} className="decor-plane" />
      <svg className="absolute inset-x-0 bottom-0 h-[60px] w-full" viewBox="0 0 800 60" preserveAspectRatio="none">
        <path d="M0,30 C140,70 260,0 400,30 C540,60 660,6 800,34 L800,60 L0,60 Z" fill="#fff" />
      </svg>
    </div>
  );
}

function Landing({ onStart }) {
  const [topRef, topIn] = useInView(0.1);
  const site = useSiteSettings();
  return (
    <div>
      <div className="flex h-2" aria-hidden="true">
        {STRIP.map((c) => (
          <div key={c} className={`flex-1 ${c}`} />
        ))}
      </div>

      <div ref={topRef} className={`relative overflow-hidden bg-cover bg-center ${topIn ? "in" : ""}`} style={bgImage(site.hero_image_url)}>
      {site.hero_image_url ? null : <HeroDecor planeColor={site.logo_plane_color} trailColor={site.hero_flight_color} />}
      <Container className="relative z-10 flex items-center justify-between py-2">
        <div className="relative">
          <img src="/potb-logo.png" alt="Pinoy Online Travel Biz" className="-my-2 h-[88px] w-[88px] object-contain" />
          <Plane color={site.logo_plane_color} className="plane-fly absolute left-[92px] top-[18px]" />
        </div>
        <SurveyButton onStart={onStart} className="min-h-[44px] rounded-full border-2 border-brand-ink px-5 font-bodysemi text-[15px] transition hover:bg-brand-ink hover:text-white">
          Take the survey
        </SurveyButton>
      </Container>

      <Container className="relative z-10 flex flex-col gap-10 pb-14 pt-6 lg:flex-row lg:items-center lg:gap-14 md:pb-24 md:pt-10">
        <div className="flex flex-col gap-6 lg:flex-1">
          <span style={{ "--d": "0ms" }} className="hero-up self-start rounded-full bg-brand-chip px-3.5 py-1.5 font-bodysemi text-sm text-brand-bluetext">
            Annual B2B Partner Experience &amp; Business Growth Survey
          </span>
          <h1 style={{ "--d": "110ms" }} className="hero-up font-head text-[38px] leading-[44px] tracking-tight md:text-[58px] md:leading-[64px]">
            Your voice matters. Let's build a <span className="hl">better POTB</span> together.
          </h1>
          <p style={{ "--d": "220ms" }} className="hero-up max-w-[540px] text-[17px] leading-7 text-brand-muted md:text-[19px]">
            Dear Ka-Travelpreneur, your success is our success. Tell us what's working, what isn't, and how we can help your travel
            business grow, whether you book with us every week or haven't booked in a while.
          </p>
          <div style={{ "--d": "330ms" }} className="hero-up flex flex-col items-start">
            <div className="pb-[88px]">
            <SurveyButton onStart={onStart} drop flightColor={site.hero_flight_color} className="min-h-[56px] rounded-full bg-brand-yellow2 px-8 font-head text-[17px] transition hover:brightness-105">
              Start the survey <ArrowRight className="transition-transform duration-150 group-hover:translate-x-1" />
            </SurveyButton>
            </div>
            <span className="inline-flex items-center gap-2 text-[15px] text-brand-muted">
              <Clock /> Takes about 5 minutes
            </span>
          </div>
        </div>

        <aside className="w-full max-w-[440px] self-center md:max-w-[560px] lg:max-w-[440px] rounded-[28px] bg-brand-navy p-8 text-white lg:flex-1 lg:rotate-[1.5deg]">
          <h2 style={{ "--d": "300ms" }} className="hero-up mb-4 font-head text-[22px]">What we'll ask you</h2>
          <ol className="flex flex-col gap-3">
            {TOPICS.map((t, i) => (
              <li key={t} style={{ "--d": `${450 + i * 90}ms` }} className="hero-side flex items-center gap-3.5">
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-yellow2 font-head text-sm text-brand-ink">
                  {i + 1}
                </span>
                <span className="text-base">{t}</span>
              </li>
            ))}
          </ol>
        </aside>
      </Container>

      </div>

      <section className="relative overflow-hidden border-b border-[#EADFD0] bg-white py-14 md:py-24">
        <span className="section-dot section-d1" aria-hidden="true" />
        <span className="section-dot section-d2" aria-hidden="true" />
        <Container className="relative flex flex-col gap-10 md:gap-12">
          <Reveal className="flex max-w-[640px] flex-col gap-3">
            <h2 className="font-head text-[28px] leading-9 md:text-[40px] md:leading-[46px]">Listen better. Serve better. <span className="hl">Do better.</span></h2>
            <p className="text-[17px] leading-7 text-brand-muted md:text-lg">
              Behind every travel business is a dream, hard work and determination. Your answers help us build programs that genuinely
              support your journey.
            </p>
          </Reveal>
          <div className="flex flex-col gap-6 lg:flex-row">
            {BENEFITS.map(({ accent, Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 120} className="flex flex-col lg:flex-1">
                <article style={{ borderTopColor: accent }} className="relative flex flex-1 flex-col gap-3.5 rounded-[20px] border-t-4 bg-brand-cream p-8 transition duration-200 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_rgba(11,58,87,0.12)]">
                  <span className="absolute right-6 top-5 font-head text-[32px] opacity-50" style={{ color: accent }} aria-hidden="true">0{i + 1}</span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-full" style={{ background: accent }}>
                    <Icon size={26} color="#0E2433" />
                  </span>
                  <h3 className="font-head text-[22px]">{title}</h3>
                  <p className="leading-6 text-brand-muted">{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-14 md:py-24">
        <Reveal style={bgImage(site.banner_image_url)} className="relative flex flex-col items-center gap-5 overflow-hidden rounded-[32px] bg-brand-navy bg-cover bg-center px-6 pb-28 pt-12 text-center text-white md:px-10 md:pb-32 md:pt-16">
          {site.banner_image_url ? null : (
            <>
              <span className="banner-blob banner-b1" aria-hidden="true" />
              <span className="banner-blob banner-b2" aria-hidden="true" />
            </>
          )}
          <h2 className="relative max-w-[640px] font-head text-[28px] leading-9 md:text-[40px] md:leading-[46px]">Ready to help us serve you better?</h2>
          <p className="relative max-w-[560px] text-[17px] leading-7 text-[#CDE6F2] md:text-lg">
            Whether you're actively booking or haven't booked in a while, we want to hear from you.
          </p>
          <SurveyButton onStart={onStart} drop flightColor={site.banner_flight_color} className="min-h-[56px] rounded-full bg-brand-yellow2 px-8 font-head text-[17px] text-brand-ink transition hover:brightness-105">
            Start the survey <ArrowRight className="transition-transform duration-150 group-hover:translate-x-1" />
          </SurveyButton>
        </Reveal>
      </Container>

      <div className="flex h-1.5" aria-hidden="true">
        {STRIP.map((c) => (
          <div key={c} className={`flex-1 ${c}`} />
        ))}
      </div>
      <Container className="flex flex-wrap justify-between gap-3 py-8 text-[15px] text-brand-muted">
        <span>Pinoy Online Travel Biz (POTB)</span>
        <span>POTB, your partner in growth.</span>
      </Container>
    </div>
  );
}

function Thanks({ onBack }) {
  return (
    <div className="anim-up flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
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
