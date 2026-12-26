import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

const categories = {
  Smartphones: 'smartphones',
  smartphones: 'smartphones',
  Laptops: 'laptops',
  laptops: 'laptops',
  Headphones: 'audio',
  headphones: 'audio',
  Smartwatches: 'wearables',
  smartwatches: 'wearables'
};

export async function loadProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true);

  if (error) {
    console.error('Supabase error:', error);
    return [];
  }

  return data.map((product) => ({
    id: product.id,
    name: product.name,
    category: categories[product.category],
    specs: product.description ||
      Object.entries(product.specifications || {})
        .map(([key, value]) => `${key}: ${value}`)
        .join(' • '),
    priceFils: Math.round(Number(product.price_jod) * 1000),
    currency: 'JOD',
    sourceUrl: product.source_url,
    priceCheckedAt: product.price_checked_at,
    image: product.image_url || ''
  }));
}

export async function submitOrder(order) {
  const { error } = await supabase
    .from('orders')
    .insert({
      customer_name: order.customerName,
      phone: order.phone,
      location: order.location,
      notes: order.notes || null,
      items: order.items,
      total_jod: order.totalJod,
      payment_status: 'unpaid'
    });

  if (error) {
    console.error('Order submission error:', error);
    throw error;
  }

  return true;
}