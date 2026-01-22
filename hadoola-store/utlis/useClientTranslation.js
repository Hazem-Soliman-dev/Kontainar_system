"use client";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * Hook to prevent hydration mismatches with translations
 * Returns English translations during SSR to match server render
 */
export function useClientTranslation() {
  const { t, i18n, ready } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Return a safe translation function that handles SSR
  const safeT = (key, options) => {
    if (!mounted) {
      // During SSR or before mount, force English to match server render
      // This prevents hydration mismatch
      const translation = t(key, { ...options, lng: "en" });
      // If translation returns the key itself, it means the key wasn't found
      return translation === key ? key : translation;
    }
    const translation = t(key, options);
    // If translation returns the key itself, it means the key wasn't found
    return translation === key ? key : translation;
  };

  return {
    t: safeT,
    i18n,
    ready: mounted && ready,
    mounted,
  };
}
