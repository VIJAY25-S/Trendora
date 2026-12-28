
const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required to connect to MongoDB.");
  }

  const mongoUri = process.env.MONGO_URI.trim();
  if (!/^mongodb(?:\+srv)?:\/\//i.test(mongoUri)) {
    throw new Error(
      "MONGO_URI must be a MongoDB connection string starting with mongodb:// or mongodb+srv://. Copy it from MongoDB Atlas > Connect > Drivers."
    );
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB Connected Successfully!");
};

module.exports = connectDB;
