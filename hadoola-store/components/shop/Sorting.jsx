"use client";
import { products1 } from "@/data/products";
import { sortingOptions } from "@/data/shop";
import React, { useEffect, useState } from "react";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function Sorting({ products = products1, setFinalSorted }) {
  const { t } = useClientTranslation();
  const [selectedOptions, setSelectedOptions] = useState(sortingOptions[0]);

  // Map sorting options to translation keys
  const getSortKey = (text) => {
    const keyMap = {
      Default: "shop.sort_default",
      "Alphabetically, A-Z": "shop.sort_az",
      "Alphabetically, Z-A": "shop.sort_za",
      "Price, low to high": "shop.sort_price_low",
      "Price, high to low": "shop.sort_price_high",
    };
    return keyMap[text] || text;
  };

  useEffect(() => {
    if (selectedOptions.text == "Default") {
      setFinalSorted([...products]);
    } else if (selectedOptions.text == "Alphabetically, A-Z") {
      setFinalSorted(
        [...products].sort((a, b) => a.title.localeCompare(b.title))
      );
    } else if (selectedOptions.text == "Alphabetically, Z-A") {
      setFinalSorted(
        [...products].sort((a, b) => b.title.localeCompare(a.title))
      );
    } else if (selectedOptions.text == "Price, low to high") {
      setFinalSorted([...products].sort((a, b) => a.price - b.price));
    } else if (selectedOptions.text == "Price, high to low") {
      setFinalSorted([...products].sort((a, b) => b.price - a.price));
    }
  }, [products, selectedOptions]);

  return (
    <>
      {" "}
      <div className="btn-select">
        <span className="text-sort-value">
          {t(getSortKey(selectedOptions.text))}
        </span>
        <span className="icon icon-arrow-down" />
      </div>
      <div className="dropdown-menu">
        {sortingOptions.map((item, index) => (
          <div
            key={index}
            onClick={() => setSelectedOptions(item)}
            className={`select-item ${item == selectedOptions ? "active" : ""}`}
          >
            <span className="text-value-item">{t(getSortKey(item.text))}</span>
          </div>
        ))}
      </div>
    </>
  );
}
