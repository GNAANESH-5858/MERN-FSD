import express from 'express';
import connectDB from './config/db.js';
import userRoute from './routes/userRoute.js';
import userMiddleware from './middlewares/userMiddleware.js';
import "dotenv/config";

await connectDB();

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());

app.use('/api/users', userRoute);

app.get('/health', (req, res) => {
    res.send('Server is healthy');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

export default app;
