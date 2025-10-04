// index.js (The Clean Main File)

const express = require('express');
const cors = require('cors');

require('dotenv').config();

// Import necessary modules
const connectDB = require('./config/db');
const chatRoutes = require('./routes/chatroutes');
const seedProducts = require('./config/seed'); // Imported for clean startup

const app = express();
const PORT = 8081;

// 1. Connect to Database
connectDB();

// 2. Middleware
app.use(cors()); 
app.use(express.json());

// 3. Run Data Seeding (Automatically populates products if collection is empty)
seedProducts(); 


// 4. Use Routes: All routes will have the prefix '/api'
app.use('/api', chatRoutes); 

// Start the Server
app.listen(PORT, () => {
  console.log(`🚀 E-Commerce Chatbot Backend running successfully${PORT}`);
});