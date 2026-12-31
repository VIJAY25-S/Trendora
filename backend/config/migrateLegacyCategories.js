const Category = require("../models/Category");
const Product = require("../models/Product");

const categoryMappings = [
  { from: "Clothing", to: "Fashion" },
  { from: "Fashion", to: "Fashion" },
  { from: "Shoes", to: "Footwear" },
  { from: "Footwear", to: "Footwear" },
  { from: "Bags", to: "Accessories" },
  { from: "Makeup", to: "Beauty & Personal Care" },
  { from: "Skincare", to: "Beauty & Personal Care" },
  { from: "Perfume", to: "Beauty & Personal Care" },
  { from: "Haircare", to: "Beauty & Personal Care" },
  { from: "Beauty & Personal Care", to: "Beauty & Personal Care" },
  { from: "Accessories", to: "Accessories" },
  { from: "Drinkware", to: "Drinkware" },
  { from: "Electronics", to: "Electronics" },
  { from: "Sports & Fitness", to: "Sports & Fitness" },
];

const subcategoryMappings = {
  "casual shoes": "Sneakers",
  sneakers: "Sneakers",
  "running shoes": "Running Shoes",
  "sports shoes": "Sports Shoes",
  sandals: "Sandals",
  heels: "Heels",
  backpacks: "Bags",
  handbags: "Bags",
  "travel bags": "Bags",
  bottles: "Water Bottles",
  mugs: "Coffee Mugs",
  "makeup sets": "Makeup",
  brushes: "Makeup",
  serums: "Skincare",
  cleansers: "Face Wash",
  moisturizers: "Moisturizer",
  "men's fragrances": "Perfume",
  "women's fragrances": "Perfume",
  "unisex fragrances": "Perfume",
  "hair care": "Haircare",
};

async function migrateLegacyCategories() {
  let modifiedCount = 0;
  for (const mapping of categoryMappings) {
    const category = await Category.findOne({ name: mapping.to });
    if (!category) continue;

    const products = await Product.find({ category: mapping.from });
    const operations = products.map((product) => {
      const currentSubcategory = (product.subcategory || "").trim();
      const normalizedSubcategory = currentSubcategory.toLocaleLowerCase("en");
      const mappedName = subcategoryMappings[normalizedSubcategory] || currentSubcategory;
      const subcategory = category.subcategories.find(
        (item) => item.name.toLocaleLowerCase("en") === mappedName.toLocaleLowerCase("en")
      );
      const updates = {
        category: category.name,
        categoryId: category._id,
        subcategory: mappedName,
        subcategoryId: subcategory?._id || null,
      };
      const unchanged = product.category === updates.category
        && String(product.categoryId || "") === String(updates.categoryId)
        && product.subcategory === updates.subcategory
        && String(product.subcategoryId || "") === String(updates.subcategoryId || "");
      return unchanged ? null : {
        updateOne: { filter: { _id: product._id }, update: { $set: updates } },
      };
    }).filter(Boolean);

    if (operations.length > 0) {
      const result = await Product.bulkWrite(operations);
      modifiedCount += result.modifiedCount;
    }
  }
  if (modifiedCount > 0) {
    console.log(`Linked ${modifiedCount} existing products to the category catalog.`);
  }
}

module.exports = migrateLegacyCategories;
