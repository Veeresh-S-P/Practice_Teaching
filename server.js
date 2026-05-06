const express = require("express");
const mysql = require("mysql2");
require("dotenv").config();

const jwt = require("jsonwebtoken");
const app = express();
app.use(express.json());

// =============================
// Database connection (optional)
// =============================
const pool = mysql
  .createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
  })
  .promise();

// =============================
// Config
// =============================
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  // Fail fast so deployment doesn't start with an insecure default.
  throw new Error("JWT_SECRET is required (set in environment).");
}

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

// =============================
// Dummy in-memory data
// (CRUD/Auth demo; MySQL only used for /api/test-db)
// =============================
let userSeq = 2;
let users = [
  { id: 1, email: "admin@example.com", password: "admin123", role: "admin" },
  { id: 2, email: "user@example.com", password: "user123", role: "user" },
];

let postSeq = 3;
let posts = [
  { id: 1, title: "Post 1", body: "Body 1", userId: 1 },
  { id: 2, title: "Post 2", body: "Body 2", userId: 2 },
];

// =============================
// Routes
// =============================

// Health check for deployment proof
app.get("/api/health", (req, res) => {
  res.status(200).json({
    ok: true,
    service: "practice_teaching",
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// MySQL connectivity check
app.get("/api/test-db", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ message: "DB Connected" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =============================
// Auth helpers
// =============================
function signToken(user) {
  const payload = { userId: user.id, role: user.role };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// =============================
// Auth endpoints
// =============================

// Registration (for screenshot: request + response)
app.post("/api/register", (req, res) => {
  const { email, password, role } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "email and password are required" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const exists = users.some((u) => u.email === normalizedEmail);
  if (exists) {
    return res.status(409).json({ message: "Email already registered" });
  }

  // Allow role only for admin; for demo we default to user.
  const requestedRole = typeof role === "string" ? role : undefined;
  const newRole = requestedRole === "admin" ? "admin" : "user";

  const newUser = {
    id: userSeq++,
    email: normalizedEmail,
    password,
    role: newRole,
  };

  users.push(newUser);

  return res.status(201).json({
    id: newUser.id,
    email: newUser.email,
    role: newUser.role,
  });
});

// Login returning JWT (for screenshot)
app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "email and password are required" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find((u) => u.email === normalizedEmail && u.password === password);

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = signToken(user);
  return res.status(200).json({ token });
});

// =============================
// Protected resource routes (posts CRUD)
// Ownership: user can edit their own posts
// Admin: can delete any post
// =============================

// Create post
app.post("/api/posts", authMiddleware, (req, res) => {
  const { title, body } = req.body || {};
  if (typeof title !== "string" || title.trim().length === 0) {
    return res.status(400).json({ message: "title is required" });
  }

  const newPost = {
    id: postSeq++,
    title: title.trim(),
    body: typeof body === "string" ? body : "",
    userId: req.user.userId,
  };

  posts.push(newPost);
  return res.status(201).json({ message: "Post created", post: newPost });
});

// Read single post
app.get("/api/posts/:id", authMiddleware, (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  return res.status(200).json({ post });
});

// Update post (ownership check)
app.put("/api/posts/:id", authMiddleware, (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  if (post.userId !== req.user.userId) {
    return res.status(403).json({ message: "You can edit only your own post." });
  }

  const { title, body } = req.body || {};
  if (typeof title === "string" && title.trim().length > 0) {
    post.title = title.trim();
  }
  if (typeof body === "string") {
    post.body = body;
  }

  return res.status(200).json({ message: "Post updated", post });
});

// Delete post (admin only)
app.delete("/api/posts/:id", authMiddleware, (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  posts = posts.filter((p) => p.id !== id);
  return res.status(204).send();
});

// Start server
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on port ${PORT}`);
});
