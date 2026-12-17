export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  if (error.name === "ValidationError" || error.name === "CastError" || error instanceof SyntaxError) statusCode = 400;
  if (error.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
  }
  if (statusCode >= 500) message = "Internal server error";

  res.status(statusCode).json({ success: false, message });
};
