"use client";
import React from "react";
import Link from "next/link";
import CountdownComponent from "@/components/common/Countdown";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function Countdown() {
  const { t } = useClientTranslation();

  return (
    <section className="flat-spacing-10 bg_dark">
      <div className="container">
        <div className="tf-grid-layout md-col-2 align-items-center flat-wrap-countdown countdown-black">
          <div className="tf-content-wrap-v2 wow fadeInUp" data-wow-delay="0s">
            <h4 className="heading">{t("home_men.countdown.title")}</h4>
            <p className="description">{t("home_men.countdown.description")}</p>
            <Link href={`/shop-collection-list`} className="tf-btn btn-line">
              {t("home_men.countdown.shop_now")}
              <i className="icon icon-arrow-right" />
            </Link>
          </div>
          <div className="tf-countdown-v2 wow fadeInUp" data-wow-delay="0s">
            <div className="js-countdown">
              <CountdownComponent labels="Days,Hours,Mins,Secs" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
