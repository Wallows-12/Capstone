// Simple role-check middleware that expects the caller to provide
// the user's role in the `x-user-role` header. This is intentionally
// lightweight to fit the current app (which uses client-side localStorage).
// In a real app replace this with JWT/session verification.
module.exports = function requireRole(role) {
  return (req, res, next) => {
    const userRole = (req.headers["x-user-role"] || "").toString();
    if (!userRole) return res.status(401).json({ message: "Missing user role header" });
    if (userRole !== role) return res.status(403).json({ message: "Insufficient role" });
    next();
  };
};
