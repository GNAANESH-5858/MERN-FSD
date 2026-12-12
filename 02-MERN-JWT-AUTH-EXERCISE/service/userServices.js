const mongoose = require("mongoose");
const User = require("../model/userSchema");
const AppError = require("../utils/appError");

const UPDATABLE_FIELDS = ["name", "email", "password", "age", "role"];

const assertValidId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid user id", 400);
  }
};

const getAllUsers = async () => {
  return User.find().sort({ createdAt: 1 });
};

const getUserById = async (id) => {
  assertValidId(id);
  const user = await User.findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
};

const updateUser = async (id, body, requester) => {
  assertValidId(id);

  if (Object.prototype.hasOwnProperty.call(body, "role") && requester.role !== "ADMIN") {
    throw new AppError("Only ADMIN can change a role", 403);
  }

  const fields = UPDATABLE_FIELDS.filter((field) =>
    Object.prototype.hasOwnProperty.call(body, field)
  );
  if (fields.length === 0) {
    throw new AppError("No fields provided to update", 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  fields.forEach((field) => {
    user[field] = body[field];
  });

  await user.save();
  return user;
};

const deleteUser = async (id) => {
  assertValidId(id);
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
