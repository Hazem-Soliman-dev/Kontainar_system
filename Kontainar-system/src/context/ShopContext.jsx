import { createContext, useState, useEffect } from 'react';

export const ShopContext = createContext();

export const ShopContextProvider = ({ children }) => {
  // --- Fonts ---
  const [shopFont, setShopFont] = useState(() => {
    return localStorage.getItem('shop-font') || 'Cairo';
  });

  // --- Colors ---
  const [shopPrimaryColor, setShopPrimaryColor] = useState(() => {
    return localStorage.getItem('shop-primary-color') || '#5D87FF';
  });
  const [shopHeadingColor, setShopHeadingColor] = useState(() => {
    return localStorage.getItem('shop-heading-color') || '#2A3547';
  });
  const [shopProductTitleColor, setShopProductTitleColor] = useState(() => {
    return localStorage.getItem('shop-product-title-color') || '#2A3547';
  });
  const [shopPriceColor, setShopPriceColor] = useState(() => {
    return localStorage.getItem('shop-price-color') || '#2A3547';
  });

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem('shop-font', shopFont);
  }, [shopFont]);

  useEffect(() => {
    localStorage.setItem('shop-primary-color', shopPrimaryColor);
  }, [shopPrimaryColor]);

  useEffect(() => {
    localStorage.setItem('shop-heading-color', shopHeadingColor);
  }, [shopHeadingColor]);

  useEffect(() => {
    localStorage.setItem('shop-product-title-color', shopProductTitleColor);
  }, [shopProductTitleColor]);

  useEffect(() => {
    localStorage.setItem('shop-price-color', shopPriceColor);
  }, [shopPriceColor]);

  return (
    <ShopContext.Provider
      value={{
        shopFont,
        setShopFont,
        shopPrimaryColor,
        setShopPrimaryColor,
        shopHeadingColor,
        setShopHeadingColor,
        shopProductTitleColor,
        setShopProductTitleColor,
        shopPriceColor,
        setShopPriceColor,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};
