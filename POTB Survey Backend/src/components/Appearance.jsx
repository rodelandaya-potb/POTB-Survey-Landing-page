import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase.js";

const DEFAULTS = { logo_plane_color: "#FCAE47", hero_flight_color: "#28CFE5", banner_flight_color: "#28CFE5" };
const PRESETS = ["#FFDC48", "#FFC648", "#FCAE47", "#28CFE5", "#1293C6", "#FFFFFF", "#0E2433"];
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const BUCKET = "site-images";

const PLANE_PATH = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";

function PlaneIcon({ color, size = 18, down = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path transform={down ? "rotate(180 12 12)" : undefined} d={PLANE_PATH} />
    </svg>
  );
}

function ColorRow({ label, value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-[#F1E8DA] py-3 first:border-t-0">
      <span className="min-w-[210px] font-bodysemi text-sm">{label}</span>
      <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label={label} className="h-9 w-11 cursor-pointer rounded-md border border-[#EADFD0] bg-white p-0" />
      <span className="w-[70px] text-xs text-brand-muted">{value}</span>
      <div className="flex gap-1.5">
        {PRESETS.map((c) => (
          <button key={c} type="button" onClick={() => onChange(c)} aria-label={`Use ${c}`} className="h-6 w-6 rounded-full border-2 border-white shadow-[0_0_0_1px_#EADFD0]" style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

function ImageSlot({ title, hint, preview, fallback, onPick, onReset }) {
  const input = useRef(null);
  return (
    <div className="flex flex-1 flex-col gap-3 rounded-[20px] bg-white p-5">
      <div>
        <h3 className="font-head text-base">{title}</h3>
        <p className="text-sm text-brand-muted">{hint}</p>
      </div>
      <div
        className="h-28 rounded-xl border border-[#EADFD0] bg-cover bg-center"
        style={{ backgroundColor: fallback, backgroundImage: preview ? `url("${preview}")` : undefined }}
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} className="min-h-[40px] rounded-full bg-brand-yellow2 px-5 font-head text-sm transition hover:brightness-105">
          Replace image
        </button>
        <button type="button" onClick={onReset} className="min-h-[40px] rounded-full border-2 border-brand-ink px-5 font-bodysemi text-sm">
          Reset
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onPick(file);
        }}
      />
    </div>
  );
}

export default function Appearance() {
  const [saved, setSaved] = useState(null); // last saved row
  const [form, setForm] = useState(null); // working copy: urls + colors
  const [files, setFiles] = useState({ hero: null, banner: null }); // pending uploads
  const [previews, setPreviews] = useState({ hero: null, banner: null });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const dirty = useRef(false);

  const load = async () => {
    const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error) {
      setStatus({ type: "error", text: "Unable to load the settings. Did you run site_settings.sql in Supabase? " + error.message });
      return;
    }
    const row = { hero_image_url: null, banner_image_url: null, ...DEFAULTS, ...(data || {}) };
    setSaved(row);
    setForm(row);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(
    () => () => {
      Object.values(previews).forEach((u) => u && URL.revokeObjectURL(u));
    },
    [previews]
  );

  const touch = () => {
    dirty.current = true;
    setStatus({ type: "info", text: "Unsaved changes" });
  };

  const pick = (slot) => (file) => {
    if (!TYPES.includes(file.type)) return setStatus({ type: "error", text: "Choose an image file (JPG, PNG or WebP)." });
    if (file.size > MAX_BYTES) return setStatus({ type: "error", text: "Image is larger than 5 MB. Choose a smaller one." });
    setFiles((f) => ({ ...f, [slot]: file }));
    setPreviews((p) => ({ ...p, [slot]: URL.createObjectURL(file) }));
    touch();
  };

  const reset = (slot) => () => {
    setFiles((f) => ({ ...f, [slot]: null }));
    setPreviews((p) => ({ ...p, [slot]: null }));
    setForm((f) => ({ ...f, [`${slot}_image_url`]: null }));
    touch();
  };

  const setColor = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    touch();
  };

  const upload = async (slot, file) => {
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${slot}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (error) throw error;
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  };

  const save = async () => {
    setBusy(true);
    setStatus({ type: "info", text: "Saving..." });
    try {
      const next = { ...form };
      if (files.hero) next.hero_image_url = await upload("hero", files.hero);
      if (files.banner) next.banner_image_url = await upload("banner", files.banner);
      const { error } = await supabase.from("site_settings").upsert({
        id: 1,
        hero_image_url: next.hero_image_url,
        banner_image_url: next.banner_image_url,
        logo_plane_color: next.logo_plane_color,
        hero_flight_color: next.hero_flight_color,
        banner_flight_color: next.banner_flight_color,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      setSaved(next);
      setForm(next);
      setFiles({ hero: null, banner: null });
      setPreviews({ hero: null, banner: null });
      dirty.current = false;
      setStatus({ type: "ok", text: "Saved. The landing page now uses these settings." });
    } catch (e) {
      setStatus({ type: "error", text: "Unable to save. " + (e.message || "") });
    } finally {
      setBusy(false);
    }
  };

  const discard = () => {
    setForm(saved);
    setFiles({ hero: null, banner: null });
    setPreviews({ hero: null, banner: null });
    dirty.current = false;
    setStatus({ type: "info", text: "Changes discarded." });
  };

  const resetColors = () => {
    setForm((f) => ({ ...f, ...DEFAULTS }));
    touch();
  };

  if (!form) {
    return status.type === "error" ? (
      <p role="alert" className="font-bodysemi text-sm text-[#B3261E]">{status.text}</p>
    ) : (
      <p className="text-brand-muted">Loading...</p>
    );
  }

  const heroImg = previews.hero || form.hero_image_url;
  const bannerImg = previews.banner || form.banner_image_url;
  const color = status.type === "error" ? "text-[#B3261E]" : status.type === "ok" ? "text-brand-bluetext" : "text-brand-muted";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row">
        <ImageSlot title="Hero background" hint="Top of the landing page. JPG, PNG or WebP, up to 5 MB." preview={heroImg} fallback="#FFFBF2" onPick={pick("hero")} onReset={reset("hero")} />
        <ImageSlot title="Banner background" hint="Navy banner at the bottom. JPG, PNG or WebP, up to 5 MB." preview={bannerImg} fallback="#0B3A57" onPick={pick("banner")} onReset={reset("banner")} />
      </div>

      <div className="rounded-[20px] bg-white p-5">
        <div className="mb-1 flex items-center justify-between gap-3">
          <h3 className="font-head text-base">Plane and line colors</h3>
          <button type="button" onClick={resetColors} className="text-sm text-brand-bluetext underline">Reset colors</button>
        </div>
        <ColorRow label="Plane next to the logo" value={form.logo_plane_color} onChange={setColor("logo_plane_color")} />
        <ColorRow label="Hero button line and plane" value={form.hero_flight_color} onChange={setColor("hero_flight_color")} />
        <ColorRow label="Banner button line and plane" value={form.banner_flight_color} onChange={setColor("banner_flight_color")} />
      </div>

      <div className="overflow-hidden rounded-[20px] border border-[#EADFD0] bg-white">
        <p className="bg-brand-chip px-4 py-2 font-bodysemi text-xs text-brand-bluetext">Live preview</p>
        <div className="relative flex min-h-[170px] flex-col justify-center gap-3 bg-brand-cream bg-cover bg-center px-6 py-6" style={{ backgroundImage: heroImg ? `url("${heroImg}")` : undefined }}>
          <div className="absolute left-6 top-3 flex items-center gap-1 font-head text-sm">
            POTB <PlaneIcon color={form.logo_plane_color} size={16} />
          </div>
          <h4 className="mt-6 max-w-[320px] font-head text-xl leading-6">Your voice matters. Let's build a better POTB together.</h4>
          <div className="relative inline-block self-start pb-9">
            <span className="inline-flex min-h-[40px] items-center rounded-full bg-brand-yellow2 px-5 font-head text-sm">Start the survey</span>
            <span className="absolute left-1/2 top-10 -ml-[10px] flex flex-col items-start">
              <span className="ml-[8px] h-3 border-l-[3px] border-dashed" style={{ borderColor: form.hero_flight_color }} />
              <PlaneIcon color={form.hero_flight_color} size={20} down />
            </span>
          </div>
        </div>
        <div className="relative flex min-h-[150px] flex-col items-center justify-center gap-2 bg-brand-navy bg-cover bg-center px-6 py-6 pb-10 text-center font-head text-sm text-white" style={{ backgroundImage: bannerImg ? `url("${bannerImg}")` : undefined }}>
          Ready to help us serve you better?
          <div className="relative inline-block pb-9">
            <span className="inline-flex min-h-[40px] items-center rounded-full bg-brand-yellow2 px-5 font-head text-sm text-brand-ink">Start the survey</span>
            <span className="absolute left-1/2 top-10 -ml-[10px] flex flex-col items-start">
              <span className="ml-[8px] h-3 border-l-[3px] border-dashed" style={{ borderColor: form.banner_flight_color }} />
              <PlaneIcon color={form.banner_flight_color} size={20} down />
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={save} disabled={busy} className="min-h-[48px] rounded-full bg-brand-yellow2 px-6 font-head text-sm transition hover:brightness-105 disabled:opacity-50">
          {busy ? "Saving..." : "Save changes"}
        </button>
        <button type="button" onClick={discard} disabled={busy} className="min-h-[48px] rounded-full border-2 border-brand-ink px-5 font-bodysemi text-sm disabled:opacity-50">
          Discard
        </button>
        {status.text ? <span role={status.type === "error" ? "alert" : "status"} className={`font-bodysemi text-sm ${color}`}>{status.text}</span> : null}
      </div>
    </div>
  );
}
