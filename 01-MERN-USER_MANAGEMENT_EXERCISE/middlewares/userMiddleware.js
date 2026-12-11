import bcrypt from "bcrypt";

export const validateUser = async (req, res, next) => {
    try {
        const { name, email, password, age } = req.body;
        const role = req.body.role || "USER";

        if (
            typeof name !== "string" || name.trim() === "" ||
            typeof email !== "string" || email.trim() === "" ||
            typeof password !== "string" || password === "" ||
            typeof age !== "number" || typeof role !== "string"
        ) {
            return res.status(400).json({ message: "Invalid or missing user data" });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        if (age < 18) {
            return res.status(400).json({ message: "Age must be 18 or above" });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }

        if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
            return res.status(400).json({
                message: "Password must contain uppercase, lowercase, and special characters"
            });
        }

        const normalizedRole = role.trim().toUpperCase();
        if (!["USER", "ADMIN"].includes(normalizedRole)) {
            return res.status(400).json({ message: "Role must be USER or ADMIN" });
        }

        req.body.name = trimmedName;
        req.body.email = normalizedEmail;
        req.body.role = normalizedRole;
        req.body.password = await bcrypt.hash(password, 10);

        next();
    } catch (error) {
        res.status(500).json({ message: "Error validating user data", error });
    }
};

export default validateUser;