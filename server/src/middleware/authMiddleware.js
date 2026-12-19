import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = {
      id: decoded.id || decoded.userId,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      console.warn(`Auth token expired [${req.method} ${req.originalUrl}]`);
    } else {
      console.error("Auth middleware error:", error.message);
    }

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};