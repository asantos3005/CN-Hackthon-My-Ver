const cors = require('cors');
const { MongoClient } = require("mongodb");
const fs = require('fs');
const express = require('express');
const userRoutes = require('./routes/user');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Mongo connection function
// Mongo connection function
async function connectDB() {
  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();

  // If the URI already has the DB name, just use .db()
  return client.db(); 
  // Or if you know the exact name: return client.db("myDatabaseName");
}

(async () => {
  const db = await connectDB();

  // Attach db to request
  app.use((req, res, next) => {
    req.db = db;
    next();
  });

  // Mount routes
  app.use('/user', userRoutes);

  // Start server (Render / Local)
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

})(); // <-- closes the async IIFE
