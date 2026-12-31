const Product = require("../models/Product");
const Order = require("../models/Order");

const confirmedDemoProducts = [
  { id: "6b2de3d4cdbf0cf135bf4264", name: "Classic White Sneakers" },
  { id: "6b2de714cdbf0cf135bf4265", name: "Jewellery" },
  { id: "6b34d4e6f46f7ce3e180dab6", name: "Premium Steel Water Bottle" },
  { id: "6b34d4e6f46f7ce3e180dab7", name: "Everyday Makeup Essentials Set" },
  { id: "6b364bd8f46f7ce3e18194ec", name: "Everyday Makeup Essentials Set" },
  { id: "6b364c3bf46f7ce3e1819524", name: "Everyday Makeup Essentials Set" },
  { id: "6b34d4e6f46f7ce3e180dab8", name: "Amber Bloom Eau de Parfum" },
  { id: "6b364bd8f46f7ce3e18194eb", name: "Amber Bloom Eau de Parfum" },
  { id: "6b364c3cf46f7ce3e1819526", name: "Amber Bloom Eau de Parfum" },
  { id: "6b34d4e6f46f7ce3e180dab9", name: "Hydrating Glow Face Serum" },
  { id: "6b364bd8f46f7ce3e18194ea", name: "Hydrating Glow Face Serum" },
  { id: "6b364c3bf46f7ce3e1819525", name: "Hydrating Glow Face Serum" },
];

async function deleteConfirmedDemoProducts() {
  const products = await Product.find({
    $or: confirmedDemoProducts.map(({ id, name }) => ({ _id: id, name })),
  }).select("_id name");
  if (products.length === 0) return;

  const productIds = products.map((product) => product._id);
  const orderReferences = await Order.distinct("items.product", {
    "items.product": { $in: productIds },
  });
  const orderedIds = new Set(orderReferences.map(String));
  const safeToDelete = products.filter((product) => !orderedIds.has(String(product._id)));
  const skippedCount = products.length - safeToDelete.length;
  const result = safeToDelete.length > 0
    ? await Product.deleteMany({
      $or: safeToDelete.map((product) => ({ _id: product._id, name: product.name })),
    })
    : { deletedCount: 0 };

  if (result.deletedCount > 0 || skippedCount > 0) {
    console.log(
      `Removed ${result.deletedCount} confirmed demo products; kept ${skippedCount} with order history.`
    );
  }
}

module.exports = deleteConfirmedDemoProducts;
