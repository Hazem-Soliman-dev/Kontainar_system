"use client";
import BlogLeftRightbar from "@/components/blogs/BlogLeftRightbar";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import React from "react";
import Link from "next/link";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function page() {
  const { t } = useClientTranslation();

  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <div className="row">
            <div className="col-12">
              <div className="heading text-center">
                {t("blog.pages.blog_sidebar_right")}
              </div>
              <ul className="breadcrumbs d-flex align-items-center justify-content-center">
                <li>
                  <Link href={`/`}>{t("home")}</Link>
                </li>
                <li>
                  <i className="icon-arrow-right" />
                </li>
                <li>{t("blog.pages.fashion")}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <BlogLeftRightbar />

      <Footer1 />
    </>
  );
}
