import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";

export const DEFAULT_SETTINGS = {
  hero_image_url: null,
  banner_image_url: null,
  logo_plane_color: "#FCAE47",
  hero_flight_color: "#28CFE5",
  banner_flight_color: "#28CFE5",
};

const HEX = /^#[0-9a-fA-F]{6}$/;

// Binabasa ang appearance settings na ine-edit sa admin. Kapag wala o may error, default ang gagamitin.
export function useSiteSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!live || error || !data) return;
        const next = { ...DEFAULT_SETTINGS };
        for (const k of ["logo_plane_color", "hero_flight_color", "banner_flight_color"]) {
          if (HEX.test(data[k] || "")) next[k] = data[k];
        }
        for (const k of ["hero_image_url", "banner_image_url"]) {
          if (typeof data[k] === "string" && /^https?:\/\//.test(data[k])) next[k] = data[k];
        }
        setSettings(next);
      });
    return () => {
      live = false;
    };
  }, []);

  return settings;
}

export const bgImage = (url) => (url ? { backgroundImage: `url("${url}")` } : undefined);
