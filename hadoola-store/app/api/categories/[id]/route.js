import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { errorResponse, successResponse } from '@/lib/api-response';

// GET /api/categories/[id] - Get single category by ID or slug
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    // Check if id is numeric or a slug
    const isNumeric = /^\d+$/.test(id);
    
    let categories;
    if (isNumeric) {
      categories = await query(`
        SELECT id, name_en, name_ar, slug, description, image, parent_id, created_at, updated_at
        FROM categories
        WHERE id = ?
      `, [parseInt(id, 10)]);
    } else {
      categories = await query(`
        SELECT id, name_en, name_ar, slug, description, image, parent_id, created_at, updated_at
        FROM categories
        WHERE slug = ?
      `, [id]);
    }

    if (!categories || categories.length === 0) {
      return errorResponse('Category not found.', 404);
    }
    const category = categories[0];

    // Get products in this category
    const products = await query(`
      SELECT p.id, p.title_en, p.title_ar, p.price, p.compare_price, p.img_src, p.is_available
      FROM products p
      JOIN category_product cp ON p.id = cp.product_id
      WHERE cp.category_id = ?
      ORDER BY p.created_at DESC
      LIMIT 20
    `, [category.id]);

    // Get subcategories
    const subcategories = await query(`
      SELECT id, name_en, name_ar, slug, image
      FROM categories
      WHERE parent_id = ?
    `, [category.id]);

    return successResponse({
      id: category.id,
      name: category.name_en,
      name_en: category.name_en,
      name_ar: category.name_ar,
      slug: category.slug,
      description: category.description,
      image: category.image,
      parentId: category.parent_id,
      subcategories: subcategories.map(sub => ({
        id: sub.id,
        name: sub.name_en,
        name_en: sub.name_en,
        name_ar: sub.name_ar,
        slug: sub.slug,
        image: sub.image
      })),
      products: products.map(p => ({
        id: p.id,
        title: p.title_en,
        title_en: p.title_en,
        title_ar: p.title_ar,
        price: p.price,
        compareAtPrice: p.compare_price,
        imgSrc: p.img_src,
        isAvailable: Boolean(p.is_available)
      })),
      createdAt: category.created_at,
      updatedAt: category.updated_at
    });

  } catch (error) {
    console.error('Get category error:', error);
    return errorResponse('Unable to load category. Please try again later.', 500);
  }
}
