const express = require("express")
const mysql = require("mysql2")
require("dotenv").config()

const jwt = require("jsonwebtoken")
const app = express()
app.use(express.json())


//database connection
const pool = mysql.createPool({
host: process.env.DB_HOST,
user: process.env.DB_USER,
password: process.env.DB_PASSWORD,
database: process.env.DB_NAME
}).promise()




// Test DB
app.get("/test-db", async (req, res) => {
try {
await pool.query("SELECT 1")
res.json({ message: "DB Connected" })
} catch (err) {
res.status(500).json({ error: err.message })
}
})

// Import packages



const SECRET = process.env.JWT_SECRET || "secret123"

// =============================
// DUMMY DATA
// =============================
let posts = [
  { id: 1, title: "Post 1", userId: 1 },
  { id: 2, title: "Post 2", userId: 2 }
]

// =============================
// LOGIN (Generate Token)
// =============================
app.post("/login", (req, res) => {
  const { userId, role } = req.body

  const token = jwt.sign({ userId, role }, SECRET, {
    expiresIn: "1h"
  })

  res.json({ token })
})

// =============================
// AUTH MIDDLEWARE
// =============================
const authMiddleware = (req, res, next) => {
  console.log(req.headers)
  const authHeader = req.headers.authorization
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" })
  }

  const token = authHeader.split(" ")[1]

  try {
    const decoded = jwt.verify(token, SECRET)
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" })
  }
}

// =============================
// UPDATE POST (Ownership Check)
// =============================
app.put("/posts/:id", authMiddleware, (req, res) => {
  const { id } = req.params
  const post = posts.find(p => p.id == id)

  if (!post) {
    return res.status(404).json({ message: "Post not found" })
  }

  // 🔥 Ownership check
  if (post.userId !== req.user.userId) {
    return res.status(403).json({
      message: "You can edit only your own post."
    })
  }

  post.title = req.body.title || post.title

  res.json({ message: "Post updated", post })
})

// =============================
// DELETE POST (ADMIN ONLY)
// =============================
app.delete("/posts/:id", authMiddleware, (req, res) => {
  const { id } = req.params

  // 🔥 Role check
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admin only."
    })
  }

  posts = posts.filter(p => p.id != id)

  res.json({ message: "Post deleted successfully" })
})













app.listen(3000, () => {
console.log("Server running on port 3000")
})