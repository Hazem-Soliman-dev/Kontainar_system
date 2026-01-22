"use client";
import React from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useContextElement } from "@/context/Context";

export default function MyAccount() {
  const { t } = useTranslation();
  const { user } = useContextElement();
  const userName = user?.name || user?.email || "User";

  return (
    <div className="my-account-content account-dashboard">
      <div className="mb_60">
        <h5 className="fw-5 mb_20">
          {t("dashboard.hello")} {userName}
        </h5>
        <p>
          {t("dashboard.from_dashboard")}{" "}
          <Link className="text_primary" href={`/my-account-orders`}>
            {t("dashboard.recent_orders")}
          </Link>
          , {t("dashboard.manage")}{" "}
          <Link className="text_primary" href={`/my-account-edit`}>
            {t("dashboard.shipping_billing")}
          </Link>
          , {t("dashboard.and")}{" "}
          <Link className="text_primary" href={`/my-account-edit`}>
            {t("dashboard.edit_password")}
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
