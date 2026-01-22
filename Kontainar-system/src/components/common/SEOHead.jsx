import React from 'react';
import { Helmet } from 'react-helmet';

/**
 * SEOHead Component
 * Reusable component for SEO meta tags, Open Graph, Twitter Cards, and JSON-LD
 * 
 * @param {string} title - Page title
 * @param {string} description - Meta description
 * @param {string} keywords - Meta keywords (comma-separated)
 * @param {string} image - OG/Twitter image URL
 * @param {string} url - Canonical URL
 * @param {string} type - OG type (website, article, product)
 * @param {object} structuredData - JSON-LD structured data object
 * @param {object} product - Product data for product pages
 */

const SEOHead = ({
  title = 'Kontainar - متجر إلكتروني متكامل',
  description = 'تسوق أفضل المنتجات من متجر Kontainar. منتجات عالية الجودة بأسعار منافسة مع توصيل سريع.',
  keywords = 'متجر إلكتروني, تسوق أونلاين, منتجات, شراء, Kontainar',
  image = '/images/og-image.jpg',
  url,
  type = 'website',
  structuredData,
  product,
  children,
}) => {
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://kontainar.com';
  const fullUrl = url ? `${siteUrl}${url}` : siteUrl;
  const fullImage = image.startsWith('http') ? image : `${siteUrl}${image}`;
  const fullTitle = title.includes('Kontainar') ? title : `${title} | Kontainar`;

  // Generate product structured data
  const productSchema = product ? {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: product.images || [product.image],
    description: product.description || description,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'Kontainar',
    },
    offers: {
      '@type': 'Offer',
      url: fullUrl,
      priceCurrency: 'SAR',
      price: product.price,
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      availability: product.inStock 
        ? 'https://schema.org/InStock' 
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'Kontainar',
      },
    },
    ...(product.rating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating,
        reviewCount: product.reviewCount || 1,
      },
    }),
  } : null;

  // Default organization schema
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Kontainar',
    url: siteUrl,
    logo: `${siteUrl}/images/logo.png`,
    sameAs: [
      'https://twitter.com/kontainar',
      'https://facebook.com/kontainar',
      'https://instagram.com/kontainar',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+966-XX-XXX-XXXX',
      contactType: 'customer service',
      areaServed: 'SA',
      availableLanguage: ['Arabic', 'English'],
    },
  };

  // Breadcrumb schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'الرئيسية',
        item: siteUrl,
      },
    ],
  };

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <link rel="canonical" href={fullUrl} />

      {/* Language and Locale */}
      <html lang="ar" dir="rtl" />
      <meta property="og:locale" content="ar_SA" />
      <meta property="og:locale:alternate" content="en_US" />

      {/* Open Graph Tags */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:site_name" content="Kontainar" />

      {/* Twitter Card Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullImage} />
      <meta name="twitter:site" content="@kontainar" />

      {/* Additional SEO Tags */}
      <meta name="robots" content="index, follow" />
      <meta name="author" content="Kontainar" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />

      {/* Organization Schema */}
      <script type="application/ld+json">
        {JSON.stringify(organizationSchema)}
      </script>

      {/* Product Schema (if applicable) */}
      {productSchema && (
        <script type="application/ld+json">
          {JSON.stringify(productSchema)}
        </script>
      )}

      {/* Custom Structured Data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}

      {/* Children (additional meta tags) */}
      {children}
    </Helmet>
  );
};

// Pre-configured SEO components for common pages
export const HomePageSEO = () => (
  <SEOHead
    title="Kontainar - متجر إلكتروني متكامل | تسوق عبر الإنترنت"
    description="مرحباً بك في Kontainar، وجهتك الأولى للتسوق عبر الإنترنت. اكتشف تشكيلة واسعة من المنتجات عالية الجودة بأسعار تنافسية مع توصيل سريع."
    keywords="متجر إلكتروني, تسوق أونلاين, منتجات, شراء, Kontainar, السعودية"
    url="/"
  />
);

export const ProductsPageSEO = ({ category }) => (
  <SEOHead
    title={category ? `${category} - منتجات Kontainar` : 'جميع المنتجات - Kontainar'}
    description={`تصفح ${category || 'جميع المنتجات'} في متجر Kontainar. اختر من بين مجموعة متنوعة من المنتجات عالية الجودة.`}
    keywords={`${category || 'منتجات'}, تسوق, شراء, Kontainar`}
    url="/products"
    type="website"
  />
);

export const ProductDetailsSEO = ({ product }) => (
  <SEOHead
    title={product.name}
    description={product.description?.substring(0, 160) || `اشترِ ${product.name} من Kontainar`}
    keywords={`${product.name}, ${product.category || ''}, شراء`}
    image={product.image}
    url={`/products/${product.id}`}
    type="product"
    product={{
      name: product.name,
      price: product.price,
      image: product.image,
      images: product.images,
      description: product.description,
      sku: product.sku || product.id,
      brand: product.brand,
      inStock: product.stock > 0,
      rating: product.rating,
      reviewCount: product.reviewsCount,
    }}
  />
);

export const CartPageSEO = () => (
  <SEOHead
    title="سلة التسوق - Kontainar"
    description="راجع منتجاتك في سلة التسوق وأكمل عملية الشراء"
    url="/cart"
  />
);

export const CheckoutPageSEO = () => (
  <SEOHead
    title="إتمام الطلب - Kontainar"
    description="أكمل طلبك بأمان مع خيارات دفع متعددة وشحن سريع"
    url="/checkout"
  />
);

export default SEOHead;
