// config/seed.js

const ProductModel = require('../models/Productmodel'); 

// Only seeds products if the collection is empty
const seedProducts = async () => {
    try {
        const productsCount = await ProductModel.countDocuments(); 
        if (productsCount === 0) {
            await ProductModel.insertMany([
                { name: "Super T-Shirt", price: "₹899", description: "100% Cotton, available in S, M, L. 5-day return policy.", inStock: true },
                { name: "Pro Laptop Bag", price: "₹2,499", description: "Waterproof, fits 15-inch laptops. Standard shipping time is 7 days.", inStock: true },
                { name: "Wireless Headphone", price: "₹4,500", description: "Noise Cancellation, 20-hour battery life. Currently out of stock.", inStock: false },
            ]);
            console.log('📦 Sample E-Commerce Products seeded to MongoDB.');
        }
    } catch (err) {
        console.error('Error seeding products:', err);
    }
};

module.exports = seedProducts;