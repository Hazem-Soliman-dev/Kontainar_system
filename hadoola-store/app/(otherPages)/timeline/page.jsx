"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import Timelines from "@/components/othersPages/Timelines";
import React from "react";
import TranslatedPageTitle from "@/components/common/TranslatedPageTitle";

export default function page() {
  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title style-2">
        <div className="container-full">
          <TranslatedPageTitle translationKey="pages.timeline.title" />
        </div>
      </div>

      <Timelines />
      <Footer1 />
    </>
  );
}
