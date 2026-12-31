const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");

const migrationId = "provided-accessory-images-v1";
const products = [
  {
    name: "Classic Jewellery Set",
    subcategory: "Jewellery",
    brand: "Unbranded",
    price: 1000,
    image: "/products/classic-jewellery-set.png",
  },
  {
    name: "Classic Analog Watch",
    subcategory: "Watches",
    brand: "Unbranded",
    price: 1200,
    image: "/products/classic-analog-watch.png",
  },
  {
    name: "Classic Sunglasses",
    subcategory: "Sunglasses",
    brand: "Unbranded",
    price: 999,
    image: "/products/classic-sunglasses.png",
  },
  {
    name: "Classic Wallet",
    subcategory: "Wallets",
    brand: "Unbranded",
    price: 1500,
    image: "/products/classic-wallet.png",
  },
  {
    name: "Classic Leather Belt",
    subcategory: "Belts",
    brand: "Unbranded",
    price: 1500,
    image: "/products/classic-leather-belt.png",
  },
  {
    name: "Classic Handbag",
    subcategory: "Bags",
    brand: "Brand unverified",
    price: 5000,
    image: "/products/classic-handbag.png",
  },
];

async function seedProvidedAccessoryImages() {
  const migrations = mongoose.connection.collection("catalog_migrations");
  if (await migrations.findOne({ _id: migrationId })) return;

  const category = await Category.findOne({ name: "Accessories" });
  if (!category) throw new Error("Accessories category is required before importing its product images.");

  let insertedCount = 0;
  for (const product of products) {
    const subcategory = category.subcategories.find((item) => item.name === product.subcategory);
    if (!subcategory) {
      throw new Error(`Accessories subcategory "${product.subcategory}" is missing.`);
    }

    const result = await Product.updateOne(
      { name: product.name, categoryId: category._id, subcategoryId: subcategory._id },
      {
        $setOnInsert: {
          ...product,
          category: category.name,
          categoryId: category._id,
          subcategoryId: subcategory._id,
          description: "",
          stock: null,
        },
      },
      { upsert: true }
    );
    if (result.upsertedCount > 0) insertedCount += 1;
  }

  await migrations.insertOne({ _id: migrationId, completedAt: new Date() });
  console.log(`Added ${insertedCount} provided accessory image products; stock remains unset.`);
}

module.exports = seedProvidedAccessoryImages;
