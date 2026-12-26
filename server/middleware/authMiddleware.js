import jwt from "jsonwebtoken";

export default function requireAuth(req, res, next) {
  const header = req.get("Authorization") || "";

  const match = header.match(/^Bearer +(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      message: "Bearer token required."
    });
  }

  try {
    const payload = jwt.verify(
      match[1],
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"]
      }
    );

    const id = Number(payload.sub);

    if (!Number.isSafeInteger(id) || id < 1 || !payload.exp) {
      return res.status(401).json({
        message: "Invalid token."
      });
    }

    req.userId = id;

  } catch {
    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }

  next();
}