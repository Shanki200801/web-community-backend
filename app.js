// This is a node backend server that does the following things:
// User authentication using JWT (login and registration)
// CRUD operations for blog posts (create, read, update, delete)
// Authenticated users should be able to create, read, update, and delete blog posts
// Unauthenticated users should be able to read blog posts

// Importing modules
require("dotenv").config();
const express = require("express");
const app = express();
const authRoutes = require("./routes/auth");
const roleRoutes = require("./routes/role");
const communityRoutes = require("./routes/community");
const memberRoutes = require("./routes/member");
const cookieParser = require("cookie-parser");
const ensureAuthenticated = require("./middleware/ensureAuthenticated");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const COOKIE_SECRET = process.env.COOKIE_SECRET;
if (!COOKIE_SECRET) {
  console.error("COOKIE_SECRET is required (see .env.example)");
  process.exit(1);
}

// Connecting to MongoDB
const mongoose = require("mongoose");

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

app.disable("x-powered-by");
app.use(helmet());
app.use(cookieParser(COOKIE_SECRET));
app.use(express.json({ limit: "100kb" }));
app.get("/healthz", (req, res) => res.json({ status: "ok" }));
app.use("/v1/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false }));
app.use("/v1/auth", authRoutes);
app.use("/v1/", ensureAuthenticated, communityRoutes);
app.use("/v1/", ensureAuthenticated, memberRoutes);
app.use("/v1/", ensureAuthenticated, roleRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
