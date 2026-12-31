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
  {
    name: "Urban Denim Jacket",
    price: 2499,
    category: "Clothing",
    description: "A versatile denim jacket that layers easily over everyday outfits.",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Cozy Everyday Hoodie",
    price: 1799,
    category: "Clothing",
    description: "A relaxed hoodie for comfortable everyday wear.",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
    stock: 14,
  },
  {
    name: "Floral Midi Dress",
    price: 2199,
    category: "Clothing",
    description: "A graceful floral dress for weekend plans and special outings.",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
    stock: 10,
  },
  {
    name: "Straight-Fit Trousers",
    price: 1499,
    category: "Clothing",
    description: "Clean, easy-to-style trousers for workdays and weekends.",
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Canvas Low-Top Sneakers",
    price: 1899,
    category: "Shoes",
    description: "Classic low-top sneakers for comfortable everyday styling.",
    image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=85",
    stock: 15,
  },
  {
    name: "Easy-Wear Sandals",
    price: 1299,
    category: "Shoes",
    description: "A simple, comfortable pair for relaxed everyday outings.",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Everyday Backpack",
    price: 1799,
    category: "Bags",
    description: "A roomy backpack for commuting, classes, and day trips.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85",
    stock: 10,
  },
  {
    name: "Compact Shoulder Bag",
    price: 1499,
    category: "Bags",
    description: "A compact carry-all bag for daily essentials.",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",
    stock: 11,
  },
  {
    name: "Minimalist Bracelet",
    price: 899,
    category: "Accessories",
    description: "A simple bracelet that adds a subtle finishing touch.",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&q=85",
    stock: 18,
  },
  {
    name: "Classic Baseball Cap",
    price: 699,
    category: "Accessories",
    description: "A timeless cap for casual outfits and sunny days.",
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=85",
    stock: 16,
  },
  {
    name: "Insulated Travel Tumbler",
    price: 899,
    category: "Drinkware",
    description: "A reusable tumbler for keeping your favorite drinks close on the go.",
    image: "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=85",
    stock: 18,
  },
  {
    name: "Classic Ceramic Coffee Mug",
    price: 499,
    category: "Drinkware",
    description: "A simple everyday mug for coffee, tea, and cozy breaks.",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=85",
    stock: 20,
  },
  {
    name: "Glass Infuser Water Bottle",
    price: 799,
    category: "Drinkware",
    description: "A clear reusable bottle for refreshing water throughout the day.",
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=85",
    stock: 16,
  },
  {
    name: "Velvet Matte Lipstick",
    price: 699,
    category: "Makeup",
    description: "A smooth matte lipstick to finish your everyday makeup look.",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=85",
    stock: 18,
  },
  {
    name: "Everyday Glow Makeup Set",
    price: 1199,
    category: "Makeup",
    description: "A curated set of makeup essentials for a fresh, polished look.",
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Nude Eyeshadow Palette",
    price: 899,
    category: "Makeup",
    description: "Versatile neutral shades for soft daytime and evening looks.",
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=85",
    stock: 14,
  },
  {
    name: "Gentle Daily Face Cleanser",
    price: 599,
    category: "Skincare",
    description: "A gentle cleanser for a fresh start to your daily skincare routine.",
    image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=85",
    stock: 16,
  },
  {
    name: "Daily Hydration Moisturizer",
    price: 899,
    category: "Skincare",
    description: "A lightweight moisturizer to keep your daily routine simple.",
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=800&q=85",
    stock: 15,
  },
  {
    name: "Soft Touch Face Cream",
    price: 799,
    category: "Skincare",
    description: "A comforting face cream for everyday skincare.",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=85",
    stock: 14,
  },
  {
    name: "Rose Petal Eau de Parfum",
    price: 1499,
    category: "Perfume",
    description: "A graceful floral fragrance for day-to-evening wear.",
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Citrus Daylight Perfume",
    price: 1299,
    category: "Perfume",
    description: "A bright, fresh fragrance for everyday wear.",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=85",
    stock: 13,
  },
  {
    name: "Velvet Oud Eau de Parfum",
    price: 1799,
    category: "Perfume",
    description: "A warm, rich fragrance for a distinctive finish.",
    image: "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=800&q=85",
    stock: 10,
  },
  {
    name: "Retro High-Top Sneakers",
    price: 2499,
    category: "Shoes",
    description: "A retro-inspired high-top pair for relaxed everyday outfits.",
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Classic Leather Loafers",
    price: 2799,
    category: "Shoes",
    description: "Polished loafers that work for office days and smart-casual plans.",
    image: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=800&q=85",
    stock: 10,
  },
  {
    name: "Active Running Shoes",
    price: 2399,
    category: "Shoes",
    description: "Lightweight running shoes for workouts and active days.",
    image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=85",
    stock: 14,
  },
  {
    name: "Weekend Ballet Flats",
    price: 1599,
    category: "Shoes",
    description: "Easy-to-style flats for comfortable everyday wear.",
    image: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Cloud Comfort Sneakers",
    price: 2199,
    category: "Shoes",
    description: "Cushioned casual sneakers for long days on the move.",
    image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85",
    stock: 13,
  },
  {
    name: "Linen Button-Down Shirt",
    price: 1599,
    category: "Clothing",
    description: "A breezy button-down shirt for effortless day-to-day styling.",
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Soft Knit Cardigan",
    price: 1899,
    category: "Clothing",
    description: "A comfortable knit layer for cool mornings and evenings.",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=85",
    stock: 10,
  },
  {
    name: "Pleated Midi Skirt",
    price: 1699,
    category: "Clothing",
    description: "A flowing pleated skirt that pairs easily with everyday tops.",
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=85",
    stock: 11,
  },
  {
    name: "Relaxed Fit Jeans",
    price: 1799,
    category: "Clothing",
    description: "A relaxed-fit denim essential for casual outfits.",
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=85",
    stock: 14,
  },
  {
    name: "Classic Trench Coat",
    price: 3299,
    category: "Clothing",
    description: "A timeless outer layer to finish polished everyday looks.",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=85",
    stock: 8,
  },
  {
    name: "Mini Crossbody Bag",
    price: 1699,
    category: "Bags",
    description: "A compact crossbody bag for carrying everyday essentials.",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Everyday Tote Bag",
    price: 1499,
    category: "Bags",
    description: "A versatile tote with room for daily errands and essentials.",
    image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=800&q=85",
    stock: 14,
  },
  {
    name: "Weekend Duffel Bag",
    price: 2199,
    category: "Bags",
    description: "A roomy duffel for short trips, gym visits, and weekends away.",
    image: "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=800&q=85",
    stock: 9,
  },
  {
    name: "Woven Shoulder Bag",
    price: 1799,
    category: "Bags",
    description: "A textured shoulder bag for adding an easy statement to your look.",
    image: "https://images.unsplash.com/photo-1564422170194-896b89110ef8?auto=format&fit=crop&w=800&q=85",
    stock: 10,
  },
  {
    name: "Padded Laptop Backpack",
    price: 2499,
    category: "Bags",
    description: "A practical backpack with room for work, study, and travel essentials.",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=85",
    stock: 11,
  },
  {
    name: "Classic Leather Wallet",
    price: 899,
    category: "Accessories",
    description: "A compact wallet for keeping cards and cash organized.",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=85",
    stock: 15,
  },
  {
    name: "Silk Print Scarf",
    price: 999,
    category: "Accessories",
    description: "A lightweight printed scarf for an easy finishing touch.",
    image: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=85",
    stock: 13,
  },
  {
    name: "Minimalist Pendant Necklace",
    price: 1299,
    category: "Accessories",
    description: "A delicate pendant necklace for everyday styling.",
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=800&q=85",
    stock: 12,
  },
  {
    name: "Everyday Stud Earrings",
    price: 799,
    category: "Accessories",
    description: "Simple stud earrings that pair easily with any outfit.",
    image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=85",
    stock: 18,
  },
  {
    name: "Stackable Gold Ring",
    price: 899,
    category: "Accessories",
    description: "A delicate ring designed to wear on its own or stacked.",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85",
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

const removedProductNames = [
  "Cloud Comfort Sneakers",
  "Classic Leather Loafers",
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

async function hideRemovedProducts() {
  const result = await Product.updateMany(
    {
      category: "Shoes",
      name: { $in: removedProductNames },
      isVisible: { $ne: false },
    },
    { $set: { isVisible: false } }
  );

  if (result.modifiedCount > 0) {
    console.log(`Removed ${result.modifiedCount} products from the storefront.`);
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

module.exports = {
  hideRemovedProducts,
  restoreOriginalCatalog,
  seedNewProducts,
  seedProductsIfEmpty,
};
