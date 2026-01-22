import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { errorResponse, successResponse } from '@/lib/api-response';

// GET /api/categories - List all categories
export async function GET(request) {
  try {
    // Get all categories with product count
    const categories = await query(`
      SELECT 
        c.id, c.name_en, c.name_ar, c.slug, c.description, c.image, c.parent_id,
        c.created_at, c.updated_at,
        COUNT(cp.product_id) as product_count
      FROM categories c
      LEFT JOIN category_product cp ON c.id = cp.category_id
      GROUP BY c.id
      ORDER BY c.name_en ASC
    `);

    // Transform for response
    const responseData = categories.map(cat => ({
      id: cat.id,
      name: cat.name_en,
      name_en: cat.name_en,
      name_ar: cat.name_ar,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
      parentId: cat.parent_id,
      productCount: cat.product_count,
      createdAt: cat.created_at,
      updatedAt: cat.updated_at
    }));

    return successResponse(responseData);

  } catch (error) {
    console.error('Get categories error:', error);
    return errorResponse('Unable to load categories. Please try again later.', 500);
  }
}
