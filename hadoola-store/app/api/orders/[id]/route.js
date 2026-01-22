import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { errorResponse, successResponse } from '@/lib/api-response';

// GET /api/orders/[id] - Get single order details
export async function GET(request, { params }) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to view order details.', 401);
    }

    const { id } = await params;
    const orderId = parseInt(id, 10);
    
    if (isNaN(orderId) || orderId <= 0) {
      return errorResponse('Invalid order ID.', 400);
    }

    // Get order (only if belongs to user)
    const orders = await query(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [orderId, user.id]
    );
    const order = orders[0];

    if (!order) {
      return errorResponse(
        'The order you are looking for could not be found. It may not belong to your account.',
        404
      );
    }

    // Get order items
    const items = await query(`
      SELECT oi.*, p.title_en, p.title_ar, p.img_src, p.sku
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [orderId]);

    // Get variant info if applicable
    const itemsWithVariants = await Promise.all(items.map(async (item) => {
      let variant = null;
      if (item.product_variant_id) {
        const variants = await query(
          'SELECT id, name, value FROM product_variants WHERE id = ?',
          [item.product_variant_id]
        );
        variant = variants[0];
      }
      
      return {
        id: item.id,
        productId: item.product_id,
        quantity: item.quantity,
        price: item.price,
        lineTotal: parseFloat(item.price) * item.quantity,
        product: {
          id: item.product_id,
          title: item.title_en,
          title_en: item.title_en,
          title_ar: item.title_ar,
          imgSrc: item.img_src,
          sku: item.sku
        },
        variant: variant ? {
          id: variant.id,
          name: variant.name,
          value: variant.value
        } : null
      };
    }));

    return successResponse({
      id: order.id,
      subtotal: order.subtotal,
      tax: order.tax,
      shippingCost: order.shipping_cost,
      total: order.total,
      status: order.status,
      shippingAddress: order.shipping_address ? JSON.parse(order.shipping_address) : null,
      billingAddress: order.billing_address ? JSON.parse(order.billing_address) : null,
      paymentMethod: order.payment_method,
      discountCode: order.discount_code,
      notes: order.notes,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      items: itemsWithVariants
    });

  } catch (error) {
    console.error('Get order error:', error);
    return errorResponse('Unable to load order details. Please try again later.', 500);
  }
}
