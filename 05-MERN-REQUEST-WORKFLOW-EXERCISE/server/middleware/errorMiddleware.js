const AppError = require("../utils/appError");

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

const notFound = (req, res, next) => {
  next(new AppError("Route not found", 404));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Internal server error";
  let errors;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON body";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) =>
      e.name === "CastError" ? `${capitalize(e.path)} must be a valid ${e.kind.toLowerCase()}` : e.message
    );
  } else if (err.code === 11000) {
    statusCode = 409;
    message = err.keyPattern && err.keyPattern.email ? "Email already exists" : "Duplicate value";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid request id";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired, please login again";
  } else if (err.name === "JsonWebTokenError" || err.name === "NotBeforeError") {
    statusCode = 401;
    message = "Invalid token";
  }

  if (statusCode === 500) {
    console.error(err);
  }

  const response = { success: false, message };
  if (errors) {
    response.errors = errors;
  }
  res.status(statusCode).json(response);
};

module.exports = { notFound, errorHandler };
