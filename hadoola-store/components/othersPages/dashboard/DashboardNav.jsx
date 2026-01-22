"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useContextElement } from "@/context/Context";

export default function DashboardNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const { logout } = useContextElement();
  const accountLinks = [
    { href: "/my-account", label: t("dashboard.dashboard") },
    { href: "/my-account-orders", label: t("dashboard.orders") },
    { href: "/my-account-address", label: t("dashboard.addresses") },
    { href: "/my-account-edit", label: t("dashboard.account_details") },
    { href: "/my-account-wishlist", label: t("dashboard.wishlist") },
  ];
  return (
    <ul className="my-account-nav">
      {accountLinks.map((link, index) => (
        <li key={index}>
          <Link
            href={link.href}
            className={`my-account-nav-item ${
              pathname == link.href ? "active" : ""
            }`}
          >
            {link.label}
          </Link>
        </li>
      ))}
      <li>
        <button
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="my-account-nav-item"
          style={{
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            width: "100%",
            textAlign: "left",
          }}
        >
          {t("dashboard.logout")}
        </button>
      </li>
    </ul>
  );
}
