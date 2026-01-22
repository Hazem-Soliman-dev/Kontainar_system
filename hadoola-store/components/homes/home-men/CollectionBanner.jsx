"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import CountdownComponent from "@/components/common/Countdown";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function CollectionBanner() {
  const { t } = useClientTranslation();

  return (
    <section>
      <div className="container">
        <div className="tf-grid-layout md-col-2 tf-img-with-text style-5 bg_f5f6f0">
          <div className="tf-image-wrap wow fadeInUp" data-wow-delay="0s">
            <Image
              className="lazyload"
              data-src="/images/collections/collection-72.jpg"
              alt="collection-img"
              src="/images/collections/collection-72.jpg"
              width={800}
              height={598}
            />
          </div>
          <div className="tf-content-wrap wow fadeInUp" data-wow-delay="0s">
            <div className="sub-heading fw-7">
              {t("home_men.collection_banner.subheading")}
            </div>
            <div className="heading">
              {t("home_men.collection_banner.heading")}
            </div>
            <p className="description text_black-2">
              {t("home_men.collection_banner.description")}
            </p>
            <div className="count-down">
              <div className="description">
                <strong>{t("home_men.collection_banner.hurry_up")} </strong>
                {t("home_men.collection_banner.deals_end")}
              </div>
              <div className="tf-countdown-v2">
                <div className="js-countdown">
                  <CountdownComponent labels="Days,Hours,Mins,Secs" />
                </div>
              </div>
            </div>
            <Link
              href={`/shop-collection-list`}
              className="tf-btn style-2 btn-fill rounded-full animate-hover-btn"
            >
              {t("home_men.collection_banner.shop_collection")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
