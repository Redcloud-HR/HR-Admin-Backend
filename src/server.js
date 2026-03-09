require("dotenv").config();
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const loginRoutes = require("./routes/loginRoutes");
const registerRoutes = require("./routes/registerRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const adminRoutes = require("./routes/adminRoutes");
const documentRoutes = require("./routes/documentRoutes");

const app = express();

/* =====================
   CORS CONFIG
===================== */

const allowedOrigins = [
  "https://redcloudsolutions.in",
  "https://www.redcloudsolutions.in",
  "https://admin.redcloudsolutions.in",
  "https://api.redcloudsolutions.in",

  // Development
  "http://localhost:3000",
  "http://localhost:5173",

  // Server testing
  "http://13.200.3.250"
];

app.use(
  cors({
    origin: function (origin, callback) {

      // allow Postman / mobile apps
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.log("❌ Blocked by CORS:", origin);
        callback(new Error("Not allowed by CORS"));
      }

    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/* =====================
   MIDDLEWARE
===================== */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =====================
   DATABASE
===================== */

connectDB();

/* =====================
   HEALTH CHECK
===================== */

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 HR Wallet API running",
    environment: process.env.NODE_ENV || "development"
  });
});

/* =====================
   ROUTES
===================== */

app.use("/api/login", loginRoutes);
app.use("/api/register", registerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/attendance", attendanceRoutes);

/* =====================
   404 HANDLER
===================== */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

/* =====================
   ERROR HANDLER
===================== */

app.use((err, req, res, next) => {
  console.error("🔥 Error:", err.message);
  res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
});

/* =====================
   SERVER START
===================== */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});