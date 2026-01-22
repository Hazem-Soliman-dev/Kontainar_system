"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import CartLength from "../common/CartLength";
import WishlistLength from "../common/WishlistLength";
import { useClientTranslation } from "@/utlis/useClientTranslation";
import { useContextElement } from "@/context/Context";

export default function ToolbarBottom() {
  const { t } = useClientTranslation();
  const [mounted, setMounted] = useState(false);
  const { isAuthenticated } = useContextElement();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="tf-toolbar-bottom type-1150">
      <div className="toolbar-item active">
        <a
          href="#toolbarShopmb"
          data-bs-toggle="offcanvas"
          aria-controls="offcanvasLeft"
        >
          <div className="toolbar-icon">
            <i className="icon-shop" />
          </div>
          <div className="toolbar-label" suppressHydrationWarning>
            {mounted ? t("shop") : "Shop"}
          </div>
        </a>
      </div>
      <div className="toolbar-item">
        <a
          href="#canvasSearch"
          data-bs-toggle="offcanvas"
          aria-controls="offcanvasLeft"
        >
          <div className="toolbar-icon">
            <i className="icon-search" />
          </div>
          <div className="toolbar-label" suppressHydrationWarning>
            {mounted ? t("search") : "Search"}
          </div>
        </a>
      </div>
      <div className="toolbar-item">
        {isAuthenticated ? (
          <Link href="/my-account">
            <div className="toolbar-icon">
              <i className="icon-account" />
            </div>
            <div className="toolbar-label" suppressHydrationWarning>
              {mounted ? t("account") : "Account"}
            </div>
          </Link>
        ) : (
          <a href="#login" data-bs-toggle="modal">
            <div className="toolbar-icon">
              <i className="icon-account" />
            </div>
            <div className="toolbar-label" suppressHydrationWarning>
              {mounted ? t("account") : "Account"}
            </div>
          </a>
        )}
      </div>
      <div className="toolbar-item">
        <Link href={`/wishlist`}>
          <div className="toolbar-icon">
            <i className="icon-heart" />
            <div className="toolbar-count">
              <WishlistLength />
            </div>
          </div>
          <div className="toolbar-label" suppressHydrationWarning>
            {mounted ? t("wishlist") : "Wishlist"}
          </div>
        </Link>
      </div>
      <div className="toolbar-item">
        <a href="#shoppingCart" data-bs-toggle="modal">
          <div className="toolbar-icon">
            <i className="icon-bag" />
            <div className="toolbar-count">
              <CartLength />
            </div>
          </div>
          <div className="toolbar-label" suppressHydrationWarning>
            {mounted ? t("cart") : "Cart"}
          </div>
        </a>
      </div>
    </div>
  );
}
