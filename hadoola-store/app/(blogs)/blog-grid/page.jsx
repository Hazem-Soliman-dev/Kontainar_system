"use client";
import BlogGrid from "@/components/blogs/BlogGrid";
import BlogFilter from "@/components/blogs/BlogFilter";
import BlogSorting from "@/components/blogs/BlogSorting";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { blogPosts } from "@/data/blogs";
import { layouts } from "@/data/shop";
import { useTranslation } from "react-i18next";

// Note: Metadata cannot be exported from client components in Next.js
// Consider using a layout or moving metadata to a parent server component if needed

export default function page() {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [filteredBlogs, setFilteredBlogs] = useState(blogPosts);
  const [gridItems, setGridItems] = useState(3);
  const [finalSorted, setFinalSorted] = useState(blogPosts);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <div className="row">
            <div className="col-12">
              <div className="heading text-center" suppressHydrationWarning>
                {mounted ? t("blog.grid_title") : "Blog Grid"}
              </div>
              <ul className="breadcrumbs d-flex align-items-center justify-content-center">
                <li>
                  <Link href={`/`} suppressHydrationWarning>
                    {mounted ? t("blog.home") : "Home"}
                  </Link>
                </li>
                <li>
                  <i className="icon-arrow-right" />
                </li>
                <li suppressHydrationWarning>
                  {mounted ? t("blog.fashion") : "Fashion"}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <section className="flat-spacing-2">
        <div className="container">
          <div className="tf-shop-control grid-3 align-items-center">
            <div className="tf-control-filter">
              <a
                href="#filterBlog"
                data-bs-toggle="offcanvas"
                aria-controls="offcanvasLeft"
                className="tf-btn-filter"
              >
                <span className="icon icon-filter" />
                <span className="text" suppressHydrationWarning>
                  {mounted ? t("blog.filter") : "Filter"}
                </span>
              </a>
            </div>
            <ul className="tf-control-layout d-flex justify-content-center">
              {layouts.slice(0, 4).map((layout, index) => (
                <li
                  key={index}
                  className={`tf-view-layout-switch ${layout.className} ${
                    gridItems == layout.dataValueGrid ? "active" : ""
                  }`}
                  onClick={() => setGridItems(Number(layout.dataValueGrid))}
                >
                  <div className="item">
                    <span className={`icon ${layout.iconClass}`} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="tf-control-sorting d-flex justify-content-end">
              <div className="tf-dropdown-sort" data-bs-toggle="dropdown">
                <BlogSorting
                  setFinalSorted={setFinalSorted}
                  blogs={filteredBlogs}
                />
              </div>
            </div>
          </div>
          <div className="wrapper-control-shop">
            <div className="meta-filter-shop" />
            <div
              style={{
                width: "fit-content",
                margin: "0  auto",
                fontSize: "17px",
                marginBottom: "24px",
              }}
              suppressHydrationWarning
            >
              {finalSorted.length}{" "}
              {mounted ? t("blog.posts_found") : "post(s) found"}
            </div>
            <BlogGrid blogs={finalSorted} gridItems={gridItems} />
          </div>
        </div>
      </section>

      <BlogFilter setBlogs={setFilteredBlogs} blogs={blogPosts} />
      <Footer1 />
    </>
  );
}
