const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../model/userSchema");
const AppError = require("../utils/appError");

const protect = async (req, res, next) => {
  try {
    const token = req.cookies ? req.cookies.token : undefined;
    if (!token) {
      throw new AppError("Not authorized, please login", 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!decoded || !mongoose.isObjectIdOrHexString(decoded.id)) {
      throw new AppError("Invalid token", 401);
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      throw new AppError("User no longer exists", 401);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError(`Access denied: ${roles.join(" or ")} role required`, 403));
  }
  next();
};

const ownProfileOrAdmin = (req, res, next) => {
  if (req.user.role === "ADMIN" || req.user._id.toString() === String(req.params.id)) {
    return next();
  }
  next(new AppError("Access denied: you can only access your own profile", 403));
};

module.exports = { protect, authorizeRoles, ownProfileOrAdmin };
