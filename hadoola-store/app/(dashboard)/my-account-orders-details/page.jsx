"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import DashboardNav from "@/components/othersPages/dashboard/DashboardNav";
import OrderDetails from "@/components/othersPages/dashboard/OrderDetails";
import Orders from "@/components/othersPages/dashboard/Orders";
import React, { Suspense } from "react";
import { useTranslation } from "react-i18next";

// Loading fallback for OrderDetails
function OrderDetailsSkeleton() {
  return (
    <div className="wd-form-order">
      <div className="text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    </div>
  );
}

export default function page() {
  const { t } = useTranslation();
  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">
            {t("dashboard.order_details")}
          </div>
        </div>
      </div>
      <section className="flat-spacing-11">
        <div className="container">
          <div className="row">
            <div className="col-lg-3">
              <DashboardNav />
            </div>
            <div className="col-lg-9">
              <Suspense fallback={<OrderDetailsSkeleton />}>
                <OrderDetails />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      <Footer1 />
    </>
  );
}
