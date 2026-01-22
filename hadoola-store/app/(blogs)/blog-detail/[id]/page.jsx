"use client";
import BlogDetails from "@/components/blogs/BlogDetails";
import RelatedBlogs from "@/components/blogs/RelatedBlogs";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import { allBlogs } from "@/data/blogs";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function page({ params }) {
  const { t } = useClientTranslation();
  const [blog, setBlog] = useState(null);
  const [id, setId] = useState(null);

  useEffect(() => {
    async function getParams() {
      const resolvedParams = await params;
      setId(resolvedParams.id);
      const foundBlog =
        allBlogs.filter((elm) => elm.id == resolvedParams.id)[0] || allBlogs[0];
      setBlog(foundBlog);
    }
    getParams();
  }, [params]);

  if (!blog) return null;

  return (
    <>
      <Header1 />
      <div className="mt_header"></div>
      <div className="tf-page-title">
        <div className="container-full">
          <div className="row">
            <div className="col-12">
              <div className="heading text-center">
                {t("blog.pages.blog_detail")}
              </div>
              <ul className="breadcrumbs d-flex align-items-center justify-content-center">
                <li>
                  <Link href={`/`}>{t("home")}</Link>
                </li>
                <li>
                  <i className="icon-arrow-right" />
                </li>
                <li>{t("blog.pages.fashion")}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <BlogDetails blog={blog} />
      <RelatedBlogs />
      <Footer1 />
    </>
  );
}
