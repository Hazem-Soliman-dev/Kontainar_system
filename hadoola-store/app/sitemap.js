const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://hadoola.com";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/**
 * Dynamic sitemap generation for SEO
 * This file automatically generates a sitemap.xml for the store
 * Note: Uses direct fetch instead of API service to avoid client-side dependencies
 */
export default async function sitemap() {
  // Static pages
  const staticPages = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/shop-default`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/about-us`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/contact-us`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/faq`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  // Try to fetch dynamic content using direct fetch (server-compatible)
  let productPages = [];
  let categoryPages = [];

  try {
    // Fetch products for sitemap
    const productsResponse = await fetch(`${API_URL}/products?limit=1000`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });
    
    if (productsResponse.ok) {
      const productsData = await productsResponse.json();
      const products = productsData.data || productsData || [];

      productPages = products.map((product) => ({
        url: `${BASE_URL}/product-detail/${product.id}`,
        lastModified: product.updated_at ? new Date(product.updated_at) : new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      }));
    }
  } catch (error) {
    console.warn("Could not fetch products for sitemap:", error.message);
  }

  try {
    // Fetch categories for sitemap
    const categoriesResponse = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });
    
    if (categoriesResponse.ok) {
      const categoriesData = await categoriesResponse.json();
      const categories = categoriesData.data || categoriesData || [];

      categoryPages = categories.map((category) => ({
        url: `${BASE_URL}/shop-collection/${category.slug || category.id}`,
        lastModified: category.updated_at ? new Date(category.updated_at) : new Date(),
        changeFrequency: "weekly",
        priority: 0.7,
      }));
    }
  } catch (error) {
    console.warn("Could not fetch categories for sitemap:", error.message);
  }

  return [...staticPages, ...categoryPages, ...productPages];
}
