const app = require("./app");
const mongoose = require("mongoose");

const PORT = process.env.PORT || 3000;

// Function to start server
const startServer = () => {
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `Server running in ${
        process.env.NODE_ENV || "development"
      } mode on port ${PORT}`
    );
    console.log(`Process env RENDER: ${process.env.RENDER ? "true" : "false"}`);
  });

  // Handle unhandled promise rejections
  process.on("unhandledRejection", (err, promise) => {
    console.log(`Error: ${err.message}`);
    // Don't exit immediately, try to recover
    console.log("Unhandled Rejection at:", promise, "reason:", err);
  });

  return server;
};

// Start server regardless of DB connection status for Render health checks
const server = startServer();

// Handle graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(() => {
    console.log("Process terminated");
  });
});
