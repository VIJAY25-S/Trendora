const Product = require("../models/Product");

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
  const result = await Product.deleteMany({
    $or: confirmedDemoProducts.map(({ id, name }) => ({ _id: id, name })),
  });
  if (result.deletedCount > 0) console.log(`Removed ${result.deletedCount} confirmed demo products.`);
}

module.exports = deleteConfirmedDemoProducts;
