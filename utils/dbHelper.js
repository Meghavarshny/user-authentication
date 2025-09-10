/**
 * Database helper utilities for Render deployment
 * Handles connection retries and expiring URLs
 */

const mongoose = require("mongoose");

class DatabaseHelper {
  constructor() {
    this.connection = null;
    this.retryCount = 0;
    this.maxRetries = 10;
    this.retryDelay = 5000; // 5 seconds
  }

  /**
   * Connect to MongoDB with retry logic
   */
  async connectWithRetry() {
    try {
      // If we already have a connection, reuse it
      if (this.connection && mongoose.connection.readyState === 1) {
        console.log("Using existing MongoDB connection");
        return this.connection;
      }

      console.log(
        `Attempting to connect to MongoDB (attempt ${this.retryCount + 1}/${
          this.maxRetries
        })`
      );

      // Connect to MongoDB
      this.connection = await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });

      console.log(`MongoDB Connected: ${mongoose.connection.host}`);
      this.retryCount = 0; // Reset retry count on successful connection

      // Set up event listeners
      this.setupEventListeners();

      return this.connection;
    } catch (error) {
      this.retryCount++;
      console.error(
        `MongoDB connection attempt ${this.retryCount} failed:`,
        error.message
      );

      if (this.retryCount < this.maxRetries) {
        console.log(`Retrying in ${this.retryDelay / 1000} seconds...`);
        await this.delay(this.retryDelay);
        return this.connectWithRetry();
      } else {
        console.error("Max retries reached. Could not connect to MongoDB.");
        throw new Error("Failed to connect to MongoDB after maximum retries");
      }
    }
  }

  /**
   * Set up MongoDB event listeners
   */
  setupEventListeners() {
    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("MongoDB disconnected");
      // Try to reconnect
      this.handleDisconnection();
    });

    mongoose.connection.on("connected", () => {
      console.log("MongoDB connected successfully");
    });
  }

  /**
   * Handle disconnection and attempt to reconnect
   */
  async handleDisconnection() {
    console.log("Attempting to reconnect to MongoDB...");
    try {
      await this.connectWithRetry();
    } catch (error) {
      console.error("Reconnection failed:", error.message);
    }
  }

  /**
   * Simple delay function
   */
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Check if database is connected
   */
  isConnected() {
    return mongoose.connection.readyState === 1;
  }

  /**
   * Get connection status
   */
  getConnectionStatus() {
    const states = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };
    return states[mongoose.connection.readyState] || "unknown";
  }
}

module.exports = new DatabaseHelper();
