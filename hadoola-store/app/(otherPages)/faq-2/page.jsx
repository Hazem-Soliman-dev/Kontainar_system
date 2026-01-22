"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import Faq1 from "@/components/othersPages/faq/Faq1";
import Faq2 from "@/components/othersPages/faq/Faq2";
import Faq3 from "@/components/othersPages/faq/Faq3";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import TranslatedPageTitle from "@/components/common/TranslatedPageTitle";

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
            <TranslatedPageTitle translationKey="pages.faq.faq_02" />
          </div>
        </div>
        {/* /page-title */}
        {/* FAQ */}
        <section className="flat-spacing-11">
          <div className="container">
            <div className="tf-accordion-wrap d-flex justify-content-between">
              <div className="box">
                <div className="tf-accordion-link-list w-100 sticky-top radius-10 border-line">
                  <div className="tf-link-item">
                    <a
                      className="d-flex justify-content-between align-items-center line"
                      href="#shopping-information"
                    >
                      <h6 className="fw-5" suppressHydrationWarning>
                        {mounted
                          ? t("pages.faq.shopping_information")
                          : "Shopping Information"}
                      </h6>
                      <div className="icon">
                        <i className="icon-arrow1-top-left" />
                      </div>
                    </a>
                  </div>
                  <div className="tf-link-item">
                    <a
                      className="d-flex justify-content-between align-items-center line"
                      href="#payment-information"
                    >
                      <h6 className="fw-5" suppressHydrationWarning>
                        {mounted
                          ? t("pages.faq.payment_information")
                          : "Payment Information"}
                      </h6>
                      <div className="icon">
                        <i className="icon-arrow1-top-left" />
                      </div>
                    </a>
                  </div>
                  <div className="tf-link-item">
                    <a
                      className="d-flex justify-content-between align-items-center line"
                      href="#order-returns"
                    >
                      <h6 className="fw-5" suppressHydrationWarning>
                        {mounted
                          ? t("pages.faq.order_returns")
                          : "Order Returns"}
                      </h6>
                      <div className="icon">
                        <i className="icon-arrow1-top-left" />
                      </div>
                    </a>
                  </div>
                  <div className="tf-link-item">
                    <Link
                      className="d-flex justify-content-between align-items-center"
                      href={`/contact-1`}
                    >
                      <h6 className="fw-5" suppressHydrationWarning>
                        {mounted ? t("pages.faq.contact_us") : "Contact us"}
                      </h6>
                      <div className="icon">
                        <i className="icon-arrow1-top-left" />
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
              <div className="content">
                <Faq1 />
                <Faq2 />
                <Faq3 />
              </div>
            </div>
          </div>
        </section>
      </>

      <Footer1 />
    </>
  );
}
