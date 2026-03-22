import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import plaidRoutes from "./routes/plaid.js";
import aiRoutes from "./routes/ai.js";
import userRoutes from "./routes/user.js";
import alertRoutes from "./routes/alerts.js";

dotenv.config();

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// MongoDB connection
const connectDB = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("MongoDB connected");
    } else {
      console.log("MongoDB URI not provided - running without DB");
    }
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
  }
};
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/plaid", plaidRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/user", userRoutes);
app.use("/api/alerts", alertRoutes);

app.get("/api/health", (req, res) =>
  res.json({ status: "FinWise API Running", version: "1.0.0" }),
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`FinWise server running on port ${PORT}`));
