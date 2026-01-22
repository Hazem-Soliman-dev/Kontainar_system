"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import ShopDefault from "@/components/shop/ShopDefault";
import React from "react";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function page() {
  const { t } = useClientTranslation();

  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">
            {t("shop.pages.shop_women")}
          </div>
          <p className="text-center text-2 text_black-2 mt_5">
            {t("shop.pages.shop_women_desc")}
          </p>
        </div>
      </div>
      <ShopDefault />
      <Footer1 />
    </>
  );
}
