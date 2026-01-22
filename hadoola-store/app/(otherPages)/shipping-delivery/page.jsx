"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import React, { useEffect, useState } from "react";
import TranslatedPageTitle from "@/components/common/TranslatedPageTitle";
import { useTranslation } from "react-i18next";

export default function page() {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <>
        {/* page-title */}
        <div className="tf-page-title style-2">
          <div className="container-full">
            <TranslatedPageTitle translationKey="pages.shipping.title" />
          </div>
        </div>
        {/* /page-title */}
        {/* main-page */}
        <section className="flat-spacing-25">
          <div className="container">
            <div className="tf-main-area-page tf-page-delivery">
              <div className="box">
                <h4 suppressHydrationWarning>
                  {mounted ? t("pages.shipping.delivery") : "Delivery"}
                </h4>
                <p suppressHydrationWarning>
                  {mounted
                    ? t("pages.shipping.delivery_desc1")
                    : "All orders shipped with UPS Express."}
                </p>
                <p suppressHydrationWarning>
                  {mounted
                    ? t("pages.shipping.delivery_desc2")
                    : "Always free shipping for orders over US $250."}
                </p>
                <p suppressHydrationWarning>
                  {mounted
                    ? t("pages.shipping.delivery_desc3")
                    : "All orders are shipped with a UPS tracking number."}
                </p>
              </div>
              <div className="box">
                <h4 suppressHydrationWarning>
                  {mounted ? t("pages.shipping.returns") : "Returns"}
                </h4>
                <p suppressHydrationWarning>
                  {mounted
                    ? t("pages.shipping.returns_desc1")
                    : "Items returned within 14 days of their original shipment date in same as new condition will be eligible for a full refund or store credit."}
                </p>
                <p suppressHydrationWarning>
                  {mounted
                    ? t("pages.shipping.returns_desc2")
                    : "Refunds will be charged back to the original form of payment used for purchase."}
                </p>
                <p suppressHydrationWarning>
                  {mounted
                    ? t("pages.shipping.returns_desc3")
                    : "Customer is responsible for shipping charges when making returns and shipping/handling fees of original purchase is non-refundable."}
                </p>
                <p suppressHydrationWarning>
                  {mounted
                    ? t("pages.shipping.returns_desc4")
                    : "All sale items are final purchases."}
                </p>
              </div>
              <div className="box">
                <h4 suppressHydrationWarning>
                  {mounted ? t("pages.shipping.help") : "Help"}
                </h4>
                <p suppressHydrationWarning>
                  {mounted
                    ? t("pages.shipping.help_desc")
                    : "Give us a shout if you have any other questions and/or concerns."}
                </p>
                <p suppressHydrationWarning>
                  {mounted ? t("pages.shipping.email") : "Email:"}
                  <a href="mailto:contact@domain.com" className="cf-mail">
                    contact@domain.com
                  </a>
                </p>
                <p suppressHydrationWarning>
                  {mounted ? t("pages.shipping.phone") : "Phone:"} +1 (23) 456
                  789
                </p>
              </div>
            </div>
          </div>
        </section>
      </>

      <Footer1 />
    </>
  );
}
