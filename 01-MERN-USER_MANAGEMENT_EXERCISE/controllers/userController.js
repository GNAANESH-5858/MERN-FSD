import bcrypt from "bcrypt";

import user from "../models/user.js";

export const addUser = async (req, res) => {
    try {
        const { name, email, password, age, role } = req.body; 
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new user({
            name,
            email,
            password: hashedPassword,
            age,
            role
        });
        await newUser.save();
        res.status(201).json({ message: "User created successfully", user: newUser });
    } catch (error) {
        res.status(500).json({ message: "Error creating user", error });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const users = await user.find();    
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Error fetching users", error });
    }
};

export const getAUser = async (req, res) => {
    try {
        const { id } = req.params; 
        const foundUser = await user.findById(id);
        if (!foundUser) {
            return res.status(404).json({ message: "User not found" });
        }   
        res.status(200).json(foundUser);
    } catch (error) {
        res.status(500).json({ message: "Error fetching user", error });
    }   
};

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, age, role } = req.body;
        const updatedUser = await user.findByIdAndUpdate(id, { name, email, age, role }, { new: true });
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: "Error updating user", error });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;  
        const deletedUser = await user.findByIdAndDelete(id);
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User deleted successfully", user: deletedUser });
    } catch (error) {
        res.status(500).json({ message: "Error deleting user", error });
    }
};


