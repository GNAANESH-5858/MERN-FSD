import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    role: {
  type: String,
  enum: ["user", "admin"],
  lowercase: true,
  default: "user"
}

}, {
    timestamps: true
});

export default mongoose.model("user", userSchema);