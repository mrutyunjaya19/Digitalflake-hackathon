const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/digitalflake_db")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// Simple test route
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "DigitalFlake API is running",
    timestamp: new Date().toISOString()
  });
});

// Auth routes
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  
  // Demo login - in real app, check database
  if (email === "admin@digitalflake.com" && password === "admin123") {
    res.json({
      success: true,
      message: "Login successful",
      token: "demo_token_admin_123",
      user: {
        id: "1",
        name: "Admin User",
        email: "admin@digitalflake.com",
        role: "admin"
      }
    });
  } else if (email === "john@example.com" && password === "user123") {
    res.json({
      success: true,
      message: "Login successful",
      token: "demo_token_user_123",
      user: {
        id: "2",
        name: "John Doe",
        email: "john@example.com",
        role: "user"
      }
    });
  } else {
    res.status(401).json({
      success: false,
      message: "Invalid credentials"
    });
  }
});

// Products demo data
const products = [
  {
    _id: "1",
    name: "MacBook Pro 16\"",
    category: "Electronics",
    price: 2499.99,
    stock: 25,
    status: "active",
    description: "Apple MacBook Pro with M2 Pro chip"
  },
  {
    _id: "2",
    name: "Wireless Mouse",
    category: "Electronics",
    price: 29.99,
    stock: 150,
    status: "active",
    description: "Ergonomic wireless mouse"
  },
  {
    _id: "3",
    name: "Office Chair",
    category: "Furniture",
    price: 299.99,
    stock: 40,
    status: "active",
    description: "Ergonomic office chair"
  }
];

app.get("/api/products", (req, res) => {
  res.json({
    success: true,
    count: products.length,
    total: products.length,
    totalPages: 1,
    currentPage: 1,
    products
  });
});

// Orders demo data
const orders = [
  {
    _id: "1",
    user: { _id: "2", name: "John Doe", email: "john@example.com" },
    product: { _id: "1", name: "MacBook Pro 16\"", price: 2499.99, category: "Electronics" },
    quantity: 1,
    totalPrice: 2499.99,
    status: "completed",
    orderDate: "2024-01-15T10:30:00.000Z"
  },
  {
    _id: "2",
    user: { _id: "2", name: "John Doe", email: "john@example.com" },
    product: { _id: "2", name: "Wireless Mouse", price: 29.99, category: "Electronics" },
    quantity: 2,
    totalPrice: 59.98,
    status: "pending",
    orderDate: "2024-01-14T14:20:00.000Z"
  }
];

app.get("/api/orders", (req, res) => {
  res.json({
    success: true,
    count: orders.length,
    total: orders.length,
    totalPages: 1,
    currentPage: 1,
    orders
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});