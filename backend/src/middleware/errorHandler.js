import env from "../config/env.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details || null;

  if (err.code === "P2002") {
    statusCode = 409;
    message = "A record with this unique value already exists";
    details = err.meta?.target || null;
  } else if (err.code === "P2025") {
    statusCode = 404;
    message = "Requested record was not found";
  } else if (err.code === "P2003") {
    statusCode = 400;
    message = "Invalid reference to related record";
  } else if (err.name === "MulterError") {
    statusCode = 400;
    message = err.message;
  }

  if (statusCode >= 500) {
    console.error("Server Error:", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.nodeEnv === "development" && statusCode >= 500 ? { stack: err.stack } : {}),
  });
}
