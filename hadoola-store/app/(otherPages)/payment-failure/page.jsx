"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import PaymentFailure from "@/components/othersPages/PaymentFailure";
import React from "react";
import { useTranslation } from "react-i18next";

export default function page() {
  const { t } = useTranslation();
  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">{t('pages.payment.failure.page_title')}</div>
        </div>
      </div>

      <PaymentFailure />
      <Footer1 />
    </>
  );
}
