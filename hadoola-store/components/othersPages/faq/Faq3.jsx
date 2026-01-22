"use client";
import Accordion from "@/components/common/Accordion";
import React from "react";
import { useTranslation } from "react-i18next";

export default function Faq3() {
  const { t } = useTranslation();
  return (
    <>
      <h5 className="mb_24" id="order-returns">
        {t('pages.faq.order_returns')}
      </h5>
      <div className="flat-accordion style-default has-btns-arrow">
        <Accordion section="returns" />
      </div>
    </>
  );
}
