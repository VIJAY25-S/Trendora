export function getProductAvailability(product) {
  const priceSet = Number.isFinite(product.price) && product.price > 0;
  const stockSet = Number.isInteger(product.stock) && product.stock >= 0;

  return {
    canAddToCart: priceSet && stockSet && product.stock > 0,
    isSoldOut: priceSet && stockSet && product.stock === 0,
    label: !priceSet
      ? "Price not set"
      : !stockSet
        ? "Stock not set"
        : product.stock === 0
          ? "Out of stock"
          : "Add to cart +",
  };
}
