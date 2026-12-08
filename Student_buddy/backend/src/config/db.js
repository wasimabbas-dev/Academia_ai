const mongoose = require('mongoose');

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        console.error('MONGO_URI is missing from environment variables');
        process.exit(1);
    }

    // Log connection state changes
    mongoose.connection.on('connecting', () => {
        console.log('MongoDB: connecting to Atlas...');
    });

    mongoose.connection.on('connected', () => {
        console.log('MongoDB Atlas connected successfully!');
    });

    mongoose.connection.on('disconnected', () => {
        console.warn('MongoDB disconnected');
    });

    mongoose.connection.on('error', (err) => {
        console.error('MongoDB connection error:', err.message);
    });

    try {
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
        });

        console.log('MongoDB Atlas connection established');

    } catch (err) {
        console.error('MongoDB Atlas connection failed:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;