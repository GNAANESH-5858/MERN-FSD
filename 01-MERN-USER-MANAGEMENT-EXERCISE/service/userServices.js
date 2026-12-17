const mongoose = require("mongoose");
const User = require("../model/userSchema");
const { AppError } = require("../middleware/errorMiddleware");

const USER_FIELDS = ["name", "email", "password", "age", "role"];

const pickUserFields = (body) => {
  const data = {};
  USER_FIELDS.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  });
  return data;
};

const assertValidId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid user id", 400);
  }
};

const addUser = async (body) => {
  const user = new User(pickUserFields(body));
  await user.save();
  return user;
};

const getAllUsers = async () => {
  return User.find().sort({ createdAt: 1 });
};

const getAUser = async (id) => {
  assertValidId(id);
  const user = await User.findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
};

const updateUser = async (id, body) => {
  assertValidId(id);

  const updates = pickUserFields(body);
  if (Object.keys(updates).length === 0) {
    throw new AppError("No fields provided to update", 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  Object.assign(user, updates);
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

module.exports = { addUser, getAllUsers, getAUser, updateUser, deleteUser };
