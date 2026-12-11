import User from "../models/userModel.js";

export const createUser = async (userData) => User.create(userData);

export const findUsers = async () => User.find();

export const findUserById = async (userId) => User.findById(userId);

export const updateUser = async (userId, userData) =>
	User.findByIdAndUpdate(userId, userData, {
		new: true,
		runValidators: true,
	});

export const deleteUser = async (userId) => User.findByIdAndDelete(userId);

