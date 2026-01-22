"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import Topbar1 from "@/components/headers/Topbar1";
import Compare from "@/components/othersPages/Compare";
import React from "react";
import TranslatedPageTitle from "@/components/common/TranslatedPageTitle";

export default function page() {
  return (
    <>
      <Topbar1 />
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <TranslatedPageTitle translationKey="pages.compare.compare_products" />
        </div>
      </div>

      <Compare />
      <Footer1 />
    </>
  );
}
