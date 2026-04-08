# 📘 Library API (Express + MySQL)

---

# Step 1: Create Project Folder

Create a new folder:

library-api

Open this folder in VS Code.

---

# Step 2: Open Terminal

In VS Code:

Terminal → New Terminal

---

#  Step 3: Initialize Project

Run this command:

npm init -y

This creates package.json file.

---

# Step 4: Install Packages

Run:

npm install express mysql2 dotenv  
npm install nodemon --save-dev

Explanation:

- express → to create server  
- mysql2 → to connect MySQL  
- dotenv → to store DB details  
- nodemon → auto restart server  

---

# Step 5: Update package.json

Open package.json and add:

"scripts": {
  "start": "nodemon server.js"
}

Now you can run:

npm start

---

# Step 6: Create .env File

Create file:

.env

Add:

DB_HOST=localhost  
DB_USER=root  
DB_PASSWORD=your_password  
DB_NAME=library_db  

⚠️ Do not write password in code.

---

# Step 7: Open MySQL Workbench

- Open MySQL Workbench  
- Click "Local instance MySQL"  

---

# Step 8: Create Database

Run this:

CREATE DATABASE library_db;  
USE library_db;

---

# Step 9: Create Tables

Run:

CREATE TABLE authors (  
  id INT PRIMARY KEY AUTO_INCREMENT,  
  name VARCHAR(100) NOT NULL,  
  email VARCHAR(100) UNIQUE  
);  

CREATE TABLE books (  
  id INT PRIMARY KEY AUTO_INCREMENT,  
  title VARCHAR(150) NOT NULL,  
  published_year INT,  
  author_id INT,  
  FOREIGN KEY (author_id) REFERENCES authors(id)  
);  

---

# Step 10: Create server.js

Create file:

server.js

and Write ur code for your reference i have developed one project you guys can refer that as well




---

# Step 11: Run Project

Run:

npm start or nodemon server.js

---

# Step 12: Test APIs (Thunder Client)

---

## 1. Test DB

GET  
http://localhost:3000/test-db  

---

## 2. Create Author

POST  
http://localhost:3000/authors  

Body:

{
"name": "J.K. Rowling",
"email": "jk@hogwarts.com"
}

---

## 3. Create Book

POST  
http://localhost:3000/books  

Body:

{
"title": "Harry Potter",
"published_year": 1997,
"author_id": 1
}

---

## 4. Get Books

GET  
http://localhost:3000/books  

---

## 5. Filter Books

GET  
http://localhost:3000/books/filter?author=J.K. Rowling&limit=2&sort=DESC  

---

## 6. Update Book

PUT  
http://localhost:3000/books/1  

Body:

{
"title": "Updated Book",
"published_year": 2000
}

---

## 7. Delete Book

DELETE  
http://localhost:3000/books/1  

---

# Important Points

- Always create database first  
- Always validate input  
- Always check author_id exists  
- Use JOIN for full marks  
- Query params used in GET  

---

#  Final Summary

This project includes:

- Database (MySQL)
- Backend (Express)
- API endpoints
- Relationships
- JOIN queries

---

# THINGS TO FOCUS ON (How Project is Assessed)

This project will be evaluated based on the following criteria:

---

## 🔧 1. Functionality (40%)

###  Excellent
- All CRUD operations are working perfectly
- Handles edge cases properly
- Input validation is implemented

### ✓ Good
- Core CRUD operations are working
- Minor issues in edge cases
- Basic validation is present

### ⚠ Needs Work
- Some endpoints are not working
- Missing validation
- Errors are not handled properly

---

## 2. Code Quality (25%)

### Excellent
- Clean and well-organized code
- Proper comments added
- Follows best practices
- No repeated code (DRY principle)

### ✓ Good
- Mostly clean code
- Some comments added
- Minor repetition

### ⚠ Needs Work
- Messy or unorganized code
- No comments
- Repeated code

---

## 3. Deployment (20%)

### Excellent
- Successfully deployed to production
- No crashes
- Fast response time
- Stable API

### Good
- Deployed and working
- Slight performance issues

### ⚠ Needs Work
- Deployment not working
- Crashes frequently
- API not accessible

---

## 📘 4. Documentation (15%)

### Excellent
- Complete README with all steps
- All endpoints explained clearly
- Proper examples provided
- Easy to understand and use

### ✓ Good
- Basic README available
- Most endpoints explained
- Some examples included

### ⚠ Needs Work
- Missing or incomplete README
- No proper explanation
- No examples provided

---

## Final Tip

To score high:

- Make sure all APIs are working
- Use proper validation
- Keep code clean and simple
- Write clear README with examples

👉 A complete project with working APIs + JOIN + proper README can score **90%+ easily**