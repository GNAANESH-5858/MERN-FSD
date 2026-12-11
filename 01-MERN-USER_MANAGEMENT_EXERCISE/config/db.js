import mongoose from "mongoose";
import "dotenv/config";

const connectDB = async () => {
    try {   
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            throw new Error("MONGO_URI is missing. Add it to your .env file or environment variables.");
        }

        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }           
};

export default connectDB;