# Practice Teaching

A small Node.js/Express API that demonstrates:

- JWT-based authentication (register + login)
- Protected routes using `Authorization: Bearer <token>`
- Role-based access control (admin)
- Ownership checks for post updates
- A MySQL connectivity test endpoint

> **Note:** CRUD/Auth demo data is stored in-memory for the purposes of this capstone. MySQL is currently used only by `GET /api/test-db`.

---

## Tech Stack

- Node.js
- Express
- JSON Web Token
- dotenv
- mysql2

---

## Environment Variables

Create a `.env` file from `.env.example`.

Required:

- `JWT_SECRET` (no insecure default on production starts)
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`

---

## Scripts

```bash
npm install
npm start
```

CI uses `npm test` as a smoke test.

---

## Base URL

When deployed, all endpoints are under `/api`.

Examples (replace with your production URL):

- `GET https://your-domain.com/api/health`
- `POST https://your-domain.com/api/register`

---

## API Endpoints

### 1) Health Check (Production Proof)

**GET** `/api/health`

**Response (200):**
```json
{
  "ok": true,
  "service": "practice_teaching",
  "uptimeSeconds": 123
}
```

---

### 2) MySQL Connectivity

**GET** `/api/test-db`

- **200** if MySQL responds with `SELECT 1`
- **500** if DB connection/query fails

---

### 3) Registration (Auth Flow)

**POST** `/api/register`

**Body (example):**
```json
{
  "email": "newuser@example.com",
  "password": "somepassword",
  "role": "user"
}
```

- **201** on success (returns `id`, `email`, `role`)
- **409** if email already registered
- **400** if required fields are missing/invalid

---

### 4) Login (Returns JWT)

**POST** `/api/login`

**Body (example):**
```json
{
  "email": "user@example.com",
  "password": "user123"
}
```

**Success (200):**
```json
{
  "token": "eyJhbGciOi..."
}
```

- **401** if invalid credentials
- **400** if required fields are missing/invalid

---

## Protected CRUD Demo: Posts

All routes below require:
`Authorization: Bearer <token>`

### Create Post

**POST** `/api/posts`

**Body:**
```json
{
  "title": "My Post",
  "body": "Optional post body"
}
```

**Success (201):**
```json
{
  "message": "Post created",
  "post": { "id": 3, "title": "...", "body": "...", "userId": 2 }
}
```

---

### Read Post

**GET** `/api/posts/:id`

**Success (200):**
```json
{ "post": { "id": 1, "title": "...", "body": "...", "userId": 1 } }
```

- **404** if post not found

---

### Update Post (Ownership Check)

**PUT** `/api/posts/:id`

**Body (example):**
```json
{ "title": "Updated title" }
```

- **200** if token is valid and user owns the post
- **403** if token is valid but user does not own the post
- **404** if post not found

---

### Delete Post (Admin Only)

**DELETE** `/api/posts/:id`

- **204** on success
- **403** if user is not `admin`
- **404** if post not found

---

## Default Demo Users (In-Memory)

These users exist at server start:

- `admin@example.com` / `admin123` (role: `admin`)
- `user@example.com` / `user123` (role: `user`)

---

## CI/CD

GitHub Actions workflow exists at:
`.github/workflows/ci.yml`

It runs:
- `npm ci`
- `npm test` (smoke test)

---

## Deployment (Render)

1. Create a Render Web Service
2. Build Command: `npm install` (Render can run install automatically depending on settings)
3. Start Command: `npm start`
4. Set environment variables (from `.env.example` but with real values)
5. Verify:
   - `GET /api/health` returns `200 OK`
   - Auth endpoints return expected codes (register/login + protected route)
