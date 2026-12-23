const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const serviceRoutes = require("./routes/serviceRoutes");
const nearbyRoutes = require("./routes/nearbyRoutes");  

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/services", serviceRoutes);
app.use("/api/nearby", nearbyRoutes);

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Smart City Service Locator API is running",
  });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});