"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";

export default function BlogFilter({ setBlogs, blogs = [] }) {
  const { t } = useTranslation();
  // Extract unique categories from blogs
  const categories = Array.from(
    new Set(blogs.map((blog) => blog.category).filter(Boolean))
  ).map((category, index) => ({
    id: index + 1,
    name: category,
    isActive: false,
  }));

  const [selectedCategories, setSelectedCategories] = useState([]);

  const handleSelectCategory = (category) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories((pre) => [...pre.filter((el) => el !== category)]);
    } else {
      setSelectedCategories((pre) => [...pre, category]);
    }
  };

  useEffect(() => {
    let filteredBlogs = [...blogs];

    // Filter by category only (sorting is handled by BlogSorting component)
    if (selectedCategories.length > 0) {
      filteredBlogs = filteredBlogs.filter((blog) =>
        selectedCategories.includes(blog.category)
      );
    }

    setBlogs(filteredBlogs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategories]);

  const clearFilter = () => {
    setSelectedCategories([]);
  };

  return (
    <div className="offcanvas offcanvas-start canvas-filter" id="filterBlog">
      <div className="canvas-wrapper">
        <header className="canvas-header">
          <div className="filter-icon">
            <span className="icon icon-filter" />
            <span>{t('blog.filter')}</span>
          </div>
          <span
            className="icon-close icon-close-popup"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          />
        </header>
        <div className="canvas-body">
          <div className="widget-facet wd-categories">
            <div
              className="facet-title"
              data-bs-target="#blogCategories"
              data-bs-toggle="collapse"
              aria-expanded="true"
              aria-controls="blogCategories"
            >
              <span>{t('sidebar.blog.categories')}</span>
              <span className="icon icon-arrow-up" />
            </div>
            <div id="blogCategories" className="collapse show">
              <ul className="list-categoris current-scrollbar mb_36">
                {categories.map((category) => (
                  <li
                    key={category.id}
                    className={`cate-item ${
                      selectedCategories.includes(category.name) ? "active" : ""
                    }`}
                    onClick={() => handleSelectCategory(category.name)}
                  >
                    <a href="#">
                      <span>{category.name}</span>
                      <span>
                        ({blogs.filter((b) => b.category === category.name).length}
                        )
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5"></div>
          <a
            className="tf-btn style-2 btn-fill rounded animate-hover-btn"
            onClick={clearFilter}
          >
            {t('blog.filter_clear')}
          </a>
        </div>
      </div>
    </div>
  );
}

