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
            <TranslatedPageTitle translationKey="pages.terms.title" />
          </div>
        </div>
        {/* /page-title */}
        {/* main-page */}
        <section className="flat-spacing-25">
          <div className="container">
            <div className="tf-main-area-page tf-terms-conditions">
              <div className="box">
                <h4>{t('pages.terms.section1.title')}</h4>
                <p>{t('pages.terms.section1.content')}</p>
              </div>
              <div className="box">
                <h4>{t('pages.terms.section2.title')}</h4>
                <p>{t('pages.terms.section2.content1')}</p>
                <p>{t('pages.terms.section2.content2')}</p>
              </div>
              <div className="box">
                <h4>{t('pages.terms.section3.title')}</h4>
                <p>{t('pages.terms.section3.content')}</p>
              </div>
              <div className="box">
                <h4>{t('pages.terms.section4.title')}</h4>
                <p>{t('pages.terms.section4.content')}</p>
              </div>
              <div className="box">
                <h4>{t('pages.terms.section5.title')}</h4>
                <p>{t('pages.terms.section5.content')}</p>
              </div>
              <div className="box">
                <h4>{t('pages.terms.section6.title')}</h4>
                <p>{t('pages.terms.section6.content')}</p>
              </div>
              <div className="box">
                <h4>{t('pages.terms.section7.title')}</h4>
                <p>{t('pages.terms.section7.content')}</p>
              </div>
              <div className="box">
                <h4>{t('pages.terms.section8.title')}</h4>
                <p>{t('pages.terms.section8.content')}</p>
              </div>
              <div className="box">
                <h4>{t('pages.terms.section9.title')}</h4>
                <span>{t('pages.terms.section9.subtitle')}</span>
                <p>{t('pages.terms.section9.content1')}</p>
                <p>{t('pages.terms.section9.content2')}</p>
              </div>
            </div>
          </div>
        </section>
      </>

      <Footer1 />
    </>
  );
}
