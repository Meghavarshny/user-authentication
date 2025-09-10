const mongoose = require("mongoose");
const dbHelper = require("../utils/dbHelper");

const connectDB = async () => {
  try {
    // Use our helper with retry logic for Render deployment
    const connection = await dbHelper.connectWithRetry();
    return connection;
  } catch (error) {
    console.error(`Database connection failed: ${error.message}`);
    throw error;
  }
};

// Export both the connect function and mongoose for potential reuse
module.exports = connectDB;
module.exports.mongoose = mongoose;
module.exports.dbHelper = dbHelper;
