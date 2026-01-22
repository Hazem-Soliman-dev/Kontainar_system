"use client";
import Testimonials from "@/components/common/Testimonials";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import Cart from "@/components/othersPages/Cart";
import RecentProducts from "@/components/shopDetails/RecentProducts";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import TranslatedPageTitle from "@/components/common/TranslatedPageTitle";

export default function page() {
  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <TranslatedPageTitle translationKey="cart.title" />
        </div>
      </div>

      <Cart />
      <Testimonials />
      <RecentProducts />
      <Footer1 />
    </>
  );
}
