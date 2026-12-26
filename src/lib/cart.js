export function createCart() {
  const items = new Map();

  function snapshot() {
    return [...items.values()].map((item) => ({ ...item }));
  }

  return {
    add(product) {
      const current = items.get(product.id);
      items.set(product.id, {
        id: product.id,
        name: product.name,
        priceFils: product.priceFils,
        currency: product.currency,
        image: product.image || '',
        imageAlt: product.imageAlt || product.name,
        quantity: (current?.quantity || 0) + 1
      });
    },
    change(id, delta) {
      const current = items.get(id);
      if (!current) return;
      const quantity = current.quantity + delta;
      if (quantity < 1) items.delete(id);
      else items.set(id, { ...current, quantity });
    },
    remove(id) {
      items.delete(id);
    },
    entries: snapshot,
    count() {
      return snapshot().reduce((sum, item) => sum + item.quantity, 0);
    },
    subtotalFils() {
      return snapshot().reduce((sum, item) => sum + item.priceFils * item.quantity, 0);
    }
  };
}
