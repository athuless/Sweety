import jwt from "jsonwebtoken";

export default function requireAuth(req, res, next) {
  // Read authorization header
  const header = req.get("Authorization");

  // Extract Bearer token or use cookie
  const token = header
    ? header.match(/^Bearer +(\S+)$/i)?.[1]
    : req.cookies?.token;

  // Check whether token exists
  if (!token) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  try {
    // Verify JWT
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    const id = Number(payload.sub);

    // Validate user ID and token expiry
    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      !payload.exp
    ) {
      return res.status(401).json({
        message: "Invalid token.",
      });
    }

    // Attach authenticated user ID
    req.userId = id;

  } catch {
    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }

  next();
}