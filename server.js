const express = require("express")
const mysql = require("mysql2")
require("dotenv").config()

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




// Create Author
app.post("/authors", async (req, res) => {
const { name, email } = req.body

if (!name) {
return res.status(400).json({ message: "Name required" })
}

const [result] = await pool.query(
"INSERT INTO authors (name, email) VALUES (?, ?)",
[name, email]
)

res.json({ id: result.insertId })
})






// Create Book
app.post("/books", async (req, res) => {
const { title, published_year, author_id } = req.body

if (!title || !author_id) {
return res.status(400).json({ message: "Missing fields" })
}

const [author] = await pool.query(
"SELECT id FROM authors WHERE id = ?",
[author_id]
)

if (author.length === 0) {
return res.status(404).json({ message: "Author not found" })
}

const [result] = await pool.query(
"INSERT INTO books (title, published_year, author_id) VALUES (?, ?, ?)",
[title, published_year, author_id]
)

res.json({ id: result.insertId })
})

// Get Books (JOIN)
app.get("/books", async (req, res) => {
const [rows] = await pool.query("SELECT books.id, books.title, books.published_year, authors.name AS author_name FROM books JOIN authors ON books.author_id = authors.id")
res.json(rows)
})







// Filter Books (Query Params)
app.get("/books/filter", async (req, res) => {
let { author, limit, sort } = req.query

limit = parseInt(limit) || 10
sort = sort || "ASC"

let query = "SELECT books.id, books.title, books.published_year, authors.name AS author_name FROM books JOIN authors ON books.author_id = authors.id"

let values = []

if (author) {
query += " WHERE authors.name = ?"
values.push(author)
}

query += "ORDER BY books.published_year ${sort}"
query += " LIMIT ?"
values.push(limit)

const [rows] = await pool.query(query, values)

res.json(rows)
})





// Update Book
app.put("/books/:id", async (req, res) => {
const { title, published_year } = req.body

await pool.query(
"UPDATE books SET title=?, published_year=? WHERE id=?",
[title, published_year, req.params.id]
)

res.json({ message: "Updated" })
})




// Delete Book
app.delete("/books/:id", async (req, res) => {
await pool.query("DELETE FROM books WHERE id=?", [req.params.id])
res.json({ message: "Deleted" })
})





app.listen(3000, () => {
console.log("Server running on port 3000")
})