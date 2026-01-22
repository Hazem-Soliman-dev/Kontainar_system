"use client";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import Products from "@/components/shopDetails/Products";
import RecentProducts from "@/components/shopDetails/RecentProducts";
import ShopDetailsTab from "@/components/shopDetails/ShopDetailsTab";
import React from "react";
import DetailsOuterZoom from "@/components/shopDetails/DetailsOuterZoom";
import ProductBreadcrumb from "@/components/common/ProductBreadcrumb";
import { useProduct } from "@/hooks/useProducts";
import { useParams } from "next/navigation";

export default function Page() {
  const params = useParams();
  const { id } = params;
  const { product, loading } = useProduct(id);

  if (loading || !product) {
    return (
      <>
        <Header1 />
        <div className="mt_header"></div>
        <div className="container" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div>Loading...</div>
        </div>
        <Footer1 />
      </>
    );
  }

  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <ProductBreadcrumb product={product} />
      <DetailsOuterZoom product={product} />
      <ShopDetailsTab />
      <Products />
      <RecentProducts />
      <Footer1 />
    </>
  );
}
