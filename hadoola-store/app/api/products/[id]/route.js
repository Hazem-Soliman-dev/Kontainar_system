import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { errorResponse, successResponse } from '@/lib/api-response';

// GET /api/products/[id] - Get single product by ID
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    // Validate ID
    const productId = parseInt(id, 10);
    if (isNaN(productId) || productId <= 0) {
      return errorResponse(
        'Invalid product ID. Please check the product link and try again.',
        400
      );
    }

    // Get product with categories
    const products = await query(`
      SELECT 
        id, title_en, title_ar, description_en, description_ar,
        price, compare_price, img_src, images, brand, sku,
        stock, is_available, rating, reviews_count, tags,
        created_at, updated_at
      FROM products
      WHERE id = ?
    `, [productId]);
    
    const product = products[0];

    if (!product) {
      return errorResponse(
        'The product you are looking for could not be found. It may have been removed or the link is incorrect.',
        404
      );
    }

    // Get categories for this product
    const categories = await query(`
      SELECT c.id, c.name_en, c.name_ar, c.slug
      FROM categories c
      JOIN category_product cp ON c.id = cp.category_id
      WHERE cp.product_id = ?
    `, [productId]);

    // Get variants for this product
    const variants = await query(`
      SELECT id, name, value, price_adjustment, stock
      FROM product_variants
      WHERE product_id = ?
    `, [productId]);

    // Transform for response
    const responseData = {
      id: product.id,
      title: product.title_en,
      title_en: product.title_en,
      title_ar: product.title_ar,
      description: product.description_en,
      description_en: product.description_en,
      description_ar: product.description_ar,
      price: product.price,
      compareAtPrice: product.compare_price,
      imgSrc: product.img_src,
      images: typeof product.images === 'string' ? JSON.parse(product.images) : (product.images || []),
      brand: product.brand,
      sku: product.sku,
      stock: product.stock,
      isAvailable: Boolean(product.is_available),
      rating: product.rating,
      reviewsCount: product.reviews_count,
      tags: typeof product.tags === 'string' ? JSON.parse(product.tags) : (product.tags || []),
      categories: categories.map(c => ({
        id: c.id,
        name: c.name_en,
        name_en: c.name_en,
        name_ar: c.name_ar,
        slug: c.slug
      })),
      variants: variants.map(v => ({
        id: v.id,
        name: v.name,
        value: v.value,
        priceAdjustment: v.price_adjustment,
        stock: v.stock
      })),
      createdAt: product.created_at,
      updatedAt: product.updated_at
    };

    return successResponse(responseData);

  } catch (error) {
    console.error('Get product error:', error);
    return errorResponse('An error occurred while loading the product. Please try again.', 500);
  }
}
