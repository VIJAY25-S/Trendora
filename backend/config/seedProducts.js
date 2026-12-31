const Product = require("../models/Product");

const additionalProducts = [
  {
    name: "Premium Steel Water Bottle",
    price: 899,
    category: "Drinkware",
    description: "A leak-proof insulated bottle for work, travel and everyday hydration.",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800",
    stock: 18,
  },
  {
    name: "Everyday Makeup Essentials Set",
    price: 1299,
    category: "Makeup",
    description: "A versatile makeup brush set for effortless everyday looks.",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=85",
    stock: 14,
  },
  {
    name: "Hydrating Glow Face Serum",
    price: 999,
    category: "Skincare",
    description: "A lightweight hydrating serum to refresh your daily skincare routine.",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
    stock: 16,
  },
  {
    name: "Amber Bloom Eau de Parfum",
    price: 1599,
    category: "Perfume",
    description: "A warm, elegant everyday fragrance with a soft floral finish.",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
];

const initialProducts = [
  {
    name: "Classic Everyday Watch",
    price: 1499,
    category: "Accessories",
    description: "A timeless watch for everyday wear.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
    stock: 10,
  },
  {
    name: "Everyday Sneakers",
    price: 2199,
    category: "Shoes",
    description: "Comfortable sneakers made for daily plans.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
    stock: 10,
  },
  {
    name: "Classic Cotton Shirt",
    price: 1299,
    category: "Clothing",
    description: "A versatile cotton shirt with a clean fit.",
    image: "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?w=800",
    stock: 10,
  },
  {
    name: "Everyday Carry Bag",
    price: 1799,
    category: "Bags",
    description: "A practical bag for work and weekends.",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800",
    stock: 10,
  },
  ...additionalProducts,
];

const newProducts = [
  {
    name: "Everyday Leather Jacket",
    price: 2999,
    category: "Clothing",
    description: "A versatile leather-look jacket for cool evenings and everyday outfits.",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Classic UV-Protection Sunglasses",
    price: 999,
    category: "Accessories",
    description: "Lightweight sunglasses with a timeless frame for sunny days.",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=85",
    stock: 15,
  },
];

const hiddenAccessoryNames = [
  "Classic Jewellery Set",
  "Classic Analog Watch",
  "Classic Sunglasses",
  "Classic Wallet",
  "Classic Leather Belt",
  "Classic Handbag",
];

async function restoreOriginalCatalog() {
  const database = Product.db.db;
  const migrationId = "restore-original-eight-product-catalog";
  const migrationCollection = database.collection("catalog_migrations");

  if (await migrationCollection.findOne({ _id: migrationId })) {
    return;
  }

  const backupCollectionName = `${Product.collection.name}_backup_before_original_catalog`;
  const backupExists = await database
    .listCollections({ name: backupCollectionName }, { nameOnly: true })
    .hasNext();

  if (!backupExists) {
    const snapshot = await Product.collection.find({}).toArray();
    await database.createCollection(backupCollectionName);
    if (snapshot.length > 0) {
      await database.collection(backupCollectionName).insertMany(snapshot);
    }
  }

  await Product.collection.updateMany(
    { category: "Accessories", name: { $in: hiddenAccessoryNames } },
    { $set: { isVisible: false } }
  );

  for (const product of initialProducts) {
    await Product.updateOne(
      { name: product.name, category: product.category },
      { $set: { ...product, isVisible: true } },
      { upsert: true, runValidators: true }
    );
  }

  await migrationCollection.insertOne({
    _id: migrationId,
    backupCollection: backupCollectionName,
    completedAt: new Date(),
  });

  console.log("Restored the original eight-product storefront catalog.");
}

async function seedNewProducts() {
  const results = await Promise.all(
    newProducts.map((product) =>
      Product.updateOne(
        { name: product.name, category: product.category },
        { $setOnInsert: { ...product, isVisible: true } },
        { upsert: true, runValidators: true }
      )
    )
  );
  const addedCount = results.filter((result) => result.upsertedCount > 0).length;

  if (addedCount > 0) {
    console.log(`Added ${addedCount} new products to the storefront catalog.`);
  }
}

async function seedProductsIfEmpty() {
  const productCount = await Product.countDocuments();

  if (productCount === 0) {
    await Product.insertMany(initialProducts);
    console.log(`Added ${initialProducts.length} sample products to the empty catalog.`);
    return;
  }

  const results = await Promise.all(
    additionalProducts.map((product) =>
      Product.updateOne(
        { name: product.name, category: product.category },
        { $setOnInsert: product },
        { upsert: true }
      )
    )
  );
  const addedCount = results.filter((result) => result.upsertedCount > 0).length;

  if (addedCount > 0) {
    console.log(`Added ${addedCount} sample products to the existing catalog.`);
  }

  await Product.updateOne(
    { name: "Printed Casual Shirt" },
    {
      $set: {
        name: "Jewellery",
        category: "Accessories",
        description: "A coordinated gold-tone necklace and earring set with elegant gemstone details.",
        image: "/jewellery-product.png",
      },
    }
  );

  await Product.updateOne(
    { name: "Jewellery", image: { $ne: "/jewellery-product.png" } },
    { $set: { image: "/jewellery-product.png" } }
  );

  await Product.updateOne(
    {
      name: "Premium Steel Water Bottle",
      category: "Drinkware",
      image: { $ne: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800" },
    },
    { $set: { image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800" } }
  );
}

module.exports = { restoreOriginalCatalog, seedNewProducts, seedProductsIfEmpty };
