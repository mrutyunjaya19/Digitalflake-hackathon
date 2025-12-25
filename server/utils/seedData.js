const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/digitalflake_db');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('user123', 10);

    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@digitalflake.com',
        password: adminPassword,
        role: 'admin'
      },
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: userPassword,
        role: 'user'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: userPassword,
        role: 'user'
      }
    ]);
    console.log(`👥 Created ${users.length} users`);

    // Create products
    const products = await Product.create([
      {
        name: 'MacBook Pro 16"',
        category: 'Electronics',
        price: 2499.99,
        stock: 25,
        status: 'active',
        description: 'Apple MacBook Pro with M2 Pro chip, 16GB RAM, 512GB SSD'
      },
      {
        name: 'Wireless Mouse',
        category: 'Electronics',
        price: 29.99,
        stock: 150,
        status: 'active',
        description: 'Ergonomic wireless mouse with adjustable DPI'
      },
      {
        name: 'Office Chair',
        category: 'Furniture',
        price: 299.99,
        stock: 40,
        status: 'active',
        description: 'Ergonomic office chair with lumbar support'
      },
      {
        name: 'Mechanical Keyboard',
        category: 'Electronics',
        price: 129.99,
        stock: 60,
        status: 'active',
        description: 'RGB mechanical keyboard with blue switches'
      },
      {
        name: '4K Monitor',
        category: 'Electronics',
        price: 399.99,
        stock: 30,
        status: 'active',
        description: '27-inch 4K UHD monitor with HDR support'
      }
    ]);
    console.log(`📦 Created ${products.length} products`);

    // Create orders
    const orders = await Order.create([
      {
        user: users[1]._id, // John Doe
        product: products[0]._id,
        quantity: 1,
        totalPrice: products[0].price * 1,
        status: 'completed'
      },
      {
        user: users[1]._id,
        product: products[1]._id,
        quantity: 2,
        totalPrice: products[1].price * 2,
        status: 'pending'
      },
      {
        user: users[2]._id, // Jane Smith
        product: products[2]._id,
        quantity: 1,
        totalPrice: products[2].price * 1,
        status: 'completed'
      }
    ]);
    console.log(`📝 Created ${orders.length} orders`);

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Sample Credentials:');
    console.log('👑 Admin: admin@digitalflake.com / admin123');
    console.log('👤 User: john@example.com / user123');
    console.log('👤 User: jane@example.com / user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();