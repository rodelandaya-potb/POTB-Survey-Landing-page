import "./global.css";
import { useState } from "react";
import { Image, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts, Poppins_600SemiBold, Poppins_700Bold } from "@expo-google-fonts/poppins";
import { Montserrat_400Regular, Montserrat_500Medium, Montserrat_600SemiBold } from "@expo-google-fonts/montserrat";
import { SURVEY_URL } from "./src/config";
import Survey from "./src/components/Survey";
import { ArrowRight, Chat, Clock, Globe, Growth } from "./src/components/Icons";

const logo = require("./assets/potb-logo.png");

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

let goSurvey = () => {};
function openSurvey() {
  if (SURVEY_URL) Linking.openURL(SURVEY_URL);
  else goSurvey();
}

function Container({ children, className = "" }) {
  return <View className={`w-full max-w-[1200px] self-center px-5 md:px-8 ${className}`}>{children}</View>;
}

function PrimaryButton({ label = "Start the survey" }) {
  return (
    <Pressable
      onPress={openSurvey}
      accessibilityRole="link"
      className="min-h-[56px] flex-row items-center gap-2.5 self-start rounded-full bg-brand-yellow2 px-8 active:opacity-80"
    >
      <Text className="font-head text-[17px] text-brand-ink">{label}</Text>
      <ArrowRight />
    </Pressable>
  );
}

function Thanks({ onBack }) {
  return (
    <View className="flex-1 items-center justify-center gap-5 px-6">
      <Image source={logo} style={{ width: 120, height: 120 }} resizeMode="contain" />
      <Text className="max-w-[560px] text-center font-head text-[32px] leading-10 text-brand-ink">Thank you, Ka-Travelpreneur!</Text>
      <Text className="max-w-[520px] text-center font-body text-[17px] leading-7 text-brand-muted">
        We sincerely appreciate your time, trust and honest feedback. Your feedback will help us listen better, serve better, and do better.
      </Text>
      <Pressable onPress={onBack} accessibilityRole="link" className="min-h-[44px] justify-center rounded-full border-2 border-brand-ink px-6">
        <Text className="font-bodysemi text-[15px] text-brand-ink">Back to home</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  const [loaded] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
  });
  const [screen, setScreen] = useState("landing");
  goSurvey = () => setScreen("survey");
  if (!loaded) return null;

  if (screen !== "landing") {
    return (
      <View className="flex-1 bg-brand-cream">
        <StatusBar style="dark" />
        {screen === "survey" ? (
          <Survey onExit={() => setScreen("landing")} onDone={() => setScreen("thanks")} />
        ) : (
          <Thanks onBack={() => setScreen("landing")} />
        )}
      </View>
    );
  }

  return (
    <View className="flex-1 bg-brand-cream">
      <StatusBar style="dark" />
      <ScrollView contentContainerClassName="bg-brand-cream">
        {/* brand strip */}
        <View className="h-2 flex-row">
          {STRIP.map((c) => (
            <View key={c} className={`flex-1 ${c}`} />
          ))}
        </View>

        {/* nav */}
        <Container className="flex-row items-center justify-between py-2">
          <Image source={logo} accessibilityLabel="Pinoy Online Travel Biz" style={{ width: 88, height: 88, marginVertical: -8 }} resizeMode="contain" />
          <Pressable onPress={openSurvey} accessibilityRole="link" className="min-h-[44px] justify-center rounded-full border-2 border-brand-ink px-5">
            <Text className="font-bodysemi text-[15px] text-brand-ink">Take the survey</Text>
          </Pressable>
        </Container>

        {/* hero */}
        <Container className="gap-10 pb-14 pt-6 md:flex-row md:items-center md:gap-14 md:pb-24 md:pt-10">
          <View className="gap-6 md:flex-1">
            <View className="self-start rounded-full bg-brand-chip px-3.5 py-1.5">
              <Text className="font-bodysemi text-sm text-brand-bluetext">B2B Partner Feedback & Improvement Survey</Text>
            </View>
            <Text className="font-head text-[38px] leading-[44px] text-brand-ink md:text-[58px] md:leading-[64px]">
              Your voice matters. Let's build a better POTB together.
            </Text>
            <Text className="max-w-[540px] font-body text-[17px] leading-7 text-brand-muted md:text-[19px]">
              Dear Ka-Travelpreneur, your success is our success. Tell us what's working, what isn't, and how we can help your travel
              business grow, whether you book with us every week or haven't booked in a while.
            </Text>
            <View className="flex-row flex-wrap items-center gap-x-6 gap-y-4">
              <PrimaryButton />
              <View className="flex-row items-center gap-2">
                <Clock />
                <Text className="font-body text-[15px] text-brand-muted">Takes about 3–5 minutes</Text>
              </View>
            </View>
          </View>

          <View className="w-full max-w-[440px] gap-4 self-center rounded-[28px] bg-brand-navy p-8 md:flex-1">
            <Text className="font-head text-[22px] text-white">What we'll ask you</Text>
            {TOPICS.map((t, i) => (
              <View key={t} className="flex-row items-center gap-3.5">
                <View className="h-8 w-8 items-center justify-center rounded-full bg-brand-yellow2">
                  <Text className="font-head text-sm text-brand-ink">{i + 1}</Text>
                </View>
                <Text className="flex-1 font-body text-base text-white">{t}</Text>
              </View>
            ))}
          </View>
        </Container>

        {/* why */}
        <View className="border-y border-[#EADFD0] bg-white py-14 md:py-24">
          <Container className="gap-10 md:gap-12">
            <View className="max-w-[640px] gap-3">
              <Text className="font-head text-[28px] leading-9 text-brand-ink md:text-[40px] md:leading-[46px]">
                Listen better. Serve better. Do better.
              </Text>
              <Text className="font-body text-[17px] leading-7 text-brand-muted md:text-lg">
                Behind every travel business is a dream, hard work and determination. Your answers help us build programs that genuinely
                support your journey.
              </Text>
            </View>
            <View className="gap-6 md:flex-row">
              {BENEFITS.map(({ Icon, title, text }) => (
                <View key={title} className="gap-3.5 rounded-[20px] bg-brand-cream p-8 md:flex-1">
                  <Icon />
                  <Text className="font-head text-[22px] text-brand-ink">{title}</Text>
                  <Text className="font-body text-base leading-6 text-brand-muted">{text}</Text>
                </View>
              ))}
            </View>
          </Container>
        </View>

        {/* final cta */}
        <Container className="py-14 md:py-24">
          <View className="items-center gap-5 rounded-[32px] bg-brand-navy px-6 py-12 md:px-10 md:py-16">
            <Text className="max-w-[640px] text-center font-head text-[28px] leading-9 text-white md:text-[40px] md:leading-[46px]">
              Ready to help us serve you better?
            </Text>
            <Text className="max-w-[560px] text-center font-body text-[17px] leading-7 text-[#CDE6F2] md:text-lg">
              Whether you're actively booking or haven't booked in a while, we want to hear from you.
            </Text>
            <PrimaryButton />
          </View>
        </Container>

        {/* footer */}
        <Container className="flex-row flex-wrap justify-between gap-3 pb-12">
          <Text className="font-body text-[15px] text-brand-muted">Pinoy Online Travel Biz (POTB)</Text>
          <Text className="font-body text-[15px] text-brand-muted">POTB, your partner in growth.</Text>
        </Container>
      </ScrollView>
    </View>
  );
}
