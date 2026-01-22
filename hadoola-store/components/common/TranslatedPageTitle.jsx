"use client";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export default function TranslatedPageTitle({ translationKey, className = "heading text-center" }) {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={className} suppressHydrationWarning>
      {mounted ? t(translationKey) : translationKey.split('.').pop()}
    </div>
  );
}

