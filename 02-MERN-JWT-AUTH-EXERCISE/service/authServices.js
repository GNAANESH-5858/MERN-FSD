const User = require("../model/userSchema");
const AppError = require("../utils/appError");

const registerUser = async ({ name, email, password, age }) => {
  const user = new User({ name, email, password, age });
  await user.save();
  return user;
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");
  if (!user) {
    throw new AppError("User not found with this email", 404);
  }
  const isMatch = await user.comparePassword(String(password));
  if (!isMatch) {
    throw new AppError("Incorrect password", 401);
  }
  return user;
};

module.exports = { registerUser, loginUser };
