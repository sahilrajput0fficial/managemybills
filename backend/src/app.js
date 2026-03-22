import express from "express";
import cors from "cors";
import router from "./routes/index.js";
import errorHandler from "./middlewares/errorHandler.js";

import cookieParser from "cookie-parser";

const app = express();

app.use(cors({
    origin: process.env.NODE_ENV !== "development" ? process.env.FRONTEND_URL : "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use("/api/v1", router);

// Root Route
app.get("/", (req, res) => {
    res.json({ message: "GST Biller API is running" });
});

// 404 Handler
app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});

// Error Handling
app.use(errorHandler);

export default app;
