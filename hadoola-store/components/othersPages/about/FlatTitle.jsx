"use client";
import React from "react";
import { useTranslation } from "react-i18next";

export default function FlatTitle() {
  const { t } = useTranslation();
  return (
    <section className="flat-spacing-9">
      <div className="container">
        <div className="flat-title my-0">
          <span className="title">{t('pages.about.flat_title.title')}</span>
          <p className="sub-title text_black-2">
            {t('pages.about.flat_title.subtitle')}
          </p>
        </div>
      </div>
    </section>
  );
}
