function layout(title, content, session = {}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — NodeBlog</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --ink: #1a1a2e;
      --ink-light: #4a4a6a;
      --ink-muted: #8888aa;
      --paper: #fafaf7;
      --paper-warm: #f5f0e8;
      --accent: #c84b31;
      --accent-light: #e8634c;
      --border: #e2ddd6;
      --success: #2d8a4e;
      --radius: 8px;
      --shadow: 0 2px 12px rgba(26,26,46,0.08);
      --shadow-lg: 0 8px 32px rgba(26,26,46,0.12);
    }

    body {
      font-family: 'DM Sans', sans-serif;
      background: var(--paper);
      color: var(--ink);
      line-height: 1.7;
      min-height: 100vh;
    }

    /* NAV */
    nav {
      background: var(--ink);
      padding: 0 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 16px rgba(0,0,0,0.3);
    }
    .nav-brand {
      font-family: 'Playfair Display', serif;
      font-size: 1.5rem;
      color: #fff;
      text-decoration: none;
      letter-spacing: -0.5px;
    }
    .nav-brand span { color: var(--accent); }
    .nav-links { display: flex; gap: 0.5rem; align-items: center; }
    .nav-links a {
      color: rgba(255,255,255,0.75);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      padding: 0.4rem 0.9rem;
      border-radius: var(--radius);
      transition: all 0.2s;
    }
    .nav-links a:hover { color: #fff; background: rgba(255,255,255,0.1); }
    .nav-links .nav-user {
      color: rgba(255,255,255,0.5);
      font-size: 0.85rem;
      padding-right: 0.5rem;
    }
    .nav-links .nav-cta {
      background: var(--accent);
      color: #fff !important;
      padding: 0.4rem 1rem;
    }
    .nav-links .nav-cta:hover { background: var(--accent-light) !important; }

    /* MAIN */
    main { max-width: 1100px; margin: 0 auto; padding: 2.5rem 1.5rem; }

    /* BUTTONS */
    .btn {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 0.55rem 1.25rem;
      border: none; border-radius: var(--radius);
      font-family: 'DM Sans', sans-serif;
      font-size: 0.9rem; font-weight: 500;
      cursor: pointer; text-decoration: none;
      transition: all 0.2s; white-space: nowrap;
    }
    .btn-primary { background: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-light); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(200,75,49,0.3); }
    .btn-secondary { background: var(--ink); color: #fff; }
    .btn-secondary:hover { background: #2d2d4e; }
    .btn-ghost { background: transparent; color: var(--ink-light); border: 1.5px solid var(--border); }
    .btn-ghost:hover { border-color: var(--ink-light); color: var(--ink); }
    .btn-danger { background: #dc3545; color: #fff; }
    .btn-danger:hover { background: #c82333; }
    .btn-full { width: 100%; justify-content: center; }

    /* ALERTS */
    .alert { padding: 0.75rem 1rem; border-radius: var(--radius); margin-bottom: 1.25rem; font-size: 0.9rem; }
    .alert-error { background: #fff0ee; color: #c84b31; border: 1px solid #f5c6bf; }

    /* PAGE HEADER */
    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1.25rem;
      border-bottom: 2px solid var(--border);
    }
    .page-title {
      font-family: 'Playfair Display', serif;
      font-size: 2rem;
      color: var(--ink);
    }

    /* FILTERS */
    .filters-bar { margin-bottom: 2rem; }
    .search-form { display: flex; gap: 0.5rem; }
    .search-input {
      flex: 1; max-width: 400px;
      padding: 0.6rem 1rem;
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      font-family: 'DM Sans', sans-serif;
      font-size: 0.9rem;
      background: #fff;
      transition: border-color 0.2s;
    }
    .search-input:focus { outline: none; border-color: var(--accent); }

    /* LAYOUT */
    .content-layout { display: grid; grid-template-columns: 1fr 260px; gap: 2.5rem; }
    @media (max-width: 768px) { .content-layout { grid-template-columns: 1fr; } }

    /* POST CARDS */
    .posts-grid { display: flex; flex-direction: column; gap: 1.25rem; }
    .post-card {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.5rem;
      transition: all 0.25s;
      position: relative;
    }
    .post-card:hover {
      border-color: var(--accent);
      box-shadow: var(--shadow-lg);
      transform: translateY(-2px);
    }
    .post-card-meta { display: flex; align-items: center; gap: 1rem; margin-bottom: 0.6rem; }
    .category-badge {
      background: var(--paper-warm);
      color: var(--accent);
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.2rem 0.7rem;
      border-radius: 20px;
      text-decoration: none;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border: 1px solid #e8d5c0;
    }
    .category-badge:hover { background: var(--accent); color: #fff; }
    .post-date { font-size: 0.8rem; color: var(--ink-muted); }
    .post-card-title { font-family: 'Playfair Display', serif; font-size: 1.3rem; margin-bottom: 0.5rem; }
    .post-card-title a { text-decoration: none; color: var(--ink); transition: color 0.2s; }
    .post-card-title a:hover { color: var(--accent); }
    .post-card-excerpt { color: var(--ink-light); font-size: 0.9rem; margin-bottom: 1rem; line-height: 1.6; }
    .post-card-footer { display: flex; justify-content: space-between; align-items: center; }
    .post-author-sm { font-size: 0.8rem; color: var(--ink-muted); }
    .post-tags-sm { display: flex; gap: 0.3rem; }
    .tag-sm { font-size: 0.75rem; color: var(--ink-muted); }

    /* TAGS */
    .tag {
      display: inline-block;
      background: var(--paper-warm);
      color: var(--ink-light);
      font-size: 0.8rem;
      padding: 0.2rem 0.6rem;
      border-radius: 20px;
      text-decoration: none;
      border: 1px solid var(--border);
      transition: all 0.2s;
    }
    .tag:hover, .tag-active { background: var(--ink); color: #fff; border-color: var(--ink); }

    /* SIDEBAR */
    .sidebar { display: flex; flex-direction: column; gap: 1.5rem; }
    .sidebar-section {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.25rem;
    }
    .sidebar-section h3 {
      font-family: 'Playfair Display', serif;
      font-size: 1rem;
      margin-bottom: 0.85rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--border);
    }
    .sidebar-list { list-style: none; }
    .sidebar-list li { margin-bottom: 0.4rem; }
    .sidebar-list a {
      display: flex; justify-content: space-between;
      color: var(--ink-light); text-decoration: none;
      font-size: 0.9rem; padding: 0.3rem 0.5rem;
      border-radius: var(--radius);
      transition: all 0.15s;
    }
    .sidebar-list a:hover, .sidebar-list a.active { color: var(--accent); background: #fff5f3; }
    .sidebar-list .count {
      background: var(--paper-warm);
      color: var(--ink-muted);
      font-size: 0.75rem;
      padding: 0 0.4rem;
      border-radius: 10px;
    }
    .tags-cloud { display: flex; flex-wrap: wrap; gap: 0.4rem; }

    /* SINGLE POST */
    .post-full { max-width: 780px; margin: 0 auto; }
    .post-header {
      margin-bottom: 2.5rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid var(--border);
    }
    .post-meta-top { display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; }
    .post-title-full {
      font-family: 'Playfair Display', serif;
      font-size: 2.4rem;
      line-height: 1.25;
      margin-bottom: 0.75rem;
    }
    .post-author { font-size: 0.9rem; color: var(--ink-muted); margin-bottom: 0.75rem; }
    .post-tags { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .post-body {
      font-size: 1.05rem;
      line-height: 1.85;
      color: var(--ink-light);
      margin-bottom: 2.5rem;
    }
    .post-actions { display: flex; gap: 0.75rem; margin-bottom: 2rem; }
    .back-link { margin-top: 1rem; display: inline-flex; }

    /* AUTH */
    .auth-container {
      display: flex; justify-content: center; align-items: center;
      min-height: calc(100vh - 120px);
    }
    .auth-card {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 2.5rem;
      width: 100%;
      max-width: 420px;
      box-shadow: var(--shadow-lg);
    }
    .auth-title { font-family: 'Playfair Display', serif; font-size: 1.8rem; margin-bottom: 0.3rem; }
    .auth-sub { color: var(--ink-muted); margin-bottom: 1.75rem; font-size: 0.9rem; }
    .auth-form { display: flex; flex-direction: column; gap: 1rem; }
    .auth-link { text-align: center; margin-top: 1.25rem; font-size: 0.88rem; color: var(--ink-muted); }
    .auth-link a { color: var(--accent); text-decoration: none; font-weight: 500; }

    /* FORMS */
    .form-page { max-width: 720px; margin: 0 auto; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 0.25rem; }
    .form-group label { font-size: 0.9rem; font-weight: 500; color: var(--ink); }
    .label-hint { font-weight: 300; color: var(--ink-muted); }
    .form-group input, .form-group select, .form-group textarea {
      padding: 0.65rem 0.9rem;
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      font-family: 'DM Sans', sans-serif;
      font-size: 0.95rem;
      background: #fff;
      color: var(--ink);
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(200,75,49,0.1);
    }
    .form-group textarea { resize: vertical; }
    .form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; }

    .post-form {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 2rem;
      margin-top: 1.5rem;
    }

    /* EMPTY STATE */
    .empty-state {
      text-align: center; padding: 4rem 2rem;
      color: var(--ink-muted);
    }
    .empty-state h2 { font-family: 'Playfair Display', serif; margin-bottom: 1rem; }

    /* FOOTER */
    footer {
      text-align: center;
      padding: 2rem;
      color: var(--ink-muted);
      font-size: 0.85rem;
      border-top: 1px solid var(--border);
      margin-top: 4rem;
    }
  </style>
</head>
<body>
  <nav>
    <a href="/" class="nav-brand">Node<span>Blog</span></a>
    <div class="nav-links">
      ${session.userId ? `
        <span class="nav-user">👤 ${session.username}</span>
        <a href="/posts/new">+ New Post</a>
        <a href="/logout">Logout</a>
      ` : `
        <a href="/login">Login</a>
        <a href="/register" class="nav-cta">Get Started</a>
      `}
    </div>
  </nav>
  <main>${content}</main>
  <footer>NodeBlog — Built with Node.js &amp; Express</footer>
</body>
</html>`;
}

module.exports = layout;
