// In-memory data store
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const db = {
  users: [],
  posts: [],
  categories: ['Technology', 'Lifestyle', 'Travel', 'Food', 'Science', 'Art'],
};

// Seed admin user
(async () => {
  const hash = await bcrypt.hash('admin123', 10);
  db.users.push({ id: uuidv4(), username: 'admin', email: 'admin@blog.com', password: hash, createdAt: new Date() });

  // Seed sample posts
  const adminId = db.users[0].id;
  db.posts.push({
    id: uuidv4(),
    title: 'Welcome to NodeBlog',
    content: 'This is your first post! NodeBlog is a full-stack blog built with Node.js and Express. You can create, edit, and delete posts, organize them with categories and tags, and manage user accounts.',
    authorId: adminId,
    authorName: 'admin',
    category: 'Technology',
    tags: ['nodejs', 'express', 'blog'],
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  db.posts.push({
    id: uuidv4(),
    title: 'Getting Started with Node.js',
    content: 'Node.js is a JavaScript runtime built on Chrome\'s V8 engine. It lets you run JavaScript on the server side, enabling full-stack JavaScript development. In this post we\'ll cover the basics of building web applications with Node.js and Express.',
    authorId: adminId,
    authorName: 'admin',
    category: 'Technology',
    tags: ['nodejs', 'javascript', 'tutorial'],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  });
})();

module.exports = db;
