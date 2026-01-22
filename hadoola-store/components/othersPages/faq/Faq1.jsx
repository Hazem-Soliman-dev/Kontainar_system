"use client";
import Accordion from "@/components/common/Accordion";
import React from "react";
import { useTranslation } from "react-i18next";

export default function Faq1() {
  const { t } = useTranslation();
  return (
    <>
      <h5 className="mb_24" id="shopping-information">
        {t('pages.faq.shopping_information')}
      </h5>
      <div className="flat-accordion style-default has-btns-arrow mb_60">
        <Accordion section="shopping" />
      </div>
    </>
  );
}
