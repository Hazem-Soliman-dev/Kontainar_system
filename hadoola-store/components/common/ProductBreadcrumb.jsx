"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useClientTranslation } from "@/utlis/useClientTranslation";
import ProductSinglePrevNext from "./ProductSinglePrevNext";

export default function ProductBreadcrumb({ product }) {
  const { t, mounted } = useClientTranslation();

  return (
    <div className="tf-breadcrumb">
      <div className="container">
        <div className="tf-breadcrumb-wrap d-flex justify-content-between flex-wrap align-items-center">
          <div className="tf-breadcrumb-list">
            <Link href={`/`} className="text" suppressHydrationWarning>
              {mounted ? t("home") : "Home"}
            </Link>
            <i className="icon icon-arrow-right" />

            <span className="text">
              {product.title ? product.title : "Cotton jersey top"}
            </span>
          </div>
          <ProductSinglePrevNext currentId={product.id} />
        </div>
      </div>
    </div>
  );
}
