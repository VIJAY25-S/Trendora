const Category = require("../models/Category");

const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;

const categories = [
  {
    name: "Fashion",
    image: image("photo-1483985988355-763728e1935b"),
    subcategories: [
      ["Shirts", "photo-1603252110481-7ba873bf42ab"],
      ["T-Shirts", "photo-1521572163474-6864f9cf17ab"],
      ["Jeans", "photo-1541099649105-f69ad21f3246"],
      ["Dresses", "photo-1595777457583-95e059d581b8"],
      ["Kurtis", "photo-1583391733956-6c78276477e3"],
      ["Jackets", "photo-1551028719-00167b16eac5"],
    ],
  },
  {
    name: "Footwear",
    image: image("photo-1519741497674-611481863552"),
    subcategories: [
      ["Sneakers", "photo-1542291026-7eec264c27ff"],
      ["Running Shoes", "photo-1460353581641-37baddab0fa2"],
      ["Sports Shoes", "photo-1600185365483-26d7a4cc7519"],
      ["Sandals", "photo-1603487742131-4160ec999306"],
      ["Heels", "photo-1543163521-1bf539c55dd2"],
    ],
  },
  {
    name: "Accessories",
    image: image("photo-1490481651871-ab68de25d43d"),
    subcategories: [
      ["Jewellery", "photo-1611652022419-a9419f74343d"],
      ["Watches", "photo-1523275335684-37898b6baf30"],
      ["Sunglasses", "photo-1511499767150-a48a237f0083"],
      ["Wallets", "photo-1627123424574-724758594e93"],
      ["Belts", "photo-1624222247344-550fb8ae1fb6"],
      ["Bags", "photo-1548036328-c9fa89d128fa"],
    ],
  },
  {
    name: "Beauty & Personal Care",
    image: image("photo-1522335789203-aabd1fc54bc9"),
    subcategories: [
      ["Makeup", "photo-1596462502278-27bfdc403348"],
      ["Perfume", "photo-1594035910387-fea47794261f"],
      ["Skincare", "photo-1608248543803-ba4f8c70ae0b"],
      ["Haircare", "photo-1527799820374-dcf8d9d4a388"],
      ["Face Wash", "photo-1556229010-6c3f2c9ca5f8"],
      ["Moisturizer", "photo-1601049541289-9b1b7bbbfe19"],
    ],
  },
  {
    name: "Drinkware",
    image: image("photo-1514228742587-6b1558fcca3d"),
    subcategories: [
      ["Water Bottles", "photo-1602143407151-7111542de6e8"],
      ["Coffee Mugs", "photo-1511920170033-f8396924c348"],
      ["Travel Mugs", "photo-1577937927133-66ef06acdf18"],
      ["Tumblers", "photo-1572119865084-43c285814d63"],
    ],
  },
  {
    name: "Electronics",
    image: image("photo-1498049794561-7780e7231661"),
    subcategories: [
      ["Mobiles", "photo-1511707171634-5f897ff02aa9"],
      ["Headphones", "photo-1505740420928-5e560c06d30e"],
      ["Earbuds", "photo-1606220945770-b5b6c2c55bf1"],
      ["Smartwatches", "photo-1551816230-ef5deaed4a26"],
      ["Speakers", "photo-1608043152269-423dbba4e7e1"],
    ],
  },
  {
    name: "Sports & Fitness",
    image: image("photo-1517836357463-d25dfeac3438"),
    subcategories: [
      ["Cricket", "photo-1531415074968-036ba1b575da"],
      ["Football", "photo-1574629810360-7efbbe195018"],
      ["Badminton", "photo-1626224583764-f87db24ac4ea"],
      ["Gym Equipment", "photo-1583454110551-21f2fa2afe61"],
      ["Yoga Mats", "photo-1544367567-0f2fcb009e0b"],
    ],
  },
].map((category) => ({
  ...category,
  normalizedName: category.name.trim().toLocaleLowerCase("en"),
  subcategories: category.subcategories.map(([name, photo]) => ({
    name,
    normalizedName: name.trim().toLocaleLowerCase("en"),
    image: image(photo),
  })),
}));

async function seedCategoriesIfEmpty() {
  if (await Category.exists()) return;
  await Category.insertMany(categories);
  console.log(`Added ${categories.length} starter categories to the catalog.`);
}

module.exports = seedCategoriesIfEmpty;
