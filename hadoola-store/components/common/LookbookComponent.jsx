"use client";
import { useContextElement } from "@/context/Context";
import { lookbookProducts } from "@/data/products";
import Image from "next/image";
import Link from "next/link";
import React from "react";

export default function LookbookComponent({ product = lookbookProducts[0] }) {
  const { setQuickViewItem } = useContextElement();
  return (
    <li>
      <div className="lookbook-product">
        <Link href={`/product-detail/${product.id}`} className="image">
          <Image
            className="lazyload"
            data-src={product.imgSrc || "/images/products/default.jpg"}
            alt="lookbook-item"
            src={product.imgSrc || "/images/products/default.jpg"}
            width={product.width || 720}
            height={product.height || 1005}
          />
        </Link>
        <div className="content-wrap">
          <div className="product-title">
            <a href="#">{product.title}</a>
          </div>
          <div className="price">
            ${product.price ? Number(product.price).toFixed(2) : "0.00"}
          </div>
        </div>
        <a
          href="#quick_view"
          onClick={() => setQuickViewItem(product)}
          data-bs-toggle="modal"
          className=""
        >
          <i className="icon-view" />
        </a>
      </div>
    </li>
  );
}
