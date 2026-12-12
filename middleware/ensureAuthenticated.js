// Auth cookie is signed (cookie-parser secret), so it cannot be forged by the client.
function ensureAuthenticated(req, res, next) {
  const userId = req.signedCookies && req.signedCookies.user;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized (middleware)" });
  }
  // Downstream routes read req.cookies.user; expose only the verified value.
  req.cookies.user = userId;
  next();
}

module.exports = ensureAuthenticated;
