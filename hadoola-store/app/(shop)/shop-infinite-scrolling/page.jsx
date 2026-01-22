import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";

import ShopLoadmoreOnScroll from "@/components/shop/ShopLoadmoreOnScroll";
import React from "react";

export const metadata = {
  title:
    "Shop Infinite Scrolling  || Kontainar - Ultimate Nextjs Ecommerce Template",
  description: "Kontainar - Ultimate Nextjs Ecommerce Template",
};
export default function page() {
  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">New Arrival</div>
          <p className="text-center text-2 text_black-2 mt_5">
            Shop through our latest selection of Fashion
          </p>
        </div>
      </div>
      <ShopLoadmoreOnScroll />
      <Footer1 />
    </>
  );
}
