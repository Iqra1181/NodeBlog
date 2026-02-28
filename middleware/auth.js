function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect('/login?error=Please+login+to+continue');
  }
  next();
}

function requireGuest(req, res, next) {
  if (req.session.userId) {
    return res.redirect('/');
  }
  next();
}

module.exports = { requireAuth, requireGuest };
