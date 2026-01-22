"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import Brands from "@/components/othersPages/brands/Brands";
import React from "react";
import { useTranslation } from "react-i18next";

export default function page() {
  const { t } = useTranslation();
  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">{t('pages.brands.title')}</div>
        </div>
      </div>

      <Brands />
      <Footer1 />
    </>
  );
}
