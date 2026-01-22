"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import React from "react";
import TranslatedPageTitle from "@/components/common/TranslatedPageTitle";
import { useTranslation } from "react-i18next";

export default function page() {
  const { t } = useTranslation();
  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <>
        {/* page-title */}
        <div className="tf-page-title style-2">
          <div className="container-full">
            <TranslatedPageTitle translationKey="pages.privacy.title" />
          </div>
        </div>
        {/* /page-title */}
        {/* main-page */}
        <section className="flat-spacing-25">
          <div className="container">
            <div className="tf-main-area-page">
              <h4>{t('pages.privacy.heading')}</h4>
              <p>{t('pages.privacy.paragraph1')}</p>
              <p>{t('pages.privacy.paragraph2')}</p>
              <p>{t('pages.privacy.paragraph3')}</p>
              <p>{t('pages.privacy.paragraph4')}</p>
              <p>{t('pages.privacy.paragraph5')}</p>
              <p>{t('pages.privacy.paragraph6')}</p>
            </div>
          </div>
        </section>
      </>

      <Footer1 />
    </>
  );
}
