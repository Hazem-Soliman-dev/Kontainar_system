/**
 * Utility to construct full image URLs for the application
 * Ensures images are loaded from the correct API domain
 */

// Helper to determine the best Base URL
const getBaseUrl = () => {
  // 1. Prioritize explicit environment variables
  if (import.meta.env.VITE_STORAGE_URL) return import.meta.env.VITE_STORAGE_URL;
  if (import.meta.env.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL;
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;

  // 2. Browser check
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    // If local dev, use current origin (assuming proxy or same-port)
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return window.location.origin;
    }
    // 3. Fallback for Production: Use the current origin as well (assuming API is relative or on same domain)
    // Hardcoding a specific domain here is risky if the user's domain is different.
    return window.location.origin;
  }

  return '';
};

const API_BASE_URL = getBaseUrl();

/**
 * Converts a relative image path to a full URL
 * @param {string} imagePath - The relative path from the API (e.g., "storage/departments/image.jpg")
 * @returns {string} - Full URL to the image
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '';

  // If already a full URL, return as is
  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('data:')
  ) {
    return imagePath;
  }

  // Remove leading slash if present
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;

  // Remove '/api' from base URL if present
  const baseUrl = API_BASE_URL.replace(/\/api\/?$/, '');

  // Check if it's a storage path (commonly used in Laravel)
  // If the path doesn't start with 'storage/' and it's not a system/asset path, prepend it
  // We assume 'departments/', 'products/', 'brands/' are storage paths
  let finalPath = cleanPath;
  if (
    !cleanPath.startsWith('storage/') &&
    !cleanPath.startsWith('assets/') &&
    (cleanPath.startsWith('departments/') ||
      cleanPath.startsWith('products/') ||
      cleanPath.startsWith('brands/') ||
      cleanPath.includes('/'))
  ) {
    finalPath = `storage/${cleanPath}`;
  }

  const fullUrl = `${baseUrl}/${finalPath}`;
  // Debug log to help trace image issues
  // console.log(`[ImageUtils] Path: ${imagePath} -> URL: ${fullUrl}`);
  return fullUrl;
};

/**
 * Get department image URL
 * @param {object} department - Department object with image property
 * @returns {string} - Full URL to department image
 */
export const getDepartmentImageUrl = (department) => {
  return getImageUrl(department?.image);
};

/**
 * Get brand logo URL
 * @param {object} brand - Brand object with logo property
 * @returns {string} - Full URL to brand logo
 */
export const getBrandLogoUrl = (brand) => {
  return getImageUrl(brand?.logo);
};

/**
 * Get product image URL
 * @param {object} product - Product object with main_image property
 * @returns {string} - Full URL to product image
 */
export const getProductImageUrl = (product) => {
  return getImageUrl(product?.main_image);
};

/**
 * Get product gallery image URLs
 * @param {object} product - Product object with gallery_images property
 * @returns {array} - Array of full URLs to gallery images
 */
export const getProductGalleryUrls = (product) => {
  if (!product?.gallery_images || !Array.isArray(product.gallery_images)) {
    return [];
  }
  return product.gallery_images.map((img) => getImageUrl(img));
};

export default {
  getImageUrl,
  getDepartmentImageUrl,
  getBrandLogoUrl,
  getProductImageUrl,
  getProductGalleryUrls,
};
