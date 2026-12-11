const mongoose = require("mongoose");

let connectionPromise = null;

/**
 * Establishes a singleton MongoDB connection and prevents duplicate
 * connection attempts across module reloads or concurrent startup calls.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  try {
    connectionPromise = mongoose
      .connect(process.env.MONGO_URI)
      .then((m) => {
        console.log("MongoDB Connected");
        return m.connection;
      });
    return await connectionPromise;
  } catch (err) {
    connectionPromise = null;
    console.error("Database Connection Failed:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;