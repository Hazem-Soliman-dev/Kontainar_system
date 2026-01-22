"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { blogPosts } from "@/data/blogs";
import { useTranslation } from "react-i18next";

export default function BlogGrid({ blogs = blogPosts, gridItems = 3 }) {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  // Ensure gridItems is a number
  const gridCount = Number(gridItems) || 3;
  
  // Calculate column classes based on gridItems
  const getColumnClass = () => {
    switch (gridCount) {
      case 1:
        return "col-12";
      case 2:
        return "col-xl-6 col-md-6 col-12";
      case 3:
        return "col-xl-4 col-md-6 col-12";
      case 4:
        return "col-xl-3 col-md-6 col-12";
      default:
        return "col-xl-4 col-md-6 col-12";
    }
  };

  return (
    <div className="blog-grid-main">
      <div className="container">
        <div className={`row ${gridCount === 1 ? 'blog-list-layout' : ''}`}>
          {blogs.map((post, index) => (
            <div className={getColumnClass()} key={index}>
              <div className="blog-article-item">
                <div className="article-thumb">
                  <Link href={`/blog-detail/${post.id}`}>
                    <Image
                      className="lazyload"
                      data-src={post.imgSrc}
                      alt={post.alt}
                      src={post.imgSrc}
                      width={550}
                      height={354}
                    />
                  </Link>
                  <div className="article-label">
                    <Link
                      href={`/blog-detail/${post.id}`}
                      className="tf-btn btn-sm radius-3 btn-fill animate-hover-btn"
                    >
                      {post.category}
                    </Link>
                  </div>
                </div>
                <div className="article-content">
                  <div className="article-title">
                    <Link href={`/blog-detail/${post.id}`}>{post.title}</Link>
                  </div>
                  <div className="article-btn">
                    <Link
                      href={`/blog-detail/${post.id}`}
                      className="tf-btn btn-line fw-6"
                      suppressHydrationWarning
                    >
                      {mounted ? t('blog.read_more') : 'Read more'}
                      <i className="icon icon-arrow1-top-left" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {blogs.length === 0 && (
          <div className="text-center py-5">
            <p suppressHydrationWarning>{mounted ? t('blog.no_posts_found') : 'No blog posts found matching your filters.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
