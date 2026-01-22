"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import Checkout from "@/components/othersPages/Checkout";
import React from "react";
import TranslatedPageTitle from "@/components/common/TranslatedPageTitle";

export default function page() {
  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <TranslatedPageTitle translationKey="checkout.title" />
        </div>
      </div>

      <Checkout />
      <Footer1 />
    </>
  );
}
