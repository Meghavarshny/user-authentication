const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/database");
const dbHelper = require("./config/database").dbHelper;
const path = require("path");
const { auth } = require("express-openid-connect");

// Load env vars
dotenv.config();

const app = express();

// Body parser middleware
app.use(express.json());

// Health check endpoint for Render with database status
app.get("/health", async (req, res) => {
  const dbStatus = dbHelper.getConnectionStatus();
  const isDbConnected = dbHelper.isConnected();

  // Try to reconnect if disconnected
  if (!isDbConnected) {
    try {
      await connectDB();
    } catch (error) {
      console.error("Health check - reconnection failed:", error.message);
    }
  }

  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      connected: isDbConnected,
    },
    uptime: process.uptime(),
  });
});

// Auth0 configuration
const config = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.AUTH0_SECRET,
  baseURL:
    process.env.AUTH0_BASE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    "http://localhost:3000",
  clientID: process.env.AUTH0_CLIENT_ID,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
};

// auth router attaches /login, /logout, and /callback routes to the baseURL
app.use(auth(config));

// Connect to database with retry logic
const initDB = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error("Initial database connection failed:", error.message);
    // Continue running the app even if DB connection fails initially
    // The health check will attempt to reconnect
  }
};

// Initialize database connection
initDB();

// Route files
const authRoutes = require("./routes/authRoutes");

// Routes with database connection check
app.use(
  "/api/auth",
  (req, res, next) => {
    // Check if we have a database connection for API routes
    if (!dbHelper.isConnected()) {
      return res.status(503).json({
        success: false,
        message: "Service temporarily unavailable - database connection issue",
      });
    }
    next();
  },
  authRoutes
);

// Serve static files from the frontend directory
app.use(express.static(path.join(__dirname, "frontend")));

// Explicitly serve the main files
app.get("/", (req, res) => {
  // If user is authenticated via Auth0, show Auth0 status
  if (req.oidc && req.oidc.isAuthenticated()) {
    res.send(`
      <div style="text-align: center; margin-top: 50px; font-family: Arial, sans-serif;">
        <h2>Logged in via Auth0</h2>
        <p>Welcome, ${req.oidc.user.name}!</p>
        <p>Email: ${req.oidc.user.email}</p>
        <a href="/logout" style="display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 4px;">Logout</a>
      </div>
    `);
  } else {
    // Otherwise serve the frontend
    res.sendFile(path.join(__dirname, "frontend", "index.html"));
  }
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

app.get("/login", (req, res) => {
  // If user is authenticated via Auth0, show Auth0 status
  if (req.oidc && req.oidc.isAuthenticated()) {
    res.send(`
      <div style="text-align: center; margin-top: 50px; font-family: Arial, sans-serif;">
        <h2>Logged in via Auth0</h2>
        <p>Welcome, ${req.oidc.user.name}!</p>
        <p>Email: ${req.oidc.user.email}</p>
        <a href="/logout" style="display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 4px;">Logout</a>
      </div>
    `);
  } else {
    res.sendFile(path.join(__dirname, "frontend", "index.html"));
  }
});

// Catch-all route to serve index.html for any unmatched routes (for SPA)
app.get("*", (req, res) => {
  // Check if the request is for a file extension (to avoid serving index.html for API requests)
  if (req.path.includes(".")) {
    // If it looks like a file request, return 404
    return res.status(404).send("Not found");
  }

  // If user is authenticated via Auth0, show Auth0 status
  if (req.oidc && req.oidc.isAuthenticated()) {
    res.send(`
      <div style="text-align: center; margin-top: 50px; font-family: Arial, sans-serif;">
        <h2>Logged in via Auth0</h2>
        <p>Welcome, ${req.oidc.user.name}!</p>
        <p>Email: ${req.oidc.user.email}</p>
        <a href="/logout" style="display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 4px;">Logout</a>
      </div>
    `);
  } else {
    // Otherwise serve the frontend
    res.sendFile(path.join(__dirname, "frontend", "index.html"));
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Server error",
    error: process.env.NODE_ENV === "production" ? {} : err.message,
  });
});

module.exports = app;
