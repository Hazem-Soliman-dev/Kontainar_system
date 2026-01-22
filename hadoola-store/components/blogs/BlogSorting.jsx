"use client";
import { blogPosts } from "@/data/blogs";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export default function BlogSorting({ blogs = blogPosts, setFinalSorted }) {
  const { t } = useTranslation();
  
  const blogSortingOptions = [
    { text: t('blog.sorting.default'), key: "default" },
    { text: t('blog.sorting.alphabetically_az'), key: "az" },
    { text: t('blog.sorting.alphabetically_za'), key: "za" },
    { text: t('blog.sorting.latest'), key: "latest" },
    { text: t('blog.sorting.oldest'), key: "oldest" },
  ];
  const [selectedOptions, setSelectedOptions] = useState(blogSortingOptions[0]);

  useEffect(() => {
    if (selectedOptions.key == "default") {
      setFinalSorted([...blogs]);
    } else if (selectedOptions.key == "az") {
      setFinalSorted(
        [...blogs].sort((a, b) => a.title.localeCompare(b.title))
      );
    } else if (selectedOptions.key == "za") {
      setFinalSorted(
        [...blogs].sort((a, b) => b.title.localeCompare(a.title))
      );
    } else if (selectedOptions.key == "latest") {
      setFinalSorted([...blogs].sort((a, b) => b.id - a.id));
    } else if (selectedOptions.key == "oldest") {
      setFinalSorted([...blogs].sort((a, b) => a.id - b.id));
    }
  }, [blogs, selectedOptions, setFinalSorted]);

  return (
    <>
      <div className="btn-select">
        <span className="text-sort-value">{selectedOptions.text}</span>
        <span className="icon icon-arrow-down" />
      </div>
      <div className="dropdown-menu">
        {blogSortingOptions.map((item, index) => (
          <div
            key={index}
            onClick={() => setSelectedOptions(item)}
            className={`select-item ${item == selectedOptions ? "active" : ""}`}
          >
            <span className="text-value-item">{item.text}</span>
          </div>
        ))}
      </div>
    </>
  );
}

