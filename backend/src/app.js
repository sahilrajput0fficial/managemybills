import express from "express";
import cors from "cors";
import router from "./routes/index.js";
import errorHandler from "./middlewares/errorHandler.js";
import swaggerUi from 'swagger-ui-express';
import specs from "./swagger.js";
import "./instrument.js"
import * as Sentry from "@sentry/node";

import cookieParser from "cookie-parser";

const app = express();
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    process.env.FRONTEND_URL
];
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "x-company-id"],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// API Routes



// Root Route

/**
 * @swagger
 * /:
 *   get:
 *     summary: Check the health of server
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: GST Biller API is running
 * 
 */
app.get("/", (req, res) => {
    res.json({ message: "GST Biller API is running" });
});
app.use("/api/v1", router);

/**
 * @swagger
 * /debug-sentry:
 *   get:
 *     summary: Check the sentry error logging
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: My first Sentry error!
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: My first Sentry error!
 * 
 */
app.get("/debug-sentry", function mainHandler(req, res) {
    throw new Error("My first Sentry error!");
});


// 404 Handler
app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});
//logs error handling for sentry
Sentry.setupExpressErrorHandler(app);

// Error Handling
app.use(errorHandler);

export default app;
