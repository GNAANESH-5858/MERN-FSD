const mongoose = require("mongoose");
const User = require("../model/userSchema");
const AppError = require("../utils/appError");
const { getRequestsByUser, deleteRequestsByUser } = require("./requestServices");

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

const getUserRequests = async (id) => {
  const user = await getUserById(id);
  return getRequestsByUser(user._id);
};

const deleteUser = async (id) => {
  const user = await getUserById(id);
  if (user.role === "ADMIN") {
    throw new AppError("ADMIN account cannot be deleted", 403);
  }

  const deletedRequests = await deleteRequestsByUser(user._id);
  await User.findByIdAndDelete(user._id);
  return deletedRequests;
};

module.exports = { getAllUsers, getUserById, getUserRequests, deleteUser };
