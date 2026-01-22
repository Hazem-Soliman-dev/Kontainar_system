"use client";
import React from "react";
import Link from "next/link";
import LanguageSelect from "../common/LanguageSelect";
import CurrencySelect from "../common/CurrencySelect";
import { navItems } from "@/data/menu";
import { usePathname } from "next/navigation";
import { useClientTranslation } from "@/utlis/useClientTranslation";
import { useContextElement } from "@/context/Context";
export default function MobileMenu() {
  const pathname = usePathname();
  const { t } = useClientTranslation();
  const { isAuthenticated } = useContextElement();
  const isMenuActive = (menuItem) => {
    let active = false;
    if (menuItem.href?.includes("/")) {
      if (menuItem.href?.split("/")[1] == pathname.split("/")[1]) {
        active = true;
      }
    }
    if (menuItem.links) {
      menuItem.links?.forEach((elm2) => {
        if (elm2.href?.includes("/")) {
          if (elm2.href?.split("/")[1] == pathname.split("/")[1]) {
            active = true;
          }
        }
        if (elm2.links) {
          elm2.links.forEach((elm3) => {
            if (elm3.href.split("/")[1] == pathname.split("/")[1]) {
              active = true;
            }
          });
        }
      });
    }

    return active;
  };
  return (
    <div className="offcanvas offcanvas-start canvas-mb" id="mobileMenu">
      <span
        className="icon-close icon-close-popup"
        data-bs-dismiss="offcanvas"
        aria-label="Close"
      />
      <div className="mb-canvas-content">
        <div className="mb-body">
          <ul className="nav-ul-mb" id="wrapper-menu-navigation">
            {navItems.map((item, i) => (
              <li key={i} className="nav-mb-item">
                {item.links ? (
                  <>
                    <a
                      href={`#${item.id}`}
                      className={`collapsed mb-menu-link current ${
                        isMenuActive(item) ? "activeMenu" : ""
                      }`}
                      data-bs-toggle="collapse"
                      aria-expanded="true"
                      aria-controls={item.id}
                    >
                      <span>
                        {item.translationKey
                          ? t(item.translationKey)
                          : item.label}
                      </span>
                      <span className="btn-open-sub" />
                    </a>
                    <div id={item.id} className="collapse">
                      <ul className="sub-nav-menu">
                        {item.links.map((subItem, i2) => (
                          <li key={i2}>
                            {subItem.links ? (
                              <>
                                <a
                                  href={`#${subItem.id}`}
                                  className={`sub-nav-link collapsed  ${
                                    isMenuActive(subItem) ? "activeMenu" : ""
                                  }`}
                                  data-bs-toggle="collapse"
                                  aria-expanded="true"
                                  aria-controls={subItem.id}
                                >
                                  <span>
                                    {subItem.translationKey
                                      ? t(subItem.translationKey)
                                      : subItem.label}
                                  </span>
                                  <span className="btn-open-sub" />
                                </a>
                                <div id={subItem.id} className="collapse">
                                  <ul className="sub-nav-menu sub-menu-level-2">
                                    {subItem.links.map((innerItem, i3) => (
                                      <li key={i3}>
                                        <Link
                                          href={innerItem.href}
                                          className={`sub-nav-link  ${
                                            isMenuActive(innerItem)
                                              ? "activeMenu"
                                              : ""
                                          }`}
                                        >
                                          {innerItem.translationKey
                                            ? t(innerItem.translationKey)
                                            : innerItem.label}
                                          {innerItem.demoLabel && (
                                            <div className="demo-label">
                                              <span className="demo-new">
                                                {t("new_arrivals")}
                                              </span>
                                            </div>
                                          )}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </>
                            ) : (
                              <Link
                                href={subItem.href}
                                className={`sub-nav-link ${
                                  isMenuActive(subItem) ? "activeMenu" : ""
                                }`}
                              >
                                {subItem.translationKey
                                  ? t(subItem.translationKey)
                                  : subItem.label}
                                {subItem.demoLabel && (
                                  <div className="demo-label">
                                    <span className="demo-new">
                                      {t("new_arrivals")}
                                    </span>
                                  </div>
                                )}
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <Link
                    href={item.href}
                    className={`mb-menu-link ${
                      isMenuActive(item) ? "activeMenu" : ""
                    }`}
                  >
                    <span>
                      {item.translationKey
                        ? t(item.translationKey)
                        : item.label}
                    </span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <div className="mb-other-content">
            <div className="d-flex group-icon">
              <Link href={`/wishlist`} className="site-nav-icon">
                <i className="icon icon-heart" />
                {t("header.wishlist")}
              </Link>
              <Link href={`/home-search`} className="site-nav-icon">
                <i className="icon icon-search" />
                {t("header.search")}
              </Link>
            </div>
            <div className="mb-notice">
              <Link href={`/contact-1`} className="text-need">
                {t("footer.help")} ?
              </Link>
            </div>
            <ul className="mb-info">
              <li>{t("footer.address")}</li>
              <li>
                {t("footer.email")} <b>info@fashionshop.com</b>
              </li>
              <li>
                {t("footer.phone")} <b>(212) 555-1234</b>
              </li>
            </ul>
          </div>
        </div>
        <div className="mb-bottom">
          {isAuthenticated ? (
            <Link href={`/my-account`} className="site-nav-icon">
              <i className="icon icon-account" />
              {t("dashboard.my_account") ||
                t("dashboard.dashboard") ||
                "My Account"}
            </Link>
          ) : (
            <Link href={`/login`} className="site-nav-icon">
              <i className="icon icon-account" />
              {t("login")}
            </Link>
          )}
          <div className="bottom-bar-language">
            <div className="tf-currencies">
              <CurrencySelect />
            </div>
            <div className="tf-languages">
              <LanguageSelect
                parentClassName={
                  "image-select center style-default type-languages"
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
