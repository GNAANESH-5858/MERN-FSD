import express from "express";
import { addUser, getAllUsers, getAUser, updateUser, deleteUser } from "../controllers/userController.js";
import { validateUser } from "../middlewares/userMiddleware.js";

const router = express.Router();

router.post("/", validateUser, addUser);
router.get("/", getAllUsers);
router.get("/:id", getAUser);
router.put("/:id", validateUser, updateUser);
router.delete("/:id", deleteUser);

export default router;
