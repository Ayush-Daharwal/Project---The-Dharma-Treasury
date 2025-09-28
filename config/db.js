const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Using MongoDB Atlas connection string from environment variables
   const conn = await mongoose.connect(process.env.MONGO_URI);


    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`Error connecting to MongoDB: ${err.message}`);
    // Don't exit the process on connection error, just log it
    console.log('Continuing without database connection. Some features may not work.');
  }
};

module.exports = connectDB;