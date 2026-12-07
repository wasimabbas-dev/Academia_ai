const mongoose = require('mongoose');

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/academia-ai';

    // Log connection state changes for debugging
    mongoose.connection.on('connecting', () => {
        console.log('MongoDB: connecting...');
    });

    mongoose.connection.on('connected', () => {
        console.log('MongoDB connected successfully');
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
        console.log('MongoDB connected');
    } catch (err) {
        console.error('MongoDB initial connection failed:', err.message);
        console.warn('Server will start but database operations will fail until MongoDB is reachable.');
    }
};

module.exports = connectDB;