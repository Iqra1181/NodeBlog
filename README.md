# 📝 NodeBlog — Full-Stack Node.js Blog

A full-stack blog application built with **Node.js**, **Express**, and **in-memory storage**.

## Features

- ✅ User Registration & Login (bcrypt password hashing)
- ✅ Session-based Authentication
- ✅ Create, Read, Update, Delete blog posts
- ✅ Categories & Tags system
- ✅ Search posts by keyword
- ✅ Filter posts by category or tag
- ✅ Responsive, clean UI (server-side rendered HTML)

## Tech Stack

| Layer      | Technology                  |
|------------|-----------------------------|
| Runtime    | Node.js                     |
| Framework  | Express.js                  |
| Auth       | express-session + bcryptjs  |
| Storage    | In-memory (no DB needed)    |
| Templating | Plain HTML strings          |

## Project Structure

```
blog/
├── server.js          # Entry point, Express config
├── db.js              # In-memory data store + seed data
├── package.json
├── routes/
│   ├── auth.js        # Login, Register, Logout
│   ├── posts.js       # CRUD for posts
│   └── layout.js      # HTML layout template + CSS
└── middleware/
    └── auth.js        # requireAuth / requireGuest guards
```

## Setup & Run

```bash
# Install dependencies
npm install

# Start server
npm start

# Or for development with auto-reload
npm run dev
```

Then open: **http://localhost:3000**

## Default Admin Account

| Field    | Value             |
|----------|-------------------|
| Email    | admin@blog.com    |
| Password | admin123          |

## API Routes

| Method | Route              | Description          | Auth Required |
|--------|--------------------|----------------------|---------------|
| GET    | /                  | List all posts       | No            |
| GET    | /posts/:id         | View single post     | No            |
| GET    | /posts/new         | New post form        | ✅ Yes         |
| POST   | /posts             | Create post          | ✅ Yes         |
| GET    | /posts/:id/edit    | Edit post form       | ✅ Yes         |
| POST   | /posts/:id         | Update post          | ✅ Yes         |
| POST   | /posts/:id/delete  | Delete post          | ✅ Yes         |
| GET    | /login             | Login page           | No            |
| POST   | /login             | Authenticate user    | No            |
| GET    | /register          | Register page        | No            |
| POST   | /register          | Create account       | No            |
| GET    | /logout            | End session          | No            |

## Notes

- Data is stored **in-memory** — all posts and users reset on server restart.
- Passwords are hashed with **bcrypt** for security.
- Only post **authors** can edit or delete their own posts.
