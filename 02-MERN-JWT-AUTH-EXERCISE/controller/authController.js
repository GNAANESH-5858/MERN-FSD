const { registerUser, loginUser } = require("../service/authServices");
const generateToken = require("../utils/generateToken");
const AppError = require("../utils/appError");

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
});

const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body || {});
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      throw new AppError("Email and password are required", 400);
    }
    const user = await loginUser(email, password);
    const token = generateToken(user._id);
    res.cookie("token", token, { ...cookieOptions(), maxAge: ONE_DAY_MS });
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie("token", cookieOptions());
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

const me = (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};

module.exports = { register, login, logout, me };
