const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { requireGuest } = require('../middleware/auth');
const router = express.Router();

router.get('/login', requireGuest, (req, res) => {
  res.send(renderPage('Login', loginForm(req.query.error), req));
});

router.post('/login', requireGuest, async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.send(renderPage('Login', loginForm('Invalid email or password'), req));
  }
  req.session.userId = user.id;
  req.session.username = user.username;
  res.redirect('/');
});

router.get('/register', requireGuest, (req, res) => {
  res.send(renderPage('Register', registerForm(req.query.error), req));
});

router.post('/register', requireGuest, async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    return res.send(renderPage('Register', registerForm('All fields required'), req));
  if (db.users.find(u => u.email === email))
    return res.send(renderPage('Register', registerForm('Email already registered'), req));
  if (db.users.find(u => u.username === username))
    return res.send(renderPage('Register', registerForm('Username taken'), req));

  const hash = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), username, email, password: hash, createdAt: new Date() };
  db.users.push(user);
  req.session.userId = user.id;
  req.session.username = user.username;
  res.redirect('/');
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

function loginForm(error = '') {
  return `
    <div class="auth-container">
      <div class="auth-card">
        <h1 class="auth-title">Welcome Back</h1>
        <p class="auth-sub">Sign in to your account</p>
        ${error ? `<div class="alert alert-error">${error}</div>` : ''}
        <form method="POST" action="/login" class="auth-form">
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" placeholder="you@example.com" required>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="••••••••" required>
          </div>
          <button type="submit" class="btn btn-primary btn-full">Sign In</button>
        </form>
        <p class="auth-link">Don't have an account? <a href="/register">Register</a></p>
      </div>
    </div>`;
}

function registerForm(error = '') {
  return `
    <div class="auth-container">
      <div class="auth-card">
        <h1 class="auth-title">Create Account</h1>
        <p class="auth-sub">Join NodeBlog today</p>
        ${error ? `<div class="alert alert-error">${error}</div>` : ''}
        <form method="POST" action="/register" class="auth-form">
          <div class="form-group">
            <label>Username</label>
            <input type="text" name="username" placeholder="yourname" required>
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" placeholder="you@example.com" required>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="Min 6 characters" required minlength="6">
          </div>
          <button type="submit" class="btn btn-primary btn-full">Create Account</button>
        </form>
        <p class="auth-link">Already have an account? <a href="/login">Sign In</a></p>
      </div>
    </div>`;
}

function renderPage(title, content, req) {
  return require('./layout')(title, content, req.session);
}

module.exports = router;
