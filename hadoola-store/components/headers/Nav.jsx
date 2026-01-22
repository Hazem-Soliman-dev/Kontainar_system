"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function Nav({ isArrow = true, textColor = "", Linkfs = "" }) {
  const pathname = usePathname();
  const { t, mounted } = useClientTranslation();

  return (
    <>
      <li className="menu-item">
        <Link
          href="/"
          className={`item-link ${Linkfs} ${textColor} ${
            pathname === "/" ? "activeMenu" : ""
          }`}
          suppressHydrationWarning
        >
          {mounted ? t("nav.home") : "Home"}
        </Link>
      </li>

      <li className="menu-item">
        <Link
          href="/shop-default"
          className={`item-link ${Linkfs} ${textColor} ${
            pathname.includes("/shop") ? "activeMenu" : ""
          }`}
          suppressHydrationWarning
        >
          {mounted ? t("nav.products") : "Products"}
        </Link>
      </li>

      <li className="menu-item">
        <Link
          href="/blog-grid"
          className={`item-link ${Linkfs} ${textColor} ${
            pathname.includes("/blog") ? "activeMenu" : ""
          }`}
          suppressHydrationWarning
        >
          {mounted ? t("nav.blog") : "Blog"}
        </Link>
      </li>
    </>
  );
}
