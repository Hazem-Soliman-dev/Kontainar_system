import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { errorResponse, paginatedResponse, successResponse, getQueryParams, getIntParam } from '@/lib/api-response';

// GET /api/products - List products with search, filter, pagination
export async function GET(request) {
  try {
    const params = getQueryParams(request);
    
    // Pagination parameters
    const page = getIntParam(params, 'page', 1, 1, 1000);
    const perPage = getIntParam(params, 'per_page', 12, 1, 100);
    const offset = (page - 1) * perPage;
    
    // Build query with filters
    let whereConditions = [];
    let queryParams = [];
    
    // Search by title
    const search = params.get('search');
    if (search && search.trim()) {
      whereConditions.push('(title_en LIKE ? OR title_ar LIKE ?)');
      queryParams.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }
    
    // Filter by category
    const category = params.get('category');
    if (category) {
      whereConditions.push(`
        id IN (
          SELECT cp.product_id FROM category_product cp
          JOIN categories c ON cp.category_id = c.id
          WHERE c.slug = ?
        )
      `);
      queryParams.push(category);
    }
    
    // Filter by brand
    const brand = params.get('brand');
    if (brand) {
      whereConditions.push('brand = ?');
      queryParams.push(brand);
    }
    
    // Filter by availability
    const available = params.get('available');
    if (available !== null) {
      whereConditions.push('is_available = ?');
      queryParams.push(available === 'true' || available === '1' ? 1 : 0);
    }
    
    // Price range
    const minPrice = params.get('min_price');
    if (minPrice) {
      whereConditions.push('price >= ?');
      queryParams.push(parseFloat(minPrice));
    }
    const maxPrice = params.get('max_price');
    if (maxPrice) {
      whereConditions.push('price <= ?');
      queryParams.push(parseFloat(maxPrice));
    }
    
    // Build WHERE clause
    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';
    
    // Sorting
    let sortBy = params.get('sort_by') || 'created_at';
    const allowedSortFields = ['created_at', 'price', 'title_en', 'title_ar', 'rating'];
    if (!allowedSortFields.includes(sortBy)) {
      sortBy = 'created_at';
    }
    
    let order = (params.get('order') || 'desc').toLowerCase();
    if (!['asc', 'desc'].includes(order)) {
      order = 'desc';
    }
    
    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM products ${whereClause}`;
    const countResults = await query(countQuery, queryParams);
    const total = countResults[0]?.total || 0;
    
    // Get products
    const productsQuery = `
      SELECT 
        id, title_en, title_ar, description_en, description_ar,
        price, compare_price, img_src, images, brand, sku,
        stock, is_available, rating, reviews_count, tags,
        created_at, updated_at
      FROM products
      ${whereClause}
      ORDER BY ${sortBy} ${order}
      LIMIT ? OFFSET ?
    `;
    
    // In MySQL, LIMIT and OFFSET are not part of queryParams array if we want them as numbers, 
    // but with namedPlaceholders/prepared statements they might work or we can append.
    // Our query helper uses execute().
    const products = await query(productsQuery, [...queryParams, perPage, offset]);
    
    // Transform products for response
    const transformedProducts = products.map(product => ({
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
      createdAt: product.created_at,
      updatedAt: product.updated_at
    }));
    
    return paginatedResponse(transformedProducts, page, perPage, total);

  } catch (error) {
    console.error('Get products error:', error);
    return errorResponse(`Unable to load products: ${error.message}`, 500);
  }
}
