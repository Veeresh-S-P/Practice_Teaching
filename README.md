# Practice Teaching

A small Node.js/Express API that demonstrates:

- MySQL database connectivity
- JWT-based login and authentication
- Role-based access control
- Ownership checks for post updates

## Tech Stack

- Node.js
- Express
- MySQL
- JSON Web Token
- dotenv

## Project Structure

- `server.js` — main application entry point
- `package.json` — project metadata and scripts
- `.env` — environment variables for database and JWT configuration

## Prerequisites

- Node.js installed
- MySQL server running
- A database created for this project

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root with your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=your_database
JWT_SECRET=your_secret_key
```

> `JWT_SECRET` is optional. If not provided, the app falls back to `secret123`.

## Available Scripts

Start the server:

```bash
npm start
```

The app runs on:

```bash
http://localhost:3000
```

## API Endpoints

### GET `/test-db`

Tests the MySQL connection.

**Success response**

```json
{
  "message": "DB Connected"
}
```

### POST `/login`

Generates a JWT token for a user.

**Request body**

```json
{
  "userId": 1,
  "role": "admin"
}
```

**Success response**

```json
{
  "token": "your.jwt.token"
}
```

### PUT `/posts/:id`

Updates a post if the authenticated user owns it.

**Headers**

```http
Authorization: Bearer <token>
```

**Request body**

```json
{
  "title": "Updated title"
}
```

**Rules**

- The token must be valid
- The user must own the post

### DELETE `/posts/:id`

Deletes a post if the authenticated user has the `admin` role.

**Headers**

```http
Authorization: Bearer <token>
```

**Rules**

- The token must be valid
- The user role must be `admin`

## Example Usage

### 1. Generate a token

```bash
curl -X POST http://localhost:3000/login ^
  -H "Content-Type: application/json" ^
  -d "{\"userId\":1,\"role\":\"admin\"}"
```

### 2. Test the database connection

```bash
curl http://localhost:3000/test-db
```

### 3. Update a post

```bash
curl -X PUT http://localhost:3000/posts/1 ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
  -d "{\"title\":\"New Post Title\"}"
```

### 4. Delete a post

```bash
curl -X DELETE http://localhost:3000/posts/1 ^
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Notes

- Posts are currently stored in memory in `server.js`
- Restarting the server resets the dummy posts
- The database is only used for the `/test-db` endpoint at the moment
- The app logs request headers in the authentication middleware for debugging

## License

ISC
