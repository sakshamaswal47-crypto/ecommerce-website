// Run this once with `npm run seed` to populate your database
// with demo products so the store isn't empty.
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const demoProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Over-ear headphones with active noise cancellation and 30-hour battery life.',
    price: 59.99,
    category: 'electronics',
    image: '🎧',
    stock: 40,
    rating: 4.6,
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Tracks heart rate, sleep, and steps. Water-resistant with a 7-day battery.',
    price: 89.99,
    category: 'electronics',
    image: '⌚',
    stock: 25,
    rating: 4.4,
  },
  {
    name: 'Portable Bluetooth Speaker',
    description: 'Compact speaker with rich bass and 12-hour playtime, perfect for travel.',
    price: 34.99,
    category: 'electronics',
    image: '🔊',
    stock: 60,
    rating: 4.3,
  },
  {
    name: 'Mechanical Gaming Keyboard',
    description: 'RGB backlit keyboard with tactile switches for fast, precise typing.',
    price: 74.99,
    category: 'electronics',
    image: '⌨️',
    stock: 30,
    rating: 4.7,
  },
  {
    name: "Men's Classic Denim Jacket",
    description: 'Timeless denim jacket, durable stitching, fits true to size.',
    price: 49.99,
    category: 'clothing',
    image: '🧥',
    stock: 35,
    rating: 4.2,
  },
  {
    name: "Women's Running Shoes",
    description: 'Lightweight breathable running shoes with cushioned soles.',
    price: 64.99,
    category: 'clothing',
    image: '👟',
    stock: 45,
    rating: 4.5,
  },
  {
    name: 'Cotton Graphic T-Shirt',
    description: 'Soft, breathable 100% cotton tee with a minimalist print.',
    price: 19.99,
    category: 'clothing',
    image: '👕',
    stock: 80,
    rating: 4.1,
  },
  {
    name: 'Slim Fit Chinos',
    description: 'Comfortable stretch-fabric chinos, great for casual or smart-casual looks.',
    price: 39.99,
    category: 'clothing',
    image: '👖',
    stock: 50,
    rating: 4.3,
  },
  {
    name: 'Leather Wallet',
    description: 'Genuine leather bifold wallet with RFID-blocking card slots.',
    price: 24.99,
    category: 'accessories',
    image: '👛',
    stock: 55,
    rating: 4.4,
  },
  {
    name: 'Aviator Sunglasses',
    description: 'UV-protective polarized lenses with a lightweight metal frame.',
    price: 29.99,
    category: 'accessories',
    image: '🕶️',
    stock: 40,
    rating: 4.2,
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description: 'Set of 4 minimalist ceramic mugs, microwave and dishwasher safe.',
    price: 22.99,
    category: 'home',
    image: '☕',
    stock: 70,
    rating: 4.6,
  },
  {
    name: 'LED Desk Lamp',
    description: 'Adjustable brightness desk lamp with USB charging port.',
    price: 27.99,
    category: 'home',
    image: '💡',
    stock: 38,
    rating: 4.5,
  },
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Product.deleteMany({}); // clear existing products first
    await Product.insertMany(demoProducts);

    console.log(`✅ Successfully seeded ${demoProducts.length} products.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
