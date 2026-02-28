const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const layout = require('./layout');
const router = express.Router();

// Home / All posts
router.get('/', (req, res) => {
  const { category, tag, search } = req.query;
  let posts = [...db.posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (category) posts = posts.filter(p => p.category === category);
  if (tag) posts = posts.filter(p => p.tags.includes(tag));
  if (search) {
    const q = search.toLowerCase();
    posts = posts.filter(p => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
  }

  const allTags = [...new Set(db.posts.flatMap(p => p.tags))];

  const content = `
    <div class="page-header">
      <h1 class="page-title">Latest Posts</h1>
      <a href="/posts/new" class="btn btn-primary" ${req.session.userId ? '' : 'style="display:none"'}>+ New Post</a>
    </div>

    <div class="filters-bar">
      <form method="GET" action="/" class="search-form">
        <input type="text" name="search" placeholder="Search posts..." value="${search || ''}" class="search-input">
        <button type="submit" class="btn btn-secondary">Search</button>
        ${search || category || tag ? '<a href="/" class="btn btn-ghost">Clear</a>' : ''}
      </form>
    </div>

    <div class="content-layout">
      <main class="posts-grid">
        ${posts.length === 0 ? '<div class="empty-state"><p>No posts found.</p></div>' :
          posts.map(post => postCard(post)).join('')}
      </main>
      <aside class="sidebar">
        <div class="sidebar-section">
          <h3>Categories</h3>
          <ul class="sidebar-list">
            ${db.categories.map(c => `<li><a href="/?category=${encodeURIComponent(c)}" class="${category === c ? 'active' : ''}">${c} <span class="count">${db.posts.filter(p => p.category === c).length}</span></a></li>`).join('')}
          </ul>
        </div>
        <div class="sidebar-section">
          <h3>Popular Tags</h3>
          <div class="tags-cloud">
            ${allTags.map(t => `<a href="/?tag=${encodeURIComponent(t)}" class="tag ${tag === t ? 'tag-active' : ''}">#${t}</a>`).join('')}
          </div>
        </div>
      </aside>
    </div>`;

  res.send(layout('NodeBlog', content, req.session));
});

// New post form
router.get('/posts/new', requireAuth, (req, res) => {
  res.send(layout('New Post', postForm(), req.session));
});

// Create post
router.post('/posts', requireAuth, (req, res) => {
  const { title, content, category, tags } = req.body;
  if (!title || !content) return res.send(layout('New Post', postForm('Title and content are required', req.body), req.session));

  const post = {
    id: uuidv4(),
    title: title.trim(),
    content: content.trim(),
    authorId: req.session.userId,
    authorName: req.session.username,
    category: category || 'Technology',
    tags: tags ? tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean) : [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  db.posts.push(post);
  res.redirect(`/posts/${post.id}`);
});

// View single post
router.get('/posts/:id', (req, res) => {
  const post = db.posts.find(p => p.id === req.params.id);
  if (!post) return res.status(404).send(layout('Not Found', '<div class="empty-state"><h2>Post not found</h2><a href="/" class="btn btn-primary">Go Home</a></div>', req.session));

  const isOwner = req.session.userId === post.authorId;
  const content = `
    <article class="post-full">
      <div class="post-header">
        <div class="post-meta-top">
          <a href="/?category=${encodeURIComponent(post.category)}" class="category-badge">${post.category}</a>
          <span class="post-date">${formatDate(post.createdAt)}</span>
        </div>
        <h1 class="post-title-full">${escHtml(post.title)}</h1>
        <div class="post-author">By <strong>${escHtml(post.authorName)}</strong></div>
        <div class="post-tags">
          ${post.tags.map(t => `<a href="/?tag=${encodeURIComponent(t)}" class="tag">#${t}</a>`).join('')}
        </div>
      </div>
      <div class="post-body">${escHtml(post.content).replace(/\n/g, '<br>')}</div>
      ${isOwner ? `
      <div class="post-actions">
        <a href="/posts/${post.id}/edit" class="btn btn-secondary">Edit</a>
        <form method="POST" action="/posts/${post.id}/delete" style="display:inline" onsubmit="return confirm('Delete this post?')">
          <button type="submit" class="btn btn-danger">Delete</button>
        </form>
      </div>` : ''}
    </article>
    <a href="/" class="btn btn-ghost back-link">← Back to Posts</a>`;

  res.send(layout(post.title, content, req.session));
});

// Edit form
router.get('/posts/:id/edit', requireAuth, (req, res) => {
  const post = db.posts.find(p => p.id === req.params.id);
  if (!post) return res.redirect('/');
  if (post.authorId !== req.session.userId) return res.redirect('/');
  res.send(layout('Edit Post', postForm(null, post, true), req.session));
});

// Update post
router.post('/posts/:id', requireAuth, (req, res) => {
  const post = db.posts.find(p => p.id === req.params.id);
  if (!post || post.authorId !== req.session.userId) return res.redirect('/');

  const { title, content, category, tags } = req.body;
  post.title = title.trim();
  post.content = content.trim();
  post.category = category || post.category;
  post.tags = tags ? tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean) : [];
  post.updatedAt = new Date();
  res.redirect(`/posts/${post.id}`);
});

// Delete post
router.post('/posts/:id/delete', requireAuth, (req, res) => {
  const idx = db.posts.findIndex(p => p.id === req.params.id);
  if (idx !== -1 && db.posts[idx].authorId === req.session.userId) {
    db.posts.splice(idx, 1);
  }
  res.redirect('/');
});

function postCard(post) {
  const excerpt = post.content.length > 160 ? post.content.slice(0, 160) + '...' : post.content;
  return `
    <div class="post-card">
      <div class="post-card-meta">
        <a href="/?category=${encodeURIComponent(post.category)}" class="category-badge">${post.category}</a>
        <span class="post-date">${formatDate(post.createdAt)}</span>
      </div>
      <h2 class="post-card-title"><a href="/posts/${post.id}">${escHtml(post.title)}</a></h2>
      <p class="post-card-excerpt">${escHtml(excerpt)}</p>
      <div class="post-card-footer">
        <span class="post-author-sm">by ${escHtml(post.authorName)}</span>
        <div class="post-tags-sm">${post.tags.slice(0, 3).map(t => `<span class="tag-sm">#${t}</span>`).join('')}</div>
      </div>
    </div>`;
}

function postForm(error = '', data = {}, isEdit = false) {
  const action = isEdit ? `/posts/${data.id}` : '/posts';
  return `
    <div class="form-page">
      <h1 class="page-title">${isEdit ? 'Edit Post' : 'New Post'}</h1>
      ${error ? `<div class="alert alert-error">${error}</div>` : ''}
      <form method="POST" action="${action}" class="post-form">
        <div class="form-group">
          <label>Title</label>
          <input type="text" name="title" value="${escHtml(data.title || '')}" placeholder="Your post title..." required>
        </div>
        <div class="form-group">
          <label>Category</label>
          <select name="category">
            ${db.categories.map(c => `<option value="${c}" ${(data.category || 'Technology') === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Content</label>
          <textarea name="content" rows="12" placeholder="Write your post here..." required>${escHtml(data.content || '')}</textarea>
        </div>
        <div class="form-group">
          <label>Tags <span class="label-hint">(comma-separated)</span></label>
          <input type="text" name="tags" value="${(data.tags || []).join(', ')}" placeholder="nodejs, javascript, web">
        </div>
        <div class="form-actions">
          <a href="${isEdit ? `/posts/${data.id}` : '/'}" class="btn btn-ghost">Cancel</a>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Update Post' : 'Publish Post'}</button>
        </div>
      </form>
    </div>`;
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

module.exports = router;
